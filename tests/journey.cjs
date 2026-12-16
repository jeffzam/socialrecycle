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
    assert.equal(await p.locator('.gameCard').count(), 3);
    await shot('games');
    await click('mini-0');
    assert.equal(await loc('begin').isDisabled(), true);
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
        await click('mini-0');
        await click('resume');
        const fruit = await p
          .locator('.offer:enabled')
          .evaluateAll((nodes) => nodes.map((el) => el.dataset.do));
        assert.equal(fruit.length, 2);
        for (const f of fruit) await shop(f);
        assert.deepEqual(await p.evaluate(() => run.orangeStops.slice().sort()), [0, 1, 2]);
      }
    }

    const files = [];
    async function download(a) {
      const wait = p.waitForEvent('download');
      await click(a);
      return fs.readFileSync(await (await wait).path(), 'utf8');
    }
    for (let game = 0; game < 3; game++) {
      const count = [5, 5, 8][game];
      if (game) {
        await click('mini-' + game);
        if (game === 2) {
          await click('replace');
          await click('setup');
        }
        if (game === 1) await shot('welcome');
        await p.fill('#code', 'Blue7');
        await click('begin');
        if (game === 2) await click('go');
      }
      for (let i = 0; i < count; i++) {
        if (!game) {
          assert.equal(await p.locator('#market').getAttribute('data-leader'), 'sam');
          if (!i) {
            assert.equal(await p.locator('.seller').count(), 3);
            await click('hint');
            await click('opinion');
            await shot('chat');
            await click('thanks');
            await click('pause');
            await click('guide');
            await click('pause');
            await click('home');
            // Starting another game must leave the market save intact.
            await click('start');
            await click('mini-2');
            await click('begin');
            await click('go');
            await click('pause');
            await click('home');
            await p.reload();
            await click('start');
            await click('mini-0');
            await click('resume');
            assert.equal(await p.evaluate(() => run.hint), true);
          }
          if (i === 2) await shot('market');
          await marketAnswer(i, i === 1);
        } else {
          if (game === 2) {
            assert.equal(await p.locator('.debris').count(), count - i);
            let picked;
            if (i === 0) {
              await shot('sea');
              const el = p.locator('.debris').nth(1);
              picked = Number(await el.getAttribute('data-id'));
              const box = await el.boundingBox();
              if (mt) await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
              else await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
            } else {
              picked = Number(await p.locator('.target').getAttribute('data-id'));
              if (i === 1) await p.keyboard.press('Space');
              else await click('collect');
            }
            await p.waitForSelector('.bigFind');
            assert.equal(await p.evaluate(() => tasks.indexOf(current())), picked);
            assert.ok((await p.locator('.bigFind').boundingBox()).width > 98);
            if (i === 0) await shot('bin');
          }
          const key = await p.evaluate(() => current().key);
          if (game === 2 && i === 5) await click('answer-' + ((key + 1) % 5));
          if (game === 2 && !mt && !i) await p.locator('.draggable').dragTo(loc('answer-' + key));
          else await click('answer-' + key);
        }
        await p.waitForSelector('.feedback.win');
        if (i === 3 && !game) {
          await p.reload();
          await click('start');
          await click('mini-0');
          await click('resume');
        }
        await click('next');
      }
      await shot('end' + game);
      assert.deepEqual(
        await p.evaluate(() => [
          total(run),
          run.answers.length,
          run.best,
          records.length,
          run.answers.filter((x) => x.hint).length,
        ]),
        [
          [4, 5, 3, 1, 1],
          [5, 5, 5, 2, 0],
          [7, 8, 5, 3, 0],
        ][game],
      );
      const file = await download('report');
      const data = JSON.parse(file);
      files.push(file);
      assert.equal(data.answers.length, count);
      assert.equal(new Set(data.answers.map((a) => a.id)).size, count);
      await p.locator('summary').click();
      if (!mt && game === 2)
        await p.pdf({
          path: 'tmp/print.pdf',
          format: 'A4',
          margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' },
        });
      if (game === 2) {
        await click('practice');
        assert.equal(await p.evaluate(() => run.order.length), 1);
        await click('go');
        await click('collect');
        await click('answer-' + (await p.evaluate(() => current().key)));
        await click('next');
        assert.equal(await p.evaluate(() => records.length), 3);
        await click('home');
      } else {
        await click('start');
      }
    }
    const file = files[0];
    await click('teacher');
    await shot('teacher');
    assert.equal((await download('csv')).trim().split('\n').length, 19);
    await p.locator('#modal details').last().locator('summary').click();
    const copy = p.waitForEvent('download');
    await p.locator('[data-do^=savecopy]:visible').click();
    assert.equal(fs.readFileSync(await (await copy).path(), 'utf8'), file);
    await click('clear');
    await click('erase');
    const json = (s) => ({ name: 'report.json', mimeType: 'application/json', buffer: Buffer.from(s) });
    const combined = {
      ...JSON.parse(file),
      uid: '1234567890123-abc',
      answers: files.flatMap((f) => JSON.parse(f).answers),
    };
    const partial = { ...combined, uid: '1234567890123-bad', answers: combined.answers.slice(1, 6) };
    await p.setInputFiles('#files', [
      ...files.map(json),
      json(JSON.stringify(combined)),
      json(JSON.stringify(partial)),
      json(file),
      json('{}'),
      ...(report ? [json(report)] : []),
    ]);
    await p.waitForFunction(() => !!document.querySelector('[role=status]').textContent);
    assert.equal(await p.evaluate(() => records.length), mt ? 5 : 4);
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
