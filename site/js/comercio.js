/* Comércio de serviços (BaTIS): país x fluxo x setor x ano, por região e parceiro, séries e matriz mundial. */
A.views.comercio = (() => {
  const {$, esc, pct, nf, musd} = A;
  const FL = {X: 'exportações', M: 'importações'};
  const st = {pais: 'BRA', fluxo: 'X', setor: 'DDS', ano: null, mm: 'DDS', ma: null, modo: 'pct'};
  let pronto = false, mundo;

  const gravar = () => A.gravar('comercio', st);

  async function render() {
    const d = await A.json(`batis/${st.pais}.json`);
    const serie = d[st.fluxo]?.[st.setor] || {};
    const anos = Object.keys(serie).sort();
    if (!serie[st.ano]) st.ano = anos.at(-1);
    $('c-ano').value = st.ano;
    const x = serie[st.ano];
    const setorNome = A.meta.setores[st.setor];
    const pn = A.nome(st.pais);
    if (!x) { $('c-h').textContent = `${pn}: sem dados`; $('c-reg').innerHTML = $('c-top').innerHTML = ''; return; }
    const fora = 100 - x.alc / x.t * 100;
    const usa = (x.p.find(p => p[0] === 'USA') || [0, 0])[1];
    $('c-h').textContent = `${pn}: ${FL[st.fluxo]} de ${setorNome.toLowerCase()}, ${st.ano}`;
    const outro = d[st.fluxo === 'X' ? 'M' : 'X']?.[st.setor]?.[st.ano];
    A.figs($('c-figs'), [
      [musd(x.t), `${FL[st.fluxo]} com o mundo`],
      [pct(fora), st.fluxo === 'X' ? 'vão para fora da América Latina e Caribe' : 'vêm de fora da América Latina e Caribe', 1],
      [pct(usa / x.t * 100), st.fluxo === 'X' ? 'vão para os Estados Unidos' : 'vêm dos Estados Unidos'],
      outro ? [musd((st.fluxo === 'X' ? x.t - outro.t : outro.t - x.t)), 'saldo (exportações menos importações)'] : ['–', 'saldo'],
    ]);
    const regs = Object.keys(A.meta.regioes);
    const sumReg = regs.reduce((s, r) => s + (x.r[r] || 0), 0);
    const itens = regs.map(r => [r, (x.r[r] || 0) / x.t * 100, r === 'América do Norte']).sort((a, b) => b[1] - a[1]);
    if (x.t - sumReg > x.t * .005) itens.push(['Não especificado', (x.t - sumReg) / x.t * 100]);
    $('c-reg-h').textContent = st.fluxo === 'X' ? 'Destino, por região' : 'Origem, por região';
    A.hbars($('c-reg'), itens, pct, 100);
    $('c-top-h').textContent = st.fluxo === 'X' ? 'Principais compradores' : 'Principais fornecedores';
    A.hbars($('c-top'), x.p.slice(0, 12).map(([i, v]) => [A.nome(i), v / x.t * 100, i === 'USA']), pct);

    // série 1: exportações e importações com o mundo
    const s1 = [['X', 'Exportações', '#8fd3ff'], ['M', 'Importações', '#ff5c8a']].map(([f, n, c]) => ({n, c, p: Object.fromEntries(Object.entries(d[f]?.[st.setor] || {}).map(([a, v]) => [a, v.t / 1000]))}));
    $('c-l1-h').textContent = `${pn}: ${setorNome.toLowerCase()} com o mundo`;
    A.legenda($('c-l1-k'), s1);
    A.linhas($('c-l1'), s1, (v, ax) => ax ? nf(v, v && Math.abs(v) < 10 ? 1 : 0) : 'US$ ' + nf(v, 2) + ' bi');
    // série 2: participação das regiões
    const grupos = [['América do Norte', ['América do Norte']], ['Europa', ['Europa']], ['Ásia', ['Ásia']], ['América do Sul, Central e Caribe', ['América do Sul, Central e Caribe']], ['CEI, África e Oriente Médio', ['CEI', 'África', 'Oriente Médio']]];
    const s2 = grupos.map(([n, rs], i) => ({n, c: A.cores[[1, 4, 2, 0, 10][i]], p: Object.fromEntries(anos.map(a => [a, rs.reduce((s, r) => s + (serie[a].r[r] || 0), 0) / serie[a].t * 100]))}));
    $('c-l2-h').textContent = `${st.fluxo === 'X' ? 'Destino' : 'Origem'} por região, % do total`;
    A.legenda($('c-l2-k'), s2);
    A.linhas($('c-l2'), s2, (v, ax) => ax ? nf(v, 0) + '%' : pct(v));

    A.ferramentas($('c-tools'), () => {
      const rows = [];
      for (const a of anos) {
        const z = serie[a];
        rows.push([st.pais, pn, st.fluxo, st.setor, a, 'mundo', 'W', 'Mundo', z.t, 100]);
        for (const r of regs) if (z.r[r]) rows.push([st.pais, pn, st.fluxo, st.setor, a, 'regiao', '', r, z.r[r], +(z.r[r] / z.t * 100).toFixed(2)]);
        rows.push([st.pais, pn, st.fluxo, st.setor, a, 'agregado', 'ALC', 'América Latina e Caribe', z.alc, +(z.alc / z.t * 100).toFixed(2)]);
        for (const [i, v] of z.p) rows.push([st.pais, pn, st.fluxo, st.setor, a, 'pais', i, A.nome(i), v, +(v / z.t * 100).toFixed(2)]);
      }
      return {nome: `atlas_batis_${st.pais}_${st.fluxo}_${st.setor}.csv`,
        header: ['pais_codigo', 'pais', 'fluxo', 'setor_bpm6', 'ano', 'tipo_parceiro', 'parceiro_codigo', 'parceiro', 'valor_milhoes_usd', 'participacao_pct'], rows};
    });
  }

  function matriz() {
    const m = mundo[st.ma]?.[st.mm]; if (!m) return;
    const regs = Object.keys(m);
    const tot = o => regs.reduce((s, d) => s + m[o][d], 0);
    const cell = (o, d) => {
      const v = st.modo === 'pct' ? m[o][d] / tot(o) * 100 : m[o][d] / 1000;
      const a = st.modo === 'pct' ? Math.min(1, v / 65) : Math.min(1, Math.sqrt(m[o][d] / 1e6));
      return `<td class="n" style="background:rgba(143,211,255,${(.08 + a * .85).toFixed(2)})${o === d ? ';outline:2px solid #ff5c8a;outline-offset:-2px' : ''}">${st.modo === 'pct' ? nf(v, 1) : nf(v, 1)}</td>`;
    };
    $('m-tab').innerHTML = `<thead><tr><th>De ↓ / para →</th>${regs.map(r => `<th class="n">${esc(r)}</th>`).join('')}<th class="n">Total (US$ bi)</th></tr></thead><tbody>` +
      regs.map(o => `<tr><th>${esc(o)}</th>${regs.map(d => cell(o, d)).join('')}<td class="n" style="color:var(--ink)">${nf(tot(o) / 1000, 1)}</td></tr>`).join('') + '</tbody>';
    A.ferramentas($('m-tools'), () => ({nome: `atlas_matriz_${st.mm}_${st.ma}.csv`, header: ['ano', 'setor', 'origem', 'destino', 'valor_milhoes_usd', 'participacao_pct_origem'],
      rows: regs.flatMap(o => regs.map(d => [st.ma, st.mm, o, d, m[o][d], +(m[o][d] / tot(o) * 100).toFixed(2)]))}));
  }

  async function abrir(p) {
    if (!pronto) {
      mundo = await A.json('batis_mundo.json');
      const ps = A.meta.paises_batis.filter(c => c !== 'LAC');
      $('c-pais').innerHTML = `<option value="LAC">América Latina e Caribe (soma)</option>` + A.opcoes(A.ordenar(ps));
      $('c-setor').innerHTML = Object.entries(A.meta.setores).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
      $('c-ano').innerHTML = A.meta.anos_batis.slice().reverse().map(a => `<option>${a}</option>`).join('');
      $('m-ano').innerHTML = Object.keys(mundo).sort().reverse().map(a => `<option>${a}</option>`).join('');
      for (const [id, k] of [['c-pais', 'pais'], ['c-fluxo', 'fluxo'], ['c-setor', 'setor'], ['c-ano', 'ano']]) $(id).onchange = () => { st[k] = $(id).value; gravar(); render(); };
      for (const [id, k] of [['m-med', 'mm'], ['m-ano', 'ma'], ['m-modo', 'modo']]) $(id).onchange = () => { st[k] = $(id).value; gravar(); matriz(); };
      pronto = true;
    }
    if (A.meta.paises_batis.includes(p.pais)) st.pais = p.pais;
    if (FL[p.fluxo]) st.fluxo = p.fluxo;
    if (A.meta.setores[p.setor]) st.setor = p.setor;
    if (A.meta.anos_batis.includes(p.ano)) st.ano = p.ano;
    if (['DDS', 'SI', 'SH', 'S'].includes(p.mm)) st.mm = p.mm;
    if (mundo[p.ma]) st.ma = p.ma; if (!st.ma) st.ma = Object.keys(mundo).sort().at(-1);
    if (['pct', 'abs'].includes(p.modo)) st.modo = p.modo;
    $('c-pais').value = st.pais; $('c-fluxo').value = st.fluxo; $('c-setor').value = st.setor;
    $('m-med').value = st.mm; $('m-ano').value = st.ma; $('m-modo').value = st.modo;
    await render(); matriz();
  }
  return {abrir};
})();
