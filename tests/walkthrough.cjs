const assert = require('node:assert/strict');
// Use the same on-screen arrows as a player when the scene extends beyond a phone viewport.
module.exports = async (p, click, waste = false) => {
  async function find(id) {
    const name = 'find-' + id;
    for (let n = 0; n < 6; n++) {
      const off = await p.locator('[data-do=' + name + ']').evaluate((b) => {
        const r = b.getBoundingClientRect(),
          x = r.x + r.width / 2;
        return x < 28 ? -1 : x > innerWidth - 28 ? 1 : 0;
      });
      if (!off) break;
      await click(off < 0 ? 'walk-left' : 'walk-right');
      await p.waitForTimeout(70);
    }
    await click(name);
  }
  assert.equal(await p.locator('#trail').innerText(), '');
  await click('zone-1');
  await find('barrel');
  assert.equal(await p.evaluate(() => run.trail.water), 2);
  for (let i = 0; i < 2; i++) await find('plant' + i);
  for (let i = 0; i < 3; i++) await find('fruit' + i);
  await find('gate');
  await find('secret1');
  await find('secret2');
  await find('gate');
  await click('zone-0');
  await find('secret0');
  for (let i = 0; i < 3; i++) await find('tap');
  await find('lift');
  await click('dest-0');
  await find('trash0');
  await click('dest-2');
  await find('trash1');
  await click('dest-0');
  await click('zone-2');
  for (let i = 0; i < 4; i++) await click('pack-' + i + Number(waste));
  await click('eat');
  await click('serve-0');
  await click('serve-1');
  for (const [i, target] of (waste ? [0, 1, 2, 2, 4] : [3, 4, 3, 3]).entries()) {
    await click('scrap-' + i);
    await click('dest-' + target);
  }
  assert.deepEqual(await p.evaluate(() => milestones(run.trail)), [true, true, true, false]);
  await click('zone-3');
  await find('soil');
  for (let i = 0; i < 3; i++) {
    await find('bed' + i);
    await find('bed' + i);
  }
  await click('trailEnd');
  assert.equal(await p.evaluate(() => condition(run)), !waste);
  assert.equal(await p.evaluate(() => run.answers[3].secrets.length), 3);
};
