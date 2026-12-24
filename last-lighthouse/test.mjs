// Plays the story: one scripted route per ending, then thousands of random ones.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const { Story } = createRequire(import.meta.url)('inkjs');
const json = JSON.parse(readFileSync(new URL('story.js', import.meta.url), 'utf8').replace(/^window\.STORY = /, '').replace(/;\s*$/, ''));
const ALL = ['quiet', 'standoff', 'eleven', 'smalllight', 'keeper', 'blank'];
const game = () => {
  const s = new Story(json); let last = null;
  s.onError = m => { throw new Error(m); };
  const run = () => {
    let out = '';
    while (s.canContinue) {
      const t = s.Continue(); out += t;
      for (const g of s.currentTags) if (g.startsWith('ending:')) last = g.slice(7).trim();
      assert(!/[{}]|->|~/.test(t), 'markup leaked: ' + t);
    }
    assert(s.currentChoices.length, 'dead end after: ' + out.slice(-200));
    return out;
  };
  let text = run();
  return { s, get text() { return text; }, get last() { return last; }, clear() { last = null; },
    index(i) { s.ChooseChoiceIndex(i); text = run(); },
    pick(...want) { for (const w of want) {
      const c = s.currentChoices.find(c => c.text.includes(w));
      assert(c, `no choice "${w}" among: ${s.currentChoices.map(c => c.text).join(' | ')}`);
      s.ChooseChoiceIndex(c.index); text = run(); } } };
};
const start = g => g.pick('Climb', 'Call again', 'Close the book');
const skip = g => g.pick('Sit on the stairs', 'Close your eyes');
const learn = g => {                       // everything the best ending needs
  start(g);
  g.pick('Landing', 'mailbag', 'Lantern', 'gallery', 'Edge', 'Open your eyes');
  g.pick('Lantern', 'gallery', 'Count three', 'Watch', 'Turn back', 'Signal', 'chart'); skip(g);
  g.pick('Watch', 'Turn back'); skip(g);
};
const oil = g => g.pick('Cellar', '1868', 'Lantern', 'Drain');
const key = g => { while (g.s.variablesState['slot'] < 4) g.pick('Kitchen', 'stove a while'); g.pick('Kitchen', 'two cups');
  if (g.s.currentChoices.some(c => c.text.includes('What happened'))) g.pick('What happened'); g.pick('I was aboard'); };
const routes = {
  quiet: g => { learn(g); oil(g); key(g); g.pick('Signal', 'Sound nine', 'wind the clock', '...'); },
  standoff: g => { learn(g); oil(g); g.pick('Kitchen', 'stove a while', 'Kitchen', 'Sit down and wait', 'Signal', 'Sound nine', 'Watch her go'); },
  eleven: g => { learn(g); key(g); g.pick('Kitchen', 'stove a while', 'Wind the clock'); },
  smalllight: g => { learn(g); for (let i = 0; i < 3; i++) g.pick('Kitchen', 'stove a while'); g.pick('Kitchen', 'Sit down and wait', 'Landing', 'row out'); },
  keeper: g => { learn(g); for (let i = 0; i < 3; i++) g.pick('Kitchen', 'stove a while'); g.pick('Kitchen', 'two cups', 'clock?', 'Go to sleep', 'Go to bed'); },
  blank: g => { learn(g); g.pick('Watch', 'Pick up the logbook', 'burn it'); },
};
for (const id of ALL) { const g = game(); routes[id](g); assert.equal(g.last, id); g.pick('Go back to dusk'); console.log('route ok:', id, '- nights:', g.s.variablesState['loop'] - 1); }

let seed = 7;                              // mulberry32: repeatable runs
const rnd = n => { let t = seed = seed + 0x6D2B79F5 | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) % n; };
const seen = {}; let lens = [], steps = 0;
for (let r = 0; r < 400; r++) {
  const g = game(); let words = 0;
  for (let i = 0; i < 250; i++) {
    if (i === 120) { const save = g.s.state.ToJson(); const before = g.s.currentChoices.map(c => c.text); g.s.state.LoadJson(save); assert.deepEqual(g.s.currentChoices.map(c => c.text), before); }
    words += g.text.split(/\s+/).length; g.index(rnd(g.s.currentChoices.length)); steps++;
    if (g.last) { seen[g.last] = (seen[g.last] || 0) + 1; g.clear(); }
  }
}
console.log(steps, 'random choices, no dead ends. Endings hit:', seen);
