const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await browser.newPage({ offline: true });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  await p.addInitScript(() => {
    window.finished = 0;
    document.addEventListener(
      'ended',
      (e) => {
        if (e.target instanceof HTMLVideoElement) window.finished++;
      },
      true,
    );
  });
  await p.goto(require('node:url').pathToFileURL(process.cwd() + '/index.html').href);
  assert.equal(await p.locator('[data-do=start]').count(), 0);
  const film = p.locator('#openingFilm video');
  await film.waitFor();
  await p.waitForFunction(() => document.querySelector('video')?.currentTime > 0.25, null, { timeout: 5000 });
  assert.ok(
    await film.evaluate((v) => v.duration > 10 && v.duration < 11 && v.videoWidth === 1280 && !v.loop),
  );
  await p.locator('#openingFilm .round').click();
  await p.locator('[data-do=start]').waitFor({ timeout: 15000 });
  assert.equal(await p.evaluate(() => finished), 1);
  await p.click('[data-do=start]');
  await p.click('[data-do=home]');
  assert.equal(await film.count(), 0);
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS offline intro played once before the live menu');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
