// ===== sites.js — parts sites read in a window of the app's own: Automann (signed in with the Automann login from the Logins page:
// its number for a part, your price and what is in stock) and Fleetguard's own search (the Fleetguard number for a filter).
// Only when you press the button, one page at a time; the window only opens those two sites' https pages. =====

let SITE = { busy: '', step: '', stop: false, trace: [] };
const siteNote = (m) => { SITE.trace.push(new Date().toTimeString().slice(0, 8) + '  ' + String(m).slice(0, 300)); if (SITE.trace.length > 60) SITE.trace.shift(); };
async function siteEval1(js) { const r = await pcWithin(HOST.site.eval(js), 20000); const a = (Array.isArray(r) ? r : [r]).filter((x) => x != null); return a.length ? a[0] : null; }
async function siteIn(fn, args) { const r = await siteEval1('(() => { ' + PCX_SET + ' return (' + fn.toString() + ')(' + (args || []).map((a) => JSON.stringify(a)).join(',') + '); })()'); try { return typeof r === 'string' && /^[[{]/.test(r) ? JSON.parse(r) : r; } catch (_) { return r; } }
const siteNap = (ms) => new Promise((r) => setTimeout(r, ms));
// load a page and wait until it has finished, at most a minute
async function siteGo(url, say) {
  await HOST.site.load(url); const t0 = Date.now(); let info = {};
  while (Date.now() - t0 < 60000) { if (SITE.stop) throw new Error('Stopped.'); await siteNap(1200); info = (await pcWithin(HOST.site.info(), 15000)) || {}; if (!info.loading && info.url) break; }
  await siteNap(1200); let where = ''; try { const u = new URL(info.url || ''); where = u.hostname + u.pathname; } catch (_) {} siteNote('Opened ' + where); return info;
}
const siteBusyElse = () => (typeof ECAT_BUSY !== 'undefined' && ECAT_BUSY) || (typeof ENG_BUSY !== 'undefined' && ENG_BUSY.size) || (typeof PCRUN !== 'undefined' && PCRUN.on) || (typeof _pcRunning !== 'undefined' && _pcRunning);

// ---------- Automann ----------
function automannLogin() { const l = DB.all('login').find((x) => /automann/i.test(x.f.name || '') && x.f.username && x.f.password); return l ? { user: String(l.f.username), pass: String(l.f.password), from: l.f.name } : null; }
const AM_HOME = 'https://www.automann.com/', AM_LOGIN = 'https://www.automann.com/customer/account/login/';
const amSearchUrl = (pn) => 'https://www.automann.com/catalogsearch/result/?q=' + encodeURIComponent(String(pn).trim());
// the steps that run in Automann's pages; each does nothing off automann.com
const AMX = {
  STATE: function () { if (location.protocol !== 'https:' || !/(^|\.)automann\.com$/i.test(location.hostname)) return null; const t = document.body ? document.body.innerText : '';
    return JSON.stringify({ path: location.pathname, login: [...document.querySelectorAll('input[type=password]')].some(vis), signedIn: !!document.querySelector('a[href*="customer/account/logout"]') || /\b(sign|log) ?out\b/i.test(t.slice(0, 3000)), err: ((document.querySelector('.message-error, .messages .error') || {}).innerText || '').trim().slice(0, 200) }); },
  LOGIN: function (user, pass) { if (location.protocol !== 'https:' || !/(^|\.)automann\.com$/i.test(location.hostname)) return false; const pw = [...document.querySelectorAll('input[type=password]')].find(vis); if (!pw) return false; const form = pw.form || document;
    const un = form.querySelector('#email, input[name="login[username]"], input[type=email], input[name*=user i], input[name*=email i]'); if (un) setv(un, user); setv(pw, pass);
    const go = form.querySelector('#send2, button[type=submit], input[type=submit]') || [...form.querySelectorAll('button, a, [role=button]')].filter(vis).find((b) => /^(sign in|log ?in|submit)$/i.test((b.innerText || b.value || '').trim()));
    setTimeout(() => { if (go) go.click(); else if (pw.form) { if (pw.form.requestSubmit) pw.form.requestSubmit(); else pw.form.submit(); } }, 300); return true; },
  LIST: function () { if (location.protocol !== 'https:' || !/(^|\.)automann\.com$/i.test(location.hostname)) return null; const items = [...document.querySelectorAll('.product-item, li.item.product, .products-grid .item, .product-items > li')];
    const skuRe = /(?:sku|part\s*(?:#|no\.?|number)|item\s*(?:#|no\.?)|automann\s*(?:#|no\.?))\s*[:#]?\s*([A-Z0-9][A-Z0-9.\-\/]{2,})/i;
    const out = items.slice(0, 12).map((it) => { const a = it.querySelector('a.product-item-link') || it.querySelector('.product-item-name a, .product.name a') || it.querySelector('a[href$=".html"]'); const t = (it.innerText || '').replace(/\s+/g, ' ').trim(); const se = it.querySelector('[data-sku], .sku, .product-sku, .product-item-sku'); const pr = it.querySelector('[data-price-amount]');
      return { url: a ? a.href : '', name: a ? (a.innerText || a.textContent || '').replace(/\s+/g, ' ').trim() : '', sku: ((se && (se.getAttribute('data-sku') || se.textContent)) || (skuRe.exec(t) || [])[1] || '').replace(/\s+/g, ' ').trim().replace(/^sku\s*[:#]?\s*/i, ''), price: pr ? pr.getAttribute('data-price-amount') : ((/\$\s?([\d,]+\.\d{2})/.exec(t) || [])[1] || ''), text: t.slice(0, 240) }; }).filter((x) => x.url);
    const body = document.body ? document.body.innerText : ''; return JSON.stringify({ path: location.pathname + location.search, title: document.title, n: items.length, items: out, none: /no results|did not match|returned no results|we can't find products/i.test(body), page: body.replace(/\s+/g, ' ').slice(0, 300), classes: [...new Set([...document.querySelectorAll('[class*=product]')].slice(0, 200).map((e) => String(e.className).split(/\s+/)[0]))].slice(0, 20).join(' ') }); },
  PRODUCT: function (re) { if (location.protocol !== 'https:' || !/(^|\.)automann\.com$/i.test(location.hostname)) return null; const T = (s) => { const e = document.querySelector(s); return e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }; const body = document.body ? document.body.innerText : '';
    const sku = T('.product.attribute.sku .value') || T('[itemprop=sku]') || ((/(?:sku|part\s*(?:#|no\.?|number)|item\s*(?:#|no\.?))\s*[:#]?\s*([A-Z0-9][A-Z0-9.\-\/]{2,})/i.exec(body) || [])[1] || '');
    const prE = document.querySelector('.product-info-main [data-price-type=finalPrice][data-price-amount], .product-info-main [data-price-amount], .price-box [data-price-amount]');
    const price = prE ? prE.getAttribute('data-price-amount') : ((/(?:your price|net price|price)\s*:?\s*\$\s?([\d,]+\.\d{2})/i.exec(body) || /\$\s?([\d,]+\.\d{2})/.exec(body) || [])[1] || '');
    const se = document.querySelector('.product-info-main .stock, .stock.available, .stock.unavailable, [class*=availability], [class*=inventory], [class*=stock-status]'); let stock = se ? (se.innerText || se.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120) : '';
    if (!stock) { const m = /(in stock|out of stock|\d+\s+(?:available|in stock|on hand)|(?:qty|quantity)\s+available\s*:?\s*\d+|available\s*:?\s*\d+|backorder(?:ed)?|special order|call for availability)/i.exec(body); stock = m ? m[0] : ''; }
    const wh = []; for (const tb of document.querySelectorAll('table')) { const head = (tb.innerText || '').slice(0, 300); if (!/warehouse|branch|location|whse|distribution|\bdc\b|available|on hand|qty/i.test(head)) continue; for (const r of tb.querySelectorAll('tr')) { const t = (r.innerText || '').replace(/\s+/g, ' ').trim(); if (t && t.length < 120 && /\d/.test(t)) wh.push(t); } }
    const xr = []; for (const h of document.querySelectorAll('h2, h3, h4, strong, th, .data.item.title, [role=tab]')) { if (/cross|interchange|oem|replaces|competitor/i.test(h.innerText || '')) { const box = h.closest('section, .data.item.content, table, div') || h.parentElement; const t = (box && box.innerText || '').replace(/\s+/g, ' ').trim(); if (t) xr.push(t.slice(0, 300)); } }
    return JSON.stringify({ path: location.pathname, sku: sku.replace(/^sku\s*[:#]?\s*/i, ''), name: T('h1.page-title') || T('h1'), price, stock, wh: wh.slice(0, 12), xr: xr.slice(0, 3), named: new RegExp(re, 'i').test(body), login: [...document.querySelectorAll('input[type=password]')].some(vis), page: body.replace(/\s+/g, ' ').slice(0, 300) }); },
};
async function automannFetch(pn, say) {
  const s = HOST.site, creds = automannLogin(); let shown = false, typed = false;
  const show = (m) => { if (!shown) { s.show(true); shown = true; } say(m); siteNote('Window shown: ' + m); };
  siteNote('Automann for ' + pn + (creds ? ', with the ' + creds.from + ' login' : ', no Automann login saved'));
  try {
    // 1. signed in: the login from the Logins page is typed in once; if it is turned away the window opens for you
    for (let i = 0; i < 4; i++) {
      await siteGo(i ? AM_LOGIN : amSearchUrl(pn), say); const st = (await siteIn(AMX.STATE)) || {}; siteNote('Page ' + (st.path || '?') + (st.signedIn ? ', signed in' : '') + (st.login ? ', asks to sign in' : '') + (st.err ? ', says: ' + st.err : ''));
      if (st.signedIn) break;
      if (!creds) { if (st.login || i) { show('Sign in to Automann in the window that opened. A login named Automann on the Logins page lets the app sign in by itself.'); break; } i = 0; await siteGo(AM_LOGIN, say); const s2 = (await siteIn(AMX.STATE)) || {}; if (s2.login) show('Sign in to Automann in the window that opened. A login named Automann on the Logins page lets the app sign in by itself.'); break; }
      if (!st.login) continue;                    // the login page comes next time round
      if (typed) { show('Automann did not take the ' + creds.from + ' login' + (st.err ? ' (' + st.err + ')' : '') + '. Sign in in the window that opened, and check that login on the Logins page.'); break; }
      typed = true; say('Signing in to Automann with the ' + creds.from + ' login'); siteNote('Typed the login in'); await siteIn(AMX.LOGIN, [creds.user, creds.pass]); await siteNap(4000);
    }
    if (shown) { const t0 = Date.now(); while (Date.now() - t0 < 5 * 60000) { if (SITE.stop) throw new Error('Stopped.'); await siteNap(2000); const st = (await siteIn(AMX.STATE)) || {}; if (st.signedIn) break; } s.show(false); shown = false; }
    // 2. the search, then each Automann part it lists, up to three
    say('Searching Automann for ' + pn); await siteGo(amSearchUrl(pn), say); let list = (await siteIn(AMX.LIST)) || { items: [] };
    siteNote('Search: ' + list.n + ' results' + (list.none ? ', Automann says none' : '') + (list.n ? '' : '; the page shows: ' + list.page + '; page parts: ' + list.classes));
    const rows = [], re = pnRegex(pn).source;
    for (const it of (list.items || []).slice(0, 3)) { if (SITE.stop) break; say('Opening ' + (it.sku || it.name || 'an Automann part')); let url = ''; try { const u = new URL(it.url); if (/(^|\.)automann\.com$/i.test(u.hostname) && u.protocol === 'https:') url = u.toString(); } catch (_) {} if (!url) continue;
      await siteGo(url, say); const p = (await siteIn(AMX.PRODUCT, [re])) || {}; siteNote('Part page ' + (p.path || '') + ': ' + [p.sku, p.price && '$' + p.price, p.stock].filter(Boolean).join(', ') + (p.named ? ', names ' + pn : '') + (p.sku ? '' : '; it shows: ' + p.page));
      const sku = String(p.sku || it.sku || '').trim().toUpperCase(); if (!sku && !it.name) continue;
      rows.push({ pn: sku || it.name, brand: 'Automann', desc: p.name || it.name, price: num(String(p.price || it.price || '').replace(/,/g, '')), stock: p.stock || '', wh: p.wh || [], sure: !!p.named, why: p.named ? 'its Automann page names ' + pn : 'Automann\'s search lists it for ' + pn, url }); }
    return { rows, note: rows.length ? '' : list.none ? 'Automann has nothing for ' + pn + '.' : 'Automann\'s search showed no parts the app could read.', more: Math.max(0, (list.items || []).length - 3), url: amSearchUrl(pn) };
  } finally { if (shown) { try { s.show(false); } catch (_) {} } }
}

// ---------- Fleetguard's own search ----------
const FGX = {
  SEARCH: function (pn) { if (location.protocol !== 'https:' || !/(^|\.)fleetguard\.com$/i.test(location.hostname)) return 'off';
    const box = [...document.querySelectorAll('input')].filter(vis).find((e) => /^(search|text|)$/i.test(e.getAttribute('type') || '') && /search|part|keyword|query|find/i.test((e.name || '') + ' ' + (e.id || '') + ' ' + (e.placeholder || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.className || '')));
    if (!box) { const t = [...document.querySelectorAll('button, a, [role=button], span, div, label')].filter(vis).find((e) => (/^search$/i.test((e.innerText || '').trim()) || /^search$/i.test((e.getAttribute('aria-label') || '').trim())) && (e.innerText || '').length < 20); if (t) { t.click(); return 'opened'; } return 'nobox'; }
    box.focus(); setv(box, pn); for (const k of ['keydown', 'keypress', 'keyup']) box.dispatchEvent(new KeyboardEvent(k, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
    setTimeout(() => { const f = box.form; if (f) { if (f.requestSubmit) f.requestSubmit(); else f.submit(); return; } const b = [...document.querySelectorAll('button, [role=button], input[type=submit]')].filter(vis).find((x) => /search/i.test((x.innerText || x.value || '') + ' ' + (x.getAttribute('aria-label') || '') + ' ' + (x.className || ''))); if (b) b.click(); }, 500); return 'typed'; },
  LINKS: function () { if (location.protocol !== 'https:' || !/(^|\.)fleetguard\.com$/i.test(location.hostname)) return null; const out = new Map();
    for (const a of document.querySelectorAll('a[href*="/product/"]')) { const m = /\/product\/([A-Za-z0-9-]+)/.exec(a.getAttribute('href') || ''); if (m && !out.has(m[1].toUpperCase())) out.set(m[1].toUpperCase(), (a.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 120)); }
    return JSON.stringify({ path: location.pathname + location.search, links: [...out], page: (document.body ? document.body.innerText : '').replace(/\s+/g, ' ').slice(0, 300), inputs: [...document.querySelectorAll('input')].filter(vis).map((e) => (e.getAttribute('type') || 'text') + ':' + (e.placeholder || e.name || e.id || '')).slice(0, 6).join(', ') }); },
};
async function fleetguardSearch(pn, say) {
  say('Asking Fleetguard\'s own search for ' + pn); await siteGo('https://www.fleetguard.com/', say);
  const before = new Set(((await siteIn(FGX.LINKS)) || { links: [] }).links.map((x) => x[0]));
  let r = await siteIn(FGX.SEARCH, [pn]); if (r === 'opened') { await siteNap(1200); r = await siteIn(FGX.SEARCH, [pn]); } siteNote('Fleetguard search box: ' + r);
  if (r !== 'typed') { const l = (await siteIn(FGX.LINKS)) || {}; siteNote('No search box found; inputs: ' + (l.inputs || 'none')); return []; }
  const t0 = Date.now(); let found = [], last = null;
  while (Date.now() - t0 < 25000) { if (SITE.stop) throw new Error('Stopped.'); await siteNap(1500); const info = (await pcWithin(HOST.site.info(), 15000)) || {}; if (info.loading) continue; last = (await siteIn(FGX.LINKS)) || last; if (!last) continue;
    found = last.links.filter(([k]) => !before.has(k) || /search|result/i.test(last.path)).filter(([k]) => FG_PN.test(normPn(k)) && normPn(k) !== normPn(pn)); if (found.length) { await siteNap(1500); last = (await siteIn(FGX.LINKS)) || last; found = last.links.filter(([k]) => !before.has(k) || /search|result/i.test(last.path)).filter(([k]) => FG_PN.test(normPn(k)) && normPn(k) !== normPn(pn)); break; } }
  siteNote('Fleetguard search: ' + found.length + ' parts' + (last ? ' at ' + last.path + (found.length ? '' : '; it shows: ' + last.page) : ''));
  return found.slice(0, 6).map(([k, name]) => ({ pn: normPn(k), name }));
}

// ---------- on the part page ----------
async function runSite(id, kind) {
  const p = DB.get(id); if (!p || SITE.busy || (typeof CROSS !== 'undefined' && CROSS.id)) return;
  if (!(HOST && HOST.site)) return toast(kind === 'am' ? 'Automann works in the installed phone and PC apps.' : 'Fleetguard\'s search works in the installed phone and PC apps.');
  if (siteBusyElse()) return toast('The app\'s web window is busy with ECAT, SIS or PACCAR. Try again when that finishes.');
  SITE = { busy: id, kind, step: 'Starting', stop: false, trace: [] }; render(); const say = (m) => { SITE.step = m; const e = $('site-step'); if (e) e.textContent = m + '…'; };
  let got = { rows: [], note: '' };
  try {
    if (kind === 'am') got = await automannFetch(p.f.pn, say);
    else { const own = await fleetguardSearch(p.f.pn, say); got = await fleetguardCross(p.f.pn, say, own); }
  } catch (e) { const m = String((e && e.message) || e); got = { rows: [], note: /^Stopped/.test(m) ? 'Stopped.' : 'The check stopped: ' + m }; siteNote('Stopped: ' + m); }
  const trace = SITE.trace.slice(); SITE = { busy: '', step: '', stop: false, trace }; render(); const cur = DB.get(id); if (!cur) return;
  if (kind === 'am') automannReview(cur, got); else crossReview(cur, 'fg', Object.assign(got, { trace }));
}
function automannReview(p, got) {
  const rows = got.rows, money2 = (v) => (v ? money(v) : '');
  sheet('Automann for ' + p.f.pn, (rows.length ? '<div class="muted">Automann parts for ' + esc(p.f.pn) + ', with your price and stock as Automann showed them just now. The ticked ones are added to its cross reference, with the price and stock.' + (got.more ? ' Automann listed ' + got.more + ' more.' : '') + '</div>' : '<div class="banner">' + esc(got.note || 'Nothing found.') + '</div>') +
    '<div class="list">' + rows.map((r, i) => '<label class="row" style="cursor:pointer"><input type="checkbox" name="x' + i + '"' + (r.sure || rows.length === 1 ? ' checked' : '') + ' style="width:20px;height:20px;flex:none"><span class="grow"><div class="t pn">' + esc(r.pn) + '</div><div class="s two">' + esc(r.desc || '') + '</div><div class="s">' + esc([r.stock, r.why].filter(Boolean).join('. ')) + '</div>' + (r.wh && r.wh.length ? '<div class="s">' + esc(r.wh.slice(0, 4).join('; ')) + '</div>' : '') + '</span><span class="r"><div class="num">' + esc(money2(r.price)) + '</div></span></label>').join('') + '</div>' +
    (SITE.trace.length && !rows.length ? '<details><summary class="muted small">What the app saw</summary><pre class="small" style="white-space:pre-wrap;word-break:break-word;user-select:text">' + esc(SITE.trace.join('\n')) + '</pre></details>' : ''),
  rows.length ? { saveLabel: 'Add to the cross', onSave: (v) => {
    const pick = rows.filter((r, i) => v['x' + i] === true); if (!pick.length) { closeSheet(); return; } const cur = DB.get(p.id); if (!cur) return; const at = Date.now();
    const crosses = (cur.f.crosses || []).filter((c) => !pick.some((r) => normPn(r.pn) === normPn(c.pn))).concat(pick.map((r) => ({ pn: r.pn, brand: 'Automann', desc: r.desc || '', price: r.price || 0, stock: r.stock || '', at })));
    const xs = String(cur.f.xref || '').split(/[,;]\s*/).filter(Boolean); for (const r of pick) if (!xs.some((x) => normPn(x) === normPn(r.pn))) xs.push(r.pn);
    DB.put('part', p.id, { crosses, xref: xs.join(', ') }); closeSheet(); render(); toast(pick.length + ' Automann ' + (pick.length === 1 ? 'part' : 'parts') + ' added to ' + p.f.pn); } } : {});
}
Object.assign(ACT, { 'cross-am': (el) => runSite(el.dataset.id, 'am'), 'site-stop': () => { SITE.stop = true; toast('Stopping'); }, 'site-peek': () => { if (HOST && HOST.site) HOST.site.show(true); } });
