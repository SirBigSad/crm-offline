// ===== picks.js — won this month, notes on photos, a logo and a cleaner printed page, the monthly report, the calendar =====

// ---------- quotes won this month: marked by hand, or by an invoice that carries the same parts ----------
function wonIn(ym) { const all = DB.all('quote'), won = all.filter((q) => q.f.status === 'Won' && ymOf(q.f.closed || q.f.date) === ym), lost = all.filter((q) => q.f.status === 'Lost' && ymOf(q.f.closed || q.f.date) === ym), made = all.filter((q) => ymOf(q.f.date) === ym), sum = (l) => l.reduce((s, q) => s + num(q.f.total), 0); return { won, lost, made, wonSum: sum(won), lostSum: sum(lost), madeSum: sum(made), auto: won.filter((q) => q.f.autoWon).length }; }
const wonLine = (ym) => { const w = wonIn(ym); return w.won.length ? '<button class="row" data-a="won-list" data-ym="' + ym + '"><span class="grow"><div class="t">Quotes won this month</div><div class="s">' + w.won.length + (w.won.length === 1 ? ' quote' : ' quotes') + (w.auto ? ', ' + w.auto + ' matched to an invoice' : '') + '</div></span><span class="r num">' + cash0(w.wonSum) + '</span></button>' : ''; };
ACT['won-list'] = (el) => { const w = wonIn(el.dataset.ym); sheet('Quotes won', '<div class="list">' + w.won.map((q) => '<button class="row" data-a="won-open" data-id="' + q.id + '"><span class="grow"><div class="t">' + esc(coName(q.f.company) || q.f.title) + '</div><div class="s">' + esc((q.f.title || 'Quote') + (q.f.autoWon && DB.get(q.f.wonInvoice) ? ', on invoice ' + (DB.get(q.f.wonInvoice).f.number || '') : '')) + '</div></span><span class="r num">' + money(q.f.total) + '</span></button>').join('') + '</div>'); };
ACT['won-open'] = (el) => { closeSheet(); openRec('quote', el.dataset.id); };

// ---------- photos ----------
if (typeof SECTIONS !== 'undefined') SECTIONS.truck.push((t) => photoStrip('truck', t.id));

// ---------- the shop's own logo, for quotes and reports. One small synced record. ----------
const shopLogo = () => { const r = DB.get('logo'); return r && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(r.f.data || '') ? r.f.data : ''; };
function logoData(im) {
  const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, 520 / w, 200 / h), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
  const png = c.toDataURL('image/png'); if (png.length < 160000) return png; g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.85);
}
const logoSetting = () => { const l = shopLogo(); return '<div class="field"><span>Logo on quotes and reports</span>' + (l ? '<div class="logo-box"><img src="' + l + '" alt="Your logo"></div>' : '') + '<div class="row-btns"><button class="btn" data-a="pick" data-kind="logo">' + (l ? 'Change the logo' : 'Choose a picture') + '</button>' + (l ? '<button class="btn quiet" data-a="logo-off">Remove</button>' : '') + '</div></div>'; };
ACT['logo-off'] = () => { const old = shopLogo(); DB.put('setting', 'logo', { data: '' }); renderMain(); toast('Logo removed', () => { DB.put('setting', 'logo', { data: old }); renderMain(); }); };

// ---------- the monthly report ----------
const monthLong = (ym) => new Date(ym + '-15T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
function reportData(ym) {
  const A = DB.all('invoice').filter((i) => i.f.date), day = ym === ymOf(today()) ? +today().slice(8, 10) : 31, inv = A.filter((i) => ymOf(i.f.date) === ym), ids = new Set(inv.map((i) => i.id)), sum = (l) => l.reduce((s, i) => s + num(i.f.total), 0);
  const upTo = (m) => A.filter((i) => ymOf(i.f.date) === m && +String(i.f.date).slice(8, 10) <= day), prev = sum(upTo(shiftMonth(ym, -1))), year = sum(upTo(shiftMonth(ym, -12)));
  const co = new Map(), first = new Map(); for (const i of A) { const k = i.f.company; if (!k || !DB.get(k)) continue; const d = String(i.f.date).slice(0, 10); if (!first.has(k) || d < first.get(k)) first.set(k, d); }
  for (const i of inv) { const e = co.get(i.f.company || '') || { id: i.f.company || '', n: 0, sum: 0 }; e.n++; e.sum += num(i.f.total); co.set(i.f.company || '', e); }
  const parts = new Map(); for (const l of DB.all('line')) { if (!ids.has(l.f.invoice) || !l.f.pn) continue; const k = normPn(l.f.pn), e = parts.get(k) || { pn: l.f.pn, desc: l.f.desc || '', qty: 0, sum: 0 }, q = num(l.f.qty); e.qty += q; e.sum += l.f.total != null && l.f.total !== '' ? num(l.f.total) : q * num(l.f.price); parts.set(k, e); }
  // "first order" only means something once the app holds earlier months too
  const old = [...first.values()].some((d) => ymOf(d) < ym), acts = DB.all('activity').filter((a) => ymOf(a.f.date) === ym), stops = DB.all('stop').filter((s) => ymOf(s.f.date) === ym && s.f.status === 'done').length, c = commission(ym);
  return { ym, part: ym === ymOf(today()), sold: sum(inv), n: inv.length, prev, year, goal: num(settings().goal), cos: [...co.values()].sort((a, b) => b.sum - a.sum), parts: [...parts.values()].filter((p) => p.sum > 0).sort((a, b) => b.sum - a.sum), fresh: old ? [...first].filter(([, d]) => ymOf(d) === ym).map(([k]) => k) : [], visits: acts.filter((a) => /visit/i.test(a.f.type || '')).length, calls: acts.filter((a) => /call/i.test(a.f.type || '')).length, stops, w: wonIn(ym), profit: c.profit, costed: c.costed, lines: c.lines,
    quiet: ym === ymOf(today()) ? [...agg().co].filter(([k, e]) => e.ratio >= 1.5 && e.spend12 > 0 && DB.get(k)).sort((a, b) => b[1].spend12 - a[1].spend12).slice(0, 5).map(([k, e]) => ({ id: k, days: e.days, cycle: Math.round(e.cycle) })) : [] };
}
const pdHead = (title, sub) => { const s = settings(), l = shopLogo(); return '<div class="pd-head"><div>' + (l ? '<img class="pd-logo" src="' + l + '" alt="">' : '<div class="pd-shop">' + esc(s.shop || '') + '</div>') + '<div>' + esc((l && s.shop ? s.shop + ', p' : 'P') + 'arts department') + '</div>' + (s.rep ? '<div>' + esc(s.rep) + '</div>' : '') + '</div><div class="pd-right"><div class="pd-title">' + esc(title) + '</div><div>' + esc(sub || '') + '</div></div></div>'; };
function reportHtml(ym, opt) {
  const d = reportData(ym), o = opt || {}, against = (was, word) => (was > 0 ? (d.sold >= was ? '+' : '\u2212') + Math.abs(Math.round((d.sold / was - 1) * 100)) + '% against ' + word : ''), same = d.part ? ' at this point' : '', fig = (b, s) => '<div><b>' + esc(b) + '</b><span>' + esc(s) + '</span></div>', c = (id) => esc(coName(id) || 'No customer');
  const figs = [fig(cash0(d.sold), 'sold on ' + d.n + (d.n === 1 ? ' invoice' : ' invoices')), d.goal ? fig(Math.round(d.sold / d.goal * 100) + '%', 'of the ' + cash0(d.goal) + ' goal') : '', fig(String(d.cos.filter((x) => x.id).length), 'customers bought'), d.w.won.length ? fig(cash0(d.w.wonSum), 'in ' + d.w.won.length + (d.w.won.length === 1 ? ' quote won' : ' quotes won')) : ''].join('');
  const cmp = [against(d.prev, 'last month' + same), against(d.year, 'a year ago' + same)].filter(Boolean).join(', ');
  const did = [d.stops && d.stops + (d.stops === 1 ? ' delivery' : ' deliveries'), d.visits && d.visits + (d.visits === 1 ? ' visit logged' : ' visits logged'), d.calls && d.calls + (d.calls === 1 ? ' call logged' : ' calls logged'), d.w.made.length && d.w.made.length + (d.w.made.length === 1 ? ' quote written' : ' quotes written') + ' for ' + cash0(d.w.madeSum), d.w.lost.length && d.w.lost.length + (d.w.lost.length === 1 ? ' quote lost' : ' quotes lost') + ' (' + cash0(d.w.lostSum) + ')'].filter(Boolean);
  return pdHead('Monthly report', monthLong(ym) + (d.part ? ', so far' : '')) + '<div class="pd-figs">' + figs + '</div>' + (cmp ? '<p>' + esc(cmp) + '.</p>' : '') + (o.profit && d.costed ? '<p>Profit ' + cash0(d.profit) + ', on the ' + d.costed + ' of ' + d.lines + ' lines where the cost is known.</p>' : '') + (o.say ? '<h3 class="pd-h">Notes</h3><p>' + esc(o.say).replace(/\n/g, '<br>') + '</p>' : '') +
    (d.cos.length ? '<h3 class="pd-h">Top customers</h3><table class="pd-table"><tr><th>Customer</th><th class="n">Invoices</th><th class="n">Sold</th></tr>' + d.cos.slice(0, 10).map((x) => '<tr><td>' + c(x.id) + '</td><td class="n">' + x.n + '</td><td class="n">' + money(x.sum) + '</td></tr>').join('') + '</table>' : '<p>No invoices this month.</p>') +
    (d.parts.length ? '<h3 class="pd-h">Top parts</h3><table class="pd-table"><tr><th>Part</th><th>Description</th><th class="n">Qty</th><th class="n">Sold</th></tr>' + d.parts.slice(0, 10).map((x) => '<tr><td class="pn">' + esc(x.pn) + '</td><td>' + esc(x.desc) + '</td><td class="n">' + x.qty + '</td><td class="n">' + money(x.sum) + '</td></tr>').join('') + '</table>' : '') +
    (did.length ? '<h3 class="pd-h">Work done</h3><p>' + esc(did.join(', ')) + '.</p>' : '') + (d.fresh.length ? '<h3 class="pd-h">First orders</h3><p>' + d.fresh.map(c).join(', ') + '</p>' : '') + (o.quiet && d.quiet.length ? '<h3 class="pd-h">Gone quiet</h3>' + d.quiet.map((q) => '<div class="pd-line">' + c(q.id) + ', no order in ' + q.days + ' days, usually every ' + q.cycle + '</div>').join('') : '') + '<div class="pd-foot">Made ' + esc(niceDate(today(), { month: 'long', day: 'numeric', year: 'numeric' })) + ' from the invoices, quotes and logs in the app.</div>';
}
ACT.report = (el) => {
  const now = ymOf(today()), first = (el && el.dataset && el.dataset.ym) || (+today().slice(8, 10) <= 5 ? shiftMonth(now, -1) : now), months = Array.from({ length: 12 }, (_, i) => shiftMonth(now, -i)), label = (m) => monthLong(m) + (m === now ? ' (so far)' : '');
  sheet('Monthly report', field({ k: 'ym', label: 'Month', type: 'select', options: months.map(label) }, label(first)) + field({ k: 'say', label: 'Anything to say to the boss', type: 'textarea', ph: 'Leave empty for just the numbers' }, '') + '<label class="bar"><input type="checkbox" name="quiet" checked> Customers who have gone quiet</label><label class="bar"><input type="checkbox" name="profit"> Profit, where the cost is known</label><div class="muted small">Your commission is never on it.' + (shopLogo() ? '' : ' Add your logo in Settings, Shop.') + '</div>', { saveLabel: 'Print or save as PDF', onSave: (v) => { const ym = months.find((m) => label(m) === v.ym) || first; closeSheet(); printDoc('Report ' + monthLong(ym), reportHtml(ym, v)); } });
};

// ---------- the calendar: stops and follow-ups go into it, one way, and nothing of yours in it is touched ----------
function calEvents() {
  const from = shiftDate(today(), -7), to = shiftDate(today(), 90), out = [], ok = (d) => d >= from && d <= to;
  for (const s of DB.all('stop')) { const d = String(s.f.date || '').slice(0, 10); if (!ok(d) || Store.isSample(s.id)) continue; const c = s.f.company && DB.get(s.f.company); out.push({ id: s.id, date: d, title: 'Stop: ' + ((c && c.f.name) || s.f.name || 'delivery') + (s.f.status === 'done' ? ' (done)' : ''), where: c ? addrOf(c) : '', text: [s.f.note, c && c.f.dock ? 'Gate or dock: ' + c.f.dock : ''].filter(Boolean).join('\n') }); }
  for (const x of followUps()) { const a = x.r, d = String(a.f.followUp || '').slice(0, 10); if (!ok(d) || Store.isSample(a.id)) continue; const c = a.f.company && DB.get(a.f.company); out.push({ id: a.id + '-fu', date: d, title: 'Follow up: ' + ((c && c.f.name) || 'a note'), where: '', text: [a.f.text, c && c.f.phone].filter(Boolean).join('\n') }); }
  return out.sort((a, b) => (a.date + a.id < b.date + b.id ? -1 : 1));
}
function icsText(list) {
  const e = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1'), d = (s) => s.replace(/-/g, ''), now = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  // a calendar file's lines may not pass 75 bytes; longer ones carry on, indented, on the next
  const fold = (l) => { const out = []; let cur = '', n = 0; for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; } out.push(cur); return out.join('\r\n'); };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CRM Offline//EN', 'CALSCALE:GREGORIAN'].concat(...list.map((x) => ['BEGIN:VEVENT', 'UID:' + x.id + '@crm-offline', 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + d(x.date), 'DTEND;VALUE=DATE:' + d(shiftDate(x.date, 1)), 'SUMMARY:' + e(x.title), x.where ? 'LOCATION:' + e(x.where) : '', x.text ? 'DESCRIPTION:' + e(x.text) : '', 'TRANSP:TRANSPARENT', 'END:VEVENT'].filter(Boolean)), ['END:VCALENDAR']).map(fold).join('\r\n') + '\r\n';
}
const calHost = () => !!(HOST && HOST.calendar);
let CAL_ON = false, CAL_SENT = '', _calT = 0;
async function calPush(ask) {
  const l = calEvents(), j = JSON.stringify(l); if (!ask && j === CAL_SENT) return true;
  const r = await HOST.calendar(j, !!ask), ok = r && r.status === 200; if (ok) CAL_SENT = j; else if (r && r.status === 403) { CAL_ON = false; await DISK.kvSet('calOn', 0); } return ok ? l.length : false;
}
// kept up a few seconds after anything changes, only on a phone where it was turned on
function calSoon() { if (!CAL_ON || !calHost()) return; clearTimeout(_calT); _calT = setTimeout(() => calPush(false).catch(() => {}), 6000); }
if (typeof AFTER_MAIN !== 'undefined') AFTER_MAIN.push(calSoon);
const loadCal = async () => { CAL_ON = !!(await DISK.kvGet('calOn')); };
Object.assign(ACT, {
  'cal-sheet': () => { const l = calEvents(), n = l.filter((x) => x.date >= today()).length, what = '<p>' + (n ? n + (n === 1 ? ' stop or follow-up is' : ' stops and follow-ups are') + ' coming up in the next three months.' : 'No stops or follow-ups are coming up.') + '</p>';
    if (calHost()) return sheet('Calendar', what + '<div class="muted small">They go into a calendar of their own on this phone, called CRM Offline. Your other calendars are never touched. Change things here, not in the calendar: it follows this app, not the other way round.</div><div class="row-btns">' + (CAL_ON ? '<button class="btn go" data-a="cal-now">Update it now</button><button class="btn" data-a="cal-off">Turn off and remove it</button>' : '<button class="btn go" data-a="cal-on">Put them in my calendar</button>') + '</div>');
    sheet('Calendar', what + '<div class="muted small">Saves a calendar file. Open it and Outlook, Google or Apple Calendar takes the stops and follow-ups in. It is a copy from now: save it again after changes, and most calendars replace the old ones instead of doubling them. On the phone app this keeps itself up to date.</div><div class="row-btns"><button class="btn go" data-a="cal-file"' + (l.length ? '' : ' disabled') + '>Save the calendar file</button></div>'); },
  'cal-on': async () => { closeSheet(); const n = await calPush(true); if (n === false) return toast('The calendar was not allowed. You can allow it in the phone’s settings for this app.'); CAL_ON = true; await DISK.kvSet('calOn', 1); toast(n + (n === 1 ? ' entry' : ' entries') + ' in the CRM Offline calendar'); },
  'cal-now': async () => { closeSheet(); CAL_SENT = ''; const n = await calPush(true); toast(n === false ? 'The calendar could not be updated' : 'Calendar updated'); },
  'cal-off': async () => { closeSheet(); CAL_ON = false; CAL_SENT = ''; clearTimeout(_calT); await DISK.kvSet('calOn', 0); await HOST.calendar('', true); toast('The CRM Offline calendar is removed'); },
  'cal-file': () => { closeSheet(); saveText('crm-offline-calendar.ics', icsText(calEvents())); },
});
