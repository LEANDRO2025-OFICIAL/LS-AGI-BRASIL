/* Fechamento do mês: troca data-etapa (0 a 3) conforme a rolagem da trilha. Só atua com html.mov. */
(function () {
  'use strict';
  var d = document;
  var trilho = d.querySelector('.vm-trilho');
  var fig = d.querySelector('.vm-gesto');
  if (!trilho || !fig) return;
  var ativo = false;
  var agendado = false;

  function etapa() {
    agendado = false;
    var h = d.documentElement;
    if (!h.classList.contains('mov')) { fig.setAttribute('data-etapa', '3'); return; }
    var r = trilho.getBoundingClientRect();
    var total = r.height - window.innerHeight;
    var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
    var e = p < 0.14 ? 0 : p < 0.42 ? 1 : p < 0.7 ? 2 : 3;
    if (fig.getAttribute('data-etapa') !== String(e)) fig.setAttribute('data-etapa', String(e));
  }
  function pedir() { if (!agendado) { agendado = true; window.requestAnimationFrame(etapa); } }

  function ligar() {
    if (ativo) return;
    ativo = true;
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    etapa();
  }
  /* html.mov é posto pelo movimento.js (defer, antes deste arquivo) */
  ligar();
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { window.setTimeout(etapa, 50); });
})();
