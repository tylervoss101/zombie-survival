/* Run with: node tests/story.test.js
   Checks every link in the story, and that every choice exists in its room, then plays thousands of random games. */
const assert = require('assert'), { Worker, isMainThread, parentPort } = require('worker_threads');
const Core = require('../js/core.js'), Story = require('../js/story.js'), Week = require('../js/week.js'), Rooms = require('../js/rooms.js');
const ends = Object.keys(Story).filter(k => Story[k].end), seen = {}, visited = new Set(), nights = {}, words = [];
const ALL = +process.argv[2] || 40000, CORES = 4, RUNS = ALL / CORES, FACES = Object.keys(Week.FOLK), sum = { food: 0, truck: 0, wall: 0, n: 0 };
const clean = (t, where) => { assert(typeof t === 'string' && t && !/undefined|null|NaN|\[object/.test(t), where + ': ' + t); const m = /^@(\w+) /.exec(t); if (m) assert(FACES.includes(m[1]), where + ' has no face for ' + m[1]); };
const play = () => { for (let i = 0; i < RUNS; i++) {
  const s = Core.fresh(), rnd = Math.random, skill = .4 + rnd() * .6, curious = rnd(), handy = rnd();
  let steps = 0, n1 = 0;
  for (;;) {
    const n = Story[s.node]; visited.add(s.node);
    assert(++steps < 900, 'stuck in a loop at ' + s.node);
    for (const k of ['food', 'scrap', 'hours', 'bombs', 'shells', 'mood']) assert(s[k] >= 0, s.node + ' made ' + k + ' negative');
    const text = n.text(s); n1 += text.join(' ').split(' ').length; assert(n.hub || text.length, s.node); text.forEach(t => clean(t, s.node));
    if (n.end) { seen[s.node] = (seen[s.node] || 0) + 1; nights[s.night] = (nights[s.night] || 0) + 1; words.push(n1); Week.fates(s).forEach(([k, t]) => clean(t, 'fate of ' + k)); if (s.night === 5) { sum.n++; sum.truck += s.truck > 2; sum.wall += s.wall > 1; sum.food += s.food; } break; }
    assert(Rooms.R[s.node], 'no room for ' + s.node); const things = Rooms.things(Rooms.R[s.node], s);
    if (n.game) {
      for (const k of ['win', 'lose']) assert(Story[n.game[k]], s.node);
      if (s.buddy && rnd() < .06) Core.lose(s, s.buddy); if (Rooms.R[s.node].allies && rnd() < .3) Object.keys(s.pals).forEach(k => { if (rnd() < .5) Core.lose(s, k); }); if (rnd() < .3) Core.hurt(s, 1);
      Core.enter(s, rnd() < skill ? n.game.win : n.game.lose, Story); continue;
    }
    (n.spots || []).forEach(p => assert(things.some(t => t.spot === p.id), s.node + ' has no ' + p.id));
    const left = (n.spots || []).filter(p => !s.found[s.node + ':' + p.id]);
    if (left.length && rnd() < curious) { const l = s.log.length, at = s.node; Core.search(s, left[0], Story); if (s.node === at && s.log[l]) clean(s.log[l].text, at); continue; }
    const cs = n.choices(s); cs.forEach(c => { clean(c.t, s.node); assert(Story[c.to], s.node + ' -> ' + c.to); assert(Rooms.reach(s.node, c, s), `nothing in the room for: ${s.node}, ${c.t}`); });
    if (n.timer) { assert(Story[n.timer.to]); if (rnd() < .04) { Core.enter(s, n.timer.to, Story); continue; } }
    let ok = cs.filter(c => !Core.missing(s, c).length && !c.cant); assert(ok.length, 'no way out of ' + s.node);
    if (s.node === 'finch' && rnd() < .8) ok = ok.filter(c => !/bed/.test(c.t)); if (s.node === 'camp' && s.hours && rnd() < handy) { const w = ok.filter(c => /wall|truck|scrap/.test(c.t)); if (w.length) ok = w; }
    Core.choose(s, ok[Math.floor(rnd() * ok.length)], Story);
  }
} };
if (!isMainThread) { play(); parentPort.postMessage({ seen, nights, words, sum, visited: [...visited] }); } else (async () => {
const add = (a, b) => { for (const k in b) a[k] = (a[k] || 0) + b[k]; };
await Promise.all(Array.from({ length: CORES }, () => new Promise((ok, no) => { const w = new Worker(__filename, { argv: process.argv.slice(2) }); w.on('message', m => { add(seen, m.seen); add(nights, m.nights); add(sum, m.sum); words.push(...m.words); m.visited.forEach(v => visited.add(v)); ok(); }); w.on('error', no); })));
assert.deepStrictEqual(Object.keys(Story).filter(k => !visited.has(k) && Story[k].text), [], 'places never reached');
assert.deepStrictEqual(ends.filter(k => !seen[k]), [], 'endings never reached');

/* The best ending, step by step, with a fixed plan. */
const s = Core.fresh(), pick = (re = /./) => { const n = Story[s.node]; if (n.game) return Core.enter(s, n.game.win, Story); const c = n.choices(s).find(c => re.test(c.t) && (re.source !== '.' || !c.cant && !Core.missing(s, c).length)); assert(c && !c.cant && !Core.missing(s, c).length, `${s.node} ${re} ${c && c.cant}`); return Core.choose(s, c, Story); };
const look = (...ids) => ids.forEach(id => Core.search(s, Story[s.node].spots.find(p => p.id === id), Story)), to = (n, max = 12) => { for (let i = 0; s.node !== n; i++) { assert(i < max, `never got to ${n}, stuck at ${s.node}`); const c = Story[s.node]; if (c.game) Core.enter(s, c.game.win, Story); else pick(/./); } };
look('wrist'); pick(/left/); pick(/bank/); pick(/bus/); look('coat', 'twinkie'); pick(/pocket/); pick(/outside/); pick(/field/); pick(/Call/); pick(/together/); pick(/tents/); pick(/together/); pick(/Creep/); pick(); pick(/wristband/); to('morn'); pick(); assert.strictEqual(s.night, 2);
pick(/scrap/); pick(/wall/); assert.strictEqual(s.node, 'camp');
pick(/eat$/); pick(/soup|cleanse/i); pick(/look/); look('desk'); pick(/Mort/); pick(/walk/); pick(/lights/); pick(/coming/); pick(/Priya/); pick(/humming/); pick(/fuel/); pick(); pick(/Haul/); to('camp'); assert.strictEqual(s.night, 3);
pick(/eat$/); pick(/cleanse/); pick(/Priya/); pick(/school/); look('cloak'); pick(/street/); pick(/police/); pick(/cell/); pick(/Chief/); pick(); pick(/promoted/); pick(/home/); to('camp'); assert(Core.alive(s, 'kev')); assert.strictEqual(s.night, 4);
pick(/radio/); pick(/mind/); pick(/eat$/); pick(/cleanse/); pick(/Kev/); pick(/pass/); look('bed'); assert(s.flags.truth); pick(/lift/); pick(); pick(/lift/); pick(); look('fridge'); pick(/salad/); pick(/vending/); pick(/Run/); pick(); to('camp');
pick(/eat$/); pick(/cleanse/); pick(/ground/); pick(); pick(/five minutes/); pick(); assert.strictEqual(s.node, 'theo'); pick(/Hello/); pick(/Think/); pick(/Twinkie/); pick(/light/); pick(/vial/); assert.strictEqual(s.node, 'e_best');
words.sort((a, b) => a - b); console.log(`ok: ${ALL} games, ${visited.size} places, ${ends.length} endings all reached. Words read in a game: ${words[ALL >> 1]} typical, ${words[ALL * .95 | 0]} long`);
console.log('ended on night', nights, `truck ready ${(sum.truck / sum.n * 100).toFixed()}%, wall ready ${(sum.wall / sum.n * 100).toFixed()}%, food left ${(sum.food / sum.n).toFixed(1)}`);
console.log(Object.entries(seen).sort((a, b) => a[1] - b[1]).map(([k, v]) => `${k} ${(v / ALL * 100).toFixed(2)}%`).join('  '));
})();
