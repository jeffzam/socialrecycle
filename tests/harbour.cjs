const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await browser.newPage({ offline: true, viewport: { width: 1280, height: 720 } });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.setDefaultTimeout(6500);
  await require('./skip-intro.cjs')(p);
  await p.goto(require('url').pathToFileURL(process.cwd() + '/index.html').href);
  const action = (a) => p.locator('[data-do="' + a + '"]:visible').last();
  for (const a of ['start', 'mini-2', 'begin', 'go']) await action(a).click();
  const first = p.locator('.debris').first();
  const position = () => first.evaluate((el) => [parseFloat(el.style.left), parseFloat(el.style.top)]);
  const here = await position();
  await p.keyboard.down('ArrowDown');
  await p.waitForTimeout(300);
  await p.keyboard.down('ArrowRight');
  await p.waitForFunction(() => parseFloat(document.querySelector('.debris').style.left) < innerWidth * 0.45);
  await p.keyboard.up('ArrowRight');
  const turned = await position();
  assert.ok(turned[0] < here[0] - 40);
  const centre = await p.locator('.luzzu').evaluate((el) => el.offsetLeft);
  assert.equal(centre, 640);
  await p.keyboard.down('ArrowLeft');
  await p.waitForFunction(
    (x) => parseFloat(document.querySelector('.debris').style.left) > x + 20,
    turned[0],
  );
  await p.keyboard.up('ArrowLeft');
  await p.keyboard.up('ArrowDown');
  await p.keyboard.down('ArrowUp');
  await p.waitForTimeout(1200);
  await p.keyboard.up('ArrowUp');
  assert.notDeepEqual(await position(), turned);
  assert.equal(await p.locator('.debris').count(), 8);
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog[open]');
  const paused = await position();
  await p.waitForTimeout(400);
  assert.deepEqual(await position(), paused);
  await action('close').click();
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [390, 844],
    [768, 1024],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(180);
    assert.ok(
      await p.evaluate(() =>
        [...document.querySelectorAll('#voyage button:not(.debris)')].every((b) => {
          const r = b.getBoundingClientRect();
          return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.top >= 0;
        }),
      ),
      'Helm controls clipped at ' + width,
    );
  }
  await p.keyboard.press('Space');
  await p.waitForSelector('.bigFind');
  const item = await p.evaluate(() => tasks.indexOf(current()));
  await p.reload();
  for (const a of ['start', 'mini-2', 'resume']) await action(a).click();
  assert.equal(await p.evaluate(() => tasks.indexOf(current())), item);
  await action('answer-' + (await p.evaluate(() => current().key))).click();
  await action('next').click();
  assert.equal(await p.locator('.debris').count(), 7);
  assert.equal(await p.locator('.debris[data-id="' + item + '"]').count(), 0);
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS harbour movement, manual pickup, responsive controls and resume');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
