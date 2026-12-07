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
  const per = []; for (const s of sites) { const good = (s.offers || []).filter((o) => !o.used && !o.reman && !o.core).sort((a, b) => a.unit - b.unit); if (good.length) per.push({ site: s.site, price: good[0].unit, how: good[0].how, url: good[0].url, pack: good[0].pack || 0 }); }
  if (!per.length) return { n: 0, per: [] };
  const srt = per.map((p) => p.price).sort((a, b) => a - b), med0 = srt[srt.length >> 1], kept = per.filter((p) => p.price >= med0 / 3 && p.price <= med0 * 3), ks = kept.map((p) => p.price).sort((a, b) => a - b);
  const med = ks.length % 2 ? ks[ks.length >> 1] : (ks[ks.length / 2 - 1] + ks[ks.length / 2]) / 2;
  return { n: kept.length, per: kept.sort((a, b) => a.price - b.price), low: ks[0], high: ks[ks.length - 1], med: Math.round(med * 100) / 100, solid: kept.filter((p) => p.how === 'listed price').length >= 2 };
}
const priceRec = (pn) => DB.get('price-' + normPn(pn));
function myPrice(pn) { const a = (partIndex().sold.get(normPn(pn)) || []).filter((s) => s.price); if (!a.length) { const p = partIndex().byPn.get(normPn(pn)); return p && p.f.price ? { price: num(p.f.price), list: true } : null; } return { price: a[0].price, date: a[0].date, n: a.length }; }
function priceVerdict(pn) { const r = priceRec(pn), mine = myPrice(pn); if (!r || !r.f.n || !mine) return null; const gap = (mine.price - r.f.med) / r.f.med; return { mine: mine.price, med: r.f.med, low: r.f.low, gap, tone: gap > 0.1 ? 'bad' : gap > 0.03 ? 'warn' : gap < -0.1 ? 'steel' : 'ok', word: Math.abs(gap) < 0.03 ? 'in line with online' : Math.round(Math.abs(gap) * 100) + '% ' + (gap > 0 ? 'above' : 'below') + ' online' }; }

// ---------- running a check ----------
const canFetch = () => !!(HOST && HOST.web);
const _lastHit = new Map();
async function politeGet(url) { const host = new URL(url).host, wait = 1300 - (Date.now() - (_lastHit.get(host) || 0)); if (wait > 0) await new Promise((r) => setTimeout(r, wait)); _lastHit.set(host, Date.now()); try { return await HOST.web(url); } catch (e) { return { status: 0, text: '' }; } }
async function checkSite(name, url, pn) {
  const res = await politeGet(url); if (res.status === 0) return { site: name, state: 'no answer', offers: [] };
  if (looksBlocked(res.status, res.text)) return { site: name, state: 'blocked', offers: [] };
  let offers = findOffers(res.text, pn, url);
  if (!offers.some((o) => o.how === 'listed price')) for (const link of productLinks(res.text, pn, url)) { const r2 = await politeGet(link); if (r2.status === 200 && !looksBlocked(r2.status, r2.text)) { const more = findOffers(r2.text, pn, link); if (more.some((o) => o.how === 'listed price')) { offers = more; break; } if (!offers.length) offers = more; } }
  return { site: name, state: offers.length ? 'found' : 'not listed', offers: offers.slice(0, 6) };
}
async function checkPart(pn, onStep) {
  const part = partIndex().byPn.get(normPn(pn)), brand = part ? part.f.brand : '', sites = [], queue = PRICE_SITES.slice(); let done = 0;
  const worker = async () => { while (queue.length) { const [name, mk] = queue.shift(); sites.push(await checkSite(name, mk(pn, brand), pn)); if (onStep) onStep(++done, PRICE_SITES.length, name); } };
  await Promise.all([worker(), worker(), worker()]);
  const sum = priceSummary(sites), old = priceRec(pn), hist = ((old && old.f.hist) || []).slice(-11); if (sum.n) hist.push([Date.now(), sum.med, sum.low]);
  DB.put('price', 'price-' + normPn(pn), { pn: part ? part.f.pn : pn, at: Date.now(), n: sum.n, low: sum.low || '', med: sum.med || '', high: sum.high || '', solid: !!sum.solid, per: sum.per, sites: sites.map((s) => ({ site: s.site, state: s.state, offers: s.offers.slice(0, 3) })), hist });
  return sum;
}
// a run over many parts: best sellers first, skipping ones checked in the last week
const RUN = { on: false, stop: false, done: 0, total: 0, now: '' };
function priceQueue(limit) { const ix = partIndex(), rows = []; for (const [k, a] of ix.sold) { const p = ix.byPn.get(k); if (!p) continue; const r = DB.get('price-' + k); if (r && Date.now() - num(r.f.at) < PRICE_TTL) continue; rows.push({ pn: p.f.pn, qty: a.reduce((s, x) => s + x.qty, 0) }); } return rows.sort((a, b) => b.qty - a.qty).slice(0, limit).map((r) => r.pn); }
async function priceRun(pns) { if (RUN.on || !canFetch()) return; Object.assign(RUN, { on: true, stop: false, done: 0, total: pns.length, now: '' }); try { for (const pn of pns) { if (RUN.stop) break; RUN.now = pn; paintRun(); await checkPart(pn); RUN.done++; paintRun(); } } catch (e) { oops(e, 'Price check'); } RUN.on = false; if (S.tab === 'insights' && S.tool === 'pricecheck') renderMain(); else renderSoon(); toast('Price check ' + (RUN.stop ? 'stopped' : 'finished') + ', ' + RUN.done + ' parts'); }
function paintRun() { const el = $('price-run'); if (el) el.innerHTML = runHtml(); }
const runHtml = () => RUN.on ? '<div class="banner" style="background:var(--steel-bg);color:var(--steel)"><span class="grow">Checking ' + esc(RUN.now) + ', ' + RUN.done + ' of ' + RUN.total + ' done</span><button class="btn sm" data-a="price-stop">Stop</button></div>' : '';

// ---------- on the part page ----------
function pricePanel(p) {
  const r = priceRec(p.f.pn), v = priceVerdict(p.f.pn), mine = myPrice(p.f.pn), deals = miscIn(/deal/i).map((m) => ({ m, d: dealOf(m) })).filter((x) => x.d.part && x.d.part.id === p.id && x.d.price);
  const head = '<div class="bar"><h2 class="grow">Online price</h2>' + (canFetch() ? '<button class="btn sm" data-a="price-check" data-pn="' + esc(p.f.pn) + '">' + (r ? 'Check again' : 'Check now') + '</button>' : '') + '</div>';
  if (!r) return '<section class="col" style="gap:8px">' + head + '<div class="muted small">' + (canFetch() ? 'Not checked yet.' : 'Price checks run in the installed phone and PC apps.') + '</div>' + dealRows(deals) + '</section>';
  const f = r.f, trend = (f.hist || []).length >= 2 ? (() => { const a = f.hist[0][1], b = f.hist[f.hist.length - 1][1], d = (b - a) / a; return Math.abs(d) < 0.02 ? 'flat since ' + niceDate(dstr(new Date(f.hist[0][0]))) : (d > 0 ? 'up ' : 'down ') + Math.round(Math.abs(d) * 100) + '% since ' + niceDate(dstr(new Date(f.hist[0][0]))); })() : '';
  return '<section class="col" style="gap:8px">' + head + (f.n ? '<div class="stats">' + fact(money(f.med), 'middle online price') + fact(money(f.low), 'lowest, ' + ((f.per[0] || {}).site || '')) + (mine ? '<div class="fact"><b>' + money(mine.price) + '</b><span>' + (mine.list ? 'your list price' : 'your last price') + '</span>' + (v ? pill(v.word, v.tone) : '') + '</div>' : '') + '</div>' : '<div class="muted">No shop listed this exact part number.</div>') +
    '<div class="list">' + (f.per || []).map((x) => '<div class="row"><span class="tone ' + (x.how === 'listed price' ? 'ok' : 'warn') + '"></span><span class="grow"><div class="t">' + esc(x.site) + '</div><div class="s">' + esc(x.how + (x.pack ? ', each from a pack of ' + x.pack : '')) + '</div></span><span class="r num">' + money(x.price) + '</span>' + (x.url ? ext(x.url, ic('next'), 'icon-btn') : '') + '</div>').join('') +
    (f.sites || []).filter((s) => !(f.per || []).some((x) => x.site === s.site)).map((s) => '<div class="row" style="min-height:40px"><span class="tone"></span><span class="grow muted">' + esc(s.site) + '</span><span class="muted small">' + esc(s.state === 'found' ? 'only used, reman or core listings' : s.state) + '</span></div>').join('') + '</div>' +
    '<div class="muted small">Checked ' + ago(num(f.at)) + (trend ? ', ' + trend : '') + '. ' + (f.solid ? 'Two or more shops state this price outright.' : f.n ? 'Green means the shop states the price for this exact part number; amber is a price found near the number, so open the link before trusting it.' : '') + '</div>' + dealRows(deals) + '</section>';
}
const dealRows = (deals) => deals.length ? '<div class="list">' + deals.map(({ m, d }) => row('misc', m.id, (d.who || 'Competitor') + ' deal', m.f.name, '<span class="num">' + money(d.price) + '</span>', '<span class="kico k-quote">' + ic('tag') + '</span>')).join('') + '</div>' : '';
SECTIONS.part.unshift(pricePanel);
Object.assign(ACT, {
  'price-check': async (el) => { const pn = el.dataset.pn; if (!canFetch()) return toast('Price checks run in the installed phone and PC apps.'); el.disabled = true; el.textContent = 'Checking'; try { const s = await checkPart(pn, (d, t, name) => { el.textContent = d + ' of ' + t; }); toast(s.n ? 'Found at ' + s.n + (s.n === 1 ? ' shop' : ' shops') + ', middle price ' + money(s.med) : 'No shop listed this exact part'); } catch (e) { oops(e, 'Price check'); } render(); },
  'price-run': (el) => { const pns = priceQueue(+el.dataset.n); if (!pns.length) return toast('Every part that sells was checked in the last week'); priceRun(pns); renderMain(); },
  'price-stop': () => { RUN.stop = true; toast('Stopping after this part'); },
});
// ---------- Insights: my price against online, across the catalogue ----------
TOOL.pricecheck = () => {
  const ix = partIndex(), rows = []; for (const r of DB.all('price')) { if (!r.f.n) continue; const v = priceVerdict(r.f.pn); if (!v) continue; const k = normPn(r.f.pn); rows.push({ r, v, p: ix.byPn.get(k), qty: (ix.sold.get(k) || []).reduce((s, x) => s + x.qty, 0) }); }
  const view = S.f.pview || '', shown = rows.filter((x) => view === 'above' ? x.v.gap > 0.03 : view === 'below' ? x.v.gap < -0.03 : true).sort((a, b) => Math.abs(b.v.gap) * Math.sqrt(b.qty + 1) - Math.abs(a.v.gap) * Math.sqrt(a.qty + 1)), waiting = priceQueue(100000).length;
  return '<div id="price-run">' + runHtml() + '</div>' + (canFetch() ? '<div class="row-btns"><button class="btn ink" data-a="price-run" data-n="25"' + (RUN.on ? ' disabled' : '') + '>Check the next 25 best sellers</button><button class="btn" data-a="price-run" data-n="100"' + (RUN.on ? ' disabled' : '') + '>Next 100</button><span class="muted small" style="align-self:center">' + waiting + ' selling parts not checked this week</span></div>' : '<div class="banner">Price checks run in the installed phone and PC apps. Results sync, so they show here too.</div>') +
    '<div class="stats">' + fact(String(rows.filter((x) => x.v.gap > 0.03).length), 'priced above online') + fact(String(rows.filter((x) => Math.abs(x.v.gap) <= 0.03).length), 'in line') + fact(String(rows.filter((x) => x.v.gap < -0.03).length), 'priced below online') + '</div>' +
    '<div class="chips">' + chip('pview', '', 'All') + '<button class="chip' + (view === 'above' ? ' on' : '') + '" data-a="filter" data-k="pview" data-v="above"><span class="dot8 bad"></span>Above online</button><button class="chip' + (view === 'below' ? ' on' : '') + '" data-a="filter" data-k="pview" data-v="below"><span class="dot8 steel"></span>Below online</button></div>' +
    listOf(shown.slice(0, S.limit).map(({ r, v, p, qty }) => '<button class="row" data-a="open-pn" data-pn="' + esc(r.f.pn) + '"><span class="tone ' + v.tone + '"></span><span class="grow"><div class="t pn">' + esc(r.f.pn) + '</div><div class="s">' + esc(((p && p.f.desc) || '') + (qty ? '  •  sold ' + qty : '')) + '</div></span><span class="r"><div class="num">' + money(v.mine) + ' <span class="muted" style="font-weight:400">vs ' + money(v.med) + '</span></div>' + pill(v.word, v.tone) + '</span></button>'), rows.length ? 'Nothing in this view.' : 'No parts have been price-checked yet.', shown.length) +
    '<div class="muted small">Sorted by how far off you are, weighted by how much of the part you sell. Online prices are the middle of what shops list for the exact part number, new, each.</div>';
};
TOOL_GROUPS[2][1].unshift(['pricecheck', 'My price vs online', 'Check best sellers online and see where you are high or low', 'part', 'chart']); TOOL_BY_ID.pricecheck = TOOL_GROUPS[2][1][0];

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
  const host = new URL(link).host, wait = 1300 - (Date.now() - (_lastHit.get(host) || 0)); if (wait > 0) await new Promise((r) => setTimeout(r, wait)); _lastHit.set(host, Date.now());
  const r = await HOST.webBytes(link); if (!r || r.status !== 200 || !r.text) return null;
  const buf = b64buf(r.text); let text = await pdfToText(buf.slice(0)); if (text.replace(/\s/g, '').length < 40) text = await pdfOcrText(buf.slice(0));     // a flyer that is only a picture: the phone can still read the print
  return findDeals(text, who, link).map((d) => Object.assign(d, { flyer: true }));
}
const dealKey = (who, title, pn, price) => [who, title, normPn(pn), num(price) || ''].join('|').toLowerCase();
async function refreshBoard(onStep) { const items = [], states = []; let n = 0; for (const [who, url] of RIVALS) { if (onStep) onStep(++n, RIVALS.length, who); const r = await politeGet(url); const blocked = r.status !== 200 || looksBlocked(r.status, r.text); const found = blocked ? [] : findDeals(r.text, who, url); let flyers = 0;
    if (!blocked && HOST.webBytes) for (const link of flyerLinks(r.text, url)) { try { const more = await flyerDeals(who, link); if (more) { flyers++; for (const d of more) if (!found.some((x) => x.title === d.title && x.pn === d.pn)) found.push(d); } } catch (e) { /* one unreadable flyer does not stop the rest */ } }
    states.push({ who, url, state: blocked ? (r.status === 0 ? 'no answer' : 'blocked') : found.length ? 'found' : 'nothing advertised', n: found.length, flyers }); items.push(...found); } DB.put('board', 'board', { at: Date.now(), items, states }); return items.length; }
function saveBoardDeal(it) { const have = new Set(miscIn(/deal/i).map((m) => { const d = dealOf(m); return dealKey(d.who, m.f.name, d.pn, d.price); })); if (have.has(dealKey(it.who, it.title, it.pn, it.price))) return false; DB.put('misc', null, { db: dbNameFor(/deal/i, 'Competitor Deals'), name: it.title, x: { Competitor: it.who, 'Part Number': it.pn, Price: it.price, Expires: it.ends, Link: it.url } }); return true; }
const _dealsScreen = SCREENS.deals;
SCREENS.deals = () => {
  const seg = '<div class="seg" style="max-width:340px"><button class="' + (S.f.dtab !== 'board' ? 'on' : '') + '" data-a="filter" data-k="dtab" data-v="">Saved deals</button><button class="' + (S.f.dtab === 'board' ? 'on' : '') + '" data-a="filter" data-k="dtab" data-v="board">Board</button></div>';
  if (S.f.dtab !== 'board') return seg + _dealsScreen();
  const b = DB.get('board'), items = b ? b.f.items || [] : [], mine = items.filter((x) => x.mine);
  return seg + '<div class="bar"><div class="grow muted small">' + (b ? 'Read ' + ago(num(b.f.at)) + '. ' + items.length + ' offers, ' + mine.length + ' on parts you sell.' : 'What competitors are advertising on their specials pages.') + '</div>' + (canFetch() ? '<button class="btn ink" data-a="board-refresh">' + (b ? 'Read again' : 'Read their pages') + '</button>' : '') + (mine.length ? '<button class="btn" data-a="board-save-mine">Save the ' + mine.length + ' on my parts</button>' : '') + '</div>' + (canFetch() ? '' : '<div class="banner">Reading competitor pages runs in the installed phone and PC apps. What they find syncs here.</div>') +
    (b ? '<div class="list">' + (b.f.states || []).map((s) => '<div class="group"><span>' + esc(s.who.toUpperCase()) + '</span><span>' + esc((s.state === 'found' ? s.n + ' offers' : s.state) + (s.flyers ? ', ' + s.flyers + (s.flyers === 1 ? ' flyer read' : ' flyers read') : '')) + '</span></div>' + items.map((it, i) => [it, i]).filter(([it]) => it.who === s.who).map(([it, i]) => '<div class="row"><span class="tone ' + (it.mine ? 'bad' : '') + '"></span><span class="grow"><div class="t wrap" style="font-weight:500">' + linkify(it.title) + '</div><div class="s">' + esc([it.flyer ? 'from a flyer' : '', it.offer, it.pn, it.ends ? 'until ' + niceDate(it.ends) : ''].filter(Boolean).join('  •  ')) + '</div></span>' + (it.mine ? pill('you sell this', 'bad') : '') + '<button class="btn sm" data-a="board-save" data-i="' + i + '">Save</button>' + ext(it.url, ic('next'), 'icon-btn') + '</div>').join('')).join('') + '</div>' : '');
};
Object.assign(ACT, {
  'board-refresh': async (el) => { el.disabled = true; try { const n = await refreshBoard((d, t, who) => { el.textContent = d + ' of ' + t; }); toast(n + ' offers found'); } catch (e) { oops(e, 'Reading competitor pages'); } renderMain(); },
  'board-save': (el) => { const it = (DB.get('board').f.items || [])[+el.dataset.i]; toast(saveBoardDeal(it) ? 'Saved to deals' : 'Already in your deals'); },
  'board-save-mine': () => { let n = 0; for (const it of DB.get('board').f.items || []) if (it.mine && saveBoardDeal(it)) n++; toast(n ? n + ' saved to deals' : 'Those are already in your deals'); renderMain(); },
});
