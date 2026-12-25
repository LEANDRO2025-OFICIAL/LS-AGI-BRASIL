/* Trilha encadeada de verdade: cada registro leva o SHA-256 do anterior.
   Alterar um valor muda o código dele e solta todos os elos seguintes. Nada sai do navegador. */
(function () {
  'use strict';

  var sec = document.querySelector('.corrente');
  if (!sec || !window.crypto || !crypto.subtle) return;
  var elos = Array.prototype.slice.call(sec.querySelectorAll('.elo'));
  var campos = elos.map(function (e) { return e.querySelector('input'); });
  var estado = sec.querySelector('.corrente-estado');
  var forcar = sec.querySelector('.corrente-forcar');
  var voltar = sec.querySelector('.corrente-voltar');
  var originais = campos.map(function (c) { return c.value; });
  var ZERO = '0'.repeat(64);
  var selados = null;
  var vez = 0;

  function resumo(texto) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)).then(function (b) {
      return Array.from(new Uint8Array(b), function (n) { return n.toString(16).padStart(2, '0'); }).join('');
    });
  }

  async function calcular() {
    var anterior = ZERO, r = [];
    for (var i = 0; i < elos.length; i++) {
      var texto = [anterior, i + 1, elos[i].querySelector('.elo-ato').textContent, elos[i].querySelector('.elo-autor').textContent, campos[i].value].join('|');
      anterior = await resumo(texto);
      r.push(anterior);
    }
    return r;
  }

  function curto(h) { return h.slice(0, 8) + ' ' + h.slice(8, 16); }

  async function conferir() {
    var minha = ++vez;
    var agora = await calcular();
    if (minha !== vez) return;
    if (!selados) selados = agora;
    var primeiro = agora.findIndex(function (h, i) { return h !== selados[i]; });
    elos.forEach(function (e, i) {
      var situacao = primeiro < 0 || i < primeiro ? 'integro' : i === primeiro ? 'alterado' : 'solto';
      e.dataset.situacao = situacao;
      e.querySelector('.elo-anterior').textContent = curto(i ? agora[i - 1] : ZERO);
      e.querySelector('.elo-codigo').textContent = curto(agora[i]);
      e.querySelector('.elo-selo').textContent = sec.dataset[situacao];
    });
    sec.classList.toggle('rompida', primeiro >= 0);
    estado.textContent = primeiro < 0 ? sec.dataset.tudoCerto
      : sec.dataset.rompeu.replace('{n}', primeiro + 1).replace('{q}', elos.length - primeiro);
    voltar.hidden = primeiro < 0;
    forcar.hidden = primeiro >= 0;
  }

  campos.forEach(function (c) { c.disabled = false; c.addEventListener('input', conferir); });
  forcar.addEventListener('click', function () {
    campos[1].value = forcar.dataset.valor;
    conferir().then(function () { voltar.focus({ preventScroll: true }); });
  });
  voltar.addEventListener('click', function () {
    campos.forEach(function (c, i) { c.value = originais[i]; });
    conferir().then(function () { forcar.focus({ preventScroll: true }); });
  });
  // O navegador pode devolver um valor digitado antes; a selagem parte sempre do original.
  campos.forEach(function (c, i) { c.value = originais[i] = c.defaultValue; });
  conferir();
})();
