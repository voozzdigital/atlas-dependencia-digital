/* Funções comuns: carregamento de dados, nomes, formatação, CSV, estado na URL e gráficos. */
window.A = (() => {
  const A = {views: {}, cache: {}};
  const $ = A.$ = id => document.getElementById(id);
  A.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

  /* ---------- números ---------- */
  A.nf = (v, d = 1) => v == null || !isFinite(v) ? '–' : v.toLocaleString('pt-BR', {minimumFractionDigits: d, maximumFractionDigits: d});
  A.pct = v => A.nf(v, 1) + '%';
  // valores em milhões de US$
  A.musd = v => v == null ? '–' : Math.abs(v) >= 1000 ? 'US$ ' + A.nf(v / 1000, 1) + ' bi' : 'US$ ' + A.nf(v, 0) + ' mi';
  // valores em US$
  A.usd = v => v == null ? '–' : Math.abs(v) >= 1e9 ? 'US$ ' + A.nf(v / 1e9, 1) + ' bi' : Math.abs(v) >= 1e6 ? 'US$ ' + A.nf(v / 1e6, 0) + ' mi' : 'US$ ' + A.nf(v, 0);
  A.unid = (v, u) => u === '%' ? A.pct(v) : u === 'US$' ? A.usd(v) : u === 'razão' ? A.nf(v, 1) : A.nf(v, Math.abs(v) < 100 ? 1 : 0);
  A.cores = ['#8fd3ff', '#ff5c8a', '#ffd28f', '#7fe3c4', '#c4b5ff', '#f7a7c0', '#5fb0ea', '#ffffff', '#e6a15c', '#9bd36b', '#b0bfd0', '#ff9a6b'];

  /* ---------- dados ---------- */
  let recebidos = 0;
  A.json = async path => {
    if (A.cache[path]) return A.cache[path];
    const p = (async () => {
      const r = await fetch('data/' + path);
      if (!r.ok) throw new Error(path + ': HTTP ' + r.status);
      const reader = r.body.getReader(); const parts = []; let n = 0;
      for (;;) {
        const {done, value} = await reader.read(); if (done) break;
        parts.push(value); n += value.length; recebidos += value.length;
        const pg = $('prog'); if (pg) pg.textContent = Math.round(recebidos / 1024) + ' KB recebidos';
      }
      const b = new Uint8Array(n); let o = 0; for (const x of parts) { b.set(x, o); o += x.length; }
      return JSON.parse(new TextDecoder().decode(b));
    })();
    A.cache[path] = p;
    try { return await p; } catch (e) { delete A.cache[path]; throw e; }
  };

  /* ---------- nomes de países ---------- */
  let dn = null;
  try { dn = new Intl.DisplayNames(['pt-BR'], {type: 'region'}); } catch (e) {}
  const EXTRA = {LAC: 'América Latina e Caribe (soma)', W: 'Mundo', S19: 'Ásia n.e. (Taiwan)', XKV: 'Kosovo', R4: 'Ásia n.e. (Taiwan)'};
  A.nome = iso => EXTRA[iso] || A.meta?.agregados?.[iso] || (dn && A.meta?.iso2?.[iso] ? dn.of(A.meta.iso2[iso]) : iso);
  A.regiao = iso => { for (const [r, l] of Object.entries(A.meta.regioes)) if (l.includes(iso)) return r; return iso === 'S19' ? 'Ásia' : null; };
  A.ordenar = isos => isos.slice().sort((a, b) => A.nome(a).localeCompare(A.nome(b), 'pt'));
  A.opcoes = (isos, sel) => isos.map(c => `<option value="${A.esc(c)}"${c === sel ? ' selected' : ''}>${A.esc(A.nome(c))}</option>`).join('');

  /* ---------- estado na URL: #visao?chave=valor ---------- */
  A.lerHash = () => {
    const [v, q] = location.hash.slice(1).split('?');
    return {view: v || 'inicio', p: Object.fromEntries(new URLSearchParams(q || ''))};
  };
  A.gravar = (view, params) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString();
    const h = '#' + view + (q ? '?' + q : '');
    if (location.hash !== h) history.replaceState(null, '', h);
  };

  /* ---------- avisos, cópia e download ---------- */
  A.aviso = txt => { const t = $('toast'); t.textContent = txt; t.style.display = 'block'; clearTimeout(A._t); A._t = setTimeout(() => t.style.display = 'none', 2200); };
  A.copiar = async (txt, msg) => {
    try { await navigator.clipboard.writeText(txt); A.aviso(msg || 'Copiado'); }
    catch (e) { A.aviso('Não foi possível copiar'); }
  };
  A.csv = (header, rows) => [header, ...rows].map(r => r.map(c => {
    const s = c == null ? '' : typeof c === 'number' ? String(c) : String(c);
    return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }).join(',')).join('\n');
  A.baixar = (nome, txt) => {
    const blob = new Blob(['﻿' + txt], {type: 'text/csv;charset=utf-8'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  // barra de ferramentas: baixar CSV, copiar CSV, copiar link
  A.ferramentas = (el, getCSV) => {
    el.innerHTML = `<button type="button" data-a="csv">Baixar CSV</button><button type="button" data-a="copy" class="ghost">Copiar tabela</button><button type="button" data-a="link" class="ghost">Copiar link desta visão</button>`;
    el.onclick = e => {
      const a = e.target.closest('button')?.dataset.a; if (!a) return;
      if (a === 'link') return A.copiar(location.href, 'Link copiado');
      const {nome, header, rows} = getCSV();
      const txt = A.csv(header, rows);
      if (a === 'csv') A.baixar(nome, txt); else A.copiar(txt, 'Tabela copiada');
    };
  };

  /* ---------- peças visuais ---------- */
  A.figs = (el, arr) => { el.innerHTML = arr.map(([b, s, h]) => `<div class="fig${h ? ' hot' : ''}"><b>${A.esc(b)}</b><span>${A.esc(s)}</span></div>`).join(''); };
  A.hbars = (el, items, fmt, max) => {
    const m = max ?? Math.max(...items.map(i => i[1] || 0), 1e-9);
    el.innerHTML = items.length ? items.map(([l, v, me]) => `<div class="hb${me ? ' me' : ''}"><span>${A.esc(l)}</span><div class="t"><i style="width:${Math.max(0, (v || 0) / m * 100)}%"></i></div><span class="v">${A.esc(fmt(v))}</span></div>`).join('') : '<p class="note">Sem dados para esta seleção.</p>';
  };

  /* ---------- gráfico de linhas com dica ao passar o mouse ---------- */
  A.linhas = (svg, series, fmt) => {
    const box = svg.parentElement; let tip = box.querySelector('.tip');
    if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; box.appendChild(tip); }
    const draw = () => {
      const W = svg.clientWidth || 600, H = svg.clientHeight || 320, L = 58, R = 14, T = 12, B = 28;
      const anos = [...new Set(series.flatMap(s => Object.keys(s.p)))].sort();
      if (!anos.length) { svg.innerHTML = `<text x="10" y="30">Sem dados para esta seleção.</text>`; return; }
      const vals = series.flatMap(s => Object.values(s.p)).filter(isFinite);
      let mn = Math.min(0, ...vals), mx = Math.max(...vals, 1e-9);
      mx += (mx - mn) * .06;
      const x = y => L + (W - L - R) * (anos.length < 2 ? .5 : anos.indexOf(y) / (anos.length - 1));
      const yv = v => T + (H - T - B) * (1 - (v - mn) / (mx - mn));
      const raw = (mx - mn) / 5, mag = Math.pow(10, Math.floor(Math.log10(raw)));
      const tk = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw);
      let g = '';
      for (let v = Math.ceil(mn / tk) * tk; v <= mx; v += tk) g += `<line x1="${L}" x2="${W - R}" y1="${yv(v)}" y2="${yv(v)}" stroke="#24507e"${Math.abs(v) < tk / 1e6 ? ' stroke-width="2"' : ''}/><text x="${L - 8}" y="${yv(v) + 4}" text-anchor="end">${A.esc(fmt(Math.abs(v) < tk / 1e6 ? 0 : v, true))}</text>`;
      const every = Math.ceil(anos.length / Math.max(2, Math.floor((W - L) / 56)));
      anos.forEach((y, i) => { if (i % every === 0 || i === anos.length - 1) g += `<text x="${x(y)}" y="${H - 6}" text-anchor="middle">${y}</text>`; });
      for (const s of series) {
        const ys = anos.filter(y => isFinite(s.p[y])); if (!ys.length) continue;
        // quebra a linha onde faltam anos
        let d = '', prev = -2;
        ys.forEach(y => { const i = anos.indexOf(y); d += (i === prev + 1 ? 'L' : 'M') + x(y).toFixed(1) + ',' + yv(s.p[y]).toFixed(1); prev = i; });
        g += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || 2.5}" stroke-linejoin="round" stroke-linecap="round"${s.dash ? ' stroke-dasharray="6 5"' : ''}/>`;
        const ly = ys[ys.length - 1]; g += `<circle cx="${x(ly)}" cy="${yv(s.p[ly])}" r="3.5" fill="${s.c}"/>`;
      }
      g += `<line id="${svg.id}-cur" y1="${T}" y2="${H - B}" stroke="#fff" stroke-opacity=".5" visibility="hidden"/>`;
      svg.innerHTML = g;
      svg.onpointermove = e => {
        const r = svg.getBoundingClientRect(), px = e.clientX - r.left;
        let best = anos[0], bd = 1e9; for (const y of anos) { const d = Math.abs(x(y) - px); if (d < bd) { bd = d; best = y; } }
        const cur = svg.querySelector('line[id$="-cur"]'); cur.setAttribute('x1', x(best)); cur.setAttribute('x2', x(best)); cur.setAttribute('visibility', 'visible');
        const rows = series.filter(s => isFinite(s.p[best])).sort((a, b) => b.p[best] - a.p[best]);
        tip.innerHTML = `<b>${best}</b>` + rows.map(s => `<span><em style="color:${s.c};font-style:normal">${A.esc(s.n)}</em><strong>${A.esc(fmt(s.p[best]))}</strong></span>`).join('');
        tip.style.display = rows.length ? 'block' : 'none';
        const left = x(best) + 14 + tip.offsetWidth > W ? x(best) - tip.offsetWidth - 14 : x(best) + 14;
        tip.style.left = Math.max(0, left) + 'px'; tip.style.top = '8px';
      };
      svg.onpointerleave = () => { tip.style.display = 'none'; svg.querySelector('line[id$="-cur"]')?.setAttribute('visibility', 'hidden'); };
    };
    svg._draw = draw; draw();
    if (!svg._ro) { svg._ro = new ResizeObserver(() => svg._draw && svg._draw()); svg._ro.observe(svg); }
  };
  A.legenda = (el, series) => { el.innerHTML = series.map(s => `<span><i style="background:${s.c}"></i>${A.esc(s.n)}</span>`).join(''); };

  A.hoje = () => { const d = new Date(); return d; };
  return A;
})();
