/* Plays the story at random, thousands of times: node tests/story.test.js */
const assert = require('assert'), E = require('../js/engine.js'), { NAMES, ENDS } = require('../js/story.js');
const seen = {}, ends = {}, picked = {}, epi = new Set(); let words = [], picks = [], becauses = [];
const N = 40000; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
for (let g = 0; g < N; g++) {
  const s = {}; let at = 'wake', w = 0, k = 0, b = 0, steps = 0; const lean = rnd() < .5 ? 0 : rnd();
  for (;;) {
    assert(++steps < 120, 'goes around in circles at ' + at);
    const v = E.enter(at, s); seen[at] = (seen[at] || 0) + 1;
    for (const p of v.pages) { if (p.who) assert(NAMES[p.who], 'who is ' + p.who); for (const l of p.lines) { w += l.text.split(/\s+/).length; b += !!l.because; assert(!/[{}|~]|->/.test(l.text), `${at}: ${l.text}`); } }
    if (v.end) { ends[at] = (ends[at] || 0) + 1; const e = E.epilogue(s); assert.equal(e.length, 7); e.forEach(x => epi.add(x.text)); break; }
    if (v.next) { at = v.next; continue; }
    assert(v.choices.length >= 2, `${at} offers ${v.choices.length} choices`); k++;
    const c = v.choices[Math.floor((lean ? Math.min(.999, Math.max(0, lean + rnd() * .6 - .3)) : rnd()) * v.choices.length)]; picked[at + ' > ' + c.text] = 1; E.choose(s, c); at = c.to;
  }
  words.push(w); picks.push(k); becauses.push(b);
}
const mid = a => a.sort((x, y) => x - y)[a.length >> 1];
assert.deepEqual(Object.keys(E.nodes).filter(n => !seen[n]), [], 'places never reached');
assert.deepEqual(ENDS.map(e => e[0]).filter(e => !ends[e]), [], 'endings never reached'); assert.equal(Object.keys(ends).length, ENDS.length);
const all = Object.entries(E.nodes).flatMap(([n, o]) => o.lines.filter(l => l.startsWith('* ')).map(l => n + ' > ' + l.match(/^\* (.+?) -> /)[1])); assert.deepEqual(all.filter(x => !picked[x]), [], 'choices never offered');
const dull = E.after.filter(a => !epi.has(a[2])).map(a => a.join(' | ')); assert.deepEqual(dull, [], 'epilogues never shown');
console.log(`ok: ${N} games, ${Object.keys(seen).length} places, ${all.length} choices, ${ENDS.length} endings. A game: ${mid(picks)} choices, ${mid(words)} words, ${mid(becauses)} consequences called out`);
console.log(Object.entries(ends).sort((a, b) => b[1] - a[1]).map(([e, n]) => `${E.nodes[e].lines[0].slice(2)} ${(n / N * 100).toFixed(1)}%`).join(', '));
