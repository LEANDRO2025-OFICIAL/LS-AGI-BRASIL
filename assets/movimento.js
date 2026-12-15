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

  /* Uma estação por solução. O site.js continua responsável pelo filtro,
     pelo resumo e pelos atributos hidden. O atlas só lê os itens visíveis. */
  function iniciarAtlas() {
    var atlas = $('.atlas');
    if (!atlas) return;
    var painel = $('.painel-mapa', atlas);
    var resumo = $('.mapa-contagem', painel);
    var lista = $('.sols', atlas);
    var rotas = d.createElement('div');
    var legenda = d.createElement('details');
    var titulo = d.createElement('summary');
    var leitura = d.createElement('div');
    var pontos = new Map();
    var solucoes = new Map();
    var ativo;
    rotas.className = 'rotas';
    rotas.setAttribute('role', 'toolbar');
    rotas.setAttribute('aria-labelledby', 'titulo-mapa');
    legenda.className = 'chave';
    titulo.appendChild(resumo);
    legenda.appendChild(titulo);
    painel.append(legenda, rotas, leitura);
    leitura.className = 'leitura';
    leitura.setAttribute('aria-hidden', 'true');

    // A primeira ocorrência de cada estado dá a legenda no idioma da página.
    var nomes = new Map();
    $$('.sol', lista).forEach(function (sol) {
      var estado = sol.dataset.status;
      if (!nomes.has(estado)) nomes.set(estado, $('.selo', sol).textContent);
    });

    function destacar(sol) {
      if (ativo === sol) return;
      if (ativo) {
        ativo.classList.remove('localizada');
        pontos.get(ativo).classList.remove('localizada');
      }
      ativo = sol;
      if (ativo) {
        ativo.classList.add('localizada');
        pontos.get(ativo).classList.add('localizada');
      }
    }

    function estacao(sol, linha) {
      var ponto = d.createElement('button');
      var nome = $('.sol-nome', sol).textContent;
      var selo = $('.selo', sol).textContent;
      ponto.type = 'button';
      ponto.className = 'estacao';
      ponto.tabIndex = pontos.size ? -1 : 0;
      ponto.setAttribute('aria-label', nome + ' / ' + selo);
      sol.tabIndex = -1;
      pontos.set(sol, ponto);
      solucoes.set(ponto, sol);
      linha.appendChild(ponto);
    }

    function desenhar() {
      destacar(null);
      pontos.clear();
      solucoes.clear();
      rotas.replaceChildren();
      leitura.replaceChildren();
      var grupos = new Map();
      nomes.forEach(function (_, estado) { grupos.set(estado, []); });
      $$('.sol:not([hidden])', lista).forEach(function (sol) {
        grupos.get(sol.dataset.status).push(sol);
      });

      grupos.forEach(function (itens, estado) {
        if (!itens.length) return;
        var linha = d.createElement('div');
        linha.className = 'rota';
        linha.dataset.status = estado;
        var trilho = d.createElement('div');
        trilho.className = 'trilho';
        itens.forEach(function (sol) { estacao(sol, trilho); });
        linha.appendChild(trilho);
        rotas.appendChild(linha);
      });
      if (legenda.open) detalhar();
      if (h.classList.contains('mov') && !reduzido() && rotas.getAnimations) {
        rotas.getAnimations().forEach(function (a) { a.cancel(); });
        rotas.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }],
          { duration: 420, easing: 'cubic-bezier(.22,.7,.25,1)' });
      }
    }

    function detalhar() {
      $$('.chave-linha', painel).forEach(function (el) { el.remove(); });
      if (!legenda.open) return;
      $$('.rota', rotas).forEach(function (linha) {
        var item = d.createElement('div');
        var total = d.createElement('strong');
        item.className = 'chave-linha';
        item.dataset.status = linha.dataset.status;
        total.textContent = linha.querySelectorAll('button').length;
        item.append(nomes.get(item.dataset.status), total);
        legenda.appendChild(item);
      });
    }

    function mostrar(e) {
      var ponto = e.target.closest('.estacao');
      if (!ponto) return;
      var sol = solucoes.get(ponto);
      destacar(sol);
      leitura.textContent = ponto.getAttribute('aria-label');
      if (e.type === 'focusin') {
        if (rotas.getAnimations) rotas.getAnimations().forEach(function (a) { a.cancel(); });
        $('[tabindex="0"]', rotas).tabIndex = -1;
        ponto.tabIndex = 0;
      }
    }

    function limpar() {
      leitura.replaceChildren();
      destacar(null);
    }

    legenda.addEventListener('toggle', detalhar);
    rotas.addEventListener('pointerover', mostrar);
    rotas.addEventListener('focusin', mostrar);
    rotas.addEventListener('pointerleave', function () {
      if (!rotas.contains(d.activeElement)) limpar();
    });
    rotas.addEventListener('focusout', limpar);
    rotas.addEventListener('keydown', function (e) {
      var pontosVisiveis = Array.from(solucoes.keys());
      var i = pontosVisiveis.indexOf(e.target);
      var destinos = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: pontosVisiveis.length - 1 };
      // A quebra das linhas depende da largura disponível, inclusive com zoom.
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        var origem = e.target.getBoundingClientRect();
        var direcao = e.key === 'ArrowUp' ? -1 : 1;
        var distancia = Infinity;
        var largura = rotas.clientWidth;
        pontosVisiveis.forEach(function (ponto, indice) {
          var caixa = ponto.getBoundingClientRect();
          var dy = (caixa.top - origem.top) * direcao;
          var custo = dy * largura + Math.abs(caixa.left - origem.left);
          if (dy > 0 && custo < distancia) {
            distancia = custo;
            destinos[e.key] = indice;
          }
        });
      }
      if (e.key === 'Escape') { titulo.focus(); return; }
      if (!(e.key in destinos)) return;
      e.preventDefault();
      var proximo = pontosVisiveis[destinos[e.key]];
      if (proximo) proximo.focus();
    });
    rotas.addEventListener('click', function (e) {
      var ponto = e.target.closest('.estacao');
      if (!ponto) return;
      var sol = solucoes.get(ponto);
      sol.focus({ preventScroll: true });
      sol.scrollIntoView({ block: 'center' });
      destacar(sol);
    });

    function localizar(e) {
      var sol = e.target.closest('.sol');
      if (pontos.has(sol) && sol !== ativo) destacar(sol);
    }
    lista.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var ponto = pontos.get(e.target.closest('.sol'));
      if (ponto) ponto.focus();
    });
    lista.addEventListener('focusin', localizar);
    lista.addEventListener('pointerover', localizar);
    lista.addEventListener('pointerleave', limpar);
    lista.addEventListener('focusout', limpar);
    $('.filtros', atlas).addEventListener('click', function (e) {
      if (!e.target.closest('.filtro')) return;
      desenhar();
      if (atlas.getBoundingClientRect().top < 0) atlas.scrollIntoView();
    });
    desenhar();
  }

  /* GSAP move apenas um relógio. As animações nativas não gravam style. */
  function iniciarGravura() {
    if (!window.gsap || !d.body.animate || !d.body.getAnimations || reduzido()) return;
    var efeitos = [];
    var tempo = { ms: 0 };
    var tween;
    function mover(el, quadros, duracao, atraso) {
      var efeito = el.animate(quadros, { duration: duracao, delay: atraso, fill: 'both' });
      efeito.pause();
      efeito.currentTime = 0;
      efeitos.push(efeito);
    }
    function encerrar() {
      if (tween) tween.kill();
      efeitos.forEach(function (a) { a.cancel(); });
      efeitos = [];
    }
    function reduzir() {
      if (!reduzido()) { h.classList.add('mov'); return; }
      h.classList.remove('mov');
      encerrar();
      $$('.rotas').forEach(function (r) { r.getAnimations().forEach(function (a) { a.cancel(); }); });
    }
    if (mq) {
      if (mq.addEventListener) mq.addEventListener('change', reduzir);
      else if (mq.addListener) mq.addListener(reduzir);
    }
    try {
      h.classList.add('mov');
      $$('.fluxos .processo').forEach(function (el, i) {
        mover(el, [{ transform: 'translateY(-28px)' }, { transform: 'translateY(0)' }], 920, i * 180);
      });
      mover($('.fluxos .tracos'), [{ clipPath: 'inset(50% 0)' }, { clipPath: 'inset(0)' }], 1350, 0);
      tween = gsap.to(tempo, { ms: 1350, duration: 1.35, ease: 'power2.inOut',
        onUpdate: function () { efeitos.forEach(function (a) { a.currentTime = tempo.ms; }); },
        onComplete: encerrar });
    } catch (e) {
      h.classList.remove('mov');
      encerrar();
    }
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
    iniciarBarra();
    if (d.body.classList.contains('inicio')) {
      iniciarAtlas();
      iniciarGravura();
      return;
    }
    ligar();
    var mudou = function () { if (reduzido()) desligar(); else ligar(); };
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', mudou); else if (mq.addListener) mq.addListener(mudou); }
  }

  /* Sem a gsap não se põe html.mov: a página fica estática. */
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
