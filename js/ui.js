/* Puts the rules, story, art and sound together on the page. */
{
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const k in props) k in e ? e[k] = props[k] : e.setAttribute(k, props[k]); e.append(...kids.filter(k => k != null)); return e; };
  const KEY = 'zombie-survival-2', copy = o => JSON.parse(JSON.stringify(o));
  const store = { load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* play on without saving */ } } };
  const mem = { ends: {}, run: null, past: [], relaxed: false, mute: false, ...store.load() };
  const stage = Scenes.Stage($('scene')), endings = Object.keys(Story).filter(k => Story[k].end);
  const still = matchMedia('(prefers-reduced-motion: reduce)'); stage.calm = still.matches; still.addEventListener('change', () => { stage.calm = still.matches; });
  let S = null, game = null, fuse = null, open = null, options = [], spots = [], busy = false;

  /* ---- icons, drawn in a 24 x 24 box ---- */
  const ICON = {
    bandage: '<rect x="2" y="8" width="20" height="8" rx="4" fill="#f0c9a4"/><rect x="8" y="8" width="8" height="8" fill="#d99f78"/>', can: '<rect x="5" y="3" width="14" height="18" rx="2" fill="#b9c4c4"/><rect x="5" y="7" width="14" height="10" fill="#5f8f55"/><path d="M9 14l6-5 1 2-6 4z" fill="#ff9d3c"/>',
    water: '<path d="M9 2h6v4l3 4v10q0 2-2 2H8q-2 0-2-2V10l3-4z" fill="#8fd0d6"/><rect x="9" y="1" width="6" height="4" fill="#3b7d8c"/><rect x="6" y="12" width="12" height="5" fill="#fff"/>', antiviral: '<path d="M4 20l5-5M9 9l6 6M16 4l4 4M18 6l-3 3" stroke="#b9c4c4" stroke-width="2.4" fill="none"/><path d="M7 15l7-7 3 3-7 7z" fill="#57c4ad"/>',
    twinkie: '<rect x="2" y="7" width="20" height="11" rx="5.5" fill="#d8902e"/><rect x="2" y="7" width="20" height="8" rx="4" fill="#f6c35a"/>', shotgun: '<path d="M1 13l14-3 8-1v3l-8 1-5 2-7 4z" fill="#8a5a3a"/><path d="M10 9.500h13v2H10z" fill="#9aa6ac"/>',
    machete: '<path d="M3 21l4-4 2 2-4 4z" fill="#6d4a38"/><path d="M7 16L18 3q4 0 3 5L10 19z" fill="#c4d0ce"/>', oar: '<path d="M4 3l11 11" stroke="#d8a868" stroke-width="2.600"/><ellipse cx="18" cy="17.500" rx="3" ry="5.500" transform="rotate(-45 18 17.500)" fill="#d8a868"/>',
    flare: '<path d="M3 7h13v5H9l-1 8H4l1-8H3z" fill="#f0782f"/><circle cx="20" cy="9" r="3" fill="#ff5a47"/>', band: '<ellipse cx="12" cy="12" rx="9" ry="6" fill="none" stroke="#8fd0d6" stroke-width="4"/><rect x="8" y="15" width="8" height="5" fill="#fff"/>',
    notes: '<path d="M5 2h10l4 4v16H5z" fill="#f3e9d2"/><path d="M8 9h8M8 13h8M8 17h5" stroke="#a3282c" stroke-width="1.600"/>', photo: '<rect x="3" y="3" width="18" height="18" fill="#f3e9d2"/><rect x="5" y="5" width="14" height="11" fill="#6f9a8d"/><circle cx="10" cy="11" r="2.500" fill="#f0782f"/><circle cx="15" cy="12" r="2" fill="#d9a27e"/>', letter: '<rect x="2" y="5" width="20" height="14" rx="1" fill="#f3e9d2"/><path d="M2 6l10 8 10-8" fill="none" stroke="#a3282c" stroke-width="1.800"/>',
  };
  const icon = k => { const s = el('span', { innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>` }); return s.firstChild; };

  const save = () => { mem.run = S && !Story[S.node].end ? S : null; store.save(); };
  function tint(tod) { const p = stage.pal, st = document.documentElement.style; if (!p) return; const base = Scenes.mix(p.near, '#120a10', .25); st.setProperty('--panel', base); st.setProperty('--raise', Scenes.mix(base, p.mid, .8)); st.setProperty('--soft', Scenes.mix('#fbeedd', p.far, .22)); }

  function hud() {
    $('hud').hidden = !S; if (!S) return;
    $('clock').textContent = Core.clock(S.time); $('night').firstElementChild.style.width = Math.min(100, S.time / Core.DAWN * 100) + '%';
    $('due').textContent = S.flags.truck ? 'Truck leaves 6:00 am' : 'Dawn 6:00 am';
    const pips = (id, n, name, tall) => { $(id).replaceChildren(...[0, 1, 2, 3, 4].map(i => { const e = el('i', { className: i < n ? 'on' : '' }); if (tall) e.style.height = 6 + i * 3 + 'px'; return e; })); $(id).setAttribute('aria-label', `${name} ${n} of 5`); };
    pips('hp', S.hp, 'Health'); pips('noise', Math.round(S.noise), 'Noise', true); $('inf').textContent = Math.round(S.inf) + '%'; $('inf').style.color = S.inf >= 50 ? 'var(--hot)' : '';
  }

  function bag() {
    const box = $('bag'); box.hidden = !S || !!game || !!Story[S.node].end || !!Story[S.node].timer && !mem.relaxed; if (box.hidden) return;
    const row = el('div'), about = S.inv.includes(open) ? el('div', { className: 'about' }) : null;
    for (const i of S.inv) row.append(el('button', { className: 'item', 'aria-expanded': String(open === i), onclick() { open = open === i ? null : i; Sound.play('click'); bag(); } }, icon(i), Core.ITEMS[i].name + (i === 'shotgun' ? ` (${S.shells})` : '')));
    if (about) { const it = Core.ITEMS[open]; about.append(el('p', {}, it.text)); if (it.use) about.append(el('button', { textContent: it.use, onclick() { Core.use(S, open, Story); open = null; Sound.play('find'); save(); hud(); words(false); act(); bag(); } })); }
    box.replaceChildren(el('h3', {}, S.inv.length ? 'Your pockets' : 'Your pockets are empty'), row); if (about) box.append(about);
  }

  function words(focus = true) {
    const n = Story[S.node], h = el('h2', { tabIndex: -1 }, n.title || n.name);
    $('story').replaceChildren(h, ...n.text(S).map((t, i) => { const p = el('p', {}, t[0].toUpperCase() + t.slice(1)); p.style.animationDelay = i * .12 + 's'; return p; }),
      ...S.log.map(l => { const got = [...l.got.map(i => Core.ITEMS[i].name), ...(l.shells ? [`${l.shells} shells`] : [])]; return el('p', { className: 'found' }, got.length ? el('b', {}, 'Found: ' + got.join(', ')) : null, l.text); }));
    if (focus) { h.focus({ preventScroll: true }); $('panel').scrollTop = 0; } else $('story').lastElementChild.scrollIntoView({ block: 'nearest' });
  }

  function placeSpots() { for (const p of spots) { const [x, y] = stage.toPx(p.x, p.y), b = $('stage').getBoundingClientRect(); p.el.style.left = Math.max(30, Math.min(b.width - 30, x)) + 'px'; p.el.style.top = Math.max(34, Math.min(b.height - 30, y)) + 'px'; } }
  function drawSpots() {
    const n = Story[S.node]; spots = (n.spots || []).filter(p => !S.found[S.node + ':' + p.id]).map(p => ({ ...p, el: el('button', { className: 'spot', onclick() { look(p); }, onfocus() { aimAt(p); } }, el('i'), el('span', {}, p.label)) }));
    $('spots').replaceChildren(...spots.map(p => p.el)); placeSpots();
  }
  const aimAt = p => { const [x, y] = stage.toPx(p.x, p.y); stage.aim(x, y); near(); };
  const near = () => { const [x, y] = stage.aimed(); for (const p of spots) p.el.classList.toggle('near', Math.hypot(p.x - x, p.y - y) < 90); };
  function look(p) {
    if (busy || game) return; Sound.start(); aimAt(p); const was = S.node; if (Story[S.node].timer === undefined) push(p.label, true);
    const to = Core.search(S, p, Story); Sound.play('find'); save();
    if (to || S.node !== was) return render(); hud(); words(false); drawSpots(); act(); bag();
  }

  /* ---- timed choices ---- */
  function light(sec, end) {
    let left = sec, last = performance.now(); $('fuse').hidden = false; Sound.pulse(true);
    const id = setInterval(() => { const now = performance.now(); if (!document.hidden && !busy) left -= (now - last) / 1000; last = now; $('fuse').firstElementChild.style.width = Math.max(0, left / sec * 100) + '%'; if (left <= 0) { snuff(); end(); } }, 60);
    fuse = () => { clearInterval(id); $('fuse').hidden = true; Sound.pulse(false); };
  }
  function snuff() { if (fuse) { fuse(); fuse = null; } }

  function push(did, quiet) { mem.past.push({ s: copy(S), did, quiet }); if (mem.past.length > 80) mem.past.shift(); }
  function pick(c) {
    if (busy) return; Sound.start(); snuff(); push(c.t); Sound.play(c.cost > 10 ? 'step' : 'click');
    Core.choose(S, c, Story); render();
  }

  function act() {
    const n = Story[S.node], box = $('controls'); box.replaceChildren(); delete box.dataset.phase; options = [];
    if (n.end) return finale(n, box);
    if (n.game) {
      const g = n.game; if (g.type === 'keypad') return play(n);
      options = [{ t: 'Ready', go: () => play(n) }];
    } else options = n.choices(S).map(c => ({ ...c, miss: Core.missing(S, c), go: () => pick(c) }));
    if (n.name) { const i = el('input', { type: 'text', id: 'pet', maxLength: 18, value: S.rabbit, placeholder: 'Name the rabbit', autocomplete: 'off', 'aria-label': 'Name the rabbit' }); i.addEventListener('input', () => { S.rabbit = i.value.trim(); save(); }); box.append(i); }
    options.forEach((c, i) => box.append(el('button', { className: 'choice', disabled: !!(c.miss && c.miss.length), onclick: c.go }, el('kbd', {}, String(i + 1)), el('span', {}, c.t), c.miss && c.miss.length ? el('small', {}, 'Needs ' + c.miss.map(m => Core.ITEMS[m].name.toLowerCase()).join(' and ')) : c.cost ? el('small', {}, c.cost >= 60 ? `${Math.floor(c.cost / 60)} h${c.cost % 60 ? ` ${c.cost % 60} min` : ''}` : `${c.cost} min`) : null)));
  }

  function play(n) {
    if (game) return; Sound.start(); const g = n.game, box = $('controls'), here = S.node; if (g.type !== 'keypad') push(n.title);
    box.replaceChildren(); $('spots').replaceChildren(); spots = []; let ended = false;
    game = Games.start(g.type, g, { box, state: S, stage, relaxed: mem.relaxed, sound: k => Sound.play(k), refresh: hud,
      done(win) { if (ended || S.node !== here) return; ended = true; stop(); Core.enter(S, Core.doom(S) || (win ? g.win : g.lose), Story); render(); } });
    stage.game = game; if (game.help) box.prepend(el('p', {}, game.help)); bag(); options = [];
    let last = performance.now(); const mine = game;
    (function loop(now) { if (game !== mine) return; const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if (!busy && !document.hidden) game.tick(dt); requestAnimationFrame(loop); })(last);
    box.scrollIntoView({ block: 'nearest' }); (box.querySelector('.big') || box.querySelector('input,button')).focus({ preventScroll: true });
  }
  function stop() { if (game && game.stop) game.stop(); game = null; stage.game = null; }

  function gallery() {
    return el('ul', { className: 'ends' }, ...endings.map(k => { const n = Story[k], got = mem.ends[k]; return el('li', { className: got ? n.end : '' }, el('b', {}, got ? n.name : 'Not found yet'), n.hint); }));
  }
  const count = () => endings.filter(k => mem.ends[k]).length;
  function rewind(i) { const p = mem.past[i]; mem.past.length = i; S = copy(p.s); Sound.play('click'); render(); }
  function finale(n, box) {
    const lastReal = mem.past.length - 1, kind = { win: 'You survived', odd: 'You made it this far', death: 'Game over' }[n.end];
    $('story').prepend(el('p', { className: 'kind' }, `${kind}, ${Core.clock(S.time)}. Ending ${count()} of ${endings.length} found.`));
    options = [...(lastReal >= 0 ? [{ t: 'Go back one step', go: () => rewind(lastReal) }] : []), { t: 'Wake up in the forest again', go: begin }];
    options.forEach((c, i) => box.append(el('button', { className: 'choice', onclick: c.go }, el('kbd', {}, String(i + 1)), el('span', {}, c.t))));
    if (mem.past.length) box.append(el('h3', {}, 'Or go back to any moment'), el('ul', { className: 'trail' }, ...mem.past.map((p, i) => el('li', {}, el('button', { onclick: () => rewind(i) }, el('small', {}, Core.clock(p.s.time)), p.did))).reverse()));
    box.append(el('h3', {}, 'Endings'), gallery());
  }

  function render() {
    stop(); snuff(); const n = Story[S.node], g = $('game'); g.className = ''; if (n.end && !mem.ends[S.node]) mem.ends[S.node] = 1; open = null;
    stage.show(n.scene, S.time / Core.DAWN, { node: S.node, empty: n.empty, S: { rabbit: S.flags.rabbit }, seed: 0 }); tint(); hud(); words(); drawSpots(); act(); bag(); save(); near();
    Sound.wild = !n.end && !['house', 'bus', 'cache', 'tent', 'gate'].includes(n.scene);
    if (n.end === 'death') { stage.hit(34, true); Sound.play('death'); } else if (n.end) Sound.play('win'); else if (['woods', 'ambush', 'horde', 'smoke', 'chased'].includes(S.node)) { Sound.play('groan'); stage.shake = stage.calm ? 0 : 14; } else if (['ambushlost', 'bridgelost', 'cellarlost', 'ditchlost', 'smokerun'].includes(S.node)) { Sound.play('hit'); stage.hit(28, true); }
    if (n.timer && !mem.relaxed) light(n.timer.sec, () => { push('Ran out of time'); Core.enter(S, n.timer.to, Story); render(); });
  }

  function begin() { Sound.start(); S = Core.fresh(); mem.past = []; Core.enter(S, 'clearing', Story); render(); }
  function title() {
    stop(); snuff(); const saved = mem.run || S && !Story[S.node].end && S; save(); S = null; spots = []; $('spots').replaceChildren(); $('game').className = 'title'; Sound.wild = false;
    stage.show('title', 0, {}); tint(); hud(); $('bag').hidden = true;
    const box = $('controls'); delete box.dataset.phase;
    $('story').replaceChildren(el('h2', {}, 'Nine hours until the last truck leaves'), el('p', {}, 'You wake up in a forest with a flashlight, a hospital wristband and no idea how you got there. Search the dark, choose quickly, and try to be on that truck at six.'));
    options = [...(saved ? [{ t: `Carry on from ${Core.clock(saved.time)}`, go() { Sound.start(); S = saved; render(); } }] : []), { t: saved ? 'Start a new night' : 'Wake up', go: begin }];
    const calm = el('input', { type: 'checkbox', id: 'relaxed', checked: mem.relaxed }); calm.addEventListener('change', () => { mem.relaxed = calm.checked; store.save(); });
    box.replaceChildren(...options.map((c, i) => el('button', { className: 'choice', onclick: c.go }, el('kbd', {}, String(i + 1)), el('span', {}, c.t))), el('label', { className: 'opt' }, calm, 'Relaxed mode: no timers, gentler action'), el('h3', {}, `Endings found: ${count()} of ${endings.length}`), gallery());
    $('panel').scrollTop = 0;
  }

  /* ---- input ---- */
  const at = e => { const b = $('stage').getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  $('stage').addEventListener('pointermove', e => { const p = at(e); stage.aim(...p); if (game && game.move) game.move(...stage.toUnit(...p)); near(); });
  $('stage').addEventListener('pointerdown', e => { const p = at(e); stage.aim(...p); near(); if (game && game.down) { e.preventDefault(); game.down(...stage.toUnit(...p)); } });
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.type === 'text') return;
    if (game && game.key) { if (e.target.type === 'range') return; if (e.code === 'Space' && !/^(plain|)$/.test(e.target.className) || /^Arrow/.test(e.code) && game.type === 'shoot' || /\d$/.test(e.code)) { e.preventDefault(); if (!e.repeat) game.key(true, e.code); } return; }
    const c = options[+e.key - 1]; if (c && !e.repeat && !(c.miss && c.miss.length)) { e.preventDefault(); c.go(); }
  });
  addEventListener('keyup', e => { if (game && game.key && game.type !== 'keypad') { if (e.code === 'Space') e.preventDefault(); game.key(false, e.code); } });
  addEventListener('blur', () => { if (game && game.type === 'sneak') game.key(false, 'Space'); });
  const muted = () => { $('mute').textContent = mem.mute ? 'Sound off' : 'Sound on'; $('mute').setAttribute('aria-pressed', String(mem.mute)); Sound.mute(mem.mute); };
  $('mute').addEventListener('click', () => { mem.mute = !mem.mute; muted(); store.save(); }); $('menu').addEventListener('click', title);
  const holdMenu = new ResizeObserver(() => { if (S) placeSpots(); }); holdMenu.observe($('stage'));

  muted(); title();
  document.fonts?.ready.then(() => stage.repaint());
  const boot = d => { if (d && d.run && !S) { S = d.run; mem.past = d.past || []; render(); } };
  window.claude?.hot?.snapshot?.(() => ({ run: S && !Story[S.node].end ? S : null, past: mem.past }));
  if (window.claude?.hot?.ready) window.claude.hot.ready(boot);
  window.__game = { get S() { return S; }, set(node, patch = {}) { S = Object.assign(Core.fresh(), patch); Core.enter(S, node, Story); render(); }, get game() { return game; } };
}
