import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// As duas funções da busca saem do próprio arquivo do site, sem navegador.
const fonte = readFileSync(new URL('../assets/mapa.js', import.meta.url), 'utf8');
const trecho = fonte.slice(fonte.indexOf('function plano('), fonte.indexOf('itens.forEach(function (s) { s.texto'));
const { plano, termosDe } = new Function(`${trecho} return { plano, termosDe };`)();
const casa = (busca, texto) => termosDe(busca).every((t) => plano(texto).includes(t));

test('a busca do mapa aceita número, frase, acento, plural e sinais', () => {
  for (const b of ['14.133', '14133', '14.133/21', 'Lei nº 14.133/2021']) assert.ok(casa(b, 'Lei 14.133, de 2021'), b);
  for (const b of ['licitacao', 'LICITAÇÕES', 'licitações da prefeitura', 'prefeitura licitação', '%', '((']) assert.ok(casa(b, 'Licitação para prefeitura'), b);
  assert.ok(casa('e-sfinge', 'Corretor do e-Sfinge') && casa('esfinge', 'Corretor do e-Sfinge'));
  assert.ok(!casa('8666', 'Lei 14.133') && !casa('hospital', 'Licitação para prefeitura'));
});
