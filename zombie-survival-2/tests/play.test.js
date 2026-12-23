/* Plays in a real browser: node tests/play.test.js   Checks that nothing is ever cut off, at five window sizes. */
const { chromium } = require('playwright'), assert = require('assert'), path = 'file://' + require('path').resolve(__dirname, '../index.html');
(async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (w, h) => { const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('missing ' + r.url())); await p.goto(path); return p; };
  const sizes = [[1280, 720], [1000, 600], [844, 390], [390, 780], [360, 600]];
  await Promise.all(sizes.map(async ([w, h], k) => {
    const p = await open(w, h);
    const r = await p.evaluate(async k => {
      await document.fonts.ready; document.getElementById('sound').click(); let seed = 11 + k * 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, bad = new Set(), ends = new Set(), $ = i => document.getElementById(i); let scroll = 0, pages = 0, real = performance.now.bind(performance), skew = 0; performance.now = () => real() + (skew += 500);
      for (let n = 0; n < 25; n++) {
        document.getElementById('start').click();
        for (let i = 0; i < 400 && $('end').hidden; i++) {
          if (!$('card').hidden) { $('card').click(); continue; }
          pages++; const q = $('panel').getBoundingClientRect(), at = __zs.G.at; if (q.left < 0 || q.right > innerWidth || q.top < 0 || q.bottom > innerHeight + 1 || $('panel').scrollWidth > $('panel').clientWidth + 1) bad.add('panel ' + at);
          const over = $('panel').scrollHeight - $('panel').clientHeight > 2; if (over) { scroll++; if ($('panel').scrollHeight - $('panel').clientHeight > 12 && $('more').hidden) bad.add('no hint ' + at); }
          const hd = document.querySelector('header').getBoundingClientRect(); if (hd.bottom > q.top + 2) bad.add('header ' + at); if (/undefined|\{|\}/.test($('panel').textContent)) bad.add('text ' + at);
          const c = [...$('choices').children]; c[rnd() * c.length | 0].click();
        }
        if ($('end').hidden) { bad.add('never ended'); break; } ends.add(__zs.V.name); if ($('end').scrollWidth > innerWidth) bad.add('end wide'); [...$('end').querySelectorAll('.go button')].pop().click();
      }
      return { bad: [...bad], ends: ends.size, pages, scroll };
    }, k);
    assert.deepEqual(r.bad, [], w + 'x' + h); console.log(`ok   ${w}x${h}: ${r.pages} pages, ${r.scroll} need scrolling, ${r.ends} endings seen`);
  }));
  /* keys, saving, reading back, and going back a day */
  const p = await open(1280, 720); await p.click('#start'); await p.keyboard.press('Space'); await p.waitForSelector('#page p'); const first = await p.textContent('#page'); await p.keyboard.press('Space'); assert.notEqual(await p.textContent('#page'), first); await p.click('#back'); assert.equal(await p.textContent('#page'), first);
  for (let i = 0; i < 8 && await p.locator('.next').count(); i++) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(260); await p.keyboard.press('2'); assert.equal(await p.evaluate(() => __zs.G.at), 'w1'); const reply = await p.textContent('#page'); assert.match(reply, /big steel bolt/); assert.equal(await p.evaluate(() => __zs.G.s.askbolt), 1);
  await p.reload(); await p.click('#resume'); assert.equal(await p.evaluate(() => __zs.G.at), 'w1'); assert.equal(await p.evaluate(() => __zs.G.s.askbolt), 1); assert.equal(await p.textContent('#page'), reply);
  await p.evaluate(() => __zs.begin({ at: 'd3', s: { off: 1 } })); await p.click('#card'); await p.click('#menu'); assert.equal(await p.locator('#end li').count(), await p.evaluate(() => ENDS.length));
  /* every sprite the scenes ask for is on a sheet, and the picture fills the window */
  assert.deepEqual(await p.evaluate(() => { const no = []; for (const n in NAMES) if (!ATLAS.people[n]) no.push(n); for (const s of [...Object.values(Stage.PLACE), ...Object.values(Stage.AT)]) { for (const [n] of [...(s.set || []), ...(s.front || [])]) if (!ATLAS.props[n]) no.push(n); for (const [n] of s.folk || []) if (!ATLAS.people[n]) no.push(n); } for (const n in Stage.AT) if (!Engine.nodes[n]) no.push('no scene called ' + n); for (const n of Object.values(Engine.nodes)) if (!Stage.PLACE[n.scene]) no.push('no picture for ' + n.scene); return no; }), []);
  const box = await p.locator('#scene').boundingBox(); assert(box.width >= 1280 && box.height >= 720, 'picture too small');
  assert.deepEqual([...new Set(errs)], []); console.log('ok   keys, saving, reading back'); await b.close();
})().catch(e => { console.error('FAIL', e.message.slice(0, 600)); process.exit(1); });
