/* Efeitos das seções da home, abaixo da abertura. Um gesto por seção, ligado ao conteúdo.
   Roda só com GSAP + ScrollTrigger e sem prefers-reduced-motion. Não altera texto: o que
   muda de forma temporária (contagens) volta ao valor escrito no HTML. */
(function () {
  'use strict';

  var d = document;
  var g = window.gsap;
  var ST = window.ScrollTrigger;
  if (!g || !ST || !d.body.classList.contains('inicio')) return;
  g.registerPlugin(ST);

  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }

  var M = 12; // folga do recorte, para o contorno de foco não ser cortado
  function ins(t, r, b, l) { return 'inset(' + t + 'px ' + r + 'px ' + b + 'px ' + l + 'px)'; }
  var MOSTRA = ins(-M, -M, -M, -M);
  /* Recorte que esconde tudo; o lado diz de onde a revelação começa. */
  function oculto(el, de) {
    var w = el.offsetWidth + M, h = el.offsetHeight + M;
    if (de === 'cima') return ins(-M, -M, h, -M);      // revela de cima para baixo
    if (de === 'baixo') return ins(h, -M, -M, -M);     // revela de baixo para cima
    if (de === 'esq') return ins(-M, w, -M, -M);       // revela da esquerda para a direita
    return ins(-M, -M, -M, w);                          // revela da direita para a esquerda
  }

  var mm = g.matchMedia();
  mm.add({
    ok: '(prefers-reduced-motion: no-preference)',
    largo: '(min-width: 760px)',
    fino: '(hover: hover) and (pointer: fine) and (min-width: 900px)'
  }, function (ctx) {
    var c = ctx.conditions;
    if (!c.ok) return;
    var largo = c.largo, fino = c.fino;
    var desfazer = [];
    var pend = [];

    function limpar(f) { desfazer.push(f); }
    function pre(el) { el.classList.add('pre'); limpar(function () { el.classList.remove('pre'); }); }
    function prop(el, nome, valor) {
      el.style.setProperty(nome, valor);
      limpar(function () { el.style.removeProperty(nome); });
    }
    function ouvir(alvo, tipo, fn, cap) {
      alvo.addEventListener(tipo, fn, cap);
      limpar(function () { alvo.removeEventListener(tipo, fn, cap); });
    }
    /* Dispara uma vez quando o topo do elemento passa de frac da janela; cobre a rolagem que pula a seção. */
    function quando(el, frac, fn) {
      var feito = false;
      var o = { el: el, frac: frac, go: function () { if (feito) return; feito = true; fn(); } };
      pend.push(o);
      ST.create({ trigger: el, start: 'top ' + Math.round(frac * 100) + '%', onEnter: o.go, onLeave: o.go });
    }
    function varrer() {
      pend.forEach(function (o) { if (o.el.getBoundingClientRect().top < window.innerHeight * o.frac) o.go(); });
    }
    /* Revela itens em lotes com stagger, na ordem em que a rolagem os alcança. */
    function lote(itens, de, extra) {
      if (!itens.length) return;
      var fila = [], espera = null;
      g.set(itens, Object.assign({ opacity: 0 }, de));
      function soltar() {
        espera = null;
        var l = fila.splice(0);
        g.to(l, Object.assign({ opacity: 1, x: 0, y: 0, duration: .75, stagger: .08, ease: 'power3.out', overwrite: 'auto', clearProps: 'opacity,transform' }, extra || {}, { stagger: Math.min((extra && extra.stagger) || .08, .7 / l.length) }));
      }
      itens.forEach(function (el) {
        quando(el, .92, function () {
          fila.push(el);
          if (!espera) espera = g.delayedCall(.05, soltar);
        });
      });
    }
    function sobe(el, y, gatilho, frac) {
      if (!el) return;
      g.set(el, { opacity: 0, y: y });
      quando(gatilho || el, frac || .88, function () {
        g.to(el, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', clearProps: 'opacity,transform' });
      });
    }
    function titulo(el, de, extra) {
      if (!el) return;
      var base = largo ? { clipPath: oculto(el, de), y: 22 } : { opacity: 0, y: 22 };
      g.set(el, base);
      quando(el, .9, function () {
        g.to(el, Object.assign({ opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', clearProps: 'clipPath,opacity,transform' }, largo ? { clipPath: MOSTRA } : {}, extra || {}));
      });
    }

    /* ---------- Números: contagem a partir do valor escrito, com a linha que se desenha ---------- */
    (function () {
      var grade = $('.numeros-grade');
      if (!grade) return;
      var tl = g.timeline({ paused: true });
      $$('.numero', grade).forEach(function (it, i) {
        var forte = $('strong', it), rotulo = $('span', it);
        var txt = forte.textContent, alvo = parseInt(txt, 10), t = i * .3;
        var o = { v: 0 };
        pre(it);
        prop(it, '--atraso', (t).toFixed(2) + 's');
        forte.textContent = '0';
        limpar(function () { forte.textContent = txt; });
        g.set(forte, largo ? { clipPath: oculto(forte, 'baixo'), y: 26 } : { opacity: 0, y: 18 });
        g.set(rotulo, { opacity: 0, y: 10 });
        tl.call(function () { it.classList.remove('pre'); }, null, t);
        tl.to(forte, Object.assign({ opacity: 1, y: 0, duration: .8, ease: 'power3.out', clearProps: 'clipPath,opacity,transform' }, largo ? { clipPath: MOSTRA } : {}), t);
        tl.to(o, {
          v: alvo, duration: 1.1 + Math.min(alvo, 100) / 100 * .9, ease: 'power2.out',
          onUpdate: function () { forte.textContent = String(Math.round(o.v)); },
          onComplete: function () { forte.textContent = txt; }
        }, t);
        tl.to(rotulo, { opacity: 1, y: 0, duration: .7, ease: 'power2.out', clearProps: 'opacity,transform' }, t + .35);
      });
      var fonte = $('.numeros-fonte');
      sobe(fonte, 10, fonte, .98);
      quando(grade, .86, function () { tl.play(); });
    })();

    /* ---------- Problema: frases que se revelam por recorte, na ordem da leitura ---------- */
    (function () {
      var sec = $('.problema');
      if (!sec) return;
      titulo($('h2', sec), 'cima', { duration: 1.3 });
      $$('.problema-texto p', sec).forEach(function (p) {
        if (largo) {
          g.fromTo(p, { clipPath: oculto(p, 'cima'), y: 10 }, {
            clipPath: MOSTRA, y: 0, ease: 'none',
            scrollTrigger: { trigger: p, start: 'top 92%', end: 'top 58%', scrub: .5 }
          });
        } else {
          sobe(p, 22);
        }
      });
    })();

    /* ---------- Plataforma: as camadas se montam de baixo para cima, entrando de lados alternados ---------- */
    (function () {
      var sec = $('#plataforma');
      var cam = $$('.camadas .camada', sec).reverse();
      if (!cam.length) return;
      titulo($('.titulo-secao', sec), 'esq');
      sobe($('.intro-secao', sec), 18);
      var tl = g.timeline(largo
        ? { scrollTrigger: { trigger: '.camadas', start: 'top 88%', end: 'bottom 80%', scrub: .7 } }
        : { paused: true });
      cam.forEach(function (el, i) {
        var chips = $$('.camada-itens span', el), nome = $('.camada-nome', el), t = i * .85;
        if (largo) {
          var lado = i % 2 ? 'dir' : 'esq';
          tl.fromTo(el, { clipPath: oculto(el, lado) }, { clipPath: MOSTRA, duration: 1, ease: 'power2.inOut' }, t);
        } else {
          tl.fromTo(el, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: .8, ease: 'power3.out' }, t * .45);
        }
        tl.fromTo(nome, { opacity: 0, x: i % 2 ? 24 : -24 }, { opacity: 1, x: 0, duration: .7, ease: 'power2.out' }, t + .25);
        tl.fromTo(chips, { opacity: 0, y: 12, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: .6, ease: 'back.out(1.6)', stagger: .07 }, t + .35);
      });
      if (!largo) quando($('.camadas'), .9, function () { tl.play(); });
    })();

    /* ---------- Produtos: dois lados entram de lados opostos, as gravuras se desenham, cartões inclinam ---------- */
    (function () {
      var sec = $('#produtos');
      var duplo = $('.balcao-produtos', sec);
      if (!duplo) return;
      titulo($('.titulo-secao', sec), 'baixo');
      sobe($('.intro-secao', sec), 18);
      var lados = $$('.balcao-lado', duplo), divisoria = $('.balcao-divisoria', duplo), gravuras = $$('.gravura', duplo);
      var dx = largo ? 110 : 28;
      var tl = g.timeline({ paused: true });
      lados.forEach(function (el, i) {
        g.set(el, { opacity: 0, x: i ? dx : -dx });
        tl.to(el, { opacity: 1, x: 0, duration: 1.1, ease: 'power3.out' }, 0);
      });
      g.set(divisoria, largo ? { scaleY: 0 } : { scaleX: 0 });
      tl.to(divisoria, { scaleX: 1, scaleY: 1, duration: 1.1, ease: 'power2.inOut' }, .1);
      gravuras.forEach(function (sv, i) {
        g.set(sv, Object.assign({ opacity: 0, strokeDasharray: 900, strokeDashoffset: 900 }, largo ? { clipPath: oculto(sv, 'baixo') } : {}));
        tl.to(sv, { opacity: 1, duration: .6, ease: 'none' }, .5 + i * .15);
        tl.to(sv, Object.assign({ strokeDashoffset: 0, duration: 1.9, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset,clipPath,opacity' }, largo ? { clipPath: MOSTRA } : {}), .5 + i * .15);
      });
      quando(duplo, .82, function () { tl.play(); });

      var apoio = $$('.prods-apoio .prod', sec);
      lote(apoio, largo ? { x: -46 } : { y: 20 }, { duration: .9, stagger: .14 });
      sobe($('.prods-nota', sec), 14);

      if (fino) {
        lados.forEach(function (el) {
          var rx = g.quickTo(el, 'rotationX', { duration: .6, ease: 'power3.out' });
          var ry = g.quickTo(el, 'rotationY', { duration: .6, ease: 'power3.out' });
          g.set(el, { transformPerspective: 1100 });
          ouvir(el, 'pointermove', function (e) {
            if (e.pointerType !== 'mouse') return;
            var r = el.getBoundingClientRect();
            var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
            ry((px - .5) * 6);
            rx((.5 - py) * 4);
            el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            el.style.setProperty('--my', (e.clientY - r.top) + 'px');
            el.classList.add('brilho');
          });
          ouvir(el, 'pointerleave', function () {
            rx(0); ry(0);
            el.classList.remove('brilho');
          });
          limpar(function () { el.classList.remove('brilho'); el.style.removeProperty('--mx'); el.style.removeProperty('--my'); });
        });
      }
    })();

    /* ---------- Suítes: os dois lados se abrem a partir da divisória central ---------- */
    (function () {
      var sec = $('#suites');
      var bal = $('.balcao-suites', sec);
      if (!bal) return;
      titulo($('.titulo-secao', sec), 'cima');
      sobe($('.intro-secao', sec), 18);
      var arts = $$('.suite', bal);
      pre(bal);
      quando(bal, .8, function () { bal.classList.remove('pre'); });
      arts.forEach(function (a, i) {
        if (largo) {
          g.set(a, { clipPath: oculto(a, i ? 'esq' : 'dir') });
          quando(a, .8, function () {
            g.to(a, { clipPath: MOSTRA, duration: 1.4, ease: 'power3.inOut', clearProps: 'clipPath' });
          });
        } else {
          sobe(a, 36, a, .9);
        }
        lote($$('.ciclo-etapa', a), { x: -28 }, { stagger: .12 });
        lote($$('.colunas-status .lista li', a), { x: 22, y: 0 }, { stagger: .05, duration: .6 });
        var tela = $('.tela', a);
        if (tela) {
          if (largo) {
            g.set(tela, { clipPath: oculto(tela, 'baixo') });
            quando(tela, .9, function () { g.to(tela, { clipPath: MOSTRA, duration: 1.2, ease: 'power3.inOut', clearProps: 'clipPath' }); });
          } else {
            sobe(tela, 24);
          }
        }
      });
    })();

    /* ---------- Mapa: filtro com reorganização animada (FLIP) e contagem viva ---------- */
    (function () {
      var sec = $('#mapa');
      var lista = $('.sols', sec), filtros = $('.filtros', sec), cont = $('.mapa-contagem', sec);
      if (!lista || !filtros) return;
      titulo($('.titulo-secao', sec), 'baixo');
      sobe($('.intro-secao', sec), 16);
      var botoes = $$('.filtro', filtros);
      g.set(botoes, { opacity: 0, x: -18 });
      quando(filtros, .92, function () {
        g.to(botoes, { opacity: 1, x: 0, duration: .7, stagger: .08, ease: 'power3.out', clearProps: 'opacity,transform' });
      });
      var painel = $('.painel-mapa', sec);
      var est = $$('.estacao', painel);
      if (painel && est.length) {
        g.set(est, { opacity: 0, scale: 0 });
        quando(painel, .88, function () {
          g.to(est, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(2.2)', stagger: { each: .016, from: 'start' }, clearProps: 'opacity,transform' });
        });
      }
      var sols = $$('.sol', lista);
      lote(sols, { y: largo ? 26 : 16 }, { stagger: .06, duration: .7 });

      var antes = null, fotos = null;
      function captura(e) {
        if (!e.target.closest || !e.target.closest('.filtro')) return;
        g.killTweensOf(sols);
        g.set(sols, { clearProps: 'opacity,transform' });
        var topo = window.pageYOffset;
        fotos = new Map();
        sols.forEach(function (s) {
          if (s.hidden) return;
          var r = s.getBoundingClientRect();
          fotos.set(s, { x: r.left, y: r.top + topo });
        });
        antes = cont ? (cont.textContent.match(/\d+/g) || []).map(Number) : [];
        window.requestAnimationFrame(depois);
      }
      function depois() {
        if (!fotos) return;
        var topo = window.pageYOffset, i = 0;
        sols.forEach(function (s) {
          if (s.hidden) return;
          var r = s.getBoundingClientRect(), p = fotos.get(s);
          if (p) {
            var dx = p.x - r.left, dy = p.y - (r.top + topo);
            if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
              g.fromTo(s, { x: dx, y: dy, opacity: .2 }, { x: 0, y: 0, opacity: 1, duration: .75, delay: Math.min(i++, 12) * .02, ease: 'power3.inOut', clearProps: 'opacity,transform' });
            }
          } else {
            g.fromTo(s, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .6, delay: .3, ease: 'power3.out', clearProps: 'opacity,transform' });
          }
        });
        fotos = null;
        if (!cont) return;
        var fim = cont.textContent;
        var depoisNum = (fim.match(/\d+/g) || []).map(Number);
        if (!antes || antes.length !== depoisNum.length || antes.join() === depoisNum.join()) { ST.refresh(); return; }
        var live = cont.getAttribute('aria-live');
        var o = { t: 0 };
        cont.setAttribute('aria-live', 'off');
        g.to(o, {
          t: 1, duration: .9, ease: 'power2.out',
          onUpdate: function () {
            if (o.t >= 1) return;
            var k = 0;
            cont.textContent = fim.replace(/\d+/g, function () { var a = antes[k], b = depoisNum[k]; k++; return Math.round(a + (b - a) * o.t); });
          },
          onComplete: function () {
            if (live === null) cont.removeAttribute('aria-live'); else cont.setAttribute('aria-live', live);
            cont.textContent = fim;
            ST.refresh();
          }
        });
      }
      ouvir(filtros, 'click', captura, true);
      limpar(function () { if (cont && antes) { g.killTweensOf(cont); } });
    })();

    /* ---------- Princípios: marcador lateral que acompanha a rolagem e acende cada princípio ---------- */
    (function () {
      var sec = $('#principios');
      var grade = $('.principios-grade', sec);
      if (!grade) return;
      var tit = $('.titulo-secao', sec);
      if (tit) {
        g.set(tit, { opacity: 0, x: -36 });
        quando(tit, .9, function () { g.to(tit, { opacity: 1, x: 0, duration: 1, ease: 'power3.out', clearProps: 'opacity,transform' }); });
      }
      var marc = d.createElement('div'), fio = d.createElement('i'), ponto = d.createElement('b');
      marc.className = 'marcador';
      marc.setAttribute('aria-hidden', 'true');
      fio.className = 'fio';
      ponto.className = 'ponto';
      marc.append(fio, ponto);
      grade.appendChild(marc);
      limpar(function () { marc.remove(); });
      var trilha = { trigger: grade, start: 'top 62%', end: 'bottom 55%', scrub: .5, invalidateOnRefresh: true };
      g.fromTo(fio, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: trilha });
      g.fromTo(ponto, { y: 0 }, { y: function () { return grade.offsetHeight; }, ease: 'none', scrollTrigger: trilha });
      $$('.principio', grade).forEach(function (p, i) {
        var icone = $('.icone', p);
        $$('path', icone).forEach(function (pt) { pt.setAttribute('pathLength', '1'); });
        icone.classList.add('traco');
        prop(p, '--atraso', (i % 2 ? .15 : 0) + 's');
        limpar(function () {
          icone.classList.remove('traco');
          $$('path', icone).forEach(function (pt) { pt.removeAttribute('pathLength'); });
        });
        pre(p);
        quando(p, .7, function () { p.classList.remove('pre'); });
      });
    })();

    /* ---------- Estágio: régua que se preenche, com um marco por etapa ---------- */
    (function () {
      var sec = $('#estagio');
      var lista = $('.estagio-lista', sec);
      if (!lista) return;
      sobe($('h2', sec), 24);
      sobe($('.intro-secao', sec), 16);
      lista.classList.add('viva');
      limpar(function () { lista.classList.remove('viva'); lista.style.removeProperty('--p'); });
      g.fromTo(lista, { '--p': 0 }, {
        '--p': 1, ease: 'none',
        scrollTrigger: { trigger: lista, start: 'top 68%', end: 'bottom 58%', scrub: .5 }
      });
      $$(':scope > div', lista).forEach(function (row) {
        ST.create({ trigger: row, start: 'top 64%', toggleClass: { targets: row, className: 'atingido' } });
        limpar(function () { row.classList.remove('atingido'); });
        var itens = [$('dt', row), $('dd', row)];
        g.set(itens, { opacity: 0, y: 16 });
        quando(row, .88, function () {
          g.to(itens, { opacity: 1, y: 0, duration: .8, stagger: .1, ease: 'power3.out', clearProps: 'opacity,transform' });
        });
      });
    })();

    /* ---------- Fundador: foto por máscara com parallax leve, valores que contam ---------- */
    (function () {
      var sec = $('#fundador');
      var fig = $('.fundador-foto', sec);
      if (!fig) return;
      var img = $('img', fig);
      fig.classList.add('viva');
      limpar(function () { fig.classList.remove('viva'); });
      if (largo) {
        g.set(fig, { clipPath: oculto(fig, 'baixo') });
        g.set(img, { scale: 1.4 });
        quando(fig, .88, function () {
          g.to(fig, { clipPath: MOSTRA, duration: 1.5, ease: 'power4.inOut', clearProps: 'clipPath' });
          g.to(img, { scale: 1.12, duration: 2, ease: 'power3.out' });
        });
        g.fromTo(img, { yPercent: -5 }, {
          yPercent: 5, ease: 'none',
          scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      } else {
        g.set(fig, { opacity: 0, y: 28 });
        g.set(img, { scale: 1.12 });
        quando(fig, .9, function () {
          g.to(fig, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', clearProps: 'opacity,transform' });
          g.to(img, { scale: 1, duration: 1.4, ease: 'power3.out', clearProps: 'transform' });
        });
      }
      $$('.fundador-numero', sec).forEach(function (n, i) {
        var forte = $('strong', n), txt = forte.textContent;
        var m = txt.match(/(\d+)([.,])(\d+)/) || txt.match(/(\d+)()()/);
        var alvo = m ? parseFloat(m[1] + (m[2] ? '.' + m[3] : '')) : 0;
        var casas = m && m[3] ? m[3].length : 0;
        var o = { v: 0 };
        function formata(v) { return txt.replace(m[0], v.toFixed(casas).replace('.', m[2] || '.')); }
        if (m) { forte.textContent = formata(0); limpar(function () { forte.textContent = txt; }); }
        g.set(n, { opacity: 0, x: largo ? -40 : 0, y: largo ? 0 : 20 });
        quando(n, .9, function () {
          g.to(n, { opacity: 1, x: 0, y: 0, duration: .9, delay: i * .1, ease: 'power3.out', clearProps: 'opacity,transform' });
          if (m) g.to(o, {
            v: alvo, duration: 1.8, delay: .15 + i * .1, ease: 'power2.out',
            onUpdate: function () { forte.textContent = formata(o.v); },
            onComplete: function () { forte.textContent = txt; }
          });
        });
      });
      sobe($('.fundador-fonte', sec), 10);
      sobe($('h2', sec), 24);
      var textoP = $('.fundador-grade > div:last-child > p', sec);
      sobe(textoP, 18);
      $$('.fundador-trajetoria > div', sec).forEach(function (row) {
        if (largo) {
          g.set(row, { clipPath: oculto(row, 'esq'), opacity: 0 });
          quando(row, .9, function () {
            g.to(row, { clipPath: MOSTRA, opacity: 1, duration: 1, ease: 'power3.inOut', clearProps: 'clipPath,opacity' });
          });
        } else {
          sobe(row, 18);
        }
      });
      sobe($('.links-fundador', sec), 14);
    })();

    /* ---------- Contato: caixa que se abre, fundo que muda de tom, botão magnético ---------- */
    (function () {
      var caixa = $('.contato-caixa');
      if (!caixa) return;
      var tom = d.createElement('span');
      tom.className = 'tom';
      tom.setAttribute('aria-hidden', 'true');
      caixa.classList.add('viva');
      caixa.insertBefore(tom, caixa.firstChild);
      limpar(function () { tom.remove(); caixa.classList.remove('viva'); });
      var filhos = $$(':scope > :not(.tom)', caixa);
      g.set(filhos, { opacity: 0, y: 34 });
      if (largo) g.set(caixa, { clipPath: 'inset(12% 18% 12% 18% round 12px)' });
      else g.set(caixa, { opacity: 0, scale: .95 });
      quando(caixa, .88, function () {
        g.to(caixa, largo
          ? { clipPath: 'inset(0% 0% 0% 0% round 12px)', duration: 1.3, ease: 'power4.inOut', clearProps: 'clipPath' }
          : { opacity: 1, scale: 1, duration: .9, ease: 'power3.out', clearProps: 'opacity,transform' });
        g.to(filhos, { opacity: 1, y: 0, duration: .9, stagger: .14, delay: .5, ease: 'power3.out', clearProps: 'opacity,transform' });
      });
      g.fromTo(tom, { opacity: 0 }, {
        opacity: .5, ease: 'none',
        scrollTrigger: { trigger: caixa, start: 'top 85%', end: 'center 62%', scrub: .6 }
      });
      var botao = $('.botao', caixa);
      if (fino && botao) {
        var bx = g.quickTo(botao, 'x', { duration: .6, ease: 'power3.out' });
        var by = g.quickTo(botao, 'y', { duration: .6, ease: 'power3.out' });
        ouvir(caixa, 'pointermove', function (e) {
          if (e.pointerType !== 'mouse') return;
          var r = botao.getBoundingClientRect();
          var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
          var dist = Math.sqrt(dx * dx + dy * dy), raio = Math.max(r.width, 260) * .6;
          if (dist < raio) { bx(dx * .18); by(dy * .28); } else { bx(0); by(0); }
        });
        ouvir(caixa, 'pointerleave', function () { bx(0); by(0); });
      }
    })();

    ST.addEventListener('refresh', varrer);
    ST.addEventListener('scrollEnd', varrer);
    limpar(function () {
      ST.removeEventListener('refresh', varrer);
      ST.removeEventListener('scrollEnd', varrer);
    });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ST.refresh(); });
    var depoisCarga = function () { ST.refresh(); };
    if (d.readyState === 'complete') g.delayedCall(.2, depoisCarga);
    else window.addEventListener('load', depoisCarga, { once: true });

    return function () {
      desfazer.forEach(function (f) { f(); });
      desfazer = [];
      pend = [];
    };
  });
})();
