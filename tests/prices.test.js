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
// ---- flyers and what a truck is due for (appended) ----
{
  assert.deepEqual(X.flyerLinks('<a href="/media/flyers/december-specials.pdf">December flyer</a><a href="https://cdn.other.example/x.pdf?v=2">Brake sale</a><a href="/about">About</a><a href="http://plain.example/a.pdf">old</a>', 'https://rival.example/parts/specials/'), ['https://rival.example/media/flyers/december-specials.pdf', 'https://cdn.other.example/x.pdf?v=2']);
  const fl = X.findDeals('DECEMBER PARTS SPECIALS\nBRAKE DRUM 3030Q          Only $115.00 each\nOffer valid through 12/31/2026\nAIR DRYER CARTRIDGE K093-1215     $59.95 ea', 'Rival', 'https://rival.example/f.pdf');
  assert.deepEqual(fl.map((d) => [d.pn, d.price, d.mine]), [['3030Q', 115, true], ['K093-1215', 59.95, true]]); assert.equal(fl[0].ends, '2026-12-31');
  // trucks: own rhythm, the model's rhythm, and what the model usually gets
  const co = db.put('company', null, { name: 'Due Test Fleet' }), T = (unit) => db.put('truck', null, { company: co.id, unit, make: 'Kenworth', model: 'T680', year: 2021 });
  const a = T('A1'), b = T('B2'), c = T('C3'); let k = 0;
  const bill = (truck, daysAgo, pns) => { const inv = db.put('invoice', null, { number: 'D' + (++k), company: co.id, truck: truck.id, date: X.shiftDate(X.today(), -daysAgo), total: 1 }); for (const pn of pns) db.put('line', null, { invoice: inv.id, pn, desc: 'x', qty: 1, price: 1 }); };
  bill(a, 400, ['PF7930']); bill(a, 300, ['PF7930']); bill(a, 200, ['PF7930']); bill(a, 195, ['PF7930']);      // every 100 days (the 5-day repeat is the same job), last 195 days ago
  bill(b, 500, ['LF14000NN', 'K093-1215']); bill(b, 320, ['LF14000NN']); bill(b, 140, ['LF14000NN', 'P621730']);
  bill(c, 420, ['LF14000NN', 'K093-1215']); bill(c, 240, ['LF14000NN']); bill(c, 60, ['LF14000NN', 'P621730']);
  bill(a, 150, ['LF14000NN']);
  const D = X.truckDue(a.id), pf = D.due.find((d) => d.pn === 'PF7930'), lf = D.due.find((d) => d.pn === 'LF14000NN');
  assert.equal(pf.every, 100); assert.equal(pf.basis, 'this truck'); assert.equal(pf.dueIn, -95);
  assert.equal(lf.every, 180); assert.match(lf.basis, /other Kenworth T680 trucks/); assert.equal(lf.dueIn, 30); assert.equal(D.due[0].pn, 'PF7930');
  assert.deepEqual(D.never.map((x) => [x.pn, x.n, x.of]).sort(), [['K093-1215', 2, 2], ['P621730', 2, 2]]); assert.deepEqual(X.truckDue('nope'), { due: [], never: [] });
  console.log('  ok flyer links and flyer text; truck due dates from its own rhythm and its model\'s');
}
