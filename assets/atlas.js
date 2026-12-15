/* Atlas da abertura: uma constelação por público, um ponto por solução (li.sol do mapa).
   A geometria é determinística. Sem GSAP ou com movimento reduzido o desenho fica parado. */
(function () {
  'use strict';

  var d = document;
  var h = d.documentElement;
  var NS = 'http://www.w3.org/2000/svg';
  var fig = d.getElementById('atlas-hero');
  var svg = fig && fig.querySelector('.atlas-svg');
  var sols = Array.prototype.slice.call(d.querySelectorAll('.sol'));
  if (!svg || !sols.length) return;

  var L = 600, A = 560;
  var CENTROS = {
    orgao: { x: 178, y: 168, prof: 0.7 },
    licitante: { x: 448, y: 140, prof: 1.1 },
    juridico: { x: 104, y: 424, prof: 1.5 },
    empresa: { x: 398, y: 402, prof: 0.9 }
  };
  var ORDEM_PUBLICO = ['orgao', 'licitante', 'juridico', 'empresa'];
  var PESO = { ar: 0, piloto: 1, teste: 2, dev: 3, hibrida: 4, regulada: 5, mapa: 6 };
  var COM_CODIGO = { ar: 1, piloto: 1, teste: 1, dev: 1 };
  var PASSO = 21;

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
      var c = CENTROS[p] || { x: L / 2, y: A / 2, prof: 1 };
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
    var rotulos = {};
    ORDEM_PUBLICO.concat(Object.keys(grupos).filter(function (p) { return ORDEM_PUBLICO.indexOf(p) < 0; })).forEach(function (p) {
      var g = grupos[p];
      if (!g) return;
      var c = CENTROS[p] || { x: L / 2, y: A / 2, prof: 1 };
      var raio = 0;
      g.forEach(function (s) { raio = Math.max(raio, Math.hypot(s.x - c.x, s.y - c.y)); });
      var cons = el('g', { 'class': 'const', 'data-publico': p, 'data-prof': c.prof }, svg);
      var par = el('g', { 'class': 'c-par' }, cons);
      var res = el('g', { 'class': 'c-res', 'data-cx': c.x, 'data-cy': c.y }, par);
      var rot = el('g', { 'class': 'c-rot', 'data-cx': c.x, 'data-cy': c.y }, res);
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
        el('circle', {
          'class': 'pt pt-' + s.status + (forte ? ' pt-forte' : ' pt-tenue'),
          'data-i': s.i, cx: s.x, cy: s.y, r: forte ? 5.4 : 3.4
        }, pontos);
      });
      var base = c.y + raio + 36;
      var t = el('text', { 'class': 'rotulo-const', x: c.x, y: arred(Math.min(base, A - 10)), 'text-anchor': 'middle' }, par);
      t.textContent = nomeDoPublico(p) + ', ' + g.length;
      rotulos[p] = t;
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
      if (!s || s.li.hidden) return;
      s.li.tabIndex = -1;
      s.li.focus({ preventScroll: true });
      s.li.scrollIntoView({ block: 'center' });
    }
  }

  /* Os números da faixa de prova saem das próprias linhas do mapa. */
  function contar(itens) {
    var frentes = {};
    var codigo = 0;
    itens.forEach(function (s) { frentes[s.publico] = 1; if (COM_CODIGO[s.status]) codigo++; });
    var v = { total: itens.length, codigo: codigo, frentes: Object.keys(frentes).length };
    Array.prototype.forEach.call(d.querySelectorAll('[data-prova]'), function (n) {
      n.textContent = v[n.getAttribute('data-prova')];
    });
  }

  /* Movimento: respiração, paralaxe do ponteiro e deriva com a rolagem. Só transform. */
  function mover() {
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (!window.gsap || !h.classList.contains('mov') || (mq && mq.matches)) return;
    var largo = window.matchMedia('(min-width: 940px) and (hover: hover) and (pointer: fine)');
    var cons = Array.prototype.slice.call(svg.querySelectorAll('.const'));
    var tweens = [];
    var rapidos = [];
    var visivel = true;
    var pend = false;

    cons.forEach(function (g, n) {
      var par = g.querySelector('.c-par');
      var res = g.querySelector('.c-res');
      var rot = g.querySelector('.c-rot');
      var origem = res.getAttribute('data-cx') + ' ' + res.getAttribute('data-cy');
      gsap.set([res, rot], { svgOrigin: origem });
      tweens.push(gsap.to(res, {
        scale: 1.035 + n * 0.006, rotation: (n % 2 ? -1 : 1) * 1.6,
        duration: 6 + n * 1.3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: n * 0.7
      }));
      rapidos.push({
        prof: +g.getAttribute('data-prof'),
        x: gsap.quickTo(par, 'x', { duration: 1.1, ease: 'power3.out' }),
        y: gsap.quickTo(par, 'y', { duration: 1.1, ease: 'power3.out' }),
        giro: gsap.quickTo(rot, 'rotation', { duration: 1.2, ease: 'power2.out' }),
        sinal: n % 2 ? -1 : 1
      });
    });

    function aoPonteiro(e) {
      if (!visivel || !largo.matches) return;
      var r = svg.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      rapidos.forEach(function (q) { q.x(nx * 22 * q.prof); q.y(ny * 22 * q.prof); });
    }
    function sairPonteiro() { rapidos.forEach(function (q) { q.x(0); q.y(0); }); }
    function aoRolar() {
      pend = false;
      if (!visivel) return;
      var base = fig.closest('.abertura') || fig;
      var p = Math.max(0, Math.min(1, window.scrollY / Math.max(1, base.offsetHeight)));
      rapidos.forEach(function (q) { q.giro(q.sinal * p * 9); });
    }
    function pedir() { if (!pend) { pend = true; window.requestAnimationFrame(aoRolar); } }

    var topo = fig.closest('.abertura') || fig;
    topo.addEventListener('pointermove', aoPonteiro, { passive: true });
    topo.addEventListener('pointerleave', sairPonteiro);
    window.addEventListener('scroll', pedir, { passive: true });
    aoRolar();

    function pausar(p) {
      tweens.forEach(function (t) { if (p) t.pause(); else t.resume(); });
    }
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        visivel = es[es.length - 1].isIntersecting;
        pausar(!visivel || d.hidden);
        if (visivel) pedir();
      }).observe(fig);
    }
    d.addEventListener('visibilitychange', function () { pausar(d.hidden || !visivel); });

    function parar() {
      tweens.forEach(function (t) { t.kill(); });
      tweens = [];
      topo.removeEventListener('pointermove', aoPonteiro);
      window.removeEventListener('scroll', pedir);
      cons.forEach(function (g) { gsap.set(g.querySelectorAll('.c-par, .c-res, .c-rot'), { clearProps: 'all' }); });
    }
    if (mq) {
      var f = function () { if (mq.matches) parar(); };
      if (mq.addEventListener) mq.addEventListener('change', f); else if (mq.addListener) mq.addListener(f);
    }
  }

  function iniciar() {
    var itens = lerSolucoes();
    var grupos = disposicao(itens);
    desenhar(itens, grupos);
    ativar(itens);
    contar(itens);
    mover();
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
