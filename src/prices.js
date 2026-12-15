// ===== prices.js — what a part sells for online, and what competitors are advertising =====
// The old app took the first dollar amount printed near the part number on ten search pages. This one:
//  1. reads the price a shop publishes for search engines (structured product data), where the part
//     number, price and condition are stated outright, and only falls back to "a price near the number";
//  2. follows the search result that names the exact part, to read the real product page;
//  3. sets aside used, reman, core and multi-pack listings instead of averaging them in;
//  4. keeps every listing with its link so a number can be checked, and keeps a history per part;
//  5. puts your own last price beside it, everywhere the part shows up.

const PRICE_SITES = [
  ['FinditParts', (pn) => 'https://www.finditparts.com/search?s=' + encodeURIComponent(pn)],
  ['FleetPride', (pn) => 'https://www.fleetpride.com/search?text=' + encodeURIComponent(pn)],
  ['TruckPro', (pn) => 'https://www.truckpro.com/search/' + encodeURIComponent(pn)],
  ['eBay', (pn) => 'https://www.ebay.com/sch/i.html?_nkw=' + encodeURIComponent('"' + pn + '"') + '&LH_ItemCondition=1000&LH_BIN=1'],
  ['Amazon', (pn) => 'https://www.amazon.com/s?k=' + encodeURIComponent('"' + pn + '"')],
  ['RockAuto', (pn) => 'https://www.rockauto.com/en/partsearch/?partnum=' + encodeURIComponent(pn)],
  ['NAPA', (pn) => 'https://www.napaonline.com/en/search?text=' + encodeURIComponent(pn)],
  ['Bing Shopping', (pn, brand) => 'https://www.bing.com/shop?q=' + encodeURIComponent((brand ? brand + ' ' : '') + '"' + pn + '"')],
];
// Shops and dealers that list a truck maker's own part numbers (Kenworth, PACCAR) where the general parts shops list nothing.
// They are asked by plain page request when no catalogue has the number.
const OEM_SITES = [
  ["Raney's", (pn) => 'https://raneystruckparts.com/search.php?search_query=' + encodeURIComponent(pn)],
  ['Big Rig World', (pn) => 'https://bigrigworld.com/catalogsearch/result/?q=' + encodeURIComponent(pn)],
  ['4 State Trucks', (pn) => 'https://www.4statetrucks.com/search.asp?keyword=' + encodeURIComponent(pn)],
];
const PRICE_TTL = 7 * 864e5;
const pnRegex = (pn, flags) => { const k = normPn(pn); let p = '(?<![A-Za-z0-9])'; for (let i = 0; i < k.length; i++) p += (i ? '[\\s\\-./]?' : '') + k[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return new RegExp(p + '(?![A-Za-z0-9])', flags || 'i'); };
const htmlToText = (h) => String(h || '').replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#0?39;|&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/\s+/g, ' ').trim();
// what kind of listing a title describes: not a like-for-like new single part if any of these come back
function listingKind(title) {
  const t = String(title || '').toLowerCase(), out = {};
  if (/\b(used|pre-?owned|take-?off|salvage)\b/.test(t)) out.used = true;
  if (/\b(reman|remanufactured|rebuilt|refurbished|exchange)\b/.test(t)) out.reman = true;
  if (/\bcore (charge|deposit|only)\b/.test(t)) out.core = true;
  const m = /\b(?:pack|case|box|set|lot|qty)\s*(?:of\s*)?\(?(\d{1,3})\)?\b|\b(\d{1,3})\s*[- ]?(?:pk|pack|pcs?|pieces?)\b|\((\d{1,3})\)\s/.exec(t); const n = m ? +(m[1] || m[2] || m[3]) : 0; if (n >= 2 && n <= 500) out.pack = n;
  return out;
}
// every product a page declares for search engines
function ldProducts(html) {
  const out = [], re = /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi; let m;
  const walk = (n, d) => { if (!n || typeof n !== 'object' || d > 6) return; if (Array.isArray(n)) { for (const x of n) walk(x, d + 1); return; } if ([].concat(n['@type'] || []).some((t) => /Product/i.test(String(t)))) out.push(n); for (const k of ['@graph', 'itemListElement', 'item', 'mainEntity', 'hasVariant', 'isVariantOf']) if (n[k]) walk(n[k], d + 1); };
  while ((m = re.exec(html))) { try { walk(JSON.parse(m[1].replace(/^\s*<!--|-->\s*$/g, '').trim()), 0); } catch (_) {} }
  return out;
}
function findOffers(html, pn, pageUrl) {
  const re = pnRegex(pn), key = normPn(pn), out = [], seen = new Set(), ok = (p) => p >= 1 && p <= 100000;
  const add = (price, title, url, how) => { price = Math.round(num(price) * 100) / 100; if (!ok(price)) return; const k = price + '|' + how; if (seen.has(k)) return; seen.add(k); const kind = listingKind(title); out.push(Object.assign({ price, unit: kind.pack ? Math.round(price / kind.pack * 100) / 100 : price, title: String(title || '').replace(/\s+/g, ' ').slice(0, 140), url: url || pageUrl || '', how }, kind)); };
  // 1. structured product data: the part number has to be this part, by its own fields or its name
  for (const p of ldProducts(html)) {
    const ids = [p.mpn, p.sku, p.productID, p.model && p.model.name ? p.model.name : p.model].filter((v) => typeof v === 'string' || typeof v === 'number').map(normPn), name = String(p.name || '');
    if (!ids.includes(key) && !re.test(name) && !re.test(String(p.description || '').slice(0, 300))) continue;
    for (const o of [].concat(p.offers || [])) { if (!o || typeof o !== 'object') continue; const price = o.price != null ? o.price : o.lowPrice != null ? o.lowPrice : o.priceSpecification && o.priceSpecification.price; const cond = String(o.itemCondition || ''); add(price, name + (/Used/i.test(cond) ? ' used' : /Refurb/i.test(cond) ? ' refurbished' : ''), typeof o.url === 'string' ? o.url : typeof p.url === 'string' ? p.url : pageUrl, 'listed price'); }
  }
  if (out.length) return out;
  // 2. price fields in the page's own data, close to the part number
  let m; const raw = String(html || ''), g = pnRegex(pn, 'gi'); let guard = 0;
  while ((m = g.exec(raw)) && guard++ < 40) { const win = raw.slice(Math.max(0, m.index - 300), m.index + 700), pm = /"(?:price|salePrice|sale_price|currentPrice|finalPrice|sellingPrice|offerPrice)"\s*:\s*\{?\s*(?:"value"\s*:\s*)?"?\$?\s?(\d{1,6}(?:\.\d{1,2})?)"?/i.exec(win), tm = /"(?:name|title)"\s*:\s*"([^"]{4,140})"/i.exec(win); if (pm) add(pm[1], tm ? tm[1] : '', pageUrl, 'page data'); }
  if (out.length) return out;
  // 3. last resort, the old app's rule: a dollar amount printed shortly after the part number
  const text = htmlToText(html), g2 = pnRegex(pn, 'gi'); guard = 0;
  while ((m = g2.exec(text)) && guard++ < 40) { const after = text.slice(m.index + m[0].length, m.index + m[0].length + 300), pm = /\$\s?([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{2})?|[0-9]{1,5}(?:\.[0-9]{2})?)/.exec(after); if (pm) add(pm[1].replace(/,/g, ''), text.slice(Math.max(0, m.index - 60), m.index + 80), pageUrl, 'near the part number'); }
  return out;
}
// links on a search page that name the exact part: the product pages worth opening
function productLinks(html, pn, pageUrl) {
  const re = pnRegex(pn), out = [], a = /<a\b[^>]*href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]{0,400}?)<\/a>/gi; let m, base; try { base = new URL(pageUrl); } catch (_) { return out; }
  while ((m = a.exec(html)) && out.length < 2) { let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), base); } catch (_) { continue; } if (u.protocol !== 'https:' || u.host !== base.host) continue; if (!re.test(decodeURIComponent(u.pathname)) && !re.test(htmlToText(m[2]))) continue; if (/\/(search|sch|cart|login|account)\b/i.test(u.pathname)) continue; const s = u.toString(); if (!out.includes(s)) out.push(s); }
  return out;
}
const looksBlocked = (status, text) => status === 403 || status === 429 || status === 503 || /captcha|just a moment|access denied|unusual traffic|are you a human|robot check|enable javascript and cookies/i.test(String(text || '').slice(0, 6000));
// boil the listings down: one price per shop (its lowest like-for-like), then drop anything wildly off
function priceSummary(sites) {
  const per = []; for (const s of sites) { const good = (s.offers || []).filter((o) => !o.used && !o.reman && !o.core).sort((a, b) => a.unit - b.unit); if (good.length) { const best = good.find((o) => o.how === 'listed price') || good[0]; per.push(Object.assign({ site: s.site, price: best.unit, how: best.how, url: best.url, pack: best.pack || 0, title: best.title || '' }, best.alt ? { alt: true } : {})); } }
  if (!per.length) return { n: 0, per: [] };
  // when shops state a price outright, only those count; prices merely printed near the number are a fallback
  const stated = per.filter((p) => p.how === 'listed price' || p.how === 'page data'), use = stated.length ? stated : per;
  const srt = use.map((p) => p.price).sort((a, b) => a - b), med0 = srt[srt.length >> 1], kept = use.filter((p) => p.price >= med0 / 3 && p.price <= med0 * 3), ks = kept.map((p) => p.price).sort((a, b) => a - b);
  const med = ks.length % 2 ? ks[ks.length >> 1] : (ks[ks.length / 2 - 1] + ks[ks.length / 2]) / 2;
  return { n: kept.length, per: kept.sort((a, b) => a.price - b.price), low: ks[0], high: ks[ks.length - 1], med: Math.round(med * 100) / 100, solid: kept.filter((p) => p.how === 'listed price').length >= 2, confirmed: stated.length > 0 };
}
const priceRec = (pn) => DB.get('price-' + normPn(pn));
function myPrice(pn) { const a = (partIndex().sold.get(normPn(pn)) || []).filter((s) => s.price); if (!a.length) { const p = partIndex().byPn.get(normPn(pn)); return p && p.f.price ? { price: num(p.f.price), list: true } : null; } return { price: a[0].price, date: a[0].date, n: a.length }; }
// never judges your price against an unconfirmed one
function priceVerdict(pn) { const r = priceRec(pn), mine = myPrice(pn); if (!r || !r.f.n || !mine || !r.f.confirmed) return null; const gap = (mine.price - r.f.med) / r.f.med; return { mine: mine.price, med: r.f.med, low: r.f.low, gap, tone: gap > 0.1 ? 'bad' : gap > 0.03 ? 'warn' : gap < -0.1 ? 'steel' : 'ok', word: Math.abs(gap) < 0.03 ? 'in line with online' : Math.round(Math.abs(gap) * 100) + '% ' + (gap > 0 ? 'above' : 'below') + ' online' }; }

// ---------- reaching a page ----------
// Shops turn away plain page requests far more often than they turn away a browser. So each page is
// first asked for the quick way, and if that is refused or comes back empty it is opened in a real
// browser window kept out of sight, with scripts running, and read from there. The app remembers which
// shops need the browser and goes straight to it next time.
const pause = (ms) => HOST && HOST.sleep ? HOST.sleep(ms) : new Promise((r) => setTimeout(r, ms));
const canFetch = () => !!(HOST && (HOST.web || HOST.browse));
const _lastHit = new Map(), _needsBrowser = new Set();
async function politeGet(url, preferBrowser, plain) {
  let host; try { host = new URL(url).host; } catch (_) { return { status: 0, text: '' }; }
  // a shop's catalogue answers small data requests and is paced lightly; whole pages are paced more gently, and search engines most of all
  // each request takes the next free slot for its host before it waits, so two lookups running side by side still keep the gap
  const gap = SEARCH_HOSTS.test(host) ? 4000 : plain ? 450 : 1200, slot = Math.max(Date.now(), (_lastHit.get(host) || 0) + gap); _lastHit.set(host, slot); if (slot > Date.now()) await pause(slot - Date.now());
  let r = { status: 0, text: '' }; const viaBrowser = !plain && HOST.browse && (preferBrowser || _needsBrowser.has(host) || !HOST.web);
  if (!viaBrowser) { try { r = (await HOST.web(url)) || r; } catch (_) {} }
  if (plain) return r;
  if (HOST.browse && (viaBrowser || r.status === 0 || looksBlocked(r.status, r.text) || String(r.text || '').length < 1500)) {
    try { const b = await HOST.browse(url); if (b && b.text && b.text.length > 500) { if (!viaBrowser && !looksBlocked(200, b.text)) _needsBrowser.add(host); r = { status: b.status || 200, text: b.text, browser: true }; } else if (b && b.status && !r.status) r = { status: b.status, text: b.text || '' }; } catch (_) {}
  }
  if (!r.status && viaBrowser && HOST.web) { try { r = (await HOST.web(url)) || r; } catch (_) {} }
  return r;
}
// ---------- finding who sells it: a web search for the exact number, then the shops it turns up ----------
let _searchTurn = 0;
const SEARCH_HOSTS = /duckduckgo\.com$|bing\.com$/;
const SKIP_HOSTS = /(^|\.)(youtube|facebook|instagram|pinterest|reddit|twitter|x|tiktok|linkedin|wikipedia|quora|scribd|issuu|justanswer|duckduckgo|bing|google|microsoft|yahoo)\.[a-z.]+$/i;
// with a part number: results whose own title or summary shows that number come first, and when any do, the rest are not opened at all
function searchLinks(html, pn) {
  const out = [], seen = new Set(), hits = new Set(), re = pn ? pnRegex(pn) : null; let m;
  const add = (href, block) => {
    let u; try { u = new URL(String(href).replace(/&amp;/g, '&'), 'https://duckduckgo.com'); } catch (_) { return; }
    const inner = u.searchParams.get('uddg'), b = u.host.includes('bing.com') ? u.searchParams.get('u') : '';      // both engines wrap the real address
    try { if (inner) u = new URL(inner); else if (b && /^a1/.test(b)) u = new URL(atob(b.slice(2).replace(/-/g, '+').replace(/_/g, '/'))); } catch (_) { return; }
    if (u.protocol !== 'https:' || SKIP_HOSTS.test(u.host) || /\.(pdf|jpe?g|png|gif)$/i.test(u.pathname)) return;
    const host = u.host.replace(/^www\./, ''); if (seen.has(host)) return; seen.add(host); out.push(u.toString()); if (re && re.test(htmlToText(block || '') + ' ' + decodeURIComponent(u.pathname))) hits.add(u.toString());
  };
  const tag = /<a\b[^>]*\bresult__a\b[^>]*>/gi; while ((m = tag.exec(html))) { const h = /href\s*=\s*["']([^"']+)["']/i.exec(m[0]); if (h) { const nx = html.indexOf('result__a', m.index + m[0].length); add(h[1], html.slice(m.index, nx > 0 ? Math.min(nx, m.index + 1600) : m.index + 1600)); } }
  const bing = /<li[^>]*class="[^"]*\bb_algo\b[^"]*"[\s\S]{0,900}?<a[^>]*href="(https:[^"]+)"/gi; while ((m = bing.exec(html))) { const nx = html.indexOf('b_algo', m.index + 20); add(m[1], html.slice(m.index, nx > 0 ? Math.min(nx, m.index + 1600) : m.index + 1600)); }
  if (!re) return out;
  return out.filter((u) => hits.has(u));
}
// what a shop's page says the part is: used to fill in blank descriptions and to find a picture
function productInfo(html, pn) {
  const re = pnRegex(pn), key = normPn(pn), meta = (prop) => { const m = new RegExp('<meta[^>]+(?:property|name)=["\']' + prop + '["\'][^>]*content=["\']([^"\']+)["\']', 'i').exec(html) || new RegExp('<meta[^>]+content=["\']([^"\']+)["\'][^>]*(?:property|name)=["\']' + prop + '["\']', 'i').exec(html); return m ? m[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'") : ''; };
  for (const p of ldProducts(html)) {
    const ids = [p.mpn, p.sku, p.productID].filter((v) => typeof v === 'string' || typeof v === 'number').map(normPn), name = String(p.name || '');
    if (!ids.includes(key) && !re.test(name)) continue;
    let img = p.image; if (Array.isArray(img)) img = img[0]; if (img && typeof img === 'object') img = img.url || img.contentUrl; const brand = p.brand && typeof p.brand === 'object' ? p.brand.name : p.brand;
    return { name: name.replace(/\s+/g, ' ').trim().slice(0, 160), brand: typeof brand === 'string' ? brand.trim().slice(0, 60) : '', desc: String(p.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400), image: typeof img === 'string' && /^https:/.test(img) ? img : '', category: typeof p.category === 'string' ? p.category.split(/[>\/|]/).pop().trim().slice(0, 50) : '', sure: true };
  }
  const title = meta('og:title') || ((/<title[^>]*>([^<]{4,200})<\/title>/i.exec(html) || [])[1] || ''); if (!re.test(title)) return null;
  const img = meta('og:image'); return { name: title.replace(/\s+/g, ' ').trim().slice(0, 160), brand: '', desc: meta('og:description').slice(0, 400), image: /^https:/.test(img) ? img : '', category: '', sure: false };
}
const siteName = (url) => { try { const h = new URL(url).host.replace(/^www\./, ''); const known = PRICE_SITES.find(([n]) => h.includes(n.toLowerCase().replace(/\s.*/, ''))); return known ? known[0] : h; } catch (_) { return 'shop'; } };

// ---------- one part: who sells it, for how much, what it is, and a picture ----------
async function checkSite(name, url, pn, preferBrowser, alt) {
  const res = await politeGet(url, preferBrowser); if (res.status === 0) return { site: name, state: 'no answer', offers: [] };
  if (looksBlocked(res.status, res.text)) return { site: name, state: 'blocked', offers: [] };
  const readInfo = (html, q) => { const i = productInfo(html, q); if (i && i.sure) i.more = researchOf(html, q); return i; };
  let offers = findOffers(res.text, pn, url), info = readInfo(res.text, pn);
  if (!offers.some((o) => o.how === 'listed price')) for (const link of productLinks(res.text, pn, url)) { const r2 = await politeGet(link, preferBrowser); if (r2.status && !looksBlocked(r2.status, r2.text)) { const more = findOffers(r2.text, pn, link); { const i2 = readInfo(r2.text, pn); if (i2 && (!info || (i2.sure && !info.sure) || (i2.more && info.more && i2.more.specs.length > info.more.specs.length))) info = i2; } if (more.some((o) => o.how === 'listed price')) { offers = more; break; } if (!offers.length) offers = more; } }
  // a dealer number the page does not carry: the maker's own number (the same number without the dealer's ending) counts when the page also names the maker
  if (!offers.length && alt && alt.re.test(htmlToText(res.text).slice(0, 60000))) { offers = findOffers(res.text, alt.base, url).map((o) => Object.assign(o, { alt: true })); if (offers.length && !info) info = readInfo(res.text, alt.base); }
  return { site: name, state: offers.length ? 'found' : 'not listed', offers: offers.slice(0, 6), info, shopify: /cdn\.shopify\.com/i.test(res.text) && offers.some((o) => o.how === 'listed price') };
}
const statedNew = (s) => (s.offers || []).some((o) => o.how === 'listed price' && !o.used && !o.reman && !o.core);
// Part numbers built the same way tend to fare the same online: a dealer's own numbering is listed by nobody, a filter maker's by everybody.
// The shape of a number (letters kept, digits blanked) is its family, and each family's record decides how hard a bulk run tries.
let PN_FAM = {};
function pnFamily(pn) { return String(pn || '').toUpperCase().replace(/\s+/g, '').replace(/\d/g, '9').slice(0, 12); }
function famDead(pn) { const f = PN_FAM[pnFamily(pn)]; return !!f && f[1] >= 10 && f[0] * 25 < f[1]; }
function famNote(pn, hit) { const k = pnFamily(pn), f = PN_FAM[k] || (PN_FAM[k] = [0, 0]); f[hit ? 0 : 1]++; clearTimeout(famNote.t); famNote.t = setTimeout(() => { if (typeof DISK !== 'undefined' && DISK) DISK.kvSet('pnFam2', PN_FAM); }, 5000); }
async function lookupPart(pn, deep, onStep, bulk) {
  const part = partIndex().byPn.get(normPn(pn)), brand = part ? part.f.brand : '', alt = dealerBase(pn), sites = []; let done = 0, total = 0;
  const listed = () => sites.filter(statedNew).length;
  // up to three shops at a time (never two requests to one shop at once); on a quick check, stop as soon as enough shops state a price
  // no shop is waited on for long: a catalogue that has not answered in 9 seconds, or a page in 25, counts as no answer and the lookup moves on
  // timed by the phone itself where it can: a page that is not on screen has its own timers slowed right down, and a shop that never answers would hold the run up for minutes
  const within = (p, ms) => { const t0 = Date.now(); return Promise.race([p, pause(ms).then(async () => { const left = ms - (Date.now() - t0); if (left > 50) await new Promise((r) => setTimeout(r, left)); throw new Error('slow'); })]); };
  const run = async (jobs, enough, lanes) => { total += jobs.length; const worker = async () => { while (jobs.length) { if (enough && listed() >= enough) { total -= jobs.length; jobs.length = 0; break; } const [name, url, pb] = jobs.shift(); try { const res = url.startsWith('shop:') ? await within(shopSite(name, url.slice(5), pn, alt), 9000) : await within(checkSite(name, url, pn, pb, alt), pb ? 45000 : 25000); shopSeen(name, res.state); if (res.shopify) learnShop(url); sites.push(res); } catch (_) { sites.push({ site: name, state: 'no answer', offers: [] }); } if (onStep) onStep(++done, total, name); } }; await Promise.all(Array.from({ length: lanes || 3 }, worker)); };
  // 1. parts shops whose own catalogue answers directly: the surest and quickest source, asked first; the ones that have had your numbers before go first
  // every catalogue is a different shop, so they are all asked at once; a shop that never answers rests for a week, on full checks too
  const shops = allShops().filter(([n]) => !shopDead(n)).sort((a, b) => shopRank(b[0]) - shopRank(a[0])).slice(0, deep ? 14 : 8);
  await run(shops.map(([n, h]) => [n, 'shop:' + h, false]), 0, 8);
  // 1b. a catalogue's short answer carries a price but little else. For a part that has no specifications yet, the product page of up to two shops that listed it is read once for its specifications, cross-references and fitment.
  // The pages are read while the web search below goes on, both at once.
  const reading = (async () => { const oldWeb = (priceRec(pn) || { f: {} }).f.web || {}, thin = deep || !((oldWeb.specs || []).length >= 3);
    if (thin) { await Promise.all(sites.filter((x) => x.state === 'found' && x.info && x.offers[0] && x.offers[0].url && !(x.info.more && x.info.more.specs.length)).slice(0, deep ? 3 : 2).map(async (s) => {
      try { const r = await within(politeGet(s.offers[0].url), 20000); if (!r.status || looksBlocked(r.status, r.text)) return; const q = s.offers[0].alt && alt ? alt.base : pn, more = researchOf(r.text, q), pi = productInfo(r.text, q);
        const had = s.info.more || { specs: [], xrefs: [], fits: { models: [], engines: [] } }; s.info.more = { specs: more.specs.length ? more.specs : had.specs, xrefs: [...new Set(had.xrefs.concat(more.xrefs))], fits: { models: [...new Set(had.fits.models.concat(more.fits.models))], engines: [...new Set(had.fits.engines.concat(more.fits.engines))] } };
        if (pi && pi.desc && pi.desc.length > (s.info.desc || '').length) s.info.desc = pi.desc; if (pi && !s.info.brand && pi.brand) s.info.brand = pi.brand; if (pi && !s.info.category && pi.category) s.info.category = pi.category;
      } catch (_) {} })); } })();
  // 1b. when no catalogue has it, the number is likely a truck maker's own: ask the shops and dealers that list those
  // (these refuse plain requests, so they go through the hidden browser, one at a time, and never in a bulk run)
  if (!listed() && !bulk) await run(OEM_SITES.filter(([n]) => !shopDead(n) && !shopBanned(n)).slice(0, deep ? 4 : 2).map(([n, mk]) => [n, mk(alt ? alt.base : pn), true]), deep ? 0 : 1, 1);
  // 2. a web search for the number, unless two catalogues already state a price on a quick check: the search engines are the slow part and the first to refuse
  let found = [], refused = false, searched = null;
  // in a bulk run a family nobody has ever listed gets the catalogues only (one in thirty still gets the full try, in case that changes),
  // and the web is searched only when no catalogue lists the part at all
  const lean = !!bulk && !deep && famDead(pn) && Math.random() > 0.033;
  if (!lean && (deep || listed() < (bulk ? 1 : 2))) {
    const srch = await webSearch(alt ? '"' + alt.base + '" ' + alt.brand + ' price' : '"' + pn + '"' + (brand ? ' ' + brand : '') + ' price', alt ? alt.base : pn); found = srch.links; refused = srch.refused; searched = found.length;
    if (deep && alt && found.length < 3) { const s2 = await webSearch('"' + pn + '"', pn); found = found.concat(s2.links).filter((u, i, a) => a.findIndex((x) => new URL(x).host === new URL(u).host) === i); searched = found.length; }
    const isShop = (u) => allShops().some((x) => new URL(u).host === x[1]), links = found.filter((u) => !isShop(u) && !shopBanned(siteName(u)) && !shopDead(siteName(u))).sort((a, b) => shopRank(siteName(b)) - shopRank(siteName(a))).slice(0, deep ? 7 : 5);
    await run(links.map((u) => [siteName(u), u, false]), deep ? 0 : 3, 4);
    // on a full check, or when all of that turned up nothing, also ask the big truck-parts shops directly, in the browser
    const direct = (deep ? PRICE_SITES.filter(([n]) => !shopDead(n)) : found.length < 2 && !listed() ? PRICE_SITES.filter(([n]) => !shopDead(n)).slice(0, bulk ? 2 : 4) : []).filter(([n]) => !shopBanned(n));
    await run(direct.filter(([n]) => !sites.some((x) => x.site === n)).map(([n, mk]) => [n, mk(alt ? alt.base : pn, alt ? alt.brand : brand), true]), deep ? 0 : 3, 1);      // these go through the one hidden browser, so they take turns: asked side by side they would only queue and run out of time
  }
  await reading.catch(() => {});
  const sum = priceSummary(sites), old = priceRec(pn), hist = ((old && old.f.hist) || []).slice(-11); if (sum.n && sum.confirmed) hist.push([Date.now(), sum.med, sum.low]);
  const infos = sites.map((s) => s.info).filter(Boolean).sort((a, b) => (b.sure ? 1 : 0) - (a.sure ? 1 : 0) || b.desc.length - a.desc.length), info = infos[0] || null;
  const R = mergeResearch(infos.map((i) => i.more));
  // a cross-reference is another maker's number: not this part's own number under another spelling, and not the same number twice with and without a dealer ending
  { const own = new Set([normPn(pn), alt ? normPn(alt.base) : ''].filter(Boolean)), keys = new Set(R.xrefs.map(normPn)); R.xrefs = R.xrefs.filter((x) => { const k = normPn(x); if (own.has(k)) return false; const d = dealerBase(x); return !(d && (keys.has(normPn(d.base)) || own.has(normPn(d.base)))); }); }
  // a part nobody lists is not asked about every week: after two empty checks it waits a month (a refused search is not an empty check)
  const miss = sum.n ? 0 : num(old && old.f.miss) + (refused ? 0 : 1);
  if (!lean && (sum.n || !refused)) famNote(pn, !!sum.n);
  DB.put('price', 'price-' + normPn(pn), { pn: part ? part.f.pn : pn, at: Date.now(), n: sum.n, low: sum.low || '', med: sum.med || '', high: sum.high || '', solid: !!sum.solid, confirmed: !!sum.confirmed, per: sum.per, sites: sites.map((s) => ({ site: s.site, state: s.state, offers: s.offers.slice(0, 2) })), hist, web: info ? Object.assign({ name: info.name, brand: info.brand, desc: info.desc, category: info.category, image: info.image }, R) : (old && old.f.web) || '', searched, miss, via: alt && (sum.per || []).some((x) => x.alt) ? alt.brand + ' ' + alt.base : '' });
  // 3. research: fill in what is blank on the part, never overwrite what you typed
  if (part && info && info.sure) { const patch = {}; if (!part.f.desc && info.name) patch.desc = tidyName(info.name, alt && (sum.per || []).some((x) => x.alt) ? alt.base : pn, info.brand || (alt && alt.brand) || '') || info.name; if (!part.f.brand && info.brand) patch.brand = info.brand; if (!part.f.category && info.category) patch.category = info.category; if (Object.keys(patch).length) DB.put('part', part.id, Object.assign(patch, { webFilled: (part.f.webFilled || []).concat(Object.keys(patch)), researched: Date.now() })); }
  // cross-references and fitment also go on the part itself, in their own fields, so search and truck pages can use them
  if (part && DB.get(part.id) && (R.xrefs.length || R.fits.models.length)) { const cur = DB.get(part.id).f, x = R.xrefs.join(', '), fm = [...new Set((cur.fitsModels || []).concat(R.fits.models))]; if (x && x !== cur.xref || fm.length !== (cur.fitsModels || []).length) DB.put('part', part.id, Object.assign({ fitsModels: fm }, x ? { xref: x } : {})); }
  // a dealer number names its maker by its ending: the brand is filled from that when nothing else gave one
  if (part && alt && DB.get(part.id) && !DB.get(part.id).f.brand) DB.put('part', part.id, { brand: alt.brand, webFilled: (DB.get(part.id).f.webFilled || []).concat(['brand']) });
  // 4. a picture, if the part has none
  if (part && HOST.webBytes && !part.f.noAutoPhoto && !photosOf(part.id).length) { // up to three shops' pictures are looked at and the largest clean one is kept
    let best = null; for (const img of [...new Set(infos.filter((i) => i.image && i.sure !== false && !STOCK_URL.test(i.image) && !PHOTO_BLOCK.has('u:' + i.image)).map((i) => i.image))].slice(0, 3)) { try { const r = await HOST.webBytes(img); if (!(r && r.status === 200 && r.text && r.text.length > 1000)) continue; const im = await loadImage('data:image/jpeg;base64,' + r.text), side = Math.min(im.naturalWidth, im.naturalHeight), shape = Math.max(im.naturalWidth, im.naturalHeight) / Math.max(1, side); if (side >= 120 && shape <= 4 && (!best || side > best.side)) best = { im, img, side }; if (best && best.side >= 600) break; } catch (_) {} }
    if (best && !photosOf(part.id).length) { try { const ph = await addPhoto('part', part.id, best.im, { local: true }); DB.put('photo', ph.id, { auto: true, src: best.img, from: siteName(best.img) }); dropStockPhotos(); } catch (_) {} } }
  sum.refused = refused;
  return sum;
}
// the app checking itself against the live web (the PC build prints this)
if (typeof window !== 'undefined') window.__shopProbe = async (hosts, pn) => { const out = []; for (const h of hosts) { let w = 'no'; try { const ps = await shopSearch(h, pn, 3); if (ps) { const ps2 = ps.length ? ps : await shopSearch(h, 'oil filter', 3); const d0 = ps[0] ? await shopProduct(h, ps[0].url) : null, s0 = await shopSite(h, h, pn); w = 'catalogue ok, ' + ps.length + ' for ' + pn + (ps[0] ? ', product file ' + (d0 ? 'ok' : 'no') + ', price in the answer ' + (ps[0].price || 'none') + ', read as ' + (s0.offers[0] ? s0.offers[0].unit : s0.state) : '') + ((ps2 || [])[0] ? ', e.g. ' + String(ps2[0].title).slice(0, 50) : ', empty'); } } catch (_) {} out.push(h + ': ' + w); } return out.join('\n'); };
if (typeof window !== 'undefined') window.__recallCheck = async (make, model, year) => { const r = await recallsFor(make, model, year); return r ? r.n + ' recalls; ' + r.list.slice(0, 3).map((x) => x.id + ' ' + x.part.slice(0, 40)).join(' || ') : 'nothing'; };
if (typeof window !== 'undefined') window.__vinCheck = async (vin) => { const d = await decodeVin(vin); return d ? [d.year, d.make, d.model, d.engine, d.gvwr].join(' | ') : 'nothing'; };
if (typeof window !== 'undefined') window.__lookupCheck = async (pn, deep) => { const t0 = Date.now(), s = await lookupPart(pn, deep), r = priceRec(pn).f; return JSON.stringify({ secs: Math.round((Date.now() - t0) / 1000), searched: r.searched, via: r.via || '', refused: s.refused, shops: s.n, confirmed: !!s.confirmed, low: s.low, med: s.med, name: r.web ? r.web.name : '', image: !!(r.web && r.web.image), desc: r.web ? String(r.web.desc || '').slice(0, 120) : '', specs: r.web && r.web.specs ? r.web.specs.slice(0, 6).map((x) => x.join ? x.join('=') : JSON.stringify(x)) : [], xrefs: r.web ? (r.web.xrefs || []).slice(0, 8) : [], fits: r.web && r.web.fits ? [(r.web.fits.models || []).slice(0, 8).join('/'), (r.web.fits.engines || []).slice(0, 6).join('/')] : [], filled: (() => { const p = partIndex().byPn.get(normPn(pn)); return p ? [p.f.desc, p.f.brand, p.f.category].join(' | ') : ''; })(), sites: r.sites.map((x) => x.site + ': ' + (x.offers[0] ? x.offers[0].unit + ' ' + x.offers[0].how : x.state)) }); };
// ---------- many parts ----------
// New parts first, then what sells most, then everything else. A part checked in the last week is skipped.
// how long a check stays good: a week, or a month for a part that two checks in a row found nobody listing
const priceFresh = (r, now) => !!r && now - num(r.f.at) < (!num(r.f.n) && num(r.f.miss) >= 2 ? 30 * 864e5 : PRICE_TTL);
const partBornAt = (p) => parseInt(String(p.m.pn || '').slice(0, 9), 36) || 0;
function lookupQueue(scope, limit) {
  const ix = partIndex(), now = Date.now(), rows = [], old2 = shiftDate(today(), -730);      // on an every-part run, a part last sold more than two years ago is passed over; its own Check button still works
  if (scope === 'models') return modelParts(100).parts.filter((e) => { const r = DB.get('price-' + normPn(e.pn)); return !priceFresh(r, now); }).slice(0, limit || 1e9).map((e) => e.pn);
  for (const p of DB.all('part')) { const k = normPn(p.f.pn); if (k.length < 3 || Store.isSample(p.id)) continue; const r = DB.get('price-' + k); if (priceFresh(r, now)) continue; const qty = (ix.sold.get(k) || []).reduce((s, x) => s + x.qty, 0), fresh = !r && p.f.src !== 'blaze' && (p.f.check === true || now - partBornAt(p) < 14 * 864e5); if (p.f.src === 'blaze' && !qty && p.f.check !== true && scope !== 'all') continue; if (scope === 'new' && !fresh) continue; if (scope === 'sellers' && !qty) continue; if (scope === 'all' && !fresh && qty && !(ix.sold.get(k) || []).some((x) => String(x.date || '') >= old2)) continue; rows.push({ pn: p.f.pn, w: (fresh ? 1e9 : 0) + qty + (num(p.f.bzOn) > 0 ? 0.5 : 0) }); }
  return rows.sort((a, b) => b.w - a.w).slice(0, limit || 1e9).map((r) => r.pn);
}
// the parts each truck model takes most, from invoices tied to trucks: the top 100 for every model
function modelParts(top) {
  const byInv = DB.by('line', 'invoice'), g = new Map();
  for (const i of DB.all('invoice')) { const t = i.f.truck && DB.get(i.f.truck); if (!t) continue; const model = [t.f.make, t.f.model].filter(Boolean).join(' '); if (!model) continue; let m = g.get(model); if (!m) g.set(model, m = new Map()); for (const l of byInv.get(i.id) || []) { if (!l.f.pn || l.f.core) continue; const k = normPn(l.f.pn); if (k.length < 3) continue; const e = m.get(k) || { pn: l.f.pn, n: 0 }; e.n += num(l.f.qty) || 1; m.set(k, e); } }
  const out = new Map(); for (const m of g.values()) for (const e of [...m.values()].sort((a, b) => b.n - a.n).slice(0, top || 100)) { const k = normPn(e.pn), o = out.get(k); if (o) o.n += e.n; else out.set(k, { pn: e.pn, n: e.n }); }
  return { models: g.size, parts: [...out.values()].sort((a, b) => b.n - a.n) };
}
const RUN = { on: false, stop: false, done: 0, total: 0, now: '', scope: '', t0: 0, rest: 0 };
const nap = async (ms) => { const end = Date.now() + ms; while (!RUN.stop && Date.now() < end) await pause(1000); };
let _bgAt = 0;
const tellHost = (on) => { if (!HOST || !HOST.background) return; if (on && Date.now() - _bgAt < 5000) return; _bgAt = on ? Date.now() : 0; try { HOST.background(on, on ? RUN.done + ' of ' + RUN.total + ' done' + (RUN.now ? ', now ' + RUN.now : '') : ''); } catch (_) {} };
if (typeof window !== 'undefined') window.__stopRun = () => { RUN.stop = true; if (typeof DISK !== 'undefined' && DISK) { DISK.kvSet('lookupAll', 0); DISK.kvSet('modelRun', 0); } };
async function priceRun(pns, scope) {
  if (RUN.on || !canFetch() || !pns.length) return; Object.assign(RUN, { on: true, stop: false, done: 0, total: pns.length, now: '', scope: scope || '', t0: Date.now() }); if (scope === 'all') DISK.kvSet('lookupAll', 1);
  let refusedRow = 0;
  try { if (scope !== 'modelcat') { try { await fillTrucks(scope === 'auto' ? 5 : 25); } catch (_) {} }
    // three parts at a time on a long run: they ask different shops for the most part, and each shop's own pacing (and the search engines') still holds
    const list = pns.slice(), lanes = Array.isArray(list[0]) || list.length <= 3 ? 1 : list.length > 30 ? 3 : 2;
    const lane = async () => { while (list.length && !RUN.stop) { const pn = list.shift(); RUN.now = Array.isArray(pn) ? pn.join(', ') : pn; paintRun(); try { const s = Array.isArray(pn) ? await discoverType(pn[0], pn[1]) : await lookupPart(pn, false, null, pns.length > 3); refusedRow = s.refused ? refusedRow + 1 : 0; } catch (e) { ERRORS.push('lookup ' + pn + ': ' + (e && e.message)); } RUN.done++; paintRun();
      if (refusedRow >= 5 && !RUN.stop) { refusedRow = 0; RUN.rest = Date.now() + 10 * 60000; paintRun(); await nap(10 * 60000); RUN.rest = 0; } while (RUN.rest && !RUN.stop) await pause(1000); } };
    await Promise.all(Array.from({ length: lanes }, lane)); } finally { RUN.on = false; tellHost(false); job('lookup', ''); DB.flush(); }
  if (scope === 'all' && (RUN.stop || !lookupQueue('all', 1).length)) DISK.kvSet('lookupAll', 0);
  if (scope === 'modelcat' && (RUN.stop || !modelQueue((await DISK.kvGet('modelRun')) || []).length)) DISK.kvSet('modelRun', 0);
  if (S.tab === 'insights' && (S.tool === 'pricecheck' || S.tool === 'modelcat')) renderMain(); else renderSoon();
  if (scope !== 'auto') toast('Lookup ' + (RUN.stop ? 'stopped' : 'finished') + ', ' + RUN.done + (RUN.done === 1 ? ' part' : ' parts')); else if (RUN.done) toast('Looked up ' + RUN.done + ' new ' + (RUN.done === 1 ? 'part' : 'parts'));
}
function paintRun() { const el = $('price-run'); if (el) el.innerHTML = runHtml(); if (RUN.on && RUN.total > 3) tellHost(true); job('lookup', RUN.on && RUN.total > 1 ? (RUN.rest ? 'Lookups paused for a breather' : 'Looking up ' + RUN.now + ', ' + RUN.done.toLocaleString('en-US') + ' of ' + RUN.total.toLocaleString('en-US') + etaText(RUN.t0, RUN.done, RUN.total)) : '', 'price-stop'); }
const runHtml = () => { if (!RUN.on) return ''; const per = RUN.done ? (Date.now() - RUN.t0) / RUN.done : 0, left = per ? (RUN.total - RUN.done) * per / 60000 : 0; return '<div class="banner" style="background:var(--steel-bg);color:var(--steel)"><span class="grow">' + (RUN.rest ? 'The search engines asked for a breather. Carrying on at ' + new Date(RUN.rest).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '. ' : 'Looking up ' + esc(RUN.now) + '. ') + RUN.done + ' of ' + RUN.total + ' done' + (left ? ', about ' + (left >= 90 ? Math.round(left / 60) + ' hours' : Math.max(1, Math.round(left)) + ' minutes') + ' left' : '') + '.</span><button class="btn sm" data-a="price-stop">Stop</button></div>'; };
// new parts look themselves up: a moment after one is added, and when the app starts
let _autoT = 0;
function autoLookupSoon(ms) { if (!canFetch() || settings().autoLookup === false) return; clearTimeout(_autoT); _autoT = setTimeout(async () => { if (RUN.on || (typeof navigator !== 'undefined' && navigator.onLine === false)) return; if (typeof okToBulk === 'function' && !(await okToBulk())) return; if (await DISK.kvGet('lookupAll')) return priceRun(lookupQueue('all'), 'all'); const mr = await DISK.kvGet('modelRun'); if (mr && mr.length && modelQueue(mr).length) return priceRun(modelQueue(mr), 'modelcat'); const q = lookupQueue('new', 20); if (q.length) priceRun(q, 'auto'); }, ms == null ? 6000 : ms); }

// ---------- on the part page ----------
function pricePanel(p) {
  const r = priceRec(p.f.pn), v = priceVerdict(p.f.pn), mine = myPrice(p.f.pn), deals = miscIn(/deal/i).map((m) => ({ m, d: dealOf(m) })).filter((x) => x.d.part && x.d.part.id === p.id && x.d.price);
  const head = '<div class="bar"><h2 class="grow">Online price</h2>' + (canFetch() ? '<button class="btn sm" data-a="price-check" data-pn="' + esc(p.f.pn) + '">' + (r ? 'Check again' : 'Check now') + '</button>' : '') + '</div>';
  if (!r) return '<section class="col" style="gap:8px">' + head + '<div class="muted small">' + (canFetch() ? 'Not checked yet.' : 'Lookups run in the installed phone and PC apps.') + '</div>' + dealRows(deals) + '</section>';
  const f = r.f, w = f.web || null, trend = (f.hist || []).length >= 2 ? (() => { const a = f.hist[0][1], b = f.hist[f.hist.length - 1][1], d = (b - a) / a; return Math.abs(d) < 0.02 ? 'flat since ' + niceDate(dstr(new Date(f.hist[0][0]))) : (d > 0 ? 'up ' : 'down ') + Math.round(Math.abs(d) * 100) + '% since ' + niceDate(dstr(new Date(f.hist[0][0]))); })() : '';
  return '<section class="col" style="gap:8px">' + head + (f.n ? '<div class="stats">' + fact(money(f.med), f.confirmed ? 'middle online price' : 'unconfirmed online price') + fact(money(f.low), 'lowest, ' + ((f.per[0] || {}).site || '')) + (mine ? '<div class="fact"><b>' + money(mine.price) + '</b><span>' + (mine.list ? 'your list price' : 'your last price') + '</span>' + (v ? pill(v.word, v.tone) : f.confirmed ? '' : pill('not compared', '')) + '</div>' : '') + '</div>' + (() => { const h = f.hist || []; if (h.length < 2) return ''; const a = h[h.length - 2][1], b = h[h.length - 1][1], d = a ? (b - a) / a : 0; return Math.abs(d) >= 0.1 ? '<div class="banner' + (d > 0 ? '' : ' ok') + '">The middle online price went ' + (d > 0 ? 'up ' : 'down ') + Math.round(Math.abs(d) * 100) + '% since the check before, from ' + money(a) + ' to ' + money(b) + '.</div>' : ''; })() : '<div class="muted">No shop was found listing this exact part number.</div>') +
    (f.n && !f.confirmed ? '<div class="banner">No shop states a price for this exact part number. These are prices printed near the number on a page, which can belong to a different item, so they are not compared with yours. Open the link to see what it is.</div>' : '') +
    '<div class="list">' + (f.per || []).map((x) => '<div class="row"><span class="tone ' + (x.how === 'listed price' ? 'ok' : 'warn') + '"></span><span class="grow"><div class="t">' + esc(x.site) + '</div><div class="s two">' + esc((x.title ? x.title + '. ' : '') + (x.alt ? 'Stated for ' + (f.via || 'the maker\'s number') + ', this number without the dealer\'s ending' : x.how === 'listed price' ? 'Stated for this part number' : x.how === 'page data' ? 'From the page\'s data' : 'Printed near the number') + (x.pack ? ', each from a pack of ' + x.pack : '')) + '</div></span><span class="r num">' + money(x.price) + '</span>' + (x.url ? ext(x.url, ic('next'), 'icon-btn') : '') + '</div>').join('') +
    (f.sites || []).filter((s) => !(f.per || []).some((x) => x.site === s.site)).map((s) => '<div class="row" style="min-height:40px"><span class="tone"></span><span class="grow muted">' + esc(s.site) + '</span><span class="muted small">' + esc(s.state === 'found' ? 'only used, reman, core or far-off listings' : s.state) + '</span></div>').join('') + '</div>' +
    (w && w.name ? '<div class="muted small">Shops call it: ' + esc(w.name) + (w.brand ? ' (' + esc(w.brand) + ')' : '') + '.' + (w.desc ? ' ' + esc(w.desc.slice(0, 220)) : '') + '</div>' : '') +
    ((p.f.webFilled || []).length ? '<div class="muted small">Filled in from the web because it was blank: ' + esc(p.f.webFilled.map((k) => ({ desc: 'what it is', brand: 'brand', category: 'category' })[k] || k).join(', ') + '. Edit the part to change it.') + '</div>' : '') +
    '<div class="muted small">Checked ' + ago(num(f.at)) + (trend ? ', ' + trend : '') + '. ' + (f.searched != null ? 'A web search for the number turned up ' + f.searched + (f.searched === 1 ? ' shop.' : ' shops.') : f.n ? 'The parts catalogues answered, so no web search was needed.' : '') + (!f.n && num(f.miss) >= 2 ? ' Nobody has listed it two checks running, so it is checked monthly now.' : '') + '</div>' + dealRows(deals) + '</section>';
}
const dealRows = (deals) => deals.length ? '<div class="list">' + deals.map(({ m, d }) => row('misc', m.id, (d.who || 'Competitor') + ' deal', m.f.name, '<span class="num">' + money(d.price) + '</span>', '<span class="kico k-quote">' + ic('tag') + '</span>')).join('') + '</div>' : '';
SECTIONS.part.unshift((p) => partTab() === 'overview' ? pricePanel(p) : '');
Object.assign(ACT, {
  'price-check': async (el) => { const pn = el.dataset.pn; if (!canFetch()) return toast('Lookups run in the installed phone and PC apps.'); el.disabled = true; el.textContent = 'Searching'; try { const s = await lookupPart(pn, true, (d, t, name) => { el.textContent = d + ' of ' + t + (name ? ', ' + String(name).slice(0, 22) : ''); }); toast(s.n ? (s.confirmed ? 'Found at ' + s.n + (s.n === 1 ? ' shop' : ' shops') + ', middle price ' + money(s.med) : 'Only unconfirmed prices found') : 'No shop listed this exact part'); } catch (e) { oops(e, 'Price check'); } render(); },
  'price-run': (el) => { const scope = el.dataset.scope, pns = lookupQueue(scope, +el.dataset.n || 0); if (!pns.length) return toast(scope === 'new' ? 'No new parts are waiting' : 'Everything in that group was checked in the last week'); priceRun(pns, scope); renderMain(); },
  'price-stop': () => { RUN.stop = true; DISK.kvSet('lookupAll', 0); DISK.kvSet('modelRun', 0); toast('Stopping after this part'); },
  'auto-lookup': () => { setSetting({ autoLookup: settings().autoLookup === false }); renderMain(); if (settings().autoLookup !== false) autoLookupSoon(500); },
});
// ---------- Insights: look up parts, and my price against online ----------
TOOL.pricecheck = () => {
  const ix = partIndex(), rows = [], loose = []; for (const r of DB.all('price')) { if (!r.f.n) continue; const k = normPn(r.f.pn), p = ix.byPn.get(k), qty = (ix.sold.get(k) || []).reduce((s, x) => s + x.qty, 0), v = priceVerdict(r.f.pn); if (v) rows.push({ r, v, p, qty }); else if (!r.f.confirmed) loose.push({ r, p, qty }); }
  const view = S.f.pview || '', shown = rows.filter((x) => view === 'above' ? x.v.gap > 0.03 : view === 'below' ? x.v.gap < -0.03 : true).sort((a, b) => Math.abs(b.v.gap) * Math.sqrt(b.qty + 1) - Math.abs(a.v.gap) * Math.sqrt(a.qty + 1));
  const nNew = lookupQueue('new').length, nSell = lookupQueue('sellers').length, nAll = lookupQueue('all').length, total = DB.all('part').length, auto = settings().autoLookup !== false, dis = RUN.on ? ' disabled' : '';
  return '<div id="price-run">' + runHtml() + '</div>' + (canFetch() ? '<div class="row-btns"><button class="btn ink" data-a="price-run" data-scope="new"' + dis + '>New parts (' + nNew + ')</button><button class="btn" data-a="price-run" data-scope="sellers" data-n="50"' + dis + '>Next 50 best sellers (' + nSell + ' waiting)</button><button class="btn" data-a="price-run" data-scope="models"' + dis + '>Top 100 per truck model (' + lookupQueue('models').length + ' waiting)</button><button class="btn" data-a="price-run" data-scope="all"' + dis + '>Every part (' + nAll + ' of ' + total + ' waiting)</button></div>' +
    '<label class="bar" style="cursor:pointer"><button class="check' + (auto ? ' on' : '') + '" data-a="auto-lookup" aria-label="Look up new parts automatically">' + ic('check') + '</button><span class="grow">Look up new parts by themselves: price, what it is, and a picture</span></label>' +
    '<div class="muted small">Each part takes about half a minute: a web search for the exact number, then the shops it turns up. The whole catalogue is a long job, best left running on the PC. A run keeps going with the app in the background: the phone shows a notification, and the PC tucks the app beside the clock when you close the window. If the app is shut down completely, it picks up where it left off next time.</div>' : '<div class="banner">Lookups run in the installed phone and PC apps. What they find syncs here.</div>') +
    '<div class="stats">' + fact(String(rows.filter((x) => x.v.gap > 0.03).length), 'priced above online') + fact(String(rows.filter((x) => Math.abs(x.v.gap) <= 0.03).length), 'in line') + fact(String(rows.filter((x) => x.v.gap < -0.03).length), 'priced below online') + fact(String(loose.length), 'unconfirmed') + '</div>' +
    '<div class="chips">' + chip('pview', '', 'All') + '<button class="chip' + (view === 'above' ? ' on' : '') + '" data-a="filter" data-k="pview" data-v="above"><span class="dot8 bad"></span>Above online</button><button class="chip' + (view === 'below' ? ' on' : '') + '" data-a="filter" data-k="pview" data-v="below"><span class="dot8 steel"></span>Below online</button><button class="chip' + (view === 'loose' ? ' on' : '') + '" data-a="filter" data-k="pview" data-v="loose"><span class="dot8 warn"></span>Unconfirmed</button></div>' +
    (view === 'loose' ? listOf(loose.slice(0, S.limit).map(({ r, p }) => '<button class="row" data-a="open-pn" data-pn="' + esc(r.f.pn) + '"><span class="tone warn"></span><span class="grow"><div class="t pn">' + esc(r.f.pn) + '</div><div class="s">' + esc((p && p.f.desc) || '') + '</div></span><span class="r"><div class="num">' + money(r.f.med) + '</div>' + pill('check the link', 'warn') + '</span></button>'), 'Nothing unconfirmed.', loose.length)
      : listOf(shown.slice(0, S.limit).map(({ r, v, p, qty }) => '<button class="row" data-a="open-pn" data-pn="' + esc(r.f.pn) + '"><span class="tone ' + v.tone + '"></span><span class="grow"><div class="t pn">' + esc(r.f.pn) + '</div><div class="s">' + esc(((p && p.f.desc) || '') + (qty ? '  •  sold ' + qty : '')) + '</div></span><span class="r"><div class="num">' + money(v.mine) + ' <span class="muted" style="font-weight:400">vs ' + money(v.med) + '</span></div>' + pill(v.word, v.tone) + '</span></button>'), rows.length ? 'Nothing in this view.' : 'No parts have a confirmed online price yet.', shown.length)) +
    '<div class="muted small">Only prices a shop states for the exact part number are compared with yours. Sorted by how far off you are, weighted by how much of the part you sell.</div>';
};
TOOL_GROUPS[2][1].unshift(['pricecheck', 'Look up parts and prices', 'Price, description and picture for new parts, best sellers or every part', 'part', 'chart']); TOOL_BY_ID.pricecheck = TOOL_GROUPS[2][1][0];

// ---------- competitor board: what their specials pages are advertising right now ----------
const RIVALS = [['JX Truck Center', 'https://jxtruckcenter.com/parts/parts-specials/'], ['Selking International', 'https://www.selkinginternational.com/parts/parts-specials/'], ['TruckPro', 'https://www.truckpro.com/resources/'], ['FleetPride', 'https://www.fleetpride.com/promotions'], ['Rush Truck Centers', 'https://www.rushtruckcenters.com/parts'], ['PACCAR Parts', 'https://www.paccarparts.com/'], ['NAPA', 'https://www.napaonline.com/en/promotions']];
const DEAL_RE = /(take\s+\$\s?[\d,.]+\s*off|\d{1,2}\s?%\s*off|save\s+(?:up to\s+)?(?:\$\s?[\d,.]+|\d{1,2}\s?%)|only\s+\$\s?[\d,.]+|starting at\s+\$\s?[\d,.]+|\$\s?[\d,]+\.\d\d\s*(?:ea|each)?\b)/i;
const ENDS_RE = /(?:expires?|valid (?:until|through|thru)|ends|good (?:through|thru)|through|thru)\s*:?\s*(\d{1,2}\/\d{1,2}\/\d{2,4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4})/i;
function findDeals(html, who, url) {
  const text = String(html || '').replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<\/(p|div|li|h\d|tr|section|article)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#0?39;/g, "'").replace(/[ \t]+/g, ' ');
  const lines = text.split('\n').map((l) => l.trim()).filter((l) => l.length > 3), parts = partIndex().byPn, out = [], seen = new Set();
  for (let i = 0; i < lines.length; i++) {
    const m = DEAL_RE.exec(lines[i]); if (!m) continue;
    const ctx = lines.slice(Math.max(0, i - 1), i + 2).join(' • ').slice(0, 320), title = (lines[i].length < 12 && i ? lines[i - 1] + ' ' + lines[i] : lines[i]).slice(0, 140);
    let pn = '', mine = null; for (const tok of ctx.split(/[\s,;:()]+/)) { const k = normPn(tok); if (k.length >= 5 && k.length <= 18 && /\d/.test(k) && /[A-Z]/i.test(tok + 'x')) { if (parts.has(k)) { pn = parts.get(k).f.pn; mine = parts.get(k); break; } if (!pn && /[A-Z]/i.test(tok) && /\d{3}/.test(tok)) pn = tok; } }
    const pm = /\$\s?([\d,]+(?:\.\d\d)?)/.exec(m[0]) || /\$\s?([\d,]+\.\d\d)/.exec(ctx), em = ENDS_RE.exec(ctx), key = title.toLowerCase() + '|' + pn; if (seen.has(key)) continue; seen.add(key);
    let ends = ''; if (em) { const d = new Date(em[1]); if (!isNaN(d)) ends = dstr(d); }
    out.push({ who, title, pn, price: pm && !/off|save/i.test(m[0]) ? num(pm[1]) : '', offer: m[0], ends, url, mine: !!mine });
    if (out.length >= 40) break;
  }
  return out;
}
// PDF flyers linked from a specials page (at most three per competitor)
function flyerLinks(html, pageUrl) {
  const out = [], a = /<a\b[^>]*href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]{0,300}?)<\/a>/gi; let m, base; try { base = new URL(pageUrl); } catch (_) { return out; }
  while ((m = a.exec(html)) && out.length < 3) { let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), base); } catch (_) { continue; } if (u.protocol !== 'https:' || !/\.pdf$/i.test(u.pathname)) continue; const s = u.toString(); if (!out.includes(s)) out.push(s); }
  return out;
}
async function flyerDeals(who, link) {
  const host = new URL(link).host, wait = 1300 - (Date.now() - (_lastHit.get(host) || 0)); if (wait > 0) await pause(wait); _lastHit.set(host, Date.now());
  const r = await HOST.webBytes(link); if (!r || r.status !== 200 || !r.text) return null;
  const buf = b64buf(r.text); let text = await pdfToText(buf.slice(0)); if (text.replace(/\s/g, '').length < 40) text = await pdfOcrText(buf.slice(0));     // a flyer that is only a picture: the phone can still read the print
  return findDeals(text, who, link).map((d) => Object.assign(d, { flyer: true }));
}
const dealKey = (who, title, pn, price) => [who, title, normPn(pn), num(price) || ''].join('|').toLowerCase();
async function refreshBoard(onStep) { const items = [], states = []; let n = 0; for (const [who, url] of RIVALS) { if (onStep) onStep(++n, RIVALS.length, who); const r = await politeGet(url); const blocked = !r.status || r.status >= 400 || looksBlocked(r.status, r.text); const found = blocked ? [] : findDeals(r.text, who, url); let flyers = 0;
    if (!blocked && HOST.webBytes) for (const link of flyerLinks(r.text, url)) { try { const more = await flyerDeals(who, link); if (more) { flyers++; for (const d of more) if (!found.some((x) => x.title === d.title && x.pn === d.pn)) found.push(d); } } catch (e) { /* one unreadable flyer does not stop the rest */ } }
    states.push({ who, url, state: blocked ? (r.status === 0 ? 'no answer' : 'blocked') : found.length ? 'found' : 'nothing advertised', n: found.length, flyers }); items.push(...found); } DB.put('board', 'board', { at: Date.now(), items, states }); return items.length; }
function saveBoardDeal(it) { const have = new Set(miscIn(/deal/i).map((m) => { const d = dealOf(m); return dealKey(d.who, m.f.name, d.pn, d.price); })); if (have.has(dealKey(it.who, it.title, it.pn, it.price))) return false; DB.put('misc', null, { db: dbNameFor(/deal/i, 'Competitor Deals'), name: it.title, x: { Competitor: it.who, 'Part Number': it.pn, Price: it.price, Expires: it.ends, Link: it.url } }); return true; }
const _dealsScreen = SCREENS.deals;
SCREENS.deals = () => {
  const seg = '<div class="seg" style="max-width:340px"><button class="' + (S.f.dtab !== 'board' ? 'on' : '') + '" data-a="filter" data-k="dtab" data-v="">Saved deals</button><button class="' + (S.f.dtab === 'board' ? 'on' : '') + '" data-a="filter" data-k="dtab" data-v="board">Board</button></div>';
  if (S.f.dtab !== 'board') return seg + _dealsScreen();
  const b = DB.get('board'), items = b ? b.f.items || [] : [], mine = items.filter((x) => x.mine);
  return seg + '<div class="bar"><div class="grow muted small">' + (b ? 'Read ' + ago(num(b.f.at)) + '. ' + items.length + ' offers, ' + mine.length + ' on parts you sell.' : 'What competitors are advertising on their specials pages.') + '</div>' + (canFetch() ? '<button class="btn ink" data-a="board-refresh">' + (b ? 'Read again' : 'Read their pages') + '</button>' : '') + (mine.length ? '<button class="btn" data-a="board-save-mine">Save the ' + mine.length + ' on my parts</button>' : '') + '</div>' + (canFetch() ? '' : '<div class="banner">Reading competitor pages runs in the installed phone and PC apps. What they find syncs here.</div>') +
    (b ? '<div class="list">' + (b.f.states || []).map((s) => '<div class="group"><span>' + esc(s.who) + '</span><span>' + esc((s.state === 'found' ? s.n + ' offers' : s.state) + (s.flyers ? ', ' + s.flyers + (s.flyers === 1 ? ' flyer read' : ' flyers read') : '')) + '</span></div>' + items.map((it, i) => [it, i]).filter(([it]) => it.who === s.who).map(([it, i]) => '<div class="row"><span class="tone ' + (it.mine ? 'bad' : '') + '"></span><span class="grow"><div class="t wrap" style="font-weight:500">' + linkify(it.title) + '</div><div class="s">' + esc([it.flyer ? 'from a flyer' : '', it.offer, it.pn, it.ends ? 'until ' + niceDate(it.ends) : ''].filter(Boolean).join('  •  ')) + '</div></span>' + (it.mine ? pill('you sell this', 'bad') : '') + '<button class="btn sm" data-a="board-save" data-i="' + i + '">Save</button>' + ext(it.url, ic('next'), 'icon-btn') + '</div>').join('')).join('') + '</div>' : '');
};
Object.assign(ACT, {
  'board-refresh': async (el) => { el.disabled = true; try { const n = await refreshBoard((d, t, who) => { el.textContent = d + ' of ' + t; }); toast(n + ' offers found'); } catch (e) { oops(e, 'Reading competitor pages'); } renderMain(); },
  'board-save': (el) => { const it = (DB.get('board').f.items || [])[+el.dataset.i]; toast(saveBoardDeal(it) ? 'Saved to deals' : 'Already in your deals'); },
  'board-save-mine': () => { let n = 0; for (const it of DB.get('board').f.items || []) if (it.mine && saveBoardDeal(it)) n++; toast(n ? n + ' saved to deals' : 'Those are already in your deals'); renderMain(); },
});
