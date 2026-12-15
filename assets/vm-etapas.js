/* A ilustração completa é o estado padrão, inclusive sem movimento.js. */
(function () {
  'use strict';
  var trilho = document.querySelector('.vm-trilho');
  if (!trilho || !window.gsap || !window.ScrollTrigger) return;
  var figura = trilho.querySelector('.vm-gesto');

  function iniciar() {
    if (!document.documentElement.classList.contains('mov')) return;
    trilho.classList.add('vm-ativo');
    function mostrar(rolagem) {
      var p = rolagem.progress;
      var etapa = p < .15 ? '0' : p < .43 ? '1' : p < .71 ? '2' : '3';
      if (figura.dataset.etapa !== etapa) figura.dataset.etapa = etapa;
    }
    ScrollTrigger.create({
      trigger: trilho,
      start: 'top 76px',
      end: 'bottom bottom',
      onRefresh: mostrar,
      onUpdate: mostrar
    });
    return function () {
      trilho.classList.remove('vm-ativo');
      figura.dataset.etapa = '3';
    };
  }

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (min-height: 600px)', iniciar);
})();
