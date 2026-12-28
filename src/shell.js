// ===== shell.js — CRM Offline 3: the frame around every screen. Five tabs on the phone, one rail on the PC, and a Menu where everything has a place. =====
Object.assign(IC, {
  down: '<path d="M6 9l6 6 6-6"/>', up: '<path d="M6 15l6-6 6 6"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', money: '<circle cx="12" cy="12" r="8.5"/><path d="M14.800 9c-.6-1-1.600-1.300-2.800-1.300-1.600 0-2.700.8-2.700 2 0 2.900 5.600 1.400 5.600 4.300 0 1.300-1.200 2.200-2.900 2.200-1.400 0-2.500-.5-3-1.600M12 6v12"/>',
  wrench: '<path d="M14.5 5.5a4 4 0 00-5.2 5.2L4 16v4h4l5.3-5.3a4 4 0 005.2-5.2l-2.6 2.6-2.4-.6-.6-2.4z"/>', xref: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>', mail: '<path d="M3 6h18v12H3z"/><path d="M3 7l9 7 9-7"/>',
  sync: '<path d="M20 11a8 8 0 00-14.300-4.500L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0014.300 4.500L20 16"/><path d="M20 20v-4h-4"/>', backup: '<path d="M4 7h16v4H4zM6 11v8h12v-8"/><path d="M10 15h4"/>', web: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',
});
// every place in the app: [name, icon, what a tap does, small words]
const goTo = (t) => 'data-a="go" data-tab="' + t + '"', toolTo = (t) => 'data-a="jump-go" data-v="tool:' + t + '"', webTo = (v) => 'data-a="web-go" data-v="' + v + '"';
const PLACES = {
  customers: ['Customers', 'people', goTo('customers')], parts: ['Parts', 'part', goTo('parts')], xray: ['X-Ray', 'xray', goTo('xray'), 'Any part, on any truck'],
  stops: ['Stops', 'nav', goTo('stops'), 'The route for the day'], follow: ['Follow-ups', 'follow', goTo('follow'), 'Calls and visits you promised'], quotes: ['Quotes', 'quote', goTo('quotes'), 'Open, won and lost'], invoices: ['Invoices', 'invoice', goTo('invoices'), 'What was sold, by month'], cores: ['Cores', 'core', goTo('cores'), 'Owed back to you'], trucks: ['Trucks', 'truck', toolTo('fleetpage'), 'Every unit you have'],
  money: ['Goal and pay', 'money', goTo('money'), 'What you are on track to make'], report: ['Monthly report', 'chart', 'data-a="report"', 'A PDF for the boss'], insights: ['Insights', 'chart', goTo('insights'), 'The numbers, in charts'], deals: ['Competitor deals', 'tag', goTo('deals'), 'Prices others have offered'],
  school: ['Truck school', 'school', goTo('school'), 'Zero to expert, in 3D'], knowledge: ['Knowledge', 'book', goTo('knowledge'), 'Every part and system'], symptoms: ['What’s wrong?', 'wrench', 'data-a="fix-go"', 'From complaint to parts'], xref: ['Cross reference', 'xref', toolTo('xref'), 'One number to another'], notes: ['Notes', 'note', goTo('notes'), 'Pinned or dated'],
  blaze: ['Blaze', 'web', toolTo('blaze')], paccar: ['PACCAR', 'web', toolTo('paccar')], ecat: ['ECAT', 'web', webTo('ecat')], cummins: ['Cummins', 'web', webTo('cummins')], sis: ['CAT SIS', 'web', webTo('sis')], trp: ['TRP', 'web', webTo('trp')], fleetguard: ['Fleetguard', 'web', webTo('fleetguard')], automann: ['Automann', 'web', webTo('automann')],
  sync: ['Sync', 'sync', 'data-a="sync"', 'Phone and PC'], logins: ['Logins', 'key', goTo('logins'), 'Sign-ins you keep here'], calendar: ['Calendar', 'today', 'data-a="cal-sheet"', 'Stops and follow-ups in it'], guide: ['Guide', 'book', 'data-a="guide"', 'What everything does'], other: ['Other lists', 'list', goTo('other'), 'From the old app'], settings: ['Settings', 'gear', goTo('settings'), 'Data, look, sites, backups'],
};
const MENU = [['Selling', ['stops', 'follow', 'quotes', 'invoices', 'cores', 'trucks']], ['Your money', ['money', 'report', 'insights', 'deals']], ['Know-how', ['school', 'knowledge', 'symptoms', 'xref', 'notes']], ['Sites', ['blaze', 'paccar', 'ecat', 'cummins', 'sis', 'trp', 'fleetguard', 'automann']], ['This app', ['sync', 'calendar', 'logins', 'guide', 'other', 'settings']]];
const menuHit = (words, text) => words.every((w) => text.toLowerCase().includes(w));
function menuBody() {
  const q = String(S.f.menuq || '').trim(), w = q.toLowerCase().split(/\s+/).filter(Boolean), c = counts(), all = MENU.flatMap(([g, ids]) => ids);
  const tile = (id) => { const p = PLACES[id]; return '<button ' + p[2] + '>' + ic(p[1]) + '<span><b>' + esc(p[0]) + '</b>' + (p[3] ? '<small>' + esc(p[3]) + '</small>' : '') + '</span>' + (c[id] ? '<i class="count">' + c[id] + '</i>' : '') + '</button>'; };
  const tool = (t) => '<button class="row" data-a="jump-go" data-v="tool:' + t[0] + '"><span class="grow"><div class="t">' + esc(t[1]) + '</div><div class="s">' + esc(t[2] || '') + '</div></span>' + ic('next') + '</button>';
  if (w.length) { const ids = [...new Set(['customers', 'parts', 'xray'].concat(all))].filter((id) => menuHit(w, PLACES[id][0] + ' ' + (PLACES[id][3] || ''))), ts = TOOL_GROUPS.flatMap(([, l]) => l).filter((t) => menuHit(w, t[1] + ' ' + (t[2] || ''))); return ids.length || ts.length ? '<div class="menu-grid">' + ids.map(tile).join('') + '</div>' + (ts.length ? '<div class="list">' + ts.map(tool).join('') + '</div>' : '') : '<div class="empty">Nothing called “' + esc(q) + '”.<button class="btn" data-a="menu-search">Search customers, parts and trucks for it</button></div>'; }
  return MENU.map(([g, ids]) => '<section><h2>' + g + '</h2><div class="menu-grid">' + ids.map(tile).join('') + '</div></section>').join('') + '<section><h2>Every tool</h2>' + TOOL_GROUPS.map(([g, l]) => '<details class="menu-more"' + (S.f.menuOpen === g ? ' open' : '') + '><summary>' + esc(g) + '<span>' + l.length + '</span></summary><div class="list">' + l.map(tool).join('') + '</div></details>').join('') + '</section>';
}
SCREENS.more = () => '<label class="menu-q">' + ic('search') + '<input class="inp" id="menuq" data-i="menuq" value="' + esc(S.f.menuq || '') + '" placeholder="Find a screen, site or tool" aria-label="Find a screen, site or tool" autocomplete="off"></label><div id="menu-body">' + menuBody() + '</div>';
INPUT.menuq = (el) => { S.f.menuq = el.value; $('menu-body').innerHTML = menuBody(); };
Object.assign(ACT, {
  'menu-search': () => { S.q = S.f.menuq; S.f.menuq = ''; S.searching = true; render(); },
  'fix-go': () => { go('knowledge'); if (ACT['fix-open']) ACT['fix-open'](); },
  'web-go': (el) => {
    const v = el.dataset.v, web = { cummins: 'https://parts.cummins.com/', trp: 'https://www.trpparts.com/', fleetguard: 'https://www.fleetguard.com/', automann: 'https://www.automann.com/', sis: 'https://sis2.cat.com/', ecat: 'https://ecat.lob.paccar.net/' };
    if (v === 'ecat' && HOST && HOST.pc && typeof ecatHome === 'function') { HOST.pc.load(ecatHome()); HOST.pc.show(true); return; }
    if (v === 'sis' && HOST && HOST.sis) { HOST.sis.load(web.sis); HOST.sis.show(true); return; }
    if ((v === 'fleetguard' || v === 'automann') && HOST && HOST.site) { HOST.site.load(web[v]); HOST.site.show(true); return; }
    const a = document.createElement('a'); a.href = web[v]; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  },
  // quick answers on a follow-up: called clears it, a message brings it back tomorrow, a week moves it on
  'fu-quick': (el) => {
    const r = DB.get(el.dataset.id), v = el.dataset.v; if (!r) return; closeSheet(); const name = coName(r.f.company) || 'them', was = { followUp: r.f.followUp, done: !!r.f.done };
    if (v === 'week') { DB.put('activity', r.id, { followUp: shiftDate(today(), 7) }); render(); return toast('Moved a week', () => { DB.put('activity', r.id, was); render(); }); }
    const log = DB.put('activity', null, { type: 'Call', text: v === 'called' ? 'Called' : 'Left a message', company: r.f.company || '', date: today(), done: false }); DB.put('activity', r.id, v === 'called' ? { done: true } : { followUp: shiftDate(today(), 1) }); render();
    toast(v === 'called' ? 'Logged the call to ' + name : 'Logged. ' + name + ' comes back tomorrow', () => { DB.del(log.id); DB.put('activity', r.id, was); render(); });
  },
  'to-truck': (el) => {
    const pn = el.dataset.pn, trucks = DB.all('truck').slice().sort((a, b) => String(coName(a.f.company) || '').localeCompare(String(coName(b.f.company) || '')) || String(titleOf(a)).localeCompare(String(titleOf(b)))); if (!trucks.length) return toast('No trucks yet');
    sheet('Add ' + pn + ' to a truck', '<div class="list">' + trucks.slice(0, 200).map((t) => '<button class="row" data-a="to-truck2" data-id="' + t.id + '" data-pn="' + esc(pn) + '"><span class="grow"><div class="t">' + esc(titleOf(t)) + '</div><div class="s">' + esc([coName(t.f.company), t.f.unit ? 'Unit ' + t.f.unit : ''].filter(Boolean).join(' · ')) + '</div></span></button>').join('') + '</div>', {});
  },
  'to-truck2': (el) => { const t = DB.get(el.dataset.id), pn = el.dataset.pn, p = partIndex().byPn.get(normPn(pn)); if (!t) return; const build = (t.f.build || []).slice(); if (!build.some((b) => normPn(b.pn) === normPn(pn))) build.push({ pn, desc: p ? p.f.desc || '' : '', qty: 1, group: 'Added by you', sys: build.some((b) => b.sys) ? 'Added by you' : '' }); DB.put('truck', t.id, { build }); closeSheet(); render(); toast(pn + ' is on ' + titleOf(t)); },
});
{
  // press and hold (or right-click): a part also crosses to the other makers and goes on a truck, a follow-up is answered in one tap
  const tile = (a, icon, label, extra) => '<button class="tile" data-a="' + a + '" ' + extra + '>' + ic(icon) + label + '</button>', itemsOf = quickItems;
  quickItems = function (r) { let h = itemsOf(r);
    if (r.t === 'part') { const web = canFetch(), id = 'data-id="' + r.id + '"', pn = 'data-pn="' + esc(r.f.pn) + '"'; h += (web && typeof isFilter === 'function' && isFilter(r) ? tile('cross-fg', 'xref', 'Fleetguard cross', id) : '') + (web ? tile('cross-trp', 'xref', 'TRP cross', id) : '') + (r.f.bzId && blazeReady() ? tile('blaze-one', 'part', 'Blaze stock', id) : '') + (web && HOST && HOST.site ? tile('cross-am', 'xref', 'Automann', id) : '') + tile('to-truck', 'truck', 'Add to a truck', pn); }
    if (r.t === 'activity' && r.f.followUp && !r.f.done) h = tile('fu-quick', 'phone', 'Called', 'data-v="called" data-id="' + r.id + '"') + tile('fu-quick', 'note', 'Left a message', 'data-v="message" data-id="' + r.id + '"') + tile('fu-quick', 'next', 'Move a week', 'data-v="week" data-id="' + r.id + '"') + (h || '');
    return h; };
  // what else is waiting on an answer, under the follow-ups: quotes nobody has answered, and mail to bring in
  const followOf = SCREENS.follow;
  SCREENS.follow = () => { const busy = new Set(followUps().map(({ r }) => r.f.company).filter(Boolean)), qs = DB.all('quote').filter((q) => (!q.f.status || q.f.status === 'Open') && q.f.date && daysBetween(String(q.f.date).slice(0, 10), today()) >= 4 && !busy.has(q.f.company)).sort((a, b) => num(b.f.total) - num(a.f.total)), mail = typeof MAIL_ST !== 'undefined' ? MAIL_ST.wait.length : 0;
    return followOf() + (qs.length ? '<section class="col" style="gap:8px"><h2>Quotes with no answer</h2><div class="list">' + qs.slice(0, 30).map((q) => row('quote', q.id, coName(q.f.company) || q.f.title || 'Quote', (q.f.title || 'Quote') + ', sent ' + daysBetween(String(q.f.date).slice(0, 10), today()) + ' days ago', '<span class="num">' + money(q.f.total) + '</span>')).join('') + '</div></section>' : '') + (mail ? '<button class="row" data-a="mail-review"><span class="grow"><div class="t">' + mail + (mail === 1 ? ' email' : ' emails') + ' waiting to be brought in</div></span>' + ic('next') + '</button>' : ''); };
  // searching a part number also says who bought it, and what it crosses to
  const searchOf = screenSearch;
  screenSearch = function () { return searchOf.apply(this, arguments) + partAnswer(S.q); };
  const titleOf0 = titleFor; titleFor = function () { return S.q || S.tab !== 'today' ? titleOf0.apply(this, arguments) : new Date(today() + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' }); };
}
function partAnswer(q) {
  const p = partIndex().byPn.get(normPn(q)); if (!p) return ''; const f = p.f, xs = typeof crossList === 'function' ? crossList(p) : [], sold = partIndex().sold.get(normPn(f.pn)) || [], by = new Map();
  for (const s of sold) { if (!s.company) continue; const e = by.get(s.company) || { n: 0, last: '' }; e.n += num(s.qty) || 1; if (String(s.date || '') > e.last) e.last = String(s.date || ''); by.set(s.company, e); }
  const bought = [...by].sort((a, b) => b[1].last.localeCompare(a[1].last)).slice(0, 4);
  return (bought.length ? '<section class="col" style="gap:8px"><h2>Bought it before</h2><div class="list">' + bought.map(([co, e]) => '<button class="row" data-a="open" data-t="company" data-id="' + co + '"><span class="grow"><div class="t">' + esc(coName(co)) + '</div><div class="s">' + e.n + ' bought, last on ' + esc(niceDate(e.last.slice(0, 10))) + '</div></span></button>').join('') + '</div></section>' : '') +
    (xs.length ? '<section class="col" style="gap:8px"><h2>Crosses to</h2><div class="list">' + xs.slice(0, 6).map((x) => '<button class="row" data-a="q-set" data-v="' + esc(x.pn) + '"><span class="grow"><div class="t pn">' + esc(x.pn) + '</div><div class="s">' + esc([x.brand, x.stock].filter(Boolean).join(', ')) + '</div></span>' + (x.price ? '<span class="r num">' + money(x.price) + '</span>' : '') + '</button>').join('') + '</div></section>' : '') + '<button class="btn go" data-a="qm-quote-part" data-pn="' + esc(f.pn) + '">Quote ' + esc(f.pn) + '</button>';
}

// ---------- the frame itself ----------
function railHtml(c) {
  const on = (id) => S.tab === id && !S.q, btn = (id) => { const t = TABS.find((x) => x[0] === id); return '<button class="nav' + (on(id) ? ' on' : '') + '" data-a="go" data-tab="' + id + '">' + (on(id) ? icOn(t[2]) : ic(t[2])) + '<span>' + t[1] + '</span>' + (c[id] ? '<span class="count">' + c[id] + '</span>' : '') + '</button>'; }, used = new Set(['today', 'customers', 'xray', 'parts']);
  const groups = [['Selling', ['stops', 'follow', 'quotes', 'invoices', 'cores', 'deals']], ['Your money', ['money', 'insights']], ['Know-how', ['school', 'knowledge', 'notes']], ['This app', ['other', 'logins', 'settings']]]; const known = (l) => l.filter((id) => TABS.some((t) => t[0] === id));
  return '<nav id="rail"><div class="brand"><div>CRM Offline 3<small>' + esc(settings().shop) + '</small></div></div>' + [...used].map(btn).join('') + groups.map(([g, l]) => '<small class="rail-h">' + g + '</small>' + known(l).map(btn).join('')).join('') + '</nav>';
}
function tabsHtml(c) { return '<nav id="tabs">' + PHONE_TABS.map((id) => { const t = id === 'more' ? ['more', 'Menu', 'menu'] : TABS.find((x) => x[0] === id), on = !S.q && (id === 'more' ? !PHONE_TABS.includes(S.tab) : S.tab === id); return '<button class="tab' + (id === 'xray' ? ' xr' : '') + (on ? ' on' : '') + '" data-a="go" data-tab="' + id + '"' + (on ? ' aria-current="page"' : '') + '>' + (on ? icOn(t[2]) : ic(t[2])) + '<span>' + t[1] + '</span>' + (c[id] ? '<i class="count">' + c[id] + '</i>' : '') + '</button>'; }).join('') + '</nav>'; }

// ---------- Game Plan: the day, ranked by money ----------
// For each customer: quotes waiting on a yes, parts their trucks usually need by now, and the order they would normally have placed. The two last ones overlap, so only the bigger counts.
let _gp = [''];
function gamePlan() {
  const key = DB.revOf('invoice', 'line', 'truck', 'quote', 'core', 'company', 'stop', 'activity', 'part') + today(); if (_gp[0] === key) return _gp[1];
  const A = agg(), t0 = today(), by = new Map(), at = (co) => { if (!by.has(co)) by.set(co, { co, quotes: 0, nq: 0, due: 0, nd: 0, trucks: [], usual: 0, why: [], worth: 0, score: 0 }); return by.get(co); };
  for (const q of DB.all('quote')) { if ((q.f.status && q.f.status !== 'Open') || !q.f.company || !DB.get(q.f.company)) continue; const d = String(q.f.date || '').slice(0, 10), old = d ? daysBetween(d, t0) : 0; if (old > 60) continue; const e = at(q.f.company); e.quotes += num(q.f.total); e.nq++; }
  for (const t of DB.all('truck')) { if (!t.f.company || !DB.get(t.f.company)) continue; const l = truckDue(t.id).due.filter((x) => x.dueIn <= 14 && x.dueIn > -120 && !dueSkipped(t, x.pn)); if (!l.length) continue; const e = at(t.f.company); let sum = 0; for (const x of l) { const p = xrPnFor(t, x.pn); sum += p.price * (num(x.qty) || 1); } e.due += sum; e.nd += l.length; e.trucks.push({ id: t.id, unit: t.f.unit || vin8(t.f.vin), n: l.length, sum }); }
  for (const [co, a] of A.co) { if (!DB.get(co) || !a.cycle || a.ratio < 1.15 || !a.spend12) continue; const e = at(co); e.usual = a.spend12 * Math.min(a.cycle, 90) / 365; e.cycle = Math.round(a.cycle); e.days = a.days; }
  const day = stopsOn(t0); day.forEach((s, i) => { if (s.f.company && DB.get(s.f.company)) { const e = at(s.f.company); if (!e.stop) { e.stop = i + 1; e.done = !!s.f.status; } } });
  const out = []; for (const e of by.values()) { const cores = coresOwed(e.co); e.worth = Math.round(e.quotes + Math.max(e.due, e.usual)); e.trucks.sort((a, b) => b.sum - a.sum || b.n - a.n);
    if (e.nd) e.why.push(e.nd + (e.nd === 1 ? ' part' : ' parts') + ' usually due on ' + (e.trucks.length === 1 ? (e.trucks[0].unit ? 'unit ' + e.trucks[0].unit : 'their truck') : e.trucks.length + ' trucks')); if (e.nq) e.why.push(e.nq === 1 ? 'a ' + cash0(e.quotes) + ' quote open' : e.nq + ' quotes open'); if (e.usual) e.why.push('orders about every ' + e.cycle + ' days, it’s been ' + e.days); if (cores.length) e.why.push(cores.length + (cores.length === 1 ? ' core' : ' cores') + ' to pick up');
    e.score = e.quotes * 0.6 + Math.max(e.due * 0.7, e.usual * 0.5); if (e.why.length) out.push(e); }
  out.sort((a, b) => b.score - a.score); _gp = [key, out]; return out;
}
function xrPnFor(t, pn) { const p = partIndex().byPn.get(normPn(pn)), lp = lastPrice(pn, t.f.company), f = (p && p.f) || {}; return { price: lp.mine ? num(lp.mine.price) : num(f.bzTrade) || (lp.any ? num(lp.any.price) : 0) || num(f.price) }; }
const upper1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function planRow(e) { return '<div class="row plan' + (e.done ? ' was' : '') + '"><button class="grow" data-a="open" data-t="company" data-id="' + e.co + '"><div class="t">' + esc(coName(e.co)) + '</div><div class="s wrap">' + (e.stop ? '<b class="steel">Stop ' + e.stop + '.</b> ' : '') + esc(upper1(e.why.join(', '))) + '</div></button><span class="r num">' + (e.worth ? cash0(e.worth) : '') + '</span>' + (e.trucks[0] ? '<button class="icon-btn" data-a="xr-open" data-id="' + e.trucks[0].id + '" data-mode="ahead" aria-label="See what is due on the truck" title="See what is due on the truck">' + ic('xray') + '</button>' : e.stop ? '' : '<button class="icon-btn" data-a="new" data-k="stop" data-co="' + e.co + '" aria-label="Add a stop" title="Add a stop">' + ic('plus') + '</button>') + '</div>'; }
function planHtml() {
  const l = gamePlan(), n = S.f.planAll ? 40 : 6, next = stopsOn(today()).find((s) => !s.f.status), rest = l.filter((e) => !(next && e.co === next.f.company)); if (!rest.length) return '';
  return '<section class="col plan-box" style="gap:6px"><h2>Game Plan</h2><p class="muted small">Who is worth your time today, most money first.</p><div class="list">' + rest.slice(0, n).map(planRow).join('') + (rest.length > n || S.f.planAll ? '<button class="more-btn" data-a="plan-all">' + (S.f.planAll ? 'Show fewer' : 'Show all ' + rest.length) + '</button>' : '') + '</div><button class="lnk small" data-a="plan-why">How is this worked out?</button></section>';
}
Object.assign(ACT, {
  'plan-all': () => { S.f.planAll = !S.f.planAll; renderMain(); },
  'plan-why': () => sheet('How Game Plan ranks people', '<p>Each amount is what could be sold there soon, from your own records:</p><ul><li>open quotes from the last 60 days</li><li>parts their trucks usually buy that are due in the next two weeks, at the price they last paid</li><li>if that is bigger, the order they would normally have placed by now</li></ul><p>The list puts due parts and open quotes a little ahead of a usual order, because they are nearer to a sale. It is a guide, not a forecast.</p><button class="btn go" data-a="sheet-close">Got it</button>'),
});

// ---------- goal and pace ----------
const wdays = (ym, upto) => { let n = 0; const [y, m] = ym.split('-').map(Number), last = new Date(y, m, 0).getDate(); for (let d = 1; d <= Math.min(last, upto || 31); d++) { const w = new Date(y, m - 1, d).getDay(); if (w && w !== 6) n++; } return n; };
const soldIn = (ym) => DB.all('invoice').reduce((s, i) => s + (ymOf(i.f.date) === ym ? num(i.f.total) : 0), 0);
function goalNow() { const g = num(settings().goal); if (!g) return null; const ym = ymOf(today()), sold = soldIn(ym), all = wdays(ym), gone = wdays(ym, +today().slice(8, 10)), want = g * gone / Math.max(1, all); return { g, sold, want, diff: sold - want, left: all - gone, pct: Math.max(0, Math.min(1, sold / g)), at: gone / Math.max(1, all) }; }
function goalHtml() { const g = goalNow(); if (!g) return '<button class="row" data-a="goal-set"><span class="grow"><div class="t">Set a goal for the month</div><div class="s">See whether you are ahead or behind, every day</div></span>' + ic('next') + '</button>'; const near = Math.abs(g.diff) < g.g * 0.005;
  return '<button class="goal" data-a="go" data-tab="money"><div class="meter"><i style="width:' + Math.round(g.pct * 100) + '%"></i><u style="left:' + Math.round(g.at * 100) + '%"></u></div><span>' + (g.sold >= g.g ? 'You passed your ' + cash0(g.g) + ' goal.' : near ? 'Right on pace for ' + cash0(g.g) + '.' : cash0(Math.abs(g.diff)) + (g.diff > 0 ? ' ahead of' : ' behind') + ' the pace for ' + cash0(g.g) + '.' + (g.diff < 0 && g.left ? ' ' + cash0((g.g - g.sold) / g.left) + ' a day gets you there.' : '')) + '</span></button>'; }

// ---------- commission: your own rule, on invoices already in ----------
const commRule = () => { const s = settings(); return { on: s.commOn === 'sales' ? 'sales' : 'profit', pct: num(s.commPct) }; };
function commission(ym) {
  const inv = DB.all('invoice').filter((i) => ymOf(i.f.date) === ym), ids = new Map(inv.map((i) => [i.id, i])), r = commRule(), by = new Map(), P = partIndex().byPn; let lines = 0, costed = 0, profit = 0, soldTot = 0;
  for (const i of inv) { const e = by.get(i.f.company || '') || { sold: 0, profit: 0 }; e.sold += num(i.f.total); soldTot += num(i.f.total); by.set(i.f.company || '', e); }
  for (const l of DB.all('line')) { const i = ids.get(l.f.invoice); if (!i) continue; const q = num(l.f.qty) || 1, pr = num(l.f.price) || (num(l.f.total) / q); if (!pr) continue; lines++; const p = P.get(normPn(l.f.pn)), c = num(l.f.cost) || (p ? num(p.f.bzNet) || num(p.f.cost) : 0); if (!c) continue; costed++; const g = (pr - c) * q; profit += g; const e = by.get(i.f.company || ''); if (e) e.profit += g; }
  return { rows: [...by].map(([co, e]) => ({ co, sold: e.sold, profit: e.profit, pay: (r.on === 'sales' ? e.sold : e.profit) * r.pct / 100 })).sort((a, b) => b.pay - a.pay || b.sold - a.sold), sum: (r.on === 'sales' ? soldTot : profit) * r.pct / 100, sold: soldTot, profit, lines, costed, r };
}
SCREENS.money = () => {
  const ym = S.f.mym || ymOf(today()), now = ymOf(today()), c = commission(ym), g = ym === now ? goalNow() : null, name = new Date(ym + '-15T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  return '<div class="bar"><button class="icon-btn" data-a="money-m" data-n="-1" aria-label="Month before">' + ic('back') + '</button><h2 class="grow">' + name + '</h2><button class="icon-btn" data-a="money-m" data-n="1"' + (ym >= now ? ' disabled' : '') + ' aria-label="Month after">' + ic('next') + '</button></div>' +
    '<div class="split2"><section class="col" style="gap:8px"><h2>' + (ym === now ? 'Sold so far' : 'Sold') + '</h2><div class="bignum">' + cash0(c.sold) + '</div>' + (g ? goalHtml() : '') + '<div class="row-btns"><button class="btn" data-a="goal-set">' + (settings().goal ? 'Change the goal' : 'Set a goal') + '</button><button class="btn" data-a="report" data-ym="' + ym + '">Make the monthly report</button></div></section>' +
    '<section class="col" style="gap:8px"><h2>Commission</h2>' + (c.r.pct ? '<div class="bignum">' + money(c.sum) + '</div><p class="muted small">' + c.r.pct + '% of ' + c.r.on + '.' + (c.r.on === 'profit' ? (c.costed < c.lines ? ' Your cost is known on ' + c.costed + ' of ' + c.lines + ' lines, so the real figure may be higher.' : '') : '') + ' An estimate from invoices in the app, not a pay statement.</p>' : '<p class="muted">Tell the app how you are paid and it keeps count from every invoice.</p>') + '<div class="row-btns"><button class="btn' + (c.r.pct ? '' : ' go') + '" data-a="comm-set">' + (c.r.pct ? 'Change the rule' : 'Set your commission') + '</button></div></section></div>' +
    (c.rows.length ? '<h2>By customer</h2><div class="list">' + c.rows.slice(0, S.limit).map((r) => '<button class="row" data-a="open" data-t="company" data-id="' + esc(r.co) + '"' + (r.co ? '' : ' disabled') + '><span class="grow"><div class="t">' + esc(coName(r.co) || 'No customer') + '</div><div class="s">' + cash0(r.sold) + ' sold' + (r.profit ? ', ' + cash0(r.profit) + ' profit' : '') + '</div></span><span class="r num">' + (c.r.pct ? money(r.pay) : '') + '</span></button>').join('') + '</div>' : '<div class="empty">No invoices in ' + name + '.</div>');
};
Object.assign(ACT, {
  'money-m': (el) => { const m = shiftMonth(S.f.mym || ymOf(today()), +el.dataset.n); S.f.mym = m >= ymOf(today()) ? '' : m; renderMain(); },
  'goal-set': () => { const last = soldIn(shiftMonth(ymOf(today()), -1)); sheet('Goal for the month', field({ k: 'goal', label: 'What you want to sell in a month', type: 'number' }, settings().goal || '') + (last ? '<div class="muted small">Last month was ' + cash0(last) + '.</div>' : ''), { onSave: (v) => { setSetting({ goal: num(v.goal) || '' }); closeSheet(); render(); toast(num(v.goal) ? 'Goal set' : 'Goal cleared'); } }); },
  'comm-set': () => { const r = commRule(); sheet('Your commission', field({ k: 'on', label: 'You are paid on', type: 'select', options: ['Profit', 'Sales'] }, r.on === 'sales' ? 'Sales' : 'Profit') + field({ k: 'pct', label: 'Percent', type: 'number' }, r.pct || '') + '<div class="muted small">Profit uses your cost from Blaze or the part’s page.</div>', { onSave: (v) => { const p = num(v.pct); if (p < 0 || p > 100) return 'Use a percent from 0 to 100'; setSetting({ commOn: v.on === 'Sales' ? 'sales' : 'profit', commPct: p || '' }); closeSheet(); render(); } }); },
});

// ---------- how things stand between this device and the other one ----------
const offNow = () => typeof navigator !== 'undefined' && navigator.onLine === false;
function syncSay() { const n = DB.pending() + (SY ? SY.blobOut.length : 0), k = n + (n === 1 ? ' change is' : ' changes are'); if (offNow()) return ['wait', 'No signal', n && SY ? k + ' saved here and will go when you’re back online' : 'Everything on this device still works']; if (!SY) return ['', 'Only on this device', 'Turn on sync to share with your ' + (isWide() ? 'phone' : 'PC')]; if (SY.busy) return ['busy', 'Syncing now', '']; if (SY.error) return ['bad', 'Sync has a problem', (n ? k + ' safe here. ' : '') + 'Tap to see it']; if (n) return ['wait', k + ' waiting to go', 'Tap to send now']; return ['ok', 'Synced ' + ago(SY.lastOk), 'Everything here also works with no signal']; }
const syncRow = () => { const [c, a, b] = syncSay(); return '<button class="row sync-row ' + c + '" data-a="sync"><i></i><span class="grow"><div class="t">' + esc(a) + '</div>' + (b ? '<div class="s">' + esc(b) + '</div>' : '') + '</span></button>'; };

// ---------- Today ----------
SCREENS.today = () => {
  const needs = needsYou(), pins = DB.all('note').filter((n) => n.f.pinned && !n.f.done), day = stopsOn(today()), next = day.find((s) => !s.f.status), plan = gamePlan(), nx = next && plan.find((e) => e.co === next.f.company), oq = DB.all('quote').filter((q) => !q.f.status || q.f.status === 'Open'), owed = coresOwed(), fu = followUps().filter((x) => x.late >= 0).length, les = schoolNext(), waiting = day.reduce((s, x) => { const e = plan.find((p) => p.co === x.f.company); return s + (e && !x.f.status ? e.worth : 0); }, 0), pct = commRule().pct;
  const date = new Date(today() + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), head = '<div class="day-head"><h1 class="wide-only">' + esc(titleFor()) + '</h1><p class="muted">' + date + (day.length ? '. ' + day.length + (day.length === 1 ? ' stop' : ' stops') + (waiting ? ', about ' + cash0(waiting) + ' waiting' : '') : '') + '</p></div>';
  const worth = nx && (nx.worth || nx.why.length) ? '<div class="ticket-worth">' + esc(upper1(nx.why.join(', '))) + '.' + (nx.worth ? ' Worth about <b>' + cash0(nx.worth) + '</b>.' : '') + (nx.trucks[0] ? ' <button class="lnk" data-a="xr-open" data-id="' + nx.trucks[0].id + '" data-mode="ahead">See it on the truck</button>' : '') + '</div>' : '';
  return head + pinnedTools() + staleSync() + backupNudge() + mailBanner() + setupHtml() + '<div class="today"><div class="col">' + ticketHtml().replace(/<div class="row-btns">/, (m) => worth + m) + planHtml() + todayInvoices() + '</div><div class="col">' +
    periodHero() + goalHtml() + (pct ? '<button class="row" data-a="go" data-tab="money"><span class="grow"><div class="t">Commission so far</div><div class="s">From invoices already in</div></span><span class="r num">' + cash0(commission(ymOf(today())).sum) + '</span></button>' : '') +
    wonLine(ymOf(today())) + '<section class="col" style="gap:6px"><h2>Needs you</h2>' + listOf(needs.slice(0, S.limit > 120 ? 60 : 8).map(needRow), 'Nothing is waiting on you.', Math.min(needs.length, 60)) + '</section>' +
    '<div class="menu-grid four"><button data-a="go-follow"><b>' + fu + '</b><small>follow-ups due</small></button><button data-a="go-quotes"><b>' + moneyShort(oq.reduce((s, q) => s + num(q.f.total), 0)) + '</b><small>in ' + oq.length + ' open quotes</small></button><button data-a="go-cores"><b>' + owed.length + '</b><small>cores owed back</small></button><button data-a="go-inv"><b>' + agg().monthCount + '</b><small>invoices this month</small></button></div>' + sinceHtml() + worthHtml() +
    (pins.length ? '<section class="col" style="gap:6px"><h2>Pinned notes</h2><div class="list">' + pins.map(noteRow).join('') + '</div></section>' : '') + '<div class="list">' + (les ? '<button class="row" data-a="sch-les" data-id="' + les.id + '"><span class="grow"><div class="t">' + esc(les.name) + '</div><div class="s">Your next Truck school lesson</div></span>' + ic('next') + '</button>' : '') + syncRow() + '</div></div></div>';
};
