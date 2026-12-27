/* Cabos submarinos internacionais com pouso na América Latina e Caribe (TeleGeography). */
A.views.infraestrutura = (() => {
  const {$, esc} = A;
  const TIPO = {bigtech: 'com Big Tech', latam: 'só latino-americanos', misto: 'consórcio com sócio latino-americano', estrangeiro: 'outros estrangeiros'};
  const PT = {Brazil: 'Brasil', Mexico: 'México', Colombia: 'Colômbia', Peru: 'Peru', Chile: 'Chile', Argentina: 'Argentina', Uruguay: 'Uruguai', Ecuador: 'Equador', Venezuela: 'Venezuela', Panama: 'Panamá', 'Costa Rica': 'Costa Rica', 'Dominican Republic': 'República Dominicana', 'Puerto Rico': 'Porto Rico', Cuba: 'Cuba', Jamaica: 'Jamaica', Guatemala: 'Guatemala', Honduras: 'Honduras', Nicaragua: 'Nicarágua', 'El Salvador': 'El Salvador', 'French Guiana': 'Guiana Francesa', Guyana: 'Guiana', Suriname: 'Suriname', 'Trinidad and Tobago': 'Trinidad e Tobago', Bahamas: 'Bahamas', Barbados: 'Barbados', Haiti: 'Haiti', Belize: 'Belize', 'United States': 'Estados Unidos', Spain: 'Espanha', Portugal: 'Portugal', France: 'França', Angola: 'Angola', Cameroon: 'Camarões', Australia: 'Austrália', 'United Kingdom': 'Reino Unido', Canada: 'Canadá', Italy: 'Itália', Nigeria: 'Nigéria', 'Cabo Verde': 'Cabo Verde', Morocco: 'Marrocos', 'South Africa': 'África do Sul', Japan: 'Japão', China: 'China', 'New Zealand': 'Nova Zelândia', Paraguay: 'Paraguai', Bolivia: 'Bolívia', 'Saint Lucia': 'Santa Lúcia', Grenada: 'Granada', Dominica: 'Dominica', Martinique: 'Martinica', Guadeloupe: 'Guadalupe', 'Cayman Islands': 'Ilhas Cayman', 'Virgin Islands (U.S.)': 'Ilhas Virgens (EUA)', 'Virgin Islands (U.K.)': 'Ilhas Virgens (Reino Unido)', 'Antigua and Barbuda': 'Antígua e Barbuda', 'Saint Kitts and Nevis': 'São Cristóvão e Névis', 'Saint Vincent and the Grenadines': 'São Vicente e Granadinas', 'Turks and Caicos Islands': 'Ilhas Turks e Caicos', 'Saint Martin': 'São Martinho', 'Sint Maarten': 'Sint Maarten', 'Saint Barthélemy': 'São Bartolomeu', Bermuda: 'Bermudas', Netherlands: 'Países Baixos', Germany: 'Alemanha', Ireland: 'Irlanda'};
  const pt = n => PT[n] || n;
  const st = {pais: '', tipo: '', q: ''};
  let cabos, pronto = false;

  function filtrar() {
    const q = st.q.trim().toLowerCase();
    return cabos.filter(c => (!st.pais || c.paises.includes(st.pais)) && (!st.tipo || c.tipo === st.tipo) &&
      (!q || c.nome.toLowerCase().includes(q) || c.donos.some(d => d.toLowerCase().includes(q))));
  }

  function render() {
    const cs = filtrar();
    $('n-h').textContent = st.pais ? `Cabos submarinos internacionais com pouso em ${pt(st.pais)}` : 'Cabos submarinos internacionais da América Latina e Caribe';
    const y0 = 1990, y1 = 2030, anos = []; for (let y = y0; y <= y1; y++) anos.push(y);
    $('n-cols').innerHTML = anos.map(y => `<div>${cs.filter(c => c.ano === y).sort((a, b) => a.tipo.localeCompare(b.tipo)).map(c => `<span class="t-${c.tipo}" title="${esc(c.nome)} (${y})${c.planejado ? ', planejado' : ''}" style="${c.planejado ? 'opacity:.5' : ''}"></span>`).join('')}</div>`).join('');
    $('n-ax').innerHTML = anos.map(y => `<div>${y % 5 === 0 ? y : ''}</div>`).join('');
    const rec = cs.filter(c => c.ano >= 2016);
    A.figs($('n-figs'), [
      [cs.length, 'cabos na seleção'],
      [rec.length ? `${rec.filter(c => c.tipo === 'bigtech').length} de ${rec.length}` : '–', 'cabos de 2016 em diante têm Google, Meta, Amazon ou Microsoft entre os donos', 1],
      [cs.filter(c => c.tipo === 'latam').length, 'têm apenas donos latino-americanos'],
      [cs.filter(c => c.planejado).length, 'são projetos ainda não inaugurados'],
    ]);
    const donos = {}; for (const c of cs) for (const d of c.donos) donos[d] = (donos[d] || 0) + 1;
    A.hbars($('n-donos'), Object.entries(donos).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([d, n]) => [d, n, /^(Google|Meta|Amazon|Microsoft)/.test(d)]), v => String(v));
    const pa = {}; for (const c of cs) for (const p of c.paises) pa[p] = (pa[p] || 0) + 1;
    A.hbars($('n-paises'), Object.entries(pa).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([p, n]) => [pt(p), n, p === st.pais]), v => String(v));
    $('n-list').innerHTML = cs.slice().sort((a, b) => (b.ano || 0) - (a.ano || 0)).map(c => `<tr><td><span class="dot t-${c.tipo}" title="${TIPO[c.tipo]}"></span>${esc(c.nome)}</td><td>${esc(c.ano ?? 's/d')}${c.planejado ? ' (planejado)' : ''}</td><td>${esc(c.paises.map(pt).join(', '))}</td><td>${esc(c.fora.map(pt).join(', '))}</td><td>${esc(c.donos.join(', '))}</td></tr>`).join('');
    A.ferramentas($('n-tools'), () => ({nome: 'atlas_cabos_submarinos.csv', header: ['cabo', 'ano_operacao', 'planejado', 'extensao', 'pousos_alc', 'outros_pousos', 'donos', 'tipo_dono'],
      rows: cs.map(c => [c.nome, c.ano, c.planejado ? 'sim' : 'não', c.km, c.paises.join('; '), c.fora.join('; '), c.donos.join('; '), TIPO[c.tipo]])}));
  }

  const gravar = () => A.gravar('infraestrutura', st);

  async function abrir(p) {
    if (!pronto) {
      cabos = await A.json('cabos.json');
      const ps = [...new Set(cabos.flatMap(c => c.paises))].sort((a, b) => pt(a).localeCompare(pt(b), 'pt'));
      $('n-pais').innerHTML = '<option value="">Toda a região</option>' + ps.map(c => `<option value="${esc(c)}">${esc(pt(c))}</option>`).join('');
      $('n-pais').onchange = () => { st.pais = $('n-pais').value; gravar(); render(); };
      $('n-tipo').onchange = () => { st.tipo = $('n-tipo').value; gravar(); render(); };
      $('n-busca').oninput = () => { st.q = $('n-busca').value; gravar(); render(); };
      pronto = true;
    }
    if (p.pais != null && cabos.some(c => c.paises.includes(p.pais))) st.pais = p.pais;
    if (p.tipo != null && (TIPO[p.tipo] || p.tipo === '')) st.tipo = p.tipo;
    if (p.q != null) st.q = p.q;
    $('n-pais').value = st.pais; $('n-tipo').value = st.tipo; $('n-busca').value = st.q;
    render();
  }
  return {abrir};
})();
