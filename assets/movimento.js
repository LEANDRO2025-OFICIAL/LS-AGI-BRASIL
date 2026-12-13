/*
 * LS AGI Brasil: movimento do site.
 * Depende de GSAP e ScrollTrigger (assets/vendor). Sem JS, com prefers-reduced-motion ou sem a GSAP,
 * a página fica inteira e estática: os estados iniciais ocultos só existem sob html.mov.
 * Só transform e opacity (mais o traçado do SVG decorativo). Sem pin.
 */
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

  /* ---------- Movimento ---------- */
  var ctx = null;          // gsap.context
  var restaurar = [];      // desfaz alterações fora do alcance do gsap
  var infinitos = [];      // tweens contínuos do SVG, pausados fora da tela
  var vivo = false;
  var pt = (h.lang || '').indexOf('pt') === 0;

  function formatar(v, dec) {
    return v.toLocaleString(pt ? 'pt-BR' : 'en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  /* O texto final fica no HTML; o contador parte de zero e termina nele. */
  function contador(el) {
    var final = el.textContent;
    var m = final.match(/\d+(?:[.,]\d+)?/);
    if (!m) return null;
    var num = m[0];
    var dec = 0;
    var sep = num.match(/[.,](\d+)$/);
    if (sep) {
      if (sep[1].length === 3) return null; // separador de milhar: não anima
      dec = sep[1].length;
    }
    var alvo = parseFloat(num.replace(',', '.'));
    if (isNaN(alvo)) return null;
    var pre = final.slice(0, m.index);
    var pos = final.slice(m.index + num.length);
    var obj = { v: 0 };
    function pintar() { el.textContent = pre + formatar(obj.v, dec) + pos; }
    pintar();
    restaurar.push(function () { el.textContent = final; });
    return function (duracao) {
      return gsap.to(obj, {
        v: alvo, duration: duracao || 1.2, ease: 'power2.out',
        onUpdate: pintar,
        onComplete: function () { el.textContent = final; }
      });
    };
  }

  function aoEntrar(gatilho, inicio, fn) {
    if (!gatilho) return;
    var feito = false;
    function ir(self) { if (feito) return; feito = true; self.kill(); fn(); }
    ScrollTrigger.create({ trigger: gatilho, start: inicio || 'top 88%', onEnter: ir, onLeave: ir });
  }

  /* Revela em lotes com stagger. O CSS esconde (html.mov); aqui só se mostra, uma vez por item. */
  function revelar(itens, y) {
    if (!itens.length) return;
    var lote = [], agendado = null;
    function soltar() {
      agendado = null;
      var l = lote.splice(0);
      gsap.to(l, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.09, clearProps: 'transform' });
    }
    gsap.set(itens, { y: y || 18 });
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

  /* ----- Abertura: título por linhas ----- */
  function dividirTitulo(h1) {
    var original = h1.innerHTML;
    var texto = h1.textContent.trim().replace(/\s+/g, ' ');
    h1.textContent = '';
    var palavras = texto.split(' ').map(function (p) {
      var s = d.createElement('span');
      s.style.display = 'inline-block';
      s.textContent = p;
      h1.appendChild(s);
      h1.appendChild(d.createTextNode(' '));
      return s;
    });
    var linhas = [], ultimo = null, topo = null;
    palavras.forEach(function (s) {
      if (topo === null || Math.abs(s.offsetTop - topo) > 2) { topo = s.offsetTop; ultimo = []; linhas.push(ultimo); }
      ultimo.push(s.textContent);
    });
    h1.textContent = '';
    var internos = linhas.map(function (ps, i) {
      var ext = d.createElement('span');
      ext.className = 'linha-h1';
      var int = d.createElement('span');
      int.textContent = ps.join(' ');
      ext.appendChild(int);
      h1.appendChild(ext);
      if (i < linhas.length - 1) h1.appendChild(d.createTextNode(' '));
      return int;
    });
    restaurar.push(function () { h1.innerHTML = original; });
    return { internos: internos, original: original };
  }

  function abertura() {
    var topo = $('.topo');
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    var texto = $$('.abertura-texto > *');
    var h1 = $('.abertura-texto h1');
    var fundo = $('.abertura-fundo');
    var cartoes = $$('.balcao > *');

    if (fundo) tl.to(fundo, { opacity: 1, duration: 1.4, ease: 'power1.out' }, 0);
    if (topo) tl.from(topo, { opacity: 0, y: -10, duration: 0.5, clearProps: 'transform,opacity' }, 0);
    texto.forEach(function (el, i) {
      if (el === h1) return;
      tl.fromTo(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.55, clearProps: 'transform' }, 0.15 + i * 0.16);
    });
    if (h1) {
      var div = dividirTitulo(h1);
      gsap.set(h1, { opacity: 1 });
      tl.from(div.internos, { yPercent: 115, duration: 0.75, stagger: 0.11 }, 0.1);
      tl.add(function () { h1.innerHTML = div.original; }, '>');
    }
    if (cartoes.length) tl.fromTo(cartoes, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.16, clearProps: 'transform' }, 0.5);
    return tl;
  }

  /* ----- Abertura: plataforma em camadas (SVG decorativo) ----- */
  function plataforma() {
    var fundo = $('.abertura-fundo');
    if (!fundo) return;
    var fios = $$('.fio', fundo);
    if (!fios.length) return;
    gsap.to(fios, { strokeDashoffset: 0, duration: 3.6, ease: 'power1.inOut', stagger: 0.3, delay: 0.3 });
    gsap.fromTo($$('.plano-topo', fundo), { opacity: 0 }, { opacity: 1, duration: 2, delay: 1.6 });

    var grupo = $('.pulsos', fundo);
    var ns = 'http://www.w3.org/2000/svg';
    if (grupo) {
      $$('.liga', fundo).forEach(function (fio, i) {
        var c = d.createElementNS(ns, 'circle');
        c.setAttribute('class', 'pulso');
        c.setAttribute('r', '3.5');
        grupo.appendChild(c);
        gsap.set(c, { opacity: 0 });
        var comp = fio.getTotalLength();
        var prog = { t: 0 };
        infinitos.push(gsap.to(prog, {
          t: 1, duration: 6 + (i % 3) * 1.5, ease: 'none', repeat: -1, delay: 3 + i * 1.1, repeatDelay: 1.5 + (i % 3),
          onUpdate: function () {
            var p = fio.getPointAtLength(prog.t * comp);
            gsap.set(c, { x: p.x, y: p.y, opacity: Math.sin(Math.PI * prog.t) });
          }
        }));
      });
      restaurar.push(function () { $$('.pulso', fundo).forEach(function (c) { c.parentNode.removeChild(c); }); });
    }
    $$('.no', fundo).forEach(function (n, i) {
      infinitos.push(gsap.fromTo(n, { opacity: 0.4 }, { opacity: 1, duration: 2.2 + (i % 3) * 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.3 }));
    });
    ScrollTrigger.create({
      trigger: $('.abertura'), start: 'top bottom', end: 'bottom top',
      onToggle: function (self) { infinitos.forEach(function (t) { if (self.isActive) t.resume(); else t.pause(); }); }
    });
  }

  /* ----- Seções da home e páginas de produto ----- */
  var itensSecao = [];
  /* Marca os itens na hora em que html.mov entra, para o CSS já os esconder sem piscar. */
  function marcar() {
    var itens;
    if ($('.abertura')) {
      itens = $$('.revela, .titulo-secao, .intro-secao, .problema h2, .problema-texto p, .prod, .principio, .estagio-lista > div, .estagio h2, .fundador h2, .mapa .filtros, .mapa-contagem');
    } else {
      itens = $$('main > section > .int > *, .p-grade > *, .p-listas-grade > *, .p-fatos .int > *').filter(function (el) {
        return !el.classList.contains('p-grade') && !el.classList.contains('p-listas-grade');
      });
    }
    itensSecao = itens.filter(function (el, i, a) {
      if (el.closest('.abertura')) return false;
      return a.indexOf(el) === i && !a.some(function (o) { return o !== el && o.contains(el); });
    });
    itensSecao.forEach(function (el) { el.classList.add('mov-item'); });
  }

  function secoes() {
    revelar(itensSecao, 18);
    $$('.numero strong, .fundador-numero strong').forEach(function (el) {
      var c = contador(el);
      if (c) aoEntrar(el.parentNode, 'top 90%', function () { c(1.4); });
    });
  }

  function desligar() {
    vivo = false;
    h.classList.remove('mov');
    if (ctx) { ctx.revert(); ctx = null; }
    restaurar.splice(0).reverse().forEach(function (fn) { try { fn(); } catch (e) { /* nada */ } });
    if (window.ScrollTrigger) ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    infinitos.length = 0;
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
        ctx = gsap.context(function () {
          plataforma();
          secoes();
          abertura();
        });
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
    ligar();
    var mudou = function () { if (reduzido()) desligar(); else ligar(); };
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', mudou); else if (mq.addListener) mq.addListener(mudou); }
  }

  /* Sem a gsap não se põe html.mov: a página fica estática. */
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
