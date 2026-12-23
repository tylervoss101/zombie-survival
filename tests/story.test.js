/* Run with: node tests/story.test.js
   Checks every link in the story, and that every choice exists in its room, then plays thousands of random games. */
const assert = require('assert');
const Core = require('../js/core.js'), Story = require('../js/story.js'), Rooms = require('../js/rooms.js');
const ends = Object.keys(Story).filter(k => Story[k].end), seen = {}, visited = new Set();
const RUNS = 40000;
for (let i = 0; i < RUNS; i++) {
  const s = Core.fresh(), rnd = Math.random, skill = rnd(), curious = rnd();
  let steps = 0;
  for (;;) {
    const n = Story[s.node]; visited.add(s.node);
    assert(++steps < 400, 'stuck in a loop');
    const text = n.text(s); assert(text.length && text.every(t => t && !/undefined|null/.test(t)), s.node);
    if (n.end) { seen[s.node] = (seen[s.node] || 0) + 1; break; }
    if (n.game) {
      for (const k of ['win', 'lose']) assert(Story[n.game[k]], s.node);
      Core.enter(s, rnd() < skill ? n.game.win : n.game.lose, Story); continue;
    }
    const left = (n.spots || []).filter(p => !s.found[s.node + ':' + p.id]);
    if (left.length && rnd() < curious) { Core.search(s, left[0], Story); continue; }
    const cs = n.choices(s); cs.forEach(c => { assert(Story[c.to], s.node + ' -> ' + c.to); assert(Rooms.reach(s.node, c), `nothing in the room for: ${s.node}, ${c.t}`); });
    (n.spots || []).forEach(p => assert(Rooms.R[s.node].things.some(t => t.spot === p.id), s.node + ' has no ' + p.id));
    if (n.timer) { assert(Story[n.timer.to]); if (rnd() < .04) { Core.enter(s, n.timer.to, Story); continue; } }
    const ok = cs.filter(c => !Core.missing(s, c).length); assert(ok.length, 'no way out of ' + s.node);
    Core.choose(s, ok[Math.floor(rnd() * ok.length)], Story);
  }
}
assert.deepStrictEqual(Object.keys(Story).filter(k => !visited.has(k)), [], 'places never reached');
assert.strictEqual(Object.keys(seen).length, ends.length);

/* The best ending, step by step. */
const s = Core.fresh(), pick = re => { const n = Story[s.node]; if (n.game) return Core.enter(s, n.game.win, Story); const c = n.choices(s).find(c => re.test(c.t)); assert(c, s.node + re); return Core.choose(s, c, Story); };
const look = id => Core.search(s, Story[s.node].spots.find(p => p.id === id), Story);
look('wrist'); pick(/left/); pick(/bank/); pick(/bus/); look('coat'); look('twinkie'); pick(/pocket/); pick(/outside/); pick(/field/); pick(/Call/); pick(/together/); pick(/tents/); pick(/together/); pick(/Twinkie/); pick(/gate/); pick(/wristband/);
assert.strictEqual(s.node, 'e_cure'); assert(s.time < Core.DAWN);
console.log(`ok: ${RUNS} games, ${visited.size} places, ${ends.length} endings all reached`);
console.log(Object.entries(seen).sort((a, b) => a[1] - b[1]).map(([k, v]) => `${k} ${(v / RUNS * 100).toFixed(2)}%`).join('  '));
