const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  require('node:fs').mkdirSync('tmp', { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true }),
    p = await browser.newPage({ viewport: { width: 1280, height: 720 }, offline: true });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.setDefaultTimeout(5000);
  await require('./skip-intro.cjs')(p);
  await p.goto(require('url').pathToFileURL(process.cwd() + '/index.html').href);
  const click = (a) =>
    p
      .locator('[data-do="' + a + '"]:visible')
      .last()
      .click();

  async function purchase(score) {
    const stall = await p.evaluate(() => run.shop);
    if (stall === 0 && score !== 1) await click(score === 2 ? 'removePair' : 'addPair');
    if (stall === 1) {
      await click('placeIn-' + (score >= 1 ? 1 : 2));
      await click('placeIn-' + (score === 2 ? 0 : 2));
    }
    if (stall === 4) for (let i = 0; i < score; i++) await click('returnCan-' + i);
    if (stall === 7) {
      await click('pastry-' + Number(score > 0));
      await click('pastry-' + Number(score === 2));
    }
    await click('buy-' + score);
  }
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
  await purchase(2);
  await click('directory');
  assert.equal(await p.locator('.stallsList button').count(), 10);
  assert.equal(await p.locator('.stallsList button:disabled').count(), 1);
  await click('shop-' + layout[3]);
  await purchase(2);
  await p.reload();
  await click('start');
  await click('mini-0');
  await click('resume');
  assert.equal(await p.evaluate(() => run.answers.length), 2);
  await click('directory');
  await click('shop-' + layout[7]);
  await purchase(2);
  assert.equal(await p.locator('.purchase').count(), 3);
  assert.equal(await p.innerText('.sum b'), '30 / 30');
  await click('again');
  await click('pick-sam');
  await click('begin');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.waitForTimeout(150);
  const still = await time();
  const prompts = new Set();
  for (let i = 0; i < 10; i++) {
    await click('directory');
    await click('shop-' + i);

    prompts.add(await p.innerText('.counter header'));
    if ([0, 1, 4, 7].includes(i)) assert.equal(await p.locator('.activity').count(), 1);
    else assert.equal(await p.locator('.bargain').count(), 3);
    await click('leave');
  }
  assert.equal(prompts.size, 10);
  assert.equal(await time(), still);
  for (const id of [3, 4, 5]) {
    await click('directory');
    await click('shop-' + id);
    await purchase(0);
  }
  assert.equal(await p.innerText('.sum b'), '6 / 30');
  await click('home');
  await click('teacher');
  assert.match(await p.innerText('#modal'), /36 \/ 60/);

  await click('close');
  await click('start');
  await click('mini-0');
  await click('pick-lea');
  await click('begin');
  await click('directory');
  await click('shop-1');
  await click('placeIn-1');
  await p.reload();
  await click('start');
  await click('mini-0');
  await click('resume');
  assert.deepEqual(await p.evaluate(() => run.plan.sorted), [1, null]);
  await click('placeIn-0');
  await click('buy-2');
  await click('directory');
  await click('shop-7');
  await click('pastry-1');
  await click('undoPastry');
  await purchase(1);
  await click('directory');
  await click('shop-4');
  await click('returnCan-0');
  await click('returnCan-0');
  await purchase(0);
  assert.equal(await p.innerText('.sum b'), '18 / 30');
  const data = JSON.parse(
    require('node:fs').readFileSync(
      await (await Promise.all([p.waitForEvent('download'), click('report')]))[0].path(),
      'utf8',
    ),
  );
  assert.equal(await p.evaluate((r) => valid(r), data), true);
  assert.deepEqual(data.answers[0].sorted, [1, 0]);
  assert.ok((await p.innerText('.till')).includes('Peel → white'));
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS Monti walk, turns, canopies, ten shops, resume, replay and receipt');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
