// ===== finish.js — second round of finer points: the lists as watchlists, quicker quoting, tips, favourites, charts you can touch =====
// the GP over the lines whose part has a net cost: the share, the dollars, and how many lines that covers
const GP_SUM = (lines) => { const ix = partIndex().byPn; let rev = 0, gp = 0, n = 0, all = 0; for (const l of lines || []) { all++; const f = l.f || l, p = ix.get(normPn(f.pn || '')), q = num(f.qty) || 1, pr = num(f.price) || (num(f.total) / q) || 0; if (!p || !(num(p.f.bzNet) > 0) || !(pr > 0)) continue; n++; rev += pr * q; gp += (pr - num(p.f.bzNet)) * q; } return { share: rev > 0 ? gp / rev : 0, dollars: gp, n, all }; };
const GP_OF = (lines) => { const ix = partIndex().byPn; let rev = 0, gp = 0; for (const l of lines || []) { const f = l.f || l, p = ix.get(normPn(f.pn || '')), q = num(f.qty) || 1, pr = num(f.price) || (num(f.total) / q) || 0; if (!p || !(num(p.f.bzNet) > 0) || !(pr > 0)) continue; rev += pr * q; gp += (pr - num(p.f.bzNet)) * q; } return rev > 0 ? gp / rev : 0; };

// ---------- Settings: a section opened from the links at the top shows by itself ----------
let SET_SEC = '';
const setTop = () => SET_SEC ? '<div class="bar"><button class="btn sm" data-a="set-all">' + ic('back') + 'All settings</button></div>' : '<div class="chips" id="set-jump"></div>';
ACT['set-jump'] = (el) => { SET_SEC = el.dataset.sec || ''; renderMain(); const m = $('main'); if (m) m.scrollTop = 0; };
ACT['set-all'] = () => { SET_SEC = ''; renderMain(); };
if (typeof AFTER_MAIN !== 'undefined') AFTER_MAIN.push(() => { if (S.tab !== 'settings') SET_SEC = ''; const jump = $('set-jump'); if (jump && !jump.childElementCount) jump.innerHTML = [...document.querySelectorAll('#main .set-sec')].map((s) => '<button class="chip" data-a="set-jump" data-sec="' + esc(s.dataset.sec) + '">' + esc(s.dataset.sec) + '</button>').join(''); });

// ---------- customers as a watchlist on the phone: spend, change on the year before, days since the last order ----------
function prevYearSpend() { const t0 = today(), a = shiftDate(t0, -365), b = shiftDate(t0, -730), m = new Map(); for (const i of DB.all('invoice')) { const d = String(i.f.date || '').slice(0, 10); if (d && d < a && d >= b) m.set(i.f.company, (m.get(i.f.company) || 0) + num(i.f.total)); } return m; }
function custHead(n, sort) { if (!n) return ''; const col = (cls, v, label) => '<button class="' + cls + (sort === v ? ' on' : '') + '" data-a="filter" data-k="csort" data-v="' + (sort === v ? 'name' : v) + '" title="Sort by ' + label.toLowerCase() + '">' + label + (sort === v ? ' ▼' : '') + '</button>'; return '<div class="watch-head"><span>Customer</span>' + col('tr', 'spend', '12 mo') + col('gp', 'chg', 'vs last yr') + col('oh', 'recent', 'Last') + '</div>'; }
function custRow(c, x, prev, head) {
  const was = prev.get(c.id) || 0, now = x.spend12 || 0, d = was > 0 ? (now - was) / was : 0, days = x.last ? daysBetween(String(x.last).slice(0, 10), today()) : null;
  return (head || '') + '<button class="row watch' + (S.sel && S.sel.id === c.id ? ' on' : '') + '" data-a="open" data-t="company" data-id="' + esc(c.id) + '"><span class="tone ' + healthTone(x.health) + '"></span><span class="grow"><div class="t">' + esc(c.f.name || 'Unnamed') + '</div><div class="s">' + esc([c.f.city, /prospect/i.test(c.f.type || '') ? 'prospect' : x.last ? '' : 'no orders yet'].filter(Boolean).join('  •  ')) + '</div></span><span class="tr">' + (now ? cash0(now) : '') + '</span><span class="gp">' + (was > 0 && now ? '<span class="pill vs ' + (d < 0 ? 'bad' : 'ok') + '">' + (d < 0 ? '−' : '+') + Math.round(Math.abs(d) * 100) + '%</span>' : '') + '</span><span class="oh' + (days != null && days > 45 ? ' bad' : '') + '">' + (days == null ? '' : days + 'd') + '</span></button>';
}

// ---------- Today: the headline for today, this week or this month ----------
function periodHero() {
  const per = ['day', 'week'].includes(S.f.tper) ? S.f.tper : 'month', t = today(), all = DB.all('invoice'), dayName = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });
  const seg = '<div class="seg" style="max-width:300px">' + [['day', 'Today'], ['week', 'Week'], ['month', 'Month']].map(([v, l]) => '<button class="' + (per === v ? 'on' : '') + '" data-a="filter" data-k="tper" data-v="' + v + '">' + l + '</button>').join('') + '</div>';
  if (per === 'month') { const h = todayHero(); return h ? '<section class="col" style="gap:10px">' + seg + h + '</section>' : ''; }
  const dow = (new Date(t + 'T12:00:00').getDay() + 6) % 7, a0 = per === 'day' ? t : shiftDate(t, -dow), b0 = shiftDate(a0, -7), n = per === 'day' ? 1 : 7, cur = new Array(n).fill(0), prev = new Array(n).fill(0);
  for (const i of all) { const d = String(i.f.date || '').slice(0, 10); if (!d) continue; const ka = daysBetween(a0, d), kb = daysBetween(b0, d); if (ka >= 0 && ka < n && d <= t) cur[ka] += num(i.f.total); if (kb >= 0 && kb < n) prev[kb] += num(i.f.total); }
  const upto = per === 'day' ? 0 : dow, now = cur.reduce((s, v) => s + v, 0), was = prev.slice(0, upto + 1).reduce((s, v) => s + v, 0), diff = now - was, up = diff >= 0;
  let svg = '';
  if (per === 'week' && (now || was)) { const cum = (a) => { let s = 0; return a.map((v) => (s += v)); }, c = cum(cur), p = cum(prev), top = Math.max(c[upto], p[6], 1), W = 350, H = 96, X = (k) => W * k / 6, Y = (v) => 4 + (H - 8) * (1 - v / top), line = (a, m) => a.slice(0, m + 1).map((v, k) => X(k).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ');
    const read = c.slice(0, upto + 1).map((v, k) => [X(k) / W, dayName(shiftDate(a0, k)) + ': ' + cash0(v) + ' so far']);
    svg = '<svg class="pace" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Running invoice total this week against last week" data-read="' + esc(JSON.stringify(read)) + '"><polyline points="' + line(p, 6) + '" fill="none" stroke="var(--faint)" stroke-width="1.5" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/><polyline points="' + line(c, upto) + '" fill="none" stroke="var(--ok)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><div class="legend small"><span><span class="dot8 ok"></span>This week</span><span><span class="dot8" style="background:var(--faint)"></span>Last week</span></div>'; }
  return '<section class="col" style="gap:10px">' + seg + heroHtml({ cap: per === 'day' ? 'Invoiced today' : 'Invoiced this week', big: cash0(now), delta: was > 0 ? (up ? '+' : '−') + cash0(Math.abs(diff)) + '<span>' + (up ? '+' : '−') + pct1(Math.abs(diff) / was) + ' on ' + (per === 'day' ? 'last ' + esc(dayName(t)) : 'last week to ' + esc(dayName(t))) + '</span>' : '', tone: up ? 'up' : 'down', note: !now && !was ? 'Nothing invoiced yet' : '' }) + svg + '</section>';
}

// ---------- charts you can touch: the nearest point says its date and figure ----------
function wireRead() {
  if (typeof document === 'undefined') return; let tip = null;
  const hide = () => { if (tip) tip.hidden = true; };
  const show = (e) => { const svg = e.target.closest && e.target.closest('svg[data-read]'); if (!svg) return hide(); let pts; try { pts = JSON.parse(svg.dataset.read); } catch (_) { return; } if (!pts.length) return;
    const r = svg.getBoundingClientRect(), fx = (e.clientX - r.left) / Math.max(1, r.width); let best = pts[0]; for (const p of pts) if (Math.abs(p[0] - fx) < Math.abs(best[0] - fx)) best = p;
    if (!tip) { tip = document.createElement('div'); tip.id = 'chart-tip'; document.body.appendChild(tip); } tip.textContent = best[1]; tip.hidden = false;
    const x = r.left + best[0] * r.width, w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2)) + 'px'; tip.style.top = Math.max(8, r.top - 34) + 'px'; };
  document.addEventListener('pointerdown', show, true); document.addEventListener('pointermove', (e) => { if (tip && !tip.hidden || e.pointerType === 'mouse') show(e); }, true);
  document.addEventListener('scroll', hide, true); document.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') setTimeout(hide, 1600); }, true);
}

// ---------- PACCAR warehouses: tap a bar for where it is ----------
const PDC_NAME = { LOU: 'Louisville', SEA: 'Seattle', ROC: 'Rockford', LAN: 'Lancaster', OKC: 'Oklahoma City', ATL: 'Atlanta', TOR: 'Toronto', LAS: 'Las Vegas', MTL: 'Montreal', DEN: 'Denver' };
ACT['wh-say'] = (el) => { const c = el.dataset.c, q = el.dataset.q; toast(c + (PDC_NAME[c] ? ' (' + PDC_NAME[c] + ')' : '') + ': ' + (+q > 0 ? q + ' in stock' : el.dataset.nof ? 'does not carry it' : 'none in stock')); };

// ---------- quoting: several parts at once, steppers, moving lines, a target GP, and sending straight from the form ----------
let QSEND = false;
Object.assign(ACT, {
  'bulk-quote': () => { const lines = [...S.picked].map((id) => DB.get(id)).filter((p) => p && p.f.pn).map((p) => ({ pn: p.f.pn, desc: p.f.desc || '', qty: 1 })); if (!lines.length) return toast('Pick at least one part first'); S.selMode = ''; S.picked = new Set(); render(); quoteSheet(null, { lines }); for (let i = 0; i < SHEET.lines.length; i++) fillLine(i); $('ql').innerHTML = linesHtml(); qlSum(); },
  'ql-step': (el) => { const i = +el.dataset.ix, l = SHEET.lines[i]; if (!l) return; l.qty = Math.max(1, (num(l.qty) || 1) + (+el.dataset.d)); const inp = $('ql').querySelectorAll('.qline')[i].querySelector('[data-k=qty]'); if (inp) inp.value = l.qty; qlSum(); },
  'ql-move': (el) => { const i = +el.dataset.ix, j = i + (+el.dataset.d), L = SHEET.lines; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; $('ql').innerHTML = linesHtml(); qlSum(); },
  'ql-tgp': () => { const g = num(($('ql-tgp') || {}).value) / 100; if (!(g > 0 && g < 0.95)) return toast('Type the GP you want as a percent, such as 30'); const ix = partIndex().byPn; let n = 0, skip = 0;
    for (const l of SHEET.lines) { if (!String(l.pn || '').trim()) continue; const p = ix.get(normPn(l.pn)), net = p ? num(p.f.bzNet) : 0; if (!(net > 0)) { skip++; continue; } l.price = Math.round(net / (1 - g) * 100) / 100; l._auto = null; n++; }
    $('ql').innerHTML = linesHtml(); qlSum(); const box = $('ql-tgp'); if (box) box.value = Math.round(g * 1000) / 10; toast(n ? n + (n === 1 ? ' line' : ' lines') + ' priced for ' + pct1(g) + ' GP' + (skip ? '. ' + skip + ' left alone: no Blaze net for ' + (skip === 1 ? 'it' : 'them') : '') : 'No line has a Blaze net cost yet, so there is nothing to work the GP from'); },
  'quote-send': () => { QSEND = true; try { ACT['sheet-save'](); } finally { setTimeout(() => { QSEND = false; }, 0); } },
  'q-send': (el) => sendSheet(el.dataset.id),
});
function sendSheet(id) {
  const q = DB.get(id); if (!q) return; const text = quoteText(q), co = DB.get(q.f.company), mail = co && co.f.email ? String(co.f.email).trim() : '', subj = 'Quote ' + (q.f.title || '');
  sheet('Send this quote', '<div class="tiles"><button class="tile" data-a="q-copy" data-id="' + esc(id) + '">' + ic('copy') + 'Copy the text</button><a class="tile" data-a="sheet-close-soon" href="mailto:' + encodeURIComponent(mail).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(text) + '">' + ic('note') + 'Email' + (mail ? '' : ' (no address on file)') + '</a>' + (isWide() ? '' : '<a class="tile" data-a="sheet-close-soon" href="sms:?body=' + encodeURIComponent(text) + '">' + ic('phone') + 'Text message</a>') + '<button class="tile" data-a="q-print" data-id="' + esc(id) + '">' + ic('quote') + 'Print or PDF</button></div><div class="muted small">Email and text open your own mail or messages app with the quote written out. Nothing is sent until you press send there.</div>');
}

// ---------- favourites: a star on a customer or part keeps it at the top of search ----------
const favs = () => (settings().favs || []).filter((x) => x && DB.get(x.id));
const isFav = (id) => (settings().favs || []).some((x) => x.id === id);
ACT.fav = () => { if (!S.sel) return; const cur = settings().favs || [], on = cur.some((x) => x.id === S.sel.id); setSetting({ favs: on ? cur.filter((x) => x.id !== S.sel.id) : cur.concat({ t: S.sel.t, id: S.sel.id }).slice(-30) }); renderDetail(); toast(on ? 'Removed from favourites' : 'Added to favourites. It shows first when you open search.'); };
function favHtml() { const rows = favs().map((x) => DB.get(x.id)); return rows.length ? '<section class="col" style="gap:8px"><h2>Favourites</h2><div class="list">' + rows.map((r) => row(r.t, r.id, titleOf(r), subOf(r), '<span class="muted small">' + (TYPE_LABEL[r.t] || r.t) + '</span>', kico(r.t))).join('') + '</div></section>' : ''; }

// ---------- press and hold: the key figures before the buttons ----------
function peekHtml(r) {
  const f = r.f;
  if (r.t === 'part') { const gp = f.bzId && typeof blazeGp === 'function' ? blazeGp(f) : 0, sold = partIndex().sold.get(normPn(f.pn)) || [], pr = num(f.bzTrade) || (sold[0] && sold[0].price) || num(f.price); return '<div class="muted">' + esc(f.desc || '') + '</div><div class="stats">' + (f.bzId ? fact(String(num(f.bzOn)), 'on hand', null, num(f.bzOn) > 0 ? 'ok' : 'bad') : '') + (pr ? fact(money(pr), num(f.bzTrade) ? 'trade' : 'price') : '') + (gp ? fact(pct1(gp), 'GP', null, gp < GP_LOW ? 'bad' : 'ok') : '') + (f.bzBin ? fact(String(f.bzBin).split(',')[0], 'bin') : '') + '</div>'; }
  if (r.t === 'company') { const e = agg().co.get(r.id) || {}; return '<div class="muted">' + esc([f.city, f.account].filter(Boolean).join('  •  ')) + '</div>' + (e.n ? '<div class="stats">' + fact(cash0(e.spend12 || 0), '12 months') + fact(e.last ? relDay(e.last) : 'never', 'last order') + fact(String(e.n), 'invoices') + '</div>' : ''); }
  return '';
}

// ---------- coming back to a list: the row you left is shown and marked for a moment ----------
function flashRow(id) { if (!id || typeof document === 'undefined') return; requestAnimationFrame(() => { const el = [...document.querySelectorAll('#main [data-a=open][data-id]')].find((x) => x.dataset.id === id); if (!el) return; const m = $('main'), r = el.getBoundingClientRect(), mr = m.getBoundingClientRect(); if (r.top < mr.top || r.bottom > mr.bottom) el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1400); }); }

// ---------- what went wrong, where it went wrong, with the way to try again beside it ----------
const BZ_ERR = new Map(); let PC_ERR = null;
const errLine = (msg, btn) => '<div class="banner warn"><span class="grow">' + esc(msg) + '</span>' + btn + '</div>';

// ---------- a line of help the first time a screen is opened ----------
let TIPS_SEEN = null;
const TIPS = { today: 'Tap Today, Week or Month to change the headline. Touch the line to read a day.', customers: 'Swipe a customer right to log a visit, left to add a stop.', parts: 'Swipe a part right to quote it. Select picks several to quote together.', part: 'The star keeps this part at the top of search. Pull down to read Blaze again.' };
async function loadFinish() { try { TIPS_SEEN = (DISK && await DISK.kvGet('tips')) || {}; } catch (_) { TIPS_SEEN = {}; } wireRead(); }
// one note at a time: no tip while the sample-records banner is up, so the screen's own figures are not pushed down by both
function tipHtml(k) { return TIPS_SEEN && TIPS[k] && !TIPS_SEEN[k] && !isWide() && !(typeof hasDemo === 'function' && hasDemo()) ? '<div class="tipline"><span class="grow">' + esc(TIPS[k]) + '</span><button class="btn sm quiet" data-a="tip-ok" data-k="' + k + '">Got it</button></div>' : ''; }
ACT['tip-ok'] = (el) => { TIPS_SEEN = Object.assign({}, TIPS_SEEN, { [el.dataset.k]: 1 }); if (DISK) DISK.kvSet('tips', TIPS_SEEN); const b = el.closest('.tipline'); if (b) b.remove(); };
if (typeof AFTER_MAIN !== 'undefined') AFTER_MAIN.push(() => { const k = S.q || S.searching || S.selMode ? '' : S.tab, col = document.querySelector('#main > .col'); if (col && TIPS[k] && k !== 'part' && !col.querySelector('.tipline')) col.insertAdjacentHTML('afterbegin', tipHtml(k)); });

// after a record is drawn: the favourite star, and the first-time line on a part
function finishAfter() {
  const d = typeof document !== 'undefined' && $('detail'); if (!d || !S.sel) return; trimActions(); const head = d.querySelector('.rec-head');
  if (head && (S.sel.t === 'company' || S.sel.t === 'part') && !head.querySelector('[data-a=fav]')) { const on = isFav(S.sel.id), edit = head.querySelector('[data-a=edit]'); const html = '<button class="icon-btn fav' + (on ? ' on' : '') + '" data-a="fav" aria-label="' + (on ? 'Remove from favourites' : 'Add to favourites') + '" title="' + (on ? 'Remove from favourites' : 'Add to favourites') + '">' + ic('star') + '</button>'; if (edit) edit.insertAdjacentHTML('beforebegin', html); else head.insertAdjacentHTML('beforeend', html); }
  const col = d.querySelector(':scope > .col'); if (col && S.sel.t === 'part' && !col.querySelector('.tipline')) { const h = tipHtml('part'); if (h && head) head.insertAdjacentHTML('afterend', h); }
}

// ===== how it feels: fewer choices at once, waiting that explains itself, gestures that mean the same thing everywhere =====
// ---------- two or three buttons on a record, the rest behind More ----------
function trimActions() {
  const bar = typeof document !== 'undefined' && document.querySelector('#detail .row-btns.actions'); if (!bar || bar.classList.contains('trim')) return;
  // on a phone, Edit (up by the name, out of a thumb's reach) is also in the bar at the bottom, under More
  if (!isWide() && !bar.querySelector('[data-a^=edit],[data-a=page-edit]')) { const ed = document.querySelector('#detail .rec-head [data-a^=edit]'); if (ed) { const b = ed.cloneNode(true); b.className = 'btn'; b.removeAttribute('aria-label'); b.insertAdjacentText('beforeend', 'Edit'); bar.appendChild(b); } }
  const keep = isWide() ? 3 : 2, kids = [...bar.children]; if (kids.length <= keep + 1) return;
  const main = kids.filter((k) => k.matches('.btn.go, .btn.ink')), rest = kids.filter((k) => !main.includes(k)); [...main, ...rest].slice(0, keep).forEach((k) => k.classList.add('keep'));
  bar.classList.add('trim'); bar.insertAdjacentHTML('beforeend', '<button class="btn more-acts" data-a="more-acts" aria-expanded="false">More</button>');
}
ACT['more-acts'] = (el) => { const bar = el.closest('.actions'); if (!bar) return; const open = bar.classList.toggle('open'); el.textContent = open ? 'Less' : 'More'; el.setAttribute('aria-expanded', String(open)); };

// ---------- getting set up: a short checklist on Today until it is done or put away ----------
let SETUP_HIDE = false, _pcHas = false;
function setupSteps() {
  return [
    ['data', 'Bring in your data', 'Customers, parts and invoices from the old app or a backup', DB.all('company').length > 0 && !hasDemo(), 'tab:settings'],
    ['sync', 'Sync phone and PC', 'So both show the same records', !!SY, 'tab:settings'],
    ['blaze', 'Connect Blaze', 'Stock, bin, net and trade on every part', typeof blazeReady === 'function' && blazeReady(), 'tool:blaze'],
    ['paccar', 'Save your PACCAR login', 'Warehouse stock and replacements', _pcHas, 'tool:paccar'],
    ['mail', 'Connect your email', 'Invoices and quotes filed from attachments', mailReady(), 'tab:settings'],
  ];
}
function setupHtml() {
  if (SETUP_HIDE || typeof HOST === 'undefined' || !HOST) return ''; const steps = setupSteps(), left = steps.filter((s) => !s[3]).length; if (!left) return '';
  return '<section class="setup"><div class="bar"><h2 class="grow">Finish setting up, ' + (steps.length - left) + ' of ' + steps.length + ' done</h2><button class="btn sm quiet" data-a="setup-hide">Hide</button></div><div class="list">' + steps.map(([id, t, s, done, to]) => '<button class="row' + (done ? ' done' : '') + '" data-a="setup-go" data-v="' + to + '"><span class="tick' + (done ? ' on' : '') + '" aria-hidden="true">' + (done ? ic('check') : '') + '</span><span class="grow"><div class="t">' + t + '</div><div class="s">' + s + '</div></span>' + (done ? '' : ic('next')) + '</button>').join('') + '</div></section>';
}
ACT['setup-go'] = (el) => { const [kind, a] = String(el.dataset.v).split(':'); if (kind === 'tool') { go('insights'); S.tool = a; render(); } else go(a); };
ACT['setup-hide'] = () => { SETUP_HIDE = true; if (DISK) DISK.kvSet('setupHide', 1); renderMain(); };

// ---------- More on the phone: screens with nothing in them that you have not opened lately wait under one row ----------
let TAB_USE = {};
const TAB_FULL = { notes: () => DB.all('note').length, cores: () => DB.all('core').length, logins: () => DB.all('login').length, knowledge: () => [...DB.by('misc', 'db').keys()].some((d) => /knowledge/i.test(d)), deals: () => [...DB.by('misc', 'db').keys()].some((d) => /deal/i.test(d)), other: () => [...DB.by('misc', 'db').keys()].some((d) => !/knowledge|deal/i.test(d)) };
function tabQuiet(id) { if (!TAB_FULL[id] || S.tab === id) return false; if (Date.now() - num(TAB_USE[id]) < 45 * 864e5) return false; try { return !TAB_FULL[id](); } catch (_) { return false; } }
if (typeof AFTER_MAIN !== 'undefined') AFTER_MAIN.push(() => { if (TAB_FULL[S.tab] && Date.now() - num(TAB_USE[S.tab]) > 3600000) { TAB_USE[S.tab] = Date.now(); if (DISK) DISK.kvSet('tabUse', TAB_USE); } });
ACT['swipe-copy-no'] = (el) => { const r = DB.get(el.dataset.id); if (r && r.f.number) copyText(r.f.number); };
ACT['more-all'] = () => { S.f.moreAll = !S.f.moreAll; renderMain(); };

// ---------- waiting that says what it is doing ----------
let BZ_STEP = '';
function bzSay(text) { BZ_STEP = text || ''; const el = typeof document !== 'undefined' && document.getElementById && document.getElementById('bz-step'); if (el && text) el.textContent = text; }
const bzStepFor = (path, body) => /partinquiry/.test(path) ? (body && typeof BLAZE !== 'undefined' && body.customerID === BLAZE.tradeAcct ? 'Reading the trade price' : 'Reading the price for account ' + (body ? body.customerID : '')) : /PCU2/.test(path) ? 'Finding the customer in Blaze' : 'Reading stock from Blaze';
// how long is left on a long run, from how fast it has gone so far
function etaText(t0, done, total) { if (!(done >= 5) || !(total > done)) return ''; const min = (total - done) * ((Date.now() - t0) / done) / 60000; return min < 1.5 ? ', about a minute left' : min < 90 ? ', about ' + Math.round(min) + ' min left' : ', about ' + (Math.round(min / 6) / 10) + ' h left'; }

async function loadFeel() { wireFeel(); try { SINCE = num(DISK && await DISK.kvGet('lastOpen')); if (DISK) setTimeout(() => DISK.kvSet('lastOpen', Date.now()), 60000);   // counted as looked at once the app has been open a minute
    SETUP_HIDE = !!(DISK && await DISK.kvGet('setupHide')); TAB_USE = (DISK && await DISK.kvGet('tabUse')) || {}; const pl = typeof paccarLogin === 'function' ? await paccarLogin() : null; _pcHas = !!(pl && pl.user && pl.pass); } catch (_) {} }

// ===== small signals: a different feel for a tap, something done and something wrong; optional soft sounds; what is new since you last looked =====
// ---------- haptics and sound by meaning ----------
const FEEL = { soft: 3, tap: 5, firm: 13, info: 8, tick: 6, click: 10, heavy: 24, ok: [9, 45, 14], err: [40, 60, 40] };
const FEEL_NATIVE = { soft: 'soft', tap: 'tick', tick: 'tick', info: 'tick', firm: 'click', click: 'click', heavy: 'heavy', ok: 'ok', err: 'err' };   // the phone's own crisp touch feedback, where the Android app offers it   // faint where there are many taps in a row, firmer on the bottom bar
let _audio = null;
function chime(kind) {
  if (!LOOK.sound || (kind !== 'ok' && kind !== 'err')) return;
  try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; _audio = _audio || new AC(); if (_audio.state === 'suspended') _audio.resume(); const t = _audio.currentTime;
    (kind === 'ok' ? [[660, 0], [880, 0.09]] : [[220, 0], [165, 0.12]]).forEach(([hz, at]) => { const o = _audio.createOscillator(), g = _audio.createGain(); o.type = 'sine'; o.frequency.value = hz; g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(0.05, t + at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.16); o.connect(g); g.connect(_audio.destination); o.start(t + at); o.stop(t + at + 0.18); }); } catch (_) {}
}
function feel(kind) { try { if (!isWide() && LOOK.buzz !== false) { if (typeof HOST !== 'undefined' && HOST && HOST.haptic) HOST.haptic(FEEL_NATIVE[kind] || 'tick'); else if (navigator.vibrate) navigator.vibrate(FEEL[kind] || FEEL.info); } } catch (_) {} chime(kind); }
// what a message means decides how it feels: still working, done, or wrong
function feelOf(msg) { const m = String(msg || ''); if (/…$|^(asking|reading|checking|looking|fetching|searching|signing)\b/i.test(m)) return 'info'; if (/^(blaze|paccar|email|sync|notion)\s*:|could not|did not|does not|cannot|can't|failed|refused|not (set up|saved|found|a |an )|^(type|pick|paste|give|add at least)\b|no longer|nothing /i.test(m)) return 'err'; return 'ok'; }
function wireFeel() { if (typeof document === 'undefined') return; document.addEventListener('click', (e) => { const t = e.target; if (!t.closest) return; if (t.closest('#tabs .tab, .nav')) feel('firm'); else if (t.closest('[data-a=ql-step], [data-a=ql-move], input[type=checkbox], input[type=radio]')) feel('soft'); else if (t.closest('.chip, .seg button, .rtabs button, .watch-head button, [data-a=more-acts]')) feel('tap'); }, true); }

// ---------- Today: what came in since you last had the app open, and one thing worth knowing ----------
let SINCE = 0;
const stampMs = (s) => parseInt(String(s || '').slice(0, 9), 36) || 0;
const madeAt = (r) => { let t = Infinity; for (const k in r.m) { const v = stampMs(r.m[k]); if (v && v < t) t = v; } return t === Infinity ? 0 : t; };
// both lines are worked out once per change to the records, not on every redraw of Today
let _sinceMemo = ['', ''], _worthMemo = ['', ''];
const freshKey = () => { try { return DB.revOf('invoice', 'quote', 'company', 'part', 'activity') + today() + SINCE; } catch (_) { return String(Math.random()); } };
function sinceHtml() { const k = freshKey(); if (_sinceMemo[0] !== k) _sinceMemo = [k, sinceHtml0()]; return _sinceMemo[1]; }
function worthHtml() { const k = freshKey(); if (_worthMemo[0] !== k) _worthMemo = [k, worthHtml0()]; return _worthMemo[1]; }
function sinceHtml0() {
  if (!SINCE || Date.now() - SINCE < 3 * 3600000) return '';
  const inv = DB.all('invoice').filter((i) => madeAt(i) > SINCE), q = DB.all('quote').filter((x) => madeAt(x) > SINCE), won = DB.all('quote').filter((x) => x.f.status === 'Won' && stampMs(x.m.status) > SINCE && madeAt(x) <= SINCE), due = followUps().filter((x) => x.late >= 0).length;
  const bits = [inv.length ? inv.length + (inv.length === 1 ? ' new invoice' : ' new invoices') + ', ' + cash0(inv.reduce((s, i) => s + num(i.f.total), 0)) : '', q.length ? q.length + (q.length === 1 ? ' new quote' : ' new quotes') : '', won.length ? won.length + (won.length === 1 ? ' quote won' : ' quotes won') : '', due ? due + (due === 1 ? ' follow-up due' : ' follow-ups due') : ''].filter(Boolean);
  if (!bits.length) return ''; const d = new Date(SINCE), days = daysBetween(isoOf(d), today());
  return '<div class="since"><span class="cap">Since ' + (days === 0 ? 'this morning' : days === 1 ? 'yesterday' : esc(d.toLocaleDateString('en-US', { weekday: 'long' }))) + '</span><span>' + esc(bits.join('  •  ')) + '</span></div>';
}
const isoOf = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
// one observation from your own records, a different one each day
function worthHtml0() {
  const out = [], A = agg(), t0 = today();
  try {
    const prev = prevYearSpend(); let up = null; for (const c of DB.all('company')) { const e = A.co.get(c.id), was = prev.get(c.id) || 0; if (!e || was < 2000 || !e.spend12) continue; const d = (e.spend12 - was) / was; if (d > 0.15 && (!up || d > up.d)) up = { c, d, e }; }
    if (up) out.push(esc(up.c.f.name) + ' has bought ' + Math.round(up.d * 100) + '% more than this time last year.');
    let late = null; for (const c of DB.all('company')) { const e = A.co.get(c.id); if (!e || !e.gap || !e.last || e.n < 4) continue; const days = daysBetween(String(e.last).slice(0, 10), t0), r = days / e.gap; if (r >= 1.5 && r < 4 && (!late || e.spend12 > late.e.spend12)) late = { c, e, days }; }
    if (late) out.push(esc(late.c.f.name) + ' usually orders every ' + Math.round(late.e.gap) + ' days. It has been ' + late.days + '.');
    const cut = shiftDate(t0, -30), cnt = new Map(); for (const [k, arr] of partIndex().sold) { let n = 0; for (const s of arr) if (s.date >= cut) n += num(s.qty) || 1; if (n) cnt.set(k, n); } const top = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0];
    if (top && top[1] >= 3) { const p = partIndex().byPn.get(top[0]); out.push((p ? esc(p.f.pn) + (p.f.desc ? ', ' + esc(p.f.desc) + ',' : '') : esc(top[0])) + ' is your most sold part this month: ' + top[1] + ' in 30 days' + (p && p.f.bzId ? ', ' + num(p.f.bzOn) + ' on hand now.' : '.')); }
    const qs = DB.all('quote').filter((q) => (q.f.date || '') >= shiftDate(t0, -90)), won = qs.filter((q) => q.f.status === 'Won').length, lost = qs.filter((q) => q.f.status === 'Lost').length;
    if (won + lost >= 5) out.push('You have won ' + won + ' of the last ' + (won + lost) + ' quotes that got an answer.');
  } catch (_) {}
  if (!out.length) return ''; const day = Math.floor(Date.parse(t0 + 'T12:00:00') / 86400000);
  return '<div class="since"><span class="cap">Worth knowing</span><span>' + out[day % out.length] + '</span></div>';
}
