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
    await require('./skip-intro.cjs')(p);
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
    const files = [];
    async function download(a) {
      const wait = p.waitForEvent('download');
      await click(a);
      return fs.readFileSync(await (await wait).path(), 'utf8');
    }
    for (let game = 0; game < 3; game++) {
      const count = [3, 4, 8][game];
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
      if (game === 1) {
        await shot('explore');
        await require('./walkthrough.cjs')(p, click);
      }
      for (let i = 0; game !== 1 && i < count; i++) {
        if (!game) {
          if (i === 0) await shot('market');
          await click('directory');
          await click('shop-' + [0, 4, 7][i]);
          if (!i) {
            await shot('counter');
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

            assert.equal(await p.evaluate(() => run.shop), 0);
          }
          if (i === 0) await click('addPair');
          if (i === 1) await click('returnCan-0');
          if (i === 2) {
            await click('pastry-1');
            await click('pastry-1');
          }
          await click('buy-' + i);
          continue;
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
        await click('next');
      }
      await shot('end' + game);
      assert.deepEqual(
        await p.evaluate(() => [
          isTrail(run) ? condition(run) : isMonti(run) ? points(run) : total(run),
          run.answers.length,
          run.best,
          records.length,
          run.answers.filter((x) => x.hint).length,
        ]),
        [
          [18, 3, 0, 1, 0],
          [true, 4, 0, 2, 0],
          [7, 8, 5, 3, 0],
        ][game],
      );
      const file = await download('report');
      const data = JSON.parse(file);
      files.push(file);
      assert.equal(data.version, [3, 4, 1][game]);
      assert.equal(data.answers.length, count);
      assert.equal(new Set(data.answers.map((a) => a.id ?? a.stall ?? a.zone)).size, count);
      if (game) await p.locator('summary').click();
      else assert.equal(await p.locator('.purchase').count(), 3);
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
    const csv = await download('csv');
    assert.equal(csv.trim().split('\n').length, 16);
    assert.ok(csv.includes(mt ? '8 tadamiet' : '8 tomatoes'));
    assert.ok(csv.includes(mt ? 'Bott wieħed lura' : 'One can returned'));
    await p.locator('#modal details').last().locator('summary').click();
    const copy = p.waitForEvent('download');
    await p.locator('[data-do^=savecopy]:visible').click();
    assert.equal(fs.readFileSync(await (await copy).path(), 'utf8'), file);
    await click('clear');
    await click('erase');
    const json = (s) => ({ name: 'report.json', mimeType: 'application/json', buffer: Buffer.from(s) });
    const combined = {
      ...JSON.parse(files[2]),
      uid: '1234567890123-abc',
      answers: [
        ...(await p.evaluate(() =>
          [...gameIds(0), ...gameIds(1)].map((id) => ({ id, first: tasks[id].key, tries: 1, hint: false })),
        )),
        ...files.slice(2).flatMap((f) => JSON.parse(f).answers),
      ],
    };
    const partial = { ...combined, uid: '1234567890123-bad', answers: combined.answers.slice(1, 6) };
    await p.setInputFiles('#files', [
      ...files.map(json),
      json(JSON.stringify({ ...JSON.parse(file), version: 2, uid: '1234567890123-old' })),
      json(
        JSON.stringify({
          ...JSON.parse(file),
          uid: '1234567890123-sort',
          answers: [
            { stall: 1, choice: 2, sorted: [0, 1] },
            { stall: 2, choice: 1 },
            { stall: 4, choice: 0 },
          ],
        }),
      ),
      json(JSON.stringify(combined)),
      json(JSON.stringify(partial)),
      json(
        JSON.stringify({
          ...JSON.parse(file),
          uid: '1234567890123-dup',
          answers: Array(3).fill({ stall: 2, choice: 2 }),
        }),
      ),
      json(
        JSON.stringify({
          ...JSON.parse(file),
          uid: '1234567890123-bad2',
          answers: [
            { stall: 0, choice: 4 },
            { stall: 1, choice: 1 },
            { stall: 2, choice: 1 },
          ],
        }),
      ),
      json(file),
      json('{}'),
      ...(report ? [json(report)] : []),
    ]);
    await p.waitForFunction(() => !!document.querySelector('[role=status]').textContent);
    assert.equal(await p.evaluate(() => records.length), mt ? 6 : 5);
    assert.deepEqual(errors, []);
    assert.match(
      await p.evaluate(() => receipt(records.find((r) => r.edition === 2))),
      mt ? /Borża tal-plastik/ : /Plastic bag/,
    );
    report = file;
    console.log('PASS', mt ? 'Malti / touch' : 'English / desktop', await p.innerText('[role=status]'));
    await context.close();
  }
  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
