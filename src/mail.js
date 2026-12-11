// ===== mail.js — invoices and quotes that arrive by email: Gmail is read (never changed), attachments named KP… or Quote… are fetched and handed to the PDF reader =====
// The sign-in is a Gmail address and an app password, kept on this device only. The mailbox is opened read-only and messages are only ever peeked at.
// The dealership's system names them Parts_Invoice_KP176161.pdf and Parts_Invoice_QUOTATION.pdf; a plain KP… or Quote… name counts too.
const MAIL_BATCH = 25;
const MAIL_RE = /^(parts[ _-]*invoice|kp[ _-]?\d|quot)|(^|[^a-z0-9])(kp\d{4,}|quotation)(?![a-z])/i, MAIL_V = 4;   // MAIL_V goes up when the rule changes, so mail already looked at is looked at again
let MAIL = { user: '', pass: '', auto: true }, MAIL_ST = { last: 0, seen: {}, wait: [], at: 0, err: '', v: 0 }, _mailBusy = false;
const mailReady = () => !!(MAIL.user && MAIL.pass && typeof HOST !== 'undefined' && HOST && HOST.imap);
const mailKey = (w) => w.id + '|' + w.name;

// ---------- reading what an IMAP server says ----------
function b64ToLatin1(s) { let c = String(s || '').replace(/[^A-Za-z0-9+\/]/g, ''); if (c.length % 4 === 1) c = c.slice(0, -1); while (c.length % 4) c += '='; if (!c) return ''; try { return atob(c); } catch (e) { return ''; } }
function qpToLatin1(s, header) { let t = String(s || ''); t = header ? t.replace(/_/g, ' ') : t.replace(/=\r?\n/g, ''); return t.replace(/=([0-9A-Fa-f]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16))); }
const latin1Bytes = (s) => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
function mailWords(s) {      // =?utf-8?B?…?= and =?utf-8?Q?…?= in a file name
  let t = String(s == null ? '' : s).replace(/(\?=)\s+(=\?)/g, '$1$2');
  t = t.replace(/=\?([^?\s]+)\?([bBqQ])\?([^?]*)\?=/g, (m, cs, enc, body) => { const bytes = latin1Bytes(/b/i.test(enc) ? b64ToLatin1(body) : qpToLatin1(body, true)); try { return new TextDecoder(cs.split('*')[0].toLowerCase()).decode(bytes); } catch (e) { try { return new TextDecoder('utf-8').decode(bytes); } catch (e2) { return body; } } });
  return t.replace(/\s+/g, ' ').trim();
}
// parseImap(raw) -> { status, text, data: [ [token, ...], ... ] }. Atoms and strings are strings, NIL is null, ( ... ) is an array.
function parseImap(raw) {
  let pos = 0; const n = raw.length, data = []; let status = null, text = '';
  const lineEnd = (from) => { const e = raw.indexOf('\r\n', from); return e < 0 ? n : e; };
  function readList() { const out = []; while (pos < n) { const c = raw[pos]; if (c === ' ') { pos++; continue; } if (c === ')') { pos++; return out; } if (c === '\r') return out; out.push(readToken()); } return out; }
  function readToken() {
    const c = raw[pos];
    if (c === '(') { pos++; return readList(); }
    if (c === '"') { pos++; let s = ''; while (pos < n && raw[pos] !== '"') { if (raw[pos] === '\\' && pos + 1 < n) pos++; s += raw[pos++]; } pos++; return s; }
    if (c === '{') { const close = raw.indexOf('}', pos), len = parseInt(raw.slice(pos + 1, close), 10); if (close > 0 && raw.substr(close + 1, 2) === '\r\n' && len >= 0) { pos = close + 3; const lit = raw.substr(pos, len); pos += len; return lit; } }
    const start = pos;
    while (pos < n) { const ch = raw[pos]; if (ch === '[') { const e = raw.indexOf(']', pos), le = lineEnd(pos); if (e < 0 || e > le) { pos = le; break; } pos = e + 1; continue; } if (ch === ' ' || ch === '(' || ch === ')' || ch === '\r') break; pos++; }
    const atom = raw.slice(start, pos); if (pos === start) { pos++; return ''; }
    return atom === 'NIL' ? null : atom;
  }
  while (pos < n) {
    const le = lineEnd(pos), head = raw.slice(pos, Math.min(le, pos + 40)), m = /^(A\d+|\*) (OK|NO|BAD|BYE|PREAUTH)\b ?/.exec(head);
    if (m) { if (m[1] !== '*') { status = m[2]; text = raw.slice(pos + m[0].length, le); } pos = le + 2; continue; }
    if (raw[pos] === '*' && raw[pos + 1] === ' ') pos += 2; else if (raw[pos] === '+') { pos = le + 2; continue; }
    const toks = [];
    while (pos < n) { if (raw[pos] === ' ') { pos++; continue; } if (raw[pos] === '\r') { pos += 2; break; } if (raw[pos] === ')') { pos++; continue; } toks.push(readToken()); }
    if (toks.length) data.push(toks);
  }
  return { status, text, data };
}
function imapFetch(toks) { if (!toks || toks.length < 3 || String(toks[1]).toUpperCase() !== 'FETCH' || !Array.isArray(toks[2])) return null; const list = toks[2], o = {}; for (let i = 0; i + 1 < list.length; i += 2) o[String(list[i]).toUpperCase().replace(/<\d+>$/, '')] = list[i + 1]; return o; }
const imapQuote = (s) => '"' + String(s).replace(/[\\"]/g, '\\$&') + '"';
const imapParams = (list) => { const o = {}; if (Array.isArray(list)) for (let i = 0; i + 1 < list.length; i += 2) o[String(list[i]).toLowerCase().replace(/\*$/, '')] = String(list[i + 1] == null ? '' : list[i + 1]); return o; };
// every part of a message that is a file with a name: [{ section, name, encoding, size }]
function mailParts(bs) {
  const out = [];
  (function walk(node, path) {
    if (!Array.isArray(node) || !node.length) return;
    if (Array.isArray(node[0])) { let i = 0; while (i < node.length && Array.isArray(node[i])) { walk(node[i], path ? path + '.' + (i + 1) : String(i + 1)); i++; } return; }
    const p = imapParams(node[2]); let dp = {};
    for (let k = 7; k < node.length; k++) { const x = node[k]; if (Array.isArray(x) && typeof x[0] === 'string' && /^(attachment|inline)$/i.test(x[0])) { dp = imapParams(x[1]); break; } }
    let name = dp.filename || p.name || ''; name = /^[^']*'[^']*'/.test(name) ? (() => { try { return decodeURIComponent(name.replace(/^[^']*'[^']*'/, '')); } catch (e) { return name; } })() : mailWords(name);
    if (name) out.push({ section: path || '1', name, encoding: String(node[5] || '').toUpperCase(), size: parseInt(node[6], 10) || 0 });
  })(bs, '');
  return out;
}
const mailWanted = (name) => MAIL_RE.test(String(name || '').trim()) && /\.pdf$/i.test(String(name || '').trim());
// An invoice whose number the app already holds is not offered. Quotes all carry the same file name, so a look back only takes those from the last two weeks.
const mailKp = (name) => { const m = /kp\d{4,}/i.exec(String(name || '')); return m ? m[0].toUpperCase() : ''; };
const mailHave = () => { const have = new Set(); try { for (const i of DB.all('invoice')) if (i.f.number) have.add(String(i.f.number).toUpperCase()); } catch (_) {} return have; };
const mailOld = (w) => { if (mailKp(w.name)) return false; const t = Date.parse(String(w.date || '').replace(/^(\d{1,2})-(\w{3})-(\d{4})/, '$1 $2 $3')); return t > 0 && Date.now() - t > 14 * 864e5; };
function mailPrune() { const have = mailHave(), n = MAIL_ST.wait.length; MAIL_ST.wait = MAIL_ST.wait.filter((w) => { const gone = have.has(mailKp(w.name)) || mailOld(w); if (gone) MAIL_ST.seen[mailKey(w)] = 1; return !gone; }); return n - MAIL_ST.wait.length; }
const mailLabel = (name) => { const n = String(name || '').replace(/\.pdf$/i, '').replace(/^parts[ _-]*invoice[ _-]*/i, '').replace(/_/g, ' ').trim(); return /^quotation$/i.test(n) ? 'a quote' : n || 'a document'; };

// ---------- Gmail, read-only ----------
async function mailOpen() {
  const w = HOST.imap; await w.open();
  const run = async (line) => { const r = parseImap(await w.exec(line)); if (!r.status) throw new Error('The connection to Gmail dropped.'); if (r.status !== 'OK') { const e = new Error(r.text || 'Gmail refused the request.'); e.imap = r.status; throw e; } return r; };
  try { await run('LOGIN ' + imapQuote(MAIL.user) + ' ' + imapQuote(MAIL.pass.replace(/\s+/g, ''))); }
  catch (e) { try { w.close(); } catch (_) {} if (e.imap) throw new Error('Gmail did not accept that address and app password. An app password is 16 letters made in your Google account, not your usual password.'); throw e; }
  // All Mail holds everything whatever label or tab it sits under; its name depends on the account's language, so it is found by its mark
  let box = 'INBOX'; const l = await run('LIST "" "*"'); for (const t of l.data) if (String(t[0]).toUpperCase() === 'LIST' && Array.isArray(t[1]) && t[1].some((a) => /^\\all$/i.test(String(a))) && t.length >= 4) box = String(t[3]);
  await run('EXAMINE ' + imapQuote(box));                    // EXAMINE, not SELECT: nothing in the mailbox can be changed from here
  return { run, close: () => { try { w.close(); } catch (_) {} } };
}
// Looks for new matching attachments and lists them as waiting. Nothing is downloaded or filed here.
async function mailCheck(quiet, back) {   // back: go over this many days again whatever was looked at before (a look you ask for does; the half-hourly one only takes what is new)
  if (!mailReady()) { if (!quiet) toast('Email is not set up yet'); return 0; } if (_mailBusy) return 0; _mailBusy = true; if (!quiet && typeof job === 'function') job('mail', 'Checking email');
  let g = null;
  try {
    g = await mailOpen();
    if (!MAIL_ST.last) back = Math.max(back || 0, 45); const from = back ? 0 : MAIL_ST.last;
    const q = 'X-GM-RAW ' + imapQuote('has:attachment filename:pdf' + (back ? ' newer_than:' + back + 'd' : ''))   // every PDF; the names are checked here, since Gmail's own name search does not reliably match the start of a name;
    const r = await g.run('UID SEARCH ' + (from ? 'UID ' + (from + 1) + ':* ' : '') + q), uids = [];
    for (const t of r.data) if (String(t[0]).toUpperCase() === 'SEARCH') for (let i = 1; i < t.length; i++) { const u = parseInt(t[i], 10); if (u > from) uids.push(u); }
    uids.sort((a, b) => a - b); let found = 0; const have = mailHave(), tally = { docs: 0, have: 0, passed: 0, old: 0 };
    for (let i = 0; i < uids.length; i += 40) {
      const f = await g.run('UID FETCH ' + uids.slice(i, i + 40).join(',') + ' (UID X-GM-MSGID INTERNALDATE BODYSTRUCTURE)');
      for (const t of f.data) { const m = imapFetch(t); if (!m || !m.UID) continue; const uid = parseInt(m.UID, 10), id = String(m['X-GM-MSGID'] || uid);
        for (const p of mailParts(m.BODYSTRUCTURE)) { if (!mailWanted(p.name) || p.size > 20 * 1024 * 1024) continue; const w = { uid, id, section: p.section, name: p.name, encoding: p.encoding, size: p.size, date: String(m.INTERNALDATE || '') }; tally.docs++; if (MAIL_ST.wait.some((x) => mailKey(x) === mailKey(w))) continue; if (have.has(mailKp(w.name))) { tally.have++; continue; } if (MAIL_ST.seen[mailKey(w)]) { tally.passed++; continue; } if (mailOld(w)) { tally.old++; continue; } MAIL_ST.wait.push(w); found++; } }
    }
    if (uids.length) MAIL_ST.last = Math.max(MAIL_ST.last, uids[uids.length - 1]); mailPrune();
    MAIL_ST.at = Date.now(); MAIL_ST.err = '';
    MAIL_ST.wait.sort((a, b) => a.uid - b.uid); mailSave(); if (typeof render === 'function') render();
    // when nothing turns up, say what was looked at, so it is plain why
    const why = [tally.have ? tally.have + ' already in the app' : '', tally.passed ? tally.passed + ' filed or passed on before' : '', tally.old ? tally.old + (tally.old === 1 ? ' quote' : ' quotes') + ' over two weeks old' : ''].filter(Boolean).join(', ');
    if (!quiet || found) toast(found ? found + (found === 1 ? ' new document' : ' new documents') + ' from email' : MAIL_ST.wait.length ? 'Nothing more in email. ' + MAIL_ST.wait.length + ' still waiting above' : 'No new invoices or quotes in email. ' + (tally.docs ? 'Looked at ' + tally.docs + (back ? ' from the last ' + back + ' days' : ' new') + (why ? ': ' + why : '') + '.' : back ? 'Gmail has no invoice or quote PDFs from the last ' + back + ' days.' : 'Nothing has arrived since the last look.'));
    return found;
  } catch (e) { MAIL_ST.err = String(e && e.message || e); MAIL_ST.at = Date.now(); mailSave(); if (!quiet) toast('Email: ' + MAIL_ST.err); if (typeof render === 'function') render(); return 0; }
  finally { if (g) g.close(); _mailBusy = false; if (typeof job === 'function') job('mail'); }
}
// Downloads what is waiting, a piece at a time, and opens the same review the PDF import uses.
async function mailReview() {
  if (!MAIL_ST.wait.length) return toast('Nothing from email is waiting'); if (_mailBusy) return toast('Email is busy, try again in a moment'); _mailBusy = true; let g = null;
  try {
    mailPrune(); if (!MAIL_ST.wait.length) { mailSave(); if (typeof render === 'function') render(); return toast('Everything from email is already in the app'); }
    g = await mailOpen(); const files = [], notPdf = [], CH = 600000, batch = MAIL_ST.wait.slice().sort((a, b) => num(a.tried) - num(b.tried) || b.uid - a.uid).slice(0, MAIL_BATCH);   // the newest first, a sitting at a time; ones already looked at and left go to the back
    for (let k = 0; k < batch.length; k++) { const w = batch[k]; if (typeof job === 'function') job('mail', 'Fetching ' + mailLabel(w.name) + ', ' + (k + 1) + ' of ' + batch.length);
      let body = ''; for (let off = 0; off < Math.max(1, w.size); off += CH) { const f = await g.run('UID FETCH ' + w.uid + ' (BODY.PEEK[' + w.section + ']<' + off + '.' + CH + '>)'); let got = null; for (const t of f.data) { const m = imapFetch(t); if (m) for (const key in m) if (key.indexOf('BODY[') === 0) got = m[key]; } if (typeof got !== 'string' || !got.length) break; body += got; if (got.length < CH) break; }
      const bin = w.encoding === 'BASE64' ? b64ToLatin1(body) : w.encoding === 'QUOTED-PRINTABLE' ? qpToLatin1(body) : body;
      if (bin.slice(0, 5) === '%PDF-') { files.push({ name: w.name, buf: latin1Bytes(bin).buffer, mail: mailKey(w) }); w.tried = num(w.tried) + 1; } else if (body.length > 20) notPdf.push(w); else w.tried = num(w.tried) + 1;   // nothing came back at all: that is a failed fetch, so it stays waiting for another try   // not a PDF after all: do not offer it again
    }
    for (const w of notPdf) MAIL_ST.seen[mailKey(w)] = 1; MAIL_ST.wait = MAIL_ST.wait.filter((w) => !notPdf.includes(w)); mailSave();   // a document only leaves the list once it is filed, is found already in the app, or you say Not these
    if (typeof job === 'function') job('mail'); if (typeof render === 'function') render();
    if (!files.length) return toast(notPdf.length ? 'Those attachments were not PDFs' : 'Gmail did not hand those over this time. Try Review again.');
    await importPdfs(files);
  } catch (e) { toast('Email: ' + String(e && e.message || e)); }
  finally { if (g) g.close(); _mailBusy = false; if (typeof job === 'function') job('mail'); }
}
// When the rule for which attachments count has changed since this device last looked, go back over the last 45 days. What was already reviewed stays reviewed.
// On a rule change invoices are judged afresh by whether the app holds the number; quotes already dealt with stay dealt with.
function mailRule() { if (MAIL_ST.v !== MAIL_V) { MAIL_ST.v = MAIL_V; MAIL_ST.last = 0; MAIL_ST.at = 0; for (const k in MAIL_ST.seen) if (mailKp(k)) delete MAIL_ST.seen[k]; return true; } return false; }
// called by the PDF review: these came from email and are now filed (or were found already in the app)
function mailFiled(keys) { if (!keys || !keys.length) return; for (const k of keys) MAIL_ST.seen[k] = 1; MAIL_ST.wait = MAIL_ST.wait.filter((w) => !MAIL_ST.seen[mailKey(w)]); mailPrune(); mailSave(); }
function mailSave() { const keys = Object.keys(MAIL_ST.seen); if (keys.length > 4000) { const keep = {}; for (const k of keys.slice(-3000)) keep[k] = 1; MAIL_ST.seen = keep; } if (typeof DISK !== 'undefined' && DISK) DISK.kvSet('mailState', MAIL_ST); }
async function loadMail() {
  try { const m = DISK && await DISK.kvGet('mail'); if (m && typeof m === 'object') MAIL = Object.assign(MAIL, m); const s = DISK && await DISK.kvGet('mailState'); if (s && typeof s === 'object') MAIL_ST = Object.assign(MAIL_ST, s, { wait: Array.isArray(s.wait) ? s.wait : [], seen: s.seen && typeof s.seen === 'object' ? s.seen : {} }); } catch (_) {}
  mailRule(); if (mailPrune()) mailSave();   // the rule for which attachments count has changed: go back over the last 45 days (what was already reviewed stays reviewed)
  if (typeof document === 'undefined') return;
  // looked at when the app opens and every half hour while it stays open; a look only lists what is new
  const tick = () => { if (mailReady() && MAIL.auto !== false && Date.now() - num(MAIL_ST.at) > 25 * 60000) mailCheck(true); };
  setTimeout(tick, 8000); setInterval(tick, 5 * 60000);
}
// the line on Today and Invoices when something from email is waiting
function mailBanner() { const n = MAIL_ST.wait.length; if (!n) return ''; const inv = MAIL_ST.wait.filter((w) => mailKp(w.name)).length, q = n - inv, parts = [inv ? inv + (inv === 1 ? ' invoice' : ' invoices') : '', q ? q + (q === 1 ? ' quote' : ' quotes') : ''].filter(Boolean).join(' and ');
  return '<div class="banner mailb"><span class="grow">From email: ' + parts + ' not in the app yet' + (n > MAIL_BATCH ? '. Review takes the newest ' + MAIL_BATCH + ' at a time.' : '') + '</span><button class="btn sm" data-a="mail-review">Review</button><button class="btn sm quiet" data-a="mail-skip">Not these</button></div>'; }
function mailSettings() {
  const can = typeof HOST !== 'undefined' && HOST && HOST.imap;
  if (!can) return '<div class="muted">Email works in the installed phone and PC apps.</div>';
  return '<div class="muted small">Reads your Gmail for the dealership\u2019s invoice and quote PDFs (Parts_Invoice_KP\u2026 and Parts_Invoice_QUOTATION) and lists them here for you to file. It only reads: no email is ever moved, marked, deleted or sent. Use an app password from your Google account (Security, 2-Step Verification, App passwords), not your usual password. Kept on this device only: not synced, not in backups.</div>' +
    '<label class="field"><span>Gmail address</span><input class="inp" id="mail-user" value="' + esc(MAIL.user) + '" placeholder="you@gmail.com" autocomplete="off" autocapitalize="none" inputmode="email"></label><label class="field"><span>App password</span><input class="inp" id="mail-pass" type="password" value="' + esc(MAIL.pass) + '" autocomplete="off"></label>' +
    '<label class="bar" style="flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" style="flex:none;margin-top:3px" data-c="mail-auto"' + (MAIL.auto !== false ? ' checked' : '') + '><span>Look by itself when the app opens and every half hour</span></label>' +
    '<div class="row-btns"><button class="btn ink" data-a="mail-save">' + (MAIL.user && MAIL.pass ? 'Save and check now' : 'Turn on') + '</button>' + (MAIL.user && MAIL.pass ? '<button class="btn" data-a="mail-again">Look back 45 days, passed-on ones too</button>' : '') + (MAIL.user || MAIL.pass ? '<button class="btn" data-a="mail-off">Turn off on this device</button>' : '') + '</div>' +
    '<div class="muted small">' + esc(MAIL_ST.err ? 'Last try failed: ' + MAIL_ST.err : MAIL_ST.at ? 'Last checked ' + ago(MAIL_ST.at) + '. ' + MAIL_ST.wait.length + ' waiting.' : 'Not checked yet.') + '</div>';
}
if (typeof ACT !== 'undefined') Object.assign(ACT, {
  'mail-save': async () => { const u = ($('mail-user') || {}).value || '', p = ($('mail-pass') || {}).value || ''; if (!/^\S+@\S+\.\S+$/.test(u.trim())) return toast('Type your Gmail address'); if (p.replace(/\s+/g, '').length < 8) return toast('Paste the app password from your Google account'); MAIL.user = u.trim(); MAIL.pass = p.trim(); await DISK.kvSet('mail', MAIL); MAIL_ST.err = ''; await mailCheck(false, 14); },
  'mail-off': async () => { MAIL = { user: '', pass: '', auto: true }; MAIL_ST = { last: 0, seen: {}, wait: [], at: 0, err: '', v: MAIL_V }; await DISK.kvSet('mail', MAIL); mailSave(); render(); toast('Email turned off on this device'); },
  'mail-check': () => mailCheck(false, 14),
  'mail-again': () => { MAIL_ST.seen = {}; mailCheck(false, 45); },   // also brings back anything passed on before
  'mail-review': () => mailReview(),
  'mail-skip': () => { const n = MAIL_ST.wait.length; for (const w of MAIL_ST.wait) MAIL_ST.seen[mailKey(w)] = 1; MAIL_ST.wait = []; mailSave(); render(); toast(n + (n === 1 ? ' left' : ' left') + ' in your email, not brought in'); },
});
if (typeof CHANGE !== 'undefined') CHANGE['mail-auto'] = (el) => { MAIL.auto = !!el.checked; DISK.kvSet('mail', MAIL); };
