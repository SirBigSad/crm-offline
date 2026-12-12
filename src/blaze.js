// ===== blaze.js — on-hand stock and list prices from the dealer system (Blaze), read with the user's own sign-in =====
// The app never types into Blaze's sales screen. It asks the same read-only parts list the screen's search box asks.
// The address and login stay on this device (never synced); only the token from signing in is kept, and only in memory.
let BLAZE = { url: '', user: '', pass: '', ppc: '', tradeAcct: '' }, BLAZE_SEEN = {}, BLAZE_AUTH = '', _bzToken = '', _bzSaveT = 0;
const _bzBusy = new Set();
const BZ = { on: false, done: 0, total: 0, err: '', last: 0, stop: false };
const BLAZE_HOST = /(^|\.)databridge\.solutions$/i;
async function loadBlaze() { try { BLAZE_SLOT = await DISK.kvGet('blazeSlot'); if (typeof BLAZE_SLOT !== 'number') BLAZE_SLOT = null; BLAZE = Object.assign({ url: '', user: '', pass: '', ppc: '', tradeAcct: '' }, (await DISK.kvGet('blaze')) || {}); BLAZE_SEEN = (await DISK.kvGet('blazeSeen')) || {}; BLAZE_TSEEN = (await DISK.kvGet('blazeTSeen')) || {}; BLAZE_SCOPE = (await DISK.kvGet('blazeScope')) || ''; BLAZE_AUTH = (await DISK.kvGet('blazeAuth')) || ''; } catch (_) {} if (typeof setInterval !== 'undefined') { setTimeout(() => blazeRun(false), 25000); setInterval(() => blazeRun(false), 30 * 60000); } }
function blazeOrigin() { try { const u = new URL(BLAZE.url); return u.protocol === 'https:' && BLAZE_HOST.test(u.hostname) ? u.origin : ''; } catch (_) { return ''; } }
function blazeReady() { return !!(blazeOrigin() && BLAZE.user && BLAZE.pass && typeof window !== 'undefined' && window.CRMHost && window.CRMHost.http); }
let BZ_PACE = 1;
const bzWait = (ms) => new Promise((r) => setTimeout(r, ms * BZ_PACE));

async function blazeSignIn() {
  if (!BZ.on) bzSay('Signing in to Blaze');
  const r = await window.CRMHost.http(blazeOrigin() + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: BLAZE.user, password: BLAZE.pass }) });
  const j = r.json || {}, token = j.access_token || j.token || '';
  if (r.status === 0) throw new Error('Blaze could not be reached. ' + (r.text || ''));
  if (!token) throw new Error(j.mfaRequired ? 'Blaze asked for a sign-in code, which the app cannot enter.' : r.status === 401 || r.status === 403 ? 'Blaze did not accept the username and password.' : 'Blaze did not sign in (answer ' + r.status + ').');
  _bzToken = String(token);   // nothing else from the sign-in answer is kept
}
// One read from Blaze. Signs in when needed, and once more if the sign-in has run out.
// Blaze is asked one thing at a time. Two inquiries in flight at once (a part's trade price and a customer's price, say) can come
// back crossed, with one account's answer in the other's place, so every request waits for the one before it.
let _bzLine = Promise.resolve();
function blazeGet(path, body) { const run = _bzLine.then(() => blazeGetNow(path, body)); _bzLine = run.then(() => {}, () => {}); return run; }
async function blazeGetNow(path, body) {
  if (!blazeReady()) throw new Error('Blaze is not set up on this device.');
  if (!_bzToken) await blazeSignIn();
  if (!BZ.on) bzSay(bzStepFor(path, body));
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
// What Blaze answered for a number, kept in memory so a wrong "does not have it" can be looked into. No login details are in it.
const BZ_TRACE = new Map(); let _bzSaidText = '';
function bzTrace(pn, line) { const k = normPn(pn); if (!BZ_TRACE.has(k)) BZ_TRACE.set(k, []); const a = BZ_TRACE.get(k); a.push(line); if (a.length > 14) a.shift(); if (BZ_TRACE.size > 40) BZ_TRACE.delete(BZ_TRACE.keys().next().value); }
const bzShow = (s) => String(s == null ? '' : s).replace(/ý/g, ' | ').replace(/[þü]/g, ' ~ ');
// CAT numbers are written 249-0709 but Blaze keeps them as 2490709: the forms of a number to ask Blaze for, the one it most likely uses first
const CAT_PN = /^\d{1,3}[A-Z]?-\d{4}$/i;
const blazeForms = (pn) => { const s = String(pn || '').trim(); return CAT_PN.test(s) ? [s.replace('-', ''), s] : [s]; };
async function blazeStock(pn) {
  const forms = blazeForms(pn); let got = null;
  for (const q of forms) { got = await blazeStockAs(q, pn); if (got) break; }
  return got;
}
async function blazeStockAs(q, pn) {
  const j = await blazeGet('/api/list/PIV1?limit=100&q=' + encodeURIComponent(q) + '&skipAttachments=true&skipNotes=true&skipOnHandBoost=false&skipPageMeta=true&cs=1');
  const got = blazePick(j.list, pn), list = (j && j.list) || [];
  bzTrace(pn, 'Stock list, searched "' + q + '": ' + list.length + ' rows' + (list.length ? ' (' + list.slice(0, 6).map((x) => String((x && x.itemid) || '?')).join(', ') + (list.length > 6 ? ', …' : '') + ')' : '') + (got ? '. Matched ' + got.id : '. None is this number') + (j && !Array.isArray(j.list) ? '. Answer had no list; it had: ' + Object.keys(j || {}).slice(0, 8).join(', ') : ''));
  return got;
}
function blazeSeenSave() { clearTimeout(_bzSaveT); _bzSaveT = setTimeout(() => { DISK.kvSet('blazeSeen', BLAZE_SEEN); }, 3000); }
// One part inquiry for one Blaze account: the packed line of amounts for that part, or null.
async function blazeAsk(custId, partId) { const j = await blazeGet('/api/shopkeeper/partinquiry', { customerID: custId, partNum: partId, ppc: BLAZE.ppc, qty: 1, recordLostSaleOnInquiry: false, runMode: 'PIN1' }); const l = blazeLine(j.dbpip, partId); _bzSaid = l ? '' : blazeSaid(j); bzTrace(String(partId).replace(/^[^:]*:/, ''), 'Part inquiry for "' + partId + '" on account ' + (custId ? 'set' : 'MISSING') + ', PPC ' + (BLAZE.ppc ? 'set' : 'MISSING') + ': ' + (l ? 'a line came back: ' + bzShow(l.join('ý')).slice(0, 400) : 'no line for it. Blaze sent: ' + (bzShow(String((j && j.dbpip) || '')).replace(/\n/g, ' // ').slice(0, 500) || '(nothing)') + (j && (j.message || j.error) ? ' Message: ' + String(j.message || j.error).slice(0, 200) : ''))); return l; }
const bzIsAmount = (v) => /^-?\d+\.\d{2,4}$/.test(String(v == null ? '' : v).trim());
function blazeTradeOn() { return !!(BLAZE.ppc && BLAZE.tradeAcct); }
// Reads one part and files what changed. The time of the reading stays on this device so a refresh that finds nothing new syncs nothing.
// `got` may be handed in when one request already answered for several parts.
// Trade from the chosen account costs a second request, and prices move far less often than stock: it is asked again only when
// the part has no such trade yet, net has changed, or the last one is over a week old. Reading one part by hand always asks.
let BLAZE_TSEEN = {};
// the division letter Blaze puts in front of a number ("P:99A9595"): the one most of your read parts carry
function blazeDiv() { const n = new Map(); for (const p of DB.all('part')) { const m = /^([^:]{1,4}):/.exec(String(p.f.bzId || '')); if (m) n.set(m[1], (n.get(m[1]) || 0) + 1); } return [...n].sort((a, b) => b[1] - a[1]).map((x) => x[0]); }
function blazeAnyAcct() { if (BLAZE.tradeAcct) return BLAZE.tradeAcct; const c = DB.all('company').find((x) => x.f.bzCust); return c ? c.f.bzCust : ''; }
async function blazeCatalog(pn, acct) {
  acct = acct || blazeAnyAcct(); const isTrade = acct === BLAZE.tradeAcct;
  const div = blazeDiv()[0] || 'P', tries = [...new Set(blazeForms(pn).flatMap((f) => [div + ':' + f, f]))];
  for (const id of tries) { const fl = await blazeAsk(acct, id); if (!fl) continue;
    const realId = /:/.test(fl[0] || '') ? fl[0] : id, words = fl.slice(1).find((v) => /[A-Za-z]{3}/.test(String(v)) && !/^[A-Z]:/.test(String(v)) && String(v).length < 80) || '';
    // an answer with no description is not taken as a real part: Blaze can echo back a number it has never heard of
    if (!words) { bzTrace(pn, 'That line has no description in it, so it was not taken as a real part.'); continue; }
    return { on: 0, ord: 0, bin: '', net: 0, trade: isTrade && BLAZE_SLOT != null && bzIsAmount(fl[BLAZE_SLOT]) ? num(fl[BLAZE_SLOT]) : 0, by: isTrade && BLAZE_SLOT != null && bzIsAmount(fl[BLAZE_SLOT]) ? BLAZE.tradeAcct : '', desc: String(words).trim(), id: realId, more: 0, cat: true }; }
  return null;
}
async function blazeOne(part, given, lazyTrade) {
  const k = normPn(part.f.pn); let got = given !== undefined ? given : await blazeStock(part.f.pn); const cur = DB.get(part.id); if (!cur) return null;
  const f = cur.f;
  // The stock list only holds what this branch keeps a record of. A number it does not have can still be in Blaze's catalogue, where Part Entry finds it:
  // when a part is read by hand, the part inquiry is asked before the app says Blaze does not list it.
  if (!got && given === undefined && !lazyTrade) { const acct = blazeAnyAcct(); if (!acct) bzTrace(part.f.pn, 'Part inquiry not tried: no trade account is set and no customer is matched to a Blaze account, and the inquiry needs one.'); else { try { got = await blazeCatalog(part.f.pn, acct); } catch (e) { bzTrace(part.f.pn, 'Part inquiry failed: ' + String((e && e.message) || e).slice(0, 200)); } } }
  if (got && got.cat) { /* its price came with the inquiry that found it */ } else if (got) { got.by = ''; if (blazeTradeOn() && BLAZE_SLOT != null) {
    const keep = lazyTrade && f.bzBy === BLAZE.tradeAcct && num(f.bzTrade) > 0 && num(f.bzNet) === got.net && Date.now() - num(BLAZE_TSEEN[k]) < 7 * 864e5;
    if (keep) { got.trade = num(f.bzTrade); got.by = f.bzBy; }
    else { try { const fl = await blazeAsk(BLAZE.tradeAcct, got.id); if (fl && bzIsAmount(fl[BLAZE_SLOT])) { got.trade = num(fl[BLAZE_SLOT]); got.by = BLAZE.tradeAcct; BLAZE_TSEEN[k] = Date.now(); } } catch (_) {} }
  } }
  BLAZE_SEEN[k] = got ? Date.now() : -Date.now(); blazeSeenSave();
  const want = got ? { bzOn: got.on, bzOrd: got.ord, bzBin: got.bin, bzNet: got.net, bzTrade: got.trade, bzBy: got.by, bzId: got.id, bzCat: got.cat ? 1 : '' } : (f.bzId ? { bzCat: '', bzOn: '', bzOrd: '', bzBin: '', bzNet: '', bzTrade: '', bzBy: '', bzId: '' } : {});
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
  const groups = [], singles = by.get('') || []; for (const [g, list] of by) { if (!g) continue; if (list.length >= 2) groups.push({ q: String(list[0].f.pn).replace(/[^a-z0-9]/gi, '').length >= 4 ? blazePrefix(blazeForms(list[0].f.pn)[0], 4) : g, list }); else singles.push(list[0]); }
  return { groups, singles };
}
// the first n letters and digits of a part number as it is written, dashes included, so Blaze's search sees what a person would type
function blazePrefix(pn, n) { let out = '', c = 0; for (const ch of String(pn)) { if (c >= n) break; out += ch; if (/[a-z0-9]/i.test(ch)) c++; } return out.replace(/[^a-z0-9]+$/i, ''); }
async function blazeRun(byHand) {
  if (BLAZE_SCOPE) { if (byHand || Date.now() - num(await DISK.kvGet('blazeListAt')) > 12 * 3600000) return blazeSyncAll(byHand); return; }
  if (BZL.on || BZ.on || !blazeReady() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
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
// The part's line normally starts with Blaze's own id for it ("division:number"). For some accounts Blaze answers under another
// division or with the bare number, so failing that the line is found by the number alone.
function blazeLine(dbpip, partId) {
  const lines = String(dbpip || '').split('\n'), want = String(partId) + 'ý', bare = normPn(String(partId).replace(/^[^:]*:/, ''));
  const l = lines.find((x) => x.startsWith(want)) || (bare.length >= 3 ? lines.find((x) => x.includes('ý') && normPn(x.split('ý')[0].replace(/^[^:]*:/, '')) === bare) : null);
  return l ? l.split('ý') : null;
}
// What Blaze said in place of a price: its own message if it sent one, else the first lines of words in the answer.
let _bzSaid = '';
function blazeSaid(j) { if (j && typeof j.message === 'string' && j.message) return j.message.slice(0, 160); if (j && typeof j.error === 'string' && j.error) return j.error.slice(0, 160); const words = String((j && j.dbpip) || '').split('\n').map((x) => x.replace(/[ýþü]/g, ' ').replace(/\s+/g, ' ').trim()).filter((x) => /[A-Za-z]{3,} [A-Za-z]{2,}/.test(x) && x.length < 90); return words.slice(0, 2).join(' / ').slice(0, 160); }
function blazeAmounts(fields) { return (fields || []).map((v, i) => ({ i, v })).filter((x) => /^-?\d+\.\d{2,4}$/.test(String(x.v).trim())); }
async function blazeInquiry(co, part) {
  if (!BLAZE.ppc) throw new Error('Add your PPC under Change login first.');
  if (!co.f.bzCust) throw new Error('This customer is not matched to a Blaze account yet.');
  if (!part.f.bzId) { const r = await blazeOne(part); if (!r || !r.got) throw new Error('Blaze does not list ' + part.f.pn + '.'); part = DB.get(part.id); }
  const fields = await blazeAsk(co.f.bzCust, part.f.bzId); if (!fields) throw new Error('Blaze gave no price for ' + part.f.pn + ' on account ' + co.f.bzCust + (_bzSaid ? '. It said: ' + _bzSaid : '. Check that the account number on this customer is the one Blaze uses.'));
  return { fields, part };
}
function blazePriceId(coId, pn) { return 'bzp-' + coId + '-' + normPn(pn); }
function blazeFilePrice(co, part, fields) { const v = num(fields[BLAZE_SLOT]); DB.put('bzprice', blazePriceId(co.id, part.f.pn), { company: co.id, pn: part.f.pn, price: v, acct: co.f.bzCust || '', am: blazeAmounts(fields).map((x) => [x.i, num(x.v)]), at: Date.now() }); return v; }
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
  if (f.bzId && !(num(f.bzOn) > 0) && num(f.bzOrd)) hints.push(num(f.bzOrd) + ' on order');   // stock and margin show as chips on the line
  const bp = coId ? DB.get(blazePriceId(coId, f.pn)) : null;
  if (bp && num(bp.f.price) > 0) { if (l.price === '' || l.price == null || (l._auto != null && String(l._auto) === String(l.price))) { l.price = bp.f.price; l._auto = l.price; } hints.push('Blaze price for them ' + money(bp.f.price) + ', read ' + ago(bp.f.at)); }
  blazeLineLive(l, p, coId);
}
function blazeLineGp(l, p, hints) {
  const f = p.f; if ((l.price === '' || l.price == null) && num(f.bzTrade) > 0) { l.price = f.bzTrade; l._auto = l.price; hints.push('Blaze trade price'); }
  if (num(f.bzNet) > 0 && num(l.price) > 0) hints.push('Net ' + money(f.bzNet));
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
      if ($('ql-total')) qlSum(); if ($('ql-gp')) $('ql-gp').textContent = quoteGpText();
    } catch (_) {} finally { setTimeout(() => _bzLive.delete(id), 120000); }
  })();
}

// ---------- on a part's page ----------
function blazeBlock(p, part) {
  const f = p.f, at = BLAZE_SEEN[normPn(f.pn)] || 0, busy = _bzBusy.has(normPn(f.pn));
  if (!blazeReady() && f.bzId == null) return '';
  const prices = () => { if (!f.bzId) return ''; const rows = blazePricesOf(f.pn).slice(0, 30).map((r) => '<div class="row"><span class="grow"><div class="t">' + esc(coName(r.f.company)) + '</div><div class="s">' + esc(r.f.acct ? 'Blaze account ' + r.f.acct + ', read ' : 'Blaze price, read ') + esc(ago(r.f.at)) + '</div></span><span class="r num' + staleCls(Date.now() - num(r.f.at)) + '">' + money(r.f.price) + '</span>' + vsPill(r.f.price, f.bzTrade) + (Array.isArray(r.f.am) && r.f.am.length > 1 ? '<button class="btn sm" data-a="blaze-amounts" data-id="' + esc(r.id) + '">Amounts</button>' : '') + (blazeReady() ? '<button class="btn sm" data-a="blaze-price" data-id="' + p.id + '" data-co="' + esc(r.f.company) + '">Read again</button>' : '') + '</div>');
    return rows.length || blazeReady() ? '<section class="col" style="gap:8px"><div class="bar"><h2 class="grow">Blaze prices for customers</h2>' + (blazeReady() ? '<button class="btn sm" data-a="blaze-price" data-id="' + p.id + '">Price for a customer</button>' : '') + '</div>' + listOf(rows, 'No customer price read yet.') + '</section>' : ''; };
  if (part === 'prices') return prices();
  const bad = BZ_ERR.get(normPn(f.pn)), head = '<section class="col bz-figs" style="gap:8px">' + (bad && !busy ? errLine('Blaze did not answer: ' + bad, '<button class="btn sm" data-a="blaze-one" data-id="' + p.id + '">Try again</button>') : '');
  let figs;
  if (!f.bzId) figs = busy ? head + skelFacts(['on hand', 'bin', 'on order', 'net']) + '<div class="muted small" id="bz-step">' + esc(BZ_STEP || 'Reading from Blaze') + '</div></section>' : head + '<div class="muted">' + (at < 0 ? 'Blaze does not have this number, in the stock list or by part inquiry. Checked ' + esc(ago(-at)) + '.' : blazeReady() ? 'Not read from Blaze yet.' : '') + '</div>' + (blazeReady() ? '<div class="row-btns"><button class="btn sm" data-a="blaze-one" data-id="' + p.id + '">Read from Blaze</button>' + (at < 0 && BZ_TRACE.has(normPn(f.pn)) ? '<button class="btn sm quiet" data-a="blaze-said" data-id="' + p.id + '">What Blaze answered</button>' : '') + '</div>' : '') + '</section>';
  else { const old = at > 0 && Date.now() - at > STALE_MS;
    figs = head + '<div class="stats' + (busy ? ' loading' : old ? ' stale' : '') + '">' + fact(String(num(f.bzOn)), 'on hand', null, num(f.bzOn) > 0 ? 'ok' : 'bad') + (f.bzBin ? fact(String(f.bzBin), 'bin') : '') + fact(String(num(f.bzOrd)), 'on order') + (num(f.bzNet) ? fact(money(f.bzNet), 'net') : '') + '</div>' +
      '<div class="bar"><span class="small grow ' + (old ? 'warn-text' : 'muted') + '">' + (busy ? '<span id="bz-step">' + esc(BZ_STEP || 'Reading from Blaze') + '</span>' : '') + esc(busy ? '' : f.bzCat ? 'In Blaze\'s catalogue, not in this branch\'s stock list' + (at > 0 ? ', read ' + ago(at) : '') : at > 0 ? 'Blaze, read ' + ago(at) + (old ? '. May be out of date.' : '') : 'Blaze, read on another device') + '</span>' + (blazeReady() ? '<button class="btn sm quiet" data-a="blaze-one" data-id="' + p.id + '">Read again</button>' : '') + '</div></section>'; }
  return part === 'figs' ? figs : figs + prices();
}
if (typeof DETAIL !== 'undefined') {
  const basePart = DETAIL.part;
  DETAIL.part = (p) => {
    // opening a part whose reading is over ten minutes old reads it again, quietly
    const k = normPn(p.f.pn); if (blazeReady() && !BZ.on && !_bzBusy.has(k) && blazeAge(p.f.pn) > 10 * 60000) { _bzBusy.add(k); blazeOne(p).then((r) => { _bzBusy.delete(k); if (r && (r.changed || !p.f.bzId)) render(); else renderDetail(); }).catch(() => { _bzBusy.delete(k); }); }
    let html = basePart(p); const i = html.indexOf('<!--figs-->'), at = i < 0 ? afterActions(html) : i;
    html = html.slice(0, at) + blazeBlock(p, 'figs') + html.slice(at);
    if (partTab() === 'customers') { const j = html.indexOf('<!--tab-->'); if (j >= 0) html = html.slice(0, j) + blazeBlock(p, 'prices') + html.slice(j); }
    return html;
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
    (BZL.on ? '<div class="banner">' + esc(BZL.step || 'Reading Blaze') + ': ' + BZL.got + (BZL.total ? ' of about ' + BZL.total : '') + ' parts, ' + BZL.asks + ' requests.<button class="btn sm" data-a="blaze-list-stop">Stop and use what has arrived</button></div>' : '') + (BZL.err ? '<div class="banner warn">' + esc(BZL.err) + '</div>' : '') +
    '<div class="muted">' + (BLAZE_SCOPE ? 'Your parts list follows Blaze. A refresh downloads Blaze\'s list again.' : 'Fresh start replaces your parts list with Blaze\'s. It shows the numbers and asks before anything changes.') + '</div><div class="row-btns"><button class="btn" data-a="blaze-fresh">Fresh start from Blaze</button><button class="btn" data-a="blaze-prune">Remove parts Blaze does not list</button></div>' +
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
  // every amount Blaze sent for this customer and part, with the one being used marked; tapping another makes that the one used everywhere
  'blaze-amounts': (el) => { const r = DB.get(el.dataset.id); if (!r || !Array.isArray(r.f.am)) return; sheet('Amounts Blaze sent', '<div class="muted">For ' + esc(r.f.pn) + ' and ' + esc(coName(r.f.company)) + (r.f.acct ? ', account ' + esc(r.f.acct) : '') + '. The marked one is what the app is using as the price. If Blaze shows this customer a different one of these, tap it and the app uses that amount from now on, for customers and for trade.</div><div class="list">' + r.f.am.map((x, n) => '<button class="row" data-a="blaze-slot-set" data-i="' + x[0] + '" data-id="' + esc(r.id) + '"><span class="grow"><div class="t num">' + esc(money(x[1])) + '</div><div class="s">amount ' + (n + 1) + ' of ' + r.f.am.length + (x[0] === BLAZE_SLOT ? ', in use' : '') + '</div></span>' + (x[0] === BLAZE_SLOT ? '<span class="r">' + ic('check') + '</span>' : '') + '</button>').join('') + '</div>'); },
  'blaze-slot-set': (el) => { const r = DB.get(el.dataset.id), i = +el.dataset.i; if (!r) return; const hit = (r.f.am || []).find((x) => x[0] === i); BLAZE_SLOT = i; DISK.kvSet('blazeSlot', i); BLAZE_TSEEN = {}; DISK.kvSet('blazeTSeen', BLAZE_TSEEN); if (hit) DB.put('bzprice', r.id, { price: hit[1] }); for (const o of DB.all('bzprice')) { if (o.id === r.id || !Array.isArray(o.f.am)) continue; const h = o.f.am.find((x) => x[0] === i); if (h && num(o.f.price) !== h[1]) DB.put('bzprice', o.id, { price: h[1] }); } closeSheet(); render(); toast('Using that amount as the price. Trade on each part updates the next time it is read.'); },
  'blaze-slot-forget': () => { BLAZE_SLOT = null; DISK.kvSet('blazeSlot', null); renderMain(); toast('You will be asked again on the next customer price'); },
  'blaze-price': (el) => {
    const p = DB.get(el.dataset.id); if (!p) return;
    const go = async (coId) => { const co = DB.get(coId); if (!co) return; toast('Asking Blaze\u2026'); try { const flat = (x) => String(x || '').replace(/[^a-z0-9]/gi, '').toLowerCase(); if (!co.f.bzCust || (co.f.account && flat(co.f.account) !== flat(co.f.bzCust))) await blazeMatch(co); const v = await blazePriceFor(DB.get(coId), DB.get(p.id)); render(); toast(coName(coId) + ' (account ' + (DB.get(coId).f.bzCust || '?') + ') pays ' + money(v) + ' in Blaze'); } catch (e) { toast('Blaze: ' + String(e && e.message || e)); } };
    if (el.dataset.co) return go(el.dataset.co);
    sheet('Blaze price for a customer', coField('', 'Customer') + '<div style="height:270px"></div>', { saveLabel: 'Get price', onSave: (v) => { const name = (v.companyName || '').trim().toLowerCase(), all = DB.all('company'), some = name ? all.filter((c) => (c.f.name || '').toLowerCase().includes(name)) : [], hit = (v.company && DB.get(v.company)) || all.find((c) => (c.f.name || '').toLowerCase() === name) || (some.length === 1 ? some[0] : null); if (!hit) return some.length > 1 ? 'More than one customer matches. Tap the one you mean in the list.' : 'Pick one of your customers'; closeSheet(); go(hit.id); } });
  },
  'blaze-said-copy': () => { try { navigator.clipboard.writeText(_bzSaidText); toast('Copied'); } catch (_) { toast('Could not copy on this device. Take a screenshot instead.'); } },
  'blaze-said': (el) => { const p = DB.get(el.dataset.id); if (!p) return; const lines = BZ_TRACE.get(normPn(p.f.pn)) || []; const text = _bzSaidText = 'Blaze, ' + p.f.pn + ', build ' + (typeof BUILD_NO !== 'undefined' ? BUILD_NO : '?') + '\n' + lines.map((l, i) => (i + 1) + '. ' + l).join('\n'); sheet('What Blaze answered for ' + p.f.pn, '<div class="muted">This is what the app asked and what came back, on this device only. Send a screenshot of it, or copy it, so the cause can be found.</div><pre class="small" style="white-space:pre-wrap;word-break:break-word;user-select:text">' + esc(text) + '</pre><div class="row-btns"><button class="btn" data-a="blaze-said-copy">Copy</button></div>'); },
  'blaze-one': async (el) => { const p = DB.get(el.dataset.id); if (!p) return; const bk = normPn(p.f.pn); BZ_ERR.delete(bk); _bzBusy.add(bk); renderDetail(); toast('Reading from Blaze…'); try { let r = await blazeOne(p); if (r && r.got && blazeTradeOn() && BLAZE_SLOT == null) { const fl = await blazeAsk(BLAZE.tradeAcct, r.got.id); if (!fl) throw new Error('Blaze gave no price line for account ' + BLAZE.tradeAcct + '.'); await blazeAskSlot(fl, p.f.pn, 'account ' + BLAZE.tradeAcct); r = await blazeOne(DB.get(p.id)); } render(); toast(r && r.got ? r.got.on + ' on hand' + (r.got.by ? ', trade ' + money(r.got.trade) : '') : 'Blaze does not list this number'); } catch (e) { BZ_ERR.set(bk, String(e && e.message || e)); toast('Blaze: ' + String(e && e.message || e)); } finally { _bzBusy.delete(bk); renderDetail(); } },
});
{ const g = TOOL_GROUPS[2][1], row = ['blaze', 'Blaze stock and prices', 'On-hand stock, bin and list prices read from Blaze with your login', 'part', 'search']; g.push(row); TOOL_BY_ID.blaze = row; }

// ---------- the whole Blaze parts list: a fresh start, and after that a refresh that downloads the list instead of asking part by part ----------
// How Blaze hands out its list in pages is not known ahead of time, so the first download finds out: one request if that is all it takes,
// then the usual ways of asking for the next page, then one large request, and last of all asking by the start of the number.
const BZL = { on: false, got: 0, total: 0, asks: 0, err: '', stop: false, step: '' };
let BLAZE_SCOPE = '';
const bzListUrl = (q, limit, extra) => '/api/list/PIV1?limit=' + limit + '&q=' + encodeURIComponent(q) + '&skipAttachments=true&skipNotes=true&skipOnHandBoost=false&skipPageMeta=true&cs=1' + (extra || '');
const bzN = (v) => { const x = Number(String(v == null ? '' : v).replace(/[$,]/g, '')); return Number.isFinite(x) ? x : 0; };
function bzSlim(x) { return { id: String(x.itemid || ''), pn: String(x.itemid || '').replace(/^[^:]*:/, ''), desc: String(x.Description || ''), on: bzN(x['On Hand']), ord: bzN(x['On Order']), bin: [x.Bin, x['2nd Bins']].filter(Boolean).join(', '), net: bzN(x.Net), trade: bzN(x.Trade), sold12: bzN(x['Twelve Month Sales']), inv: bzN(x['Invoice Count']), quiet: x['Months No Sale'] == null || x['Months No Sale'] === '' ? null : bzN(x['Months No Sale']) }; }
async function blazeListAll() { const rows = new Map(); try { return await blazeListInto(rows); } catch (e) { if (BZL.stop && rows.size) return { rows: [...rows.values()], how: 'stopped early', complete: false, total: BZL.total }; throw e; } }   // Stop keeps what has arrived, and nothing is removed from a part list
async function blazeListInto(rows) {
  const add = (list) => { let fresh = 0; for (const x of list || []) { const id = String((x && x.itemid) || ''); if (!id) continue; if (!rows.has(id)) fresh++; rows.set(id, bzSlim(x)); } BZL.got = rows.size; return fresh; };
  const ask = async (q, limit, extra) => { if (BZL.stop) throw new Error('Stopped.'); BZL.asks++; const j = await blazeGet(bzListUrl(q, limit, extra)); await bzWait(250); if (S.tool === 'blaze' && BZL.asks % 3 === 0) renderMain(); return j; };
  const done = (how, complete) => { DISK.kvSet('blazeListHow', how); return { rows: [...rows.values()], how, complete: complete !== false, total: BZL.total }; };
  const known = (await DISK.kvGet('blazeListHow')) || '';
  BZL.step = 'Asking Blaze for its parts list';
  // "count" is how many parts Blaze holds in all; "resultCount" is how many a search matched, and a search may stop short of that
  const first = await ask('', 500), l1 = first.list || [], total = Math.max(bzN(first.count), bzN(first.resultCount)), page = l1.length; BZL.total = total; add(l1);
  const whole = () => total > 0 && rows.size >= total;
  if (page && whole()) return done('one request');
  // how to ask for the next page of a search, if Blaze has a way
  let way = null;
  if (page) {
    const ids1 = new Set(l1.map((x) => x.itemid)), ways = [['offset', page], ['skip', page], ['start', page], ['from', page], ['page', 2], ['pageNumber', 2], ['p', 2]];
    const m = known.match(/pages by (\w+)/); if (m) ways.sort((a, b) => (b[0] === m[1] ? 1 : 0) - (a[0] === m[1] ? 1 : 0));
    BZL.step = 'Finding how Blaze pages its list';
    for (const [name, val] of ways) { const j = await ask('', page, '&' + name + '=' + val), l = j.list || []; if (!l.length || l.some((x) => ids1.has(x.itemid))) continue; add(l); way = { name, byPage: /page|^p$/i.test(name) }; break; }
    if (!way && total && total <= 150000) { BZL.step = 'Asking for the whole list at once'; const j = await ask('', total + 100); if ((j.list || []).length > page * 1.5) { add(j.list); if (whole()) return done('one large request'); } }
  }
  // Every page of one search. A search system often refuses to go past a fixed depth (10,000 is common), so a search that ends
  // on a full page, or short of what it said it matched, is reported as cut short. A search whose matches are all in hand
  // already is dropped after its first page.
  const size = Math.max(100, page || 100); let stale = 0;
  const have = (pre) => { let n = 0; const P = pre.toUpperCase(); for (const r of rows.values()) if (r.pn.toUpperCase().startsWith(P)) n++; return n; };
  const sweep = async (q, from) => {
    let n = from || 0, said = 0, lastFull = false, fresh = 0;
    for (let guard = 0; guard < 400; guard++) {
      let j; try { j = await ask(q, size, way && n ? '&' + way.name + '=' + (way.byPage ? Math.floor(n / size) + 1 : n) : ''); } catch (e) { if (/Stopped|username|sign-in|not set up|reached/i.test(String(e && e.message))) throw e; return { cut: true, fresh }; }   // refusing to go deeper counts as cut short
      const l = j.list || [], got = add(l); said = Math.max(said, bzN(j.resultCount)); fresh += got; n += l.length; lastFull = l.length >= size; stale = got ? 0 : stale + 1;
      if (!l.length || !lastFull || !way) break;
      if (q && said > 0 && have(q) >= said) return { cut: false, fresh };   // everything this search matches is already here
      if (whole()) return { cut: false, fresh };
    }
    return { cut: lastFull || (said > 0 && n < said), fresh };
  };
  BZL.step = 'Downloading the list';
  if (way) { await sweep('', rows.size); if (whole()) return done('pages by ' + way.name); }
  // by the start of the number: 0 to 9 and A to Z, and any start whose search is cut short is split one character further.
  // It stops when every part is in hand, when nothing is left to split, or when a long run of requests has brought nothing new.
  // Splitting a cut-short start: the next characters seen among the parts already in hand are tried first; the ones never seen are
  // left for last, and that tail is dropped once a run of them has brought nothing.
  BZL.step = 'Getting the parts past where Blaze\'s list stops'; const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-'.split(''), queue = chars.slice(0, 36), later = []; let deepCut = false;
  const split = (pre) => { const seen = new Set(), P = pre.toUpperCase(); let held = 0; for (const r of rows.values()) { const u = r.pn.toUpperCase(); if (u.startsWith(P) && u.length > P.length) { seen.add(u[P.length]); held++; } } for (const c of chars) { if (c === '-' && pre.endsWith('-')) continue; (seen.has(c) || held < 1000 ? queue : later).push(pre + c); } };   // a small sample says little about which next characters exist, so then all are tried
  const run = async (list, dry) => { stale = 0; while (list.length && BZL.asks < 4000 && !whole() && stale < dry) { const pre = list.shift(), r = await sweep(pre, 0); if (r.cut) { if (pre.replace(/-/g, '').length < 9) split(pre); else deepCut = true; } } };
  await run(queue, 1e9); if (!whole()) { BZL.step = 'Checking for stragglers'; await run(later, 40); if (queue.length) await run(queue, 1e9); }
  const swept = !queue.length && !deepCut;
  return done((way ? 'pages by ' + way.name + ', ' : '') + 'by the start of the number', whole() || (swept && (!total || rows.size >= total * 0.995)));
}
// One row per part number (a number held under two divisions keeps the one with stock), and which rows a scope takes.
function blazeByPn(rows) { const by = new Map(); for (const r of rows) { const k = normPn(r.pn); if (k.length < 2) continue; const cur = by.get(k); if (!cur || r.on > cur.on) by.set(k, r); } return by; }
function blazeInScope(r, scope, soldKeys) { if (scope === 'all') return true; if (r.on > 0) return true; if (scope === 'onhand') return false; return r.ord > 0 || !!r.bin || r.sold12 > 0 || (r.inv > 0 && r.quiet != null && r.quiet <= 24) || soldKeys.has(normPn(r.pn)); }
function blazePlan(rows, scope, removeRest) {
  const by = blazeByPn(rows), sold = new Set(partIndex().sold.keys()), mine = new Map(); for (const p of DB.all('part')) { if (Store.isSample(p.id)) continue; const k = normPn(p.f.pn); if (k && !mine.has(k)) mine.set(k, p); }
  const add = [], update = [], remove = [];
  for (const [k, r] of by) { const p = mine.get(k); if (p) update.push([p, r]); else if (blazeInScope(r, scope, sold)) add.push(r); }
  if (removeRest) for (const [k, p] of mine) if (!by.has(k)) remove.push(p);
  return { add, update, remove };
}
const bzFields = (r) => ({ bzOn: r.on, bzOrd: r.ord, bzBin: r.bin, bzNet: r.net, bzId: r.id });
async function blazeApply(plan, complete) {
  const now = Date.now(); let n = 0, changed = 0; const breathe = async () => { if (++n % 400 === 0) { BZL.step = 'Filing parts, ' + n + ' done'; if (S.tool === 'blaze') renderMain(); await bzWait(0); } };
  for (const [p, r] of plan.update) { const f = p.f, want = bzFields(r); if (!(f.bzBy && num(f.bzTrade) > 0)) { want.bzTrade = r.trade; want.bzBy = ''; } if (f.src !== 'blaze') want.src = 'blaze'; if (!f.desc && r.desc) want.desc = r.desc; const patch = {}; for (const k in want) if (String(f[k] == null ? '' : f[k]) !== String(want[k])) patch[k] = want[k]; if (Object.keys(patch).length) { DB.put('part', p.id, patch); changed++; } BLAZE_SEEN[normPn(f.pn)] = now; await breathe(); }
  for (const r of plan.add) { DB.put('part', null, Object.assign({ pn: r.pn, desc: r.desc, src: 'blaze', bzTrade: r.trade, bzBy: '' }, bzFields(r))); BLAZE_SEEN[normPn(r.pn)] = now; changed++; await breathe(); }
  if (complete) for (const p of plan.remove) { DB.del(p.id); changed++; await breathe(); }
  blazeSeenSave(); try { await DB.flush(); } catch (_) {}
  return changed;
}
async function blazeBackup() { try { const text = backupJson(); if (text.length > 60e6) return false; const at = Date.now(); AUTO_BK = AUTO_BK.concat([{ at, n: DB.recs.size }]).slice(-4); await DISK.kvSet('autoBk:' + at, text); await DISK.kvSet('autoBk', AUTO_BK); await DISK.kvSet('autoBkAll', [...new Set((((await DISK.kvGet('autoBkAll')) || [])).concat([at]))]); return true; } catch (_) { return false; } }
// After a fresh start the regular refresh downloads the list again: it updates what changed, adds parts that have come into scope,
// and removes Blaze parts that Blaze no longer has. Parts you added yourself are never removed by it.
async function blazeSyncAll(byHand) {
  if (BZL.on || BZ.on || !blazeReady()) return; Object.assign(BZL, { on: true, got: 0, total: 0, asks: 0, err: '', stop: false, step: '' }); if (S.tool === 'blaze') renderMain();
  try {
    const got = await blazeListAll(), by = blazeByPn(got.rows), plan = blazePlan(got.rows, BLAZE_SCOPE || 'active', false);
    if (got.complete) for (const p of DB.all('part')) if (p.f.src === 'blaze' && !Store.isSample(p.id) && !by.has(normPn(p.f.pn))) plan.remove.push(p);
    const changed = await blazeApply(plan, got.complete); DISK.kvSet('blazeListAt', Date.now());
    if (byHand) toast(got.rows.length + ' parts read from Blaze, ' + changed + ' changed');
    // trade from the chosen account is asked only for parts you have sold, a few at a time
    if (blazeTradeOn() && BLAZE_SLOT != null) { const sold = partIndex().sold; let k = 0; for (const p of DB.all('part')) { if (BZL.stop || k >= 300) break; const key = normPn(p.f.pn); if (!p.f.bzId || !sold.has(key) || (p.f.bzBy === BLAZE.tradeAcct && Date.now() - num(BLAZE_TSEEN[key]) < 7 * 864e5)) continue; const r = by.get(key); if (!r) continue; try { await blazeOne(p, { on: r.on, ord: r.ord, bin: r.bin, net: r.net, trade: r.trade, desc: r.desc, id: r.id }, true); } catch (_) { break; } k++; await bzWait(900); } DISK.kvSet('blazeTSeen', BLAZE_TSEEN); }
  } catch (e) { BZL.err = String(e && e.message || e); if (byHand) toast('Blaze: ' + BZL.err); }
  BZL.on = false; BZL.step = ''; renderMain();
}
Object.assign(ACT, {
  'blaze-list-stop': () => { BZL.stop = true; toast('Stopping'); },
  'blaze-fresh': async () => {
    if (BZL.on || BZ.on) return toast('Blaze is already being read'); Object.assign(BZL, { on: true, got: 0, total: 0, asks: 0, err: '', stop: false, step: '' }); renderMain();
    let got = null; try { got = await blazeListAll(); } catch (e) { BZL.err = String(e && e.message || e); } BZL.on = false; BZL.step = ''; renderMain(); if (!got) return toast('Blaze: ' + BZL.err);
    const count = (scope) => blazePlan(got.rows, scope, true), a = count('active'), all = count('all'), oh = count('onhand'), labels = { active: 'Stocked and active parts (' + (a.add.length + a.update.length) + ')', all: 'Every part in Blaze (' + (all.add.length + all.update.length) + ')', onhand: 'Only parts on hand now (' + (oh.add.length + oh.update.length) + ')' };
    sheet('Fresh start from Blaze', '<div class="muted">Blaze sent ' + got.rows.length + (got.total ? ' of its ' + got.total : '') + ' parts' + (got.complete ? '' : ', which is not its whole list, so nothing will be removed') + '. Stocked and active means on hand, on order, has a bin, sold in the last two years, or on one of your invoices.</div>' +
      field({ k: 'scope', label: 'Bring across', type: 'select', options: [labels.active, labels.all, labels.onhand] }, labels.active) +
      '<div class="muted">' + a.update.length + ' of your parts are in Blaze and are kept with their photos, notes and research. ' + a.remove.length + ' of your parts are not in Blaze.</div>' +
      (got.complete && a.remove.length > a.update.length ? '<div class="banner warn">Most of your parts were not found in Blaze. That is unusual for parts that came from Blaze invoices, so the box below starts unticked. Check a few of them in Blaze first.</div>' : '') + (got.complete ? '<label class="bar"><input type="checkbox" name="wipe"' + (a.remove.length > a.update.length ? '' : ' checked') + '> Remove my ' + a.remove.length + ' parts that Blaze does not have</label>' : '') +
      '<div class="muted small">A backup of everything is saved on this device first (Health check, backups). Invoices, quotes and sales history are not touched. Parts you add by hand afterwards are never removed by a Blaze refresh.</div>', { onSave: (v) => {
        const scope = v.scope === labels.all ? 'all' : v.scope === labels.onhand ? 'onhand' : 'active', plan = blazePlan(got.rows, scope, !!v.wipe && got.complete); closeSheet();
        (async () => { BZL.on = true; BZL.step = 'Saving a backup'; renderMain(); const ok = await blazeBackup(); if (!ok && plan.remove.length) { BZL.on = false; BZL.step = ''; renderMain(); return toast('The backup could not be saved, so nothing was changed'); }
          const changed = await blazeApply(plan, got.complete); BLAZE_SCOPE = scope; DISK.kvSet('blazeScope', scope); DISK.kvSet('blazeFreshAt', Date.now()); DISK.kvSet('blazeListAt', Date.now()); BZL.on = false; BZL.step = ''; render(); toast('Fresh start done: ' + plan.add.length + ' added, ' + plan.update.length + ' kept, ' + plan.remove.length + ' removed'); })();
      } });
  },
});

// ---------- removing what Blaze does not list, checked part by part ----------
// This does not lean on the downloaded list being whole: every part without a Blaze match is looked up in Blaze by its own number,
// and only the ones Blaze answers "no such part" for are offered for removal. Parts added by hand after the fresh start are left alone.
async function blazePruneList() { const freshAt = num(await DISK.kvGet('blazeFreshAt')); return DB.all('part').filter((p) => !Store.isSample(p.id) && p.f.pn && normPn(p.f.pn).length >= 2 && !p.f.bzId && !(freshAt && p.f.src !== 'blaze' && partBornAt(p) > freshAt)); }
async function blazePruneCheck(cand) {
  Object.assign(BZ, { on: true, done: 0, total: cand.length, err: '', stop: false, t0: Date.now(), asks: 0 }); const gone = []; let bad = 0;
  for (const p of cand) {
    if (BZ.stop) break; const k = normPn(p.f.pn), seen = BLAZE_SEEN[k] || 0; let got = null;
    if (!(seen < 0 && Date.now() + seen < 24 * 3600000)) { try { BZ.asks++; const r = await blazeOne(p, undefined, true); got = r && r.got; bad = 0; await bzWait(500); } catch (e) { BZ.err = String(e && e.message || e); if (++bad >= 3 || /username|sign-in code|not set up/i.test(BZ.err)) break; BZ.done++; continue; } }
    if (!got) gone.push(p); BZ.done++; if (S.tool === 'blaze' && BZ.done % 10 === 0) renderMain();
  }
  BZ.on = false; if (bad < 3) BZ.err = ''; return gone;
}
Object.assign(ACT, {
  'blaze-prune': async () => {
    if (BZ.on || BZL.on) return toast('Blaze is already being read'); if (!blazeReady()) return toast('Set up Blaze first');
    const cand = await blazePruneList(); if (!cand.length) return toast('Every part in your list is in Blaze');
    toast('Checking ' + cand.length + ' parts against Blaze'); setTimeout(renderMain, 200);
    const gone = await blazePruneCheck(cand), checked = BZ.done; renderMain();
    if (BZ.err && !gone.length) return toast('Blaze: ' + BZ.err);
    if (!gone.length) return toast('All ' + checked + ' checked parts are in Blaze');
    sheet('Parts Blaze does not list', '<div class="muted">' + checked + ' of ' + cand.length + ' parts were checked in Blaze by their own number. Blaze has no part for ' + gone.length + ' of them, for example ' + esc(gone.slice(0, 10).map((p) => p.f.pn).join(', ')) + '.</div><div class="muted">Save removes those ' + gone.length + ' parts from your list. A backup is saved on this device first, and invoices and sales history are not touched.</div>', { onSave: () => { closeSheet(); (async () => { if (!(await blazeBackup())) return toast('The backup could not be saved, so nothing was removed'); let n = 0; for (const p of gone) { if (DB.get(p.id)) { DB.del(p.id); n++; } if (n % 400 === 0) await bzWait(0); } if (!num(await DISK.kvGet('blazeFreshAt'))) DISK.kvSet('blazeFreshAt', Date.now()); try { await DB.flush(); } catch (_) {} render(); toast(n + ' parts removed'); })(); } });
  },
});
