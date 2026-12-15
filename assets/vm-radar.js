/* Radar de transferências: a fase (pontos, filtro, lista) acompanha a rolagem. Sem html.mov, fica o estado final. */
(function () {
  'use strict';
  var fig = document.getElementById('radar');
  if (!fig) return;
  var atual = -1;
  var agendado = false;

  function aplicar(f) {
    if (f === atual) return;
    atual = f;
    fig.setAttribute('data-fase', String(f));
  }

  function calcular() {
    agendado = false;
    if (!document.documentElement.classList.contains('mov')) { aplicar(3); return; }
    var r = fig.getBoundingClientRect();
    var vh = window.innerHeight || 700;
    var p = (vh - r.top) / (r.height + vh * 0.45);
    aplicar(p < 0.1 ? 0 : p < 0.35 ? 1 : p < 0.6 ? 2 : 3);
  }
  function pedir() { if (!agendado) { agendado = true; window.requestAnimationFrame(calcular); } }

  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  window.addEventListener('load', function () { setTimeout(pedir, 50); });
  pedir();
})();
