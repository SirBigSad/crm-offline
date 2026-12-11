// ===== look.js — the headline figure at the top of a screen, small trend lines, and the green or red chips beside prices =====
const GP_LOW = 0.15;            // a margin under this shows red
const cash0 = (v) => (v < 0 ? '-' : '') + '$' + Math.round(Math.abs(num(v))).toLocaleString('en-US');
const bare = (v) => money(v).replace('$', '');
const pct1 = (v) => (Math.round(v * 1000) / 10).toFixed(1) + '%';
const gpPill = (gp) => gp ? '<span class="pill gp ' + (gp < GP_LOW ? 'bad' : 'ok') + '">' + pct1(gp) + '</span>' : '';
// a customer's price against trade: under trade is red, over is green, the same says so
function vsPill(price, trade) { price = num(price); trade = num(trade); if (!price || !trade) return ''; const d = (price - trade) / trade; return Math.abs(d) < 0.0005 ? '<span class="pill vs">Trade</span>' : '<span class="pill vs ' + (d < 0 ? 'bad' : 'ok') + '">' + (d > 0 ? '+' : '−') + pct1(Math.abs(d)) + '</span>'; }
function miniLine(vals, tone, label) {
  if (!vals || vals.length < 2 || !vals.some((v) => v > 0)) return '';
  const W = 120, H = 56, top = Math.max(...vals, 1), X = (i) => W * i / (vals.length - 1), Y = (v) => 4 + (H - 10) * (1 - v / top), pts = vals.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' '), c = 'var(--' + (tone || 'ok') + ')';
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label || 'Trend') + '"><polygon points="0,' + H + ' ' + pts + ' ' + W + ',' + H + '" fill="' + c + '" fill-opacity="0.12"/><polyline points="' + pts + '" fill="none" stroke="' + c + '" stroke-width="2" stroke-linejoin="round"/></svg>';
}
function heroHtml(o) {
  return '<section class="hero"><div class="grow">' + (o.cap ? '<div class="cap">' + esc(o.cap) + '</div>' : '') + '<div class="big">' + esc(o.big) + '</div>' + (o.delta ? '<div class="delta ' + (o.tone || '') + '">' + o.delta + '</div>' : '') + (o.note ? '<div class="cap">' + esc(o.note) + '</div>' : '') + '</div>' + (o.svg ? '<div class="side">' + o.svg + (o.side ? '<div>' + esc(o.side) + '</div>' : '') + '</div>' : '') + '</section>';
}
// the last twelve calendar months, oldest first, as 'YYYY-MM'
const last12 = () => { const out = [], ym = ymOf(today()); for (let i = 11; i >= 0; i--) out.push(shiftMonth(ym, -i)); return out; };
function partHero(p, sold) {
  const f = p.f, trade = num(f.bzTrade), net = num(f.bzNet), priced = sold.filter((s) => s.price);
  const big = trade || (priced[0] && priced[0].price) || num(f.price); if (!big) return '';
  const gp = trade && net && typeof blazeGp === 'function' ? blazeGp(f) : 0;
  const months = last12(), per = new Map(months.map((m) => [m, 0])); let n12 = 0; for (const s of sold) { const m = ymOf(s.date); if (per.has(m)) { per.set(m, per.get(m) + (num(s.qty) || 1)); n12 += num(s.qty) || 1; } }
  return heroHtml({ big: money(big), delta: gp ? (trade - net >= 0 ? '+' : '−') + money(Math.abs(trade - net)) + '<span>' + pct1(gp) + ' GP</span>' : '', tone: gp ? (gp < GP_LOW ? 'down' : 'up') : '',
    note: trade ? 'Trade' + (f.bzBy ? ', ' + f.bzBy : '') : priced[0] ? 'Last sold, ' + niceDate(priced[0].date) : 'List price',
    svg: n12 ? miniLine(months.map((m) => per.get(m)), 'ok', 'Units sold each month over the last 12 months') : '', side: n12 ? n12 + ' sold in 12 months' : '' });
}
function companyHero(c, e) {
  if (!e || !e.spend12) return '';
  const t0 = today(), a = shiftDate(t0, -365), b = shiftDate(t0, -730), months = last12(), per = new Map(months.map((m) => [m, 0])); let prev = 0;
  for (const i of DB.by('invoice', 'company').get(c.id) || []) { const d = String(i.f.date || '').slice(0, 10), amt = num(i.f.total); if (!d) continue; if (d < a && d >= b) prev += amt; const m = ymOf(d); if (per.has(m)) per.set(m, per.get(m) + amt); }
  const diff = e.spend12 - prev, up = diff >= 0;
  return heroHtml({ cap: 'Bought in the last 12 months', big: cash0(e.spend12), delta: prev > 0 ? (up ? '+' : '−') + cash0(Math.abs(diff)) + '<span>' + (up ? '+' : '−') + pct1(Math.abs(diff) / prev) + ' on the year before</span>' : '', tone: up ? 'up' : 'down',
    svg: miniLine(months.map((m) => Math.max(0, per.get(m))), prev > 0 && !up ? 'bad' : 'ok', 'Spend each month over the last 12 months') });
}
// Today: the month so far against last month to the same day, with the running totals drawn as two lines
function todayHero() {
  const ym = ymOf(today()), pm = shiftMonth(ym, -1), cap = +today().slice(8, 10), all = DB.all('invoice'), cur = all.filter((i) => ymOf(i.f.date) === ym), prev = all.filter((i) => ymOf(i.f.date) === pm);
  if (!cur.length && !prev.length) return '';
  const cum = (a) => { const d = new Array(32).fill(0); for (const i of a) d[Math.min(31, +String(i.f.date).slice(8, 10) || 0)] += num(i.f.total); for (let k = 1; k <= 31; k++) d[k] += d[k - 1]; return d; };
  const c = cum(cur), p = cum(prev), now = c[31], was = p[cap], diff = now - was, up = diff >= 0, top = Math.max(now, p[31], 1), W = 350, H = 96, X = (d) => W * d / 31, Y = (v) => 4 + (H - 8) * (1 - Math.max(0, v) / top);
  const line = (d, n) => d.slice(0, n + 1).map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' '), name = (m) => new Date(m + '-15T12:00:00').toLocaleDateString('en-US', { month: 'long' });
  return '<section class="col" style="gap:8px">' + heroHtml({ cap: 'Invoiced this month', big: cash0(now), delta: was > 0 ? (up ? '+' : '−') + cash0(Math.abs(diff)) + '<span>' + (up ? '+' : '−') + pct1(Math.abs(diff) / was) + ' on ' + esc(name(pm)) + ' to date</span>' : '', tone: up ? 'up' : 'down' }) +
    '<svg class="pace" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Running invoice total this month against last month"><polyline points="' + line(p, 31) + '" fill="none" stroke="var(--faint)" stroke-width="1.5" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/><polygon points="0,' + H + ' ' + line(c, cap) + ' ' + X(cap).toFixed(1) + ',' + H + '" fill="var(--ok)" fill-opacity="0.10"/><polyline points="' + line(c, cap) + '" fill="none" stroke="var(--ok)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>' +
    '<div class="legend small"><span><span class="dot8 ok"></span>' + esc(name(ym)) + '</span><span><span class="dot8" style="background:var(--faint)"></span>' + esc(name(pm)) + '</span></div></section>';
}
// PACCAR warehouses: one bar each, the home warehouse first and in green
function whBars(list, home) {
  const top = Math.max(1, ...list.map((e) => num(e.q)));
  return '<div class="whs">' + list.map((e) => '<div class="wh' + (home(e) ? ' home' : '') + '"><span class="c">' + esc(e.c + (e.star ? '*' : '')) + '</span><span class="track"><i style="width:' + Math.round(100 * Math.max(0, num(e.q)) / top) + '%"' + (e.q > 0 ? '' : ' hidden') + '></i></span><span class="q">' + (e.q > 0 ? e.q : e.nof ? 'none' : '0') + '</span></div>').join('') + '</div>';
}
// where a record's row of action buttons ends, so stock and warehouse figures can sit straight under it
function afterActions(html) { const i = html.indexOf('<div class="row-btns actions">'), j = i < 0 ? -1 : html.indexOf('</div>', i); return j < 0 ? html.length : j + 6; }
