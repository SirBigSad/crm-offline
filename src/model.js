// ===== model.js — what the records mean: lookups, customer health, the "needs you" list, routes =====
// Record types: company, contact, part, invoice, line, quote, activity, stop, core, truck, note, login, setting

let DB = null;   // the Store, set at startup

const coName = (id) => { const c = id && DB.get(id); return c ? c.f.name || 'Unnamed' : ''; };
function settings() { const s = DB.get('settings'); return Object.assign({ shop: 'Kenworth of Fremont', rep: '', startAddr: '6503 N Old US 27, Fremont, IN 46737', startLat: 41.7306, startLng: -84.9327, endAddr: '', driver: '', quoteDays: 30 }, s ? s.f : {}); }
function setSetting(patch) { DB.put('setting', 'settings', patch); }

function addrOf(c) { const f = c.f; return [f.address, f.city && !String(f.address || '').toLowerCase().includes(String(f.city).toLowerCase()) ? f.city : '', f.state && !/\b[A-Z]{2}\b\s*\d{0,5}\s*$/.test(f.address || '') ? f.state : ''].filter(Boolean).join(', '); }
function mapsUrl(dest) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(dest); }

// ---------- invoices per company ----------
let _aggRev = -1, _agg = null;
function agg() {
  const aggKey = DB.revOf('invoice', 'activity') + today(); if (_aggRev === aggKey && _agg) return _agg;
  const t0 = today(), cutoff = shiftDate(t0, -365), ym = ymOf(t0);
  const co = new Map(); let maxSpend = 1;
  const get = (id) => { let e = co.get(id); if (!e) co.set(id, e = { n: 0, total: 0, spend12: 0, count12: 0, month: 0, last: '', dates: new Set(), lastAmt: 0, lastTouch: '' }); return e; };
  let monthTotal = 0, monthCount = 0, todayTotal = 0;
  for (const r of DB.all('invoice')) {
    const d = (r.f.date || '').slice(0, 10), amt = num(r.f.total);
    if (ymOf(d) === ym) { monthTotal += amt; monthCount++; } if (d === t0) todayTotal += amt;
    if (!r.f.company) continue;
    const e = get(r.f.company); e.total += amt;
    if (amt < 0) { if (d) { if (d >= cutoff) e.spend12 += amt; if (ymOf(d) === ym) e.month += amt; } continue; }   // a credit or return takes money off, but is not an order: it does not make a quiet customer look busy
    e.n++;
    if (d) { e.dates.add(d); if (d >= cutoff) { e.spend12 += amt; e.count12++; } if (ymOf(d) === ym) e.month += amt; if (d > e.last) { e.last = d; e.lastAmt = amt; } else if (d === e.last) e.lastAmt += amt; }
  }
  for (const r of DB.all('activity')) { const d = (r.f.date || '').slice(0, 10); if (r.f.company && d) { const e = get(r.f.company); if (d > e.lastTouch) e.lastTouch = d; } }
  for (const e of co.values()) if (e.spend12 > maxSpend) maxSpend = e.spend12;
  for (const e of co.values()) {
    if (!e.last) { e.health = null; continue; }
    const days = daysBetween(e.last, t0);
    e.days = days;
    e.health = Math.round(Math.max(0, 1 - days / 180) * 40 + Math.min(1, e.count12 / 12) * 30 + Math.sqrt(Math.max(0, e.spend12) / (maxSpend > 0 ? maxSpend : 1)) * 30); if (!isFinite(e.health)) e.health = 0;   // a year of net credits is zero spend, not a broken score
    const ds = [...e.dates].sort();
    if (ds.length >= 3) { const gaps = []; for (let i = 1; i < ds.length; i++) gaps.push(daysBetween(ds[i - 1], ds[i])); gaps.sort((a, b) => a - b); const mid = gaps.length >> 1; e.cycle = Math.max(1, gaps.length % 2 ? gaps[mid] : (gaps[mid - 1] + gaps[mid]) / 2); e.ratio = days / e.cycle; }
  }
  _aggRev = aggKey; _agg = { co, monthTotal, monthCount, todayTotal };
  return _agg;
}
function healthWord(h) { return h == null ? '' : h >= 70 ? 'strong' : h >= 45 ? 'steady' : h >= 25 ? 'slipping' : 'at risk'; }
function healthTone(h) { return h == null ? '' : h >= 70 ? 'ok' : h >= 45 ? 'steel' : h >= 25 ? 'warn' : 'bad'; }

// ---------- follow-ups ----------
function followUps() {
  const t0 = today(), out = [];
  for (const r of DB.all('activity')) if (r.f.followUp && !r.f.done) out.push(r);
  return out.sort((a, b) => a.f.followUp < b.f.followUp ? -1 : a.f.followUp > b.f.followUp ? 1 : 0).map((r) => ({ r, late: daysBetween(r.f.followUp.slice(0, 10), t0) }));
}

// ---------- what needs you: one ranked list, each line says why ----------
// ---------- backorders: ordered on an invoice but not all shipped. One stays open until a later invoice ships that part
// to the same customer, or you mark it arrived. ----------
function backorders(coId) {
  const out = [], later = new Map();
  for (const l of DB.all('line')) { if (!(num(l.f.qty) > 0) || !l.f.company) continue; const k = l.f.company + '|' + normPn(l.f.pn), d = String(l.f.date || '').slice(0, 10); if (d > (later.get(k) || '')) later.set(k, d); }
  for (const l of DB.all('line')) {
    const ord = num(l.f.ord), got = num(l.f.qty); if (!(ord > got) || l.f.boDone || !l.f.company || (coId && l.f.company !== coId)) continue;
    const d = String(l.f.date || '').slice(0, 10); if ((later.get(l.f.company + '|' + normPn(l.f.pn)) || '') > d) continue;   // shipped since on a later invoice
    out.push({ id: l.id, co: l.f.company, pn: l.f.pn || '', desc: l.f.desc || '', open: ord - got, date: d, invoice: l.f.invoice, days: d ? daysBetween(d, today()) : 0 });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}
function needsYou() {
  const t0 = today(), A = agg(), items = [];
  for (const { r, late } of followUps()) {
    if (late < 0) continue;
    items.push({ kind: 'follow', tone: late > 0 ? 'bad' : 'warn', id: r.id, t: 'activity', title: r.f.text || r.f.type || 'Follow-up', sub: coName(r.f.company), why: late > 0 ? late + (late === 1 ? ' day late' : ' days late') : 'Due today', pri: late > 0 ? 95 + Math.min(4, late / 10) : 90 });
  }
  { const by = new Map(); for (const b of backorders()) { if (!DB.get(b.co)) continue; let a = by.get(b.co); if (!a) by.set(b.co, a = []); a.push(b); }
    for (const [co, a] of by) items.push({ kind: 'backorder', tone: a[0].days > 14 ? 'bad' : 'warn', id: co, t: 'company', title: a.length === 1 ? a[0].pn + ' on backorder' : a.length + ' parts on backorder', sub: coName(co), why: 'waiting ' + a[0].days + (a[0].days === 1 ? ' day' : ' days') + (a.length === 1 && a[0].open !== 1 ? ', ' + a[0].open + ' to come' : ''), pri: 86 + Math.min(6, a[0].days / 7) }); }
  for (const q of DB.all('quote')) {
    if (q.f.status && q.f.status !== 'Open') continue;
    const qd = (q.f.date || '').slice(0, 10); if (!qd) continue;
    let days = daysBetween(qd, t0);
    const exp = q.f.expires ? daysBetween(t0, q.f.expires.slice(0, 10)) : null;
    const touch = q.f.company && A.co.get(q.f.company) ? A.co.get(q.f.company).lastTouch : '';
    if (touch && touch > qd) days = daysBetween(touch, t0);
    if (exp != null && exp >= 0 && exp <= 5) items.push({ kind: 'quote', tone: 'warn', id: q.id, t: 'quote', title: q.f.title || 'Quote', sub: coName(q.f.company), why: money(q.f.total) + ' expires ' + relDay(q.f.expires), pri: 88 });
    else if (days >= 4 && days <= 45) items.push({ kind: 'quote', tone: 'steel', id: q.id, t: 'quote', title: q.f.title || 'Quote', sub: coName(q.f.company), why: money(q.f.total) + ' quoted, no contact in ' + days + ' days', pri: 78 + Math.min(9, days / 4) });
  }
  const re = [], wb = [];
  for (const [id, e] of A.co) {
    if (!DB.get(id)) continue;
    if (e.days >= 60 && e.spend12 > 0 && (!e.cycle || e.ratio >= 2)) wb.push([id, e]);   // gone quiet
    else if (e.cycle && e.ratio >= 1.15) re.push([id, e]);                                // past their usual gap
  }
  re.sort((a, b) => b[1].ratio - a[1].ratio).slice(0, 5).forEach(([id, e]) => items.push({ kind: 'reorder', tone: 'steel', id, t: 'company', title: coName(id), sub: '', why: 'Orders about every ' + Math.round(e.cycle) + ' days. It has been ' + e.days + '.', pri: 68 + Math.min(9, e.ratio * 2) }));
  wb.sort((a, b) => b[1].spend12 - a[1].spend12).slice(0, 3).forEach(([id, e]) => items.push({ kind: 'winback', tone: 'warn', id, t: 'company', title: coName(id), sub: '', why: 'Quiet for ' + e.days + ' days after ' + moneyShort(e.spend12) + ' this past year', pri: 60 }));
  const owed = coresOwed();
  if (owed.length) items.push({ kind: 'cores', tone: 'steel', id: null, t: 'cores', title: owed.length + (owed.length === 1 ? ' core owed back' : ' cores owed back'), sub: '', why: money(owed.reduce((s, r) => s + num(r.f.amount), 0)) + ' to collect on your stops', pri: 55 });
  return items.sort((a, b) => b.pri - a.pri);
}
function coresOwed(companyId) {
  return DB.all('core').filter((r) => (!companyId || r.f.company === companyId) && /owed by customer/i.test(r.f.direction || 'Owed by Customer') && !/credited|closed|denied|returned/i.test(r.f.status || ''));
}

// ---------- parts ----------
let _pnRev = -1, _pn = null;
function partIndex() {
  const pnKey = DB.revOf('part', 'line', 'invoice'); if (_pnRev === pnKey && _pn) return _pn;
  const byPn = new Map(), sold = new Map();
  for (const p of DB.all('part')) { const k = normPn(p.f.pn); if (k) byPn.set(k, p); }
  const invs = DB.recs;
  for (const l of DB.all('line')) {
    const k = normPn(l.f.pn); if (!k || k === 'CORE') continue;
    if (l.f.core || /[#*]$/.test(String(l.f.pn || '').trim()) || /\bCORE (CHARGE|CREDIT|DEPOSIT|RETURN)\b/i.test(l.f.desc || '')) continue;   // a core charge is not a sale of the part
    const inv = l.f.invoice ? invs.get(l.f.invoice) : null;
    const date = (l.f.date || (inv && inv.f.date) || '').slice(0, 10), company = l.f.company || (inv && inv.f.company) || '';
    if (l.f.qty !== '' && l.f.qty != null && num(l.f.qty) === 0) continue;   // ordered but none shipped: not a sale
    const qty = l.f.qty === '' || l.f.qty == null ? 1 : num(l.f.qty) || 1;
    const price = num(l.f.price) || (num(l.f.total) / qty) || 0;
    let a = sold.get(k); if (!a) sold.set(k, a = []);
    a.push({ date, company, qty, price, invoice: l.f.invoice || '', desc: l.f.desc || '' });
  }
  for (const a of sold.values()) a.sort((x, y) => x.date < y.date ? 1 : -1);
  _pnRev = pnKey; _pn = { byPn, sold };
  return _pn;
}
function lastPrice(pn, companyId) {
  const a = partIndex().sold.get(normPn(pn)) || [];
  const mine = companyId ? a.find((x) => x.company === companyId && x.price) : null;
  const any = a.find((x) => x.price);
  return { mine: mine || null, any: any || null };
}
function followSuper(pn) { let k = normPn(pn), hop = 0; const ix = partIndex().byPn; while (hop++ < 6) { const p = ix.get(k); const nx = p && normPn(p.f.superTo); if (!nx || nx === k) break; k = nx; } const p = ix.get(k); return p && normPn(pn) !== k ? p : null; }

// ---------- stops and routes ----------
function stopsOn(date) { return DB.all('stop').filter((s) => s.f.date === date).sort((a, b) => (num(a.f.order) - num(b.f.order)) || (a.id < b.id ? -1 : 1)); }
function addStop(date, companyId, extra) {
  const day = stopsOn(date), c = companyId ? DB.get(companyId) : null;
  return DB.put('stop', null, Object.assign({ date, company: companyId || '', name: c ? c.f.name : '', status: '', order: day.length ? num(day[day.length - 1].f.order) + 1 : 1, driver: settings().driver || '', note: '' }, extra || {}));
}
function moveStop(date, id, toIndex) {
  const day = stopsOn(date).filter((s) => s.id !== id);
  const before = day[toIndex - 1], after = day[toIndex];
  const o = before && after ? (num(before.f.order) + num(after.f.order)) / 2 : before ? num(before.f.order) + 1 : after ? num(after.f.order) - 1 : 1;
  DB.put('stop', id, { order: o });
}
function hav(a, b) { const R = 3958.8, r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r; const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }
function stopPoint(s) { const c = s.f.company && DB.get(s.f.company); return c && c.f.lat != null && c.f.lat !== '' ? { lat: num(c.f.lat), lng: num(c.f.lng) } : null; }
function routeEnds() { const st = settings(); const a = st.startLat !== '' && st.startLat != null ? { lat: num(st.startLat), lng: num(st.startLng) } : null; const b = st.endLat !== '' && st.endLat != null ? { lat: num(st.endLat), lng: num(st.endLng) } : a; return { a, b }; }
function pathMiles(pts) { let d = 0; for (let i = 1; i < pts.length; i++) d += hav(pts[i - 1], pts[i]); return d; }
// Shortest driving order: nearest-neighbour start, then 2-opt swaps until no swap helps.
// Straight-line miles, so it is a good order, not an exact mileage.
function bestOrder(points, a, b) {
  const n = points.length; if (n < 2) return points.map((_, i) => i);
  let order = [], left = points.map((_, i) => i), cur = a || points[0];
  while (left.length) { let bi = 0, bd = Infinity; left.forEach((ix, j) => { const d = hav(cur, points[ix]); if (d < bd) { bd = d; bi = j; } }); const ix = left.splice(bi, 1)[0]; order.push(ix); cur = points[ix]; }
  const len = (o) => pathMiles([a, ...o.map((i) => points[i]), b].filter(Boolean));
  let best = len(order), improved = true, guard = 0;
  while (improved && guard++ < 60) {
    improved = false;
    for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
      const cand = order.slice(0, i).concat(order.slice(i, j + 1).reverse(), order.slice(j + 1));
      const l = len(cand); if (l < best - 1e-9) { order = cand; best = l; improved = true; }
    }
  }
  return order;
}
function optimizeDay(date) {
  const day = stopsOn(date), open = day.filter((s) => !s.f.status), withPt = open.filter(stopPoint), noPt = open.filter((s) => !stopPoint(s));
  if (withPt.length < 2) return { moved: 0, missing: noPt.length };
  const { a, b } = routeEnds();
  const order = bestOrder(withPt.map(stopPoint), a, b);
  const seq = day.filter((s) => s.f.status).concat(order.map((i) => withPt[i]), noPt);
  let moved = 0; seq.forEach((s, i) => { if (num(s.f.order) !== i + 1) { DB.put('stop', s.id, { order: i + 1 }); moved++; } });
  return { moved, missing: noPt.length };
}
function dayMiles(date) { const { a, b } = routeEnds(); const pts = stopsOn(date).map(stopPoint).filter(Boolean); return pts.length ? pathMiles([a, ...pts, b].filter(Boolean)) : 0; }

// Look an address up once (OpenStreetMap), then remember it on the customer so every device has it.
let _geoLast = 0;
async function geocode(addr) {
  const wait = Math.max(0, 1100 - (Date.now() - _geoLast)); if (wait) await new Promise((r) => setTimeout(r, wait));
  _geoLast = Date.now();
  const res = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=' + encodeURIComponent(addr));
  if (!res.ok) throw new Error('Lookup failed (' + res.status + ')');
  const j = await res.json(); return j && j.length ? { lat: parseFloat(j[0].lat), lng: parseFloat(j[0].lon) } : null;
}
async function locateCompany(id) {
  const c = DB.get(id); if (!c) return null; const a = addrOf(c); if (!a) return null;
  const p = await geocode(a); DB.put('company', id, p ? { lat: p.lat, lng: p.lng, geoFor: a } : { geoFor: a, lat: '', lng: '' }); return p;
}

// ---------- search across everything ----------
const SEARCH = [['company', (f) => [f.name, f.city, f.phone, f.account, f.address]], ['contact', (f) => [f.name, f.phone, f.email, f.role]], ['part', (f) => [f.pn, f.desc, f.aka, f.brand, f.xref]], ['invoice', (f) => [f.number]], ['quote', (f) => [f.title]], ['truck', (f) => [f.esn, f.vin, f.unit, f.make, f.model]], ['note', (f) => [f.title, f.text]], ['activity', (f) => [f.text]],
  // what you know: knowledge pages and your other lists, but never the logins list
  ['misc', (f) => /login|password/i.test(f.db || '') ? [] : [f.name, f.notes].concat(Object.values(f.x || {}).filter((v) => typeof v === 'string'))]];
// a few words around the place a search matched, for results whose title does not show why they are there
function snip(text, q, n) { const t = String(text || '').replace(/\s+/g, ' '), lo = t.toLowerCase(); let at = -1; for (const w of String(q || '').toLowerCase().split(/\s+/).filter(Boolean)) { at = lo.indexOf(w); if (at >= 0) break; } if (at < 0) return ''; n = n || 90; const a = Math.max(0, at - Math.round(n / 3)); return (a ? '\u2026' : '') + t.slice(a, a + n).trim() + (a + n < t.length ? '\u2026' : ''); }
function whyMatch(r, q) { if (r.t === 'invoice' && SEARCH_VIA.has(r.id)) return 'line: ' + SEARCH_VIA.get(r.id).slice(0, 70); const shown = (titleOf(r) + ' ' + subOf(r)).toLowerCase(), words = String(q || '').toLowerCase().split(/\s+/).filter(Boolean); if (!words.length || words.every((w) => shown.includes(w))) return ''; const fn = (SEARCH.find((x) => x[0] === r.t) || [])[1]; if (!fn) return ''; for (const part of fn(r.f).filter(Boolean)) { const s = snip(part, words.filter((w) => !shown.includes(w)).join(' '), 80); if (s) return s; } return ''; }
let _sRev = -1, _sIdx = null, _sMain = [], _sLines = [], _lRev = -1;
const SEARCH_VIA = new Map();      // invoice id -> the line that matched, for showing why it is in the results
function searchAll(q, limit) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const sKey = DB.revOf(...SEARCH.map((x) => x[0])), lKey = DB.revOf('line');
  if (_sRev !== sKey) { _sMain = []; for (const [t, fn] of SEARCH) for (const r of DB.all(t)) { const parts = fn(r.f).filter(Boolean); const text = parts.join(' \u0001 ').toLowerCase(); _sMain.push({ r, t, text, pn: t === 'part' ? normPn(r.f.pn).toLowerCase() : '', dig: t === 'company' || t === 'contact' ? text.replace(/\D/g, '') : '' }); }
    // invoice lines are found by what they say; the result is the invoice they are on
    _sRev = sKey; _sIdx = null; }
  // invoice lines are found by what they say; the result is the invoice they are on
  if (_lRev !== lKey) { _sLines = []; for (const l of DB.all('line')) { const d = String(l.f.desc || '').toLowerCase(); if (d && l.f.invoice) _sLines.push({ r: l, t: 'line', text: d, pn: '', dig: '' }); } _lRev = lKey; _sIdx = null; }
  if (!_sIdx) _sIdx = _sMain.concat(_sLines);
  const words = q.split(/\s+/), qpn = q.replace(/[^a-z0-9]/g, ''), out = [], qd = /^[\d\s().+-]{7,}$/.test(q) ? q.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '') : '', often = typeof RECENT !== 'undefined' ? new Set(RECENT.map((x) => x.id)) : new Set(), alts = words.length <= 4 && typeof termAlts === 'function' ? termAlts(q) : []; SEARCH_VIA.clear();
  for (const e of _sIdx) {
    let ok = true; for (const w of words) if (!e.text.includes(w)) { ok = false; break; }
    const pnHit = e.pn && qpn.length >= 3 && e.pn.includes(qpn);
    const telHit = qd.length >= 7 && e.dig && e.dig.includes(qd);
    // a part or an invoice line that the list calls by another name for the same thing (a "water filter" is a coolant filter)
    let aka = false; if (!ok && !pnHit && !telHit && alts.length && (e.t === 'part' || e.t === 'line')) for (const a of alts) if (textHasWords(e.text, a.words)) { aka = true; break; }
    if (!ok && !pnHit && !telHit && !aka) continue;
    const score = (aka ? 1.5 : 0) + (String(e.r.id).startsWith('lib-') ? 1.6 : 0) + (often.has(e.r.id) ? -0.4 : 0) + (e.t === 'line' ? 1.2 : 0) + (e.text.startsWith(q) || (e.pn && e.pn.startsWith(qpn)) ? 0 : e.text.includes(' ' + q) ? 1 : 2) + (e.t === 'company' ? 0 : e.t === 'part' ? 0.2 : 0.5);
    out.push({ r: e.r, score });
  }
  const seen = new Set(), res = [];
  for (const x of out.sort((a, b) => a.score - b.score)) { let r = x.r; if (r.t === 'line') { const inv = DB.get(r.f.invoice); if (!inv) continue; if (!SEARCH_VIA.has(inv.id)) SEARCH_VIA.set(inv.id, String(r.f.desc || '')); r = inv; } if (seen.has(r.id)) continue; seen.add(r.id); res.push(r); if (res.length >= (limit || 40)) break; }
  return res;
}
// a truck's VIN as it is shown and typed: its last eight ("7J173210"). The full VIN is still kept, for reading the VIN, recalls and matching.
const vin8 = (v) => { const k = normPn(v); return k.length === 17 ? k.slice(-8) : String(v || '').trim(); };
function titleOf(r) { const f = r.f; switch (r.t) { case 'company': case 'contact': case 'login': return f.name || 'Unnamed'; case 'part': return f.pn || 'Part'; case 'invoice': return f.number || 'Invoice'; case 'quote': return f.title || 'Quote'; case 'truck': return [f.year, f.make, f.model].filter(Boolean).join(' ') || vin8(f.vin) || 'Truck'; case 'stop': return f.name || 'Stop'; case 'misc': return f.name || 'Untitled'; default: return f.text || f.type || r.t; } }
function subOf(r) { const f = r.f; switch (r.t) { case 'misc': return f.db || ''; case 'company': return [f.city, f.type].filter(Boolean).join(', '); case 'contact': return [f.role, coName(f.company)].filter(Boolean).join(', '); case 'part': return f.desc || ''; case 'invoice': return [coName(f.company), niceDate(f.date), money(f.total)].filter(Boolean).join('  '); case 'quote': return [coName(f.company), f.status || 'Open', money(f.total)].filter(Boolean).join('  '); case 'truck': return [coName(f.company), f.unit ? 'Unit ' + f.unit : '', vin8(f.vin)].filter(Boolean).join('  '); case 'activity': return [f.type, coName(f.company), niceDate(f.date)].filter(Boolean).join('  '); default: return coName(f.company); } }
const TYPE_LABEL = { company: 'Customer', contact: 'Contact', part: 'Part', invoice: 'Invoice', quote: 'Quote', truck: 'Truck', note: 'Note', activity: 'Log', stop: 'Stop', core: 'Core', misc: 'Knowledge' };

// ---------- tidy-up helpers ----------
function dupGroups() {
  const keyMap = new Map(), coKey = (s) => String(s || '').toLowerCase().replace(/\b(inc|llc|co|corp|corporation|company|ltd|the)\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  for (const c of DB.all('company')) {
    const keys = [], nk = coKey(c.f.name); if (nk.length >= 4) keys.push('n:' + nk);
    const d = String(c.f.phone || '').replace(/\D/g, '').slice(-10); if (d.length === 10) keys.push('p:' + d);
    const em = String(c.f.email || '').trim().toLowerCase(); if (em.includes('@')) keys.push('e:' + em);
    for (const k of keys) { let a = keyMap.get(k); if (!a) keyMap.set(k, a = []); a.push(c); }
  }
  const seen = new Set(), out = [];
  for (const [k, g] of keyMap) { if (g.length < 2) continue; const sig = g.map((x) => x.id).sort().join(','); if (seen.has(sig)) continue; seen.add(sig); out.push({ why: k[0] === 'n' ? 'same name' : k[0] === 'p' ? 'same phone' : 'same email', list: g }); }
  return out;
}
// Fold one customer into another: every invoice, quote, log, stop, truck and contact moves over, empty fields are filled in.
function mergeCompanies(keep, drop) {
  const K = DB.get(keep), D = DB.get(drop); if (!K || !D || keep === drop) return;
  const patch = {}; for (const k in D.f) if (k !== '_del' && (K.f[k] === '' || K.f[k] == null || (Array.isArray(K.f[k]) && !K.f[k].length)) && D.f[k] !== '' && D.f[k] != null) patch[k] = D.f[k];
  DB.put('company', keep, patch);
  for (const t of ['contact', 'invoice', 'line', 'quote', 'activity', 'stop', 'core', 'truck', 'note']) for (const r of DB.all(t).slice()) if (r.f.company === drop) DB.put(t, r.id, t === 'stop' ? { company: keep, name: K.f.name } : { company: keep });
  DB.del(drop);
}
function csvOf(t) {
  const rows = DB.all(t), cols = []; for (const r of rows) for (const k in r.f) if (k !== '_del' && k !== 'x' && k !== 'lines' && k !== 'rels' && !cols.includes(k)) cols.push(k);
  const cell = (v, k) => { if (k === 'company' || k === 'invoice') { const o = v && DB.get(v); v = o ? (o.f.name || o.f.number || '') : ''; } if (Array.isArray(v)) v = v.join('; '); v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  return [cols.join(',')].concat(rows.map((r) => cols.map((k) => cell(r.f[k], k)).join(','))).join('\n');
}

// ---------- what a truck is likely due for ----------
// From the invoices tied to trucks: how often each part gets replaced. A truck's own rhythm is used when
// it has one; otherwise the rhythm of the same model, otherwise of every truck. Gaps under two weeks are
// the same job billed twice, not a replacement cycle.
let _thRev = -1, _th = null;
function truckHistory() {
  const thKey = DB.revOf('invoice', 'line', 'truck'); if (_thRev === thKey && _th) return _th;
  const byInv = DB.by('line', 'invoice'), H = new Map();
  for (const i of DB.all('invoice')) { if (!i.f.truck || !i.f.date) continue; let m = H.get(i.f.truck); if (!m) H.set(i.f.truck, m = new Map()); for (const l of byInv.get(i.id) || []) { const k = normPn(l.f.pn); if (!k || k === 'CORE' || l.f.core || /[#*]$/.test(String(l.f.pn).trim())) continue; let e = m.get(k); if (!e) m.set(k, e = { pn: l.f.pn, desc: l.f.desc || '', dates: [] }); const d = i.f.date.slice(0, 10); if (!e.dates.includes(d)) e.dates.push(d); } }
  for (const m of H.values()) for (const e of m.values()) e.dates.sort();
  _thRev = thKey; _th = H; return H;
}
const gapsOf = (dates) => { const g = []; for (let i = 1; i < dates.length; i++) { const n = daysBetween(dates[i - 1], dates[i]); if (n >= 14) g.push(n); } return g; };
const medianNum = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
function truckDue(truckId) {
  const H = truckHistory(), t = DB.get(truckId), mine = H.get(truckId) || new Map(); if (!t) return { due: [], never: [] };
  const modelOf = (x) => [x.f.make, x.f.model].filter(Boolean).join(' ').toLowerCase(), model = modelOf(t), same = [], all = [];
  for (const [id, m] of H) { if (id === truckId) continue; const o = DB.get(id); if (!o) continue; all.push(m); if (model && modelOf(o) === model) same.push(m); }
  const pool = (maps, k) => { const g = []; for (const m of maps) { const e = m.get(k); if (e) g.push(...gapsOf(e.dates)); } return g; };
  const due = [], t0 = today();
  for (const [k, e] of mine) {
    const own = gapsOf(e.dates); let every = 0, basis = '', n = 0;
    if (own.length) { every = medianNum(own); basis = 'this truck'; n = own.length; }
    else { const s = pool(same, k); if (s.length >= 2) { every = medianNum(s); basis = 'other ' + [t.f.make, t.f.model].filter(Boolean).join(' ') + ' trucks'; n = s.length; } else { const a = pool(all, k); if (a.length >= 2) { every = medianNum(a); basis = 'all trucks'; n = a.length; } } }
    if (!every) continue;
    const last = e.dates[e.dates.length - 1], dueOn = shiftDate(last, Math.round(every));
    due.push({ pn: e.pn, desc: e.desc, last, every: Math.round(every), dueOn, dueIn: daysBetween(t0, dueOn), basis, n });
  }
  // parts most trucks of this model have had and this one never has
  const never = [];
  if (same.length >= 2) { const count = new Map(); for (const m of same) for (const [k, e] of m) { const c = count.get(k) || { pn: e.pn, desc: e.desc, n: 0 }; c.n++; count.set(k, c); } for (const [k, c] of count) if (!mine.has(k) && c.n >= Math.max(2, Math.ceil(same.length / 2))) never.push({ pn: c.pn, desc: c.desc, n: c.n, of: same.length }); never.sort((a, b) => b.n - a.n); }
  return { due: due.sort((a, b) => a.dueIn - b.dueIn), never: never.slice(0, 6) };
}
