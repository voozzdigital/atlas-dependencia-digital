/* Indicadores do Banco Mundial, com indicadores derivados e comparação entre países. */
A.views.indicadores = (() => {
  const {$, esc, nf} = A;
  const PADRAO = ['BRA', 'MEX', 'ARG', 'CHL', 'COL', 'LCN', 'WLD', 'USA', 'CHN'];
  const st = {ind: 'BM.GSR.ROYL.CD', paises: PADRAO.slice(), desde: '1995'};
  // indicadores calculados a partir de dois do WDI
  const DERIV = {
    'X.ROYL.RAZAO': {tema: 'Propriedade intelectual', nome: 'Royalties pagos para cada dólar recebido', unidade: 'razão', usa: ['BM.GSR.ROYL.CD', 'BX.GSR.ROYL.CD'], f: (a, b) => b > 0 ? a / b : null},
    'X.ROYL.SALDO': {tema: 'Propriedade intelectual', nome: 'Saldo de royalties (recebidos menos pagos)', unidade: 'US$', usa: ['BX.GSR.ROYL.CD', 'BM.GSR.ROYL.CD'], f: (a, b) => a - b},
    'X.PAT.RES': {tema: 'Ciência e inovação', nome: 'Patentes de residentes, % do total de pedidos', unidade: '%', usa: ['IP.PAT.RESD', 'IP.PAT.NRES'], f: (a, b) => a + b > 0 ? a / (a + b) * 100 : null},
    'X.ROYL.PIB': {tema: 'Propriedade intelectual', nome: 'Royalties pagos, % do PIB', unidade: '%', usa: ['BM.GSR.ROYL.CD', 'NY.GDP.MKTP.CD'], f: (a, b) => b > 0 ? a / b * 100 : null},
  };
  let pronto = false;
  const info = id => DERIV[id] || A.meta.wdi[id];

  async function dados(id) {
    if (!DERIV[id]) return A.json(`wdi/${id}.json`);
    const d = DERIV[id], [a, b] = await Promise.all(d.usa.map(u => A.json(`wdi/${u}.json`)));
    const out = {};
    for (const c of Object.keys(a)) for (const y of Object.keys(a[c])) {
      if (b[c]?.[y] == null) continue; const v = d.f(a[c][y], b[c][y]);
      if (v != null && isFinite(v)) (out[c] ||= {})[y] = v;
    }
    return out;
  }

  const fmtAx = u => (v, ax) => {
    if (!ax) return A.unid(v, u);
    if (u === 'US$') return Math.abs(v) >= 1e9 ? nf(v / 1e9, Math.abs(v) < 1e10 ? 1 : 0) + ' bi' : nf(v / 1e6, 0) + ' mi';
    return nf(v, Math.abs(v) < 10 && v % 1 ? 1 : 0) + (u === '%' ? '%' : '');
  };

  function chips() {
    $('k-chips').innerHTML = st.paises.map((c, i) => `<span class="chip"><i style="background:${A.cores[i % A.cores.length]}"></i>${esc(A.nome(c))}<button type="button" data-rm="${esc(c)}" aria-label="Remover ${esc(A.nome(c))}">×</button></span>`).join('');
  }

  async function render() {
    const inf = info(st.ind), d = await dados(st.ind);
    $('k-h').textContent = inf.nome;
    $('k-desc').textContent = DERIV[st.ind] ? `Calculado pelo Atlas a partir de ${inf.usa.map(u => A.meta.wdi[u].nome.toLowerCase()).join(' e ')} (Banco Mundial, códigos ${inf.usa.join(' e ')}).` : `Banco Mundial, World Development Indicators, código ${st.ind}. Unidade: ${inf.unidade}.`;
    chips();
    const series = st.paises.map((c, i) => ({n: A.nome(c), c: A.cores[i % A.cores.length], w: ['LCN', 'WLD'].includes(c) ? 3.5 : 2.5, dash: ['WLD', 'LCN'].includes(c),
      p: Object.fromEntries(Object.entries(d[c] || {}).filter(([y]) => y >= st.desde))}));
    A.linhas($('k-chart'), series, fmtAx(inf.unidade));
    // ranking ALC: último ano disponível de cada país
    const lastOf = c => { const ys = Object.keys(d[c] || {}).sort(); const y = ys.at(-1); return y ? [y, d[c][y]] : null; };
    const alc = A.meta.alc.filter(c => d[c]).map(c => [c, ...lastOf(c)]);
    const anoRef = alc.map(a => a[1]).sort().at(-1);
    const rk = alc.filter(a => a[1] >= String(+anoRef - 2)).sort((a, b) => b[2] - a[2]);
    $('k-rank-h').textContent = `Ranking na América Latina e Caribe (último dado entre ${+anoRef - 2} e ${anoRef})`;
    A.hbars($('k-rank'), rk.map(([c, y, v]) => [A.nome(c) + (y !== anoRef ? ` (${y})` : ''), v, st.paises.includes(c)]), v => A.unid(v, inf.unidade));
    // tabela
    const rows = st.paises.map(c => { const l = lastOf(c); if (!l) return [c, null, null, null]; const y0 = String(+l[0] - 10); return [c, l[0], l[1], d[c]?.[y0]]; });
    $('k-tab').innerHTML = `<thead><tr><th>País</th><th class="n">Ano</th><th class="n">Valor</th><th class="n">10 anos antes</th></tr></thead><tbody>` +
      rows.map(([c, y, v, v0]) => `<tr><td>${esc(A.nome(c))}</td><td class="n">${y ?? '–'}</td><td class="n">${esc(v == null ? '–' : A.unid(v, inf.unidade))}</td><td class="n">${esc(v0 == null ? '–' : A.unid(v0, inf.unidade))}</td></tr>`).join('') + '</tbody>';
    A.ferramentas($('k-tools'), () => {
      const all = confirmAll ? Object.keys(d) : st.paises;
      return {nome: `atlas_${st.ind}.csv`, header: ['indicador', 'nome_indicador', 'unidade', 'pais_codigo', 'pais', 'ano', 'valor'],
        rows: all.flatMap(c => Object.entries(d[c] || {}).map(([y, v]) => [st.ind, inf.nome, inf.unidade, c, A.nome(c), y, v]))};
    });
    // segundo botão: todos os países
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.textContent = 'Baixar CSV com todos os países';
    b.onclick = () => { confirmAll = true; $('k-tools').querySelector('[data-a=csv]').click(); confirmAll = false; };
    $('k-tools').appendChild(b);
  }
  let confirmAll = false;

  const gravar = () => A.gravar('indicadores', {ind: st.ind, paises: st.paises.join(','), desde: st.desde});

  async function abrir(p) {
    if (!pronto) {
      const all = {...A.meta.wdi, ...DERIV};
      const temas = [...new Set(Object.values(all).map(i => i.tema))];
      $('k-ind').innerHTML = temas.map(t => `<optgroup label="${esc(t)}">${Object.entries(all).filter(([, i]) => i.tema === t).map(([k, i]) => `<option value="${k}">${esc(i.nome)}${DERIV[k] ? ' (calculado)' : ''}</option>`).join('')}</optgroup>`).join('');
      const grupos = Object.keys(A.meta.agregados), refs = A.meta.referencia.filter(c => c !== 'W');
      $('k-add').innerHTML = `<option value="">Escolha…</option><optgroup label="Grupos">${A.opcoes(grupos)}</optgroup><optgroup label="América Latina e Caribe">${A.opcoes(A.ordenar(A.meta.alc))}</optgroup><optgroup label="Referência">${A.opcoes(A.ordenar(refs))}</optgroup>`;
      $('k-ind').onchange = () => { st.ind = $('k-ind').value; gravar(); render(); };
      $('k-desde').onchange = () => { st.desde = $('k-desde').value; gravar(); render(); };
      $('k-add').onchange = () => { const c = $('k-add').value; $('k-add').value = ''; if (c && !st.paises.includes(c)) { st.paises.push(c); gravar(); render(); } };
      $('k-chips').onclick = e => { const c = e.target.closest('[data-rm]')?.dataset.rm; if (c) { st.paises = st.paises.filter(x => x !== c); gravar(); render(); } };
      pronto = true;
    }
    if (p.ind && info(p.ind)) st.ind = p.ind;
    if (p.paises) st.paises = p.paises.split(',').filter(Boolean).slice(0, 12);
    if (['1995', '2000', '2005', '2010', '2015'].includes(p.desde)) st.desde = p.desde;
    $('k-ind').value = st.ind; $('k-desde').value = st.desde;
    await render();
  }
  return {abrir};
})();
