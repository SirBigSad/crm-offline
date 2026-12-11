// PACCAR price and availability pages, as copied text
const assert = require('assert'); const X = require('./load.js')();
const d = new X.Store('pc', new X.MemDisk()); X.setDB(d);
const inquiry1 = `PACCAR PARTS\nHOME DEALER NET PARTS COLLECTIX\nDealer Code : K000\nPRICE AND AVAILABILITY INQUIRY\nPart Number :\nQuantity :\nSUBMIT\nEXIT\nR42-1036-1 - NSP\nGASKET-BLOCK AIR JUNCTION\nVMRS 013 007 040\nGrp/Cls :\nADDITIONAL INFORMATION\nException\nWeight|DIM\nPart Browse\nParts Locator\nPRICING INFORMATION\n\tCurrent List\tFuture List\tResale\tCore\nWHS\t\t\t\t\nKit P/N\n\tSTD Net\tBest Net\tDiscount\nWHS\t\t\t\nWHS Discounts\nPART DETAILS\nStandard Pack Qty :\t1\nUnit of Measure :\tEA\nStocking Indicator :\tN\nStock Class :\t001G\nEPA Part :\nReturn Flag :\tY\nSpecial Discounts :\nQty Breaks :\nQty In-transit\nPDC AVAILABILITY\nLOU\t0\n*ROC\t0\nLAN\t<NOF>\nATL\t0\nOKC\t<NOF>\nNEW\t<NOF>\nSEA\t<NOF>\nTOR\t\nSUP\t0\nAll PDC Qty\nPRICE AND AVAILABILITY INQUIRY\nPart Number :\nSUBMIT\nEXIT\nEnglish | Español`;
let r = X.parsePaccar(inquiry1);
assert.deepEqual([r.kind, r.pn, r.status, r.desc, r.vmrs], ['inquiry', 'R42-1036-1', 'NSP', 'GASKET-BLOCK AIR JUNCTION', '013 007 040']);
assert.deepEqual(r.details, { pack: '1', uom: 'EA', stocking: 'N', stockClass: '001G', returnable: 'Y' });
assert.deepEqual(r.pdc.map((e) => e.c + (e.star ? '*' : '') + ':' + (e.nof ? 'NOF' : e.q)), ['LOU:0', 'ROC*:0', 'LAN:NOF', 'ATL:0', 'OKC:NOF', 'NEW:NOF', 'SEA:NOF', 'TOR:null', 'SUP:0']); assert.deepEqual(r.prices, {});
const note = `PACCAR PARTS\nADDITIONAL DESCRIPTION\nPart Number :\tR42-1036-1 -\nDescription Type :\tOP\nAdditional Description :\nNSS-CAN USE R42-1053\nPREVIOUS\nEXIT\nEnglish | Español`;
r = X.parsePaccar(note); assert.deepEqual([r.kind, r.pn, r.note, r.use], ['note', 'R42-1036-1', 'NSS-CAN USE R42-1053', 'R42-1053']);
// the same pages with everything run together by spaces, as some copies come out
const inquiry2 = `PRICE AND AVAILABILITY INQUIRY Part Number : Quantity : SUBMIT EXIT\nR42-1053\n- GASKET-AIR JUNCTION/FIREWALL\nVMRS 002 012 092\nGrp/Cls :\nPRICING INFORMATION\nCurrent List Future List Resale Core\nWHS 49.02\nSTD Net Best Net Discount\nWHS\nPART DETAILS\nStandard Pack Qty : 1\nUnit of Measure : EA\nStocking Indicator : S\nStock Class : 001G\nReturn Flag : Y\nPDC AVAILABILITY\nLOU 0\n*ROC 0\n*LAN 2\nATL 0\nOKC 0\nNEW 0\nSEA 0\nTOR\nSUP 0\nDLR 13\nAll PDC Qty`;
r = X.parsePaccar(inquiry2); assert.deepEqual([r.pn, r.status, r.desc, r.details.stocking], ['R42-1053', '', 'GASKET-AIR JUNCTION/FIREWALL', 'S']);
assert.deepEqual(r.pdc.filter((e) => e.q > 0).map((e) => e.c + ':' + e.q), ['LAN:2', 'DLR:13']); assert.deepEqual(r.prices, { shown: 49.02 });
const tabbed = X.parsePaccar(inquiry2.replace('WHS 49.02', 'WHS\t\t\t49.02\t')); assert.deepEqual(tabbed.prices, { resale: 49.02 });
assert.equal(X.parsePaccar('just a note about a customer'), null); assert.equal(X.looksPaccar('hello'), false);
// filing: the old part gets its status and the part to use, the new part is added, and the two are linked
const old = d.put('part', null, { pn: 'R42-1036-1', desc: 'Mine' });
X.filePaccar(X.parsePaccar(inquiry1)); X.filePaccar(X.parsePaccar(note)); X.filePaccar(X.parsePaccar(inquiry2));
const o = d.get(old.id).f, n = d.all('part').find((p) => p.f.pn === 'R42-1053').f;
assert.deepEqual([o.desc, o.pc.status, o.pc.use, o.superTo, o.pc.pdc.length], ['Mine', 'NSP', 'R42-1053', 'R42-1053', 9]);
assert.deepEqual([n.desc, n.pc.pdc.find((e) => e.c === 'LAN').q, n.pc.prices.shown], ['GASKET-AIR JUNCTION/FIREWALL', 2, 49.02]); assert.equal(d.all('part').length, 2);
X.filePaccar(X.parsePaccar(inquiry1)); assert.equal(d.get(old.id).f.pc.use, 'R42-1053', 'reading the main page again keeps the note');
console.log('  ok PACCAR pages: status, part to use instead, warehouses with stock, details and prices are read and filed on the part');
{ const d2 = new X.Store('pq', new X.MemDisk()); X.setDB(d2); const co = d2.put('company', null, { name: 'A' }), inv = d2.put('invoice', null, { number: 'P1', company: co.id, date: '2026-11-01', total: 5 });
  d2.put('part', null, { pn: 'AAA-111' }); d2.put('part', null, { pn: 'BBB-222', bzId: 'K:BBB-222', bzOn: 0 }); d2.put('part', null, { pn: 'CCC-333' }); d2.put('part', null, { pn: 'DDD-444', pcAt: Date.now(), pc: {} });
  d2.put('line', null, { invoice: inv.id, pn: 'CCC-333', qty: 4, price: 5 });
  assert.deepEqual(X.paccarQueue('all'), ['CCC-333', 'BBB-222', 'AAA-111']); assert.deepEqual(X.paccarQueue('sold'), ['CCC-333']); assert.deepEqual(X.paccarQueue('out'), ['BBB-222']);
  console.log('  ok PACCAR many-part run: sold parts first, then parts with none on hand, and parts read lately are skipped'); }
