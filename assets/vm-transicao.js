/* Liga a animação da régua quando a figura entra na tela. Só marca uma classe. */
(function () {
  'use strict';
  var fig = document.querySelector('.vm');
  if (!fig) return;
  var ligar = function () { fig.classList.add('vm-roda'); };
  if (!('IntersectionObserver' in window)) { ligar(); return; }
  var io = new IntersectionObserver(function (es) {
    if (es.some(function (e) { return e.isIntersecting; })) { ligar(); io.disconnect(); }
  }, { threshold: 0.3 });
  io.observe(fig);
})();
