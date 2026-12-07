// How fast is it with a big book of business? 3,000 customers, 30,000 parts, 40,000 invoices, 120,000 invoice lines.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1360, height: 860 } });
  await p.goto('file://' + path.join(__dirname, '../dist/index.html')); await p.waitForSelector('.ticket'); await p.click('#rail [data-tab=settings]');
  { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#main [data-a=pick][data-kind=data]')]); await fc.setFiles({ name: 'big.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify((() => {
    const st = '000000001.000.gen', recs = [], add = (id, t, f) => { const m = {}; for (const k in f) m[k] = st; recs.push({ id, t, f, m }); };
    for (let i = 0; i < 3000; i++) add('c' + i, 'company', { name: 'Customer ' + i + ' Trucking', city: 'Town ' + (i % 60), type: 'Customer', phone: '260-555-' + String(i).padStart(4, '0') });
    for (let i = 0; i < 30000; i++) add('p' + i, 'part', { pn: 'K' + String(100000 + i * 7) + '-' + (i % 97), desc: 'Part description number ' + i, brand: 'Brand ' + (i % 40) });
    for (let i = 0; i < 40000; i++) { const d = new Date(Date.now() - (i % 700) * 864e5).toISOString().slice(0, 10); add('i' + i, 'invoice', { number: 'P' + (500000 + i), company: 'c' + (i % 3000), date: d, total: 100 + (i % 900) });
      for (let k = 0; k < 3; k++) add('l' + i + '_' + k, 'line', { invoice: 'i' + i, pn: 'K' + String(100000 + ((i * 3 + k) % 30000) * 7) + '-' + (((i * 3 + k) % 30000) % 97), qty: 1 + k, price: 20 + (i % 300) }); }
    return { app: 'crm-offline', recs };
  })())) }); }
  await p.waitForSelector('#sheet', { timeout: 120000 }); await p.click('[data-a=sheet-close]');
  const time = async (label, fn) => { const t = Date.now(); await fn(); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r()))); console.log('  ' + label.padEnd(44) + (Date.now() - t) + ' ms'); };
  await time('open Today (first, builds totals)', () => p.click('#rail [data-tab=today]'));
  await time('open Today again', () => p.click('#rail [data-tab=today]'));
  await time('open Customers (3,000)', () => p.click('#rail [data-tab=customers]'));
  await time('type a customer filter', () => p.fill('#cq', 'customer 29'));
  await time('open a customer record (first)', () => p.click('#list .row'));
  await time('open Parts (30,000)', () => p.click('#rail [data-tab=parts]'));
  await time('type a part number filter', () => p.fill('#pq', '1700'));
  await time('open a part record', () => p.click('#list .row'));
  await time('search everything (first, builds index)', () => p.fill('#q', 'p512'));
  await time('search everything again', () => p.fill('#q', 'p5123'));
  await p.waitForTimeout(8000); const t = Date.now(); await p.reload(); await p.waitForSelector('#main .col'); console.log('  ' + 'close and reopen the app'.padEnd(44) + (Date.now() - t) + ' ms', JSON.stringify(await p.evaluate(() => window.__boot)));
  await b.close();
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
