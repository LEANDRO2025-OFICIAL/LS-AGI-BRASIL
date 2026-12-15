/* Obras paralisadas: a fase da linha do tempo acompanha a rolagem. Sem html.mov, fica o estado final estático. */
(function () {
  'use strict';
  var fig = document.getElementById('obra');
  if (!fig) return;
  var nos = Array.prototype.slice.call(fig.querySelectorAll('.no'));
  var atual = -1;
  var agendado = false;

  function aplicar(fase) {
    if (fase === atual) return;
    atual = fase;
    fig.setAttribute('data-fase', String(fase));
    nos.forEach(function (n) {
      n.classList.toggle('on', Number(n.getAttribute('data-f')) <= fase);
    });
  }

  function calcular() {
    agendado = false;
    var h = document.documentElement;
    if (!h.classList.contains('mov')) { aplicar(4); return; }
    var r = fig.getBoundingClientRect();
    var vh = window.innerHeight || 700;
    // 0 quando o topo entra pela base da janela; 1 quando a base chega a 55% da janela.
    var total = r.height + vh * 0.45;
    var p = (vh - r.top) / total;
    var fase = p < 0.08 ? 0 : p < 0.34 ? 1 : p < 0.56 ? 2 : p < 0.78 ? 3 : 4;
    aplicar(fase);
  }
  function pedir() { if (!agendado) { agendado = true; window.requestAnimationFrame(calcular); } }

  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  // movimento.js pode ligar html.mov depois; reavalia logo após o carregamento.
  window.addEventListener('load', function () { setTimeout(pedir, 50); });
  pedir();
})();
