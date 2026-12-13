// ===== orbit.js — the phone with the launcher's Orbit controls, in this app's own look, as in the "CRM Offline in Orbit style" mockup:
// Today with the big number, the next stop and what is due; the + in the corner of the bar (tap to add, press and hold for the wheel: slide
// to any screen and let go); search at your thumb with the answer right above the box; a truck's parts one system at a time with a dial at
// the right edge; press and hold a part for its actions around your thumb; pull down on Today for the follow-ups.
// Settings > Bottom bar on the phone switches back to the classic tabs. =====

const orbitOn = () => typeof document !== 'undefined' && typeof window !== 'undefined' && !window.__noOrbit && !isWide() && settings().orbit !== 'off';
const buzzOrbit = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms || 10); } catch (_) {} };
const polarAt = (c, r, deg) => ({ x: c.x + r * Math.cos(deg * Math.PI / 180), y: c.y + r * Math.sin(deg * Math.PI / 180) });
const oDot = (tone) => '<span class="o-dot ' + tone + '"></span>';
const oSite = (v) => 'data-a="orbit-site" data-v="' + v + '"';
const oQuotesOpen = () => DB.all('quote').filter((q) => !q.f.status || q.f.status === 'Open');
const oAgo = (d) => (d ? daysBetween(String(d).slice(0, 10), today()) : 0);

// ---------- what the wheel holds: the groups in its card, and the places on its ring ----------
const OW = {
  today: ['Today and route', 'data-a="go" data-tab="stops"'], customers: ['Customers', 'data-a="go" data-tab="customers"'], trucks: ['Trucks', 'data-a="jump-go" data-v="tool:fleetpage"'],
  quotes: ['Quotes', 'data-a="go" data-tab="quotes"'], invoices: ['Invoices', 'data-a="go" data-tab="invoices"'], log: ['Log', 'data-a="go" data-tab="follow"'], notes: ['Notes', 'data-a="go" data-tab="notes"'], cores: ['Cores', 'data-a="go" data-tab="cores"'], deals: ['Competitor deals', 'data-a="go" data-tab="deals"'], other: ['Other lists', 'data-a="go" data-tab="other"'], more: ['Everything', 'data-a="go" data-tab="more"'],
  parts: ['Parts', 'data-a="go" data-tab="parts"'], knowledge: ['Industry knowledge', 'data-a="go" data-tab="knowledge"'], symptoms: ['Symptoms to causes', 'data-a="orbit-fix"'], insights: ['Insights', 'data-a="go" data-tab="insights"'], xref: ['Cross reference', 'data-a="jump-go" data-v="tool:xref"'],
  blaze: ['Blaze', 'data-a="jump-go" data-v="tool:blaze"'], paccar: ['PACCAR', 'data-a="jump-go" data-v="tool:paccar"'], ecat: ['ECAT', oSite('ecat')], cummins: ['Cummins', oSite('cummins')], sis: ['CAT SIS', oSite('sis')], trp: ['TRP', oSite('trp')], fleetguard: ['Fleetguard', oSite('fleetguard')], automann: ['Automann', oSite('automann')],
  mail: ['Mail', 'data-a="go" data-tab="settings"'], logins: ['Logins', 'data-a="go" data-tab="logins"'], sync: ['Sync', 'data-a="go" data-tab="settings"'], notion: ['Notion', 'data-a="go" data-tab="settings"'], backups: ['Backups', 'data-a="go" data-tab="settings"'], settings: ['Settings', 'data-a="go" data-tab="settings"'],
};
// [group, what its row in the card lists, the five on the ring]
const ORBIT_GROUPS = [
  ['Work', ['today', 'customers', 'trucks', 'quotes', 'invoices', 'log', 'notes', 'cores'], ['customers', 'trucks', 'parts', 'invoices', 'quotes']],
  ['Look up', ['parts', 'knowledge', 'symptoms', 'insights', 'xref', 'deals'], ['parts', 'knowledge', 'symptoms', 'insights', 'xref']],
  ['Sites', ['blaze', 'paccar', 'ecat', 'cummins', 'sis', 'trp', 'fleetguard', 'automann'], ['blaze', 'paccar', 'ecat', 'sis', 'automann']],
  ['Tools', ['mail', 'logins', 'sync', 'notion', 'backups', 'settings', 'other', 'more'], ['mail', 'logins', 'sync', 'backups', 'settings']],
];
const ORBIT_QUICK = [['quote', 'quote', 'New quote'], ['log', 'log', 'Log a call or visit'], ['company', 'people', 'New customer'], ['part', 'part', 'New part']];
// the little number on a place: what is waiting there
function oCount(id) {
  if (id === 'quotes') return oQuotesOpen().length; if (id === 'log') return followUps().filter((x) => x.late >= 0).length;
  if (id === 'invoices') return DB.all('invoice').filter((i) => String(i.f.date || '').slice(0, 10) === today()).length;
  if (id === 'mail') return typeof MAIL_ST !== 'undefined' ? MAIL_ST.wait.length : 0; return 0;
}

// ---------- the bottom bar: four screens, and the + in the corner ----------
function orbitTabs(c) {
  const four = PHONE_TABS.filter((id) => id !== 'ADD' && id !== 'more').slice(0, 4);
  return four.map((id) => { const t = TABS.find((x) => x[0] === id) || [id, id, 'list'], on = S.tab === id && !S.q; return '<button class="tab' + (on ? ' on' : '') + '" data-a="go" data-tab="' + id + '">' + (on && typeof icOn === 'function' ? icOn(t[2]) : ic(t[2])) + esc(t[1]) + (c && c[id] ? '<span class="count">' + c[id] + '</span>' : '') + '</button>'; }).join('') +
    '<button class="tab hub" id="orbit-hub" data-a="add" aria-label="New, or press and hold for every part of the app"><span>' + ic('plus') + '</span></button>';
}
const hubAt = () => { const h = document.querySelector('#orbit-hub span'); if (!h) return null; const r = h.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
const oScale = () => Math.min(1, (window.innerWidth - 12) / 378);

// ---------- the wheel ----------
let WHEEL = null;
function wheelHtml() {
  const W = window.innerWidth, H = window.innerHeight, c = WHEEL.c, s = oScale(), g = ORBIT_GROUPS[WHEEL.g], at = (r, d) => polarAt(c, r * s, d), xy = (p) => 'left:' + Math.round(p.x) + 'px;top:' + Math.round(p.y) + 'px';
  return '<div class="wheel-top"><div class="wheel-hint">' + ic('next') + 'Slide your thumb to a ring, let go to open</div><section class="wheel-card">' + ORBIT_GROUPS.map(([name, ids], i) => '<div class="wheel-row' + (i === WHEEL.g ? ' on' : '') + '"><button class="wg" data-wg="' + i + '">' + esc(name) + '</button><span>' + ids.map((id, k) => (k ? ' · ' : '') + '<button ' + OW[id][1] + '>' + esc(OW[id][0]) + '</button>').join('') + '</span></div>').join('') + '</section></div>' +
    '<svg class="wheel-rings" aria-hidden="true" width="' + W + '" height="' + H + '"><circle cx="' + c.x + '" cy="' + c.y + '" r="' + 300 * s + '" class="r3"></circle><circle cx="' + c.x + '" cy="' + c.y + '" r="' + 200 * s + '" class="r2"></circle><circle cx="' + c.x + '" cy="' + c.y + '" r="' + 100 * s + '" class="r1"></circle></svg>' +
    ORBIT_GROUPS.map(([name], i) => '<button class="wchip' + (i === WHEEL.g ? ' on' : '') + '" data-wg="' + i + '" data-hit="g" style="' + xy(at(280, 195 + i * 20)) + '">' + esc(name) + '</button>').join('') +
    g[2].map((id, i) => { const n = oCount(id); return '<button class="wplace" ' + OW[id][1] + ' data-hit="p" style="' + xy(at(200, 186 + i * 21)) + '"><span class="wb">' + esc(OW[id][0].charAt(0)) + (n ? '<i>' + n + '</i>' : '') + '</span><span class="wl">' + esc(OW[id][0].split(' ')[0]) + '</span></button>'; }).join('') +
    ORBIT_QUICK.map(([k, icon, label], i) => '<button class="wquick" data-a="new" data-k="' + k + '" data-hit="q" aria-label="' + esc(label) + '" title="' + esc(label) + '" style="' + xy(at(100, 195 + i * 25)) + '">' + ic(icon) + '</button>').join('') +
    '<button class="whub" data-a="wheel-close" aria-label="Close the wheel" style="' + xy(c) + '">' + ic('x') + '</button>';
}
function wheelOpen(held) {
  const c = hubAt(); if (!c) return; let box = document.getElementById('wheel');
  if (!box) { box = document.createElement('div'); box.id = 'wheel'; document.body.appendChild(box); }
  WHEEL = { g: WHEEL ? WHEEL.g || 0 : 0, c, held: !!held, moved: false, hot: null }; box.innerHTML = wheelHtml(); box.hidden = false; buzzOrbit(12); orbitSync();
}
function wheelClose() { const box = document.getElementById('wheel'); if (box) { box.hidden = true; box.innerHTML = ''; } if (WHEEL) WHEEL = { g: WHEEL.g, closed: true }; orbitSync(); }
function wheelGroup(i) { if (!WHEEL || WHEEL.closed || WHEEL.g === i) return; WHEEL.g = i; const box = document.getElementById('wheel'); if (box) box.innerHTML = wheelHtml(); buzzOrbit(6); }
const wheelIsOpen = () => { const b = document.getElementById('wheel'); return !!(WHEEL && !WHEEL.closed && b && !b.hidden); };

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
  const items = petalItems(info.pn, info.id, info.truck), n = items.length, ang = items.map((_, i) => (n > 1 ? 190 + 160 * i / (n - 1) : 270));
  PET = Object.assign({}, info, { items, ang, c, hot: null, moved: false, x0: x, y0: y });
  let box = document.getElementById('petals'); if (!box) { box = document.createElement('div'); box.id = 'petals'; document.body.appendChild(box); }
  box.innerHTML = '<div class="pet-top">' + petalCard(info.pn, info.id, info.truck) + '<div class="pet-hint">' + ic('next') + 'Slide to an action and let go. Anywhere else cancels.</div></div>' +
    '<svg class="pet-ring" aria-hidden="true" width="' + W + '" height="' + H + '"><circle cx="' + c.x + '" cy="' + c.y + '" r="' + R + '"></circle></svg>' +
    items.map((it, i) => { const p = polarAt(c, R, ang[i]); return '<button class="petal" data-pi="' + i + '" style="left:' + Math.round(p.x) + 'px;top:' + Math.round(p.y) + 'px">' + esc(it[0]) + '</button>'; }).join('') +
    '<div class="pet-held" style="left:' + c.x + 'px;top:' + c.y + 'px">' + ic('part') + '</div><div class="pet-pn" style="top:' + (c.y + 44) + 'px">' + esc(info.pn) + '</div>' +
    '<div class="pet-foot" style="top:' + Math.min(H - 60, c.y + 100) + 'px">Hold any part, in any list, a quote, an invoice or a truck\'s ECAT parts</div>';
  box.hidden = false; buzzOrbit(14);
}
function petalsClose() { const box = document.getElementById('petals'); if (box) { box.hidden = true; box.innerHTML = ''; } PET = null; }
function petalRun(i) { const it = PET && PET.items[i]; petalsClose(); if (!it) return; const fn = ACT[it[1]]; if (fn) fn({ dataset: it[2] }); }
// the petal under your thumb, or the one in the direction it moved once it has moved far enough to mean it
function petalHot(x, y) {
  if (!PET) return; let i = null; const dx = x - PET.x0, dy = y - PET.y0, d = Math.hypot(dx, dy);
  const under = document.elementFromPoint(x, y), b = under && under.closest && under.closest('#petals .petal');
  if (b) i = +b.dataset.pi; else if (d > 36 && dy < 10) { let deg = Math.atan2(dy, dx) * 180 / Math.PI; if (deg < 0) deg += 360; let best = 999; PET.ang.forEach((a, k) => { const diff = Math.abs(a - deg); if (diff < best) { best = diff; i = k; } }); if (best > 30) i = null; }
  if (i === PET.hot) return; PET.hot = i; for (const el of document.querySelectorAll('#petals .petal')) el.classList.toggle('hot', +el.dataset.pi === i); if (i != null) buzzOrbit(6);
}

// ---------- a truck's parts, one system at a time, with the dial at the right edge ----------
const O_SYS = new Map(), O_FIND = new Set();   // truck id -> the system shown; trucks with the find box open
function oSystems(t) { const seen = new Map(); for (const b of t.f.build || []) { const k = b.sys || 'OTHER SECTIONS'; seen.set(k, (seen.get(k) || 0) + 1); } return [...seen].map(([name, n]) => ({ name, n })); }
const oNice = (s) => { s = String(s || '').trim().toLowerCase(); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; };
const oShort = (s) => String(s || '').replace(/^(misc|miscellaneous|other)\s+/i, '').split(/[\s/,&-]+/)[0] || s;
function orbitBuild(t) {
  if (B_FOLD.id !== t.id) { B_FOLD.id = t.id; B_FOLD.open = new Set(); } if (B_PICK.id !== t.id) { B_PICK.id = t.id; B_PICK.pns = []; }
  const list = oSystems(t), cur = O_SYS.get(t.id) && list.some((x) => x.name === O_SYS.get(t.id)) ? O_SYS.get(t.id) : list[0].name, i = list.findIndex((x) => x.name === cur), ix = partIndex();
  const rows = (t.f.build || []).filter((b) => (b.sys || 'OTHER SECTIONS') === cur), shown = rows.slice(0, S.limit), picked = B_PICK.pns;
  const bar = picked.length ? '<div class="picked-bar bar"><b>' + picked.length + ' picked</b><span class="grow"></span><button class="btn sm" data-a="bpick-clear">Clear</button><button class="btn sm ink" data-a="bquote" data-id="' + t.id + '">' + ic('quote') + 'Start a quote</button></div>' : '';
  const dial = '<div class="o-dial" data-truck="' + t.id + '" role="listbox" aria-label="Systems on this truck"><span class="o-arc"></span><span class="o-arc2"></span><span class="o-ptr"></span>' + [-2, -1, 0, 1, 2].map((d) => { const x = list[i + d]; return x ? '<button class="o-dl' + (d ? '' : ' on') + '" role="option" aria-selected="' + !d + '" data-osys="' + esc(x.name) + '" title="' + esc(oNice(x.name)) + '" style="--d:' + d + ';left:' + [45, 27, 16, 27, 45][d + 2] + 'px"><span>' + esc(oShort(x.name)) + '</span><small>' + x.n + '</small></button>' : ''; }).join('') + '</div>';
  return bar + '<div class="o-build"><div class="o-list"><div class="o-sys"><b>' + esc(oNice(cur)) + '</b><span>' + rows.length + '</span></div>' +
    shown.map((b) => { const p = ix.byPn.get(normPn(b.pn)), on = picked.includes(b.pn); return '<button class="o-row' + (on ? ' picked' : '') + '" ' + (p ? 'data-a="open" data-t="part" data-id="' + p.id + '"' : 'data-a="bopen" data-id="' + t.id + '" data-pn="' + esc(b.pn) + '"') + '><span class="grow"><span class="o-r1">' + esc(b.pn) + '</span><span class="o-r2">' + esc(b.desc) + '</span></span><span class="o-q">' + (b.qty ? '×' + esc(String(b.qty)) : '') + '</span></button>'; }).join('') +
    (rows.length > shown.length ? '<button class="more-btn" data-a="build-more">Show more (' + (rows.length - shown.length) + ' left)</button>' : '') + '</div>' + dial + '</div>';
}
function oDialPick(name, top) { const t = S.sel && DB.get(S.sel.id); if (!t) return; O_SYS.set(t.id, name); S.limit = 120; if (typeof redrawBuild === 'function') redrawBuild(); if (top !== false) { const h = document.querySelector('#build-list .o-build'); if (h && h.getBoundingClientRect().top < 0) h.scrollIntoView({ block: 'start' }); } }
// the parts section of a truck, in the mockup's shape: the heading with Get again, then the list and the dial; the rest is under More
function orbitPartsSec(t) {
  const build = t.f.build || [], added = ecatAdded().length, junk = ecatJunk(t).length, busy = ECAT_BUSY === t.id, find = O_FIND.has(t.id) || !!(S.f.bq || '').trim();
  return '<section class="o-parts"><div class="o-pbar"><h2 class="grow">Parts on this truck <span>' + build.length.toLocaleString('en-US') + '</span></h2>' +
    (busy ? '<button class="btn sm quiet" data-a="ecat-peek">Show window</button><button class="btn sm quiet" data-a="ecat-stop">Stop</button>' : HOST && HOST.pc ? '<button class="btn o-get" data-a="ecat-get" data-id="' + t.id + '">Get again</button>' : '<button class="btn o-get" data-a="ecat-add" data-id="' + t.id + '">Add again</button>') + '</div>' +
    (busy ? '<span class="muted small" id="ecat-step">' + esc(ECAT_STEP || 'Asking ECAT…') + '</span>' : '') +
    (ecatOld(t) ? '<div class="banner"><span class="grow">An earlier version of the reader made this list. For the list sorted by system, as in ECAT, add the same ECAT PDF again and tick Replace.</span><button class="btn sm" data-a="ecat-file" data-id="' + t.id + '">Add it again</button></div>' : '') +
    (added ? '<div class="banner"><span class="grow">' + added + (added === 1 ? ' part from an ECAT list is' : ' parts from ECAT lists are') + ' in your parts list and never sold.</span><button class="btn sm" data-a="ecat-unadd">Take them out</button></div>' : '') +
    (junk ? '<div class="banner"><span class="grow">' + junk + ' of these do not look like real part numbers.</span><button class="btn sm" data-a="ecat-tidy" data-id="' + t.id + '">Remove those</button></div>' : '') +
    (ecatUnsorted(t) ? '<div class="banner"><span class="grow">Read before the app knew the newer section numbers: Get again, with Replace ticked, sorts them by system.</span></div>' : '') +
    (find ? '<div class="o-find"><input class="inp" data-i="bq" id="bq" value="' + esc(S.f.bq || '') + '" placeholder="Find a part on this truck, by any name for it" aria-label="Find a part on this truck" autocomplete="off"><button class="icon-btn" data-a="orbit-find-x" data-id="' + t.id + '" aria-label="Close the find box">' + ic('x') + '</button></div>' : '') +
    '<div class="list o-blist" id="build-list">' + buildRows(t) + '</div></section>';
}
function orbitTruckMore(t) {
  const f = t.f, b = (a, icon, label, extra) => '<button class="row" data-a="' + a + '" ' + (extra || '') + '>' + ic(icon) + '<span class="grow"><div class="t">' + esc(label) + '</div></span></button>', has = (f.build || []).length;
  return '<div class="list">' + (has ? b('orbit-find', 'search', 'Find a part on this truck', 'data-id="' + t.id + '"') : '') + (f.vin ? b('ecat-vin', 'next', 'ECAT in the browser', 'data-id="' + t.id + '"') + b('copy', 'copy', 'Copy VIN', 'data-text="' + esc(vin8(f.vin)) + '"') : '') +
    (f.esn ? b('copy', 'copy', 'Copy ESN', 'data-text="' + esc(f.esn) + '"') : b('esn-add', 'plus', 'Engine serial', 'data-id="' + t.id + '"')) +
    (f.vin && canFetch() ? b('vin-read', 'search', f.vinInfo ? 'Read the VIN again' : 'Read the VIN', 'data-id="' + t.id + '"') : '') +
    (HOST && HOST.pc ? b('ecat-get', 'sync', has ? 'Get again from ECAT' : 'Get from ECAT', 'data-id="' + t.id + '"') : '') + b('ecat-add', 'plus', 'Add from an ECAT PDF', 'data-id="' + t.id + '"') +
    (typeof ecatTextFor === 'function' && ecatTextFor(t.id) ? b('ecat-text', 'copy', 'Save ECAT\'s text', 'data-id="' + t.id + '"') : '') +
    (f.company ? b('new', 'truck', 'Add a stop', 'data-k="stop" data-co="' + f.company + '"') : '') + b('edit', 'edit', 'Edit this truck', 'data-t="truck" data-id="' + t.id + '"') +
    (has ? b('ecat-clear', 'trash', 'Clear the parts list', 'data-id="' + t.id + '"') : '') + '</div>';
}

// ---------- Today: the pull, the big number, the next stop, and what is due ----------
function orbitToday() {
  const day = stopsOn(today()), next = day.find((s) => !s.f.status), left = day.filter((s) => !s.f.status).length, fu = followUps(), due = fu.filter((x) => x.late >= 0), all = oFuItems(), pulls = all.fu.length + all.qs.length + all.ml.length;
  const oq = oQuotesOpen(), waiting = oq.filter((q) => q.f.date && oAgo(q.f.date) >= 3).sort((a, b) => String(a.f.date).localeCompare(String(b.f.date)));
  const big = day.length ? [left, left === 1 ? 'stop' : 'stops'] : [due.length, due.length === 1 ? 'call due' : 'calls due'];
  const pull = '<button class="o-pull" data-a="orbit-follow">' + ic('next') + (pulls ? 'Pull down for ' + pulls + ' follow-up' + (pulls === 1 ? '' : 's') : 'Pull down for the follow-ups') + '</button>';
  const hero = '<div class="o-hero"><div class="o-big"><span class="o-date">' + esc(dayLabel(today())) + '</span><span class="o-num"><b>' + big[0] + '</b><span>' + big[1] + '</span></span></div>' +
    '<div class="o-tiles"><button data-a="orbit-follow"><b class="bad">' + due.length + '</b><span>calls due</span></button><button data-a="go" data-tab="quotes"><b class="warn">' + oq.length + '</b><span>quotes out</span></button></div></div>';
  let card;
  if (next) {
    const c = next.f.company && DB.get(next.f.company), addr = c ? addrOf(c) : '', dest = [next.f.name, addr].filter(Boolean).join(', '), trk = next.f.company ? DB.all('truck').find((x) => x.f.company === next.f.company) : null, owed = c && typeof coresOwed === 'function' ? coresOwed(c.id) : [];
    const sub = [trk && trk.f.unit ? 'Unit ' + trk.f.unit : '', trk ? [trk.f.make, trk.f.model].filter(Boolean).join(' ') : '', next.f.note || (trk ? '' : addr), owed.length ? 'pick up ' + owed.length + (owed.length === 1 ? ' core' : ' cores') : ''].filter(Boolean).join(' · ');
    card = '<section class="o-card o-next"><div class="o-top"><span class="o-label grow">Next stop · ' + (day.indexOf(next) + 1) + ' of ' + day.length + '</span>' + (next.f.time ? '<span class="o-time">' + esc(next.f.time) + '</span>' : '') + '</div>' +
      '<button class="o-where" data-a="open" data-t="company" data-id="' + esc(next.f.company || '') + '"><b>' + esc(next.f.name || 'Stop') + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</button>' +
      '<div class="o-btns">' + ext(mapsUrl(dest), ic('nav') + 'Go', 'btn go') + '<button class="btn" data-a="stop-done" data-id="' + next.id + '">Delivered</button><button class="btn" data-a="orbit-skip" data-id="' + next.id + '">Skip</button></div></section>';
  } else card = '<section class="o-card o-next"><div class="o-top"><span class="o-label grow">' + (day.length ? 'Route done · ' + day.filter((s) => s.f.status === 'done').length + ' of ' + day.length + ' delivered' : 'No stops today') + '</span></div><span class="o-sub">' + (day.length ? 'Nothing left on today\'s route.' : 'Add the deliveries you are making and the app puts them in the shortest order.') + '</span><div class="o-btns"><button class="btn go" data-a="new" data-k="stop">' + ic('plus') + 'Add a stop</button><button class="btn" data-a="go" data-tab="stops">See the day</button></div></section>';
  const rows = due.slice(0, 2).map(({ r, late }) => '<button class="o-line" data-a="log-edit" data-id="' + r.id + '">' + oDot('bad') + '<span class="grow"><b>' + esc(String(r.f.text || r.f.type || 'Follow up').split('\n')[0]) + '</b><span>' + esc([coName(r.f.company), r.f.type].filter(Boolean).join(' · ')) + '</span></span><span class="o-r bad">' + (late > 0 ? late + 'd late' : 'due') + '</span></button>')
    .concat(waiting.slice(0, 1).map((q) => '<button class="o-line" data-a="open" data-t="quote" data-id="' + q.id + '">' + oDot('warn') + '<span class="grow"><b>' + esc(q.f.title || 'Quote') + '</b><span>' + esc(coName(q.f.company)) + ' · sent ' + oAgo(q.f.date) + ' days ago</span></span><span class="o-r o-amt">' + money(q.f.total) + '</span></button>'));
  const ix = partIndex(), inStock = new Set(); for (const q of oq) for (const l of q.f.lines || []) { const p = ix.byPn.get(normPn(l.pn)); if (p && p.f.bzId && num(p.f.bzOn) > 0) inStock.add(p.id); }
  if (inStock.size) rows.push('<button class="o-line" data-a="go" data-tab="quotes">' + oDot('ok') + '<span class="grow"><b>' + inStock.size + ' quoted part' + (inStock.size === 1 ? '' : 's') + ' in stock</b><span>Blaze · on open quotes</span></span></button>');
  return pull + '<div class="o-today">' + hero + card + (rows.length ? '<div class="o-lines">' + rows.join('') + '</div>' : '') + '</div>';
}
// the four quick ones around the + on Today, and the hint, while Today is at its top
function orbitDock() {
  let box = document.getElementById('orbit-dock'); const m = document.getElementById('main'), sh = document.getElementById('sheet');
  const want = orbitOn() && S.tab === 'today' && !S.sel && !S.q && !S.searching && !wheelIsOpen() && !PET && !(m && m.scrollTop > 40) && !(sh && !sh.hidden), c = want && hubAt();
  if (!c) { if (box) box.hidden = true; return; }
  if (!box) { box = document.createElement('div'); box.id = 'orbit-dock'; document.body.appendChild(box); }
  const s = oScale(), q = [['new', 'quote', 'New quote', 'data-k="quote"'], ['new', 'log', 'Log a call or visit', 'data-k="log"'], ['jump-go', 'truck', 'Trucks', 'data-v="tool:fleetpage"'], ['go', 'part', 'Parts', 'data-tab="parts"']];
  const html = '<svg aria-hidden="true" width="' + window.innerWidth + '" height="' + window.innerHeight + '"><circle cx="' + c.x + '" cy="' + c.y + '" r="' + 100 * s + '" class="d1"></circle><circle cx="' + c.x + '" cy="' + c.y + '" r="' + 172 * s + '" class="d2"></circle></svg>' +
    '<span class="o-dhint" style="top:' + Math.round(c.y - 66) + 'px">Hold + and slide around for every part of the app</span>' +
    q.map(([a, icon, label, extra], i) => { const p = polarAt(c, 100 * s, 195 + i * 25); return '<button class="wquick" data-a="' + a + '" ' + extra + ' aria-label="' + esc(label) + '" title="' + esc(label) + '" style="left:' + Math.round(p.x) + 'px;top:' + Math.round(p.y) + 'px">' + ic(icon) + '</button>'; }).join('');
  if (box.innerHTML !== html) box.innerHTML = html; box.hidden = false;
}

// ---------- the follow-ups, pulled down from Today ----------
function oFuItems() {
  const raw = followUps(), fu = raw.map(({ r, late }) => ({ k: 'call', id: r.id, co: r.f.company || '', title: String(r.f.text || r.f.type || 'Follow up').split('\n')[0], sub: [r.f.type, String(r.f.text || '').split('\n').slice(1).join(' ')].filter(Boolean).join(' · '), when: late > 0 ? late + 'd late' : late === 0 ? 'today' : relDay(r.f.followUp), tone: late >= 0 ? 'bad' : 'steel', late }));
  const busy = new Set(raw.map(({ r }) => r.f.company).filter(Boolean));
  const qs = oQuotesOpen().filter((q) => q.f.date && oAgo(q.f.date) >= 4 && !busy.has(q.f.company)).map((q) => ({ k: 'quote', id: q.id, co: q.f.company || '', title: (q.f.title || 'Quote') + ' · ' + money(q.f.total), sub: 'Sent ' + oAgo(q.f.date) + ' days ago, no answer yet', when: niceDate(String(q.f.date).slice(0, 10)), tone: 'warn' }));
  const ml = typeof MAIL_ST !== 'undefined' ? MAIL_ST.wait.map((w, i) => { let d = ''; try { const x = new Date(w.date); if (!isNaN(x)) d = niceDate(x.toISOString().slice(0, 10)); } catch (_) {} return { k: 'mail', id: String(i), co: '', title: 'Email: ' + (typeof mailLabel === 'function' ? mailLabel(w.name) : w.name), sub: 'Waiting in your email to bring in', when: d, tone: 'steel' }; }) : [];
  return { fu, qs, ml };
}
function orbitFollow() {
  const { fu, qs, ml } = oFuItems(), all = fu.concat(qs, ml), want = S.f.ofu || 'all', items = want === 'call' ? fu : want === 'quote' ? qs : want === 'mail' ? ml : all;
  const groups = new Map(); for (const it of items) { const k = it.k === 'mail' ? '~mail' : it.co || '~none'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it); }
  const open = S.f.ofuOpen || [], sel = S.f.ofuCo && DB.get(S.f.ofuCo) ? S.f.ofuCo : [...groups.keys()].find((k) => k[0] !== '~') || '';
  const card = (it) => { const body = oDot(it.tone) + '<span class="grow"><b>' + esc(it.title) + '</b>' + (it.sub ? '<span>' + esc(it.sub) + '</span>' : '') + '</span><span class="o-r' + (it.tone === 'bad' ? ' bad' : '') + '">' + esc(it.when) + '</span>';
    return it.k === 'call' ? '<div class="o-swipe" data-fu="' + it.id + '"><span class="o-done">' + ic('check') + 'Done</span><button class="o-fucard" data-a="log-edit" data-id="' + it.id + '">' + body + '</button></div>'
      : '<button class="o-fucard" ' + (it.k === 'quote' ? 'data-a="open" data-t="quote" data-id="' + it.id + '"' : 'data-a="mail-review"') + '>' + body + '</button>'; };
  const chip = (v, label, n) => '<button class="o-chip' + (want === v ? ' on' : '') + '" data-a="orbit-fu-f" data-v="' + v + '">' + label + ' ' + n + '</button>';
  const selName = sel ? coName(sel) : '';
  return '<div class="o-fu"><div class="o-fuhead"><h1>Follow-ups</h1><span class="o-cnt">' + all.length + '</span><button class="o-back" data-a="go" data-tab="today">Back to Today</button></div>' +
    '<div class="o-chips">' + chip('all', 'All', all.length) + chip('call', 'Calls', fu.length) + chip('quote', 'Quotes', qs.length) + chip('mail', 'Mail', ml.length) + '</div>' +
    '<div class="o-fulist">' + (items.length ? [...groups].map(([k, list]) => { const name = k === '~mail' ? 'Email' : k === '~none' ? 'No customer' : coName(k), more = !open.includes(k) && list.length > 2;
      return '<button class="o-fugh' + (k === sel ? ' sel' : '') + '" ' + (k[0] === '~' ? 'tabindex="-1"' : 'data-a="orbit-fu-co" data-co="' + esc(k) + '"') + '><b>' + esc(name) + '</b><span>' + list.length + '</span></button>' + (more ? list.slice(0, 2) : list).map(card).join('') +
        (more ? '<button class="o-more" data-a="orbit-fu-more" data-co="' + esc(k) + '">' + (list.length - 2) + ' more from ' + esc(name) + '</button>' : ''); }).join('') +
      (items.some((x) => x.k === 'call') ? '<span class="o-swhint">' + ic('back') + 'Swipe a card left when it\'s done</span>' : '')
      : '<div class="o-empty">Nothing waiting here. Set a follow-up when you log a visit or call.</div>') + '</div>' +
    '<div class="o-log">' + (sel ? '<span class="o-logfor">Log for ' + esc(selName) + '</span><div class="o-chips wrap"><button class="o-qchip" data-a="orbit-log" data-v="Called" data-co="' + esc(sel) + '">Called</button><button class="o-qchip" data-a="orbit-log" data-v="Left a message" data-co="' + esc(sel) + '">Left a message</button><button class="o-qchip" data-a="orbit-log" data-v="snooze" data-co="' + esc(sel) + '">Snooze a week</button></div>' +
      '<label class="o-write"><input id="o-logtext" placeholder="Write what happened" aria-label="Write what happened for ' + esc(selName) + '" autocomplete="off"><button data-a="orbit-log" data-v="text" data-co="' + esc(sel) + '" aria-label="Save to the log">' + ic('next') + '</button></label>'
      : '<button class="btn go" data-a="new" data-k="log">' + ic('plus') + 'Log a visit or call</button>') + '</div></div>';
}

// ---------- search at your thumb: for a part number, who bought it, its crosses and the answer, right above the box ----------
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

let _orbitRaf = 0;
function orbitSync() {
  if (_orbitRaf || typeof requestAnimationFrame !== 'function') return;
  _orbitRaf = requestAnimationFrame(() => { _orbitRaf = 0; const on = orbitOn(), b = document.body; b.classList.toggle('orbit', on); b.classList.toggle('o-search', on && !S.sel && !!(S.searching || S.q));
    b.classList.toggle('o-pulled', on && S.tab === 'follow' && !!S.f.pulled && !S.sel && !S.q && !S.searching); b.classList.toggle('o-truck', on && !!S.sel && S.sel.t === 'truck'); orbitDock(); });
}

Object.assign(ACT, {
  'wheel-close': () => wheelClose(),
  'orbit-follow': () => { go('follow'); S.f.pulled = true; render(); const m = document.getElementById('main'); if (m) { m.classList.remove('drop-in'); void m.offsetWidth; m.classList.add('drop-in'); } },
  'orbit-set': (el) => { setSetting({ orbit: el.dataset.v }); wheelClose(); render(); toast(el.dataset.v === 'off' ? 'Classic tabs on the phone' : 'Thumb wheel on the phone: tap + to add, hold it for every part of the app'); },
  'orbit-fix': () => { go('knowledge'); if (ACT['fix-open']) ACT['fix-open'](); },
  'orbit-site': (el) => {
    const v = el.dataset.v, web = { cummins: 'https://parts.cummins.com/', trp: 'https://www.trpparts.com/', fleetguard: 'https://www.fleetguard.com/', automann: 'https://www.automann.com/', sis: 'https://sis2.cat.com/', ecat: 'https://ecat.lob.paccar.net/' };
    if (v === 'ecat' && HOST && HOST.pc && typeof ecatHome === 'function') { HOST.pc.load(ecatHome()); HOST.pc.show(true); return; }
    if (v === 'sis' && HOST && HOST.sis) { HOST.sis.load(web.sis); HOST.sis.show(true); return; }
    if ((v === 'fleetguard' || v === 'automann') && HOST && HOST.site) { HOST.site.load(web[v]); HOST.site.show(true); return; }
    const a = document.createElement('a'); a.href = web[v]; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  },
  'orbit-skip': (el) => { const s = DB.get(el.dataset.id); if (!s) return; const day = stopsOn(s.f.date), last = Math.max(0, ...day.map((x) => num(x.f.order))); DB.put('stop', s.id, { order: last + 1 }); render(); toast('Moved to the end of the day'); },
  'orbit-fu-f': (el) => { S.f.ofu = el.dataset.v; renderMain(); },
  'orbit-fu-co': (el) => { S.f.ofuCo = el.dataset.co; renderMain(); },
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
  'orbit-find': (el) => { if (el.closest && el.closest('#sheet')) closeSheet(); O_FIND.add(el.dataset.id); renderDetail(); const i = $('bq'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } },
  'orbit-find-x': (el) => { O_FIND.delete(el.dataset.id); S.f.bq = ''; S.limit = 120; renderDetail(); },
  'orbit-more': (el) => { const t = DB.get(el.dataset.id); if (t) sheet(titleOf(t), orbitTruckMore(t), {}); },
});
// a row in the More sheet closes the sheet first
for (const k of ['ecat-vin', 'esn-add', 'vin-read', 'ecat-get', 'ecat-add', 'ecat-text', 'ecat-clear']) { const fn = ACT[k]; if (fn) ACT[k] = function (el) { if (el && el.closest && el.closest('#sheet') && SHEET && !SHEET.onSave) closeSheet(); return fn.apply(this, arguments); }; }

// ---------- touch: the +, the wheel, a held part, the dial, a follow-up swiped away ----------
let O_GRAB = false;   // a finger is on the dial or swiping a card
const orbitBusy = () => !!(PET || wheelIsOpen() || O_GRAB);
function wireOrbit() {
  if (typeof document === 'undefined') return;
  let hubT = 0, petT = 0, held = false, eatUntil = 0, down = null, dial = null, sw = null; const eat = () => { eatUntil = Date.now() + 450; };   // the click the browser sends after a hold or a slide, not a new tap
  const partAt = (t) => { const el = t.closest && t.closest('[data-a="open"][data-t="part"], [data-a="bopen"][data-pn]'); if (!el || t.closest('#sheet, #wheel, #petals')) return null; const id = el.dataset.a === 'open' ? el.dataset.id : '', p = id ? DB.get(id) : null, pn = p ? p.f.pn : el.dataset.pn; if (!pn) return null; return { pn, id: p ? p.id : (partIndex().byPn.get(normPn(pn)) || {}).id || '', truck: el.dataset.a === 'bopen' ? el.dataset.id : '' }; };
  document.addEventListener('pointerdown', (e) => {
    held = false; eatUntil = 0; if (!orbitOn()) return; const t = e.target; down = { x: e.clientX, y: e.clientY };
    if (t.closest && t.closest('#orbit-hub')) { clearTimeout(hubT); hubT = setTimeout(() => { hubT = 0; held = true; wheelOpen(true); }, 320); return; }
    const d = t.closest && t.closest('.o-dial'); if (d) { const names = oSystems(DB.get(d.dataset.truck) || { f: {} }).map((x) => x.name), on = d.querySelector('.o-dl.on'); dial = { names, i0: Math.max(0, names.indexOf(on ? on.dataset.osys : '')), y0: e.clientY, i: -1, drag: false }; return; }
    const s = t.closest && t.closest('.o-swipe'); if (s && e.pointerType !== 'mouse') sw = { el: s, x0: e.clientX, y0: e.clientY, live: false, dx: 0 };
    if (e.pointerType === 'mouse' || S.selMode) return; const info = partAt(t); if (!info) return;
    clearTimeout(petT); petT = setTimeout(() => { petT = 0; held = true; petalsOpen(info, down ? down.x : e.clientX, down ? down.y : e.clientY); }, 440);
  }, true);
  document.addEventListener('pointermove', (e) => {
    const far = down ? Math.hypot(e.clientX - down.x, e.clientY - down.y) : 0;
    if (hubT && far > 10) { clearTimeout(hubT); hubT = 0; } if (petT && far > 8) { clearTimeout(petT); petT = 0; }
    if (dial) { const dy = e.clientY - dial.y0; if (Math.abs(dy) > 8) dial.drag = true; if (dial.drag) { const k = Math.max(0, Math.min(dial.names.length - 1, dial.i0 - Math.round(dy / 36))); if (k !== dial.i) { dial.i = k; oDialPick(dial.names[k], false); buzzOrbit(5); } } return; }
    if (sw) { const dx = e.clientX - sw.x0, dy = e.clientY - sw.y0; if (!sw.live) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } if (Math.abs(dx) < 14) return; sw.live = true; sw.el.classList.add('live'); clearTimeout(petT); petT = 0; } sw.dx = Math.max(-140, Math.min(0, dx)); const c = sw.el.querySelector('.o-fucard'); if (c) c.style.transform = 'translateX(' + sw.dx + 'px)'; sw.el.classList.toggle('go', sw.dx < -84); return; }
    if (PET && down) { if (Math.hypot(e.clientX - PET.x0, e.clientY - PET.y0) > 14) PET.moved = true; petalHot(e.clientX, e.clientY); return; }
    if (wheelIsOpen() && WHEEL.held) {
      if (far > 14) WHEEL.moved = true;
      const el = document.elementFromPoint(e.clientX, e.clientY), hit = el && el.closest && el.closest('#wheel [data-hit]');
      for (const b of document.querySelectorAll('#wheel .hot')) if (b !== hit) b.classList.remove('hot');
      if (hit && hit.dataset.hit === 'g') wheelGroup(+hit.dataset.wg); else if (hit && !hit.classList.contains('hot')) { hit.classList.add('hot'); buzzOrbit(5); }
      WHEEL.hot = hit && hit.dataset.hit !== 'g' ? hit : null;
    }
  }, true);
  const up = (e) => {
    clearTimeout(hubT); hubT = 0; clearTimeout(petT); petT = 0; if (held) { held = false; eat(); }
    if (dial) { const d = dial; dial = null; if (!d.drag) { const b = e.target.closest && e.target.closest('[data-osys]'); if (b) oDialPick(b.dataset.osys); } eat(); down = null; return; }
    if (sw) { const s = sw; sw = null; const c = s.el.querySelector('.o-fucard'); if (s.live) { eat(); if (s.dx < -84 && ACT['fu-done']) ACT['fu-done']({ dataset: { id: s.el.dataset.fu } }); else { if (c) c.style.transform = ''; setTimeout(() => s.el.classList.remove('live', 'go'), 160); } } }
    if (PET && down) { if (PET.hot != null) petalRun(PET.hot); else if (PET.moved) petalsClose(); down = null; return; }
    if (wheelIsOpen() && WHEEL.held) { WHEEL.held = false; const hot = WHEEL.hot; if (hot) { const fn = ACT[hot.dataset.a]; wheelClose(); eat(); if (fn) fn(hot); } else if (WHEEL.moved) wheelClose(); }
    down = null;
  };
  document.addEventListener('pointerup', up, true);
  // once the petals or the wheel are up, or the dial or a card has the finger, the page must not scroll under it (a scroll would end the touch)
  document.addEventListener('touchmove', (e) => { O_GRAB = !!(dial || (sw && sw.live)); if (e.cancelable && orbitBusy()) e.preventDefault(); }, { passive: false, capture: true });
  document.addEventListener('touchend', () => setTimeout(() => { O_GRAB = false; }, 0), true);
  document.addEventListener('pointercancel', () => { clearTimeout(hubT); clearTimeout(petT); hubT = petT = 0; dial = null; if (sw) { const c = sw.el.querySelector('.o-fucard'); if (c) c.style.transform = ''; sw.el.classList.remove('live', 'go'); sw = null; } down = null; }, true);
  // the tap that ends a hold or a slide is not a tap; a tap on a petal runs it; a tap outside closes the wheel or the petals
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (e.isTrusted && eatUntil && Date.now() < eatUntil) { eatUntil = 0; e.stopPropagation(); e.preventDefault(); return; }
    if (PET) { const b = t.closest && t.closest('#petals .petal'); e.stopPropagation(); e.preventDefault(); if (b) petalRun(+b.dataset.pi); else if (!(t.closest && t.closest('.pet-card'))) petalsClose(); return; }
    if (wheelIsOpen()) { const g = t.closest && t.closest('#wheel [data-wg]'); if (g) { e.stopPropagation(); wheelGroup(+g.dataset.wg); return; } if (t.closest && t.closest('#wheel [data-a]')) { setTimeout(wheelClose, 0); return; } if (!(t.closest && t.closest('#wheel .wheel-card'))) { e.stopPropagation(); wheelClose(); } }
    const d = t.closest && t.closest('.o-dial [data-osys]'); if (d) { e.stopPropagation(); oDialPick(d.dataset.osys); }
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (PET) petalsClose(); if (wheelIsOpen()) wheelClose(); } if (e.key === 'Enter' && e.target && e.target.id === 'o-logtext') { const b = document.querySelector('[data-a="orbit-log"][data-v="text"]'); if (b) b.click(); } });
  // a held part never also opens the old press-and-hold menu
  if (typeof quickMenu === 'function') { const qm = quickMenu; quickMenu = function (t) { if (PET || (orbitOn() && t === 'part')) return !!PET; return qm.apply(this, arguments); }; }
  new MutationObserver(orbitSync).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('scroll', () => orbitDock(), true);
  window.addEventListener('resize', () => { if (wheelIsOpen()) wheelClose(); if (PET) petalsClose(); orbitSync(); });
  orbitSync();
}

// ---------- the screens, on the phone with the wheel on ----------
{
  const todayOf = SCREENS.today;
  SCREENS.today = () => { if (!orbitOn()) return todayOf(); const keep = ticketHtml; ticketHtml = () => ''; let rest = ''; try { rest = todayOf(); } finally { ticketHtml = keep; } return orbitToday() + '<div class="o-rest">' + rest + '</div>'; };
  const followOf = SCREENS.follow;
  SCREENS.follow = () => (orbitOn() ? orbitFollow() : followOf());
  const openOf = openRec; openRec = function () { if (orbitOn()) S.searching = false; return openOf.apply(this, arguments); };
  const goOf = go; go = function () { if (S.f) S.f.pulled = false; return goOf.apply(this, arguments); };
  const brOf = buildRows; buildRows = function (t) { return orbitOn() && (t.f.build || []).some((b) => b.sys) && !(S.f.bq || '').trim() ? orbitBuild(t) : brOf.apply(this, arguments); };
  const truckOf = DETAIL.truck;
  DETAIL.truck = (t) => { if (!orbitOn()) return truckOf(t); const f = t.f, c = f.company && DB.get(f.company), line = [f.year, f.make, f.model].filter(Boolean).join(' ');
    return '<div class="o-thead"><div class="o-top"><b class="o-vin">' + esc(vin8(f.vin) || titleOf(t)) + '</b>' + (f.unit ? '<span class="o-unit">Unit ' + esc(f.unit) + '</span>' : '') + '</div>' +
      (c ? '<button class="o-co" data-a="open" data-t="company" data-id="' + c.id + '">' + esc(c.f.name) + '</button>' : '') + ((line || f.engine || f.esn) ? '<span class="o-spec">' + esc([line, f.engine, f.esn ? 'ESN ' + f.esn : ''].filter(Boolean).join(' · ')) + '</span>' : '') + '</div>' +
      '<div class="o-tact">' + (c ? '<button class="btn go" data-a="new" data-k="quote" data-co="' + c.id + '">' + ic('quote') + 'Quote</button><button class="btn" data-a="new" data-k="log" data-co="' + c.id + '">' + ic('log') + 'Log</button>' : '<button class="btn go" data-a="new" data-k="quote">' + ic('quote') + 'Quote</button><button class="btn" data-a="new" data-k="log">' + ic('log') + 'Log</button>') + '<button class="btn" data-a="orbit-more" data-id="' + t.id + '">More</button></div>' +
      '<details class="o-details"><summary>Truck details</summary>' + truckOf(t) + '</details>'; };
  const pi = SECTIONS.truck.findIndex((fn) => String(fn).includes('Parts on this truck'));
  if (pi >= 0) { const partsOf = SECTIONS.truck[pi]; SECTIONS.truck[pi] = (t) => (orbitOn() && (t.f.build || []).some((b) => b.sys) ? orbitPartsSec(t) : partsOf(t)); }
  const searchOf = screenSearch;
  screenSearch = function () { const base = searchOf.apply(this, arguments); return orbitOn() ? (RECENT_Q.length ? '<div class="o-recent"><span>Recent</span>' + recentQHtml() + '</div>' : '') + base + orbitAnswer(S.q) : base; };
}
