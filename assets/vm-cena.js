/* O progresso é absoluto. Recuar, saltar e voltar pelo histórico produzem a mesma cena. */
(function () {
  'use strict';

  const pagina = document.body;
  const figura = document.querySelector('main figure');
  const placa = document.querySelector('.gravura');
  const fio = figura.querySelector('.fio');
  const nome = pagina.dataset.vitrine;
  const todos = seletor => Array.from(figura.querySelectorAll(seletor));
  const escritorio = {
    alvo: '.vm-palco', estado: 'etapa', cortes: [.24, .49, .76],
    foco: '.vm-etapas li', sequencia: '.vm-etapas li'
  };
  const cenas = {
    obras: {
      alvo: '.trilha', estado: 'fase', cortes: [.04, .32, .48, .83],
      foco: '.no', sequencia: '.no-txt', extras: '.pend'
    },
    transicao: {
      alvo: '.vm-corpo', estado: 'fase', cortes: [.13, .34, .55, .8],
      foco: '.vm-regua, .vm-fonte, .vm-alerta, .vm-cofre', sequencia: '.vm-seg', extras: '.vm-itens li, .vm-entrega'
    },
    tribunal: {
      alvo: '.tc-camadas', estado: 'fase', cortes: [.06, .28, .53, .79],
      foco: '.tc-camada, .tc-regra', sequencia: '.tc-miolo, .tc-regra'
    },
    fechamento: escritorio,
    ordem: {
      alvo: '.trilhos', estado: 'fase', cortes: [.05, .26, .53, .78],
      foco: '.trilho, .pub', sequencia: '.nt-l', extras: '.pub-l'
    },
    emergencia: {
      alvo: '.rel-fig', estado: 'passo', cortes: [.22, .46, .7, .98],
      foco: '.rel-p', sequencia: '.rel-p > div'
    },
    radar: {
      alvo: '.vr-svg', estado: 'fase', cortes: [.03, .55, .72],
      foco: '.vr-lista li', sequencia: '.pt', extras: '.vr-lista li'
    },
    secretariado: escritorio
  };
  const cena = cenas[nome];
  const alvo = figura.querySelector(cena.alvo);
  const focos = todos(cena.foco);
  const passos = todos(cena.sequencia);
  const extras = cena.extras ? todos(cena.extras) : [];
  const avisos = todos('.rel-av');
  const anel = figura.querySelector('.rel-arco');
  const secoes = document.querySelectorAll('.estagio-lista > div, .contato-caixa, .tc-colunas > div, .vm-colunas > div, .p-outros li');

  // Cada item foca também a sua marca na ilustração.
  const pares = {
    radar: ['.pt[data-i="B"]', '.pt[data-i="A"]', '.pt[data-i="G"]', '.pt[data-i="D"]'],
    emergencia: ['.rel-ini', '.rel-av-1', '.rel-av-2', '.rel-av-3', '.rel-arco'],
    fechamento: ['.papel', '.par', '.pacote', '.pendente'],
    secretariado: ['.tarefa b', '.rasc', '.porta', '.chip']
  };
  focos.forEach((el, i) => {
    el.tabIndex = 0;
    const marcas = pares[nome] ? todos(pares[nome][i]) : [];
    function realcar() {
      const ativo = el.matches(':hover, :focus-visible');
      marcas.forEach(marca => marca.classList.toggle('realce', ativo));
    }
    ['focus', 'blur', 'pointerenter', 'pointerleave'].forEach(tipo => el.addEventListener(tipo, realcar));
  });

  if (!window.ScrollTrigger || !window.gsap) return;
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', function () {
    if (!document.documentElement.classList.contains('mov')) return;
    const compacto = window.matchMedia('(max-width: 759px)');
    const animados = passos.concat(extras);
    animados.forEach(el => el.classList.add('entrada'));
    const varredura = { B: .03, C: .11, D: .21, E: .28, F: .36, A: .42, G: .48 };
    const inicios = passos.map((el, i) => {
      if (nome === 'radar') return varredura[el.dataset.i];
      if (nome === 'transicao') return i * .018;
      if (nome === 'ordem') return i * .027;
      if (nome === 'emergencia' || cena === escritorio) return i ? cena.cortes[i - 1] : 0;
      if (nome === 'obras') return i === 1 ? .17 : cena.cortes[Number(el.parentElement.dataset.f) - 1];
      return cena.cortes[i];
    });

    const inicioExtras = nome === 'obras' ? .51 : .73;
    function desenhar({ progress: p }) {
      const etapa = cena.cortes.filter(limite => p >= limite).length;
      if (figura.dataset[cena.estado] !== String(etapa)) figura.dataset[cena.estado] = etapa;
      fio.style.setProperty('--resto', 1 - p);
      fio.style.setProperty('--avanco', (p * 100) + '%');
      passos.forEach((el, i) => el.classList.toggle('visivel', p >= inicios[i]));
      extras.forEach((el, i) => el.classList.toggle('visivel', p >= inicioExtras + i * .054));
      if (anel) {
        avisos.forEach(el => el.classList.toggle('on', p >= Number(el.dataset.f)));
        focos.forEach((el, i) => el.classList.toggle('on', i <= etapa));
        if (!compacto.matches) anel.style.strokeDashoffset = 100 * (1 - p);
        alvo.style.setProperty('--angulo', (p * 360) + 'deg');
      }
      if (nome === 'radar') alvo.style.setProperty('--angulo', Math.min(1, p * 2) * 360 + 'deg');
    }

    ScrollTrigger.create({
      trigger: placa, start: 0, end: 'bottom top',
      onUpdate: ({ progress: p }) => {
        placa.style.setProperty('--perto', -16 * p + 'px');
        placa.style.setProperty('--longe', 28 * p + 'px');
      }
    });
    ScrollTrigger.create({
      trigger: alvo, start: () => compacto.matches ? 'top 88%' : 'top 78%',
      end: () => '+=' + Math.max(innerHeight * .64, alvo.getBoundingClientRect().height - innerHeight * .05),
      onUpdate: desenhar, onRefresh: desenhar
    });

    secoes.forEach(el => {
      if (el.matches('.p-outros li, .tc-colunas > div, .vm-colunas > div')) el.classList.add('entrada');
      ScrollTrigger.create({
        trigger: el, start: 'top 93%', once: true,
        onEnter: () => el.classList.add('visivel'),
        onLeave: () => el.classList.add('visivel')
      });
    });
    pagina.dataset.cena = nome;
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => {
      delete pagina.dataset.cena;
      figura.dataset[cena.estado] = cena.cortes.length;
      if (anel) anel.style.removeProperty('stroke-dashoffset');
      alvo.style.removeProperty('--angulo');
      animados.forEach(el => el.classList.remove('entrada', 'visivel'));
      secoes.forEach(el => el.classList.remove('entrada', 'visivel'));
    };
  });
})();
