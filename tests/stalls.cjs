const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true }),
    p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      offline: true,
      reducedMotion: 'reduce',
    });
  p.on('pageerror', (err) => {
    throw err;
  });
  await require('./skip-intro.cjs')(p);
  await p.goto(require('url').pathToFileURL(process.cwd() + '/index.html').href);
  console.log(
    await p.evaluate(() => {
      let receipts = 0;
      function click(a) {
        const target = document.querySelector('[data-do="' + a + '"]:enabled');
        if (!target) throw Error('Missing button ' + a);
        target.click();
      }
      click('start');
      for (const lang of [false, true]) {
        mt = lang;
        for (let block = 0; block < 10; block++) {
          click('mini-0');
          click('pick-lea');
          click('begin');
          let expected = 0;
          for (let k = 0; k < 3; k++) {
            const i = block * 3 + k,
              id = i % 10,
              tier = Math.floor(i / 10);
            click('directory');
            click('shop-' + id);
            if (id === 0 && tier !== 1) click(tier === 0 ? 'addPair' : 'removePair');
            if (id === 1) {
              click(tier === 0 ? 'placeIn-2' : 'placeIn-1');
              click(tier === 2 ? 'placeIn-0' : 'placeIn-2');
            }
            if (id === 4) for (let j = 0; j < tier; j++) click('returnCan-' + j);
            if (id === 7) {
              click('pastry-' + Number(tier > 0));
              click('pastry-' + Number(tier === 2));
            }
            click('buy-' + tier);
            expected += [2, 6, 10][tier];
          }
          const slip = document.querySelector('.slip');
          if (
            !slip ||
            !slip.querySelector('.sum b').innerText.includes(expected + ' / 30') ||
            /undefined|\|/.test(slip.innerText) ||
            !valid({ ...records[0], version: 3 })
          )
            throw Error('Receipt ' + block);
          receipts++;
          click('start');
        }
      }
      return 'PASS ' + receipts + ' visits, all ten stalls and all three score levels in both languages';
    }),
  );
  await browser.close();
})().catch((err) => {
  console.log(err);
  process.exit(1);
});
