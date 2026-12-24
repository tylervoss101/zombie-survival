/* The game: walking, fighting, sneaking, talking, and moving through the story. */
{
  const $ = id => document.getElementById(id), { R, End } = Rooms, { view, cam, g, prop, person, box } = Draw;
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const k in props) k in e ? e[k] = props[k] : e.setAttribute(k, props[k]); e.append(...kids.filter(k => k != null)); return e; };
  const KEY = 'zombie-survival-2', copy = o => JSON.parse(JSON.stringify(o)), rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mem = { ends: {}, run: null, past: [], tried: {}, relaxed: false, mute: false }; try { Object.assign(mem, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* start clean */ }
  const store = () => { mem.run = S && !Story[S.node].end ? S : null; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* play on without saving */ } };
  const endings = Object.keys(Story).filter(k => Story[k].end), count = () => endings.filter(k => mem.ends[k]).length;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)');
  let S = null, L = null, mode = 'title', hold = {}, options = [], lines = null, panel = null, fuse = null, wipe = 0, stop = 0, bagOpen = false, menuAt = 0, last = 0, acts = [];

  /* ================================================================ icons and the bar along the top */
  const ITEM = ['bandage', 'can', 'water', 'antiviral', 'twinkie', 'shotgun', 'machete', 'oar', 'flare', 'band', 'notes', 'photo', 'letter'], UI = ['heart', 'empty', 'walk', 'walk2', 'truck', 'rabbit'];
  const icon = k => { const n = ITEM.indexOf(k), e = el('i', { className: 'ico' + (n < 0 ? ' ui' : ''), 'aria-hidden': 'true' }); e.style.setProperty('--n', n < 0 ? UI.indexOf(k) : n); return e; };
  const arms = () => ['fists', ...(Core.has(S, 'machete') ? ['machete'] : []), ...(Core.has(S, 'shotgun') ? ['shotgun'] : [])];
  let arm = 'fists', known = ['fists'];
  function hud() {
    $('hud').hidden = !S || mode === 'end' || mode === 'title'; if (!S) return; { const a = arms(), fresh = a.filter(k => !known.includes(k)); if (fresh.length) arm = fresh.at(-1); else if (!a.includes(arm)) arm = a.at(-1); known = a; }
    $('clock').textContent = Core.clock(S.time); $('night').style.setProperty('--t', Math.min(1, S.time / Core.DAWN));
    $('hp').replaceChildren(...[0, 1, 2, 3, 4].map(i => icon(i < S.hp ? 'heart' : 'empty'))); $('hp').setAttribute('aria-label', `Health ${S.hp} of 5`);
    $('inf').parentElement.hidden = !S.bitten; $('inf').textContent = Math.round(S.inf) + '%'; const n = Math.round(S.noise); $('noise').parentElement.hidden = !n; $('noise').replaceChildren(...[0, 1, 2, 3, 4].map(i => el('i', { className: i < n ? 'on' : '' }))); $('noise').setAttribute('aria-label', `Noise ${n} of 5`);
    $('arm').replaceChildren(arm === 'fists' ? 'Fists' : icon(arm), arm === 'shotgun' ? String(S.shells) : ''); $('arm').setAttribute('aria-label', `Weapon: ${arm}. Switch`); $('arm').disabled = arms().length < 2;
  }
  function bag() {
    const b = $('bag'); b.hidden = !bagOpen; if (!bagOpen) return; let pick = b.dataset.pick; if (!S.inv.includes(pick)) pick = S.inv[0];
    const row = el('div', { className: 'grid' }, ...S.inv.map(i => el('button', { className: 'item', 'aria-label': Core.ITEMS[i].name, 'aria-pressed': String(i === pick), onclick() { b.dataset.pick = i; Sound.play('click'); bag(); } }, icon(i)))), it = Core.ITEMS[pick];
    b.replaceChildren(el('h2', {}, S.inv.length ? 'Your pockets' : 'Your pockets are empty'), row, ...(it ? [el('h3', {}, it.name + (pick === 'shotgun' ? `, ${S.shells} shells` : '')), el('p', {}, it.text)] : []),
      ...(it && it.use ? [el('button', { className: 'choice', onclick() { Core.use(S, pick, Story); const l = S.log.at(-1); bagOpen = false; bag(); Sound.play('find'); hud(); store(); say([l.text], ready, L.calm); } }, it.use)] : []), el('button', { className: 'choice', onclick() { bagOpen = false; bag(); } }, 'Close'));
    b.querySelector('button').focus();
  }
  let toastAt = 0; const toast = (t, ms = 2600) => { $('toast').textContent = t; $('toast').hidden = false; toastAt = performance.now() + ms; };

  /* ================================================================ talking */
  const face = t => !/[“”]/.test(t) || !L ? null : (L.cast.find(c => /wade|dana/.test(c.n)) || {}).n;
  /* Shows pages one at a time, then calls next. A page is text, or {t, title, got, because}.
     With stay, the last page stays up and the choices appear under the scene while it types. */
  function say(pages, next, stay) { lines = { pages: pages.map(p => typeof p === 'string' ? { t: p } : p), i: 0, n: 0, next, stay, at: performance.now() }; mode = 'talk'; hold = {}; $('talk').hidden = false; $('menu').replaceChildren(); options = []; tip(null); wipeList(); hud(); page(); }
  function page() {
    const p = lines.pages[lines.i], who = face(p.t), f = $('face'); lines.n = 0; f.hidden = !who && !p.icon; f.className = who ? 'who' : 'got'; f.style.cssText = who ? `background-image:url(art/${who}.png);background-size:${ATLAS.people[who][0] * (who === 'wade' ? 9 : 2) * 4}px auto;background-position:-76px -48px` : '';
    f.replaceChildren(...(p.icon ? [icon(p.icon)] : [])); $('name').textContent = p.title || (who === 'wade' ? 'Wade' : who ? 'Dana' : ''); $('name').hidden = !$('name').textContent;
    $('text').replaceChildren(el('span', { className: 'on' }), el('span', { className: 'off' }, p.t)); lines.full = p.t; $('because').textContent = p.because || ''; $('because').hidden = !p.because; $('more').hidden = false; lines.at = performance.now();
    if (lines.stay && lines.i === lines.pages.length - 1) { lines.last = 1; $('more').hidden = true; ready(); }
  }
  function type(dt) { if (!lines || lines.n >= lines.full.length) return; lines.n = still.matches ? 1e9 : lines.n + dt * 62; const k = Math.floor(lines.n); $('text').firstChild.textContent = lines.full.slice(0, k); $('text').lastChild.textContent = lines.full.slice(k); }
  function advance() {
    if (!lines || performance.now() - lines.at < 90) return; if (lines.n < lines.full.length) { lines.n = lines.full.length; $('text').firstChild.textContent = lines.full; $('text').lastChild.textContent = ''; return; }
    if (lines.last) return; Sound.play('click'); if (++lines.i < lines.pages.length) return page(); const f = lines.next; lines = null; $('talk').hidden = true; mode = 'free'; if (f) f(); else ready();
  }
  const snuff = () => { if (fuse) Sound.pulse(false); fuse = null; if ($('fuse')) $('fuse').hidden = true; };

  /* ================================================================ moving through the story */
  const choices = () => { const n = Story[S.node]; return n.choices ? n.choices(S) : []; }, find = re => choices().find(c => re.test(c.t));
  function push(did, side) { mem.past.push({ s: copy(S), did, side }); if (mem.past.length > 80) mem.past.shift(); }
  function take(c) {
    if (!c) return false; const no = Core.missing(S, c); if (no.length) { toast(`You need ${no.map(i => ({ oar: 'an oar', shotgun: 'a gun', machete: 'a blade' })[i] || Core.ITEMS[i].name.toLowerCase()).join(' and ')} for that.`); Sound.play('empty'); return false; }
    const was = S.node; push(c.t); mem.tried[was + '>' + c.t] = 1; if (c.cost >= 20) Sound.play('step'); Core.choose(S, c, Story); arrive(was); return true;
  }
  function outcome(to, did) { const was = S.node; if (did) push(did); Core.enter(S, Core.doom(S) || to, Story); arrive(was); }
  const tod = () => { const t = S.time; return t < 75 ? 'dusk' : t < 465 ? 'night' : 'dawn'; };

  function build(id, was) {
    const r = R[id], at = typeof r.at === 'object' ? r.at[was] ?? r.at._ : r.at, v = (f, d) => typeof f === 'function' ? f(S) : f || d;
    L = { id, r, w: r.w, t: 0, props: r.props || [], lights: r.lights || [], cast: [], zs: [], bits: [], things: [], calm: true, pl: { x: at, dir: r.left && !r.right || at > r.w * .6 ? -1 : 1, vx: 0, t: 0, hurt: 0, act: null, cd: 0, crouch: false, hits: 0, shine: 0, walk: 0, down: 0 }, battery: 1, kills: 0 };
    for (const [k, x] of v(r.foes, [])) foe(k, x, r.doze); for (const [n, x, d] of v(r.cast, [])) L.cast.push({ n, x, dir: d, t: rnd(0, 9) });
    if (r.post) L.zs = L.zs.filter(z => !(S.dealt || {})[id + z.k]); if (r.post) for (const z of L.zs) { z.post = 1; if (Math.abs(z.x - at) < 110) z.x = at + (at > r.w / 2 ? -110 : 110); }
    if (r.wade) L.cast.push({ n: 'wade', x: r.wade, dir: 1, t: 0, roam: r.wade }); for (const [k, x] of r.watch || []) typeof k === 'string' ? L.cast.push({ n: k, x, dir: 1, t: 0, watch: 1 }) : L.zs.push({ k, x, dir: Math.random() < .5 ? 1 : -1, hp: 3, st: 'sleep', t: rnd(0, 9), v: 0 });
    cam.x = clamp(L.pl.x - view.w / 2, 0, Math.max(0, L.w - view.w));
  }
  function foe(k, x, doze) { const big = k === 'brute'; L.zs.push({ k, x, dir: x > L.pl.x ? -1 : 1, hp: big ? 4 : 3, st: doze ? 'doze' : 'walk', t: rnd(0, 9), v: (big ? 21 : rnd(19, 29)) * (L.r.slow ? .8 : 1), cd: 0, stun: 0 }); }

  function arrive(was) {
    const n = Story[S.node]; snuff(); lines = null; panel = null; bagOpen = false; $('bag').hidden = true; $('talk').hidden = true; $('over').hidden = true; tip(null); wipeList(); $('panel').replaceChildren();
    if (n.end) return ending(n); const r = R[S.node], base = r.from || S.node, keep = L && r.from && L.id === base; Draw.tod = tod();
    if (!keep) { build(base, was); wipe = 1; if (r.from) L.pl.hits = 0; }
    L.node = S.node; L.rule = r; L.pl.hits = r.live && keep ? L.pl.hits : 0; L.menu = r.menu; L.go = L.block = L.scrap = L.left = null; L.brawl = 0; L.pl.pose = null; L.calm = !(r.live || r.sneak || r.climb || r.panel); L.things = r.talk || r.live || r.panel ? r.talk ? L.things.map(t => ({ ...t, off: 1 })) : L.things : (r.things || []).map(t => ({ ...t }));
    if (!keep && r.from && !L.things.length) L.things = (R[base].things || []).map(t => ({ ...t, off: 1 }));
    if (r.waves && !(r.live && keep && L.wave)) L.wave = { left: r.waves.sec, next: r.waves.wait || .4, out: 0 }; else if (r.waves) L.wave.left = r.waves.sec; else L.wave = null; if (r.live) { L.zs.forEach(z => { if (z.st === 'doze') z.st = 'walk'; }); if (r.waves) L.kills = 0; }
    L.sneak = r.sneak ? { phase: 0, left: 1.8, heat: 0 } : null; L.spy = 0; if (r.climb) L.climb = { y: 0, side: 1, miss: 0, n: 0, hit: 0, limbs: Array.from({ length: 8 }, (_, i) => ({ y: 70 + i * 56, side: Math.random() < .5 ? 1 : -1 })) };
    if (r.meet) { let w = L.cast.find(c => c.n === 'wade'); if (!w) L.cast.push(w = { n: 'wade', t: 0 }); w.roam = 0; w.watch = 0; if (!keep || Math.abs(w.x - L.pl.x) > 70 || Math.abs(w.x - L.pl.x) < 26) w.x = clamp(L.pl.x + 38, 20, L.w - 12); w.dir = Math.sign(L.pl.x - w.x) || -1; L.pl.dir = -w.dir; w.down = r.down; }
    else if (keep && typeof r.cast === 'function' && r.talk) for (const [c, x, d] of r.cast(S)) if (!L.cast.some(q => q.n === c)) L.cast.push({ n: c, x, dir: d, t: 0 });
    if (r.lure !== undefined) { L.lure = r.lure; L.zs.forEach(z => { if (z.st === 'doze') z.st = 'walk'; }); if (S.node === 'bridgewade') L.cast.forEach(c => { if (c.n === 'wade') { c.go = -60; } }); }
    if (['woods', 'ambush', 'horde', 'smoke', 'chased'].includes(S.node)) { Sound.play('groan'); cam.shake = 3; } if (['ambushlost', 'bridgelost', 'cellarlost', 'ditchlost', 'smokerun'].includes(S.node)) { Sound.play('hit'); cam.shake = 5; L.pl.hurt = .6; }
    if (S.node === 'bridgelost') L.pl.wet = 1; Sound.wild = !Draw.SET[L.r.set].wall && L.r.set !== 'camp'; hud(); store(); hold = {};
    const words = n.text(S).map(t => t[0].toUpperCase() + t.slice(1)); if (r.climb) words.splice(0, 9, 'You climb by yourself. The dead branches won’t hold you.', 'Press left or right to swing round the trunk and miss them.');
    S.told = S.told || {}; const why = n.because && n.because(S), because = why && !S.told[why] ? why : ''; if (why) S.told[why] = 1;
    if (r.live) { toast(r.goal, 3600); return ready(); }
    say([{ t: words[0], title: n.title, because }, ...words.slice(1)], () => {
      if (r.panel) return Panels[n.game.type](n.game); if (r.sneak) toast(r.sneak.tall ? 'Walk to the truck while she reads.' : 'Move while they look away. Freeze when they look.', 5000); ready();
    }, L.calm);
  }
  function ready() { mode = 'free'; hud(); if (L.calm) offer(); else { wipeList(); if (!lines || lines.last) { lines = null; $('talk').hidden = true; } } }

  /* ================================================================ the choices
     Everything you can do here, as a numbered list under the scene. The same numbers float over the things
     themselves. Picking one makes him walk over and do it. Each act has:
       t, hints, need     what the list says     c or p    the story choice or the search behind it
       x(), y             where its number floats     plan()   how he does it: where to walk, a pose, what happens then */
  const foeNear = () => L.zs.filter(z => z.st !== 'dead' && z.st !== 'fall').sort((a, b) => Math.abs(a.x - L.pl.x) - Math.abs(b.x - L.pl.x))[0];
  const span = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`, KIND = { strike: 'a fight', shoot: 'a gunfight', sneak: 'sneaking', keypad: 'three digits' };
  function hints(c) { const g = Story[c.to].game, loudly = c.noise >= 1 && !(g && g.type === 'shoot'); return [g && (g.climb ? 'climbing' : KIND[g.type]), c.risk, loudly && c.risk !== 'noisy' && 'noisy', c.cost >= 10 && span(c.cost)].filter(Boolean); }
  /* How a choice is carried out depends on what it is tied to in the room. */
  function how(c) {
    const r = L.rule, p = L.pl, is = f => f && f.test(c.t), go = () => take(c), w = L.cast.find(q => q.roam), best = () => { arm = Core.has(S, 'machete') ? 'machete' : 'fists'; hud(); };
    if (r.talk) { const next = R[c.to], away = !Story[c.to].end && next && (next.from || c.to) !== L.id, d = r.out || (p.x > L.w - 60 ? -1 : 1), x = clamp(p.x + d * 80, 8, L.w - 8); return { plan: () => away && L.r.set !== 'boat' ? { x: () => x, then: go } : { x: () => p.x, wait: .12, then: go } }; }
    if (is(r.left)) return { x: () => 12, y: 40, edge: -1, plan: () => ({ x: () => 0, near: 6, then: go }) };
    if (is(r.right)) return { x: () => L.w - 12, y: 40, edge: 1, plan: () => ({ x: () => L.w, near: 6, then: go }) };
    const t = L.things.find(t => t.menu || is(t.pick)); if (t) return { x: () => t.x, y: high(t), thing: t, plan: () => ({ x: () => t.x, near: t.menu ? 28 : 3, pose: t.menu ? null : low(t), wait: t.menu ? .1 : .4, then: go }) };
    if (w && is(r.crouch)) return { x: () => L.w - 12, y: 40, edge: 1, plan: () => ({ x: () => p.x, pose: 'low', wait: .5, then: go }) };
    if (w) { const gun = Core.has(S, 'shotgun') && S.shells; return { x: () => w.x, y: 62, plan: () => /^Attack/.test(c.t) ? gun ? { x: () => p.x, face: w, start: () => { arm = 'shotgun'; hud(); p.act = { k: 'shotgun', t: 0, show: 1 }; Sound.play('shot'); cam.shake = 5; L.flash = .09; }, wait: .5, then: go } : { x: () => w.x, near: 60, fast: 1, then: go } : /behind/.test(c.t) ? { x: () => w.x, near: 14, crouch: 1, then: go } : { x: () => p.x, face: w, pose: 'reach', wait: .6, then: go } }; }
    const over = () => (foeNear() || p).x;
    if (is(r.shine)) return { x: over, y: 78, plan: () => ({ x: () => p.x, face: foeNear(), light: 1, wait: 1, then: go }) };
    if (is(r.shoot)) return { x: over, y: 64, plan: () => ({ x: () => p.x, face: foeNear(), start: () => { arm = 'shotgun'; hud(); }, wait: .15, then: go }) };
    if (is(r.attack)) return { x: over, y: 64, plan: () => ({ x: over, near: 46, fast: 1, start: best, then: r.brawl ? () => { L.brawl = 1; act('Thirty of them. One of you. Swing.'); } : go }) };
    return { x: () => p.x, y: 58, plan: () => ({ x: () => p.x, face: foeNear(), pose: 'reach', wait: .5, then: go }) };
  }
  const high = t => clamp((t.y || 0) + (t.art ? Draw.size(t.art)[1] : 34) + 6, 40, 84), low = t => (t.y || 0) > 24 || t.art && Draw.size(t.art)[1] > 44 ? 'reach' : 'low';
  /* The calm is over: put the list away and play it out by hand. */
  function act(goal) { L.calm = false; L.go = null; L.pl.pose = null; snuff(); lines = null; $('talk').hidden = true; wipeList(); hold = {}; toast(goal, 3600); }
  function list_() {
    if (L.block) return blocked(L.block); const n = Story[S.node];
    return [...choices().map(c => ({ c, t: c.t, hints: hints(c), need: Core.missing(S, c), ...how(c) })),
      ...(L.rule.talk ? [] : L.things).filter(t => t.spot && !t.gone && !S.found[S.node + ':' + t.spot]).map(t => { const p = (n.spots || []).find(p => p.id === t.spot); return { p, t: p.do, look: 1, secret: t.secret, thing: t, hints: ['10 min'], need: [], x: () => t.x, y: high(t), plan: () => ({ x: () => t.x, pose: low(t), wait: .4, then: () => search(t, p) }) }; })];
  }
  /* A zombie is standing between you and where you were going. */
  function blocked({ z, go }) {
    /* once dealt with, that one stays dealt with for the night */
    const deal = () => { S.dealt = { ...S.dealt, [L.id + z.k]: 1 }; store(); }, on = () => { deal(); L.block = null; offer(); L.go = go; mark_(); }, at = { x: () => z.x, y: 64, need: [] };
    return [
      { ...at, t: 'Fight it', hints: ['a fight'], plan: () => ({ x: () => L.pl.x, wait: .05, then() { push('Fought the one in the way', 1); deal(); L.block = null; z.post = 0; z.cd = .5; if (arm !== 'shotgun' || !S.shells) { arm = Core.has(S, 'machete') ? 'machete' : 'fists'; hud(); } act('Hit it, then step back before it bites.'); L.scrap = { z, go }; } }) },
      { ...at, t: 'Shove past it', hints: ['costs a heart'], plan: () => ({ x: () => z.x, near: 20, fast: 1, then() { push('Shoved past one', 1); Core.hurt(S, 1); L.pl.hurt = .7; cam.shake = 5; Sound.play('hit'); blood(L.pl.x, 24, L.pl.dir, 6); z.passed = 1; hud(); store(); const d = Core.doom(S); if (d) return outcome(d); on(); } }) },
      { ...at, t: 'Stand very still until it wanders off', hints: [span(20)], plan: () => ({ x: () => L.pl.x, pose: 'low', wait: .8, then() { push('Waited for one to wander off', 1); Core.pass(S, 20); L.zs = L.zs.filter(q => q !== z); wipe = 1; Sound.play('step'); hud(); store(); const d = Core.doom(S); if (d) return outcome(d); on(); } }) }];
  }
  function meet(z) { L.block = { z, go: L.go }; L.go = null; hold = {}; L.pl.pose = null; Sound.play('groan'); say(['One of them is standing in your way. It hasn’t decided what you are yet.'], ready, true); }

  const wipeList = () => { acts = []; $('choices').replaceChildren(); $('tags').replaceChildren(); $('choices').hidden = true; };
  function offer() {
    const n = Story[S.node], had = $('choices').contains(document.activeElement); acts = list_(); menuAt = performance.now(); L.go = null; let k = 0;
    const name = n.name ? el('input', { type: 'text', id: 'pet', maxLength: 18, value: S.rabbit, placeholder: 'Name the rabbit', autocomplete: 'off', 'aria-label': 'Name the rabbit', oninput() { S.rabbit = this.value.trim(); store(); } }) : null, listed = acts.filter(a => !a.secret);
    for (const a of listed) {
      const no = a.need.length, why = no ? 'you need ' + a.need.map(m => ({ oar: 'an oar', shotgun: 'a gun', machete: 'a machete', flare: 'a flare gun', antiviral: 'antivirals', twinkie: 'something sweet', band: 'your wristband', notes: 'proof' })[m] || Core.ITEMS[m].name.toLowerCase()).join(' and ') : a.hints.join(', '); a.k = ++k;
      a.row = el('button', { className: 'choice' + (a.look ? ' look' : ''), disabled: !!no, onclick() { this.blur(); pick(a); } }, el('kbd', {}, String(k)), el('span', {}, a.t), why ? el('small', {}, why) : null);
      if (a.x) a.tag = el('button', { className: 'tag' + (no ? ' no' : '') + (a.look ? ' look' : ''), tabIndex: -1, 'aria-hidden': 'true', onclick() { this.blur(); pick(a); } }, String(k));
    }
    $('choices').hidden = false; $('choices').className = listed.length > 3 ? 'two' : ''; $('choices').replaceChildren(el('div', { id: 'fuse', hidden: true }, el('i')), ...(name ? [name] : []), ...listed.map(a => a.row)); $('tags').replaceChildren(...listed.map(a => a.tag).filter(Boolean)); if (name && !touch.matches) name.focus(); else if (had) a11y();
    if (n.timer && !mem.relaxed && !L.block) { const sec = n.timer.sec * 1.6; fuse = { left: L.left || sec, sec, end() { push('Ran out of time', 1); outcome(n.timer.to); } }; Sound.pulse(true); }
  }
  const a11y = () => { const b = $('choices').querySelector('.choice:not(:disabled)'); if (b) b.focus(); };
  function pick(a) {
    if (mode !== 'free' || !L || !L.calm || bagOpen || performance.now() - menuAt < 200 || L.go && L.go.firm) return; Sound.start(); if (a.need.length) return void Sound.play('empty'); Sound.play('click');
    const firm = !!fuse || L.rule.talk || !!L.block; snuff(); lines = null; $('talk').hidden = true; tip(null); L.pl.pose = null; const o = a.plan(), far = Math.abs(o.x() - L.pl.x); L.go = { near: 3, wait: 0, ...o, a, firm, t: 0, v: o.crouch ? 60 : clamp(far / 1.5, o.fast ? 130 : 90, 210) }; mark_();
  }
  function mark_() { for (const a of acts) for (const e of [a.row, a.tag]) if (e) { e.classList.toggle('going', !!L.go && L.go.a === a); e.classList.toggle('not', !!L.go && L.go.a !== a); } }
  /* Where each number floats, every frame. Things off screen keep theirs at the edge you would walk towards. */
  function tags() {
    if (!acts.length) return; const c = view.css, W = view.w * c, feet = view.gy * c, talk = $('talk').hidden ? 60 : $('talk').getBoundingClientRect().bottom + 6, size = 38, now = near(), here = {}, side = { '-1': [], 1: [] }, done = [];
    const put = (a, l, t) => { a.tag.style.transform = `translate(${Math.round(l)}px, ${Math.round(t)}px)`; };
    for (const a of acts) { if (!a.tag) continue; const x = (a.x() - cam.x) * c, off = x < 8 ? -1 : x > W - 8 ? 1 : 0; a.tag.classList.toggle('near', !!now && now.a === a); a.tag.classList.toggle('off-l', off < 0); a.tag.classList.toggle('off-r', off > 0); if (off) side[off].push(a); else { const k = Math.round(a.x()), g = here[k] = here[k] || { x, y: 0, as: [] }; g.as.push(a); g.y = Math.max(g.y, a.y); } }
    for (const d of [-1, 1]) if (side[d].length) { const n = side[d].length, l = d < 0 ? 8 : W - size - 4, t = Math.max(talk, Math.min(feet - 40 * c - size, feet - 12 - n * size)); side[d].forEach((a, i) => put(a, l, t + i * size)); done.push({ l, w: size, t, h: n * size }); }
    for (const g of Object.values(here)) {
      const w = g.as.length * size, l = clamp(g.x - w / 2, 6, Math.max(6, W - w - 6)), want = Math.max(talk, feet - g.y * c - size), hits = t => done.find(d => l < d.l + d.w && d.l < l + w && t < d.t + d.h && d.t < t + size); let t = want;
      for (let h; (h = hits(t)) && t >= talk;) t = h.t - size; if (t < talk) { t = want; for (let h; (h = hits(t));) t = h.t + h.h; }
      done.push({ l, w, t, h: size }); g.as.forEach((a, i) => put(a, l + i * size, t));
    }
  }
  function search(t, p) {
    push(p.do, 1); const was = S.node, n = S.log.length, to = Core.search(S, p, Story); L.pl.act = null; if (to || S.node !== was) return arrive(was); Sound.play('find'); if (!t.keep) t.gone = 1; hud(); store();
    const l = S.log[n]; if (l) say([{ t: l.text, icon: l.got[0] || (l.shells ? 'shotgun' : null), title: l.got.length || l.shells ? 'Found: ' + [...l.got.map(i => Core.ITEMS[i].name), ...(l.shells ? [`${l.shells} shells`] : [])].join(', ') : p.label }], ready, true); else ready();
  }

  /* ================================================================ things you can use */
  function near() {
    if (!L || mode !== 'free' || !L.calm || L.go || L.block || L.rule.talk) return null; let best = null;
    for (const a of acts) { if (!a.thing || a.need.length) continue; const d = Math.abs(a.thing.x - L.pl.x); if (d < 27 && (!best || d < best.d - (a.look ? 0 : 8))) best = { x: a.thing.x, y: clamp(a.y, 58, 80), label: a.t, a, d }; }
    return best;
  }
  let tipNow = null; function tip(t) { const e = $('tip'); if (!t) { e.hidden = true; tipNow = null; return; } if (!tipNow || tipNow.label !== t.label) $('tipt').textContent = t.label; tipNow = t; e.hidden = false; const c = view.css, W = e.offsetWidth / 2 + 6; e.style.left = clamp((t.x - cam.x) * c, W, view.w * c - W) + 'px'; e.style.top = Math.max(96, (view.gy - t.y) * c) + 'px'; }

  /* ================================================================ fighting */
  function hurtMe(z) {
    const p = L.pl, r = L.rule; if (p.hurt > 0 || p.down) return; p.hurt = 1.1; p.hits++; p.act = null; p.vx = z.dir * 150; cam.shake = 6; stop = .07; Sound.play('hit'); blood(p.x, 24, z.dir, 9);
    if (!r.soft) { Core.hurt(S, 1); if (r.bites) Core.bite(S, 8); if (!r.bites && !r.hits) toast('It scratched you.'); } hud(); const n = Story[S.node], d = Core.doom(S);
    if (d || (r.live || L.brawl || L.loose) && r.hits && p.hits >= r.hits) { p.down = .01; mode = 'busy'; const f = L.brawl && find(r.attack); setTimeout(() => { if (L.pl !== p) return; if (d) outcome(d, 'Went down fighting'); else if (f) take(f); else outcome(n.game ? n.game.lose : r.lose || n.timer.to, n.title); }, 850); }
    else if (r.soft && r.hits) toast(r.hits - p.hits === 1 ? 'It nearly had you. You won’t get away with that again.' : 'Too close.');
  }
  function blood(x, y, dir, n) { for (let i = 0; i < n; i++) L.bits.push({ x, y: y + rnd(-6, 6), vx: dir * rnd(10, 90) + rnd(-20, 20), vy: rnd(20, 100), c: Math.random() < .6 ? '#8e2130' : '#c23a3a', s: Math.random() < .3 ? 2 : 1, l: 9 }); }
  function harm(z, dmg, dir, kick) {
    if (z.st === 'dead' || z.st === 'fall') return; z.hp -= dmg; z.kick = dir * kick; z.st = 'hurt'; z.t = 0; z.dir = -dir; blood(z.x, 28, dir, 6 + dmg * 3); stop = Math.max(stop, .045); Sound.play('good');
    if (z.hp <= 0) { z.st = 'fall'; L.kills++; cam.shake = Math.max(cam.shake, 2); }
  }
  function swing() {
    const p = L.pl, r = L.rule; if (mode !== 'free' || L.sneak || L.climb) return; if (L.calm) { const a = acts.find(a => L.block ? a.t === 'Fight it' : a.c && r.attack && r.attack.test(a.c.t)); if (a) pick(a); return; } if (p.act || p.cd > 0 || p.hurt > .6) return; Sound.start();
    if (arm === 'shotgun' && !S.shells) { Sound.play('empty'); toast('Empty. Switch weapon or run.'); p.cd = .3; return; }
    p.act = { k: arm, t: 0 }; if (arm !== 'shotgun') Sound.play('swing');
  }
  function strike(k) {
    const p = L.pl, r = L.rule, live = L.zs.filter(z => z.st !== 'dead' && z.st !== 'fall'), ahead = z => (z.x - p.x) * p.dir;
    if (k === 'shotgun') {
      S.shells--; hud(); Sound.play('shot'); cam.shake = 5; p.vx = -p.dir * 60; L.flash = .09; for (let i = 0; i < 7; i++) L.bits.push({ x: p.x + p.dir * 34, y: 27, vx: p.dir * rnd(200, 420), vy: rnd(-40, 60), c: '#ffe9a8', s: 1, l: .16 }); L.bits.push({ x: p.x, y: 28, vx: -p.dir * 40, vy: 90, c: '#d2332e', s: 2, l: 9 });
      if (!r.live) Core.loud(S, 1); live.filter(z => ahead(z) > -4 && ahead(z) < 165).sort((a, b) => ahead(a) - ahead(b)).slice(0, 3).forEach((z, i) => harm(z, ahead(z) < 80 ? 3 - (i > 1) : 2, p.dir, 130)); L.zs.forEach(z => { if (z.st === 'doze') z.st = 'walk'; }); return;
    }
    const reach = k === 'machete' ? 38 : 29, got = live.filter(z => ahead(z) > -8 && ahead(z) < reach).sort((a, b) => ahead(a) - ahead(b)).slice(0, k === 'machete' ? 2 : 1); if (!got.length) return;
    got.forEach(z => harm(z, k === 'machete' ? 2 : 1, p.dir, z.k === 'brute' ? 60 : 95)); L.zs.forEach(z => { if (z.st === 'doze') z.st = 'walk'; });
  }
  function foes(dt) {
    const p = L.pl, ease = mem.relaxed ? .65 : 1;
    for (const z of L.zs) {
      z.t += dt; z.stun = Math.max(0, z.stun - dt); if (z.kick) { z.x += z.kick * dt; z.kick *= Math.exp(-dt * 7); if (Math.abs(z.kick) < 4) z.kick = 0; }
      if (z.st === 'fall') { if (z.t > .28) { z.st = 'dead'; Sound.play('step'); } continue; } if (z.st === 'dead' || z.st === 'sleep') continue; if (z.st === 'hurt') { if (z.t > .34) z.st = 'walk'; continue; } if (z.st === 'doze') { if (!L.calm && L.rule.wake && p.x > L.rule.wake) { z.st = 'walk'; if (!L.woke) { L.woke = 1; Sound.play('groan'); } } continue; }
      if (z.stun) continue; if (L.rule.talk && L.lure === undefined) continue; if (z.post) { z.t -= dt * .6; continue; } const to = L.lure !== undefined ? L.lure : p.x, d = to - z.x, a = Math.abs(d); if (L.lure !== undefined) { if (a > 14 + z.v) { z.dir = Math.sign(d); z.x += z.dir * z.v * dt; } continue; } if (mode !== 'free') continue;
      /* while you are choosing they close in, but keep off until the time runs out */
      if (L.calm) { z.dir = Math.sign(d) || 1; const k = fuse ? fuse.left / fuse.sec : .7, keep = 44 + 60 * k + L.zs.indexOf(z) % 5 * 15; if (a > keep && !L.go) z.x += z.dir * z.v * dt; else z.t -= dt * .7; continue; }
      if (z.st === 'reach') { if (z.t > (mem.relaxed ? .75 : .46)) { z.st = 'bite'; z.t = 0; z.x += z.dir * 5; if (a < 33 && Math.sign(d || z.dir) === z.dir) hurtMe(z); else Sound.play('swing'); } continue; }
      if (z.st === 'bite') { if (z.t > .3) { z.st = 'walk'; z.cd = rnd(.5, 1); } continue; }
      z.cd -= dt; z.dir = Math.sign(d) || 1; if (a < 27 && z.cd <= 0) { z.st = 'reach'; z.t = 0; if (Math.random() < .3) Sound.play('groan'); } else if (a > 20) { const crowd = L.zs.some(o => o !== z && o.st !== 'dead' && (o.x - z.x) * z.dir > 0 && Math.abs(o.x - z.x) < 11); z.x += z.dir * z.v * ease * (crowd ? .35 : 1) * dt; }
    }
  }

  /* ================================================================ one step of the world */
  function step(dt) {
    L.t += dt; const p = L.pl, r = L.rule, free = mode === 'free', left = hold.left ? 1 : 0, right = hold.right ? 1 : 0; let mv = free && !p.down && !L.block && !L.rule.talk ? right - left : 0; p.t += dt; p.cd -= dt; p.hurt = Math.max(0, p.hurt - dt); if (p.down) p.down += dt; L.flash = Math.max(0, (L.flash || 0) - dt);
    for (const b of L.bits) { b.l -= dt; if (b.y > -7 || b.vy > 0) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 420 * dt; } else { b.vx = 0; } } L.bits = L.bits.filter(b => b.l > 0).slice(-160);
    if (L.climb) return free && climb(dt, mv); const sn = L.sneak; p.crouch = !!(sn && !sn.done && !r.sneak.tall && !r.sneak.hang) || free && !!hold.down || !!(L.go && L.go.crouch);
    let o = L.go, stride = 0; if (o && mv && !o.firm) { o = L.go = null; p.pose = null; mark_(); }
    if (o && free && !p.down) { o.t += dt; const d = o.x() - p.x; mv = 0; if (!o.on && Math.abs(d) > o.near && o.t < 6) { mv = Math.sign(d); stride = Math.min(o.v * dt, Math.abs(d) - o.near + .5); } else { if (!o.on) { if (o.face) p.dir = Math.sign(o.face.x - p.x) || p.dir; p.pose = o.pose; if (o.start) o.start(); if (L.go !== o) return; } o.on = (o.on || 0) + dt; if (o.on >= o.wait) { L.go = null; p.pose = null; mark_(); o.then(); if (L && L.pl === p) cameras(dt); return; } } }
    if (p.act) { const a = p.act, was = a.t; a.t += dt; const hit = a.k === 'shotgun' ? .03 : .13; if (was < hit && a.t >= hit && !a.show) strike(a.k); if (p.act === a && a.t > (a.k === 'shotgun' ? .42 : .34)) { p.act = null; p.cd = a.k === 'shotgun' ? .3 : .06; } mv *= .25; }
    if (p.hurt > .8) mv = 0; if (Math.abs(p.vx) > 3) { p.x += p.vx * dt; p.vx *= Math.exp(-dt * 7); }
    if (mv) { p.dir = mv; p.x += mv * (stride || (sn ? 40 : p.crouch ? 34 : 80) * dt); const w = p.walk; p.walk += dt * (sn || p.crouch ? 5 : stride ? 11 * Math.min(1.7, o.v / 90) : 11); if (Math.floor(w / 3) !== Math.floor(p.walk / 3) && !p.crouch) Sound.play('tread'); } else p.walk = 0;
    /* the flashlight's bright beam */
    p.shine = free && (hold.light && L.battery > 0 && !sn || !!(o && o.on && o.light)); L.battery = clamp(L.battery + (p.shine ? -dt / 1.6 : dt / 4), 0, 1); if (!L.battery) hold.light = false;
    if (p.shine) for (const z of L.zs) { const a = (z.x - p.x) * p.dir; if (a > 0 && a < 130 && z.st !== 'dead' && z.st !== 'fall' && z.st !== 'sleep') { if (!z.stun) z.lit = 0; z.stun = Math.max(z.stun, 1.3); if (z.st !== 'hurt') z.st = 'walk'; z.lit = (z.lit || 0) + dt; if (z.lit > .55 && r.shine && free && !L.go) return void take(find(r.shine)); } }
    foes(dt); if (L.pl !== p || mode === 'busy') return cameras(dt);
    for (const c of L.cast) { c.t += dt; if (c.go !== undefined) { c.dir = Math.sign(c.go - c.x); if (Math.abs(c.go - c.x) > 2) c.x += c.dir * 46 * dt; c.walk = 1; } else if (c.roam) { c.walk = Math.sin(c.t * .5) > -.4; c.dir = Math.sin(c.t * .23) > -.3 ? 1 : -1; if (L.go) c.walk = 0; if (c.walk && free) c.x = clamp(c.x + c.dir * 16 * dt, 330, 520); } else if (c.n === 'wade' && free && !r.talk && !c.watch && L.id !== 'collapse') { const d = p.x - c.x; c.walk = Math.abs(d) > 34; if (c.walk) { c.dir = Math.sign(d); c.x += c.dir * 72 * dt; } } else c.walk = 0; }
    if (free) {
      if (L.wave) { const w = L.wave, v = r.waves; w.next -= dt; if (r.live) w.left -= dt; if (w.next <= 0 && L.zs.filter(z => z.st !== 'dead').length < (L.calm ? 5 : 7)) { w.next = v.sec / v.n * (r.live ? .85 : 1.1); const side = v.both && w.out++ % 3 === 1 ? 1 : -1, x = clamp(p.x + side * (view.w / 2 + 30), -40, L.w + 40); foe(Math.floor(Math.random() * 4), x); L.zs.at(-1).v *= v.v; if (v.v > 1.5) L.zs.at(-1).hp = 2; } if (L.calm) w.left = v.sec; else if (L.kills >= v.n || r.live && w.left <= 0) return win(); }
      else if (L.scrap) { if (L.scrap.z.st === 'dead') { const { go } = L.scrap; L.scrap = null; L.calm = true; store(); say(['It stops moving. You wait to be sure. You’re sure.'], ready, true); L.go = go; return; } } else if (!L.calm && L.zs.length && (Story[S.node].game || r.win) && !sn && L.zs.every(z => z.st === 'dead')) return win();
      if (sn) sneaking(dt, sn, mv, r); else {
        if (L.calm && !r.talk) { if (r.wake && p.x > r.wake) { L.loose = 1; act('They all wake up at once.'); } else if (mv && !L.block) { const z = L.zs.find(z => z.post && !z.passed && z.st === 'walk' && (z.x - p.x) * mv > 0 && Math.abs(z.x - p.x) < 46); if (z && !(o && Math.abs(o.x() - p.x) < Math.abs(z.x - p.x) - 8)) return meet(z); } }
        if (L.menu && r.crouch && hold.down && !L.go) { L.spy += dt; if (L.spy > .4) return void take(find(r.crouch)); }
        const edge = p.x < 6 ? r.left : p.x > L.w - 6 ? r.right : null, c = edge && find(edge); if (p.x > L.w - 6 && r.dash) return win(); if (c && mv && take(c)) return; 
      }
    }
    if (L.pl === p) { p.x = clamp(p.x, 5, L.w - 5); cameras(dt); }
  }
  const win = () => { const n = Story[S.node]; mode = 'busy'; const p = L.pl; toast('You did it.'); setTimeout(() => { if (L.pl === p) outcome(n.game ? n.game.win : L.rule.win, n.title); }, 900); };
  function cameras(dt) { const span = L.w - view.w, want = span <= 0 ? span / 2 : clamp(L.pl.x + L.pl.dir * 22 - view.w / 2, 0, span); cam.x += (want - cam.x) * Math.min(1, dt * 5); if (span <= 0) cam.x = want; cam.shake = Math.max(0, cam.shake - dt * 14); }

  function sneaking(dt, s, mv, r) {
    const n = Story[S.node], human = n.game.human, p = L.pl; s.left -= dt * (s.phase === 1 && mem.relaxed ? .55 : 1);
    if (s.left <= 0) { s.phase = (s.phase + 1) % 3; s.left = s.phase === 0 ? rnd(1.3, 2.9) : s.phase === 1 ? .65 / n.game.speed : rnd(.9, 1.9); if (s.phase === 2 && !human) Sound.play('groan'); if (s.phase === 1) Sound.play('click'); }
    if (mv && s.phase === 2) { s.heat += dt * (mem.relaxed ? .9 : 1.7); cam.shake = 2; } else if (s.phase !== 2) s.heat = Math.max(0, s.heat - dt * .15); for (const c of L.cast) if (c.watch) c.dir = s.phase === 2 ? Math.sign(p.x - c.x) || -1 : c.away || 1;
    for (const z of L.zs) { z.st = 'sleep'; if (s.phase === 2) z.dir = Math.sign(p.x - z.x) || 1; }
    if (s.heat >= 1) { mode = 'busy'; p.hurt = 1; cam.shake = 6; Sound.play('hit'); setTimeout(() => { if (L.pl === p) outcome(n.game.lose, n.title); }, 700); } else if (p.x >= r.sneak.goal) win();
  }
  function climb(dt, mv) {
    const c = L.climb, n = Story[S.node], p = L.pl; if (mv && mv !== c.side) { c.side = mv; Sound.play('tread'); } c.hit = Math.max(0, c.hit - dt); if (!c.hit) c.y += dt * (mem.relaxed ? 34 : 50 + c.y * .035); p.walk += dt * 6; cam.shake = Math.max(0, cam.shake - dt * 14);
    for (const l of c.limbs) if (!l.done && c.y > l.y - 34) { l.done = 1; if (l.side === c.side) { l.broke = .01; c.miss++; c.hit = .5; cam.shake = 6; Sound.play('hit'); if (c.miss >= 3) { mode = 'busy'; p.down = .01; setTimeout(() => { if (L.pl === p) outcome(n.game.lose, n.title); }, 800); } else toast(3 - c.miss === 1 ? 'One more and you fall.' : 'It snaps under you.'); } else { c.n++; Sound.play('good'); } }
    if (mode === 'free' && c.y > c.limbs.at(-1).y + 20) win();
  }

  /* ================================================================ drawing */
  const Z = z => z.st === 'dead' ? 8 : z.st === 'fall' ? 7 : z.st === 'hurt' || z.stun ? 6 : z.st === 'reach' ? 4 : z.st === 'bite' ? 5 : z.st === 'doze' ? 9 + (Math.floor(z.t * 1.6) & 1) : z.st === 'sleep' ? L.sneak && L.sneak.phase === 2 && !Story[S.node].game.human ? 0 : 9 + (Math.floor(z.t * 1.4) & 1) : Math.floor(z.t * (z.v > 40 ? 9 : 5)) % 4;
  function me(p) { if (p.down) return p.down < .3 ? 17 : 18; if (p.hurt > .75) return 17; const a = p.act; if (a) return a.k === 'machete' ? a.t < .1 ? 12 : a.t < .2 ? 13 : 14 : a.k === 'shotgun' ? a.t < .16 ? 16 : 15 : a.t < .1 ? 10 : 11; if (p.pose) return p.pose === 'low' ? 8 : 11; if (p.crouch) return 8 + (Math.floor(p.walk) & 1); if (p.walk) return 2 + Math.floor(p.walk) % 6; if (arm === 'shotgun' && L.wave) return 15; const t = p.t % 3.4; return t > 3.25 ? 19 : Math.floor(p.t * 1.7) & 1; }
  const foot = (x, w) => box('rgba(12,6,20,.45)', x - w / 2, view.gy - 1, w, 2);
  function mark(x, y, k) { const c = k === 2 ? '#ff5a47' : '#ffd25e'; x = Math.round(x); box('#160f1c', x - 3, y - 1, 7, 13); box(c, x - 1, y + 1, 3, k === 2 ? 6 : 2); if (k === 2) box(c, x - 1, y + 8, 3, 2); else { box(c, x + 1, y + 1, 1, 4); box(c, x, y + 4, 1, 2); box(c, x, y + 8, 1, 2); } }
  function draw() {
    const G = view.gy; if (mode === 'title' || !L && !(S && Story[S.node].end)) return titleArt(); if (mode === 'end') return endArt(); const r = L.r, q = L.rule, p = L.pl, sh = still.matches ? 0 : cam.shake, kx = Math.round(rnd(-sh, sh) / 2), x0 = Math.round(cam.x) + kx, X = x => x - x0, set = Draw.SET[r.set];
    if (L.climb) return climbArt();
    const hang = q.sneak && q.sneak.hang ? 30 : 0, boat = r.set === 'boat'; Draw.back(r.set, boat ? L.t * 14 : x0, L.w); if (set.high) { prop('branch', X(200), G + 24); }
    for (const [n, x, y, front] of L.props) if (!front) prop(n, X(x), G + 2 - y, n === 'fire' || n === 'campfire' ? Math.floor(L.t * 8 + x) : n === 'truck' ? Math.floor(L.t * 9) : 0);
    for (const t of L.things) if (t.art && !t.gone) prop(t.art, X(t.x), G + 2 - (t.y || 0), t.anim ? Math.floor(L.t * 7) % 3 : 0); if (r.set === 'river') prop('boat', X(262), G + 30 + Math.round(Math.sin(L.t * 1.6))); if (r.set === 'bridge') for (let x = 32; x < L.w; x += 64) prop('rail', X(x), G + 2);
    if (S.node === 'bridgetwinkie') prop('twinkie', X(230), G); if (boat) { const y = G + 4 + Math.round(Math.sin(L.t * 1.5)); [[0, 40], [2, 95], [1, 330], [3, 380]].forEach(([k, x], i) => { const u = ((x - L.t * 14 * (1 + i * .05)) % 460 + 460) % 460 - 30; person('zombie' + k, Math.floor(L.t * 4 + i) % 4, X(u), y + 24, u < 200 ? 1 : -1, 36); }); person('player', 0, X(200), y + 3, 1, 46); prop('boat', X(200), y + 12); }
    for (const z of L.zs) if (z.st === 'dead') person(z.k === 'brute' ? z.k : 'zombie' + z.k, 8, X(z.x), G + 1, z.dir);
    for (const b of L.bits) box(b.c, X(b.x), G - b.y - b.s, b.s, b.s);
    const mine = () => { if (boat) return; if (!hang && !p.down) foot(X(p.x), 18); const low = q.sneak && q.sneak.low && L.sneak && !L.sneak.done ? q.sneak.low : 0, blink = p.hurt > 0 && !p.down && Math.floor(p.t * 14) & 1; if (blink) return; const f = hang ? 10 + (Math.floor(p.walk / 2) & 1) * -10 + 0 : me(p); person('player', hang ? (Math.floor(p.walk / 2) & 1 ? 0 : 10) : f, X(p.x), G + hang + low, p.dir, low ? 54 - low : 0); if (S.flags.rabbit && !p.down && !p.crouch && !hang) { const [w] = ATLAS.people.rabbit; g.save(); g.translate(X(p.x), 0); g.scale(p.dir, 1); g.drawImage(pic('rabbit'), 5, 10, 14, 11, -8, G - 26 + (f === 1 ? 1 : 0), 14, 11); g.restore(); } };
    if (hang) mine(); for (const c of L.cast) { if (c.n !== 'rabbit') foot(X(c.x), 18); person(c.n, c.down ? 8 : c.n === 'rabbit' ? (c.t % 2 < .6 ? Math.floor(c.t * 8) % 4 : 0) : c.walk && c.n === 'wade' ? 2 + Math.floor(c.t * 9) % 6 : Math.floor(c.t * 1.5) & 1, X(c.x), G, c.dir); }
    for (const z of [...L.zs].sort((a, b) => a.x - b.x)) if (z.st !== 'dead') { foot(X(z.x), 18); person(z.k === 'brute' ? z.k : 'zombie' + z.k, Z(z), X(z.x), G, z.dir); if (z.st === 'reach') mark(X(z.x) + z.dir * 4, G - (z.k === 'brute' ? 66 : 54), 2); }
    if (!hang) mine(); if (L.flash) { const d = p.dir, x = X(p.x) + d * 33; box('#fff8d8', x - 3 + d * 3, G - 31, 9, 5); box('#ffc85a', x + d * 9 - 4, G - 32, 8, 7); box('#fff8d8', x + d * 14 - 3, G - 30, 6, 3); }
    for (const [n, x, y, front] of L.props) if (front) prop(n, X(x), G + 2 - y);
    if (tail.length) for (const f of tail) { const x = ((f.x + Math.sin(L.t * f.s + f.p) * 14 - x0) % (view.w + 20) + view.w + 20) % (view.w + 20) - 10; if (!set.wall && Math.sin(L.t * 1.3 + f.p) > .1 && Draw.tod !== 'dawn') box('#d9e87a', x, G - f.y + Math.sin(L.t * f.s * 1.4) * 5, 1, 1); }
    /* light */
    const lv = set.dark ?? Draw.LEVEL[Draw.tod], ls = L.lights.filter(l => l[0] - x0 > -130 && l[0] - x0 < view.w + 130).map(([x, y, rad, c]) => [X(x), G - y, rad + (c === '#ff9a4a' ? Math.round(Math.sin(L.t * 9) * 2) * 2 : 0), c]); ls.push([X(p.x), G - 22 + hang, 34]); for (const c of L.cast) if (c.n === 'wade') ls.push([X(c.x), G - 14, 46, '#ffc85a']); if (L.flash) ls.push([X(p.x) + p.dir * 40, G - 28, 110, '#ffe0a0']);
    if (p.down || boat || hang || q.sneak && !q.sneak.tall) Draw.lights(lv, set.wall ? '#07050f' : Draw.SHADE[Draw.tod], ls); else Draw.lights(lv, set.wall ? '#07050f' : Draw.SHADE[Draw.tod], ls, { x: X(p.x) + p.dir * 16, y: G - (p.crouch ? 18 : 24), dir: p.dir, big: p.shine && Math.floor(L.t * 20) % 6 !== 0 });
    /* signs drawn over the dark */
    if (L.sneak) { const s = L.sneak, human = Story[S.node].game.human; if (s.phase) for (const c of human ? L.cast.filter(c => c.watch) : L.zs) if (s.phase === 2 || human || Math.floor(c.x) % 3) mark(X(c.x), G - 54, s.phase); if (s.heat > 0) { box('#160f1c', X(p.x) - 13, G - 52 + hang, 26, 5); box('#ff5a47', X(p.x) - 12, G - 51 + hang, 24 * Math.min(1, s.heat), 3); } const gx = X(q.sneak.goal), by_ = Math.round(Math.sin(L.t * 5) * 2); if (mode === 'free') arrow(gx + 8, G - 48 + by_); }
    if (L.wave && q.live) { const w = Math.min(140, view.w - 60), x = Math.round((view.w - w) / 2), y = Math.round(56 / view.css); box('#160f1c', x - 1, y - 1, w + 2, 6); box('#ff5a47', x, y, w * Math.max(0, 1 - Math.max(L.kills / q.waves.n, 1 - L.wave.left / q.waves.sec)), 4); }
    if (hold.light && L.battery < 1 || L.battery < .98 && !L.sneak) { box('#160f1c', X(p.x) - 9, G - 50, 18, 4); box('#ffe9a8', X(p.x) - 8, G - 49, 16 * L.battery, 2); }
    if (mode === 'free' && L.calm && !L.block) for (const a of acts) if (a.secret) twinkle(X(a.thing.x), G - Math.min(74, (a.thing.y || 0) + (a.thing.art ? Draw.size(a.thing.art)[1] / 2 : 16)), a.thing.x);
  }
  const pics = {}, pic = n => pics[n] || (pics[n] = Object.assign(new Image(), { src: `art/${n}.png` }));
  const tail = Array.from({ length: 14 }, () => ({ x: rnd(0, 500), y: rnd(12, 70), s: rnd(.4, 1), p: rnd(0, 6) }));
  function arrow(x, y) { x = Math.round(x); y = Math.round(y); box('#160f1c', x - 4, y - 1, 9, 8); for (let i = 0; i < 4; i++) box('#7fe0a8', x - 3 + i, y + 1 + i, 7 - i * 2, 1); }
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
    else if (k === 'heli') { Draw.tod = 'night'; Draw.back('lookout', 30, 9e9); const y = 78 + Math.sin(t) * 4; prop('heli', mid, y, Math.floor(t * 14)); box('#a3b2b8', mid - 6, y, 1, 46); person('player', 10, mid - 6, y + 74); if (w) { box('#a3b2b8', mid + 18, y, 1, 40); person('wade', 0, mid + 18, y + 72); } prop('flareball', mid - 74, 62 + t * 3 % 60, Math.floor(t * 8)); ls = [[mid - 74, 58 + t * 3 % 60, 110, '#ff5a47'], [mid, y - 16, 90]]; lv = .4; }
    else if (k === 'island') { Draw.tod = 'dawn'; Draw.back('sea', t * 6, 9e9); prop('island', mid + 50, G - 6); prop('jetty', mid + 6, G + 8); person('islander', Math.floor(t * 4) & 1, mid + 26, G - 12, -1); const y = G + 12 + Math.round(Math.sin(t * 1.5)); person('player', 0, mid - 66, y + 3, 1, 46); prop('boat', mid - 66, y + 12); }
    else if (k === 'cache') { Draw.back('cache', 0, 9e9); prop('shelf1', mid - 60, G + 2); prop('shelf3', mid - 8, G + 2); prop('bunk', mid + 60, G + 2); prop('lamp', mid, G - 92); person('player', Math.floor(t * 1.5) & 1, mid + 14, G, -1); if (rab) person('rabbit', 0, mid + 44, G - 34); ls = [[mid, G - 74, 120, '#ffd98a']]; lv = .4; }
    else if (k === 'shelter') { Draw.tod = 'dawn'; Draw.back('forest', 20, 9e9); prop('pine1', mid - 86, G + 2); prop('shelter', mid, G + 2); prop('logs', mid + 78, G + 2); person('player', Math.floor(t * 1.5) & 1, mid + 34, G); if (rab) person('rabbit', Math.floor(t * 6) % 9 < 4 ? Math.floor(t * 6) % 9 : 0, mid + 60, G); }
    else if (k === 'ride') { const zero = S.node === 'e_zero'; Draw.tod = zero ? 'blood' : 'dawn'; Draw.back('road', t * 62, 9e9); prop('pine2', ((300 - t * 62) % 520 + 520) % 520 - 60, G + 2); prop('sign', ((90 - t * 62) % 700 + 700) % 700 - 60, G + 2); const y = G + 14, f = Math.floor(t * 9); if (w) person('wade', 0, mid - 58, y - 15 + (f & 1), -1, 44); person(zero ? 'zombie0' : 'player', zero ? 0 : f % 24 ? 0 : 19, mid - 72, y - 14 + (f & 1), -1, 44); if (S.node === 'e_smuggle') person('rabbit', 0, mid - 66, y - 44, -1); prop('truck', mid, y, f); if (S.node === 'e_two') person('junie', 0, mid - 66, y - 15, -1, 44); }
    else { Draw.tod = 'dawn'; Draw.back('camp', 0, 9e9); for (const [n2, x, y] of R.gate.props) if (n2 !== 'truck') prop(n2, x - 160 + mid, G + 2 - y, n2 === 'campfire' ? Math.floor(t * 8) : 0); const go = 60 + Math.min(260, t * 14 % 600); prop('truck', mid + go + 130, G + 8, Math.floor(t * 9)); if (k === 'fence') { prop('chain', mid + 30, G + 2); prop('chain', mid + 94, G + 2); } person('player', Math.floor(t * 1.5) & 1, mid - 20, G); if (w) person('wade', Math.floor(t * 1.5) & 1, mid - 46, G); if (rab) person('rabbit', Math.floor(t * 6) % 11 < 4 ? Math.floor(t * 6) % 11 : 0, mid + 8, G); }
    Draw.lights(lv, Draw.SHADE[Draw.tod], ls);
  }
  const withWade = () => S.flags.wade === 'with';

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
  function clear() { snuff(); Sound.static(null); lines = panel = null; bagOpen = false; hold = {}; for (const k of ['talk', 'bag', 'toast']) $(k).hidden = true; wipeList(); tip(null); }
  function ending(n) {
    clear(); mode = 'end'; mem.ends[S.node] = 1; L = null; const nosy = Object.keys(R).flatMap(k => (R[k].things || []).filter(t => t.secret).map(t => k + ':' + t.spot)), got = nosy.filter(k => S.found[k]).length; Draw.t = 0; wipe = 1; Sound.wild = false; Sound.play(n.end === 'death' ? 'death' : 'win'); hud(); store(); $('game').dataset.mode = 'end';
    const i = mem.past.length - 1, back = j => { const p = mem.past[j]; mem.past.length = j; S = copy(p.s); L = null; arrive(); }; options = [...(i >= 0 ? [{ t: 'Go back one step', go: () => back(i) }] : []), { t: 'Wake up in the forest again', go: begin }];
    $('over').hidden = false; $('over').className = n.end; $('over').replaceChildren(el('p', { className: 'kind' }, `${{ win: 'You survived', odd: 'You made it this far', death: 'You died' }[n.end]}, ${Core.clock(S.time)}`), el('h2', { tabIndex: -1 }, n.name), ...n.text(S).map(t => el('p', {}, t[0].toUpperCase() + t.slice(1))), el('p', { className: 'kind' }, `Hidden things found tonight: ${got} of ${nosy.length}`), ...list(options),
      ...(mem.past.length ? [el('h3', {}, 'Your route'), el('p', {}, 'Tap a step to go back to it. The question marks are ways you’ve never tried.'), route(back)] : []), el('h3', {}, `Endings found: ${count()} of ${endings.length}`), gallery()); $('over').scrollTop = 0; $('over').querySelector('h2').focus({ preventScroll: true });
  }
  /* The night as a map: each place, what you did there, and a stub for every way you didn't go. */
  function route(back) {
    const out = []; mem.past.forEach((p, j) => {
      const n = Story[p.s.node], first = !j || mem.past[j - 1].s.node !== p.s.node, missed = p.side || !n.choices ? [] : n.choices(p.s).filter(c => c.t !== p.did);
      if (first) out.push(el('li', { className: 'place' }, el('small', {}, Core.clock(p.s.time)), n.title));
      out.push(el('li', { className: p.side ? 'side' : 'way' }, el('button', { onclick: () => back(j) }, p.did)));
      for (const c of missed) { const seen = mem.tried[p.s.node + '>' + c.t]; out.push(el('li', { className: 'stub' + (seen ? ' seen' : '') }, el('b', {}, seen ? '' : '?'), seen ? c.t : Core.missing(p.s, c).length ? 'Locked that time' : '')); }
    }); return el('ul', { className: 'trail' }, ...out);
  }
  function begin() { Sound.start(); mem.past = []; S = Core.fresh(); L = null; arm = 'fists'; known = ['fists']; Core.enter(S, 'clearing', Story); arrive(); }
  function title() {
    const saved = S && !Story[S.node].end ? S : S ? null : mem.run; clear(); mode = 'title'; S = null; L = null; mem.run = saved || null; Sound.wild = false; hud(); $('game').dataset.mode = 'title';
    options = [...(saved ? [{ t: `Carry on from ${Core.clock(saved.time)}`, go() { Sound.start(); S = saved; arrive(); } }] : []), { t: saved ? 'Start a new night' : 'Wake up', go: begin }]; const calm = el('input', { type: 'checkbox', id: 'relaxed', checked: mem.relaxed, onchange() { mem.relaxed = calm.checked; const run = mem.run; store(); mem.run = run; } });
    $('over').hidden = false; $('over').className = 'start'; $('over').replaceChildren(el('h2', {}, 'Last truck out'), el('p', {}, 'You wake up in a forest at nine at night with a flashlight and no idea how you got there. The last truck leaves at six.'), ...list(options), el('label', { className: 'opt' }, calm, 'Relaxed mode: slower zombies, no timers'),
      el('h3', {}, 'Controls'), el('p', {}, touch.matches ? 'Tap a choice, or the number floating over it, and you’ll go and do it. Tap the ground to walk. When it comes to a fight or a tight spot, buttons appear and it’s up to you.' : 'Pick a choice by number or click it, and you’ll go and do it. In a fight or a tight spot, it’s up to you.'), el('p', {}, 'Not everything is on the list. Look for things that sparkle.'), touch.matches ? '' : el('dl', {}, ...[['Walk', 'Arrow keys or A D'], ['Crouch', 'Down or S'], ['Choose', '1 to 9, or click'], ['Next, use what’s near', 'E, Space or Enter'], ['Attack', 'X or J'], ['Dazzle with your light', 'Hold C or L'], ['Switch weapon', 'Q'], ['Pockets', 'I']].flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])), el('h3', {}, `Endings found: ${count()} of ${endings.length}`), gallery()); $('over').scrollTop = 0;
  }

  /* ================================================================ input */
  const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down', KeyC: 'light', KeyL: 'light' }, USE = ['KeyE', 'Space', 'Enter', 'ArrowUp', 'KeyW'];
  function use() { Sound.start(); if (mode === 'talk') return advance(); if (mode !== 'free' || !L) return; if (lines && lines.n < lines.full.length) return advance(); if (performance.now() - menuAt < 500) return; const t = near(); if (t) pick(t.a); }
  function swap() { if (!S || mode !== 'free') return; const a = arms(); arm = a[(a.indexOf(arm) + 1) % a.length]; Sound.play('click'); hud(); }
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.code; if (e.target.type === 'text') { if (k === 'Enter') { const b = $('choices').querySelector('button'); if (b) b.click(); } return; } if (e.target.type === 'range' && /Arrow/.test(k)) return;
    if (panel && panel.key && /\d$/.test(k)) { panel.key(k.at(-1)); return; } if (bagOpen) { if (k === 'KeyI' || k === 'Escape') { bagOpen = false; bag(); } return; } if (k === 'Escape' && S && mode !== 'title') return title(); if (k === 'KeyI' && mode === 'free') { bagOpen = true; hold = {}; return bag(); }
    if (/^Digit[1-9]$/.test(k) && !e.repeat) { const c = mode === 'free' && acts.find(a => a.k === +k.at(-1)); if (c) return pick(c); const o = options[k.at(-1) - 1]; if (o && (mode === 'title' || mode === 'end')) return o.go(); return; }
    if (mode === 'talk' || mode === 'free') { if (USE.includes(k)) { if (e.target.closest && e.target.closest('button') && k !== 'KeyE' && k !== 'ArrowUp' && mode === 'free') return; e.preventDefault(); if (!e.repeat) use(); return; } if (mode === 'free' && !e.repeat && (k === 'KeyX' || k === 'KeyJ')) return swing(); if (!e.repeat && k === 'KeyQ') return swap(); if (KEYS[k]) { e.preventDefault(); if (!e.repeat || KEYS[k] !== 'light') hold[KEYS[k]] = true; } }
  });
  addEventListener('keyup', e => { if (KEYS[e.code]) hold[KEYS[e.code]] = false; }); addEventListener('blur', () => { hold = {}; });
  $('pad').querySelectorAll('button').forEach(b => { const k = b.dataset.k, on = v => { if (k === 'hit') { if (v) { if (mode === 'talk') advance(); else swing(); } } else hold[k] = v; b.classList.toggle('down', v); }; b.addEventListener('pointerdown', e => { e.preventDefault(); Sound.start(); on(true); try { b.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => on(false)); b.addEventListener('contextmenu', e => e.preventDefault()); });
  $('tip').addEventListener('click', use); $('talk').addEventListener('click', e => { if ((mode === 'talk' || lines && lines.last) && !e.target.closest('button')) advance(); });
  /* Tapping the scene: a thing does its choice, bare ground walks there. */
  $('scene').addEventListener('click', e => {
    if (mode === 'talk') return use(); if (mode !== 'free' || !L || !L.calm || L.block || L.rule.talk || L.go && L.go.firm) return; const x = e.offsetX / view.css + cam.x, up = view.gy - e.offsetY / view.css;
    const a = acts.filter(a => a.thing && !a.need.length && Math.abs(a.thing.x - x) < 20 && up > -14 && up < a.y + 6).sort((a, b) => Math.abs(a.thing.x - x) - Math.abs(b.thing.x - x) || !!b.look - !!a.look)[0]; if (a) return pick(a);
    const to = clamp(x, 14, L.w - 14); L.go = { x: () => to, near: 3, wait: 0, t: 0, v: clamp(Math.abs(to - L.pl.x) / 1.5, 80, 200), then() {} }; mark_();
  });
  $('arm').addEventListener('click', e => { swap(); e.currentTarget.blur(); }); $('open').addEventListener('click', () => { if (mode !== 'free') return; bagOpen = !bagOpen; hold = {}; bag(); }); $('quit').addEventListener('click', title);
  const muted = () => { $('mute').textContent = mem.mute ? 'Sound off' : 'Sound on'; $('mute').setAttribute('aria-pressed', String(mem.mute)); Sound.mute(mem.mute); }; $('mute').addEventListener('click', e => { mem.mute = !mem.mute; muted(); store(); e.currentTarget.blur(); });

  /* ================================================================ the loop */
  const fit = () => Draw.resize(mode === 'title' || mode === 'end' ? innerWidth <= 720 ? innerHeight * .54 : 0 : innerWidth <= 720 && innerHeight > innerWidth ? Math.max(170, innerHeight * .37) : touch.matches ? 150 : 130); let fitted = '';
  function frame(now) {
    requestAnimationFrame(frame); let dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (document.hidden) return; const k = [innerWidth, innerHeight, mode === 'title' || mode === 'end', touch.matches].join(); if (k !== fitted) { fitted = k; fit(); }
    $('game').dataset.mode = mode; $('game').dataset.play = L && mode === 'free' && !L.calm ? 'act' : ''; Draw.t += dt; if (lines) type(dt); if (toastAt && now > toastAt) { $('toast').hidden = true; toastAt = 0; } if (fuse && !bagOpen && L && !(lines && lines.n < lines.full.length)) { L.left = fuse.left -= dt; $('fuse').hidden = false; $('fuse').firstElementChild.style.width = Math.max(0, fuse.left / fuse.sec * 100) + '%'; if (fuse.left <= 0) { const f = fuse.end; snuff(); f(); } } if (panel) panel(dt);
    if (stop > 0) { stop -= dt; } else if (L && !bagOpen) { step(dt); } if (L && mode === 'free' && !bagOpen) { const t = near(); tip(t && t.a.secret ? t : null); tags(); } else if (tipNow) tip(null); draw();
    if (wipe > 0) { wipe -= dt * 2.6; const n = 10, s = Math.ceil(view.w / 16); for (let y = 0; y < view.h; y += s) for (let x = 0; x < view.w; x += s) if ((x / s * 7 + y / s * 11) % n / n < wipe) box('#0b0812', x, y, s, s); }
  }
  muted(); Draw.ready.then(() => { title(); requestAnimationFrame(frame); $('game').classList.add('up'); });
  window.claude?.hot?.snapshot?.(() => ({ run: S && !Story[S.node].end ? S : null, past: mem.past })); window.claude?.hot?.ready?.(d => { if (d && d.run) { mem.run = d.run; mem.past = d.past || []; if (mode === 'title') title(); } });
  window.__game = { get S() { return S; }, get L() { return L; }, get mode() { return mode; }, get acts() { return acts; }, pick, get arm() { return arm; }, set arm(v) { arm = v; hud(); }, hold: k => { hold = k; }, use, swing, advance, set(node, patch = {}) { S = Object.assign(Core.fresh(), patch); mem.past = []; L = null; Core.enter(S, node, Story); arrive(); } };
}
