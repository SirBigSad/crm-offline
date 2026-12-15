// money and dates: a credit is not an order, "last N days" is N days, months end on their last day, edits keep tax and freight
const assert = require('assert'); const X = require('./load.js')();
const d = new X.Store('money', new X.MemDisk()); X.setDB(d); X.setNow(() => new Date(2026, 11, 15, 19, 0));
const a = d.put('company', null, { name: 'Lakeland Aggregates' });
for (const [dt, t] of [['2026-03-01', 900], ['2026-04-01', 800], ['2026-05-01', 1000], ['2026-06-01', 700]]) d.put('invoice', null, { number: 'K' + dt, company: a.id, date: dt, total: t });
d.put('invoice', null, { number: 'KP180044', company: a.id, date: '2026-12-14', total: -374.5 });
const e = X.agg().co.get(a.id); assert.equal(e.last, '2026-06-01'); assert.equal(e.count12, 4); assert.equal(e.n, 4); assert.equal(Math.round(e.spend12 * 100), 302550);
assert.ok(X.needsYou().some((i) => i.kind === 'winback'), 'a credit does not hide a customer who went quiet');
console.log('  ok a credit or return takes money off but is not an order');
assert.equal(X.smartPeriod('sales last 2 days').from, '2026-12-14'); assert.equal(X.smartPeriod('sales last 30 days').from, '2026-11-16');
assert.equal(X.smartPeriod('sales in november').to, '2026-11-30'); assert.equal(X.smartPeriod('sales in february').to, '2026-02-28');
console.log('  ok "last N days" covers N days, and months end on their real last day');
const ln = d.put('line', null, { pn: 'K1', qty: 0, price: 50, total: 0, company: a.id, date: '2026-12-01' });
assert.equal(X.partIndex().sold.get('K1'), undefined, 'a line with none shipped is not a sale'); d.del(ln.id);
console.log('  ok a backordered line with none shipped is not counted as sold');
console.log('all passed');
