/* LS AGI Brasil: papelada solta, que entra em ordem e termina presa por elos. */
(function () {
  'use strict';
  var sem = 11; function s(a, b) { sem = sem * 16807 % 2147483647; return a + (b - a) * sem / 2147483647; }
  var TIPOS = ['prancheta', 'folha', 'pasta', 'prancheta', 'maco', 'folha', 'prancheta', 'pasta'];
  var CORES = ['#1f4fa8', '#0f7a6a', '#2c3e58', '#b9843a', '#3a6fd0', '#17806f'];
  var COLS = 10, LINS = 6, FILAS = 9, POR = 7, objetos = [], i;
  for (i = 0; i < 63; i++) {
    var c = i % COLS, l = Math.floor(i / COLS), fila = Math.floor(i / POR), k = i % POR;
    var perto = i < 9, a = i * 2.39996, raio = perto ? 0 : 1 + Math.sqrt(i - 8) * 2.15;
    var x0 = perto ? [-9, -3.5, 3, 9.6, 9.4, -6, 1, 12.5, 12][i] : Math.cos(a) * raio * 1.25, y0 = perto ? [4.6, 5.8, 4.8, 3.8, -1.6, -4.8, -.4, -4.6, 7.4][i] : Math.sin(a) * raio * .72;
    var z0 = perto ? [-1, -4, 0, 1.2, 2.6, 0, -5, -1, -4][i] : s(-17, -5);
    var r0 = [s(-.55, .55), s(-.7, .7), s(-.45, .45)], ang = (c - (COLS - 1) / 2) * .165;
    var fx = (k - 3) * 3.5, frente = fila === 4, f = fila - 4;
    objetos.push({
      tipo: frente ? 'prancheta' : TIPOS[i % 8], cor: CORES[(i * 5 + l) % 6], folha: i % 12, curva: i % 3 ? .16 : -.1, atraso: frente ? k / 7 : null,
      poses: [
        { p: [x0, y0, z0], r: r0 },
        { p: [x0 * .82 + 1.5, y0 * .8 + 1.2 + s(-1, 1), z0 + 2.4], r: [r0[1] * .8, r0[0] + .35, r0[2] - .5], x: .55 },
        { p: [Math.sin(ang) * 17 + 4.2, (2.5 - l) * 4.05 - .3, -21 + (1 - Math.cos(ang)) * 17], r: [0, -ang * .9, 0] },
        { p: [fx + f * 2.2 + 1.4, -fx * .3 + f * 4.4 + (frente ? .2 : 0), -fx * .5 - Math.abs(f) * 7 - (frente ? 0 : 2)], r: [.05, .5, -.09] }
      ]
    });
    if (k < POR - 1) objetos.push({
      tipo: 'elo', cor: frente ? '#8fe6cf' : '#9db0c6', atraso: .75 + k / 40, salto: 0, tam: [1.75, .86, .1],
      poses: [0, 0, 0, 1].map(function (e) {
        var x = fx + 1.75; return { p: [x + f * 2.2 + 1.4, -x * .3 + f * 4.4 + .75 + (e ? 0 : 5), -x * .5 - Math.abs(f) * 7 + (frente ? 0 : -2)], r: [1.25, e ? .5 : 2.6, -.28], e: e || .001 };
      })
    });
  }
  window.LSTema = {
    fundo: '#08162b', brilho: '#1d4a8c', nevoa: [15, 44], poses: 4, deriva: [1, 1.15, .1, .12], raio: 13, objetos: objetos,
    camera: [
      { o: [-1, .5, 15], a: [0, 0, -3], lado: 0 }, { o: [1.6, -1.4, 13], a: [.4, .4, -3], lado: 0 },
      { o: [-3.5, 1.4, 7], a: [3, .2, -12], lado: .3 }, { o: [-3.2, 2.6, 13.5], a: [.6, .1, 0], lado: .62 }
    ],
    folhas: [
      { titulo: 'Medição nº 4', sub: 'Contrato de exemplo', tipo: 'tabela', cor: '#1e4fa3' }, { titulo: 'Edital', sub: 'Pregão eletrônico', cor: '#0b6d60' },
      { titulo: 'Certidões', sub: 'Conferência de validade', tipo: 'lista', falta: 4, cor: '#0b6d60' }, { titulo: 'Execução\ndo contrato', tipo: 'grafico', cor: '#1e4fa3', acento: '#c98a2b' },
      { titulo: 'Termo de\nreferência', sub: 'Minuta', cor: '#1e4fa3', selo: 'MINUTA' }, { titulo: 'Plano anual', tipo: 'calendario', cor: '#1e4fa3' },
      { titulo: 'Proposta\ncomercial', tipo: 'tabela', cor: '#0b6d60' }, { titulo: 'Parecer', sub: 'Para revisão', cor: '#7a2433', marca: '#f4dfa3' },
      { titulo: 'Pesquisa\nde preços', tipo: 'tabela', cor: '#8a5a17' }, { titulo: 'Checklist', tipo: 'lista', cor: '#1e4fa3' },
      { titulo: 'Fluxo de caixa', tipo: 'grafico', cor: '#0b6d60' }, { titulo: 'Contrato', sub: 'Minuta para revisão', cor: '#22354e' }
    ]
  };
})();
