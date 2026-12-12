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
const s = X.priceSummary([{ site: 'A', offers: [{ unit: 61.99, how: 'listed price', url: 'u' }, { unit: 30, used: true }] }, { site: 'B', offers: [{ unit: 64.5, how: 'listed price' }] }, { site: 'C', offers: [{ unit: 58, how: 'page data' }] }, { site: 'D', offers: [{ unit: 4.25, how: 'page data' }] }, { site: 'G', offers: [{ unit: 61, how: 'near the part number' }] }, { site: 'E', offers: [{ unit: 15, pack: 4, how: 'listed price', reman: true }] }, { site: 'F', offers: [] }]);
assert.equal(s.n, 3); assert.equal(s.low, 58); assert.equal(s.med, 61.99); assert.equal(s.high, 64.5); assert.equal(s.solid, true); assert.deepEqual(s.per.map((p) => p.site), ['C', 'A', 'B']);
assert.equal(X.priceSummary([{ site: 'A', offers: [{ unit: 30, used: true }] }]).n, 0); assert.equal(s.confirmed, true); assert.ok(!s.per.some((p) => p.site === 'G')); assert.equal(X.priceSummary([{ site: 'G', offers: [{ unit: 61, how: 'near the part number' }] }]).confirmed, false); ok('used, reman, core and packs set aside; one price per shop; a stray $4.25 dropped');
// 6 which search results are worth opening, and when a shop is refusing us
assert.deepEqual(X.productLinks('<a href="/p/k093-1215-air-dryer">Dryer</a><a href="/p/other">K093-1215 cartridge</a><a href="/search?q=K093-1215">more</a><a href="https://elsewhere.example/K093-1215">x</a><a href="/p/third-K093-1215">y</a>', 'K093-1215', 'https://shop.example/search?s=K093-1215'), ['https://shop.example/p/k093-1215-air-dryer', 'https://shop.example/p/other']);
assert.equal(X.looksBlocked(403, ''), true); assert.equal(X.looksBlocked(200, '<title>Just a moment...</title>'), true); assert.equal(X.looksBlocked(200, '<html><body>Results for K093</body></html>'), false); ok('product links from a search page; blocked pages recognised');
// 7 a competitor's specials page
const deals = X.findDeals('<div><h3>Brake Drums 3030Q</h3><p>Only $119.00 each</p><p>Offer valid through 12/31/2026</p></div><div><h3>All filters</h3><p>Save 15% this month</p></div><p>Come visit our new store</p><li>Wiper blades WW-22-HD $11.99 ea</li>', 'FleetPride', 'https://fp.example/promos');
assert.equal(deals.length, 3); assert.deepEqual([deals[0].pn, deals[0].price, deals[0].ends, deals[0].mine], ['3030Q', 119, '2026-12-31', true]); assert.equal(deals[1].price, ''); assert.match(deals[1].offer, /Save 15%/); assert.equal(deals[2].pn, 'WW-22-HD'); assert.equal(deals[2].mine, true);
ok('competitor specials: offers, part numbers you sell, prices and end dates');
// the engine serial link: the maker comes from the Engine line, and failing that from the shape of the serial
{ const mk = X.__eval('engineMaker');
  for (const [e, s, want] of [['Cummins X15', '80012345', 'cummins'], ['ISX15', '', 'cummins'], ['X15 565hp', '79812345', 'cummins'], ['', '79812345', 'cummins'], ['CAT C15', 'BXS12345', 'cat'], ['Caterpillar 3406E', '', 'cat'], ['C-15 ACERT', 'MXS54321', 'cat'], ['', '6NZ12345', 'cat'], ['', 'BXS 12345', 'cat'], ['PACCAR MX-13', '12345678', ''], ['Detroit DD15', '47212345', ''], ['', '123', ''], ['', 'ABCDEFGH', ''], ['Catalytic heater', '', '']])
    assert.equal(mk(e, s), want, 'engine "' + e + '" serial "' + s + '"');
  X.__eval('setSetting')({ cumminsUrl: '', catUrl: 'https://sis2.cat.com/#/search?q={serial}' }); const url = X.__eval('engineUrl');
  assert.equal(url('cummins', '79812345'), 'https://parts.cummins.com/'); assert.equal(url('cat', 'BXS12345'), 'https://sis2.cat.com/#/search?q=BXS12345'); assert.equal(url('', 'x'), ''); }
ok('engine serial: Cummins and CAT told apart, and the link built');
// one thing, many names
{ const alts = X.__eval('termAlts'), has = X.__eval('textHasWords'), says = (q) => alts(q).map((a) => a.say), LIBN = X.__eval('LIB');
  assert.ok(LIBN.length >= 160, 'library size ' + LIBN.length); assert.equal(new Set(LIBN.map((e) => e.id)).size, LIBN.length, 'every page has its own id'); for (const e of LIBN) assert.ok(e.sys && e.name && (e.guide ? e.guide.length > 300 : (e.gloss || e.short) ? e.what.length > 8 : e.what && e.ident !== undefined), 'complete: ' + e.name); assert.ok(LIBN.filter((e) => e.guide).length >= 60); assert.ok(LIBN.filter((e) => e.ask).length >= 320, 'the first two shelves have their questions to ask'); assert.ok(LIBN.length >= 1380); assert.ok(LIBN.filter((e) => e.gloss).length >= 250); assert.ok(LIBN.filter((e) => e.short).length >= 340); assert.equal(new Set(LIBN.map((e) => e.name)).size, LIBN.length, 'no two pages share a name');
  assert.ok(says('water filter').includes('coolant filter')); assert.ok(says('maxi').includes('spring brake chamber')); assert.ok(says('slacks').includes('slack adjuster')); assert.ok(says('hub seal').includes('wheel seal')); assert.ok(says('antifreeze').includes('coolant')); assert.ok(says('zerk').includes('grease fitting')); assert.ok(says('carrier bearing').includes('centre bearing')); assert.ok(says('jake').includes('engine brake')); assert.ok(says('pumpkin').includes('differential')); assert.ok(says('freon').includes('refrigerant'));
  // finding a page: the page named for it first, then the one known by that name, then one that only mentions it
  { const rank = X.__eval('knowRank'), pg = (name, aka, notes) => ({ id: 'x', f: { name, notes: notes || '', x: { 'Also called': aka || '' } } }), r = (m, q) => rank(m, q, X.__eval('termWords')(q), alts(q));
    assert.ok(r(pg('Spring brake chamber', 'maxi; double can'), 'maxi') < r(pg('Slack adjuster', '', 'fits a maxi chamber'), 'maxi')); assert.ok(r(pg('Coolant filter', 'water filter'), 'coolant') < r(pg('Coolant filter', 'water filter'), 'water filter')); assert.equal(r(pg('Wheel seal', 'hub seal'), 'turbo'), -1); }
  assert.ok(says('front water filter').some((x) => x === 'coolant filter') && alts('front water filter').find((a) => a.say === 'coolant filter').words.includes('front'), 'the other words typed are kept');
  assert.deepEqual(says('K37-1021'), []); assert.deepEqual(says(''), []);
  const any = (q, text) => alts(q).some((a) => has(text.toLowerCase(), a.words));
  assert.ok(any('water filter', 'K37-1004 FILTER-COOLANT SPIN ON')); assert.ok(any('air bag', 'SPRING-AIR REAR SUSPENSION')); assert.ok(any('u joint', 'JOINT-UNIVERSAL SPL170')); assert.ok(any('brake can', 'CHAMBER-BRAKE 30/30')); assert.ok(!any('water filter', 'FILTER-FUEL SPIN ON'));
  // the main search finds a part by another name for it, and ranks a direct hit first
  const keepDB = X.__eval('DB'); X.setDB(new X.Store('k', new X.MemDisk())); const D = X.__eval('DB'); const a1 = D.put('part', null, { pn: 'WF2071', desc: 'Coolant filter, 4 units' }), a2 = D.put('part', null, { pn: 'ZZ1', desc: 'Water filter housing' }), a3 = D.put('part', null, { pn: 'FF5', desc: 'Fuel filter' });
  const got = X.searchAll('water filter').map((r) => r.id); assert.deepEqual(got, [a2.id, a1.id]); assert.ok(!got.includes(a3.id));
  // the library becomes Industry Knowledge pages, the same on every device, and your own change to one is kept
  X.__eval('loadKnowhow')(); const pg = D.get('lib-coolant-filter'); assert.equal(pg.f.db, 'Industry Knowledge'); assert.match(pg.f.x['Also called'], /water filter/); assert.equal(D.pending(), 3, 'library pages are not queued for upload');
  D.put('misc', 'lib-coolant-filter', { notes: 'my own words' }); X.__eval('loadKnowhow')(); assert.equal(D.get('lib-coolant-filter').f.notes, 'my own words');
  // a page of your own with an "Also called" line joins in
  D.put('misc', null, { db: 'Industry Knowledge', name: 'Gladhand lock', x: { 'Also called': 'air line lock; thief lock' } }); assert.ok(says('thief lock').includes('gladhand lock')); X.setDB(keepDB); }
ok('names: a search by one name finds the part under another, and the library is in place');
// engine parts: a copied Cummins page is read, option list or one option's parts, and kept once on the truck
{ const parse = X.__eval('parseCummins'), file = X.__eval('fileEngine'), keep = X.__eval('DB'); X.setDB(new X.Store('eng', new X.MemDisk())); const D = X.__eval('DB');
  const list = parse('Filter by Option number/name\nOption Number\tOption Name\nAP8143-00\tAgency Approval\nBB1922-11\tCylinder Block\nDO10086-04\nCustomer Interface Software\nEC1726-08 Thermostat');
  assert.deepEqual(list.opts.map((o) => [o.opt, o.name]), [['AP8143-00', 'Agency Approval'], ['BB1922-11', 'Cylinder Block'], ['DO10086-04', 'Customer Interface Software'], ['EC1726-08', 'Thermostat']]); assert.equal(list.parts.length, 0);
  const one = parse('BB1922-11 Cylinder Block\nRef No : 1\t3093932\nHexagon Flange Head Cap Screw\nRef No : 5 3678555 Main Bearing\n3678610\nThreaded Plug\nRef No : 12\n3680202\nCrankshaft Thrust Bearing\n79412345\n3093932\nHexagon Flange Head Cap Screw');
  assert.deepEqual(one.parts.map((p) => [p.ref, p.pn, p.desc, p.opt]), [['1', '3093932', 'Hexagon Flange Head Cap Screw', 'BB1922-11'], ['5', '3678555', 'Main Bearing', 'BB1922-11'], ['', '3678610', 'Threaded Plug', 'BB1922-11'], ['12', '3680202', 'Crankshaft Thrust Bearing', 'BB1922-11']]);
  const page = parse('Home\nEngine Parts Search\nOption View\nOption Details\nOption Detail - BB1922-11\nOption\tBB1922-11\nDescription\tCylinder Block\nGroup\tNot Available\nPlant Code\t082\nDate\tNot Available\nOption Notes\nRef No : 1\t3093932\nHexagon Flange Head Cap Screw\nQuantity : 4\nDimensions : M10 X 1.5 X 25\nRef No : 2\t3103596\nAccessory Support');
  assert.deepEqual(page.opts, [{ opt: 'BB1922-11', name: 'Cylinder Block' }]); assert.deepEqual(page.parts, [{ pn: '3093932', desc: 'Hexagon Flange Head Cap Screw', ref: '1', opt: 'BB1922-11', qty: 4, dim: 'M10 X 1.5 X 25' }, { pn: '3103596', desc: 'Accessory Support', ref: '2', opt: 'BB1922-11' }]);
  { const sis = X.__eval('parseSIS'), page = 'Systems And Components\nBasic Engine\nCamshaft GP\n131-6660\nCamshaft GP\n2KS1-UP\nCrankshaft GP\nExport to XLSX\nGroup Part\n131-6660 CAMSHAFT GP\nSee more part information...\nIndividual Parts\nService Articles\nWhere Used\nPrice And Availability\nDropdown\nHydraulic Information\nAdd All RRP\nAll\nPart NumberPart Name\nQuantity\nReq\'d\n1\n6V-5217\nCopy\nAlternate\nTools\nBolt\n(M8X1.25X20-MM)\nM\n2\nAdd to Cart\nSee more part information...\n2\n9M-1974\nCopy\nAlternate\nWasher-Hard\n(8.8X16X2-MM Thk)\n5\nAdd to Cart\nSee more part information...\n3\n178-3643\nCopy\nPin-Thrust\n1\nAdd to Cart\nSee more part information...\n7\n1B-8705\nCopy\nKey-Woodruff\n1\nAdd to Cart\nSee more part information...\nPlease choose a serial number to continue:\nCancel\nContinue', g = sis(page);
    assert.deepEqual(g.opts, [{ opt: '131-6660', name: 'CAMSHAFT GP' }]);
    assert.deepEqual(g.parts, [{ pn: '6V-5217', desc: 'Bolt', ref: '1', opt: '131-6660', qty: 2, dim: 'M8X1.25X20-MM' }, { pn: '9M-1974', desc: 'Washer-Hard', ref: '2', opt: '131-6660', qty: 5, dim: '8.8X16X2-MM Thk' }, { pn: '178-3643', desc: 'Pin-Thrust', ref: '3', opt: '131-6660', qty: 1 }, { pn: '1B-8705', desc: 'Key-Woodruff', ref: '7', opt: '131-6660', qty: 1 }]);
    assert.deepEqual(sis('Group Part\n131-6660 CAMSHAFT GP\n1 6V-5217 Bolt (M8X1.25X20-MM) 2\n4 118-0459 Cover 1').parts.map((p) => [p.ref, p.pn, p.desc, p.qty, p.dim || '']), [['1', '6V-5217', 'Bolt', 2, 'M8X1.25X20-MM'], ['4', '118-0459', 'Cover', 1, '']]);
    assert.deepEqual(sis('BB1922-11 Cylinder Block\nRef No : 1 3093932 Hexagon Flange Head Cap Screw').parts, [], 'a Cummins page is not read as SIS');
    X.__eval('setSetting')({ catUrl: '' }); assert.equal(X.__eval('engineUrl')('cat', '2KS16108'), 'https://sis2.cat.com/#/detail?serialNumber=2KS16108&tab=parts'); assert.equal(X.__eval('engineMaker')('', '2KS16108'), 'cat'); }
  const tk = D.put('truck', null, { esn: '79412345', engine: 'Cummins X15' }); assert.deepEqual(file(tk.id, list), { opts: 4, parts: 0 }); assert.deepEqual(file(tk.id, one), { opts: 0, parts: 4 }); assert.deepEqual(file(tk.id, one), { opts: 0, parts: 0 });
  assert.equal(D.get(tk.id).f.engParts.length, 4); assert.equal(D.get(tk.id).f.engOpts.length, 4); assert.deepEqual(parse('KP12345 invoice\nhello'), { opts: [], parts: [] }); X.setDB(keep); }
ok('engine parts: a copied Cummins option list or option page is read and kept once on the truck');
// what is wrong: from what the customer said to a short list
{ const SX = X.__eval('SYMPTOMS'), find = X.__eval('symptomFind'), causes = X.__eval('symptomCauses'), names = new Set(X.__eval('LIB').map((e) => e.name));
  assert.ok(SX.length >= 104); assert.equal(new Set(SX.map((s) => s.id)).size, SX.length);
  for (const s of SX) { assert.ok(s.causes.length >= 3 && s.say.length, s.title); const opts = new Set([].concat(...s.asks.map((a) => a.opts)));
    for (const c of s.causes) { assert.ok(c.pages.length, s.title + ': ' + c.text); for (const p of c.pages) assert.ok(names.has(p), s.title + ' names a page that is not in the library: ' + p); for (const w of c.when) assert.ok(opts.has(w), s.title + ' / ' + c.text + ' has an answer nobody is asked for: ' + w); } }
  const top = (q) => (find(q)[0] || { s: {} }).s.title;
  assert.equal(top('my brakes keep dragging'), 'Brakes dragging or will not release'); assert.equal(top('truck keeps losing air overnight'), 'Losing air or an air leak'); assert.equal(top('it keeps overheating on hills'), 'Engine overheating');
  assert.equal(top('my truck keeps regening all the time'), 'Keeps regenerating, DPF light, or stuck in derate'); assert.equal(top('just clicks when I turn the key'), 'Will not crank, or clicks'); assert.equal(top('batteries keep dying'), 'Batteries keep going dead');
  assert.equal(top('abs light is on'), 'ABS light on'); assert.equal(top('steering wheel shakes at 60'), 'Vibration at road speed'); assert.equal(top('no heat in the cab'), 'No heat in the cab'); assert.equal(top('clutch is slipping'), 'Clutch slipping');
  assert.deepEqual(find('k37-1021'), []); assert.deepEqual(find(''), []);
  // a part named in the complaint pulls in the complaints it belongs to
  assert.ok(find('my slack adjuster keeps').some((h) => h.s.causes.some((c) => c.pages.includes('Slack adjuster'))));
  // answers narrow the list
  const leak = SX.find((s) => s.title === 'Losing air or an air leak'), all = causes(leak, {}, []), one = causes(leak, { 0: 'only with the parking brake released', 1: 'at a wheel' }, []);
  assert.equal(all.rest.length, 0); assert.equal(all.fit.length, leak.causes.length); assert.equal(one.fit[0].pages[0], 'Spring brake chamber'); assert.ok(one.rest.length > 3 && one.fit.length < all.fit.length); }
ok('what is wrong: a complaint in plain words leads to the right short list, and answers narrow it'); console.log('all ' + n + ' passed');
// ---- flyers and what a truck is due for (appended) ----
{
  assert.deepEqual(X.flyerLinks('<a href="/media/flyers/december-specials.pdf">December flyer</a><a href="https://cdn.other.example/x.pdf?v=2">Brake sale</a><a href="/about">About</a><a href="http://plain.example/a.pdf">old</a>', 'https://rival.example/parts/specials/'), ['https://rival.example/media/flyers/december-specials.pdf', 'https://cdn.other.example/x.pdf?v=2']);
  const fl = X.findDeals('DECEMBER PARTS SPECIALS\nBRAKE DRUM 3030Q          Only $115.00 each\nOffer valid through 12/31/2026\nAIR DRYER CARTRIDGE K093-1215     $59.95 ea', 'Rival', 'https://rival.example/f.pdf');
  assert.deepEqual(fl.map((d) => [d.pn, d.price, d.mine]), [['3030Q', 115, true], ['K093-1215', 59.95, true]]); assert.equal(fl[0].ends, '2026-12-31');
  // trucks: own rhythm, the model's rhythm, and what the model usually gets
  const co = db.put('company', null, { name: 'Due Test Fleet' }), T = (unit) => db.put('truck', null, { company: co.id, unit, make: 'Kenworth', model: 'T999', year: 2021 });
  const a = T('A1'), b = T('B2'), c = T('C3'); let k = 0;
  const bill = (truck, daysAgo, pns) => { const inv = db.put('invoice', null, { number: 'D' + (++k), company: co.id, truck: truck.id, date: X.shiftDate(X.today(), -daysAgo), total: 1 }); for (const pn of pns) db.put('line', null, { invoice: inv.id, pn, desc: 'x', qty: 1, price: 1 }); };
  bill(a, 400, ['PF7930']); bill(a, 300, ['PF7930']); bill(a, 200, ['PF7930']); bill(a, 195, ['PF7930']);      // every 100 days (the 5-day repeat is the same job), last 195 days ago
  bill(b, 500, ['LF14000NN', 'K093-1215']); bill(b, 320, ['LF14000NN']); bill(b, 140, ['LF14000NN', 'P621730']);
  bill(c, 420, ['LF14000NN', 'K093-1215']); bill(c, 240, ['LF14000NN']); bill(c, 60, ['LF14000NN', 'P621730']);
  bill(a, 150, ['LF14000NN']);
  const D = X.truckDue(a.id), pf = D.due.find((d) => d.pn === 'PF7930'), lf = D.due.find((d) => d.pn === 'LF14000NN');
  assert.equal(pf.every, 100); assert.equal(pf.basis, 'this truck'); assert.equal(pf.dueIn, -95);
  assert.equal(lf.every, 180); assert.match(lf.basis, /other Kenworth T999 trucks/); assert.equal(lf.dueIn, 30); assert.equal(D.due[0].pn, 'PF7930');
  assert.deepEqual(D.never.map((x) => [x.pn, x.n, x.of]).sort(), [['K093-1215', 2, 2], ['P621730', 2, 2]]); assert.deepEqual(X.truckDue('nope'), { due: [], never: [] });
  console.log('  ok flyer links and flyer text; truck due dates from its own rhythm and its model\'s');
}
// ---------- finding shops by search, research, and looking a part up end to end ----------
const firstBlock = (async () => {
  // search results: both engines wrap the real address; video and social sites are not shops; one result per shop
  const b64 = (u) => 'a1' + Buffer.from(u).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const ddg = '<a rel="nofollow" class="result__a" href="//duckduckgo.com/l/?uddg=' + encodeURIComponent('https://www.partsbarn.example/p/zx-4410') + '&amp;rut=1">ZX-4410</a><a class="result__a" href="//duckduckgo.com/l/?uddg=' + encodeURIComponent('https://www.youtube.com/watch?v=1') + '">video</a><a href="//duckduckgo.com/l/?uddg=' + encodeURIComponent('https://www.partsbarn.example/other') + '" class="result__a">again</a><a class="result__a" href="https://duckduckgo.com/y.js?ad_domain=x">ad</a>';
  assert.deepEqual(X.searchLinks(ddg), ['https://www.partsbarn.example/p/zx-4410']);
  assert.deepEqual(X.searchLinks('<li class="b_algo"><h2><a href="https://www.bing.com/ck/a?!&&p=1&u=' + b64('https://truckstuff.example/zx4410') + '&ntb=1">x</a></h2></li><li class="b_algo"><a href="https://direct.example/a">y</a></li>'), ['https://truckstuff.example/zx4410', 'https://direct.example/a']);
  // what a shop page says the part is
  const page = (price) => ld({ '@type': 'Product', name: 'Haldex ZX-4410 Slack Adjuster 5.5in', mpn: 'ZX4410', brand: { '@type': 'Brand', name: 'Haldex' }, category: 'Brakes > Slack Adjusters', description: '<p>Automatic slack adjuster, 1.5in 28 spline.</p>', image: ['https://img.example/zx4410.jpg'], offers: { price } });
  const info = X.productInfo(page(88), 'ZX-4410'); assert.deepEqual([info.name, info.brand, info.category, info.image, info.sure], ['Haldex ZX-4410 Slack Adjuster 5.5in', 'Haldex', 'Slack Adjusters', 'https://img.example/zx4410.jpg', true]); assert.equal(info.desc, 'Automatic slack adjuster, 1.5in 28 spline.');
  assert.equal(X.productInfo(page(88), 'ZX-4411'), null); assert.equal(X.productInfo('<title>ZX-4410 slack adjuster | Shop</title><meta property="og:image" content="https://i.example/a.jpg">', 'ZX-4410').sure, false);
  ok('search results unwrapped and filtered; product name, brand, category and picture read from a shop page');
  // a new, blank part: the search finds two shops, one refuses the quick way and answers the hidden browser
  const part = db.put('part', null, { pn: 'ZX-4410', price: 120 }); const asked = [];
  assert.deepEqual(X.lookupQueue('new'), ['ZX-4410']);          // sample parts never count as new
  X.setHost({
    web: async (u) => { asked.push('web ' + new URL(u).host); if (/duckduckgo/.test(u)) return { status: 200, text: ddg.replace('</a>', '</a><a class="result__a" href="//duckduckgo.com/l/?uddg=' + encodeURIComponent('https://guarded.example/zx4410') + '">g</a>') + ' '.repeat(2000) }; if (/guarded/.test(u)) return { status: 403, text: 'Just a moment...' }; if (/partsbarn/.test(u)) return { status: 200, text: page(88) + ' '.repeat(2000) }; return { status: 200, text: '<html>nothing here</html>' + ' '.repeat(2000) }; },
    browse: async (u) => { asked.push('browse ' + new URL(u).host); return /guarded/.test(u) ? { status: 200, text: page(96) + ' '.repeat(2000) } : { status: 200, text: '<html>nothing</html>' + ' '.repeat(2000) }; },
  });
  let sum = await X.lookupPart('ZX-4410', false);
  assert.equal(sum.n, 2); assert.equal(sum.confirmed, true); assert.equal(sum.med, 92); assert.ok(asked.includes('browse guarded.example'));
  const after = db.get(part.id).f; assert.deepEqual([after.desc, after.brand, after.category], ['Slack Adjuster 5.5in', 'Haldex', 'Slack Adjusters']); assert.deepEqual(after.webFilled.sort(), ['brand', 'category', 'desc']);
  assert.equal(X.priceRec('ZX-4410').f.web.image, 'https://img.example/zx4410.jpg'); assert.match(X.priceVerdict('ZX-4410').word, /above online/); assert.deepEqual(X.lookupQueue('new'), []);
  asked.length = 0; await X.lookupPart('ZX-4410', false); assert.ok(!asked.includes('web guarded.example'));       // it remembers that shop needs the browser
  db.put('part', part.id, { desc: 'My own words' }); await X.lookupPart('ZX-4410', false); assert.equal(db.get(part.id).f.desc, 'My own words');
  ok('lookup: search, quick read, hidden browser for a shop that refuses, blanks filled in, your own words kept');
  // a price only printed near the number is shown but never compared with yours
  const p2 = db.put('part', null, { pn: 'QQ-7001', price: 744 });
  X.setHost({ web: async (u) => /duckduckgo|bing\.com/.test(u) ? { status: 200, text: '<a class="result__a" href="https://loose.example/q">QQ-7001 hose</a>' + ' '.repeat(2000) } : /loose/.test(u) ? { status: 200, text: '<div>QQ-7001 and friends</div><div>Hose kit $329.99</div>' + ' '.repeat(2000) } : { status: 403, text: '' } });
  sum = await X.lookupPart('QQ-7001', false); assert.equal(sum.n, 1); assert.equal(sum.confirmed, false); assert.equal(X.priceVerdict('QQ-7001'), null); assert.equal(db.get(p2.id).f.desc, undefined);
  // the truck-model run: parts billed to trucks of each model, most used first, skipping what was just checked
  { const mp = X.modelParts(100); assert.ok(mp.models >= 1); assert.ok(mp.parts.length >= 3); assert.ok(mp.parts[0].n >= mp.parts[1].n); const q = X.lookupQueue('models'); assert.equal(q.length, mp.parts.length); db.put('price', 'price-' + q[0].replace(/[^A-Za-z0-9]/g, '').toUpperCase(), { pn: q[0], at: Date.now(), n: 0 }); assert.equal(X.lookupQueue('models').length, q.length - 1); }
  ok('an unconfirmed price is kept apart: no verdict against your price, nothing filled in');
})().catch((e) => { console.error(e); process.exit(1); });
// ---------- research: cross-references, fitment, specs, and common parts for a truck model ----------
const secondBlock = (async () => {
  await firstBlock;
  assert.equal(X.TYPE_LIST.length, 100);
  // trucks and engines: a bare "579" or "LT" is not a truck unless the make is in front of it
  assert.deepEqual(X.fitsOf('Fits Kenworth T680, T880 and Peterbilt 579, 389 with Paccar MX-13 or Cummins ISX15. Pack of 579.'), { models: ['Kenworth T680', 'Kenworth T880', 'Peterbilt 579', 'Peterbilt 389'], engines: ['MX-13', 'ISX15'] });
  assert.deepEqual(X.fitsOf('Order 579 today, LT shipping. X150 model.'), { models: [], engines: [] });
  // other numbers: only after a word like "replaces", never sizes, years or the part's own number
  assert.deepEqual(X.xrefsOf('Air dryer cartridge. Replaces: 5008414, R950068 and K093-1215. Fits 2019 trucks. Cross Reference Meritor R950011 16.5 in', 'K093-1215'), ['5008414', 'R950068', 'R950011']);
  assert.deepEqual(X.xrefsOf('Brake drum 3030Q weighs 112 lbs and is 16.5 x 7', '3030Q'), []);
  // specs: the page's structured facts plus a plain table, without prices, stock or the part number again
  const page = '<script type="application/ld+json">' + JSON.stringify({ '@type': 'Product', name: 'Haldex ZY-5520 Slack Adjuster for Kenworth T680', mpn: 'ZY-5520', description: 'Replaces 40010211 and R801074. Fits Peterbilt 579.', weight: { value: 7.2, unitText: 'lb' }, additionalProperty: [{ name: 'Spline', value: '28' }, { name: 'Arm Length', value: 5.5, unitText: 'in' }], offers: { price: 88 } }) + '</script><table><tr><th>Spline Diameter</th><td>1.5 in</td></tr><tr><th>Price</th><td>$88</td></tr><tr><td>Part Number</td><td>ZY-5520</td></tr></table><nav>Shop by make: Volvo VNL, Mack Anthem, Freightliner Cascadia</nav>';
  const R = X.researchOf(page, 'ZY-5520');
  assert.deepEqual(R.specs, [['Spline', '28'], ['Arm Length', '5.5 in'], ['Weight', '7.2 lb'], ['Spline Diameter', '1.5 in']]); assert.deepEqual(R.xrefs, ['40010211', 'R801074']);
  assert.deepEqual(R.fits.models, ['Kenworth T680', 'Peterbilt 579']);          // the shop's menu of every make is ignored
  ok('fitment, cross-references and specs read from a product page, without the usual false hits');
  // end to end: a lookup stores them, puts the other numbers where search finds them, and the part page data is there
  const part = db.put('part', null, { pn: 'ZY-5520', desc: 'Slack adjuster' });
  X.setHost({ web: async (u) => /duckduckgo|bing\.com/.test(u) ? { status: 200, text: '<a class="result__a" href="https://shop.example/zy5520">ZY-5520 part</a>' + ' '.repeat(2000) } : { status: 200, text: page + ' '.repeat(2000) } });
  await X.lookupPart('ZY-5520', false); const w = X.priceRec('ZY-5520').f.web, pf = db.get(part.id).f;
  assert.equal(w.specs.length, 4); assert.deepEqual(w.xrefs, ['40010211', 'R801074']); assert.equal(pf.xref, '40010211, R801074'); assert.deepEqual(pf.fitsModels, ['Kenworth T680', 'Peterbilt 579']);
  assert.ok(X.searchAll('R801074').some((r) => r.id === part.id)); ok('a lookup keeps them with the part; searching a number it replaces finds your part');
  // common parts for a truck model: the product has to be that kind of part; a page naming the truck is trusted more
  const cat = (items) => '<script type="application/ld+json">' + JSON.stringify(items.map((o) => Object.assign({ '@type': 'Product' }, o))) + '</script><h1>Kenworth T680 cabin filters</h1>';
  const c = X.typeCandidates(cat([{ name: 'Cabin Air Filter for Kenworth T680', mpn: 'PA5682', brand: { name: 'Baldwin' }, offers: { price: 31.5 } }, { name: 'Oil Filter LF14000NN', mpn: 'LF14000NN', offers: { price: 60 } }, { name: 'USED cabin air filter housing', mpn: 'X1234', offers: { price: 5 } }, { name: 'Cabin Air Filter', sku: '88-441', offers: { price: 28 } }]), 'Kenworth T680', 'cabin air filter', 'https://cat.example/c');
  assert.deepEqual(c.map((x) => [x.pn, x.maker]), [['PA5682', true], ['88-441', false]]); assert.ok(c[0].score > c[1].score);
  // the truck-model list comes from parts shops' own catalogue searches, which answer as plain data
  const shopFake = async (u) => { const url = new URL(u);
    if (url.host !== 'allprodiesel.net') return { status: 200, text: JSON.stringify({ resources: { results: { products: [] } } }) };
    if (/suggest\.json/.test(u)) return { status: 200, text: JSON.stringify({ resources: { results: { products: [{ title: 'Baldwin PA5682 Cabin Air Filter - Kenworth T680 T880', url: '/products/pa5682?_pos=1', price: '31.50' }, { title: 'Cabin Air Filter housing USED', url: '/products/used' }, { title: 'Cabin Air Filter', url: '/products/plain' }, { title: 'Oil filter LF14000NN', url: '/products/lf' }] } } }) };
    if (/pa5682\.js/.test(u)) return { status: 200, text: JSON.stringify({ title: 'Baldwin PA5682 Cabin Air Filter - Kenworth T680 T880', vendor: 'Baldwin', type: 'Filters', description: '<p>Replaces: AF55839. Fits Kenworth T680 and Peterbilt 579.</p>', featured_image: '//cdn.example/pa5682.jpg', variants: [{ sku: 'PA5682', price: 3150 }] }) };
    if (/plain\.js/.test(u)) return { status: 200, text: JSON.stringify({ title: 'Cabin Air Filter', vendor: 'House', variants: [{ sku: '88-441', price: 2800 }] }) };
    return { status: 404, text: '' }; };
  X.setHost({ web: shopFake });
  const d = await X.discoverType('Kenworth T680', 'cabin air filter'); assert.equal(d.pn, 'PA5682'); const mp = db.get(X.mpId('Kenworth T680', 'cabin air filter'));
  assert.deepEqual([mp.f.pn, mp.f.brand, mp.f.price, mp.f.group, mp.f.sure, mp.f.site, mp.f.maker, mp.f.alts.map((a) => a.pn)], ['PA5682', 'Baldwin', 31.5, 'Filters', true, 'All Pro Diesel', true, []]);
  // the same shops give a price for an exact number, with its details
  const ss = await X.shopSite('All Pro Diesel', 'allprodiesel.net', 'PA5682'); assert.deepEqual([ss.state, ss.offers[0].price, ss.offers[0].how, ss.info.brand, ss.info.image], ['found', 31.5, 'listed price', 'Baldwin', 'https://cdn.example/pa5682.jpg']); assert.deepEqual(ss.info.more.xrefs, ['AF55839']); assert.deepEqual(ss.info.more.fits.models, ['Kenworth T680', 'Kenworth T880', 'Peterbilt 579']);
  assert.equal((await X.shopSite('Iowa 80', 'www.iowa80.com', 'PA5682')).state, 'not listed');
  X.setHost({ web: async () => ({ status: 0, text: '' }) }); assert.equal((await X.discoverType('Kenworth T680', 'oil filter')).refused, true); assert.equal(db.get(X.mpId('Kenworth T680', 'oil filter')), null);   // no answer is not "nothing found"
  // a product page that declares nothing for search engines: its title says what it is and the page prints a part number
  const plain = X.titleCandidate('<title>Kenworth T680 Cabin Air Filter | Shop</title><meta property="og:title" content="Cabin Air Filter - Kenworth T680 2013-2021"><meta property="product:price:amount" content="24.95"><p>Part #: AF55783 In stock</p>', 'Kenworth T680', 'cabin air filter', 'https://plain.example/p/1');
  assert.deepEqual(plain.map((x) => [x.pn, x.price, x.maker]), [['AF55783', 24.95, false]]); assert.deepEqual(X.titleCandidate('<title>About our store</title><p>Part #: AF55783</p>', 'Kenworth T680', 'cabin air filter', 'https://plain.example/'), []);
  assert.deepEqual(X.typeLinks('<a href="/p/cabin-air-filter-t680">View</a><a href="/blog/cabin-air-filter">Blog</a><a href="/p/oil-filter">Oil filter</a><a href="https://other.example/p/cabin-air-filter">x</a>', 'cabin air filter', 'https://shop.example/c/filters'), ['https://shop.example/p/cabin-air-filter-t680']);
  const added = X.addModelPart(mp); assert.deepEqual([added.f.pn, added.f.category, added.f.fitsModels], ['PA5682', 'Filters', ['Kenworth T680']]); assert.equal(X.addModelPart(mp).id, added.id);
  // searching by truck model: the model is picked out of what was typed, and parts come from invoices for those trucks, fitment and the common-parts list
  assert.deepEqual(X.modelInQuery('t680 fender'), { model: 'Kenworth T680', words: ['fender'] }); assert.deepEqual(X.modelInQuery('kenworth t680 cabin filters'), { model: 'Kenworth T680', words: ['cabin', 'filter'] }); assert.equal(X.modelInQuery('peterbilt 579 hood').model, 'Peterbilt 579'); assert.equal(X.modelInQuery('cascadia bumper').model, 'Freightliner Cascadia');
  assert.equal(X.modelInQuery('fender for a customer'), null); assert.equal(X.modelInQuery('lt switch'), null); assert.equal(X.modelInQuery('international lt switch').model, 'International LT');
  { const fender = db.put('part', null, { pn: 'FEN-680L', desc: 'Fender, left, composite', fitsModels: ['Kenworth T680'] }), other = db.put('part', null, { pn: 'FEN-579', desc: 'Fender, left', fitsModels: ['Peterbilt 579'] });
    const tk = db.put('truck', null, { make: 'Kenworth', model: 'T680', company: 'c1' }), iv = db.put('invoice', null, { number: 'MS1', truck: tk.id, date: '2026-11-01', total: 50 }); db.put('line', null, { invoice: iv.id, pn: 'MIR-22', desc: 'Mirror glass', qty: 1, price: 50, date: '2026-11-01' }); db.put('part', null, { pn: 'MIR-22', desc: 'Mirror glass, heated' });
    let r = X.modelSearch('t680 fender'); assert.deepEqual(r.rows.map((e) => e.part.f.pn), ['FEN-680L']); assert.ok(r.rows[0].fits);
    r = X.modelSearch('t680 mirror'); assert.deepEqual(r.rows.map((e) => [e.part.f.pn, e.n]), [['MIR-22', 1]]);
    r = X.modelSearch('t680 cabin'); assert.deepEqual(r.rows.map((e) => [e.cat.f.pn, !!e.part]), [['PA5682', true]]);                       // from the common-parts list looked up above
    r = X.modelSearch('kenworth t680'); assert.ok(r.rows.length >= 3); assert.ok(!r.rows.some((e) => e.part && e.part.id === other.id)); assert.deepEqual(X.modelSearch('t680 zzzz').rows, []); }
  ok('search by truck model: "t680 fender" finds parts that fit, parts invoiced for those trucks, and the common-parts list');
  ok('common parts for a truck model: found by kind, ranked by whether the page names the truck, added to your parts once');
})().catch((e) => { console.error(e); process.exit(1); });
// ---------- ECAT: a printed parts list read back onto the truck ----------
(async () => {
  await secondBlock;
  const d2 = new X.Store('ecat', new X.MemDisk()); X.setDB(d2);
  // columns as a PDF print gives them: callout, part number, description, quantity; headings between sections; page furniture ignored
  const printed = ['Kenworth Truck Company                         Printed 12/08/2026   Page 1 of 3', 'VIN 1XKYD49X5NJ481207   Chassis NJ481207', '', 'Item   Part Number        Description                          Qty', 'HOOD AND FENDERS', '1      L29-1035-200       FENDER ASSY, LH COMPOSITE             1', '2      L29-1035-201       FENDER ASSY, RH COMPOSITE             1', '3      K066-4120          BRACKET, FENDER SUPPORT               4', '', 'CAB AIR FILTRATION', '1      P27-1057           FILTER, CABIN AIR                     1', '2      K066-4120          BRACKET, FENDER SUPPORT               2', 'Page 2 of 3'].join('\n');
  const p = X.parseEcat(printed); assert.equal(p.vin, '1XKYD49X5NJ481207');
  assert.deepEqual(p.lines.map((l) => [l.pn, l.desc, l.qty, l.group]), [['L29-1035-200', 'FENDER ASSY, LH COMPOSITE', 1, 'HOOD AND FENDERS'], ['L29-1035-201', 'FENDER ASSY, RH COMPOSITE', 1, 'HOOD AND FENDERS'], ['K066-4120', 'BRACKET, FENDER SUPPORT', 6, 'HOOD AND FENDERS'], ['P27-1057', 'FILTER, CABIN AIR', 1, 'CAB AIR FILTRATION']]);
  // a pasted list with single spaces or tabs between columns
  assert.deepEqual(X.parseEcat('L29-1035-200\tFender assy LH\t1\nK066-4120 Bracket fender support 4\nNot a part line at all').lines.map((l) => [l.pn, l.desc, l.qty]), [['L29-1035-200', 'Fender assy LH', 1], ['K066-4120', 'Bracket fender support', 4]]);
  assert.deepEqual(X.parseEcat('Printed 12/08/2026\nPage 1 of 2\nKenworth Truck Company').lines, []);
  // filed on the truck once, however many times the same list is added; a part you carry learns it fits the model; search by model finds it
  const tk = d2.put('truck', null, { make: 'Kenworth', model: 'T680', vin: '1XKYD49X5NJ481207' }), mine = d2.put('part', null, { pn: 'P27-1057', desc: 'Cabin air filter' });
  assert.equal(X.fileEcat(tk.id, p.lines), 4); assert.equal(X.fileEcat(tk.id, p.lines), 0); assert.equal(d2.get(tk.id).f.build.length, 4); assert.deepEqual(d2.get(mine.id).f.fitsModels, ['Kenworth T680']);
  const r = X.modelSearch('t680 fender'); assert.deepEqual(r.rows.map((e) => [e.build.pn, !!e.part, e.on]), [['L29-1035-200', false, 1], ['L29-1035-201', false, 1], ['K066-4120', false, 1]]);
  assert.deepEqual(X.modelSearch('t680 cabin').rows.map((e) => e.part.f.pn), ['P27-1057']);
  // a real build record is full of things that only look like part numbers: placeholders, timestamps, option and paint codes
  const record = ['0000-ZZZ-ZZZ        VEHICLE ID NO:1XKDDB0X47J000123', '2006-06-30-11.26    *FLT SPLT WAS', 'Q30-1001-015000000  PRMTR-ICU-TRANS COM DTC-      7', 'L0895EB             GREEN', 'N0752EA             FRAME RED', 'N0001*AVL IMRON 5000 NON-METALLIC ONLY', 'N0006               WILL BE WHITE IF NOT SPEC OTHER', 'EXTERIOR & PAINT COLOR L SERIES CODES*', '0000-NAM-E18        ENGR', 'ENGR I.D.', 'K066-4120           BRACKET, FENDER SUPPORT       4', 'P27-1057            FILTER, AIR CLEANER PRIMARY   1', 'K066-9999           SEE ALSO L29-1035-200 16.5X7  2'].join('\n');
  const rec = X.parseEcat(record); assert.equal(rec.vin, '1XKDDB0X47J000123');
  assert.deepEqual(rec.lines.filter((l) => l.sure).map((l) => [l.pn, l.qty]), [['K066-4120', 4], ['P27-1057', 1], ['K066-9999', 2]]);          // a number inside a description is not a line of its own
  assert.deepEqual(rec.lines.filter((l) => !l.sure).map((l) => [l.pn, l.why]), [['L0895EB', 'looks like an option or paint code'], ['N0752EA', 'looks like an option or paint code'], ['N0006', 'looks like an option or paint code']]);
  for (const junk of ['0000-ZZZ-ZZZ', '2006-06-30-11.26', '0000-NAM-E18', '1XKDDB0X47J000123', '16.5X7', '3/8-16', 'M12X1.75', '12/08/2026', '260-555-0127', 'T680', 'MX-13', 'FIG-12', '1500LB', '15W40']) assert.ok(X.ecatNotPart(junk, '1XKDDB0X47J000123'), junk + ' should not pass as a part number');
  for (const real of ['K066-4120', 'L29-1035-200', 'Q30-1001-015000000', 'P27-1057', 'LF14000NN', '23518480', 'S64-1250-150']) { assert.equal(X.ecatNotPart(real, ''), '', real); assert.equal(X.ecatDoubt(real, 'SOME PART', false), '', real); }
  assert.equal(X.ecatDoubt('N0006', 'WILL BE WHITE', true), '');          // a code-shaped number you have invoiced is a part after all
  // ECAT's own Chassis Print, as it reads off the page: a heading is a code and a title; a part is number, wide gap, description, quantity; the rest are notes
  const G = (pn, desc, qty) => pn.padEnd(52) + desc.padEnd(52) + qty;
  const chassis = ['#66R JUMPER HOSES FROM ABS VALVE-2', 'ARE PART OF ABS VALVE ASSY', 'G94-1020 DIAG - REAR BRAKE PIPING', '2820-443-B17 REAR SERVICE/SPRING BRAKE CHAMBER FTGS', 'REAR SERVICE/SPRING BRAKE CHAMBER FTGS', 'FWD-REAR AXLE:', G('G15-1000-10', 'Brake Chamber Spring Fitting Kit', 2), 'REAR-REAR AXLE:', G('G15-1000-03', 'Brake Chamber Spring Fitting Kit', 2), G('K129-161', 'Fitting, Brake Hose (3/8-18 NPTF X 3/4-20 UNF)', 2), G('K129-387-06', '45° Street Elbow Fitting (3/8-18 NPTF)', 2), G('K129-161', 'Fitting, Brake Hose (3/8-18 NPTF X 3/4-20 UNF)', 2),
    '2820-443-K11 BASIC VALVE BRKTS', 'BASIC VALVE BRKTS', G('K062-803', 'BRACKET-RELAY VALVE', 1), G('K062-1037', 'BRACKET-QR-1C', 1), 'G97-1093 VALVE BRKT INSLT', '2820-444-A38 ABS VALVE BRKTS', 'ABS VALVE BRKTS', G('A11-1436', 'T4 BRKT-ABS PMV', 2), '2820-444-H42 LEVELING VALVE LINK', G('90554141', 'LINK, NEWAY SUSPENSION', 2), '2820-448-A06 R-12 RELAY VALVE ASSY', 'R-12 RELAY VALVE ASSY', G('K295-419-1-1155-55L', 'Brake Relay Valve Assembly', 1), G('K129-231-0406', '90° Male Fitting, J844 (1/4-18 NPTF x 17/32-24 NF)', 1), G('107285', 'Valve - Relay', 1),
    '#69-1 R-12 VALVE DELIVERY PORT #1', 'TO ABS VALVE-1 SUPPLY PORT:', G('G50-6022-100RNCTL', 'Orange Nylon Tubing (5/8")', 1), G('L0895EB', 'GREEN', ''), '0000-ZZZ-ZZZ' + ' '.repeat(40) + 'VEHICLE ID NO:1XKDDB0X47J000123'].join('\n');
  const cp = X.parseEcat(chassis); assert.equal(cp.chassis, true);
  assert.deepEqual(cp.lines.filter((l) => l.sure).map((l) => [l.pn, l.qty, l.group]), [['G15-1000-10', 2, 'REAR SERVICE/SPRING BRAKE CHAMBER FTGS'], ['G15-1000-03', 2, 'REAR SERVICE/SPRING BRAKE CHAMBER FTGS'], ['K129-161', 4, 'REAR SERVICE/SPRING BRAKE CHAMBER FTGS'], ['K129-387-06', 2, 'REAR SERVICE/SPRING BRAKE CHAMBER FTGS'], ['K062-803', 1, 'BASIC VALVE BRKTS'], ['K062-1037', 1, 'BASIC VALVE BRKTS'], ['A11-1436', 2, 'ABS VALVE BRKTS'], ['90554141', 2, 'LEVELING VALVE LINK'], ['K295-419-1-1155-55L', 1, 'R-12 RELAY VALVE ASSY'], ['K129-231-0406', 1, 'R-12 RELAY VALVE ASSY'], ['107285', 1, 'R-12 RELAY VALVE ASSY'], ['G50-6022-100RNCTL', 1, 'R-12 RELAY VALVE ASSY']]);
  assert.ok(!cp.lines.some((l) => /^2820-|^G9[47]-|^0000/.test(l.pn)), 'headings, notes and placeholders are not parts'); assert.deepEqual(cp.lines.filter((l) => !l.sure).map((l) => [l.pn, l.why]), [['L0895EB', 'no quantity beside it']]);
  assert.deepEqual([cp.lines[0].where, cp.lines[1].where, cp.lines[0].desc, cp.lines[3].desc], ['FWD-REAR AXLE', 'REAR-REAR AXLE', 'Brake Chamber Spring Fitting Kit', '45° Street Elbow Fitting (3/8-18 NPTF)']);
  // the saved PDF as it really comes out: gaps before the quantity squeezed to one space, long descriptions wrapped onto the next line
  { const real = ['2820-443-B17 REAR SERVICE/SPRING BRAKE CHAMBER FTGS', 'TRACTOR PROTECTION VLV', 'G50-6022-06REDCTL   Red Nylon Tubing (3/8") 1', 'K129-232-0406   Fitting, Male, J844, 45° 1', '104534   Tractor Protection Valve 1', 'K129-387-08   45° Elbow Fitting (1/2-14 1', 'NPTF)', 'K129-387-08   45° Elbow Fitting (1/2-14 2', 'NPTF)', '#38 DOUBLE CK VLV TO TP VLV', 'K129-231-0204   90° Male Fitting, J844 (1/8- 6', '27 NPTF x 7/16-24 NF)', 'MJSV1   Valve - Double Check 1'].join('\n');
    const got = X.parseEcat(real).lines, by = (pn) => got.find((r) => r.pn === pn);
    assert.equal(got.length, 6); assert.ok(got.every((r) => r.group === 'REAR SERVICE/SPRING BRAKE CHAMBER FTGS')); assert.equal(by('K129-232-0406').desc, 'Fitting, Male, J844, 45°'); assert.equal(by('K129-232-0406').qty, 1);
    assert.equal(by('K129-387-08').desc, '45° Elbow Fitting (1/2-14 NPTF)'); assert.equal(by('K129-387-08').qty, 3); assert.equal(by('K129-231-0204').desc, '90° Male Fitting, J844 (1/8- 27 NPTF x 7/16-24 NF)'); assert.equal(by('K129-231-0204').qty, 6); assert.ok(got.every((r) => r.sure));
    assert.equal(X.layoutText([{ s: 'K129-387-08WIDEPARTNUMBER', x: 10, y: 5, w: 150 }, { s: 'Elbow', x: 170, y: 5, w: 30 }, { s: 'Fitting', x: 203, y: 5, w: 35 }, { s: '1', x: 300, y: 5, w: 6 }], 0, true), '  K129-387-08WIDEPARTNUMBER  Elbow Fitting        1'); }
  // ---------- quicker, surer lookups: catalogues first, dealer endings, back-off, VINs ----------
  { const d = new X.Store('lk', new X.MemDisk()); X.setDB(d); const asked = [];
    d.put('misc', null, { db: 'Industry Knowledge', name: 'Watson & Chalin Mfg., Inc. — Lift Axles', x: { 'Related Parts': '10376-02WAC, 14119-05WAC, 19516-311WAC', 'Related Companies': 'Watson & Chalin Mfg., Inc.' } });
    d.put('misc', null, { db: 'Industry Knowledge', name: 'Fleetguard filters', x: { 'Related Parts': 'LF14000NN, FS1000', 'Related Companies': 'Fleetguard' } });
    assert.equal(X.dealerSuffixes().WAC, 'Watson & Chalin'); assert.equal(X.dealerBase('14119-05WAC').base, '14119-05'); assert.equal(X.dealerBase('5679573CUM').brand, 'Cummins'); assert.equal(X.dealerBase('LF14000NN'), null); assert.equal(X.dealerBase('K129-387-08'), null); assert.equal(X.dealerBase('12CUM'), null);
    const shopJson = (title, sku, cents, vendor) => ({ suggest: JSON.stringify({ resources: { results: { products: [{ title, handle: title.toLowerCase().replace(/\W+/g, '-'), url: '/products/x' }] } } }), product: JSON.stringify({ title, vendor, description: 'Genuine part', variants: [{ sku, price: cents }] }) });
    const cat = { 'allprodiesel.net': shopJson('Cummins 5679573 Breather', '5679573', 4599, 'Cummins'), 'www.dieselpartsdirect.com': shopJson('Cummins Breather 5679573', '5679573', 4999, 'Cummins'), 'www.iowa80.com': shopJson('Acme 5679573 widget', '5679573', 900, 'Acme') };
    X.setHost({ web: async (u) => { const U = new URL(u); asked.push(U.host + U.pathname); const c = cat[U.host]; if (/vpic\.nhtsa/.test(u)) return { status: 200, text: JSON.stringify({ Results: [{ Make: 'KENWORTH', Model: 'T680', ModelYear: '2022', EngineManufacturer: 'PACCAR', EngineModel: 'MX-13', DisplacementL: '12.9', BodyClass: 'Truck-Tractor', GVWR: 'Class 8: 33,001 lb and above', PlantCity: 'CHILLICOTHE', PlantState: 'OHIO' }] }) }; if (c && /suggest/.test(u)) return { status: 200, text: /5679573(?!CUM)/i.test(decodeURIComponent(u)) && !/CUM/i.test(decodeURIComponent(u)) ? c.suggest : JSON.stringify({ resources: { results: { products: [] } } }) }; if (c && /\.js$/.test(U.pathname)) return { status: 200, text: c.product }; return { status: 200, text: '<html>nothing</html>' + ' '.repeat(2000) }; }, sleep: async () => {} });
    for (const [n] of X.SHOPIFY_SHOPS) X.shopSeen(n, 'not listed');          // earlier tests left these shops marked as not answering
    const part = d.put('part', null, { pn: '5679573CUM' }); let sum = await X.lookupPart('5679573CUM', false); const rec = X.priceRec('5679573CUM').f;
    assert.equal(sum.n, 2); assert.equal(sum.confirmed, true); assert.equal(rec.via, 'Cummins 5679573'); assert.ok(rec.per.every((x) => x.alt && x.price > 40));            // the Acme page has the number but not the maker, so it does not count
    assert.equal(rec.searched, null); assert.ok(!asked.some((a) => /duckduckgo|bing/.test(a)), 'two catalogues answered, so no web search was made');
    // a part nobody lists: two empty checks, then it waits a month
    d.put('part', null, { pn: 'NOBODY-991' }); await X.lookupPart('NOBODY-991', false); assert.equal(X.priceRec('NOBODY-991').f.miss, 1); await X.lookupPart('NOBODY-991', false); assert.equal(X.priceRec('NOBODY-991').f.miss, 2);
    d.put('price', 'price-' + 'NOBODY991', { at: Date.now() - 10 * 864e5 }); assert.ok(!X.lookupQueue('all').includes('NOBODY-991')); d.put('price', 'price-' + 'NOBODY991', { at: Date.now() - 31 * 864e5 }); assert.ok(X.lookupQueue('all').includes('NOBODY-991'));
    // a shop a search turned up that runs the same kind of catalogue is asked directly from then on
    X.learnShop('https://www.klmparts.example/products/abc'); assert.ok(X.allShops().some((x) => x[1] === 'www.klmparts.example')); X.learnShop('https://www.klmparts.example/other'); assert.equal(X.allShops().filter((x) => x[1] === 'www.klmparts.example').length, 1);
    // a VIN fills in what is blank and leaves what you typed
    const tk = d.put('truck', null, { vin: '1XKYD49X5NJ481207', model: 'T680 Next Gen' }); const info = await X.fillTruck(tk.id), tf = d.get(tk.id).f;
    assert.equal(info.make, 'Kenworth'); assert.equal(tf.year, 2022); assert.equal(tf.make, 'Kenworth'); assert.equal(tf.model, 'T680 Next Gen'); assert.equal(tf.engine, 'Paccar MX-13 12.9L'); assert.equal(tf.vinInfo.built, 'Chillicothe, Ohio'); assert.equal(await X.decodeVin('SHORT'), null); }
  { const page = '<a class="result__a" href="https://junk.example/a">Health advice</a><a class="result__snippet">nothing about parts</a><a class="result__a" href="https://parts.example/lf14000nn">Fleetguard filter</a><a class="result__snippet">LF14000NN Nanonet in stock</a><a class="result__a" href="https://other.example/x">Other</a>';
    assert.deepEqual(X.searchLinks(page, 'LF14000NN'), ['https://parts.example/lf14000nn']); assert.equal(X.searchLinks(page).length, 3); assert.deepEqual(X.searchLinks(page, 'ZZ-0001'), []); }
  { X.setHost({ web: async (u) => /suggest/.test(u) ? { status: 200, text: JSON.stringify({ resources: { results: { products: [{ title: 'Fleetguard LF14000NN Nanonet Oil Filter', handle: 'fleetguard-lf14000nn', url: '/products/fleetguard-lf14000nn?_pos=1', price: '46.98', vendor: 'Fleetguard', body: '<p>Fits Cummins ISX</p>' }, { title: 'Some other filter', handle: 'other', url: '/products/other', price: '9.00' }] } } }) } : /\.json$/.test(new URL(u).pathname) && /thin2/.test(u) ? { status: 200, text: JSON.stringify({ product: { title: 'Fleetguard LF14000NN', vendor: 'Fleetguard', body_html: 'x', variants: [{ sku: 'LF14000NN', price: '44.10' }] } }) } : { status: 404, text: 'Not found' }, sleep: async () => {} });
    let r = await X.shopSite('Thin', 'thin.example', 'LF14000NN'); assert.equal(r.state, 'found'); assert.equal(r.offers[0].unit, 46.98); assert.equal(r.info.brand, 'Fleetguard');       // no product file: the search answer's own price
    r = await X.shopSite('Thin2', 'thin2.example', 'LF14000NN'); assert.equal(r.offers[0].unit, 44.1);                                                                              // the other product file, prices in dollars
    r = await X.shopSite('Thin', 'thin.example', 'LF9999'); assert.equal(r.state, 'not listed'); }
  assert.equal(X.vinOk('1M8GDM9AXKP042788'), true); assert.equal(X.vinOk('1M8GDM9A1KP042788'), false); assert.equal(X.vinOk('SHORT'), null); assert.equal(X.vinOk('1M8GDM9AXKP04278O'), false);
  assert.equal(X.tidyName('Fleetguard LF14000NN Nanonet Oil Filter', 'LF14000NN', 'Fleetguard'), 'Nanonet Oil Filter'); assert.equal(X.tidyName('Genuine Cummins 5679573 - Crankcase Breather Element', '5679573', 'Cummins'), 'Crankcase Breather Element'); assert.equal(X.tidyName('Slack adjuster, automatic 5.5in (R955320)', 'R955320', ''), 'Slack adjuster, automatic 5.5in'); assert.equal(X.tidyName('LF14000NN', 'LF14000NN', 'Fleetguard'), ''); assert.equal(X.tidyName('K129-387-08 45 degree elbow', 'K12938708', ''), '45 degree elbow');
  { X.setHost({ web: async (u) => /recallsByVehicle/.test(u) ? { status: 200, text: JSON.stringify({ Count: 2, results: [{ NHTSACampaignNumber: '22V123000', Component: 'STEERING:GEAR BOX', Summary: 'The steering gear may leak.', Remedy: 'Dealers will replace the gear.', ReportReceivedDate: '02/03/2022' }, { NHTSACampaignNumber: '23V456000', Component: 'SERVICE BRAKES, AIR', Summary: 'A valve may stick.', Remedy: 'Dealers will replace the valve.' }] }) } : { status: 404, text: '' }, sleep: async () => {} });
    const rc = await X.recallsFor('Kenworth', 'T680 Next Gen', '2022'); assert.equal(rc.n, 2); assert.equal(rc.list[0].id, '23V456000'); assert.equal(rc.for, '2022 Kenworth T680'); assert.match(rc.list[1].fix, /replace the gear/); assert.equal(await X.recallsFor('', 'T680', 2022), null); }
  // the saved Chassis Print as it really is (lines taken from a real 116-page file): a table of contents naming each system, section codes with letters in the middle,
  // a long description finished on the next line under the description column, and real part numbers that are short or plain
  { const real = ['     TABLE OF CONTENTS', '     FRONT AXLE 0001', '     AIR BRAKE PIPING 0011', '     MUD FLAPS, FENDER, TOOLS 0057', '     CRUISE CONTROL, AIR SHIELDS', '     ENGINE 0039', '     CONT ..................2010-2199', '     TRANSMISSIONS 2200-2249',
      '     0001-X51-A9B E1322I LIGHT-WEIGHT AXLE - 3.5" DROP', '     E1322I LIGHT-WEIGHT AXLE - 3.5" DROP', '     17.3 DEG TIE ROD ARM ANGLE', '     1322BN103-41            Front Axle Assembly, E1322I 1', '     DANA TO FURNISH THE FOLLOWING:', '     816367 STOP SCREWS *2*',
      '     0001-X51-L01 CD50 SYNTHETIC LUBE', '     CD50                    SYNTHETIC TRANS. OIL U   16',
      '     0011-423-B01 BASIC AIR SYS- CAB SECTION', '     DASH AIR PIPING HARNESSES:', '     G64-1022-0011           Junction Block Assembly,  1', '                             Firewall', '     G92-1011                Air Hose Harness Assembly,  1', '                             Dash', '     DASH AIR JUNCTION BLOCK INST L;', '     K129-231-0204           90° Male Fitting, J844 (1/8- 6', '                             27 NPTF x 7/16-24 NF)', '     Q30-1001-015000000      PRMTR-ICU-TRANS COM DTC-  1', '                             D',
      '     2205-100-A01 TRANS SHIFT PIPING', '     10-30                   Yoke Release Key         2', '     4023                    Button                    4',
      '     2915-200-C02 TRLR LT LINE', '     19220-02M                Circuit Breaker (20 Amp)  1'].join('\n');
    const got = X.parseEcat(real).lines, by = (pn) => got.find((r) => r.pn === pn);
    assert.deepEqual(got.map((r) => r.pn), ['1322BN103-41', 'CD50', 'G64-1022-0011', 'G92-1011', 'K129-231-0204', '10-30', '4023', '19220-02M']); assert.ok(got.every((r) => r.sure));
    assert.equal(by('1322BN103-41').group, 'E1322I LIGHT-WEIGHT AXLE - 3.5" DROP'); assert.equal(by('1322BN103-41').sys, 'FRONT AXLE'); assert.equal(by('CD50').qty, 16);
    assert.equal(by('G64-1022-0011').desc, 'Junction Block Assembly, Firewall'); assert.equal(by('G92-1011').desc, 'Air Hose Harness Assembly, Dash'); assert.equal(by('G92-1011').sys, 'AIR BRAKE PIPING'); assert.equal(by('G92-1011').where, 'DASH AIR PIPING HARNESSES');
    assert.equal(by('K129-231-0204').desc, '90° Male Fitting, J844 (1/8- 27 NPTF x 7/16-24 NF)'); assert.equal(by('K129-231-0204').qty, 6);
    assert.equal(by('10-30').sys, 'TRANSMISSIONS'); assert.equal(by('19220-02M').sys, 'MISC REFLECTORS & LTS', 'a section the contents does not name goes with the nearest system'); }
  { // a list read the old way: note lines as headings
    const jh = X.__eval('ecatJunkHead'); for (const g of ['(1/4-18 NPTF x 7/16-24 NF)', '18 NPTF)', '17.3 DEG TIE ROD ARM ANGLE', 'STEER AXLE BEAM *1*', 'MODULE - HARDWARE *1*', 'COMPATIBLE', '#83 CONTROL VALVE TO REAR AXLE', 'THIS ORDER IS A U.S. VEHICLE', 'SALES CHANGE ORDER LEVEL 007']) assert.equal(jh(g), true, g);
    for (const g of ['CAB STRUCTURE 0067', 'TRLR LT LINES', 'CD50 SYNTHETIC LUBE', 'NYLON UNDERCAB PIPING', 'Differential', '***** CHASSIS INFORMATION SHEET *****', 'E1322I LIGHT-WEIGHT AXLE - 3.5" DROP', 'Parts', 'CIRCUIT BREAKER (20 AMP)']) assert.equal(jh(g), false, g);
    const old = [['CAB STRUCTURE 0067', 'A1'], ['CAB STRUCTURE 0067', 'A2'], ['(1/4-18 NPTF x 7/16-24 NF)', 'A3'], ['18 NPTF)', 'A4'], ['***** CHASSIS INFORMATION SHEET *****', 'B1'], ['STEER AXLE BEAM *1*', 'B2']].map(([group, pn]) => ({ pn, desc: 'Thing', qty: 1, group }));
    const g = X.__eval('ecatGroups')(old); assert.deepEqual(old.map((b) => g.get(b)), ['CAB STRUCTURE 0067', 'CAB STRUCTURE 0067', 'CAB STRUCTURE 0067', 'CAB STRUCTURE 0067', 'CHASSIS INFORMATION SHEET', 'CHASSIS INFORMATION SHEET']);
    assert.equal(X.__eval('ecatGroups')([{ pn: 'X1', sys: 'AIR BRAKE PIPING', group: '18 NPTF)' }]), null, 'a list with systems is left as it is');
    const many = []; for (let i = 0; i < 50; i++) many.push({ pn: 'P' + i, desc: 'x', group: ['A SECTION', '18 NPTF)', 'X *1*', '17 DEG ANGLE', 'COMPATIBLE'][i % 5] }); assert.equal(X.__eval('ecatOld')({ f: { build: many } }), true); assert.equal(X.__eval('ecatOld')({ f: { build: many.map((b) => Object.assign({}, b, { sys: 'S' })) } }), false);
    const D = X.__eval('DB'), tk = D.put('truck', null, { build: many }); assert.equal(X.__eval('fileEcat')(tk.id, [{ pn: 'NEW-1', desc: 'New', qty: 1, group: 'G', sys: 'SYS' }], true), 1); assert.deepEqual(D.get(tk.id).f.build.map((b) => b.pn), ['NEW-1'], 'Replace keeps only the fresh read'); }
  ok('ECAT: a printed or pasted parts list is read, kept once on the truck, and found by searching the truck model');
  { // ECAT in one press: the Chassis Print page, as the app lays it out from ECAT's own page (taken from a real chassis), read like the saved PDF
    const L = (s) => '     ' + s, P = (pn, d, q) => '     ' + pn + ' '.repeat(Math.max(2, 24 - pn.length)) + d + (q ? '  ' + q : '');
    const page = [L('0000-ZZZ-ZZZ VEHICLE ID NO:1XKDDB0X87J173210'), L('VEHICLE ID NO:1XKDDB0X87J173210'), P('Q30-1001-015000000', 'PRMTR-ICU-TRANS COM DTC-D', ''), L('A - L0895EB GREEN B/C'),
      L('0001-A00-A04 FINAL CHASSIS BILL OF MATERIAL INDEX'), L('TABLE OF CONTENTS'), L('FRAME LAYOUT AND GROSS WEIGHT INFO'), L('COMPONENT ***************** B/M NO.'), L('FRONT AXLE 0001'), L('AIR BRAKE PIPING 0011'), L('ENGINE 0039'), L('CONT ..................2010-2199'),
      L('0011-423-D1B BASIC AIR SYS- CAB SECTION'), L('BASIC AIR SYS- CAB SECTION'), L('DASH AIR PIPING HARNESSES:'), L('NYLON UNDERCAB PIPING'), P('G64-1022-0011', 'Junction Block Assembly, Firewall', '1'), P('G92-1011', 'Air Hose Harness Assembly, Dash', '1'), L('GASKET AND FASTENERS:'), P('R42-1036-1', 'Gasket - Air Junction Block', '1'), P('K041-805-25CA', 'Locking Hex Bolt (M6 x 1.00 x 25mm)', '12'), P('K363-338-2-250', 'Flat Washer (1/4")', '12'),
      L('0039-A00-000 ENGINE S/N:6NZ79807'), L('ENGINE S/N:6NZ79807'),
      L('2010-001-A01 ENGINE MTG'), P('8510', 'Gladhand Plug Holder', '1')].join('\n');
    const got = X.parseEcat(page), by = (pn) => got.lines.find((r) => r.pn === pn);
    assert.equal(got.chassis, true); assert.equal(got.esn, '6NZ79807'); assert.equal(X.parseEcat('0001-A00-A04 X\n     ENGINE S/N:ZZZZZZZZ').esn, ''); assert.deepEqual(got.lines.map((r) => r.pn), ['G64-1022-0011', 'G92-1011', 'R42-1036-1', 'K041-805-25CA', 'K363-338-2-250', '8510']); assert.ok(got.lines.every((r) => r.sure));
    assert.equal(by('G64-1022-0011').sys, 'AIR BRAKE PIPING'); assert.equal(by('G64-1022-0011').group, 'BASIC AIR SYS- CAB SECTION'); assert.equal(by('G64-1022-0011').where, 'DASH AIR PIPING HARNESSES'); assert.equal(by('K041-805-25CA').qty, 12); assert.equal(by('K041-805-25CA').desc, 'Locking Hex Bolt (M6 x 1.00 x 25mm)'); assert.equal(by('8510').sys, 'ENGINE');
    { // newer prints: one-letter marks after the quantity, and the vehicle's own section under one heading
      const P2 = (pn, d, q) => '     ' + pn + ' '.repeat(Math.max(2, 24 - pn.length)) + d + (q ? '  ' + q : '');
      const g2 = X.parseEcat([L('0001-A00-A04 FINAL CHASSIS BILL OF MATERIAL INDEX'), L('TABLE OF CONTENTS'), L('FUEL SYSTEM 0042'), L('0000-111-110 DEALER NO : K083'), P2('E05M0775', 'D/L-MAIN REAR', ''), L('0042-500-A01 RTG - FUEL TANKS BOC'), P2('K028-2489-18', '90° Standoff Bracket', '2 V'), P2('K041-802-20CA', 'Hex Bolt (M6 x 1.00 x 20mm)', '2  S  V'), P2('27-00801-004', 'Flat Washer (1/4")', '2 S E V'), P2('P22-6151', 'COVER-HOSE RTG, EPHA 12', '1 V'), P2('K041-802-20CA', 'Hex Bolt (M6 x 1.00 x 20mm)', '1 S V')].join('\n')), by2 = (pn) => g2.lines.find((r) => r.pn === pn);
      assert.deepEqual([by2('K028-2489-18').qty, by2('K028-2489-18').desc, by2('K028-2489-18').marks], [2, '90° Standoff Bracket', 'V']); assert.deepEqual([by2('K041-802-20CA').qty, by2('K041-802-20CA').desc, by2('K041-802-20CA').sure], [3, 'Hex Bolt (M6 x 1.00 x 20mm)', true]);
      assert.deepEqual([by2('27-00801-004').qty, by2('27-00801-004').desc, by2('27-00801-004').marks], [2, 'Flat Washer (1/4")', 'S E V']); assert.equal(by2('P22-6151').desc, 'COVER-HOSE RTG, EPHA 12'); assert.equal(by2('E05M0775').group, 'CHASSIS INFORMATION'); assert.equal(by2('K028-2489-18').sys, 'FUEL SYSTEM');
      // newest prints: section numbers with a letter (3K00-D00-BBJ), and ranges for them in the contents
      const g3 = X.parseEcat([L('0001-A00-A04 FINAL CHASSIS BILL OF MATERIAL INDEX'), L('TABLE OF CONTENTS'), L('FUEL TANKS                     0032'), L('BRAKE AIR PIPING          2810-2879'), L('FRAME                        3A00-3A99'), L('FUEL/HYDRAULIC TANKS         3K00-3K99'), L('ELECTRICAL                   3P00-3P99'),
        L('3K00-D00-BBJ DAVCO FUEL PRO 382 W/ WIF SENSOR'), L('DAVCO FUEL PRO 382 W/ WIF SENSOR'), L('UNHEATED'), P2('382-951PACR10', 'Fuel Filter Water Separator Assembly', '1  V'), L('3P10-A01-XYZ MAIN HARNESS'), P2('P92-1234-100', 'Harness, Main', '1  S V'), P2('K344-1029-11', 'Insulation-Convolute Tube', '3.50000 V'), P2('R42-1247-100', 'SEALER-SECONDARY', 'V'),
        L('2804-100-A01 AIR TANK DRAIN'), P2('K123-4567', 'Drain Valve', '2  V'), L('3C10-X20-LAC FE75W90 SYNTHETIC GEAR OIL'), L('FE75W90  SYNTHETIC GEAR OIL'), P2('FE75W90', 'LUBE-BASF 7106 FE 75W90', '30  V')].join('\n')), by3 = (pn) => g3.lines.find((r) => r.pn === pn);
      assert.deepEqual([by3('382-951PACR10').sys, by3('382-951PACR10').group, by3('382-951PACR10').sec], ['FUEL/HYDRAULIC TANKS', 'DAVCO FUEL PRO 382 W/ WIF SENSOR', '3K00-D00-BBJ']); assert.equal(by3('P92-1234-100').sys, 'ELECTRICAL'); assert.equal(by3('K123-4567').sys, 'BRAKE AIR PIPING');
      assert.deepEqual([by3('K344-1029-11').qty, by3('K344-1029-11').desc], [3.5, 'Insulation-Convolute Tube']); assert.deepEqual([by3('R42-1247-100').desc, by3('R42-1247-100').sure], ['SEALER-SECONDARY', false]); assert.equal(by3('FE75W90').sys, 'REAR AXLE/SUSPENSION', 'a range the contents does not list: PACCAR\'s usual one');
      assert.deepEqual([by3('FE75W90').qty, by3('FE75W90').sure, by3('FE75W90').desc], [30, true, 'LUBE-BASF 7106 FE 75W90']); assert.ok(g3.lines.every((r) => !('nq' in r)));
      assert.equal(X.__eval('ecatMarked')({ f: { build: [{ desc: 'Hex Bolt 2 S V' }, { desc: 'Washer 2 S E V' }, { desc: '90� Bracket' }] } }), true); assert.equal(X.__eval('ecatMarked')({ f: { build: [{ desc: 'Hex Bolt (M6 x 1.00 x 20mm)' }] } }), false); }
    assert.equal(X.__eval('ecatSerial')({ f: { vin: '1XKDDB0X87J173210' } }), '7J173210'); assert.equal(X.__eval('ecatSerial')({ f: { vin: '173210' } }), ''); assert.equal(X.__eval('ecatSerial')({ f: { vin: '7j173210' } }), '7J173210'); assert.equal(X.__eval('vin8')('1XKDDB0X87J173210'), '7J173210'); assert.equal(X.__eval('vin8')('7J173210'), '7J173210');
    // the window: a sign-in first, then the search page, the reader, and the text back in pieces
    const calls = []; let url = '', n = 0;
    X.__eval('(h) => { HOST = { pc: h }; }')({ load: async (u) => { calls.push('load ' + u); url = 'https://idp.paccar.net/login'; return true; }, info: async () => ({ open: true, loading: false, url }), show: (on) => { calls.push('show ' + on); if (on) url = 'https://ecat.lob.paccar.net/webecat/kw/webecat.cfm'; },
      eval: async (js) => { if (/return 'search'/.test(js)) return [null, 'search']; if (/^\(function ecatReader/.test(js)) { calls.push('read ' + (js.match(/\)\("([^"]+)"\)$/) || [])[1]); return ['started']; } if (/len:R\.text\.length/.test(js)) { n++; return [JSON.stringify({ on: n < 2, step: 'print', err: '', said: '', n: 6, len: page.length })]; } const m = js.match(/slice\((\d+),(\d+)\)/); if (m) return [page.slice(+m[1], +m[2])]; return [null]; } });
    X.__eval('(f) => { setTimeout = f; }')((fn, ms) => (ms > 5000 ? 0 : Promise.resolve().then(fn)));
    const said = [], r = await X.__eval('ecatFetch')({ f: { vin: '1XKDDB0X87J173210' } }, (m) => said.push(m));
    assert.equal(r.text, page); assert.equal(r.serial, '7J173210'); assert.ok(calls.includes('read 7J173210') && calls.includes('show true') && calls.includes('show false'), calls.join(' | ')); assert.ok(said.some((m) => /Sign in to PACCAR/.test(m)));
    let e2 = ''; try { await X.__eval('ecatFetch')({ f: { vin: '' } }, () => {}); } catch (e) { e2 = e.message; } assert.match(e2, /needs its VIN, or the last 8/);
    // PACCAR's sign-in page: the PACCAR PORTAL login from the Logins page is typed in once
    { const D = X.__eval('DB'), lg = D.put('login', null, { name: 'PACCAR PORTAL', username: 'kw-rep', password: 'pw-1' }), typed = []; let url2 = 'https://fs.paccar.com/adfs/ls', n2 = 0;
      assert.deepEqual(X.__eval('portalLogin')(), { user: 'kw-rep', pass: 'pw-1', from: 'PACCAR PORTAL' });
      X.__eval('(h) => { HOST = { pc: h }; }')({ load: async () => true, creds: (u, p) => typed.push('auth ' + u), info: async () => ({ open: true, loading: false, url: url2 }), show: (on) => typed.push('show ' + on),
        eval: async (js) => { if (/LOGIN: |function \(user, pass\)/.test(js) || /\(function \(user, pass\)/.test(js)) { typed.push('typed ' + (js.match(/\)\("([^"]+)","([^"]+)"\)/) || []).slice(1).join('/')); url2 = 'https://ecat.lob.paccar.net/webecat/kw/webecat.cfm'; return [true]; }
          if (/PRICE AND AVAILABILITY INQUIRY/.test(js) && /login:/.test(js)) return [{ login: url2.includes('fs.paccar'), inquiry: false, note: false, text: '' }];
          if (/return 'search'/.test(js)) return ['search']; if (/^\(function ecatReader/.test(js)) return ['started']; if (/len:R\.text\.length/.test(js)) { n2++; return [JSON.stringify({ on: n2 < 2, step: 'print', err: '', said: '', n: 6, len: 10 })]; } const m = js.match(/slice\((\d+),(\d+)\)/); if (m) return ['0123456789'.slice(+m[1], +m[2])]; return [null]; } });
      const r2 = await X.__eval('ecatFetch')({ f: { vin: '1XKDDB0X87J173210' } }, () => {});
      assert.equal(r2.text, '0123456789'); assert.deepEqual(typed.filter((x) => /^typed|^auth/.test(x)), ['auth kw-rep', 'typed kw-rep/pw-1']); assert.ok(!typed.includes('show true'), typed.join(' | ')); D.del(lg.id); }
    // PACCAR's second step: Authenticator App is chosen, the code asked of you and typed in; ECAT then resets its session once and the read starts over
    { const D = X.__eval('DB'), lg = D.put('login', null, { name: 'PACCAR PORTAL', username: 'kw-rep', password: 'pw-1' }), did = []; let stage = 'login', url3 = 'https://fs.paccar.com/adfs/ls', n3 = 0, reads = 0, asked = 0;
      const realAsk = X.__eval('ecatAskCode'); X.__eval('(f) => { ecatAskCode = f; }')(async (again) => { asked++; did.push('asked' + (again ? ' again' : '')); return '123456'; });
      X.__eval('(h) => { HOST = { pc: h }; }')({ load: async () => { did.push('load'); return true; }, creds: () => {}, info: async () => ({ open: true, loading: false, url: url3 }), show: (on) => did.push('show ' + on),
        eval: async (js) => {
          if (/function \(code\)/.test(js)) { did.push('code ' + (js.match(/\)\("(\d+)"\)/) || [])[1]); stage = 'ecat'; url3 = 'https://ecat.lob.paccar.net/webecat/kw/webecat.cfm'; return [true]; }
          if (/authenticator app\/i/.test(js)) { did.push('chose'); stage = 'code'; return [true]; }
          if (/choose an authentication method/.test(js)) return [stage === 'choose' ? 'choose' : stage === 'code' ? 'code' : null];
          if (/function \(user, pass\)/.test(js)) { did.push('typed login'); stage = 'choose'; return [true]; }
          if (/PRICE AND AVAILABILITY INQUIRY/.test(js) && /login:/.test(js)) return [{ login: stage === 'login', inquiry: false, note: false, text: '' }];
          if (/return 'search'/.test(js)) return [stage === 'ecat' ? 'search' : 'wait']; if (/^\(function ecatReader/.test(js)) { reads++; n3 = 0; return ['started']; }
          if (/len:R\.text\.length/.test(js)) { n3++; if (reads === 1) return [JSON.stringify({ on: n3 < 2, step: 'chassis', err: n3 < 2 ? '' : 'said', said: 'Your session information is missing. You will be logged back into ECAT.1', n: 0, len: 0, log: ['searched 7J173210'] })]; return [JSON.stringify({ on: n3 < 2, step: 'print', err: '', said: '', n: 6, len: 10, log: ['print page: 200, 5000 characters, 3 sections, 6 parts'] })]; }
          const m = js.match(/slice\((\d+),(\d+)\)/); if (m) return ['0123456789'.slice(+m[1], +m[2])]; return [null]; } });
      const r3 = await X.__eval('ecatFetch')({ f: { vin: '1XKDDB0X87J173210' } }, () => {});
      assert.equal(r3.text, '0123456789'); assert.equal(reads, 2, 'started over once after ECAT reset its session');
      assert.deepEqual(did.filter((x) => /typed|chose|asked|code/.test(x)), ['typed login', 'chose', 'asked', 'code 123456']); assert.ok(!did.includes('show true'), did.join(' | '));
      const tr = X.__eval('ECAT_TRACE').join('\n'); assert.match(tr, /Chose Authenticator App/); assert.match(tr, /Typed the code in/); assert.match(tr, /started its session over/); assert.match(tr, /ECAT page: print page: 200/); assert.ok(!/123456|pw-1/.test(tr), 'no code or password in the trace');
      X.__eval('(f) => { ecatAskCode = f; }')(realAsk); D.del(lg.id); }
    X.__eval('HOST = null'); X.__eval('(f) => { setTimeout = f; }')(global.setTimeout); ok('ECAT in one press: the truck\'s serial is searched and its Chassis Print read and sorted by system'); }
  { const cf = X.__eval('cumminsFetch'); X.__eval("HOST = { cummins: async (n) => ({ status: 200, text: n === '70000001' ? JSON.stringify({ status: 200, esn: n, model: 'ISX15 CM2350 X101', cpl: '4587', built: '2016-12-19 00:00:00.0', opts: [{ no: 'BB1922-11', name: 'Cylinder Block', parts: [['3093932', 'Hexagon Flange Head Cap Screw'], ['3678555', 'Main Bearing']] }, { no: 'AP8143-00', name: 'Agency Approval', parts: [] }] }) : n === '70000002' ? JSON.stringify({ status: 403 }) : JSON.stringify({ status: 404 }) }) }");
    const got = await (cf('7000-0001')); assert.deepEqual([got.opts.length, got.parts.length, got.model, got.cpl, got.built], [2, 2, 'ISX15 CM2350 X101', '4587', '2016-12-19']); assert.deepEqual(got.parts[1], { pn: '3678555', desc: 'Main Bearing', ref: '', opt: 'BB1922-11' });
    let said = ''; try { await cf('70000002'); } catch (e) { said = e.message; } assert.match(said, /turned the app away/); said = ''; try { await cf('70000003'); } catch (e) { said = e.message; } assert.match(said, /no option list for serial 70000003/);
    X.__eval('HOST = null'); ok('engine parts: the whole option list for a serial is asked from Cummins and read'); }
  { // CAT SIS: the walk runs in the SIS window; here a stand-in window goes through a sign-in, the tree, the walk and the lists coming back
    const calls = []; let url = '', step = 0, stopAsked = false;
    const groups = [{ pn: '171-8403', name: 'Engine AR-Complete', sys: 'Engine Arrangement', rows: [['', '133-7031', 'Air Compressor GP', '', '1'], ['', '131-6660', 'Camshaft GP', '', '1']] }, { pn: '131-6660', name: 'Camshaft GP', sys: 'Basic Engine', rows: [['1', '6V-5217', 'Bolt', 'M8X1.25X20-MM', '2'], ['2', '9M-1974', 'Washer-Hard', '8.8X16X2-MM Thk', '5'], ['', '', 'no number', '', '']] }];
    X.__eval('(h) => { HOST = { sis: h }; }')({
      load: async (u) => { calls.push('load ' + u); url = step === 0 ? 'https://signin.example.com/login' : u; step++; return true; },
      info: async () => ({ open: true, loading: false, url }),
      show: (on) => { calls.push('show ' + on); if (on) url = 'https://sis2.cat.com/#/home'; },
      eval: async (js) => { if (/nav \[role=tree\] \[role=treeitem\]'\)\)return 'tree'/.test(js)) return [url.includes('detail') ? 'tree' : 'other']; if (/^\(function sisWalker/.test(js)) { calls.push('walk'); return ['started']; }
        if (/__sisRun\.stop=true/.test(js)) { stopAsked = true; return [true]; }
        if (/R\.groups\.length/.test(js)) return [JSON.stringify({ on: false, phase: 'done', done: 1, total: 1, opened: 80, comps: 80, err: '', head: 'C-12 Truck Engine', built: '06/23/1999', n: 2 })];
        const m = js.match(/slice\((\d+),(\d+)\)/); if (m) return [JSON.stringify(groups.slice(+m[1], +m[2]))]; return [null]; } });
    X.__eval('(f) => { setTimeout = f; }')((fn) => Promise.resolve().then(fn));
    const said = [], got = await X.__eval('sisFetch')('2ks16108', (m) => said.push(m));
    assert.deepEqual(got.opts, [{ opt: '171-8403', name: 'Engine AR-Complete' }, { opt: '131-6660', name: 'Camshaft GP' }]);
    assert.deepEqual(got.parts.filter((p) => p.opt === '131-6660'), [{ pn: '6V-5217', desc: 'Bolt', ref: '1', opt: '131-6660', qty: 2, dim: 'M8X1.25X20-MM' }, { pn: '9M-1974', desc: 'Washer-Hard', ref: '2', opt: '131-6660', qty: 5, dim: '8.8X16X2-MM Thk' }]);
    assert.equal(got.model, 'C-12 Truck Engine'); assert.equal(got.built, '1999-06-23'); assert.ok(said.some((m) => /Sign in to CAT/.test(m)), said.join(' | '));
    assert.ok(calls.includes('show true') && calls.includes('show false') && calls.includes('walk'), calls.join(' | ')); assert.ok(calls.filter((c) => /^load https:\/\/sis2\.cat\.com\/#\/detail\?serialNumber=2KS16108&tab=parts$/.test(c)).length >= 2);
    let said2 = ''; try { await X.__eval('sisFetch')('12', () => {}); } catch (e) { said2 = e.message; } assert.match(said2, /does not look like a CAT serial/);
    // CAT's sign-in: the CAT login from the Logins page is typed in, the user name and the password each once, and a code asked of you
    { const D = X.__eval('DB'), lgs = [D.put('login', null, { name: 'PACCAR PORTAL', username: 'kw', password: 'p1' }), D.put('login', null, { name: 'ECAT', username: 'ec', password: 'p2' }), D.put('login', null, { name: 'Cat SIS', username: 'cat-rep@palmer.example', password: 'c-pass' })];
      assert.deepEqual(X.__eval('catLogin')(), { user: 'cat-rep@palmer.example', pass: 'c-pass', from: 'Cat SIS' });
      const did = []; let stage = 'user', url4 = '', n4 = 0; const realAsk = X.__eval('askSiteCode'); X.__eval('(f) => { askSiteCode = f; }')(async (title) => { did.push('asked ' + title); return '9876'; });
      X.__eval('(h) => { HOST = { sis: h }; }')({ load: async (u) => { url4 = stage === 'in' ? u : 'https://signin.cat.com/b2c/authorize'; return true; }, info: async () => ({ open: true, loading: false, url: url4 }), show: (on) => did.push('show ' + on),
        eval: async (js) => {
          if (/function \(user, pass\)/.test(js)) { const m = js.match(/\)\("([^"]*)","([^"]*)"\)/) || []; did.push('fill ' + stage + ' ' + m[1] + '/' + m[2]); stage = stage === 'user' ? 'password' : 'code'; return [stage]; }
          if (/function \(code\)/.test(js)) { did.push('code ' + (js.match(/\)\("([^"]+)"\)/) || [])[1]); stage = 'in'; url4 = 'https://sis2.cat.com/#/detail?serialNumber=2KS16108&tab=parts'; return [true]; }
          if (/return 'password'; if \(un\) return 'user'/.test(js)) return [stage];
          if (/nav \[role=tree\] \[role=treeitem\]'\)\)return 'tree'/.test(js)) return [url4.includes('detail') ? 'tree' : 'other']; if (/^\(function sisWalker/.test(js)) return ['started'];
          if (/R\.groups\.length/.test(js)) { n4++; return [JSON.stringify({ on: false, phase: 'done', done: 1, total: 1, opened: 1, comps: 1, err: '', head: 'C-12', built: '', n: 2 })]; }
          const m = js.match(/slice\((\d+),(\d+)\)/); if (m) return [JSON.stringify(groups.slice(+m[1], +m[2]))]; return [null]; } });
      const said3 = [], got3 = await X.__eval('sisFetch')('2KS16108', (m) => said3.push(m));
      assert.equal(got3.parts.length, 4); assert.deepEqual(did, ['fill user cat-rep@palmer.example/c-pass', 'fill password cat-rep@palmer.example/c-pass', 'asked Code for CAT', 'code 9876']);
      assert.ok(said3.some((m) => /Signing in to CAT with the Cat SIS login/.test(m)), said3.join(' | '));
      X.__eval('(f) => { askSiteCode = f; }')(realAsk); for (const l of lgs) D.del(l.id); assert.equal(X.__eval('catLogin')(), null); }
    X.__eval('HOST = null'); X.__eval('(f) => { setTimeout = f; }')(global.setTimeout); ok('engine parts: CAT SIS in one press waits for a sign-in, walks the engine and files every group'); }
  // stock pictures and the cross-reference tool
  { const keep = X.__eval('DB'); X.setDB(new X.Store('xr', new X.MemDisk())); const D = X.__eval('DB'), stock = X.__eval('stockPhotos'), drop = X.__eval('dropStockPhotos'), near = X.__eval('xrefsNear');
    const parts = [1, 2, 3, 4, 5].map((i) => D.put('part', null, { pn: 'PH-' + i })), ph = (o, src, thumb, extra) => D.put('photo', null, Object.assign({ owner: o.id, ownerType: 'part', thumb, auto: true, src }, extra || {}));
    const a = ph(parts[0], 'https://shop.example/img/box.jpg', 'AAAA'), b = ph(parts[1], 'https://shop.example/img/box.jpg', 'AAAA'), c = ph(parts[2], 'https://cdn.example/other/box.jpg', 'AAAA'), real = ph(parts[3], 'https://shop.example/img/real.jpg', 'BBBB'), named = ph(parts[4], 'https://x.example/photo-coming-soon.png', 'CCCC'), own = D.put('photo', null, { owner: parts[3].id, ownerType: 'part', thumb: 'AAAA' });
    assert.deepEqual(stock().map((p) => p.id).sort(), [a.id, b.id, c.id, named.id].sort(), 'the same picture on three parts, and one whose address says so');
    assert.equal(drop(), 4); assert.ok(D.get(real.id) && D.get(own.id), 'a real web picture and your own photo stay'); assert.equal(stock().length, 0);
    const again = ph(parts[0], 'https://shop.example/img/box.jpg', 'ZZZZ'); assert.deepEqual(stock().map((p) => p.id), [again.id], 'once removed, that picture is known'); drop();
    const one = ph(parts[1], 'https://shop.example/img/solo.jpg', 'DDDD'); assert.equal(drop([one]), 1, 'called wrong by hand'); assert.equal(D.get(one.id), null);
    assert.deepEqual(near('Our LF9080 oil filter. Cross Reference: Baldwin BD7309, Donaldson: P559000, Wix 57620XP, Fleetguard LF9080. Ships in 2 days. Model year 2019.', 'LF9080'), [{ pn: 'BD7309', brand: 'Baldwin' }, { pn: 'P559000', brand: 'Donaldson' }, { pn: '57620XP', brand: 'Wix' }]);
    assert.deepEqual(near('Baldwin BD7309 is a filter', 'LF9080'), [], 'only on a page that names the number asked about');
    X.setHost({ web: async (u) => /duckduckgo|bing\.com/.test(u) ? { status: 200, text: '<a class="result__a" href="https://crossit.example/LF9080">LF9080 cross reference</a>' + ' '.repeat(2000) } : /crossit/.test(u) ? { status: 200, text: '<h1>LF9080</h1><p>Fleetguard LF9080 replaces Baldwin BD7309 and Donaldson P559000.</p><table><tr><td>Wix</td><td>57620XP</td></tr></table>' + ' '.repeat(2000) } : { status: 404, text: '' } });
    const r = await X.__eval('crossRef')('LF9080'); assert.deepEqual(r.rows.map((x) => x.pn).sort(), ['57620XP', 'BD7309', 'P559000']); assert.equal(r.rows.find((x) => x.pn === '57620XP').brand, 'Wix'); assert.ok(r.rows[0].sites.includes('crossit.example'));
    X.setHost(null); X.setDB(keep); }
  ok('stock pictures are removed everywhere and not used again; cross reference lists the other numbers pages give for a part');
})().catch((e) => { console.error(e); process.exit(1); });
{ assert.equal(X.pnFamily('k066-4120'), 'K999-9999'); assert.equal(X.pnFamily('LF14000NN'), 'LF99999NN'); assert.equal(X.famDead('K066-4120'), false);
  for (let i = 0; i < 10; i++) X.famNote('K066-41' + i + '0', false); assert.equal(X.famDead('K111-2222'), true); X.famNote('K066-0000', true); assert.equal(X.famDead('K111-2222'), false);
  console.log('  ok part number families: a shape nobody lists is learned, and one listing brings it back'); }
