// ===== blaze.js — on-hand stock and list prices from the dealer system (Blaze), read with the user's own sign-in =====
// The app never types into Blaze's sales screen. It asks the same read-only parts list the screen's search box asks.
// The address and login stay on this device (never synced); only the token from signing in is kept, and only in memory.
let BLAZE = { url: '', user: '', pass: '', ppc: '', tradeAcct: '' }, BLAZE_SEEN = {}, BLAZE_AUTH = '', _bzToken = '', _bzSaveT = 0;
const _bzBusy = new Set();
const BZ = { on: false, done: 0, total: 0, err: '', last: 0, stop: false };
const BLAZE_HOST = /(^|\.)databridge\.solutions$/i;
async function loadBlaze() { try { BLAZE_SLOT = await DISK.kvGet('blazeSlot'); if (typeof BLAZE_SLOT !== 'number') BLAZE_SLOT = null; BLAZE = Object.assign({ url: '', user: '', pass: '', ppc: '', tradeAcct: '' }, (await DISK.kvGet('blaze')) || {}); BLAZE_SEEN = (await DISK.kvGet('blazeSeen')) || {}; BLAZE_TSEEN = (await DISK.kvGet('blazeTSeen')) || {}; BLAZE_AUTH = (await DISK.kvGet('blazeAuth')) || ''; } catch (_) {} if (typeof setInterval !== 'undefined') { setTimeout(() => blazeRun(false), 25000); setInterval(() => blazeRun(false), 30 * 60000); } }
function blazeOrigin() { try { const u = new URL(BLAZE.url); return u.protocol === 'https:' && BLAZE_HOST.test(u.hostname) ? u.origin : ''; } catch (_) { return ''; } }
function blazeReady() { return !!(blazeOrigin() && BLAZE.user && BLAZE.pass && typeof window !== 'undefined' && window.CRMHost && window.CRMHost.http); }
const bzWait = (ms) => new Promise((r) => setTimeout(r, ms));

async function blazeSignIn() {
  const r = await window.CRMHost.http(blazeOrigin() + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: BLAZE.user, password: BLAZE.pass }) });
  const j = r.json || {}, token = j.access_token || j.token || '';
  if (r.status === 0) throw new Error('Blaze could not be reached. ' + (r.text || ''));
  if (!token) throw new Error(j.mfaRequired ? 'Blaze asked for a sign-in code, which the app cannot enter.' : r.status === 401 || r.status === 403 ? 'Blaze did not accept the username and password.' : 'Blaze did not sign in (answer ' + r.status + ').');
  _bzToken = String(token);   // nothing else from the sign-in answer is kept
}
// One read from Blaze. Signs in when needed, and once more if the sign-in has run out.
async function blazeGet(path, body) {
  if (!blazeReady()) throw new Error('Blaze is not set up on this device.');
  if (!_bzToken) await blazeSignIn();
  const ask = (scheme) => window.CRMHost.http(blazeOrigin() + path, body ? { method: 'POST', headers: { authorization: scheme + _bzToken, Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { method: 'GET', headers: { authorization: scheme + _bzToken, Accept: 'application/json' } });
  const schemes = BLAZE_AUTH === 'bearer' ? ['Bearer ', ''] : ['', 'Bearer '];
  let r = await ask(schemes[0]);
  if (r.status === 401 || (r.json && r.json.noAuth)) { r = await ask(schemes[1]); if (r.status === 200 && !(r.json && r.json.noAuth)) { BLAZE_AUTH = schemes[1] ? 'bearer' : 'raw'; DISK.kvSet('blazeAuth', BLAZE_AUTH); } }
  if (r.status === 401 || (r.json && r.json.noAuth)) { _bzToken = ''; await blazeSignIn(); r = await ask(BLAZE_AUTH === 'bearer' ? 'Bearer ' : ''); }
  if (r.status !== 200 || !r.json) throw new Error(r.status === 0 ? 'Blaze could not be reached.' : 'Blaze answered ' + r.status + '.');
  return r.json;
}
// Blaze lists a part as "division:number". The row wanted is the one whose number is exactly ours.
function blazePick(list, pn) {
  const want = normPn(pn), hits = (list || []).filter((x) => x && normPn(String(x.itemid || '').replace(/^[^:]*:/, '')) === want);
  if (!hits.length) return null;
  const n = (v) => { const x = Number(String(v == null ? '' : v).replace(/[$,]/g, '')); return Number.isFinite(x) ? x : 0; };
  hits.sort((a, b) => n(b['On Hand']) - n(a['On Hand']));
  const x = hits[0];
  return { on: n(x['On Hand']), ord: n(x['On Order']), bin: [x.Bin, x['2nd Bins']].filter(Boolean).join(', '), net: n(x.Net), trade: n(x.Trade), desc: String(x.Description || ''), id: String(x.itemid || ''), more: hits.length - 1 };
}
async function blazeStock(pn) {
  const j = await blazeGet('/api/list/PIV1?limit=100&q=' + encodeURIComponent(pn) + '&skipAttachments=true&skipNotes=true&skipOnHandBoost=false&skipPageMeta=true&cs=1');
  return blazePick(j.list, pn);
}
function blazeSeenSave() { clearTimeout(_bzSaveT); _bzSaveT = setTimeout(() => { DISK.kvSet('blazeSeen', BLAZE_SEEN); }, 3000); }
// One part inquiry for one Blaze account: the packed line of amounts for that part, or null.
async function blazeAsk(custId, partId) { const j = await blazeGet('/api/shopkeeper/partinquiry', { customerID: custId, partNum: partId, ppc: BLAZE.ppc, qty: 1, recordLostSaleOnInquiry: false, runMode: 'PIN1' }); return blazeLine(j.dbpip, partId); }
const bzIsAmount = (v) => /^-?\d+\.\d{2,4}$/.test(String(v == null ? '' : v).trim());
function blazeTradeOn() { return !!(BLAZE.ppc && BLAZE.tradeAcct); }
// Reads one part and files what changed. The time of the reading stays on this device so a refresh that finds nothing new syncs nothing.
// `got` may be handed in when one request already answered for several parts.
// Trade from the chosen account costs a second request, and prices move far less often than stock: it is asked again only when
// the part has no such trade yet, net has changed, or the last one is over a week old. Reading one part by hand always asks.
let BLAZE_TSEEN = {};
async function blazeOne(part, given, lazyTrade) {
  const k = normPn(part.f.pn), got = given !== undefined ? given : await blazeStock(part.f.pn), cur = DB.get(part.id); if (!cur) return null;
  const f = cur.f;
  if (got) { got.by = ''; if (blazeTradeOn() && BLAZE_SLOT != null) {
    const keep = lazyTrade && f.bzBy === BLAZE.tradeAcct && num(f.bzTrade) > 0 && num(f.bzNet) === got.net && Date.now() - num(BLAZE_TSEEN[k]) < 7 * 864e5;
    if (keep) { got.trade = num(f.bzTrade); got.by = f.bzBy; }
    else { try { const fl = await blazeAsk(BLAZE.tradeAcct, got.id); if (fl && bzIsAmount(fl[BLAZE_SLOT])) { got.trade = num(fl[BLAZE_SLOT]); got.by = BLAZE.tradeAcct; BLAZE_TSEEN[k] = Date.now(); } } catch (_) {} }
  } }
  BLAZE_SEEN[k] = got ? Date.now() : -Date.now(); blazeSeenSave();
  const want = got ? { bzOn: got.on, bzOrd: got.ord, bzBin: got.bin, bzNet: got.net, bzTrade: got.trade, bzBy: got.by, bzId: got.id } : (f.bzId ? { bzOn: '', bzOrd: '', bzBin: '', bzNet: '', bzTrade: '', bzBy: '', bzId: '' } : {});
  const patch = {}; for (const key in want) if (String(f[key] == null ? '' : f[key]) !== String(want[key])) patch[key] = want[key];
  if (got && !f.desc && got.desc) patch.desc = got.desc;
  if (Object.keys(patch).length) DB.put('part', part.id, patch);
  return { got, changed: Object.keys(patch).length > 0 };
}
// Gross profit as Blaze figures it from these two prices: what is left of trade after net, as a share of trade.
function blazeGp(f) { const n = num(f.bzNet), t = num(f.bzTrade); return n > 0 && t > 0 ? (t - n) / t : 0; }
function blazeAge(pn) { const at = Math.abs(BLAZE_SEEN[normPn(pn)] || 0); return at ? Date.now() - at : Infinity; }
function blazeQueue(maxAgeMs) { return DB.all('part').filter((p) => p.f.pn && normPn(p.f.pn).length >= 3 && !Store.isSample(p.id) && blazeAge(p.f.pn) > maxAgeMs).sort((a, b) => blazeAge(b.f.pn) - blazeAge(a.f.pn)); }
// The background refresh. Parts whose numbers start alike are asked for together: one request for "K066" answers for every K066 part
// Blaze sends back, and only the ones it left out are asked for by themselves. Oldest readings first, a request about every second,
// and it gives up after three failures in a row.
function blazeGroups(parts) {
  const by = new Map(); for (const p of parts) { const k = normPn(p.f.pn), g = k.length >= 5 ? k.slice(0, 4) : ''; if (!by.has(g)) by.set(g, []); by.get(g).push(p); }
  const groups = [], singles = by.get('') || []; for (const [g, list] of by) { if (!g) continue; if (list.length >= 2) groups.push({ q: String(list[0].f.pn).replace(/[^a-z0-9]/gi, '').length >= 4 ? blazePrefix(list[0].f.pn, 4) : g, list }); else singles.push(list[0]); }
  return { groups, singles };
}
// the first n letters and digits of a part number as it is written, dashes included, so Blaze's search sees what a person would type
function blazePrefix(pn, n) { let out = '', c = 0; for (const ch of String(pn)) { if (c >= n) break; out += ch; if (/[a-z0-9]/i.test(ch)) c++; } return out.replace(/[^a-z0-9]+$/i, ''); }
async function blazeRun(byHand) {
  if (BZ.on || !blazeReady() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  const q = blazeQueue(byHand ? 10 * 60000 : 12 * 3600000).slice(0, byHand ? 20000 : 1500); if (!q.length) { if (byHand) toast('Every part was read from Blaze in the last ten minutes'); return; }
  Object.assign(BZ, { on: true, done: 0, total: q.length, err: '', stop: false, t0: Date.now(), asks: 0 }); let bad = 0, changed = 0, grouped = 0, groupHit = 0, useGroups = true;
  const fail = (e) => { BZ.err = String(e && e.message || e); return ++bad >= 3 || /username|sign-in code|not set up/i.test(BZ.err); };
  const tick = () => { if (S.tool === 'blaze' && BZ.done % 10 < 2) renderMain(); };
  const one = async (p, given) => { try { const r = await blazeOne(p, given, true); bad = 0; if (r && r.changed) changed++; } catch (e) { if (fail(e)) return false; } BZ.done++; tick(); return true; };
  const { groups, singles } = blazeGroups(q); let stop = false;
  for (const g of groups) {
    if (BZ.stop || stop) break;
    let list = null;
    if (useGroups) { try { BZ.asks++; const j = await blazeGet('/api/list/PIV1?limit=250&q=' + encodeURIComponent(g.q) + '&skipAttachments=true&skipNotes=true&skipOnHandBoost=false&skipPageMeta=true&cs=1'); list = j.list || []; bad = 0; } catch (e) { if (fail(e)) break; } await bzWait(1100); }
    for (const p of g.list) {
      if (BZ.stop) break; const got = list ? blazePick(list, p.f.pn) : null;
      if (list) { grouped++; if (got) groupHit++; }
      const before = BZ.asks; if (!got) BZ.asks++; if (!(await one(p, got || undefined))) { stop = true; break; }
      if (!got || (blazeTradeOn() && BLAZE_SLOT != null)) await bzWait(got ? 600 : 1100);
    }
    // if asking by the start of the number is not finding the parts, stop doing it for this run
    if (useGroups && grouped >= 40 && groupHit / grouped < 0.25) useGroups = false;
  }
  for (const p of singles) { if (BZ.stop || stop) break; BZ.asks++; if (!(await one(p))) break; await bzWait(1100); }
  BZ.on = false; BZ.last = Date.now(); if (bad < 3) BZ.err = BZ.err && bad ? BZ.err : '';
  DISK.kvSet('blazeTSeen', BLAZE_TSEEN);
  if (changed || byHand || S.tool === 'blaze') renderMain();
  if (byHand) toast(BZ.err ? 'Blaze stopped: ' + BZ.err : BZ.done + ' parts read from Blaze in ' + Math.max(1, Math.round((Date.now() - BZ.t0) / 60000)) + ' min, ' + changed + ' changed');
}

// ---------- a customer's own price ----------
// Blaze answers a part inquiry with one packed line for the part. Which slot holds the customer's price is not labelled,
// so the first time the app shows the amounts on that line and the user points at the one Blaze shows as the price. That slot is remembered.
let BLAZE_SLOT = null;
function blazeLine(dbpip, partId) { const want = String(partId) + 'ý'; const l = String(dbpip || '').split('\n').find((x) => x.startsWith(want)); return l ? l.split('ý') : null; }
function blazeAmounts(fields) { return (fields || []).map((v, i) => ({ i, v })).filter((x) => /^-?\d+\.\d{2,4}$/.test(String(x.v).trim())); }
async function blazeInquiry(co, part) {
  if (!BLAZE.ppc) throw new Error('Add your PPC under Change login first.');
  if (!co.f.bzCust) throw new Error('This customer is not matched to a Blaze account yet.');
  if (!part.f.bzId) { const r = await blazeOne(part); if (!r || !r.got) throw new Error('Blaze does not list ' + part.f.pn + '.'); part = DB.get(part.id); }
  const fields = await blazeAsk(co.f.bzCust, part.f.bzId); if (!fields) throw new Error('Blaze did not answer with a price line for ' + part.f.pn + '.');
  return { fields, part };
}
function blazePriceId(coId, pn) { return 'bzp-' + coId + '-' + normPn(pn); }
function blazeFilePrice(co, part, fields) { const v = num(fields[BLAZE_SLOT]); DB.put('bzprice', blazePriceId(co.id, part.f.pn), { company: co.id, pn: part.f.pn, price: v, at: Date.now() }); return v; }
function blazeAskSlot(fields, pn, who) {
  const am = blazeAmounts(fields); if (!am.length) return Promise.reject(new Error('Blaze gave no amounts for ' + pn + '.'));
  return new Promise((res) => { sheet('Which is the price?', '<div class="muted">Blaze sent these amounts for ' + esc(pn) + ' and ' + esc(who) + '. Look the same part and account up in Blaze, then tap the amount Blaze shows as the price. You are asked once.</div><div class="list">' + am.map((x) => '<button class="row" data-a="blaze-slot" data-i="' + x.i + '"><span class="grow"><div class="t num">' + esc(money(x.v)) + '</div><div class="s">amount ' + (am.indexOf(x) + 1) + ' of ' + am.length + '</div></span></button>').join('') + '</div>'); _bzPick = (i) => { BLAZE_SLOT = i; DISK.kvSet('blazeSlot', i); closeSheet(); res(i); }; });
}
async function blazePriceFor(co, part, quiet) {
  const r = await blazeInquiry(co, part);
  if ((BLAZE_SLOT == null || !bzIsAmount(r.fields[BLAZE_SLOT])) && quiet) throw new Error('No price on that line.');
  if (BLAZE_SLOT == null || !bzIsAmount(r.fields[BLAZE_SLOT])) await blazeAskSlot(r.fields, r.part.f.pn, co.f.name || 'this customer');
  return blazeFilePrice(co, r.part, r.fields);
}
let _bzPick = null;
// Match one of your customers to its Blaze account: search Blaze's customer list by name and pick.
async function blazeMatch(co, quiet) {
  // the account number on the customer is the Blaze account: confirm Blaze has it and use it, with nothing to pick
  const acct = String(co.f.account || '').trim(), same = (x) => String(x || '').replace(/[^a-z0-9]/gi, '').toLowerCase();
  if (acct) { const a = await blazeGet('/api/list/PCU2?limit=100&q=' + encodeURIComponent(acct) + '&skipAttachments=true&skipNotes=true&skipPageMeta=true&cs=1'), hit = (a.list || []).find((x) => same(x.itemid) === same(acct)); if (hit) { DB.put('company', co.id, { bzCust: hit.itemid }); return hit.itemid; } }
  if (quiet) throw new Error('No Blaze account for this customer yet.');
  const j = await blazeGet('/api/list/PCU2?limit=100&q=' + encodeURIComponent(co.f.name || '') + '&skipAttachments=true&skipNotes=true&skipPageMeta=true&cs=1'), list = (j.list || []).slice(0, 30);
  if (!list.length) throw new Error('Blaze found no customer called ' + (co.f.name || '') + '.');
  return new Promise((res) => { sheet('Which Blaze account?', '<div class="muted">' + (acct ? 'Blaze has no account ' + esc(acct) + '. ' : esc(co.f.name || '') + ' has no account number yet. ') + 'Pick the Blaze account and it is kept on the customer.</div><div class="list">' + list.map((x) => '<button class="row" data-a="blaze-cust" data-id="' + esc(x.itemid) + '"><span class="grow"><div class="t">' + esc(x.Name || '') + '</div><div class="s">' + esc([x.itemid, x.City, x.State].filter(Boolean).join('  •  ')) + '</div></span></button>').join('') + '</div>'); _bzCust = (id) => { DB.put('company', co.id, Object.assign({ bzCust: id }, acct ? {} : { account: id })); closeSheet(); res(id); }; });
}
let _bzCust = null;
function blazePricesOf(pn) { const k = normPn(pn); return DB.all('bzprice').filter((r) => normPn(r.f.pn) === k && DB.get(r.f.company)).sort((a, b) => num(b.f.at) - num(a.f.at)); }

// ---------- on a quote line: stock, this customer's Blaze price, trade when nothing else is known, and GP ----------
function blazeLineHints(l, p, coId, hints) {
  const f = p.f;
  if (f.bzId) hints.push(num(f.bzOn) > 0 ? num(f.bzOn) + ' on hand' + (f.bzBin ? ' in ' + String(f.bzBin).split(',')[0] : '') : 'None on hand in Blaze' + (num(f.bzOrd) ? ', ' + num(f.bzOrd) + ' on order' : ''));
  const bp = coId ? DB.get(blazePriceId(coId, f.pn)) : null;
  if (bp && num(bp.f.price) > 0) { if (l.price === '' || l.price == null || (l._auto != null && String(l._auto) === String(l.price))) { l.price = bp.f.price; l._auto = l.price; } hints.push('Blaze price for them ' + money(bp.f.price) + ', read ' + ago(bp.f.at)); }
  blazeLineLive(l, p, coId);
}
function blazeLineGp(l, p, hints) {
  const f = p.f; if ((l.price === '' || l.price == null) && num(f.bzTrade) > 0) { l.price = f.bzTrade; l._auto = l.price; hints.push('Blaze trade price'); }
  if (num(f.bzNet) > 0 && num(l.price) > 0) hints.push('GP ' + Math.round((1 - num(f.bzNet) / num(l.price)) * 1000) / 10 + '% on net ' + money(f.bzNet));
}
function quoteGpText() {
  if (typeof SHEET === 'undefined' || !SHEET || !SHEET.lines) return ''; const ix = partIndex().byPn; let rev = 0, gp = 0, n = 0, all = 0;
  for (const l of SHEET.lines) { if (!String(l.pn || '').trim()) continue; all++; const p = ix.get(normPn(l.pn)), q = num(l.qty) || 1, pr = num(l.price); if (!p || !(num(p.f.bzNet) > 0) || !(pr > 0)) continue; n++; rev += pr * q; gp += (pr - num(p.f.bzNet)) * q; }
  return n && rev > 0 ? 'GP ' + Math.round(gp / rev * 1000) / 10 + '%, ' + money(gp) + (n < all ? ' on ' + n + ' of ' + all + ' lines' : '') : '';
}
// While a quote is open, the line's stock and this customer's price are read again from Blaze if what is held is old. Nothing is asked of the user here.
const _bzLive = new Set();
function blazeLineLive(l, p, coId) {
  if (!blazeReady() || BZ.on) return; const id = (coId || '') + '|' + normPn(p.f.pn); if (_bzLive.has(id)) return;
  const co = coId ? DB.get(coId) : null, held = coId ? DB.get(blazePriceId(coId, p.f.pn)) : null;
  const wantPrice = !!(co && BLAZE.ppc && BLAZE_SLOT != null && (co.f.account || co.f.bzCust) && !(held && Date.now() - num(held.f.at) < 4 * 3600000)), wantStock = blazeAge(p.f.pn) > 10 * 60000;
  if (!wantPrice && !wantStock) return; _bzLive.add(id);
  (async () => {
    try {
      if (wantStock) await blazeOne(p);
      if (wantPrice) { const flat = (x) => String(x || '').replace(/[^a-z0-9]/gi, '').toLowerCase(); if (!co.f.bzCust || (co.f.account && flat(co.f.account) !== flat(co.f.bzCust))) await blazeMatch(co, true); await blazePriceFor(DB.get(coId), DB.get(p.id), true); }
      const i = typeof SHEET !== 'undefined' && SHEET && SHEET.lines ? SHEET.lines.indexOf(l) : -1, box = $('ql'), rowEl = i >= 0 && box ? box.querySelectorAll('.qline')[i] : null; if (!rowEl) return;
      fillLine(i); const pe = rowEl.querySelector('[data-k=price]'); if (pe && document.activeElement !== pe) pe.value = l.price;
      let h = rowEl.querySelector('.hint:not(.also)'); if (l.hint) { if (!h) { h = document.createElement('div'); h.className = 'hint'; rowEl.appendChild(h); } h.textContent = l.hint; }
      if ($('ql-total')) $('ql-total').textContent = money(linesTotal()); if ($('ql-gp')) $('ql-gp').textContent = quoteGpText();
    } catch (_) {} finally { setTimeout(() => _bzLive.delete(id), 120000); }
  })();
}

// ---------- on a part's page ----------
function blazeBlock(p) {
  const f = p.f, at = BLAZE_SEEN[normPn(f.pn)] || 0;
  if (!blazeReady() && f.bzId == null) return '';
  const head = '<section class="col" style="gap:8px"><h2>Blaze</h2>';
  if (!f.bzId) return head + '<div class="muted">' + (at < 0 ? 'Blaze does not list this number. Checked ' + esc(ago(-at)) + '.' : blazeReady() ? 'Not read from Blaze yet.' : '') + '</div>' + (blazeReady() ? '<div class="row-btns"><button class="btn sm" data-a="blaze-one" data-id="' + p.id + '">Read from Blaze</button></div>' : '') + '</section>';
  return head + '<div class="stats">' + fact(String(num(f.bzOn)), 'on hand') + (num(f.bzOrd) ? fact(String(num(f.bzOrd)), 'on order') : '') + (num(f.bzNet) ? fact(money(f.bzNet), 'net') : '') + (num(f.bzTrade) ? fact(money(f.bzTrade), f.bzBy ? 'trade, ' + f.bzBy : 'trade') : '') + (blazeGp(f) ? fact(Math.round(blazeGp(f) * 1000) / 10 + '%', 'GP, ' + money(num(f.bzTrade) - num(f.bzNet))) : '') + '</div>' +
    '<div class="muted small">' + esc([f.bzBin ? 'Bin ' + f.bzBin : '', at > 0 ? 'read ' + ago(at) : 'read on another device'].filter(Boolean).join('  •  ')) + '</div>' +
    (blazeReady() ? '<div class="row-btns"><button class="btn sm" data-a="blaze-one" data-id="' + p.id + '">Read again</button><button class="btn sm" data-a="blaze-price" data-id="' + p.id + '">Price for a customer</button></div>' : '') +
    ((rows) => rows.length ? listOf(rows, '') : '')(blazePricesOf(f.pn).slice(0, 30).map((r) => '<div class="row"><span class="grow"><div class="t">' + esc(coName(r.f.company)) + '</div><div class="s">Blaze price, read ' + esc(ago(r.f.at)) + '</div></span><span class="r num">' + money(r.f.price) + '</span>' + (blazeReady() ? '<button class="btn sm" data-a="blaze-price" data-id="' + p.id + '" data-co="' + esc(r.f.company) + '">Again</button>' : '') + '</div>')) + '</section>';
}
if (typeof DETAIL !== 'undefined') {
  const basePart = DETAIL.part;
  DETAIL.part = (p) => {
    // opening a part whose reading is over ten minutes old reads it again, quietly
    const k = normPn(p.f.pn); if (blazeReady() && !BZ.on && !_bzBusy.has(k) && blazeAge(p.f.pn) > 10 * 60000) { _bzBusy.add(k); blazeOne(p).then((r) => { if (r && (r.changed || !p.f.bzId)) render(); }).catch(() => {}).then(() => setTimeout(() => _bzBusy.delete(k), 60000)); }
    const html = basePart(p), mark = '<section class="col" style="gap:8px"><h2>Who buys it</h2>', i = html.indexOf(mark);
    return i < 0 ? html + blazeBlock(p) : html.slice(0, i) + blazeBlock(p) + html.slice(i);
  };
}

// ---------- the tool: set up, test, refresh, forget ----------
TOOL.blaze = () => {
  const parts = DB.all('part').filter((p) => !Store.isSample(p.id)), have = parts.filter((p) => p.f.bzId).length, stale = blazeReady() ? blazeQueue(12 * 3600000).length : 0;
  if (!(typeof window !== 'undefined' && window.CRMHost && window.CRMHost.http)) return '<div class="empty">Blaze can be read from the installed phone and PC apps, not from the browser page.</div>';
  if (!blazeReady()) return '<div class="muted">Give the app your Blaze address and login and it keeps on-hand stock, bin and list prices on your parts up to date. The login stays on this device and is never synced; set it up once on each device.</div><div class="row-btns"><button class="btn ink" data-a="blaze-setup">Set up Blaze</button></div>';
  return '<div class="stats">' + fact(String(have), 'parts with Blaze stock') + fact(String(parts.length - have), 'not found or not read') + fact(String(stale), 'due a refresh') + '</div>' +
    '<div class="muted">Signed in as ' + esc(BLAZE.user) + ' at ' + esc(blazeOrigin().replace('https://', '')) + '. Stock is refreshed about twice a day while the app is open, and when you open a part.</div>' +
    (BZ.on ? '<div class="banner">Reading Blaze: ' + BZ.done + ' of ' + BZ.total + (BZ.done > 20 ? ', about ' + Math.max(1, Math.round((BZ.total - BZ.done) * ((Date.now() - BZ.t0) / BZ.done) / 60000)) + ' min left' : '') + '.<button class="btn sm" data-a="blaze-stop">Stop</button></div>' : '') +
    (BZ.err ? '<div class="banner warn">' + esc(BZ.err) + '</div>' : '') +
    '<div class="row-btns"><button class="btn ink" data-a="blaze-run">Refresh now</button><button class="btn" data-a="blaze-test">Test the connection</button><button class="btn" data-a="blaze-setup">Change login</button><button class="btn" data-a="blaze-forget">Forget login</button></div>' + '<h2>Trade price</h2><div class="muted">' + (blazeTradeOn() ? 'Trade is what account ' + esc(BLAZE.tradeAcct) + ' pays in Blaze' + (BLAZE_SLOT == null ? '. Press Read again on any part once to show the app which amount is the price.' : '. Each part takes two requests, so a full refresh takes twice as long.') : 'Trade is Blaze\'s own trade figure. To use what one account pays instead, add your PPC and that account number under Change login.') + '</div>' + '<h2>Customer prices</h2><div class="muted">' + (BLAZE.ppc ? 'On a part, Price for a customer asks Blaze what that customer pays. ' + DB.all('bzprice').length + ' read so far.' : 'Add your PPC under Change login to read what each customer pays.') + '</div>' + (BLAZE_SLOT != null ? '<div class="row-btns"><button class="btn sm" data-a="blaze-slot-forget">Ask me again which amount is the price</button></div>' : '');
};
Object.assign(ACT, {
  'blaze-setup': () => sheet('Blaze login', field({ k: 'url', label: 'Blaze address', ph: 'Copy it from your browser\'s address bar' }, BLAZE.url) + field({ k: 'user', label: 'Username' }, BLAZE.user) + field({ k: 'pass', label: 'Password', type: 'password' }, BLAZE.pass) + field({ k: 'ppc', label: 'PPC (for trade and customer prices)', type: 'password' }, BLAZE.ppc) + field({ k: 'tradeAcct', label: 'Account that sets the trade price', ph: 'Blaze account number' }, BLAZE.tradeAcct || '') + '<div class="muted small">Kept on this device only. It is not synced and not in backups.</div>', { onSave: (v) => {
    const was = BLAZE; BLAZE = { url: v.url.trim(), user: v.user.trim(), pass: v.pass, ppc: (v.ppc || '').trim(), tradeAcct: (v.tradeAcct || '').trim().toUpperCase() };
    if (!blazeOrigin()) { BLAZE = was; return 'That is not a Blaze address. Copy it from the address bar while Blaze is open.'; }
    if (!BLAZE.user || !BLAZE.pass) { BLAZE = was; return 'Username and password are both needed'; }
    _bzToken = ''; DISK.kvSet('blaze', BLAZE); closeSheet(); renderMain(); ACT['blaze-test']();
  } }),
  'blaze-test': async () => {
    toast('Asking Blaze…');
    try { _bzToken = ''; await blazeSignIn(); const p = DB.all('part').find((x) => x.f.pn && !Store.isSample(x.id)); if (!p) { toast('Signed in to Blaze. Add a part to read its stock.'); return; } const r = await blazeOne(p); BZ.err = ''; renderMain(); toast(r && r.got ? 'Blaze works: ' + p.f.pn + ' has ' + r.got.on + ' on hand' : 'Signed in to Blaze. It does not list ' + p.f.pn + '.'); }
    catch (e) { BZ.err = String(e && e.message || e); renderMain(); toast('Blaze: ' + BZ.err); }
  },
  'blaze-run': () => { blazeRun(true); setTimeout(renderMain, 300); },
  'blaze-stop': () => { BZ.stop = true; toast('Stopping after this part'); },
  'blaze-forget': () => { BLAZE = { url: '', user: '', pass: '', ppc: '', tradeAcct: '' }; _bzToken = ''; DISK.kvSet('blaze', BLAZE); renderMain(); toast('Blaze login forgotten on this device'); },
  'blaze-slot': (el) => { if (_bzPick) { const f = _bzPick; _bzPick = null; f(+el.dataset.i); } },
  'blaze-cust': (el) => { if (_bzCust) { const f = _bzCust; _bzCust = null; f(el.dataset.id); } },
  'blaze-slot-forget': () => { BLAZE_SLOT = null; DISK.kvSet('blazeSlot', null); renderMain(); toast('You will be asked again on the next customer price'); },
  'blaze-price': (el) => {
    const p = DB.get(el.dataset.id); if (!p) return;
    const go = async (coId) => { const co = DB.get(coId); if (!co) return; toast('Asking Blaze\u2026'); try { const flat = (x) => String(x || '').replace(/[^a-z0-9]/gi, '').toLowerCase(); if (!co.f.bzCust || (co.f.account && flat(co.f.account) !== flat(co.f.bzCust))) await blazeMatch(co); const v = await blazePriceFor(DB.get(coId), DB.get(p.id)); render(); toast(coName(coId) + ' pays ' + money(v) + ' in Blaze'); } catch (e) { toast('Blaze: ' + String(e && e.message || e)); } };
    if (el.dataset.co) return go(el.dataset.co);
    sheet('Blaze price for a customer', coField('', 'Customer'), { onSave: (v) => { const name = (v.companyName || '').trim().toLowerCase(), hit = (v.company && DB.get(v.company)) || DB.all('company').find((c) => (c.f.name || '').toLowerCase() === name); if (!hit) return 'Pick one of your customers'; closeSheet(); go(hit.id); } });
  },
  'blaze-one': async (el) => { const p = DB.get(el.dataset.id); if (!p) return; toast('Asking Blaze…'); try { let r = await blazeOne(p); if (r && r.got && blazeTradeOn() && BLAZE_SLOT == null) { const fl = await blazeAsk(BLAZE.tradeAcct, r.got.id); if (!fl) throw new Error('Blaze gave no price line for account ' + BLAZE.tradeAcct + '.'); await blazeAskSlot(fl, p.f.pn, 'account ' + BLAZE.tradeAcct); r = await blazeOne(DB.get(p.id)); } render(); toast(r && r.got ? r.got.on + ' on hand' + (r.got.by ? ', trade ' + money(r.got.trade) : '') : 'Blaze does not list this number'); } catch (e) { toast('Blaze: ' + String(e && e.message || e)); } },
});
{ const g = TOOL_GROUPS[2][1], row = ['blaze', 'Blaze stock and prices', 'On-hand stock, bin and list prices read from Blaze with your login', 'part', 'search']; g.push(row); TOOL_BY_ID.blaze = row; }
