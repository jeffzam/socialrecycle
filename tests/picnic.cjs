const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  fs.mkdirSync('tmp', { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await browser.newPage({ offline: true, viewport: { width: 1280, height: 720 } });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.setDefaultTimeout(7500);
  const url = require('node:url').pathToFileURL(process.cwd() + '/index.html').href;
  // No browser TTS is available. Listen for actual Web Audio playback offline.
  await p.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined });
    window.spoken = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      start.apply(this, args);
      queueMicrotask(() => {
        const scene = document.querySelector('#picnic');
        const text = scene.querySelector('.reading h2, .reading.picnicClue, .bubbleChoice.reading');
        spoken.push([scene.dataset.speaking, text?.innerText, this.buffer.duration]);
      });
    };
  });
  const click = (a) =>
    p
      .locator('[data-do="' + a + '"]:visible')
      .last()
      .click();
  await p.goto(url);
  await click('start');
  await click('mini-1');
  await p.waitForFunction(() => spoken.length === 1);
  assert.equal(await p.evaluate(() => spoken[0][0]), 'lea');
  assert.match(await p.evaluate(() => spoken[0][1]), /Upper Barrakka/);
  await p.waitForSelector('#picnic[data-jaw=open]');
  await click('begin');
  assert.equal(await p.locator('.panel').count(), 0);
  await p.waitForFunction(() => document.querySelector('#picnic').dataset.speaking);
  await click('pause');
  assert.ok(await p.evaluate(() => !document.querySelector('#picnic').dataset.speaking));
  await click('close');
  const count = await p.evaluate(() => spoken.length);
  await click('listen');
  {
    await p.waitForFunction((n) => spoken.length > n, count);
    await p.waitForFunction(() => !document.querySelector('#picnic').dataset.speaking, null, {
      timeout: 22000,
    });
    assert.equal(await p.evaluate(() => spoken.length), count + 1, 'Replay should stop after the question');
  }
  await click('sound');
  assert.equal(await p.locator('[data-do=listen]').isVisible(), false);
  await click('hint');
  await p.waitForSelector('.picnicClue');
  await click('pause');
  await click('home');
  await p.reload();
  await click('start');
  await click('mini-1');
  await click('resume');
  await p.waitForSelector('.picnicClue');
  for (let i = 0; i < 5; i++) {
    const [id, key, sort] = await p.evaluate(() => [
      tasks.indexOf(current()),
      current().key,
      !current().options,
    ]);
    assert.equal(await p.locator('.bubbleChoice').count(), sort ? 5 : 3);
    assert.equal(await p.locator('#picnic .gardenCast [role=img]').count(), 2);
    assert.equal(await p.locator('.draggable').count(), 0);
    if (!i) {
      await click('sound');
      await click('answer-' + (key + 1));
      {
        await p.waitForSelector('.bubbleChoice.reading');
        assert.equal(await p.locator('.bubbleChoice.reading').getAttribute('data-do'), 'answer-' + (key + 1));
        assert.ok(
          await p.evaluate(() => {
            const scene = document.querySelector('#picnic');
            return scene.dataset.speaking !== scene.dataset.asks;
          }),
        );
        await p.waitForFunction(() => {
          const scene = document.querySelector('#picnic');
          return scene.dataset.speaking === scene.dataset.asks;
        });
        assert.match(await p.evaluate(() => spoken.at(-1)[1]), /Try again/);
        assert.deepEqual(
          await p.evaluate(() => spoken.slice(-2).map(([person]) => person)),
          await p.evaluate(() => {
            const asks = document.querySelector('#picnic').dataset.asks;
            return [asks === 'lea' ? 'sam' : 'lea', asks];
          }),
        );
        console.log('Reply and feedback', await p.evaluate(() => spoken.slice(-2)));
      }
    }
    for (const [width, height] of [
      [320, 568],
      [844, 390],
      [390, 844],
      [768, 1024],
      [1280, 720],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(80);
      const fit = await p.evaluate(() => {
        const scene = document.querySelector('#picnic');
        const left = scene.querySelector('.standing').getBoundingClientRect();
        const right = scene.querySelector('.seated').getBoundingClientRect();
        const rows = [...scene.querySelectorAll('.bubbleChoice')].map((e) => e.getBoundingClientRect());
        return {
          full:
            left.left >= 0 &&
            right.left + right.width * 0.65 < innerWidth &&
            left.bottom <= innerHeight + 1 &&
            right.bottom <= innerHeight + 1,
          buttons: rows.every((r) => r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight + 1),
        };
      });
      assert.ok(fit.full, 'Characters clipped ' + id + ' at ' + width);
      if (width >= 390) assert.ok(fit.buttons, 'Choices clipped ' + id + ' at ' + width);
    }
    await click('answer-' + key);
    await p.waitForSelector('.speechBalloon.win');
    if (!i) {
      await p.waitForSelector('.gardenReplies .reading');
      const selected = await p.locator('.gardenReplies h2').innerText();
      assert.equal(await p.evaluate(() => spoken.at(-1)[1]), selected);
      await click('sound');
    }
    await click('next');
  }
  assert.deepEqual(await p.evaluate(() => [total(run), run.answers[0].tries, run.answers[0].hint]), [
    4,
    2,
    true,
  ]);
  await click('practice');
  assert.equal(await p.locator('.gardenReplies').count(), 1);
  await click('pause');
  await click('home');
  // A playback failure keeps text answers usable.
  await p.evaluate(() => {
    AudioBufferSourceNode.prototype.start = () => {
      throw new Error('test playback failure');
    };
  });
  await click('start');
  await click('mini-1');
  await click('sound');
  await click('begin');
  await p.waitForSelector('.voiceNote:not(:empty)');
  assert.match(await p.locator('.voiceNote').innerText(), /unavailable/);
  await click('answer-' + (await p.evaluate(() => current().key)));
  await p.waitForSelector('.speechBalloon.win');
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS silent list, selected replies, voice controls, saved hint, practice and text fallback');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
