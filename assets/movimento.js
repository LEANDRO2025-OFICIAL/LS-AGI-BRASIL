/* Movimento do site. Sem GSAP ou com movimento reduzido, o conteúdo fica estático. */
(function () {
  'use strict';

  var d = document;
  var h = d.documentElement;

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduzido = function () { return !!(mq && mq.matches); };
  var temGsap = function () { return !!(window.gsap && window.ScrollTrigger); };

  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }

  var ctx = null;
  var vivo = false;
  var itensSecao = [];

  function marcar() {
    var itens = $$('main > section > .int > *, .p-grade > *, .p-listas-grade > *, .p-fatos .int > *').filter(function (el) {
      return !el.classList.contains('p-grade') && !el.classList.contains('p-listas-grade');
    });
    itensSecao = itens.filter(function (el, i, a) {
      return a.indexOf(el) === i && !a.some(function (o) { return o !== el && o.contains(el); });
    });
    itensSecao.forEach(function (el) { el.classList.add('mov-item'); });
  }

  /* Revela em lotes com stagger. O CSS esconde (html.mov); aqui só se mostra, uma vez por item. */
  function revelar(itens) {
    if (!itens.length) return;
    var lote = [], agendado = null;
    function soltar() {
      agendado = null;
      var l = lote.splice(0);
      gsap.to(l, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.09, clearProps: 'transform' });
    }
    gsap.set(itens, { y: 18 });
    itens.forEach(function (el) {
      var feito = false;
      function mostrar(self) {
        if (feito) return;
        feito = true;
        self.kill();
        lote.push(el);
        if (!agendado) agendado = gsap.delayedCall(0.06, soltar);
      }
      /* onLeave cobre a rolagem rápida que passa do item sem parar nele */
      ScrollTrigger.create({ trigger: el, start: 'top 90%', onEnter: mostrar, onLeave: mostrar });
    });
  }

  function desligar() {
    vivo = false;
    h.classList.remove('mov');
    if (ctx) { ctx.revert(); ctx = null; }
    if (window.ScrollTrigger) ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    $$('.mov-item').forEach(function (el) { el.classList.remove('mov-item'); });
  }

  function ligar() {
    if (vivo || reduzido() || !temGsap()) return;
    vivo = true;
    gsap.registerPlugin(ScrollTrigger);
    h.classList.add('mov');
    // As vitrines têm coreografia própria em vm-cena.js.
    if (d.body.hasAttribute('data-vitrine')) return;
    marcar();
    var pronto = function () {
      if (!vivo) return;
      try {
        ctx = gsap.context(function () { revelar(itensSecao); });
        ScrollTrigger.refresh();
      } catch (e) {
        if (window.console) console.warn('movimento desligado:', e);
        desligar();
      }
    };
    var fontes = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
    Promise.race([fontes, new Promise(function (r) { setTimeout(r, 700); })]).then(pronto);
  }

  function iniciar() {
    ligar();
    var mudou = function () { if (reduzido()) desligar(); else ligar(); };
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', mudou); else if (mq.addListener) mq.addListener(mudou); }
  }

  /* Sem a gsap não se põe html.mov: a página fica estática. */
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
