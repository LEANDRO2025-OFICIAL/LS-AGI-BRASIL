/* Fim da emergência: o arco de 12 meses (ilustração) enche conforme a rolagem; os avisos acendem em seus pontos. Sem html.mov, fica o estado final estático. */
(function () {
  'use strict';
  var fig = document.getElementById('rel');
  if (!fig) return;
  var arco = document.getElementById('rel-arco');
  var avs = Array.prototype.slice.call(fig.querySelectorAll('.rel-av'));
  var ps = Array.prototype.slice.call(fig.querySelectorAll('.rel-p'));
  var agendado = false;

  function aplicar(p) {
    var passo = 0;
    avs.forEach(function (a, i) {
      var on = p >= Number(a.getAttribute('data-f'));
      a.classList.toggle('on', on);
      if (on) passo = i + 1;
    });
    if (p >= 1) passo = 4;
    fig.setAttribute('data-passo', String(passo));
    ps.forEach(function (el) { el.classList.toggle('on', Number(el.getAttribute('data-p')) <= passo); });
    arco.setAttribute('stroke-dashoffset', String(100 - 100 * p));
  }

  function calcular() {
    agendado = false;
    if (!document.documentElement.classList.contains('mov')) { aplicar(1); return; }
    var r = fig.getBoundingClientRect();
    var vh = window.innerHeight || 700;
    var total = r.height + vh * 0.2;
    var p = (vh * 0.9 - r.top) / total;
    aplicar(Math.max(0, Math.min(1, p)));
  }
  function pedir() { if (!agendado) { agendado = true; window.requestAnimationFrame(calcular); } }

  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  window.addEventListener('load', function () { setTimeout(pedir, 50); });
  pedir();
})();
