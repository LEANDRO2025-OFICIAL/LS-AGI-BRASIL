(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var temaBotao = document.querySelector('.tema-botao');
  function temaAtual() {
    var t = doc.getAttribute('data-tema');
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  }
  function rotular() {
    if (!temaBotao) return;
    var atual = temaAtual();
    var proximo = atual === 'escuro' ? 'claro' : 'escuro';
    temaBotao.textContent = temaBotao.getAttribute('data-rotulo-' + proximo);
    temaBotao.setAttribute('aria-pressed', atual === 'escuro' ? 'true' : 'false');
  }
  if (temaBotao) {
    temaBotao.addEventListener('click', function () {
      var novo = temaAtual() === 'escuro' ? 'claro' : 'escuro';
      doc.setAttribute('data-tema', novo);
      try { localStorage.setItem('ls-tema', novo); } catch (e) {}
      rotular();
    });
    rotular();
  }

  var topo = document.getElementById('topo');
  var botao = document.querySelector('.menu-botao');
  var menu = document.getElementById('menu');

  if (botao && menu) {
    botao.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      botao.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { menu.classList.remove('aberto'); botao.setAttribute('aria-expanded', 'false'); }
    });
  }

  function aoRolar() { if (topo) topo.classList.toggle('rolou', window.scrollY > 8); }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

})();
