const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('fs');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const url = require('url').pathToFileURL(process.cwd() + '/index.html').href;
  fs.mkdirSync('tmp', { recursive: true });
  let report;
  for (const mt of [false, true]) {
    const context = await browser.newContext({
      viewport: mt ? { width: 390, height: 844 } : { width: 1024, height: 768 },
      reducedMotion: 'reduce',
      offline: true,
      hasTouch: mt,
    });
    let p = await context.newPage(),
      errors = [];
    p.setDefaultTimeout(4000);
    p.on('pageerror', (err) => {
      errors.push(err.message);
      console.log(err.message);
    });
    p.on('request', (req) => {
      if (/^https?:/.test(req.url())) errors.push(req.url());
    });
    const loc = (a) => p.locator('[data-do="' + a + '"]:visible').last(),
      click = async (a) => {
        if (mt) await loc(a).tap();
        else await loc(a).click();
      },
      shot = (n) => p.screenshot({ path: 'tmp/' + n + (mt ? 'mt' : '') + '.jpg', quality: 85 });
    await p.goto(url);
    assert.deepEqual(
      await p.evaluate(() => tasks.filter((q) => !q.options).map((q) => q.key)),
      [1, 1, 0, 3, 0, 2, 4, 1, 2, 0, 3],
    );
    await shot('landing');
    await click('help');
    await click('close');
    await click('meet-sam');
    await click('close');
    await click('sound');
    if (mt) {
      await click('language');
      await click('lang-mt');
    }
    await click('start');
    await click('pick-sam');
    await p.fill('#code', 'Blue7');
    await click('begin');
    await click('go');
    // Use the visible route controls so that touch tests also walk to off-screen stalls.
    async function shop(action) {
      const spot = await p
        .locator('.offer')
        .evaluateAll((buttons, name) => buttons.findIndex((b) => b.dataset.do === name), action);
      assert.ok(spot >= 0, 'Unknown stop ' + action);
      await click('visit-' + spot);
      await p.waitForFunction(
        (j) => document.querySelectorAll('.offer')[j].classList.contains('nearest'),
        spot,
      );
      await click('take');
      await p.waitForFunction(() =>
        ['idle', 'finished'].includes(document.querySelector('#market').dataset.action),
      );
    }
    async function marketAnswer(i, wrong) {
      const id = await p.evaluate(() => tasks.indexOf(current()));
      if (id === 4) await shop('peel');
      const k = await p.evaluate(() => current().key);
      if (wrong) await shop('answer-' + (k + 1));
      await shop('answer-' + k);
      if (id === 0) {
        assert.equal(await p.evaluate(() => run.orangeStops.length), 1);
        await p.reload();
        await click('start');
        await click('resume');
        const fruit = await p
          .locator('.offer:enabled')
          .evaluateAll((nodes) => nodes.map((el) => el.dataset.do));
        assert.equal(fruit.length, 2);
        for (const f of fruit) await shop(f);
        assert.deepEqual(await p.evaluate(() => run.orangeStops.slice().sort()), [0, 1, 2]);
      }
    }
    let dragged = false;
    for (let i = 0; i < 18; i++) {
      if (i === 5 || i === 10) await click('go');
      if (i >= 10) {
        await p.waitForSelector('#boat');
        if (i === 10) {
          await shot('sea');
          await p.keyboard.press('ArrowLeft');
        } else if (i === 11) await click('right');
        else if (i === 12) await click('collect1');
        else await click('collect0');
        await p.waitForSelector('.bin');
      }
      const [key, isSort] = await p.evaluate(() => [current().key, !current().options]);
      if (i === 0) {
        await click('hint');
        await click('pause');
        await click('guide');
        await click('pause');
        await click('home');
        await p.reload();
        await click('start');
        await click('resume');
        assert.equal(await p.evaluate(() => run.hint), true);
      }
      if (i < 5) {
        assert.equal(await p.locator('#market').getAttribute('data-leader'), i % 2 ? 'lea' : 'sam');
        if (i === 2) await shot('market');
        await marketAnswer(i, i === 1);
      } else {
        if (i === 15) await click('answer-' + ((key + 1) % (isSort ? 5 : 3)));

        if (i === 10) await shot('bin');
        if (!mt && isSort && !dragged) {
          await p.locator('.draggable').dragTo(loc('answer-' + key));
          dragged = true;
        } else await click('answer-' + key);
      }
      await p.waitForSelector('.feedback.win');
      if (i === 10) await shot('hit');
      if (i === 3) {
        await p.reload();
        await click('start');
        await click('resume');
      }
      await click('next');
    }
    await shot('end');
    assert.deepEqual(
      await p.evaluate(() => [
        total(run),
        run.answers.length,
        run.best,
        records.length,
        run.answers.filter((x) => x.hint).length,
      ]),
      [16, 18, 13, 1, 1],
    );
    async function download(a) {
      const wait = p.waitForEvent('download');
      await click(a);
      return fs.readFileSync(await (await wait).path(), 'utf8');
    }
    const file = await download('report');
    assert.equal(JSON.parse(file).answers.length, 18);
    await p.locator('summary').click();
    if (!mt)
      await p.pdf({
        path: 'tmp/print.pdf',
        format: 'A4',
        margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' },
      });
    await click('practice');
    assert.equal(await p.evaluate(() => run.order.length), 2);
    await click('go');
    await marketAnswer(0, false);
    await click('next');
    await click('go');
    await click('collect0');
    await p.waitForSelector('.bin');
    await click('answer-' + (await p.evaluate(() => current().key)));
    await click('next');
    await click('home');
    await click('teacher');
    await shot('teacher');
    assert.equal((await download('csv')).trim().split('\n').length, 19);
    await p.locator('#modal details').last().locator('summary').click();
    const copy = p.waitForEvent('download');
    await p.locator('[data-do^=savecopy]').click();
    assert.equal(fs.readFileSync(await (await copy).path(), 'utf8'), file);
    await click('clear');
    await click('erase');
    const json = (s) => ({ name: 'report.json', mimeType: 'application/json', buffer: Buffer.from(s) });
    await p.setInputFiles('#files', [json(file), json(file), json('{}'), ...(report ? [json(report)] : [])]);
    await p.waitForFunction(() => !!document.querySelector('[role=status]').textContent);
    assert.equal(await p.evaluate(() => records.length), mt ? 2 : 1);
    assert.deepEqual(errors, []);
    report = file;
    console.log('PASS', mt ? 'Malti / touch' : 'English / desktop', await p.innerText('[role=status]'));
    await context.close();
  }
  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
