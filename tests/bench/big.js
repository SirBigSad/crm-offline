const X = require('../load.js')();
const d = new X.Store('bench', new X.MemDisk()); X.setDB(d);
const t = (name, fn) => { const t0 = process.hrtime.bigint(); const r = fn(); const ms = Number(process.hrtime.bigint() - t0) / 1e6; console.log(name.padEnd(46), ms.toFixed(1).padStart(8), 'ms'); return r; };
const rnd = (n) => Math.floor(Math.random() * n), pad = (n, w) => String(n).padStart(w, '0');
const cos = [], parts = [];
t('make 900 customers, 8,000 parts', () => { for (let i = 0; i < 900; i++) cos.push(d.put('company', null, { name: 'Customer ' + pad(i, 4) + ' Hauling', city: 'Town' + (i % 60), phone: '260-555-' + pad(i, 4), type: 'Customer' }).id); for (let i = 0; i < 8000; i++) parts.push(d.put('part', null, { pn: 'K' + pad(100 + (i % 900), 3) + '-' + pad(i, 5), desc: 'Part description number ' + i + ' bracket seal', price: 10 + (i % 500) }).f.pn); });
t('make 30,000 invoices, 120,000 lines', () => { for (let i = 0; i < 30000; i++) { const co = cos[rnd(cos.length)], date = '202' + (4 + rnd(3)) + '-' + pad(1 + rnd(12), 2) + '-' + pad(1 + rnd(28), 2); const inv = d.put('invoice', null, { number: 'P' + (700000 + i), company: co, date, total: 100 + rnd(900) }); for (let k = 0; k < 4; k++) { const pn = parts[rnd(parts.length)]; d.put('line', null, { invoice: inv.id, pn, desc: 'Line for ' + pn, qty: 1 + rnd(4), price: 20 + rnd(200), total: 50, company: co, date }); } } });
console.log('records', d.recs.size);
for (const round of ['cold', 'warm']) {
  console.log('--', round);
  t('agg()', () => X.agg && X.agg());
  t('partIndex()', () => X.partIndex());
  t('searchAll("hauling 0042")', () => X.searchAll('hauling 0042', 60));
  t('searchAll("K123-00123")', () => X.searchAll('K123-00123', 60));
  t('searchAll("bracket seal")', () => X.searchAll('bracket seal', 60));
  t('lookupQueue("all")', () => X.lookupQueue('all'));
  t('DB.all("line") x20', () => { for (let i = 0; i < 20; i++) d.all('line'); });
  t('DB.by("invoice","company") x20', () => { for (let i = 0; i < 20; i++) d.by('invoice', 'company').get(cos[0]); });
  t('backupJson()', () => X.backupJson && X.backupJson().length);
}
t('one edit, then agg + partIndex + search', () => { d.put('company', cos[0], { phone: '1' }); X.agg && X.agg(); X.partIndex(); X.searchAll('hauling', 60); });

t('one note edit, then agg + partIndex + search', () => { d.put('note', null, { text: 'x' }); X.agg && X.agg(); X.partIndex(); X.searchAll('hauling', 60); });
t('one price check lands, then the same', () => { d.put('price', 'price-K1', { pn: 'K1', n: 1 }); X.agg && X.agg(); X.partIndex(); X.searchAll('hauling', 60); });
t('one new invoice with a line, then the same', () => { const i = d.put('invoice', null, { number: 'P9', company: cos[1], date: '2026-12-01', total: 5 }); d.put('line', null, { invoice: i.id, pn: parts[0], desc: 'x', qty: 1, price: 5 }); X.agg && X.agg(); X.partIndex(); X.searchAll('hauling', 60); });
