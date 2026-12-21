// ===== import.js — bringing the old CRM Offline data in (one time), and backups =====
// Accepts the old PC app's saved files (cache/*.json, linkmeta.json) or pages read
// straight from Notion. Every Notion page keeps its id, so importing twice never
// makes duplicates, and anything edited here since the last import is kept.

function nPlain(p) {
  if (!p || !p.type) return '';
  const rt = (a) => (a || []).map((s) => s.plain_text != null ? s.plain_text : (s.text && s.text.content) || '').join('');
  switch (p.type) {
    case 'title': return rt(p.title);
    case 'rich_text': return rt(p.rich_text);
    case 'number': return p.number == null ? '' : p.number;
    case 'select': return p.select ? p.select.name : '';
    case 'status': return p.status ? p.status.name : '';
    case 'multi_select': return (p.multi_select || []).map((s) => s.name);
    case 'date': return p.date ? p.date.start || '' : '';
    case 'checkbox': return !!p.checkbox;
    case 'url': return p.url || '';
    case 'email': return p.email || '';
    case 'phone_number': return p.phone_number || '';
    case 'formula': { const f = p.formula || {}; return f.type === 'date' ? (f.date ? f.date.start : '') : f[f.type] == null ? '' : f[f.type]; }
    case 'rollup': { const r = p.rollup || {}; if (r.type === 'number') return r.number == null ? '' : r.number; if (r.type === 'date') return r.date ? r.date.start : ''; return (r.array || []).map(nPlain).filter((x) => x !== '').join(', '); }
    case 'files': return (p.files || []).map((f) => (f.external && f.external.url) || f.name || '').filter(Boolean);
    case 'people': return (p.people || []).map((x) => x.name || '').filter(Boolean).join(', ');
    case 'unique_id': return p.unique_id ? (p.unique_id.prefix ? p.unique_id.prefix + '-' : '') + p.unique_id.number : '';
    case 'created_time': return p.created_time || '';
    case 'last_edited_time': return p.last_edited_time || '';
    default: return '';
  }
}
const nid = (s) => String(s || '').replace(/-/g, '');

// One Notion page (raw API shape, or the old app's cached shape) -> { title, vals, rels, edited, gone }
function nPage(pg) {
  const raw = pg.raw || pg.praw || (pg.properties ? pg : null);
  const vals = {}, rels = {}; let title = pg.title || '';
  if (raw && raw.properties) {
    for (const [name, p] of Object.entries(raw.properties)) {
      if (!p) continue;
      if (p.type === 'relation') rels[name] = (p.relation || []).map((r) => nid(r.id));
      else { const v = nPlain(p); if (p.type === 'title') { title = title || v; vals['\u0000title'] = name; } else vals[name] = v; }
    }
  } else {
    Object.assign(vals, pg.props || {});
    for (const [k, ids] of Object.entries(pg.relations || {})) rels[k] = (ids || []).map(nid);
  }
  const titleProp = vals['\u0000title']; delete vals['\u0000title']; if (titleProp) delete vals[titleProp];
  return { id: nid(pg.id), title: String(title || '').trim(), vals, rels, body: pg.blocksText || '', edited: Date.parse((raw && raw.last_edited_time) || pg.edited || pg.last_edited_time || '') || 0, gone: !!(raw && (raw.archived || raw.in_trash)) };
}

function dbKind(title) {
  const t = String(title || '').toLowerCase();
  if (/line item/.test(t)) return 'line';
  if (/invoice/.test(t)) return 'invoice';
  if (/quote/.test(t)) return 'quote';
  if (/contact/.test(t)) return 'contact';
  if (/activit/.test(t)) return 'activity';
  if (/warranty|\bcores?\b/.test(t)) return 'core';
  if (/truck|fleet|\bvin/.test(t)) return 'truck';
  if (/^parts?\b|parts? (catalog|list|database)/.test(t.replace(/^[^a-z0-9]+/, ''))) return 'part';
  if (/compan|customer/.test(t) && !/competitor|deal/.test(t)) return 'company';
  return 'misc';
}

// field -> the Notion column names it may be called (first match wins)
const N_MAP = {
  company: { type: ['Type'], address: ['Address', 'Street'], city: ['City'], state: ['State'], zip: ['ZIP', 'Zip Code'], phone: ['Phone'], email: ['Email'], account: ['Account Number', 'Account #', 'Account'], industry: ['Industry'], tags: ['Tags'], since: ['Customer Since'], notes: ['Notes'] },
  contact: { role: ['Role', 'Title', 'Position'], phone: ['Phone', 'Mobile'], email: ['Email'], notes: ['Notes'], company: ['@Company', '@Companies', '@Customer'] },
  part: { pn: ['Part Number', 'PN', 'Part #'], desc: ['Description', 'What it is', 'Part Description'], brand: ['Manufacturer/Brand', 'Manufacturer-Brand', 'Brand', 'Manufacturer'], category: ['Category'], tags: ['Tags'], aka: ['Also known as', 'Aliases'], price: ['List Price', 'Price', 'Our Price'], superTo: ['Superseded by', 'Supersession', 'New Part Number'], notes: ['Notes'] },
  invoice: { date: ['Issued', 'Date', 'Invoice Date'], total: ['Total', 'Amount', 'Invoice Total'], notes: ['Notes'], company: ['@Company', '@Customer'] },
  line: { pn: ['Part Number', 'PN'], desc: ['Description', 'Part Description'], qty: ['Qty', 'Quantity'], price: ['Unit Price', 'Price'], total: ['Line Total', 'Total', 'Amount'], date: ['Invoice issued', 'Issued', 'Date'], invoice: ['@Invoice', '@Invoices'], company: ['@Company', '@Customer'] },
  quote: { status: ['Status'], date: ['Date Quoted', 'Date'], expires: ['Expiry Date', 'Expires', 'Valid Until'], total: ['Total', 'Amount'], lostReason: ['Lost Reason'], notes: ['Notes'], company: ['@Customer', '@Company'], _pn: ['Part Number'], _desc: ['Part Description', 'Description'], _qty: ['Quantity', 'Qty'], _price: ['Unit Price'] },
  activity: { type: ['Type'], date: ['Date'], followUp: ['Follow-up Date', 'Follow up Date', 'Follow-up'], done: ['Done', 'Completed'], _out: ['Outcome', 'Notes', 'Summary'], company: ['@Company', '@Customer'] },
  core: { direction: ['Direction'], status: ['Status'], amount: ['Amount', 'Core Value', 'Value'], opened: ['Date Opened', 'Issued', 'Date'], due: ['Due Date'], pn: ['Part Number'], notes: ['Notes'], company: ['@Company', '@Customer'] },
  truck: { vin: ['VIN'], unit: ['Unit #', 'Unit', 'Unit Number'], make: ['Make'], model: ['Model'], year: ['Year'], engine: ['Engine'], esn: ['ESN', 'Engine Serial', 'Engine Serial Number', 'Engine S/N'], notes: ['Notes'], company: ['@Company', '@Customer', '@Owner'] },
};

function mapPage(kind, dbTitle, pg) {
  const P = nPage(pg), f = {}, used = new Set();
  const low = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const find = (obj, names) => { for (const n of names) { const k = Object.keys(obj).find((x) => low(x) === low(n)); if (k !== undefined) return k; } return undefined; };
  for (const [field, names] of Object.entries(N_MAP[kind] || {})) {
    const isRel = names[0][0] === '@';
    if (isRel) { const k = find(P.rels, names.map((n) => n.slice(1))); if (k !== undefined) { used.add('@' + k); f[field] = P.rels[k][0] || ''; } else f[field] = ''; }
    else { const k = find(P.vals, names); if (k !== undefined) { used.add(k); f[field] = P.vals[k]; } }
  }
  const extra = {};
  for (const [k, v] of Object.entries(P.vals)) if (!used.has(k) && v !== '' && v != null && !(Array.isArray(v) && !v.length) && v !== false) extra[k] = v;
  if (Object.keys(extra).length) f.x = extra;
  for (const k of ['date', 'followUp', 'expires', 'opened', 'due', 'since']) if (typeof f[k] === 'string' && f[k].length > 10 && k !== 'date') f[k] = f[k].slice(0, 10);
  if (typeof f.tags === 'string') f.tags = f.tags.split(',').map((s) => s.trim()).filter(Boolean);
  switch (kind) {
    case 'company': case 'contact': f.name = P.title; break;
    case 'part': if (!f.pn) f.pn = P.title; else if (!f.desc && P.title && normPn(P.title) !== normPn(f.pn)) f.desc = P.title; break;
    case 'invoice': f.number = P.title; f.date = String(f.date || '').slice(0, 10); f.total = num(f.total); break;
    case 'line': if (!f.desc) f.desc = P.title; f.date = String(f.date || '').slice(0, 10); break;
    case 'quote': {
      f.title = P.title; f.date = String(f.date || '').slice(0, 10);
      const qty = num(f._qty) || 1, price = num(f._price);
      if (f._pn || f._desc) f.lines = [{ pn: String(f._pn || ''), desc: String(f._desc || ''), qty, price }];
      if (!num(f.total) && price) f.total = Math.round(qty * price * 100) / 100;
      f.total = num(f.total); delete f._pn; delete f._desc; delete f._qty; delete f._price;
      if (!f.status) f.status = 'Open';
      break;
    }
    case 'activity': f.text = [P.title, f._out && f._out !== P.title ? f._out : ''].filter(Boolean).join('\n'); delete f._out; f.done = f.done === true || /^(yes|true|done)$/i.test(String(f.done || '')); f.date = String(f.date || '').slice(0, 10); break;
    case 'core': f.desc = P.title; f.amount = num(f.amount); break;
    case 'truck': if (!f.vin && /^[A-HJ-NPR-Z0-9]{11,17}$/i.test(P.title)) f.vin = P.title; else if (P.title && P.title !== f.vin) f.label = P.title; break;
    default: f.name = P.title; f.db = dbTitle; f.rels = P.rels;
  }
  // the page's own text: it becomes the notes, after anything a Notes field already held
  let bodied = false; if (P.body) { const have = String(f.notes || '').trim(); if (!have) { f.notes = P.body; bodied = true; } else if (!P.body.includes(have) && !have.includes(P.body.slice(0, 200))) { f.notes = have + '\n\n' + P.body; bodied = true; } else if (P.body.length > have.length) { f.notes = P.body; bodied = true; } }
  if (P.gone) f._del = true;
  const stamp = Clock.at(P.edited || 1, 'notion'), m = {};
  for (const k in f) m[k] = stamp;
  if (bodied) m.notes = Clock.at((P.edited || 1) + 1000, 'notion');     // a second import that brings the page text wins over the first one's empty notes, but never over your own later edits
  return { id: P.id, t: kind === 'misc' ? 'misc' : kind, f, m };
}

function importNotionDb(title, pages) {
  const kind = dbKind(title); let n = 0;
  for (const pg of pages || []) { if (!pg || !pg.id) continue; importMerge(mapPage(kind, title, pg)); n++; }
  return { kind, n };
}

// Bringing in from Notion or the old app again: a field already edited here is kept. Those sources give one time for a whole page
// or list, not for each field, so that time cannot say which of the two values is newer.
function importMerge(inc) { const cur = DB.raw(inc.id); if (cur) for (const k in inc.m) if (cur.m[k] && !/\.notion$/.test(cur.m[k])) { delete inc.m[k]; delete inc.f[k]; } return DB.merge(inc, true); }
// The old app's shared lists (stops, notes, logins, route start/end) lived in linkmeta.json.
function importOldMeta(entries) {
  const out = {}, parse = (k) => { try { const a = JSON.parse((entries[k] && entries[k].v) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } };
  const st = (k) => Clock.at((entries[k] && entries[k].ts) || 1, 'notion');
  const each = (k, t, fn) => { const s = st(k); let n = 0; parse(k).forEach((x, i) => { if (!x || typeof x !== 'object') return; const f = fn(x, i); if (!f) return; const m = {}; for (const kk in f) m[kk] = s; importMerge({ id: t + '-' + String(x.id != null ? x.id : i), t, f, m }); n++; }); if (n) out[t] = n; };
  each('deliveries', 'stop', (x, i) => ({ date: x.date || '', company: nid(x.customer), name: x.customerName || '', driver: x.driver || '', note: x.note || '', status: x.delivered ? 'done' : x.missed ? 'missed' : '', order: i + 1 }));
  each('qnotes', 'note', (x) => ({ text: String(x.text || ''), done: !!x.done, pinned: !!(x.pin || x.pinned), date: x.day || (x.ts ? dstr(new Date(x.ts)) : ''), at: x.ts || 0 }));
  each('logins', 'login', (x, i) => ({ name: String(x.name || ''), username: String(x.username || ''), password: String(x.password || ''), order: i + 1 }));
  const s = {}, m = {};
  if (entries.route_start && entries.route_start.v) { s.startAddr = String(entries.route_start.v); s.startLat = ''; s.startLng = ''; }
  if (entries.route_end && entries.route_end.v) { s.endAddr = String(entries.route_end.v); s.endLat = ''; s.endLng = ''; }
  if (Object.keys(s).length) { for (const k in s) m[k] = st('route_start'); importMerge({ id: 'settings', t: 'setting', f: s, m }); out.setting = 1; }
  return out;
}

// Any mix of files the person picked: old cache files, linkmeta.json, or one of this app's backups.
function importFiles(files) {
  const report = [];
  for (const { name, text } of files) {
    let j; try { j = JSON.parse(text); } catch (_) { report.push({ name, error: 'Not a data file this app can read' }); continue; }
    if (j && j.app === 'crm-offline' && Array.isArray(j.recs)) { let n = 0; for (const r of j.recs) if (r && r.id && r.t && r.m) { DB.merge(r, true); n++; } report.push({ name, what: 'Backup', n }); }
    else if (j && j.title && Array.isArray(j.pages)) { const r = importNotionDb(j.title, j.pages); report.push({ name, what: j.title, kind: r.kind, n: r.n }); }
    else if (j && j.entries && typeof j.entries === 'object') { const o = importOldMeta(j.entries); report.push({ name, what: 'Stops, notes and logins', n: Object.values(o).reduce((a, b) => a + b, 0) }); }
    else report.push({ name, error: 'Not a data file this app can read' });
  }
  return report;
}

// ---------- the text written inside a Notion page ----------
// A page's fields come with the list it belongs to; what is written in the page itself has to be asked for page by page.
// It comes back as blocks, turned here into the plain lines the app shows: "# heading", "- bullet", "[ ] tick box".
const nRich = (a) => (a || []).map((s) => s.plain_text || (s.text && s.text.content) || '').join('');
function blockLine(b) {
  const type = b && b.type, o = (b && b[type]) || {}, txt = nRich(o.rich_text);
  switch (type) {
    case 'paragraph': return txt;
    case 'heading_1': return '# ' + txt; case 'heading_2': return '## ' + txt; case 'heading_3': return '### ' + txt;
    case 'bulleted_list_item': case 'numbered_list_item': case 'toggle': return '- ' + txt;
    case 'to_do': return (o.checked ? '[x] ' : '[ ] ') + txt;
    case 'quote': case 'callout': case 'code': return txt;
    case 'divider': return '---';
    case 'table_row': return (o.cells || []).map(nRich).join(' | ');
    case 'child_page': case 'child_database': return o.title ? '- ' + o.title : '';
    case 'image': case 'file': case 'pdf': case 'video': return nRich(o.caption) || '';
    case 'bookmark': case 'embed': case 'link_preview': return o.url || '';
    case 'equation': return o.expression || '';
    default: return txt || '';
  }
}
// all of a page's text; lists inside lists, toggles, tables and columns are followed four levels down
async function notionBody(get, id, depth) {
  const out = []; let cur;
  do {
    const j = await get('blocks/' + id + '/children?page_size=100' + (cur ? '&start_cursor=' + encodeURIComponent(cur) : ''));
    for (const b of (j && j.results) || []) {
      const line = blockLine(b), pad = b.type === 'table_row' || !depth ? '' : '  '.repeat(Math.min(depth, 3)); if (line !== '' || b.type === 'paragraph') out.push(line ? pad + line : '');
      if (b.has_children && (depth || 0) < 4 && b.type !== 'child_page' && b.type !== 'child_database') { const inner = await notionBody(get, b.id, (depth || 0) + (/list_item|toggle|to_do/.test(b.type) ? 1 : 0)); if (inner) out.push(inner); }
    }
    cur = j && j.has_more ? j.next_cursor : undefined;
  } while (cur);
  return out.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\s+$/g, '');
}
// which lists keep what matters in the page itself: knowledge, deals, notes and the other small lists
const bodyWanted = (title) => { const k = dbKind(title); return k === 'misc' || k === 'note' || /knowledge|deal|note|playbook|procedure|how to|reference/i.test(title); };

// Straight from Notion with the same token the old app used. Needs the phone or PC app
// (a plain web page is not allowed to talk to Notion).
async function importFromNotion(token, httpJson, progress, opts) {
  opts = opts || {};
  const call = async (path, body, tries) => {
    const res = await httpJson('https://api.notion.com/v1/' + path, body === undefined ? { method: 'GET', headers: { Authorization: 'Bearer ' + token, 'Notion-Version': '2022-06-28' } } : { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.status === 429 && (tries || 0) < 5) { await new Promise((r) => setTimeout(r, 1500 * ((tries || 0) + 1))); return call(path, body, (tries || 0) + 1); }
    if (res.status === 401) throw new Error('Notion did not accept that token.');
    if (res.status < 200 || res.status >= 300) throw new Error('Notion answered ' + res.status + (res.json && res.json.message ? ': ' + res.json.message : ''));
    return res.json;
  };
  const dbs = []; let cur;
  do { const j = await call('search', { filter: { property: 'object', value: 'database' }, page_size: 100, start_cursor: cur }); for (const d of j.results || []) dbs.push({ id: d.id, title: (d.title || []).map((s) => s.plain_text || '').join('') || 'Untitled' }); cur = j.has_more ? j.next_cursor : undefined; } while (cur);
  const report = [], get = (path) => call(path);
  for (const d of dbs) {
    const text = bodyWanted(d.title); if (opts.textOnly && !text) continue;
    let n = 0, withText = 0, same = 0; cur = undefined;
    do {
      progress(d.title + ': ' + n + ' records');
      const j = await call('databases/' + d.id + '/query', { page_size: 100, start_cursor: cur }), pages = j.results || [];
      // these lists keep their substance inside each page, so the page text is read too; a page not edited since it was last read is passed over
      let fresh = pages;
      if (text) { fresh = []; for (const pg of pages) { n++; const mark = pg.last_edited_time || ''; if (opts.seen && mark && opts.seen[pg.id] === mark && DB.get(nid(pg.id))) { same++; continue; } fresh.push(pg); progress(d.title + ': reading page ' + n); try { const body = await notionBody(get, pg.id, 0); if (body) { pg.blocksText = body; withText++; } if (opts.seen && mark) opts.seen[pg.id] = mark; } catch (e) { if (/401|token/i.test(String(e && e.message))) throw e; } } }
      else n += pages.length;
      importNotionDb(d.title, fresh, text); cur = j.has_more ? j.next_cursor : undefined;
    } while (cur);
    report.push({ name: d.title, what: d.title + (text ? ', ' + withText + ' with page text' + (same ? ', ' + same + ' not changed' : '') : ''), kind: dbKind(d.title), n });
  }
  return report;
}

function backupJson() { return JSON.stringify({ app: 'crm-offline', v: 1, made: new Date().toISOString(), recs: DB.snapshot() }); }
