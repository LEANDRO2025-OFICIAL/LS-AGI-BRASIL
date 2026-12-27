/* Mapa de soluções: uma constelação por público, um ponto por solução (li.sol), com filtro e busca.
   A geometria é determinística e sai da própria lista. A respiração fica no CSS. */
(function () {
  'use strict';

  var d = document;
  var h = d.documentElement;
  var NS = 'http://www.w3.org/2000/svg';
  var fig = d.querySelector('.atlas');
  var svg = fig && fig.querySelector('.atlas-svg');
  var sols = Array.prototype.slice.call(d.querySelectorAll('.sol'));
  if (!svg || !sols.length) return;

  var L = 600, A = 560;
  var CENTROS = {
    orgao: { x: 178, y: 168 },
    licitante: { x: 448, y: 140 },
    juridico: { x: 104, y: 424 },
    empresa: { x: 398, y: 402 }
  };
  var ORDEM_PUBLICO = ['orgao', 'licitante', 'juridico', 'empresa'];
  var PESO = { ar: 0, piloto: 1, teste: 2, dev: 3, hibrida: 4, regulada: 5, mapa: 6 };
  var COM_CODIGO = { ar: 1, piloto: 1, teste: 1, dev: 1 };
  var PASSO = 21;
  var CURTA = 12;
  var revelar;

  function el(nome, atributos, pai) {
    var e = d.createElementNS(NS, nome);
    Object.keys(atributos || {}).forEach(function (k) { e.setAttribute(k, atributos[k]); });
    if (pai) pai.appendChild(e);
    return e;
  }
  function arred(n) { return Math.round(n * 10) / 10; }
  // Ruído estável: o mesmo índice dá sempre o mesmo desvio.
  function ruido(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; }

  function lerSolucoes() {
    return sols.map(function (li, i) {
      var nome = li.querySelector('.sol-nome');
      var selo = li.querySelector('.selo');
      return {
        i: i, li: li,
        publico: li.getAttribute('data-publico'),
        status: li.getAttribute('data-status'),
        nome: nome ? nome.textContent.trim() : '',
        selo: selo ? selo.textContent.trim() : ''
      };
    });
  }

  function nomeDoPublico(p) {
    var b = d.querySelector('.filtro[data-filtro="' + p + '"]');
    return b ? b.textContent.trim() : p;
  }

  /* Posições: espiral de girassol, as soluções com código no miolo. */
  function disposicao(itens) {
    var grupos = {};
    itens.forEach(function (s) { (grupos[s.publico] = grupos[s.publico] || []).push(s); });
    Object.keys(grupos).forEach(function (p) {
      var c = CENTROS[p] || { x: L / 2, y: A / 2 };
      var g = grupos[p].slice().sort(function (a, b) { return PESO[a.status] - PESO[b.status] || a.i - b.i; });
      g.forEach(function (s, k) {
        var r = PASSO * Math.sqrt(k + 0.6);
        var ang = k * 2.39996 + p.length;
        s.x = arred(c.x + Math.cos(ang) * r + ruido(s.i, 1) * 7);
        s.y = arred(c.y + Math.sin(ang) * r * 0.92 + ruido(s.i, 2) * 7);
        s.k = k;
      });
      grupos[p] = g;
    });
    return grupos;
  }

  function desenhar(itens, grupos) {
    svg.replaceChildren();
    ORDEM_PUBLICO.concat(Object.keys(grupos).filter(function (p) { return ORDEM_PUBLICO.indexOf(p) < 0; })).forEach(function (p) {
      var g = grupos[p];
      if (!g) return;
      var c = CENTROS[p] || { x: L / 2, y: A / 2 };
      var raio = 0;
      g.forEach(function (s) { raio = Math.max(raio, Math.hypot(s.x - c.x, s.y - c.y)); });
      var par = el('g', { 'class': 'const', 'data-publico': p }, svg);
      var rot = el('g', { 'class': 'c-rot' }, par);
      el('circle', { 'class': 'anel', cx: c.x, cy: c.y, r: arred(raio + 22) }, rot);
      // Cada ponto se liga ao vizinho mais próximo entre os anteriores.
      var linhas = el('g', { 'class': 'ligas' }, rot);
      g.forEach(function (s, k) {
        if (!k) return;
        var melhor = null, dist = Infinity;
        for (var j = 0; j < k; j++) {
          var dd = Math.hypot(g[j].x - s.x, g[j].y - s.y);
          if (dd < dist) { dist = dd; melhor = g[j]; }
        }
        var forte = COM_CODIGO[s.status] && COM_CODIGO[melhor.status];
        el('line', { 'class': forte ? 'liga liga-forte' : 'liga', x1: melhor.x, y1: melhor.y, x2: s.x, y2: s.y }, linhas);
      });
      var pontos = el('g', { 'class': 'pontos' }, rot);
      g.forEach(function (s) {
        var forte = COM_CODIGO[s.status];
        el('circle', { 'class': 'alvo', 'data-i': s.i, cx: s.x, cy: s.y, r: 9 }, pontos);
        s.ponto = el('circle', {
          'class': 'pt pt-' + s.status + (forte ? ' pt-forte' : ' pt-tenue'),
          'data-i': s.i, cx: s.x, cy: s.y, r: forte ? 5.4 : 3.4
        }, pontos);
      });
      var base = c.y + raio + 36;
      var t = el('text', { 'class': 'rotulo-const', x: c.x, y: arred(Math.min(base, A - 10)), 'text-anchor': 'middle' }, par);
      t.textContent = nomeDoPublico(p) + ', ' + g.length;
    });
    var dica = el('g', { 'class': 'dica' }, svg);
    el('rect', { 'class': 'dica-fundo', rx: 6, ry: 6 }, dica);
    el('text', { 'class': 'dica-texto' }, dica);
  }

  /* Acessibilidade: um ponto de tabulação só, setas movem entre os pontos. */
  function ativar(itens) {
    var pts = Array.prototype.slice.call(svg.querySelectorAll('.pt'));
    var porIndice = {};
    itens.forEach(function (s) { porIndice[s.i] = s; });
    svg.setAttribute('role', 'group');
    pts.forEach(function (p, n) {
      var s = porIndice[p.getAttribute('data-i')];
      p.setAttribute('role', 'button');
      p.setAttribute('tabindex', n ? '-1' : '0');
      p.setAttribute('aria-label', s.nome + ', ' + s.selo);
    });
    var dica = svg.querySelector('.dica');
    var dicaT = dica.querySelector('text');
    var dicaF = dica.querySelector('rect');
    var atual = null;

    function mostrar(p) {
      if (atual === p) return;
      limpar();
      atual = p;
      p.classList.add('em-foco');
      var s = porIndice[p.getAttribute('data-i')];
      dicaT.textContent = s.nome;
      dica.classList.add('ligada');
      var cx = +p.getAttribute('cx'), cy = +p.getAttribute('cy');
      var w = 120;
      try { w = dicaT.getBBox().width; } catch (e) {}
      var bw = w + 20, bh = 28;
      var x = Math.max(6, Math.min(L - bw - 6, cx - bw / 2));
      var y = cy - 18 - bh;
      if (y < 6) y = cy + 18;
      dicaF.setAttribute('x', x); dicaF.setAttribute('y', y);
      dicaF.setAttribute('width', bw); dicaF.setAttribute('height', bh);
      dicaT.setAttribute('x', x + 10); dicaT.setAttribute('y', y + 19);
      // Leva o ponto e o rótulo para o topo da pilha de desenho.
      svg.appendChild(dica);
    }
    function limpar() {
      if (atual) atual.classList.remove('em-foco');
      atual = null;
      dica.classList.remove('ligada');
    }
    function alvo(e) {
      var t = e.target.closest ? e.target.closest('.pt, .alvo') : null;
      if (t && t.classList.contains('alvo')) t = svg.querySelector('.pt[data-i="' + t.getAttribute('data-i') + '"]');
      return t;
    }
    svg.addEventListener('pointerover', function (e) { var p = alvo(e); if (p) mostrar(p); });
    svg.addEventListener('pointerout', function (e) {
      var p = alvo(e);
      if (p && d.activeElement !== p) limpar();
    });
    svg.addEventListener('focusin', function (e) {
      var p = alvo(e);
      if (!p) return;
      pts.forEach(function (o) { o.setAttribute('tabindex', o === p ? '0' : '-1'); });
      mostrar(p);
    });
    svg.addEventListener('focusout', limpar);
    svg.addEventListener('keydown', function (e) {
      var p = alvo(e);
      if (!p) return;
      var i = pts.indexOf(p);
      var dest = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: pts.length - 1 };
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(p); return; }
      if (!(e.key in dest)) return;
      e.preventDefault();
      if (pts[dest[e.key]]) pts[dest[e.key]].focus();
    });
    svg.addEventListener('click', function (e) { var p = alvo(e); if (p) ir(p); });
    function ir(p) {
      var s = porIndice[p.getAttribute('data-i')];
      if (s.ponto.classList.contains('apagado')) return;
      if (s.li.hidden) revelar();
      s.li.tabIndex = -1;
      s.li.focus({ preventScroll: true });
      s.li.scrollIntoView({ block: 'center' });
    }
  }

  /* Filtro por público e busca por texto. A lista abre curta; filtro ou busca mostram tudo o que casa. */
  function filtrar(itens) {
    var botoes = Array.prototype.slice.call(d.querySelectorAll('.filtro'));
    var busca = d.querySelector('.busca-mapa input');
    var contagem = d.querySelector('.mapa-contagem');
    var mais = d.querySelector('.mapa-mais');
    var publico = 'todos', aberta = false;

    // Sem acento nem pontuação: "14.133/21" e "14133" acham o mesmo texto.
    function plano(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\s]+/g, ''); }
    // Singular e plural pelo começo da palavra; o ano da lei e as palavras de ligação não contam.
    function termosDe(q) {
      return plano(q.replace(/(\d\.\d{3}|\d{5})\/\d{2,4}(?!\d)/g, '$1').replace(/\bn[º°.o]+\s*(?=\d)/gi, '').replace(/[-\/]/g, function (s, i, tudo) { return /\d/.test(tudo.charAt(i + 1)) ? s : ' '; }))
        .split(/\s+/)
        .filter(function (p) { return p && !/^([aeo]s?|d[aeo]s?|n[ao]s?|em|para|com|por)$/.test(p); })
        .map(function (p) { return p.length > 4 ? p.replace(/(oes|ao|is|l|ns|m|es|s)$/, '') : p; });
    }
    itens.forEach(function (s) { s.texto = plano(s.li.textContent); });

    function aplicar() {
      var termos = termosDe(busca.value);
      var solto = publico === 'todos' && !termos.length;
      var total = 0, codigo = 0;
      itens.forEach(function (s) {
        var casa = (publico === 'todos' || s.publico === publico) && termos.every(function (t) { return s.texto.indexOf(t) >= 0; });
        if (casa) { total++; if (COM_CODIGO[s.status]) codigo++; }
        s.li.hidden = !casa || (solto && !aberta && s.i >= CURTA);
        s.ponto.classList.toggle('apagado', !casa);
      });
      mais.hidden = !solto;
      mais.textContent = mais.getAttribute(aberta ? 'data-menos' : 'data-mais');
      mais.setAttribute('aria-expanded', String(aberta));
      contagem.textContent = total
        ? contagem.getAttribute('data-texto').replace('{t}', total).replace('{c}', codigo).replace('{m}', total - codigo)
        : contagem.getAttribute('data-vazio');
    }
    botoes.forEach(function (b) {
      b.addEventListener('click', function () {
        publico = b.getAttribute('data-filtro');
        botoes.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        aplicar();
      });
    });
    // As frentes da abertura levam ao mapa com o público já escolhido.
    Array.prototype.forEach.call(d.querySelectorAll('a[data-frente]'), function (a) {
      a.addEventListener('click', function () { d.querySelector('.filtro[data-filtro="' + a.getAttribute('data-frente') + '"]').click(); });
    });
    busca.addEventListener('input', aplicar);
    mais.addEventListener('click', function () { aberta = !aberta; aplicar(); });
    revelar = function () { aberta = true; aplicar(); };
    aplicar();
  }

  function iniciar() {
    var itens = lerSolucoes();
    var grupos = disposicao(itens);
    desenhar(itens, grupos);
    ativar(itens);
    filtrar(itens);
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
