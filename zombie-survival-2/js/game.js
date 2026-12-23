/* Shows the story: the picture, who's talking, the words, and what you can do. */
(() => {
  const $ = id => document.getElementById(id), KEY = 'zs2b';
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* playing without saving is fine */ } } };
  let mem = Object.assign({ found: [] }, store.get());
  /* one game: s what's remembered, was how it stood on arriving here, days for going back, chain of consequences */
  let G = null, V = null, page = 0, log = [], look = -1, busy = 0;

  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/(^\*?|[\s(]\*?)"/g, '$1“').replace(/"/g, '”').replace(/(^\*?|[\s(“]\*?)'/g, '$1‘').replace(/'/g, '’').replace(/\.\.\./g, '…').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const copy = o => JSON.parse(JSON.stringify(o));

  // ---- the words
  function words(p) { let said = null; return p.lines.map(l => { let h = ''; if (l.say && l.say !== said) { said = l.say; h = `<span class="name">${NAMES[l.say]}</span>`; } const x = esc(l.say ? `"${l.text.replace(/"/g, "'")}"` : l.text); return `<p class="${l.because ? 'because' : l.go ? 'goes' : l.say ? 'say' : ''}">${h}${x}</p>`; }).join(''); }
  function button(text, fn, cls, n) { const b = document.createElement('button'); b.type = 'button'; b.className = cls || ''; b.innerHTML = (n ? `<i>${n}</i>` : '') + `<span>${esc(text)}</span>`; b.onclick = e => { e.stopPropagation(); fn(); }; $('choices').append(b); return b; }
  /* A page too tall for this window becomes two, so nothing has to be scrolled to. */
  function split() { for (let i = 0; i < 9; i++) { paint(V.pages[page], page === V.pages.length - 1, false); const e = $('panel'), p = V.pages[page]; if (e.scrollHeight <= e.clientHeight + 2 || p.lines.length < 2) return; V.pages.splice(page, 1, { ...p, lines: p.lines.slice(0, -1) }, { ...p, lines: p.lines.slice(-1) }); } }
  function paint(p, end, past) {
    $('choices').innerHTML = ''; $('page').innerHTML = words(p); const c = end && V.choices.length; $('choices').className = c > 4 ? 'many' : '';
    if (c) V.choices.forEach((c, i) => button(c.text, () => choose(c), '', i + 1)); else button(past ? 'Forward' : 'Continue', next, 'next');
  }
  function show() {
    const past = look >= 0, p = past ? log[look] : V.pages[page], end = !past && page === V.pages.length - 1; paint(p, end, past); $('page').className = ''; void $('page').offsetWidth; $('page').className = 'fresh'; const night = / Night/.test(G.date) ? 'night' : /115/.test(G.date) ? 'dawn' : 'dusk'; Stage.go(p.scene, G.at, night); Stage.talk(p.who, p.mood, p.lines.some(l => l.say === p.who)); Sound.place(p.scene); $('where').textContent = PLACES[p.scene];
    $('back').disabled = (past ? look : log.length - 1) <= 0; busy = performance.now(); if (!past && p.lines.some(l => l.because)) Sound.echo(); $('panel').scrollTop = 0; fit();
  }
  const front = () => Stage.size(innerHeight * .05, innerHeight * .36);
  function fit() { const p = $('panel'); Stage.size(innerHeight - p.getBoundingClientRect().top, innerHeight * (innerWidth < innerHeight ? .46 : innerHeight < 460 ? .5 : .38)); more(); }
  const more = () => { const p = $('panel'); $('more').hidden = p.scrollHeight - p.scrollTop - p.clientHeight < 12; };
  function record() { split(); const p = V.pages[page]; log.push(p); if (log.length > 60) log.shift(); for (const l of p.lines) if (l.because && !G.chain.includes(l.text)) G.chain.push(l.text); }
  function arrive(name, reply) {
    G.at = name; G.reply = reply || null; G.was = copy(G.s); G.chainWas = G.chain.slice(); if (DAYS[name]) { G.days[name] = { s: copy(G.s), chain: G.chain.slice() }; } save(); V = Engine.enter(name, G.s, reply); V.pages.forEach((p, i) => { p.scene = V.from && i < V.arrive ? V.from : V.scene; }); page = 0; look = -1;
    const go = () => { if (!V.pages.length && V.next) return arrive(V.next); if (!V.date && G.date) $('day').textContent = G.date; record(); show(); };
    if (V.date && V.arrive) { /* finish the last moment of the old day before the new one starts */ const after = V.arrive, d = V.date; pending = { at: V.pages[after], run: () => { V.pages = V.pages.slice(page + 1); page = 0; V.arrive = 0; V.date = d; dated(name, go); } }; V.date = null; go(); return; }
    dated(name, go);
  }
  let pending = null;
  function dated(name, go) {
    if (V.date) { const [a, b] = V.date.split(' · '); G.date = V.date; $('day').textContent = V.date; save(); /^\w+ \d+$/.test(a) && DAYS[name] ? card(a, b || '', go) : go(); } else go();
  }
  function next() { if (look >= 0) { look++; if (look >= log.length - 1) look = -1; Sound.turn(); return show(); } if (pending && V.pages[page + 1] === pending.at) { const p = pending; pending = null; return p.run(); } if (page < V.pages.length - 1) { page++; record(); Sound.turn(); return show(); } if (V.end) return finish(); if (V.next) { Sound.turn(); arrive(V.next); } }
  function choose(c) { if (performance.now() - busy < 220) return; Sound.pick(); arrive(c.to, Engine.choose(G.s, c)); }
  function back() { const n = look >= 0 ? look : log.length - 1; if (n > 0) { look = n - 1; show(); } }
  function card(a, b, then) { const e = $('card'); e.innerHTML = `<b>${a}</b><span>${b}</span>`; e.hidden = false; let done = false; const go = () => { if (done) return; done = true; clearTimeout(t); e.hidden = true; e.onclick = null; Stage.reset(); then(); }; const t = setTimeout(go, 2200); e.onclick = go; card.go = go; }

  // ---- beginning and ending
  const save = () => { mem.game = G && { at: G.at, reply: G.reply, s: G.was, days: G.days, chain: G.chainWas, date: G.date }; store.set(mem); };
  function begin(o) { G = Object.assign({ s: {}, days: {}, chain: [], date: '' }, o ? copy(o) : {}); log = []; for (const id of ['title', 'end']) $(id).hidden = true; $('game').className = ''; Sound.start(); Stage.reset(); pending = null; arrive(G.at || 'wake', G.reply); }
  const ending = n => Engine.nodes[n].lines[0].slice(2);
  const list = () => `<h3>Endings found: ${mem.found.length} of ${ENDS.length}</h3><ul class="ends">` + ENDS.map(([n, hint]) => mem.found.includes(n) ? `<li class="got"><b>${ending(n)}</b>Found</li>` : `<li><b>Not found yet</b>${esc(hint)}</li>`).join('') + '</ul>';
  function sheet(html, buttons) { const e = $('end').firstElementChild; e.innerHTML = html; const d = document.createElement('div'); d.className = 'go'; for (const [t, f] of buttons) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; d.append(b); } e.append(d); $('end').hidden = false; $('end').scrollTop = 0; e.tabIndex = -1; e.focus({ preventScroll: true }); }
  const face = n => { const [w, , c, mid, foot] = ATLAS.people[n], up = { pip: 28, boyd: 44 }[n] || 37; return `background:#3a4668 url(art/${n}.png) -${(mid - 11) * 3}px -${(foot - up) * 3}px / ${w * c * 3}px auto`; };
  const FACE = { nell: s => s.e_hold || s.e_answered && (s.nellsaid || s.nelllist || s.nellnear) ? 'nellwoke' : 'nell' };
  const again = () => Object.entries(G.days).slice(1).map(([n, d]) => ['Back to ' + DAYS[n], () => begin({ at: n, s: d.s, chain: d.chain, days: Object.fromEntries(Object.entries(G.days).slice(0, Object.keys(G.days).indexOf(n))) })]);
  function finish() {
    if (!mem.found.includes(V.name)) mem.found.push(V.name); mem.game = null; store.set(mem);
    sheet(`<p class="over">The end</p><h2>${V.end}</h2>` + (G.s.fates ? '<h3>What became of them</h3>' : '') + '<div class="fates">' + Engine.epilogue(G.s).map(f => `<div><i style="${face(FACE[f.who] ? FACE[f.who](G.s) : f.who)}"></i><p>${esc(f.text)}</p></div>`).join('') + '</div>' + (G.chain.length ? '<h3>What you set in motion</h3><ul>' + G.chain.map(t => `<li>${esc(t)}</li>`).join('') + '</ul>' : '') + list(), [['Start again', () => begin()], ...again(), ['Title', home]]);
  }
  function home() { $('end').hidden = true; $('game').hidden = false; $('game').className = 'idle'; $('title').hidden = false; V = null; Stage.reset(); front(); Stage.go('crowd', null, 'night'); $('resume').hidden = !mem.game; }
  function menu() { sheet('<p class="over">Paused</p><h2>Please hold</h2><p style="margin-top:14px">Your place is saved. You can also go back to the morning of any day you have reached, and choose differently.</p>' + list(), [['Carry on', () => { $('end').hidden = true; }], ...again(), ['Title', home]]); }

  $('start').onclick = () => begin(); $('resume').onclick = () => begin(mem.game); $('found').onclick = () => sheet('<h2>Endings</h2>' + list(), [['Close', () => { $('end').hidden = true; }]]);
  $('back').onclick = back; $('menu').onclick = menu; $('sound').onclick = () => { $('sound').textContent = Sound.toggle() ? 'Sound on' : 'Sound off'; }; $('panel').onscroll = more;
  $('page').onclick = () => { if (String(getSelection())) return; const n = $('choices').querySelector('.next'); if (n) next(); };
  addEventListener('resize', () => V ? fit() : front());
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (!$('card').hidden) { if (!e.repeat) card.go(); e.preventDefault(); return; } if (!$('title').hidden || !$('end').hidden) return; const onButton = document.activeElement && document.activeElement.tagName === 'BUTTON';
    if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') && !(onButton && e.key !== 'ArrowRight')) { e.preventDefault(); if (!e.repeat && $('choices').querySelector('.next')) next(); }
    else if (e.key === 'ArrowLeft') back(); else if (e.key === 'Escape') menu(); else if (/^[1-9]$/.test(e.key) && !e.repeat && !$('choices').querySelector('.next')) { const b = $('choices').children[e.key - 1]; if (b) b.click(); }
  });
  if (window.ResizeObserver) new ResizeObserver(() => V && fit()).observe($('panel'));
  if (document.fonts) document.fonts.ready.then(() => V && fit()); 
  home(); window.__zs = { get G() { return G; }, get V() { return V; }, begin, get page() { return page; } };
})();
