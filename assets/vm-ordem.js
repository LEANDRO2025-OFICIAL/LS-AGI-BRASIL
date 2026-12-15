/* Ordem cronológica: a fase da cena acompanha a rolagem. Sem html.mov, fica o estado final estático. */
(function () {
  'use strict';
  var fig = document.getElementById('fila');
  if (!fig) return;
  var atual = -1;
  var agendado = false;

  function aplicar(fase) {
    if (fase === atual) return;
    atual = fase;
    fig.setAttribute('data-fase', String(fase));
  }

  function calcular() {
    agendado = false;
    if (!document.documentElement.classList.contains('mov')) { aplicar(4); return; }
    var r = fig.getBoundingClientRect();
    var vh = window.innerHeight || 700;
    var p = (vh - r.top) / (r.height + vh * 0.45);
    aplicar(p < 0.08 ? 0 : p < 0.3 ? 1 : p < 0.5 ? 2 : p < 0.7 ? 3 : 4);
  }
  function pedir() { if (!agendado) { agendado = true; window.requestAnimationFrame(calcular); } }

  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  window.addEventListener('load', function () { setTimeout(pedir, 50); });
  pedir();
})();
