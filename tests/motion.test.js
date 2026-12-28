// Movement, filled icons and drawings on the phone, with movement left on: each one happens, and nothing throws.
const { chromium } = require('playwright'); const path = require('path'), assert = require('assert');
const url = 'file://' + path.join(__dirname, '../dist/index.html'), shots = process.env.SHOTS || '';
(async () => {
  const b = await chromium.launch(), errs = [];
  const ctx = await b.newContext({ viewport: { width: 400, height: 820 }, deviceScaleFactor: 1, hasTouch: true }); const p = await ctx.newPage(); await p.addInitScript(() => { window.__noOrbit = true; });
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load/.test(m.text())) errs.push('console: ' + m.text()); });
  await p.goto(url); await p.waitForSelector('.ticket'); await p.waitForTimeout(700);
  // the tab you are on has the filled icon, the others the thin one
  assert.equal(await p.locator('#tabs .tab.on svg.i.on .f').count() > 0, true, 'selected tab is filled'); assert.equal(await p.locator('#tabs .tab:not(.on):not(.add) svg.i.on').count(), 0);
  // going to a tab further along slides in from the right, going back from the left
  await p.click('#tabs [data-tab=parts]'); assert.equal(await p.evaluate(() => document.querySelector('#main').classList.contains('slide') && parseFloat(document.querySelector('#main').style.getPropertyValue('--dx')) > 0), true, 'slides from the right');
  assert.equal(await p.locator('#tabs [data-tab=parts] svg.i.on').count(), 1);
  await p.click('#tabs [data-tab=today]'); assert.equal(await p.evaluate(() => parseFloat(document.querySelector('#main').style.getPropertyValue('--dx')) < 0), true, 'slides from the left');
  // the total on Today counts up and lands on the real figure
  const big = p.locator('#main .hero .big').first(); if (await big.count()) { await p.click('#tabs [data-tab=parts]'); await p.click('#tabs [data-tab=today]'); await p.waitForTimeout(900); const shown = await big.textContent(); await p.waitForTimeout(300); assert.equal(await big.textContent(), shown, 'the count settles'); assert.match(shown, /\d/); }
  if (shots) await p.screenshot({ path: path.join(shots, 'motion-today.png') });
  // a form slides back down when closed, and leaves nothing behind
  await p.click('#top [data-a=add]:visible'); await p.waitForSelector('#sheet .sheet'); await p.click('#sheet [data-a=sheet-close]'); assert.equal(await p.locator('#sheet-ghost .sheet').count(), 1, 'the closing form is shown sliding away'); assert.equal(await p.isHidden('#sheet'), true);
  await p.waitForTimeout(600); assert.equal(await p.locator('#sheet-ghost').count(), 0, 'and is gone after');
  // a follow-up marked done slides away, the list closes over it, and nothing is left behind
  await p.click('#tabs [data-tab=more]'); if (await p.isVisible('#main [data-a=more-all]') && !(await p.isVisible('#main [data-tab=follow]'))) await p.click('#main [data-a=more-all]'); await p.click('#main [data-tab=follow]'); await p.waitForSelector('#main [data-a=fu-done]');
  const n = await p.locator('#main [data-a=fu-done]').count(); await p.click('#main [data-a=fu-done]');
  assert.equal(await p.locator('#main .row.gone').count(), 1, 'the finished row is shown sliding away'); assert.equal(await p.locator('#main [data-a=fu-done]').count(), n - 1, 'and no longer counts as a row');
  await p.waitForTimeout(700); assert.equal(await p.locator('#main .row.gone').count(), 0);
  // a screen with nothing on it has its drawing
  while (await p.locator('#main [data-a=fu-done]').count()) { await p.click('#main [data-a=fu-done]'); await p.waitForTimeout(60); }
  await p.click('#tabs [data-tab=more]'); await p.click('#main [data-tab=invoices]'); for (let i = 0; i < 30 && await p.locator('#main .row[data-t=invoice]').count(); i++) await p.click('#main [data-a=month][data-n="-1"]');
  await p.waitForTimeout(700); assert.equal(await p.locator('#main .empty svg.art').count(), 1, 'the empty screen has a drawing'); if (shots) await p.screenshot({ path: path.join(shots, 'motion-empty.png') });
  // movement off: no slide, no ghost
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.click('#tabs [data-tab=parts]'); if (shots) await p.screenshot({ path: path.join(shots, 'motion-parts.png') }); assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('#main')).animationName), 'none');
  await p.click('#top [data-a=add]:visible'); await p.waitForSelector('#sheet .sheet'); await p.click('#sheet [data-a=sheet-close]'); assert.equal(await p.locator('#sheet-ghost').count(), 0);
  assert.deepEqual(errs, []); assert.ok(n >= 1);
  console.log('  ok movement: filled tab icon, slide by direction, count settles, form slides away, finished row slides away, empty screen drawing, off when asked'); console.log('all passed'); await b.close(); process.exit(0);
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
