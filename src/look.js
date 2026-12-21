// ===== look.js — the headline figure at the top of a screen, small trend lines, and the green or red chips beside prices =====
const GP_LOW = 0.15;            // a margin under this shows red
const cash0 = (v) => (v < 0 ? '-' : '') + '$' + Math.round(Math.abs(num(v))).toLocaleString('en-US');
const bare = (v) => money(v).replace('$', '');
const pct1 = (v) => (Math.round(v * 1000) / 10).toFixed(1) + '%';
const gpPill = (gp) => gp ? '<span class="pill gp ' + (gp < GP_LOW ? 'bad' : 'ok') + '">' + pct1(gp) + '</span>' : '';
// a customer's price against trade: under trade is red, over is green, the same says so
function vsPill(price, trade) { price = num(price); trade = num(trade); if (!price || !trade) return ''; const d = (price - trade) / trade; return Math.abs(d) < 0.0005 ? '<span class="pill vs">Trade</span>' : '<span class="pill vs ' + (d < 0 ? 'bad' : 'ok') + '">' + (d > 0 ? '+' : '−') + pct1(Math.abs(d)) + '</span>'; }
function miniLine(vals, tone, label, says) {
  if (!vals || vals.length < 2 || !vals.some((v) => v > 0)) return '';
  const W = 120, H = 56, top = Math.max(...vals, 1), X = (i) => W * i / (vals.length - 1), Y = (v) => 4 + (H - 10) * (1 - v / top), pts = vals.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' '), c = 'var(--' + (tone || 'ok') + ')';
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label || 'Trend') + '"' + (says ? ' data-read="' + esc(JSON.stringify(says.map((t, i) => [i / (vals.length - 1), t]))) + '"' : '') + '><polygon points="0,' + H + ' ' + pts + ' ' + W + ',' + H + '" fill="' + c + '" fill-opacity="0.12"/><polyline points="' + pts + '" fill="none" stroke="' + c + '" stroke-width="2" stroke-linejoin="round"/></svg>';
}
function heroHtml(o) {
  return '<section class="hero"><div class="grow">' + (o.cap ? '<div class="cap">' + esc(o.cap) + '</div>' : '') + '<div class="big">' + esc(o.big) + '</div>' + (o.delta ? '<div class="delta ' + (o.tone || '') + '">' + o.delta + '</div>' : '') + (o.note ? '<div class="cap">' + esc(o.note) + '</div>' : '') + '</div>' + (o.svg ? '<div class="side">' + o.svg + (o.side ? '<div>' + esc(o.side) + '</div>' : '') + '</div>' : '') + '</section>';
}
// the last twelve calendar months, oldest first, as 'YYYY-MM'
const mon12 = (m) => new Date(m + '-15T12:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
const last12 = () => { const out = [], ym = ymOf(today()); for (let i = 11; i >= 0; i--) out.push(shiftMonth(ym, -i)); return out; };
function partHero(p, sold) {
  const f = p.f, trade = num(f.bzTrade), net = num(f.bzNet), priced = sold.filter((s) => s.price);
  const big = trade || (priced[0] && priced[0].price) || num(f.price); if (!big) return '';
  const gp = trade && net && typeof blazeGp === 'function' ? blazeGp(f) : 0;
  const months = last12(), per = new Map(months.map((m) => [m, 0])); let n12 = 0; for (const s of sold) { const m = ymOf(s.date); if (per.has(m)) { per.set(m, per.get(m) + (num(s.qty) || 1)); n12 += num(s.qty) || 1; } }
  return heroHtml({ big: money(big), delta: gp ? (trade - net >= 0 ? '+' : '−') + money(Math.abs(trade - net)) + '<span>' + pct1(gp) + ' GP</span>' : '', tone: gp ? (gp < GP_LOW ? 'down' : 'up') : '',
    note: trade ? 'Trade' + (f.bzBy ? ', ' + f.bzBy : '') : priced[0] ? 'Last sold, ' + niceDate(priced[0].date) : 'List price',
    svg: n12 ? miniLine(months.map((m) => per.get(m)), 'ok', 'Units sold each month over the last 12 months', months.map((m) => mon12(m) + ': ' + per.get(m) + ' sold')) : '', side: n12 ? n12 + ' sold in 12 months' : '' });
}
function companyHero(c, e) {
  if (!e || !e.spend12) return '';
  const t0 = today(), a = shiftDate(t0, -365), b = shiftDate(t0, -730), months = last12(), per = new Map(months.map((m) => [m, 0])); let prev = 0, back = 0;
  for (const i of DB.by('invoice', 'company').get(c.id) || []) { const d = String(i.f.date || '').slice(0, 10), amt = num(i.f.total); if (!d) continue; if (d < a && d >= b) prev += amt; if (d >= a && amt < 0) back -= amt; const m = ymOf(d); if (per.has(m)) per.set(m, per.get(m) + amt); }
  const diff = e.spend12 - prev, up = diff >= 0;
  return heroHtml({ cap: 'Bought in the last 12 months' + (back >= 1 ? ', after ' + cash0(back) + ' returned' : ''), big: cash0(e.spend12), delta: prev > 0 ? (up ? '+' : '−') + cash0(Math.abs(diff)) + '<span>' + (up ? '+' : '−') + pct1(Math.abs(diff) / prev) + ' on the year before</span>' : '', tone: up ? 'up' : 'down',
    svg: miniLine(months.map((m) => Math.max(0, per.get(m))), prev > 0 && !up ? 'bad' : 'ok', 'Spend each month over the last 12 months', months.map((m) => mon12(m) + ': ' + cash0(Math.max(0, per.get(m))))) });
}
// Today: the month so far against last month to the same day, with the running totals drawn as two lines
function todayHero() {
  const ym = ymOf(today()), pm = shiftMonth(ym, -1), cap = +today().slice(8, 10), all = DB.all('invoice'), cur = all.filter((i) => ymOf(i.f.date) === ym), prev = all.filter((i) => ymOf(i.f.date) === pm);
  if (!cur.length && !prev.length) return '';
  const cum = (a) => { const d = new Array(32).fill(0); for (const i of a) d[Math.min(31, +String(i.f.date).slice(8, 10) || 0)] += num(i.f.total); for (let k = 1; k <= 31; k++) d[k] += d[k - 1]; return d; };
  const c = cum(cur), p = cum(prev), now = c[cap], was = p[cap], diff = now - was, up = diff >= 0, top = Math.max(now, p[31], 1), W = 350, H = 96, X = (d) => W * d / 31, Y = (v) => 4 + (H - 8) * (1 - Math.max(0, v) / top);
  const line = (d, n) => d.slice(0, n + 1).map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' '), name = (m) => new Date(m + '-15T12:00:00').toLocaleDateString('en-US', { month: 'long' });
  return '<section class="col" style="gap:8px">' + heroHtml({ cap: 'Invoiced this month', big: cash0(now), delta: was > 0 ? (up ? '+' : '−') + cash0(Math.abs(diff)) + '<span>' + (up ? '+' : '−') + pct1(Math.abs(diff) / was) + ' on ' + esc(name(pm)) + ' to date</span>' : '', tone: up ? 'up' : 'down' }) +
    '<svg class="pace" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Running invoice total this month against last month" data-read="' + esc(JSON.stringify(c.slice(1, cap + 1).map((v, k) => [X(k + 1) / W, name(ym).slice(0, 3) + ' ' + (k + 1) + ': ' + cash0(v) + ' so far']))) + '"><polyline points="' + line(p, 31) + '" fill="none" stroke="var(--faint)" stroke-width="1.5" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/><polygon points="0,' + H + ' ' + line(c, cap) + ' ' + X(cap).toFixed(1) + ',' + H + '" fill="var(--ok)" fill-opacity="0.10"/><polyline points="' + line(c, cap) + '" fill="none" stroke="var(--ok)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>' +
    '<div class="legend small"><span><span class="dot8 ok"></span>' + esc(name(ym)) + '</span><span><span class="dot8" style="background:var(--faint)"></span>' + esc(name(pm)) + '</span></div></section>';
}
// PACCAR warehouses: one bar each, the home warehouse first and in green
function whBars(list, home, at) {
  const top = Math.max(1, ...list.map((e) => num(e.q)));
  return '<div class="whs' + (at ? staleCls(Date.now() - num(at)) : '') + '">' + list.map((e) => '<button class="wh' + (home(e) ? ' home' : '') + '" data-a="wh-say" data-c="' + esc(e.c) + '" data-q="' + num(e.q) + '"' + (e.nof ? ' data-nof="1"' : '') + '><span class="c">' + esc(e.c + (e.star ? '*' : '')) + '</span><span class="track"><i style="width:' + Math.round(100 * Math.max(0, num(e.q)) / top) + '%"' + (e.q > 0 ? '' : ' hidden') + '></i></span><span class="q">' + (e.q > 0 ? e.q : e.nof ? 'none' : '0') + '</span></button>').join('') + '</div>';
}
// where a record's row of action buttons ends, so stock and warehouse figures can sit straight under it
function afterActions(html) { const i = html.indexOf('<div class="row-btns actions">'), j = i < 0 ? -1 : html.indexOf('</div>', i); return j < 0 ? html.length : j + 6; }

// ===== the finer points: tabs on a part, the quote's running total, old figures dimmed, sorting the parts list, search by the thumb =====
const STALE_MS = 24 * 3600000;                      // a Blaze or PACCAR figure older than this is shown dimmed
const staleCls = (age) => age > STALE_MS && age < Infinity ? ' stale' : '';
const partTab = () => ['customers', 'history', 'details'].includes(S.rtab) ? S.rtab : 'overview';
const skelFacts = (labels) => '<div class="stats skel">' + labels.map((l) => '<div class="fact"><b>&nbsp;</b><span>' + esc(l) + '</span></div>').join('') + '</div>';

// ---------- search: in the top bar on a wide screen, docked above the tabs on the phone where a thumb reaches ----------
const searchBox = () => '<div class="search">' + ic('search') + '<input id="q" type="search" placeholder="Search customers, part numbers, invoices, VINs" value="' + esc(S.q) + '" data-i="q" autocomplete="off"></div>';
function dockHtml() {
  if (isWide() || (S.sel && !S.searching)) return '';
  return '<div id="dock">' + (S.searching || S.q ? searchBox() + '<button class="icon-btn" data-a="search" aria-label="Close search">' + ic('x') + '</button>' : '<button class="dock-btn" data-a="search">' + ic('search') + '<span>Search customers, parts, invoices</span></button>') + '</div>';
}

// ---------- the parts list: tap a heading to sort, one tap to narrow to what needs a look ----------
function watchSift(rows, ix) {
  const wf = S.f.wf || '', gp = (p) => p.f.bzId && typeof blazeGp === 'function' ? blazeGp(p.f) : 0;
  if (wf === 'in') rows = rows.filter((p) => p.f.bzId && num(p.f.bzOn) > 0);
  else if (wf === 'out') rows = rows.filter((p) => p.f.bzId && !(num(p.f.bzOn) > 0));
  else if (wf === 'low') rows = rows.filter((p) => { const g = gp(p); return g && g < GP_LOW; });
  else if (wf === 'mine') rows = rows.filter((p) => !p.f.bzId);
  const k = S.f.ws || '', dir = k[0] === '-' ? 1 : -1, key = k.replace('-', '');   // first tap puts the biggest on top
  const val = { oh: (p) => p.f.bzId ? num(p.f.bzOn) : -1, tr: (p) => { const s = ix.sold.get(normPn(p.f.pn)); return p.f.bzId && num(p.f.bzTrade) ? num(p.f.bzTrade) : s && s[0].price ? s[0].price : num(p.f.price); }, gp }[key];
  return val ? rows.slice().sort((a, b) => (val(a) - val(b)) * dir) : rows;
}
function watchHead(n) {
  if (!n) return ''; const k = S.f.ws || '', col = (id, label) => '<button class="' + id + (k.replace('-', '') === id ? ' on' : '') + '" data-a="wsort" data-v="' + id + '" title="Sort by ' + label.toLowerCase() + '">' + label + (k === id ? ' ▼' : k === '-' + id ? ' ▲' : '') + '</button>';
  return '<div class="watch-head"><span>Part</span>' + col('oh', 'On hand') + col('tr', 'Price') + col('gp', 'GP') + '</div>';
}
function watchChips(all) {
  if (!all || !DB.all('part').some((p) => p.f.bzId)) return '';
  return '<div class="chips scroll">' + chip('wf', '', 'All') + chip('wf', 'in', 'In stock') + chip('wf', 'out', 'Out of stock') + chip('wf', 'low', 'Low GP') + chip('wf', 'mine', 'Not in Blaze') + '</div>';
}
ACT.wsort = (el) => { const v = el.dataset.v, cur = S.f.ws || ''; S.f.ws = cur === v ? '-' + v : cur === '-' + v ? '' : v; S.limit = 120; renderMain(); saveUi(); };
ACT['swipe-quote'] = (el) => { const p = DB.get(el.dataset.id); if (p && p.f.pn) ACT['quote-part']({ dataset: { pn: p.f.pn } }); };
ACT['swipe-copy'] = (el) => { const p = DB.get(el.dataset.id); if (p && p.f.pn) copyText(p.f.pn); };

// ---------- a quote: the total and margin lead, and each line says what is on the shelf and what it makes ----------
function quoteNums() {
  const ix = partIndex().byPn; let rev = 0, gp = 0, n = 0, lines = 0, out = 0;
  for (const l of (SHEET && SHEET.lines) || []) { if (!String(l.pn || '').trim() && !String(l.desc || '').trim()) continue; lines++; const p = ix.get(normPn(l.pn || '')), q = num(l.qty) || 1, pr = num(l.price); if (p && p.f.bzId && !(num(p.f.bzOn) >= q)) out++; if (!p || !(num(p.f.bzNet) > 0) || !(pr > 0)) continue; n++; rev += pr * q; gp += (pr - num(p.f.bzNet)) * q; }
  return { total: linesTotal(), rev, gp, n, lines, out };
}
function qlHero() {
  const el = $('ql-hero'); if (!el || !SHEET || !SHEET.lines) return; const q = quoteNums(), m = q.rev > 0 ? q.gp / q.rev : 0;
  el.innerHTML = heroHtml({ cap: 'Quote total', big: money(q.total), delta: q.n ? (q.gp >= 0 ? '+' : '−') + money(Math.abs(q.gp)) + '<span>' + pct1(m) + ' GP' + (q.n < q.lines ? ' on ' + q.n + ' of ' + q.lines + ' lines' : '') + '</span>' : '', tone: q.n ? (m < GP_LOW ? 'down' : 'up') : '',
    note: q.lines ? q.lines + (q.lines === 1 ? ' line' : ' lines') + (q.out ? ', ' + q.out + (q.out === 1 ? ' is short on the shelf' : ' are short on the shelf') : '') : '' });
}
function qlMetaHtml(l) {
  const pn = String(l.pn || '').trim(), p = pn ? partIndex().byPn.get(normPn(pn)) : null; if (!p || !p.f.bzId) return '';
  const on = num(p.f.bzOn), need = num(l.qty) || 1, net = num(p.f.bzNet), pr = num(l.price), bin = p.f.bzBin ? String(p.f.bzBin).split(',')[0] : '';
  return '<span class="pill ' + (on >= need ? 'ok' : on > 0 ? 'warn' : 'bad') + '">' + (on > 0 ? on + ' on hand' + (bin ? ', ' + esc(bin) : '') : 'None on hand') + '</span>' + (net > 0 && pr > 0 ? gpPill((pr - net) / pr) || '<span class="pill bad">' + pct1((pr - net) / pr) + '</span>' : '');
}
// one place that brings the quote's figures up to date after anything on it changes
function qlSum() {
  const t = $('ql-total'); if (t) t.textContent = money(linesTotal()); const g = $('ql-gp'); if (g) g.textContent = quoteGpText(); qlHero();
  const box = $('ql'); if (!box || !SHEET || !SHEET.lines) return;
  box.querySelectorAll('.qline').forEach((rowEl, i) => { const l = SHEET.lines[i], slot = rowEl.querySelector('.qmeta'); if (l && slot) slot.innerHTML = qlMetaHtml(l); });
}

// ---------- More, and the jump links at the top of Settings ----------
const MORE_GROUPS = [['Selling', 'What is owed, quoted and promised', ['follow', 'invoices', 'quotes', 'cores', 'deals']], ['Know-how', 'What you have written down and what the numbers say', ['notes', 'knowledge', 'insights', 'other']], ['This app', 'Sign-ins, set-up and the tools behind it', ['logins', 'settings']]];
function moreHtml() {
  const every = TABS.filter((t) => !PHONE_TABS.includes(t[0])), quiet = every.filter((t) => tabQuiet(t[0])), rest = S.f.moreAll ? every : every.filter((t) => !quiet.includes(t)), used = new Set(), c = counts();
  const rowOf = ([id, label, icon]) => '<button class="row" data-a="go" data-tab="' + id + '">' + (TAB_KIND[id] ? kico(TAB_KIND[id], icon) : '<span class="kico">' + ic(icon) + '</span>') + '<span class="grow"><div class="t">' + label + '</div>' + (MORE_SAYS[id] ? '<div class="s">' + MORE_SAYS[id] + '</div>' : '') + '</span>' + (c[id] ? pill(String(c[id]), 'bad') : '') + ic('next') + '</button>';
  const groups = MORE_GROUPS.map(([name, , ids]) => { const rows = ids.map((id) => rest.find((t) => t[0] === id)).filter(Boolean); rows.forEach((t) => used.add(t[0])); return rows.length ? '<div class="group"><span>' + name + '</span></div>' + rows.map(rowOf).join('') : ''; }).join('');
  const left = rest.filter((t) => !used.has(t[0]));
  return '<div class="list">' + (left.length ? left.map(rowOf).join('') : '') + groups + (quiet.length ? '<button class="row" data-a="more-all"><span class="grow"><div class="t">' + (S.f.moreAll ? 'Fewer screens' : 'More tools') + '</div><div class="s">' + (S.f.moreAll ? 'Put away the ones with nothing in them' : esc(quiet.map((t) => t[1]).join(', ')) + ': nothing in ' + (quiet.length === 1 ? 'it' : 'them') + ' yet') + '</div></span>' + ic('next') + '</button>' : '') + '</div>';
}
const MORE_SAYS = { today: 'Your next stop and what needs you', stops: 'The delivery route for the day', customers: 'Every account, with what they buy', parts: 'Stock, prices and margin', follow: 'Calls and visits you said you would make', invoices: 'What was sold, month by month', quotes: 'Open, won and lost', cores: 'Cores customers still owe back', deals: 'Prices competitors have offered', notes: 'Quick notes, pinned or dated', knowledge: 'Pages of what you know', insights: 'Sales, customers and parts in charts', other: 'Lists brought in from the old app', logins: 'Sign-ins you keep here', settings: 'Your data, sync, Blaze, PACCAR and the look' };
const SET_BLURB = { 'Your data': 'Bring records in, back them up, or start from samples.', 'Sync between phone and PC': 'Keeps this device and your other one the same.', Email: 'Invoices and quotes that arrive as attachments.', Route: 'Where the day starts and ends.', Shop: 'Names and defaults that go on quotes.', 'Bottom bar on the phone': 'Choose the four screens you reach most.', Look: 'Dark or light, and how the screens are laid out.', 'Automatic backups': 'A dated copy saved by itself.', 'Lookups in the background': 'Online prices and details fetched while you work.', 'App lock': 'A PIN before the app opens.' };

// ---------- after a record is drawn: slide it in when it is a different record, and flash a figure that changed ----------
let _lookRec = '', _lookNums = new Map();
function lookAfter() {
  const d = typeof document !== 'undefined' && $('detail'); if (!d) return; const id = S.sel ? S.sel.id : '', col = d.querySelector(':scope > .col');
  if (!col || !id) { _lookRec = ''; return; }
  const figs = [...d.querySelectorAll('.hero .big, .bz-figs .fact b')], now = new Map(figs.map((el, i) => [i, el.textContent]));
  if (id !== _lookRec) col.classList.add('enter'); else figs.forEach((el, i) => { if (_lookNums.has(i) && _lookNums.get(i) !== el.textContent) el.classList.add('tick'); });
  _lookRec = id; _lookNums = now;
}
