// The new adventure has effects only. Guard against reintroducing spoken answers.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await require('./skip-intro.cjs')(page);
  await page.addInitScript(() => {
    window.effects = 0;
    window.speech = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.effects++;
      return start.apply(this, args);
    };
    const buffer = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer.duration > 1) window.speech++;
      return buffer.apply(this, args);
    };
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak() {
          window.speech++;
        },
      },
    });
  });
  await page.goto(require('node:url').pathToFileURL(process.cwd() + '/index.html').href);
  const click = (a) =>
    page
      .locator('[data-do="' + a + '"]:visible')
      .last()
      .click();
  await click('start');
  await click('mini-1');
  await click('begin');
  assert.equal(await page.innerText('#trail'), '');
  const count = () => page.evaluate(() => effects),
    before = await count();
  await click('find-tap');
  assert.ok((await count()) > before);
  await click('sound');
  const muted = await count();
  await click('find-tap');
  assert.equal(await count(), muted);
  await click('sound');
  await click('find-tap');
  assert.ok((await count()) > muted);
  assert.equal(await page.evaluate(() => speech), 0);
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS wordless effects, sound toggle and no spoken questions');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
