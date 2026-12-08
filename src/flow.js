// ===== flow.js — the pieces of the app working together around a stop, and invoices kept within reach =====

// ---------- your own bottom bar on the phone ----------
const TAB_DEFAULT = ['today', 'stops', 'customers', 'parts'];
function applyTabs() { const ok = (id) => id !== 'settings' && TABS.some((t) => t[0] === id), want = (settings().phoneTabs || []).filter(ok), four = want.length === 4 && new Set(want).size === 4 ? want : TAB_DEFAULT; PHONE_TABS.splice(0, PHONE_TABS.length, four[0], four[1], four[2], 'ADD', four[3], 'more'); }
function tabsSetting() { const cur = PHONE_TABS.filter((id) => id !== 'ADD' && id !== 'more'); return '<div class="muted small">The four screens on the bar at the bottom of the phone. Everything else stays under More.</div><div class="two">' + cur.map((id, i) => '<label class="field"><span>Position ' + (i + 1) + '</span><select class="inp" data-c="ptab" data-ix="' + i + '">' + TABS.filter((t) => t[0] !== 'settings').map(([v, l]) => '<option value="' + v + '"' + (v === id ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>').join('') + '</div>'; }
CHANGE.ptab = (el) => { const cur = PHONE_TABS.filter((id) => id !== 'ADD' && id !== 'more'), i = +el.dataset.ix, v = el.value, j = cur.indexOf(v); if (j >= 0 && j !== i) cur[j] = cur[i]; cur[i] = v; setSetting({ phoneTabs: cur }); applyTabs(); render(); toast('Bottom bar updated'); };   // picking a screen already on the bar swaps the two

// ---------- invoices within reach ----------
const invSort = (a, b) => (b.f.date || '') < (a.f.date || '') ? -1 : (b.f.date || '') > (a.f.date || '') ? 1 : String(b.f.number || '').localeCompare(String(a.f.number || ''), undefined, { numeric: true });
function recentInvoices(n) { return DB.all('invoice').slice().sort(invSort).slice(0, n || 5); }
const invRow = (i, withCo) => row('invoice', i.id, 'Invoice ' + (i.f.number || ''), [withCo ? coName(i.f.company) : '', niceDate(i.f.date)].filter(Boolean).join('  •  '), '<span class="num">' + money(i.f.total) + '</span>', true);
function todayInvoices() { const rows = recentInvoices(5); return rows.length ? '<section class="col" style="gap:8px"><div class="bar"><h2 class="grow">Latest invoices</h2><button class="btn sm quiet" data-a="go" data-tab="invoices">All invoices</button></div><div class="list">' + rows.map((i) => invRow(i, true)).join('') + '</div></section>' : ''; }
function companyInvoices(coId) { const all = (DB.by('invoice', 'company').get(coId) || []).slice().sort(invSort); return all.length ? '<section class="col" style="gap:8px"><div class="bar"><h2 class="grow">Invoices <span class="muted">' + all.length + '</span></h2>' + (all.length > 5 ? '<button class="btn sm quiet" data-a="co-inv">All ' + all.length + '</button>' : '') + '</div><div class="list">' + all.slice(0, 5).map((i) => invRow(i)).join('') + '</div></section>' : ''; }
// typing or scanning an exact invoice number goes straight to it
function exactInvoice(q) { const k = String(q || '').toUpperCase().trim(); if (k.length < 4) return null; const id = linkIndex().inv.get(k) || linkIndex().inv.get(k.replace(/^(INV(OICE)?\s*#?\s*)/, '')); return id ? DB.get(id) : null; }
Object.assign(ACT, {
  'co-inv': () => { S.rtab = 'history'; S.f.hist = 'inv'; S.limit = 120; renderDetail(); },
  'open-inv': (el) => { S.q = ''; S.searching = false; S.tab = 'invoices'; const r = DB.get(el.dataset.id); S.month = r && r.f.date ? ymOf(r.f.date) : S.month; S.stack = []; S.sel = { t: 'invoice', id: el.dataset.id }; pushHist(); render(); },
});

// ---------- reminders from what you write ----------
// "call back Thursday", "follow up in 2 weeks", "check in on 12/15": a follow-up date, only when the text asks for one.
const REMIND_ASK = /\b(call(?:ing)?(?:\s+\w+){0,2}\s+back|call\s+(?:him|her|them|again)|follow(?:ing)?[\s-]?up|check(?:ing)?\s+(?:back|in)|circle\s+back|get\s+back\s+to|touch\s+base|remind(?:er)?|revisit|stop\s+(?:back|by)|swing\s+by|come\s+back|try\s+again)\b/i;
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function remindFromText(text, base) {
  text = String(text || ''); const m = REMIND_ASK.exec(text); if (!m) return ''; base = base || today();
  const tail = text.slice(Math.max(0, m.index - 30), m.index + m[0].length + 70).toLowerCase(), baseDay = new Date(base + 'T12:00:00').getDay(); let x;
  if (/\btomorrow\b/.test(tail)) return shiftDate(base, 1);
  if ((x = /\bin\s+(a|an|one|two|three|four|five|six|\d{1,2})\s+(day|week|month)s?\b/.exec(tail)) || (x = /\b(a|an|one|two|three|four|five|six|\d{1,2})\s+(day|week|month)s?\s+(?:from now|out|or so)\b/.exec(tail))) { const n = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 }[x[1]] || +x[1]; return shiftDate(base, n * (x[2] === 'day' ? 1 : x[2] === 'week' ? 7 : 30)); }
  if ((x = /\b(next\s+)?(sun|mon|tue|tues|wed|weds|thu|thur|thurs|fri|sat)(?:day|sday|nesday|urday)?\b/.exec(tail))) { const d = DAYS.findIndex((n) => n.startsWith(x[2].slice(0, 3))); let add = (d - baseDay + 7) % 7 || 7; if (x[1] && add <= 1) add += 7; return shiftDate(base, add); }
  if (/\bnext\s+week\b/.test(tail)) return shiftDate(base, 7);
  if (/\bnext\s+month\b/.test(tail)) return shiftDate(base, 30);
  if (/\bend\s+of\s+(?:the\s+)?week\b/.test(tail)) return shiftDate(base, (5 - baseDay + 7) % 7 || 7);
  const yr = +base.slice(0, 4), fix = (mo, d, y) => { if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31)) return ''; let out = (y || yr) + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0'); if (!y && out < base) out = (yr + 1) + out.slice(4); return out; };
  if ((x = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/.exec(tail))) return fix(+x[1], +x[2], x[3] ? (x[3].length === 2 ? 2000 + +x[3] : +x[3]) : 0);
  if ((x = new RegExp('\\b(' + MONTHS.map((n) => n.slice(0, 3)).join('|') + ')[a-z]*\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b').exec(tail))) return fix(MONTHS.findIndex((n) => n.startsWith(x[1])) + 1, +x[2], 0);
  if ((x = /\bthe\s+(\d{1,2})(?:st|nd|rd|th)\b/.exec(tail))) { const d = +x[1], mo = +base.slice(5, 7); return fix(d > +base.slice(8, 10) ? mo : mo % 12 + 1, d, d > +base.slice(8, 10) || mo < 12 ? 0 : yr + 1); }
  return '';
}

// ---------- the visit brief: what to know and what to offer before you walk in ----------
// parts this customer buys on a rhythm and is now due for
function partsDue(coId) {
  const byPn = new Map(), ix = partIndex(), t0 = today(), out = [];
  for (const [k, a] of ix.sold) for (const s of a) { if (s.company !== coId || !s.date) continue; let e = byPn.get(k); if (!e) byPn.set(k, e = { k, dates: new Set(), qty: 0, price: 0, last: '', desc: s.desc }); e.dates.add(s.date.slice(0, 10)); e.qty += s.qty; if (s.date > e.last) { e.last = s.date; e.price = s.price; } }
  for (const e of byPn.values()) { const d = [...e.dates].sort(); if (d.length < 3) continue; const gap = daysBetween(d[0], d[d.length - 1]) / (d.length - 1), since = daysBetween(d[d.length - 1], t0); if (gap < 7 || since < gap * 0.9 || since > gap * 4) continue; const p = ix.byPn.get(e.k); out.push({ pn: p ? p.f.pn : e.k, desc: (p && p.f.desc) || e.desc || '', qty: Math.max(1, Math.round(e.qty / d.length)), price: e.price, over: since / gap, why: 'every ' + Math.round(gap) + ' days, last ' + niceDate(e.last) }); }
  return out.sort((a, b) => b.over - a.over).slice(0, 8);
}
function visitSuggest(c) {
  const due = partsDue(c.id), trucks = [], above = [], seen = new Set(due.map((d) => normPn(d.pn)));
  for (const t of DB.by('truck', 'company').get(c.id) || []) for (const d of truckDue(t.id).due.filter((x) => x.dueIn <= 30 && !dueSkipped(t, x.pn)).slice(0, 4)) { const k = normPn(d.pn); if (seen.has(k)) continue; seen.add(k); const lp = lastPrice(d.pn, c.id), p = partIndex().byPn.get(k); trucks.push({ pn: d.pn, desc: d.desc || (p && p.f.desc) || '', qty: 1, price: (lp.mine || lp.any || {}).price || (p && p.f.price) || '', why: titleOf(t) + ', ' + (d.dueIn <= 0 ? 'due now' : 'due in about ' + Math.round(d.dueIn) + ' days') }); }
  for (const u of usualParts(c.id).slice(0, 15)) { const v = priceVerdict(u.k); if (v && v.gap > 0.1) { const p = partIndex().byPn.get(u.k); above.push((p ? p.f.pn : u.k) + ': they pay ' + money(u.price) + ', online middle price ' + money(v.med)); } }
  return { due, trucks: trucks.slice(0, 8), above: above.slice(0, 5) };
}
function briefNotes(c) {
  const rows = [], first = (DB.by('contact', 'company').get(c.id) || [])[0], notes = (DB.by('note', 'company').get(c.id) || []).filter((n) => !n.f.done).sort((a, b) => (b.f.pinned ? 1 : 0) - (a.f.pinned ? 1 : 0)).slice(0, 4);
  if (c.f.dock) rows.push('Gate or dock: ' + c.f.dock); if (first) rows.push('Ask for ' + [first.f.name, first.f.role, first.f.phone].filter(Boolean).join(', '));
  if (c.f.notes) rows.push(String(c.f.notes).replace(/\[[ xX]\]\s*/g, '').replace(/(^|\n)[#>*\-\s]+/g, '$1').replace(/\s*\n+\s*/g, '. ').slice(0, 300)); for (const n of notes) rows.push('Note: ' + String(n.f.text || '').slice(0, 200));
  return rows.length ? [['Before you walk in', rows]] : [];
}
function briefSuggest(c) {
  const s = visitSuggest(c), L = [], line = (x) => x.pn + '  ' + x.desc + (x.price ? '  ' + money(x.price) : '') + '  (' + x.why + ')';
  if (s.due.length) L.push(['Probably running low', s.due.map(line)]); if (s.trucks.length) L.push(['Due on their trucks', s.trucks.map(line)]); if (s.above.length) L.push(['Where you are above online', s.above]);
  return L;
}
Object.assign(ACT, {
  'brief-quote': (el) => { const c = DB.get(el.dataset.id), s = visitSuggest(c), lines = s.due.concat(s.trucks).map((x) => ({ pn: x.pn, desc: x.desc, qty: x.qty, price: x.price })); if (!lines.length) return toast('Nothing to suggest for them yet'); closeSheet(); quoteSheet(null, { company: c.id, lines }); },
  'brief-open': (el) => { closeSheet(); if (isWide() || S.tab === 'customers') { S.tab = 'customers'; S.stack = []; S.sel = null; } openRec('company', el.dataset.id, S.tab !== 'customers'); },
  'stop-undo': (el) => { DB.put('stop', el.dataset.id, { status: '' }); closeSheet(); render(); toast('Back on the route'); },
  'stop-brief': (el) => { const s = DB.get(el.dataset.id); if (s && s.f.company && DB.get(s.f.company)) ACT.brief({ dataset: { id: s.f.company } }); else if (s) ACT['stop-edit'](el); },
});

// ---------- after a stop: one sheet for what happened, the follow-up and a quote ----------
function wrapUp(stop) {
  const c = stop.f.company && DB.get(stop.f.company); if (!c || settings().wrapUp === false) return false;
  const quick = [['Tomorrow', 1], ['3 days', 3], ['1 week', 7], ['2 weeks', 14]];
  sheet('Delivered to ' + (c.f.name || stop.f.name), field({ k: 'text', label: 'Anything worth noting', type: 'textarea', ph: 'Who you saw, what they asked for' }, '') +
    '<div class="field"><span>Follow up</span><div class="chips">' + quick.map(([l, n]) => '<button type="button" class="chip" data-a="fu" data-n="' + n + '">' + l + '</button>').join('') + '</div><input name="followUp" id="f-followUp" type="date" class="inp" aria-label="Follow-up date"></div>' +
    '<label class="bar"><input type="checkbox" name="quote"> Start a quote for them next</label><label class="bar"><input type="checkbox" name="off"> Stop asking after each delivery</label><div><button type="button" class="btn sm quiet" data-a="stop-undo" data-id="' + stop.id + '">Not delivered after all</button></div>', {
    saveLabel: 'Done', onSave: (v) => {
      if (v.off) setSetting({ wrapUp: false });
      let fu = v.followUp, auto = false; if (!fu) { fu = remindFromText(v.text); auto = !!fu; }
      if (v.text.trim() || fu) DB.put('activity', null, { type: 'Visit', company: c.id, text: v.text.trim() || 'Delivered', date: today(), followUp: fu, done: false });
      closeSheet(); render(); if (v.quote) quoteSheet(null, { company: c.id }); else if (fu) toast('Logged. Follow-up ' + relDay(fu) + (auto ? ', from what you wrote' : '')); else if (v.text.trim()) toast('Logged');
    } });
  return true;
}

// logs saved by builds 11 to 24 were missing their date: give each one the day it was written
function datelessLogs() { let n = 0; for (const a of DB.all('activity')) { if (a.f.date || Store.isSample(a.id)) continue; const at = parseInt(String(a.m.text || a.m.type || '').slice(0, 9), 36); if (at > 1e12) { DB.put('activity', a.id, Object.assign({ date: dstr(new Date(at)) }, a.f.done == null ? { done: false } : {})); n++; } } return n; }

// ---------- invoices feed the rest of the app ----------
// An invoice that carries the parts of an open quote for the same customer closes that quote as won.
function autoWin() {
  let n = 0; const byCo = DB.by('invoice', 'company'), byInv = DB.by('line', 'invoice');
  for (const q of DB.all('quote')) {
    if ((q.f.status || 'Open') !== 'Open' || q.f.noAuto || !q.f.company || !(q.f.lines || []).length || !q.f.date) continue;
    const want = new Set(q.f.lines.map((l) => normPn(l.pn)).filter((k) => k.length >= 3)); if (!want.size) continue; const from = q.f.date.slice(0, 10), until = shiftDate(from, 90);
    const hit = (byCo.get(q.f.company) || []).filter((i) => i.f.date && i.f.date.slice(0, 10) >= from && i.f.date.slice(0, 10) <= until).sort((a, b) => a.f.date < b.f.date ? -1 : 1).find((i) => { const have = new Set((byInv.get(i.id) || []).map((l) => normPn(l.f.pn))); let m = 0; for (const k of want) if (have.has(k)) m++; return m >= Math.max(1, Math.ceil(want.size / 2)); });
    if (hit) { DB.put('quote', q.id, { status: 'Won', closed: hit.f.date.slice(0, 10), wonInvoice: hit.id, autoWon: true, autoAt: Date.now() }); n++; }
  }
  return n;
}
// A core charge typed on an invoice becomes a core to chase, the way imported invoices already work.
function autoCores() {
  let n = 0; const cores = DB.all('core');
  for (const l of DB.all('line')) {
    if (l.f.coreSeen || !(l.f.core || /\bCORE (CHARGE|DEPOSIT)\b/i.test(l.f.desc || '') || /#$/.test(String(l.f.pn || '').trim())) || !(num(l.f.total) > 0) || !l.f.company) continue;
    const pn = String(l.f.pn || '').replace(/[#*]+$/, ''), k = normPn(pn), day = (l.f.date || '').slice(0, 10), inv = l.f.invoice && DB.get(l.f.invoice);
    if (!cores.some((c) => c.f.company === l.f.company && normPn(c.f.pn) === k && (c.f.opened || '').slice(0, 10) === day)) { DB.put('core', null, { desc: 'Core, ' + pn, pn, company: l.f.company, direction: 'Owed by Customer', status: 'Open', amount: num(l.f.total), opened: day, due: shiftDate(day || today(), 30), notes: 'Billed on ' + ((inv && inv.f.number) || 'an invoice'), autoCore: true }); n++; }
    DB.put('line', l.id, { coreSeen: true });
  }
  return n;
}
SECTIONS.quote.unshift((q) => { const i = q.f.autoWon && q.f.wonInvoice && DB.get(q.f.wonInvoice); return i ? '<div class="banner"><span class="grow">Marked won by itself: invoice ' + esc(i.f.number || '') + ' on ' + esc(niceDate(i.f.date)) + ' carries these parts.</span><button class="btn sm" data-a="open" data-t="invoice" data-id="' + i.id + '">See it</button><button class="btn sm" data-a="win-undo" data-id="' + q.id + '">Not this one</button></div>' : ''; });
SECTIONS.invoice.unshift((i) => { const qs = DB.all('quote').filter((q) => q.f.wonInvoice === i.id); return qs.length ? '<div class="list">' + qs.map((q) => row('quote', q.id, q.f.title || 'Quote', 'Closed as won by this invoice', '<span class="num">' + money(q.f.total) + '</span>', true)).join('') + '</div>' : ''; });
ACT['win-undo'] = (el) => { DB.put('quote', el.dataset.id, { status: 'Open', closed: '', wonInvoice: '', autoWon: false, noAuto: true }); render(); toast('Quote reopened. It will be left alone from now on.'); };

// ---------- a competitor's deal: who to call ----------
function buyersOf(pn) {
  const by = new Map(); for (const s of partIndex().sold.get(normPn(pn)) || []) { if (!s.company) continue; let e = by.get(s.company); if (!e) by.set(s.company, e = { id: s.company, n: 0, qty: 0, last: '', price: 0 }); e.n++; e.qty += s.qty; if ((s.date || '') >= e.last) { e.last = s.date || ''; if (s.price) e.price = s.price; } }
  return [...by.values()].filter((e) => DB.get(e.id)).sort((a, b) => b.qty - a.qty);
}
SECTIONS.misc.push((r) => {
  if (!/deal/i.test(r.f.db || '')) return ''; const d = dealOf(r); if (!d.part) return ''; const rows = buyersOf(d.part.f.pn); if (!rows.length) return '<div class="muted small">None of your customers has bought ' + esc(d.part.f.pn) + ' yet.</div>';
  return '<section class="col" style="gap:8px"><h2>Customers who buy this <span class="muted">' + rows.length + '</span></h2><div class="muted small">Most bought first. These are the ones this deal could reach.</div><div class="list">' + rows.slice(0, 20).map((e) => { const under = d.price && e.price ? e.price - d.price : 0; return '<div class="row"><span class="tone ' + (under > 0.005 ? 'bad' : under < -0.005 ? 'ok' : '') + '"></span><button class="grow" data-a="open" data-t="company" data-id="' + e.id + '"><div class="t">' + esc(coName(e.id)) + '</div><div class="s wrap">' + esc(e.n + (e.n === 1 ? ' time' : ' times') + ', last ' + niceDate(e.last) + (e.price ? ' at ' + money(e.price) : '') + (under > 0.005 ? '. The deal is ' + money(under) + ' under that' : under < -0.005 ? '. You are already ' + money(-under) + ' under the deal' : '')) + '</div></button><span class="quick"><button class="btn" data-a="new" data-k="log" data-co="' + e.id + '" title="Log a call or visit">' + ic('log') + '<span>Log</span></button></span></div>'; }).join('') + '</div></section>';
});

// ---------- search that answers: a customer's name plus what you are looking for ----------
const ANSWER_SKIP = new Set(['the', 'and', 'for', 'buy', 'buys', 'bought', 'did', 'does', 'what', 'when', 'last', 'pay', 'paid', 'price', 'order', 'ordered', 'get', 'got', 'any', 'their', 'they', 'from', 'with', 'how', 'much', 'many', 'of', 'on', 'in', 'to', 'a', 'an']);
function answerSearch(q) {
  q = String(q || '').trim(); if (q.length < 5 || !/\s/.test(q)) return null;
  const cased = q.replace(/(^|\s)([a-z])/g, (m, a, b) => a + b.toUpperCase()), ms = findMentions(cased).filter((m) => m.t === 'company'), ids = [...new Set(ms.map((m) => m.id))]; if (ids.length !== 1) return null;
  let rest = cased; for (const m of ms.slice().reverse()) rest = rest.slice(0, m.start) + ' ' + rest.slice(m.end);
  const words = rest.toLowerCase().split(/[^a-z0-9.\-\/]+/).filter((w) => w.length > 1 && !ANSWER_SKIP.has(w)).map((w) => w.length > 3 ? w.replace(/s$/, '') : w); if (!words.length) return null;
  const ix = partIndex(), rows = usualParts(ids[0]).map((u) => { const p = ix.byPn.get(u.k); return { u, p, text: ((p ? p.f.pn + ' ' + (p.f.desc || '') + ' ' + (p.f.category || '') + ' ' + (p.f.brand || '') : '') + ' ' + u.k + ' ' + (u.desc || '')).toLowerCase() }; }).filter((x) => words.every((w) => x.text.includes(w) || x.text.replace(/[^a-z0-9]/g, '').includes(w.replace(/[^a-z0-9]/g, ''))));
  return { company: DB.get(ids[0]), words, rows: rows.slice(0, 12) };
}
function answerHtml(q) {
  const a = answerSearch(q); if (!a || !a.company) return '';
  return '<section class="col" style="gap:8px"><div class="bar"><h2 class="grow">' + esc(a.company.f.name) + ': ' + esc(a.words.join(' ')) + '</h2><button class="btn sm quiet" data-a="open" data-t="company" data-id="' + a.company.id + '">Open customer</button></div>' +
    (a.rows.length ? '<div class="list">' + a.rows.map(({ u, p }) => '<button class="row" data-a="open-pn" data-pn="' + esc(p ? p.f.pn : u.k) + '">' + kico('part') + '<span class="grow"><div class="t pn">' + esc(p ? p.f.pn : u.k) + '</div><div class="s two">' + esc((p && p.f.desc) || u.desc || '') + '</div></span><span class="r"><div class="num">' + money(u.price) + '</div><div class="s">' + u.n + (u.n === 1 ? ' time' : ' times') + ', last ' + esc(niceDate(u.last)) + '</div></span></button>').join('') + '</div>' : '<div class="list"><div class="empty">They have not bought anything matching that.</div></div>') + '</section>';
}
