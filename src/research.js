// ===== research.js — what the web knows about a part beyond its price, and the common parts for each truck model =====
// 1. Cross-references: the other numbers a shop says a part replaces or is also sold as.
// 2. Fitment: the truck models and engines a shop says it fits.
// 3. Specs: the facts a product page lists (size, thread, weight and so on).
// 4. A catalogue of the 100 most commonly replaced parts, looked up for each truck model.
// Everything here is read from shop pages, kept apart from what you typed, and labelled as from the web.

const TRUCK_MODELS = [
  ['Kenworth', ['T680', 'T880', 'W900', 'T800', 'T660', 'W990', 'T600', 'T2000', 'T370', 'T270']],
  ['Peterbilt', ['579', '389', '567', '379', '386', '387', '388', '367', '589', '337', '348']],
  ['Freightliner', ['Cascadia', 'Columbia', 'Coronado', 'Century', 'Classic XL', 'M2 106', 'M2 112', '114SD', '122SD']],
  ['Volvo', ['VNL', 'VNR', 'VNM', 'VHD', 'VNX']],
  ['Mack', ['Anthem', 'Pinnacle', 'Granite', 'Vision', 'CH613', 'CXU613']],
  ['International', ['LT', 'ProStar', 'LoneStar', '9900i', '9400i', 'HX', 'RH', 'HV', 'MV', '4300']],
  ['Western Star', ['4900', '5700XE', '49X', '47X', '4700']],
];
const ENGINES = ['MX-13', 'MX-11', 'X15', 'ISX15', 'ISX12', 'ISX', 'X12', 'N14', 'M11', 'ISM', 'ISL', 'L9', 'ISC', 'ISB', 'B6.7', 'PX-9', 'PX-7', 'DD13', 'DD15', 'DD16', 'Series 60', 'D13', 'D11', 'D16', 'MP8', 'MP7', 'MP10', 'C15', 'C13', 'C12', '3406E', 'A26', 'MaxxForce 13', 'N13'];
const SOLO_MODELS = /^(T\d{3,4}|W\d{3}|VN[LRMX]|VHD|Cascadia|ProStar|LoneStar|C[HX]U?613|M2 1\d\d|1[12]\dSD|5700XE|4[79]X|99?[04]00i)$/;   // names that mean a truck even without the make in front
const rxOf = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[\s-]+/g, '[\\s-]?');
let _fitRx = null;
function fitRx() {
  if (_fitRx) return _fitRx; const models = [];
  for (const [make, list] of TRUCK_MODELS) for (const m of list) models.push({ name: make + ' ' + m, re: new RegExp(SOLO_MODELS.test(m) ? '(?<![A-Za-z0-9])' + rxOf(m) + '(?![A-Za-z0-9])' : rxOf(make) + '\\b[^.;]{0,60}?(?<![A-Za-z0-9])' + rxOf(m) + '(?![A-Za-z0-9])', 'i') });
  return (_fitRx = { models, engines: ENGINES.map((e) => ({ name: e, re: new RegExp('(?<![A-Za-z0-9])' + rxOf(e) + '(?![A-Za-z0-9])', 'i') })) });
}
// which trucks and engines a piece of text names
function fitsOf(text) { text = String(text || ''); const R = fitRx(); return { models: R.models.filter((m) => m.re.test(text)).map((m) => m.name).slice(0, 24), engines: R.engines.filter((e) => e.re.test(text)).map((e) => e.name).slice(0, 12) }; }
// the other part numbers a text says this one replaces or is also sold as
const XREF_LABEL = /\b(replaces|replacement for|cross[- ]?references?|interchanges?(?: with)?|interchange (?:part )?numbers?|supersedes|superseded by|oem? (?:part )?(?:numbers?|#|no\.?)|alternate (?:part )?numbers?|also known as|equivalent to|compatible (?:part )?numbers?)\b\s*[:#-]?\s*/gi;
function xrefsOf(text, pn) {
  text = String(text || ''); const own = normPn(pn), out = [], seen = new Set([own]); let m; XREF_LABEL.lastIndex = 0;
  while ((m = XREF_LABEL.exec(text)) && out.length < 16) {
    const chunk = text.slice(m.index + m[0].length, m.index + m[0].length + 220).split(/(?<=[a-z])\.\s|\s(?:fits|for use|features|description|specifications|warranty|price|ships|in stock)\b/i)[0];
    for (const tok of chunk.match(/[A-Za-z0-9][A-Za-z0-9\-\/]{3,19}/g) || []) {
      const k = normPn(tok); if (seen.has(k) || !/\d/.test(tok) || k.length < 4 || k.length > 18 || (/^\d+$/.test(k) && k.length < 5) || /^(19|20)\d\d$/.test(k) || /^\d+(st|nd|rd|th|in|mm|cm|ft|lb|lbs|oz|psi|pk|pcs?|v)$/i.test(tok)) continue;
      seen.add(k); out.push(tok.toUpperCase()); if (out.length >= 16) break;
    }
  }
  return out;
}
// the facts a product page lists: from its structured data, and from a two-column table or list on a single-product page
const SPEC_SKIP = /price|qty|quantity|availab|stock|ship|review|rating|sku|warranty|return|condition|seller|sold by|upc|gtin|msrp|core|brand|manufacturer|part (number|#|no)|mpn|item (number|#)|^model$|categor/i;
function specsOf(html, pn) {
  const out = [], seen = new Set(), key = normPn(pn), re = pnRegex(pn), clean = (s) => htmlToText(String(s == null ? '' : s)).slice(0, 90);
  const add = (k, v) => { k = clean(k).replace(/[:\s]+$/, ''); v = clean(v); const id = k.toLowerCase(); if (!k || !v || k.length > 40 || v.length > 80 || seen.has(id) || SPEC_SKIP.test(k) || /^\d+$/.test(k) || out.length >= 24) return; seen.add(id); out.push([k, v]); };
  const prods = ldProducts(html), mine = prods.find((p) => [p.mpn, p.sku, p.productID].filter((v) => typeof v === 'string' || typeof v === 'number').map(normPn).includes(key) || re.test(String(p.name || '')));
  if (mine) {
    const q = (v) => v && typeof v === 'object' ? [v.value, v.unitText || v.unitCode].filter((x) => x != null && x !== '').join(' ') : v;
    for (const a of [].concat(mine.additionalProperty || [])) if (a && typeof a === 'object') add(a.name, q(a));
    for (const [k, l] of [['weight', 'Weight'], ['height', 'Height'], ['width', 'Width'], ['depth', 'Depth'], ['material', 'Material'], ['color', 'Color'], ['size', 'Size']]) if (mine[k]) add(l, q(mine[k]));
  }
  if (mine && prods.length <= 3) {
    let m; const tr = /<tr[^>]*>\s*<t[hd][^>]*>([\s\S]{1,200}?)<\/t[hd]>\s*<td[^>]*>([\s\S]{1,300}?)<\/td>\s*<\/tr>/gi; while ((m = tr.exec(html)) && out.length < 24) add(m[1], m[2]);
    const dl = /<dt[^>]*>([\s\S]{1,200}?)<\/dt>\s*<dd[^>]*>([\s\S]{1,300}?)<\/dd>/gi; while ((m = dl.exec(html)) && out.length < 24) add(m[1], m[2]);
  }
  return out;
}
// all three for one page. Only the product's own name and description, and sentences that talk about fitment, are read for
// trucks and engines: a shop's menu lists every make and would otherwise make every part "fit" everything.
function researchOf(html, pn) {
  const key = normPn(pn), re = pnRegex(pn), mine = ldProducts(html).find((p) => [p.mpn, p.sku, p.productID].filter((v) => typeof v === 'string' || typeof v === 'number').map(normPn).includes(key) || re.test(String(p.name || '')));
  const text = htmlToText(html), own = mine ? htmlToText(String(mine.name || '') + '. ' + String(mine.description || '')) : '';
  const about = (text.match(/\b(fits|fitment|compatible with|applications?|for use (?:on|with|in)|vehicle fit)\b[^.]{0,400}/gi) || []).slice(0, 8).join('. ');
  return { specs: specsOf(html, pn), xrefs: xrefsOf(own + '. ' + (mine ? text : ''), pn), fits: fitsOf(own + '. ' + about) };
}
// several shops' pages into one answer: the longest spec list, numbers and trucks named by the most shops first
function mergeResearch(list) {
  list = list.filter(Boolean); const count = (get) => { const n = new Map(); for (const r of list) for (const v of new Set(get(r))) n.set(v, (n.get(v) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1]).map(([v]) => v); };
  return { specs: list.map((r) => r.specs).sort((a, b) => b.length - a.length)[0] || [], xrefs: count((r) => r.xrefs).slice(0, 16), fits: { models: count((r) => r.fits.models).slice(0, 24), engines: count((r) => r.fits.engines).slice(0, 12) } };
}

// ---------- on the part page ----------
function researchPanel(p) {
  const r = priceRec(p.f.pn), w = r && r.f.web; if (!w || !((w.specs || []).length || (w.xrefs || []).length || (w.fits && (w.fits.models.length || w.fits.engines.length)))) return '';
  const parts = partIndex().byPn, tag = (s) => '<span class="pill">' + esc(s) + '</span>';
  return '<section class="col" style="gap:8px"><h2>From the web</h2>' +
    ((w.xrefs || []).length ? '<div class="muted small">Also sold as, or replaces</div><div class="chips" style="flex-wrap:wrap">' + w.xrefs.map((x) => parts.has(normPn(x)) ? '<button class="chip" data-a="open-pn" data-pn="' + esc(x) + '">' + esc(x) + '</button>' : tag(x)).join('') + '</div>' : '') +
    (w.fits && w.fits.models.length ? '<div class="muted small">Shops say it fits</div><div class="chips" style="flex-wrap:wrap">' + w.fits.models.map(tag).join('') + '</div>' : '') +
    (w.fits && w.fits.engines.length ? '<div class="muted small">Engines named</div><div class="chips" style="flex-wrap:wrap">' + w.fits.engines.map(tag).join('') + '</div>' : '') +
    ((w.specs || []).length ? kv(w.specs.map(([k, v]) => [k, v])) : '') +
    '<div class="muted small">Read from shop pages when the part was last looked up. Check before you rely on it.</div></section>';
}
SECTIONS.part.splice(1, 0, (p) => partTab() === 'overview' ? researchPanel(p) : '');
// on a truck: parts in your list that shops say fit this model
SECTIONS.truck.push((t) => {
  const model = [t.f.make, t.f.model].filter(Boolean).join(' ').toLowerCase().replace(/\s+/g, ' '); if (!model) return '';
  const rows = DB.all('part').filter((p) => (p.f.fitsModels || []).some((m) => m.toLowerCase() === model)).slice(0, 12); if (!rows.length) return '';
  return '<section class="col" style="gap:8px"><h2>Parts shops say fit this model <span class="muted">' + rows.length + '</span></h2><div class="list">' + rows.map((p) => row('part', p.id, p.f.pn, p.f.desc || '', p.f.price ? '<span class="num">' + money(p.f.price) + '</span>' : '', kico('part'))).join('') + '</div></section>';
});

// ---------- the 100 most commonly replaced parts, looked up for a truck model ----------
const PART_TYPES = [
  ['Filters', ['oil filter', 'fuel filter', 'fuel water separator filter', 'primary air filter', 'secondary air filter', 'cabin air filter', 'coolant filter', 'DEF filter', 'DPF filter', 'crankcase ventilation filter', 'transmission filter', 'air dryer cartridge']],
  ['Brakes', ['brake shoe kit', 'brake drum', 'brake chamber', 'automatic slack adjuster', 'brake rotor', 'air disc brake pads', 'S-cam', 'brake hardware kit', 'ABS wheel speed sensor', 'ABS modulator valve', 'relay valve', 'foot brake valve', 'gladhand', 'air brake hose']],
  ['Engine', ['serpentine belt', 'belt tensioner', 'idler pulley', 'water pump', 'thermostat', 'fan clutch', 'turbocharger', 'EGR valve', 'EGR cooler', 'fuel injector', 'fuel pump', 'oil pan gasket', 'valve cover gasket', 'engine mount', 'radiator hose', 'coolant level sensor', 'oil pressure sensor', 'NOx sensor', 'DEF pump', 'DEF doser', 'exhaust flex pipe']],
  ['Cooling and air', ['radiator', 'charge air cooler', 'AC condenser', 'AC compressor', 'receiver drier', 'blower motor', 'heater core', 'air compressor', 'air governor']],
  ['Electrical', ['alternator', 'starter', 'battery cable', 'headlight assembly', 'tail light', 'marker light', 'turn signal light', 'fog light', 'wiper motor', 'turn signal switch', 'ignition switch', 'window regulator']],
  ['Chassis', ['shock absorber', 'cab shock absorber', 'air spring', 'cab air spring', 'leveling valve', 'torque rod', 'king pin kit', 'tie rod end', 'drag link', 'steering gear', 'power steering pump', 'U-joint', 'carrier bearing', 'wheel seal', 'wheel bearing', 'clutch kit', 'clutch brake', 'fifth wheel rebuild kit']],
  ['Cab and body', ['wiper blade', 'windshield', 'door mirror', 'mirror glass', 'hood', 'hood latch', 'bumper', 'grille', 'fender', 'mud flap', 'door handle', 'door seal', 'fuel cap', 'hood strut']],
];
const TYPE_LIST = [].concat(...PART_TYPES.map(([g, list]) => list.map((t) => [g, t])));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const mpId = (model, type) => 'mp-' + slug(model) + '--' + slug(type);
function allModels() { const out = TRUCK_MODELS.map(([make, list]) => [make, list.map((m) => make + ' ' + m)]), known = new Set([].concat(...out.map((x) => x[1])).map((m) => m.toLowerCase())), mine = []; for (const t of DB.all('truck')) { const m = [t.f.make, t.f.model].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim(); if (t.f.make && t.f.model && !known.has(m.toLowerCase())) { known.add(m.toLowerCase()); mine.push(m); } } if (mine.length) out.push(['Other trucks of yours', mine]); return out; }
async function webSearch(query, pn) {
  const q = encodeURIComponent(query), engines = ['https://html.duckduckgo.com/html/?q=' + q, 'https://www.bing.com/search?q=' + q]; if (_searchTurn++ % 2) engines.reverse();
  let found = [], refused = 0;
  for (const e of engines) { if (found.length >= 3) break; const r = await politeGet(e); if (!r.status || looksBlocked(r.status, r.text)) { refused++; continue; } found = found.concat(searchLinks(r.text || '', pn)).filter((u, i, a) => a.findIndex((x) => new URL(x).host === new URL(u).host) === i); }
  return { links: found, refused: refused === engines.length };
}
// products on a page that are this kind of part: the name has to say so, and a page that names the truck counts for more
function typeCandidates(html, model, type, url) {
  const words = type.toLowerCase().split(/[\s-]+/).filter((w) => w.length > 1), need = words.length <= 2 ? words.length : words.length - 1, out = [];
  const text = htmlToText(html), named = fitsOf(text).models.some((m) => m.toLowerCase() === model.toLowerCase()) || text.toLowerCase().includes(model.toLowerCase());
  for (const p of ldProducts(html)) {
    const pn = String(p.mpn || p.sku || '').trim(), name = htmlToText(String(p.name || '')).slice(0, 140), nm = name.toLowerCase().replace(/-/g, ' '); if (normPn(pn).length < 4 || pn.length > 24 || !/\d/.test(pn) || /\s/.test(pn)) continue;
    const hit = words.filter((w) => nm.includes(w) || nm.includes(w.replace(/s$/, ''))).length; if (hit < need) continue; const kind = listingKind(name); if (kind.used || kind.core) continue;
    const o = [].concat(p.offers || [])[0] || {}, price = num(o.price != null ? o.price : o.lowPrice), brand = p.brand && typeof p.brand === 'object' ? p.brand.name : p.brand, inName = name.toLowerCase().includes(model.toLowerCase().split(' ').pop());
    out.push({ pn, name, brand: typeof brand === 'string' ? brand.slice(0, 50) : '', price: price > 0 && price < 100000 ? Math.round(price * 100) / 100 : '', url: (typeof o.url === 'string' && /^https:/.test(o.url) ? o.url : typeof p.url === 'string' && /^https:/.test(p.url) ? p.url : url), site: siteName(url), maker: !!p.mpn, score: hit / words.length + (inName ? 2 : named ? 1 : 0) + (p.mpn ? 0.3 : 0) + (kind.reman ? -0.5 : 0) });
  }
  return out;
}
// a page about one product that does not declare it for search engines: go by its title and a printed "Part #"
function titleCandidate(html, model, type, url) {
  const words = type.toLowerCase().split(/[\s-]+/).filter((w) => w.length > 1), meta = (prop) => { const m = new RegExp('<meta[^>]+(?:property|name|itemprop)=["\']' + prop + '["\'][^>]*content=["\']([^"\']+)["\']', 'i').exec(html) || new RegExp('<meta[^>]+content=["\']([^"\']+)["\'][^>]*(?:property|name|itemprop)=["\']' + prop + '["\']', 'i').exec(html); return m ? htmlToText(m[1]) : ''; };
  const title = meta('og:title') || htmlToText((/<h1[^>]*>([\s\S]{3,300}?)<\/h1>/i.exec(html) || [])[1] || '') || htmlToText((/<title[^>]*>([^<]{4,200})<\/title>/i.exec(html) || [])[1] || ''), tl = title.toLowerCase().replace(/-/g, ' ');
  if (words.filter((w) => tl.includes(w) || tl.includes(w.replace(/s$/, ''))).length < words.length) return [];
  const kind = listingKind(title); if (kind.used || kind.core) return [];
  const text = htmlToText(html), m = /\b(?:mfr\.?|manufacturer|mpn|part|item|model|sku)\s*(?:part\s*)?(?:(?:number|no\.?|num\.?|#)\s*[:#]?|[:#])\s*([A-Za-z0-9][A-Za-z0-9\-]{3,19})\b/i.exec(text), pn = meta('mpn') || meta('sku') || meta('product:retailer_item_id') || (m ? m[1] : '');
  if (normPn(pn).length < 4 || !/\d/.test(pn) || /\s/.test(pn)) return [];
  const price = num(meta('product:price:amount') || meta('og:price:amount') || meta('price')), ml = model.toLowerCase(), named = tl.includes(ml.split(' ').pop()) ? 2 : text.toLowerCase().includes(ml) ? 1 : 0;
  return [{ pn: pn.toUpperCase(), name: title.slice(0, 140), brand: meta('product:brand') || meta('og:brand') || '', price: price > 0 && price < 100000 ? Math.round(price * 100) / 100 : '', url, site: siteName(url), maker: !!meta('mpn'), score: 0.8 + named }];
}
// links on a listing page whose text names this kind of part: the product pages worth opening
function typeLinks(html, type, pageUrl) {
  const words = type.toLowerCase().split(/[\s-]+/).filter((w) => w.length > 1), out = [], a = /<a\b[^>]*href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]{0,500}?)<\/a>/gi; let m, base; try { base = new URL(pageUrl); } catch (_) { return out; }
  while ((m = a.exec(html)) && out.length < 2) { let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), base); } catch (_) { continue; } if (u.protocol !== 'https:' || u.host !== base.host || u.pathname === base.pathname || /\/(search|cart|login|account|blog|category|categories|collections)\b/i.test(u.pathname)) continue; const t = (htmlToText(m[2]) + ' ' + decodeURIComponent(u.pathname)).toLowerCase().replace(/-/g, ' '); if (words.every((w) => t.includes(w)) && !out.includes(u.toString())) out.push(u.toString()); }
  return out;
}
// ---------- parts shops that answer a search of their own catalogue ----------
// These shops run on a platform that gives search results, and each product's details, as plain data. That is far more
// dependable than reading a web page, so they are asked first for prices and are the source for the truck-model lists.
const SHOPIFY_SHOPS = [['All Pro Diesel', 'allprodiesel.net'], ['Diesel Parts Direct', 'www.dieselpartsdirect.com'], ['Iowa 80', 'www.iowa80.com'], ['KLM Performance', 'klmperformance.com'], ['Diesel Oil Filters', 'www.dieseloilfilters.com'], ['Diesel Power Products', 'www.dieselpowerproducts.com']];
// null means the shop did not answer; an empty list means it answered and has nothing
// catalogue shops: the built-in ones, plus shops a web search turned up that run the same kind of catalogue and stated a price (learned, kept on this device)
let LEARNED_SHOPS = [], SHOP_BAN = [], SFX_USER = {};
// a shop you marked "never ask" is left out of every lookup, by its name or its web address
const shopBanned = (name) => SHOP_BAN.includes(String(name || '').toLowerCase());
const allShops = () => SHOPIFY_SHOPS.concat(LEARNED_SHOPS.filter((x) => !SHOPIFY_SHOPS.some((y) => y[1] === x[1]))).filter((x) => !shopBanned(x[0]));
const shopRank = (name) => { const s = typeof SHOP_SCORE !== 'undefined' && SHOP_SCORE[name]; return s ? num(s.hit) : 0; };
function learnShop(url) {
  let host; try { host = new URL(url).host; } catch (_) { return; } if (allShops().some((x) => x[1] === host)) return;
  LEARNED_SHOPS.push([host.replace(/^www\./, ''), host]); if (LEARNED_SHOPS.length > 12) { LEARNED_SHOPS.sort((a, b) => shopRank(b[0]) - shopRank(a[0])); LEARNED_SHOPS.length = 12; }
  if (typeof DISK !== 'undefined' && DISK) DISK.kvSet('shopsLearned', LEARNED_SHOPS);
}
// ---------- dealer numbers: PACCAR adds the maker's code to the end of a vendor's number (5679573CUM is Cummins 5679573) ----------
// The codes are learned from your own knowledge pages (a supplier page whose parts share an ending), plus three that say it themselves.
const SUFFIX_SEED = { CUM: 'Cummins', CAT: 'Caterpillar', MMM: '3M' };
const sfxOf = (pn) => { const m = /^(.*\d)-?([A-Z]{3})$/.exec(String(pn || '').toUpperCase().trim()); return m && normPn(m[1]).length >= 4 ? { base: m[1].replace(/-$/, ''), sfx: m[2] } : null; };
const cleanBrand = (s) => String(s || '').replace(/\([^)]*\)/g, ' ').replace(/\b(inc|llc|ltd|corp|co|mfg|company|corporation|heavy duty truck program|division of.*)\b\.?/gi, ' ').replace(/[,.;:]+/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ');
let _sfx = null, _sfxN = -1;
function dealerSuffixes() {
  const ms = DB.all('misc'); if (_sfx && _sfxN === ms.length) return _sfx; const votes = new Map();
  for (const m of ms) { if (!/knowledge/i.test(m.f.db || '')) continue; const x = m.f.x || {}, parts = String(x['Related Parts'] || x.Parts || '').split(/[,;\s]+/).filter(Boolean); if (!parts.length) continue;
    const who = cleanBrand(String(x['Related Companies'] || '').split(/[;,]/)[0] || String(m.f.name || '').split(/\s[—–-]\s/)[0]); if (!who) continue;
    const c = new Map(); for (const p of parts) { const s = sfxOf(p); if (s) c.set(s.sfx, (c.get(s.sfx) || 0) + 1); }
    for (const [s, n] of c) if (n >= 2 && n >= parts.length * 0.6) { const v = votes.get(s) || new Map(); v.set(who, (v.get(who) || 0) + n); votes.set(s, v); } }
  const out = {}; for (const [s, v] of votes) out[s] = [...v].sort((a, b) => b[1] - a[1])[0][0];
  _sfxN = ms.length; _sfx = Object.assign(out, SUFFIX_SEED, SFX_USER); for (const k in _sfx) if (!_sfx[k]) delete _sfx[k];      // your own corrections win; an ending you removed stays removed
  return _sfx;
}
function dealerBase(pn) {
  const s = sfxOf(pn); if (!s) return null; const brand = dealerSuffixes()[s.sfx]; if (!brand) return null;
  return { base: s.base, brand, re: new RegExp('(?<![A-Za-z0-9])' + brand.split(' ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z0-9])', 'i') };
}
// ---------- a truck's VIN, read by the public NHTSA decoder: fills in year, make, model and engine where they are blank ----------
// the ninth character of a North American VIN is a check on the other sixteen: true, false, or null when it is not a 17-character VIN
function vinOk(vin) { const v = String(vin || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v.length !== 17 || /[IOQ]/.test(v)) return v.length === 17 ? false : null; const val = '0123456789.ABCDEFGH..JKLMN.P.R..STUVWXYZ', w = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2]; let sum = 0; for (let i = 0; i < 17; i++) { const c = v[i], n = /\d/.test(c) ? +c : 'ABCDEFGH'.includes(c) ? 'ABCDEFGH'.indexOf(c) + 1 : 'JKLMN'.includes(c) ? 'JKLMN'.indexOf(c) + 1 : c === 'P' ? 7 : c === 'R' ? 9 : 'STUVWXYZ'.indexOf(c) + 2; sum += n * w[i]; } const chk = sum % 11; return v[8] === (chk === 10 ? 'X' : String(chk)); }
const vinWord = (s) => String(s || '').trim().toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());
async function decodeVin(vin) {
  const v = String(vin || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v.length !== 17) return null;
  const r = await politeGet('https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/' + v + '?format=json', false, true); let o; try { o = JSON.parse(r.text).Results[0]; } catch (_) { return null; } if (!o || !(o.Make || o.ModelYear)) return null;
  const eng = [vinWord(o.EngineManufacturer), o.EngineModel, o.DisplacementL ? (Math.round(+o.DisplacementL * 10) / 10) + 'L' : ''].filter(Boolean).join(' ');
  return { year: +o.ModelYear || '', make: vinWord(o.Make), model: String(o.Model || '').trim(), engine: eng, body: String(o.BodyClass || '').trim(), gvwr: String(o.GVWR || '').replace(/\s+/g, ' ').trim(), drive: String(o.DriveType || '').trim(), brakes: String(o.BrakeSystemType || '').trim(), fuel: String(o.FuelTypePrimary || '').trim(), built: [o.PlantCity, o.PlantState].filter(Boolean).map(vinWord).join(', ') };
}
async function fillTruck(id) {
  const t = DB.get(id); if (!t || !t.f.vin) return null; const d = await decodeVin(t.f.vin); if (!d) return null;
  const patch = { vinInfo: d, vinAt: Date.now() }; for (const k of ['year', 'make', 'model', 'engine']) if (!t.f[k] && d[k]) patch[k] = d[k];
  DB.put('truck', id, patch);
  if (!DB.get(id)) return null; try { const now = DB.get(id).f, rc = await recallsFor(now.make || d.make, d.model || now.model, now.year || d.year); if (rc) DB.put('truck', id, { recalls: rc }); } catch (_) {}
  return d;
}
// Safety recalls on record with NHTSA for a year, make and model. This is every recall for that model year, not a check of one VIN: whether a given truck had the work done is something only the dealer system knows.
async function recallsFor(make, model, year) {
  make = String(make || '').trim(); model = String(model || '').trim().split(/\s+/)[0]; year = parseInt(year, 10); if (!make || !model || !(year > 1980)) return null;
  const r = await politeGet('https://api.nhtsa.gov/recalls/recallsByVehicle?make=' + encodeURIComponent(make) + '&model=' + encodeURIComponent(model) + '&modelYear=' + year, false, true); let o; try { o = JSON.parse(r.text); } catch (_) { return null; } const rs = o && (o.results || o.Results); if (!Array.isArray(rs)) return null;
  const list = rs.map((x) => ({ id: String(x.NHTSACampaignNumber || ''), part: String(x.Component || '').replace(/\s+/g, ' ').trim().slice(0, 90), text: String(x.Summary || '').replace(/\s+/g, ' ').trim().slice(0, 320), fix: String(x.Remedy || '').replace(/\s+/g, ' ').trim().slice(0, 240), date: String(x.ReportReceivedDate || '').slice(0, 10) })).filter((x) => x.id).sort((a, b) => b.id.localeCompare(a.id));
  return { at: Date.now(), n: list.length, for: year + ' ' + make + ' ' + model, list: list.slice(0, 15) };
}
// a shop's listing title as a description: the maker and the number are already their own fields, so they are taken off the front
function tidyName(name, pn, brand) { let s = String(name || '').replace(/\s+/g, ' ').trim(); if (!s) return ''; const esc2 = (x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), num2 = normPn(pn).split('').map(esc2).join('[-\\s./]?');
  if (!num2) return s;
  for (let i = 0; i < 3; i++) { const b = String(brand || '').trim(); if (b) s = s.replace(new RegExp('^(genuine\\s+|oem\\s+|new\\s+)?' + esc2(b) + '(?![A-Za-z0-9])[\\s,:|-]*', 'i'), ''); s = s.replace(new RegExp('^(?:part\\s*(?:no\\.?|number|#)\\s*)?' + num2 + '(?![A-Za-z0-9])[\\s,:|-]*', 'i'), ''); }
  s = s.replace(new RegExp('[\\s,:|(-]+' + num2 + '\\)?\\s*$', 'i'), '').replace(/^[\s,:|-]+|[\s,:|-]+$/g, '').trim();
  return s.length >= 4 ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
// trucks with a VIN that has never been read, a few at a time
async function fillTrucks(max) { let n = 0; for (const t of DB.all('truck')) { if (n >= (max || 15)) break; if (!t.f.vin || t.f.vinAt || String(t.f.vin).replace(/[^A-Za-z0-9]/g, '').length !== 17 || Store.isSample(t.id)) continue; try { if (!(await fillTruck(t.id))) DB.put('truck', t.id, { vinAt: Date.now() }); } catch (_) {} n++; } return n; }
async function shopSearch(host, q, limit) { const r = await politeGet('https://' + host + '/search/suggest.json?q=' + encodeURIComponent(q) + '&resources[type]=product&resources[limit]=' + (limit || 6), false, true); try { const ps = JSON.parse(r.text).resources.results.products; return Array.isArray(ps) ? ps : null; } catch (_) { return null; } }
// Most shops answer a search but hand out no product file. Once a shop has shown that, the two requests that would fail are skipped for two weeks, which is most of the time a lookup used to spend on that shop.
let NO_PROD = {};
async function shopProduct(host, path) {
  if (NO_PROD[host] && Date.now() - NO_PROD[host] < 14 * 864e5) return null;
  const o = await shopProductGet(host, path); if (!o) { NO_PROD[host] = Date.now(); if (typeof DISK !== 'undefined' && DISK) DISK.kvSet('shopNoProd', NO_PROD); } else if (NO_PROD[host]) delete NO_PROD[host];
  return o;
}
async function shopProductGet(host, path) {
  const base = 'https://' + host + String(path).split('?')[0];
  try { const o = JSON.parse((await politeGet(base + '.js', false, true)).text); if (o && o.variants) return o; } catch (_) {}
  // some shops do not hand out that file; the other form has the same facts with prices in dollars
  try { const o = JSON.parse((await politeGet(base + '.json', false, true)).text).product; if (o && o.variants) return { title: o.title, vendor: o.vendor, type: o.product_type, description: o.body_html, images: (o.images || []).map((i) => i && i.src).filter(Boolean), variants: o.variants.map((v) => ({ sku: v.sku, price: Math.round(num(v.price) * 100) })) }; } catch (_) {}
  return null;
}
const shopImage = (o) => { let i = o.featured_image || (o.images || [])[0] || ''; if (i && typeof i === 'object') i = i.src || i.url || ''; i = String(i || ''); return i.startsWith('//') ? 'https:' + i : /^https:/.test(i) ? i : ''; };
// one shop's price and details for an exact part number
async function shopSite(name, host, pn, alt) {
  // a dealer number: shops list the maker's own number far more often, so that is asked first; the dealer number is asked only when it finds nothing
  if (alt) { const r2 = await shopSite(name, host, alt.base); if (r2.state === 'no answer') return r2; if (r2.state === 'found' && alt.re.test(((r2.info || {}).brand || '') + ' ' + (r2.offers[0].title || ''))) { r2.offers.forEach((o) => { o.alt = true; }); return r2; } return shopSite(name, host, pn); }
  const key = normPn(pn), re = pnRegex(pn), ps = await shopSearch(host, pn, 5); if (!ps) return { site: name, state: 'no answer', offers: [] };
  for (const p of ps.filter((x) => re.test(String(x.title || '')) || re.test(String(x.handle || '').replace(/-/g, ' '))).slice(0, 2).concat(ps.slice(0, 1)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 2)) {
    let o = await shopProduct(host, p.url);
    // no product file at all: the search answer itself carries the title and price, and counts when its title shows this exact number
    if (!o && num(p.price) > 0 && (re.test(String(p.title || '')) || re.test(String(p.handle || '').replace(/-/g, ' ')))) o = { title: p.title, vendor: p.vendor, type: p.type, description: p.body, featured_image: p.featured_image || p.image, variants: [{ sku: '', price: Math.round(num(p.price_min || p.price) * 100) }], thin: true };
    if (!o) continue; const v = (o.variants || []).find((x) => normPn(x.sku) === key) || (re.test(String(o.title || '')) ? o.variants[0] : null); if (!v) continue;
    const title = String(o.title || '').replace(/\s+/g, ' ').trim(), price = Math.round(num(v.price)) / 100, kind = listingKind(title), url = 'https://' + host + String(p.url).split('?')[0], desc = htmlToText(o.description || '');
    if (!(price >= 1 && price <= 100000)) continue;
    return { site: name, state: 'found', offers: [Object.assign({ price, unit: kind.pack ? Math.round(price / kind.pack * 100) / 100 : price, title: title.slice(0, 140), url, how: 'listed price' }, kind)],
      info: { name: title.slice(0, 160), brand: String(o.vendor || '').slice(0, 60), desc: desc.slice(0, 400), image: shopImage(o), category: String(o.type || '').slice(0, 50), sure: true, more: { specs: [], xrefs: xrefsOf(desc, pn), fits: fitsOf(title + '. ' + desc) } } };
  }
  return { site: name, state: 'not listed', offers: [] };
}
// words in a part's kind that listings often leave out, and other words shops use for the same thing
const KIND_FILLER = new Set(['assembly', 'kit', 'automatic', 'absorber', 'rebuild', 'wheel', 'door']), KIND_ALSO = { headlight: ['headlight', 'headlamp'], light: ['light', 'lamp'], shock: ['shock'], drier: ['drier', 'dryer'], spring: ['spring', 'bag'], tensioner: ['tensioner'], 'u': ['u joint', 'ujoint', 'universal joint'], joint: ['joint'], cam: ['cam'], mirror: ['mirror'], pads: ['pad'] };
// the usual part of one kind for one truck model, from those shops' catalogues
async function discoverType(model, type, dbg) {
  const group = (TYPE_LIST.find((x) => x[1] === type) || ['Other'])[0], short = model.split(' ').slice(1).join(' ') || model, shortRe = new RegExp('(?<![A-Za-z0-9])' + rxOf(short) + '(?![A-Za-z0-9])', 'i');
  const words = type.toLowerCase().split(/[\s-]+/).filter((w) => w.length > 1 && !KIND_FILLER.has(w));
  const isKind = (t) => { t = String(t || '').toLowerCase().replace(/-/g, ' '); const k = listingKind(t); return !k.used && !k.core && words.every((w) => (KIND_ALSO[w] || [w]).some((x) => t.includes(x) || t.includes(x.replace(/s$/, '')))); };
  let cands = [], silent = 0;
  for (const [name, host] of allShops()) {
    let ps = await shopSearch(host, model + ' ' + type); if (!ps) { silent++; if (dbg) dbg.push(name + ' no answer'); continue; }
    if (!ps.some((p) => isKind(p.title) && shortRe.test(p.title))) ps = ps.concat((await shopSearch(host, short + ' ' + type)) || []);
    const seen = new Set(), hits = ps.filter((p) => { if (seen.has(p.url) || !isKind(p.title)) return false; seen.add(p.url); return true; }).map((p) => ({ p, named: shortRe.test(String(p.title || '')) ? 2 : shortRe.test(htmlToText(p.body || '')) ? 1 : 0 })).sort((a, b) => b.named - a.named).slice(0, 2);
    if (dbg) dbg.push(name + ' ' + ps.length + ' results, ' + hits.length + ' of this kind');
    for (const { p, named } of hits) {
      const o = await shopProduct(host, p.url), title = String((o && o.title) || p.title || '').replace(/\s+/g, ' ').trim(), okPn = (x) => normPn(x).length >= 4 && x.length <= 24 && /\d/.test(x) && !/\s/.test(x);
      // the shop's stock number if it has one; otherwise the part number written in the listing's title
      let pn = String((o && (o.variants[0] || {}).sku) || '').trim(); if (!okPn(pn)) pn = (title.match(/\b(?=[A-Z0-9-]*\d)(?=[A-Z0-9-]*[A-Z])[A-Z0-9][A-Z0-9-]{4,19}\b/) || [''])[0];
      if (dbg) dbg.push('  ' + (o ? 'sku "' + String((o.variants[0] || {}).sku || '') + '"' : 'no details') + ' -> ' + (pn || 'none') + ' | ' + title.slice(0, 70)); if (!okPn(pn) || (!o && !p.price)) continue;
      const price = o ? Math.round(num((o.variants[0] || {}).price)) / 100 : num(p.price), maker = normPn(title).includes(normPn(pn)), fit = named || (o && shortRe.test(htmlToText(o.description || '')) ? 1 : 0);
      cands.push({ pn: pn.toUpperCase(), name: title.slice(0, 140), brand: String((o && o.vendor) || p.vendor || '').slice(0, 50), price: price > 0 && price < 100000 ? price : '', url: 'https://' + host + String(p.url).split('?')[0], site: name, maker, score: fit + (maker ? 0.5 : 0) + (kindOf(title).reman ? -0.5 : 0) });
    }
  }
  const seen = new Set(); cands = cands.sort((a, b) => b.score - a.score).filter((c) => { const k = normPn(c.pn); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4);
  if (cands.some((c) => c.score >= 1)) cands = cands.filter((c) => c.score >= 1);   // when a listing names the truck, ones that only match by kind are dropped
  const refused = silent === allShops().length, best = cands[0] || {}, pick = ({ pn, name, brand, price, url, site, maker }) => ({ pn, name, brand, price, url, site, maker });
  if (!refused) DB.put('modelpart', mpId(model, type), Object.assign({ model, type, group, at: Date.now(), found: cands.length, sure: !!(best.score >= 1), alts: cands.slice(1).map(pick) }, cands.length ? pick(best) : { pn: '', name: '', brand: '', price: '', url: '', site: '', maker: false }));
  return { n: cands.length, refused, pn: best.pn || '', links: allShops().length - silent };
}
const kindOf = (t) => listingKind(t);
if (typeof window !== 'undefined') window.__discoverCheck = async (model, type) => { const t0 = Date.now(), dbg = [], r = await discoverType(model, type, dbg), f = (DB.get(mpId(model, type)) || { f: {} }).f; return JSON.stringify({ secs: Math.round((Date.now() - t0) / 1000), refused: r.refused, links: r.links, pages: dbg, found: r.n, pn: f.pn, name: f.name, price: f.price, site: f.site, sure: f.sure, alts: (f.alts || []).map((a) => a.pn + ' ' + a.site) }); };
const modelRows = (model) => TYPE_LIST.map(([group, type]) => ({ group, type, r: DB.get(mpId(model, type)) }));
const modelQueue = (models) => { const out = []; for (const m of models) for (const [, type] of TYPE_LIST) if (!DB.get(mpId(m, type))) out.push([m, type]); return out; };
function addModelPart(r) { const f = r.f; if (!f.pn) return null; const have = partIndex().byPn.get(normPn(f.pn)); if (have) { const fm = have.f.fitsModels || []; if (!fm.includes(f.model)) DB.put('part', have.id, { fitsModels: fm.concat(f.model) }); return have; } return DB.put('part', null, { pn: f.pn, desc: f.name, brand: f.brand, category: f.group, fitsModels: [f.model], webFilled: ['desc', 'brand', 'category'], src: 'Common parts for ' + f.model }); }

TOOL.modelcat = () => {
  const all = allModels(), make = S.f.mmake || all[0][0], models = (all.find((x) => x[0] === make) || all[0])[1], model = S.f.mmodel && models.includes(S.f.mmodel) ? S.f.mmodel : '', dis = RUN.on ? ' disabled' : '', parts = partIndex().byPn;
  const head = '<div id="price-run">' + runHtml() + '</div>' + (canFetch() ? '' : '<div class="banner">Lookups run in the installed phone and PC apps. What they find syncs here.</div>') +
    '<div class="chips">' + all.map(([m]) => chip('mmake', m === all[0][0] ? '' : m, m)).join('') + '</div>';
  if (!model) return head + (canFetch() ? '<div class="row-btns"><button class="btn ink" data-a="model-run" data-make="' + esc(make) + '"' + dis + '>Look up every ' + esc(make === 'Other trucks of yours' ? 'one of these' : make) + ' model</button><button class="btn" data-a="model-run" data-make="*"' + dis + '>Every model, every make</button></div>' : '') +
    '<div class="list">' + models.map((m) => { const rows = modelRows(m), done = rows.filter((x) => x.r).length, found = rows.filter((x) => x.r && x.r.f.pn).length; return '<button class="row" data-a="filter" data-k="mmodel" data-v="' + esc(m) + '">' + kico('truck') + '<span class="grow"><div class="t">' + esc(m) + '</div><div class="s">' + (done ? found + ' part numbers found, ' + done + ' of ' + TYPE_LIST.length + ' kinds looked up' : 'Not looked up yet') + '</div></span>' + ic('next') + '</button>'; }).join('') + '</div>' +
    '<div class="muted small">For each model the app searches the catalogues of ' + allShops().map((x) => x[0]).join(', ') + ' for ' + TYPE_LIST.length + ' kinds of part that get replaced most (filters, brakes, belts, lights and so on) and keeps the part number listed for that truck. A model takes about ten minutes. Many parts depend on the engine as much as the truck, so treat these as a starting list and check before ordering.</div>';
  const rows = modelRows(model), found = rows.filter((x) => x.r && x.r.f.pn), notMine = found.filter((x) => !parts.has(normPn(x.r.f.pn))); let last = '';
  return head + '<div class="bar"><button class="btn sm" data-a="filter" data-k="mmodel" data-v="">' + ic('back') + 'Models</button><h2 class="grow">' + esc(model) + '</h2></div>' +
    '<div class="row-btns">' + (canFetch() ? '<button class="btn ink" data-a="model-run" data-model="' + esc(model) + '"' + dis + '>' + (rows.some((x) => x.r) ? 'Look up the rest (' + rows.filter((x) => !x.r).length + ')' : 'Look up its ' + TYPE_LIST.length + ' common parts') + '</button>' : '') + (notMine.length ? '<button class="btn" data-a="model-addall" data-model="' + esc(model) + '">Add all ' + notMine.length + ' to my parts</button>' : '') + '</div>' +
    '<div class="stats">' + fact(String(found.length), 'part numbers found') + fact(String(found.length - notMine.length), 'already in your parts') + fact(String(rows.filter((x) => x.r && !x.r.f.pn).length), 'nothing found') + fact(String(rows.filter((x) => !x.r).length), 'not looked up yet') + '</div>' +
    '<div class="list">' + rows.map(({ group, type, r }) => { const g = group !== last ? '<div class="row" style="min-height:34px"><span class="grow muted small" style="font-weight:600">' + esc(last = group) + '</span></div>' : ''; if (!r) return g + '<div class="row" style="min-height:40px"><span class="tone"></span><span class="grow muted">' + esc(type) + '</span><span class="muted small">not looked up</span></div>'; const f = r.f; if (!f.pn) return g + '<div class="row" style="min-height:40px"><span class="tone"></span><span class="grow muted">' + esc(type) + '</span><span class="muted small">nothing found</span></div>'; const have = parts.get(normPn(f.pn));
      return g + '<div class="row"><span class="tone ' + (f.sure ? 'ok' : 'warn') + '"></span><span class="grow"><div class="s">' + esc(type) + (f.sure ? '' : ', listing does not name this truck') + (f.maker ? '' : ', shop\'s own number') + '</div><div class="t pn">' + esc(f.pn) + '</div><div class="s two">' + esc([f.brand, f.name].filter(Boolean).join('. ') + (f.alts && f.alts.length ? '. Others: ' + f.alts.map((a) => a.pn).join(', ') : '')) + '</div></span><span class="r">' + (f.price ? '<div class="num">' + money(f.price) + '</div>' : '') + '<div class="muted small">' + esc(f.site) + '</div></span>' + (f.url ? ext(f.url, ic('next'), 'icon-btn') : '') + (have ? '<button class="btn sm" data-a="open" data-t="part" data-id="' + have.id + '">Open</button>' : '<button class="btn sm" data-a="model-add" data-id="' + r.id + '">Add</button>') + '</div>'; }).join('') + '</div>' +
    '<div class="muted small">Green means the shop\'s listing names this truck. Amber means the part matched by kind only. Adding a part puts it in your parts list, where it gets its price, picture and details looked up like any new part.</div>';
};
TOOL_GROUPS[2][1].splice(1, 0, ['modelcat', 'Common parts by truck model', 'The 100 most replaced parts for each Kenworth, Peterbilt, Freightliner and more, found on the web', 'part', 'truck']); TOOL_BY_ID.modelcat = TOOL_GROUPS[2][1][1];
Object.assign(ACT, {
  'model-run': async (el) => { if (!canFetch()) return toast('Lookups run in the installed phone and PC apps.'); const all = allModels(), models = el.dataset.model ? [el.dataset.model] : el.dataset.make === '*' ? [].concat(...all.map((x) => x[1])) : (all.find((x) => x[0] === el.dataset.make) || [0, []])[1]; const q = modelQueue(models); if (!q.length) return toast('Those are already looked up'); await DISK.kvSet('modelRun', models); priceRun(q, 'modelcat'); renderMain(); },
  'model-add': (el) => { const r = DB.get(el.dataset.id); if (r && addModelPart(r)) { toast('Added to your parts'); renderMain(); } },
  'model-addall': (el) => { let n = 0; for (const x of modelRows(el.dataset.model)) if (x.r && x.r.f.pn && !partIndex().byPn.has(normPn(x.r.f.pn)) && addModelPart(x.r)) n++; toast(n + ' added to your parts'); renderMain(); },
});

// ---------- search by truck model: "t680 fender" ----------
// A truck model in the search, with or without more words, lists the parts known for that model from three places:
// parts shops say fit it, parts you have invoiced for trucks of that model, and the common-parts list looked up for it.
function modelInQuery(q) {
  const text = ' ' + String(q || '').toLowerCase().replace(/\s+/g, ' ') + ' '; let best = null;
  for (const [make, list] of allModels()) for (const full of list) {
    const lf = full.toLowerCase(), mk = TRUCK_MODELS.some((x) => x[0] === make) ? make.toLowerCase() : '', short = mk && lf.startsWith(mk + ' ') ? lf.slice(mk.length + 1) : lf;
    const bare = short.length >= 3 && /\d/.test(short) || /^(cascadia|prostar|lonestar|vnl|vnr|vnm|vhd|vnx|anthem|pinnacle|granite|columbia|coronado)$/.test(short);      // "LT" or "Vision" alone is too easy to type by accident
    let hit = text.includes(' ' + lf + ' ') ? lf : bare && text.includes(' ' + short + ' ') ? short : ''; if (!hit) continue;
    if (!best || hit.length > best.hit.length) best = { model: full, hit, make: mk };
  }
  if (!best) return null;
  let rest = text.replace(' ' + best.hit + ' ', ' '); if (best.make) rest = rest.replace(' ' + best.make + ' ', ' ');
  return { model: best.model, words: rest.trim().split(' ').filter((w) => w.length > 1 && !ANSWER_SKIP.has(w) && !/^(parts?|fits?|fitting)$/.test(w)).map((w) => w.length > 3 ? w.replace(/s$/, '') : w) };
}
let _mpRev = -1, _mp = null;
function soldByModel() {           // truck model (lower case) -> part key -> times invoiced for a truck of that model
  const mpKey = DB.revOf('invoice', 'line', 'truck', 'part'); if (_mpRev === mpKey && _mp) return _mp; _mp = new Map(); const byInv = DB.by('line', 'invoice');
  for (const i of DB.all('invoice')) { const t = i.f.truck && DB.get(i.f.truck); if (!t || !t.f.model) continue; const key = [t.f.make, t.f.model].filter(Boolean).join(' ').toLowerCase().replace(/\s+/g, ' '); let m = _mp.get(key); if (!m) _mp.set(key, m = new Map()); for (const l of byInv.get(i.id) || []) { if (!l.f.pn || l.f.core) continue; const k = normPn(l.f.pn); if (k.length >= 3) m.set(k, (m.get(k) || 0) + 1); } }
  _mpRev = mpKey; return _mp;
}
function modelSearch(q) {
  const m = modelInQuery(q); if (!m) return null; const ml = m.model.toLowerCase(), ix = partIndex(), sold = soldByModel().get(ml) || new Map(), out = new Map();
  const ok = (text) => { text = String(text || '').toLowerCase(); return m.words.every((w) => text.includes(w)); }, ptext = (p) => [p.f.pn, p.f.desc, p.f.category, p.f.brand, p.f.aka].join(' ');
  for (const p of DB.all('part')) { const fits = (p.f.fitsModels || []).some((x) => x.toLowerCase() === ml), n = sold.get(normPn(p.f.pn)) || 0; if ((fits || n) && ok(ptext(p))) out.set(normPn(p.f.pn), { part: p, fits, n }); }
  for (const t of DB.all('truck')) { if (!(t.f.build || []).length || [t.f.make, t.f.model].filter(Boolean).join(' ').toLowerCase().replace(/\s+/g, ' ') !== ml) continue; for (const b of t.f.build) { if (!ok([b.pn, b.desc, b.group].join(' '))) continue; const k = normPn(b.pn), e = out.get(k); if (e) { e.build = e.build || b; e.on = (e.on || 0) + 1; } else out.set(k, { part: ix.byPn.get(k) || null, build: b, on: 1, truck: t.id, fits: false, n: 0 }); } }
  for (const r of DB.all('modelpart')) { if (!r.f.pn || String(r.f.model || '').toLowerCase() !== ml || !ok([r.f.pn, r.f.name, r.f.type, r.f.group, r.f.brand].join(' '))) continue; const k = normPn(r.f.pn), e = out.get(k); if (e) e.cat = r; else out.set(k, { part: ix.byPn.get(k) || null, cat: r, fits: false, n: 0 }); }
  return { model: m.model, words: m.words, rows: [...out.values()].sort((a, b) => b.n - a.n || (b.part ? 1 : 0) - (a.part ? 1 : 0)).slice(0, 40) };
}
function modelSearchHtml(q) {
  const a = modelSearch(q); if (!a) return '';
  const why = (e) => [e.n ? 'invoiced for a ' + a.model.split(' ').pop() + ' ' + e.n + (e.n === 1 ? ' time' : ' times') : '', e.fits ? 'shops say it fits' : '', e.on ? 'on ' + e.on + (e.on === 1 ? ' truck' : ' trucks') + ' of this model, from ECAT' : '', e.cat ? 'common-parts list: ' + e.cat.f.type : ''].filter(Boolean).join('  •  ');
  return '<section class="col" style="gap:8px"><div class="bar"><h2 class="grow">' + esc(a.model) + (a.words.length ? ': ' + esc(a.words.join(' ')) : '') + '</h2><button class="btn sm quiet" data-a="model-open" data-model="' + esc(a.model) + '">Common parts for it</button></div>' +
    (a.rows.length ? '<div class="list">' + a.rows.map((e) => { const p = e.part, f = e.cat ? e.cat.f : e.build ? { pn: e.build.pn, name: e.build.desc } : {}; return p ? '<button class="row" data-a="open" data-t="part" data-id="' + p.id + '">' + kico('part') + '<span class="grow"><div class="t pn">' + esc(p.f.pn) + '</div><div class="s two">' + esc(p.f.desc || f.name || (e.build && e.build.desc) || '') + '</div><div class="s">' + esc(why(e)) + '</div></span><span class="r num">' + (p.f.price || f.price ? money(p.f.price || f.price) : '') + '</span></button>'
      : '<div class="row">' + kico('truck') + '<span class="grow"><div class="t pn">' + esc(f.pn) + '</div><div class="s two">' + esc([f.brand, f.name].filter(Boolean).join('. ')) + '</div><div class="s">' + esc(why(e) + ', not in your parts yet') + '</div></span><span class="r num">' + (f.price ? money(f.price) : '') + '</span>' + (e.cat ? '<button class="btn sm" data-a="model-add" data-id="' + e.cat.id + '">Add</button>' : '<button class="btn sm" data-a="ecat-part" data-id="' + e.truck + '" data-pn="' + esc(f.pn) + '">Add</button>') + '</div>'; }).join('') + '</div>'
      : '<div class="list"><div class="empty">Nothing is on file for the ' + esc(a.model) + (a.words.length ? ' matching “' + esc(a.words.join(' ')) + '”' : '') + ' yet. Parts show here once they are invoiced for one of these trucks, a lookup finds they fit, or the common-parts list for the model has been looked up.<div class="row-btns"><button class="btn ink" data-a="model-open" data-model="' + esc(a.model) + '">Look up its common parts</button></div></div></div>') + '</section>';
}
ACT['model-open'] = (el) => { const m = el.dataset.model, make = (allModels().find((x) => x[1].includes(m)) || [''])[0]; S.q = ''; S.searching = false; S.tab = 'insights'; S.tool = 'modelcat'; S.sel = null; S.stack = []; S.f.mmake = make === allModels()[0][0] ? '' : make; S.f.mmodel = m; pushHist(); render(); };

// ---------- stock pictures ("photo coming soon") are never kept ----------
// A shop's stand-in picture is the same file on every part that has no real photo. A web picture that is on three or more different parts, one whose address says what it is, or one you called wrong, is removed everywhere and not used again.
const STOCK_URL = /coming[-_+ ]*soon|no[-_+ ]?(image|photo|pic|img)\b|noimage|nophoto|placeholder|image[-_+ ]?not|not[-_+ ]?avail|unavailable|awaiting|default[-_.+ ]?(image|img|product|photo)|missing[-_.+ ]?(image|img)|blank\.(png|jpe?g|gif|webp)/i;
let PHOTO_BLOCK = new Set();
const photoHash = (s) => { s = String(s || ''); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return s.length + ':' + (h >>> 0).toString(36); };
const photoKeys = (f) => [f.src ? 'u:' + f.src : '', f.thumb ? 't:' + photoHash(f.thumb) : ''].filter(Boolean);
function stockPhotos() {
  const autos = DB.all('photo').filter((p) => p.f.auto && !p.f.kept), owners = new Map();
  for (const p of autos) for (const k of photoKeys(p.f)) { if (!owners.has(k)) owners.set(k, new Set()); owners.get(k).add(p.f.owner); }
  return autos.filter((p) => STOCK_URL.test(p.f.src || '') || photoKeys(p.f).some((k) => PHOTO_BLOCK.has(k) || owners.get(k).size >= 3));
}
function dropStockPhotos(extra) {
  const bad = stockPhotos().concat(extra || []), seen = new Set(); let n = 0;
  for (const p of bad) for (const k of photoKeys(p.f)) PHOTO_BLOCK.add(k);
  // blocking one can make others stock too (the same file under a second address)
  for (const p of bad.concat(stockPhotos())) { if (seen.has(p.id)) continue; seen.add(p.id); DB.del(p.id); try { DISK.blobDel(p.id); } catch (_) {} n++; }
  if (n) { try { DISK.kvSet('photoBlock', [...PHOTO_BLOCK].slice(-400)); } catch (_) {} }
  return n;
}
async function loadPhotoBlock() { try { PHOTO_BLOCK = new Set((await DISK.kvGet('photoBlock')) || []); } catch (_) {} try { return dropStockPhotos(); } catch (_) { return 0; } }

// ---------- Cross reference: type a number, and the web is asked for every other number it is sold as ----------
const XREF_BRANDS = 'Fleetguard|Baldwin|Donaldson|Wix|Luber-?finer|Fram|Napa|Carquest|Racor|Mann|Hastings|Purolator|AC ?Delco|Motorcraft|Bendix|Meritor|Haldex|Wabco|Sealco|Midland|Stemco|National|Timken|SKF|Chicago Rawhide|CR|Federal Mogul|Gates|Dayco|Goodyear|Continental|Firestone|Hendrickson|Dana|Spicer|Eaton|Fuller|Delco Remy|Leece-?Neville|Prestolite|Grote|Truck-?Lite|Peterson|Phillips|Tectran|Velvac|Horton|Kysor|Borg ?Warner|Holset|Garrett|Cummins|Detroit|Caterpillar|CAT|Paccar|Kenworth|Peterbilt|Freightliner|International|Navistar|Volvo|Mack|TRP|Fleetrite|Alliance|Road Choice|Automann|Dorman|Dayton|Euclid|Gunite|Webb|ConMet|Accuride|Alcoa|Sachs|Gabriel|Monroe|Triangle|Power Products|World American|PAI|FP Diesel|Interstate-?McBee|OEM?';
const XREF_BRAND_RE = new RegExp('\\b(' + XREF_BRANDS + ')\\b\\s*(?:part)?\\s*(?:#|no\\.?|number)?\\s*[:#-]?\\s*([A-Z0-9][A-Z0-9\\-\\/]{3,17})\\b', 'gi');
// numbers named beside a maker's name, close to where the page names the number asked about
function xrefsNear(text, pn) {
  text = String(text || ''); const own = normPn(pn), re = pnRegex(pn, 'gi'), out = [], seen = new Set([own]); let m, hits = 0;
  while ((m = re.exec(text)) && hits++ < 6) { const from = Math.max(0, m.index - 500), win = text.slice(from, m.index + 700); let b; XREF_BRAND_RE.lastIndex = 0;
    while ((b = XREF_BRAND_RE.exec(win)) && out.length < 30) { const tok = b[2].toUpperCase(), k = normPn(tok); if (seen.has(k) || !/\d/.test(tok) || k.length < 4 || (/^\d+$/.test(k) && k.length < 5) || /^(19|20)\d\d$/.test(k)) continue; seen.add(k); out.push({ pn: tok, brand: b[1].replace(/\s+/g, ' ') }); } }
  return out;
}
const XR = { pn: '', on: false, step: '', rows: [], note: '', bz: {} };
async function crossRef(pn, onStep) {
  const tally = new Map(), own = normPn(pn), say = (s) => { if (onStep) onStep(s); };
  const add = (x, site, brand) => { const k = normPn(x); if (!k || k === own) return; const d = dealerBase(x); if (d && normPn(d.base) === own) return; if (!tally.has(k)) tally.set(k, { pn: String(x).toUpperCase(), brand: '', sites: new Set() }); const r = tally.get(k); r.sites.add(site); if (brand && !r.brand && !/^oem?$/i.test(brand)) r.brand = brand; };
  // 1. the shops that sell it: what their own pages say it replaces
  say('Asking the shops that sell it'); let refused = 0;
  try { const s = await lookupPart(pn, true); refused += s && s.refused ? 1 : 0; } catch (_) {}
  { const r = priceRec(pn), w = r && r.f.web; for (const x of (w && w.xrefs) || []) add(x, 'shops that list it'); const p = partIndex().byPn.get(own); for (const x of String((p && p.f.xref) || '').split(/[,;]\s*/).filter(Boolean)) add(x, 'already on the part'); }
  // 2. pages that are about crossing the number
  const tried = new Set();
  for (const q of ['"' + pn + '" cross reference', '"' + pn + '" interchange replaces']) { say('Searching: ' + q.replace(/"/g, ''));
    let srch = { links: [], refused: 0 }; try { srch = await webSearch(q, pn); } catch (_) {} refused += srch.refused ? 1 : 0;
    for (const u of srch.links.filter((u) => !tried.has(new URL(u).host)).slice(0, 4)) { tried.add(new URL(u).host); say('Reading ' + siteName(u)); let r = { status: 0, text: '' }; try { r = await politeGet(u); } catch (_) {}
      if (!r.status || r.status >= 400 || looksBlocked(r.status, r.text)) continue; const text = htmlToText(r.text); if (!pnRegex(pn).test(text)) continue;
      for (const x of xrefsOf(text, pn)) add(x, siteName(u)); for (const x of xrefsNear(text, pn)) add(x.pn, siteName(u), x.brand); } }
  const rows = [...tally.values()].map((r) => ({ pn: r.pn, brand: r.brand, sites: [...r.sites] })).sort((a, b) => b.sites.length - a.sites.length || a.pn.localeCompare(b.pn)).slice(0, 40);
  return { rows, refused };
}
TOOL.xref = () => {
  const ix = partIndex(), can = canFetch();
  return '<div class="muted">Type a part number. The app asks the shops that sell it and searches for cross-reference pages, then lists every other number those pages give for it.</div>' +
    '<div class="bar"><input class="inp grow" id="xr-pn" data-i="xrpn" value="' + esc(XR.pn) + '" placeholder="Part number" aria-label="Part number" autocomplete="off" autocapitalize="characters"><button class="btn go" data-a="xr-go"' + (XR.on || !can ? ' disabled' : '') + '>' + ic('search') + 'Look online</button></div>' +
    (!can ? '<div class="banner">Looking online works in the installed phone and PC apps.</div>' : '') +
    (XR.on ? '<div class="banner">' + esc(XR.step || 'Looking') + '…</div>' : '') + (XR.note ? '<div class="muted small">' + esc(XR.note) + '</div>' : '') +
    (XR.rows.length ? '<div class="group"><span>Other numbers for ' + esc(XR.done || '') + '</span><span>' + XR.rows.length + '</span></div><div class="list">' + XR.rows.map((r) => { const p = ix.byPn.get(normPn(r.pn)), bz = XR.bz[r.pn], stock = bz ? (bz.on > 0 ? bz.on + ' on hand' : 'none on hand') : p && p.f.bzId ? (num(p.f.bzOn) > 0 ? num(p.f.bzOn) + ' on hand' : 'none on hand') : '';
      return '<button class="row" data-a="open-pn" data-pn="' + esc(r.pn) + '"><span class="grow"><div class="t">' + esc(r.pn) + (r.brand ? '  <span class="muted">' + esc(r.brand) + '</span>' : '') + '</div><div class="s">' + esc((r.sites.length > 1 ? 'Named by ' + r.sites.length + ' sources: ' : 'Named by ') + r.sites.slice(0, 4).join(', ')) + '</div></span><span class="r">' + (stock ? pill(stock, /^\d/.test(stock) ? 'ok' : '') : p ? pill('in my parts', 'steel') : '') + '</span></button>'; }).join('') + '</div>' +
      '<div class="row-btns">' + (typeof blazeReady === 'function' && blazeReady() ? '<button class="btn" data-a="xr-blaze"' + (XR.on ? ' disabled' : '') + '>Check Blaze for these</button>' : '') + (ix.byPn.get(normPn(XR.done || '')) ? '<button class="btn" data-a="xr-save">Save these on the part</button>' : '') + '<button class="btn" data-a="xr-copy">Copy the list</button></div>' +
      '<div class="muted small">These come from what web pages say, so check a number before you rely on it. One named by several sources is more likely right.</div>' : '');
};
INPUT.xrpn = (el) => { XR.pn = el.value; };
Object.assign(ACT, {
  'xr-go': async () => { const pn = String(XR.pn || '').trim().toUpperCase(); if (normPn(pn).length < 4) return toast('Type a part number first'); if (XR.on) return; Object.assign(XR, { pn, on: true, step: '', rows: [], note: '', bz: {}, done: pn }); render();
    try { const r = await crossRef(pn, (s) => { XR.step = s; if (S.tool === 'xref') render(); }); XR.rows = r.rows; XR.note = r.rows.length ? '' : r.refused ? 'The search engines turned the app away just now, so this is not a full answer. Try again in a few minutes.' : 'No page that names ' + pn + ' gave another number for it.'; } catch (e) { XR.note = 'That did not work: ' + String((e && e.message) || e).slice(0, 120); }
    XR.on = false; if (S.tool === 'xref') render(); toast(XR.rows.length ? XR.rows.length + ' other numbers found for ' + pn : 'No other numbers found for ' + pn); },
  // one number at a time, the way every Blaze read goes
  'xr-blaze': async () => { if (XR.on || !XR.rows.length) return; XR.on = true; let n = 0; for (const r of XR.rows.slice(0, 25)) { XR.step = 'Asking Blaze about ' + r.pn; if (S.tool === 'xref') render(); try { const b = await blazeStock(r.pn); XR.bz[r.pn] = b || { on: 0, none: true }; if (b && b.on > 0) n++; } catch (e) { XR.note = 'Blaze did not answer: ' + String((e && e.message) || e).slice(0, 100); break; } }
    XR.on = false; XR.rows.sort((a, b) => ((XR.bz[b.pn] || {}).on || 0) - ((XR.bz[a.pn] || {}).on || 0)); if (S.tool === 'xref') render(); toast(n ? n + ' of these are on hand' : 'None of these are on hand'); },
  'xr-save': () => { const p = partIndex().byPn.get(normPn(XR.done || '')); if (!p) return; const cur = String(p.f.xref || '').split(/[,;]\s*/).filter(Boolean), all = [...new Map(cur.concat(XR.rows.map((r) => r.pn)).map((x) => [normPn(x), x])).values()]; DB.put('part', p.id, { xref: all.join(', ') }); render(); toast('Saved on ' + p.f.pn); },
  'xr-copy': () => { const text = XR.rows.map((r) => r.pn + (r.brand ? ' (' + r.brand + ')' : '')).join('\n'); try { navigator.clipboard.writeText(text); toast('Copied'); } catch (_) { toast('Could not copy on this device'); } },
});
{ const row = ['xref', 'Cross reference a part number', 'Type a number and find every other number it is sold as, from the web', 'part', 'search']; TOOL_GROUPS[2][1].splice(1, 0, row); TOOL_BY_ID.xref = row; }

// ---------- TRP and Fleetguard crosses, from the part page ----------
// TRP: its own catalogue search (trpparts.com) is asked for the number; each TRP part it lists is opened to see that its page names the number.
// Fleetguard: pages that cross the number to Fleetguard are found, and each Fleetguard number they give is checked on fleetguard.com.
// Only when you press the button, one page at a time.
const FG_PN = /^(LF|FF|FS|AF|AH|WF|HF|CS|CV|CC|DF|ES|FK|LK|FH|SF|UF|MCV)\d{3,6}[A-Z]{0,4}$/;
const FG_IN = /(?<![A-Za-z0-9])((?:LF|FF|FS|AF|AH|WF|HF|CS|CV|CC|DF|ES|FK|LK|FH|SF|UF|MCV)\d{3,6}[A-Z]{0,4})(?![A-Za-z0-9])/g;
const FILTER_BRANDS = /^(fleetguard|donaldson|baldwin|wix|luber-?finer|racor|cummins filtration|hastings|mann|fram)/i;
const isFilter = (p) => /filter|filtr|separator|breather|strainer|\belement\b|cartridge/i.test((p.f.desc || '') + ' ' + (p.f.category || '')) || FILTER_BRANDS.test(p.f.brand || '') || FG_PN.test(normPn(p.f.pn));
const crossList = (p) => { const by = new Map(); for (const c of p.f.crosses || []) by.set(normPn(c.pn), c); for (const x of String(p.f.xref || '').split(/[,;]\s*/).filter(Boolean)) if (!by.has(normPn(x))) by.set(normPn(x), { pn: x.trim() }); return [...by.values()]; };
const pageTitle = (html) => { const h = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html) || /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html); return h ? htmlToText(h[1]).replace(/\s+/g, ' ').trim().slice(0, 120) : ''; };
const pageStart = (html) => htmlToText(html).replace(/\s+/g, ' ').trim().slice(0, 200);
function trpLinks(html) {
  const out = new Map(), re = /<a\b[^>]*?href=["']([^"']*\/parts\/part\/[^"'#?]+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi; let m;
  const take = (href, label) => { let u; try { u = new URL(href.replace(/&amp;/g, '&'), 'https://www.trpparts.com/'); } catch (_) { return; } if (!/(^|\.)trpparts\.com$/i.test(u.hostname)) return;
    const seg = decodeURIComponent(u.pathname.replace(/\/+$/, '').split('/').pop() || '').toUpperCase(); if (!/^[A-Z0-9][A-Z0-9.\-]{2,30}$/.test(seg) || !/\d/.test(seg)) return;
    const name = htmlToText(label || '').replace(/\s+/g, ' ').trim(), had = out.get(seg); if (!had) out.set(seg, { pn: seg, name, url: 'https://www.trpparts.com' + u.pathname }); else if (name.length > had.name.length) had.name = name; };
  while ((m = re.exec(html))) take(m[1], m[2]);
  const canon = /<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']*\/parts\/part\/[^"']+)["']/i.exec(html) || /<meta[^>]+property=["']og:url["'][^>]*content=["']([^"']*\/parts\/part\/[^"']+)["']/i.exec(html); if (canon) take(canon[1], pageTitle(html));
  return [...out.values()];
}
async function trpCross(pn, say) {
  const own = normPn(pn), url = 'https://www.trpparts.com/parts?keyword=' + encodeURIComponent(String(pn).trim()) + '&searchType=Keyword';
  say('Searching TRP for ' + pn); const r = await politeGet(url, true);
  if (!r.status || r.status >= 400 || looksBlocked(r.status, r.text)) return { rows: [], url, note: 'TRP\'s site did not answer' + (r.status ? ' (it said ' + r.status + ')' : '') + '.' };
  const found = trpLinks(r.text).filter((x) => normPn(x.pn) !== own);
  if (!found.length) return { rows: [], url, note: 'TRP\'s search lists no TRP part for ' + pn + '.', saw: pageTitle(r.text) + ' | ' + pageStart(r.text) };
  const rows = [];
  for (const x of found.slice(0, 5)) { say('Opening TRP ' + x.pn); let pg = { status: 0, text: '' }; try { pg = await politeGet(x.url, true); } catch (_) {}
    const ok = pg.status && pg.status < 400 && !looksBlocked(pg.status, pg.text), named = ok && pnRegex(pn).test(htmlToText(pg.text));
    rows.push({ pn: x.pn, brand: 'TRP', desc: (ok && pageTitle(pg.text)) || x.name, sure: !!named, why: named ? 'its TRP page names ' + pn : ok ? 'TRP\'s search lists it, but its page does not name ' + pn : 'TRP\'s search lists it; its page did not open', url: x.url }); }
  return { rows, url, more: Math.max(0, found.length - 5) };
}
async function fleetguardCross(pn, say, fromSite) {
  const own = normPn(pn), tally = new Map(); if (FG_PN.test(own)) return { rows: [], note: pn + ' is a Fleetguard number already.' };
  const add = (x, w, from) => { const k = normPn(x); if (!FG_PN.test(k) || k === own) return; const e = tally.get(k) || { pn: k, score: 0, from: new Set() }; e.score += w; e.from.add(from); tally.set(k, e); };
  // what Fleetguard's own search gave, when it was asked in the app's window; the web is searched only when it gave nothing
  for (const x of fromSite || []) add(x.pn, 5, 'Fleetguard\'s own search');
  let refused = 0;
  if (!tally.size) for (const q of ['"' + pn + '" fleetguard', '"' + pn + '" fleetguard cross reference']) { say('Searching for the Fleetguard number for ' + pn);
    let s = { links: [], refused: 0 }; try { s = await webSearch(q, pn); } catch (_) {} refused += s.refused ? 1 : 0;
    for (const u of s.links) { const m = /fleetguard\.com\/product\/([A-Za-z0-9-]+)/i.exec(u); if (m) add(m[1], 3, 'fleetguard.com'); }
    for (const u of s.links.filter((u) => !/fleetguard\.com/i.test(u)).slice(0, 3)) { say('Reading ' + siteName(u)); let r = { status: 0, text: '' }; try { r = await politeGet(u); } catch (_) {}
      if (!r.status || r.status >= 400 || looksBlocked(r.status, r.text)) continue; const text = htmlToText(r.text), re = pnRegex(pn, 'gi'); let m, n = 0;
      while ((m = re.exec(text)) && n++ < 8) { const win = text.slice(Math.max(0, m.index - 400), m.index + 400); let f; FG_IN.lastIndex = 0; while ((f = FG_IN.exec(win))) add(f[1], /fleetguard/i.test(win) ? 2 : 1, siteName(u)); } }
    if (tally.size >= 2) break; }
  const best = [...tally.values()].sort((a, b) => b.score - a.score || a.pn.localeCompare(b.pn)).slice(0, 4), rows = [];
  for (const c of best) { say('Checking ' + c.pn + ' on fleetguard.com'); const url = 'https://www.fleetguard.com/product/' + c.pn; let pg = { status: 0, text: '' }; try { pg = await politeGet(url); } catch (_) {}
    const ok = pg.status && pg.status < 400 && !looksBlocked(pg.status, pg.text) && !/not found|\b404\b|no longer available|no results/i.test(pageTitle(pg.text)) && pnRegex(c.pn).test(htmlToText(pg.text).slice(0, 20000)), named = ok && pnRegex(pn).test(htmlToText(pg.text));
    rows.push({ pn: c.pn, brand: 'Fleetguard', desc: ok ? pageTitle(pg.text).replace(new RegExp('^' + c.pn + '\\s*[-|:]?\\s*', 'i'), '') : '', sure: !!ok && c.score >= 2, why: c.from.has('Fleetguard\'s own search') ? 'Fleetguard\'s own search gives it for ' + pn + (ok ? '' : ' (its page did not open)') : (named ? 'fleetguard.com names ' + pn + ' on its page' : ok ? 'on fleetguard.com; crossed by ' : 'not found on fleetguard.com; crossed by ') + (named ? '' : [...c.from].slice(0, 3).join(', ')), url }); }
  return { rows, note: rows.length ? '' : refused ? 'The search engines turned the app away for now. Try again in a while.' : 'No Fleetguard number for ' + pn + ' was found.' };
}
let CROSS = { id: '', step: '' };
function crossReview(p, kind, got) {
  const rows = got.rows; CROSS.last = { id: p.id, kind, rows };
  sheet((kind === 'trp' ? 'TRP' : 'Fleetguard') + ' cross for ' + p.f.pn, (rows.length ? '<div class="muted">' + (kind === 'trp' ? 'TRP parts that TRP\'s own catalogue gives for ' : 'Fleetguard numbers given for ') + esc(p.f.pn) + '. The ticked ones are added to its cross reference. Untick any that are wrong.' + (got.more ? ' TRP listed ' + got.more + ' more; open TRP to see them.' : '') + '</div>' : '<div class="banner">' + esc(got.note || 'Nothing found.') + '</div>' + (got.saw ? '<div class="muted small">What the page showed: ' + esc(got.saw) + '</div>' : '') + (got.trace && got.trace.length ? '<details><summary class="muted small">What the app saw</summary><pre class="small" style="white-space:pre-wrap;word-break:break-word;user-select:text">' + esc(got.trace.join('\n')) + '</pre></details>' : '')) +
    '<div class="list">' + rows.map((r, i) => '<label class="row" style="cursor:pointer"><input type="checkbox" name="x' + i + '"' + (r.sure ? ' checked' : '') + ' style="width:20px;height:20px;flex:none"><span class="grow"><div class="t pn">' + esc(r.pn) + '</div><div class="s two">' + esc(r.desc || '') + '</div><div class="s">' + esc(r.why) + '</div></span></label>').join('') + '</div>' +
    (got.url ? '<div class="row-btns"><a class="btn" href="' + esc(got.url) + '" target="_blank" rel="noopener">Open TRP\'s search</a></div>' : ''), rows.length ? { saveLabel: 'Add to the cross', onSave: (v) => {
      const pick = rows.filter((r, i) => v['x' + i] === true); if (!pick.length) { closeSheet(); return; } const cur = DB.get(p.id); if (!cur) return;
      const crosses = (cur.f.crosses || []).filter((c) => !pick.some((r) => normPn(r.pn) === normPn(c.pn))).concat(pick.map((r) => ({ pn: r.pn, brand: r.brand, desc: r.desc || '', at: Date.now() })));
      const xs = String(cur.f.xref || '').split(/[,;]\s*/).filter(Boolean); for (const r of pick) if (!xs.some((x) => normPn(x) === normPn(r.pn))) xs.push(r.pn);
      DB.put('part', p.id, { crosses, xref: xs.join(', ') }); closeSheet(); render(); toast(pick.length + (pick.length === 1 ? ' cross' : ' crosses') + ' added to ' + p.f.pn); } } : {});
}
async function runCross(id, kind) {
  const p = DB.get(id); if (!p || CROSS.id) return; if (!canFetch()) return toast('Checking TRP and Fleetguard works in the installed phone and PC apps.');
  CROSS = { id, kind, step: 'Starting' }; render(); const say = (m) => { CROSS.step = m; const e = $('cross-step'); if (e) e.textContent = m + '…'; };
  let got = { rows: [], note: '' }; try { got = await (kind === 'trp' ? trpCross(p.f.pn, say) : fleetguardCross(p.f.pn, say)); } catch (e) { got = { rows: [], note: 'The check stopped: ' + ((e && e.message) || e) }; }
  CROSS = { id: '', step: '' }; render(); const cur = DB.get(id); if (cur) crossReview(cur, kind, got);
}
Object.assign(ACT, { 'cross-trp': (el) => runCross(el.dataset.id, 'trp'), 'cross-fg': (el) => (HOST && HOST.site && typeof runSite === 'function' ? runSite(el.dataset.id, 'fg') : runCross(el.dataset.id, 'fg')) });
// on the part page: its crosses, and the buttons that look for more
SECTIONS.part.splice(1, 0, (p) => { if (partTab() !== 'overview') return ''; const list = crossList(p), ix = partIndex().byPn, sb = typeof SITE !== 'undefined' && SITE.busy, busy = CROSS.id === p.id || (sb && SITE.busy === p.id), filt = isFilter(p), off = CROSS.id || sb ? ' disabled' : '';
  return '<section class="col" style="gap:8px"><h2>Cross reference' + (list.length ? ' <span class="muted">' + list.length + '</span>' : '') + '</h2>' +
    (list.length ? '<div class="chips" style="flex-wrap:wrap">' + list.map((c) => { const lab = esc(c.pn) + (c.brand ? ' <span class="muted">' + esc(c.brand) + (c.price ? ' ' + money(c.price) : '') + (c.stock ? ', ' + esc(String(c.stock).slice(0, 40)) : '') + (c.price && c.at ? ', ' + esc(ago(c.at)) : '') + '</span>' : ''), in_ = ix.get(normPn(c.pn)); return in_ ? '<button class="chip" data-a="open-pn" data-pn="' + esc(c.pn) + '" title="' + esc(c.desc || '') + '">' + lab + '</button>' : '<span class="pill" title="' + esc(c.desc || '') + '">' + lab + '</span>'; }).join('') + '</div>' : '<div class="muted small">No other numbers saved for this part yet.</div>') +
    (busy ? (CROSS.id === p.id ? '<div class="bar"><span class="muted small grow" id="cross-step">' + esc(CROSS.step || 'Looking') + '…</span></div>' : '<div class="bar"><span class="muted small grow" id="site-step">' + esc(SITE.step || 'Looking') + '…</span><button class="btn sm quiet" data-a="site-peek">Show window</button><button class="btn sm quiet" data-a="site-stop">Stop</button></div>') :
      canFetch() ? '<div class="row-btns"><button class="btn" data-a="cross-trp" data-id="' + p.id + '"' + off + '>' + ic('search') + 'Check for TRP cross</button>' + (filt ? '<button class="btn" data-a="cross-fg" data-id="' + p.id + '"' + off + '>' + ic('search') + 'Check for Fleetguard cross</button>' : '') + (HOST && HOST.site ? '<button class="btn" data-a="cross-am" data-id="' + p.id + '"' + off + '>' + ic('search') + 'Cross to Automann</button>' : '') + '</div>' : '') + '</section>'; });
