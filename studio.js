// Draws a blueprint, lists its flows and controls, and saves them. The words and the places are in blueprints.js.
/* global FRAMEWORKS, CONTROLS, BLUEPRINTS, FILES, seat */
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const H = 60, FONT = "Alexandria, 'Segoe UI', Arial, sans-serif";
  const ICONS = {
    server: '<rect x="3.5" y="4" width="17" height="6.5" rx="1.5"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="1.5"/><path d="M7 7.25h.01M7 16.75h.01M11 7.25h6M11 16.75h6"/>',
    data: '<ellipse cx="12" cy="5.8" rx="7.5" ry="2.8"/><path d="M4.5 5.8v12.400C4.500 19.700 7.900 21 12 21s7.500-1.300 7.500-2.800V5.800M4.500 12c0 1.500 3.400 2.800 7.500 2.800s7.500-1.300 7.500-2.800"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.5-4.300 3.200-6.500 7.500-6.500s7 2.200 7.500 6.500"/>',
    shield: '<path d="M12 3l7.500 2.800v5.400c0 4.600-3.100 8-7.500 9.800-4.400-1.800-7.500-5.200-7.500-9.800V5.800zM8.800 12l2.300 2.300 4.100-4.600"/>',
    key: '<circle cx="8" cy="15.700" r="4.200"/><path d="M11 12.700L19.700 4M16.200 7.500l2.800 2.800M13.300 10.400l1.900 1.900"/>',
    globe: '<circle cx="12" cy="12" r="8.800"/><path d="M3.200 12h17.600M12 3.200c2.600 2.600 3.800 5.500 3.800 8.800s-1.200 6.200-3.800 8.800c-2.600-2.600-3.800-5.500-3.800-8.800s1.200-6.200 3.800-8.800z"/>',
    net: '<circle cx="12" cy="5" r="2.300"/><circle cx="5" cy="19" r="2.300"/><circle cx="19" cy="19" r="2.300"/><path d="M12 7.300V12M12 12l-5.500 5.200M12 12l5.500 5.200"/>',
    eye: '<path d="M2.500 12S6 5.800 12 5.800 21.500 12 21.500 12 18 18.200 12 18.200 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    code: '<path d="M8.500 7L3.500 12l5 5M15.500 7l5 5-5 5M13.500 4.500l-3 15"/>',
  };
  const pen = document.createElement('canvas').getContext('2d');
  const wide = (text) => { pen.font = `600 15px ${FONT}`; return pen.measureText(text).width; };
  const width = (n) => Math.max(150, Math.ceil(wide(n.label)) + 64);
  let now = BLUEPRINTS[0], chosen = 0, query = '';
  const node = (id) => now.nodes.find((n) => n.id === id);

  /* ---------- the sheet: every colour is an attribute, so the saved file looks the same ---------- */
  function rim(n, px, py) {
    const dx = px - n.x, dy = py - n.y, k = Math.min(dx ? (width(n) / 2 + 5) / Math.abs(dx) : 9, dy ? (H / 2 + 5) / Math.abs(dy) : 9);
    return [n.x + dx * k, n.y + dy * k];
  }
  function sheet() {
    const words = (o) => Object.values(o).join(' ').toLowerCase().includes(query);
    const hits = query ? { n: new Set(now.nodes.filter((n) => n.label.toLowerCase().includes(query)).map((n) => n.id)), f: new Set(now.flows.filter((f) => words(f.slice(2))).map((f) => now.flows.indexOf(f))) } : null;
    const some = hits && hits.n.size + hits.f.size;
    const flowOn = (i) => (chosen ? i === chosen - 1 : !some || hits.f.has(i) || hits.n.has(now.flows[i][0]) || hits.n.has(now.flows[i][1]));
    const nodeOn = (n) => (chosen ? now.flows[chosen - 1].slice(0, 2).includes(n.id) : !some || hits.n.has(n.id) || now.flows.some((f, i) => hits.f.has(i) && f.slice(0, 2).includes(n.id)));
    const zones = now.zones.map((z) => `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="6" fill="#ffffff" fill-opacity="${z.out ? 0 : .06}" stroke="#ffffff" stroke-opacity=".6" stroke-width="1.5"${z.out ? ' stroke-dasharray="7 6"' : ''}/><text x="${z.x + 18}" y="${z.y + 32}" font-size="16" font-weight="600" fill="#ffffff">${esc(z.name)}</text><text x="${z.x + 18}" y="${z.y + 53}" font-size="13.500" fill="#bcdcf6">${esc(z.text)}</text>`).join('');
    const lines = now.flows.map(([a, b], i) => {
      const p = rim(node(a), node(b).x, node(b).y), q = rim(node(b), node(a).x, node(a).y), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2;
      return `<g${flowOn(i) ? '' : ' class="dim"'} data-flow="${i + 1}"><path d="M${p}L${q}" fill="none" stroke="#9ad1ff" stroke-width="2.500" marker-end="url(#tip)"/><circle cx="${x}" cy="${y}" r="13" fill="#ffffff"/><text x="${x}" y="${y + 5}" font-size="14" font-weight="600" text-anchor="middle" fill="#12406b">${i + 1}</text></g>`;
    }).join('');
    const nodes = now.nodes.map((n) => {
      const w = width(n), x = n.x - w / 2;
      return `<g${nodeOn(n) ? '' : ' class="dim"'}><rect x="${x}" y="${n.y - H / 2}" width="${w}" height="${H}" rx="6" fill="#0d3257" stroke="#ffffff" stroke-width="1.500"/><g transform="translate(${x + 14} ${n.y - 12})" fill="none" stroke="#9ad1ff" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round">${ICONS[n.icon]}</g><text x="${x + 50}" y="${n.y + 5}" font-size="15" font-weight="600" fill="#ffffff">${esc(n.label)}</text></g>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 470" font-family="${FONT}" role="img" aria-label="${esc(now.name + ': ' + now.zones.map((z) => z.name).join(', ') + '. The flows are listed below.')}"><defs><marker id="tip" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="12" refX="11" refY="6" orient="auto"><path d="M0 0L13 6L0 12Z" fill="#9ad1ff"/></marker></defs><rect width="1200" height="470" fill="#12406b"/>${zones}${lines}${nodes}</svg>`;
  }
  const draw = () => { $('sheet').innerHTML = sheet(); };

  /* ---------- the page ---------- */
  const row = (f, i) => `<tr><td class="no"><button type="button" data-no="${i + 1}" aria-pressed="false" aria-label="Show flow ${i + 1} on the drawing">${i + 1}</button></td><td>${esc(node(f[0]).label)} to ${esc(node(f[1]).label)}<small>${esc(f[3])}</small></td><td>${esc(f[2])}</td></tr>`;
  function show(id) {
    now = BLUEPRINTS.find((b) => b.id === id); chosen = 0;
    document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    $('text').textContent = now.text; $('sector').textContent = now.sector; $('measured').textContent = now.measured.join(', ');
    $('flows').innerHTML = now.flows.map(row).join('');
    $('where').innerHTML = CONTROLS.filter((c) => now.where[c.id]).map((c) => `<div><dt>${esc(c.name)}</dt><dd>${esc(now.where[c.id])}</dd></div>`).join('');
    $('missing').textContent = now.missing;
    $('files').hidden = !now.files.length;
    $('file-list').innerHTML = now.files.map((n) => `<article class="file" data-file="${n}"><header><div><h3>${esc(n)}</h3><p>${esc(FILES[n].text)}</p></div><div><button type="button" class="btn" data-copy>Copy</button><button type="button" class="btn" data-save>Save</button></div></header><pre tabindex="0">${esc(FILES[n].body)}</pre></article>`).join('');
    draw();
  }
  const all = (b) => [b.name, b.sector, b.text, b.missing, ...b.measured, ...b.tags, ...b.zones.map((z) => z.name + ' ' + z.text), ...b.nodes.map((n) => n.label), ...b.flows.flatMap((f) => f.slice(2)), ...b.files.map((f) => f + ' ' + FILES[f].kind), ...CONTROLS.filter((c) => b.where[c.id]).map((c) => c.id + ' ' + c.name + ' ' + b.where[c.id])].join('\n').toLowerCase();
  function find() {
    query = $('find').value.trim().toLowerCase(); chosen = 0;
    const found = BLUEPRINTS.filter((b) => all(b).includes(query));
    document.querySelectorAll('#tabs button').forEach((b) => { b.hidden = !!found.length && !found.some((x) => x.id === b.dataset.id); });
    $('found').textContent = !query ? '' : found.length ? `In ${found.length} of the ${BLUEPRINTS.length} blueprints` : 'In none of the blueprints';
    if (!found.length) { query = ''; draw(); } else if (found.includes(now)) show(now.id); else show(found[0].id);
    const x = query ? seat(now, query) : null; if (x !== null) centre(x);
  }
  $('tabs').innerHTML = BLUEPRINTS.map((b) => `<button type="button" data-id="${b.id}">${esc(b.name)}</button>`).join('');
  $('tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { show(b.dataset.id); history.replaceState(null, '', '#' + b.dataset.id); } });
  $('find').addEventListener('input', find);
  function mark(n) { chosen = n; document.querySelectorAll('#flows button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.no === n))); draw(); }
  // on a narrow screen only a part of the sheet is seen, so what was asked for is moved to the middle
  function centre(x) { const s = $('sheet'); s.scrollLeft = x * s.scrollWidth / 1200 - s.clientWidth / 2; }
  // a flow chosen in the list is brought into view on the drawing above it
  function reveal() {
    const s = $('sheet'), c = s.querySelector(`[data-flow="${chosen}"] circle`), box = s.getBoundingClientRect();
    if (!c) return;
    if (box.top < 0 || box.bottom > innerHeight) s.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    centre(+c.getAttribute('cx'));
  }
  $('flows').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { mark(chosen === +b.dataset.no ? 0 : +b.dataset.no); reveal(); } });
  $('sheet').addEventListener('click', (e) => { const g = e.target.closest('[data-flow]'); mark(g && chosen !== +g.dataset.flow ? +g.dataset.flow : 0); });
  $('map').innerHTML = CONTROLS.map((c) => `<tr><th scope="row">${esc(c.name)}<small>${esc(c.ask)}</small></th>${FRAMEWORKS.map(([k, n]) => `<td data-of="${esc(n)}">${esc(c[k])}</td>`).join('')}</tr>`).join('');
  $('map-head').innerHTML = '<th scope="col">Control</th>' + FRAMEWORKS.map(([, n]) => `<th scope="col">${esc(n)}</th>`).join('');

  /* ---------- saving ---------- */
  function save(name, body, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function text() {
    const b = now, cells = (r) => '| ' + r.map((x) => String(x).replace(/\|/g, '\\|')).join(' | ') + ' |', table = (h, rows) => [cells(h), cells(h.map(() => '---')), ...rows.map(cells)].join('\n');
    const used = CONTROLS.filter((c) => b.where[c.id]);
    return [`# ${b.name}`, b.text, `Usually measured against ${b.measured.join(', ')}.`, '## Zones', table(['Zone', 'What it is', 'Holds'], b.zones.map((z) => [z.name, z.text, b.nodes.filter((n) => n.zone === z.id).map((n) => n.label).join(', ')])),
      '## Flows', table(['No.', 'From', 'To', 'Protocol', 'What passes'], b.flows.map((f, i) => [i + 1, node(f[0]).label, node(f[1]).label, f[2], f[3]])),
      '## Controls', table(['Control', 'Where it sits', ...FRAMEWORKS.map(([, n]) => n)], used.map((c) => [c.name, b.where[c.id], ...FRAMEWORKS.map(([k]) => c[k])])),
      '## Not in the drawing', b.missing].join('\n\n') + '\n';
  }
  $('save-drawing').onclick = () => { const keep = [chosen, query]; chosen = 0; query = ''; save(now.id + '.svg', sheet(), 'image/svg+xml'); [chosen, query] = keep; };
  $('save-text').onclick = () => save(now.id + '.md', text(), 'text/markdown');
  $('file-list').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const name = b.closest('.file').dataset.file, body = FILES[name].body;
    if ('save' in b.dataset) { save(name, body, 'text/plain'); return; }
    try { await navigator.clipboard.writeText(body); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren(b.closest('.file').querySelector('pre')); b.textContent = 'Selected'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 1600);
  });

  const first = BLUEPRINTS.find((b) => b.id === location.hash.slice(1)) || BLUEPRINTS[0];
  show(first.id);
  if (document.fonts) document.fonts.load("600 15px Alexandria").then(draw, () => {});
})();
