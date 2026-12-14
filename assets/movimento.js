/* Movimento do site. Sem GSAP ou com movimento reduzido, o conteúdo fica estático. */
(function () {
  'use strict';

  var d = document;
  var h = d.documentElement;

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduzido = function () { return !!(mq && mq.matches); };
  var temGsap = function () { return !!(window.gsap && window.ScrollTrigger); };

  function $(sel, ctx) { return (ctx || d).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }

  /* ---------- Cabeçalho: seção atual (não é animação, vale sempre) ---------- */
  function iniciarBarra() {
    var links = $$('.topo .menu a[href^="#"]');
    if (!links.length) return;
    var secoes = [];
    $$('main > section[id]').forEach(function (el) {
      var link = links.filter(function (a) { return a.getAttribute('href') === '#' + el.id; })[0];
      if (link) secoes.push({ el: el, link: link });
    });
    var agendado = false;
    function atualizar() {
      agendado = false;
      var linha = window.innerHeight * 0.35;
      var atual = null;
      secoes.forEach(function (s) {
        var r = s.el.getBoundingClientRect();
        if (r.top <= linha && r.bottom > linha) atual = s.link;
      });
      links.forEach(function (a) {
        if (a === atual) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
    function pedir() { if (!agendado) { agendado = true; window.requestAnimationFrame(atualizar); } }
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    atualizar();
  }

  /* Uma entrada por página. O GSAP conduz o relógio e a Web Animations API
     desenha os quadros sem gravar atributos style. */
  function iniciarBalcao() {
    var balcao = $('[data-mov-balcao]');
    if (!balcao || !window.gsap || !window.IntersectionObserver || !balcao.animate || reduzido()) return;

    var efeitos = [];
    var timeline;
    var observador = new IntersectionObserver(function (entradas) {
      if (!entradas.some(function (entrada) { return entrada.isIntersecting; })) return;
      observador.disconnect();
      if (balcao.contains(d.activeElement) || reduzido()) { encerrar(); return; }

      h.classList.add('mov');
      balcao.classList.add('balcao-entrando');
      var vertical = getComputedStyle(balcao).getPropertyValue('--balcao-eixo').trim() === 'y';
      var lados = $$('.balcao-lado', balcao);
      var eixo = vertical ? 'Y' : 'X';

      function preparar(el, de, para) {
        var efeito = el.animate([de, para], { duration: 1000, fill: 'both' });
        efeito.pause();
        efeito.currentTime = 0;
        efeitos.push(efeito);
        return efeito;
      }

      function conduzir(efeito, duracao, inicio) {
        var progresso = { ms: 0 };
        timeline.to(progresso, {
          ms: 1000,
          duration: duracao,
          onUpdate: function () { efeito.currentTime = progresso.ms; }
        }, inicio);
      }

      try {
        timeline = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: encerrar });
        var traco = vertical ? 'scaleX' : 'scaleY';
        var divisoria = $('.balcao-divisoria', balcao);
        conduzir(preparar(divisoria, { transform: traco + '(0)' }, { transform: traco + '(1)' }), 0.55, 0);
        lados.forEach(function (lado, i) {
          var transladar = 'translate' + eixo;
          var distancia = i === 0 ? -22 : 22;
          conduzir(preparar(lado, {
            opacity: 0,
            transform: transladar + '(' + distancia + 'px)'
          }, { opacity: 1, transform: transladar + '(0)' }), 0.62, 0.14 + i * 0.08);
        });
      } catch (e) {
        encerrar();
      }
    }, { rootMargin: '0px 0px -12% 0px' });

    function encerrar() {
      observador.disconnect();
      if (timeline) timeline.kill();
      efeitos.forEach(function (efeito) { efeito.cancel(); });
      efeitos.length = 0;
      balcao.classList.remove('balcao-entrando');
      h.classList.remove('mov');
      balcao.removeEventListener('focusin', encerrar);
      if (mq && mq.removeEventListener) mq.removeEventListener('change', encerrar);
    }

    balcao.addEventListener('focusin', encerrar);
    if (mq && mq.addEventListener) mq.addEventListener('change', encerrar);
    observador.observe(balcao);
  }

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
    iniciarBarra();
    if (d.body.classList.contains('inicio')) { iniciarBalcao(); return; }
    ligar();
    var mudou = function () { if (reduzido()) desligar(); else ligar(); };
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', mudou); else if (mq.addListener) mq.addListener(mudou); }
  }

  /* Sem a gsap não se põe html.mov: a página fica estática. */
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
