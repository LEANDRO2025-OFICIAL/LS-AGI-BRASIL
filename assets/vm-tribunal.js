/* Desdobra as camadas da mensagem ao rolar. O CSS só esconde sob html.mov. */
(function () {
  'use strict';
  var itens = document.querySelectorAll('.tc-camada, .tc-regra');
  if (!itens.length) return;
  function abrir(el) { el.classList.add('aberta'); }
  if (!('IntersectionObserver' in window)) { itens.forEach(abrir); return; }
  var vistos = 0;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      io.unobserve(el);
      setTimeout(function () { abrir(el); }, (vistos++ % 4) * 160);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  itens.forEach(function (el) { io.observe(el); });
})();
