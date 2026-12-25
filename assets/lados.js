/* Uma licitação, dois lados. A rolagem vira a folha: no azul ela está com o órgão, no verde com a empresa.
   Com movimento reduzido, ou janela baixa demais, os cinco passos ficam em lista, no fluxo da página. */
(function () {
  'use strict';

  var d = document, h = d.documentElement, sec = d.querySelector('.lados'); if (!sec) return;
  var parado = window.matchMedia('(prefers-reduced-motion: reduce), (max-height: 519px)');
  var fixo = sec.querySelector('.lados-fixo'), folha = sec.querySelector('.folha3d'), N = 5;
  var marcados = Array.prototype.slice.call(sec.querySelectorAll('[data-p]'));
  var topo = 0, curso = 1, alvo = 0, pos = 0, velho = 0, laco = 0, passo = -1;

  function faixa(v, a, b) { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
  function medir() { topo = sec.getBoundingClientRect().top + window.scrollY; curso = Math.max(1, sec.offsetHeight - window.innerHeight); acordar(); }
  function acordar() { if (!laco && !parado.matches) laco = requestAnimationFrame(quadro); }

  function quadro(t) {
    laco = 0;
    var dt = velho ? Math.min((t - velho) / 1000, .1) : 0; velho = t;
    var y = window.scrollY, dentro = y >= topo - 60 && y < topo + curso + 30;
    h.classList.toggle('nos-lados', dentro);
    alvo = Math.max(0, Math.min(1, ((y - topo) / curso - .03) / .85)) * (N - 1); // folga no começo e no fim, para ler
    pos += (alvo - pos) * (1 - Math.exp(-dt * 9));
    if (Math.abs(alvo - pos) < .002) pos = alvo;
    var ida = faixa(pos, 1.2, 1.85), volta = faixa(pos, 3.2, 3.85), meio = Math.sin(Math.PI * ida) + Math.sin(Math.PI * volta);
    folha.style.setProperty('--giro', (180 * (ida + volta) - 10 + pos * 5 * (1 - meio)).toFixed(2));
    folha.style.setProperty('--inc', (6 + meio * 7).toFixed(2) + 'deg');
    folha.style.setProperty('--torce', (-2 + meio * 4).toFixed(2) + 'deg');
    fixo.style.setProperty('--entrou', ida.toFixed(4));
    fixo.style.setProperty('--saiu', volta.toFixed(4));
    fixo.style.setProperty('--fase', ((pos + .5) / N).toFixed(4));
    var agora = Math.round(pos);
    if (agora !== passo) { passo = agora; marcados.forEach(function (el) { el.classList.toggle('vivo', el.dataset.p.split(' ').indexOf(String(passo)) >= 0); }); }
    if (pos !== alvo) acordar(); else velho = 0;
  }

  function modo() {
    h.classList.toggle('lados-mov', !parado.matches);
    if (parado.matches) h.classList.remove('nos-lados');
    passo = -1; medir();
  }
  modo();
  parado.addEventListener('change', modo);
  window.addEventListener('scroll', acordar, { passive: true });
  window.addEventListener('resize', medir);
  new ResizeObserver(medir).observe(d.body);
})();
