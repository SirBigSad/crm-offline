// ===== insights2.js — Insights: one period shared by the tools that look back, and every headline number opens the records behind it =====

// ---------- the records behind a number ----------
const DRILLS = [];
const dr = (title, recs) => { DRILLS.push({ title, ids: recs.map((r) => typeof r === 'string' ? r : r && r.id).filter(Boolean) }); return DRILLS.length - 1; };
ACT.drill = (el) => {
  const d = DRILLS[+el.dataset.ix]; if (!d) return; const recs = d.ids.map((id) => DB.get(id)).filter(Boolean), money$ = recs.filter((r) => r.t === 'invoice' || r.t === 'quote'), sum = money$.reduce((s, r) => s + num(r.f.total), 0);
  const one = (r) => '<button class="row" data-a="drill-open" data-t="' + r.t + '" data-id="' + r.id + '">' + kico(r.t) + '<span class="grow"><div class="t">' + esc(r.t === 'activity' ? (coName(r.f.company) || r.f.type || 'Log') : r.t === 'invoice' ? 'Invoice ' + (r.f.number || '') : titleOf(r)) + '</div><div class="s two">' + esc(r.t === 'activity' ? [r.f.type, niceDate(r.f.date), r.f.text].filter(Boolean).join('  •  ') : r.t === 'invoice' ? [coName(r.f.company), niceDate(r.f.date)].filter(Boolean).join('  •  ') : subOf(r)) + '</div></span>' + (r.t === 'invoice' || r.t === 'quote' ? '<span class="r num">' + money(r.f.total) + '</span>' : '') + '</button>';
  sheet(d.title, '<div class="muted">' + recs.length + (recs.length === 1 ? ' record' : ' records') + (money$.length ? ', ' + money(sum) + ' in all' : '') + (recs.length > 200 ? '. The first 200 are shown.' : '') + '</div>' + (recs.length ? '<div class="list">' + recs.slice(0, 200).map(one).join('') + '</div>' : '<div class="list"><div class="empty">Nothing behind this number.</div></div>'), { big: true });
};
ACT['drill-open'] = (el) => { if (!isWide()) closeSheet(); if (el.dataset.t === 'activity') { closeSheet(); logSheet({ id: el.dataset.id }); } else openRec(el.dataset.t, el.dataset.id); };

// ---------- one period for every tool that looks back ----------
const PERIODS = [['7', '7 days'], ['30', '30 days'], ['month', 'This month'], ['last', 'Last month'], ['90', '90 days'], ['365', '12 months'], ['all', 'All time']];
function period() {
  const v = S.f.iperiod || '30', t = today(), ym = ymOf(t), label = (PERIODS.find((p) => p[0] === v) || PERIODS[1])[1];
  if (v === 'all') return { from: '', to: '9999', label: 'all time' };
  if (v === 'month') return { from: ym + '-01', to: ym + '-31', label: 'this month' };
  if (v === 'last') { const pm = shiftMonth(ym, -1); return { from: pm + '-01', to: pm + '-31', label: 'last month' }; }
  return { from: shiftDate(t, -(+v - 1)), to: t, label: 'the last ' + label };
}
const inPeriod = (date, p) => { const d = String(date || '').slice(0, 10); return !!d && d >= p.from && d <= p.to; };
const periodBar = () => '<div class="bar"><div class="chips grow">' + PERIODS.map(([v, l]) => chip('iperiod', v === '30' ? '' : v, l)).join('') + '</div></div>';

TOOL.winrate = () => {
  const p = period(), by = new Map(), reasons = new Map(), co = new Map(), wonQ = [], lostQ = [];
  for (const q of DB.all('quote')) { const st = q.f.status || 'Open'; if ((st !== 'Won' && st !== 'Lost') || !inPeriod(q.f.closed || q.f.date, p)) continue; const m = ymOf(q.f.closed || q.f.date), e = by.get(m) || { w: 0, l: 0, qs: [] }; e.qs.push(q); if (st === 'Won') { e.w++; wonQ.push(q); } else { e.l++; lostQ.push(q); const r = q.f.lostReason || 'Not recorded', a = reasons.get(r) || []; a.push(q); reasons.set(r, a); } by.set(m, e); const c = co.get(q.f.company) || { w: 0, l: 0 }; c[st === 'Won' ? 'w' : 'l']++; co.set(q.f.company, c); }
  const W = wonQ.length, Lz = lostQ.length;
  return periodBar() + (!W && !Lz ? '<div class="list"><div class="empty">No quotes were marked won or lost in ' + p.label + '. Pick a longer period, or mark a quote Won or Lost from its page.</div></div>' :
    '<div class="stats">' + fact(Math.round(W / (W + Lz) * 100) + '%', 'win rate, ' + p.label, dr('Quotes closed in ' + p.label, wonQ.concat(lostQ))) + fact(String(W), 'won, ' + moneyShort(sumTot(wonQ)), dr('Quotes won in ' + p.label, wonQ)) + fact(String(Lz), 'lost, ' + moneyShort(sumTot(lostQ)), dr('Quotes lost in ' + p.label, lostQ)) + '</div><div class="grid2"><div class="panel k-quote"><h3>By month</h3>' + barsTable([...by].sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 12).map(([m, e]) => [monthName(m, { month: 'short', year: 'numeric' }), e.w / (e.w + e.l) * 100, Math.round(e.w / (e.w + e.l) * 100) + '%  ' + e.w + ' of ' + (e.w + e.l), null, dr('Quotes closed in ' + monthName(m), e.qs)])) + '</div><div class="panel k-quote"><h3>Why quotes were lost</h3>' + (reasons.size ? barsTable([...reasons].sort((a, b) => b[1].length - a[1].length).map(([r, a]) => [r, a.length, String(a.length), null, dr('Lost: ' + r, a)])) : '<div class="muted">None lost.</div>') + '</div></div>' +
    '<section class="col" style="gap:8px"><h3>By customer</h3>' + listOf([...co].filter(([id]) => id).sort((a, b) => (b[1].w + b[1].l) - (a[1].w + a[1].l)).slice(0, 40).map(([id, c]) => irow('company', id, coName(id), c.w + ' won, ' + c.l + ' lost', pill(Math.round(c.w / (c.w + c.l) * 100) + '%', c.w >= c.l ? 'ok' : 'warn'), c.w >= c.l ? 'ok' : 'warn')), '') + '</section>');
};
TOOL.weekly = () => {
  const p = period(), acts = DB.all('activity').filter((a) => inPeriod(a.f.date, p)).sort((a, b) => a.f.date < b.f.date ? 1 : -1), types = new Map(); for (const a of acts) { const k = a.f.type || 'Log', g = types.get(k) || []; g.push(a); types.set(k, g); }
  const cos = [...new Set(acts.map((a) => a.f.company).filter(Boolean))];
  return periodBar() + '<div class="stats">' + fact(String(acts.length), 'logged in ' + p.label, dr('Logged in ' + p.label, acts)) + [...types].map(([t, g]) => fact(String(g.length), t.toLowerCase() + (g.length === 1 ? '' : 's'), dr(t + 's in ' + p.label, g))).join('') + fact(String(cos.length), 'customers touched', dr('Customers touched in ' + p.label, cos)) + '</div>' + listOf(acts.slice(0, S.limit).map((a) => irow('company', a.f.company, coName(a.f.company) || a.f.type, a.f.text, '<span class="muted small">' + esc((a.f.type || '') + ', ' + niceDate(a.f.date)) + '</span>')), 'Nothing logged in ' + p.label + '. Log a visit or call from any customer, or with Add.', acts.length);
};
TOOL_BY_ID.weekly[1] = 'Visits and calls'; TOOL_BY_ID.weekly[2] = 'What you logged in the period you pick';
TOOL_BY_ID.winrate[2] = 'Win rate, and why quotes were lost, for the period you pick';
TOOL.pricechg = () => {
  const p = period(), out = [];
  for (const [k, a] of partIndex().sold) { const pr = a.filter((s) => s.price); if (pr.length < 4) continue; const sorted = pr.map((s) => s.price).sort((x, y) => x - y), med = sorted[sorted.length >> 1]; for (const s of pr) if (inPeriod(s.date, p) && Math.abs(s.price - med) / med >= 0.1) out.push({ k, s, med, off: (s.price - med) / med }); }
  out.sort((a, b) => Math.abs(b.off) - Math.abs(a.off)); const under = out.filter((x) => x.off < 0), over = out.filter((x) => x.off > 0), inv = (list) => [...new Set(list.map((x) => x.s.invoice).filter(Boolean))];
  return periodBar() + '<div class="stats">' + fact(String(under.length), 'lines priced under usual', dr('Invoices with a line under its usual price', inv(under))) + fact(String(over.length), 'lines priced over usual', dr('Invoices with a line over its usual price', inv(over))) + '</div><div class="muted small">Invoice lines from ' + p.label + ' priced 10% or more away from that part\'s usual price.</div>' +
    listOf(out.slice(0, S.limit).map(({ k, s, med, off }) => { const pt = partIndex().byPn.get(k); return '<button class="row" data-a="open-pn" data-pn="' + esc(k) + '"><span class="tone ' + (off < 0 ? 'bad' : 'ok') + '"></span><span class="grow"><div class="t pn">' + esc(pt ? pt.f.pn : k) + '</div><div class="s wrap">' + esc([coName(s.company), niceDate(s.date), 'usual ' + money(med)].filter(Boolean).join('  •  ')) + '</div></span><span class="r"><div class="num">' + money(s.price) + '</div>' + pill((off > 0 ? '+' : '−') + Math.abs(Math.round(off * 100)) + '%', off < 0 ? 'bad' : 'ok') + '</span></button>'; }), 'No lines in ' + p.label + ' are far from their usual price.', out.length);
};
TOOL_BY_ID.pricechg[2] = 'Lines priced 10% or more off their usual, for the period you pick';
