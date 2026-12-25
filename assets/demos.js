(function () {
  var c = document.getElementById('calc');
  if (!c) return;
  var en = c.getAttribute('data-lang') === 'en';
  var $ = function (id) { return document.getElementById(id); };
  var tipo = $('calc-tipo'), est = $('calc-est'), custo = $('calc-custo'), preco = $('calc-preco');
  var barra = $('calc-barra'), regua = $('calc-regua'), pctEl = $('calc-pct'), marg = $('calc-margem'), msg = $('calc-msg');
  var T = en ? {
    fill: 'Fill in the estimate and the price to see the warning.',
    margin: function (m) { return '. Margin over the price: ' + m + '%'; },
    cost: 'The price does not cover the cost you entered.',
    obra: 'Below 75% of the budgeted value: unviable bid (Law 14.133/2021, art. 59, § 4).',
    bens: 'Below 50% of the estimate. The law sets no percentage for goods; prepare a cost breakdown, because the buyer may ask you to prove the price.',
    ok: 'Within the range. Keep the cost breakdown on hand in case of a request.',
    bar: function (p) { return 'Price at ' + p + '% of the estimate'; }
  } : {
    fill: 'Preencha o estimado e o preço para ver o alerta.',
    margin: function (m) { return '. Margem sobre o preço: ' + m + '%'; },
    cost: 'O preço não cobre o custo informado.',
    obra: 'Abaixo de 75% do valor orçado: proposta inexequível (Lei 14.133/2021, art. 59, § 4º).',
    bens: 'Abaixo de 50% do estimado. A lei não fixa percentual para bens; prepare a composição de custos, porque o órgão pode pedir a comprovação.',
    ok: 'Dentro da faixa. Tenha a composição de custos à mão caso seja pedida.',
    bar: function (p) { return 'Preço em ' + p + '% do estimado'; }
  };
  function num(el) { var v = parseFloat(String(el.value).replace(',', '.')); return isFinite(v) ? v : NaN; }
  function fmt(v) { return (Math.round(v * 10) / 10).toLocaleString(en ? 'en-US' : 'pt-BR'); }
  function set(cls, text) {
    msg.className = 'calc-msg ' + cls; msg.textContent = text;
    regua.className = 'regua-demo ' + (cls === 'ok' ? '' : cls);
  }
  function calc() {
    var e = num(est), k = num(custo), p = num(preco);
    if (!(e > 0) || !(p > 0)) { pctEl.textContent = '--'; marg.textContent = ''; barra.style.width = '0'; set('', T.fill); return; }
    var pct = p / e * 100;
    pctEl.textContent = fmt(pct) + '%';
    marg.textContent = k >= 0 ? T.margin(fmt((p - k) / p * 100)) : '';
    barra.style.width = Math.min(pct, 100) + '%';
    regua.setAttribute('aria-label', T.bar(fmt(pct)));
    if (k > 0 && p < k) set('ruim', T.cost);
    else if (tipo.value === 'obra' && pct < 75) set('ruim', T.obra);
    else if (tipo.value === 'bens' && pct < 50) set('alerta', T.bens);
    else set('ok', T.ok);
  }
  [tipo, est, custo, preco].forEach(function (el) { el.addEventListener('input', calc); el.addEventListener('change', calc); });
  calc();
})();
