const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await browser.newPage({ offline: true, viewport: { width: 1152, height: 648 }, hasTouch: true });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.setDefaultTimeout(7500);
  await require('./skip-intro.cjs')(p);
  await p.goto(require('node:url').pathToFileURL(process.cwd() + '/index.html').href);
  const tap = (a) =>
    p
      .locator('[data-do="' + a + '"]:visible')
      .last()
      .tap();
  const shot = (n) => p.screenshot({ path: 'tmp/water-' + n + '.jpg' });
  const state = () =>
    p.evaluate(() => [
      run.partner,
      run.trail.x,
      run.trail.y,
      run.trail.observerX,
      run.trail.observerY,
      run.trail.water,
    ]);
  await tap('start');
  await tap('mini-1');
  await tap('begin');
  await tap('zone-1');
  await shot('start');
  await p.locator('.emptyCan').tap();
  await p.waitForSelector('.refillStream');
  await shot('filling');
  await p.waitForSelector('.refillStream', { state: 'detached' });
  await shot('full');
  assert.deepEqual(await state(), ['lea', 26, 75, 40, 78, 2]);
  await tap('find-plant0');
  await p.waitForFunction(() => run.trail.pond.includes(0));
  await p.waitForTimeout(460);
  await shot('pour');
  assert.deepEqual(await state(), ['lea', 59, 79, 40, 78, 1]);
  await tap('person-sam');
  assert.deepEqual(await state(), ['sam', 40, 78, 59, 79, 1]);
  await tap('pause');
  await tap('home');
  await p.reload();
  await tap('start');
  await tap('mini-1');
  await tap('resume');
  assert.deepEqual(await state(), ['sam', 40, 78, 59, 79, 1]);
  await tap('water');
  await p.waitForFunction(() => run.trail.pond.includes(1));
  assert.deepEqual(await state(), ['sam', 78, 72, 59, 79, 0]);
  await tap('zone-2');
  await shot('picnic');
  // Aim at the visible actors while they breathe at the picnic table.
  await p.touchscreen.tap(111, 371);
  assert.equal((await state())[0], 'lea');
  await p.touchscreen.tap(1002, 365);
  assert.equal((await state())[0], 'sam');
  await tap('pause');
  await tap('home');
  await p.evaluate(() => localStorage.removeItem('eco1.mini1'));
  await p.reload();
  await tap('start');
  await tap('mini-1');
  await tap('begin');
  await tap('zone-1');
  await tap('person-sam');
  await tap('find-plant1');
  await p.waitForFunction(() => run.trail.pond.includes(1));
  assert.deepEqual(await state(), ['sam', 78, 72, 54, 82, 1]);
  await tap('find-plant0');
  await p.waitForFunction(() => run.trail.pond.includes(0));
  assert.equal((await state())[5], 0);
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS tap either character, fill and carry, handoff, resume, auto-fetch and both plants');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
