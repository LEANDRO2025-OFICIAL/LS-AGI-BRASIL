// Trava de segurança do site: node --test testes/seguranca.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arquivos = readdirSync(RAIZ, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => relative(RAIZ, join(e.parentPath, e.name)))
  .filter((f) => !f.startsWith('.git/'));
const ler = (f) => readFileSync(join(RAIZ, f), 'utf8');
const paginas = arquivos.filter((f) => f.endsWith('.html'));
const scripts = arquivos.filter((f) => /\.m?js$/.test(f) && !/^(testes|assets\/vendor)\//.test(f));
const desenhos = arquivos.filter((f) => f.endsWith('.svg'));
const folhas = arquivos.filter((f) => f.endsWith('.css'));

const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'; trusted-types 'none'; upgrade-insecure-requests";
const DESTINOS = new Set(['leandro2025-oficial.github.io', 'lsagi.com.br', 'orgaos.lsagi.com.br', 'empresas.lsagi.com.br', 'ciclogov.lsagi.com.br', 'gestaopublica.lsagi.com.br', 'contratagov.lsagi.com.br', 'licitante.lsagi.com.br', 'precos.lsagi.com.br', 'esfinge.lsagi.com.br', 'jurisbusca.lsagi.com.br', 'gestao.lsagi.com.br', 'portal.tcu.gov.br', 'www.serasaexperian.com.br']);
const EMAIL = 'contato@lsagi.com.br';
// Iguais aos arquivos do pacote gsap@3.15.1 no npm.
const BIBLIOTECAS = {
  'assets/vendor/gsap.min.js': '3d1bea374ab1b703cc5c4105358eec63c4465efdc573931dc116e34a0a190c1b',
  'assets/vendor/ScrollTrigger.min.js': 'b5bb360661f478f0ff6ffa11500d8ce5e2b6aaf6f7288237cdca3aac9548035a',
};

function cada(lista, regra) {
  const falhas = lista.flatMap((f) => [regra(ler(f), f)].flat().filter(Boolean).map((m) => `${f}: ${m}`));
  assert.deepEqual(falhas, []);
}

test('toda página tem a mesma CSP, antes de qualquer recurso', () => {
  assert.ok(paginas.length > 100);
  cada(paginas, (s) => {
    const m = s.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/);
    if (m?.[1] !== CSP) return 'CSP ausente ou diferente';
    if (s.search(/<(link|script|img)\b/) < m.index) return 'recurso antes da CSP';
  });
});

test('toda página recusa quadro de terceiros e não envia referência', () => {
  cada(paginas, (s) => [
    !/<script src="[^"]*assets\/tema\.js">/.test(s) && 'sem tema.js',
    !s.includes('<meta name="referrer" content="no-referrer">') && 'sem no-referrer',
  ]);
  assert.match(ler('assets/tema.js'), /window\.top !== window\.self/);
  assert.match(ler('assets/site.css'), /\.em-quadro body \{ display: none; \}/);
});

test('nenhum código ou estilo embutido, formulário, quadro ou endereço javascript', () => {
  cada(paginas, (s) => [
    [/<script(?![^>]*\ssrc=)/i, 'script embutido'], [/<style\b/i, 'style embutido'], [/<[^>]*[\s/"']style\s*=/i, 'atributo style'],
    [/<[^>]*[\s/"']on[a-z]+\s*=/i, 'evento embutido'], [/<(form|iframe|object|embed|base)\b/i, 'elemento proibido'],
    [/javascript:/i, 'javascript:'], [/http-equiv\s*=\s*["']?refresh/i, 'redirecionamento'], [/http:\/\/(?!www\.w3\.org)/i, 'endereço sem https'],
  ].map(([re, nome]) => re.test(s) && nome));
});

test('recursos só do próprio site; links externos só para destinos conhecidos', () => {
  cada(paginas, (s) => [...s.matchAll(/<([a-z]+)\b[^>]*?[\s"'](href|src|srcset|poster|action|data)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi)].map(([tag, nome, , valor]) => {
    const alvo = new URL(valor.replace(/^["']|["']$/g, '').trim(), 'https://site.interno/');
    if (alvo.host === 'site.interno' || alvo.protocol === 'mailto:') return;
    const doProprio = alvo.href.startsWith('https://lsagi.com.br/');
    if (nome.toLowerCase() === 'a' ? !DESTINOS.has(alvo.host) : !(doProprio && /rel="(canonical|alternate)"/.test(tag))) return `${nome} aponta para ${alvo.href}`;
  }));
  cada(folhas, (s) => [...s.matchAll(/url\(["']?(?:https?:|\/\/|data:)[^)]*/g)].map((m) => m[0]));
});

test('scripts próprios não usam escrita de HTML, eval nem rede', () => {
  const proibido = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|srcdoc|eval|importScripts|fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection|postMessage)\b|\bFunction\s*\(|\bimport\s*\(|\bdocument\.write|\bcookie\s*=(?!=)|\blocation(?:\.href)?\s*=(?!=|\d)|\blocation\.(?:assign|replace)|\bwindow\.open/g;
  cada(scripts, (s) => [...s.matchAll(proibido)].map((m) => m[0]));
});

test('desenhos SVG não carregam script, evento nem endereço externo', () => {
  cada(desenhos, (s) => /<script|<foreignObject|[\s"']on[a-z]+\s*=|javascript:|href\s*=\s*["']?(?!["']?#)/i.test(s) && 'conteúdo ativo');
});

test('bibliotecas conferem com o pacote publicado', () => {
  const vendor = arquivos.filter((f) => f.startsWith('assets/vendor/'));
  assert.deepEqual(vendor.sort(), Object.keys(BIBLIOTECAS).sort());
  for (const f of vendor) assert.equal(createHash('sha256').update(readFileSync(join(RAIZ, f))).digest('hex'), BIBLIOTECAS[f], f);
});

test('sem segredo, documento pessoal, telefone ou e-mail que não seja o comercial', () => {
  assert.deepEqual(arquivos.filter((f) => /(^|\/)\.env|\.(pem|key|p12|pfx)$/.test(f)), []);
  const textos = arquivos.filter((f) => !/\.(webp|woff2|png|jpg|avif)$/.test(f) && !/^(testes|assets\/vendor)\//.test(f));
  cada(textos, (s) => [
    ...[...s.matchAll(/AKIA[0-9A-Z]{16}|gh[pousr]_\w{30,}|github_pat_\w{20,}|sk-[\w-]{20,}|AIza[\w-]{30,}|PRIVATE KEY|postgres(?:ql)?:\/\/|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}|\d{3}\.\d{3}\.\d{3}-\d{2}|wa\.me\/|api\.whatsapp|(?<![\w.#-])(?:\d{14}|\d{11})(?![\w.-])|\+55[\s\d]|\(\d{2}\)\s?9?\d{4}-?\d{4}/g)].map(() => 'padrão sensível'),
    ...[...s.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)].filter((m) => m[0] !== EMAIL && !/^[\w./-]*@(?:v?\d)/.test(m[0])).map((m) => `e-mail ${m[0]}`),
  ]);
});

test('links internos e âncoras existem', () => {
  cada(paginas, (s, f) => [...s.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => {
    if (/^(https:|mailto:)/.test(m[1])) return;
    const [caminho, ancora] = m[1].split('#');
    let alvo = caminho.startsWith('/') ? caminho.slice(1) : caminho ? join(dirname(f), caminho) : f;
    if (alvo === '' || alvo === '.' || alvo.endsWith('/')) alvo = join(alvo, 'index.html');
    if (!existsSync(join(RAIZ, alvo))) return `não existe ${m[1]}`;
    if (ancora && !ler(alvo).includes(`id="${ancora}"`)) return `sem âncora ${m[1]}`;
  }));
});

test('português e inglês mostram as mesmas soluções, com o mesmo estágio', () => {
  const mapa = (f) => [...ler(f).matchAll(/<li class="sol" data-publico="(\w+)" data-status="(\w+)"/g)].map((m) => `${m[1]} ${m[2]}`);
  assert.equal(mapa('index.html').length, 78);
  assert.deepEqual(mapa('en/index.html'), mapa('index.html'));
});
