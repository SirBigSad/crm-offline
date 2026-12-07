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
  const lines = text.replace(/\r/g, '').split('\n'), h = { invoice: '', quoteNo: '', customer: '', acct: '', po: '', date: '', expiry: '', quote: false, credit: false };
  for (const raw of lines) { const m = PI_INV.exec(raw); if (m) { h.invoice = m[1]; break; } }
  if (!h.invoice) { const m = PI_INV2.exec(text); if (m) h.invoice = m[1]; }
  const mq = PI_QNO.exec(text); if (mq) h.quoteNo = mq[1];
  if (h.quoteNo || text.toUpperCase().includes('QUOTATION')) h.quote = true;
  for (const raw of lines) { const t = raw.trim().toUpperCase(); if (t.startsWith('CREDIT ON INVOICE') || t.includes('CREDIT MEMO')) h.credit = true; }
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
function parseInvoiceText(text) {
  const h = piHeader(text), lines = piLines(text), t = piTotals(text);
  return Object.assign({ kind: h.quote ? 'QUOTE' : h.credit ? 'CREDIT' : 'INVOICE', number: h.quote ? h.quoteNo : h.invoice, customer: h.customer, acct: h.acct, po: h.po, date: piIso(h.date), expiry: piIso(h.expiry), lines }, t);
}

// ---------- PDF -> lines of text ----------
// Text pieces are grouped into rows by height on the page, then laid out left to right by
// position, so columns that are far apart on paper stay far apart in the text.
function layoutText(items) {
  const its = items.filter((i) => i.s && i.s.trim()).sort((a, b) => Math.abs(b.y - a.y) > 2 ? b.y - a.y : a.x - b.x);
  const ws = its.filter((i) => i.w > 0 && i.s.length > 1).map((i) => i.w / i.s.length).sort((a, b) => a - b), cw = ws.length ? ws[ws.length >> 1] : 5;
  const rows = []; let cur = null, y = 0;
  for (const it of its) { if (!cur || Math.abs(it.y - y) > 2) { cur = []; rows.push(cur); y = it.y; } cur.push(it); }
  return rows.map((r) => { let s = ''; for (const it of r) { const col = Math.round(it.x / cw); s += s ? ' '.repeat(Math.max(1, col - s.length)) : ' '.repeat(Math.max(0, col)); s += it.s.replace(/\s+$/, ''); } return s.replace(/\s+$/, ''); }).join('\n');
}
const PDFLIB = '__PDFLIB__';
let _pdfLib = null;
function pdfLib() {
  if (_pdfLib) return _pdfLib;
  const add = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('The PDF reader could not be loaded' + (PDFLIB.startsWith('http') ? '. It needs a connection the first time.' : '.'))); document.head.appendChild(s); });
  // the reader's second half is loaded onto the page too, so it runs right here and needs no background worker
  _pdfLib = add(PDFLIB + 'pdf.min.js').then(() => add(PDFLIB + 'pdf.worker.min.js')).then(() => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFLIB + 'pdf.worker.min.js'; return window.pdfjsLib; });
  _pdfLib.catch(() => { _pdfLib = null; });
  return _pdfLib;
}
async function pdfToText(buf) {
  const lib = await pdfLib(), doc = await lib.getDocument({ data: new Uint8Array(buf) }).promise, pages = [];
  for (let p = 1; p <= doc.numPages; p++) { const tc = await (await doc.getPage(p)).getTextContent(); pages.push(layoutText(tc.items.filter((i) => i.str !== undefined).map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width || 0 })))); }
  return pages.join('\n');
}

// ---------- invoice -> plan ----------
const piName = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\b(inc|llc|co|corp|ltd)\b/g, ' ').replace(/\s+/g, ' ').trim();
function matchCustomer(p) {
  const all = DB.all('company');
  if (p.acct) { const a = p.acct.toUpperCase(), hit = all.find((c) => String(c.f.account || '').trim().toUpperCase() === a); if (hit) return hit; }
  const want = piName(p.customer); if (!want) return null;
  return all.find((c) => piName(c.f.name) === want) || all.find((c) => { const n = piName(c.f.name); return n && ((' ' + want + ' ').includes(' ' + n + ' ') || (' ' + n + ' ').includes(' ' + want + ' ')); }) || null;
}
function planPdf(p, fileName) {
  const co = matchCustomer(p), ix = partIndex(), isQuote = p.kind === 'QUOTE';
  const lines = p.lines.map((l) => { const qty = l.ship || l.ord || 1, k = normPn(l.part), sold = (ix.sold.get(k) || []).filter((s) => s.price).map((s) => s.price).sort((a, b) => a - b), usual = sold.length >= 3 ? sold[sold.length >> 1] : 0; return { pn: l.part, desc: l.desc, qty, price: l.unit, total: l.ext, core: l.core, known: ix.byPn.has(k), off: usual && !l.core && l.unit > 0 ? (l.unit - usual) / usual : 0, usual }; });
  const sum = Math.round(lines.reduce((s, l) => s + l.total, 0) * 100) / 100, total = p.pleasePay != null ? p.pleasePay : p.subTotal != null ? p.subTotal + (p.tax || 0) + (p.freight || 0) : sum;
  const num = String(p.number || '').trim().toLowerCase();
  const dup = !!num && (isQuote ? DB.all('quote').some((q) => (q.f.title || '').toLowerCase().includes(num)) : DB.all('invoice').some((i) => String(i.f.number || '').trim().toLowerCase() === num));
  const problems = [];
  if (!p.number) problems.push('No ' + (isQuote ? 'quote' : 'invoice') + ' number found');
  if (!lines.length) problems.push('No part lines found');
  if (p.pleasePay != null && Math.abs(sum + (p.tax || 0) + (p.freight || 0) - p.pleasePay) > 0.02) problems.push('Lines, tax and freight add up to ' + money(sum + (p.tax || 0) + (p.freight || 0)) + ' but the PDF says ' + money(p.pleasePay));
  return { file: fileName, kind: p.kind, number: p.number, date: p.date || today(), expiry: p.expiry, po: p.po, acct: p.acct, pdfCustomer: p.customer, company: co ? co.id : '', companyName: co ? co.f.name : p.customer, lines, sum, total, tax: p.tax || 0, freight: p.freight || 0, dup, problems, include: !dup && !!p.number && lines.length > 0 };
}
// Files one plan. Everything it makes carries the batch id, so the whole import can be taken back.
function filePlan(plan, batch) {
  const made = [], changed = [];
  const put = (t, f) => { const r = DB.put(t, null, Object.assign({ batch }, f)); made.push(r.id); return r; };
  let company = plan.company; const name = (plan.companyName || '').trim();
  if (!company && name) { const hit = DB.all('company').find((c) => (c.f.name || '').toLowerCase() === name.toLowerCase()); company = hit ? hit.id : put('company', { name, type: 'Customer', account: plan.acct || '' }).id; }
  const ix = partIndex();
  for (const l of plan.lines) if (l.pn && !ix.byPn.has(normPn(l.pn)) && !made.some((id) => DB.get(id).t === 'part' && normPn(DB.get(id).f.pn) === normPn(l.pn))) put('part', { pn: l.pn, desc: l.core ? 'Core charge or credit for ' + l.pn.replace(/[#*]+$/, '') : l.desc, category: l.core ? 'Core' : '', check: true });
  if (plan.kind === 'QUOTE') { put('quote', { title: 'Q-' + plan.date.slice(2).replace(/-/g, '') + ' ' + (coName(company) || name) + (plan.number ? ' (' + plan.number + ')' : ''), company, date: plan.date, expires: plan.expiry || shiftDate(plan.date, num(settings().quoteDays) || 30), status: 'Open', total: plan.total, lines: plan.lines.map((l) => ({ pn: l.pn, desc: l.desc, qty: l.qty, price: l.price })) }); return { made, changed }; }
  const inv = put('invoice', { number: plan.number, company, date: plan.date, total: plan.total, notes: [plan.kind === 'CREDIT' ? 'Credit memo' : '', plan.po ? 'PO ' + plan.po : '', plan.tax ? 'Tax ' + money(plan.tax) : '', plan.freight ? 'Freight ' + money(plan.freight) : ''].filter(Boolean).join('. ') });
  for (const l of plan.lines) {
    put('line', { invoice: inv.id, company, pn: l.pn, desc: l.desc, qty: l.qty, price: l.price, total: l.total, date: plan.date, core: !!l.core });
    if (!l.core) continue;
    if (l.total > 0) put('core', { desc: 'Core, ' + l.pn, pn: l.pn, company, direction: 'Owed by Customer', status: 'Open', amount: l.total, opened: plan.date, due: shiftDate(plan.date, 30), notes: 'Billed on ' + plan.number + ', ' + l.qty + ' at ' + money(l.price) });
    else if (l.total < 0) { const open = coresOwed(company).find((c) => normPn(c.f.pn) === normPn(l.pn)); if (open) { changed.push([open.id, { status: open.f.status, returned: open.f.returned || '' }]); DB.put('core', open.id, { status: 'Returned', returned: plan.date }); } }
  }
  return { made, changed };
}

// ---------- the check-before-filing screen ----------
let PDF_PLANS = [];
const PDF_KIND = { INVOICE: ['Invoice', 'k-invoice'], CREDIT: ['Credit memo', 'k-core'], QUOTE: ['Quote', 'k-quote'] };
CHANGE.pdf = async (el) => {
  const files = [...el.files]; el.value = ''; if (!files.length) return;
  closeSheet(); PDF_PLANS = [];
  for (let i = 0; i < files.length; i++) {
    toast('Reading ' + (i + 1) + ' of ' + files.length);
    try { const text = await pdfToText(await files[i].arrayBuffer()); PDF_PLANS.push(text.replace(/\s/g, '').length < 40 ? { file: files[i].name, error: 'This PDF is a scanned picture with no text in it, so it cannot be read yet.' } : planPdf(parseInvoiceText(text), files[i].name)); }
    catch (e) { PDF_PLANS.push({ file: files[i].name, error: String((e && e.message) || e) }); }
  }
  pdfSheet();
};
function pdfCard(p, i) {
  if (p.error) return '<div class="list"><div class="row"><span class="tone bad"></span><span class="grow"><div class="t">' + esc(p.file) + '</div><div class="s wrap">' + esc(p.error) + '</div></span>' + pill('skipped', 'bad') + '</div></div>';
  const [label, k] = PDF_KIND[p.kind], known = p.company && coName(p.company) === p.companyName;
  const flags = (l) => (l.core ? pill('core', 'warn') : '') + (!l.known ? pill('new part', 'steel') : '') + (Math.abs(l.off) >= 0.1 ? pill((l.off > 0 ? '+' : '−') + Math.abs(Math.round(l.off * 100)) + '% vs usual ' + money(l.usual), l.off < 0 ? 'bad' : 'ok') : '');
  return '<div class="list ' + k + '" style="border-top:4px solid var(--k)"><div class="row"><input type="checkbox" data-c="pdf-inc" data-ix="' + i + '"' + (p.include ? ' checked' : '') + ' style="width:22px;height:22px" aria-label="File this one"><span class="grow"><div class="t">' + label + ' ' + esc(p.number || '(no number)') + '</div><div class="s">' + esc([niceDate(p.date), p.po ? 'PO ' + p.po : '', p.file].filter(Boolean).join('  •  ')) + '</div></span><b class="num" style="font-size:20px">' + money(p.total) + '</b></div>' +
    (p.dup ? '<div class="row" style="min-height:0;color:var(--warn);font-weight:500">Already in the app. Tick the box only if you want a second copy.</div>' : '') + p.problems.map((x) => '<div class="row" style="min-height:0;color:var(--bad);font-weight:500">' + esc(x) + '</div>').join('') +
    '<div class="row"><label class="field grow"><span>Customer' + (p.pdfCustomer && p.pdfCustomer !== p.companyName ? ' (the PDF says ' + esc(p.pdfCustomer) + ')' : '') + '</span><input class="inp" list="pdf-cos" data-i="pdf-co" data-ix="' + i + '" value="' + esc(p.companyName) + '" autocomplete="off"></label><span id="pdf-co-' + i + '">' + (known ? pill('matched', 'ok') : pill('new customer', 'warn')) + '</span></div>' +
    '<div class="tbl-wrap" style="border:0;border-top:1px solid var(--line);border-radius:0"><table>' + p.lines.map((l) => '<tr><td><span class="pn">' + esc(l.pn) + '</span></td><td>' + esc(l.desc) + ' ' + flags(l) + '</td><td class="n">' + l.qty + '</td><td class="n">' + money(l.price) + '</td><td class="n">' + money(l.total) + '</td></tr>').join('') + (p.tax || p.freight ? '<tr><td colspan="4" class="muted">Tax ' + money(p.tax) + ', freight ' + money(p.freight) + '</td><td class="n">' + money(p.tax + p.freight) + '</td></tr>' : '') + '</table></div></div>';
}
function pdfSheet() {
  const n = () => PDF_PLANS.filter((p) => p.include).length;
  sheet('Check before filing', '<datalist id="pdf-cos">' + DB.all('company').slice(0, 4000).map((c) => '<option value="' + esc(c.f.name) + '">').join('') + '</datalist>' + PDF_PLANS.map(pdfCard).join(''), {
    big: true, saveLabel: 'File ' + n(),
    onSave: () => {
      const todo = PDF_PLANS.filter((p) => p.include); if (!todo.length) return 'Nothing is ticked';
      const batch = uid(), made = [], changed = [];
      for (const p of todo) { const r = filePlan(p, batch); made.push(...r.made); changed.push(...r.changed); }
      const first = todo.find((p) => p.kind !== 'QUOTE'); closeSheet(); if (first) { S.tab = 'invoices'; S.month = ymOf(first.date); } else S.tab = 'quotes'; S.sel = null; S.stack = []; render();
      const cores = made.filter((id) => DB.get(id) && DB.get(id).t === 'core').length, parts = made.filter((id) => DB.get(id) && DB.get(id).t === 'part').length;
      toast('Filed ' + todo.length + (parts ? ', ' + parts + ' new parts' : '') + (cores ? ', ' + cores + ' cores opened' : '') + (changed.length ? ', ' + changed.length + ' cores closed' : ''), () => { for (const id of made) DB.del(id); for (const [id, f] of changed) DB.put('core', id, f); render(); });
    },
  });
}
CHANGE['pdf-inc'] = (el) => { PDF_PLANS[+el.dataset.ix].include = el.checked; const b = document.querySelector('#sheet [data-a=sheet-save]'); if (b) b.textContent = 'File ' + PDF_PLANS.filter((p) => p.include).length; };
INPUT['pdf-co'] = (el) => { const p = PDF_PLANS[+el.dataset.ix], name = el.value.trim(), hit = DB.all('company').find((c) => (c.f.name || '').toLowerCase() === name.toLowerCase()); p.companyName = name; p.company = hit ? hit.id : ''; $('pdf-co-' + el.dataset.ix).innerHTML = hit ? pill('matched', 'ok') : name ? pill('new customer', 'warn') : pill('no customer', 'bad'); };
const pdfPick = (cls, html) => '<label class="' + cls + '">' + html + '<input type="file" multiple accept="application/pdf,.pdf" data-c="pdf" hidden></label>';
// used by the Windows build's self-check: read a PDF handed over as base64 and say what it found
window.__pdfCheck = async (b64) => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const p = parseInvoiceText(await pdfToText(u.buffer)); return p.number + '|' + p.customer + '|' + p.lines.length + '|' + p.pleasePay; };
