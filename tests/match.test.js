// ECAT to X-Ray: every number in the print is read, kept with each place it is used, and shown on the right part of the truck, or named as not placed.
const assert = require('assert'), X = require('./load.js')(), E = X.__eval;
const d = new X.Store('match', new X.MemDisk()); X.setDB(d);
const G = (pn, desc, qty) => '     ' + pn.padEnd(24) + desc + (qty === undefined ? '' : '   ' + qty), ok = (s) => console.log('  ok ' + s);
const print = ['TABLE OF CONTENTS', 'FRONT AXLE/SUSPENSION 3B00-3B99', 'REAR AXLE/SUSPENSION 3C00-3C99', 'AIR SYSTEM 3G00-3G99', 'ELECTRICAL 3P00-3P99',
  '3B10-100-A01 FRONT SUSPENSION', G('K381-700', 'SHOCK ABSORBER', 2), G('S27-1000', 'BRAKE CHAMBER, TYPE 24', 2), G('Z11-1000', 'BRAKE DRUM', 2),
  '3C10-100-A01 REAR SUSPENSION', G('K381-700', 'SHOCK ABSORBER', 4), G('C81-1000', 'AIR SPRING ASSY', 4), G('Z11-2000', 'BRAKE DRUM', 4),
  '3G10-100-A01 AIR SUPPLY', G('R955', 'DRYER, AD-9', 1), G('K077-1', 'VALVE', 1), G('Q30-1001-015', 'PRMTR-ICU DTC', 7),
  '3P10-100-A01 LAMPS', G('P54-1', 'HEADLAMP ASSY LH LED', 1), G('P54-2', 'HDLP-RH LED', 1), G('B25-1', 'BOLT, LH THREAD', 6), G('K77-12', 'ALTERNATOR 160A')].join('\n');
const p = X.parseEcat(print), row = (l, pn) => l.find((b) => b.pn === pn), M = (t) => E('xrMatch')(d.get(t.id)), on = (m, id) => (m.of.get(id) || []).map((r) => [r.pn, r.qty, r.src, r.side]);
{ assert.deepEqual([p.tot, p.soft, p.missed.length], [12, 1, 0]); const s = row(p.lines, 'K381-700'); assert.equal(s.qty, 6); assert.deepEqual(s.at.map((a) => [a.sec, a.group, a.qty]), [['3B10-100-A01', 'FRONT SUSPENSION', 2], ['3C10-100-A01', 'REAR SUSPENSION', 4]]); assert.ok(!row(p.lines, 'R955').at); assert.equal(p.lines.filter((l) => !l.sure).length, 1); ok('every line is counted, and a number used twice keeps both places'); }
const a = d.put('truck', null, { make: 'Kenworth', model: 'T680' }), sure = p.lines.filter((l) => l.sure); X.fileEcat(a.id, sure, true); let b = d.get(a.id).f.build;
{ assert.equal(row(b, 'R955').sec, '3G10-100-A01'); X.fileEcat(a.id, sure); assert.deepEqual(d.get(a.id).f.build, b, 'the same print again changes nothing');
  // one section read again replaces only itself
  const one = X.parseEcat(['3C10-100-A01 REAR SUSPENSION', G('K381-700', 'SHOCK ABSORBER', 2), G('C81-1000', 'AIR SPRING ASSY', 4)].join('\n')).lines, t = d.put('truck', null, {}); X.fileEcat(t.id, sure, true); X.fileEcat(t.id, one); const r = row(d.get(t.id).f.build, 'K381-700'); assert.deepEqual([r.qty, r.at.map((x) => x.qty)], [4, [2, 2]]);
  // a list from an older build, with no sections, gives way to the new reading
  const old = d.put('truck', null, { build: [{ pn: 'K381-700', desc: 'SHOCK ABSORBER', qty: 6, group: 'FRONT SUSPENSION', where: '', sys: 'FRONT AXLE/SUSPENSION' }] }); X.fileEcat(old.id, sure); assert.deepEqual([row(d.get(old.id).f.build, 'K381-700').qty, row(d.get(old.id).f.build, 'K381-700').at.length], [6, 2]);
  // a number you typed in yourself survives Replace
  const mine = d.put('truck', null, { build: [{ pn: 'MY-1234', desc: 'Horn', qty: 1, group: 'Added by you' }] }); X.fileEcat(mine.id, sure, true); assert.ok(row(d.get(mine.id).f.build, 'MY-1234')); for (const x of [t, old, mine]) d.del(x.id);
  const many = Array.from({ length: 60 }, (_, i) => ({ pn: 'K100-' + i, desc: 'BRACKET', qty: 1, sys: 'FRAME', group: 'G', sec: '3A10-100-A01' })), f = d.put('truck', null, {}); X.fileEcat(f.id, many, true); assert.equal(E('ecatUnsorted')(d.get(f.id)), 0, 'a fresh list is not called old'); d.del(f.id); ok('saved with its sections, the same however often it is read'); }
{ const m = M(a); assert.deepEqual(on(m, 'fshk'), [['K381-700', 2, 'ecat', '']]); assert.deepEqual(on(m, 'shock'), [['K381-700', 4, 'ecat', '']]); assert.deepEqual(on(m, 'fdrm').map((r) => r[0]), ['Z11-1000']); assert.deepEqual(on(m, 'drum').map((r) => r[0]), ['Z11-2000']);
  assert.deepEqual(on(m, 'dry').map((r) => r[0]), ['R955']); assert.equal(m.of.get('dry')[0].how, 'section'); assert.deepEqual(on(m, 'lamp').map((r) => [r[0], r[3]]).sort(), [['P54-1', 'left'], ['P54-2', 'right']]);
  assert.ok(m.loose.some((r) => r.pn === 'K077-1'), 'a plain VALVE is not guessed at'); assert.equal(E('xrSide')('BOLT, LH THREAD'), ''); assert.equal(E('xrSide')('ELBOW, RIGHT ANGLE'), ''); assert.equal(E('xrSide')('BRACKET LH/RH'), '');
  // nothing is lost: each number is on a part or in the list of what is not drawn
  for (const x of d.get(a.id).f.build) { const k = X.__eval('normPn')(x.pn); assert.ok([...m.of.values()].flat().concat(m.loose).some((r) => r.k === k), x.pn + ' is nowhere'); } assert.deepEqual(E('xrMaybe')(E('XL()').by.gov, { loose: [{ k: 'a', desc: 'VALVE, D2 GOVERNOR STYLE', src: 'ecat', area: 'air', group: '' }, { k: 'b', desc: 'BRACKET, HOOD', src: 'ecat', area: 'cab', group: '' }] }).map((r) => r.k), ['a']); ok('front and rear, left and right, and short names land where their section says'); }
// a truck like it: gaps are filled and marked, its own numbers are left alone
const c = d.put('truck', null, { make: 'Kenworth', model: 'T680' });
{ assert.equal(on(M(c), 'dry')[0][2], 'likely'); X.fileEcat(c.id, [{ pn: 'ZZ-1000', desc: 'AIR DRYER ASSY', qty: 1, sys: 'AIR SYSTEM', group: 'AIR SUPPLY', sec: '3G10-100-A01' }]); const m = M(c); assert.deepEqual(on(m, 'dry').map((r) => [r[0], r[2]]), [['ZZ-1000', 'ecat']]); assert.equal(on(m, 'bag')[0][2], 'likely'); assert.ok(m.thin); ok('one looked-up part no longer hides what trucks like it carry'); }
// with a full list, only what most trucks like it have, and never mixed in with its own
{ const full = Array.from({ length: 60 }, (_, i) => ({ pn: 'K100-' + i, desc: 'BRACKET', qty: 1, sys: 'FRAME', group: 'G', sec: '3A10-100-A01' })), t = d.put('truck', null, { make: 'Kenworth', model: 'T680' }); X.fileEcat(t.id, full, true); const m = M(t); assert.ok(!m.thin); assert.ok(!m.loose.some((r) => r.src === 'likely')); assert.ok(!m.rows.has('ZZ1000') && !m.rows.has('K0771')); assert.ok(on(m, "bag").every((r) => r[2] === "likely")); d.del(t.id); ok('a full list is only filled in where most trucks like it agree'); }
// put right once, right everywhere
{ const o = d.put('truck', null, { make: 'Peterbilt', model: '579' }); X.fileEcat(o.id, sure, true); assert.ok(E('xrMaybe')(E('XL()').by.gov, M(o)).every((r) => r.src === 'ecat'));
  d.put('truck', a.id, { xrFix: { K0771: 'gov' } }); assert.deepEqual(on(M(o), 'gov').map((r) => r[0]), ['K077-1']); assert.equal(M(o).of.get('gov')[0].how, 'learned');
  d.put('truck', o.id, { xrFix: { K0771: '-gov' } }); assert.deepEqual(on(M(o), 'gov'), [], 'the truck itself has the last word'); d.put('truck', a.id, { xrFix: { K381700: '-shock' } }); d.put('truck', o.id, { xrFix: {} }); assert.deepEqual([on(M(o), 'shock').length, on(M(o), 'fshk').length], [0, 1]);
  d.put('truck', a.id, { xrFix: { K381700: '-' } }); assert.equal(on(M(a), 'fshk').length, 0, 'a mark from an older build still counts'); ok('a number put right on one truck is right on the others'); }
console.log('all passed');
