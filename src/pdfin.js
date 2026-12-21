// ===== pdfin.js — reading dealer invoice PDFs and filing them =====
// Three steps: PDF -> lines of text, text -> invoice (the same rules as the original app's
// reader, so the same invoices parse the same way), invoice -> a plan you check before it is filed.

// ---------- text -> invoice ----------
const PI_MONEY = /^-?[\d,]+\.\d{2}-?$/, PI_INT = /^-?\d+$/, PI_DATE = /\b(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/;
const PI_INV = /Invoice\s*#\s*:?\s*([A-Z]{1,3}\d{5,})/, PI_INV2 = /\b(KP\d{6})\b/;
const PI_QNO = /(?:QUOTE\s*(?:NUMBER|NO\.?|#)\s*[-:#]?\s*|QUOTATION\s*(?:#|NO\.?)\s*[-:]?\s*)([A-Z0-9][A-Z0-9-]{2,})/i;
const PI_EXP = /(?:EXPIRATION\s*DATE|EXPIRES?(?:\s*ON)?|VALID\s*(?:UNTIL|THRU|THROUGH)|GOOD\s*THRU)\s*[-:]?\s*(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/i;
const PI_TAXID = /^(\d{10}-\d{3}|\d{2}-\d{7})$/;
const PI_BOILER = ['return policy', 'restock', 'market fluctuations', 'supplier costs', 'prices listed', 'thank you', 'merchandise', 'merchandisability', 'disclaimer', 'received by', 'print name'];
function piMoney(s) { s = String(s).replace(/,/g, ''); const neg = s.endsWith('-'); if (neg) s = s.slice(0, -1); const v = parseFloat(s); return neg ? -v : v; }
function piIso(d) { const m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/.exec(d || ''); if (!m) return ''; let y = +m[3]; if (y < 100) y += 2000; return y + '-' + pad2(+m[1]) + '-' + pad2(+m[2]); }

function piHeader(text) {
  const lines = text.replace(/\r/g, '').split('\n'), h = { invoice: '', quoteNo: '', customer: '', acct: '', po: '', date: '', expiry: '', quote: false, credit: false, creditOf: '' };
  for (const raw of lines) { const m = PI_INV.exec(raw); if (m) { h.invoice = m[1]; break; } }
  if (!h.invoice) { const m = PI_INV2.exec(text); if (m) h.invoice = m[1]; }
  const mq = PI_QNO.exec(text); if (mq) h.quoteNo = mq[1];
  if (text.toUpperCase().includes('QUOTATION') || (h.quoteNo && !h.invoice)) h.quote = true;   // an invoice made from a quote names the quote it came from: that alone does not make it a quote
  for (const raw of lines) { const t = raw.trim().toUpperCase(); if (t.startsWith('CREDIT ON INVOICE') || t.includes('CREDIT MEMO')) { h.credit = true; const o = /CREDIT ON INVOICE\s*#?\s*([A-Z]{0,3}\d{4,})/.exec(t); if (o && !h.creditOf) h.creditOf = o[1]; } }
  const me = PI_EXP.exec(text); if (me) h.expiry = me[1];
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i], trim = raw.trim();
    if (!h.customer && trim.startsWith('Sold To:')) {
      let c = trim.slice(8).replace(/\s{3,}Ship To:.*$/, '').replace('Ship To:', '').trim();
      if (!c) for (let j = i + 1; j < Math.min(lines.length, i + 6); j++) { const t = lines[j].trim(); if (t) { c = t.split(/\s{3,}/)[0].trim(); break; } }
      c = c.replace(/\s+/g, ' ');
      const p = c.split(' ');     // "ACME TRUCKING ACME TRUCKING" when sold-to and ship-to ran together
      if (p.length % 2 === 0 && p.length && p.slice(0, p.length / 2).join(' ') === p.slice(p.length / 2).join(' ')) c = p.slice(0, p.length / 2).join(' ');
      h.customer = c;
    }
    if (!h.acct && trim.startsWith('Customer Acct Number')) for (let j = i + 1; j < Math.min(lines.length, i + 3); j++) { const t = lines[j].trim(); if (t) { h.acct = t.split(/\s+/)[0]; break; } }
    if (!h.po && raw.includes('Customer Order Number')) {
      const col = raw.indexOf('Customer Order Number'), end = col + 47;
      for (let j = i + 1; j < Math.min(lines.length, i + 3); j++) {
        const ln = lines[j]; if (!ln.trim()) continue;
        for (const tm of ln.matchAll(/\S+/g)) {
          if (col - 2 > tm.index || tm.index > end) continue;
          const tok = tm[0];
          if (PI_TAXID.test(tok) || /^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}$/.test(tok) || ['LOC', 'PART', 'DESCRIPTION', 'ORD', 'SHIP', 'UNIT', 'EXTENSION', 'DATE', 'PAGE'].includes(tok.toUpperCase())) continue;
          h.po = tok; break;
        }
        break;
      }
    }
  }
  for (const raw of lines.slice(0, 60)) { if (raw.toUpperCase().includes('EXPIR')) continue; const m = PI_DATE.exec(raw); if (m) { h.date = m[1]; break; } }
  return h;
}
function piLines(text) {
  const out = []; let inZone = false; const hasDigit = (s) => /\d/.test(s);
  const isLoc = (t) => t.length <= 6 && !t.includes('-') && hasDigit(t) && /[A-Za-z]/.test(t) && /^[A-Z0-9]+$/.test(t);
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const trim = raw.trim();
    if (!inZone) { if (trim.startsWith('LOC') && trim.includes('Part #')) inZone = true; continue; }
    if (!trim) continue;
    if (trim.startsWith('Sub Total')) break;
    if (trim.startsWith('QUOTE NUMBER') || trim.startsWith('EXPIRATION DATE')) continue;
    const t = trim.split(/\s+/), n = t.length; let line = null;
    if (n >= 5 && PI_INT.test(t[n - 4]) && PI_INT.test(t[n - 3]) && PI_MONEY.test(t[n - 2]) && PI_MONEY.test(t[n - 1])) {
      const head = t.slice(0, -4); let loc, part, desc;
      if (head.length >= 2 && isLoc(head[0]) && hasDigit(head[1])) { loc = head[0]; part = head[1]; desc = head.slice(2); }
      else if (hasDigit(head[0])) { loc = ''; part = head[0]; desc = head.slice(1); }
      else if (head.length >= 2 && hasDigit(head[1])) { loc = head[0]; part = head[1]; desc = head.slice(2); }
      else { loc = ''; part = head[0]; desc = head.slice(1); }
      line = { loc, part, desc: desc.join(' '), ord: parseInt(t[n - 4], 10), ship: parseInt(t[n - 3], 10), unit: piMoney(t[n - 2]), ext: piMoney(t[n - 1]) };
    }
    if (line) { line.core = /\bCORE\b|DCORE/.test((line.desc + ' ' + line.part + ' ' + line.loc).toUpperCase()); out.push(line); }
    else if (out.length) {          // a description that wrapped onto the next line, but never the footer small print
      const flat = trim.replace(/\s+/g, ' '), low = flat.toLowerCase();
      if (flat.length < 60 && !flat.startsWith('**') && !PI_BOILER.some((b) => low.includes(b)) && !/^\d{1,2}:\d{2}[AP]M/.test(flat) && !/^Page \d+/.test(flat) && !(t.length === 1 && /^[\d.,]+$/.test(t[0]))) { const last = out[out.length - 1]; last.desc = (last.desc + ' ' + flat).trim(); }
    }
  }
  return out;
}
function piTotals(text) {
  const r = {};
  for (const raw of text.replace(/\r/g, '').split('\n')) for (const [label, key] of [['Sub Total', 'subTotal'], ['Freight', 'freight'], ['Sales Tax', 'tax'], ['Please Pay', 'pleasePay']]) {
    if (key in r || !raw.includes(label)) continue;
    const m = /(-?[\d,]+\.\d{2}-?)/.exec(raw.split(label)[1] || ''); if (m) r[key] = piMoney(m[1]);
  }
  return r;
}
// A stamp printed across the page (CASH, PAID, COPY) comes out of the PDF as its letters over and over: "CCCC AAA SSSSS HH HH".
// Three or more such pieces in a row are the stamp, never part of a description; "GASKET SS" or "AAA" by itself is left alone.
function unstamp(text) {
  return String(text || '').replace(/(?:(?<![^\s])([A-Za-z])\1*(?![^\s])[^\S\n]*){3,}/g, (run) => /([A-Za-z])\1/.test(run) ? run.replace(/\S/g, ' ') : run);
}
const barePn = (pn) => String(pn || '').trim().replace(/[#*]+$/, '');
// the open core a returned one settles: the same part number first (oldest first), else one of the same value
function coreForReturn(company, l) {
  const open = coresOwed(company).slice().sort((a, b) => String(a.f.opened || '').localeCompare(String(b.f.opened || ''))), k = normPn(barePn(l.pn));
  return open.find((c) => k && normPn(barePn(c.f.pn)) === k) || open.find((c) => Math.abs(num(c.f.amount) + num(l.total)) < 0.005) || null;
}
function parseInvoiceText(text) {
  text = unstamp(text);
  const h = piHeader(text), lines = piLines(text), t = piTotals(text);
  return Object.assign({ kind: h.quote ? 'QUOTE' : h.credit ? 'CREDIT' : 'INVOICE', number: h.quote ? h.quoteNo : h.invoice, invoice: h.invoice, customer: h.customer, acct: h.acct, po: h.po, creditOf: h.credit ? h.creditOf : '', date: piIso(h.date), expiry: piIso(h.expiry), lines }, t);
}

// ---------- PDF -> lines of text ----------
// Text pieces are grouped into rows by height on the page, then laid out left to right by
// position, so columns that are far apart on paper stay far apart in the text.
// wide: where two pieces sit clearly apart on the page (separate boxes of a table), keep at least two spaces between them even when the text before ran long
function layoutText(items, tol, wide) {
  tol = tol || 2;
  const its = items.filter((i) => i.s && i.s.trim()).sort((a, b) => Math.abs(b.y - a.y) > tol ? b.y - a.y : a.x - b.x);
  const ws = its.filter((i) => i.w > 0 && i.s.length > 1).map((i) => i.w / i.s.length).sort((a, b) => a - b), cw = ws.length ? ws[ws.length >> 1] : 5;
  const rows = []; let cur = null, y = 0;
  for (const it of its) { if (!cur || Math.abs(it.y - y) > tol) { cur = []; rows.push(cur); y = it.y; } cur.push(it); }
  for (const r of rows) r.sort((a, b) => a.x - b.x);
  return rows.map((r) => { let s = ''; let pv = null; for (const it of r) { const col = Math.round(it.x / cw), far = wide && pv && pv.w > 0 && it.x - (pv.x + pv.w) > cw * 1.5; pv = it; s += s ? ' '.repeat(Math.max(far ? 2 : 1, col - s.length)) : ' '.repeat(Math.max(0, col)); s += it.s.replace(/\s+$/, ''); } return s.replace(/\s+$/, ''); }).join('\n');
}
const PDFLIB = '__PDFLIB__';
let _pdfLib = null, PDF_FILES = [];
// the PDF itself, drawn beside the lines read from it, so a doubtful number can be checked without opening another program (PC)
async function pdfShow(name) { const f = PDF_FILES.find((x) => x.name === name); if (!f) return toast('That PDF is no longer in memory'); let v = $('pdfview'); if (!v) { v = document.createElement('div'); v.id = 'pdfview'; document.body.appendChild(v); } v.hidden = false; v.innerHTML = '<div class="bar"><b class="grow">' + esc(name) + '</b><button class="btn sm" data-a="pdf-hide">Close</button></div><div class="pages"><div class="muted">Drawing the page</div></div>';
  try { const lib = await pdfLib(), doc = await lib.getDocument({ data: new Uint8Array(f.buf.slice(0)) }).promise, box = v.querySelector('.pages'); box.innerHTML = ''; for (let p = 1; p <= Math.min(doc.numPages, 4); p++) { const page = await doc.getPage(p), w = Math.max(480, box.clientWidth - 8), vp0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: w / vp0.width * (window.devicePixelRatio > 1 ? 1.5 : 1.25) }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; c.style.width = '100%'; box.appendChild(c); await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; } } catch (e) { v.querySelector('.pages').innerHTML = '<div class="muted">This PDF could not be drawn here.</div>'; } }
function pdfLib() {
  if (_pdfLib) return _pdfLib;
  const add = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('The PDF reader could not be loaded' + (PDFLIB.startsWith('http') ? '. It needs a connection the first time.' : '.'))); document.head.appendChild(s); });
  // the reader's second half is loaded onto the page too, so it runs right here and needs no background worker
  _pdfLib = add(PDFLIB + 'pdf.min.js').then(() => add(PDFLIB + 'pdf.worker.min.js')).then(() => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFLIB + 'pdf.worker.min.js'; return window.pdfjsLib; });
  _pdfLib.catch(() => { _pdfLib = null; });
  return _pdfLib;
}
async function pdfToText(buf, wide) {
  const lib = await pdfLib(), doc = await lib.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise, pages = [];
  for (let p = 1; p <= doc.numPages; p++) { const tc = await (await doc.getPage(p)).getTextContent(); pages.push(layoutText(tc.items.filter((i) => i.str !== undefined).map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width || 0 })), 0, wide)); }
  return pages.join('\n');
}

// ---------- invoice -> plan ----------
const piName = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\b(inc|llc|co|corp|ltd)\b/g, ' ').replace(/\s+/g, ' ').trim();
// Words that say nothing about which customer it is: two companies sharing one of these is no match.
const PI_PLAIN = new Set('truck trucks trucking transport transportation freight express logistics lines line services service company enterprises enterprise group holdings repair repairs fleet fleets leasing sales supply equipment diesel motor motors farms farm the and of'.split(' '));
const piWords = (s) => piName(s).split(' ').filter((w) => w.length >= 3 && !PI_PLAIN.has(w));
// the name on the PDF fits this customer: the same name, a name you pointed at them before, or a telling word in common
function piFits(c, want) {
  if (!want) return true; const names = [c.f.name].concat(c.f.pdfNames || []);
  if (names.some((n) => piName(n) === want)) return true;
  const w = new Set(piWords(want)); return names.some((n) => piWords(n).some((x) => w.has(x)));
}
function matchCustomer(p) {
  const all = DB.all('company'), want = piName(p.customer);
  const one = (list) => (list.length === 1 ? list[0] : null);
  // The account number counts only when one customer has it and the name on the PDF fits them. A number read
  // wrongly (the same on every PDF) can then no longer pull every invoice to one customer.
  if (p.acct) { const a = p.acct.toUpperCase(), hit = one(all.filter((c) => String(c.f.account || '').trim().toUpperCase() === a)); if (hit && piFits(hit, want)) return hit; }
  if (!want) return null;
  const exact = one(all.filter((c) => piName(c.f.name) === want)); if (exact) return exact;
  const learned = one(all.filter((c) => (c.f.pdfNames || []).some((n) => piName(n) === want))); if (learned) return learned;   // you pointed this name at them before
  // part of a name: only a name of two words or more, or one long word, and only when just one customer fits
  return one(all.filter((c) => { const n = piName(c.f.name); return n && (n.includes(' ') || n.length >= 6) && !PI_PLAIN.has(n) && ((' ' + want + ' ').includes(' ' + n + ' ') || (' ' + n + ' ').includes(' ' + want + ' ')); }));
}
// What you corrected on earlier imports is kept per part number as the PDF prints it: a corrected number is applied next time,
// and a line you have left out twice in a row is left out by itself (tick it once and it comes back for good).
const pdfRuleId = (pn) => 'pdfrule-' + String(pn || '').toUpperCase().replace(/[^A-Z0-9#*]/g, '');   // a part and its core charge (the same number with # on the end) are kept apart
function learnPdf(plan) {
  for (const l of plan.lines) { const orig = l.orig || l.pn; if (normPn(orig).length < 3) continue; const id = pdfRuleId(orig), rule = DB.get(id), f = rule ? rule.f : {}, to = normPn(l.pn) !== normPn(orig) ? l.pn : '', skips = l.on === false ? num(f.skips) + 1 : 0;
    if (to !== (f.to || '') || skips !== num(f.skips)) { if (rule || to || skips) DB.put('pdfrule', id, { from: orig, to, skips }); } }
}
function planPdf(p, fileName) {
  { const kp = /kp\d{4,}/i.exec(fileName || ''); if (kp && p.kind === 'QUOTE') { p.kind = 'INVOICE'; p.number = /^kp\d/i.test(p.invoice || '') ? p.invoice : kp[0].toUpperCase(); } }   // the file is named for an invoice number: it is that invoice, whatever quote it mentions
  if (/quotation/i.test(fileName || '') && p.kind === 'INVOICE' && !p.number) p.kind = 'QUOTE';   // the file is named a quotation and no invoice number was read: it is a quote
  const co = matchCustomer(p), ix = partIndex(), isQuote = p.kind === 'QUOTE';
  const lines = p.lines.map((l) => { const qty = l.ship === 0 && !l.ext ? 0 : l.ship || l.ord || 1, k = normPn(l.part), sold = (ix.sold.get(k) || []).filter((s) => s.price).map((s) => s.price).sort((a, b) => a - b), usual = sold.length >= 3 ? sold[sold.length >> 1] : 0; return { pn: l.part, desc: l.desc, qty, ord: isFinite(l.ord) ? l.ord : null, price: l.unit, total: l.ext, core: l.core, known: ix.byPn.has(k), off: usual && !l.core && l.unit > 0 ? (l.unit - usual) / usual : 0, usual }; });
  for (const l of lines) { l.orig = l.pn; const rule = DB.get(pdfRuleId(l.pn)); if (!rule) continue; if (rule.f.to && normPn(rule.f.to) !== normPn(l.pn)) { l.pn = rule.f.to; l.fixed = true; l.known = ix.byPn.has(normPn(l.pn)); } if (+rule.f.skips >= 2) { l.on = false; l.skipped = true; } }
  const sum = Math.round(lines.reduce((s, l) => s + l.total, 0) * 100) / 100, total = p.pleasePay != null ? p.pleasePay : p.subTotal != null ? p.subTotal + (p.tax || 0) + (p.freight || 0) : sum;
  const num = String(p.number || '').trim().toLowerCase();
  const dup = !!num && (isQuote ? DB.all('quote').some((q) => (q.f.title || '').toLowerCase().includes(num)) : DB.all('invoice').some((i) => String(i.f.number || '').trim().toLowerCase() === num));
  const problems = [];
  if (!p.number) problems.push('No ' + (isQuote ? 'quote' : 'invoice') + ' number found');
  if (!lines.length) problems.push('No part lines found');
  if (p.pleasePay != null && Math.abs(sum + (p.tax || 0) + (p.freight || 0) - p.pleasePay) > 0.02) problems.push('Lines, tax and freight add up to ' + money(sum + (p.tax || 0) + (p.freight || 0)) + ' but the PDF says ' + money(p.pleasePay));
  let won = null;
  if (co && p.kind === 'INVOICE') { const pns = new Set(lines.map((l) => normPn(l.pn))); let best = 0; for (const q of DB.by('quote', 'company').get(co.id) || []) { if ((q.f.status || 'Open') !== 'Open' || !(q.f.lines || []).length) continue; const hit = q.f.lines.filter((l) => pns.has(normPn(l.pn))).length; if (hit && hit / q.f.lines.length >= 0.5 && hit > best) { best = hit; won = q.id; } } }
  return { won, markWon: !!won, file: fileName, kind: p.kind, number: p.number, date: p.date || today(), expiry: p.expiry, po: p.po, creditOf: p.creditOf || '', acct: p.acct, pdfCustomer: p.customer, company: co ? co.id : '', companyName: co ? co.f.name : p.customer, lines, sum, total, tax: p.tax || 0, freight: p.freight || 0, dup, problems, include: !dup && !!p.number && lines.length > 0 };
}
// Files one plan. Everything it makes or changes carries the batch id, so a whole import can be taken back later.
function filePlan(plan, batch, opts) {
  const made = [], lines = plan.lines.filter((l) => l.on !== false), cut = lines.length !== plan.lines.length;
  const put = (t, f) => { const r = DB.put(t, null, Object.assign({ batch }, f)); made.push(r.id); return r; };
  let company = plan.company; const name = (plan.companyName || '').trim();
  if (!company && name) { const hit = DB.all('company').find((c) => (c.f.name || '').toLowerCase() === name.toLowerCase()); company = hit ? hit.id : put('company', { name, type: 'Customer', account: plan.acct && !DB.all('company').some((c) => String(c.f.account || '').trim().toUpperCase() === String(plan.acct).trim().toUpperCase()) ? plan.acct : '' }).id; }
  const C = company && DB.get(company);
  if (C && !made.includes(company)) {          // remember what the PDF calls them, and their account number, for next time
    // a name or number is learned only when no other customer already has it, so one correction cannot claim every PDF
    const pn = piName(plan.pdfCustomer), others = DB.all('company').filter((c) => c.id !== company), acct = String(plan.acct || '').trim().toUpperCase();
    const patch = {}; if (pn.length >= 3 && pn !== piName(C.f.name) && !(C.f.pdfNames || []).some((n) => piName(n) === pn) && !others.some((c) => piName(c.f.name) === pn || (c.f.pdfNames || []).some((n) => piName(n) === pn))) patch.pdfNames = (C.f.pdfNames || []).concat(plan.pdfCustomer);
    if (acct && !C.f.account && !others.some((c) => String(c.f.account || '').trim().toUpperCase() === acct)) patch.account = plan.acct; if (Object.keys(patch).length) DB.put('company', company, patch);
  }
  const ix = partIndex(), newPn = new Set();
  for (const l of lines) { const k = normPn(l.pn); if (!k || ix.byPn.has(k) || newPn.has(k)) continue; newPn.add(k); put('part', { pn: l.pn.replace(/[#*]+$/, ''), desc: l.core ? '' : l.desc, check: true }); }
  const sum = Math.round(lines.reduce((s, l) => s + l.total, 0) * 100) / 100, total = cut ? Math.round((sum + plan.tax + plan.freight) * 100) / 100 : plan.total;
  if (plan.kind === 'QUOTE') { put('quote', { title: 'Q-' + plan.date.slice(2).replace(/-/g, '') + ' ' + (coName(company) || name) + (plan.number ? ' (' + plan.number + ')' : ''), company, pdfName: plan.pdfCustomer || '', date: plan.date, expires: plan.expiry || shiftDate(plan.date, num(settings().quoteDays) || 30), status: 'Open', total, lines: lines.map((l) => ({ pn: l.pn, desc: l.desc, qty: l.qty, price: l.price })) }); return { made }; }
  const inv = put('invoice', { number: plan.number, company, pdfName: plan.pdfCustomer || '', date: plan.date, total, importedAt: Date.now(), file: plan.file, po: plan.po || '', creditOf: plan.creditOf || '', notes: [plan.kind === 'CREDIT' ? 'Credit memo' : '', plan.po ? 'PO ' + plan.po : '', plan.tax ? 'Tax ' + money(plan.tax) : '', plan.freight ? 'Freight ' + money(plan.freight) : ''].filter(Boolean).join('. ') });
  for (const l of lines) {
    put('line', Object.assign({ invoice: inv.id, company, pn: l.pn, desc: l.desc, qty: l.qty, price: l.price, total: l.total, date: plan.date, core: !!l.core }, l.ord > 0 && l.ord > num(l.qty) && plan.kind === 'INVOICE' ? { ord: l.ord } : {}));   // ordered more than shipped: the rest is on backorder
    if (!l.core) continue;
    if (l.total > 0) put('core', { desc: 'Core, ' + l.pn, pn: l.pn, company, direction: 'Owed by Customer', status: 'Open', amount: l.total, opened: plan.date, due: shiftDate(plan.date, 30), notes: 'Billed on ' + plan.number + ', ' + l.qty + ' at ' + money(l.price) });
    else if (l.total < 0) {           // a core line below zero is a core coming back: it closes the one that was owed, or is kept as a returned core when none was on file
      const open = coreForReturn(company, l);
      if (open) DB.put('core', open.id, { status: 'Returned', returned: plan.date, closedBy: batch });
      else put('core', { desc: 'Core, ' + barePn(l.pn), pn: barePn(l.pn), company, direction: 'Owed by Customer', status: 'Returned', amount: -l.total, opened: plan.date, returned: plan.date, due: '', notes: 'Returned on ' + plan.number + ', ' + l.qty + ' at ' + money(Math.abs(l.price)) + '. No open core was on file for it.' });
    }
  }
  if (plan.won && plan.markWon) { const q = DB.get(plan.won); if (q && (q.f.status || 'Open') === 'Open') DB.put('quote', q.id, { status: 'Won', closed: plan.date, wonBy: batch }); }
  const day = opts && opts.stopDay;
  if (day && plan.kind === 'INVOICE' && company) { const note = 'Invoice ' + plan.number + ', ' + lines.length + (lines.length === 1 ? ' line' : ' lines'), have = stopsOn(day).find((x) => x.f.company === company && !x.f.status); if (have) DB.put('stop', have.id, { note: [have.f.note, note].filter(Boolean).join('. ') }); else made.push(addStop(day, company, { note, batch }).id); }
  return { made };
}
// Take one import back: remove what it made, reopen cores it closed and quotes it marked won.
function undoBatch(batch) {
  let n = 0;
  for (const r of DB.snapshot()) { if (DB.gone(r)) continue; if (r.f.batch === batch) { DB.del(r.id); n++; } else if (r.f.closedBy === batch) DB.put('core', r.id, { status: 'Open', returned: '', closedBy: '' }); else if (r.f.wonBy === batch) DB.put('quote', r.id, { status: 'Open', closed: '', wonBy: '' }); }
  return n;
}
function importBatches() {
  const m = new Map();
  for (const t of ['invoice', 'quote']) for (const r of DB.all(t)) { if (!r.f.batch) continue; const e = m.get(r.f.batch) || { batch: r.f.batch, at: 0, n: 0, total: 0, names: [] }; e.n++; e.total += num(r.f.total); e.at = Math.max(e.at, num(r.f.importedAt) || Date.parse((r.f.date || '') + 'T12:00:00') || 0); if (e.names.length < 4) e.names.push(r.f.number || r.f.title); m.set(r.f.batch, e); }
  return [...m.values()].sort((a, b) => b.at - a.at);
}

// ---------- the check-before-filing screen ----------
let PDF_PLANS = [], PDF_STOPS = '';
const PDF_KIND = { INVOICE: ['Invoice', 'k-invoice'], CREDIT: ['Credit memo', 'k-core'], QUOTE: ['Quote', 'k-quote'] };
// One way in for every source: the file picker, PDFs dropped on the window, and PDFs shared from another app.
async function importPdfs(files) {
  if (!files.length) return; closeSheet(); PDF_PLANS = []; PDF_STOPS = ''; PDF_FILES = files;
  const limit = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('Reading this PDF took too long and was stopped.')), ms))]);
  // the next file starts being read while the current one is worked out, so a stack of PDFs goes through faster
  const jobs = [], start = (i) => { const p = limit(pdfToText(files[i].buf), 45000); p.catch(() => {}); return p; };
  for (let i = 0; i < files.length; i++) {
    sheet('Reading PDFs', '<div class="empty"><b class="num" style="font-size:28px">' + (i + 1) + ' of ' + files.length + '</b><span>' + esc(files[i].name) + '</span></div>');
    try {
      const mine = jobs[i] || start(i); if (i + 1 < files.length && !jobs[i + 1]) jobs[i + 1] = start(i + 1);
      let text = await mine, scanned = false;
      if (text.replace(/\s/g, '').length < 40) { scanned = true; text = await limit(pdfOcrText(files[i].buf.slice(0)), 90000); }
      if (text.replace(/\s/g, '').length < 40) PDF_PLANS.push({ file: files[i].name, error: 'This PDF is a scanned picture with no text in it. ' + (HOST && HOST.scan ? 'The print on it could not be read.' : 'The phone app can read those; this device cannot.') });
      else { const plan = planPdf(parseInvoiceText(text), files[i].name); if (scanned) plan.problems.unshift('Read from a scanned picture, so check every number against the paper'); PDF_PLANS.push(plan); }
    }
    catch (e) { PDF_PLANS.push({ file: files[i].name, error: String((e && e.message) || e) }); }
  }
  PDF_PLANS.forEach((p, i) => { p.mail = files[i] && files[i].mail; }); if (typeof mailFiled === 'function') mailFiled(PDF_PLANS.filter((p) => p.mail && p.dup).map((p) => p.mail));   // from email and already in the app: it need not be offered again
  // two copies of the same invoice in one pick: keep the first ticked
  const seen = new Set(); for (const p of PDF_PLANS) { if (p.error || !p.number) continue; const k = p.kind + p.number; if (seen.has(k)) { p.include = false; p.twice = true; } seen.add(k); }
  PDF_PLANS.sort((a, b) => (a.error ? 2 : a.problems.length || a.dup ? 0 : 1) - (b.error ? 2 : b.problems.length || b.dup ? 0 : 1));   // the ones that need a look come first
  pdfSheet();
}
function pdfCard(p, i) {
  if (p.error) return '<div class="list"><div class="row"><span class="tone bad"></span><span class="grow"><div class="t">' + esc(p.file) + '</div><div class="s wrap">' + esc(p.error) + '</div></span>' + pill('skipped', 'bad') + '</div></div>';
  const [label, k] = PDF_KIND[p.kind], known = p.company && coName(p.company) === p.companyName, q = p.won && DB.get(p.won);
  const flags = (l) => pdfFlags(l); const _flags = (l) => (l.core ? pill('core', 'warn') : '') + (!l.known ? pill('new part', 'steel') : '') + (Math.abs(l.off) >= 0.1 ? pill((l.off > 0 ? '+' : '−') + Math.abs(Math.round(l.off * 100)) + '% vs usual ' + money(l.usual), l.off < 0 ? 'bad' : 'ok') : '');
  const note = (text, tone) => '<div class="row" style="min-height:0;color:var(--' + tone + ');font-weight:500">' + esc(text) + '</div>';
  return '<div class="list ' + k + '" style="border-top:4px solid var(--k)"><div class="row"><input type="checkbox" data-c="pdf-inc" data-ix="' + i + '"' + (p.include ? ' checked' : '') + ' style="width:22px;height:22px;flex:none" aria-label="File this one"><span class="grow"><div class="kind ' + k + '">' + label + '</div><div class="s">' + esc(p.file) + '</div></span><b class="num" style="font-size:20px" id="pdf-tot-' + i + '">' + money(pdfTotal(p)) + '</b></div>' +
    (p.dup ? note('Already in the app. Tick the box only if you want a second copy.', 'warn') : '') + (p.twice ? note('The same ' + label.toLowerCase() + ' is in this batch twice. This copy is left out.', 'warn') : '') + p.problems.map((x) => note(x, 'bad')).join('') +
    '<div class="row" style="align-items:flex-end;flex-wrap:wrap"><label class="field" style="flex:1 1 130px"><span>Number</span><input class="inp" data-i="pdf-f" data-k="number" data-ix="' + i + '" value="' + esc(p.number) + '"></label><label class="field" style="flex:1 1 150px"><span>Date</span><input class="inp" type="date" data-i="pdf-f" data-k="date" data-ix="' + i + '" value="' + esc(p.date) + '"></label>' + (p.po ? '<span class="muted small" style="padding-bottom:12px">PO ' + esc(p.po) + '</span>' : '') + '</div>' +
    '<div class="row"><label class="field grow"><span>Customer' + (p.pdfCustomer && p.pdfCustomer !== p.companyName ? ' (the PDF says ' + esc(p.pdfCustomer) + ')' : '') + '</span><input class="inp" list="pdf-cos" data-i="pdf-co" data-ix="' + i + '" value="' + esc(p.companyName) + '" autocomplete="off"></label><span id="pdf-co-' + i + '">' + (known ? pill('matched', 'ok') : pill('new customer', 'warn')) + '</span></div>' +
    (q ? '<label class="row" style="cursor:pointer"><input type="checkbox" data-c="pdf-won" data-ix="' + i + '"' + (p.markWon ? ' checked' : '') + ' style="width:20px;height:20px;flex:none"><span class="grow">Mark quote <b>' + esc(q.f.title) + '</b> as won, ' + money(q.f.total) + '</span>' + kico('quote') + '</label>' : '') +
    p.lines.map((l, li) => '<label class="row" style="align-items:flex-start;cursor:pointer"><input type="checkbox" data-c="pdf-line" data-ix="' + i + '" data-li="' + li + '"' + (l.on !== false ? ' checked' : '') + ' style="width:18px;height:18px;flex:none;margin-top:4px" aria-label="Include this line"><span class="grow"><input class="inp pn pdf-pn" data-i="pdf-pn" data-ix="' + i + '" data-li="' + li + '" value="' + esc(l.pn) + '" aria-label="Part number" autocapitalize="characters" autocomplete="off"><div class="s wrap">' + esc(l.desc) + '</div><div class="chips" style="margin-top:4px" id="pdf-fl-' + i + '-' + li + '">' + flags(l) + '</div></span><span class="r"><div class="num">' + money(l.total) + '</div><div class="s">' + l.qty + ' \u00D7 ' + money(l.price) + '</div></span></label>').join('') +
    (p.tax || p.freight ? '<div class="row" style="min-height:44px"><span class="grow muted" style="padding-left:30px">Tax ' + money(p.tax) + ', freight ' + money(p.freight) + '</span><span class="r num">' + money(p.tax + p.freight) + '</span></div>' : '') + '</div>';
}
const pdfFlags = (l) => (l.fixed ? pill('corrected like last time, the PDF says ' + l.orig, 'steel') : l.orig && normPn(l.orig) !== normPn(l.pn) ? pill('the PDF says ' + l.orig, 'steel') : '') + (l.skipped ? pill('left out like the last two times', 'warn') : '') + (l.core ? (l.total < 0 ? pill('core returned', 'ok') : pill('core', 'warn')) : '') + (!l.known && !(l.core && l.total < 0) ? pill('new part', 'steel') : '') + (Math.abs(l.off) >= 0.1 && !(l.core && l.total < 0) ? pill((l.off > 0 ? '+' : '\u2212') + Math.abs(Math.round(l.off * 100)) + '% vs usual ' + money(l.usual), l.off < 0 ? 'bad' : 'ok') : '');
INPUT['pdf-pn'] = (el) => { const l = PDF_PLANS[+el.dataset.ix].lines[+el.dataset.li]; l.pn = el.value.trim() || l.orig; l.fixed = false; l.known = partIndex().byPn.has(normPn(l.pn)); const f = $('pdf-fl-' + el.dataset.ix + '-' + el.dataset.li); if (f) f.innerHTML = pdfFlags(l); };
const pdfTotal = (p) => { const on = p.lines.filter((l) => l.on !== false); return on.length === p.lines.length ? p.total : Math.round((on.reduce((s, l) => s + l.total, 0) + p.tax + p.freight) * 100) / 100; };
function pdfSummary() { const ok = PDF_PLANS.filter((p) => !p.error), inc = ok.filter((p) => p.include), dup = ok.filter((p) => p.dup).length, bad = PDF_PLANS.filter((p) => p.error).length, look = ok.filter((p) => p.problems.length).length; return '<b class="num" style="font-size:22px">' + inc.length + ' of ' + PDF_PLANS.length + '</b> to file, ' + money(inc.reduce((s, p) => s + pdfTotal(p), 0)) + (dup ? '. ' + dup + ' already in the app' : '') + (look ? '. ' + look + ' with something to check' : '') + (bad ? '. ' + bad + ' could not be read' : '') + '.'; }
function pdfSheet() {
  const anyInv = PDF_PLANS.some((p) => p.kind === 'INVOICE');
  sheet('Check before filing', '<datalist id="pdf-cos">' + DB.all('company').slice(0, 4000).map((c) => '<option value="' + esc(c.f.name) + '">').join('') + '</datalist><div id="pdf-sum">' + pdfSummary() + '</div>' + PDF_PLANS.map(pdfCard).join('') +
    (anyInv ? '<div class="field"><span>Add a delivery stop for each invoice</span><div class="seg" id="pdf-stops">' + [['', 'No stops'], [today(), 'Today'], [shiftDate(today(), 1), 'Tomorrow']].map(([v, l]) => '<button type="button" class="' + (PDF_STOPS === v ? 'on' : '') + '" data-a="pdf-stops" data-v="' + v + '">' + l + '</button>').join('') + '</div></div>' : ''), {
    big: true, saveLabel: 'File ' + PDF_PLANS.filter((p) => p.include).length,
    onSave: () => {
      const todo = PDF_PLANS.filter((p) => p.include); if (!todo.length) return 'Nothing is ticked';
      const bad = todo.find((p) => !String(p.number || '').trim() && p.kind !== 'QUOTE'); if (bad) return 'Give ' + bad.file + ' an invoice number, or untick it';
      const batch = uid(), made = [];
      for (const p of todo) { learnPdf(p); made.push(...filePlan(p, batch, { stopDay: PDF_STOPS }).made); }
      if (typeof mailFiled === 'function') mailFiled(todo.map((p) => p.mail).filter(Boolean));
      const first = todo.find((p) => p.kind !== 'QUOTE'); closeSheet(); if (first) { S.tab = 'invoices'; S.month = ymOf(first.date); } else S.tab = 'quotes'; S.sel = null; S.stack = []; render();
      const count = (t) => made.filter((id) => DB.get(id) && DB.get(id).t === t).length, parts = count('part'), cores = count('core'), stops = count('stop'), won = todo.filter((p) => p.won && p.markWon).length;
      toast('Filed ' + todo.length + (parts ? ', ' + parts + (parts === 1 ? ' new part' : ' new parts') : '') + (cores ? ', ' + cores + (cores === 1 ? ' core opened' : ' cores opened') : '') + (won ? ', ' + won + (won === 1 ? ' quote won' : ' quotes won') : '') + (stops ? ', ' + stops + (stops === 1 ? ' stop added' : ' stops added') : ''), () => { undoBatch(batch); render(); });
    },
  });
}
const pdfRefresh = () => { const b = document.querySelector('#sheet [data-a=sheet-save]'); if (b) b.textContent = 'File ' + PDF_PLANS.filter((p) => p.include).length; const s = $('pdf-sum'); if (s) s.innerHTML = pdfSummary(); };
CHANGE['pdf-inc'] = (el) => { PDF_PLANS[+el.dataset.ix].include = el.checked; pdfRefresh(); };
CHANGE['pdf-won'] = (el) => { PDF_PLANS[+el.dataset.ix].markWon = el.checked; };
CHANGE['pdf-line'] = (el) => { const p = PDF_PLANS[+el.dataset.ix]; p.lines[+el.dataset.li].on = el.checked; $('pdf-tot-' + el.dataset.ix).textContent = money(pdfTotal(p)); pdfRefresh(); };
INPUT['pdf-f'] = (el) => { PDF_PLANS[+el.dataset.ix][el.dataset.k] = el.value.trim(); };
INPUT['pdf-co'] = (el) => { const p = PDF_PLANS[+el.dataset.ix], name = el.value.trim(), hit = DB.all('company').find((c) => (c.f.name || '').toLowerCase() === name.toLowerCase()); p.companyName = name; p.company = hit ? hit.id : ''; $('pdf-co-' + el.dataset.ix).innerHTML = hit ? pill('matched', 'ok') : name ? pill('new customer', 'warn') : pill('no customer', 'bad'); };
ACT['pdf-stops'] = (el) => { PDF_STOPS = el.dataset.v; el.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === el)); };
ACT['batch-undo'] = (el) => { const n = undoBatch(el.dataset.v); render(); toast('Import taken back, ' + n + ' records removed'); };
const pdfPick = (cls, html) => '<button class="' + cls + '" data-a="pick" data-kind="pdf">' + html + '</button>';
TOOL.imports = () => { const b = importBatches(); return '<div class="row-btns">' + pdfPick('btn ink', ic('invoice') + 'Import invoice PDFs') + '</div><div class="muted small">On the phone you can also share a PDF to CRM Offline 2 from email or Files. On the PC, drag PDFs onto the window.</div>' + listOf(b.slice(0, 60).map((e) => '<div class="row">' + kico('invoice') + '<span class="grow"><div class="t">' + e.n + (e.n === 1 ? ' document, ' : ' documents, ') + money(e.total) + '</div><div class="s wrap">' + esc(ago(e.at) + '  •  ' + e.names.join(', ') + (e.n > e.names.length ? ' and ' + (e.n - e.names.length) + ' more' : '')) + '</div></span><button class="btn sm" data-a="batch-undo" data-v="' + e.batch + '">Undo</button></div>'), 'Nothing has been imported from PDFs yet.'); };
TOOL_GROUPS[3][1].unshift(['imports', 'PDF imports', 'Import invoice PDFs, and take a past import back', 'invoice']); TOOL_BY_ID.imports = TOOL_GROUPS[3][1][0];
// PDFs dropped on the window (PC)
document.addEventListener('dragover', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
document.addEventListener('drop', async (e) => { const fs = e.dataTransfer ? [...e.dataTransfer.files].filter((f) => /\.pdf$/i.test(f.name) || f.type === 'application/pdf') : []; if (!fs.length) return; e.preventDefault(); const out = []; for (const f of fs) out.push({ name: f.name, buf: await f.arrayBuffer() }); importPdfs(out); });
// PDFs shared into the app from another app (phone). They may arrive before the app has finished starting, and several at once.
const b64buf = (b64) => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
let _pdfIn = [], _pdfInT = 0;
window.__pdfIn = (name, b64) => { _pdfIn.push({ name: name || 'shared.pdf', buf: b64buf(b64) }); clearTimeout(_pdfInT); const go = () => { if (!DB || !$('main')) { _pdfInT = setTimeout(go, 300); return; } const f = _pdfIn; _pdfIn = []; (typeof ecatShared === 'function' ? ecatShared(f) : Promise.resolve(f)).then((rest) => { if (rest.length) importPdfs(rest); }, () => importPdfs(f)); }; _pdfInT = setTimeout(go, 400); };
// used by the Windows build's self-check: read a PDF handed over as base64 and say what it found
window.__pdfCheck = async (b64) => { const p = parseInvoiceText(await pdfToText(b64buf(b64))); return p.number + '|' + p.customer + '|' + p.lines.length + '|' + p.pleasePay; };
