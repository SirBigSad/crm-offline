// what you change is kept: a late lookup does not bring back a deleted record, an edit here beats a clock set ahead,
// stamps keep their order however many edits come at once, and importing from Notion again keeps fields edited here
const assert = require('assert'); const X = require('./load.js')(); const { Store, Clock } = X;
{ const s = new Store('phone-a', null); const t = s.put('truck', null, { vin: '1XKYD49X0NJ123456', unit: '12' }); s.del(t.id);
  s.put('truck', t.id, { vinInfo: { make: 'Kenworth' }, vinAt: 1 }); assert.equal(s.get(t.id), null, 'still deleted');
  s.restore(t.id); assert.ok(s.get(t.id), 'undo still brings it back'); console.log('  ok a lookup that finishes after a delete does not bring the record back'); }
{ const phone = new Store('phone-b', null), pc = new Store('pc-a', null), fut = Clock.fmt(Date.now() + 2 * 864e5, 0, 'pc-a'), rec = { id: 'c1', t: 'company', f: { phone: '111' }, m: { phone: fut } };
  pc.merge(rec); phone.merge(rec); phone.put('company', 'c1', { phone: '222' }); assert.ok(phone.get('c1').m.phone > fut);
  assert.equal(pc.merge({ id: 'c1', t: 'company', f: { phone: '222' }, m: { phone: phone.get('c1').m.phone } }), true); assert.equal(pc.get('c1').f.phone, '222');
  assert.equal(phone.merge(rec), false); assert.equal(phone.get('c1').f.phone, '222'); console.log('  ok an edit here wins over a value stamped by a device whose clock ran ahead'); }
{ const c = new Clock('x'); c.l = Date.now() + 3600e3; let prev = c.now(); for (let i = 0; i < 50000; i++) { const s = c.now(); assert.ok(s > prev, 'stamp ' + i + ' sorts after the one before'); prev = s; }
  console.log('  ok stamps stay in order through 50,000 edits in a row'); }
{ const DB = new Store('phone-a', null); X.setDB(DB);
  const page = (edited, phone, notes) => ({ id: 'aaaa-bbbb', properties: { Name: { type: 'title', title: [{ plain_text: 'Acme Trucking' }] }, Phone: { type: 'phone_number', phone_number: phone }, Notes: { type: 'rich_text', rich_text: [{ plain_text: notes }] } }, last_edited_time: edited });
  X.importNotionDb('Companies', [page('2026-12-01T10:00:00.000Z', '555-0100', 'old note')]); DB.put('company', 'aaaabbbb', { phone: '555-0199' });
  X.importNotionDb('Companies', [page(new Date(Date.now() + 60e3).toISOString(), '555-0100', 'new note')]);
  assert.equal(DB.get('aaaabbbb').f.phone, '555-0199'); assert.equal(DB.get('aaaabbbb').f.notes, 'new note'); console.log('  ok importing from Notion again keeps what you edited here and takes what changed there'); }
{ const DB = new Store('phone-a', null); X.setDB(DB); const meta = (ts, note) => ({ deliveries: { ts, v: JSON.stringify([{ id: 7, date: '2026-12-01', customerName: 'Acme', note }]) } });
  X.importFiles([{ name: 'linkmeta.json', text: JSON.stringify({ entries: meta(Date.now() - 864e5, 'old note') }) }]); DB.put('stop', 'stop-7', { note: 'gate code 4411' });
  X.importFiles([{ name: 'linkmeta.json', text: JSON.stringify({ entries: meta(Date.now() + 60e3, 'old note') }) }]);
  assert.equal(DB.get('stop-7').f.note, 'gate code 4411'); console.log('  ok bringing in the old app\'s lists again keeps what you edited here'); }
{ const DB = new Store('phone-a', null); X.setDB(DB); const a = DB.put('company', 'co-a', { name: 'Acme', phone: '111' }); DB.put('company', 'co-b', { name: 'Bolt' }); DB.del('co-b');
  const before = JSON.stringify([DB.get('co-a').f, !!DB.get('co-b')]), fut = (k) => Clock.fmt(Date.now() + 60e3, k, 'pc-a');
  const file = { app: 'crm-offline', recs: [{ id: 'co-a', t: 'company', f: { phone: '999', city: 'Angola' }, m: { phone: fut(1), city: fut(2) } }, { id: 'co-b', t: 'company', f: { _del: false }, m: { _del: fut(3) } }, { id: 'co-new', t: 'company', f: { name: 'New Co' }, m: { name: fut(4) } }] };
  DB.journalStart(); X.importFiles([{ name: 'backup.json', text: JSON.stringify(file) }]); const j = DB.journalEnd();
  assert.equal(DB.get('co-a').f.phone, '999'); assert.ok(DB.get('co-b') && DB.get('co-new'), 'the import changed things');
  DB.undoJournal(j); assert.equal(JSON.stringify([DB.get('co-a').f, !!DB.get('co-b')]).replace(',"city":""', ''), before); assert.equal(DB.get('co-new'), null);
  assert.equal(a.f.city, ''); console.log('  ok one Undo takes a whole import back: edits, brought-back records and new ones'); }
{ const DB = new Store('phone-a', null); X.setDB(DB); const acme = DB.put('company', null, { name: 'Acme Truck Co' }), bolt = DB.put('company', null, { name: 'Bolt Freight' });
  const pdf = (customer, number) => ({ kind: 'INVOICE', number, invoice: number, customer, acct: '01', date: '2026-12-01', lines: [{ part: 'K100', desc: 'Filter', ship: 1, ord: 1, unit: 10, ext: 10 }], subTotal: 10, tax: 0, freight: 0 });
  const a = X.planPdf(pdf('ACME TRUCKING SERVICES', 'KP1'), 'KP1.pdf'); a.company = acme.id; a.companyName = 'Acme Truck Co'; X.filePlan(a, 'b1', {});   // you fix the name once
  assert.equal(X.planPdf(pdf('BOLT FREIGHT', 'KP2'), 'KP2.pdf').company, bolt.id, 'the name on the PDF wins over an account number every PDF shares');
  assert.equal(X.planPdf(pdf('NEW GUY LLC', 'KP3'), 'KP3.pdf').company, '', 'a customer you do not have yet is not pulled to the one you fixed');
  assert.equal(X.planPdf(pdf('ACME TRUCKING SERVICES', 'KP4'), 'KP4.pdf').company, acme.id, 'the name you fixed is remembered');
  console.log('  ok fixing the customer on one PDF does not pull every later invoice and quote to that customer'); }
console.log('all passed');
