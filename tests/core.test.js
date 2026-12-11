const assert = require('assert'); const X = require('./load')();
const { Store, MemDisk, Sync, MemTransport, Clock } = X;
let n = 0; const ok = (name) => console.log('  ok ' + (++n) + ' ' + name);
const view = (s) => JSON.stringify([...s.recs.values()].map((r) => [r.id, r.t, Object.entries(r.f).sort(), Object.entries(r.m).sort()]).sort());
async function dev(name, files) { const d = new MemDisk(), s = new Store(name, d); await s.load(); const t = new MemTransport(files), y = new Sync(s, t, d); await y.init(); return { s, y, t, d }; }
const tick = () => new Promise((r) => setTimeout(r, 2));
(async () => {
  // 1 different fields of one record, edited on two devices, both survive
  let files = new Map(), A = await dev('pc', files), B = await dev('phone', files);
  const c = A.s.put('company', null, { name: 'Hartke', phone: '1' }); await A.y.run(); await B.y.run();
  assert.equal(B.s.get(c.id).f.name, 'Hartke');
  A.s.put('company', c.id, { phone: '260-555' }); B.s.put('company', c.id, { city: 'Fremont' });
  await A.y.run(); await B.y.run(); await A.y.run();
  assert.equal(A.s.get(c.id).f.city, 'Fremont'); assert.equal(B.s.get(c.id).f.phone, '260-555'); assert.equal(view(A.s), view(B.s)); ok('edits to different fields both kept');
  // 2 same field: the later edit wins everywhere
  A.s.put('company', c.id, { phone: 'old' }); await tick(); B.s.put('company', c.id, { phone: 'new' });
  await B.y.run(); await A.y.run(); await B.y.run();
  assert.equal(A.s.get(c.id).f.phone, 'new'); assert.equal(view(A.s), view(B.s)); ok('same field: later edit wins on both');
  // 3 delete on one, edit on the other afterwards brings it back; delete last keeps it deleted
  A.s.del(c.id); await tick(); B.s.put('company', c.id, { notes: 'still here' }); await A.y.run(); await B.y.run(); await A.y.run();
  assert.ok(A.s.get(c.id) && B.s.get(c.id)); B.s.del(c.id); await B.y.run(); await A.y.run(); assert.equal(A.s.get(c.id), null); ok('delete and edit merge the same way on both');
  // 4 connection drops in the middle of an upload: nothing lost, nothing doubled
  const p = A.s.put('part', null, { pn: 'K093-1215' });
  let calls = 0; A.t.put = async function (path, data) { if (++calls === 1) { this.files.set(path, JSON.stringify(data)); throw new Error('Failed to fetch'); } this.files.set(path, JSON.stringify(data)); };
  let r = await A.y.run(); assert.equal(r.ok, false); assert.equal(A.s.pending(), 1); assert.match(r.error, /No connection/);
  r = await A.y.run(); assert.equal(r.ok, true); assert.equal(A.s.pending(), 0); await B.y.run();
  assert.equal(B.s.all('part').length, 1); assert.equal(B.s.get(p.id).f.pn, 'K093-1215'); ok('dropped connection mid-upload is safe to retry');
  // 5 restart: outbox and sync position survive
  B.s.put('note', null, { text: 'written offline' }); await B.s.flush();
  const s2 = new Store('phone', B.d); await s2.load(); assert.equal(s2.pending(), 1);
  const y2 = new Sync(s2, new MemTransport(files), B.d); await y2.init(); r = await y2.run(); assert.equal(r.sent, 1); assert.equal(r.got, 0); await A.y.run();
  assert.equal(A.s.all('note').length, 1); ok('changes made offline upload after a restart');
  // 6 fuzz: three devices, random edits, random sync order, must all end identical
  for (let round = 0; round < 25; round++) {
    files = new Map(); const D = [await dev('a', files), await dev('b', files), await dev('c', files)]; const ids = [];
    let seed = round * 7919 + 1; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    for (let i = 0; i < 120; i++) {
      const d = D[Math.floor(rnd() * 3)], x = rnd();
      if (x < 0.25 || !ids.length) ids.push(d.s.put('company', null, { name: 'c' + i }).id);
      else if (x < 0.7) { const id = ids[Math.floor(rnd() * ids.length)]; if (d.s.raw(id)) d.s.put('company', id, { [['name', 'phone', 'city'][Math.floor(rnd() * 3)]]: 'v' + i }); }
      else if (x < 0.8) { const id = ids[Math.floor(rnd() * ids.length)]; if (d.s.raw(id)) d.s.del(id); }
      else await d.y.run();
      if (i % 9 === 0) await tick();
    }
    for (let k = 0; k < 2; k++) for (const d of D) await d.y.run();
    assert.equal(view(D[0].s), view(D[1].s)); assert.equal(view(D[1].s), view(D[2].s));
    for (const d of D) assert.equal(d.s.pending(), 0);
  }
  ok('25 random three-device runs all end identical');
  // 7 many syncs fold into a full copy; a brand-new device still gets everything
  files = new Map(); A = await dev('pc', files);
  for (let i = 0; i < 610; i++) { A.s.put('part', null, { pn: 'PN' + i }); await A.y.run(); }
  assert.ok(files.size < 15, 'folded, files=' + files.size);
  // and it does not fold again straight after: the next changes are small files on top of the full copy
  { const after = files.size; for (let i = 610; i < 630; i++) { A.s.put('part', null, { pn: 'PN' + i }); await A.y.run(); } assert.equal(files.size, after + 20, 'no second fold'); }
  const N = await dev('newphone', files); await N.y.run(); assert.equal(N.s.all('part').length, 630);
  // on mobile data the full copy waits: the same pile of small files is left alone
  { const f3 = new Map(), M = await dev('onmobile', f3); M.y.metered = () => true; for (let i = 0; i < 610; i++) { M.s.put('part', null, { pn: 'M' + i }); await M.y.run(); } assert.ok(f3.size >= 610, 'not folded on mobile data, files=' + f3.size); }
  // a file the other device folded away between the list and the read is skipped, not a failed sync
  { const f2 = new Map(files), L = await dev('racer', f2), realGet = L.y.t.get.bind(L.y.t); let dropped = 0; L.y.t.get = async (p) => { if (!dropped) { dropped = 1; const e = new Error('GitHub 404: Not Found'); e.status = 404; throw e; } return realGet(p); }; const r = await L.y.run(); assert.equal(r.ok, true, 'a vanished file does not fail the sync: ' + r.error); assert.equal(dropped, 1); }
  B = await dev('late', files); await B.y.run(); assert.equal(view(B.s), view(N.s)); ok('tidy-up keeps everything for a new device');
  // 8 import from the old app, twice, with a local edit in between
  const s = new Store('pc', new MemDisk()); X.setDB(s);
  const page = (id, title, props, edited) => ({ id, title, raw: { id, last_edited_time: edited, properties: Object.assign({ Name: { type: 'title', title: [{ plain_text: title }] } }, props) } });
  const co = page('aaaa-1111', 'Damiron', { Address: { type: 'rich_text', rich_text: [{ plain_text: '401 S Main St' }] }, City: { type: 'select', select: { name: 'Fremont' } }, Phone: { type: 'phone_number', phone_number: '260-555-0100' }, Territory: { type: 'select', select: { name: 'North' } } }, '2026-11-01T10:00:00.000Z');
  const inv = page('bbbb-2222', 'P718400', { Issued: { type: 'date', date: { start: '2026-11-14' } }, Total: { type: 'number', number: 500 }, Company: { type: 'relation', relation: [{ id: 'aaaa-1111' }] } }, '2026-11-14T10:00:00.000Z');
  const line = page('cccc-3333', 'Air dryer', { 'Part Number': { type: 'rich_text', rich_text: [{ plain_text: 'K093-1215' }] }, Qty: { type: 'number', number: 2 }, 'Unit Price': { type: 'number', number: 64.5 }, Invoice: { type: 'relation', relation: [{ id: 'bbbb-2222' }] } }, '2026-11-14T10:00:00.000Z');
  const act = page('dddd-4444', 'Visit — Damiron', { 'Follow-up Date': { type: 'date', date: { start: '2026-11-20T09:00:00.000-05:00' } }, Done: { type: 'checkbox', checkbox: false }, Company: { type: 'relation', relation: [{ id: 'aaaa-1111' }] } }, '2026-11-14T10:00:00.000Z');
  const meta = { entries: { deliveries: { v: JSON.stringify([{ id: 's1', driver: 'Pedro', customer: 'aaaa-1111', customerName: 'Damiron', date: '2026-11-16', note: 'dock 4', delivered: true }]), ts: 5 }, logins: { v: JSON.stringify([{ id: 'l1', name: 'Paccar portal', username: 'p', password: 'x' }]), ts: 5 } } };
  const filesIn = [{ name: 'Companies.json', text: JSON.stringify({ title: 'Companies', pages: [co] }) }, { name: 'Invoices.json', text: JSON.stringify({ title: 'Invoices', pages: [inv] }) }, { name: 'lines.json', text: JSON.stringify({ title: 'Invoice Line Items', pages: [line] }) }, { name: 'act.json', text: JSON.stringify({ title: 'Activities', pages: [act] }) }, { name: 'deals.json', text: JSON.stringify({ title: '🏷️ Competitor Deals', pages: [page('eeee', 'FleetPride flyer', {}, '2026-11-01T10:00:00.000Z')] }) }, { name: 'linkmeta.json', text: JSON.stringify(meta) }, { name: 'junk.json', text: '{oops' }];
  let rep = X.importFiles(filesIn);
  assert.deepEqual(rep.map((x) => x.kind || x.error || x.what), ['company', 'invoice', 'line', 'activity', 'misc', 'Stops, notes and logins', 'Not a data file this app can read']);
  const C = s.get('aaaa1111'); assert.equal(C.f.name, 'Damiron'); assert.equal(C.f.city, 'Fremont'); assert.equal(C.f.x.Territory, 'North');
  assert.equal(s.get('bbbb2222').f.company, 'aaaa1111'); assert.equal(s.get('bbbb2222').f.total, 500); assert.equal(s.get('dddd4444').f.followUp, '2026-11-20');
  assert.equal(X.lastPrice('k0931215', 'aaaa1111').mine.price, 64.5); assert.equal(X.stopsOn('2026-11-16')[0].f.status, 'done'); assert.equal(s.all('login').length, 1);
  assert.equal(s.pending(), s.recs.size, 'everything imported is lined up to upload');
  // the import was done on the PC only: the phone gets all of it through sync, and its sample records go away
  { const files2 = new Map(), d = s.disk, pcSync = new Sync(s, new MemTransport(files2), d); await pcSync.init(); let r1 = await pcSync.run(); assert.equal(r1.ok, true); assert.equal(s.pending(), 0);
    const ph = new Store('phone', new MemDisk()); X.setDB(ph); X.loadDemo(); assert.equal(ph.all('company').length, 15);
    const phSync = new Sync(ph, new MemTransport(files2), ph.disk); await phSync.init(); r1 = await phSync.run(); X.tidyDemo();
    assert.deepEqual(ph.all('company').map((c) => c.f.name), ['Damiron']); assert.equal(ph.get('bbbb2222').f.total, 500); assert.equal(ph.all('login').length, 1); assert.equal(ph.all('part').length, 0);
    assert.ok(![...files2.values()].some((f) => f.includes('demo-')), 'sample records never leave the device');
    X.setDB(s); }
  // a device that already held records before sync was turned on (or before this fix) sends them all on its next sync
  { const old = new Store('pc2', new MemDisk()); for (let i = 0; i < 30; i++) old.merge({ id: 'r' + i, t: 'part', f: { pn: 'P' + i }, m: { pn: Clock.at(5, 'notion') } }); assert.equal(old.pending(), 0);
    const f3 = new Map(), y = new Sync(old, new MemTransport(f3), old.disk); await y.init(); const r2 = await y.run(); assert.equal(r2.sent, 30);
    const r3 = await y.run(); assert.equal(r3.sent, 0);
    const other = await dev('ph2', f3); await other.y.run(); assert.equal(other.s.all('part').length, 30); }
  s.put('company', 'aaaa1111', { phone: '260-555-9999' }); const before = s.recs.size; rep = X.importFiles(filesIn);
  assert.equal(s.recs.size, before); assert.equal(s.get('aaaa1111').f.phone, '260-555-9999'); ok('old data imports, re-import makes no duplicates and keeps local edits');
  // 9 route order beats the order stops were typed in
  const pts = [[41.72, -84.93], [41.35, -85.05], [41.67, -85.04], [41.93, -85.0], [41.63, -85.02], [41.51, -84.31], [41.67, -84.33]].map(([lat, lng]) => ({ lat, lng })), home = { lat: 41.7306, lng: -84.9327 };
  const o = X.bestOrder(pts, home, home), naive = X.pathMiles([home, ...pts, home]), best = X.pathMiles([home, ...o.map((i) => pts[i]), home]);
  assert.equal(new Set(o).size, pts.length); assert.ok(best < naive * 0.8, best + ' vs ' + naive); ok('route order: ' + Math.round(naive) + ' mi typed order -> ' + Math.round(best) + ' mi');
  // 10 sample data, the needs-you list, moving a stop, search, clearing samples
  const d2 = new Store('pc', new MemDisk()); X.setDB(d2); X.loadDemo();
  assert.ok(d2.all('company').length === 15 && d2.all('invoice').length > 80 && d2.pending() === 0);
  const needs = X.needsYou(); assert.ok(needs.length >= 5); assert.ok(needs[0].pri >= needs[needs.length - 1].pri); assert.ok(needs.some((x) => x.kind === 'winback') && needs.some((x) => x.kind === 'follow'));
  const day = X.stopsOn(X.today()); X.moveStop(X.today(), day[4].id, 2); assert.equal(X.stopsOn(X.today())[2].id, day[4].id); assert.equal(d2.pending(), 0, 'sample records are never queued');
  assert.equal(X.searchAll('k093 1215')[0].f.pn, 'K093-1215'); assert.equal(X.searchAll('lakeland')[0].f.name, 'Lakeland Aggregates'); assert.equal(X.followSuper('4720').f.pn, '4720Q');
  const res = X.optimizeDay(X.today()); assert.equal(res.missing, 0);
  // merge a duplicate customer: its invoices and logs move, missing fields fill in, the copy goes away
  const keepId = d2.all('company').find((c) => c.f.name === 'Hartke Hauling').id, invBefore = (d2.by('invoice', 'company').get(keepId) || []).length;
  const dup = d2.put('company', null, { name: 'Hartke Hauling Inc', email: 'parts@hartke.example' }); d2.put('invoice', null, { number: 'X1', company: dup.id, date: X.today(), total: 10 }); d2.put('activity', null, { company: dup.id, text: 'call', date: X.today() });
  assert.ok(X.dupGroups().some((g) => g.list.length === 2 && g.why === 'same name')); X.mergeCompanies(keepId, dup.id);
  assert.equal(d2.get(dup.id), null); assert.equal(d2.by('invoice', 'company').get(keepId).length, invBefore + 1); assert.equal(d2.get(keepId).f.email, 'parts@hartke.example'); assert.equal(X.dupGroups().length, 0);
  assert.match(X.csvOf('company').split('\n')[0], /^name,type,address/); assert.equal(X.csvOf('invoice').split('\n').length, d2.all('invoice').length + 1); ok('merge duplicates, export');
  X.clearDemo(); assert.equal(d2.all('company').length, 0); ok('sample data, needs-you list, stops, search');
  console.log('all ' + n + ' passed');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
// ---- scanning and photos (appended) ----
(async () => {
  const assert = require('assert'); const { Store, MemDisk, Sync, MemTransport } = X;
  await new Promise((r) => setTimeout(r, 1500));
  const db = new Store('pc', new MemDisk()); X.setDB(db); X.loadDemo();
  const m = (codes, text) => X.scanMatches(codes, text).hits.map((h) => (h.r.f.pn || h.r.f.vin || h.r.f.number) + ':' + h.how);
  assert.deepEqual(m(['K093-1215'], ''), ['K093-1215:barcode']);
  assert.deepEqual(m([], 'PACCAR\nPART NO. Q21-1077-3-103 QTY 1'), ['Q21-1077-3-103:label']);
  assert.deepEqual(m([], 'P/N  K093 1215  MADE IN USA'), ['K093-1215:label'], 'a number the label printed in two pieces');
  assert.deepEqual(m([], 'VIN 1XKYD49X5NJ481207 GVWR 52000'), ['1XKYD49X5NJ481207:VIN']);
  assert.deepEqual(m(['481207'], ''), ['1XKYD49X5NJ481207:end of VIN']);
  assert.deepEqual(m([], 'MADE IN USA 2024 LOT 7'), []); assert.deepEqual(X.scanMatches(['012345678905'], '').unknown, ['012345678905']);
  console.log('  ok scan: barcode, label text, split number, VIN, end of VIN, and no false hits');
  // uploads are cut by size, and a full-size photo travels as its own file, fetched only when asked for
  const big = Array.from({ length: 40 }, (_, i) => ({ id: 'p' + i, t: 'photo', f: { thumb: 'x'.repeat(60000) }, m: { thumb: 'a' } }));
  const ch = X.syncChunks(big); assert.ok(ch.length >= 4 && ch.every((c) => JSON.stringify(c).length < 800000)); assert.equal(ch.reduce((s, c) => s + c.length, 0), 40);
  const files = new Map(), A = new Store('a', new MemDisk()), ya = new Sync(A, new MemTransport(files), A.disk); await ya.init();
  const ph = A.put('photo', null, { owner: 'part1', thumb: 'tiny' }); await A.disk.blobPut(ph.id, 'FULL-PICTURE'); await ya.queueBlob(ph.id); const r = await ya.run(); assert.equal(r.ok, true); assert.equal(ya.blobOut.length, 0);
  assert.ok(files.has('photos/' + ph.id + '.json'));
  const B = new Store('b', new MemDisk()), yb = new Sync(B, new MemTransport(files), B.disk); await yb.init(); await yb.run();
  assert.equal(B.get(ph.id).f.thumb, 'tiny'); assert.equal(await B.disk.blobGet(ph.id), null); assert.equal(await yb.fetchBlob(ph.id), 'FULL-PICTURE'); assert.equal(await yb.fetchBlob('nope'), null);
  // a picture the app found on the web is not uploaded, nor one whose record is deleted; a photo that fails to go up does not fail the sync or hold the records back
  { const web = A.put('photo', null, { owner: 'part2', thumb: 't', auto: true, src: 'https://shop.example/a.jpg' }), dead = A.put('photo', null, { owner: 'part3', thumb: 't' }), mine = A.put('photo', null, { owner: 'part4', thumb: 't' }); A.del(dead.id);
    for (const p of [web, dead, mine]) { await A.disk.blobPut(p.id, 'FULL'); await ya.queueBlob(p.id); } const realMany = ya.t.putMany.bind(ya.t), realPut = ya.t.put.bind(ya.t); let fail = true;
    ya.t.put = async (path, data) => { if (fail && /^photos\//.test(path)) throw new Error('Failed to fetch'); return realPut(path, data); }; ya.t.putMany = async (fs) => { if (fail && fs.some((f) => /^photos\//.test(f.path))) throw new Error('Failed to fetch'); return realMany(fs); };
    const t0 = Date.now(), r1 = await ya.run(); assert.equal(r1.ok, true, 'the records went, so it is a sync'); assert.ok(ya.lastOk >= t0); assert.match(ya.photoErr, /No connection/); assert.deepEqual(ya.blobOut, [mine.id], 'only your own photo is still waiting');
    fail = false; await ya.run(); assert.equal(ya.blobOut.length, 0); assert.equal(ya.photoErr, ''); assert.ok(files.has('photos/' + mine.id + '.json')); assert.ok(!files.has('photos/' + web.id + '.json') && !files.has('photos/' + dead.id + '.json')); }
  console.log('  ok photos: thumbnail syncs with the record, the full picture is uploaded once and fetched on demand');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
// ---- smart links (appended) ----
(async () => {
  const assert = require('assert'); const { Store, MemDisk } = X;
  await new Promise((r) => setTimeout(r, 3000));
  const db = new Store('pc', new MemDisk()); X.setDB(db); X.loadDemo();
  const id = (name) => db.all('company').find((c) => c.f.name === name).id, part = (pn) => db.all('part').find((p) => p.f.pn === pn).id;
  const m = (text) => X.findMentions(text).map((h) => h.t + ':' + text.slice(h.start, h.end) + (h.weak ? '?' : ''));
  assert.deepEqual(m('Called Lakeland Aggregates about 3030Q and the K093-1215 dryer.'), ['company:Lakeland Aggregates', 'part:3030Q', 'part:K093-1215']);
  assert.deepEqual(m('tri-state reefer service wants k093 1215, see P718400'), ['company:tri-state reefer service', 'part:k093 1215', 'invoice:P718400']);
  assert.deepEqual(m('VIN 1XKYD49X5NJ481207 came in. Ask Sturgis about it.'), ['truck:1XKYD49X5NJ481207', 'company:Sturgis?']);
  assert.deepEqual(m('The truck service call was for the new part, unit 7 on order 2024.'), [], 'everyday words and bare numbers are not links');
  assert.equal(X.findMentions('Hartke Hauling')[0].id, id('Hartke Hauling'));
  // a log with no customer that names exactly one gets filed there; one that names two, or only a first word, does not
  const a1 = db.put('activity', null, { type: 'Call', text: 'Dekalb Grain Transport asked for DEF filters', date: X.today() });
  const a2 = db.put('activity', null, { type: 'Call', text: 'Hartke Hauling and Lakeland Aggregates both want drums', date: X.today() });
  const a3 = db.put('note', null, { text: 'Ask Sturgis about the tank job' });
  assert.equal(X.autoLink(), 1); assert.equal(db.get(a1.id).f.company, id('Dekalb Grain Transport')); assert.equal(db.get(a1.id).f.autoCo, true); assert.ok(!db.get(a2.id).f.company); assert.ok(!db.get(a3.id).f.company);
  assert.equal(X.autoLink(), 0, 'running it again changes nothing'); assert.equal(X.autoLinked().length, 1);
  X.undoAutoLink(a1.id); assert.equal(db.get(a1.id).f.company, ''); assert.equal(X.autoLink(), 0, 'an undone link is not made again');
  // an invoice whose PO names a unit number of that customer's truck links to the truck
  const hartke = id('Hartke Hauling'), inv = db.put('invoice', null, { number: 'KP900001', company: hartke, date: X.today(), total: 50, po: 'UNIT 114 brakes' });
  const inv2 = db.put('invoice', null, { number: 'KP900002', company: hartke, date: X.today(), total: 50, po: 'shop stock' });
  assert.equal(X.autoLink(), 1); assert.equal(db.get(db.get(inv.id).f.truck).f.unit, '114'); assert.ok(!db.get(inv2.id).f.truck);
  // "mentioned in": the part page learns about the note that names it
  const n = db.put('note', null, { text: 'Check stock on K093-1215 before Friday' });
  assert.ok((X.mentionIndex().get(part('K093-1215')) || []).some((r) => r.id === n.id)); assert.ok((X.mentionIndex().get(id('Hartke Hauling')) || []).some((r) => r.id === a2.id));
  const bw = X.boughtWith('3030Q'); assert.ok(bw.length >= 1 && bw[0].n >= 2 && bw.every((b) => b.k !== '3030Q'));
  console.log('  ok smart links: names, part numbers, invoices and VINs found; safe auto-filing with undo; mentioned-in; bought-with');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
// ---------- flow: reminders from text, parts due for a customer, jump to an invoice, dateless logs ----------
{
  const R = (t) => X.remindFromText(t, '2026-12-07');            // a Monday
  assert.equal(R('Talked to Dan, call back Thursday about drums'), '2026-12-10'); assert.equal(R('Follow up tomorrow'), '2026-12-08'); assert.equal(R('check back in 2 weeks'), '2026-12-21');
  assert.equal(R('Call him back next week'), '2026-12-14'); assert.equal(R('follow-up on 12/15'), '2026-12-15'); assert.equal(R('remind me Jan 5'), '2027-01-05'); assert.equal(R('call back Monday'), '2026-12-14');
  assert.equal(R('circle back the 20th'), '2026-12-20'); assert.equal(R('stop by end of the week'), '2026-12-11'); assert.equal(R('follow up next Tuesday'), '2026-12-15');
  assert.equal(R('He ordered drums on Thursday'), ''); assert.equal(R('Delivered 2 pallets, will see Friday'), ''); assert.equal(R('call back sometime'), ''); assert.equal(R(''), '');
  ok('reminders from text: a date only when the note asks for a follow-up');
  const d = new X.Store('flow', new X.MemDisk()); X.setDB(d); const co = d.put('company', null, { name: 'Rhythm Hauling' }), part = d.put('part', null, { pn: 'RH-100', desc: 'Filter' });
  const t0 = X.today(); [-100, -70, -40].forEach((n, i) => { const inv = d.put('invoice', null, { number: 'RH' + (5000 + i), company: co.id, date: X.shiftDate(t0, n), total: 40 }); d.put('line', null, { invoice: inv.id, company: co.id, pn: 'RH-100', desc: 'Filter', qty: 2, price: 20, date: X.shiftDate(t0, n) }); });
  const one = d.put('invoice', null, { number: 'RH6000', company: co.id, date: X.shiftDate(t0, -5), total: 9 }); d.put('line', null, { invoice: one.id, company: co.id, pn: 'RH-ONCE', desc: 'One-off', qty: 1, price: 9, date: X.shiftDate(t0, -5) });
  const due = X.partsDue(co.id); assert.deepEqual(due.map((x) => [x.pn, x.qty, x.price]), [['RH-100', 2, 20]]); assert.match(due[0].why, /every 30 days/);
  assert.deepEqual(X.visitSuggest(d.get(co.id)).due.map((x) => x.pn), ['RH-100']);
  assert.equal(X.exactInvoice('rh6000').id, one.id); assert.equal(X.exactInvoice('invoice RH6000').id, one.id); assert.equal(X.exactInvoice('RH60'), null);
  assert.ok(JSON.stringify(X.scanMatches(['RH6000'], '')).includes(one.id));
  const a = d.put('activity', null, { type: 'Call', text: 'no date on this one' }); assert.equal(X.datelessLogs(), 1); assert.equal(d.get(a.id).f.date, X.today()); assert.equal(d.get(a.id).f.done, false); assert.equal(X.datelessLogs(), 0);
  ok('visit brief: parts bought on a rhythm come due; an exact invoice number is found by typing or scanning; undated logs get their day');
  // an invoice with the quoted parts closes the quote; one for other parts, or dated before the quote, does not
  const q1 = d.put('quote', null, { company: co.id, date: X.shiftDate(t0, -10), status: 'Open', total: 9, lines: [{ pn: 'RH-ONCE', qty: 1, price: 9 }] }), q2 = d.put('quote', null, { company: co.id, date: X.shiftDate(t0, -10), status: 'Open', total: 50, lines: [{ pn: 'ZZ-NEVER', qty: 1, price: 50 }] }), q3 = d.put('quote', null, { company: co.id, date: X.shiftDate(t0, -2), status: 'Open', total: 9, lines: [{ pn: 'RH-ONCE', qty: 1, price: 9 }] });
  assert.equal(X.autoWin(), 1); assert.deepEqual([d.get(q1.id).f.status, d.get(q1.id).f.wonInvoice, d.get(q2.id).f.status, d.get(q3.id).f.status], ['Won', one.id, 'Open', 'Open']); assert.equal(X.autoWin(), 0);
  d.put('quote', q1.id, { status: 'Open', wonInvoice: '', autoWon: false, noAuto: true }); assert.equal(X.autoWin(), 0);          // reopened by hand: left alone
  // a typed core charge becomes a core to chase, once
  d.put('line', null, { invoice: one.id, company: co.id, pn: 'RH-100#', desc: 'CORE CHARGE', qty: 1, price: 35, total: 35, date: X.shiftDate(t0, -5) }); assert.equal(X.autoCores(), 1); assert.equal(X.autoCores(), 0); assert.deepEqual(X.coresOwed(co.id).map((c) => [c.f.pn, c.f.amount]), [['RH-100', 35]]);
  assert.deepEqual(X.buyersOf('RH-100').map((e) => [e.id, e.n, e.qty, e.price]), [[co.id, 3, 6, 20]]);
  ok('invoices feed the rest: the matching quote closes as won, a core charge becomes a core, and a part knows who buys it');
  // polish: a slipped key still finds it; a shop that never answers is dropped until it does; a dismissed due part stays dismissed
  assert.ok(X.near('rhythm', 'rhytm') && X.near('rhythm', 'rhyhtm') && X.near('hauling', 'haulimg') && !X.near('hauling', 'holding') && !X.near('cat', 'car'));
  assert.equal(X.searchAll('rhytm', 5).length, 0); assert.deepEqual(X.fuzzySearch('rhytm haulng').map((r) => r.id), [co.id]); assert.deepEqual(X.fuzzySearch('zzzzzz'), []);
  for (let n = 0; n < 4; n++) X.shopSeen('Stonewall', 'blocked'); assert.equal(X.shopDead('Stonewall'), true); X.shopSeen('Stonewall', 'not listed'); assert.equal(X.shopDead('Stonewall'), false); X.shopSeen('Sometimes', 'found'); for (let n = 0; n < 9; n++) X.shopSeen('Sometimes', 'blocked'); assert.equal(X.shopDead('Sometimes'), false);
  const tk = d.put('truck', null, { company: co.id, make: 'Kenworth', model: 'T680', dueSkip: { RH100: 'never', RHONCE: X.shiftDate(t0, -1) } }); assert.equal(X.dueSkipped(d.get(tk.id), 'RH-100'), true); assert.equal(X.dueSkipped(d.get(tk.id), 'RH-ONCE'), false);
  d.put('part', part.id, { desc: 'From a shop', brand: 'Acme', webFilled: ['desc', 'brand'] }); assert.deepEqual(X.webFilledParts().map((p) => p.id), [part.id]); X.webClear(part.id); assert.deepEqual([d.get(part.id).f.desc, d.get(part.id).f.brand, d.get(part.id).f.noAutoPhoto], ['', '', true]); assert.equal(X.webFilledParts().length, 0);
  ok('polish: close-match search, shops that never answer are skipped, dismissed due parts, clearing what the web filled in');
}
// ---------- first sync: many files go up in one commit, downloads run side by side, and both fall back safely ----------
const blockA = (async () => {
  const shared = new Map(), a = new X.Store('pcA', new X.MemDisk()); for (let i = 0; i < 9000; i++) a.put('part', null, { pn: 'BULK-' + i, desc: 'x'.repeat(40) });
  const ta = new X.MemTransport(shared), sa = new X.Sync(a, ta, a.disk); await sa.init(); const r1 = await sa.run(); assert.equal(r1.ok, true); assert.ok(shared.size >= 6, 'the first sync is split into several files'); assert.ok(ta.many >= 1 && ta.many < shared.size, 'they went up in groups, not one by one');
  const b = new X.Store('phoneB', new X.MemDisk()), tb = new X.MemTransport(shared); let live = 0, peak = 0; const get = tb.get.bind(tb); tb.get = async (p) => { live++; peak = Math.max(peak, live); await new Promise((r) => setTimeout(r, 2)); try { return await get(p); } finally { live--; } };
  const sb = new X.Sync(b, tb, b.disk); await sb.init(); const r2 = await sb.run(); assert.equal(r2.ok, true); assert.equal(b.all('part').length, 9000); assert.ok(peak >= 2 && peak <= 4, 'downloads ran side by side, at most four at once: ' + peak);
  // where grouped upload is not possible, files still go one at a time
  const shared2 = new Map(), c = new X.Store('pcC', new X.MemDisk()); for (let i = 0; i < 6000; i++) c.put('part', null, { pn: 'SOLO-' + i, desc: 'y'.repeat(40) }); const tc = new X.MemTransport(shared2); tc.noMany = true; const sc = new X.Sync(c, tc, c.disk); await sc.init(); assert.equal((await sc.run()).ok, true); assert.ok(shared2.size >= 4); assert.equal(c.pending(), 0);
  // the real transport: contents go up as blobs, then one tree, one commit, one move of the branch; a clash is retried on the new tip
  const calls = []; let clash = 1; const gh = new X.GitHubTransport('me/data', 'tok', async (url, o) => { const path = url.replace('https://api.github.com/repos/me/data', ''), m = (o && o.method) || 'GET'; calls.push(m + ' ' + path.split('?')[0]); const ok = (j) => ({ ok: true, status: 200, json: async () => j });
    if (path === '') return ok({ default_branch: 'main' }); if (path === '/git/blobs') return ok({ sha: 'b' + calls.length }); if (path === '/git/ref/heads/main') return ok({ object: { sha: 'c' + calls.length } }); if (path.startsWith('/git/commits/')) return ok({ tree: { sha: 't0' } }); if (path === '/git/trees') { const body = JSON.parse(o.body); assert.equal(body.base_tree, 't0'); assert.deepEqual(body.tree.map((e) => e.path), ['changes/x/000001.json', 'changes/x/000002.json', 'changes/x/000003.json']); return ok({ sha: 't1' }); }
    if (path === '/git/commits') return ok({ sha: 'c9' }); if (path === '/git/refs/heads/main') { if (clash-- > 0) return { ok: false, status: 422, json: async () => ({ message: 'not a fast forward' }) }; return ok({}); } return { ok: false, status: 404, json: async () => ({}) }; });
  await gh.putMany([1, 2, 3].map((n) => ({ path: 'changes/x/00000' + n + '.json', data: { v: 1, recs: [] } })));
  assert.equal(calls.filter((x) => x === 'POST /git/blobs').length, 3); assert.equal(calls.filter((x) => x === 'POST /git/trees').length, 2); assert.equal(calls.filter((x) => x === 'PATCH /git/refs/heads/main').length, 2); assert.equal(calls[calls.length - 1], 'PATCH /git/refs/heads/main');
  // a single file takes the same road, so the other device saving at the same moment (a 409 on the branch) is retried on the new tip and never reaches the one-call way that stops with "is at X but expected Y"
  { const c2 = []; let clash2 = 2; const g2 = new X.GitHubTransport('me/data', 'tok', async (url, o) => { const path = url.replace('https://api.github.com/repos/me/data', ''), m = (o && o.method) || 'GET'; c2.push(m + ' ' + path.split('?')[0] + (o && o.body && path === '/git/trees' ? ' ' + JSON.stringify(JSON.parse(o.body).tree.map((e) => [e.path, e.sha === null ? 'gone' : 'put'])) : '')); const ok2 = (j) => ({ ok: true, status: 200, json: async () => j });
      if (path === '') return ok2({ default_branch: 'main' }); if (path === '/git/blobs') return ok2({ sha: 'b1' }); if (path === '/git/ref/heads/main') return ok2({ object: { sha: 'c1' } }); if (path.startsWith('/git/commits/')) return ok2({ tree: { sha: 't0' } }); if (path === '/git/trees') return ok2({ sha: 't1' }); if (path === '/git/commits') return ok2({ sha: 'c9' });
      if (path === '/git/refs/heads/main') { if (clash2-- > 0) return { ok: false, status: 409, json: async () => ({ message: 'is at 9e9 but expected f5a' }) }; return ok2({}); } return { ok: false, status: 404, json: async () => ({}) }; });
    await g2.put('photos/p1.json', { data: 'x' }); assert.equal(c2.filter((x) => /^PUT \/contents/.test(x)).length, 0, 'the one-call way is not used'); assert.equal(c2.filter((x) => x === 'PATCH /git/refs/heads/main').length, 3, 'two clashes, then through');
    c2.length = 0; await g2.delMany([{ path: 'changes/x/000001.json', sha: 'a' }, { path: 'changes/x/000002.json', sha: 'b' }]); assert.equal(c2.filter((x) => x === 'PATCH /git/refs/heads/main').length, 1, 'old files go in one commit'); assert.ok(c2.some((x) => /"gone"\],\["changes\/x\/000002.json","gone"/.test(x)));
    assert.match(X.__eval('plainSyncError')(Object.assign(new Error('GitHub 409: is at 9e9 but expected f5a'), { status: 409 })), /other device was saving/); }
  // GitHub's "too many requests" comes back as a 403: that is a wait, not a wrong key. The sync says when it starts again and sends nothing until then.
  { let n3 = 0; const g3 = new X.GitHubTransport('me/data', 'tok', async () => { n3++; return { ok: false, status: 403, headers: { get: (k) => k === 'x-ratelimit-remaining' ? '0' : k === 'x-ratelimit-reset' ? String(Math.floor(Date.now() / 1000) + 1800) : '' }, json: async () => ({ message: 'API rate limit exceeded for user ID 1.' }) }; });
    const d3 = new X.Store('pcR', new X.MemDisk()); d3.put('note', null, { text: 'x' }); const s3 = new X.Sync(d3, g3, d3.disk); await s3.init(); const r3 = await s3.run();
    assert.equal(r3.ok, false); assert.match(r3.error, /slow down/); assert.doesNotMatch(r3.error, /key|token|repository|403/i); const before = n3; const r4 = await s3.run(); assert.equal(r4.ok, false); assert.equal(n3, before, 'no request is made while waiting'); assert.ok(s3.hold > Date.now() + 20 * 60000);
    const g4 = new X.GitHubTransport('me/data', 'tok', async () => ({ ok: false, status: 403, json: async () => ({ message: 'Resource not accessible by personal access token' }) })); let err = null; try { await g4.list(); } catch (e) { err = e; } assert.equal(err.status, 403); assert.match(X.__eval('plainSyncError')(err), /not allowed to write.*GitHub said: Resource not accessible/); }
  ok('first sync: grouped uploads, side-by-side downloads, one-by-one fallback, and the commit sequence with a retried clash');
})().catch((e) => { console.error(e); process.exit(1); });
{
}

// ---------- Notion: the text inside a page is read for knowledge lists, and a second import fills in what the first left empty ----------
const blockB = blockA.then(async () => {
  const d = new X.Store('nt', new X.MemDisk()); X.setDB(d);
  const rt = (t) => [{ plain_text: t }], page = (id, title, notes) => ({ id, last_edited_time: '2026-05-01T10:00:00.000Z', properties: Object.assign({ Name: { type: 'title', title: rt(title) } }, notes == null ? {} : { Notes: { type: 'rich_text', rich_text: rt(notes) } }) });
  const blocks = { k1: [{ id: 'b1', type: 'heading_2', heading_2: { rich_text: rt('Torque specs') } }, { id: 'b2', type: 'paragraph', paragraph: { rich_text: rt('Wheel nuts 450 to 500 ft lb.') } }, { id: 'b3', type: 'bulleted_list_item', has_children: true, bulleted_list_item: { rich_text: rt('Hub piloted') } }, { id: 'b5', type: 'to_do', to_do: { checked: true, rich_text: rt('Re-torque after 50 miles') } }, { id: 'b6', type: 'table', has_children: true, table: {} }],
    b3: [{ id: 'b4', type: 'bulleted_list_item', bulleted_list_item: { rich_text: rt('22 mm studs') } }], b6: [{ id: 'r1', type: 'table_row', table_row: { cells: [rt('Size'), rt('Torque')] } }, { id: 'r2', type: 'table_row', table_row: { cells: [rt('M22'), rt('475')] } }], k2: [] };
  let gets = 0, queried = [];
  const http = async (url, o) => { const path = url.replace('https://api.notion.com/v1/', ''); let m;
    if (path === 'search') return { status: 200, json: { results: [{ id: 'dbK', title: rt('Industry Knowledge') }, { id: 'dbC', title: rt('Companies') }] } };
    if ((m = /^databases\/(\w+)\/query/.exec(path))) { queried.push(m[1]); return { status: 200, json: { results: m[1] === 'dbK' ? [page('k1', 'Wheel torque'), page('k2', 'Empty page', 'Short note')] : [page('c1', 'Acme Hauling')] } }; }
    if ((m = /^blocks\/(\w+)\/children/.exec(path))) { assert.equal(o.method, 'GET'); gets++; return { status: 200, json: { results: blocks[m[1]] || [] } }; }
    return { status: 404, json: {} }; };
  // the first import, as it used to be: titles only
  X.importNotionDb('Industry Knowledge', [page('k1', 'Wheel torque'), page('k2', 'Empty page', 'Short note')]); const id1 = d.all('misc').find((r) => r.f.name === 'Wheel torque').id; assert.ok(!d.get(id1).f.notes);
  d.put('misc', d.all('misc').find((r) => r.f.name === 'Empty page').id, { notes: 'My own words' });
  const rep = await X.importFromNotion('tok', http, () => {}, { textOnly: true });
  assert.deepEqual(queried, ['dbK']); assert.equal(d.all('company').length, 0);                                    // the big lists are left alone
  assert.equal(d.get(id1).f.notes, '## Torque specs\nWheel nuts 450 to 500 ft lb.\n- Hub piloted\n  - 22 mm studs\n[x] Re-torque after 50 miles\nSize | Torque\nM22 | 475');
  assert.equal(d.all('misc').find((r) => r.f.name === 'Empty page').f.notes, 'My own words'); assert.equal(d.all('misc').length, 2); assert.match(rep[0].what, /1 with page text/);
  ok('Notion page text is read for knowledge lists; importing again fills in the text without doubling records or touching your edits');
}).catch((e) => { console.error(e); process.exit(1); });

// ---------- a stamp across an invoice, the short ways to bring knowledge in from Notion ----------
const blockC = blockB.then(async () => {
  assert.equal(X.unstamp('GASKET CCCC AAA SSSSS HH HH CC CC AA AA SS SS HH HH').trim(), 'GASKET');
  assert.equal(X.unstamp('CLAMP SS 4 IN'), 'CLAMP SS 4 IN'); assert.equal(X.unstamp('BATTERY AAA 4 PK'), 'BATTERY AAA 4 PK'); assert.equal(X.unstamp('A B C plan'), 'A B C plan');
  assert.equal(X.unstamp('GASKET\nCCCC AAA SSSSS\nSEAL').split('\n').length, 3);
  // a Notion export zip, built by hand: one stored file, one squeezed, one from another list
  const zlib = require('zlib'), enc = (s) => Buffer.from(s, 'utf8');
  const zip = (files) => { const parts = [], cd = []; let off = 0; for (const [name, text, squeeze] of files) { const raw = enc(text), data = squeeze ? zlib.deflateRawSync(raw) : raw, nm = enc(name), lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(squeeze ? 8 : 0, 8); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(raw.length, 22); lh.writeUInt16LE(nm.length, 26); parts.push(lh, nm, data);
      const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(squeeze ? 8 : 0, 10); ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(nm.length, 28); ch.writeUInt32LE(off, 42); cd.push(ch, nm); off += 30 + nm.length + data.length; }
    const c = Buffer.concat(cd), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(c.length, 12); end.writeUInt32LE(off, 16); const b = Buffer.concat([...parts, c, end]); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
  const hex = '0123456789abcdef0123456789abcdef';
  const inner = zip([['Export/Industry Knowledge/Wheel torque ' + hex + '.md', '# Wheel torque\n\nTags: wheels\n\nWheel nuts 450 to 500 ft lb.\n', true], ['Export/Industry Knowledge/Brake drums.md', '# Brake drums: what fits\n\nGunite 3600A is the common one.', false], ['Export/Companies/Acme ' + hex.split('').reverse().join('') + '.md', '# Acme Hauling', true], ['Export/Industry Knowledge 1.csv', 'Name', false]]);
  const files = await X.unzip(inner, 0); assert.equal(files.length, 4);
  const pages = X.exportPages(files); assert.deepEqual(pages.map((p) => p.name), ['Wheel torque', 'Brake drums: what fits']); assert.equal(pages[0].id, hex); assert.equal(pages[0].notes, 'Tags: wheels\n\nWheel nuts 450 to 500 ft lb.');
  const d = new X.Store('kn', new X.MemDisk()); X.setDB(d);
  d.merge({ id: hex, t: 'misc', f: { db: 'Industry Knowledge', name: 'Wheel torque' }, m: {} }, true);            // the title came over earlier, without its text
  const mine = d.put('misc', null, { db: 'Industry Knowledge', name: 'Brake drums: what fits', notes: 'My own words' });
  let plan = X.knowPlan(pages.concat([{ id: '', name: 'Fifth wheels', notes: 'Grease weekly.' }])); assert.deepEqual(plan.map((x) => x.what), ['fill', 'yours', 'new']);
  assert.equal(X.fileKnow(plan, false), 2); assert.equal(d.get(hex).f.notes, 'Tags: wheels\n\nWheel nuts 450 to 500 ft lb.'); assert.equal(d.get(mine.id).f.notes, 'My own words'); assert.equal(d.all('misc').length, 3);
  plan = X.knowPlan(pages.concat([{ id: '', name: 'Fifth wheels', notes: 'Grease weekly.' }])); assert.deepEqual(plan.map((x) => x.what), ['same', 'yours', 'same']); assert.equal(X.fileKnow(plan, true), 1); assert.equal(d.get(mine.id).f.notes, 'Gunite 3600A is the common one.');
  // reading with a token: a page not edited since last time is not opened again
  const rt = (t) => [{ plain_text: t }], page = (id, title, at) => ({ id, last_edited_time: at, properties: { Name: { type: 'title', title: rt(title) } } }); let opened = [], when = '2026-05-01T10:00:00.000Z';
  const http = async (url) => { const path = url.replace('https://api.notion.com/v1/', ''); let m; if (path === 'search') return { status: 200, json: { results: [{ id: 'dbK', title: rt('Industry Knowledge') }] } };
    if (/^databases\//.test(path)) return { status: 200, json: { results: [page('p1', 'Seals', '2026-05-01T10:00:00.000Z'), page('p2', 'Hubs', when)] } };
    if ((m = /^blocks\/(\w+)\/children/.exec(path))) { opened.push(m[1]); return { status: 200, json: { results: m[1][0] === 'p' ? [{ id: 'b' + m[1], type: 'paragraph', paragraph: { rich_text: rt('Text of ' + m[1] + ' ' + when) } }] : [] } }; } return { status: 404, json: {} }; };
  const d2 = new X.Store('ks', new X.MemDisk()); X.setDB(d2); const seen = {};
  await X.importFromNotion('tok', http, () => {}, { textOnly: true, seen }); assert.deepEqual(opened, ['p1', 'p2']); assert.equal(d2.all('misc').length, 2);
  opened = []; let rep = await X.importFromNotion('tok', http, () => {}, { textOnly: true, seen }); assert.deepEqual(opened, []); assert.match(rep[0].what, /2 not changed/);
  opened = []; when = '2026-06-02T10:00:00.000Z'; rep = await X.importFromNotion('tok', http, () => {}, { textOnly: true, seen }); assert.deepEqual(opened, ['p2']); assert.match(d2.all('misc').find((r) => r.f.name === 'Hubs').f.notes, /2026-06-02/); assert.equal(d2.all('misc').length, 2);
  // the table-only export (a PDF and a CSV): the rows come in with their columns, Notion links dropped; the same pages later read from Notion do not double
  const d3 = new X.Store('kc', new X.MemDisk()); X.setDB(d3);
  const csv = '﻿Title,Date,Parts,Topic\r\n"Roppell (Fort Wayne), radiators","October 29, 2026",,suppliers\r\n"Quote ""baseline""\nsecond line",,"4326874RXCUM (https://app.notion.com/p/4326874RXCUM-4081842d9aec81e08c3cfc239c02cd08?pvs=21), K140496 (https://www.notion.so/K140496-aa)",parts\r\n';
  const cp = X.exportPages([{ path: 'Industry Knowledge ad52.csv', text: csv }, { path: 'Industry Knowledge ad52.pdf', text: '' }].filter((f) => !/pdf$/.test(f.path)));
  assert.deepEqual(cp.map((p) => p.name), ['Roppell (Fort Wayne), radiators', 'Quote "baseline"\nsecond line']); assert.deepEqual(cp[1].x, { Parts: '4326874RXCUM, K140496', Topic: 'parts' }); assert.equal(cp[0].x.Date, 'October 29, 2026');
  assert.equal(X.fileKnow(X.knowPlan(cp), false), 2); assert.equal(d3.all('misc').length, 2); assert.deepEqual(X.knowPlan(cp).map((x) => x.what), ['same', 'same']);
  { const st = X.Clock.at(5000, 'notion'); d3.merge({ id: 'realid1', t: 'misc', f: { db: 'Industry Knowledge', name: 'Roppell (Fort Wayne), radiators', notes: 'Ask for Ronda.' }, m: { db: st, name: st, notes: st } }, true); } assert.equal(X.foldTwins(), 1);
  const left = d3.all('misc').filter((m) => /Roppell/.test(m.f.name)); assert.equal(left.length, 1); assert.equal(left[0].id, 'realid1'); assert.equal(left[0].f.x.Topic, 'suppliers'); assert.equal(left[0].f.notes, 'Ask for Ronda.');
  ok('A stamp across an invoice is dropped from descriptions; a Notion export fills in knowledge without touching your words; unchanged Notion pages are not read twice');
}).catch((e) => { console.error(e); process.exit(1); });

const blockD = blockC.then(async () => {
  const d = new X.Store('sr', new X.MemDisk()); X.setDB(d);
  d.put('misc', null, { db: 'Industry Knowledge', name: 'Watson & Chalin lift axles', notes: 'Their tech line answers fast. Ask for the SL-1190 drawing when ordering bushings.', x: { Topic: 'suppliers' } });
  d.put('misc', null, { db: 'Logins', name: 'Supplier portal', notes: 'hunter2 bushings' });
  const res = X.searchAll('bushings', 20); assert.equal(res.length, 1); assert.equal(X.titleOf(res[0]), 'Watson & Chalin lift axles');
  assert.match(X.whyMatch(res[0], 'bushings'), /when ordering bushings/); assert.equal(X.whyMatch(res[0], 'watson'), ''); assert.equal(X.snip('abc', 'zzz'), '');
  ok('Search reaches knowledge pages and shows the words that matched; the logins list is never searched');
}).catch((e) => { console.error(e); process.exit(1); });

blockD.then(async () => {
  const d = new X.Store('s2', new X.MemDisk()); X.setDB(d);
  const co = d.put('company', null, { name: 'Sturgis Tank Lines', phone: '(260) 555-0147' }), other = d.put('company', null, { name: 'Angola Aggregates', phone: '260-555-9999' });
  const inv = d.put('invoice', null, { number: 'P700100', company: co.id, date: '2026-11-02', total: 88 }); d.put('line', null, { invoice: inv.id, pn: 'K301-1234', desc: 'Mud flap bracket, stainless', qty: 2, price: 44 });
  assert.deepEqual(X.searchAll('2605550147', 10).map((r) => r.id), [co.id]); assert.deepEqual(X.searchAll('260.555.0147', 10).map((r) => r.id), [co.id]); assert.deepEqual(X.searchAll('1 (260) 555-0147', 10).map((r) => r.id), [co.id]);
  const res = X.searchAll('mud flap bracket', 10); assert.equal(res.length, 1); assert.equal(res[0].id, inv.id); assert.match(X.whyMatch(res[0], 'mud flap bracket'), /line: Mud flap bracket/);
  ok('Search finds a phone number typed any way, and an invoice by what one of its lines says');
}).catch((e) => { console.error(e); process.exit(1); });

blockD.then(async () => {
  const d = new X.Store('rv', new X.MemDisk()); X.setDB(d);
  const co = d.put('company', null, { name: 'Acme Hauling' }), inv = d.put('invoice', null, { number: 'P1', company: co.id, date: X.today(), total: 100 }); d.put('part', null, { pn: 'AB-100', desc: 'Seal' }); d.put('line', null, { invoice: inv.id, pn: 'AB-100', desc: 'Seal', qty: 1, price: 100 });
  const a1 = X.agg(), p1 = X.partIndex(); d.put('note', null, { text: 'unrelated' }); d.put('price', 'price-AB100', { pn: 'AB-100', n: 1 });
  assert.equal(X.agg(), a1, 'a note or a price check does not rebuild the invoice totals'); assert.equal(X.partIndex(), p1, 'nor the parts index');
  d.put('invoice', null, { number: 'P2', company: co.id, date: X.today(), total: 50 }); assert.notEqual(X.agg(), a1); assert.equal(X.agg().monthTotal, 150);
  d.put('part', null, { pn: 'AB-200', desc: 'Hub cap' }); assert.notEqual(X.partIndex(), p1); assert.ok(X.partIndex().byPn.get('AB200'));
  assert.equal(X.searchAll('hub cap', 5).length, 1); d.put('note', null, { text: 'kingpin shim' }); assert.equal(X.searchAll('kingpin shim', 5).length, 1); assert.equal(X.searchAll('seal', 5).length >= 1, true);
  ok('Indexes rebuild only when their own kind of record changes, and are never stale');
}).catch((e) => { console.error(e); process.exit(1); });

blockD.then(() => {
  const list = [{ itemid: 'K:K066-4120', 'On Hand': '0', Net: '10.00', Trade: '12.00', Bin: 'A1' }, { itemid: 'P:K066-4120', 'On Hand': '12', 'On Order': '3', Net: '45.67', Trade: '51.00', Bin: 'AA12B', '2nd Bins': 'ZZ9', Description: 'BRACKET' }, { itemid: 'K:K066-41200', 'On Hand': '99' }];
  const got = X.blazePick(list, 'k066 4120');
  assert.deepEqual([got.on, got.ord, got.bin, got.net, got.trade, got.more, got.id], [12, 3, 'AA12B, ZZ9', 45.67, 51, 1, 'P:K066-4120']);
  assert.equal(X.blazePick(list, 'K066-412'), null); assert.equal(X.blazePick(null, 'X'), null);
  const line = X.blazeLine('1\n\nABC\nK:1\u00fd9\nP:K066-4120\u00fd1\u00fd12\u00fdEACH\u00fd51.00\u00fd45.67\u00fd\u00fdAA12B', 'P:K066-4120');
  assert.equal(line.length, 8); assert.deepEqual(X.blazeAmounts(line).map((x) => [x.i, x.v]), [[4, '51.00'], [5, '45.67']]); assert.equal(X.blazeLine('x', 'P:1'), null); assert.equal(X.blazeLine('1\nK:K37-1021\u00fd1\u00fd53.16', 'P:K37-1021')[2], '53.16');
  console.log('  ok Blaze: the row for exactly this part number is picked, with stock, bin and prices');
}).catch((e) => { console.error(e); process.exit(1); });
