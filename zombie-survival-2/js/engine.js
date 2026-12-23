/* Reads the script in story.js and works out what happens next. No drawing here, so it can be tested alone. */
const Engine = (() => {
  const src = typeof SCRIPT !== 'undefined' ? { SCRIPT, AFTER } : require('./story.js');
  const val = (s, t) => { const m = t.trim().match(/^(!?)(\w+)\s*(>=|<=|<|>|=)?\s*(-?\d+)?$/); if (!m) throw new Error('bad condition: ' + t); const v = m[2] === '1' ? 1 : s[m[2]] || 0, n = +m[4]; const r = !m[3] ? v > 0 : m[3] === '>=' ? v >= n : m[3] === '<=' ? v <= n : m[3] === '<' ? v < n : m[3] === '>' ? v > n : v === n; return m[1] ? !r : r; };
  const test = (s, c) => !c || !c.trim() || c.split(' or ').some(o => o.split('&').every(t => val(s, t)));
  function change(s, list) { for (const t of (list || '').split(',').map(x => x.trim()).filter(Boolean)) { const m = t.match(/^(\w+)(?:([+-])(\d+)|=(-?\d+))?$/); if (!m) throw new Error('bad change: ' + t); s[m[1]] = m[4] !== undefined ? +m[4] : m[2] ? (s[m[1]] || 0) + (m[2] === '+' ? 1 : -1) * m[3] : 1; } }
  const nodes = {}; let at = null;
  for (const raw of src.SCRIPT.split('\n')) { const l = raw.trim(), h = l.match(/^== (\w+) (\w+)$/); if (h) { if (nodes[h[1]]) throw new Error('twice: ' + h[1]); at = nodes[h[1]] = { name: h[1], scene: h[2], lines: [] }; } else if (at) at.lines.push(l); }
  const after = src.AFTER.trim().split('\n').map(l => l.split(' | '));
  /* Everything you see at one place: pages of lines, then choices, or the next place. Changes s. */
  function enter(name, s, reply) {
    const n = nodes[name]; if (!n) throw new Error('no such place: ' + name);
    const out = { name, scene: n.scene, pages: [], choices: [], from: reply && reply.scene !== n.scene ? reply.scene : null, next: null, date: null, end: null }; let page = [], who = null, mood = 'calm', open = false; if (name.startsWith('e_')) s[name] = 1;
    const flush = () => { if (page.length) out.pages.push({ who, mood, lines: page }); page = []; };
    const start = reply ? reply.lines.length + 1 : 0, all = reply ? [...reply.lines, ...(out.from ? [''] : []), ...n.lines] : n.lines;
    for (let k = 0; k < all.length; k++) {
      let l = all[k]; if (out.from && k === start) out.arrive = out.pages.length;
      const c = l.match(/^\{([^}]+)\}\s*(.*)$/); if (c) { if (!test(s, c[1])) continue; l = c[2]; }
      if (!l) { flush(); continue; }
      let m;
      if (l[0] === '%') out.date = l.slice(2);
      else if (l[0] === '#') out.end = l.slice(2);
      else if (l[0] === '~') change(s, l.slice(1));
      else if (m = l.match(/^-> (?:\{([^}]+)\} )?(\w+)$/)) { if (test(s, m[1])) { out.next = m[2]; break; } }
      else if (m = l.match(/^\* (.+?) -> (\w+)(?: \|([^|]*))?(?:\|(.*))?$/)) { if (test(s, m[4])) out.choices.push({ text: m[1], to: m[2], set: (m[3] || '').trim(), lines: [], scene: n.scene }); open = test(s, m[4]); }
      else if (l.startsWith('+ ')) { if (open) out.choices[out.choices.length - 1].lines.push(l.slice(2)); }
      else if (l.startsWith('> ')) { flush(); who = null; page.push({ go: true, text: l.slice(2) }); }
      else if (m = l.match(/^@(-|\w+)(?: (\w+))?$/)) { if (page.some(p => p.say)) flush(); who = m[1] === '-' ? null : m[1]; mood = m[2] || 'calm'; }
      else if (m = l.match(/^([a-z]+) (calm|smile|sad|hard|shock): (.+)$/)) { if (page.some(p => p.say && p.say !== m[1])) flush(); who = m[1]; mood = m[2]; page.push({ say: m[1], text: m[3] }); }
      else if (l[0] === '!') page.push({ because: true, text: l.slice(2) });
      else page.push({ text: l });
    }
    flush(); return out;
  }
  /* Picking something: remember it, and hand back what happens straight away. */
  const choose = (s, c) => { change(s, c.set); return c.lines.length ? { lines: c.lines, scene: c.scene } : null; };
  const epilogue = s => { if (!s.fates) return []; const seen = new Set(); return after.filter(([w, c]) => !seen.has(w) && test(s, c) && seen.add(w)).map(([who, , text]) => ({ who, text })); };
  return { nodes, enter, choose, test, epilogue, after };
})();
if (typeof module !== 'undefined') module.exports = Engine;
