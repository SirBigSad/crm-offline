// ===== orbit.js — the phone laid out like the user's own launcher home screen, in this app's own colours and type.
// Home (Today): a small label and the gear at the top, the big number, the follow-ups line, the next stop as a card you can swipe away,
// and the wheel always out under the right thumb: groups on the edge, places on the ring (spin it for more), New quote, Log, Scan and Add
// on the inner ring, and the blue search button in the middle. Swipe up for everything, swipe down for the follow-ups.
// Every other screen has a small round button bottom-right: tap it for home, press and hold it for the wheel.
// Press and hold any part for its actions around your thumb. A truck's ECAT parts come one system at a time beside a dial.
// Settings > Bottom bar on the phone switches back to the classic tabs. =====

const orbitOn = () => typeof document !== 'undefined' && typeof window !== 'undefined' && !window.__noOrbit && !isWide() && settings().orbit !== 'off';
const oHome = () => orbitOn() && S.tab === 'today' && !S.sel && !S.q && !S.searching;
const oFeel = (k) => { try { if (typeof feel === 'function') feel(k); } catch (_) {} };
const polarAt = (c, r, deg) => ({ x: c.x + r * Math.cos(deg * Math.PI / 180), y: c.y + r * Math.sin(deg * Math.PI / 180) });
const oDot = (tone) => '<span class="o-dot ' + tone + '"></span>';
const oQuotesOpen = () => DB.all('quote').filter((q) => !q.f.status || q.f.status === 'Open');
const oAgo = (d) => (d ? daysBetween(String(d).slice(0, 10), today()) : 0);
const oStill = () => { try { return (typeof LOOK !== 'undefined' && LOOK.motion === false) || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) { return true; } };

Object.assign(IC, {
  down: '<path d="M6 9l6 6 6-6"/>', up: '<path d="M6 15l6-6 6 6"/>', ring: '<circle cx="12" cy="12" r="7.5"/>',
  wrench: '<path d="M14.5 5.5a4 4 0 00-5.2 5.2L4 16v4h4l5.3-5.3a4 4 0 005.2-5.2l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  xref: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>', mail: '<path d="M3 6h18v12H3z"/><path d="M3 7l9 7 9-7"/>',
  sync: '<path d="M20 11a8 8 0 00-14.3-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0014.3 4.5L20 16"/><path d="M20 20v-4h-4"/>',
  backup: '<path d="M4 7h16v4H4zM6 11v8h12v-8"/><path d="M10 15h4"/>', spin: '<path d="M20 12a8 8 0 11-3-6.2"/><path d="M17 2.5v3.5h3.5"/>',
  hold: '<path d="M9 11V5.5a1.5 1.5 0 013 0V11m0-1.5a1.5 1.5 0 013 0V11m0-.5a1.5 1.5 0 013 0V15a6 6 0 01-6 6h-.5a6 6 0 01-4.9-2.6L4.4 14.6a1.5 1.5 0 012.4-1.8L9 15"/>',
});

// ---------- every place the wheel and Everything can take you: [label, short label, icon or letter, what a tap does] ----------
const oWeb = (v) => 'data-a="orbit-web" data-v="' + v + '"';
const OP = {
  day: ['My day', 'My day', 'today', 'data-a="go" data-tab="todayfull"'], stops: ['Route', 'Route', 'map', 'data-a="go" data-tab="stops"'],
  customers: ['Customers', 'Customers', 'people', 'data-a="go" data-tab="customers"'], trucks: ['Trucks', 'Trucks', 'truck', 'data-a="jump-go" data-v="tool:fleetpage"'],
  invoices: ['Invoices', 'Invoices', 'invoice', 'data-a="go" data-tab="invoices"'], quotes: ['Quotes', 'Quotes', 'quote', 'data-a="go" data-tab="quotes"'],
  follow: ['Follow-ups', 'Follow-ups', 'follow', 'data-a="go" data-tab="follow"'], notes: ['Notes', 'Notes', 'note', 'data-a="go" data-tab="notes"'], cores: ['Cores', 'Cores', 'core', 'data-a="go" data-tab="cores"'],
  parts: ['Parts', 'Parts', 'part', 'data-a="go" data-tab="parts"'], knowledge: ['Industry knowledge', 'Knowledge', 'book', 'data-a="go" data-tab="knowledge"'],
  symptoms: ['Symptoms to causes', 'Symptoms', 'wrench', 'data-a="orbit-fix"'], xref: ['Cross reference', 'Cross ref', 'xref', 'data-a="jump-go" data-v="tool:xref"'],
  insights: ['Insights', 'Insights', 'chart', 'data-a="go" data-tab="insights"'], deals: ['Competitor deals', 'Deals', 'tag', 'data-a="go" data-tab="deals"'],
  blaze: ['Blaze', 'Blaze', 'B', 'data-a="jump-go" data-v="tool:blaze"'], paccar: ['PACCAR', 'PACCAR', 'P', 'data-a="jump-go" data-v="tool:paccar"'], ecat: ['ECAT', 'ECAT', 'E', oWeb('ecat')],
  cummins: ['Cummins', 'Cummins', 'C', oWeb('cummins')], sis: ['CAT SIS', 'CAT SIS', 'S', oWeb('sis')], trp: ['TRP', 'TRP', 'T', oWeb('trp')], fleetguard: ['Fleetguard', 'Fleetguard', 'F', oWeb('fleetguard')], automann: ['Automann', 'Automann', 'A', oWeb('automann')],
  mail: ['Mail', 'Mail', 'mail', 'data-a="go" data-tab="settings"'], sync: ['Sync', 'Sync', 'sync', 'data-a="sync"'], logins: ['Logins', 'Logins', 'key', 'data-a="go" data-tab="logins"'],
  backups: ['Backups', 'Backups', 'backup', 'data-a="go" data-tab="settings"'], notion: ['Notion', 'Notion', 'N', 'data-a="go" data-tab="settings"'], settings: ['Settings', 'Settings', 'gear', 'data-a="go" data-tab="settings"'],
  other: ['Other lists', 'Other lists', 'list', 'data-a="go" data-tab="other"'], all: ['Everything', 'Everything', 'more', 'data-a="go" data-tab="more"'],
};
const O_TAB_PLACE = { stops: 'stops', customers: 'customers', parts: 'parts', invoices: 'invoices', quotes: 'quotes', follow: 'follow', notes: 'notes', knowledge: 'knowledge', deals: 'deals', insights: 'insights', cores: 'cores', logins: 'logins', other: 'other', settings: 'settings' };
// the groups on the edge; Work starts with the screens you picked for the bottom bar
function oGroups() {
  const mine = PHONE_TABS.map((id) => O_TAB_PLACE[id]).filter(Boolean), uniq = (a) => [...new Set(a)];
  return [['Work', uniq(mine.concat(['customers', 'trucks', 'invoices', 'quotes', 'stops', 'follow', 'day', 'notes', 'cores']))], ['Look up', ['parts', 'knowledge', 'symptoms', 'xref', 'insights', 'deals']],
    ['Sites', ['blaze', 'paccar', 'ecat', 'cummins', 'sis', 'trp', 'fleetguard', 'automann']], ['Tools', ['mail', 'sync', 'logins', 'backups', 'notion', 'settings', 'other', 'all']]];
}
const O_DOCK = [['new', 'quote', 'New quote', 'data-k="quote"'], ['new', 'log', 'Log a call or visit', 'data-k="log"'], ['scan', 'cam', 'Scan a label, barcode or VIN', ''], ['add', 'plus', 'Add something', '']];
// the little number on a place: what is waiting there
function oCount(id) {
  if (id === 'quotes') return oQuotesOpen().length; if (id === 'follow') return followUps().filter((x) => x.late >= 0).length; if (id === 'stops') return stopsOn(today()).filter((s) => !s.f.status).length;
  if (id === 'invoices') return DB.all('invoice').filter((i) => String(i.f.date || '').slice(0, 10) === today()).length;
  if (id === 'mail') return typeof MAIL_ST !== 'undefined' ? MAIL_ST.wait.length : 0; return 0;
}
// a place's bubble: the app's line icon, or the site's letter, on a dark disc lit from the search button
const oBub = (id, light) => { const p = OP[id], g = p[2]; return '<span class="ob"' + (light ? ' style="' + light + '"' : '') + '><i class="rim"></i>' + (g.length === 1 ? '<b class="gl">' + g + '</b>' : ic(g)) + '</span>'; };
const oLight = (x, y, c) => { const dx = c.x - x, dy = c.y - y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len; return '--lx:' + Math.round(50 + ux * 38) + '%;--ly:' + Math.round(50 + uy * 38) + '%;--rd:' + Math.round(Math.atan2(ux, -uy) * 180 / Math.PI) + 'deg'; };

// ---------- the wheel: the same one on home and, from the small button, over any screen ----------
const O_RING = { dock: [182, 211, 240, 269], first: 186, step: 21, shown: 5, edge: [199, 220, 241, 262] };
const oGeo = (cx, cy, W) => { const s = Math.max(0.86, Math.min(1.1, W / 390)); return { x: cx, y: cy, s, r1: 118 * s, r2: 212 * s, r3: 292 * s }; };
const OR = { g: 0, off: 0 };   // the group on the ring and how far it is spun
const oSlot = (i, off) => O_RING.first + (i - off) * O_RING.step;
const oFade = (deg) => { const lo = O_RING.first - 10, hi = O_RING.first + O_RING.step * (O_RING.shown - 1) + 10; return deg < lo ? Math.max(0, 1 - (lo - deg) / 14) : deg > hi ? Math.max(0, 1 - (deg - hi) / 14) : 1; };
const oMaxOff = (n) => Math.max(0, n - O_RING.shown);
function wheelInner(c, W, H, mode) {
  const groups = oGroups(), g = groups[OR.g] || groups[0], at = (r, d) => polarAt(c, r, d), xy = (p) => 'left:' + Math.round(p.x) + 'px;top:' + Math.round(p.y) + 'px';
  OR.off = Math.max(0, Math.min(oMaxOff(g[1].length), Math.round(OR.off)));
  return '<svg class="o-rings" aria-hidden="true" width="' + W + '" height="' + H + '"><circle cx="' + c.x + '" cy="' + c.y + '" r="' + (c.r3 - 34) + '" class="disc"></circle><circle cx="' + c.x + '" cy="' + c.y + '" r="' + c.r1 + '" class="r1"></circle><circle cx="' + c.x + '" cy="' + c.y + '" r="' + c.r2 + '" class="r2"></circle><circle cx="' + c.x + '" cy="' + c.y + '" r="' + c.r3 + '" class="r3"></circle></svg>' +
    groups.map(([name], i) => '<button class="o-chip2' + (i === OR.g ? ' on' : '') + '" data-a="orbit-grp" data-v="' + i + '" data-hit="g" aria-pressed="' + (i === OR.g) + '" style="' + xy(at(c.r3, O_RING.edge[i])) + ';--i:' + i + '">' + esc(name) + '</button>').join('') +
    '<div class="o-ring" style="transform-origin:' + Math.round(c.x) + 'px ' + Math.round(c.y) + 'px">' + g[1].map((id, n) => { const p = OP[id], k = oCount(id); return '<button class="o-app" data-n="' + n + '" data-hit="p" ' + p[3] + ' aria-label="' + esc(p[0] + (k ? ', ' + k : '')) + '"><span class="o-bw">' + oBub(id) + (k ? '<i class="o-badge2">' + k + '</i>' : '') + '</span><span class="o-lab">' + esc(p[1]) + '</span></button>'; }).join('') + '</div>' +
    O_DOCK.map(([a, icon, label, extra], i) => { const p = at(c.r1, O_RING.dock[i]); return '<button class="o-dock" data-a="' + a + '" ' + extra + ' data-hit="q" aria-label="' + esc(label) + '" title="' + esc(label) + '" style="' + xy(p) + ';--i:' + i + ';' + oLight(p.x, p.y, c) + '"><i class="rim"></i>' + ic(icon) + '</button>'; }).join('') +
    (mode === 'home' ? '<button class="o-hub" data-a="search" aria-label="Search customers, parts, invoices and VINs" style="' + xy(c) + '">' + ic('search') + '</button>'
      : '<button class="o-hub" data-a="wheel-close" aria-label="Close the wheel" style="' + xy(c) + '">' + ic('x') + '</button>');
}
// puts each place at its angle for the current spin; places past the arc fade out
function placeRing(box, c) {
  if (!box) return;
  for (const el of box.querySelectorAll('.o-ring .o-app')) {
    const deg = oSlot(+el.dataset.n, OR.off), f = oFade(deg), p = polarAt(c, c.r2, deg);
    el.style.left = Math.round(p.x - 42) + 'px'; el.style.top = Math.round(p.y - 28) + 'px'; el.style.opacity = String(f); el.style.transform = c.s < 0.86 ? 'scale(' + Math.max(0.78, c.s / 0.86).toFixed(3) + ')' : '';   // a wheel drawn smaller has smaller places, so their names do not run into each other
    el.style.visibility = f > 0.02 ? 'visible' : 'hidden'; el.style.pointerEvents = f > 0.6 ? 'auto' : 'none';
    const b = el.querySelector('.ob'); if (b) b.setAttribute('style', oLight(p.x, p.y, c));
  }
}
let HOME_GEO = null;   // the home wheel: its centre in the page, and its size
function paintHomeWheel(anim) {
  const home = document.getElementById('o-home'), box = document.getElementById('o-wheel'); if (!home || !box) return;
  const W = home.offsetWidth, H = home.offsetHeight; if (!W || !H) return;   // its own size, not as it looks part way through an animation
  const r = home.getBoundingClientRect(), k = r.width / W || 1, c = oGeo(W - 60, H - 60, W); HOME_GEO = { c };
  // the next-stop card stays clear of the wheel: on a short screen the wheel is drawn smaller, and if it still reaches the card
  // (a phone on its side) the card keeps to the left of it, so Navigate, Skip and Delivered are never under the wheel
  { const media = home.querySelector('.o-media'); if (media) { media.style.maxWidth = ''; home.classList.remove('o-tight'); const bottom = () => (media.getBoundingClientRect().bottom - r.top) / k + 12; let mb = bottom();
    // on the smallest phones the big figure above gets smaller first, so the card and the wheel both fit
    if (c.y - 0.62 * 292 < mb && c.x - 0.62 * 292 < 320) { home.classList.add('o-tight'); mb = bottom(); }
    if (c.y - c.r3 < mb) { const s = Math.max(0.62, Math.min(c.s, (c.y - mb) / 292)); Object.assign(c, { s, r1: 118 * s, r2: 212 * s, r3: 292 * s });
      if (c.y - c.r3 < mb && c.x - c.r3 >= 320) media.style.maxWidth = Math.round(c.x - c.r3 - 4) + 'px'; } } }
  box.innerHTML = wheelInner(c, W, H, 'home'); placeRing(box, c); if (anim && !oStill()) { const ring = box.querySelector('.o-ring'); if (ring) { ring.classList.remove('ring-in'); void ring.offsetWidth; ring.classList.add('ring-in'); } }
  // a line on the left that would run into the wheel steps aside
  for (const el of home.querySelectorAll('.o-due .o-line, .o-tips > *')) { el.hidden = false; const b = el.getBoundingClientRect(), x = (b.right - r.left) / k, y = (b.bottom - r.top) / k; if (Math.hypot(x - c.x, y - c.y) < c.r3 + 26) el.hidden = true; }
}
// spin to a whole slot, smoothly
let _spin = 0;
function settleRing(box, c, to) {
  cancelAnimationFrame(_spin); const groups = oGroups(), n = (groups[OR.g] || groups[0])[1].length, from = OR.off; to = Math.max(0, Math.min(oMaxOff(n), Math.round(to)));
  if (oStill()) { OR.off = to; placeRing(box, c); return; }
  const t0 = performance.now(), step = (now) => { const k = Math.min(1, (now - t0) / 240), e = 1 - Math.pow(1 - k, 3); OR.off = from + (to - from) * e; placeRing(box, c); if (k < 1) _spin = requestAnimationFrame(step); };
  _spin = requestAnimationFrame(step);
}

// ---------- the wheel over any screen, from the small button ----------
let WHEEL = null;
function wheelOpen(held) {
  const h = document.querySelector('#orbit-hub span'); if (!h) return; const hr = h.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, c = oGeo(hr.left + hr.width / 2, hr.top + hr.height / 2, W);
  let box = document.getElementById('wheel'); if (!box) { box = document.createElement('div'); box.id = 'wheel'; document.body.appendChild(box); }
  const groups = oGroups();
  WHEEL = { c, held: !!held, moved: false, hot: null };
  box.innerHTML = '<div class="wheel-top"><div class="wheel-hint">' + ic('hold') + 'Slide your thumb to a ring, let go to open</div><section class="wheel-card">' + groups.map(([name, ids], i) => '<div class="wheel-row' + (i === OR.g ? ' on' : '') + '"><button class="wg" data-a="orbit-grp" data-v="' + i + '">' + esc(name) + '</button><span>' + ids.map((id, k) => (k ? ' · ' : '') + '<button ' + OP[id][3] + '>' + esc(OP[id][0]) + '</button>').join('') + '</span></div>').join('') + '</section></div>' +
    '<div class="wheel-pane" style="transform-origin:' + Math.round(c.x) + 'px ' + Math.round(c.y) + 'px">' + wheelInner(c, W, H, 'over') + '</div>';
  placeRing(box, c); box.hidden = false; oFeel('heavy'); orbitSync();
}
function wheelClose() { const box = document.getElementById('wheel'); if (box) { box.hidden = true; box.innerHTML = ''; } WHEEL = null; orbitSync(); }
const wheelIsOpen = () => { const b = document.getElementById('wheel'); return !!(WHEEL && b && !b.hidden); };
function oGroup(i) {
  const groups = oGroups(); if (!(i >= 0 && i < groups.length) || i === OR.g) return; OR.g = i; OR.off = 0; oFeel('tick');
  if (wheelIsOpen()) { const box = document.getElementById('wheel'), pane = box.querySelector('.wheel-pane'); pane.innerHTML = wheelInner(WHEEL.c, window.innerWidth, window.innerHeight, 'over'); placeRing(box, WHEEL.c); box.querySelectorAll('.wheel-row').forEach((r, k) => r.classList.toggle('on', k === i)); const ring = box.querySelector('.o-ring'); if (ring && !oStill()) ring.classList.add('ring-in'); }
  else paintHomeWheel(true);
}

// ---------- press and hold a part: a card about it at the top, its actions in a half ring above your thumb ----------
let PET = null;
function petalItems(pn, id, truck) {
  const p = id ? DB.get(id) : null, web = typeof canFetch === 'function' && canFetch(), filt = p && typeof isFilter === 'function' && isFilter(p);
  if (!p && truck) return [['Copy number', 'copy', { text: pn }], ['Look it up', 'bopen', { id: truck, pn }], ['Pick for a quote', 'bpick', { id: truck, pn }], ['Quote it', 'qm-quote-part', { pn }], ['Add to my parts', 'ecat-part', { id: truck, pn }], ['Take off the list', 'ecat-drop', { id: truck, pn }]];
  return [['Copy number', 'copy', { text: pn }], filt && web ? ['Fleetguard cross', 'cross-fg', { id }] : null, p && web ? ['TRP cross', 'cross-trp', { id }] : null, ['Quote it', 'qm-quote-part', { pn }],
    p && p.f.bzId && typeof blazeReady === 'function' && blazeReady() ? ['Blaze stock', 'blaze-one', { id }] : p && web ? ['Price and stock', 'qm-price', { id }] : null, p && web && HOST && HOST.site ? ['Automann', 'cross-am', { id }] : null, ['Add to a truck', 'orbit-to-truck', { pn }]].filter(Boolean);
}
function petalCard(pn, id, truck) {
  const p = id ? DB.get(id) : null, f = p ? p.f : {}, xs = p && typeof crossList === 'function' ? crossList(p) : [], sold = (partIndex().sold.get(normPn(pn)) || []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const t = !p && truck ? DB.get(truck) : null, b = t ? (t.f.build || []).find((x) => normPn(x.pn) === normPn(pn)) : null, desc = p ? [f.desc, f.brand].filter(Boolean).join(' · ') : b ? [b.desc, oNice(b.sys || b.group || '')].filter(Boolean).join(' · ') : '';
  const yours = num(f.bzTrade) || num(f.price), list = num(f.list) || (num(f.bzTrade) && num(f.price) > num(f.bzTrade) ? num(f.price) : 0), am = xs.find((x) => x.brand === 'Automann'), amQ = am ? parseInt(String(am.stock || '').replace(/[^0-9]/g, ''), 10) : NaN;
  const pcQ = f.pc && Array.isArray(f.pc.pdc) ? f.pc.pdc.reduce((s, e) => s + (num(e.q) || 0), 0) : null, tile = (n, label) => n == null || Number.isNaN(n) ? '' : '<span class="o-tile ' + (n > 0 ? 'ok' : 'bad') + '"><b>' + n + '</b><span>' + label + '</span></span>';
  const tiles = tile(f.bzId ? num(f.bzOn) : null, 'Blaze') + tile(am && am.stock ? (Number.isNaN(amQ) ? (/in stock/i.test(am.stock) ? 1 : 0) : amQ) : null, 'Automann') + tile(pcQ, 'PACCAR'), year = String(new Date().getFullYear()), thisYear = sold.filter((x) => String(x.date || '').startsWith(year)).length;
  return '<section class="o-card pet-card"><div class="o-top"><span class="grow o-name"><b class="o-pn">' + esc(pn) + '</b><span>' + esc(desc || 'Not in your parts yet') + '</span></span>' +
    (yours ? '<span class="o-price"><b>' + money(yours) + '</b><span>your price' + (list > yours ? ' · list ' + money(list) : '') + '</span></span>' : '') + '</div>' +
    (tiles ? '<div class="o-tiles3">' + tiles + '</div>' : '') +
    (xs.length ? '<div class="o-xs"><span>Crosses</span><div class="o-xchips">' + xs.slice(0, 6).map((x) => '<span class="o-xchip">' + esc(x.pn) + (x.brand ? ' <i>' + esc(x.brand) + '</i>' : '') + '</span>').join('') + '</div></div>' : '') +
    (sold.length ? '<span class="o-sold">Last sold to ' + esc(coName(sold[0].company) || 'a customer') + ', ' + esc(niceDate(String(sold[0].date || '').slice(0, 10))) + ' · ' + thisYear + ' this year</span>' : '') + '</section>';
}
function petalsOpen(info, x, y) {
  const W = window.innerWidth, H = window.innerHeight, s = Math.min(1, W / 390), R = 150 * s, c = { x: Math.round(W / 2), y: Math.round(H * 0.782) };
  const items = info.eng != null && !info.id ? [['Copy number', 'copy', { text: info.pn }], ['Look it up', 'eopen', { id: info.truck, pn: info.pn, opt: info.eng }], ['Quote it', 'qm-quote-part', { pn: info.pn }], ['Add to a truck', 'orbit-to-truck', { pn: info.pn }]] : petalItems(info.pn, info.id, info.truck), n = items.length, ang = items.map((_, i) => (n > 1 ? 190 + 160 * i / (n - 1) : 270));
  PET = Object.assign({}, info, { items, ang, c, hot: null, moved: false, x0: x, y0: y });
  let box = document.getElementById('petals'); if (!box) { box = document.createElement('div'); box.id = 'petals'; document.body.appendChild(box); }
  box.innerHTML = '<div class="pet-top">' + petalCard(info.pn, info.id, info.truck) + '<div class="pet-hint">' + ic('hold') + 'Slide to an action and let go. Anywhere else cancels.</div></div>' +
    '<svg class="pet-ring" aria-hidden="true" width="' + W + '" height="' + H + '"><circle cx="' + c.x + '" cy="' + c.y + '" r="' + R + '"></circle></svg>' +
    items.map((it, i) => { const p = polarAt(c, R, ang[i]); return '<button class="petal" data-pi="' + i + '" style="left:' + Math.round(p.x) + 'px;top:' + Math.round(p.y) + 'px;--i:' + i + '">' + esc(it[0]) + '</button>'; }).join('') +
    '<div class="pet-held" style="left:' + c.x + 'px;top:' + c.y + 'px">' + ic('part') + '</div><div class="pet-pn" style="top:' + (c.y + 44) + 'px">' + esc(info.pn) + '</div>' +
    '<div class="pet-foot" style="top:' + Math.min(H - 60, c.y + 100) + 'px">Hold any part, in any list, a quote, an invoice or a truck\'s ECAT parts</div>';
  box.hidden = false; oFeel('heavy');
}
function petalsClose() { const box = document.getElementById('petals'); if (box) { box.hidden = true; box.innerHTML = ''; } PET = null; }
function petalRun(i) { const it = PET && PET.items[i]; petalsClose(); if (!it) return; oFeel('click'); const fn = ACT[it[1]]; if (fn) fn({ dataset: it[2] }); }
// the petal under your thumb, or the one in the direction it moved once it has moved far enough to mean it
function petalHot(x, y) {
  if (!PET) return; let i = null; const dx = x - PET.x0, dy = y - PET.y0, d = Math.hypot(dx, dy);
  const under = document.elementFromPoint(x, y), b = under && under.closest && under.closest('#petals .petal');
  if (b) i = +b.dataset.pi; else if (d > 36 && dy < 10) { let deg = Math.atan2(dy, dx) * 180 / Math.PI; if (deg < 0) deg += 360; let best = 999; PET.ang.forEach((a, k) => { const diff = Math.abs(a - deg); if (diff < best) { best = diff; i = k; } }); if (best > 30) i = null; }
  if (i === PET.hot) return; PET.hot = i; for (const el of document.querySelectorAll('#petals .petal')) el.classList.toggle('hot', +el.dataset.pi === i); if (i != null) oFeel('tick');
}

// ---------- a dial at the right edge: a truck's systems, its engine's groups, or the sections of Everything ----------
const O_DIALS = new Map();   // dial key -> the names it turns through
function dialHtml(kind, key, list, i) {
  O_DIALS.set(key, list.map((x) => x.name));
  return '<div class="o-dial" data-kind="' + kind + '" data-key="' + esc(key) + '" role="listbox"><span class="o-arc"></span><span class="o-arc2"></span><span class="o-ptr"></span>' + [-2, -1, 0, 1, 2].map((d) => { const x = list[i + d]; return x ? '<button class="o-dl' + (d ? '' : ' on') + '" role="option" aria-selected="' + !d + '" data-osys="' + esc(x.name) + '" title="' + esc(x.label || oNice(x.name)) + '" style="--d:' + d + ';left:' + [45, 27, 16, 27, 45][d + 2] + 'px"><span>' + esc(x.short || oShort(x.name)) + '</span><small>' + x.n + '</small></button>' : ''; }).join('') + '</div>';
}
const O_SYS = new Map(), O_ENG = new Map();   // truck id -> the system shown; truck id -> the engine group shown
const oNice = (s) => { s = String(s || '').trim().toLowerCase(); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; };
const oShort = (s) => String(s || '').replace(/^(misc|miscellaneous|other)\s+/i, '').split(/[\s/,&-]+/)[0] || s;
const oShort2 = (s) => { const w = String(s || '').trim().split(/\s+/); let out = w[0] || ''; for (const x of w.slice(1)) { if ((out + ' ' + x).length > 10) break; out += ' ' + x; } return out; };
// the same finding as the truck's own search: every word typed, or another name the knowledge pages give for it ("water filter" finds coolant filters)
function oMatcher(q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), alts = words.length && typeof termAlts === 'function' ? termAlts(q) : [], used = new Set(), flat = (x) => x.replace(/[^a-z0-9]/g, '');
  return { words, alts, used, hit: (text) => { text = text.toLowerCase(); const f = flat(text); if (words.every((w) => text.includes(w) || (flat(w).length >= 3 && f.includes(flat(w))))) return true; for (const a of alts) if (textHasWords(text, a.words)) { used.add(a); return true; } return false; } };
}
const oHint = (m) => (m && m.used.size && typeof altsHint === 'function' ? altsHint(m.alts, m.used) : '');
// a list beside a dial: one group at a time; while searching, every group that matches, each under its own heading, and the dial jumps between them
function oDialList(kind, key, groups, cur, q, rowHtml, total) {
  const i = Math.max(0, groups.findIndex((g) => g.name === cur)), g = groups[i];
  let list;
  if (q) { let shown = 0; list = groups.map((x) => { const rows = x.rows.slice(0, Math.max(0, 300 - shown)); shown += rows.length; return rows.length ? '<div class="o-sys' + (x.name === g.name ? ' on' : '') + '" data-sys="' + esc(x.name) + '"><b>' + esc(x.label || oNice(x.name)) + '</b><span>' + x.rows.length + '</span></div>' + rows.map(rowHtml).join('') : ''; }).join('') + (total > shown ? '<div class="muted small o-morehint">' + (total - shown) + ' more. Add a word to narrow it down.</div>' : ''); }
  else { const rows = g.rows.slice(0, S.limit); list = '<div class="o-sys"><b>' + esc(g.label || oNice(g.name)) + '</b><span>' + g.rows.length + '</span></div>' + rows.map(rowHtml).join('') + (g.rows.length > rows.length ? '<button class="more-btn" data-a="build-more">Show more (' + (g.rows.length - rows.length) + ' left)</button>' : ''); }
  return '<div class="o-build"><div class="o-list">' + list + '</div>' + (groups.length > 1 ? dialHtml(kind, key, groups.map((x) => ({ name: x.name, short: x.short, label: x.label, n: x.rows.length })), i) : '<div></div>') + '</div>';
}
const oCount2 = (n, q, total) => (q ? n.toLocaleString('en-US') + ' found' : total.toLocaleString('en-US'));
// the search box at the top of a list on a truck
const oFind = (i, id, v, ph) => '<label class="o-tsearch">' + ic('search') + '<input type="search" data-i="' + i + '" id="' + id + '" value="' + esc(v || '') + '" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '" autocomplete="off" enterkeyhint="search"></label>';
function orbitBuild(t) {
  if (B_FOLD.id !== t.id) { B_FOLD.id = t.id; B_FOLD.open = new Set(); } if (B_PICK.id !== t.id) { B_PICK.id = t.id; B_PICK.pns = []; }
  const q = (S.f.bq || '').trim(), m = q ? oMatcher(q) : null, all = t.f.build || [], rows = m ? all.filter((b) => m.hit(b.pn + ' ' + b.desc + ' ' + (b.group || '') + ' ' + (b.sys || '') + ' ' + (b.where || ''))) : all, ix = partIndex(), picked = B_PICK.pns;
  const by = new Map(); for (const b of rows) { const k = b.sys || 'OTHER SECTIONS'; if (!by.has(k)) by.set(k, []); by.get(k).push(b); }
  const groups = [...by].map(([name, list]) => ({ name, rows: list })), cnt = document.querySelector('.o-pbar h2 span'); if (cnt) cnt.textContent = oCount2(rows.length, q, all.length);
  const bar = picked.length ? '<div class="picked-bar bar"><b>' + picked.length + ' picked</b><span class="grow"></span><button class="btn sm" data-a="bpick-clear">Clear</button><button class="btn sm ink" data-a="bquote" data-id="' + t.id + '">' + ic('quote') + 'Start a quote</button></div>' : '';
  if (!groups.length) return bar + '<div class="o-none">Nothing on this truck matches “' + esc(q) + '”. Try fewer words, or the number.</div>';
  const cur = groups.some((g) => g.name === O_SYS.get(t.id)) ? O_SYS.get(t.id) : groups[0].name;
  const row = (b, k) => { const p = ix.byPn.get(normPn(b.pn)), on = picked.includes(b.pn); return '<button class="o-row' + (on ? ' picked' : '') + '" style="--i:' + Math.min(k, 12) + '" ' + (p ? 'data-a="open" data-t="part" data-id="' + p.id + '"' : 'data-a="bopen" data-id="' + t.id + '" data-pn="' + esc(b.pn) + '"') + '><span class="grow"><span class="o-r1">' + esc(b.pn) + '</span><span class="o-r2">' + esc(b.desc) + '</span></span><span class="o-q">' + (b.qty ? '×' + esc(String(b.qty)) : '') + '</span></button>'; };
  return bar + oHint(m) + oDialList('truck', 'truck:' + t.id, groups, cur, q, row, rows.length);
}
// a truck's engine parts the same way: each Cummins option or CAT group in turn on the dial
function orbitEngine(t) {
  const opts = t.f.engOpts || [], parts = t.f.engParts || [], q = (S.f.eq || '').trim(), m = q ? oMatcher(q) : null, ix = partIndex(), nameOf = new Map(opts.map((o) => [o.opt, o.name]));
  const rows = m ? parts.filter((p) => m.hit(p.pn + ' ' + p.desc + ' ' + (nameOf.get(p.opt) || '') + ' ' + p.opt)) : parts, cnt = document.querySelector('.o-epbar h2 span'); if (cnt) cnt.textContent = oCount2(rows.length, q, parts.length);
  const by = new Map(); for (const p of rows) { if (!by.has(p.opt)) by.set(p.opt, []); by.get(p.opt).push(p); }
  const groups = [...by].map(([opt, list]) => { const name = opt ? nameOf.get(opt) || 'Option' : 'Other parts'; return { name: opt || '~', label: opt ? name + '  ' + opt : name, short: oShort2(name), rows: list }; }).sort((a, b) => a.label.localeCompare(b.label));
  if (!groups.length) return '<div class="o-none">' + (q ? 'Nothing on this engine matches “' + esc(q) + '”.' : 'No engine parts brought in yet.') + '</div>';
  const cur = groups.some((g) => g.name === O_ENG.get(t.id)) ? O_ENG.get(t.id) : groups[0].name;
  const row = (p, k) => { const mine = ix.byPn.get(normPn(p.pn)); return '<button class="o-row" style="--i:' + Math.min(k, 12) + '" data-a="eopen" data-id="' + t.id + '" data-pn="' + esc(p.pn) + '" data-opt="' + esc(p.opt) + '"><span class="grow"><span class="o-r1">' + esc(p.pn) + (mine ? ' <i class="o-mine">in my parts</i>' : '') + '</span><span class="o-r2">' + esc([p.desc, p.dim, p.ref ? 'Ref ' + p.ref : ''].filter(Boolean).join(' · ')) + '</span></span><span class="o-q">' + (p.qty ? '×' + esc(String(p.qty)) : '') + '</span></button>'; };
  return oHint(m) + oDialList('engine', 'engine:' + t.id, groups, cur, q, row, rows.length);
}
let O_NUDGE = 0;   // which way the dial last turned, for its little slide
function oDialPick(kind, key, name, top) {
  const names = O_DIALS.get(key) || [];
  if (kind === 'all') { const a = names.indexOf(S.f.oall), b = names.indexOf(name); O_NUDGE = b > a ? 1 : -1; S.f.oall = name; oAllPaint(); return; }
  const t = S.sel && DB.get(S.sel.id); if (!t) return; const store = kind === 'engine' ? O_ENG : O_SYS, a = names.indexOf(store.get(t.id) || names[0]), b = names.indexOf(name); O_NUDGE = b > a ? 1 : -1;
  store.set(t.id, name); const q = kind === 'engine' ? (S.f.eq || '').trim() : (S.f.bq || '').trim(); if (!q) S.limit = 120;
  if (kind === 'engine') redrawEngine(t.id); else if (typeof redrawBuild === 'function') redrawBuild(); oNudge();
  const box = document.getElementById(kind === 'engine' ? 'engine-list' : 'build-list'); if (!box) return;
  // searching: jump to that group's heading; one group at a time: back to the top of the list if it has scrolled away
  if (q) { const h = [...box.querySelectorAll('.o-sys[data-sys]')].find((x) => x.dataset.sys === name); if (h) h.scrollIntoView({ block: 'start', behavior: oStill() ? 'auto' : 'smooth' }); }
  else if (top !== false) { const h = box.querySelector('.o-build'); if (h && h.getBoundingClientRect().top < 0) h.scrollIntoView({ block: 'start' }); }
}
function oNudge() { if (oStill() || !O_NUDGE) return; for (const d of document.querySelectorAll('.o-dial')) { d.classList.remove('nudge-up', 'nudge-down'); void d.offsetWidth; d.classList.add(O_NUDGE > 0 ? 'nudge-up' : 'nudge-down'); } for (const l of document.querySelectorAll('.o-list, .o-dlist')) { l.classList.remove('swap'); void l.offsetWidth; l.classList.add('swap'); } }
// the parts section of a truck: the heading with Get again, the search, then the list and the dial; the tidying up is under More
function orbitPartsSec(t) {
  const build = t.f.build || [], busy = ECAT_BUSY === t.id, q = (S.f.bq || '').trim();
  return '<section class="o-parts"><div class="o-pbar"><h2 class="grow">Parts on this truck <span>' + build.length.toLocaleString('en-US') + '</span></h2>' +
    (busy ? '<button class="btn sm quiet" data-a="ecat-peek">Show window</button><button class="btn sm quiet" data-a="ecat-stop">Stop</button>' : HOST && HOST.pc ? '<button class="btn o-get" data-a="ecat-get" data-id="' + t.id + '">Get again</button>' : '<button class="btn o-get" data-a="ecat-add" data-id="' + t.id + '">Add again</button>') + '</div>' +
    (busy ? '<span class="muted small" id="ecat-step">' + esc(ECAT_STEP || 'Asking ECAT…') + '</span>' : '') +
    oFind('bq', 'bq', q, 'Find a part on this truck, by any name') +
    '<div class="list o-blist" id="build-list">' + buildRows(t) + '</div></section>';
}
function orbitTruckMore(t) {
  const f = t.f, b = (a, icon, label, extra, sub) => '<button class="row" data-a="' + a + '" ' + (extra || '') + '>' + ic(icon) + '<span class="grow"><div class="t">' + esc(label) + '</div>' + (sub ? '<div class="s">' + esc(sub) + '</div>' : '') + '</span></button>', has = (f.build || []).length;
  const added = has ? ecatAdded().length : 0, junk = has ? ecatJunk(t).length : 0, tidy = (ecatOld(t) ? b('ecat-file', 'plus', 'Add the ECAT PDF again', 'data-id="' + t.id + '"', 'An earlier reader made this list. Add it again with Replace ticked to sort it by system, as in ECAT.') : '') +
    (ecatUnsorted(t) && HOST && HOST.pc ? b('ecat-get', 'sync', 'Sort the rest by system', 'data-id="' + t.id + '"', 'Read before the app knew the newer section numbers. Gets the list again with Replace ticked.') : '') +
    (junk ? b('ecat-tidy', 'trash', 'Remove ' + junk + ' that do not look like part numbers', 'data-id="' + t.id + '"') : '') + (added ? b('ecat-unadd', 'trash', 'Take ' + added + (added === 1 ? ' ECAT part' : ' ECAT parts') + ' out of your parts list', '', 'Added from ECAT lists and never sold') : '');
  return '<div class="list">' + (f.vin ? b('ecat-vin', 'next', 'ECAT in the browser', 'data-id="' + t.id + '"') + b('copy', 'copy', 'Copy VIN', 'data-text="' + esc(vin8(f.vin)) + '"') : '') +
    (f.esn ? b('copy', 'copy', 'Copy ESN', 'data-text="' + esc(f.esn) + '"') : b('esn-add', 'plus', 'Engine serial', 'data-id="' + t.id + '"')) +
    (f.vin && canFetch() ? b('vin-read', 'search', f.vinInfo ? 'Read the VIN again' : 'Read the VIN', 'data-id="' + t.id + '"') : '') +
    (HOST && HOST.pc ? b('ecat-get', 'sync', has ? 'Get again from ECAT' : 'Get from ECAT', 'data-id="' + t.id + '"') : '') + b('ecat-add', 'plus', 'Add from an ECAT PDF', 'data-id="' + t.id + '"') +
    (typeof ecatTextFor === 'function' && ecatTextFor(t.id) ? b('ecat-text', 'copy', 'Save ECAT\'s text', 'data-id="' + t.id + '"') : '') +
    (f.company ? b('new', 'truck', 'Add a stop', 'data-k="stop" data-co="' + f.company + '"') : '') + b('edit', 'edit', 'Edit this truck', 'data-t="truck" data-id="' + t.id + '"') +
    (has ? b('ecat-clear', 'trash', 'Clear the parts list', 'data-id="' + t.id + '"') : '') + '</div>' +
    (tidy ? '<div class="group"><span>Tidying up the ECAT list</span></div><div class="list">' + tidy + '</div>' : '');
}

// ---------- home ----------
let O_WAS_HOME = false, O_PER = 0;   // which way the headline last changed, for its slide
const O_PERS = [['day', 'Today', 'Invoiced today'], ['week', 'Week', 'Invoiced this week'], ['month', 'Month', 'Invoiced this month']];
const oPer = () => (['day', 'week'].includes(S.f.tper) ? S.f.tper : 'month');
// what was invoiced so far in the period, and over the same stretch of the one before it
function oSales(per) {
  const t = today(), all = DB.all('invoice'), wd = new Date(t + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' }); let now = 0, was = 0, vs;
  if (per === 'month') { const ym = ymOf(t), pm = shiftMonth(ym, -1), cap = +t.slice(8, 10); for (const i of all) { const d = String(i.f.date || '').slice(0, 10); if (!d) continue; if (ymOf(d) === ym && d <= t) now += num(i.f.total); else if (ymOf(d) === pm && +d.slice(8, 10) <= cap) was += num(i.f.total); } vs = new Date(pm + '-15T12:00:00').toLocaleDateString('en-US', { month: 'long' }) + ' to date'; }
  else { const dow = (new Date(t + 'T12:00:00').getDay() + 6) % 7, a0 = per === 'day' ? t : shiftDate(t, -dow), b0 = shiftDate(a0, -7), n = per === 'day' ? 1 : dow + 1;
    for (const i of all) { const d = String(i.f.date || '').slice(0, 10); if (!d) continue; const ka = daysBetween(a0, d), kb = daysBetween(b0, d); if (ka >= 0 && ka < n && d <= t) now += num(i.f.total); if (kb >= 0 && kb < n) was += num(i.f.total); }
    vs = per === 'day' ? 'last ' + wd : 'last week to ' + wd; }
  return { now, was, vs };
}
function orbitHome() {
  const day = stopsOn(today()), next = day.find((s) => !s.f.status), left = day.filter((s) => !s.f.status).length, done = day.filter((s) => s.f.status === 'done').length;
  const it = oFuItems(), pulls = it.fu.length + it.qs.length + it.ml.length, fu = followUps(), due = fu.filter((x) => x.late >= 0), oq = oQuotesOpen();
  const per = oPer(), sl = oSales(per), cap = O_PERS.find((x) => x[0] === per)[2], big = cash0(sl.now), diff = sl.now - sl.was, up = diff >= 0, [sc, st] = syncChip();
  const size = big.length <= 5 ? '' : big.length <= 6 ? ' m' : big.length <= 8 ? ' l' : ' xl', shortDay = new Date(today() + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const line = pulls ? '<button class="o-newline" data-a="go" data-tab="follow">' + ic('down') + pulls + ' follow-up' + (pulls === 1 ? '' : 's') + ', swipe down</button>' : '<button class="o-newline calm" data-a="go" data-tab="follow">' + ic('check') + 'All caught up</button>';
  const top = '<div class="o-trow"><button class="o-tlabel sync ' + sc + '" data-a="sync" title="Sync status">' + esc(st) + '</button><span class="grow"></span><button class="o-round" data-a="scan" aria-label="Scan a label, barcode or VIN">' + ic('cam') + '</button><button class="o-round" data-a="go" data-tab="settings" aria-label="Settings">' + ic('gear') + '</button></div>' +
    '<div class="o-clock"><button class="o-time' + size + (O_PER ? ' chg' : '') + '" style="--dx:' + (O_PER * 26) + 'px" data-a="go" data-tab="todayfull" aria-label="' + esc(cap + ': ' + big + '. Open My day for the charts') + '"><b>' + big + '</b></button>' +
      '<div class="o-cap"><span>' + esc(cap) + '</span>' + (sl.was > 0 ? '<span class="o-delta ' + (up ? 'up' : 'down') + '">' + (up ? '+' : '−') + cash0(Math.abs(diff)) + ', ' + (up ? '+' : '−') + pct1(Math.abs(diff) / sl.was) + ' on ' + esc(sl.vs) + '</span>' : !sl.now ? '<span class="o-delta">Nothing invoiced yet</span>' : '') + '</div>' +
      '<div class="o-per"><div class="o-seg" role="group" aria-label="Headline for">' + O_PERS.map(([v, l]) => '<button data-a="orbit-per" data-v="' + v + '" aria-pressed="' + (per === v) + '">' + l + '</button>').join('') + '</div><span class="o-sday">' + esc(shortDay) + '</span></div>' + line + '</div>';
  O_PER = 0;
  let card = '';
  if (next && S.f.ohide !== next.id) {
    const c = next.f.company && DB.get(next.f.company), addr = c ? addrOf(c) : '', dest = [next.f.name, addr].filter(Boolean).join(', '), trk = next.f.company ? DB.all('truck').find((x) => x.f.company === next.f.company) : null, owed = c && typeof coresOwed === 'function' ? coresOwed(c.id) : [];
    const sub = ['Next stop, ' + (day.indexOf(next) + 1) + ' of ' + day.length, trk && trk.f.unit ? 'Unit ' + trk.f.unit : '', next.f.note || (trk ? [trk.f.make, trk.f.model].filter(Boolean).join(' ') : addr), owed.length ? 'pick up ' + owed.length + (owed.length === 1 ? ' core' : ' cores') : ''].filter(Boolean).join(' · ');
    card = '<div class="o-mcard" data-stop="' + next.id + '"><button class="o-mopen" ' + (c ? 'data-a="open" data-t="company" data-id="' + c.id + '"' : 'data-a="go" data-tab="stops"') + '><span class="o-mart">' + ic('truck') + '</span><span class="o-mtx"><span class="o-mtt">' + esc(next.f.name || 'Stop') + '</span><span class="o-mar">' + esc(sub) + '</span><span class="o-mtrack"><i style="width:' + Math.round(100 * done / Math.max(1, day.length)) + '%"></i></span></span></button>' +
      '<a class="o-mbtn" target="_blank" rel="noopener" href="' + esc(mapsUrl(dest)) + '" aria-label="Directions to ' + esc(next.f.name || 'the stop') + '">' + ic('nav') + '</a><button class="o-mbtn" data-a="orbit-skip" data-id="' + next.id + '" aria-label="Skip to the next stop">' + ic('next') + '</button><button class="o-mbtn play" data-a="stop-done" data-id="' + next.id + '" aria-label="Delivered">' + ic('check') + '</button></div>';
  } else if (!next) card = '<div class="o-mcard"><button class="o-mopen" data-a="go" data-tab="stops"><span class="o-mart">' + ic('map') + '</span><span class="o-mtx"><span class="o-mtt">' + (day.length ? 'Route done' : 'No stops today') + '</span><span class="o-mar">' + (day.length ? done + ' of ' + day.length + ' delivered' : 'Add the deliveries you are making') + '</span>' + (day.length ? '<span class="o-mtrack"><i style="width:100%"></i></span>' : '') + '</span></button><button class="o-mbtn play" data-a="new" data-k="stop" aria-label="Add a stop">' + ic('plus') + '</button></div>';
  let low = ''; const bkLine = typeof backupNudge === 'function' && backupNudge() ? '<button class="o-line" data-a="backup">' + oDot('warn') + '<span class="grow"><b>Save a copy of your records</b><span>They are only on this phone</span></span></button>' : '';
  if (!settings().orbitTips) low = (bkLine ? '<div class="o-due">' + bkLine + '</div>' : '') + '<div class="o-tips">' + [['up', 'Swipe up for everything'], ['hold', 'Hold a part for its actions'], ['spin', 'Spin the ring for more']].map(([i, t]) => '<div class="o-tip">' + ic(i) + '<span>' + t + '</span></div>').join('') + '<button class="o-tipok" data-a="orbit-tips">Got it</button></div>';
  else {
    const waiting = oq.filter((q) => q.f.date && oAgo(q.f.date) >= 3).sort((a, b) => String(a.f.date).localeCompare(String(b.f.date))), ix = partIndex(), inStock = new Set();
    for (const q of oq) for (const l of q.f.lines || []) { const p = ix.byPn.get(normPn(l.pn)); if (p && p.f.bzId && num(p.f.bzOn) > 0) inStock.add(p.id); }
    const rows = due.slice(0, 2).map(({ r, late }) => '<button class="o-line" data-a="log-edit" data-id="' + r.id + '">' + oDot('bad') + '<span class="grow"><b>' + esc(String(r.f.text || r.f.type || 'Follow up').split('\n')[0]) + '</b><span>' + esc(coName(r.f.company) || r.f.type || '') + '</span></span><span class="o-r bad">' + (late > 0 ? late + 'd' : 'due') + '</span></button>')
      .concat(waiting.slice(0, 1).map((q) => '<button class="o-line" data-a="open" data-t="quote" data-id="' + q.id + '">' + oDot('warn') + '<span class="grow"><b>' + esc(q.f.title || 'Quote') + '</b><span>' + esc(coName(q.f.company)) + ' · ' + oAgo(q.f.date) + ' days</span></span></button>'));
    if (inStock.size) rows.push('<button class="o-line" data-a="go" data-tab="quotes">' + oDot('ok') + '<span class="grow"><b>' + inStock.size + ' quoted part' + (inStock.size === 1 ? '' : 's') + ' in stock</b><span>Blaze</span></span></button>');
    if (bkLine) rows.unshift(bkLine);
    if (rows.length) low = '<div class="o-due">' + rows.join('') + '</div>';
  }
  const enter = !O_WAS_HOME && !oStill();
  return '<div id="o-home" class="o-home' + (enter ? ' enter' : '') + (O_BACK && enter ? ' o-backin' : '') + '"><div class="o-htop">' + top + '</div>' + (card ? '<div class="o-media">' + card + '</div>' : '') + low + '<div id="o-wheel" class="o-wheel"></div></div>';
}

// ---------- Everything: every screen, site and tool, one section at a time on the dial, or found by typing ----------
function oAllSections() {
  const secs = oGroups().map(([name, ids]) => ({ name, short: name, rows: ids.map((id) => ({ key: id, label: OP[id][0], sub: '', bub: oBub(id), attrs: OP[id][3] })) }));
  for (const [name, list] of TOOL_GROUPS) secs.push({ name, short: name.split(' ')[0], rows: list.map((t) => ({ key: 'tool:' + t[0], label: t[1], sub: t[2] || '', bub: '<span class="ob"><i class="rim"></i>' + ic(t[4] || (KIND[t[3]] || [])[1] || 'list') + '</span>', attrs: 'data-a="jump-go" data-v="tool:' + t[0] + '"' })) });
  return secs.map((s) => Object.assign(s, { n: s.rows.length }));
}
function oAllBody() {
  const secs = oAllSections(), q = String(S.f.oallq || '').trim().toLowerCase(), i = Math.max(0, secs.findIndex((s) => s.name === S.f.oall)), words = q.split(/\s+/).filter(Boolean);
  const hit = (r) => words.every((w) => (r.label + ' ' + r.sub).toLowerCase().includes(w)), shown = q ? secs.map((s) => Object.assign({}, s, { rows: s.rows.filter(hit) })).filter((s) => s.rows.length) : [secs[i]];
  const row = (r, k) => '<button class="o-drow" style="--i:' + Math.min(k, 14) + '" ' + r.attrs + '>' + r.bub + '<span class="o-dtx"><b>' + esc(r.label) + '</b>' + (r.sub ? '<small>' + esc(r.sub) + '</small>' : '') + '</span></button>';
  return '<div class="o-dlist" id="o-dlist">' + (shown.length ? shown.map((s) => '<div class="o-dsec"><b>' + esc(s.name) + '</b><span>' + s.rows.length + '</span></div>' + s.rows.map(row).join('')).join('') : '<div class="o-empty">Nothing called “' + esc(S.f.oallq) + '”. Try Search for customers, parts and invoices.</div>') + '</div>' + (q ? '' : dialHtml('all', 'all', secs, i));
}
function oAllPaint() { const b = document.querySelector('.o-dbody'); if (b) { b.innerHTML = oAllBody(); oNudge(); } }
function orbitAll() {
  const secs = oAllSections(), total = secs.reduce((s, x) => s + x.n, 0);
  return '<div class="o-all"><div class="o-ohead"><h2>Everything</h2><span class="o-count">' + total + '</span></div>' +
    '<label class="o-lsearch">' + ic('search') + '<input id="o-allq" data-i="oallq" value="' + esc(S.f.oallq || '') + '" placeholder="Screens, sites and tools" aria-label="Find a screen, site or tool" autocomplete="off"></label>' +
    '<div class="o-dbody">' + oAllBody() + '</div></div>';
}
INPUT.oallq = (el) => { S.f.oallq = el.value; const b = document.querySelector('.o-dbody'); if (b) b.innerHTML = oAllBody(); };

// ---------- the follow-ups: an inbox, a bubble for each customer, swipe a card left when it is done, log right there ----------
function oFuItems() {
  const raw = followUps(), fu = raw.map(({ r, late }) => ({ k: 'call', id: r.id, co: r.f.company || '', title: String(r.f.text || r.f.type || 'Follow up').split('\n')[0], sub: [r.f.type, String(r.f.text || '').split('\n').slice(1).join(' ')].filter(Boolean).join(' · '), when: late > 0 ? late + 'd late' : late === 0 ? 'today' : relDay(r.f.followUp), tone: late >= 0 ? 'bad' : 'steel', late }));
  const busy = new Set(raw.map(({ r }) => r.f.company).filter(Boolean));
  const qs = oQuotesOpen().filter((q) => q.f.date && oAgo(q.f.date) >= 4 && !busy.has(q.f.company)).map((q) => ({ k: 'quote', id: q.id, co: q.f.company || '', title: (q.f.title || 'Quote') + ' · ' + money(q.f.total), sub: 'Sent ' + oAgo(q.f.date) + ' days ago, no answer yet', when: niceDate(String(q.f.date).slice(0, 10)), tone: 'warn' }));
  const ml = typeof MAIL_ST !== 'undefined' ? MAIL_ST.wait.map((w, i) => { let d = ''; try { const x = new Date(w.date); if (!isNaN(x)) d = niceDate(dstr(x)); } catch (_) {} return { k: 'mail', id: String(i), co: '', title: 'Email: ' + (typeof mailLabel === 'function' ? mailLabel(w.name) : w.name), sub: 'Waiting in your email to bring in', when: d, tone: 'steel' }; }) : [];
  return { fu, qs, ml };
}
const oInit = (name) => String(name || '?').replace(/['\u2019]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('') || '?';
function orbitFollow() {
  const { fu, qs, ml } = oFuItems(), all = fu.concat(qs, ml), due = fu.filter((x) => x.late >= 0).length;
  const groups = new Map(); for (const it of all) { const k = it.k === 'mail' ? '~mail' : it.co && DB.get(it.co) ? it.co : '~none'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it); }
  const pick = S.f.ofuCo && groups.has(S.f.ofuCo) ? S.f.ofuCo : '', open = S.f.ofuOpen || [], logTo = pick && pick[0] !== '~' ? pick : [...groups.keys()].find((k) => k[0] !== '~') || '';
  const nameOf = (k) => (k === '~mail' ? 'Email' : k === '~none' ? 'No customer' : coName(k));
  const card = (it, k) => { const body = oDot(it.tone) + '<span class="grow"><b>' + esc(it.title) + '</b>' + (it.sub ? '<span>' + esc(it.sub) + '</span>' : '') + '</span><span class="o-r' + (it.tone === 'bad' ? ' bad' : '') + '">' + esc(it.when) + '</span>';
    return it.k === 'call' ? '<div class="o-swipe" style="--i:' + Math.min(k, 10) + '" data-fu="' + it.id + '"><span class="o-done">' + ic('check') + 'Done</span><button class="o-fucard" data-a="log-edit" data-id="' + it.id + '">' + body + '</button></div>'
      : '<button class="o-fucard" style="--i:' + Math.min(k, 10) + '" ' + (it.k === 'quote' ? 'data-a="open" data-t="quote" data-id="' + it.id + '"' : 'data-a="mail-review"') + '>' + body + '</button>'; };
  const bub = (k, label, inner, n) => '<button class="o-ibub' + (pick === k ? ' on' : '') + '" data-a="orbit-fu-co" data-co="' + esc(k) + '" aria-pressed="' + (pick === k) + '"><span class="ob"><i class="rim"></i>' + inner + (n ? '<i class="o-badge2">' + n + '</i>' : '') + '</span><span class="o-lab">' + esc(label) + '</span></button>';
  let k0 = 0; const list = [...groups].filter(([k]) => !pick || k === pick).map(([k, items]) => { const more = !pick && !open.includes(k) && items.length > 2, show = more ? items.slice(0, 2) : items;
    return '<div class="o-isec"><div class="o-ishead"><b>' + esc(nameOf(k)) + '</b><span>' + items.length + '</span></div>' + show.map((it) => card(it, k0++)).join('') + (more ? '<button class="o-more" data-a="orbit-fu-more" data-co="' + esc(k) + '">' + (items.length - 2) + ' more from ' + esc(nameOf(k)) + '</button>' : '') + '</div>'; }).join('');
  return '<div class="o-fu"><div class="o-ohead"><h2>Follow-ups</h2>' + (all.length ? '<span class="o-count hot">' + (due ? due + ' due' : all.length) + '</span>' : '') + '<span class="grow"></span><button class="o-pill" data-a="new" data-k="log">' + ic('plus') + 'Log</button></div>' +
    (all.length ? '<div class="o-ibubs">' + bub('', 'All', ic('follow'), all.length) + [...groups].map(([k, items]) => bub(k, nameOf(k), k === '~mail' ? ic('mail') : '<b class="gl">' + esc(oInit(nameOf(k))) + '</b>', items.length)).join('') + '</div>' : '') +
    '<div class="o-fulist">' + (all.length ? list + (fu.length ? '<span class="o-swhint">' + ic('back') + 'Swipe a card left when it\'s done</span>' : '') : '<div class="o-caught"><span class="o-cico">' + ic('check') + '</span><b>All caught up</b><span>Set a follow-up when you log a visit or call.</span></div>') + '</div>' +
    '<div class="o-log">' + (logTo ? '<span class="o-logfor">Log for ' + esc(coName(logTo)) + '</span><div class="o-qrs"><button class="o-qr" data-a="orbit-log" data-v="Called" data-co="' + esc(logTo) + '">Called</button><button class="o-qr" data-a="orbit-log" data-v="Left a message" data-co="' + esc(logTo) + '">Left a message</button><button class="o-qr" data-a="orbit-log" data-v="snooze" data-co="' + esc(logTo) + '">Snooze a week</button></div>' +
      '<label class="o-write"><input id="o-logtext" placeholder="Write what happened" aria-label="Write what happened for ' + esc(coName(logTo)) + '" autocomplete="off"><button data-a="orbit-log" data-v="text" data-co="' + esc(logTo) + '" aria-label="Save to the log">' + ic('next') + '</button></label>' : '') + '</div></div>';
}

// ---------- search: for a part number, who bought it, its crosses and the answer, right above the box ----------
function orbitAnswer(q) {
  const p = partIndex().byPn.get(normPn(q)); if (!p) return ''; const f = p.f, xs = typeof crossList === 'function' ? crossList(p) : [], sold = partIndex().sold.get(normPn(f.pn)) || [], yours = num(f.bzTrade) || num(f.price);
  const by = new Map(); for (const s of sold) { if (!s.company) continue; const e = by.get(s.company) || { n: 0, last: '' }; e.n += num(s.qty) || 1; if (String(s.date || '') > e.last) e.last = String(s.date || ''); by.set(s.company, e); }
  const bought = [...by].sort((a, b) => b[1].last.localeCompare(a[1].last)).slice(0, 3), amN = (x) => String(x.stock || '').replace(/[^0-9]/g, '');
  return '<div class="o-answers">' +
    (bought.length ? '<section class="o-box"><span class="o-h">Bought it before</span>' + bought.map(([co, e]) => '<button class="o-li" data-a="open" data-t="company" data-id="' + co + '"><b class="grow">' + esc(coName(co)) + '</b><span class="o-m">' + e.n + ' · ' + esc(niceDate(e.last.slice(0, 10))) + '</span></button>').join('') + '</section>' : '') +
    (xs.length ? '<section class="o-box"><span class="o-h">Cross reference</span>' + xs.slice(0, 5).map((x) => { const am = x.brand === 'Automann' && x.stock, ok = am && (amN(x) ? +amN(x) > 0 : /in stock/i.test(x.stock)); return '<button class="o-li" data-a="q-set" data-v="' + esc(x.pn) + '"><b class="grow o-pn2">' + esc(x.pn) + '</b>' + (x.price ? '<span class="o-amt">' + money(x.price) + '</span>' : '') + (x.brand ? '<span class="o-badge' + (am ? (ok ? ' ok' : ' bad') : '') + '">' + esc(x.brand) + (am ? ' · ' + esc(amN(x) || (ok ? 'in stock' : 'none')) : '') + '</span>' : '') + '</button>'; }).join('') + '</section>' : '') +
    '<section class="o-box o-answer"><div class="o-top"><button class="grow o-name" data-a="open" data-t="part" data-id="' + p.id + '"><b class="o-pn">' + esc(f.pn) + '</b><span>' + esc([f.desc, f.brand].filter(Boolean).join(' · ')) + '</span></button>' + (yours ? '<span class="o-price"><b>' + money(yours) + '</b><span>your price</span></span>' : '') + '</div>' +
    '<div class="o-top o-mid">' + (f.bzId ? '<span class="o-badge ' + (num(f.bzOn) > 0 ? 'ok' : 'bad') + '">Blaze: ' + (num(f.bzOn) > 0 ? num(f.bzOn) + ' in stock' : 'none in stock') + '</span>' : '') + '<span class="grow"></span><button class="btn go" data-a="qm-quote-part" data-pn="' + esc(f.pn) + '">Quote it</button></div></section></div>';
}

// ---------- the small round button on every other screen ----------
function orbitTabs() { const ov = S.tab === 'follow' || S.tab === 'more'; return '<button class="tab hub" id="orbit-hub" data-a="orbit-home" aria-label="' + (ov ? 'Close, back to home' : 'Home, or press and hold for every screen') + '"><span>' + ic(ov ? 'x' : 'ring') + '</span></button>'; }

// ---------- what moves, and when ----------
let O_TAP = null, O_BACK = false, O_KEY = '', _oAnimT = 0;
const oKey = () => [S.tab, S.sel ? S.sel.t + S.sel.id : '', S.searching || S.q ? 's' : ''].join('|');
function oMotion() {
  const k = oKey(), changed = k !== O_KEY; O_KEY = k; if (!changed || oStill()) { O_TAP = null; return; }
  const app = document.getElementById('app'); if (!app) return;
  const fresh = O_TAP && Date.now() - O_TAP.t < 900, home = oHome();
  app.classList.remove('o-reveal', 'o-rise');
  if (fresh && !home) { app.style.setProperty('--ox', Math.round(O_TAP.x) + 'px'); app.style.setProperty('--oy', Math.round(O_TAP.y) + 'px'); void app.offsetWidth; app.classList.add('o-reveal'); }
  else if (!home && (S.tab === 'follow' || S.tab === 'more' || S.searching) && !S.sel) { void app.offsetWidth; app.classList.add('o-rise'); }
  clearTimeout(_oAnimT); _oAnimT = setTimeout(() => app.classList.remove('o-reveal', 'o-rise'), 520);
  O_TAP = null; O_BACK = false;
}
function orbitClasses() { const on = orbitOn(), b = document.body, plain = on && !S.sel && !S.searching && !S.q;
  b.classList.toggle('orbit', on); b.classList.toggle('o-homes', on && oHome()); b.classList.toggle('o-search', on && !S.sel && !!(S.searching || S.q));
  b.classList.toggle('o-inbox', plain && S.tab === 'follow'); b.classList.toggle('o-every', plain && S.tab === 'more'); b.classList.toggle('o-truck', on && !!S.sel && S.sel.t === 'truck'); }
let _orbitRaf = 0;
function orbitSync() {
  if (_orbitRaf || typeof requestAnimationFrame !== 'function') return;
  _orbitRaf = requestAnimationFrame(() => { _orbitRaf = 0; const on = orbitOn(); orbitClasses();
    if (on) { oMotion(); const lab = document.querySelector('.o-tlabel'), src = document.querySelector('#top .sync'); if (lab && src && (lab.textContent !== src.textContent || !lab.className.endsWith(src.className))) { lab.textContent = src.textContent; lab.className = 'o-tlabel ' + src.className; } }
    O_WAS_HOME = on && oHome(); });
}

Object.assign(ACT, {
  'wheel-close': () => wheelClose(),
  'orbit-home': () => { O_BACK = true; if (S.sel || S.tab !== 'today' || S.q || S.searching) { S.searching = false; go('today'); } else render(); },
  'orbit-grp': (el) => oGroup(+el.dataset.v),
  'orbit-tips': () => { setSetting({ orbitTips: 1 }); render(); },
  'orbit-per': (el) => { const all = O_PERS.map((x) => x[0]), a = all.indexOf(oPer()), b = all.indexOf(el.dataset.v); if (b < 0 || a === b) return; O_PER = b > a ? -1 : 1; S.f.tper = el.dataset.v; oFeel('tick'); renderMain(); if (typeof saveUi === 'function') saveUi(); },
  'orbit-sclose': () => { S.searching = false; S.q = ''; O_BACK = true; render(); },
  'orbit-set': (el) => { setSetting({ orbit: el.dataset.v }); wheelClose(); render(); toast(el.dataset.v === 'off' ? 'Classic tabs on the phone' : 'The wheel on the phone: swipe up for everything, down for the follow-ups'); },
  'orbit-fix': () => { go('knowledge'); if (ACT['fix-open']) ACT['fix-open'](); },
  'orbit-web': (el) => {
    const v = el.dataset.v, web = { cummins: 'https://parts.cummins.com/', trp: 'https://www.trpparts.com/', fleetguard: 'https://www.fleetguard.com/', automann: 'https://www.automann.com/', sis: 'https://sis2.cat.com/', ecat: 'https://ecat.lob.paccar.net/' };
    if (v === 'ecat' && HOST && HOST.pc && typeof ecatHome === 'function') { HOST.pc.load(ecatHome()); HOST.pc.show(true); return; }
    if (v === 'sis' && HOST && HOST.sis) { HOST.sis.load(web.sis); HOST.sis.show(true); return; }
    if ((v === 'fleetguard' || v === 'automann') && HOST && HOST.site) { HOST.site.load(web[v]); HOST.site.show(true); return; }
    const a = document.createElement('a'); a.href = web[v]; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  },
  'orbit-skip': (el) => { const s = DB.get(el.dataset.id); if (!s) return; const day = stopsOn(s.f.date), last = Math.max(0, ...day.map((x) => num(x.f.order))); DB.put('stop', s.id, { order: last + 1 }); oFeel('tick'); render(); toast('Moved to the end of the day'); },
  'orbit-fu-co': (el) => { S.f.ofuCo = el.dataset.co === S.f.ofuCo ? '' : el.dataset.co; oFeel('tick'); renderMain(); },
  'orbit-fu-more': (el) => { S.f.ofuOpen = (S.f.ofuOpen || []).concat([el.dataset.co]); renderMain(); },
  'orbit-log': (el) => {
    const co = el.dataset.co, v = el.dataset.v, mine = followUps().filter(({ r }) => (r.f.company || '') === co && !r.f.done).map(({ r }) => r), name = coName(co);
    if (v === 'snooze') { const to = shiftDate(today(), 7); for (const r of mine) DB.put('activity', r.id, { followUp: to }); render(); toast(mine.length ? name + ': ' + mine.length + ' moved a week' : 'Nothing for ' + name + ' to move'); return; }
    const text = v === 'text' ? String(($('o-logtext') || {}).value || '').trim() : v; if (!text) return toast('Write what happened first');
    DB.put('activity', null, { type: 'Call', text, company: co, date: today() });
    if (v === 'Called') for (const r of mine) DB.put('activity', r.id, { done: true });
    else if (v === 'Left a message') for (const r of mine) DB.put('activity', r.id, { followUp: shiftDate(today(), 1) });
    render(); toast(v === 'Called' ? 'Logged the call to ' + name + (mine.length ? ' and cleared ' + mine.length : '') : v === 'Left a message' ? 'Logged. ' + name + ' comes back tomorrow' : 'Saved to ' + name + '\'s log');
  },
  'orbit-to-truck': (el) => {
    const pn = el.dataset.pn, trucks = DB.all('truck').slice().sort((a, b) => String(coName(a.f.company) || '').localeCompare(String(coName(b.f.company) || '')) || String(titleOf(a)).localeCompare(String(titleOf(b))));
    if (!trucks.length) return toast('No trucks yet');
    sheet('Add ' + pn + ' to a truck', '<div class="list">' + trucks.slice(0, 200).map((t) => '<button class="row" data-a="orbit-to-truck2" data-id="' + t.id + '" data-pn="' + esc(pn) + '">' + ic('truck') + '<span class="grow"><div class="t">' + esc(titleOf(t)) + '</div><div class="s">' + esc([coName(t.f.company), t.f.unit ? 'Unit ' + t.f.unit : ''].filter(Boolean).join(' · ')) + '</div></span></button>').join('') + '</div>', {});
  },
  'orbit-to-truck2': (el) => { const t = DB.get(el.dataset.id), pn = el.dataset.pn, p = partIndex().byPn.get(normPn(pn)); if (!t) return; const build = (t.f.build || []).slice(); if (!build.some((b) => normPn(b.pn) === normPn(pn))) build.push({ pn, desc: p ? p.f.desc || '' : '', qty: 1, group: 'ADDED BY HAND', sys: build.some((b) => b.sys) ? 'ADDED BY HAND' : '' }); DB.put('truck', t.id, { build }); closeSheet(); render(); toast(pn + ' is on ' + titleOf(t)); },
  'orbit-more': (el) => { const t = DB.get(el.dataset.id); if (t) sheet(titleOf(t), orbitTruckMore(t), {}); },
});
// a row in the More sheet closes the sheet first
for (const k of ['ecat-vin', 'esn-add', 'vin-read', 'ecat-get', 'ecat-add', 'ecat-text', 'ecat-clear']) { const fn = ACT[k]; if (fn) ACT[k] = function (el) { if (el && el.closest && el.closest('#sheet') && SHEET && !SHEET.onSave) closeSheet(); return fn.apply(this, arguments); }; }

// ---------- touch: home (spin the ring, swipe up or down, swipe the card away), the small button, the wheel, a held part, the dials, a card swiped done ----------
let O_GRAB = false;   // a finger is turning a dial, spinning the ring or swiping a card
const orbitBusy = () => !!(PET || wheelIsOpen() || O_GRAB);
function wireOrbit() {
  if (typeof document === 'undefined') return;
  let hubT = 0, petT = 0, held = false, eatUntil = 0, down = null, dial = null, sw = null, pt = null; const eat = () => { eatUntil = Date.now() + 450; };   // the click the browser sends after a hold or a slide, not a new tap
  const partAt = (t) => { const el = t.closest && t.closest('[data-a="open"][data-t="part"], [data-a="bopen"][data-pn], [data-a="eopen"][data-pn]'); if (!el || t.closest('#sheet, #wheel, #petals')) return null; const id = el.dataset.a === 'open' ? el.dataset.id : '', p = id ? DB.get(id) : null, pn = p ? p.f.pn : el.dataset.pn; if (!pn) return null; return { pn, id: p ? p.id : (partIndex().byPn.get(normPn(pn)) || {}).id || '', truck: el.dataset.a === 'bopen' || el.dataset.a === 'eopen' ? el.dataset.id : '', eng: el.dataset.a === 'eopen' ? el.dataset.opt || '' : null }; };
  const homeBox = () => document.getElementById('o-wheel');
  const abs = () => { const h = document.getElementById('o-home'); if (!HOME_GEO || !h) return null; const r = h.getBoundingClientRect(); return { x: r.left + HOME_GEO.c.x, y: r.top + HOME_GEO.c.y, c: HOME_GEO.c }; };
  document.addEventListener('pointerdown', (e) => {
    held = false; eatUntil = 0; pt = null; if (!orbitOn()) return; const t = e.target; down = { x: e.clientX, y: e.clientY };
    if (t.closest && t.closest('#orbit-hub')) { clearTimeout(hubT); hubT = setTimeout(() => { hubT = 0; held = true; wheelOpen(true); }, 320); return; }
    const d = t.closest && t.closest('.o-dial'); if (d) { const names = O_DIALS.get(d.dataset.key) || [], on = d.querySelector('.o-dl.on'); dial = { kind: d.dataset.kind, key: d.dataset.key, names, i0: Math.max(0, names.indexOf(on ? on.dataset.osys : '')), y0: e.clientY, i: -1, drag: false }; return; }
    const s = t.closest && t.closest('.o-swipe'); if (s && e.pointerType !== 'mouse') sw = { el: s, x0: e.clientX, y0: e.clientY, live: false, dx: 0 };
    // home: the card, the ring, or the screen itself
    if (oHome() && t.closest && t.closest('#o-home') && !wheelIsOpen()) {
      const a = abs(), card = t.closest('.o-mcard[data-stop]');
      pt = { x0: e.clientX, y0: e.clientY, t0: Date.now(), kind: 'screen', moved: false };
      if (card) { pt.kind = 'card'; pt.el = card; return; }
      if (t.closest('.o-clock')) { pt.kind = 'clock'; return; }
      if (a) { const dd = Math.hypot(e.clientX - a.x, e.clientY - a.y); if (dd > a.c.r1 + 30 && dd < a.c.r3 - 20 && !t.closest('.o-chip2, .o-hub, .o-dock')) { pt.kind = 'spin'; pt.a0 = Math.atan2(e.clientY - a.y, e.clientX - a.x); pt.off0 = OR.off; return; } }
      if (t.closest('#o-wheel button')) pt.kind = 'button';
      return;
    }
    if (e.pointerType === 'mouse' || S.selMode) return; const info = partAt(t); if (!info) return;
    clearTimeout(petT); petT = setTimeout(() => { petT = 0; held = true; petalsOpen(info, down ? down.x : e.clientX, down ? down.y : e.clientY); }, 440);
  }, true);
  document.addEventListener('pointermove', (e) => {
    const far = down ? Math.hypot(e.clientX - down.x, e.clientY - down.y) : 0;
    if (hubT && far > 10) { clearTimeout(hubT); hubT = 0; } if (petT && far > 8) { clearTimeout(petT); petT = 0; }
    if (pt) {
      const dx = e.clientX - pt.x0, dy = e.clientY - pt.y0; if (Math.hypot(dx, dy) > 10) pt.moved = true;
      if (pt.kind === 'spin' && pt.moved) { const a = abs(); if (!a) return; O_GRAB = true; let delta = (Math.atan2(e.clientY - a.y, e.clientX - a.x) - pt.a0) * 180 / Math.PI; if (delta > 180) delta -= 360; if (delta < -180) delta += 360;
        const groups = oGroups(), max = oMaxOff((groups[OR.g] || groups[0])[1].length); let off = pt.off0 - delta / O_RING.step; if (off < 0) off /= 3; if (off > max) off = max + (off - max) / 3;
        if (Math.round(off) !== Math.round(OR.off)) oFeel('tick'); OR.off = off; cancelAnimationFrame(_spin); placeRing(homeBox(), a.c); pt.spun = true; return; }
      if (pt.kind === 'card') { if (!pt.on && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) pt.on = true; if (!pt.on) return; O_GRAB = true; pt.dx = dx; pt.el.style.transition = 'none'; pt.el.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 40) + 'deg)'; pt.el.style.opacity = String(Math.max(0.25, 1 - Math.abs(dx) / 320)); const past = Math.abs(dx) > 100; if (past !== !!pt.past) { pt.past = past; if (past) oFeel('tick'); } return; }
      return;
    }
    if (dial) { const dy = e.clientY - dial.y0; if (Math.abs(dy) > 8) dial.drag = true; if (dial.drag) { O_GRAB = true; const k = Math.max(0, Math.min(dial.names.length - 1, dial.i0 - Math.round(dy / 36))); if (k !== dial.i) { if (dial.i !== -1 || k !== dial.i0) { oDialPick(dial.kind, dial.key, dial.names[k], false); oFeel('tick'); } dial.i = k; } } return; }
    if (sw) { const dx = e.clientX - sw.x0, dy = e.clientY - sw.y0; if (!sw.live) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } if (Math.abs(dx) < 14) return; sw.live = true; O_GRAB = true; sw.el.classList.add('live'); clearTimeout(petT); petT = 0; } sw.dx = Math.max(-150, Math.min(0, dx)); const c = sw.el.querySelector('.o-fucard'); if (c) { c.style.transition = 'none'; c.style.transform = 'translateX(' + sw.dx + 'px)'; } const past = sw.dx < -84; if (past !== sw.el.classList.contains('go')) { sw.el.classList.toggle('go', past); if (past) oFeel('tick'); } return; }
    if (PET && down) { if (Math.hypot(e.clientX - PET.x0, e.clientY - PET.y0) > 14) PET.moved = true; petalHot(e.clientX, e.clientY); return; }
    if (wheelIsOpen() && WHEEL.held) {
      if (far > 14) WHEEL.moved = true;
      const el = document.elementFromPoint(e.clientX, e.clientY), hit = el && el.closest && el.closest('#wheel [data-hit]');
      for (const b of document.querySelectorAll('#wheel .hot')) if (b !== hit) b.classList.remove('hot');
      if (hit && hit.dataset.hit === 'g') oGroup(+hit.dataset.v); else if (hit && !hit.classList.contains('hot')) { hit.classList.add('hot'); oFeel('tick'); }
      WHEEL.hot = hit && hit.dataset.hit !== 'g' ? hit : null;
    }
  }, true);
  const up = (e) => {
    clearTimeout(hubT); hubT = 0; clearTimeout(petT); petT = 0; if (held) { held = false; eat(); }
    if (pt) { const p = pt; pt = null; O_GRAB = false;
      if (p.kind === 'spin' && p.spun) { eat(); const a = abs(); if (a) settleRing(homeBox(), a.c, OR.off); down = null; return; }
      if (p.kind === 'card' && p.on) { eat(); const el = p.el;
        if (p.past) { const dir = p.dx < 0 ? -1 : 1; el.style.transition = oStill() ? 'none' : 'transform .22s ease-in, opacity .22s ease-in'; el.style.transform = 'translateX(' + dir * window.innerWidth + 'px) rotate(' + dir * 8 + 'deg)'; el.style.opacity = '0'; oFeel('click'); setTimeout(() => { S.f.ohide = el.dataset.stop; render(); toast('Hidden until the next stop', () => { S.f.ohide = ''; render(); }); }, oStill() ? 0 : 200); }
        else { el.style.transition = 'transform .3s cubic-bezier(.2,.9,.3,1.25), opacity .2s ease'; el.style.transform = ''; el.style.opacity = ''; }
        down = null; return; }
      const dx = e.clientX - p.x0, dy = e.clientY - p.y0;
      if (p.kind === 'clock' && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) { eat(); const all = O_PERS.map((x) => x[0]), k = all.indexOf(oPer()) + (dx < 0 ? 1 : -1); if (k >= 0 && k < all.length) ACT['orbit-per']({ dataset: { v: all[k] } }); else oFeel('err'); down = null; return; }
      if ((p.kind === 'screen' || p.kind === 'card' || p.kind === 'clock') && Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx) * 1.3 && Date.now() - p.t0 < 800) { eat(); oFeel('click'); if (dy < 0) { S.f.oallq = ''; go('more'); } else go('follow'); down = null; return; }
      down = null; return; }
    if (dial) { const d = dial; dial = null; O_GRAB = false; if (!d.drag) { const b = e.target.closest && e.target.closest('[data-osys]'); if (b) { oDialPick(d.kind, d.key, b.dataset.osys); oFeel('tick'); } } eat(); down = null; return; }
    if (sw) { const s = sw; sw = null; O_GRAB = false; const c = s.el.querySelector('.o-fucard'); if (s.live) { eat();
      if (s.dx < -84 && ACT['fu-done']) { if (c) { c.style.transition = oStill() ? 'none' : 'transform .2s ease-in'; c.style.transform = 'translateX(-110%)'; } oFeel('ok'); setTimeout(() => ACT['fu-done']({ dataset: { id: s.el.dataset.fu } }), oStill() ? 0 : 180); }
      else { if (c) { c.style.transition = 'transform .3s cubic-bezier(.2,.9,.3,1.25)'; c.style.transform = ''; } setTimeout(() => s.el.classList.remove('live', 'go'), 300); } } }
    if (PET && down) { if (PET.hot != null) petalRun(PET.hot); else if (PET.moved) petalsClose(); down = null; return; }
    if (wheelIsOpen() && WHEEL.held) { WHEEL.held = false; const hot = WHEEL.hot; if (hot) { const fn = ACT[hot.dataset.a], r = hot.getBoundingClientRect(); O_TAP = { x: r.left + r.width / 2, y: r.top + r.height / 2, t: Date.now() }; wheelClose(); eat(); oFeel('click'); if (fn) fn(hot); } else if (WHEEL.moved) wheelClose(); }
    down = null;
  };
  document.addEventListener('pointerup', up, true);
  document.addEventListener('pointercancel', () => { clearTimeout(hubT); clearTimeout(petT); hubT = petT = 0; dial = null; O_GRAB = false; if (pt && pt.kind === 'spin') { const a = abs(); if (a) settleRing(homeBox(), a.c, OR.off); } if (pt && pt.kind === 'card' && pt.el) { pt.el.style.transform = ''; pt.el.style.opacity = ''; } pt = null; if (sw) { const c = sw.el.querySelector('.o-fucard'); if (c) c.style.transform = ''; sw.el.classList.remove('live', 'go'); sw = null; } down = null; }, true);
  // once the petals or the wheel are up, or a dial, the ring or a card has the finger, the page must not scroll under it (a scroll would end the touch)
  document.addEventListener('touchmove', (e) => { if (e.cancelable && orbitBusy()) e.preventDefault(); }, { passive: false, capture: true });
  // the tap that ends a hold or a slide is not a tap; a tap on a petal runs it; a tap outside closes the wheel or the petals; where a tap lands is where the next screen grows from
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (e.isTrusted && eatUntil && Date.now() < eatUntil) { eatUntil = 0; e.stopPropagation(); e.preventDefault(); return; }
    if (PET) { const b = t.closest && t.closest('#petals .petal'); e.stopPropagation(); e.preventDefault(); if (b) petalRun(+b.dataset.pi); else if (!(t.closest && t.closest('.pet-card'))) petalsClose(); return; }
    if (!orbitOn()) return;
    const go1 = t.closest && t.closest('#o-home [data-a], #wheel [data-a], .o-dlist [data-a], .o-ibubs [data-a]');
    if (go1) { const r = go1.getBoundingClientRect(); O_TAP = { x: r.left + r.width / 2, y: r.top + r.height / 2, t: Date.now() }; if (go1.closest('#o-wheel, #wheel, .o-dlist')) oFeel(go1.classList.contains('o-chip2') ? 'tick' : 'click'); }
    if (wheelIsOpen()) { if (t.closest && t.closest('#wheel [data-a]')) { if (!(t.closest('[data-a="orbit-grp"]'))) setTimeout(wheelClose, 0); return; } if (!(t.closest && t.closest('#wheel .wheel-card'))) { e.stopPropagation(); wheelClose(); } }
    const d = t.closest && t.closest('.o-dial [data-osys]'); if (d) { e.stopPropagation(); const dl = d.closest('.o-dial'); oDialPick(dl.dataset.kind, dl.dataset.key, d.dataset.osys); oFeel('tick'); }
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (PET) petalsClose(); if (wheelIsOpen()) wheelClose(); } if (e.key === 'Enter' && e.target && e.target.id === 'o-logtext') { const b = document.querySelector('[data-a="orbit-log"][data-v="text"]'); if (b) b.click(); } });
  // a held part never also opens the old press-and-hold menu
  if (typeof quickMenu === 'function') { const qm = quickMenu; quickMenu = function (t) { if (PET || (orbitOn() && t === 'part')) return !!PET; return qm.apply(this, arguments); }; }
  new MutationObserver(orbitSync).observe(document.body, { childList: true, subtree: true, characterData: true });
  window.addEventListener('resize', () => { if (wheelIsOpen()) wheelClose(); if (PET) petalsClose(); if (oHome()) paintHomeWheel(false); orbitSync(); });
  orbitSync();
}

// ---------- the screens, on the phone with the wheel on ----------
{
  const todayOf = SCREENS.today;
  SCREENS.todayfull = () => todayOf();
  SCREENS.today = () => { if (!orbitOn()) return todayOf(); if (S.searching) return ''; return orbitHome(); };
  AFTER_MAIN.push(() => { if (typeof document === 'undefined') return; orbitClasses(); if (oHome()) paintHomeWheel(!O_WAS_HOME); });
  if (typeof TIPS !== 'undefined') TIPS.todayfull = TIPS.today;
  const titleOf0 = titleFor; titleFor = function () { return S.tab === 'todayfull' && !S.q ? 'My day' : titleOf0.apply(this, arguments); };
  const followOf = SCREENS.follow;
  SCREENS.follow = () => (orbitOn() ? orbitFollow() : followOf());
  const moreOf = SCREENS.more;
  SCREENS.more = () => (orbitOn() ? orbitAll() : moreOf());
  const openOf = openRec; openRec = function () { if (orbitOn()) S.searching = false; return openOf.apply(this, arguments); };
  const dockOf = dockHtml; dockHtml = function () { if (!orbitOn()) return dockOf.apply(this, arguments); if (S.sel || !(S.searching || S.q)) return ''; return '<div id="dock" class="o-sbar">' + searchBox() + '<button class="o-sclose" data-a="orbit-sclose" aria-label="Close search">' + ic('down') + '</button></div>'; };
  const brOf = buildRows; buildRows = function (t) { return orbitOn() && (t.f.build || []).some((b) => b.sys) ? orbitBuild(t) : brOf.apply(this, arguments); };
  const truckOf = DETAIL.truck;
  DETAIL.truck = (t) => { if (!orbitOn()) return truckOf(t); const f = t.f, c = f.company && DB.get(f.company), line = [f.year, f.make, f.model].filter(Boolean).join(' ');
    return '<div class="o-thead"><div class="o-top"><b class="o-vin">' + esc(vin8(f.vin) || titleOf(t)) + '</b>' + (f.unit ? '<span class="o-unit">Unit ' + esc(f.unit) + '</span>' : '') + '</div>' +
      (c ? '<button class="o-co" data-a="open" data-t="company" data-id="' + c.id + '">' + esc(c.f.name) + '</button>' : '') + ((line || f.engine || f.esn) ? '<span class="o-spec">' + esc([line, f.engine, f.esn ? 'ESN ' + f.esn : ''].filter(Boolean).join(' · ')) + '</span>' : '') + '</div>' +
      '<div class="o-tact">' + (c ? '<button class="btn go" data-a="new" data-k="quote" data-co="' + c.id + '">' + ic('quote') + 'Quote</button><button class="btn" data-a="new" data-k="log" data-co="' + c.id + '">' + ic('log') + 'Log</button>' : '<button class="btn go" data-a="new" data-k="quote">' + ic('quote') + 'Quote</button><button class="btn" data-a="new" data-k="log">' + ic('log') + 'Log</button>') + '<button class="btn" data-a="orbit-more" data-id="' + t.id + '">More</button></div>' +
      '<details class="o-details"><summary>Truck details</summary>' + truckOf(t) + '</details>'; };
  const erOf = engineRows; engineRows = function (t) { return orbitOn() && (t.f.engParts || []).length ? orbitEngine(t) : erOf.apply(this, arguments); };
  const ei = SECTIONS.truck.findIndex((fn) => String(fn).includes('Engine parts <span'));
  if (ei >= 0) { const engOf = SECTIONS.truck[ei]; SECTIONS.truck[ei] = (t) => { const h = engOf(t); if (!orbitOn() || !(t.f.engParts || []).length) return h;
    return h.replace('<section class="col" style="gap:8px"><div class="bar">', '<section class="col o-eparts" style="gap:8px"><div class="bar o-epbar">').replace(/<input class="inp" data-i="eq" id="eq" value="([^"]*)"[^>]*>/, (m0, v) => oFind('eq', 'eq', v.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), 'Find an engine part, by any name')).replace('<div class="list" id="engine-list">', '<div class="list o-blist" id="engine-list">'); }; }
  const pi = SECTIONS.truck.findIndex((fn) => String(fn).includes('Parts on this truck'));
  if (pi >= 0) { const partsOf = SECTIONS.truck[pi]; SECTIONS.truck[pi] = (t) => (orbitOn() && (t.f.build || []).some((b) => b.sys) ? orbitPartsSec(t) : partsOf(t)); }
  const slideOf = slideIn; slideIn = function () { if (orbitOn()) return; return slideOf.apply(this, arguments); };   // the wheel has its own ways in and out
  const searchOf = screenSearch;
  screenSearch = function () { const base = searchOf.apply(this, arguments); return orbitOn() ? (RECENT_Q.length ? '<div class="o-recent"><span>Recent</span>' + recentQHtml() + '</div>' : '') + base + orbitAnswer(S.q) : base; };
}
