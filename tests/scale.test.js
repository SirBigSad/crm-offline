// A set of records the size of a real year (7,000 parts, 400 customers, 6,000 invoices, 18,000 lines) is brought in, then every tab is opened and timed.
// It fails on anything thrown and on any screen that takes too long to draw.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), os = require('os');
const url = 'file://' + path.join(__dirname, '../dist/index.html'), LIMIT = Number(process.env.SLOW_MS || 2500);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const st = (ms) => Math.max(0, ms).toString(36).padStart(9, '0') + '.000.seed', now = Date.now(), recs = [];
const add = (t, id, f, ms) => { const m = {}; for (const k in f) m[k] = st(ms || now - 1000); recs.push({ id, t, f, m }); };
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const cats = ['Brakes', 'Filters', 'Lighting', 'Engine', 'Suspension', 'Electrical', 'Cab', 'Exhaust'];
for (let i = 0; i < 7000; i++) add('part', 'sp' + i, { pn: (i % 3 ? 'K' : 'P') + (100000 + i * 7) + (i % 5 ? '' : '-' + (i % 97)), desc: cats[i % 8] + ' part number ' + i + ' with a description of ordinary length', brand: ['PACCAR', 'TRP', 'Fleetguard', 'Bendix'][i % 4], category: cats[i % 8], price: Math.round((5 + rnd() * 900) * 100) / 100, cost: Math.round((3 + rnd() * 600) * 100) / 100 });
for (let i = 0; i < 400; i++) add('company', 'sc' + i, { name: 'Customer ' + i + ' Trucking', city: 'Town ' + (i % 40), phone: '260555' + String(1000 + i), tier: ['A', 'B', 'C'][i % 3] });
let ln = 0; for (let i = 0; i < 6000; i++) { const ms = now - Math.floor(rnd() * 400) * 864e5, co = 'sc' + Math.floor(rnd() * rnd() * 400), n = 1 + Math.floor(rnd() * 5); let total = 0;
  for (let k = 0; k < n; k++) { const pi = Math.floor(rnd() * rnd() * 7000), p = recs[pi].f, qty = 1 + Math.floor(rnd() * 4); total += qty * p.price; add('line', 'sl' + (ln++), { invoice: 'si' + i, company: co, pn: p.pn, desc: p.desc, qty, price: p.price, cost: p.cost, total: Math.round(qty * p.price * 100) / 100, date: iso(ms) }, ms); }
  add('invoice', 'si' + i, { number: 'KP' + (170000 + i), company: co, date: iso(ms), total: Math.round(total * 100) / 100 }, ms); }
for (let i = 0; i < 300; i++) add('quote', 'sq' + i, { title: 'Quote ' + i, company: 'sc' + (i % 400), date: iso(now - (i % 120) * 864e5), status: ['Open', 'Won', 'Lost', 'Sent'][i % 4], lines: [{ pn: recs[i].f.pn, desc: recs[i].f.desc, qty: 2, price: recs[i].f.price, cost: recs[i].f.cost }], total: recs[i].f.price * 2 });
for (let i = 0; i < 1500; i++) add('activity', 'sa' + i, { company: 'sc' + (i % 400), date: iso(now - (i % 300) * 864e5), kind: 'Call', text: 'Talked about brakes and filters for unit ' + i, follow: i % 9 ? '' : iso(now + (i % 20 - 10) * 864e5) });
const file = path.join(os.tmpdir(), 'crm-scale-' + process.pid + '.json'); fs.writeFileSync(file, JSON.stringify({ app: 'crm-offline', v: 1, made: new Date().toISOString(), recs }));
(async () => {
  const b = await chromium.launch(), found = [], times = [];
  for (const [name, vp] of [['phone', { width: 400, height: 820 }], ['pc', { width: 1400, height: 900 }]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, reducedMotion: 'reduce' }); const p = await ctx.newPage(); await p.addInitScript(() => { window.__noOrbit = true; }); let where = name;
    p.on('pageerror', (e) => found.push(where + ' :: threw: ' + String(e.message).slice(0, 300))); p.on('dialog', (d) => d.dismiss().catch(() => {}));
    await p.goto(url); await p.waitForSelector('.ticket');
    const goTab = async (t) => { if (await p.isVisible('[data-a=go][data-tab="' + t + '"]')) { await p.click('[data-a=go][data-tab="' + t + '"]'); return true; } if (name === 'phone') { await p.click('#tabs [data-tab=more]'); if (await p.isVisible('#main [data-a=more-all]')) await p.click('#main [data-a=more-all]'); if (await p.isVisible('#main [data-tab="' + t + '"]')) { await p.click('#main [data-tab="' + t + '"]'); return true; } } return false; };
    await goTab('settings'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#main [data-a=pick][data-kind=data]')]); await fc.setFiles([file]);
    await p.waitForFunction(() => /Customer \d+ Trucking|brought in|records/i.test(document.body.innerText) && !document.querySelector('.spin'), null, { timeout: 120000 }).catch(() => {}); await p.waitForTimeout(3000);
    await p.evaluate(() => { const x = document.querySelector('#sheet:not([hidden]) [data-a=sheet-close]'); if (x) x.click(); });
    await goTab('settings'); if (!/7,?000 parts/.test(await p.textContent('#main'))) found.push(name + ' :: the big set did not come in');
    // time = from the tap until the browser has drawn the next frame after it
    const timed = async (label, act) => { where = name + ' ' + label; const t0 = Date.now(); await act(); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); const ms = Date.now() - t0; times.push([where, ms]); if (ms > LIMIT) found.push(where + ' :: took ' + ms + ' ms'); };
    const tabs = ['today', 'invoices', 'customers', 'parts', 'quotes', 'follow', 'stops', 'insights', 'cores', 'notes', 'settings'];
    for (const t of tabs) { let ok = true; await timed(t + ' (first time)', async () => { ok = await goTab(t); }); if (!ok) { times.pop(); continue; } await timed(t + ' (again)', async () => { await goTab('today'); await goTab(t); });
      const row = p.locator('#main .list > .row[data-a=open]:visible, #main table.desk tbody tr:visible').first(); if (await row.count()) { await timed(t + ' open a record', async () => { await row.click({ timeout: 5000 }).catch(() => {}); }); const rt = await p.locator('#detail .rtabs button:visible').count(); for (let i = 1; i < rt; i++) await timed(t + ' record tab ' + i, async () => { await p.locator('#detail .rtabs button:visible').nth(i).click({ timeout: 5000 }).catch(() => {}); }); } }
    for (const q of ['brake', 'K1000', 'customer 12', 'KP1701']) { await goTab('today'); if (await p.isVisible('#dock .dock-btn')) await p.click('#dock .dock-btn'); const box = p.locator('#q:visible').first(); if (await box.count()) { await timed('search "' + q + '"', async () => { await box.fill(q); await p.waitForTimeout(400); }); await box.fill(''); const shut = p.locator('#dock [data-a=search]:visible').first(); if (await shut.count()) await shut.click().catch(() => {}); } }
    const n = await p.evaluate(() => document.querySelectorAll('#main .row, #main tr').length); console.log('  ' + name + ': walked with ' + recs.length + ' records'); await ctx.close();
  }
  await b.close(); try { fs.unlinkSync(file); } catch (_) {}
  times.sort((a, b) => b[1] - a[1]); console.log('  slowest: ' + times.slice(0, 8).map(([w, ms]) => w + ' ' + ms + ' ms').join('; '));
  if (found.length) { console.log(found.length + ' FOUND'); for (const f of [...new Set(found)]) console.log(' - ' + f); process.exit(1); } console.log('all passed'); process.exit(0);
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
