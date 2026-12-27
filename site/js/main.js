/* Roteamento entre as abas pelo endereço (#aba?filtros). */
(() => {
  const {$} = A;
  const VIEWS = ['inicio', 'comercio', 'indicadores', 'hardware', 'infraestrutura', 'metodologia'];
  let atual = null;

  async function ir() {
    const {view, p} = A.lerHash();
    const v = VIEWS.includes(view) ? view : 'inicio';
    for (const n of VIEWS) $('v-' + n).hidden = n !== v;
    for (const a of document.querySelectorAll('.tabs a')) a.toggleAttribute('aria-current', a.dataset.v === v), a.dataset.v === v && a.setAttribute('aria-current', 'page');
    if (atual !== v) { window.scrollTo(0, 0); atual = v; }
    try { await A.views[v].abrir(p); }
    catch (e) { console.error(e); A.aviso('Erro ao carregar esta aba: ' + e.message); }
  }

  A.json('meta.json').then(meta => {
    A.meta = meta;
    const [y, m, d] = meta.gerado_em.split('-');
    $('ft-data').textContent = `Dados atualizados em ${d}/${m}/${y}.`;
    $('loading').hidden = true;
    addEventListener('hashchange', ir);
    ir();
  }).catch(e => {
    $('loading').textContent = 'Não foi possível carregar os dados (' + e.message + '). Se abriu o arquivo direto do disco, rode um servidor local: python3 -m http.server --directory site';
  });
})();
