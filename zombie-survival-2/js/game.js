/* Shows the story: the picture, who's talking, the words, and what you can do. */
(() => {
  const $ = id => document.getElementById(id), KEY = 'zs2', still = matchMedia('(prefers-reduced-motion: reduce)');
  const MOOD = ['calm', 'smile', 'sad', 'hard', 'shock'], ART = 'art/';
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* playing without saving is fine */ } } };
  let mem = Object.assign({ found: [] }, store.get());
  /* one game: s what's remembered, was how it stood on arriving here, days for going back, chain of consequences */
  let G = null, V = null, page = 0, log = [], look = -1, busy = 0;

  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/(^|[\s(>])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(“>])'/g, '$1‘').replace(/'/g, '’').replace(/\.\.\./g, '…');
  const copy = o => JSON.parse(JSON.stringify(o));

  // ---- the picture
  const pics = {}, g = $('scene').getContext('2d'); let scene = 'crest', old = null, fade = 1, last = 0;
  const pic = n => pics[n] || (pics[n] = Object.assign(new Image(), { src: ART + n + '.png' }));
  const flakes = Array.from({ length: 90 }, (_, i) => ({ x: i * 97 % 320, y: i * 53 % 180, v: 7 + i % 5 * 4, d: i % 7 }));
  const SNOW = { crest: 1, crowd: 1, gate: 1, lake: .5 }, LAMP = { room: 1, gallery: 1, clinic: 1, mess: 1 };
  function draw(now) {
    requestAnimationFrame(draw); if (now - last < 48 || !G) return; const dt = Math.min(.1, (now - last) / 1000), t = now / 1000; last = now; fade = still.matches ? 1 : Math.min(1, fade + dt * 2.4);
    const put = (n, a) => { const i = pic(n); if (i.complete && i.naturalWidth) { g.globalAlpha = a; g.drawImage(i, 0, 0); g.globalAlpha = 1; } };
    if (fade < 1 && old) put(old, 1); put(scene, fade); if (still.matches) return; const box = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h); };
    if (SNOW[scene]) flakes.slice(0, 90 * SNOW[scene]).forEach(f => { f.y += f.v * dt; f.x += Math.sin(t * .6 + f.d) * 5 * dt - 3 * dt; if (f.y > 180) f.y = 0; if (f.x < 0) f.x += 320; box(f.v > 15 ? '#f0f6fa' : '#a4b8d4', f.x, f.y, f.v > 20 ? 2 : 1, f.v > 20 ? 2 : 1); });
    if (LAMP[scene] && Math.sin(t * 1.7) * Math.sin(t * 5.3) > .82) { g.globalAlpha = .13; box('#080a18', 0, 0, 320, 180); g.globalAlpha = 1; }
    if (scene === 'dispatch') { if (Math.sin(t * 5) < 0) box('#4c2c30', 161, 49, 7, 4); for (let i = 0; i < 9; i++) { const k = (i * 37 + (t * 3 | 0) * 11) % 80; if (k !== 40) box('#742c3c', 41 + k % 16 * 15, 23 + (k / 16 | 0) * 13, 7, 4); } }
    if (scene === 'radio') { box('#14243c', 91, 20, 66, 22); for (let i = 0; i < 64; i++) box('#54e494', 92 + i, 31 + 8 * Math.sin(i * .5 + t * 5) * Math.sin(i * .09 + t)); for (const x of [184, 210]) box('#1c2440', x + Math.cos(t * 2) * 5, 41 + Math.sin(t * 2) * 5, 2, 2); }
    if (scene === 'flood') for (let i = 0; i < 90; i++) { const k = (i * 41 + t * 90) % 92, w = 11 + k * .17; box(i % 3 ? '#f4fafa' : '#94b8d4', 27 + i % 6 * 54 - w + (i * 71 % 100) / 50 * w, 80 + k, 2, 3); }
    if (scene === 'gallery') { const k = t * .7 % 1; box('#a4d0e4', 230, 20 + k * k * 120, 1, 3); if (k < .15) box('#a4d0e4', 226, 142, 9, 1); }
    if (scene === 'crowd' && Math.sin(t * .5) > .97) { g.globalAlpha = .1; box('#dce8f0', 0, 0, 320, 180); g.globalAlpha = 1; }
  }
  function place(n) { if (n === scene) return; old = scene; scene = n; fade = 0; Sound.place(n); }
  function who(n, mood) { const e = $('who'); if (!n) { e.className = ''; return; } e.style.backgroundImage = `url(${ART}who-${n}.png)`; e.style.backgroundPosition = MOOD.indexOf(mood) * 25 + '% 0'; e.className = 'on'; }

  // ---- the words
  function words(p) { let said = null; return p.lines.map(l => { let h = ''; if (l.say && l.say !== said) { said = l.say; h = `<span class="name">${NAMES[l.say]}</span>`; } const x = esc(l.say ? `"${l.text}"` : l.text); return `<p class="${l.because ? 'because' : l.say ? 'say' : ''}">${h}${x}</p>`; }).join(''); }
  function button(text, fn, cls, n) { const b = document.createElement('button'); b.type = 'button'; b.className = cls || ''; b.innerHTML = (n ? `<i>${n}</i>` : '') + `<span>${esc(text)}</span>`; b.onclick = e => { e.stopPropagation(); fn(); }; $('choices').append(b); return b; }
  /* A page too tall for this window becomes two, so nothing has to be scrolled to. */
  function split() { for (let i = 0; i < 9; i++) { paint(V.pages[page], page === V.pages.length - 1, false); const e = $('panel'), p = V.pages[page]; if (e.scrollHeight <= e.clientHeight + 2 || p.lines.length < 2) return; V.pages.splice(page, 1, { ...p, lines: p.lines.slice(0, -1) }, { ...p, lines: p.lines.slice(-1) }); } }
  function paint(p, end, past) {
    $('choices').innerHTML = ''; $('page').innerHTML = words(p); const c = end && V.choices.length; $('choices').className = c > 4 ? 'many' : '';
    if (c) V.choices.forEach((c, i) => button(c.text, () => choose(c), '', i + 1)); else button(past ? 'Forward' : 'Continue', next, 'next');
  }
  function show() {
    const past = look >= 0, p = past ? log[look] : V.pages[page], end = !past && page === V.pages.length - 1; paint(p, end, past); $('page').className = ''; void $('page').offsetWidth; $('page').className = 'fresh'; who(p.who, p.mood); place(p.scene || V.scene);
    $('back').disabled = (past ? look : log.length - 1) <= 0; busy = performance.now(); if (!past && p.lines.some(l => l.because)) Sound.echo(); $('panel').scrollTop = 0; fit();
  }
  function fit() { const p = $('panel'); document.documentElement.style.setProperty('--up', innerHeight - p.getBoundingClientRect().top + 'px'); more(); }
  const more = () => { const p = $('panel'); $('more').hidden = p.scrollHeight - p.scrollTop - p.clientHeight < 12; };
  function record() { split(); const p = Object.assign({ scene: V.scene }, V.pages[page]); log.push(p); if (log.length > 60) log.shift(); for (const l of p.lines) if (l.because && !G.chain.includes(l.text)) G.chain.push(l.text); }
  function arrive(name) {
    G.at = name; G.was = copy(G.s); G.chainWas = G.chain.slice(); if (DAYS[name]) { G.days[name] = { s: copy(G.s), chain: G.chain.slice() }; } save(); V = Engine.enter(name, G.s); page = 0; look = -1;
    const go = () => { if (!V.pages.length) return arrive(V.next); if (!V.date && G.date) $('day').textContent = G.date; record(); show(); };
    if (V.date) { const [a, b] = V.date.split(' · '); G.date = V.date; $('day').textContent = V.date; save(); /^\w+ \d+$/.test(a) && DAYS[name] ? card(a, b || '', go) : go(); } else go();
  }
  function next() { if (look >= 0) { look++; if (look >= log.length - 1) look = -1; Sound.turn(); return show(); } if (page < V.pages.length - 1) { page++; record(); Sound.turn(); return show(); } if (V.end) return finish(); if (V.next) { Sound.turn(); arrive(V.next); } }
  function choose(c) { if (performance.now() - busy < 220) return; Sound.pick(); Engine.choose(G.s, c); arrive(c.to); }
  function back() { const n = look >= 0 ? look : log.length - 1; if (n > 0) { look = n - 1; show(); } }
  function card(a, b, then) { const e = $('card'); e.innerHTML = `<b>${a}</b><span>${b}</span>`; e.hidden = false; let done = false; const go = () => { if (done) return; done = true; clearTimeout(t); e.hidden = true; e.onclick = null; then(); }; const t = setTimeout(go, 2200); e.onclick = go; card.go = go; }

  // ---- beginning and ending
  const save = () => { mem.game = G && { at: G.at, s: G.was, days: G.days, chain: G.chainWas, date: G.date }; store.set(mem); };
  function begin(o) { G = Object.assign({ s: {}, days: {}, chain: [], date: '' }, o ? copy(o) : {}); log = []; for (const id of ['title', 'end']) $(id).hidden = true; $('game').hidden = false; Sound.start(); Sound.place(scene); arrive(G.at || 'wake'); }
  const ending = n => Engine.nodes[n].lines[0].slice(2);
  const list = () => `<h3>Endings found: ${mem.found.length} of ${ENDS.length}</h3><ul class="ends">` + ENDS.map(([n, hint]) => mem.found.includes(n) ? `<li class="got"><b>${ending(n)}</b>Found</li>` : `<li><b>Not found yet</b>${esc(hint)}</li>`).join('') + '</ul>';
  function sheet(html, buttons) { const e = $('end').firstElementChild; e.innerHTML = html; const d = document.createElement('div'); d.className = 'go'; for (const [t, f] of buttons) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; d.append(b); } e.append(d); $('end').hidden = false; $('end').scrollTop = 0; e.tabIndex = -1; e.focus({ preventScroll: true }); }
  const FACE = { nell: s => s.e_hold || s.e_answered && (s.nellsaid || s.nelllist || s.nellnear) ? 'nellwoke' : 'nell' };
  const again = () => Object.entries(G.days).slice(1).map(([n, d]) => ['Back to ' + DAYS[n], () => begin({ at: n, s: d.s, chain: d.chain, days: Object.fromEntries(Object.entries(G.days).slice(0, Object.keys(G.days).indexOf(n))) })]);
  function finish() {
    if (!mem.found.includes(V.name)) mem.found.push(V.name); mem.game = null; store.set(mem);
    sheet(`<p class="over">The end</p><h2>${V.end}</h2><h3>What became of them</h3><div class="fates">` + Engine.epilogue(G.s).map(f => `<div><i style="background-image:url(${ART}who-${FACE[f.who] ? FACE[f.who](G.s) : f.who}.png)"></i><p>${esc(f.text)}</p></div>`).join('') + '</div>' + (G.chain.length ? '<h3>What you set in motion</h3><ul>' + G.chain.map(t => `<li>${esc(t)}</li>`).join('') + '</ul>' : '') + list(), [['Start again', () => begin()], ...again(), ['Title', home]]);
  }
  function home() { $('end').hidden = true; $('game').hidden = true; $('title').hidden = false; $('resume').hidden = !mem.game; }
  function menu() { sheet('<p class="over">Paused</p><h2>Please hold</h2><p style="margin-top:14px">Your place is saved. You can also go back to the morning of any day you have reached, and choose differently.</p>' + list(), [['Carry on', () => { $('end').hidden = true; }], ...again(), ['Title', home]]); }

  $('start').onclick = () => begin(); $('resume').onclick = () => begin(mem.game); $('found').onclick = () => sheet('<h2>Endings</h2>' + list(), [['Close', () => { $('end').hidden = true; }]]);
  $('back').onclick = back; $('menu').onclick = menu; $('sound').onclick = () => { $('sound').textContent = Sound.toggle() ? 'Sound on' : 'Sound off'; }; $('panel').onscroll = more;
  $('page').onclick = () => { if (String(getSelection())) return; const n = $('choices').querySelector('.next'); if (n) next(); };
  addEventListener('resize', () => V && fit());
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (!$('card').hidden) { if (!e.repeat) card.go(); e.preventDefault(); return; } if ($('game').hidden || !$('end').hidden) return; const onButton = document.activeElement && document.activeElement.tagName === 'BUTTON';
    if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') && !(onButton && e.key !== 'ArrowRight')) { e.preventDefault(); if (!e.repeat && $('choices').querySelector('.next')) next(); }
    else if (e.key === 'ArrowLeft') back(); else if (e.key === 'Escape') menu(); else if (/^[1-9]$/.test(e.key) && !e.repeat && !$('choices').querySelector('.next')) { const b = $('choices').children[e.key - 1]; if (b) b.click(); }
  });
  if (window.ResizeObserver) new ResizeObserver(() => V && fit()).observe($('panel'));
  if (document.fonts) document.fonts.ready.then(() => V && fit()); for (const n of new Set(Object.values(Engine.nodes).map(n => n.scene))) pic(n);
  home(); requestAnimationFrame(draw); window.__zs = { get G() { return G; }, get V() { return V; }, begin, get page() { return page; } };
})();
