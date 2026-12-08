// Opens the real page in a browser at PC and phone size and uses it.
const { chromium } = require('playwright'); const path = require('path'), assert = require('assert');
const url = 'file://' + path.join(__dirname, '../dist/index.html'), shots = process.env.SHOTS || '';
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] }); const errs = [];
  for (const [name, vp] of [['pc', { width: 1360, height: 860 }], ['phone', { width: 400, height: 820 }]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, permissions: ['camera'] }); const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(name + ': ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load/.test(m.text())) errs.push(name + ' console: ' + m.text()); });
    if (process.env.PDF_STUB) { const items = require(process.env.PDF_STUB); await p.route('**/pdf.worker.min.js', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
      await p.route('**/pdf.min.js', (r) => r.fulfill({ contentType: 'text/javascript', body: 'window.pdfjsLib={GlobalWorkerOptions:{},getDocument:function(o){var it=' + JSON.stringify(items) + '[o.data.length];return{promise:Promise.resolve({numPages:1,getPage:function(){return Promise.resolve({getTextContent:function(){return Promise.resolve({items:it})}})}})}}};' })); }
    // stand in for the phone/PC side that reads web pages, with made-up shop pages
    await p.addInitScript(([flyer, pic]) => { const ld = (o) => '<script type="application/ld+json">' + JSON.stringify(o) + '</scr' + 'ipt>';
      const pad = ' '.repeat(2000), wrap = (u) => '<a class="result__a" href="//duckduckgo.com/l/?uddg=' + encodeURIComponent(u) + '">r</a>';
      const product = (pn, price) => ld({ '@type': 'Product', name: 'Haldex ' + pn + ' Slack Adjuster', mpn: pn, brand: { name: 'Haldex' }, category: 'Brakes > Slack Adjusters', description: 'Automatic slack adjuster, 28 spline. Replaces 40010211. Fits Kenworth T680.', additionalProperty: [{ name: 'Spline', value: '28' }], image: 'https://img.example/' + pn + '.jpg', offers: { price } }) + pad;
      const web = async (u) => { if (/suggest\.json/.test(u)) return { status: 200, text: '{"resources":{"results":{"products":[]}}}' }; const url = new URL(u), q = (/"([^"]+)"/.exec(url.searchParams.get('q') || '') || [])[1];
        if (/duckduckgo/.test(url.host)) return { status: 200, text: wrap('https://www.partsbarn.example/p/' + q) + wrap('https://guarded.example/item/' + q) + wrap('https://www.youtube.com/watch?v=1') + pad };
        if (/partsbarn/.test(url.host)) return { status: 200, text: product(url.pathname.split('/').pop(), 126) }; if (/guarded/.test(url.host)) return { status: 403, text: 'Just a moment...' };
        if (/finditparts/.test(u)) return { status: 200, text: ld({ '@type': 'Product', name: 'Brake drum 3030Q', mpn: '3030Q', offers: { price: '131.00', url: 'https://www.finditparts.com/p/3030q' } }) + pad };
        if (/fleetpride\.com\/search/.test(u)) return { status: 200, text: ld({ '@type': 'Product', name: 'Drum 16.5x7', sku: '3030Q', offers: { price: 127.5 } }) + pad }; if (/truckpro\.com\/search/.test(u)) return { status: 403, text: '' };
        if (/ebay/.test(u)) return { status: 200, text: '<li>USED 3030Q brake drum take-off $40.00</li>' + pad }; if (/fleetpride\.com\/promotions/.test(u)) return { status: 200, text: '<h3>Brake Drums 3030Q</h3><p>Only $119.00 each</p><p>Valid through 12/31/2026</p><p>Save 15% on all filters</p><a href="/media/december.pdf">December flyer</a>' };
        return { status: 200, text: '<html><body>No results</body></html>' + pad }; };
      // the hidden browser: the guarded shop only answers this way
      const browse = async (u) => /guarded/.test(u) ? { status: 200, text: product(new URL(u).pathname.split('/').pop(), 132.5) } : web(u);
      window.CRMHost = { web, browse, webBytes: async (u) => /december\.pdf$/.test(u) ? { status: 200, text: flyer } : /img\.example/.test(u) ? { status: 200, text: pic } : { status: 404, text: '' } }; }, [require('fs').readFileSync(path.join(__dirname, 'fixtures/flyer-rival.pdf')).toString('base64'), require('fs').readFileSync(path.join(__dirname, 'fixtures/barcode-K093-1215.png')).toString('base64')]);
    await p.goto(url); await p.waitForSelector('.ticket');
    const shot = async (n) => { if (shots) await p.screenshot({ path: path.join(shots, name + '-' + n + '.png') }); };
    const tab = async (id) => { if (name === 'phone' && !['today', 'stops', 'customers', 'parts'].includes(id)) { await p.click('#tabs [data-tab=more]'); await p.click('#main [data-tab=' + id + ']'); } else await p.click((name === 'pc' ? '#rail' : '#tabs') + ' [data-tab=' + id + ']'); };
    const pick = async (sel, files) => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click(sel)]); await p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }); await fc.setFiles(files); };
    const noSideScroll = async (where) => { const w = await p.evaluate(() => Math.max(document.documentElement.scrollWidth - window.innerWidth, ...['main', 'detail', 'sheet-body'].map((id) => { const e = document.getElementById(id); return e ? e.scrollWidth - e.clientWidth : 0; }))); assert.ok(w <= 0, name + ' ' + where + ' is ' + w + 'px wider than the screen'); };
    await shot('1-today'); await noSideScroll('today');
    // deliver the next stop, undo, deliver again
    const first = await p.textContent('.ticket .where'); await p.click('.ticket [data-a=stop-done]'); assert.notEqual(await p.textContent('.ticket .where'), first);
    await p.waitForSelector('#sheet textarea[name=text]'); await p.click('#sheet [data-a=stop-undo]'); assert.equal(await p.textContent('.ticket .where'), first);
    // stops: reorder by dragging, shortest order, map
    await tab('stops'); await p.waitForSelector('.stop'); const before = await p.$$eval('.stop .t', (e) => e.map((x) => x.textContent));
    const g = await p.$('.stop:nth-child(5) .grip'), box = await g.boundingBox(); await p.mouse.move(box.x + 10, box.y + 10); await p.mouse.down(); await p.mouse.move(box.x + 10, box.y - 120, { steps: 6 }); await p.mouse.up();
    const after = await p.$$eval('.stop .t', (e) => e.map((x) => x.textContent)); assert.notDeepEqual(after, before); assert.equal(after[2], before[4]);
    await shot('2-stops'); await p.click('[data-a=optimize]'); await p.click('[data-a=stops-view][data-v=map]'); await p.waitForSelector('svg.map'); await shot('3-map'); await noSideScroll('stops');
    // customers: filter, open, log a call with a follow-up
    await tab('customers'); await noSideScroll('customers list'); await p.fill('#cq', 'lakel'); assert.equal(await p.$$eval('#list .row', (e) => e.length), 1); assert.equal(await p.evaluate(() => document.activeElement.id), 'cq');
    await p.click('#list .row'); await p.waitForSelector('#detail .rec-head'); await shot('4-customer'); await noSideScroll('customer');
    await p.click('#detail [data-k=log]'); await p.click('#sheet [data-a=seg][data-v=Call]'); await p.fill('#sheet textarea', 'Wants brake drums quoted'); await p.click('#sheet [data-a=fu][data-n="1"]'); await shot('5-log'); await p.click('[data-a=sheet-save]');
    assert.match(await p.textContent('#detail'), /Wants brake drums quoted/);
    // the customer page tabs
    for (const v of ['history', 'parts', 'people', 'overview']) { await p.click('#detail [data-a=rtab][data-v=' + v + ']'); assert.ok(await p.$('#detail .rtabs button.on[data-v=' + v + ']')); if (v === 'history') { await shot('5b-history'); assert.ok((await p.$$('#detail .tl .row')).length > 5); } }
    // quote: part number fills description and last price paid by this customer
    await p.click('#detail [data-k=quote]'); await p.fill('#ql [data-k=pn]', '3030q'); await p.press('#ql [data-k=pn]', 'Tab');
    assert.match(await p.inputValue('#ql [data-k=desc]'), /Brake drum/); assert.ok(parseFloat(await p.inputValue('#ql [data-k=price]')) > 100); await shot('6-quote');
    await p.click('[data-a=sheet-save]'); await p.waitForSelector('#detail table'); assert.match(await p.textContent('#detail h1'), /Q-\d{6} Lakeland/); await shot('7-quote-saved');
    await p.click('#detail [data-a=q-status][data-v=Won]'); assert.match(await p.textContent('#detail .pill'), /Won/);
    // parts and search
    if (name === 'phone') await p.click('[data-a=back]');
    await tab('parts'); await noSideScroll('parts list'); await shot('8a-parts'); await p.fill('#pq', '000220'); await p.click('#list .row'); await p.waitForSelector('#detail .rec-head'); await noSideScroll('long part'); if (name === 'phone') await p.click('[data-a=back]'); await p.fill('#pq', '4720'); await p.click('#list .row'); await p.waitForSelector('#detail .banner'); assert.match(await p.textContent('#detail .banner'), /Replaced by 4720Q/); await shot('8-part');
    // photos: choose a picture, take one with the camera, open it full size, and see the thumbnail in the list
    await pick('#detail [data-a=pick][data-kind=photo]', path.join(__dirname, 'fixtures/barcode-K093-1215.png')); await p.waitForSelector('#detail .thumbs img');
    await p.click('#detail [data-a=photo-take]'); await p.waitForSelector('#cam video'); await p.waitForFunction(() => document.querySelector('#cam-v').videoWidth > 0); await shot('16-camera'); await p.click('[data-a=cam-shoot]');
    await p.waitForFunction(() => document.querySelectorAll('#detail .thumbs img').length === 2); assert.equal(await p.$('#cam'), null);
    await p.click('#detail .thumbs button'); await p.waitForFunction(() => document.querySelector('#photo-big') && document.querySelector('#photo-big').src.length > 3000); await p.click('[data-a=sheet-close]'); await shot('17-part-photos');
    if (name === 'pc') assert.ok(await p.$('#list img.thumb'));
    // the scanner opens the camera and closes again
    await p.click('#top [data-a=scan]'); await p.waitForSelector('#cam video'); assert.match(await p.textContent('#cam'), /Scan a part label/); await p.keyboard.press('Escape'); assert.equal(await p.$('#cam'), null);
    if (name === 'phone') { await p.click('[data-a=back]'); await p.click('[data-a=search]'); }
    await p.fill('#q', 'k093'); await p.waitForSelector('#main .row'); assert.match(await p.textContent('#main .row .t'), /K093-1215/); await p.fill('#q', '');
    // smart links: a note that names a customer and a part links to both, and files itself under the customer
    const backIfPhone = async () => { if (name === 'phone' && await p.$('[data-a=back]')) await p.click('[data-a=back]'); };
    await p.fill('#q', ''); await tab('notes'); await p.fill('#note-new', 'Lakeland Aggregates needs 3030Q by Friday'); await p.press('#note-new', 'Enter');
    const mine = p.locator('#main .list .row', { hasText: 'by Friday' }); await mine.locator('a.lnk').nth(1).waitFor(); assert.equal(await mine.locator('a.lnk').count(), 2);
    await mine.getByText('linked automatically').waitFor({ timeout: 8000 });
    await shot('18-links'); await mine.locator('a.lnk.k-part').click(); await p.waitForSelector('#detail .rec-head'); assert.match(await p.textContent('#detail h1'), /3030Q/); assert.match(await p.textContent('#detail'), /Mentioned in/); assert.match(await p.textContent('#detail'), /Often bought with/); await noSideScroll('part with links'); await backIfPhone();
    // parts: save a view, then change the category of two parts at once and undo it
    await tab('parts'); await p.fill('#pq', 'brake'); await p.click('[data-a=view-save]'); await p.fill('#f-name', 'Brake parts'); await p.click('[data-a=sheet-save]'); assert.match(await p.textContent('#main .chips'), /Brake parts/);
    await p.fill('#pq', ''); await p.click('#main [data-a=view]'); assert.equal(await p.inputValue('#pq'), 'brake');
    await p.click('[data-a=sel-on]'); await p.click('#list .row:nth-child(1)'); await p.click('#list .row:nth-child(2)'); assert.match(await p.textContent('.picked-bar b'), /2 picked/); await shot('19-bulk');
    await p.click('[data-a=bulk][data-k=category]'); await p.fill('#f-val', 'Wheel end'); await p.click('[data-a=sheet-save]'); assert.match(await p.textContent('#toast'), /Changed 2/); assert.equal((await p.$$eval('#list .cat', (e) => e.filter((x) => /Wheel end/.test(x.textContent)).length)), 2);
    await p.click('#toast [data-a=undo]'); assert.equal((await p.$$eval('#list .cat', (e) => e.filter((x) => /Wheel end/.test(x.textContent)).length)), 0); await p.fill('#pq', '');
    // the customer brief, page text with a tick box, knowledge and competitor deals
    await tab('customers'); await p.fill('#cq', 'lakel'); await p.click('#list .row'); await p.waitForSelector('#detail .rtabs'); await p.click('#detail [data-a=brief]'); assert.match(await p.textContent('#sheet'), /Where they stand/); assert.match(await p.textContent('#sheet'), /What they usually buy/); await shot('20-brief'); await noSideScroll('brief'); await p.click('[data-a=sheet-close]');
    await p.click('#detail [data-a=page-edit]'); await p.fill('#sheet textarea', '# Yard\n- Gate on the north side\n[ ] Ask about the 4720 shoes'); await p.click('[data-a=sheet-save]'); assert.ok(await p.$('#detail .page a.lnk.k-part')); await p.click('#detail [data-a=page-check]'); assert.ok(await p.$('#detail .page .check.on')); await backIfPhone();
    await tab('knowledge'); await p.click('[data-a=know-new]'); await p.fill('#f-name', 'T680 headlamp fitment'); await p.fill('#sheet textarea', 'S64-1250-150 fits 2022 and newer only.'); await p.click('[data-a=sheet-save]'); await p.waitForSelector('#detail .page a.lnk'); await backIfPhone(); assert.match(await p.textContent('#list'), /T680 headlamp fitment/);
    await tab('deals'); await p.click('[data-a=deal-new]'); await p.fill('#f-who', 'FleetPride'); await p.fill('#f-pn', '3030Q'); await p.fill('#f-price', '119'); await p.fill('#f-name', 'Brake drum special'); await p.click('[data-a=sheet-save]'); await p.waitForSelector('#detail .rec-head'); assert.match(await p.textContent('#detail'), /your last price/); await backIfPhone(); assert.match(await p.textContent('#list'), /you \$\d+\.\d\d, \d+% above/); await shot('21-deals'); await noSideScroll('deals');
    // a truck's page: what went on it and what it is likely due for
    await tab('insights'); await p.click('#main [data-a=tool][data-v=fleetpage]'); await p.locator('#main [data-a=open][data-t=truck]', { hasText: 'Unit 114' }).click(); await p.waitForSelector('#detail .rec-head');
    { const t = await p.textContent('#detail'); assert.match(t, /Likely due/); assert.match(t, /replaced about every \d+ days going by this truck/); assert.match(t, /Parts that went on this truck/); } await shot('25-truck'); await noSideScroll('truck'); await backIfPhone();
    // price check on one part, then across the catalogue, then the competitor board
    await tab('parts'); await p.fill('#pq', '3030q'); await p.click('#list .row'); await p.waitForSelector('#detail [data-a=price-check]'); await p.click('#detail [data-a=price-check]');
    await p.waitForFunction(() => /middle online price/.test(document.querySelector('#detail') ? document.querySelector('#detail').textContent : ''), null, { timeout: 30000 });
    { const t = await p.textContent('#detail'); assert.match(t, /\$129\.25/); assert.match(t, /lowest, partsbarn\.example/); assert.match(t, /guarded\.example/); assert.match(t, /% above online|in line with online/); assert.match(t, /TruckPro\s*blocked/); assert.match(t, /only used, reman, core or far-off listings/); assert.match(t, /Shops call it: Haldex 3030Q/); assert.match(t, /turned up 2 shops/); } await shot('22-price'); await noSideScroll('price panel'); await backIfPhone(); await p.fill('#pq', '');
    // a new part looks itself up a few seconds after it is added: price, what it is, and a picture
    await p.click('[data-a=add]:visible'); await p.click('#sheet [data-a=new][data-k=part]'); await p.fill('#f-pn', 'ZX-4410'); await p.click('[data-a=sheet-save]');
    await p.waitForFunction(() => /Shops call it/.test(document.querySelector('#detail') ? document.querySelector('#detail').textContent : '') && !!document.querySelector('#detail .thumbs img'), null, { timeout: 40000 });
    { const t = await p.textContent('#detail'); assert.match(t, /Haldex ZX-4410 Slack Adjuster/); assert.match(t, /Filled in from the web because it was blank: what it is, brand, category/); assert.match(t, /From the web/); assert.match(t, /Also sold as, or replaces\s*40010211/); assert.match(t, /Shops say it fits\s*Kenworth T680/); assert.match(t, /Spline\s*28/); assert.match(t, /\$129\.25/); } await shot('22b-new-part'); await noSideScroll('new part'); await backIfPhone();
    await tab('insights'); await p.click('#main [data-a=tool][data-v=pricecheck]'); { const t = await p.textContent('#main'); assert.match(t, /New parts \(0\)/); assert.match(t, /Every part \(\d+ of \d+ waiting\)/); assert.match(t, /Look up new parts by themselves/); assert.match(t, /Top 100 per truck model \(\d+ waiting\)/); } assert.match(await p.textContent('#main'), /3030Q/); assert.match(await p.textContent('#main'), /vs \$129\.25/); await shot('23-pricecheck'); await noSideScroll('price check');
    await tab('deals'); await p.click('#main [data-a=filter][data-v=board]'); await p.click('[data-a=board-refresh]'); await p.waitForFunction(() => /you sell this/.test(document.querySelector('#main').textContent), null, { timeout: 30000 }); await shot('24-board');
    { const t = await p.textContent('#main'); assert.match(t, /1 flyer read/); assert.match(t, /from a flyer/); assert.match(t, /Only \$115\.00 each/); }
    await p.click('[data-a=board-save-mine]'); await p.click('#main [data-a=filter][data-k=dtab][data-v=""]'); assert.match(await p.textContent('#list'), /Only \$119\.00 each|Brake Drums 3030Q/); await noSideScroll('board');
    // common parts by truck model: pick a model, start the run, see it working, stop it
    await tab('insights'); await p.click('#main [data-a=tool][data-v=modelcat]'); assert.match(await p.textContent('#main'), /Kenworth T680\s*Not looked up yet/); await p.click('#main [data-a=filter][data-k=mmake][data-v=Peterbilt]'); assert.match(await p.textContent('#main'), /Peterbilt 579/); await p.click('#main [data-a=filter][data-k=mmake][data-v=""]');
    await p.click('#main [data-a=filter][data-k=mmodel][data-v="Kenworth T680"]'); assert.match(await p.textContent('#main'), /Look up its 100 common parts/); await shot('25-model'); await noSideScroll('model catalogue');
    await p.click('#main [data-a=model-run]'); await p.waitForFunction(() => /Looking up Kenworth T680, oil filter/.test(document.querySelector('#main').textContent)); assert.match(await p.textContent('#jobs'), /Looking up Kenworth T680, oil filter, 0 of 100/); await noSideScroll('with the progress strip'); await p.click('#main [data-a=price-stop]');
    await p.waitForFunction(() => /oil filter\s*nothing found/.test(document.querySelector('#main').textContent) && !document.querySelector('#main [data-a=price-stop]'), null, { timeout: 40000 }); await noSideScroll('model catalogue after a run');
    // faster to use: remembered place, recently opened, press and hold, swipe, and Undo after a plain save
    { const touch = (sel, type, x, y) => p.evaluate(([sel, type, x, y]) => { const el = document.querySelector(sel), r = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 7, clientX: r.left + 30 + x, clientY: r.top + r.height / 2 + y })); }, [sel, type, x, y]);
      await tab('customers'); await p.fill('#cq', ''); await p.evaluate(() => { document.querySelector('#main').scrollTop = 260; }); await tab('parts'); await tab('customers'); assert.ok(await p.evaluate(() => document.querySelector('#main').scrollTop) > 200, name + ': customers did not return to where it was');
      await tab('customers'); assert.equal(await p.evaluate(() => document.querySelector('#main').scrollTop), 0);       // tapping the tab you are on goes to the top
      const first = await p.textContent('#list .row .t'); await p.click('#list .row'); await p.click('#detail [data-a=edit][data-t=company]'); const was = await p.inputValue('#f-city'); await p.fill('#f-city', 'Undotown'); await p.click('[data-a=sheet-save]');
      assert.match(await p.textContent('#detail'), /Undotown/); await p.click('#toast [data-a=undo]'); assert.doesNotMatch(await p.textContent('#detail'), /Undotown/); if (was) assert.match(await p.textContent('#detail'), new RegExp(was)); if (name === 'phone') await p.click('[data-a=back]');
      if (!(await p.isVisible('#q'))) await p.click('[data-a=search]:visible'); await p.focus('#q'); await p.waitForFunction(() => /Recently opened/.test(document.querySelector('#main').textContent)); assert.match(await p.textContent('#main'), new RegExp('Recently opened' + first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); await shot('29-recent');
      await p.evaluate(() => document.activeElement.blur()); if (name === 'phone') await p.click('[data-a=search]:visible'); await p.waitForFunction(() => !/Recently opened/.test(document.querySelector('#main').textContent));
      // press and hold a customer for its menu (right-click does the same on the PC)
      if (name === 'pc') await p.click('#list .row', { button: 'right' }); else { await touch('#list .row', 'pointerdown', 0, 0); await p.waitForTimeout(650); await touch('#list .row', 'pointerup', 0, 0); }
      await p.waitForSelector('#sheet .tiles'); assert.match(await p.textContent('#sheet'), /Log a visit or call.*Add a stop.*Quote.*Brief/); await shot('29b-hold'); await p.click('#sheet [data-a=sheet-close]');
      // swipe a follow-up to the right: done, with Undo
      await tab('follow'); const n0 = await p.$$eval('#main .row', (e) => e.length); await touch('#main .row', 'pointerdown', 0, 0); await touch('#main .row', 'pointermove', 40, 0); await touch('#main .row', 'pointermove', 120, 0); assert.ok(await p.$('#main .row.swiping.sw-go')); await touch('#main .row', 'pointerup', 120, 0);
      assert.equal(await p.$$eval('#main .row', (e) => e.length), n0 - 1); await p.click('#toast [data-a=undo]'); assert.equal(await p.$$eval('#main .row', (e) => e.length), n0); }
    // clearer screens: the same actions row on every record, sections that fold and stay folded, the reason beside a flag, sync that explains itself
    { await tab('customers'); await p.click('#list .row'); const d = await p.textContent('#detail'); assert.match(d, /since the last order|ordered today/); assert.ok(await p.$('#detail .actions'));
      const sec = '#detail section.fold'; await p.waitForSelector(sec); const key = await p.getAttribute(sec, 'data-fold'); await p.click(sec + ' h2'); assert.ok(await p.$(sec + '.closed')); await shot('28-fold'); await noSideScroll('folded');
      if (name === 'phone') await p.click('[data-a=back]'); await p.click('#list .row'); assert.equal(await p.getAttribute('#detail section.fold.closed', 'data-fold'), key); await p.click('#detail section.fold.closed h2'); assert.equal(await p.$('#detail section.fold.closed'), null); if (name === 'phone') await p.click('[data-a=back]');
      await tab('parts'); await p.click('#list .row'); assert.match(await p.textContent('#detail .actions'), /Quote this part.*Copy number/); if (name === 'phone') await p.click('[data-a=back]');
      await tab('invoices'); await p.click('#list .row'); assert.match(await p.textContent('#detail .actions'), /Customer.*Quote these again.*Copy number/); await p.click('#detail [data-a=inv-requote]'); await p.waitForSelector('#ql'); assert.ok((await p.$$('#ql .qline')).length >= 1); await p.click('#sheet [data-a=sheet-close]'); if (name === 'phone') await p.click('[data-a=back]');
      await p.click('.sync'); assert.match(await p.textContent('#sheet'), /Sync is off\. Everything is saved on this device only\./); assert.match(await p.textContent('#sheet'), /Turn on sync/); await shot('28b-sync'); await p.click('#sheet [data-a=sheet-close]'); }
    // polish: the review screen lists what the web filled in for ZX-4410, with its picture; clearing empties it; a typo still finds a customer
    { await tab('insights'); await p.click('#main [data-a=tool][data-v=webreview]'); let t = await p.textContent('#main'); assert.match(t, /ZX-4410/); assert.match(t, /What it is: Haldex ZX-4410 Slack Adjuster/); assert.ok(await p.$('#main .row img')); await shot('26-webreview'); await noSideScroll('web review');
      await p.click('#main [data-a=web-clear]'); assert.doesNotMatch(await p.textContent('#main'), /ZX-4410/); await p.click('#toast [data-a=undo]'); assert.match(await p.textContent('#main'), /ZX-4410/); await p.click('#main [data-a=web-keep-all]'); assert.match(await p.textContent('#main'), /Nothing to review/);
      if (!(await p.isVisible('#q'))) await p.click('[data-a=search]:visible'); await p.fill('#q', 'lakelnad'); t = await p.textContent('#main'); assert.match(t, /These are close/); assert.match(t, /Lakeland Aggregates/); await p.fill('#q', ''); if (name === 'phone' && await p.isVisible('#q')) await p.click('[data-a=search]:visible'); }
    // PC: keyboard shortcuts, and a form docked at the side with the list still usable beside it
    if (name === 'pc') { await tab('customers'); await p.click('#list .row'); await p.keyboard.press('?'); assert.match(await p.textContent('#sheet'), /Keyboard shortcuts.*Log a visit or call/s); await p.keyboard.press('Escape');
      await p.keyboard.press('e'); await p.waitForSelector('#f-city'); const box = await (await p.$('#sheet .sheet')).boundingBox(); assert.ok(box.x > 600 && box.height > 800, 'the form docks at the right, full height'); await p.waitForTimeout(300); { const b2 = await (await p.$('#sheet .sheet')).boundingBox(); assert.ok(Math.round(b2.x + b2.width) <= 1360, 'the docked form fits the window'); } await shot('27-docked');
      await p.fill('#f-city', 'Dockville'); await p.keyboard.press('Control+Enter'); assert.match(await p.textContent('#detail'), /Dockville/); await p.click('#toast [data-a=undo]');
      await p.keyboard.press('5'); assert.match(await p.textContent('#rail .nav.on'), /Parts/); await p.keyboard.press('l'); await p.waitForSelector('#sheet textarea[name=text]'); await p.keyboard.press('Escape'); await p.keyboard.press('4'); assert.match(await p.textContent('#rail .nav.on'), /Customers/); }
    // invoices within reach: on Today, on the customer, by typing the number, and on a bottom bar you choose
    await tab('today'); assert.match(await p.textContent('#main'), /Latest invoices/); assert.doesNotMatch(await p.textContent('#main'), /Recently opened/); await noSideScroll('today with invoices'); await shot('30-today');
    { const num = (await p.textContent('#main .list [data-t=invoice] .t')).replace('Invoice ', '').trim(); if (!(await p.isVisible('#q'))) await p.click('[data-a=search]:visible'); await p.fill('#q', num); assert.match(await p.textContent('#main'), new RegExp('Open invoice ' + num)); await p.press('#q', 'Enter'); await p.waitForSelector('#detail table'); assert.match(await p.textContent('#detail'), new RegExp(num)); if (name === 'phone') await p.click('[data-a=back]'); }
    await tab('customers'); await p.click('#list .row'); assert.match(await p.textContent('#detail'), /Invoices\s*\d+/); await noSideScroll('customer with invoices'); await shot('31-customer'); if (name === 'phone') await p.click('[data-a=back]');
    await tab('settings'); assert.match(await p.textContent('#main'), /Bottom bar on the phone/); await p.selectOption('#main [data-c=ptab][data-ix="1"]', 'invoices'); assert.match(await p.textContent('#tabs'), /Invoices/); assert.doesNotMatch(await p.textContent('#tabs'), /Stops/);
    await p.selectOption('#main [data-c=ptab][data-ix="1"]', 'stops'); assert.match(await p.textContent('#tabs'), /Stops/); await noSideScroll('settings');
    // the stop round: brief from the ticket, then deliver and wrap up; "call back in 2 weeks" becomes the follow-up
    await tab('today'); await p.click('.ticket [data-a=brief]'); assert.match(await p.textContent('#sheet'), /Brief: /); assert.match(await p.textContent('#sheet'), /Where they stand/); await shot('32-brief'); await noSideScroll('brief'); await p.click('#sheet [data-a=sheet-close]');
    await p.click('.ticket [data-a=stop-done]'); await p.waitForSelector('#sheet textarea[name=text]'); await p.fill('#sheet textarea[name=text]', 'Saw Dan. Call back in 2 weeks about drums'); await shot('33-wrapup'); await noSideScroll('wrap-up'); await p.click('[data-a=sheet-save]');
    assert.match(await p.textContent('#toast'), /Follow-up .*from what you wrote/); await tab('follow'); assert.match(await p.textContent('#main'), /Call back in 2 weeks about drums/);
    // search that answers: a customer's name plus words finds what they bought
    { if (!(await p.isVisible('#q'))) await p.click('[data-a=search]:visible'); await p.fill('#q', 'lakeland brake'); const t = await p.textContent('#main'); assert.match(t, /Lakeland Aggregates: brake/); assert.match(t, /times?, last/); await shot('35-answer'); await noSideScroll('search answer'); await p.fill('#q', ''); if (name === 'phone' && await p.isVisible('#q')) await p.click('[data-a=search]:visible'); }
    // a quote line offers what is usually bought with the part
    await tab('quotes'); await p.click('[data-a=add]:visible'); await p.click('#sheet [data-a=new][data-k=quote]'); await p.fill('#ql [data-k=pn]', '3030Q'); await p.press('#ql [data-k=pn]', 'Tab'); await p.waitForFunction(() => /They paid|Last sold|List price/.test(document.querySelector('#ql').textContent)); await shot('34-quote-line'); await noSideScroll('quote sheet'); await p.click('#sheet [data-a=sheet-close]');
    // follow-ups, invoices, notes, settings
    await tab('follow'); await noSideScroll('follow-ups'); assert.match(await p.textContent('#main'), /Wants brake drums quoted/); await shot('9-follow');
    await tab('invoices'); await p.waitForSelector('#list .row'); { const d = await p.$$eval('#list .row .s', (e) => e.map((x) => x.textContent.split('\u2022').pop().trim())); assert.ok(d.length > 1); }
    await p.click('#list .row'); await p.waitForSelector('#detail table'); await noSideScroll('invoice'); await shot('10-invoice'); if (name === 'phone') await p.click('[data-a=back]');
    // invoice PDFs: read two files, check and adjust the plan, file them, see the history, undo
    await tab('invoices'); await pick('#main [data-a=pick][data-kind=pdf]', [path.join(__dirname, 'fixtures/invoice-KP180001.pdf'), path.join(__dirname, 'fixtures/credit-KP180044.pdf')]);
    await p.waitForSelector('#sheet .list', { timeout: 60000 });
    if (/could not be loaded/.test(await p.textContent('#sheet'))) { console.log('  (' + name + ': PDF reader not reachable from here, the file step was skipped)'); await p.click('[data-a=sheet-close]'); }
    else {
      const t = await p.textContent('#sheet'); assert.match(t, /INVOICE/); assert.match(t, /CREDIT MEMO/); assert.match(t, /2 of 2 to file/); assert.match(t, /\$2,585\.66/); assert.match(t, /new part/); assert.match(t, /matched/); assert.match(t, /INCLUDES GASKET KIT/);
      assert.deepEqual((await p.$$eval('#sheet [data-k=number]', (e) => e.map((x) => x.value))).sort(), ['KP180001', 'KP180044']); await shot('14-pdf');
      const ix = await p.$eval('#sheet [data-k=number][value=KP180001]', (e) => e.dataset.ix);
      await p.uncheck('#sheet [data-c=pdf-line][data-ix="' + ix + '"][data-li="3"]'); assert.equal(await p.textContent('#pdf-tot-' + ix), '$2,560.16');
      await p.click('#sheet [data-a=pdf-stops]:nth-child(3)'); assert.equal(await p.textContent('[data-a=sheet-save]'), 'File 2'); await p.click('[data-a=sheet-save]'); await p.waitForSelector('#list .row');
      assert.match(await p.textContent('#list'), /KP180001/); assert.match(await p.textContent('#toast'), /Filed 2, 1 core opened, 1 stop added/);
      await tab('insights'); await p.click('#main [data-a=tool][data-v=imports]'); assert.match(await p.textContent('#main'), /2 documents/); await shot('15-imports');
      await p.click('#main [data-a=batch-undo]'); assert.match(await p.textContent('#main'), /Nothing has been imported/); await tab('invoices'); assert.doesNotMatch(await p.textContent('#list'), /KP180001/); console.log('  ' + name + ': PDF import, adjust, file, history and undo ok');
    }
    await tab('notes'); await p.fill('#note-new', 'Check the DEF pump core'); await p.press('#note-new', 'Enter'); assert.match(await p.textContent('#main .list'), /Check the DEF pump core/);
    // every insight opens and shows something
    await tab('insights'); await shot('12-insights'); const tools = await p.$$eval('#main [data-a=tool]', (e) => e.map((x) => x.dataset.v)); assert.ok(tools.length >= 20);
    for (const t of tools) { await p.click('#main [data-a=tool][data-v=' + t + ']'); await p.waitForSelector('#main [data-a=tool-back]'); assert.ok((await p.textContent('#main')).length > 80, t); await noSideScroll('insight ' + t); if (['scorecard', 'pace', 'pipeline', 'reorder'].includes(t)) await shot('13-' + t); if (t === 'promo') { await p.fill('#promo-in', 'k093-1215 pf7930 nothere'); assert.match(await p.textContent('#tool-out'), /2 of 3 part numbers/); } if (t === 'vin') { await p.fill('#vin-in', '481207'); assert.match(await p.textContent('#tool-out'), /T680/); } await p.click('#main [data-a=tool-back]'); }
    await tab('settings'); await shot('11-settings'); await noSideScroll('settings');
    // everything typed is still there after closing and reopening
    await p.evaluate(() => new Promise((r) => setTimeout(r, 600))); const wasTab = await p.evaluate(() => (document.querySelector('#rail .nav.on span') || {}).textContent || ''); await p.reload(); await p.waitForSelector('#main .col'); if (name === 'pc') assert.equal(await p.evaluate(() => (document.querySelector('#rail .nav.on span') || {}).textContent || ''), wasTab, 'reopening soon after returns to the same screen'); await tab('today'); await p.waitForSelector('.ticket'); await tab('notes'); assert.match(await p.textContent('#main .list'), /Check the DEF pump core/);
    // import a file of old data: samples go away, real records appear
    await tab('settings');
    const pg = { id: 'aaaa-1111', title: 'Damiron', raw: { id: 'aaaa-1111', last_edited_time: '2026-11-01T10:00:00.000Z', properties: { Name: { type: 'title', title: [{ plain_text: 'Damiron' }] }, City: { type: 'rich_text', rich_text: [{ plain_text: 'Fremont' }] } } } };
    await pick('#main [data-a=pick][data-kind=data]', { name: 'Companies.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ title: 'Companies', pages: [pg] })) });
    await p.waitForSelector('#sheet .list'); assert.match(await p.textContent('#sheet'), /Customers/); await p.click('[data-a=sheet-close]'); await tab('customers'); assert.deepEqual(await p.$$eval('#list .row .t', (e) => e.map((x) => x.textContent)), ['Damiron']);
    await ctx.close(); console.log('  ok ' + name);
  }
  await b.close(); if (errs.length) { console.error(errs.join('\n')); process.exit(1); } console.log('ui passed');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
