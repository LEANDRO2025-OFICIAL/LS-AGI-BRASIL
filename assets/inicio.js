/* Página inicial: cena da abertura, progresso ligado à rolagem, entradas e medição do próprio site.
   Com movimento reduzido, ou janela baixa demais para a cena, a página fica no fluxo normal. */
(function () {
  'use strict';

  var d = document, h = d.documentElement;
  var parado = window.matchMedia('(prefers-reduced-motion: reduce), (max-height: 599px)');
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function faixa(v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); }
  function suave(t) { return t * t * (3 - 2 * t); }

  var topo = d.getElementById('topo');
  var cena = d.querySelector('.cena');
  var passos = $$('.passo', cena);
  var tela = d.querySelector('.cena-tela');
  var noites = $$('.noite');
  var rolam = $$('[data-rola]');
  var secoes = $$('.menu a[href^="#"]').map(function (a) { return { link: a, alvo: d.querySelector(a.hash) }; });
  var papeis = window.LSPapeis ? window.LSPapeis(tela, window.innerWidth < 760 ? 460 : 1050) : null;
  if (!papeis) tela.hidden = true;

  // Janela de cada texto da cena: começa a entrar, pleno, começa a sair, fora.
  var JANELAS = [[-1, 0, .1, .17], [.2, .27, .4, .46], [.5, .57, .68, .74], [.78, .85, 2, 3]];

  function progresso() {
    var curso = cena.offsetHeight - window.innerHeight;
    return curso > 0 ? faixa(-cena.getBoundingClientRect().top, 0, curso) : 0;
  }

  function rolar() {
    pedido = false;
    var alt = window.innerHeight;
    topo.classList.toggle('noite-atras', noites.some(function (n) {
      var r = n.getBoundingClientRect();
      return r.top <= 40 && r.bottom > 40;
    }));
    secoes.forEach(function (s) {
      var r = s.alvo.getBoundingClientRect();
      if (r.top <= alt * .35 && r.bottom > alt * .35) s.link.setAttribute('aria-current', 'location');
      else s.link.removeAttribute('aria-current');
    });
    if (parado.matches) return;
    var p = progresso();
    passos.forEach(function (el, i) {
      var j = JANELAS[i], v = Math.min(faixa(p, j[0], j[1]), 1 - faixa(p, j[2], j[3]));
      el.style.opacity = v;
      el.style.transform = 'translateY(' + ((p < j[1] ? 1 - v : v - 1) * 46).toFixed(1) + 'px)';
      el.style.pointerEvents = v > .5 ? '' : 'none';
    });
    // O véu escurece as folhas enquanto há números por cima delas.
    cena.style.setProperty('--veu', (.82 + .14 * faixa(p, .14, .24) * (1 - faixa(p, .42, .5))).toFixed(3));
    if (papeis) papeis.estado(suave(faixa(p, .34, .55)) + suave(faixa(p, .66, .86)));
    rolam.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > alt + 200) return;
      el.style.setProperty('--p', faixa(alt - r.top, 0, Math.min(alt, r.height) * .9).toFixed(4));
    });
  }
  var pedido = false;
  function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(rolar); } }

  /* Laço da cena: só roda com a abertura na tela e a aba visível. */
  var visivel = true, laco = 0;
  function quadro(t) {
    laco = 0;
    if (!papeis || !visivel || d.hidden || parado.matches) return;
    papeis.desenhar(t / 1000 + 20);
    laco = requestAnimationFrame(quadro);
  }
  function acordar() { if (!laco) laco = requestAnimationFrame(quadro); }

  function modo() {
    h.classList.toggle('mov', !parado.matches);
    if (parado.matches) {
      passos.forEach(function (el) { el.removeAttribute('style'); });
      rolam.forEach(function (el) { el.style.removeProperty('--p'); });
      if (papeis) { papeis.estado(0); papeis.desenhar(20); }
    }
    pedir();
    acordar();
  }

  new IntersectionObserver(function (es) { visivel = es[es.length - 1].isIntersecting; if (visivel) acordar(); }).observe(tela);
  d.addEventListener('visibilitychange', acordar);
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', function () {
    pedir();
    if (papeis && parado.matches) papeis.desenhar(20);
  });
  parado.addEventListener('change', modo);
  cena.addEventListener('pointermove', function (e) {
    if (papeis && e.pointerType === 'mouse') papeis.ponteiro(e.clientX / window.innerWidth * 2 - 1, 1 - e.clientY / window.innerHeight * 2);
  }, { passive: true });

  /* Entradas: uma vez por item. */
  var olho = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('visto'); olho.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  $$('.surge').forEach(function (el) { olho.observe(el); });

  /* Foco por teclado num texto da cena que está fora da vez: leva a rolagem até ele. */
  cena.addEventListener('focusin', function (e) {
    var i = passos.indexOf(e.target.closest('.passo'));
    if (i < 0 || parado.matches) return;
    var j = JANELAS[i], p = progresso();
    if (p >= j[0] && p <= j[3] && getComputedStyle(passos[i]).opacity > .5) return;
    window.scrollTo(0, cena.offsetTop + (cena.offsetHeight - window.innerHeight) * Math.max(0, Math.min(1, (j[1] + Math.min(j[2], 1)) / 2)));
  });

  /* Painéis das plataformas: altos demais para a janela só prendem quando o fim aparece. */
  var paineis = $$('.plat');
  function medir() {
    paineis.forEach(function (el) { el.style.setProperty('--sobra', Math.min(0, window.innerHeight - el.offsetHeight) + 'px'); });
  }
  new ResizeObserver(medir).observe(paineis[0].parentNode);
  window.addEventListener('resize', medir);

  /* O site mede a si mesmo no navegador de quem visita. */
  var painel = d.querySelector('.medidor');
  function medirSite() {
    var fora = 0, dentro = 0;
    performance.getEntriesByType('resource').forEach(function (r) {
      if (!/^https?:/.test(r.name)) return;
      if (new URL(r.name).origin === location.origin) dentro++; else fora++;
    });
    var valores = {
      cookies: d.cookie ? d.cookie.split(';').length : 0,
      terceiros: fora,
      formularios: d.forms.length,
      arquivos: dentro
    };
    $$('[data-mede]', painel).forEach(function (el) { el.textContent = valores[el.dataset.mede]; });
  }
  new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) medirSite(); }).observe(painel);

  modo();
})();
