const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  require('node:fs').mkdirSync('tmp', { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true }),
    p = await browser.newPage({ viewport: { width: 1280, height: 720 }, offline: true });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.setDefaultTimeout(7500);
  await p.goto(require('url').pathToFileURL(process.cwd() + '/index.html').href);
  const click = (a) =>
    p
      .locator('[data-do="' + a + '"]:visible')
      .last()
      .click();
  await click('start');
  await click('mini-0');
  await click('pick-lea');
  await click('begin');
  await click('go');
  await p.waitForSelector('[data-action=idle]');
  const standby = await p.evaluate(() => run.street.friend);
  await click('hint');
  await p.waitForSelector('[data-talk=ask]');
  await p.waitForFunction(() => run.street.friend !== 693);
  await click('opinion');
  await click('thanks');
  await p.waitForFunction(() => run.street.friend === 693);
  const initial = await p.evaluate(() => run.street.x);
  await p.keyboard.down('ArrowLeft');
  await p.waitForTimeout(540);
  await p.keyboard.up('ArrowLeft');
  await p.waitForSelector('[data-action=idle]');
  assert.ok((await p.evaluate(() => run.street.x)) < initial - 55);
  await p.mouse.click(1000, 510);
  await p.waitForSelector('[data-action=walking]');
  await p.waitForSelector('[data-action=idle]');
  assert.equal(await p.evaluate(() => run.answers.length), 0);
  assert.equal(await p.evaluate(() => run.street.friend), standby);
  await p.mouse.click(580, 510);
  await p.waitForSelector('[data-action=idle]');
  const spot = await p.evaluate(() => run.options.indexOf(0));
  await click('visit-' + spot);
  await p.waitForTimeout(600);
  await p.waitForSelector('[data-action=idle]');
  await p.locator(':focus').evaluateAll((nodes) => nodes.forEach((n) => n.blur()));
  await p.keyboard.press('Space');
  await p.waitForSelector('[data-action=reaching]');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(1200);
  assert.equal(await p.evaluate(() => run.answers.length), 0);
  assert.ok(await p.locator('dialog').isVisible());
  await click('close');
  await p.waitForSelector('[data-do^=fruit]');
  assert.equal(await p.evaluate(() => run.orangeStops.length), 1);
  const target = await p.locator('.offer:enabled').first().getAttribute('data-do');
  await click('visit-' + target.split('-')[1]);
  await p.waitForTimeout(600);
  await p.waitForSelector('[data-action=idle]');
  await click(target);
  await p.waitForSelector('[data-action=lifting]');
  await p.waitForFunction(() => run.orangeStops.length === 2);
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [390, 844],
    [768, 1024],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(170);
    await p.screenshot({ path: 'tmp/phone' + width + '.jpg', quality: 86 });
    const clipped = await p.evaluate(() =>
      [...document.querySelectorAll('.marketControls button')].some((b) => {
        let r = b.getBoundingClientRect();
        return r.left < 0 || r.right > innerWidth || r.bottom > innerHeight;
      }),
    );
    assert.equal(clipped, false, 'Controls clipped at ' + width);
  }
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS animated controls');
})().catch((err) => {
  console.log(err);
  process.exit(1);
});
