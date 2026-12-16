const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ offline: true });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(require('node:url').pathToFileURL(process.cwd() + '/index.html').href);
  await page.click('[data-do=start]');
  await page.click('[data-do=mini-1]');
  // Capture every line the game assembles, including all wrong choices and retries.
  const details = await page.evaluate(async () => {
    const seen = new Set(),
      problems = [];
    const book = picnicVoiceTracks;
    function check(who, line) {
      if (!book[who][line]) problems.push(who + ' missing ' + line);
      seen.add(who + ':' + line);
    }
    check('lea', document.querySelector('.gardenTalk h2').textContent);
    act('sound');
    act('begin');
    for (const id of [5, 6, 7, 8, 9]) {
      const asker = [5, 7, 9].includes(id) ? 'lea' : 'sam';
      const listener = asker === 'lea' ? 'sam' : 'lea';
      const q = tasks[id];
      for (const choice of q.options ? [0, 1, 2] : [0, 1, 2, 3, 4]) {
        run.answers = [];
        run.order = [id];
        prepare();
        check(asker, document.querySelector('.gardenTalk h2').textContent);
        act('hint');
        check(asker, document.querySelector('.picnicClue').textContent);
        const el = document.querySelector('[data-do="answer-' + choice + '"] span');
        const reply = el.querySelector('small')
          ? el.firstChild.textContent + '. ' + el.querySelector('small').textContent
          : el.textContent;
        check(listener, reply);
        act('answer-' + choice);
        if (choice !== q.key) {
          check(asker, document.querySelector('.picnicClue').textContent);
          act('answer-' + q.key);
        }
        check(asker, document.querySelector('.gardenTalk h2').textContent);
        check(listener, document.querySelector('.gardenReplies h2').textContent);
      }
    }
    const clips = new Set();
    for (const [person, lines] of Object.entries(book)) {
      for (const [line, clip] of Object.entries(lines)) {
        if (!seen.has(person + ':' + line)) problems.push('Unreachable ' + person + ' ' + line);
        if (clips.has(clip)) problems.push('Repeated clip ' + person + ' ' + line);
        clips.add(clip);
        const decoded = await audio.decodeAudioData(
          Uint8Array.from(atob(clip), (ch) => ch.charCodeAt(0)).buffer,
        );
        if (decoded.duration < 0.3 || !decoded.getChannelData(0).some((x) => Math.abs(x) > 0.05))
          problems.push('Silent or too short ' + person + ' ' + line);
      }
    }
    return { count: clips.size, problems };
  });
  assert.deepEqual(errors, []);
  assert.deepEqual(details, { count: 45, problems: [] });
  await browser.close();
  console.log('PASS all 45 character-specific recordings, offline decoding and dialogue coverage');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
