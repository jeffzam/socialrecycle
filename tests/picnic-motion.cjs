const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await browser.newPage({ offline: true, viewport: { width: 1366, height: 768 } });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  await p.goto(require('node:url').pathToFileURL(process.cwd() + '/index.html').href);
  const click = (a) =>
    p
      .locator('[data-do="' + a + '"]:visible')
      .last()
      .click();
  await click('sound');
  await click('start');
  // Advance only the animation clock. Keep DOM events and browser layout real.
  await p.evaluate(() => {
    let time = performance.now(),
      next = 0;
    const frames = new Map();
    performance.now = () => time;
    window.requestAnimationFrame = (fn) => {
      frames.set(++next, fn);
      return next;
    };
    window.cancelAnimationFrame = (id) => frames.delete(id);
    window.advance = (ms) => {
      while (ms > 0) {
        const dt = Math.min(50, ms);
        ms -= dt;
        time += dt;
        const list = [...frames.values()];
        frames.clear();
        for (const fn of list) fn(time);
      }
    };
    window.angles = () =>
      Object.fromEntries(
        [...document.querySelectorAll('[data-joint]')].map((g) => [
          g.closest('.standing,.seated').className + '-' + g.dataset.joint,
          g.transform.baseVal.getItem(0).angle,
        ]),
      );
  });
  const press = (a) => p.evaluate((a) => document.querySelector('[data-do="' + a + '"]').click(), a);
  const advance = (ms) =>
    p.evaluate((ms) => {
      advance(ms);
      return angles();
    }, ms);
  await press('mini-1');
  await press('begin');
  const first = await advance(50);
  const asking = await p.locator('#picnic').getAttribute('data-asks');
  const lead = asking === 'lea' ? 'standing' : 'seated',
    other = lead === 'standing' ? 'seated' : 'standing';
  const gesture = await advance(300);
  assert.ok(Math.abs(gesture[lead + '-elbow'] - first[lead + '-elbow']) > 4);
  assert.ok(Math.abs(gesture[lead + '-wrist'] - first[lead + '-wrist']) > 2);
  await press('answer-' + (await p.evaluate(() => current().key)));
  const response = await advance(400);
  assert.ok(Math.abs(response[other + '-elbow'] - first[other + '-elbow']) > 5);
  await advance(8250);
  await press('next');
  const before = await advance(500);
  const beat = () => p.locator('#picnic').getAttribute('data-beat');
  assert.equal(await beat(), '0');
  await press('pause');
  assert.deepEqual(await advance(12000), before);
  await press('close');
  const raised = await advance(1350);
  assert.equal(await beat(), '1');
  assert.ok(Math.abs(raised['seated-knee'] - before['seated-knee']) > 16);
  assert.ok(Math.abs(raised['seated-ankle'] - before['seated-ankle']) > 5);
  const resting = await advance(2750);
  assert.ok(Math.abs(resting['seated-knee']) < 2);
  const shifted = await advance(7150);
  assert.equal(await beat(), '2');
  assert.ok(shifted['standing-hip'] > 1.8);
  await press('pause');
  await press('home');
  assert.equal(await p.locator('.pose').count(), 0);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await press('start');
  await press('mini-1');
  await press('resume');
  await p.evaluate(() => advance(14000));
  assert.equal(await p.locator('.pose [data-joint][transform]').count(), 0);
  assert.deepEqual(errors, []);
  console.log('PASS speaking hands, idle shifts at 10 and 20 seconds, pause and reduced motion');
  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
