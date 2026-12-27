/* Página inicial: matriz regional resumida e números-chave calculados dos dados. */
A.views.inicio = (() => {
  const {$, esc, pct, nf, musd} = A;
  const NA = 'América do Norte', SCA = 'América do Sul, Central e Caribe';
  const MED = {DDS: 'Serviços digitais', SI: 'Telecom, informática e informação', SH: 'Propriedade intelectual', S: 'Todos os serviços'};
  let mundo, st = {m: 'DDS', y: null}, pronto = false;

  const share = (y, m, o, d) => { const row = mundo[y][m][o]; const t = Object.values(row).reduce((s, v) => s + v, 0); return t ? row[d] / t * 100 : 0; };

  function barras() {
    const regs = Object.keys(mundo[st.y][st.m]);
    const ord = regs.sort((a, b) => share(st.y, st.m, b, b) - share(st.y, st.m, a, a));
    $('i-bars').innerHTML = ord.map(o => {
      const inn = share(st.y, st.m, o, o), na = o === NA ? 0 : share(st.y, st.m, o, NA), out = Math.max(0, 100 - inn - na);
      return `<div class="row"><div class="lab">${o === SCA ? '<b>' + esc(o) + '</b>' : esc(o)}</div><div class="bar${o === SCA ? ' hl' : ''}">
        <i class="s-in" style="width:${inn}%">${inn >= 6 ? pct(inn) : ''}</i>${na ? `<i class="s-na" style="width:${na}%">${na >= 6 ? pct(na) : ''}</i>` : ''}<i class="s-out" style="width:${out}%">${out >= 8 ? pct(out) : ''}</i></div></div>`;
    }).join('');
    for (const b of $('i-med').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.m === st.m);
  }

  async function numeros() {
    const [lac, bra, rp, rr, rd] = await Promise.all([A.json('batis/LAC.json'), A.json('batis/BRA.json'),
      A.json('wdi/BM.GSR.ROYL.CD.json'), A.json('wdi/BX.GSR.ROYL.CD.json'), A.json('wdi/GB.XPD.RSDV.GD.ZS.json')]);
    const y = A.meta.anos_batis.at(-1);
    const lx = lac.X.DDS[y], lm = lac.M.DDS[y], bx = bra.X.DDS[y], bm = bra.M.DDS[y];
    const ry = Object.keys(rp.LCN || {}).filter(k => rr.LCN?.[k]).sort().pop();
    const last = d => { const k = Object.keys(d || {}).sort().pop(); return k ? [k, d[k]] : [null, null]; };
    const [ryr, rdl] = last(rd.LCN), [, rdw] = last(rd.WLD);
    $('i-h').textContent = `A América Latina importa ${nf(lm.t / lx.t, 1)} dólares em serviços digitais para cada dólar que exporta`;
    A.figs($('i-figs'), [
      [musd(lm.t - lx.t), `déficit da América Latina e Caribe em serviços digitais em ${y}`, 1],
      [pct(100 - lx.alc / lx.t * 100), `das exportações de serviços digitais da região saem dela (${y})`],
      [musd(bm.t - bx.t), `déficit do Brasil em serviços digitais em ${y}`],
      [ry ? nf(rp.LCN[ry] / rr.LCN[ry], 1) + ' para 1' : '–', `razão entre royalties pagos e recebidos pela região (${ry})`],
      [rdl != null ? pct(rdl) : '–', `do PIB investido em P&D pela região (${ryr}); média mundial: ${pct(rdw)}`],
    ]);
  }

  async function abrir(p) {
    if (!pronto) {
      mundo = await A.json('batis_mundo.json');
      const anos = Object.keys(mundo).sort();
      $('i-ano').innerHTML = anos.map(a => `<option>${a}</option>`).join('');
      $('i-med').innerHTML = Object.entries(MED).map(([k, v]) => `<button type="button" data-m="${k}">${v}</button>`).join('');
      $('i-med').onclick = e => { const m = e.target.closest('button')?.dataset.m; if (m) { st.m = m; A.gravar('inicio', st); barras(); } };
      $('i-ano').onchange = () => { st.y = $('i-ano').value; A.gravar('inicio', st); barras(); };
      numeros().catch(e => console.error(e));
      pronto = true;
    }
    const anos = Object.keys(mundo).sort();
    st.m = MED[p.m] ? p.m : st.m;
    st.y = anos.includes(p.y) ? p.y : (st.y || anos.at(-1));
    $('i-ano').value = st.y;
    barras();
  }
  return {abrir};
})();
