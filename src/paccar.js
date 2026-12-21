// ===== paccar.js — PACCAR Parts price and availability, read from a page the user has open =====
// The app never signs in to PACCAR and never asks it anything by itself. The user looks a part up in their own signed-in session,
// then hands the page over: copied and pasted, shared to the app on the phone, or "Read this page" in the PC window.
const PACCAR_URL = 'https://pol.lob.paccar.net/presto/presto';
const PC_USE = /\b(?:CAN\s+USE|USE\s+INSTEAD|USE|SUPERSEDED\s+(?:BY|TO)|SUPERSEDES?\s+TO|REPLACED\s+(?:BY|WITH)|REPLACES?\s+WITH|SUB(?:STITUTE)?\s+(?:TO|WITH|IS)|SEE)\s*:?\s+((?=[A-Z0-9\-./]*\d)[A-Z0-9][A-Z0-9\-./]{2,24})/i;
const pcPnShape = (s) => /^(?=.*\d)[A-Z0-9][A-Z0-9\-./]{2,24}$/i.test(s);
function looksPaccar(text) { return /PRICE AND AVAILABILITY INQUIRY|PDC\s+AVAILABILITY|ADDITIONAL DESCRIPTION/i.test(String(text || '')); }
function parsePaccar(text) {
  const raw = String(text || '').replace(/\r/g, ''), lines = raw.split('\n').map((l) => l.replace(/ /g, ' ').trim()), flat = lines.filter(Boolean);
  // the "Exception" screen: one part number and a line of words that often names the part to use instead
  if (/ADDITIONAL DESCRIPTION/i.test(raw) && !/PDC\s+AVAILABILITY/i.test(raw)) {
    const pm = raw.match(/Part Number\s*:\s*([A-Z0-9][A-Z0-9\-./]{2,24})/i), i = flat.findIndex((l) => /^Additional Description\s*:/i.test(l)); if (!pm) return null;
    let note = i >= 0 ? flat[i].replace(/^Additional Description\s*:\s*/i, '') : ''; for (let j = i + 1; i >= 0 && j < flat.length && !/^(PREVIOUS|EXIT|English)\b/i.test(flat[j]); j++) note += (note ? ' ' : '') + flat[j];
    const use = (note.match(PC_USE) || [])[1] || '';
    return { kind: 'note', pn: pm[1].replace(/[-.\/]+$/, ''), note: note.trim(), use: use && normPn(use) !== normPn(pm[1]) ? use.replace(/[.\-\/]+$/, '') : '' };
  }
  if (!/PRICE AND AVAILABILITY INQUIRY|PDC\s+AVAILABILITY/i.test(raw)) return null;
  // the part: the lines just above "VMRS" are its description, and above those its number with a status code after a dash
  const v = flat.findIndex((l) => /^VMRS\b/i.test(l)); let pn = '', status = '', desc = [];
  if (v > 0) for (let j = v - 1; j >= Math.max(0, v - 5); j--) {
    const m = flat[j].match(/^([A-Z0-9][A-Z0-9\-./]{2,24})(?:\s*-\s*([A-Z]{2,5}))?(?:\s*-\s*(.+))?$/i);
    if (m && pcPnShape(m[1]) && !/^(SUBMIT|EXIT)$/i.test(m[1])) { pn = m[1]; status = (m[2] || '').toUpperCase(); if (m[3]) desc.unshift(m[3]); break; }
    if (/^(SUBMIT|EXIT|Quantity\s*:|Part Number\s*:)/i.test(flat[j])) break; desc.unshift(flat[j].replace(/^-\s*/, ''));
  }
  if (!pn) return null;
  const out = { kind: 'inquiry', pn, status, desc: desc.join(' ').replace(/\s+/g, ' ').trim(), vmrs: v >= 0 ? flat[v].replace(/^VMRS\s*/i, '').trim() : '', prices: {}, details: {}, pdc: [] };
  // prices: a row of headings, then a row starting WHS. Empty boxes survive a copy as tabs; without tabs the numbers are matched only when every box is filled.
  const priceRow = (heads, keys) => {
    const hi = lines.findIndex((l) => heads.every((h) => l.toLowerCase().includes(h))); if (hi < 0) return;
    const wi = lines.findIndex((l, i) => i > hi && i <= hi + 4 && /^WHS\b/i.test(l)); if (wi < 0) return;
    const amount = (s) => /^-?\$?[\d,]+\.\d{2,4}$/.test(s.trim()) ? num(s.replace(/[$,]/g, '')) : null;
    const rawLine = raw.split('\n').find((l) => /^\s*WHS\b/i.test(l) && l.trim() === lines[wi]) || lines[wi], cells = rawLine.split('\t').map((c) => c.trim());
    if (cells.length > keys.length) { cells.slice(1).forEach((c, i) => { const a = amount(c); if (a != null && keys[i]) out.prices[keys[i]] = a; }); return; }
    const nums = lines[wi].replace(/^WHS\s*/i, '').split(/\s+/).map(amount).filter((x) => x != null);
    if (nums.length === keys.length) keys.forEach((k, i) => { out.prices[k] = nums[i]; }); else if (nums.length === 1 && keys.includes('resale') && out.prices.shown == null) out.prices.shown = nums[0];
  };
  priceRow(['current list', 'resale'], ['list', 'future', 'resale', 'core']); priceRow(['std net', 'best net'], ['stdNet', 'bestNet', 'discount']);
  // part details: "Label : value", with the value on the same line or the next
  const LABELS = [['Standard Pack Qty', 'pack'], ['Unit of Measure', 'uom'], ['Stocking Indicator', 'stocking'], ['Stock Class', 'stockClass'], ['Return Flag', 'returnable'], ['Grp/Cls', 'group']];
  for (const [label, key] of LABELS) { const i = flat.findIndex((l) => l.toLowerCase().startsWith(label.toLowerCase())); if (i < 0) continue; let val = flat[i].slice(label.length).replace(/^\s*:\s*/, '').trim(); if (!val && flat[i + 1] && !/:\s*$/.test(flat[i + 1]) && !/:/.test(flat[i + 1]) && flat[i + 1].length <= 12 && !/^(Qty|All|PDC)\b/i.test(flat[i + 1])) val = flat[i + 1]; if (val) out.details[key] = val; }
  // where it is: a three-letter warehouse code, then a count or <NOF> (PACCAR does not carry it there) or nothing
  const a = raw.search(/PDC\s+AVAILABILITY/i);
  if (a >= 0) { const tok = raw.slice(a).replace(/PDC\s+AVAILABILITY/i, '').split(/All\s+PDC/i)[0].split(/\s+/).filter(Boolean);
    for (let i = 0; i < tok.length; i++) { const m = tok[i].match(/^(\*?)([A-Z]{3})$/); if (!m) continue; const nx = tok[i + 1] || '', e = { c: m[2], star: !!m[1], q: null, nof: false }; if (/^\d+$/.test(nx)) { e.q = +nx; i++; } else if (/^<NOF>$/i.test(nx)) { e.nof = true; i++; } out.pdc.push(e); if (out.pdc.length > 30) break; } }
  return out;
}
// Files a reading on its part (adding the part if it is new to the list) and, when PACCAR names a part to use instead, links the two.
function filePaccar(r) {
  if (!r || !r.pn) return null; const ix = partIndex().byPn; let p = ix.get(normPn(r.pn));
  if (!p) p = DB.put('part', null, { pn: r.pn, desc: r.desc || '' });
  const old = (p.f.pc && typeof p.f.pc === 'object') ? p.f.pc : {}, patch = { pcAt: Date.now() };
  if (r.kind === 'note') patch.pc = Object.assign({}, old, { note: r.note, use: r.use });
  else { patch.pc = { status: r.status, vmrs: r.vmrs, prices: r.prices, details: r.details, pdc: r.pdc, note: old.note || '', use: old.use || '' }; if (!p.f.desc && r.desc) patch.desc = r.desc; }
  const use = patch.pc.use;
  if (use && normPn(use) !== normPn(p.f.pn)) { if (!ix.get(normPn(use))) DB.put('part', null, { pn: use }); if (normPn(p.f.superTo) !== normPn(use)) patch.superTo = use; }
  DB.put('part', p.id, patch); return DB.get(p.id);
}
function paccarTake(text) { const r = parsePaccar(text); if (!r) return null; const p = filePaccar(r); return p ? { part: p, r } : null; }

// ---------- on a part's page ----------
function paccarBlock(p) {
  const f = p.f, pc = f.pc && typeof f.pc === 'object' ? f.pc : null, btns = '<div class="row-btns"><button class="btn sm" data-a="paccar-open" data-pn="' + esc(f.pn || '') + '">Look up in PACCAR</button><button class="btn sm" data-a="paccar-paste">Paste a PACCAR page</button></div>';
  const pk = normPn(f.pn || ''), err = PC_ERR && PC_ERR.k === pk ? errLine('PACCAR did not answer: ' + PC_ERR.msg, '<button class="btn sm" data-a="paccar-open" data-pn="' + esc(f.pn || '') + '">Try again</button>') : '';
  if (_pcRunning && _pcFor === pk) return '<section class="col" style="gap:8px"><h2>PACCAR</h2><div class="whs skel">' + ['', '', '', ''].map(() => '<div class="wh"><span class="c">&nbsp;</span><span class="track"></span><span class="q"></span></div>').join('') + '</div><div class="muted small">Asking PACCAR</div></section>';
  if (!pc) return err ? '<section class="col" style="gap:8px"><h2>PACCAR</h2>' + err + '</section>' : '';
  if (pc.miss) return '<section class="col" style="gap:8px"><h2>PACCAR</h2><div class="muted">PACCAR did not show this number' + (f.pcAt ? ' when asked ' + esc(ago(f.pcAt)) : '') + '.</div>' + btns + '</section>';
  const home = (e) => e && e.c === 'LOU', all = (pc.pdc || []).filter(Boolean), has = all.filter(home).concat(all.filter((e) => !home(e) && e.q > 0)), zero = all.filter((e) => !home(e) && !(e.q > 0)), pr = pc.prices || {}, d = pc.details || {};
  const price = [['list', 'list'], ['resale', 'resale'], ['shown', 'price shown'], ['stdNet', 'std net'], ['bestNet', 'best net'], ['core', 'core']].filter(([k]) => num(pr[k]) > 0).map(([k, l]) => fact(money(pr[k]), l)).join('');
  return '<section class="col" style="gap:8px"><h2>PACCAR</h2>' + err +
    (pc.status ? '<div class="banner' + (/^N/.test(pc.status) ? ' warn' : '') + '">' + 'PACCAR status ' + esc(pc.status) + '</div>' : '') +
    (pc.use ? '<div class="banner">Use <b class="pn">' + esc(pc.use) + '</b> instead.<button class="btn sm" data-a="open-pn" data-pn="' + esc(pc.use) + '">Open it</button></div>' : '') +
    (pc.note ? '<div class="muted">PACCAR note: ' + esc(pc.note) + '</div>' : '') +
    ((pc.pdc || []).length ? (has.length ? whBars(has, home, f.pcAt) : '<div class="muted">No PACCAR warehouse shows stock.</div>') +
      (zero.length ? '<div class="muted small">' + esc(zero.map((e) => e.c + (e.star ? '*' : '') + ' ' + (e.nof ? 'not carried' : e.q === 0 ? '0' : 'no figure')).join('  •  ')) + '</div>' : '') : '') +
    (price ? '<div class="stats">' + price + '</div>' : '') +
    '<div class="muted small">' + esc([d.stocking ? 'stocking ' + d.stocking : '', d.stockClass ? 'class ' + d.stockClass : '', d.pack ? 'pack ' + d.pack : '', d.uom || '', pc.vmrs ? 'VMRS ' + pc.vmrs : '', f.pcAt ? 'read ' + ago(f.pcAt) : ''].filter(Boolean).join('  •  ')) + '</div>' + btns + '</section>';
}
if (typeof DETAIL !== 'undefined') {
  const prev = DETAIL.part;
  // what PACCAR said leads the overview; a part never looked up there gets one quiet line at the end instead, so the page opens on what you know
  DETAIL.part = (p) => { const html = prev(p), got = paccarBlock(p), m = html.indexOf('<!--tab-->'); if (m >= 0 && partTab() !== 'overview') return html;
    if (!got) return html + '<section class="col" style="gap:8px"><h2>PACCAR</h2><div class="muted small">Not looked up in PACCAR yet.</div><div class="row-btns"><button class="btn sm" data-a="paccar-open" data-pn="' + esc(p.f.pn || '') + '">Look up in PACCAR</button><button class="btn sm quiet" data-a="paccar-paste">Paste a page</button></div></section>';
    const i = m < 0 ? afterActions(html) : m; return html.slice(0, i) + got + html.slice(i); };
}
// On the PC the whole lookup runs by itself in the PACCAR window: sign in if asked, type the number, read the answer and the
// Exception note. When PACCAR names a part to use instead, that part is looked up too, so the answer says where the replacement is.
let _pcLogin = null, _pcRunning = false;
async function paccarLogin() { if (!_pcLogin) { try { _pcLogin = (await DISK.kvGet('paccar')) || {}; } catch (_) { _pcLogin = {}; } } return _pcLogin; }
function portalLogin() { const all = DB.all('login').filter((l) => l.f.username && l.f.password), l = all.find((x) => /paccar\s*portal/i.test(x.f.name || '')) || all.find((x) => /paccar/i.test(x.f.name || '')); return l ? { user: String(l.f.username), pass: String(l.f.password), from: l.f.name } : null; }
async function paccarCreds() { const c = await paccarLogin(); return c && c.user && c.pass ? c : portalLogin(); }
function paccarCanAuto() { return !!(HOST && HOST.pc); }
// The steps run inside the PACCAR page. Each is a small function sent to the page as text; the phone and the PC both run these same ones.
const PCX_SET = 'const setv = (el, v) => { const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"); d.set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }; const vis = (e) => !!(e && e.offsetParent !== null && !e.disabled); const codeBox = () => { const ins = [...document.querySelectorAll("input")].filter(vis).filter((e) => !/^(hidden|password|checkbox|radio|submit|button|image|file|email)$/i.test(e.type)); return ins.find((e) => /code|otp|otc|token|verif|passcode/i.test((e.name || "") + " " + (e.id || "") + " " + (e.placeholder || "") + " " + (e.getAttribute("aria-label") || "") + " " + (e.getAttribute("autocomplete") || ""))) || (ins.length === 1 ? ins[0] : null); };';
const PCX = {
  STATE: function () { const t = document.body ? document.body.innerText : ''; return { login: [...document.querySelectorAll('input[type=password]')].some(vis), inquiry: /PRICE AND AVAILABILITY INQUIRY/i.test(t), note: /ADDITIONAL DESCRIPTION/i.test(t) && !/PDC\s+AVAILABILITY/i.test(t), text: t.slice(0, 150000) }; },
  LOGIN: function (user, pass) { if (location.protocol !== 'https:' || !/(^|\.)paccar\.(net|com)$/i.test(location.hostname)) return false; const pw = [...document.querySelectorAll('input[type=password]')].find(vis); if (!pw) return false; const form = pw.form || document; const un = form.querySelector('#userNameInput, input[type=email], input[name*=user i], input[name*=login i], input[type=text]'); if (un && vis(un)) setv(un, user); setv(pw, pass); const go = form.querySelector('#submitButton, button[type=submit], input[type=submit]') || [...form.querySelectorAll('button, input[type=button], span[role=button], a')].find((b) => /^(sign in|log ?in|submit|next)$/i.test((b.innerText || b.value || '').trim())); if (go) go.click(); else if (pw.form) pw.form.submit(); return true; },
  ASK: function (pn) { const inputs = [...document.querySelectorAll('input[type=text], input:not([type])')].filter(vis); if (!inputs.length || !/PRICE AND AVAILABILITY INQUIRY/i.test(document.body.innerText)) return ''; const near = (el) => { let n = el; for (let i = 0; i < 4 && n; i++) { n = n.parentElement; if (n && /Part Number/i.test(n.innerText || '') && (n.innerText || '').length < 400) return true; } return false; }; const box = inputs.find(near) || inputs[0]; box.focus(); setv(box, pn); const form = box.form || document; const isGo = (b) => /^submit$/i.test((b.innerText || b.value || '').trim()); const btns = [...form.querySelectorAll('button, input[type=submit], input[type=button], a')].filter(vis); const go = btns.find(isGo) || [...document.querySelectorAll('button, input[type=submit], input[type=button], a')].filter(vis).find(isGo); if (go) { go.click(); return 'clicked'; } box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true })); if (box.form) { box.form.submit(); return 'submitted'; } return 'typed'; },
  // PACCAR's second sign-in step (PASS): which page of it is showing; only on PACCAR's own https pages
  MFA: function () { if (location.protocol !== 'https:' || !/(^|\.)paccar\.(net|com)$/i.test(location.hostname)) return null; const t = document.body ? document.body.innerText : ''; if (/choose an authentication method/i.test(t)) return 'choose'; const box = codeBox(); return box && /multi-?factor|verification code|authenticator/i.test(t) ? 'code' : null; },
  MFA_CHOOSE: function () { if (location.protocol !== 'https:' || !/(^|\.)paccar\.(net|com)$/i.test(location.hostname)) return false; const els = [...document.querySelectorAll('button, a, [role=button], [onclick], li, label, div, span')].filter(vis).filter((e) => /authenticator app/i.test(e.innerText || '') && (e.innerText || '').length < 200); els.sort((a, b) => (a.innerText || '').length - (b.innerText || '').length); const e = els[0]; if (!e) return false; (e.closest('button, a, [role=button], [onclick]') || e).click(); return true; },
  MFA_CODE: function (code) { if (location.protocol !== 'https:' || !/(^|\.)paccar\.(net|com)$/i.test(location.hostname)) return false; const box = codeBox(); if (!box) return false; box.focus(); setv(box, code); const go = [...document.querySelectorAll('button, input[type=submit], input[type=button], a, [role=button]')].filter(vis).find((b) => /^(verify|submit|continue|sign in|next)$/i.test((b.innerText || b.value || '').trim())); setTimeout(() => { if (go) go.click(); else if (box.form) { if (box.form.requestSubmit) box.form.requestSubmit(); else box.form.submit(); } }, 300); return true; },
  CLICK: function (label) { const want = String(label).toLowerCase(); const b = [...document.querySelectorAll('button, input[type=button], input[type=submit], a, [role=button]')].filter(vis).find((x) => (x.innerText || x.value || '').replace(/\s+/g, ' ').trim().toLowerCase() === want); if (!b) return false; b.click(); return true; },
};
async function pcIn(fn, args) { const r = await HOST.pc.eval('(() => { ' + PCX_SET + ' return (' + fn.toString() + ')(' + (args || []).map((a) => JSON.stringify(a)).join(',') + '); })()'); return (Array.isArray(r) ? r : [r]).filter((x) => x != null); }
async function pcState() { const all = await pcIn(PCX.STATE); return { login: all.some((x) => x.login), inquiry: all.some((x) => x.inquiry), note: all.some((x) => x.note), text: all.map((x) => x.text || '').join('\n'), n: all.length }; }
const pcNap = (ms) => new Promise((r) => setTimeout(r, ms));
// One part from start to finish: sign in if the page asks (with the login saved in the app), type the number, read the answer,
// open Exception for the "use instead" note, and come back. If a step needs the user, the PACCAR browser is brought into view.
async function paccarDrive(pn, creds) {
  const pc = HOST.pc, show = (step, text) => { pc.show(true); return { ok: false, step, text: text || '' }; }, flat = (x) => String(x || '').replace(/[^a-z0-9]/gi, '').toUpperCase();
  pc.creds(creds && creds.user, creds && creds.pass);
  const info = await pc.info(); if (!info.open || !/paccar\.(net|com)/i.test(info.url || '')) { await pc.load(PACCAR_URL); await pcNap(1500); }
  let s, loginAt = 0, reloaded = false; const t0 = Date.now();
  for (;;) {
    s = await pcState();
    if (s.inquiry && !s.login) break;
    if (s.login) { if (!creds || !creds.user || !creds.pass) return show('Sign in to PACCAR on the page that opened, then press Look up in PACCAR again. Saving a PACCAR login in the app lets it sign in by itself.'); if (!loginAt) { await pcIn(PCX.LOGIN, [creds.user, creds.pass]); loginAt = Date.now(); } else if (Date.now() - loginAt > 15000) return show('PACCAR did not take the saved sign-in, or it is asking for something more. Finish signing in on the page, then try again.'); }
    else if (s.note) { await pcIn(PCX.CLICK, ['PREVIOUS']); await pcNap(1200); }
    else if (!reloaded && Date.now() - t0 > 15000 && !(await pc.info()).loading) { reloaded = true; await pc.load(PACCAR_URL); }
    if (Date.now() - t0 > 60000) return show(creds && creds.user ? 'The price and availability page did not come up. If the page shown is not signed in, check the saved PACCAR login; otherwise open price and availability on it, then try again.' : 'The price and availability page did not come up. Open it on the page shown, then press Look up in PACCAR again.');
    await pcNap(700);
  }
  if (!(await pcIn(PCX.ASK, [pn])).find(Boolean)) return show('The part number box was not found on the PACCAR page.');
  await pcNap(1200); let text = ''; const t1 = Date.now();
  for (;;) { s = await pcState(); if (!(await pc.info()).loading && s.inquiry && flat(s.text).includes(flat(pn)) && /VMRS|PDC\s+AVAILABILITY/i.test(s.text)) { text = s.text; break; } if (Date.now() - t1 > 25000 || (Date.now() - t1 > 8000 && s.inquiry && !(await pc.info()).loading)) return { ok: false, step: 'PACCAR did not show ' + pn + '. It may not know that number.', text: s.text }; await pcNap(500); }
  let note = '';
  if ((await pcIn(PCX.CLICK, ['Exception'])).some(Boolean)) {
    const t2 = Date.now(); for (;;) { await pcNap(500); s = await pcState(); if (s.note) { note = s.text; break; } if (Date.now() - t2 > 10000) break; }
    if (note) { await pcIn(PCX.CLICK, ['PREVIOUS']); const t3 = Date.now(); for (;;) { await pcNap(500); s = await pcState(); if (s.inquiry || Date.now() - t3 > 10000) break; } }
  }
  pc.show(false); return { ok: true, text, note };
}
async function paccarOne(pn) { const r = await paccarDrive(pn, await paccarCreds()); if (!r || !r.ok) return { err: (r && r.step) || 'PACCAR did not answer.' }; const got = paccarTake(r.text); if (!got) return { err: 'PACCAR answered, but not with a page the app can read.' }; if (r.note) paccarTake(r.note); return { part: DB.get(got.part.id) }; }
let _pcFor = '';
async function paccarAuto(pn) {
  if (_pcRunning) return toast('A PACCAR lookup is already running'); if (typeof ECAT_BUSY !== 'undefined' && ECAT_BUSY) return toast('ECAT is using the PACCAR window. Try again in a moment.'); _pcRunning = true; _pcFor = normPn(pn); PC_ERR = null; if (typeof renderDetail === 'function') renderDetail(); toast('Asking PACCAR for ' + pn + '\u2026');
  try {
    const a = await paccarOne(pn); if (a.err) { PC_ERR = { k: normPn(pn), msg: a.err }; return toast('PACCAR: ' + a.err); }
    const use = a.part.f.pc && a.part.f.pc.use; let b = null; if (use) { toast(pn + ' says use ' + use + '. Asking PACCAR for that\u2026'); b = await paccarOne(use); }
    const where = (p) => { const has = ((p.f.pc || {}).pdc || []).filter((e) => e.q > 0); return has.length ? has.map((e) => e.q + ' at ' + e.c).join(', ') : 'no warehouse shows stock'; };
    openRec('part', a.part.id); toast(use ? pn + ': use ' + use + (b && b.part ? ' (' + where(b.part) + ')' : '') : pn + ': ' + where(a.part));
  } catch (e) { PC_ERR = { k: normPn(pn), msg: String(e && e.message || e) }; toast('PACCAR: ' + String(e && e.message || e)); } finally { _pcRunning = false; _pcFor = ''; if (typeof renderDetail === 'function') renderDetail(); }
}
function paccarDone(got) { if (!got) return toast('That does not look like a PACCAR price and availability page'); const pc = got.part.f.pc || {}, has = (pc.pdc || []).filter((e) => e.q > 0); openRec('part', got.part.id); toast(got.part.f.pn + (pc.use ? ': use ' + pc.use : has.length ? ': ' + has.map((e) => e.q + ' at ' + e.c).join(', ') : got.r.kind === 'note' ? ': note saved' : ': no warehouse shows stock')); }
Object.assign(ACT, {
  'paccar-open': (el) => { const pn = el.dataset.pn || ''; if (pn && paccarCanAuto()) return paccarAuto(pn); if (pn) copyText(pn, pn + ' copied. Paste it into PACCAR.'); if (HOST && HOST.paccar) HOST.paccar(); else window.open(PACCAR_URL, '_blank', 'noopener'); },
  'paccar-window': async () => { if (HOST && HOST.pc) { const info = await HOST.pc.info(); if (!info.open || !/paccar\.(net|com)/i.test(info.url || '')) await HOST.pc.load(PACCAR_URL); HOST.pc.show(true); } else if (HOST && HOST.paccar) HOST.paccar(); else window.open(PACCAR_URL, '_blank', 'noopener'); },
  'paccar-login': async () => { const cur = await paccarLogin(); sheet('PACCAR login', '<div class="muted">With a login saved, Look up in PACCAR signs in by itself when PACCAR asks. Leave both empty to sign in yourself in the PACCAR window. Kept on this device only: not synced, not in backups.</div>' + field({ k: 'user', label: 'PACCAR username' }, cur.user || '') + field({ k: 'pass', label: 'Password', type: 'password' }, cur.pass || ''), { onSave: (v) => { _pcLogin = { user: (v.user || '').trim(), pass: v.pass || '' }; DISK.kvSet('paccar', _pcLogin); closeSheet(); renderMain(); toast(_pcLogin.user ? 'PACCAR login saved on this device' : 'PACCAR login cleared'); } }); },
  'paccar-ask': () => sheet('Look up in PACCAR', field({ k: 'pn', label: 'Part number' }, ''), { saveLabel: 'Look up', onSave: (v) => { const pn = (v.pn || '').trim(); if (!pn) return 'Type a part number'; closeSheet(); if (paccarCanAuto()) paccarAuto(pn); else { copyText(pn, pn + ' copied. Paste it into PACCAR.'); ACT['paccar-window'](); } } }),
  'paccar-paste': () => sheet('Paste a PACCAR page', '<div class="muted">On the PACCAR price and availability page (or its Exception page), select everything, copy it, and paste it here. On the phone you can also select the page text and share it to this app.</div>' + field({ k: 'text', label: 'Copied page', type: 'textarea' }, ''), { saveLabel: 'Read it', onSave: (v) => { const got = paccarTake(v.text); if (!got) return 'That does not look like a PACCAR price and availability page'; closeSheet(); paccarDone(got); } }),
});
TOOL.paccar = () => (paccarCanAuto()
  ? '<div class="muted">Look up in PACCAR does the whole thing: it signs in if PACCAR asks, types the number, reads the answer and the Exception note, and when PACCAR says to use another part it looks that one up too. One part at a time, when you ask.</div><div class="row-btns"><button class="btn ink" data-a="paccar-ask">Look up a part number</button><button class="btn" data-a="paccar-login">PACCAR login</button><button class="btn" data-a="paccar-window">Show the PACCAR page</button><button class="btn" data-a="paccar-paste">Paste a PACCAR page</button></div>'
  : '<div class="muted">Look a part up in PACCAR Parts yourself, then hand the page to the app: select the page text and share it to this app, or copy it and use Paste a PACCAR page. The lookup that runs by itself is in the installed phone and PC apps.</div><div class="row-btns"><button class="btn ink" data-a="paccar-window">Open PACCAR</button><button class="btn" data-a="paccar-paste">Paste a PACCAR page</button></div>') +
  '<div class="muted small">' + DB.all('part').filter((p) => p.f.pcAt).length + ' parts have a PACCAR reading. Nothing is asked of PACCAR unless you start it.</div>';
{ const g = TOOL_GROUPS[2][1], row = ['paccar', 'PACCAR lookup', 'Supersessions and which warehouses have a part, read from a PACCAR page you open', 'part', 'search']; g.push(row); TOOL_BY_ID.paccar = row; }
// text shared to the app, or read from the PC's PACCAR window: a PACCAR page is filed on its part; anything else stays a note as before
// (whoever sets the handler, before or after this runs, ends up behind the PACCAR check)
function loadPaccar() {
  if (typeof window === 'undefined' || loadPaccar.done) return; loadPaccar.done = true; let before = window.__textIn;
  const mine = (text) => { if (looksPaccar(text)) { const go = () => { if (!DB || !$('main') || $('lock')) return setTimeout(go, 400); closeSheet(); paccarDone(paccarTake(text)); }; return go(); } if (before) before(text); };
  try { Object.defineProperty(window, '__textIn', { configurable: true, get: () => mine, set: (f) => { before = f; } }); } catch (_) { window.__textIn = mine; }
}
loadPaccar();

// ---------- looking up many parts ----------
// Started by hand, one part at a time with a pause between, capped per day, and it stops by itself the moment sign-in fails or
// the page stops behaving. Parts sold most go first. A part read in the last 30 days is not asked about again.
const PCRUN = { on: false, done: 0, total: 0, stop: false, err: '', hit: 0, miss: 0, t0: 0, now: '' };
const PC_FRESH = 30 * 864e5;
function paccarQueue(scope) {
  const sold = partIndex().sold, rows = [];
  for (const p of DB.all('part')) {
    if (Store.isSample(p.id) || !p.f.pn || normPn(p.f.pn).length < 3 || (p.f.pcAt && Date.now() - num(p.f.pcAt) < PC_FRESH)) continue;
    const s = sold.get(normPn(p.f.pn)), qty = s ? s.reduce((a, x) => a + (x.qty || 0), 0) : 0, none = !!p.f.bzId && !(num(p.f.bzOn) > 0);
    if (scope === 'sold' && !s) continue; if (scope === 'out' && !none) continue;
    rows.push({ pn: p.f.pn, w: qty * 10 + (none ? 5 : 0) });
  }
  return rows.sort((a, b) => b.w - a.w || (a.pn < b.pn ? -1 : 1)).map((r) => r.pn);
}
async function paccarToday() { const d = (await DISK.kvGet('paccarDay')) || {}; return d.day === today() ? num(d.n) : 0; }
async function paccarRun(scope, cap) {
  if (_pcRunning || PCRUN.on) return toast('A PACCAR lookup is already running'); if (typeof ECAT_BUSY !== 'undefined' && ECAT_BUSY) return toast('ECAT is using the PACCAR window. Try again in a moment.');
  const used = await paccarToday(), room = Math.max(0, cap - used), list = paccarQueue(scope).slice(0, room);
  if (!room) return toast('Today\'s limit of ' + cap + ' PACCAR lookups is used up. It carries on tomorrow.'); if (!list.length) return toast('Every part in that group has a PACCAR reading from the last 30 days');
  _pcRunning = true; Object.assign(PCRUN, { on: true, done: 0, total: list.length, stop: false, err: '', hit: 0, miss: 0, t0: Date.now(), now: '' }); let bad = 0, n = used;
  const host = (on) => { try { if (HOST && HOST.background) HOST.background(on, on ? 'PACCAR lookups: ' + PCRUN.done + ' of ' + PCRUN.total : ''); } catch (_) {} }; host(true); renderMain();
  try {
    while (list.length && !PCRUN.stop) {
      const pn = list.shift(); PCRUN.now = pn; let r; try { r = await paccarOne(pn); } catch (e) { r = { err: String(e && e.message || e) }; }
      n++; DISK.kvSet('paccarDay', { day: today(), n });
      if (r.err && /did not show/i.test(r.err)) { const p = partIndex().byPn.get(normPn(pn)); if (p) DB.put('part', p.id, { pc: { miss: true }, pcAt: Date.now() }); PCRUN.miss++; bad = 0; }
      else if (r.err) { PCRUN.err = r.err; if (/sign|login|did not come up|not found on the PACCAR page/i.test(r.err) || ++bad >= 3) break; }
      else { PCRUN.hit++; bad = 0; PCRUN.err = ''; const use = r.part.f.pc && r.part.f.pc.use, up = use && partIndex().byPn.get(normPn(use)); if (use && !(up && up.f.pcAt) && !list.includes(use)) { list.unshift(use); PCRUN.total++; } }
      PCRUN.done++; if (PCRUN.done % 5 === 0) host(true); if (S.tool === 'paccar') renderMain();
      if (list.length && !PCRUN.stop) await pcNap(5000 + Math.random() * 4000);
    }
  } finally { PCRUN.on = false; _pcRunning = false; host(false); try { if (HOST && HOST.pc && !PCRUN.err) HOST.pc.show(false); } catch (_) {} renderMain(); toast(PCRUN.err ? 'PACCAR lookups stopped: ' + PCRUN.err : PCRUN.done + ' parts asked: ' + PCRUN.hit + ' read, ' + PCRUN.miss + ' PACCAR did not show'); }
}
Object.assign(ACT, {
  'paccar-many': async () => {
    const used = await paccarToday(), n = { sold: paccarQueue('sold').length, out: paccarQueue('out').length, all: paccarQueue('all').length }, cap = num(await DISK.kvGet('paccarCap')) || 300;
    const scopes = { sold: 'Parts I have sold (' + n.sold + ')', out: 'Parts with none on hand in Blaze (' + n.out + ')', all: 'Every part (' + n.all + ')' }, caps = ['100 a day', '300 a day', '600 a day', '1000 a day'];
    sheet('Look up many parts in PACCAR', '<div class="muted">One part at a time with a few seconds between, most-sold first. Parts read in the last 30 days are skipped, and it stops by itself if sign-in fails. ' + used + ' looked up so far today.</div>' +
      field({ k: 'scope', label: 'Which parts', type: 'select', options: [scopes.sold, scopes.out, scopes.all] }, scopes.sold) + field({ k: 'cap', label: 'Most in one day', type: 'select', options: caps }, caps.find((c) => parseInt(c, 10) === cap) || caps[1]) +
      '<div class="muted small">At about 12 seconds a part, 300 takes an hour. Keep the app open while it runs. What is left carries on the next time you start it.</div>', { saveLabel: 'Start', onSave: (v) => { const scope = v.scope === scopes.all ? 'all' : v.scope === scopes.out ? 'out' : 'sold', c = parseInt(v.cap, 10) || 300; DISK.kvSet('paccarCap', c); closeSheet(); paccarRun(scope, c); } });
  },
  'paccar-many-stop': () => { PCRUN.stop = true; toast('Stopping after this part'); },
});
{ const base = TOOL.paccar; TOOL.paccar = () => (paccarCanAuto() ? (PCRUN.on ? '<div class="banner">Asking PACCAR for ' + esc(PCRUN.now) + ': ' + PCRUN.done + ' of ' + PCRUN.total + ', ' + PCRUN.hit + ' read' + (PCRUN.done > 3 ? ', about ' + Math.max(1, Math.round((PCRUN.total - PCRUN.done) * ((Date.now() - PCRUN.t0) / PCRUN.done) / 60000)) + ' min left' : '') + '.<button class="btn sm" data-a="paccar-many-stop">Stop</button></div>' : '') + (PCRUN.err && !PCRUN.on ? '<div class="banner warn">' + esc(PCRUN.err) + '</div>' : '') : '') + base() + (paccarCanAuto() && !PCRUN.on ? '<div class="row-btns"><button class="btn" data-a="paccar-many">Look up many parts</button></div>' : ''); }
