// Walks every tab on PC and phone, opens a record on each, tries each record tab, and presses every button that only shows something.
// It fails on anything thrown, and on text that should never reach the screen (undefined, NaN, [object Object]).
const { chromium } = require('playwright'); const path = require('path');
const url = 'file://' + path.join(__dirname, '../dist/index.html');
const SKIP = /del|remove|wipe|reset|clear-all|import|pick|file|cam|scan|photo|shoot|call|sms|email|mail|map|share|export|backup|restore|sync|blaze|bz|paccar|pc-|price-run|notion|ecat|lock|pin|print|pdf|web|url|link-out|demo|sample|setup-go|voice|mic/i;
const BAD = /\bundefined\b|\bNaN\b|\[object Object\]|\bnull\b(?! )/;
(async () => {
  const b = await chromium.launch(), found = []; let presses = 0, looks = 0, pressed = new Set(), seen = new Set();
  for (const [name, vp] of [['pc', { width: 1400, height: 900 }], ['phone', { width: 400, height: 820 }]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, reducedMotion: 'reduce', hasTouch: name === 'phone' }); const p = await ctx.newPage(); let where = name + ' start';
    p.on('pageerror', (e) => found.push(where + ' :: threw: ' + String(e.message).slice(0, 300)));
    p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|net::|fonts|favicon|CORS|blocked/i.test(m.text())) found.push(where + ' :: console: ' + m.text().slice(0, 300)); });
    p.on('dialog', (d) => d.dismiss().catch(() => {}));
    await p.goto(url); await p.waitForSelector('.ticket'); await p.waitForTimeout(600);
    const tabs = await p.evaluate(() => { const s = new Set(); document.querySelectorAll('[data-a=go][data-tab]').forEach((e) => s.add(e.dataset.tab)); return [...s]; });
    let all = tabs.slice(); if (name === 'phone') { await p.click('#tabs [data-tab=more]'); if (await p.isVisible('#main [data-a=more-all]')) await p.click('#main [data-a=more-all]'); all = [...new Set(all.concat(await p.evaluate(() => [...document.querySelectorAll('#main [data-tab]')].map((e) => e.dataset.tab))))]; }
    const goTab = async (t) => { await p.evaluate(() => { const x = document.querySelector('#sheet:not([hidden]) [data-a=sheet-close]'); if (x) x.click(); }); if (await p.isVisible('[data-a=go][data-tab="' + t + '"]')) { await p.click('[data-a=go][data-tab="' + t + '"]'); return true; } if (name === 'phone') { await p.click('#tabs [data-tab=more]'); if (await p.isVisible('#main [data-a=more-all]')) await p.click('#main [data-a=more-all]'); if (await p.isVisible('#main [data-tab="' + t + '"]')) { await p.click('#main [data-tab="' + t + '"]'); return true; } } return false; };
    const look = async () => { looks++; const t = await p.evaluate(() => { const grab = (sel) => { const e = document.querySelector(sel); return e && !e.hidden ? e.innerText : ''; }; return [grab('#main'), grab('#detail'), grab('#sheet')].join('\n'); }); const m = BAD.exec(t); if (m) found.push(where + ' :: shows "' + t.slice(Math.max(0, m.index - 60), m.index + 40).replace(/\s+/g, ' ') + '"'); };
    const press = async (scope, reset) => { const acts = await p.evaluate((scope) => [...new Set([...document.querySelectorAll(scope + ' [data-a]')].filter((e) => e.offsetParent && !e.closest('.row, tr, #tabs, #rail')).map((e) => e.dataset.a))], scope);
      for (const a of acts) { seen.add(a); if (SKIP.test(a) || /^(go|open|back|search|add)$/.test(a)) continue; const before = where; where = before + ' > ' + a; if (reset && !(await p.locator(scope + ' [data-a="' + a + '"]:visible').count())) { try { await reset(); } catch (_) {} } const el = p.locator(scope + ' [data-a="' + a + '"]:visible').first(); if (!(await el.count())) { where = before; continue; }
        try { await el.click({ timeout: 1500 }); presses++; pressed.add(a); } catch (_) { where = before; continue; } await p.waitForTimeout(60); await look();
        if (await p.isVisible('#sheet .sheet')) { const inner = await p.evaluate(() => [...new Set([...document.querySelectorAll('#sheet .rtabs button, #sheet .seg button, #sheet .chip')].map((e, i) => i))].slice(0, 6)); for (const i of inner) { try { await p.locator('#sheet .rtabs button, #sheet .seg button, #sheet .chip').nth(i).click({ timeout: 800 }); await look(); } catch (_) {} } await p.evaluate(() => { const x = document.querySelector('#sheet [data-a=sheet-close]'); if (x) x.click(); }); }
        where = before; } };
    for (const t of all) { where = name + ' ' + t; if (!(await goTab(t))) continue; await p.waitForTimeout(80); await look(); await press('#main', () => goTab(t));
      // chips and filters on the list
      const chips = await p.locator('#main .chip:visible, #main .seg button:visible').count(); for (let i = 0; i < Math.min(chips, 8); i++) { try { where = name + ' ' + t + ' chip ' + i; await p.locator('#main .chip:visible, #main .seg button:visible').nth(i).click({ timeout: 800 }); await look(); } catch (_) {} }
      await goTab(t); where = name + ' ' + t + ' record';
      const row = p.locator('#main .list > .row[data-a=open]:visible, #main table.desk tbody tr:visible').first(); if (!(await row.count())) continue; try { await row.click({ timeout: 1500 }); } catch (_) { continue; } await p.waitForTimeout(120); await look();
      const rt = await p.locator('#detail .rtabs button:visible').count(); for (let i = 0; i < rt; i++) { where = name + ' ' + t + ' record tab ' + i; try { await p.locator('#detail .rtabs button:visible').nth(i).click({ timeout: 800 }); await p.waitForTimeout(60); await look(); const ii = i; await press('#detail', async () => { await goTab(t); await p.locator('#main .list > .row[data-a=open]:visible, #main table.desk tbody tr:visible').first().click({ timeout: 1500 }); await p.locator('#detail .rtabs button:visible').nth(ii).click({ timeout: 800 }); }); } catch (_) {} }
      if (!rt) await press('#detail', async () => { await goTab(t); await p.locator('#main .list > .row[data-a=open]:visible, #main table.desk tbody tr:visible').first().click({ timeout: 1500 }); });
      // the edit form of the record
      where = name + ' ' + t + ' record edit'; const ed = p.locator('#detail [data-a=edit]:visible').first(); if (await ed.count()) { try { await ed.click({ timeout: 1000 }); await look(); await p.evaluate(() => { const x = document.querySelector('#sheet [data-a=sheet-close]'); if (x) x.click(); }); } catch (_) {} }
    }
    // search: something that matches, something that does not
    for (const q of ['a', 'filter', 'zzzzqq', '176', "o'b <b>"]) { where = name + ' search ' + q; await goTab('today'); const box = p.locator('#q:visible, #dock input:visible').first(); if (await box.count()) { await box.fill(q); await p.waitForTimeout(350); await look(); await box.fill(''); } }
    // the add menu and each thing in it
    where = name + ' add'; await goTab('today'); const add = p.locator('[data-a=add]:visible').first(); if (await add.count()) { await add.click(); await p.waitForTimeout(80); const n = await p.locator('#sheet [data-a]:visible').count(); const names = await p.evaluate(() => [...document.querySelectorAll('#sheet [data-a]')].map((e) => e.dataset.a + '|' + (e.dataset.t || e.dataset.k || ''))); await p.evaluate(() => { const x = document.querySelector('#sheet [data-a=sheet-close]'); if (x) x.click(); });
      for (let i = 0; i < n; i++) { if (SKIP.test(names[i]) || /sheet-close/.test(names[i])) continue; where = name + ' add > ' + names[i]; try { await add.click({ timeout: 1000 }); await p.locator('#sheet [data-a]').nth(i).click({ timeout: 1000 }); await p.waitForTimeout(80); await look(); } catch (_) {} await p.evaluate(() => { const x = document.querySelector('#sheet:not([hidden]) [data-a=sheet-close]'); if (x) x.click(); }); } }
    console.log('  ' + name + ': ' + all.length + ' tabs walked, ' + presses + ' buttons pressed (' + pressed.size + ' different), ' + looks + ' screens read'); await ctx.close();
  }
  if (process.env.SHOW) console.log('not pressed: ' + [...seen].filter((a) => !pressed.has(a)).join(' ')); await b.close(); const uniq = [...new Set(found)]; if (uniq.length) { console.log(uniq.length + ' FOUND'); for (const f of uniq) console.log(' - ' + f); process.exit(1); } console.log('all passed'); process.exit(0);
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
