// ===== links.js — smart links: the app notices what a piece of text is talking about =====
// Three layers, all automatic for old records and new ones alike:
//  1. Any part number, customer, invoice number or VIN written in a note, log or description
//     shows as a link you can tap.
//  2. Every record lists where else it is mentioned ("Mentioned in").
//  3. Where a record is missing its customer or truck and the text names exactly one, the app
//     fills it in, marks it as automatic, and lets you undo it for good.

const LX_STOP = new Set(['the', 'and', 'for', 'parts', 'part', 'truck', 'trucks', 'trucking', 'service', 'services', 'inc', 'llc', 'co', 'company', 'unit', 'new', 'call', 'visit', 'note', 'quote', 'core', 'order', 'customer', 'shop', 'farm', 'farms']);
const LX_WORD = /[A-Za-z0-9]+(?:['&][A-Za-z0-9]+)*/g;
let _lxRev = -1, _lx = null;
function linkIndex() {
  const lxKey = DB.revOf('company', 'invoice', 'quote', 'truck', 'contact'); if (_lxRev === lxKey && _lx) return _lx;
  const co = new Map(), inv = new Map(), vin = new Map(), quote = new Map();
  const addName = (name, id) => { const w = String(name || '').toLowerCase().match(LX_WORD); if (!w || w.join('').length < 3) return; if (w.length === 1 && (LX_STOP.has(w[0]) || w[0].length < 3 || /^\d+$/.test(w[0]))) return; let a = co.get(w[0]); if (!a) co.set(w[0], a = []); a.push({ w, id }); };
  for (const c of DB.all('company')) { addName(c.f.name, c.id); for (const n of c.f.pdfNames || []) addName(n, c.id); }
  for (const a of co.values()) a.sort((x, y) => y.w.length - x.w.length);          // longest name first, so "Tri County Block and Brick" beats "Tri County"
  for (const i of DB.all('invoice')) { const k = String(i.f.number || '').toUpperCase().trim(); if (k.length >= 5 && /\d/.test(k)) inv.set(k, i.id); }
  for (const t of DB.all('truck')) { const k = normPn(t.f.vin); if (k.length === 17) vin.set(k, t.id); }
  for (const q of DB.all('quote')) { const m = /^(Q-\d{6})\b/.exec(q.f.title || ''); if (m && !quote.has(m[1])) quote.set(m[1], q.id); }
  _lxRev = lxKey; _lx = { co, inv, vin, quote };
  return _lx;
}
// every mention in a text, as { start, end, t, id }, left to right, never overlapping
function findMentions(text) {
  text = String(text || ''); if (text.length < 3) return [];
  const ix = linkIndex(), parts = partIndex().byPn, toks = [], out = []; let m;
  const re = /[A-Za-z0-9][A-Za-z0-9&'.\-\/#]*/g;
  while ((m = re.exec(text))) { const s = m[0].replace(/[.'\-\/#]+$/, ''); if (s) toks.push({ s, i: m.index, e: m.index + s.length, w: (s.toLowerCase().match(LX_WORD) || []) }); }
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]; let hit = null;
    const cands = t.w.length ? ix.co.get(t.w[0]) : null;
    if (cands) for (const c of cands) {                 // gather the following words and see if the whole name is there
      let j = i; const acc = []; while (j < toks.length && acc.length < c.w.length) { acc.push(...toks[j].w); j++; }
      if (acc.length === c.w.length && acc.every((w, x) => w === c.w[x])) { hit = { start: t.i, end: toks[j - 1].e, t: 'company', id: c.id, n: j - i }; break; }
    }
    // just the first word of a name ("ask Lakeland about..."), when only one customer starts with it and it is written as a name
    if (!hit && cands && t.w.length === 1 && t.w[0].length >= 5 && /^[A-Z]/.test(t.s) && !LX_STOP.has(t.w[0]) && new Set(cands.map((c) => c.id)).size === 1 && cands[0].w.length > 1) hit = { start: t.i, end: t.e, t: 'company', id: cands[0].id, n: 1, weak: true };
    if (!hit && /\d/.test(t.s)) {
      const up = t.s.toUpperCase(), k = normPn(t.s);
      if (ix.inv.has(up)) hit = { start: t.i, end: t.e, t: 'invoice', id: ix.inv.get(up), n: 1 };
      else if (ix.quote.has(up)) hit = { start: t.i, end: t.e, t: 'quote', id: ix.quote.get(up), n: 1 };
      else if (k.length === 17 && ix.vin.has(k)) hit = { start: t.i, end: t.e, t: 'truck', id: ix.vin.get(k), n: 1 };
      else if (k.length >= 4 && parts.has(k)) hit = { start: t.i, end: t.e, t: 'part', id: parts.get(k).id, n: 1 };
      else if (i + 1 < toks.length && /\d/.test(toks[i + 1].s)) { const k2 = normPn(t.s + toks[i + 1].s); if (k2.length >= 6 && parts.has(k2) && toks[i + 1].i - t.e <= 1) hit = { start: t.i, end: toks[i + 1].e, t: 'part', id: parts.get(k2).id, n: 2 }; }
    }
    if (hit) { out.push(hit); i += hit.n - 1; }
  }
  return out;
}
// text -> safe HTML with the mentions (and phone numbers and web addresses) made tappable
function linkify(text, selfId) {
  text = String(text == null ? '' : text); let out = '', at = 0;
  const plain = (s) => esc(s).replace(/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)\]]/g, (u) => '<a class="lnk" target="_blank" rel="noopener" href="' + u + '">' + u + '</a>').replace(/(^|[^\w.])(\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4})\b/g, (all, pre, num) => pre + '<a class="lnk" href="tel:' + num.replace(/\D/g, '') + '">' + num + '</a>');
  for (const m of findMentions(text)) { if (m.id === selfId) continue; out += plain(text.slice(at, m.start)) + '<a class="lnk ' + KIND[m.t][0] + '" data-a="open" data-t="' + m.t + '" data-id="' + esc(m.id) + '">' + esc(text.slice(m.start, m.end)) + '</a>'; at = m.end; }
  return out + plain(text.slice(at));
}
// which records talk about which: target id -> the records whose text names it
const LX_TEXT = { activity: (f) => f.text, note: (f) => f.text, company: (f) => [f.notes, f.dock].join('\n'), part: (f) => f.notes, quote: (f) => f.notes, invoice: (f) => f.notes, core: (f) => [f.desc, f.notes].join('\n'), truck: (f) => f.notes, misc: (f) => [f.name, f.notes].concat(Object.values(f.x || {}).filter((v) => typeof v === 'string')).join('\n') };
let _mxRev = -1, _mx = null;
function mentionIndex() {
  if (_mxRev === DB.rev && _mx) return _mx;
  const m = new Map();
  for (const t in LX_TEXT) for (const r of DB.all(t)) { const text = LX_TEXT[t](r.f); if (!text || String(text).length < 3) continue; const skip = r.f.noLink || []; for (const id of new Set(findMentions(text).map((x) => x.id))) { if (id === r.id || skip.includes(id)) continue; let a = m.get(id); if (!a) m.set(id, a = []); a.push(r); } }
  _mxRev = DB.rev; _mx = m; return m;
}
function mentionedIn(r) {
  const direct = (s) => s.f.company === r.id || s.f.invoice === r.id || s.f.truck === r.id;      // already shown in that record's own lists
  const src = (mentionIndex().get(r.id) || []).filter((s) => !direct(s)).sort((a, b) => (b.f.date || b.f.at || '') > (a.f.date || a.f.at || '') ? 1 : -1);
  if (!src.length) return '';
  return '<section class="col" style="gap:8px"><h2>Mentioned in <span class="muted">' + src.length + '</span></h2><div class="list">' + src.slice(0, 12).map((s) => { const openT = s.t === 'activity' ? null : s.t; return '<div class="row">' + kico(s.t) + '<span class="grow"><div class="t" style="font-weight:500">' + esc(titleOf(s).slice(0, 80)) + '</div><div class="s wrap">' + linkify(String(LX_TEXT[s.t](s.f) || '').slice(0, 160), r.id) + '</div></span>' + '<button class="btn sm quiet" data-a="link-not" data-src="' + s.id + '" data-id="' + r.id + '" title="This is not about ' + esc(titleOf(r).slice(0, 40)) + '">Not this</button>' + (openT ? '<button class="icon-btn" data-a="open" data-t="' + openT + '" data-id="' + s.id + '" aria-label="Open">' + ic('next') + '</button>' : '<button class="icon-btn" data-a="log-edit" data-id="' + s.id + '" aria-label="Open">' + ic('next') + '</button>') + '</div>'; }).join('') + '</div></section>';
}

// ---------- links the app fills in by itself ----------
function autoLink() {
  let n = 0;
  for (const t of ['activity', 'note']) for (const r of DB.all(t)) {
    if (r.f.company || r.f.noAuto || !r.f.text) continue;
    const ids = [...new Set(findMentions(r.f.text).filter((m) => m.t === 'company' && !m.weak).map((m) => m.id))];   // only a full name is sure enough to file under
    if (ids.length === 1) { DB.put(t, r.id, { company: ids[0], autoCo: true, autoAt: Date.now() }); n++; }
  }
  const trucks = DB.by('truck', 'company');
  for (const i of DB.all('invoice')) {
    if (i.f.truck || i.f.noAuto || !i.f.company) continue; const ts = trucks.get(i.f.company); if (!ts) continue;
    const text = ' ' + [i.f.notes, i.f.po].concat(Object.values(i.f.x || {})).filter((v) => typeof v === 'string').join(' ').toUpperCase() + ' ', flat = text.replace(/[^A-Z0-9]/g, '');
    if (text.length < 6) continue;
    const hits = ts.filter((tk) => { const v = normPn(tk.f.vin), u = String(tk.f.unit || '').toUpperCase().trim(); return (v.length === 17 && (flat.includes(v) || flat.includes(v.slice(-8)))) || (u && new RegExp('\\b(UNIT|TRUCK|TRK|#)\\s*#?\\s*' + u.replace(/[^A-Z0-9]/g, '') + '\\b').test(text)); });
    if (hits.length === 1) { DB.put('invoice', i.id, { truck: hits[0].id, autoTruck: true, autoAt: Date.now() }); n++; }
  }
  return n;
}
let _alT = 0;
function autoLinkSoon(ms) { clearTimeout(_alT); _alT = setTimeout(() => { try { const linked = autoLink(), won = autoWin(), cores = autoCores(); if (linked + won + cores) renderSoon(); if (won) toast(won + (won === 1 ? ' quote' : ' quotes') + ' closed as won from ' + (won === 1 ? 'an invoice' : 'invoices') + '. See Insights, Automatic links, to undo any.'); } catch (e) { oops(e, 'Auto-linking'); } }, ms == null ? 1500 : ms); }
function autoLinked() { const out = []; for (const t of ['activity', 'note']) for (const r of DB.all(t)) if (r.f.autoCo && r.f.company) out.push(r); for (const i of DB.all('invoice')) if (i.f.autoTruck && i.f.truck) out.push(i); for (const q of DB.all('quote')) if (q.f.autoWon && q.f.wonInvoice) out.push(q); return out.sort((a, b) => num(b.f.autoAt) - num(a.f.autoAt)); }
function undoAutoLink(id) { const r = DB.get(id); if (!r) return; if (r.t === 'quote') { DB.put('quote', id, { status: 'Open', closed: '', wonInvoice: '', autoWon: false, noAuto: true }); return; } DB.put(r.t, id, r.t === 'invoice' ? { truck: '', autoTruck: false, noAuto: true } : { company: '', autoCo: false, noAuto: true }); }

// parts that show up on the same invoices as this one
function boughtWith(pn) {
  const k = normPn(pn), ix = partIndex(), byInv = DB.by('line', 'invoice'), n = new Map(); let invs = 0;
  for (const s of ix.sold.get(k) || []) { if (!s.invoice) continue; invs++; const seen = new Set(); for (const l of byInv.get(s.invoice) || []) { const o = normPn(l.f.pn); if (!o || o === k || o === 'CORE' || seen.has(o) || /[#*]$/.test(String(l.f.pn).trim())) continue; seen.add(o); n.set(o, (n.get(o) || 0) + 1); } }
  return [...n].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([o, c]) => ({ k: o, n: c, of: invs }));
}
