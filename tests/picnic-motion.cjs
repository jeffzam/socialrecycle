const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await browser.newPage({ offline: true, viewport: { width: 1280, height: 720 } });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.setDefaultTimeout(9000);
  await require('./skip-intro.cjs')(p);
  await p.goto(require('node:url').pathToFileURL(process.cwd() + '/index.html').href);
  const click = (a) =>
    p
      .locator('[data-do="' + a + '"]:visible')
      .last()
      .click();
  await click('start');
  await click('mini-1');
  await click('begin');
  await p.keyboard.down('ArrowLeft');
  await p.waitForFunction(() => run.trail.x < 32);
  await p.keyboard.up('ArrowLeft');
  await click('find-lift');
  await p.waitForFunction(() => run.trail.cup);
  await click('dest-0');
  await click('zone-1');
  await click('find-barrel');
  await p.waitForFunction(() => run.trail.water === 2);
  assert.equal(await p.evaluate(() => run.trail.swaps), 0);
  assert.equal(await p.evaluate(() => run.trail.observerX), 40);
  await click('lead-sam');
  assert.equal(await p.evaluate(() => run.trail.water), 2);
  const stationary = await p.evaluate(() => run.trail.observerX);
  await click('find-plant1');
  await p.waitForFunction(() => run.trail.x > 48);
  await p.keyboard.press('Escape');
  const paused = await p.evaluate(() => run.trail.x);
  await p.waitForTimeout(330);
  assert.equal(await p.evaluate(() => run.trail.x), paused);
  await click('close');
  await p.waitForFunction(() => run.trail.pond.includes(1));
  assert.equal(await p.evaluate(() => run.trail.water), 1);
  assert.equal(await p.evaluate(() => run.trail.observerX), stationary);
  await p.waitForSelector('.rainLine', { state: 'attached', timeout: 14500 });
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [390, 844],
    [768, 1024],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await click('zone-2');
    const clipped = await p.evaluate(() =>
      [...document.querySelectorAll('.packItem,.trailStop,.trTeam button')].some((b) => {
        const r = b.getBoundingClientRect();
        return (
          r.left < 0 ||
          r.top < 0 ||
          r.right > innerWidth ||
          r.bottom > innerHeight ||
          !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
        );
      }),
    );
    assert.equal(clipped, false, 'overlap at ' + width);
  }
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS trail movement, independent characters, weather, pause and five display sizes');
})().catch((err) => {
  console.log(err);
  process.exit(1);
});
