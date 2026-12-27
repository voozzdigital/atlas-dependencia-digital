/* Fontes, método, citação e catálogo de outras bases. */
A.views.metodologia = (() => {
  const {$, esc} = A;
  // Dados da obra para a citação. Ao lançar uma versão nova no Zenodo, atualize VERSAO, DOI e ANO (e CITATION.cff).
  const AUTORIA = 'REINIS, Oliver';
  const TITULO = 'Atlas da Dependência Digital: dados abertos sobre a dependência digital e tecnológica do Brasil e da América Latina';
  const VERSAO = '1.0', ANO = 2026, DOI = '10.5281/zenodo.25690439';
  const SITE = 'https://atlas-dependencia-digital.vercel.app';
  const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
  const FONTES = [
    // [nome, url, âmbito, o que mede, acesso]
    ['Cetic.br / NIC.br: TIC Domicílios, TIC Empresas, TIC Governo Eletrônico', 'https://cetic.br/pt/pesquisas/', 'Brasil', 'Uso de internet, nuvem, software e IA por domicílios, empresas e governo.', 'Aberto; microdados'],
    ['Banco Central do Brasil: estatísticas do setor externo', 'https://www.bcb.gov.br/estatisticas/estatisticassetorexterno', 'Brasil', 'Balanço de pagamentos mensal: serviços de telecomunicação, computação e informação, royalties, aluguel de equipamentos.', 'Aberto; API SGS'],
    ['IBGE: PNAD Contínua TIC e PINTEC', 'https://www.ibge.gov.br', 'Brasil', 'Acesso a internet e celular; inovação e compra de tecnologia pelas empresas.', 'Aberto; SIDRA'],
    ['Comex Stat (MDIC)', 'https://comexstat.mdic.gov.br', 'Brasil', 'Comércio de bens por NCM, país e estado, inclusive semicondutores e servidores.', 'Aberto; API'],
    ['Anatel: painéis de dados', 'https://informacoes.anatel.gov.br/paineis', 'Brasil', 'Banda larga, telefonia móvel, infraestrutura e concentração do mercado de telecomunicações.', 'Aberto'],
    ['MCTI: indicadores de CT&I', 'https://www.gov.br/mcti/pt-br/acompanhe-o-mcti/indicadores', 'Brasil', 'Gasto público e empresarial em P&D, pesquisadores, bolsas.', 'Aberto'],
    ['INPI: estatísticas', 'https://www.gov.br/inpi/pt-br/central-de-conteudo/estatisticas', 'Brasil', 'Patentes, programas de computador e contratos de transferência de tecnologia.', 'Aberto'],
    ['CEPAL: Observatório de Desenvolvimento Digital', 'https://desarrollodigital.cepal.org', 'América Latina', 'Indicadores comparados de economia digital, conectividade e comércio eletrônico.', 'Aberto'],
    ['CEPALSTAT', 'https://statistics.cepal.org', 'América Latina', 'Estatísticas regionais de comércio, investimento estrangeiro, ciência e tecnologia.', 'Aberto; API'],
    ['RICYT: Rede de Indicadores de Ciência e Tecnologia', 'https://www.ricyt.org', 'América Latina', 'P&D, pesquisadores, patentes e publicações na Ibero-América.', 'Aberto'],
    ['ILIA: Índice Latino-americano de Inteligência Artificial (CENIA)', 'https://indicelatam.cl', 'América Latina', 'Infraestrutura, talento, pesquisa e governança de IA na região.', 'Aberto'],
    ['LACNIC: estatísticas', 'https://www.lacnic.net/estadisticas', 'América Latina', 'Endereços IP e sistemas autônomos por país.', 'Aberto'],
    ['UNCTADstat', 'https://unctadstat.unctad.org', 'Internacional', 'Serviços entregáveis digitalmente e bens de TIC por país; base do Digital Economy Report.', 'Aberto'],
    ['UIT: ITU DataHub', 'https://datahub.itu.int', 'Internacional', 'Banda larga, preços e largura de banda internacional.', 'Aberto'],
    ['OMPI: estatísticas de PI e Global Innovation Index', 'https://www3.wipo.int/ipstats/', 'Internacional', 'Patentes, marcas e desenhos por origem do titular; índice global de inovação.', 'Aberto'],
    ['UNESCO UIS', 'https://uis.unesco.org', 'Internacional', 'Gasto em P&D e pesquisadores por país.', 'Aberto; API'],
    ['FMI: Balance of Payments Statistics', 'https://data.imf.org', 'Internacional', 'Balanço de pagamentos de cada país, inclusive serviços de TIC e royalties.', 'Aberto; API'],
    ['PeeringDB', 'https://www.peeringdb.com', 'Internacional', 'Pontos de troca de tráfego e data centers onde as redes se conectam.', 'Aberto; API'],
    ['Cloudflare Radar', 'https://radar.cloudflare.com', 'Internacional', 'Tráfego, provedores e uso de serviços por país.', 'Aberto; API com chave gratuita'],
    ['Stanford AI Index', 'https://hai.stanford.edu/ai-index', 'Internacional', 'Investimento, modelos, talento e capacidade de computação em IA por país.', 'Aberto'],
    ['Oxford Insights: Government AI Readiness Index', 'https://oxfordinsights.com/ai-readiness/', 'Internacional', 'Preparação dos governos para IA, inclusive infraestrutura e dados.', 'Aberto'],
    ['Anthropic Economic Index', 'https://www.anthropic.com/economic-index', 'Internacional', 'Uso do assistente Claude por país e por tarefa.', 'Aberto'],
    ['Synergy Research Group', 'https://www.srgresearch.com', 'Internacional', 'Participação de mercado em nuvem (AWS, Microsoft, Google) e em data centers.', 'Pago; resumos públicos'],
    ['Data Center Map', 'https://www.datacentermap.com', 'Internacional', 'Localização e operadores de data centers por país.', 'Consulta aberta; dados completos pagos'],
  ];
  let filtro = 'Todas', pronto = false;

  const dataABNT = d => `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;

  function fontes() {
    const q = $('f-busca').value.trim().toLowerCase();
    for (const b of $('f-filtro').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.f === filtro);
    $('f-list').innerHTML = FONTES.filter(f => (filtro === 'Todas' || f[2] === filtro) && (!q || (f[0] + ' ' + f[3]).toLowerCase().includes(q)))
      .map(([n, u, a, w, ac]) => `<tr><td><a href="${esc(u)}">${esc(n)}</a></td><td>${esc(a)}</td><td>${esc(w)}</td><td>${esc(ac)}</td></tr>`).join('');
  }

  function abrir() {
    if (pronto) return;
    const hoje = new Date(), ac = dataABNT(hoje);
    const g = A.meta.gerado_em; const [gy, gm, gd] = g.split('-').map(Number);
    $('mt-data').textContent = `Dados processados em ${dataABNT(new Date(gy, gm - 1, gd))}.`;
    $('mt-reg').innerHTML = Object.entries(A.meta.regioes).map(([r, l]) => `<p><b>${esc(r)}</b>: ${esc(A.ordenar(l).map(A.nome).join(', '))}.</p>`).join('');
    const abnt = `${AUTORIA}. ${TITULO}. Versão ${VERSAO}. [S. l.]: Zenodo, ${ANO}. DOI: ${DOI}. Disponível em: ${SITE}. Acesso em: ${ac}.`;
    $('mt-abnt').textContent = abnt;
    const bib = `@software{reinis_${ANO}_atlas,\n  author = {Reinis, Oliver},\n  title = {${TITULO}},\n  year = {${ANO}},\n  version = {v${VERSAO}},\n  publisher = {Zenodo},\n  doi = {${DOI}},\n  url = {https://doi.org/${DOI}}\n}`;
    $('mt-copy-abnt').onclick = () => A.copiar(abnt, 'Referência copiada');
    $('mt-copy-bib').onclick = () => A.copiar(bib, 'BibTeX copiado');
    $('mt-bases').textContent = [
      `WORLD TRADE ORGANIZATION; ORGANISATION FOR ECONOMIC CO-OPERATION AND DEVELOPMENT. Balanced Trade in Services (BaTIS) dataset, BPM6. Genebra; Paris: WTO; OECD, 2026. Disponível em: https://www.wto.org/english/res_e/statis_e/gstdh_batis_e.htm. Acesso em: ${ac}.`,
      `WORLD BANK. World Development Indicators. Washington, DC: World Bank, 2026. Disponível em: https://databank.worldbank.org/source/world-development-indicators. Acesso em: ${ac}.`,
      `UNITED NATIONS. UN Comtrade Database. Nova York: United Nations Statistics Division, 2026. Disponível em: https://comtradeplus.un.org. Acesso em: ${ac}.`,
      `TELEGEOGRAPHY. Submarine Cable Map. Washington, DC: TeleGeography, 2026. Disponível em: https://www.submarinecablemap.com. Acesso em: ${ac}.`,
    ].join('\n\n');
    $('f-filtro').innerHTML = ['Todas', 'Brasil', 'América Latina', 'Internacional'].map(f => `<button type="button" data-f="${f}">${f}</button>`).join('');
    $('f-filtro').onclick = e => { const f = e.target.closest('button')?.dataset.f; if (f) { filtro = f; fontes(); } };
    $('f-busca').oninput = fontes;
    fontes();
    pronto = true;
  }
  return {abrir};
})();
