/* The game: walking, fighting, sneaking, talking, and moving through the story. */
{
  const $ = id => document.getElementById(id), { R, End } = Rooms, { view, cam, g, prop, person, box } = Draw;
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const k in props) k in e ? e[k] = props[k] : e.setAttribute(k, props[k]); e.append(...kids.filter(k => k != null)); return e; };
  const { FOLK, PAGES } = Week;
  const KEY = 'zombie-survival-3', copy = o => JSON.parse(JSON.stringify(o)), rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mem = { ends: {}, run: null, past: [], relaxed: false, mute: false }; try { Object.assign(mem, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* start clean */ }
  const store = () => { mem.run = S && !Story[S.node].end ? S : null; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* play on without saving */ } };
  const endings = Object.keys(Story).filter(k => Story[k].end), count = () => endings.filter(k => mem.ends[k]).length;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)');
  let S = null, L = null, mode = 'title', hold = {}, options = [], lines = null, panel = null, fuse = null, wipe = 0, stop = 0, slow = 0, bagOpen = false, menuAt = 0, last = 0, shown = {};

  /* ================================================================ icons and the bar along the top */
  const ITEM = ['bandage', 'can', 'water', 'antiviral', 'twinkie', 'shotgun', 'machete', 'oar', 'flare', 'band', 'notes', 'photo', 'letter', 'sash', 'pass', 'cap', 'sample'], UI = ['heart', 'empty', 'walk', 'walk2', 'truck', 'rabbit', 'scrap', 'wall', 'bomb', 'page', 'key', 'clock'];
  const icon = k => { const n = ITEM.indexOf(k), e = el('i', { className: 'ico' + (n < 0 ? ' ui' : ''), 'aria-hidden': 'true' }); e.style.setProperty('--n', n < 0 ? UI.indexOf(k) : n); return e; };
  const arms = () => ['fists', ...(Core.has(S, 'machete') ? ['machete'] : []), ...(Core.has(S, 'shotgun') ? ['shotgun'] : [])];
  let arm = 'fists', known = ['fists'];
  function hud() {
    $('hud').hidden = !S || mode === 'end' || mode === 'title'; if (!S) return; { const a = arms(), fresh = a.filter(k => !known.includes(k)); if (fresh.length) arm = fresh.at(-1); else if (!a.includes(arm)) arm = a.at(-1); known = a; }
    const camp = L && L.rule && (L.rule.day || L.rule.hub || L.rule.from === 'camp'), pals = L ? L.cast.filter(c => c.pal && c.n !== 'dana') : [];
    $('clock').textContent = camp ? `Day ${S.night}` : Core.clock(S.time); $('night').hidden = !!camp || pals.length > 1; $('camp').hidden = !camp; if (camp) $('camp').replaceChildren(...[['clock', `${S.hours} h`, 'Hours of daylight'], ['can', S.food, 'Food'], ['scrap', S.scrap, 'Scrap'], ['wall', `${S.wall}/3`, 'Wall'], ['truck', `${S.truck}/3`, 'Truck']].map(([k, t, l]) => el('span', { title: l, 'aria-label': `${l}: ${t}`, role: 'img' }, icon(k), String(t))));
    $('pals').hidden = !pals.length; $('pals').replaceChildren(...pals.map(c => el('span', {}, el('b', {}, FOLK[c.n].name.split(' ')[0]), ...[0, 1, 2].map(i => el('i', { className: S.pals[c.n] && i < S.pals[c.n].hp ? 'on' : '' })))));
    $('throw').hidden = !S.bombs || !!camp; $('throw').replaceChildren(icon('bomb'), String(S.bombs)); $('throw').setAttribute('aria-label', `Throw a fire bottle, ${S.bombs} left`); $('night').style.setProperty('--t', Math.min(1, S.time / Core.DAWN));
    $('hp').replaceChildren(...[0, 1, 2, 3, 4].map(i => icon(i < S.hp ? 'heart' : 'empty'))); $('hp').setAttribute('aria-label', `Health ${S.hp} of 5`);
    $('inf').parentElement.hidden = !S.bitten; $('inf').textContent = Math.round(S.inf) + '%'; const n = Math.round(S.noise); $('noise').parentElement.hidden = !n; $('noise').replaceChildren(...[0, 1, 2, 3, 4].map(i => el('i', { className: i < n ? 'on' : '' }))); $('noise').setAttribute('aria-label', `Noise ${n} of 5`);
    $('arm').replaceChildren(arm === 'fists' ? 'Fists' : icon(arm), arm === 'shotgun' ? String(S.shells) : ''); $('arm').setAttribute('aria-label', `Weapon: ${arm}. Switch`); $('arm').disabled = arms().length < 2;
  }
  const portrait = (who, cls = 'who') => { const e = el('div', { className: cls, 'aria-hidden': 'true' }), [w, , n] = ATLAS.people[who]; e.style.cssText = `background-image:url(art/${who}.png);background-size:${w * n * 4}px auto;background-position:-76px ${{ junie: -92 }[who] || -48}px`; return e; };
  let tab = 'Pockets';
  function people() {
    const met = ['player', ...(S.night > 1 || S.flags.gate ? ['dana', 'junie'] : []), ...['wade', 'priya', 'mort', 'kev'].filter(k => S.pals[k] || S.dead.includes(k) || k === 'wade' && S.flags.wade), ...(S.night > 1 ? ['theoh'] : []), ...(S.night > 2 ? ['finch'] : []), ...(S.flags.berned || S.flags.radio ? ['bern'] : [])];
    const how = k => S.dead.includes(k) ? 'Died this week' : k === 'theoh' ? { saved: 'Back, and hungry', gone: 'At rest' }[S.flags.theo] || 'Missing' : k === 'wade' && S.flags.wadeout ? 'Not here' : S.pals[k] ? `${S.pals[k].hp} of 3 health` : k === 'player' ? S.strikes ? `${S.strikes} of 2 wheelbarrow rides used` : 'No wheelbarrow rides so far' : '';
    return met.map(k => el('div', { className: 'folk' + (S.dead.includes(k) ? ' gone' : '') }, portrait(k), el('div', {}, el('h3', {}, FOLK[k].name), el('small', {}, FOLK[k].job + (how(k) ? '. ' + how(k) : '')), el('p', {}, FOLK[k].text))));
  }
  function bag() {
    const b = $('bag'); b.hidden = !bagOpen; if (!bagOpen) return; let pick = b.dataset.pick; if (!S.inv.includes(pick)) pick = S.inv[0]; const it = Core.ITEMS[pick], shut = () => { bagOpen = false; bag(); };
    const tabs = el('div', { className: 'tabs' }, ...['Pockets', 'People', 'Papers'].map(t => el('button', { className: 'choice', 'aria-pressed': String(t === tab), onclick() { tab = t; Sound.play('click'); bag(); } }, t + (t === 'Papers' ? ` ${S.pages.length}/8` : ''))));
    const row = () => el('div', { className: 'grid' }, ...S.inv.map(i => el('button', { className: 'item', 'aria-label': Core.ITEMS[i].name, 'aria-pressed': String(i === pick), onclick() { b.dataset.pick = i; Sound.play('click'); bag(); } }, icon(i), Core.many(S, i) > 1 ? el('b', {}, '×' + Core.many(S, i)) : null)));
    const body = tab === 'People' ? people() : tab === 'Papers' ? S.pages.length ? [...S.pages.map(k => el('div', { className: 'paper' }, icon('page'), el('div', {}, el('h3', {}, PAGES[k][0]), el('p', {}, PAGES[k][1])))), ...(S.flags.truth ? [el('p', { className: 'aha' }, 'You were the control group. You got a snack cake a day, and nothing has ever managed to rot a snack cake. It was the Twinkies.')] : [])] : [el('p', {}, 'Nothing yet. Somebody, somewhere, wrote down whose fault this was. People always do.')]
      : [el('p', {}, S.inv.length ? 'What you’re carrying.' : 'Lint.'), row(), ...(it ? [el('h3', {}, it.name + (pick === 'shotgun' ? `, ${S.shells} shells` : '')), el('p', {}, typeof it.text === 'function' ? it.text(S) : it.text)] : []), ...(it && it.use ? [el('button', { className: 'choice', onclick() { Core.use(S, pick, Story); const l = S.log.at(-1); shut(); Sound.play('find'); hud(); store(); const was = L.rule.hub; say([l.text], was ? () => ready() : null); } }, it.use)] : [])];
    b.replaceChildren(tabs, ...body, el('button', { className: 'choice', onclick: shut }, 'Close')); (b.querySelector('[aria-pressed=true]') || b.querySelector('button')).focus({ preventScroll: true });
  }
  /* Messages wait their turn, stay up long enough to read, and pause while someone is talking. 'minor' ones are dropped when another is up. */
  let note = null, queue = []; const calm_ = () => mode === 'free' || mode === 'busy';
  function toast(t, ms = 2600, kind) {
    const n = { t, kind, left: Math.max(ms, 1300 + t.length * 60) / 1000, min: (700 + t.length * 38) / 1000 }; if (note && note.t === t) { note.left = n.left; return; }
    if (note && note.min > 0) { if (kind !== 'minor' && queue.length < 3 && !queue.some(q => q.t === t)) queue.push(n); return; } note = n; $('toast').textContent = t; $('toast').hidden = !calm_();
  }
  function notes(dt) { const e = $('toast'); if (!note) { e.hidden = true; return; } const show = calm_() && !bagOpen; e.hidden = !show; if (!show) return; note.left -= dt; note.min -= dt; if (note.left <= 0 || note.min <= 0 && queue.length) { note = null; const q = queue.shift(); if (q) { note = q; e.textContent = q.t; } else e.hidden = true; } }
  const hush = () => { queue = queue.filter(q => q.kind === 'keep'); if (note && note.kind !== 'keep') note = null; };

  /* ================================================================ talking */
  const voice = t => { const m = /^@(\w+) /.exec(t); return m ? { who: m[1], t: t.slice(m[0].length) } : { t }; }, upper = t => t[0].toUpperCase() + t.slice(1), plain = t => upper(voice(t).t);
  /* Shows pages one at a time, then calls next. A page is text, or {t, title, got}. */
  function say(pages, next) { lines = { pages: pages.map(p => { const o = typeof p === 'string' ? { t: p } : { ...p }, v = voice(o.t); return { ...o, t: upper(v.t), who: v.who }; }), i: 0, n: 0, next, at: performance.now() }; mode = 'talk'; hold = {}; $('talk').hidden = false; $('menu').replaceChildren(); options = []; tip(null); verbs(); page(); }
  function page() {
    const p = lines.pages[lines.i], who = p.who, f = $('face'); lines.n = 0; f.hidden = !who && !p.icon; f.className = who ? 'who' : 'got'; f.style.cssText = who ? portrait(who).style.cssText : '';
    f.replaceChildren(...(p.icon ? [icon(p.icon)] : [])); $('name').textContent = p.title || (who ? FOLK[who].name : ''); $('name').hidden = !$('name').textContent;
    $('text').replaceChildren(el('span', { className: 'on' }), el('span', { className: 'off' }, p.t)); lines.full = p.t; $('talk').scrollTop = 0; roomy(); $('more').hidden = false; lines.at = performance.now();
  }
  function type(dt) { if (!lines || lines.n >= lines.full.length) return; lines.n = still.matches ? 1e9 : lines.n + dt * 62; const k = Math.floor(lines.n); $('text').firstChild.textContent = lines.full.slice(0, k); $('text').lastChild.textContent = lines.full.slice(k); }
  function advance() {
    if (!lines || performance.now() - lines.at < 90) return; if (lines.n < lines.full.length) { lines.n = lines.full.length; $('text').firstChild.textContent = lines.full; $('text').lastChild.textContent = ''; return; }
    if (lines.waiting) return; Sound.play('click'); if (++lines.i < lines.pages.length) return page(); const f = lines.next; lines = null; $('talk').hidden = true; mode = 'free'; if (f) f(); else ready();
  }
  /* If a box won't fit, tighten it. If it still won't, say there's more. */
  function roomy() { const t = $('talk'), big = () => t.scrollHeight > t.clientHeight + 3; t.classList.remove('tight', 'long'); if (big()) t.classList.add('tight'); if (big()) t.classList.add('long'); }
  $('talk').addEventListener('scroll', () => { const t = $('talk'); if (t.scrollTop + t.clientHeight > t.scrollHeight - 30) t.classList.remove('long'); });
  addEventListener('resize', () => requestAnimationFrame(roomy));
  /* Leaves the last page up with a list under it. */
  function ask(list, sec, end) {
    options = list; menuAt = performance.now(); mode = 'menu'; $('talk').hidden = false; $('more').hidden = true; tip(null); verbs();
    const name = Story[S.node].name && !Story[S.node].end ? el('input', { type: 'text', id: 'pet', maxLength: 18, value: S.rabbit, placeholder: 'Name the rabbit', autocomplete: 'off', 'aria-label': 'Name the rabbit', oninput() { S.rabbit = this.value.trim(); store(); } }) : null;
    $('menu').replaceChildren(...(name ? [name] : []), ...list.map((c, i) => { const no = c.need && Core.missing(S, c); return el('button', { className: 'choice', disabled: !!(no && no.length || c.cant), onclick() { if (performance.now() - menuAt > 220) chosen(c); } }, el('kbd', {}, String(i + 1)), el('span', {}, c.t), c.cant || c.note ? el('small', {}, c.cant || c.note) : no && no.length ? el('small', {}, 'Needs ' + no.map(m => Core.ITEMS[m].name.toLowerCase()).join(' and ')) : c.cost >= 30 ? el('small', {}, c.cost >= 60 ? `${Math.floor(c.cost / 60)} h${c.cost % 60 ? ` ${c.cost % 60} min` : ''}` : `${c.cost} min`) : null); }));
    if (!touch.matches || name) (name || $('menu').querySelector('button:not(:disabled)')).focus({ preventScroll: true }); $('talk').scrollTop = 0; roomy(); if (sec && !mem.relaxed) { fuse = { left: sec, sec, end }; Sound.pulse(true); }
  }
  const snuff = () => { if (fuse) Sound.pulse(false); fuse = null; $('fuse').hidden = true; };
  function chosen(c) { snuff(); $('talk').hidden = true; $('menu').replaceChildren(); options = []; Sound.play('click'); if (c.go) c.go(); else take(c); }

  /* ================================================================ moving through the story */
  const choices = () => { const n = Story[S.node]; return n.choices ? n.choices(S) : []; }, find = re => choices().find(c => re.test(c.t));
  function push(did) { mem.past.push({ s: copy(S), did }); if (mem.past.length > 80) mem.past.shift(); }
  function take(c) {
    if (!c) return false; if (c.cant) { toast(c.cant + '.'); Sound.play('empty'); return false; } if (L && L.cast.some(q => q.pal && q.down && !q.lost) && !/^(Say|Talk)/.test(c.t)) { toast('You can’t leave them there. Help them up.'); return false; } const no = Core.missing(S, c); if (no.length) { toast(`You need ${no.map(i => ({ oar: 'an oar', shotgun: 'a gun', machete: 'a blade' })[i] || Core.ITEMS[i].name.toLowerCase()).join(' and ')} for that.`); Sound.play('empty'); return false; }
    const was = S.node; push(c.t); if (c.cost >= 20) Sound.play('step'); Core.choose(S, c, Story); arrive(was); return true;
  }
  function outcome(to, did) { const was = S.node; if (did) push(did); Core.enter(S, Core.doom(S) || to, Story); arrive(was); }
  const tod = () => { const t = S.time, r = R[S.node]; return (r && (r.day || r.from && R[r.from] && R[r.from].day)) ? 'day' : t < 75 ? 'dusk' : t < 465 ? 'night' : 'dawn'; };

  /* Everything that walks at you. v is speed, low ones hide in the grass, armor stops hits from the front,
     charge and scream are what the bosses do. */
  const plainZ = k => ({ art: 'zombie' + k, hp: 3, v: [23, 35], leap: k & 1 });
  const KIND = { 0: plainZ(0), 1: plainZ(1), 2: plainZ(2), 3: plainZ(3), brute: { hp: 4, v: [21, 21], big: 66 }, crawler: { hp: 2, v: [17, 24], low: 1 }, crawler2: { hp: 2, v: [17, 24], low: 1 }, screamer: { hp: 3, v: [13, 17], scream: 1 }, cop: { hp: 4, v: [18, 24], armor: 1 }, mortz: { hp: 9, v: [26, 28], leap: 1 }, wadez: { hp: 6, v: [14, 15] },
    scout: { hp: 40, v: [26, 26], big: 68, boss: 1, charge: 1, calls: 1 }, chief: { hp: 32, v: [24, 24], big: 68, boss: 1, armor: 1, charge: 1, calls: 1 }, bell: { hp: 40, calls: 1, v: [20, 20], big: 68, boss: 1, scream: 1 }, theo: { hp: 46, v: [27, 27], big: 74, boss: 1, charge: 1 } };
  const GUARD = { wade: { gun: 1, far: 125, cd: 1.7, dmg: 1 }, priya: { far: 30, cd: .95, dmg: 2 }, kev: { far: 26, cd: .6, dmg: 1 }, mort: { far: 27, cd: 1.6, dmg: 1 }, dana: { far: 27, cd: 1.2, dmg: 1, safe: 1 } };
  const BARK = {
    wade: { fight: ['Sorry.', 'Sorry, ma’am.', 'That one was a dentist.', 'I expected this.'], hurt: ['Ow. Noted.', 'That’s annoying.'], down: 'I’ll just lie here, then.', up: 'I’d made my peace with it. Never mind.' },
    priya: { fight: ['Ninety percent dead!', 'Hold STILL!', 'And stay down!', 'Mirror, signal, WRENCH!'], hurt: ['Excuse me?!', 'Ten percent hurt!'], down: 'I’m fine! I’m not fine!', up: 'Nobody saw that.' },
    kev: { fight: ['Sorry, mate!', 'Did you SEE that?', 'Is this legal?', 'Got one!'], hurt: ['Rude!', 'Not the face!'], down: 'Boss? Bit of a situation.', up: 'You’re still my best friend.' },
    mort: { fight: ['Objection.', 'Do excuse me.', 'Without prejudice!'], hurt: ['I shall be writing to someone.'], down: 'My papers are in order.', up: 'Most irregular. Thank you.' },
    dana: { fight: ['Next!', 'Form a LINE.', 'You’re not on the list.'], hurt: ['I’m writing that down.'], down: '', up: '' },
  };
  const val = (f, d) => typeof f === 'function' ? f(S) : f || d, thingsOf = r => Rooms.things(r, S).map(t => ({ ...t }));
  function build(id, was) {
    const r = R[id], a0 = val(r.at, 60), at = typeof a0 === 'object' ? a0[was] ?? a0._ : a0;
    L = { id, r, w: r.w, t: 0, props: val(r.props, []), lights: r.lights || [], cast: [], zs: [], bits: [], things: [], bombs: [], fires: [], sparks: [], drops: [], ghosts: [], combo: 0, comboT: 0, vest: S.vest, pl: { x: at, dir: r.left && !r.right || at > r.w * .6 ? -1 : 1, vx: 0, t: 0, hurt: 0, act: null, cd: 0, crouch: false, hits: 0, shine: 0, walk: 0, down: 0 }, battery: 1, kills: 0 };
    for (const [k, x] of val(r.foes, [])) foe(k, x, r.doze); for (const [n, x, d] of val(r.cast, [])) L.cast.push({ n, x, dir: d, t: rnd(0, 9) });
    if (r.wade) L.cast.push({ n: 'wade', x: r.wade, dir: 1, t: 0, roam: r.wade }); for (const [k, x] of r.watch || []) typeof k === 'string' ? L.cast.push({ n: k, x, dir: 1, t: 0, watch: 1 }) : L.zs.push({ k, x, dir: Math.random() < .5 ? 1 : -1, hp: 3, st: 'sleep', t: rnd(0, 9), v: 0 });
    /* whoever came with you, or everyone on the last night */
    if (S.night > 1 && !r.sneak && !r.dream && !r.panel) for (const k of r.allies ? ['wade', 'priya', 'kev', 'mort', 'dana'] : r.set === 'camp' ? [] : [S.buddy]) if ((S.pals[k] || k === 'dana') && !L.cast.some(c => c.n === k)) L.cast.push({ n: k, x: clamp(at + (r.allies ? -30 - L.cast.length * 26 : -26 * L.pl.dir), 16, r.w - 16), dir: L.pl.dir, t: rnd(0, 9), pal: 1, cd: rnd(.4, 1.4), hurt: 0 });
    if (r.wall) L.wall = { x: r.wall, hp: S.wall * 7, max: S.wall * 7, k: S.wall - 1, hit: 0 };
    cam.x = clamp(L.pl.x - view.w / 2, 0, Math.max(0, L.w - view.w));
  }
  function foe(k, x, doze) { const K = KIND[k]; L.zs.push({ k, x, dir: x > L.pl.x ? -1 : 1, hp: K.hp, max: K.hp, st: doze ? 'doze' : 'walk', t: rnd(0, 9), v: rnd(...K.v) * (L.r.slow ? .8 : 1), cd: 0, act: rnd(1, 2.5), stun: 0 }); }
  function bark(c, kind) { const b = BARK[c.n] && BARK[c.n][kind], t = Array.isArray(b) ? b[Math.floor(Math.random() * b.length)] : b; if (!t) return; L.bark = { c, l: 2.2 }; $('bark').textContent = t; }
  function arrive(was) {
    const n = Story[S.node]; snuff(); hush(); lines = null; panel = null; bagOpen = false; $('bag').hidden = true; $('talk').hidden = true; $('over').hidden = true; tip(null); $('verbs').replaceChildren(); $('panel').replaceChildren();
    if (n.end) return ending(n); const r = R[S.node], base = r.from || S.node, keep = L && (r.from || r.hub) && L.id === base; Draw.tod = tod();
    if (!keep) { build(base, was); wipe = 1; if (r.from) L.pl.hits = 0; }
    L.node = S.node; L.rule = r; L.pl.hits = r.live && keep ? L.pl.hits : 0; L.fought = false; L.menu = r.menu; if (keep && r.from && r.foes || r.gone) { L.zs = []; if (!r.gone) for (const [k, x] of val(r.foes, [])) foe(k, x); } if (keep && !r.hub) for (const c of L.cast) if (c.pal && c.down && !c.lost) helpUp(c, 1); L.fires = L.fires || []; if (r.hub) L.props = val(r.props, []);
    if (r.wall && keep || L.r.wall && r.live && keep) { L.wall = { x: L.r.wall, hp: S.wall * 7, max: S.wall * 7, k: S.wall - 1, hit: 0 }; L.pl.x = Math.min(L.pl.x, L.r.wall - 30); }
    L.things = r.talk || r.live || r.panel ? r.talk ? L.things.map(t => ({ ...t, off: 1 })) : L.things : thingsOf(r);
    if (!keep && r.from && !L.things.length) L.things = thingsOf(R[base]).map(t => ({ ...t, off: 1 }));
    if (r.waves && !(r.live && keep && L.wave)) L.wave = { left: r.waves.sec, next: r.waves.wait || .4, out: 0 }; else if (r.waves) L.wave.left = r.waves.sec; else L.wave = null; if (r.live) { L.zs.forEach(z => { if (z.st === 'doze') z.st = 'walk'; }); if (r.waves) L.kills = 0; }
    L.sneak = r.sneak ? { phase: 0, left: 1.8, heat: 0 } : null; L.spy = 0; if (r.climb) L.climb = { y: 0, side: 1, miss: 0, n: 0, hit: 0, limbs: Array.from({ length: 8 }, (_, i) => ({ y: 70 + i * 56, side: Math.random() < .5 ? 1 : -1 })) };
    if (r.meet) { let w = L.cast.find(c => c.n === 'wade'); if (!w) L.cast.push(w = { n: 'wade', t: 0 }); w.roam = 0; w.watch = 0; if (!keep || Math.abs(w.x - L.pl.x) > 70 || Math.abs(w.x - L.pl.x) < 26) w.x = clamp(L.pl.x + 38, 20, L.w - 12); w.dir = Math.sign(L.pl.x - w.x) || -1; L.pl.dir = -w.dir; w.down = r.down; }
    else if (keep && typeof r.cast === 'function' && r.talk) for (const [c, x, d] of r.cast(S)) if (!L.cast.some(q => q.n === c)) L.cast.push({ n: c, x, dir: d, t: 0 });
    if (r.lure !== undefined) { L.lure = r.lure; L.zs.forEach(z => { if (z.st === 'doze') z.st = 'walk'; }); if (S.node === 'bridgewade') L.cast.forEach(c => { if (c.n === 'wade') { c.go = -60; } }); }
    if (['woods', 'ambush', 'horde', 'smoke', 'chased'].includes(S.node)) { Sound.play('groan'); cam.shake = 3; } if (['ambushlost', 'bridgelost', 'cellarlost', 'ditchlost', 'smokerun', 'weir', 'shelter'].includes(S.node)) { Sound.play('hit'); cam.shake = 5; L.pl.hurt = .6; }
    if (S.node === 'bridgelost') L.pl.wet = 1; Sound.wild = !Draw.SET[L.r.set].wall && L.r.set !== 'camp'; hud(); store(); hold = {};
    L.pl.down = r.flat ? 2 : 0; const words = n.text(S), name = val(n.title, ''), memo = S.note; S.note = ''; if (memo) toast(memo, 5200);
    if (n.hub) { if (!memo && !shown[S.night]) { shown[S.night] = 1; toast(r.goal, 5200); } return ready(); } if (r.day) Sound.play('win'); if (r.climb) words.splice(0, 9, 'You climb by yourself. The dead branches won’t hold you.', 'Press left or right to swing round the trunk and miss them.');
        say([voice(words[0]).who ? { t: words[0] } : { t: words[0], title: name }, ...words.slice(1)], () => {
      if (r.panel) return Panels[n.game.type](n.game); if (r.talk) return prompt_(n); if (r.sneak) toast(r.sneak.tall ? 'Walk to the truck while she reads.' : 'Move while they look away. Freeze when they look.', 5000); else { if (!mem.taught && (r.live || L.zs.some(z => z.st === 'walk'))) { mem.taught = 1; toast(touch.matches ? 'Hit three times in a row to send one flying. Dodge when you see a red mark.' : 'Hit three times in a row to send one flying. Shift dodges: use it on the red marks.', 6000); } if (r.goal) toast(val(r.goal, ''), 5200); } ready();
    }); if (r.talk) lines.keep = 1;
  }
  /* A conversation: the list goes under its last line. */
  function prompt_(n) { $('talk').hidden = false; if (lines === null) { $('text').textContent = plain(n.text(S).at(-1)); } ask(choices(), n.timer && n.timer.sec, () => { push('Ran out of time'); outcome(n.timer.to); }); }
  function ready() { mode = 'free'; verbs(); hud(); }
  function verbs() { const r = L && L.rule; $('verbs').replaceChildren(...(mode === 'free' && r && r.verbs || []).map(find_ => find(find_)).filter(Boolean).map((c, i) => el('button', { className: 'choice', onclick(e) { e.currentTarget.blur(); take(c); } }, el('kbd', {}, String(i + 1)), c.t))); }
  function search(t, p) {
    push(p.label); const was = S.node, n = S.log.length, to = Core.search(S, p, Story); L.pl.act = null; if (to || S.node !== was) return arrive(was); Sound.play('find'); if (!t.keep) t.gone = 1; hud(); store();
    const l = S.log[n]; if (l) { const more = [...l.got.map(i => Core.ITEMS[i].name), ...(l.shells > 0 ? [`${l.shells} shells`] : []), ...(l.food > 0 ? [`${l.food} food`] : []), ...(l.scrap > 0 ? [`${l.scrap} scrap`] : []), ...(l.bombs > 0 ? [l.bombs > 1 ? `${l.bombs} fire bottles` : 'a fire bottle'] : []), ...(l.pages ? ['a page for your papers'] : [])]; say([{ t: l.text, icon: l.got[0] || (l.shells > 0 ? 'shotgun' : l.food > 0 ? 'can' : l.scrap > 0 ? 'scrap' : l.bombs > 0 ? 'bomb' : l.pages ? 'page' : null), title: more.length ? 'Found: ' + more.join(', ') : p.label }]); }
  }

  /* ================================================================ things you can use */
  const spotOf = t => (Story[S.node].spots || []).find(p => p.id === t.spot);
  function near() {
    if (!L || mode !== 'free' || L.rule.live || L.sneak || L.climb || L.pl.down) { if (!L || mode !== 'free' || !L.rule.live || L.pl.down) return null; } let best = null;
    const hurt = L.cast.find(c => c.pal && c.down && !c.lost && Math.abs(c.x - L.pl.x) < 26); if (hurt) return { x: hurt.x, y: 40, label: `Help ${FOLK[hurt.n].name.split(' ')[0]} up`, d: 0, go: () => helpUp(hurt, 1) }; if (L.rule.live) return null;
    for (const t of L.things) {
      if (t.off || t.gone) continue; let label, go; if (t.spot) { if (S.found[S.node + ':' + t.spot]) continue; const p = spotOf(t); label = p.label; go = () => search(t, p); }
      else if (t.menu) { label = t.label; go = () => { $('name').hidden = true; $('face').hidden = true; $('text').textContent = plain(Story[S.node].text(S).at(-1)); ask(choices()); }; } else { const c = find(t.pick); if (!c) continue; label = t.label && t.label.length ? t.label : c.t; go = () => take(c); }
      const d = Math.abs(t.x - L.pl.x); if (d < 27 && (!best || d < best.d - (t.pick ? 0 : 8))) best = { x: t.x, y: clamp((t.y || 0) + (t.art ? Draw.size(t.art)[1] : 34) + 8, 58, 80), label, go, d };
    }
    const w = L.menu && L.cast.find(c => c.roam); if (w && Math.abs(w.x - L.pl.x) < 74) best = { x: w.x, y: 62, label: 'Decide what to do', d: 0, go: () => { L.pl.dir = Math.sign(w.x - L.pl.x) || 1; $('name').hidden = true; $('text').textContent = 'He hasn’t noticed you yet. What do you do?'; ask(L.menu.map(find).filter(Boolean)); } };
    return best;
  }
  let top_ = 0; new ResizeObserver(() => { top_ = $('hud').offsetHeight; $('game').style.setProperty('--hud', top_ + 'px'); }).observe($('hud'));
  let tipNow = null; function tip(t) { const e = $('tip'); if (!t) { e.hidden = true; tipNow = null; return; } if (!tipNow || tipNow.label !== t.label) $('tipt').textContent = t.label; tipNow = t; e.hidden = false; const c = view.css, W = e.offsetWidth / 2 + 6; e.style.left = clamp((t.x - cam.x) * c, W, view.w * c - W) + 'px'; e.style.top = Math.max(top_ + e.offsetHeight + ($('toast').hidden ? 6 : $('toast').offsetHeight + 16), (view.gy - t.y) * c) + 'px'; }

  /* ================================================================ fighting */
  function hurtMe(z) {
    const p = L.pl, r = L.rule; if (p.hurt > 0 || p.down || p.roll > 0) return; p.hurt = 1.1; L.combo = 0; p.chain = 0; if (L.vest && !r.soft) { L.vest = 0; p.vx = z.dir * 120; cam.shake = 4; Sound.play('clang'); toast(S.night < 4 ? 'The vest takes it.' : 'It gets a mouthful of padding.'); return; } p.hits++; p.act = null; p.vx = z.dir * 150; cam.shake = 6; stop = .07; Sound.play('hit'); blood(p.x, 24, z.dir, 9);
    if (!r.soft) { Core.hurt(S, 1); if (r.bites) Core.bite(S, 8); if (!r.bites && !r.hits) toast('It scratched you.', 1600, 'minor'); } hud(); const n = Story[S.node], d = Core.doom(S);
    if (d || r.hits && p.hits >= r.hits) { p.down = .01; mode = 'busy'; const f = r.brawl && L.fought && find(r.attack); setTimeout(() => { if (L.pl !== p) return; if (d) outcome(n.game && d === 'down' ? n.game.lose : d, 'Went down fighting'); else if (f) take(f); else outcome(n.game ? n.game.lose : r.lose || n.timer.to, val(n.title, '')); }, 850); }
    else if (r.soft && r.hits) toast(r.hits - p.hits === 1 ? 'It nearly had you. You won’t get away with that again.' : 'Too close.');
  }
  function blood(x, y, dir, n) { for (let i = 0; i < n; i++) L.bits.push({ x, y: y + rnd(-6, 6), vx: dir * rnd(10, 90) + rnd(-20, 20), vy: rnd(20, 100), c: Math.random() < .6 ? '#8e2130' : '#c23a3a', s: Math.random() < .3 ? 2 : 1, l: 9 }); }
  const gone = z => z.st === 'dead' || z.st === 'fall' || z.st === 'fly' && z.hp <= 0, open_ = z => z.stun || z.st === 'tired' || z.st === 'down';
  /* What Robin would write on the form. */
  const CLOSED = ['Claim closed.', 'Total loss.', 'Written off.', 'Not covered.', 'Wear and tear.', 'Pre-existing condition.', 'Beyond repair.', 'Sent to a colleague.', 'No further action.'], RANK = [[24, 'Act of God'], [16, 'Write-off'], [10, 'Structural damage'], [5, 'Water damage'], [3, 'Minor damage']];
  let popAt = -9; function pop(x, y, t, big) { if (!big && L.t - popAt < .45 && L.t >= popAt) return; popAt = L.t; const e = el('b', { className: 'pop' + (big ? ' big' : ''), 'aria-hidden': 'true' }, t); $('pops').append(e); const W = e.offsetWidth / 2 + 6; e.style.left = clamp((x - cam.x) * view.css, W, Math.max(W, view.w * view.css - W)) + 'px'; e.style.top = (view.gy - y) * view.css + 'px'; e.onanimationend = () => e.remove(); while ($('pops').children.length > 5) $('pops').firstChild.remove(); }
  const fill = n => { const was = S.claim; S.claim = Math.min(1, (S.claim || 0) + n); if (was < 1 && S.claim === 1) { Sound.play('find'); toast(touch.matches ? 'Stamp’s ready. Press DENIED.' : 'Stamp’s ready. Press R.', 2600, 'minor'); } };
  function score(z, dead) {
    L.combo++; L.comboT = 2.4; fill(.022 + (dead ? .05 : 0)); if (dead) pop(z.x, (KIND[z.k].big || 50) + 6, CLOSED[Math.floor(Math.random() * CLOSED.length)]);
  }
  function drop(z) { if (Math.random() > (KIND[z.k].boss ? 1 : .13)) return; const k = S.hp < 5 && (S.hp < 3 || Math.random() < .6) ? 'heart' : Core.has(S, 'shotgun') && S.shells < 12 ? 'shells' : ''; if (k) L.drops.push({ x: z.x, y: 20, vy: 90, k, l: 14 }); }
  function loot(dt) {
    const p = L.pl; for (const d of L.drops) { d.l -= dt; d.y = Math.max(0, d.y + d.vy * dt); d.vy -= 320 * dt; const a = p.x - d.x; if (Math.abs(a) < 44 && d.y < 6) d.x += Math.sign(a) * 90 * dt; if (Math.abs(a) < 9 && d.y < 24 && !p.down) { d.l = 0; Sound.play('find'); if (d.k === 'heart') Core.heal(S, 1); else S.shells += 2; pop(p.x, 60, d.k === 'heart' ? 'A plaster. Used once.' : 'Two shells.', 1); hud(); } }
    L.drops = L.drops.filter(d => d.l > 0);
  }
  /* The stamp. Everything on screen is refused. */
  function stamp() {
    const p = L && L.pl; if (mode !== 'free' || !L.rule || (S.claim || 0) < 1 || L.sneak || L.climb || p.down || L.rule.hub) return; const zs = L.zs.filter(z => !gone(z) && z.st !== 'doze' && z.st !== 'sleep' && Math.abs(z.x - cam.x - view.w / 2) < view.w / 2 + 20); if (!zs.length || L.menu) return void toast('Nobody here to refuse.', 1600, 'minor');
    S.claim = 0; stop = .34; cam.shake = 9; p.act = null; const e = $('stamp'); e.hidden = false; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); e.onanimationend = () => { e.hidden = true; }; Sound.play('stamp');
    for (const z of zs) { harm(z, KIND[z.k].boss ? 6 : 4, Math.sign(z.x - p.x) || 1, 120, 1, 1); if (KIND[z.k].boss && !gone(z)) { z.st = 'tired'; z.t = 0; } } L.fought = true;
  }
  /* A roll. Nothing can touch you in it, and doing it at the last moment slows everything down. */
  function dodge(dir) {
    const p = L && L.pl; if (mode !== 'free' || L.sneak || L.climb || p.down || p.rcd > 0 || p.hurt > .8) return; Sound.start(); dir = dir || (hold.left ? -1 : hold.right ? 1 : -p.dir); p.act = null; p.want = 0; p.roll = .3; p.rcd = .62; p.rdir = dir; p.vx = 0; Sound.play('swing');
    const near_ = L.zs.filter(z => (z.st === 'reach' && z.t > .12 || z.st === 'lunge' || z.st === 'charge') && Math.abs(z.x - p.x) < (z.st === 'charge' ? 74 : 46)); if (!near_.length) return; slow = .5; fill(.16); Sound.play('good'); pop(p.x, 62, 'Risk avoided.', 1); for (const z of near_) if (z.st === 'reach') { z.st = 'tired'; z.t = .3; }
  }
  function harm(z, dmg, dir, kick, hot, fly) {
    if (gone(z)) return; const K = KIND[z.k]; z.lastHit = L.t;
    if (K.armor && !hot && !open_(z) && dir === -z.dir) { if (dmg < 3) { Sound.play('clang'); z.kick = dir * 26; L.bits.push({ x: z.x - dir * 8, y: 34, vx: -dir * 60, vy: 70, c: '#ffe9a8', s: 1, l: .4 }); if (!L.told || L.t - L.told > 6) { L.told = L.t; toast('It bounces off the armor. Dazzle it, or let it miss first.'); } return; } dmg = 1; }
    if (z.st === 'down') dmg++; if (K.boss && !hot) dmg = open_(z) ? dmg + 1 : Math.max(1, dmg - 1); if (z.st === 'breath') { z.act = rnd(4, 6); toast('You cut her off mid-breath.'); }
    z.hp -= dmg; z.flash = .1; L.sparks.push({ x: z.x - dir * 5, y: K.low ? 9 : 30, l: .11, b: fly }); if (L.mine) score(z, z.hp <= 0); blood(z.x, K.low ? 8 : 28, dir, 6 + dmg * 3); stop = Math.max(stop, fly ? .09 : L.mine ? .045 : 0); Sound.play(fly ? 'thud' : 'good');
    if (z.hp <= 0) drop(z); if (fly && !K.big && !K.low) { if (z.hp <= 0) L.kills++; Object.assign(z, { st: 'fly', t: 0, y: 1, vx: dir * (120 + kick), vy: 105, kick: 0, dir: -dir, hits: [z] }); cam.shake = Math.max(cam.shake, 3); return; }
    if (!K.boss || z.st === 'breath') { z.kick = dir * kick; z.st = 'hurt'; z.t = 0; z.dir = -dir; } else z.kick = dir * kick * .15;
    if (z.hp <= 0) { z.st = 'fall'; z.t = 0; L.kills++; cam.shake = Math.max(cam.shake, K.boss ? 7 : 2); if (K.boss) { Sound.play('groan'); slow = .9; } }
    else if (K.boss && !z.called && z.hp <= z.max / 2) { z.called = 1; cam.shake = 5; Sound.play('groan'); if (K.calls) { foe(1, clamp(cam.x - 20, -30, L.w)); foe(2, Math.min(L.w + 30, cam.x + view.w + 20)); toast('It’s brought colleagues.'); } else toast('Now you’ve annoyed them.'); }
  }
  /* A fire bottle: a lob, a bang, and a patch of ground nobody dead can stand in. */
  function lob() { const p = L && L.pl; if (mode !== 'free' || !S.bombs || L.sneak || L.climb || L.rule.hub || p.down || p.cd > 0) return; Sound.start(); S.bombs--; p.act = { k: 'fists', t: .1, dud: 1 }; p.cd = .4; L.bombs.push({ x: p.x + p.dir * 10, y: 34, vx: p.dir * 150, vy: 90 }); Sound.play('swing'); hud(); }
  function blaze(dt) {
    for (const b of L.bombs) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 330 * dt; if (b.y < 4 || L.zs.some(z => !gone(z) && Math.abs(z.x - b.x) < 9 && b.y < 40)) { b.done = 1; L.fires.push({ x: b.x, l: 4, tick: 0 }); cam.shake = 5; Sound.play('blast'); for (const z of L.zs) if (Math.abs(z.x - b.x) < 36) harm(z, 3, Math.sign(z.x - b.x) || 1, 90, 1); L.zs.forEach(z => { if (z.st === 'doze') z.st = 'walk'; }); if (!L.rule.live) Core.loud(S, 1); const c = L.rule.attack && find(L.rule.attack); if (c && !L.rule.live && !L.menu && !Core.missing(S, c).length && L.zs.length) return void take(c); } }
    L.bombs = L.bombs.filter(b => !b.done); for (const q of L.fires) { q.l -= dt; q.tick -= dt; if (q.tick <= 0) { q.tick = .6; q.n = (q.n || 0) + 1; for (const z of L.zs) if (Math.abs(z.x - q.x) < 24 && !(KIND[z.k].boss && q.n % 3)) harm(z, 1, 0, 0, 1); } } L.fires = L.fires.filter(q => q.l > 0);
  }
  function helpUp(c, hp) { c.down = 0; if (S.pals[c.n]) S.pals[c.n].hp = Math.max(hp, S.pals[c.n].hp); c.hurt = 1; bark(c, 'up'); Sound.play('find'); hud(); store(); }
  function hurtPal(c, z) {
    if (c.hurt > 0 || c.down) return; c.hurt = 1.4; c.vx = z.dir * 90; blood(c.x, 24, z.dir, 6); Sound.play('hit'); const p = S.pals[c.n]; if (!p) return bark(c, 'hurt');
    if (--p.hp <= 0) { c.down = 1; c.bleed = mem.relaxed ? 30 : 15; bark(c, 'down'); toast(`${FOLK[c.n].name.split(' ')[0]} is down. Get to them.`, 4000); } else bark(c, 'hurt'); hud();
  }
  /* Your friends: keep near you, pick the closest one, do their thing. */
  function ally(c, dt, free) {
    const G = GUARD[c.n], p = L.pl; c.cd -= dt; c.hurt = Math.max(0, c.hurt - dt); if (c.vx) { c.x += c.vx * dt; c.vx *= Math.exp(-dt * 7); if (Math.abs(c.vx) < 4) c.vx = 0; } if (c.swing) c.swing = Math.max(0, c.swing - dt); c.walk = 0; if (c.lost || !free) return;
    if (c.down) { c.bleed -= dt; if (c.bleed <= 0) { c.lost = 1; Core.lose(S, c.n); Sound.play('death'); toast(`${FOLK[c.n].name} is dead.`, 5000, 'keep'); hud(); store(); } return; }
    let best = null, bd = 190; for (const z of L.zs) if (!gone(z) && z.st !== 'doze' && z.st !== 'sleep') { const d = Math.abs(z.x - c.x); if (d < bd && (!L.wall || !L.wall.hp || z.x < L.wall.x + 40 || G.gun)) { best = z; bd = d; } }
    let want = null; if (best) { c.dir = Math.sign(best.x - c.x) || 1; const f = G.far; if (bd <= f && c.cd <= 0) { c.cd = G.cd * rnd(.9, 1.25) * (L.rule.allies ? 1.7 : 1); c.swing = .22; if (G.gun) { Sound.play('pop'); c.muzzle = .06; } else Sound.play('swing'); const K = KIND[best.k]; if (!(K.low && G.gun)) harm(best, K.armor && !open_(best) ? (Math.random() < .5 ? 3 : 1) : G.dmg, c.dir, 60); if (Math.random() < .22) bark(c, 'fight'); } if (G.gun) { if (bd < 44) want = -c.dir; else if (bd > 118) want = c.dir; } else if (bd > f - 6) want = c.dir; }
    else if (Math.abs(p.x - c.x) > 36) { want = Math.sign(p.x - c.x); c.dir = want; }
    if (want && !c.swing) { c.x = clamp(c.x + want * (best ? 58 : 78) * dt, 6, L.w - 6); if (L.wall && L.wall.hp > 0) c.x = Math.min(c.x, L.wall.x - 12); c.walk = 1; } c.muzzle = Math.max(0, (c.muzzle || 0) - dt);
  }
  function swing() {
    const p = L.pl, r = L.rule; if (mode !== 'free' || L.sneak || L.climb || p.roll > 0 || p.hurt > .6) { if (p.roll > 0) p.want = .3; return; } if (p.act || p.cd > 0) { p.want = .3; return; } Sound.start();
    if (arm === 'shotgun') { if (!S.shells) { Sound.play('empty'); toast('Empty. Switch weapon or run.'); p.cd = .3; return; } if (r.shoot && !fire0(r.shoot)) return; if (L.menu && r.attack) return void take(find(r.attack)); }
    else if (L.menu && r.attack) { const w = L.cast.find(c => c.roam); if (w && Math.abs(w.x - p.x) < 74) return void take(find(r.attack)); }
    if (L.rule.hub) return; p.chain = arm === 'shotgun' ? 0 : p.chainT > 0 ? (p.chain + 1) % 3 : 0; p.act = { k: arm, t: 0, fin: p.chain === 2 }; if (hold.left || hold.right) p.dir = hold.left ? -1 : 1; if (arm !== 'shotgun') Sound.play('swing');
  }
  /* The first shot is itself a choice in some places. */
  function fire0(re) { const c = find(re); return !c || take(c); }
  function strike(k, fin) { L.mine = 1; strike_(k, fin); if (L) L.mine = 0; }
  function strike_(k, fin) {
    const p = L.pl, r = L.rule, live = L.zs.filter(z => !gone(z) && (!KIND[z.k].low || k !== 'shotgun' || p.crouch)), ahead = z => (z.x - p.x) * p.dir;
    if (k === 'shotgun') {
      S.shells--; hud(); Sound.play('shot'); cam.shake = 5; p.vx = -p.dir * 60; L.flash = .09; for (let i = 0; i < 7; i++) L.bits.push({ x: p.x + p.dir * 34, y: 27, vx: p.dir * rnd(200, 420), vy: rnd(-40, 60), c: '#ffe9a8', s: 1, l: .16 }); L.bits.push({ x: p.x, y: 28, vx: -p.dir * 40, vy: 90, c: '#d2332e', s: 2, l: 9 });
      if (!r.shoot && !r.live) Core.loud(S, 1); live.filter(z => ahead(z) > -4 && ahead(z) < 165).sort((a, b) => ahead(a) - ahead(b)).slice(0, 3).forEach((z, i) => harm(z, ahead(z) < 80 ? 3 - (i > 1) : 2, p.dir, 130, 0, ahead(z) < 80)); L.zs.forEach(z => { if (z.st === 'doze') z.st = 'walk'; }); { const c = !r.shoot && r.attack && !r.live && !L.menu && L.zs.some(z => z.st === 'hurt' || gone(z)) && find(r.attack); if (c && !Core.missing(S, c).length) take(c); } return;
    }
    const reach = (k === 'machete' ? 38 : 29) + (fin ? 7 : 0), got = live.filter(z => ahead(z) > -8 && ahead(z) < reach).sort((a, b) => ahead(a) - ahead(b)).slice(0, fin ? 4 : k === 'machete' ? 2 : 1); if (got.length) p.chainT = .75; if (!got.length) return; L.fought = true;
    got.forEach(z => harm(z, (k === 'machete' ? 2 : 1) + !!fin, p.dir, fin ? 70 : KIND[z.k].big ? 60 : 40, 0, fin)); L.zs.forEach(z => { if (z.st === 'doze') z.st = 'walk'; }); const c = r.attack && !r.brawl && !L.menu && find(r.attack); if (c && !Core.missing(S, c).length) take(c);
  }
  /* Who a zombie wants: you, unless a friend is plainly closer. */
  function prey(z) { const p = L.pl; let t = p, d = Math.abs(p.x - z.x); for (const c of L.cast) if (c.pal && !c.down && !c.lost && !GUARD[c.n].safe) { const e = Math.abs(c.x - z.x) + 12; if (e < d) { t = c; d = e; } } return t; }
  function foes(dt) {
    const p = L.pl, ease = mem.relaxed ? .65 : 1, W = L.wall;
    for (const z of L.zs) {
      const K = KIND[z.k]; z.t += dt; z.flash = Math.max(0, (z.flash || 0) - dt); z.stun = Math.max(0, z.stun - dt); if (z.kick) { z.x += z.kick * dt; z.kick *= Math.exp(-dt * 7); if (Math.abs(z.kick) < 4) z.kick = 0; }
      if (z.st === 'fall') { if (z.t > .28) { z.st = 'dead'; Sound.play('step'); } continue; } if (z.st === 'dead' || z.st === 'sleep') continue; if (z.st === 'hurt') { if (z.t > .34) z.st = 'walk'; continue; } if (z.st === 'doze') { if (L.rule.wake && p.x > L.rule.wake) { z.st = 'walk'; if (!L.woke) { L.woke = 1; Sound.play('groan'); } } continue; }
      if (z.st === 'fly') { /* a zombie is also a bowling ball */
        z.x += z.vx * dt; z.y += z.vy * dt; z.vy -= 400 * dt; if (z.x < 8 || z.x > L.w - 8) { z.x = clamp(z.x, 8, L.w - 8); z.vx *= -.4; } if (W && W.hp > 0 && z.x > W.x - 14 && z.x < W.x + 14) z.x = z.vx > 0 ? W.x - 14 : W.x + 14;
        for (const o of L.zs) if (!gone(o) && !z.hits.includes(o) && Math.abs(o.x - z.x) < 15 && z.y < 34) { z.hits.push(o); harm(o, 1, Math.sign(z.vx) || 1, 95, 1); fill(.05); pop(o.x, 60, 'Third-party damage.'); } if (z.y <= 0) { z.y = 0; Sound.play('step'); z.st = z.hp <= 0 ? 'dead' : 'down'; z.t = 0; } continue; }
      if (z.st === 'down') { if (z.t > .95) { z.st = 'walk'; z.t = 0; z.cd = .4; } continue; }
      if (z.stun) { z.y = 0; if (z.st === 'breath' || z.st === 'wind' || z.st === 'crouch' || z.st === 'lunge') { z.st = 'walk'; z.act = rnd(3, 5); } continue; } const q = L.lure !== undefined ? { x: L.lure } : prey(z), d = q.x - z.x, a = Math.abs(d); if (L.lure !== undefined) { if (a > 14 + z.v) { z.dir = Math.sign(d); z.x += z.dir * z.v * dt; } continue; } if (mode !== 'free') continue;
      const get = () => q === p ? hurtMe(z) : hurtPal(q, z), blocked = W && W.hp > 0 && z.x > W.x && q.x < W.x;
      if (z.st === 'tired') { if (z.t > (mem.relaxed ? 2.2 : 1.5)) { z.st = 'walk'; z.act = K.boss && z.called ? rnd(1.2, 2.4) : rnd(2.4, 4.5); } continue; }
      if (z.st === 'wind') { if (z.t > (mem.relaxed ? 1.2 : .8)) { z.st = 'charge'; z.t = 0; Sound.play('groan'); } continue; }
      if (z.st === 'charge') { z.x = clamp(z.x + z.dir * 205 * dt, 12, L.w - 12); if (Math.floor(z.t * 9) !== Math.floor((z.t - dt) * 9)) { Sound.play('tread'); cam.shake = 2; } if (Math.abs(z.x - p.x) < 20) hurtMe(z); for (const c of L.cast) if (c.pal && !c.down && Math.abs(z.x - c.x) < 18) hurtPal(c, z); if (z.t > .95 || z.x <= 14 || z.x >= L.w - 14) { z.st = 'tired'; z.t = 0; } continue; }
      if (z.st === 'crouch') { if (z.t > (mem.relaxed ? .7 : .42)) { z.st = 'lunge'; z.t = 0; Sound.play('swing'); } continue; }
      if (z.st === 'lunge') { z.x += z.dir * 165 * dt; z.y = Math.sin(Math.min(1, z.t / .36) * Math.PI) * 11; if (a < 17) get(); if (z.t > .36) { z.y = 0; z.st = 'tired'; z.t = .6; } continue; }
      if (z.st === 'breath') { if (z.t > (mem.relaxed ? 2.8 : 1.9)) { z.st = 'scream'; z.t = 0; cam.shake = 7; Sound.play('scream'); const n = L.zs.filter(o => !gone(o)).length; for (let i = 0; i < 2 && n + i < 7; i++) foe(Math.floor(Math.random() * 4), clamp(p.x + (i ? 1 : -1) * (view.w / 2 + 24), -30, L.w + 30)); } continue; }
      if (z.st === 'scream') { if (z.t > .7) { z.st = 'walk'; z.act = rnd(6, 9); } continue; }
      if (z.st === 'reach') { if (z.t > (mem.relaxed ? .75 : .42)) { z.st = 'bite'; z.t = 0; if (blocked) { W.hp = Math.max(0, W.hp - (K.big ? 2 : 1)); W.hit = .2; Sound.play('step'); if (!W.hp) { cam.shake = 7; Sound.play('blast'); toast('The wall’s down!', 3000); } continue; } z.x += z.dir * 5; if (a < (K.big ? 38 : 33) && Math.sign(d || z.dir) === z.dir) get(); else { Sound.play('swing'); if (K.armor) { z.st = 'tired'; z.t = .5; } } } continue; }
      if (z.st === 'bite') { if (z.t > .3) { z.st = 'walk'; z.cd = rnd(.5, 1); } continue; }
      z.cd -= dt; z.act -= dt; z.dir = Math.sign(d) || 1;
      if (K.charge && z.act <= 0 && a > 34 && a < 230) { z.st = 'wind'; z.t = 0; Sound.play('click'); continue; } if (K.scream && z.act <= 0 && a < 210) { z.st = 'breath'; z.t = 0; Sound.play('breath'); continue; }
      if (K.leap && z.act <= 0 && a > 40 && a < 74 && !blocked && !L.rule.soft) { z.st = 'crouch'; z.t = 0; z.act = rnd(3, 6); Sound.play('click'); continue; } if (blocked && z.x - W.x < 17) { if (z.cd <= 0) { z.st = 'reach'; z.t = 0; } continue; } if (K.scream && !K.boss && a < 80) { if (a < 27 && z.cd <= 0) { z.st = 'reach'; z.t = 0; } continue; }
      if (a < (K.big ? 32 : 27) && z.cd <= 0) { z.st = 'reach'; z.t = 0; if (Math.random() < .3) Sound.play('groan'); } else if (a > 20) { const crowd = L.zs.some(o => o !== z && !gone(o) && (o.x - z.x) * z.dir > 0 && Math.abs(o.x - z.x) < 11); z.x += z.dir * z.v * ease * (crowd ? .35 : 1) * dt; if (W && W.hp > 0 && blocked) z.x = Math.max(z.x, W.x + 13); }
    }
  }

  /* ================================================================ one step of the world */
  function step(dt) {
    L.t += dt; const p = L.pl, r = L.rule, free = mode === 'free', left = hold.left ? 1 : 0, right = hold.right ? 1 : 0; let mv = free && !p.down ? right - left : 0; p.t += dt; p.cd -= dt; p.hurt = Math.max(0, p.hurt - dt); p.rcd = Math.max(0, (p.rcd || 0) - dt); p.chainT = Math.max(0, (p.chainT || 0) - dt); p.want = Math.max(0, (p.want || 0) - dt); if (L.comboT > 0 && (L.comboT -= dt) <= 0) L.combo = 0; for (const f of [L.sparks, L.ghosts]) for (const q of f) q.l -= dt; L.sparks = L.sparks.filter(q => q.l > 0); L.ghosts = L.ghosts.filter(q => q.l > 0); if (p.down) p.down += dt; L.flash = Math.max(0, (L.flash || 0) - dt);
    for (const b of L.bits) { b.l -= dt; if (b.y > -7 || b.vy > 0) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 420 * dt; } else { b.vx = 0; } } L.bits = L.bits.filter(b => b.l > 0).slice(-160);
    if (L.wall) L.wall.hit = Math.max(0, L.wall.hit - dt); if (L.bark && (L.bark.l -= dt) <= 0) L.bark = null; if (L.climb) return free && climb(dt, mv); const sn = L.sneak; p.crouch = !!(sn && !sn.done && !r.sneak.tall && !r.sneak.hang) || free && !!hold.down;
    if (p.act) { const a = p.act, was = a.t; a.t += dt * (a.k === 'shotgun' ? 1 : a.fin ? 1.05 : 1.45); const hit = a.k === 'shotgun' ? .03 : .13; if (was < hit && a.t >= hit && !a.dud) strike(a.k, a.fin); if (L.pl !== p) return; if (p.act === a && a.t > (a.k === 'shotgun' ? .42 : .34)) { p.act = null; p.cd = a.k === 'shotgun' ? .3 : a.fin ? .16 : .02; } mv *= .25; }
    if (p.want > 0 && !p.act && p.cd <= 0 && !(p.roll > 0) && free) { p.want = 0; swing(); if (L.pl !== p) return; }
    if (p.roll > 0) { p.roll -= dt; mv = 0; p.x += p.rdir * 235 * dt; if (Math.floor(p.roll * 28) !== Math.floor((p.roll + dt) * 28)) L.ghosts.push({ x: p.x, d: p.dir, l: .16 }); }
    if (p.hurt > .8) mv = 0; if (Math.abs(p.vx) > 3) { p.x += p.vx * dt; p.vx *= Math.exp(-dt * 7); }
    if (mv) { p.dir = mv; p.x += mv * (sn ? 40 : p.crouch ? 34 : 80) * dt; const w = p.walk; p.walk += dt * (sn || p.crouch ? 5 : 11); if (Math.floor(w / 3) !== Math.floor(p.walk / 3) && !p.crouch) Sound.play('tread'); } else p.walk = 0;
    /* the flashlight's bright beam */
    p.shine = free && hold.light && L.battery > 0 && !sn; L.battery = clamp(L.battery + (p.shine ? -dt / 1.6 : dt / 4), 0, 1); if (!L.battery) hold.light = false;
    if (p.shine) for (const z of L.zs) { const a = (z.x - p.x) * p.dir; if (z.numb > L.t && !z.stun) continue; if (a > 0 && a < 130 && !gone(z) && z.st !== 'fly' && z.st !== 'down' && z.st !== 'sleep') { if (!z.stun) z.lit = 0; if (KIND[z.k].boss) { if (!z.stun) { z.stun = 1.2; z.numb = L.t + 5; } } else z.stun = Math.max(z.stun, 1.3); if (z.st !== 'hurt') z.st = 'walk'; z.lit = (z.lit || 0) + dt; if (z.lit > .55 && r.shine && free) return void take(find(r.shine)); } }
    foes(dt); if (free) { blaze(dt); if (L.pl === p) loot(dt); } if (L.pl !== p || mode === 'busy') return cameras(dt);
    for (const c of L.cast) { c.t += dt; if (c.pal) { ally(c, dt, free); continue; } if (c.go !== undefined) { c.dir = Math.sign(c.go - c.x); if (Math.abs(c.go - c.x) > 2) c.x += c.dir * 46 * dt; c.walk = 1; } else if (c.roam) { c.walk = Math.sin(c.t * .5) > -.4; c.dir = Math.sin(c.t * .23) > -.3 ? 1 : -1; if (c.walk && free) c.x = clamp(c.x + c.dir * 16 * dt, 330, 520); } else if (c.n === 'wade' && S.night === 1 && free && !c.watch && L.id !== 'collapse') { const d = p.x - c.x; c.walk = Math.abs(d) > 34; if (c.walk) { c.dir = Math.sign(d); c.x += c.dir * 72 * dt; } } else c.walk = 0; }
    if (free) {
      if (L.wave) { const w = L.wave, v = r.waves; w.next -= dt; if (r.live) w.left -= dt; if (w.next <= 0 && L.zs.filter(z => z.st !== 'dead').length < (v.max || 7)) { w.next = v.sec / v.n * (r.live ? .85 : 1.1); const both = v.both && w.out % 3 === 1, round = v.back && w.out % v.back === v.back - 1, side = round ? -1 : v.side || (both ? 1 : -1), kind = v.kinds ? v.kinds[w.out % v.kinds.length] : Math.floor(Math.random() * 4); w.out++; foe(kind, round ? -20 : v.side ? L.w + 20 : clamp(p.x + side * (view.w / 2 + 30), -40, L.w + 40)); const z = L.zs.at(-1); z.v *= v.v; if (r.dashleft) z.hp = z.max = 2; } if (L.kills >= v.n || r.live && w.left <= 0) return win(); }
      else if (!L.wave && L.zs.length && (Story[S.node].game || r.win) && !sn && L.zs.every(z => z.st === 'dead')) return win(); else if (S.node === 'ambush' && L.zs.filter(z => z.st !== 'dead').length < 2) foe(1, view.w + cam.x + 30);
      if (sn) sneaking(dt, sn, mv, r); else {
        if (r.crouch && hold.down && find(r.crouch)) { L.spy += dt; if (L.spy > .4) return void take(find(r.crouch)); } if (L.menu && L.t > 26 && !mem.relaxed) return outcome(Story[S.node].timer.to, 'Waited too long');
        const edge = p.x < 6 ? r.left : p.x > L.w - 6 ? r.right : null, c = edge && find(edge); if (p.x > L.w - 6 && r.dash || r.dashleft && p.x < 40) return win(); if (c && mv && take(c)) return; 
      }
    }
    if (L.pl === p) { p.x = clamp(p.x, 5, L.w - 5); if (L.wall && L.wall.hp > 0) p.x = Math.min(p.x, L.wall.x - 11); cameras(dt); }
  }
  const CHEER = ['Well. That happened.', 'Claim settled.', 'You did it. Nobody’s more surprised than you.', 'You’d call that a partial success.', 'Still here. Noted.'];
  const win = () => { const n = Story[S.node]; mode = 'busy'; const p = L.pl; if (L.wall && S.node === 'stand1' && L.wall.max && !L.wall.hp) S.wall = Math.max(0, S.wall - 1); toast(CHEER[Math.floor(Math.random() * CHEER.length)], 1500); setTimeout(() => { if (L.pl === p) outcome(n.game ? n.game.win : L.rule.win, val(n.title, '')); }, 1500); };
  function cameras(dt) { const span = L.w - view.w, want = span <= 0 ? span / 2 : clamp(L.pl.x + L.pl.dir * 22 - view.w / 2, 0, span); cam.x += (want - cam.x) * Math.min(1, dt * 5); if (span <= 0) cam.x = want; cam.shake = Math.max(0, cam.shake - dt * 14); }

  function sneaking(dt, s, mv, r) {
    const n = Story[S.node], human = n.game.human, p = L.pl; s.left -= dt * (s.phase === 1 && mem.relaxed ? .55 : 1);
    if (s.left <= 0) { s.phase = (s.phase + 1) % 3; s.left = s.phase === 0 ? rnd(1.3, 2.9) : s.phase === 1 ? .65 / n.game.speed : rnd(.9, 1.9); if (s.phase === 2 && !human) Sound.play('groan'); if (s.phase === 1) Sound.play('click'); }
    if (mv && s.phase === 2) { s.heat += dt * (mem.relaxed ? .9 : 1.7); cam.shake = 2; } else if (s.phase !== 2) s.heat = Math.max(0, s.heat - dt * .15); for (const c of L.cast) if (c.watch) c.dir = s.phase === 2 ? Math.sign(p.x - c.x) || -1 : c.away || 1;
    for (const z of L.zs) { z.st = 'sleep'; if (s.phase === 2) z.dir = Math.sign(p.x - z.x) || 1; }
    if (s.heat >= 1) { mode = 'busy'; p.hurt = 1; cam.shake = 6; Sound.play('hit'); setTimeout(() => { if (L.pl === p) outcome(n.game.lose, val(n.title, '')); }, 700); } else if (p.x >= r.sneak.goal) win();
  }
  function climb(dt, mv) {
    const c = L.climb, n = Story[S.node], p = L.pl; if (mv && mv !== c.side) { c.side = mv; Sound.play('tread'); } c.hit = Math.max(0, c.hit - dt); if (!c.hit) c.y += dt * (mem.relaxed ? 34 : 50 + c.y * .035); p.walk += dt * 6; cam.shake = Math.max(0, cam.shake - dt * 14);
    for (const l of c.limbs) if (!l.done && c.y > l.y - 34) { l.done = 1; if (l.side === c.side) { l.broke = .01; c.miss++; c.hit = .5; cam.shake = 6; Sound.play('hit'); if (c.miss >= 3) { mode = 'busy'; p.down = .01; setTimeout(() => { if (L.pl === p) outcome(n.game.lose, val(n.title, '')); }, 800); } else toast(3 - c.miss === 1 ? 'One more and you fall.' : 'It snaps under you.'); } else { c.n++; Sound.play('good'); } }
    if (mode === 'free' && c.y > c.limbs.at(-1).y + 20) win();
  }

  /* ================================================================ drawing */
  const Z = z => z.st === 'dead' || z.st === 'down' ? 8 : z.st === 'fly' ? 7 : z.st === 'crouch' ? 6 : z.st === 'lunge' ? 5 : z.st === 'fall' ? 7 : z.st === 'hurt' || z.stun || z.st === 'tired' ? 6 : z.st === 'wind' || z.st === 'breath' ? 4 : z.st === 'scream' ? 5 : z.st === 'charge' ? Math.floor(z.t * 14) % 4 : z.st === 'walk' && mode !== 'free' ? 9 + (Math.floor(z.t * 1.4) & 1) : z.st === 'reach' ? 4 : z.st === 'bite' ? 5 : z.st === 'doze' ? 9 + (Math.floor(z.t * 1.6) & 1) : z.st === 'sleep' ? L.sneak && L.sneak.phase === 2 && !Story[S.node].game.human ? 0 : 9 + (Math.floor(z.t * 1.4) & 1) : Math.floor(z.t * (z.v > 40 ? 9 : 5)) % 4;
  function me(p) { if (p.roll > 0) return 8; if (p.down) return p.down < .3 ? 17 : 18; if (p.hurt > .75) return 17; const a = p.act; if (a) return a.k === 'machete' ? a.t < .1 ? 12 : a.t < .2 ? 13 : 14 : a.k === 'shotgun' ? a.t < .16 ? 16 : 15 : a.t < .1 ? 10 : 11; if (p.crouch) return 8 + (Math.floor(p.walk) & 1); if (p.walk) return 2 + Math.floor(p.walk) % 6; if (arm === 'shotgun' && L.wave) return 15; const t = p.t % 3.4; return t > 3.25 ? 19 : Math.floor(p.t * 1.7) & 1; }
  const foot = (x, w) => box('rgba(12,6,20,.45)', x - w / 2, view.gy - 1, w, 2);
  function mark(x, y, k) { const c = k === 2 ? '#ff5a47' : '#ffd25e'; x = Math.round(x); box('#160f1c', x - 3, y - 1, 7, 13); box(c, x - 1, y + 1, 3, k === 2 ? 6 : 2); if (k === 2) box(c, x - 1, y + 8, 3, 2); else { box(c, x + 1, y + 1, 1, 4); box(c, x, y + 4, 1, 2); box(c, x, y + 8, 1, 2); } }
  function draw() {
    const G = view.gy; if (mode === 'title' || !L && !(S && Story[S.node].end)) return titleArt(); if (mode === 'end') return endArt(); const r = L.r, q = L.rule, p = L.pl, sh = still.matches ? 0 : cam.shake, kx = Math.round(rnd(-sh, sh) / 2), x0 = Math.round(cam.x) + kx, X = x => x - x0, set = Draw.SET[r.set];
    if (L.climb) return climbArt();
    const hang = q.sneak && q.sneak.hang ? 30 : 0, boat = r.set === 'boat'; Draw.back(r.set, boat ? L.t * 14 : x0, L.w); if (set.high) { prop('branch', X(200), G + 24); }
    for (const [n, x, y, front] of L.props) if (!front) prop(n, X(x), G + 2 - y, n === 'fire' || n === 'campfire' ? Math.floor(L.t * 8 + x) : n === 'truck' ? S.night > 1 && S.truck < 3 ? 0 : Math.floor(L.t * 9) : n === 'tank' ? Math.floor(L.t * 3 + x) : 0);
    for (const t of L.things) if (t.art && !t.gone) if (!t.front) prop(t.art, X(t.x), G + 2 - (t.y || 0), t.f !== undefined ? Math.max(0, Math.min(3, t.f)) : t.anim ? Math.floor(L.t * 7) % 3 : 0); if (r.set === 'river') prop('boat', X(262), G + 30 + Math.round(Math.sin(L.t * 1.6))); if (r.set === 'bridge') for (let x = 32; x < L.w; x += 64) prop('rail', X(x), G + 2);
    if (S.node === 'bridgetwinkie') prop('twinkie', X(230), G); if (boat) { const y = G + 4 + Math.round(Math.sin(L.t * 1.5)); [[0, 40], [2, 95], [1, 330], [3, 380]].forEach(([k, x], i) => { const u = ((x - L.t * 14 * (1 + i * .05)) % 460 + 460) % 460 - 30; person('zombie' + k, Math.floor(L.t * 4 + i) % 4, X(u), y + 24, u < 200 ? 1 : -1, 36); }); person('player', 0, X(200), y + 3, 1, 46); prop('boat', X(200), y + 12); }
    for (const z of L.zs) if (z.st === 'dead') person(KIND[z.k].art || z.k, 8, X(z.x), G + 1, z.dir);
    for (const b of L.bits) box(b.c, X(b.x), G - b.y - b.s, b.s, b.s);
    const mine = () => { if (boat) return; if (!hang && !p.down) foot(X(p.x), 18); const low = q.sneak && q.sneak.low && L.sneak && !L.sneak.done ? q.sneak.low : 0, blink = p.hurt > 0 && !p.down && Math.floor(p.t * 14) & 1; if (blink) return; const f = hang ? 10 + (Math.floor(p.walk / 2) & 1) * -10 + 0 : me(p); person('player', hang ? (Math.floor(p.walk / 2) & 1 ? 0 : 10) : f, X(p.x), G + hang + low, p.dir, low ? 54 - low : 0); if (S.flags.rabbit && !p.down && !p.crouch && !hang) { const [w] = ATLAS.people.rabbit; g.save(); g.translate(X(p.x), 0); g.scale(p.dir, 1); g.drawImage(pic('rabbit'), 5, 10, 14, 11, -8, G - 26 + (f === 1 ? 1 : 0), 14, 11); g.restore(); } };
    if (hang) mine(); for (const c of L.cast) { if (c.n !== 'rabbit' && !c.down) foot(X(c.x), 18); const n = ATLAS.people[c.n][2], idle = Math.floor(c.t * 1.5) & 1; if (c.hurt > .2 && !c.down && Math.floor(c.t * 14) & 1) continue; person(c.n, c.down ? 8 : c.n === 'rabbit' ? (c.t % 2 < .6 ? Math.floor(c.t * 8) % 4 : 0) : n === 1 ? 0 : c.swing ? 9 : c.walk && n === 10 ? 2 + Math.floor(c.t * 10) % 6 : idle, X(c.x), G, c.dir); if (c.muzzle) box('#fff8d8', X(c.x) + c.dir * 26 - 2, G - 27, 6, 4); if (c.down && !c.lost && c.bleed) { box('#160f1c', X(c.x) - 13, G - 24, 26, 5); box('#ff5a47', X(c.x) - 12, G - 23, 24 * Math.max(0, c.bleed / 15 > 1 ? 1 : c.bleed / 15), 3); } }
    for (const t of L.things) if (t.front && t.art) prop(t.art, X(t.x), G + 2); if (L.wall && L.wall.max && L.wall.hp > 0) { const w = L.wall; prop('barricade', X(w.x) + (w.hit ? Math.round(rnd(-1, 1)) : 0), G + 2, w.k); box('#160f1c', X(w.x) - 13, G - 64, 26, 5); box('#d8902e', X(w.x) - 12, G - 63, 24 * w.hp / w.max, 3); }
    for (const q of L.fires) for (const o of [-12, 0, 12]) prop('fire', X(q.x + o), G + 3, Math.floor(L.t * 9 + o)); for (const b of L.bombs) { box('#57c4ad', X(b.x) - 2, G - b.y - 3, 4, 6); box('#ffc85a', X(b.x) - 1, G - b.y - 5, 2, 2); }
    for (const z of [...L.zs].sort((a, b) => a.x - b.x)) if (z.st !== 'dead') { foot(X(z.x), 18); person(KIND[z.k].art || z.k, Z(z), X(z.x), G - Math.round(z.y || 0), z.dir); if (z.st === 'crouch') mark(X(z.x), G - 52, 2); else if (z.st === 'reach') mark(X(z.x) + z.dir * 4, G - (KIND[z.k].big || (KIND[z.k].low ? 28 : 54)), 2); else if (z.st === 'wind' || z.st === 'breath') { mark(X(z.x), G - (KIND[z.k].big || 58) - 4, 2); if (z.st === 'breath') for (let i = 0; i < 6; i++) { const u = 1 - (L.t * 1.6 + i / 6) % 1; box('#dfe8ec', X(z.x) + z.dir * (10 + u * 34), G - 34 + Math.sin(i * 2.1) * 14 * u, 2, 1); } } else if (z.st === 'tired') for (let i = 0; i < 3; i++) box('#ffe9a8', X(z.x) + Math.cos(L.t * 6 + i * 2.1) * 9, G - (KIND[z.k].big || 52) + Math.sin(L.t * 6 + i * 2.1) * 2, 2, 2); if (z.flash > .03) Draw.flash(KIND[z.k].art || z.k, Z(z), X(z.x), G - Math.round(z.y || 0), z.dir); }
    for (const q of L.ghosts) { g.globalAlpha = Math.min(.5, q.l * 3); person('player', 8, X(q.x), G, q.d); } g.globalAlpha = 1;
    for (const d of L.drops) if (d.l > 3 || Math.floor(d.l * 6) & 1) { const x = X(d.x), y = G - d.y - 9 + Math.round(Math.sin(L.t * 5) * 1); if (d.k === 'heart') { box('#160f1c', x - 5, y - 1, 11, 9); box('#ff5a47', x - 4, y, 4, 4); box('#ff5a47', x + 1, y, 4, 4); box('#ff5a47', x - 4, y + 2, 9, 2); box('#ff5a47', x - 2, y + 4, 5, 2); box('#ff5a47', x, y + 6, 1, 1); box('#fff8d8', x - 3, y + 1, 1, 1); } else for (const o of [-4, 1]) { box('#160f1c', x + o - 1, y - 1, 6, 10); box('#d2332e', x + o, y, 4, 6); box('#ffc85a', x + o, y + 6, 4, 2); } }
    if (!hang) mine(); if (p.act && p.act.k !== 'shotgun' && p.act.t > .1 && p.act.t < .21) { const m = p.act.k === 'machete', R_ = (m ? 32 : 22) + (p.act.fin ? 7 : 0), up = p.act.fin ? 1 : (p.chain & 1 ? -1 : 1); for (let i = 0; i < 12; i++) { const u = (i / 11 - .5) * 1.7 * up, w = i > 7 ? 3 : i > 3 ? 2 : 1; box(p.act.fin ? '#ffd25e' : '#fff8d8', X(p.x) + p.dir * Math.cos(u) * R_, G - 26 + Math.sin(u) * R_, w, w); } }
    for (const q of L.sparks) { const x = X(q.x), y = G - q.y, n = q.b ? 7 : 5; box('#fff8d8', x - n, y - 1, n * 2, 2); box('#fff8d8', x - 1, y - n, 2, n * 2); for (const o of [-1, 1]) for (const v of [-1, 1]) box(q.b ? '#ffd25e' : '#fff8d8', x + o * n * .6, y + v * n * .6, 2, 2); }
    if (L.flash) { const d = p.dir, x = X(p.x) + d * 33; box('#fff8d8', x - 3 + d * 3, G - 31, 9, 5); box('#ffc85a', x + d * 9 - 4, G - 32, 8, 7); box('#fff8d8', x + d * 14 - 3, G - 30, 6, 3); }
    for (const [n, x, y, front] of L.props) if (front) prop(n, X(x), G + 2 - y);
    if (tail.length) for (const f of tail) { const x = ((f.x + Math.sin(L.t * f.s + f.p) * 14 - x0) % (view.w + 20) + view.w + 20) % (view.w + 20) - 10; if (!set.wall && Math.sin(L.t * 1.3 + f.p) > .1 && Draw.tod !== 'dawn') box('#d9e87a', x, G - f.y + Math.sin(L.t * f.s * 1.4) * 5, 1, 1); }
    /* light */
    const lv = q.dim ? .55 : r.dream ? .3 : set.dark ?? Draw.LEVEL[Draw.tod], ls = L.lights.filter(l => l[0] - x0 > -130 && l[0] - x0 < view.w + 130).map(([x, y, rad, c]) => [X(x), G - y, rad + (c === '#ff9a4a' ? Math.round(Math.sin(L.t * 9) * 2) * 2 : 0), c]); ls.push([X(p.x), G - 22 + hang, 34]); for (const q of L.fires) ls.push([X(q.x), G - 12, 80, '#ff9a4a']); for (const c of L.cast) if (c.n === 'wade' && !c.pal) ls.push([X(c.x), G - 14, 46, '#ffc85a']); if (L.flash) ls.push([X(p.x) + p.dir * 40, G - 28, 110, '#ffe0a0']);
    if (p.down || boat || hang || q.day || r.day || r.dream || q.sneak && !q.sneak.tall) Draw.lights(lv, r.dream ? '#4a2a7a' : set.wall ? '#07050f' : Draw.SHADE[Draw.tod], ls); else Draw.lights(lv, r.dream ? '#4a2a7a' : set.wall ? '#07050f' : Draw.SHADE[Draw.tod], ls, { x: X(p.x) + p.dir * 16, y: G - (p.crouch ? 18 : 24), dir: p.dir, big: p.shine && Math.floor(L.t * 20) % 6 !== 0 });
    /* signs drawn over the dark */
    if (L.sneak) { const s = L.sneak, human = Story[S.node].game.human; if (s.phase) for (const c of human ? L.cast.filter(c => c.watch) : L.zs) if (s.phase === 2 || human || Math.floor(c.x) % 3) mark(X(c.x), G - 54, s.phase); if (s.heat > 0) { box('#160f1c', X(p.x) - 13, G - 52 + hang, 26, 5); box('#ff5a47', X(p.x) - 12, G - 51 + hang, 24 * Math.min(1, s.heat), 3); } const gx = X(q.sneak.goal), by_ = Math.round(Math.sin(L.t * 5) * 2); if (mode === 'free') arrow(gx + 8, G - 48 + by_); }
    if (hold.light && L.battery < 1 || L.battery < .98 && !L.sneak) { box('#160f1c', X(p.x) - 9, G - 50, 18, 4); box('#ffe9a8', X(p.x) - 8, G - 49, 16 * L.battery, 2); }
    if (mode === 'free' && !L.sneak && !q.live) { const by_ = Math.floor(L.t * 3) & 1; if (q.left && find(q.left)) arrowSide(6 + by_, G - 30, -1, x0 < 30); if (q.right && find(q.right)) arrowSide(view.w - 7 - by_, G - 30, 1, x0 > L.w - view.w - 30); for (const t of L.things) if (!t.off && !t.gone && (t.menu || t.spot && !S.found[S.node + ':' + t.spot] || t.pick && find(t.pick) && !find(t.pick).cant)) twinkle(X(t.x), G - Math.min(74, (t.y || 0) + (t.art ? Draw.size(t.art)[1] / 2 : t.menu ? 46 : 16)), t.x); }
  }
  const pics = {}, pic = n => pics[n] || (pics[n] = Object.assign(new Image(), { src: `art/${n}.png` }));
  const tail = Array.from({ length: 14 }, () => ({ x: rnd(0, 500), y: rnd(12, 70), s: rnd(.4, 1), p: rnd(0, 6) }));
  function arrow(x, y) { x = Math.round(x); y = Math.round(y); box('#160f1c', x - 4, y - 1, 9, 8); for (let i = 0; i < 4; i++) box('#7fe0a8', x - 3 + i, y + 1 + i, 7 - i * 2, 1); }
  function arrowSide(x, y, d, on) { if (!on) return; for (let i = 0; i < 5; i++) { box('#160f1c', x - d * i - 1, y - i - 1, 3, i * 2 + 3); } for (let i = 0; i < 5; i++) box('#ffd25e', x - d * i, y - i, 1, i * 2 + 1); }
  function twinkle(x, y, k) { const f = Math.floor(L.t * 5 + k) % 9; if (f > 3) return; const s = [1, 2, 3, 1][f]; box('#fff6d0', x - s, y, s * 2 + 1, 1); box('#fff6d0', x, y - s, 1, s * 2 + 1); }
  function climbArt() {
    const c = L.climb, p = L.pl, G = view.gy, up = Math.round(c.y), mid = Math.round(view.w / 2) + Math.round(rnd(-cam.shake, cam.shake) / 2), my = Math.round(view.h * .56), Y = y => my + up - y; Draw.back('climb', 60, 300, Math.round(up * .8)); const g0 = Y(-26);
    [0, 2, 3, 1].forEach((k, i) => person('zombie' + k, 4 + (Math.floor(L.t * 3 + i) & 1), mid + [-58, -34, 36, 60][i], g0, i < 2 ? 1 : -1)); for (let y = g0 % 64 - 64; y < g0; y += 64) prop('trunk', mid, y + 64); 
    for (const l of c.limbs) { const y = Y(l.y); if (l.broke) { l.broke += .03; if (l.broke > 1) continue; } g.save(); g.translate(mid + l.side * 30, y + (l.broke ? l.broke * 60 : 0)); if (l.side < 0) g.scale(-1, 1); g.translate(-(mid + l.side * 30) * 0, 0); const [sx, sy, w, h] = ATLAS.props.limb[0]; g.drawImage(pic('props'), sx, sy, w, h, -w / 2 | 0, -h / 2 | 0, w, h); g.restore(); if (!l.done && y > 10) mark(mid + l.side * 52, y - 6, 2); }
    person('player', p.down ? 18 : c.hit ? 17 : Math.floor(p.walk) & 1 ? 10 : 2, mid + c.side * 17, my + 26 + (p.down ? p.down * 90 : 0), -c.side); Draw.lights(.3, Draw.SHADE[Draw.tod], [[mid, my, 90]]); const x = 14; box('#160f1c', x, my - 50, 6, 84); const f = Math.min(1, c.y / (c.limbs.at(-1).y + 20)); box('#7fe0a8', x + 1, my + 33 - 82 * f, 4, 82 * f);
  }
  function titleArt() {
    const G = view.gy, t = Draw.t, x = t * 9; Draw.tod = 'dusk'; Draw.back('road', x, 9e9); const mid = Math.round(view.w * (view.w > 260 ? .33 : .5));
    [['pine2', 40], ['house', 250], ['pine1', 380], ['pine3', 470], ['bus', 620], ['pine2', 760]].forEach(([n, a]) => prop(n, ((a - x) % 860 + 860) % 860 - 90, G + (n === 'bus' ? 12 : 2)));
    [0, 2, 1, 3].forEach((k, i) => { foot(mid - 40 - i * 27, 18); person('zombie' + k, Math.floor(t * 6 + i * 1.7) % 4, mid - 40 - i * 27 + Math.sin(t + i) * 4, G); }); foot(mid + 44, 18); person('player', 2 + Math.floor(t * 11) % 6, mid + 44, G); Draw.lights(.22, Draw.SHADE.dusk, [[mid + 44, G - 20, 40]], { x: mid + 62, y: G - 24, dir: 1 }); prop('logo', mid, innerWidth > 720 ? Math.max(92, G * .66) : Math.max(82, G - 52));
  }
  function endArt() {
    const G = view.gy, t = Draw.t, n = Story[S.node], k = End[S.node], mid = Math.round(view.w * (view.w > 260 ? .32 : .5)), w = withWade(), rab = S.flags.rabbit; let ls = [], lv = .04;
    if (n.end === 'death') { Draw.tod = 'blood'; Draw.back('forest', 40, 9e9); prop('dead1', mid - 74, G + 2); prop('dead2', mid + 92, G + 2); prop('grave', mid, G + 3); [0, 1, 2, 3].forEach(i => { const x = ((i * 83 + t * (9 + i * 2)) % (view.w + 90)) - 45; foot(x, 18); person('zombie' + i, Math.floor(t * 5 + i) % 4, x, G); }); if (S.node === 'd_rabbit') person('rabbit', 0, mid + 30, G); ls = [[mid, G - 20, 70]]; lv = .3; }
    else if (k === 'island') { Draw.tod = 'dawn'; Draw.back('sea', t * 6, 9e9); prop('island', mid + 50, G - 6); prop('jetty', mid + 6, G + 8); person('bern', Math.floor(t * 4) & 1 ? 9 : 0, mid + 26, G - 12, -1); const y = G + 12 + Math.round(Math.sin(t * 1.5)); if (S.flags.theo === 'saved') person('theoh', 0, mid - 82, y + 3, 1, 46); person('player', 0, mid - 60, y + 3, 1, 46); prop('boat', mid - 66, y + 12); }
    else if (k === 'cache') { Draw.back('cache', 0, 9e9); prop('shelf1', mid - 60, G + 2); prop('shelf3', mid - 8, G + 2); prop('bunk', mid + 60, G + 2); prop('lamp', mid, G - 92); person('player', Math.floor(t * 1.5) & 1, mid + 14, G, -1); if (rab) person('rabbit', 0, mid + 44, G - 34); ls = [[mid, G - 74, 120, '#ffd98a']]; lv = .4; }
    else if (k === 'ride') { const zero = S.node === 'e_zero'; Draw.tod = zero ? 'blood' : 'dawn'; Draw.back('road', t * 62, 9e9); prop('pine2', ((300 - t * 62) % 520 + 520) % 520 - 60, G + 2); prop('sign', ((90 - t * 62) % 700 + 700) % 700 - 60, G + 2); const y = G + 14, f = Math.floor(t * 9); if (w) person('wade', 0, mid - 54, y - 15 + (f & 1), -1, 44); person(zero ? 'zombie0' : 'player', zero ? 0 : f % 24 ? 0 : 19, mid - 72, y - 14 + (f & 1), -1, 44); if (S.node === 'e_smuggle') person('rabbit', 0, mid - 66, y - 44, -1); prop('truck', mid, y, f); if (!zero) person('junie', 0, mid - 66, y - 15, -1, 44); }
    else if (k === 'porch') { Draw.tod = 'day'; Draw.back('field', 20, 9e9); prop('house', mid + 10, G + 2); person('theoh', Math.floor(t * 1.5) & 1, mid - 62, G, 1); person('player', Math.floor(t * 1.3) & 1, mid - 38, G, 1); person('mum', 0, mid + 6, G, -1); }
    else if (k === 'bed') { Draw.back('ward', 0, 9e9); prop('mybed', mid, G + 2); prop('iv', mid - 48, G + 2); prop('vending', mid + 90, G + 2); person('finch', Math.floor(t * 1.5) & 1, mid + 52, G, -1); ls = [[mid, G - 30, 90]]; lv = .4; }
    else if (k === 'walk') { const solo = S.node !== 'e_walk'; Draw.tod = S.node === 'e_traded' ? 'night' : 'dawn'; const x = t * 26; Draw.back('road', x, 9e9); prop('pine2', ((300 - x) % 520 + 520) % 520 - 60, G + 2); prop('sign', ((120 - x) % 700 + 700) % 700 - 60, G + 2); const f = i => 2 + Math.floor(t * 8 + i * 1.7) % 6; person('player', f(0), mid + 40, G); if (!solo) { ['dana', ...Object.keys(S.pals), ...(S.flags.theo === 'saved' ? ['theoh'] : [])].forEach((n, i) => person(n, f(i + 1), mid + 14 - i * 25, G)); person('junie', 0, mid + 62, G - (Math.floor(t * 6) & 1)); } lv = S.node === 'e_traded' ? .4 : .05; ls = [[mid + 40, G - 20, 60]]; }
    else { Draw.tod = 'dawn'; Draw.back('camp', 0, 9e9); if (S.node === 'e_stay') { prop('barricade', mid + 104, G + 2, 3); around(mid - 6); } for (const [n2, x, y] of R.gate.props) if (n2 !== 'truck') prop(n2, x - 160 + mid, G + 2 - y, n2 === 'campfire' ? Math.floor(t * 8) : 0); if (S.node !== 'e_stay') { const go = 60 + Math.min(260, t * 14 % 600); prop('truck', mid + go + 130, G + 8, Math.floor(t * 9)); } if (k === 'fence') { prop('chain', mid + 30, G + 2); prop('chain', mid + 94, G + 2); } person('player', Math.floor(t * 1.5) & 1, mid - 20, G); if (w) person('wade', Math.floor(t * 1.5) & 1, mid - 46, G); if (rab) person('rabbit', Math.floor(t * 6) % 11 < 4 ? Math.floor(t * 6) % 11 : 0, mid + 8, G); }
    Draw.lights(lv, Draw.SHADE[Draw.tod], ls);
  }
  const withWade = () => !!S.pals.wade, around = x => ['dana', 'junie', ...Object.keys(S.pals), ...(S.flags.theo === 'saved' ? ['theoh'] : [])].forEach((n, i) => person(n, ATLAS.people[n][2] > 1 ? Math.floor(Draw.t * 1.5 + i) & 1 : 0, x + (i % 2 ? 1 : -1) * (24 + i * 11), view.gy, i % 2 ? -1 : 1));

  /* ================================================================ radio and keypad */
  const Panels = {
    radio(o) {
      mode = 'panel'; $('talk').hidden = false; $('more').hidden = true; $('name').hidden = true; $('face').hidden = true; let f = 90, ok = 0, over = false; const c = el('canvas', { width: 160, height: 40, className: 'wave' }), x = c.getContext('2d'), dial = el('input', { type: 'range', min: 88, max: 108, step: .1, value: 90, id: 'dial', 'aria-label': 'Radio frequency' });
      dial.addEventListener('input', () => { f = +dial.value; }); const quit = () => { if (over) return; over = true; Sound.static(null); outcome(o.lose, 'Gave up on the radio'); }; $('menu').replaceChildren(c, dial, el('button', { className: 'choice', onclick: quit }, 'Leave it')); dial.focus();
      panel = dt => { if (over) return; const n = Math.max(0, 1 - Math.abs(f - o.freq) / 2.2); Sound.static(1 - n); $('text').textContent = `${f.toFixed(1)} FM. ${n > .8 ? 'A woman’s voice. Hold it there.' : n > .3 ? 'There’s someone under the noise.' : 'Turn the dial. Static.'}`; x.fillStyle = '#10261f'; x.fillRect(0, 0, 160, 40); x.fillStyle = n > .8 ? '#ffd25e' : '#7fe0a8'; for (let i = 0; i < 160; i++) x.fillRect(i, Math.round(20 + Math.sin(i * .22 + Draw.t * 7) * Math.sin(i * .04 + Draw.t * 2) * 14 * n + (Math.random() - .5) * 30 * (1 - n)), 1, 2); x.fillStyle = '#ff5a47'; x.fillRect(Math.round((f - 88) / 20 * 159), 0, 1, 40); ok = n > .8 ? ok + dt : 0; if (ok > 1.4) { over = true; Sound.static(null); Sound.play('find'); outcome(o.win, 'Tuned the radio'); } };
    },
    keypad(o) {
      mode = 'panel'; $('talk').hidden = false; $('more').hidden = true; $('name').hidden = true; $('face').hidden = true; $('text').textContent = Story[S.node].text(S)[0]; let code = '', over = false; const read = el('p', { className: 'code', role: 'status' }, '_ _ _'), show = () => { read.textContent = [0, 1, 2].map(i => code[i] || '_').join(' '); };
      const press = d => { if (over || code.length > 2) return; code += d; Sound.play('click'); show(); if (code.length === 3) setTimeout(() => { if (over) return; if (code === o.code) { over = true; Sound.play('find'); outcome(o.win, 'Opened the steel door'); } else { Sound.play('hit'); cam.shake = 3; code = ''; read.textContent = 'Wrong'; } }, 320); };
      $('menu').replaceChildren(read, el('div', { className: 'keys' }, ...'1234567890'.split('').map(d => el('button', { onclick: () => press(d) }, d))), el('button', { className: 'choice', onclick() { if (!over) { over = true; outcome(o.lose, 'Left the keypad'); } } }, 'Leave it for now')); panel = () => {}; panel.key = press;
    },
  };

  /* ================================================================ title and endings */
  const gallery = () => el('ul', { className: 'ends' }, ...endings.map(k => { const n = Story[k], got = mem.ends[k]; return el('li', { className: got ? n.end : '' }, el('b', {}, got ? n.name : 'Not found yet'), n.hint); }));
  const list = o => o.map((c, i) => el('button', { className: 'choice', onclick: c.go }, el('kbd', {}, String(i + 1)), el('span', {}, c.t)));
  function clear() { snuff(); Sound.static(null); lines = panel = null; bagOpen = false; hold = {}; note = null; queue = []; for (const k of ['talk', 'bag', 'toast']) $(k).hidden = true; $('verbs').replaceChildren(); tip(null); }
  function ending(n) {
    clear(); mode = 'end'; mem.ends[S.node] = 1; L = null; Draw.t = 0; wipe = 1; Sound.wild = false; Sound.play(n.end === 'death' ? 'death' : 'win'); hud(); store(); $('game').dataset.mode = 'end';
    const i = mem.past.length - 1, back = j => { const p = mem.past[j]; mem.past.length = j; S = copy(p.s); L = null; arrive(); }; options = [...(i >= 0 ? [{ t: 'Go back one step', go: () => back(i) }] : []), { t: 'Wake up in the forest again', go: begin }];
    $('over').hidden = false; $('over').className = n.end; $('over').replaceChildren(el('p', { className: 'kind' }, `${{ win: 'You survived', odd: 'It’s over, anyway', death: 'You died' }[n.end]}, night ${['', 'one', 'two', 'three', 'four', 'five'][S.night]}`), el('h2', { tabIndex: -1 }, n.name), ...n.text(S).map(t => el('p', {}, plain(t))), ...(n.end === 'win' ? [el('h3', {}, 'What became of everyone'), ...Week.fates(S).map(([k, t]) => el('p', { className: 'fate' }, k === 'rabbit' ? upper(t) : `${FOLK[k].name} ${t}`))] : []), ...list(options),
      ...(mem.past.length ? [el('h3', {}, 'Go back to any moment'), el('ul', { className: 'trail' }, ...mem.past.map((p, j) => el('li', {}, el('button', { onclick: () => back(j) }, el('small', {}, `Night ${p.s.night}`), p.did))).reverse())] : []), el('h3', {}, `Endings found: ${count()} of ${endings.length}`), gallery()); $('over').scrollTop = 0; $('over').querySelector('h2').focus({ preventScroll: true });
  }
  function begin() { Sound.start(); mem.past = []; S = Core.fresh(); L = null; arm = 'fists'; known = ['fists']; shown = {}; Core.enter(S, 'clearing', Story); arrive(); }
  function title() {
    const saved = S && !Story[S.node].end ? S : S ? null : mem.run; clear(); mode = 'title'; S = null; L = null; mem.run = saved || null; Sound.wild = false; hud(); $('game').dataset.mode = 'title';
    options = [...(saved ? [{ t: `Carry on from night ${['', 'one', 'two', 'three', 'four', 'five'][saved.night]}`, go() { Sound.start(); S = saved; arrive(); } }] : []), { t: saved ? 'Start the week again' : 'Wake up', go: begin }]; const calm = el('input', { type: 'checkbox', id: 'relaxed', checked: mem.relaxed, onchange() { mem.relaxed = calm.checked; const run = mem.run; store(); mem.run = run; } });
    $('over').hidden = false; $('over').className = 'start'; $('over').replaceChildren(el('h2', {}, 'Last truck out'), el('p', {}, 'You’re Robin Pike. You were in insurance. You signed up for a drug trial for $400 and a free lunch, and now everyone’s dead and most of them are walking about. Five nights. One truck. It leaves at six.'), ...list(options), el('label', { className: 'opt' }, calm, 'Relaxed mode: slower zombies, no timers'),
      el('h3', {}, 'Controls'), touch.matches ? el('p', {}, 'Arrows to walk and crouch. Hit three times in a row for a big one. Dodge the red marks. Fill the stamp, then use it. Tap a label to use what’s in front of you.') : el('dl', {}, ...[['Walk', 'Arrow keys or A D'], ['Crouch', 'Down or S'], ['Use, talk, next', 'E, Space or Enter'], ['Attack (three in a row for a big one)', 'X or J'], ['Dodge', 'Shift, or tap an arrow twice'], ['Stamp, when it’s full', 'R'], ['Dazzle with your light', 'Hold C or L'], ['Throw a fire bottle', 'F'], ['Switch weapon', 'Q'], ['Pockets, people, papers', 'I']].flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])), el('h3', {}, `Endings found: ${count()} of ${endings.length}`), gallery()); $('over').scrollTop = 0;
  }

  /* ================================================================ input */
  const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down', KeyC: 'light', KeyL: 'light' }, THROW = ['KeyF', 'KeyK'], DODGE = ['ShiftLeft', 'ShiftRight', 'KeyZ'], STAMP = ['KeyR', 'KeyV'], USE = ['KeyE', 'Space', 'Enter', 'ArrowUp', 'KeyW'];
  let tap = { k: '', at: 0 }; function twice(k) { const t = performance.now(); if ((k === 'left' || k === 'right') && tap.k === k && t - tap.at < 230 && mode === 'free') { dodge(k === 'left' ? -1 : 1); tap.k = ''; } else tap = { k, at: t }; }
  function use() { Sound.start(); if (mode === 'talk') return advance(); if (mode === 'free' && tipNow) { const t = tipNow; tip(null); t.go(); } }
  function swap() { if (!S || mode !== 'free') return; const a = arms(); arm = a[(a.indexOf(arm) + 1) % a.length]; Sound.play('click'); hud(); }
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.code; if (e.target.type === 'text') { if (k === 'Enter') { const b = $('menu').querySelector('button'); if (b) b.click(); } return; } if (e.target.type === 'range' && /Arrow/.test(k)) return;
    if (panel && panel.key && /\d$/.test(k)) { panel.key(k.at(-1)); return; } if (bagOpen) { if (k === 'KeyI' || k === 'Escape') { bagOpen = false; bag(); } return; } if (k === 'Escape' && S && mode !== 'title') return title(); if (k === 'KeyI' && mode === 'free') { bagOpen = true; hold = {}; return bag(); }
    if (/^Digit[1-9]$/.test(k) && !e.repeat) { const c = mode === 'free' ? $('verbs').children[k.at(-1) - 1] : null; if (c) return c.click(); const o = options[k.at(-1) - 1]; if (o && (mode === 'title' || mode === 'end')) return o.go(); const b = mode === 'menu' && $('menu').querySelectorAll('button')[k.at(-1) - 1]; if (b && !b.disabled) b.click(); return; }
    if (mode === 'menu' && (k === 'ArrowDown' || k === 'ArrowUp')) { e.preventDefault(); const b = [...$('menu').querySelectorAll('button:not(:disabled)')], i = b.indexOf(document.activeElement); b[(i + (k === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus(); return; } if (mode === 'menu' && k === 'KeyE' && !e.repeat && document.activeElement.matches('.choice')) return document.activeElement.click();
    if (mode === 'talk' || mode === 'free') { if (USE.includes(k)) { if (e.target.closest && e.target.closest('button') && k !== 'KeyE' && k !== 'ArrowUp' && mode === 'free') return; e.preventDefault(); if (!e.repeat) use(); return; } if (mode === 'free' && !e.repeat && (k === 'KeyX' || k === 'KeyJ')) return swing(); if (!e.repeat && k === 'KeyQ') return swap(); if (!e.repeat && THROW.includes(k)) return lob(); if (!e.repeat && STAMP.includes(k)) return stamp(); if (!e.repeat && DODGE.includes(k)) return dodge(); if (KEYS[k]) { e.preventDefault(); if (!e.repeat) twice(KEYS[k]); if (!e.repeat || KEYS[k] !== 'light') hold[KEYS[k]] = true; } }
  });
  addEventListener('keyup', e => { if (KEYS[e.code]) hold[KEYS[e.code]] = false; }); addEventListener('blur', () => { hold = {}; });
  $('pad').querySelectorAll('button').forEach(b => { const k = b.dataset.k, on = v => { if (k === 'hit') { if (v) { if (mode === 'talk') advance(); else swing(); } } else if (k === 'dodge' || k === 'stamp') { if (v) (k === 'dodge' ? dodge : stamp)(); } else { if (v && !hold[k]) twice(k); hold[k] = v; } b.classList.toggle('down', v); }; b.addEventListener('pointerdown', e => { e.preventDefault(); Sound.start(); on(true); try { b.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => on(false)); b.addEventListener('contextmenu', e => e.preventDefault()); });
  $('tip').addEventListener('click', use); $('talk').addEventListener('click', e => { if (mode === 'talk' && !e.target.closest('button')) use(); }); $('scene').addEventListener('click', () => { if (mode === 'talk') use(); });
  $('arm').addEventListener('click', e => { swap(); e.currentTarget.blur(); }); $('open').addEventListener('click', () => { if (mode !== 'free') return; bagOpen = !bagOpen; hold = {}; bag(); }); $('quit').addEventListener('click', title); $('ink').addEventListener('click', e => { stamp(); e.currentTarget.blur(); }); $('throw').addEventListener('click', e => { lob(); e.currentTarget.blur(); });
  const muted = () => { $('mute').textContent = mem.mute ? 'Sound off' : 'Sound on'; $('mute').setAttribute('aria-pressed', String(mem.mute)); Sound.mute(mem.mute); }; $('mute').addEventListener('click', e => { mem.mute = !mem.mute; muted(); store(); e.currentTarget.blur(); });

  /* ================================================================ the loop */
  const fit = () => Draw.resize(mode === 'title' || mode === 'end' ? innerWidth <= 720 ? innerHeight * .54 : 0 : touch.matches ? 158 : 0); let fitted = '';
  /* the combo count and the stamp's ink */
  let inked = ''; function meters() {
    const n = L && mode === 'free' ? L.combo : 0, c = S && L && !(L.rule && (L.rule.hub || L.rule.day || L.rule.dream)) ? S.claim || 0 : 0, k = n + '|' + Math.round(c * 50); if (k === inked) return; inked = k; const e = $('combo'), rank = RANK.find(([m]) => n >= m); e.hidden = !rank; if (rank) { e.firstElementChild.textContent = n + ' hits'; e.lastElementChild.textContent = rank[1]; }
    for (const b of document.querySelectorAll('.ink')) { b.hidden = !c && b.id === 'ink'; b.style.setProperty('--c', c * 100 + '%'); b.classList.toggle('full', c >= 1); b.setAttribute('aria-label', `Stamp, ${Math.round(c * 100)} percent ready`); }
  }
  function frame(now) {
    requestAnimationFrame(frame); let dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (document.hidden) return; const k = [innerWidth, innerHeight, mode === 'title' || mode === 'end', touch.matches].join(); if (k !== fitted) { fitted = k; fit(); }
    $('game').dataset.mode = mode; Draw.t += dt; if (lines) type(dt); notes(dt); if (fuse && !bagOpen) { fuse.left -= dt; $('fuse').hidden = false; $('fuse').firstElementChild.style.width = Math.max(0, fuse.left / fuse.sec * 100) + '%'; if (fuse.left <= 0) { const f = fuse.end; snuff(); f(); } } if (panel) panel(dt);
    if (stop > 0) { stop -= dt; } else if (L && !bagOpen) { if (slow > 0) slow -= dt; step(slow > 0 ? dt * .32 : dt); } if (L && mode === 'free' && !bagOpen) tip(near()); else if (tipNow) tip(null); draw(); { const z = L && L.rule && L.rule.live && L.zs.find(z => KIND[z.k].boss && !gone(z)), b = $('boss'), w = !z && L && L.wave && L.rule && L.rule.live && mode === 'free' && L.wave; b.hidden = !z && !w; if (w) { b.firstElementChild.textContent = val(Story[S.node].title, ''); b.lastElementChild.firstElementChild.style.width = Math.max(0, 1 - Math.max(L.kills / L.rule.waves.n, 1 - w.left / L.rule.waves.sec)) * 100 + '%'; } if (z) { b.firstElementChild.textContent = Story[S.node].boss || ''; b.lastElementChild.firstElementChild.style.width = Math.max(0, z.hp / z.max * 100) + '%'; } meters(); const k = L && L.bark, e = $('bark'); e.hidden = !k || mode === 'talk' || mode === 'menu'; if (k && !e.hidden) { const W = e.offsetWidth / 2 + 6; e.style.left = clamp((k.c.x - cam.x) * view.css, W, view.w * view.css - W) + 'px'; e.style.top = (view.gy - (k.c.down ? 22 : 54)) * view.css + 'px'; } }
    if (wipe > 0) { wipe -= dt * 2.6; const n = 10, s = Math.ceil(view.w / 16); for (let y = 0; y < view.h; y += s) for (let x = 0; x < view.w; x += s) if ((x / s * 7 + y / s * 11) % n / n < wipe) box('#0b0812', x, y, s, s); }
  }
  muted(); Draw.ready.then(() => { title(); requestAnimationFrame(frame); $('game').classList.add('up'); });
  window.claude?.hot?.snapshot?.(() => ({ run: S && !Story[S.node].end ? S : null, past: mem.past })); window.claude?.hot?.ready?.(d => { if (d && d.run) { mem.run = d.run; mem.past = d.past || []; if (mode === 'title') title(); } });
  window.__game = { get S() { return S; }, get L() { return L; }, get mode() { return mode; }, get arm() { return arm; }, set arm(v) { arm = v; hud(); }, hold: k => { hold = k; }, use, swing, lob, dodge, stamp, kinds: KIND, get tip() { return tipNow; }, choices, chosen, thingsOf, advance, set(node, patch = {}) { S = Object.assign(Core.fresh(), patch); mem.past = []; L = null; Core.enter(S, node, Story); arrive(); }, at(node) { L = null; Core.enter(S, node, Story); arrive(); } };
}
