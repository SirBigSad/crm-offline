// the whole Blaze parts list: finding how it pages, a fresh start, and the refresh after it
const assert = require('assert'); const X = require('./load.js')();
const INV = []; for (let i = 0; i < 1234; i++) { const pn = ['K066-', 'LF', '30', 'HDX', 'A22-'][i % 5] + (1000 + i); INV.push({ itemid: 'K:' + pn, Description: 'Part ' + i, 'On Hand': i % 3 === 0 ? '4' : '0', 'On Order': i % 7 === 0 ? '2' : '0', Bin: i % 4 === 0 ? 'B' + i : null, Net: '10.00', Trade: '15.00', 'Twelve Month Sales': i % 11 === 0 ? '5' : '0', 'Invoice Count': '0', 'Months No Sale': '40' }); }
let style = 'offset', calls = 0, inv = INV;
const answer = (url, o) => {
  if (url.endsWith('/auth/login')) return { status: 200, json: { token: 'T' } }; calls++;
  const u = new URL(url), q = (u.searchParams.get('q') || '').toUpperCase(), lim = +u.searchParams.get('limit');
  let hits = q ? inv.filter((x) => x.itemid.slice(2).toUpperCase().startsWith(q)) : inv, cap = lim, off = 0;
  if (style === 'offset') { cap = Math.min(lim, 500); off = +(u.searchParams.get('offset') || 0); }
  else if (style === 'page') { cap = Math.min(lim, 200); off = ((+(u.searchParams.get('page') || 1)) - 1) * cap; }
  else if (style === 'big') { cap = lim; }
  else if (style === 'prefix') { cap = Math.min(lim, 100); }
  else if (style === 'capped') { cap = Math.min(lim, 100); off = +(u.searchParams.get('offset') || 0); if (off + cap > 300) return off >= 300 ? { status: 400, json: null, text: 'too deep' } : { status: 200, json: { list: hits.slice(off, 300), count: String(inv.length), resultCount: String(Math.min(hits.length, 300)) } }; }
  return { status: 200, json: { list: hits.slice(off, off + cap), count: String(inv.length), resultCount: String(hits.length) } };
};
X.__eval(`DISK = { kv: {}, kvSet(k, v) { this.kv[k] = v; }, kvGet: async function (k) { return this.kv[k]; } }; S = {}; renderMain = () => {}; render = () => {}; toast = () => {}; navigator = { onLine: true }; AUTO_BK = []; BZ_PACE = 0;
  BLAZE = { url: 'https://demo.databridge.solutions/PIN1', user: 'u', pass: 'p', ppc: '', tradeAcct: '' };`);
X.__eval('(f) => { window.CRMHost = { http: async (url, o) => f(url, o) }; }')(answer);
(async () => {
  for (const st of ['offset', 'page', 'big', 'prefix', 'capped']) { style = st; calls = 0; X.__eval('DISK.kv = {}'); const got = await X.__eval('blazeListAll()'); assert.equal(got.rows.length, 1234, st + ' got ' + got.rows.length + ' by ' + got.how); assert.equal(got.complete, true, st); console.log('    ' + st + ': ' + got.how + ', ' + calls + ' requests'); }
  ok1();
  // a fresh start: matching parts kept with what was added to them, the rest removed, in-scope parts added
  style = 'offset'; const d = new X.Store('fs', new X.MemDisk()); X.setDB(d);
  const keep = d.put('part', null, { pn: 'K066-1000', desc: 'My words', brand: 'Kenworth', tags: ['x'] }), gone = d.put('part', null, { pn: 'TYPO-1' }), co = d.put('company', null, { name: 'A' });
  const inv1 = d.put('invoice', null, { number: 'P1', company: co.id, date: '2026-11-01', total: 5 }); d.put('line', null, { invoice: inv1.id, pn: 'LF1001', qty: 1, price: 5 });
  const got = await X.__eval('blazeListAll()');
  const plans = { active: X.blazePlan(got.rows, 'active', true), all: X.blazePlan(got.rows, 'all', true), onhand: X.blazePlan(got.rows, 'onhand', true) };
  assert.equal(plans.all.add.length, 1233); assert.equal(plans.all.update.length, 1); assert.deepEqual(plans.all.remove.map((p) => p.id), [gone.id]);
  assert.ok(plans.onhand.add.length < plans.active.add.length && plans.active.add.length < plans.all.add.length);
  assert.ok(plans.active.add.some((r) => r.pn === 'LF1001'), 'a part on one of my invoices is active even with no stock');
  await X.__eval('(p) => blazeApply(p, true)')(plans.active);
  const k = d.get(keep.id).f; assert.deepEqual([k.desc, k.brand, k.src, k.bzOn, k.bzNet], ['My words', 'Kenworth', 'blaze', 4, 10]); assert.ok(d.gone(d.recs.get(gone.id)));
  assert.equal(d.all('part').length, plans.active.add.length + 1); assert.equal(d.all('invoice').length, 1);
  // afterwards: my own part stays, a part Blaze drops goes, a changed quantity is filed
  const own = d.put('part', null, { pn: 'MY-OWN-1', desc: 'Mine' }); X.__eval('BLAZE_SCOPE = "active"');
  inv = INV.filter((x) => x.itemid !== 'K:K066-1000').map((x) => x.itemid === 'K:HDX1003' ? Object.assign({}, x, { 'On Hand': '99' }) : x);
  await X.__eval('blazeSyncAll(false)');
  assert.ok(d.get(own.id) && !d.gone(d.recs.get(own.id)), 'my own part is kept'); assert.ok(d.gone(d.recs.get(keep.id)), 'a Blaze part Blaze dropped is removed');
  assert.equal(d.all('part').find((p) => p.f.pn === 'HDX1003').f.bzOn, 99);
  // removing by checking each part: a part Blaze lists is kept, one it does not list is offered, one added by hand after the fresh start is not even asked about
  X.__eval('DISK.kv.blazeFreshAt = Date.now() - 5000; BLAZE_SEEN = {}');
  const real = d.put('part', null, { pn: 'ZZ-REAL-1' }), fake = d.put('part', null, { pn: 'NOPE-77' }); for (const r of [real, fake]) { const m = d.recs.get(r.id).m; m.pn = '000000001' + m.pn.slice(9); } inv = inv.concat([{ itemid: 'K:ZZ-REAL-1', 'On Hand': '1' }]);
  const cand = await X.__eval('blazePruneList()'); 
  const pruned = await X.__eval('(c) => blazePruneCheck(c)')(cand);
  assert.ok(pruned.some((p) => p.id === fake.id), 'a part Blaze does not list is offered for removal'); assert.ok(!pruned.some((p) => p.id === real.id), 'a part Blaze lists is kept'); assert.ok(!cand.some((p) => p.id === own.id), 'a part added by hand after the fresh start is not asked about'); assert.ok(d.get(real.id).f.bzId, 'and gets its Blaze reading');
  console.log('  ok fresh start keeps what you added to matching parts, removes the rest, and later refreshes never touch your own parts');
  // a number the stock list does not hold, but the part inquiry does (Part Entry finds it): read by hand, it is found there
  { const dc = new X.Store('cat', new X.MemDisk()); X.setDB(dc); const asked = [];
    X.__eval('(f) => { window.CRMHost = { http: async (url, o) => f(url, o) }; }')((url, o) => { if (url.endsWith('/auth/login')) return { status: 200, json: { token: 'T' } }; if (url.includes('/partinquiry')) { const b = JSON.parse(o.body); asked.push(b.partNum); return { status: 200, json: { dbpip: b.partNum === 'P:99A9595' ? 'hdr\nP:99A9595ýCLUTCH-FANý1ý3726.57ýz' : 'hdr\nNo such part on file' } }; } return { status: 200, json: { list: [], count: '0', resultCount: '0' } }; });
    X.__eval("BLAZE.ppc = '7'; BLAZE.tradeAcct = '100'; BLAZE_SLOT = 3;");
    const part = dc.put('part', null, { pn: '99A9595' }), r = await X.__eval('blazeOne')(part), f = dc.get(part.id).f;
    assert.ok(r.got && r.got.cat); assert.equal(f.bzId, 'P:99A9595'); assert.equal(f.bzCat, 1); assert.equal(f.bzOn, 0); assert.equal(f.bzTrade, 3726.57); assert.equal(f.desc, 'CLUTCH-FAN'); assert.deepEqual(asked, ['P:99A9595']);
    const none = dc.put('part', null, { pn: 'NOPE-1' }), r2 = await X.__eval('blazeOne')(none); assert.equal(r2.got, null); assert.equal(dc.get(none.id).f.bzId, undefined);
    const tr = X.__eval('BZ_TRACE').get('NOPE1'); assert.ok(tr.some((l) => /Stock list, searched "NOPE-1": 0 rows/.test(l)) && tr.some((l) => /Part inquiry for "P:NOPE-1".*no line for it.*No such part on file/.test(l)), tr.join('\n')); assert.ok(!/token|password/i.test(tr.join(' ')));
    asked.length = 0; await X.__eval('blazeOne')(dc.put('part', null, { pn: 'BULK-1' }), undefined, true); assert.deepEqual(asked, [], 'a many-part run does not ask the inquiry for every miss');
    X.__eval("BLAZE.ppc = ''; BLAZE.tradeAcct = ''; BLAZE_SLOT = null;"); X.__eval('(f) => { window.CRMHost = { http: async (url, o) => f(url, o) }; }')(answer);
    console.log('  ok a number missing from the stock list is found through the part inquiry when read by hand'); }
  // CAT numbers: 249-0709 in the app, 2490709 in Blaze
  { const dc = new X.Store('catpn', new X.MemDisk()); X.setDB(dc); const asked = [];
    X.__eval('(f) => { window.CRMHost = { http: async (url, o) => f(url, o) }; }')((url) => { if (url.endsWith('/auth/login')) return { status: 200, json: { token: 'T' } }; const q = new URL(url).searchParams.get('q') || ''; asked.push(q);
      return { status: 200, json: { list: q === '2490709' ? [{ itemid: 'C:2490709', Description: 'SEAL-O-RING', 'On Hand': '6', Net: '4.10', Trade: '7.25' }] : [] } }; });
    const part = dc.put('part', null, { pn: '249-0709' }), r = await X.__eval('blazeOne')(part, undefined, true), f = dc.get(part.id).f;
    assert.deepEqual(asked, ['2490709']); assert.equal(f.bzId, 'C:2490709'); assert.equal(f.bzOn, 6); assert.equal(f.pn, '249-0709', 'the number keeps its dash in the app');
    assert.deepEqual(X.__eval('blazeForms')('6V-5217'), ['6V5217', '6V-5217']); assert.deepEqual(X.__eval('blazeForms')('K066-296'), ['K066-296']); assert.deepEqual(X.__eval('blazeForms')('Q21-1077-3-103'), ['Q21-1077-3-103']);
    asked.length = 0; await X.__eval('blazeOne')(dc.put('part', null, { pn: '123-4567' }), undefined, true); assert.deepEqual(asked, ['1234567', '123-4567'], 'a miss is asked again with the dash');
    const g = X.blazeGroups(['249-0709', '249-0710'].map((pn) => ({ f: { pn } }))); assert.equal(g.groups[0].q, '2490');
    X.__eval('(f) => { window.CRMHost = { http: async (url, o) => f(url, o) }; }')(answer);
    console.log('  ok CAT numbers are asked for in Blaze without the dash'); }
})().catch((e) => { console.error(e); process.exit(1); });
function ok1() { console.log('  ok the whole Blaze list is downloaded whichever way Blaze pages it'); }
{ const d3 = new X.Store('lq', new X.MemDisk()); X.setDB(d3); d3.put('part', null, { pn: 'BZ-ONLY-1', src: 'blaze', bzOn: 0 }); d3.put('part', null, { pn: 'BZ-SHELF-2', src: 'blaze', bzOn: 3 });
  assert.deepEqual(X.lookupQueue('all'), ['BZ-SHELF-2', 'BZ-ONLY-1']); assert.deepEqual(X.lookupQueue('new'), []);
  console.log('  ok an every-part online check covers parts that came from Blaze, shelf stock first; start-up does not'); }
