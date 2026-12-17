const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  require('node:fs').mkdirSync('tmp', { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true }),
    p = await browser.newPage({ viewport: { width: 1280, height: 720 }, offline: true });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.setDefaultTimeout(5000);
  await p.goto(require('url').pathToFileURL(process.cwd() + '/index.html').href);
  const click = (a) =>
    p
      .locator('[data-do="' + a + '"]:visible')
      .last()
      .click();
  await click('start');
  assert.equal(await p.locator('.gameDesc').count(), 3);
  await click('mini-0');
  await click('pick-lea');
  await click('begin');
  const time = () => p.evaluate(() => run.time);
  const start = await time();
  await p.waitForTimeout(380);
  assert.ok((await time()) > start);
  const layout = await p.evaluate(() => run.layout);
  assert.equal(new Set(layout).size, 10);
  await p.keyboard.press('Escape');
  const paused = await time();
  await p.waitForTimeout(300);
  assert.equal(await time(), paused);
  await click('close');
  // Hit the cloth itself away from the product tag.
  await p.mouse.click(75, 180);
  await p.waitForSelector('.counter');
  assert.equal(await p.evaluate(() => run.shop), layout[0]);
  await click('leave');
  for (let i = 0; i < 5; i++) {
    await p.evaluate((i) => (run.time = i * 5 + 0.4), i);
    await p.waitForSelector('[data-do="shop-' + layout[i * 2] + '"]:visible');
    assert.deepEqual(
      await p.locator('.roofTag:visible').evaluateAll((nodes) => nodes.map((el) => el.dataset.do)),
      layout.slice(i * 2, i * 2 + 2).map((id) => 'shop-' + id),
    );
  }
  await p.evaluate(() => (run.time = 21.8));
  await p.waitForSelector('canvas[data-direction=return]');
  await p.evaluate(() => (run.time = 43.8));
  await p.waitForSelector('canvas[data-direction=out]');
  assert.equal(await p.evaluate(() => run.answers.length), 0);
  await p.locator('.roofTag:visible').last().focus();
  await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(() => run.shop), layout[1]);
  const frozen = await time();
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [390, 844],
    [768, 1024],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(150);
    const clipped = await p.evaluate(() =>
      [...document.querySelectorAll('#monti button')].some((b) => {
        const r = b.getBoundingClientRect();
        return (
          r.left < 0 ||
          r.right > innerWidth ||
          r.bottom > innerHeight ||
          r.top < 0 ||
          !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
        );
      }),
    );
    assert.equal(clipped, false, 'Controls clipped at ' + width);
  }
  assert.equal(await time(), frozen);
  await click('buy-2');
  await click('directory');
  assert.equal(await p.locator('.stallsList button').count(), 10);
  assert.equal(await p.locator('.stallsList button:disabled').count(), 1);
  await click('shop-' + layout[3]);
  await click('buy-2');
  await p.reload();
  await click('start');
  await click('mini-0');
  await click('resume');
  assert.equal(await p.evaluate(() => run.answers.length), 2);
  await click('directory');
  await click('shop-' + layout[7]);
  await click('buy-2');
  assert.equal(await p.locator('.purchase').count(), 3);
  assert.equal(await p.innerText('.sum b'), '30 / 30');
  await click('again');
  await click('pick-sam');
  await click('begin');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.waitForTimeout(150);
  const still = await time();
  for (let i = 0; i < 10; i++) {
    await click('directory');
    await click('shop-' + i);
    assert.equal(await p.locator('.bargain').count(), 3);
    await click('leave');
  }
  assert.equal(await time(), still);
  for (const id of [3, 4, 5]) {
    await click('directory');
    await click('shop-' + id);
    await click('buy-0');
  }
  assert.equal(await p.innerText('.sum b'), '6 / 30');
  await click('home');
  await click('teacher');
  assert.match(await p.innerText('#modal'), /36 \/ 60/);
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS Monti walk, turns, canopies, ten shops, resume, replay and receipt');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
