/* Plays the story at random, thousands of times: node tests/story.test.js */
const assert = require('assert'), E = require('../js/engine.js'), { NAMES, ENDS } = require('../js/story.js');
const seen = {}, ends = {}, picked = {}, epi = new Set(); let words = [], picks = [], becauses = [], runs = [], longest = [0]; const jumps = new Set();
const N = 40000; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
for (let g = 0; g < N; g++) {
  const s = {}; let at = 'wake', reply = null, run = 0, was = 'room', w = 0, k = 0, b = 0, steps = 0; const lean = rnd() < .5 ? 0 : rnd();
  for (;;) {
    assert(++steps < 120, 'goes around in circles at ' + at);
    const v = E.enter(at, s, reply); reply = null; seen[at] = (seen[at] || 0) + 1;
    for (const p of v.pages) { if (p.who) assert(NAMES[p.who], 'who is ' + p.who); for (const l of p.lines) { const c = l.text.split(/\s+/).length; w += c; run += c; b += !!l.because; assert(!/[{}|~]|->/.test(l.text), `${at}: ${l.text}`); } }
    /* you're never just somewhere else: a new place starts with how you got there */
    const pg = v.pages[v.from ? v.arrive : 0]; if (v.scene !== was && !v.end && pg) { const p = pg; if (!(p.lines.some(l => l.go) || ['corridor', 'control', 'mess', 'room'].includes(v.scene))) jumps.add(was + ' to ' + at); } was = v.scene;
    if (v.end) { ends[at] = (ends[at] || 0) + 1; const e = E.epilogue(s); assert.equal(e.length, s.fates ? 7 : 0, at); e.forEach(x => epi.add(x.text)); break; }
    if (v.next) { at = v.next; continue; }
    assert(v.choices.length >= 2, `${at} offers ${v.choices.length} choices`); k++; runs.push(run); if (run > longest[0]) longest = [run, at]; run = 0;
    const c = v.choices[Math.floor((lean ? Math.min(.999, Math.max(0, lean + rnd() * .6 - .3)) : rnd()) * v.choices.length)]; picked[at + ' > ' + c.text] = 1; reply = E.choose(s, c); at = c.to;
  }
  words.push(w); picks.push(k); becauses.push(b);
}
const mid = a => a.sort((x, y) => x - y)[a.length >> 1];
assert.deepEqual(Object.keys(E.nodes).filter(n => !seen[n]), [], 'places never reached');
assert.deepEqual(ENDS.map(e => e[0]).filter(e => !ends[e]), [], 'endings never reached'); assert.equal(Object.keys(ends).length, ENDS.length);
const all = Object.entries(E.nodes).flatMap(([n, o]) => o.lines.filter(l => l.startsWith('* ')).map(l => n + ' > ' + l.match(/^\* (.+?) -> /)[1])); assert.deepEqual(all.filter(x => !picked[x]), [], 'choices never offered');
const dull = E.after.filter(a => !epi.has(a[2])).map(a => a.join(' | ')); assert.deepEqual(dull, [], 'epilogues never shown');
assert.deepEqual([...jumps], [], 'jumps with no way there'); assert(longest[0] <= 130, 'too much to read before a choice: ' + longest);
/* every option leads somewhere of its own, or changes something that is checked later */
const usedIn = new Set(), idle = []; const see = c => (c || '').match(/[a-z]\w*/g)?.forEach(v => usedIn.add(v)); for (const n of Object.values(E.nodes)) for (const l of n.lines) { see((l.match(/\{([^}]+)\}/) || [])[1]); if (l.startsWith('* ')) see(l.split(' | ')[2]); } E.after.forEach(a => see(a[1]));
for (const n of Object.values(E.nodes)) { const cs = n.lines.filter(l => l.startsWith('* ')).map(l => { const p = l.split(' | '); return { t: p[0], to: p[0].split(' -> ')[1], set: (p[1] || '').split(',').map(x => x.trim().match(/^\w*/)[0]) }; }); for (const c of cs) if (cs.filter(x => x.to === c.to).length > 1 && !c.set.some(v => usedIn.has(v))) idle.push(`${n.name}: ${c.t} (${c.set})`); }
assert.deepEqual(idle, [], 'nothing ever comes of these choices');
console.log(`Words between choices: ${mid(runs)} typical, ${longest[0]} at most (${longest[1]})`);
console.log(`ok: ${N} games, ${Object.keys(seen).length} places, ${all.length} choices, ${ENDS.length} endings. A game: ${mid(picks)} choices, ${mid(words)} words, ${mid(becauses)} consequences called out`);
console.log(Object.entries(ends).sort((a, b) => b[1] - a[1]).map(([e, n]) => `${E.nodes[e].lines[0].slice(2)} ${(n / N * 100).toFixed(1)}%`).join(', '));
