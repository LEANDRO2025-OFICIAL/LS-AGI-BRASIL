/* Secretariado executivo: troca data-etapa (0 a 3) conforme a rolagem da trilha. Só atua com html.mov. */
(function () {
  'use strict';
  var d = document;
  var trilho = d.querySelector('.vm-trilho');
  var fig = d.querySelector('.vm-gesto');
  if (!trilho || !fig) return;
  var agendado = false;

  function etapa() {
    agendado = false;
    if (!d.documentElement.classList.contains('mov')) { fig.setAttribute('data-etapa', '3'); return; }
    var r = trilho.getBoundingClientRect();
    var total = r.height - window.innerHeight;
    var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
    var e = p < 0.14 ? 0 : p < 0.4 ? 1 : p < 0.68 ? 2 : 3;
    if (fig.getAttribute('data-etapa') !== String(e)) fig.setAttribute('data-etapa', String(e));
  }
  function pedir() { if (!agendado) { agendado = true; window.requestAnimationFrame(etapa); } }

  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  etapa();
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { window.setTimeout(etapa, 50); });
})();
