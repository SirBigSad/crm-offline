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
{ const mk = (pn) => ({ f: { pn } }), g = X.blazeGroups(['K066-4120', 'K066-4121', 'K0664999', 'HDX1228', 'AB1', '3030Q'].map(mk));
  assert.equal(g.groups.length, 1); assert.equal(g.groups[0].q, 'K066'); assert.equal(g.groups[0].list.length, 3); assert.equal(g.singles.length, 3);
  assert.equal(X.blazePrefix('K0-66-4120', 4), 'K0-66'); assert.equal(X.blazePrefix('10-284545', 4), '10-28');
  console.log('  ok Blaze refresh groups parts whose numbers start alike into one request'); }
(async () => {
  // a whole refresh against a stand-in Blaze: grouped requests, single requests for what a group missed, trade from one account asked once
  const calls = [];
  X.__eval(`DISK = { kvSet() {}, kvGet: async () => null }; S = {}; renderMain = () => {}; toast = () => {}; navigator = { onLine: true };
    window.CRMHost = { http: async (url, o) => { __bz(url, o); return __bzAnswer(url, o); } };
    BLAZE = { url: 'https://demo.databridge.solutions/PIN1', user: 'u', pass: 'p', ppc: 'ZZ', tradeAcct: '0000FR' }; BLAZE_SLOT = 2;`);
  const __bz = (url, o) => calls.push((o.method || 'GET') + ' ' + url.split('/api/')[1].split('&')[0] + (o.body ? ' ' + JSON.parse(o.body).partNum : ''));
  const __bzAnswer = (url, o) => {
    if (url.endsWith('/auth/login')) return { status: 200, json: { token: 'T' } };
    if (url.includes('/partinquiry')) { const b = JSON.parse(o.body); return { status: 200, json: { dbpip: 'x\n' + b.partNum + 'ý1ý60.00ýz' } }; }
    const q = new URL(url).searchParams.get('q');
    if (q === 'K066') return { status: 200, json: { list: [{ itemid: 'K:K066-4120', 'On Hand': '3', Net: '10.00', Trade: '15.00' }, { itemid: 'K:K066-4121', 'On Hand': '0', Net: '5.00', Trade: '8.00' }] } };
    if (q === 'K066-4999') return { status: 200, json: { list: [{ itemid: 'K:K066-4999', 'On Hand': '9', Net: '1.00', Trade: '2.00' }] } };
    return { status: 200, json: { list: [] } };
  };
  X.__eval('(f, g) => { __bz = f; __bzAnswer = g; }')(__bz, __bzAnswer);
  const d2 = new X.Store('bz', new X.MemDisk()); X.setDB(d2);
  const ps = ['K066-4120', 'K066-4121', 'K066-4999', 'HDX1228'].map((pn) => d2.put('part', null, { pn }));
  await X.__eval('blazeRun(false)');
  const f = (i) => d2.get(ps[i].id).f;
  assert.deepEqual([f(0).bzOn, f(0).bzTrade, f(0).bzBy, f(1).bzOn, f(2).bzOn, f(3).bzId], [3, 60, '0000FR', 0, 9, undefined]);
  assert.equal(calls.filter((c) => c.includes('list/PIV1')).length, 3, calls.join('\n'));   // one for the group, one for the part the group missed, one single
  assert.equal(calls.filter((c) => c.includes('partinquiry')).length, 3);
  calls.length = 0; X.__eval('BLAZE_SEEN = {}'); await X.__eval('blazeRun(false)');
  assert.equal(calls.filter((c) => c.includes('partinquiry')).length, 0, 'trade is not asked again within the week when net is unchanged');
  console.log('  ok Blaze refresh end to end: grouped, fallback singles, trade asked once');
})().catch((e) => { console.error(e); process.exit(1); });
{ const n = X.normDate; assert.deepEqual(['2026-11-02', '2026-11-02T10:00:00Z', '12/31/2025', '1/5/26', 20261201, '2026-13-45', '2026-02-30', 'abc', null, 'December 5, 2026', {}, '2024-02-29'].map(n), ['2026-11-02', '2026-11-02T10:00:00Z', '2025-12-31', '2026-01-05', '2026-12-01', '', '', '', '', '2026-12-05', '', '2024-02-29']);
  console.log('  ok dates in any form are stored one way, and impossible ones are emptied'); }
