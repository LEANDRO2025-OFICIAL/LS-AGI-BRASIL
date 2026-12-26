/* Página inicial: cabeçalho conforme a faixa, seção atual no menu, painéis e medição do próprio site.
   A cena da abertura e as entradas ficam em abertura.js. */
(function () {
  'use strict';

  var d = document, topo = d.getElementById('topo');
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  var noites = $$('.noite').map(function (el) { return { el: el }; });
  var secoes = $$('.menu a[href^="#"]').map(function (a) { return { link: a, el: d.querySelector(a.hash) }; });
  var paineis = $$('.plat'), pedido = 0;

  // As posições só mudam com o tamanho da página; na rolagem ninguém mede nada.
  function medir() {
    paineis.forEach(function (el) { el.style.setProperty('--sobra', Math.min(0, window.innerHeight - el.offsetHeight) + 'px'); });
    noites.concat(secoes).forEach(function (s) { var r = s.el.getBoundingClientRect(); s.y = r.top + window.scrollY; s.fim = s.y + r.height; });
    pedir();
  }
  function rolar() {
    pedido = 0;
    var y = window.scrollY, linha = y + window.innerHeight * .35;
    topo.classList.toggle('noite-atras', noites.some(function (n) { return n.y <= y + 40 && n.fim > y + 40; }));
    secoes.forEach(function (s) {
      if (s.y <= linha && s.fim > linha) s.link.setAttribute('aria-current', 'location');
      else s.link.removeAttribute('aria-current');
    });
  }
  function pedir() { if (!pedido) pedido = requestAnimationFrame(rolar); }
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', medir);
  new ResizeObserver(medir).observe(d.body);

})();
