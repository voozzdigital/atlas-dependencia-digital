/* Origem das importações de chips e equipamentos (UN Comtrade). */
A.views.hardware = (() => {
  const {$, esc, pct, nf} = A;
  const st = {prod: '8542', ano: '2024'};
  const COR = {CHN: '#ff5c8a', USA: '#8fd3ff', S19: '#c4b5ff', KOR: '#ffd28f', MYS: '#7fe3c4', VNM: '#f7a7c0', MEX: '#5fb0ea', THA: '#e6a15c', JPN: '#ffffff', DEU: '#9bd36b', SGP: '#b0bfd0', IND: '#ff9a6b'};
  let ct, pronto = false;

  function render() {
    const nomeP = A.meta.produtos[st.prod];
    $('h-h').textContent = `${nomeP}: de onde vêm as importações (${st.ano})`;
    const reps = Object.keys(ct).filter(r => ct[r][st.prod]?.[st.ano]).sort((a, b) => ct[b][st.prod][st.ano].t - ct[a][st.prod][st.ano].t);
    let asia = 0, chn = 0, tot = 0;
    $('h-rows').innerHTML = reps.length ? reps.map(r => {
      const x = ct[r][st.prod][st.ano]; let rest = 100;
      tot += x.t; for (const [i, v] of x.p) { if (A.regiao(i) === 'Ásia') asia += v; if (i === 'CHN') chn += v; }
      const segs = x.p.slice(0, 5).map(([i, v]) => { const s = v / x.t * 100; rest -= s; return `<i style="width:${s}%;background:${COR[i] || '#4f7aa6'}" title="${esc(A.nome(i))}: ${pct(s)}">${s >= 10 ? esc(A.nome(i)) + ' ' + Math.round(s) + '%' : ''}</i>`; }).join('');
      return `<div class="row"><div class="lab"><b>${esc(A.nome(r))}</b><br><small>US$ ${nf(x.t / 1e9, x.t < 1e9 ? 2 : 1)} bi</small></div><div class="bar">${segs}<i class="s-out" style="width:${Math.max(0, rest)}%">${rest >= 10 ? 'outros' : ''}</i></div></div>`;
    }).join('') : '<p class="note">Sem dados para esta seleção.</p>';
    if (tot) A.figs($('h-figs'), [
      ['US$ ' + nf(tot / 1e9, 1) + ' bi', `importados pelos ${reps.length} países em ${st.ano}`],
      [pct(asia / tot * 100), 'vêm da Ásia', 1],
      [pct(chn / tot * 100), 'vêm só da China'],
    ]); else $('h-figs').innerHTML = '';
    A.ferramentas($('h-tools'), () => ({nome: `atlas_comtrade_${st.prod}_${st.ano}.csv`, header: ['pais_codigo', 'pais', 'produto_sh', 'produto', 'ano', 'origem_codigo', 'origem', 'valor_usd', 'participacao_pct'],
      rows: reps.flatMap(r => { const x = ct[r][st.prod][st.ano]; return [[r, A.nome(r), st.prod, nomeP, st.ano, 'W', 'Mundo', x.t, 100], ...x.p.map(([i, v]) => [r, A.nome(r), st.prod, nomeP, st.ano, i, A.nome(i), v, +(v / x.t * 100).toFixed(2)])]; })}));
  }

  async function abrir(p) {
    if (!pronto) {
      ct = await A.json('comtrade.json');
      $('h-prod').innerHTML = Object.entries(A.meta.produtos).map(([k, v]) => `<option value="${k}">${esc(v)} (SH ${k})</option>`).join('');
      $('h-prod').onchange = () => { st.prod = $('h-prod').value; A.gravar('hardware', st); render(); };
      $('h-ano').onchange = () => { st.ano = $('h-ano').value; A.gravar('hardware', st); render(); };
      pronto = true;
    }
    if (A.meta.produtos[p.prod]) st.prod = p.prod;
    if (['2019', '2024'].includes(p.ano)) st.ano = p.ano;
    $('h-prod').value = st.prod; $('h-ano').value = st.ano;
    render();
  }
  return {abrir};
})();
