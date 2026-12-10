// ===== blaze.js — on-hand stock and list prices from the dealer system (Blaze), read with the user's own sign-in =====
// The app never types into Blaze's sales screen. It asks the same read-only parts list the screen's search box asks.
// The address and login stay on this device (never synced); only the token from signing in is kept, and only in memory.
let BLAZE = { url: '', user: '', pass: '', ppc: '' }, BLAZE_SEEN = {}, BLAZE_AUTH = '', _bzToken = '', _bzSaveT = 0;
const _bzBusy = new Set();
const BZ = { on: false, done: 0, total: 0, err: '', last: 0, stop: false };
const BLAZE_HOST = /(^|\.)databridge\.solutions$/i;
async function loadBlaze() { try { BLAZE = Object.assign({ url: '', user: '', pass: '', ppc: '' }, (await DISK.kvGet('blaze')) || {}); BLAZE_SEEN = (await DISK.kvGet('blazeSeen')) || {}; BLAZE_AUTH = (await DISK.kvGet('blazeAuth')) || ''; } catch (_) {} if (typeof setInterval !== 'undefined') { setTimeout(() => blazeRun(false), 25000); setInterval(() => blazeRun(false), 30 * 60000); } }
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
async function blazeGet(path) {
  if (!blazeReady()) throw new Error('Blaze is not set up on this device.');
  if (!_bzToken) await blazeSignIn();
  const ask = (scheme) => window.CRMHost.http(blazeOrigin() + path, { method: 'GET', headers: { authorization: scheme + _bzToken, Accept: 'application/json' } });
  const schemes = BLAZE_AUTH === 'raw' ? ['', 'Bearer '] : ['Bearer ', ''];
  let r = await ask(schemes[0]);
  if (r.status === 401 || (r.json && r.json.noAuth)) { r = await ask(schemes[1]); if (r.status === 200 && !(r.json && r.json.noAuth)) { BLAZE_AUTH = schemes[1] ? 'bearer' : 'raw'; DISK.kvSet('blazeAuth', BLAZE_AUTH); } }
  if (r.status === 401 || (r.json && r.json.noAuth)) { _bzToken = ''; await blazeSignIn(); r = await ask(BLAZE_AUTH === 'raw' ? '' : 'Bearer '); }
  if (r.status !== 200 || !r.json) throw new Error(r.status === 0 ? 'Blaze could not be reached.' : 'Blaze answered ' + r.status + ' to a parts search.');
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
// Reads one part and files what changed. The time of the reading stays on this device so a refresh that finds nothing new syncs nothing.
async function blazeOne(part) {
  const k = normPn(part.f.pn), got = await blazeStock(part.f.pn), cur = DB.get(part.id); if (!cur) return null;
  BLAZE_SEEN[k] = got ? Date.now() : -Date.now(); blazeSeenSave();
  const f = cur.f, want = got ? { bzOn: got.on, bzOrd: got.ord, bzBin: got.bin, bzNet: got.net, bzTrade: got.trade, bzId: got.id } : (f.bzId ? { bzOn: '', bzOrd: '', bzBin: '', bzNet: '', bzTrade: '', bzId: '' } : {});
  const patch = {}; for (const key in want) if (String(f[key] == null ? '' : f[key]) !== String(want[key])) patch[key] = want[key];
  if (got && !f.desc && got.desc) patch.desc = got.desc;
  if (Object.keys(patch).length) DB.put('part', part.id, patch);
  return { got, changed: Object.keys(patch).length > 0 };
}
function blazeAge(pn) { const at = Math.abs(BLAZE_SEEN[normPn(pn)] || 0); return at ? Date.now() - at : Infinity; }
function blazeQueue(maxAgeMs) { return DB.all('part').filter((p) => p.f.pn && normPn(p.f.pn).length >= 3 && !Store.isSample(p.id) && blazeAge(p.f.pn) > maxAgeMs).sort((a, b) => blazeAge(b.f.pn) - blazeAge(a.f.pn)); }
// The background refresh: oldest readings first, one part every three seconds, and it gives up after three failures in a row.
async function blazeRun(byHand) {
  if (BZ.on || !blazeReady() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  const q = blazeQueue(byHand ? 10 * 60000 : 12 * 3600000).slice(0, byHand ? 2000 : 600); if (!q.length) { if (byHand) toast('Every part was read from Blaze in the last ten minutes'); return; }
  Object.assign(BZ, { on: true, done: 0, total: q.length, err: '', stop: false }); let bad = 0, changed = 0;
  for (const p of q) {
    if (BZ.stop) break;
    try { const r = await blazeOne(p); bad = 0; if (r && r.changed) changed++; } catch (e) { BZ.err = String(e && e.message || e); if (++bad >= 3 || /username|sign-in code|not set up/i.test(BZ.err)) break; }
    BZ.done++; if (S.tool === 'blaze' && BZ.done % 5 === 0) renderMain();
    await bzWait(3000);
  }
  BZ.on = false; BZ.last = Date.now(); if (bad < 3) BZ.err = BZ.err && bad ? BZ.err : '';
  if (changed || byHand || S.tool === 'blaze') renderMain();
  if (byHand) toast(BZ.err ? 'Blaze stopped: ' + BZ.err : BZ.done + ' parts read from Blaze, ' + changed + ' changed');
}

// ---------- on a part's page ----------
function blazeBlock(p) {
  const f = p.f, at = BLAZE_SEEN[normPn(f.pn)] || 0;
  if (!blazeReady() && f.bzId == null) return '';
  const head = '<section class="col" style="gap:8px"><h2>Blaze</h2>';
  if (!f.bzId) return head + '<div class="muted">' + (at < 0 ? 'Blaze does not list this number. Checked ' + esc(ago(-at)) + '.' : blazeReady() ? 'Not read from Blaze yet.' : '') + '</div>' + (blazeReady() ? '<div class="row-btns"><button class="btn sm" data-a="blaze-one" data-id="' + p.id + '">Read from Blaze</button></div>' : '') + '</section>';
  return head + '<div class="stats">' + fact(String(num(f.bzOn)), 'on hand') + (num(f.bzOrd) ? fact(String(num(f.bzOrd)), 'on order') : '') + (num(f.bzNet) ? fact(money(f.bzNet), 'net') : '') + (num(f.bzTrade) ? fact(money(f.bzTrade), 'trade') : '') + '</div>' +
    '<div class="muted small">' + esc([f.bzBin ? 'Bin ' + f.bzBin : '', at > 0 ? 'read ' + ago(at) : 'read on another device'].filter(Boolean).join('  •  ')) + '</div>' +
    (blazeReady() ? '<div class="row-btns"><button class="btn sm" data-a="blaze-one" data-id="' + p.id + '">Read again</button></div>' : '') + '</section>';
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
    (BZ.on ? '<div class="banner">Reading Blaze: ' + BZ.done + ' of ' + BZ.total + '.<button class="btn sm" data-a="blaze-stop">Stop</button></div>' : '') +
    (BZ.err ? '<div class="banner warn">' + esc(BZ.err) + '</div>' : '') +
    '<div class="row-btns"><button class="btn ink" data-a="blaze-run">Refresh now</button><button class="btn" data-a="blaze-test">Test the connection</button><button class="btn" data-a="blaze-setup">Change login</button><button class="btn" data-a="blaze-forget">Forget login</button></div>';
};
Object.assign(ACT, {
  'blaze-setup': () => sheet('Blaze login', field({ k: 'url', label: 'Blaze address', ph: 'Copy it from your browser\'s address bar' }, BLAZE.url) + field({ k: 'user', label: 'Username' }, BLAZE.user) + field({ k: 'pass', label: 'Password', type: 'password' }, BLAZE.pass) + field({ k: 'ppc', label: 'PPC (for customer prices)', type: 'password' }, BLAZE.ppc) + '<div class="muted small">Kept on this device only. It is not synced and not in backups.</div>', { onSave: (v) => {
    const was = BLAZE; BLAZE = { url: v.url.trim(), user: v.user.trim(), pass: v.pass, ppc: (v.ppc || '').trim() };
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
  'blaze-forget': () => { BLAZE = { url: '', user: '', pass: '', ppc: '' }; _bzToken = ''; DISK.kvSet('blaze', BLAZE); renderMain(); toast('Blaze login forgotten on this device'); },
  'blaze-one': async (el) => { const p = DB.get(el.dataset.id); if (!p) return; toast('Asking Blaze…'); try { const r = await blazeOne(p); render(); toast(r && r.got ? r.got.on + ' on hand' : 'Blaze does not list this number'); } catch (e) { toast('Blaze: ' + String(e && e.message || e)); } },
});
{ const g = TOOL_GROUPS[2][1], row = ['blaze', 'Blaze stock and prices', 'On-hand stock, bin and list prices read from Blaze with your login', 'part', 'search']; g.push(row); TOOL_BY_ID.blaze = row; }
