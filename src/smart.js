// ===== smart.js — search that understands a plain question and answers it from what the app already holds =====
// No web, no AI service: a handful of question shapes, a period reader, and the same indexes the screens use.
const SM_MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const smPad = (n) => String(n).padStart(2, '0');
// Finds a period in the words ("last month", "this year", "in october", "last 30 days") and hands back the rest of the question.
function smartPeriod(q) {
  const t = today(), y = +t.slice(0, 4), m = +t.slice(5, 7); let s = ' ' + String(q || '').toLowerCase().replace(/\s+/g, ' ') + ' ';
  const out = (from, to, label, re) => ({ from, to, label, rest: s.replace(re, ' ').replace(/\s+/g, ' ').trim() });
  const month = (yy, mm) => [yy + '-' + smPad(mm) + '-01', yy + '-' + smPad(mm) + '-' + smPad(new Date(yy, mm, 0).getDate())];
  let k;
  if ((k = s.match(/\b(?:in the |the |in )?(?:last|past) (\d{1,3}) days?\b/))) return out(shiftDate(t, -Math.max(0, +k[1] - 1)), t, 'the last ' + k[1] + ' days', k[0]);
  if (/\byesterday\b/.test(s)) return out(shiftDate(t, -1), shiftDate(t, -1), 'yesterday', /\byesterday\b/);
  if (/\btoday\b/.test(s)) return out(t, t, 'today', /\btoday\b/);
  if (/\bthis week\b/.test(s)) return out(shiftDate(t, -6), t, 'the last 7 days', /\bthis week\b/);
  if (/\blast week\b/.test(s)) return out(shiftDate(t, -13), shiftDate(t, -7), 'the week before this one', /\blast week\b/);
  if (/\bthis month\b/.test(s)) { const r = month(y, m); return out(r[0], r[1], 'this month', /\bthis month\b/); }
  if (/\blast month\b/.test(s)) { const r = m === 1 ? month(y - 1, 12) : month(y, m - 1); return out(r[0], r[1], 'last month', /\blast month\b/); }
  if (/\b(this year|ytd|year to date)\b/.test(s)) return out(y + '-01-01', y + '-12-31', 'this year', /\b(this year|ytd|year to date)\b/);
  if (/\blast year\b/.test(s)) return out((y - 1) + '-01-01', (y - 1) + '-12-31', 'last year', /\blast year\b/);
  if ((k = s.match(new RegExp('\\b(?:in |during )?(' + SM_MONTHS.join('|') + '|' + SM_MONTHS.map((x) => x.slice(0, 3)).join('|') + ')(?: (20\\d\\d))?\\b')))) {
    const mm = SM_MONTHS.findIndex((x) => x.slice(0, 3) === k[1].slice(0, 3)) + 1; if (k[1] === 'may' && !/\b(in|during) may\b|\bmay 20\d\d\b|\bmay\s*$/.test(s)) return null;
    const yy = k[2] ? +k[2] : mm > m ? y - 1 : y, r = month(yy, mm); return out(r[0], r[1], SM_MONTHS[mm - 1][0].toUpperCase() + SM_MONTHS[mm - 1].slice(1) + ' ' + yy, k[0]);
  }
  return null;
}
const smIn = (d, p) => { d = String(d || '').slice(0, 10); return !p || (d >= p.from && d <= p.to); };
// A part named in the words: one token, or two neighbours joined, that is exactly one of your part numbers.
function smartPart(words) {
  const ix = partIndex().byPn;
  for (let i = 0; i < words.length; i++) for (const cand of [words[i], i + 1 < words.length ? words[i] + words[i + 1] : '']) { const k = normPn(cand); if (k.length >= 3 && /\d/.test(k) && ix.has(k)) return ix.get(k); }
  return null;
}
function smartCompany(q) { const cased = String(q).replace(/(^|\s)([a-z])/g, (m, a, b) => a + b.toUpperCase()), ids = [...new Set(findMentions(cased).filter((m) => m.t === 'company').map((m) => m.id))]; return ids.length === 1 ? DB.get(ids[0]) : null; }
const SM_SKIP = new Set(['the', 'a', 'an', 'of', 'for', 'in', 'on', 'to', 'my', 'me', 'do', 'does', 'did', 'is', 'are', 'we', 'i', 'have', 'has', 'any', 'show', 'list', 'all', 'what', 'which', 'most', 'and', 'by', 'from', 'with', 'who', 'buys', 'buy', 'bought', 'orders', 'order', 'ordered', 'gets', 'get', 'uses', 'use', 'used', 'our', 'their', 'that', 'this']);

function smartAsk(q) {
  q = String(q || '').trim(); if (q.length < 6 || !/\s/.test(q)) return null;
  const low = q.toLowerCase(), per = smartPeriod(q), rest = per ? per.rest : low.replace(/\s+/g, ' '), words = rest.split(/[^a-z0-9.\-\/]+/).filter(Boolean);
  // stock, bin, where is it
  if (/\b(stock|on hand|in stock|how many|qty|quantity|bin|where is|where's|wheres|location|do we have|got any)\b/.test(low)) { const p = smartPart(low.split(/[^a-z0-9.\-\/]+/).filter(Boolean)); if (p) return { kind: 'stock', part: p }; }
  // who buys a part, or a kind of part
  let k = rest.match(/^who(?:\s+else)?\s+(?:buys|bought|orders|ordered|gets|got|uses|used|buy|order|has bought|have bought)\s+(.+)$/);
  if (k) {
    const tw = k[1].split(/[^a-z0-9.\-\/]+/).filter(Boolean), one = smartPart(tw), ix = partIndex(), by = new Map();
    const want = tw.filter((w) => !SM_SKIP.has(w)).map((w) => w.length > 3 ? w.replace(/s$/, '') : w); if (!one && !want.length) return null;
    const parts = one ? [one] : DB.all('part').filter((p) => { const text = ((p.f.pn || '') + ' ' + (p.f.desc || '') + ' ' + (p.f.category || '') + ' ' + (p.f.brand || '')).toLowerCase(); return want.every((w) => text.includes(w)); }).slice(0, 400);
    for (const p of parts) for (const s of ix.sold.get(normPn(p.f.pn)) || []) { if (!s.company || !DB.get(s.company) || !smIn(s.date, per)) continue; let e = by.get(s.company); if (!e) by.set(s.company, e = { id: s.company, qty: 0, n: 0, last: '', spend: 0 }); e.n++; e.qty += s.qty; e.spend += s.qty * (s.price || 0); if ((s.date || '') > e.last) e.last = s.date || ''; }
    return { kind: 'buyers', what: one ? one.f.pn : want.join(' '), part: one, nParts: parts.length, per, rows: [...by.values()].sort((a, b) => b.spend - a.spend || b.qty - a.qty).slice(0, 25) };
  }
  // customers gone quiet
  if (/\b(hasn'?t|haven'?t|has not|have not|not|no)\s+(ordered|bought|orders?|invoices?)\b|\b(gone quiet|quiet|stopped (buying|ordering))\b/.test(low)) {
    const dm = low.match(/(\d{1,3})\s*(days?|weeks?|months?)/), days = dm ? +dm[1] * (/week/.test(dm[2]) ? 7 : /month/.test(dm[2]) ? 30 : 1) : 60, cut = shiftDate(today(), -days), by = new Map();
    for (const i of DB.all('invoice')) { if (!i.f.company || !i.f.date) continue; let e = by.get(i.f.company); if (!e) by.set(i.f.company, e = { id: i.f.company, n: 0, last: '', spend: 0 }); e.spend += num(i.f.total); if (num(i.f.total) < 0) continue; e.n++; if (i.f.date.slice(0, 10) > e.last) e.last = i.f.date.slice(0, 10); }
    return { kind: 'quiet', days, rows: [...by.values()].filter((e) => DB.get(e.id) && e.n >= 2 && e.last < cut).sort((a, b) => b.spend - a.spend).slice(0, 25) };
  }
  // top customers or parts over a period
  if (/\b(top|best|biggest|most)\b/.test(low) && /\b(customers?|accounts?|parts?|sellers?|selling|sold)\b/.test(low)) {
    const p = per || smartPeriod('this year'), wantParts = /\b(parts?|sellers?|selling|sold)\b/.test(low) && !/\bcustomers?\b/.test(low), by = new Map();
    if (wantParts) { for (const [pk, sold] of partIndex().sold) for (const s of sold) { if (!smIn(s.date, p)) continue; let e = by.get(pk); if (!e) by.set(pk, e = { k: pk, qty: 0, spend: 0 }); e.qty += s.qty; e.spend += s.qty * (s.price || 0); } }
    else for (const i of DB.all('invoice')) { if (!i.f.company || !DB.get(i.f.company) || !smIn(i.f.date, p)) continue; let e = by.get(i.f.company); if (!e) by.set(i.f.company, e = { id: i.f.company, n: 0, spend: 0 }); e.n++; e.spend += num(i.f.total); }
    return { kind: wantParts ? 'topParts' : 'topCos', per: p, rows: [...by.values()].sort((a, b) => b.spend - a.spend).slice(0, 15) };
  }
  // one customer over a period, or everything over a period
  if (per) {
    const co = smartCompany(q), inv = DB.all('invoice').filter((i) => smIn(i.f.date, per) && (!co || i.f.company === co.id));
    if (!co && !/\b(sales?|sold|invoiced|invoices?|revenue|how much|total|did we do)\b/.test(low)) return null;
    const span = Math.round((new Date(per.to > today() ? today() : per.to) - new Date(per.from)) / 864e5) + 1, pf = shiftDate(per.from, -span), pt = shiftDate(per.from, -1);
    const before = DB.all('invoice').filter((i) => { const d = String(i.f.date || '').slice(0, 10); return d >= pf && d <= pt && (!co || i.f.company === co.id); }).reduce((s, i) => s + num(i.f.total), 0), parts = new Map();
    if (co) for (const [pk, sold] of partIndex().sold) for (const s of sold) { if (s.company !== co.id || !smIn(s.date, per)) continue; let e = parts.get(pk); if (!e) parts.set(pk, e = { k: pk, qty: 0, spend: 0 }); e.qty += s.qty; e.spend += s.qty * (s.price || 0); }
    return { kind: 'period', co, per, n: inv.length, total: inv.reduce((s, i) => s + num(i.f.total), 0), before, rows: [...parts.values()].sort((a, b) => b.spend - a.spend).slice(0, 8) };
  }
  return null;
}

function smartHtml(q) {
  let a = null; try { a = smartAsk(q); } catch (_) { a = null; } if (!a) return '';
  const wrap = (title, sub, body) => '<section class="col" style="gap:8px"><h2>' + esc(title) + '</h2>' + (sub ? '<div class="muted small">' + esc(sub) + '</div>' : '') + body + '</section>';
  const coRow = (e, right, under) => '<button class="row" data-a="open" data-t="company" data-id="' + esc(e.id) + '">' + kico('company') + '<span class="grow"><div class="t">' + esc(coName(e.id)) + '</div><div class="s">' + esc(under) + '</div></span><span class="r num">' + esc(right) + '</span></button>';
  const pnRow = (e) => { const p = partIndex().byPn.get(e.k); return '<button class="row" data-a="open-pn" data-pn="' + esc(p ? p.f.pn : e.k) + '">' + kico('part') + '<span class="grow"><div class="t pn">' + esc(p ? p.f.pn : e.k) + '</div><div class="s">' + esc((p && p.f.desc) || '') + '</div></span><span class="r"><div class="num">' + money(e.spend) + '</div><div class="s">' + e.qty + ' sold</div></span></button>'; };
  const none = (t) => '<div class="list"><div class="empty">' + esc(t) + '</div></div>';
  if (a.kind === 'stock') { const f = a.part.f, gp = typeof blazeGp === 'function' ? blazeGp(f) : 0;
    return wrap(f.pn + (f.desc ? ', ' + f.desc : ''), '', f.bzId ? '<div class="stats">' + fact(String(num(f.bzOn)), 'on hand') + (f.bzBin ? fact(String(f.bzBin).split(',')[0], 'bin') : '') + (num(f.bzNet) ? fact(money(f.bzNet), 'net') : '') + (num(f.bzTrade) ? fact(money(f.bzTrade), 'trade') : '') + (gp ? fact(Math.round(gp * 1000) / 10 + '%', 'GP') : '') + '</div>' : '<div class="muted">No Blaze reading for this part yet.</div>') + '<div class="row-btns"><button class="btn sm" data-a="open-pn" data-pn="' + esc(f.pn) + '">Open the part</button></div>'; }
  if (a.kind === 'buyers') return wrap('Who buys ' + a.what, (a.part ? '' : a.nParts + (a.nParts === 1 ? ' part matches' : ' parts match') + '. ') + (a.per ? 'In ' + a.per.label + '. ' : '') + 'Most spent first.', a.rows.length ? '<div class="list">' + a.rows.map((e) => coRow(e, money(e.spend), e.qty + ' bought over ' + e.n + (e.n === 1 ? ' order' : ' orders') + ', last ' + niceDate(e.last))).join('') + '</div>' : none('Nobody has bought that' + (a.per ? ' in ' + a.per.label : '') + '.'));
  if (a.kind === 'quiet') return wrap('No order in ' + a.days + ' days', 'Customers with at least two invoices, biggest first.', a.rows.length ? '<div class="list">' + a.rows.map((e) => coRow(e, money(e.spend), 'last invoice ' + niceDate(e.last) + ', ' + e.n + ' in all')).join('') + '</div>' : none('Every regular customer has ordered in the last ' + a.days + ' days.'));
  if (a.kind === 'topCos') return wrap('Top customers, ' + a.per.label, '', a.rows.length ? '<div class="list">' + a.rows.map((e) => coRow(e, money(e.spend), e.n + (e.n === 1 ? ' invoice' : ' invoices'))).join('') + '</div>' : none('No invoices in ' + a.per.label + '.'));
  if (a.kind === 'topParts') return wrap('Top parts, ' + a.per.label, '', a.rows.length ? '<div class="list">' + a.rows.map(pnRow).join('') + '</div>' : none('Nothing sold in ' + a.per.label + '.'));
  if (a.kind === 'period') { const ch = a.before > 0 ? Math.round((a.total - a.before) / a.before * 100) : null;
    return wrap((a.co ? a.co.f.name + ', ' : 'Invoiced, ') + a.per.label, '', '<div class="stats">' + fact(money(a.total), 'invoiced') + fact(String(a.n), a.n === 1 ? 'invoice' : 'invoices') + (ch != null ? fact((ch > 0 ? '+' : '') + ch + '%', 'against the stretch before') : '') + '</div>' + (a.rows.length ? '<div class="list">' + a.rows.map(pnRow).join('') + '</div>' : '') + (a.co ? '<div class="row-btns"><button class="btn sm" data-a="open" data-t="company" data-id="' + a.co.id + '">Open customer</button></div>' : '')); }
  return '';
}
