// Reading prices and deals out of web pages. These pages are made up to match the shapes real shops use.
const assert = require('assert'); const X = require('./load')();
let n = 0; const ok = (name) => console.log('  ok ' + (++n) + ' ' + name);
const db = new X.Store('pc', new X.MemDisk()); X.setDB(db); X.loadDemo();
const ld = (o) => '<html><head><script type="application/ld+json">' + JSON.stringify(o) + '</script></head><body><h1>x</h1></body></html>';
// 1 a product page that states its part number and price for search engines
let o = X.findOffers(ld({ '@context': 'https://schema.org', '@type': 'Product', name: 'Bendix Air Dryer Cartridge', mpn: 'K093-1215', sku: '88123', offers: { '@type': 'Offer', price: '61.99', priceCurrency: 'USD', itemCondition: 'https://schema.org/NewCondition', url: 'https://shop.example/p/k0931215' } }), 'K0931215', 'https://shop.example/s');
assert.deepEqual(o.map((x) => [x.price, x.how, x.url]), [[61.99, 'listed price', 'https://shop.example/p/k0931215']]);
// a search page listing several products: only the exact part number counts, K093-12150 is a different part
o = X.findOffers(ld({ '@graph': [{ '@type': 'ItemList', itemListElement: [{ '@type': 'ListItem', item: { '@type': 'Product', name: 'Air dryer K093-12150 kit', sku: 'K093-12150', offers: { price: 12.5 } } }, { '@type': 'ListItem', item: { '@type': ['Product'], name: 'Cartridge K093 1215', offers: [{ '@type': 'AggregateOffer', lowPrice: 58, highPrice: 70 }] } }] }] }), 'K093-1215', 'https://a.example/');
assert.deepEqual(o.map((x) => x.price), [58]); ok('structured product data: exact part number only, single and list pages');
// 2 price sitting in the page's own data next to the part number
o = X.findOffers('<script>window.__STATE__={"items":[{"name":"Fuel filter PF7930","partNumber":"PF7930","salePrice":36.4,"listPrice":41}]}</script>', 'PF7930', 'https://b.example/');
assert.deepEqual(o.map((x) => [x.price, x.how]), [[36.4, 'page data']]);
// 3 the old rule as a last resort, and never a price that belongs to a longer number
o = X.findOffers('<div><span>Part # LF14000NN</span> Oil filter <b>$52.10</b> each</div><div>LF14000NNX $9.99</div>', 'LF14000NN', 'https://c.example/');
assert.deepEqual(o.map((x) => [x.price, x.how]), [[52.1, 'near the part number']]);
assert.deepEqual(X.findOffers('<p>We sell filters from $5.00</p>', 'LF14000NN', 'https://c.example/'), []); ok('page data and last-resort text, with no false matches');
// 4 used, reman, core and multi-packs are recognised
assert.deepEqual(X.listingKind('USED Bendix EC-60 ABS controller take-off'), { used: true }); assert.deepEqual(X.listingKind('Remanufactured DEF pump, exchange'), { reman: true });
assert.deepEqual(X.listingKind('Brake shoe kit 4720 - Pack of 4'), { pack: 4 }); assert.deepEqual(X.listingKind('LED lamp 10 pcs'), { pack: 10 }); assert.deepEqual(X.listingKind('Core deposit only'), { core: true }); assert.deepEqual(X.listingKind('Air dryer cartridge, spin-on'), {});
// 5 one price per shop, like for like, outliers dropped
const s = X.priceSummary([{ site: 'A', offers: [{ unit: 61.99, how: 'listed price', url: 'u' }, { unit: 30, used: true }] }, { site: 'B', offers: [{ unit: 64.5, how: 'listed price' }] }, { site: 'C', offers: [{ unit: 58, how: 'near the part number' }] }, { site: 'D', offers: [{ unit: 4.25, how: 'near the part number' }] }, { site: 'E', offers: [{ unit: 15, pack: 4, how: 'listed price', reman: true }] }, { site: 'F', offers: [] }]);
assert.equal(s.n, 3); assert.equal(s.low, 58); assert.equal(s.med, 61.99); assert.equal(s.high, 64.5); assert.equal(s.solid, true); assert.deepEqual(s.per.map((p) => p.site), ['C', 'A', 'B']);
assert.equal(X.priceSummary([{ site: 'A', offers: [{ unit: 30, used: true }] }]).n, 0); ok('used, reman, core and packs set aside; one price per shop; a stray $4.25 dropped');
// 6 which search results are worth opening, and when a shop is refusing us
assert.deepEqual(X.productLinks('<a href="/p/k093-1215-air-dryer">Dryer</a><a href="/p/other">K093-1215 cartridge</a><a href="/search?q=K093-1215">more</a><a href="https://elsewhere.example/K093-1215">x</a><a href="/p/third-K093-1215">y</a>', 'K093-1215', 'https://shop.example/search?s=K093-1215'), ['https://shop.example/p/k093-1215-air-dryer', 'https://shop.example/p/other']);
assert.equal(X.looksBlocked(403, ''), true); assert.equal(X.looksBlocked(200, '<title>Just a moment...</title>'), true); assert.equal(X.looksBlocked(200, '<html><body>Results for K093</body></html>'), false); ok('product links from a search page; blocked pages recognised');
// 7 a competitor's specials page
const deals = X.findDeals('<div><h3>Brake Drums 3030Q</h3><p>Only $119.00 each</p><p>Offer valid through 12/31/2026</p></div><div><h3>All filters</h3><p>Save 15% this month</p></div><p>Come visit our new store</p><li>Wiper blades WW-22-HD $11.99 ea</li>', 'FleetPride', 'https://fp.example/promos');
assert.equal(deals.length, 3); assert.deepEqual([deals[0].pn, deals[0].price, deals[0].ends, deals[0].mine], ['3030Q', 119, '2026-12-31', true]); assert.equal(deals[1].price, ''); assert.match(deals[1].offer, /Save 15%/); assert.equal(deals[2].pn, 'WW-22-HD'); assert.equal(deals[2].mine, true);
ok('competitor specials: offers, part numbers you sell, prices and end dates'); console.log('all ' + n + ' passed');
