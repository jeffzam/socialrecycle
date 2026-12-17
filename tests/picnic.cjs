const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await browser.newPage({
    offline: true,
    viewport: { width: 1152, height: 648 },
    reducedMotion: 'reduce',
  });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.setDefaultTimeout(7500);
  await require('./skip-intro.cjs')(p);
  await p.goto(require('node:url').pathToFileURL(process.cwd() + '/index.html').href);
  const loc = (a) => p.locator('[data-do="' + a + '"]:visible').last(),
    click = (a) => loc(a).click();
  await click('start');
  await click('mini-1');
  await p.fill('#code', 'Rose7');
  await click('begin');
  assert.equal(await p.locator('.speechBalloon,.bubbleChoice,.gardenTalk').count(), 0);
  await click('zone-3');
  assert.equal(await p.evaluate(() => run.trail.zone), 0);
  await click('zone-2');
  await loc('pack-00').dragTo(p.locator('.hamper'));
  assert.equal(await p.evaluate(() => run.trail.packed[0]), 0);
  await click('pause');
  await click('home');
  await p.reload();
  await click('start');
  await click('mini-1');
  await click('resume');
  assert.equal(await p.evaluate(() => run.trail.packed[0]), 0);
  await require('./walkthrough.cjs')(p, click, true);
  assert.equal(await p.innerText('h1'), 'Recovering');
  await click('again');
  assert.equal(await p.inputValue('#code'), 'Rose7');
  await click('begin');
  await click('zone-2');
  for (let i = 0; i < 4; i++) await click('pack-' + i + (i === 1 || i === 3 ? '1' : '0'));
  await click('eat');
  await click('serve-1');
  await click('serve-0');
  await loc('scrap-0').dragTo(loc('dest-2'));
  assert.equal(await p.evaluate(() => run.trail.misses), 1);
  await loc('scrap-0').dragTo(loc('dest-3'));
  assert.deepEqual(await p.evaluate(() => run.trail.cleared), [0]);
  await click('scrap-1');
  await click('dest-3');
  const meal = await p.evaluate(() => traceAnswers(run.trail)[2]);
  assert.equal(meal.savedFood, true);
  assert.equal(await p.evaluate(() => extraWaste(run.trail)), 1);
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS trail drag, recover, resume, replay, review and sorting alternatives');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
