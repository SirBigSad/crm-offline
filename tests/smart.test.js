// plain questions typed into search
const assert = require('assert'); const X = require('./load.js')();
const d = new X.Store('sm', new X.MemDisk()); X.setDB(d);
const today = new Date().toISOString().slice(0, 10), ago = (n) => { const x = new Date(Date.now() - n * 864e5); return x.toISOString().slice(0, 10); };
const a = d.put('company', null, { name: 'Sturgis Tank Lines' }), b = d.put('company', null, { name: 'Angola Aggregates' });
const drum = d.put('part', null, { pn: '3030Q', desc: 'Brake drum, 16.5x7 balanced', bzId: 'K:3030Q', bzOn: 7, bzBin: 'SR15C', bzNet: 27.33, bzTrade: 38.72 }); d.put('part', null, { pn: 'HDX1228', desc: 'Hub seal, drive axle' });
const inv = (co, date, lines) => { const i = d.put('invoice', null, { number: 'P' + Math.random(), company: co.id, date, total: lines.reduce((s, l) => s + l[1] * l[2], 0) }); for (const l of lines) d.put('line', null, { invoice: i.id, pn: l[0], qty: l[1], price: l[2] }); };
inv(a, ago(3), [['3030Q', 4, 140]]); inv(a, ago(200), [['3030Q', 2, 130]]); inv(b, ago(150), [['HDX1228', 10, 37]]); inv(b, ago(190), [['3030Q', 1, 150]]);
let p = X.smartPeriod('sturgis last 30 days'); assert.equal(p.rest, 'sturgis'); assert.equal(p.to, today);
assert.equal(X.smartPeriod('top parts in october 2026').from, '2026-10-01'); assert.equal(X.smartPeriod('who buys drums'), null); assert.equal(X.smartPeriod('they may want drums'), null);
let r = X.smartAsk('how many 3030q do we have'); assert.equal(r.kind, 'stock'); assert.equal(r.part.id, drum.id);
r = X.smartAsk('who buys brake drums'); assert.equal(r.kind, 'buyers'); assert.deepEqual(r.rows.map((x) => x.id), [a.id, b.id]); assert.equal(r.rows[0].qty, 6);
r = X.smartAsk('who bought 3030Q in the last 30 days'); assert.deepEqual(r.rows.map((x) => x.id), [a.id]);
r = X.smartAsk('who has not ordered in 90 days'); assert.equal(r.kind, 'quiet'); assert.deepEqual(r.rows.map((x) => x.id), [b.id]);
r = X.smartAsk('top customers last 30 days'); assert.equal(r.kind, 'topCos'); assert.deepEqual(r.rows.map((x) => x.id), [a.id]);
r = X.smartAsk('best selling parts last 365 days'); assert.equal(r.kind, 'topParts'); assert.equal(r.rows[0].k, '3030Q');
r = X.smartAsk('Sturgis Tank Lines last 30 days'); assert.equal(r.kind, 'period'); assert.equal(r.total, 560); assert.equal(r.n, 1);
r = X.smartAsk('sales last 30 days'); assert.equal(r.total, 560); assert.equal(X.smartAsk('brake drum'), null); assert.equal(X.smartAsk('sturgis tank lines'), null);
console.log('  ok plain questions: stock, who buys, gone quiet, top customers and parts, a customer or all sales over a period');
