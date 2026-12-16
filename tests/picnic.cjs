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
  // Observe real playback, including cancellation, without substituting a voice.
  await p.addInitScript(() => {
    window.spoken = [];
    const synth = window.speechSynthesis;
    if (!synth) return;
    const speak = synth.speak.bind(synth);
    synth.speak = (u) => {
      u.addEventListener('start', () => spoken.push([u.voice?.name, u.text]));
      speak(u);
    };
    synth.getVoices();
  });
  const click = (a) =>
    p
      .locator('[data-do="' + a + '"]:visible')
      .last()
      .click();
  await p.goto(url);
  await click('start');
  await click('mini-1');
  const localVoice = await p.evaluate(() =>
    speechSynthesis?.getVoices().some((v) => v.localService && /^en\b/i.test(v.lang)),
  );
  if (localVoice) {
    await p.waitForFunction(() => spoken.length === 1);
    assert.match(await p.evaluate(() => spoken[0][1]), /Upper Barrakka/);
  }
  await click('begin');
  assert.equal(await p.locator('.panel').count(), 0);
  if (localVoice) await p.waitForFunction(() => document.querySelector('#picnic').dataset.speaking);
  await click('pause');
  assert.ok(await p.evaluate(() => !document.querySelector('#picnic').dataset.speaking));
  await click('close');
  const count = await p.evaluate(() => spoken.length);
  await click('listen');
  if (localVoice) {
    await p.waitForFunction((n) => spoken.length > n, count);
    await p.waitForFunction(() => !speechSynthesis.speaking && !speechSynthesis.pending, null, {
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
      if (localVoice) await click('sound');
      await click('answer-' + (key + 1));
      if (localVoice) {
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
    if (!i && localVoice) {
      await p.waitForSelector('.gardenReplies .reading');
      const selected = await p.locator('.gardenReplies h2').innerText();
      assert.equal(
        await p.evaluate(() => spoken.at(-1)[1]),
        selected.replace(/€(\d+)/g, '$1 euros').replace(/ \/ /g, ' or '),
      );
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
  // Without speech support, all questions and answers must still be usable.
  await p.evaluate(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }));
  await click('start');
  await click('mini-1');
  await click('sound');
  await click('begin');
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
