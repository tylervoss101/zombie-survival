/* The action scenes: strike, shoot, sneak, radio, keypad.
   start(type, opts, env) returns an object the stage can draw. env.done(true or false) ends it. */
var Games = (() => {
  const { zed, line, oval, rect, glow } = Scenes;
  const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const hold = (b, on) => { b.addEventListener('pointerdown', e => { e.preventDefault(); on(true); try { b.setPointerCapture(e.pointerId); } catch (x) { /* the pointer has already gone */ } }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(k, () => on(false)); };

  function strike(o, env) {
    const rate = env.relaxed ? .6 : 1, zone = o.zone + (env.relaxed ? .1 : 0), allow = o.miss + (env.relaxed ? 1 : 0);
    let hits = 0, miss = 0, p = 0, dir = 1, at = .5, cool = 0, over = false;
    const place = () => { at = .15 + Math.random() * .7; }; place();
    const mark = make('i', { className: 'mark' }), area = make('i', { className: 'area' }), bar = make('div', { className: 'bar' }, area, mark), tally = make('p', { className: 'tally' }), btn = make('button', { className: 'big', textContent: o.verb });
    const act = () => {
      if (cool > 0 || over) return; cool = .28;
      if (Math.abs(p - at) <= zone / 2) { hits++; env.sound('good'); env.stage.hit(10, false); place(); } else { miss++; env.sound(o.climb ? 'swing' : 'hit'); env.stage.hit(20, true); }
      show(); if (hits >= o.need) finish(true); else if (miss >= allow) finish(false);
    };
    const finish = w => { over = true; setTimeout(() => env.done(w), 420); };
    const show = () => { tally.textContent = `${hits} of ${o.need} landed. ${Math.max(0, allow - miss)} ${allow - miss === 1 ? 'mistake' : 'mistakes'} left.`; };
    btn.addEventListener('pointerdown', e => { e.preventDefault(); act(); }); btn.addEventListener('click', e => { if (!e.detail) act(); });
    env.box.append(bar, tally, btn); show();
    return { type: 'strike', help: `Press when the marker is over the bright patch. Space works too.`, key: d => d && act(),
      tick(dt) { cool -= dt; if (over) return; p += dir * dt * o.speed * rate * (1 + hits * .12); if (p > 1) { p = 1; dir = -1; } if (p < 0) { p = 0; dir = 1; } mark.style.left = p * 100 + '%'; area.style.left = (at - zone / 2) * 100 + '%'; area.style.width = zone * 100 + '%'; } };
  }

  function shoot(o, env) {
    const s = env.state, slow = env.relaxed ? .65 : 1, zs = [], bits = [];
    let left = o.sec, kills = 0, hurtN = 0, cool = 0, spawned = 0, next = 0, over = false, shell = s.shells;
    const aim = { x: 500, y: 380 }, keys = {}, tally = make('p', { className: 'tally' }), btn = make('button', { className: 'big', textContent: 'Fire' });
    const scale = z => .34 + z.d * 1.75, feet = z => 440 + z.d * 300, X = z => 500 + (z.x - 500) * (.55 + z.d * .6);
    const show = () => { tally.textContent = `${shell} ${shell === 1 ? 'shell' : 'shells'}. Hold out ${Math.ceil(left)} more seconds.`; };
    const finish = w => { over = true; s.shells = shell; setTimeout(() => env.done(w), 500); };
    const fire = () => {
      if (over || cool > 0) return; if (!shell) { env.sound('empty'); return; }
      shell--; cool = .42; env.sound('shot'); env.stage.hit(26, false);
      for (const z of zs) { if (z.dead) continue; const k = scale(z), dx = aim.x - X(z), dy = aim.y - (feet(z) - 135 * k); if (Math.abs(dx) < 34 * k + 34 && Math.abs(dy) < 95 * k + 22) { const head = dy < -10 * k; z.hp -= head ? 2 : 1; z.d = Math.max(0, z.d - .1); if (z.hp <= 0) { z.dead = .01; kills++; } for (let i = 0; i < 12; i++) bits.push({ x: aim.x, y: aim.y, vx: (Math.random() - .5) * 420, vy: -Math.random() * 360, r: 3 + Math.random() * 6 * k, l: .7 }); } }
      show(); if (kills >= o.count) finish(true);
    };
    btn.addEventListener('click', fire); env.box.append(tally, btn); show();
    return { type: 'shoot', help: 'Tap or click a zombie to shoot it. Head shots count double. Arrow keys aim and Space fires.',
      down(x, y) { aim.x = x; aim.y = y; fire(); }, move(x, y) { aim.x = x; aim.y = y; }, key(d, c) { if (c === 'Space') d && fire(); else keys[c] = d; },
      tick(dt) {
        cool -= dt; for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt; b.l -= dt; } while (bits.length && bits[0].l <= 0) bits.shift();
        aim.x = Math.max(200, Math.min(800, aim.x + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 460 * dt)); aim.y = Math.max(120, Math.min(600, aim.y + ((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)) * 380 * dt));
        for (const z of zs) if (z.dead) z.dead += dt * 2.4;
        if (over) return; left -= dt; next -= dt;
        if (next <= 0 && spawned < o.count) { next = o.sec / o.count * .8; zs.push({ x: 270 + Math.random() * 460, d: 0, id: spawned++, hp: 1 + (spawned % 4 === 0 ? 1 : 0), v: (.13 + Math.random() * .06) * (o.fast || 1) * slow }); zs.sort((a, b) => a.d - b.d); }
        for (const z of zs) { if (z.dead) continue; z.d += z.v * dt * (.7 + z.d); if (z.d >= 1) { z.dead = 1; hurtN++; Core.hurt(s, 1); Core.bite(s, 8); env.sound('hit'); env.stage.hit(30, true); env.refresh(); if (hurtN >= 3 || s.hp <= 0) return finish(false); } }
        if (left <= 0) finish(true); show();
      },
      draw(g, t) {
        for (const z of [...zs].sort((a, b) => a.d - b.d)) { if (z.dead >= 1) continue; const k = scale(z); g.save(); if (z.dead) { g.globalAlpha = 1 - z.dead; g.translate(X(z), feet(z)); g.rotate(z.dead * 1.3 * (z.id % 2 ? 1 : -1)); g.translate(-X(z), -feet(z)); } zed(g, X(z), feet(z), k, z.id, t, { reach: z.d * .9 }); g.restore(); }
        for (const b of bits) oval(g, '#8e2429', b.x, b.y, b.r);
        g.strokeStyle = '#fbeedd'; g.lineWidth = 4; g.beginPath(); g.arc(aim.x, aim.y, 30, 0, 7); g.stroke(); oval(g, '#ff5a47', aim.x, aim.y, 4.5); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) line(g, '#fbeedd', 4, [[aim.x + a * 22, aim.y + b * 22], [aim.x + a * 42, aim.y + b * 42]]);
      } };
  }

  function sneak(o, env) {
    let p = 0, heat = 0, go = false, phase = 0, left = 1.6, over = false; /* 0 looking away, 1 about to turn, 2 looking */
    const fill = make('i', { className: 'fill' }), hot = make('i', { className: 'hot' }), says = make('p', { className: 'tally', role: 'status' }), btn = make('button', { className: 'big', textContent: 'Hold to move' });
    env.box.append(make('div', { className: 'bar' }, fill), make('div', { className: 'bar thin' }, hot), says, btn);
    const words = o.human ? ['Looking away. Move.', 'Starting to turn…', 'Looking right at you. Freeze.'] : ['Looking away. Move.', 'A head is turning…', 'They’re looking. Freeze.'];
    const show = () => { says.textContent = words[phase]; env.box.dataset.phase = phase; }; show();
    hold(btn, v => { go = v; });
    const G = { type: 'sneak', look: 0, help: 'Hold the button, or Space, to move. Let go before they look at you.', key: (d, c) => { if (c === 'Space') go = d; },
      tick(dt) {
        if (over) return; left -= dt * (phase === 1 && env.relaxed ? .55 : 1);
        if (left <= 0) { phase = (phase + 1) % 3; left = phase === 0 ? 1.1 + Math.random() * 1.7 : phase === 1 ? .62 / o.speed : .9 + Math.random() * 1.1; if (phase === 2 && !o.human) env.sound('groan'); G.look = phase === 2 ? 1 : 0; show(); }
        if (go) { p += dt * .155; if (phase === 2) { heat += dt * (env.relaxed ? .9 : 1.7); env.stage.shake = 5; } } else if (phase !== 2) heat = Math.max(0, heat - dt * .12);
        fill.style.width = Math.min(100, p * 100) + '%'; hot.style.width = Math.min(100, heat * 100) + '%';
        if (heat >= 1) { over = true; env.stage.hit(30, true); env.sound('hit'); setTimeout(() => env.done(false), 500); } else if (p >= 1) { over = true; env.done(true); }
      },
      draw(g) { if (phase === 1) { glow(g, '#ffd25e', 500, 120, 110, .7); } if (phase) { const c = phase === 1 ? '#ffd25e' : '#ff5a47'; oval(g, '#17070c', 500, 120, 60, 34); oval(g, '#fbeedd', 500, 120, 50, phase === 1 ? 10 : 25); oval(g, c, 500, 120, phase === 1 ? 9 : 19); oval(g, '#17070c', 500, 120, phase === 1 ? 4 : 9); } } };
    return G;
  }

  function radio(o, env) {
    let ok = 0, over = false, f = 90; const read = make('p', { className: 'tally', role: 'status' }), dial = make('input', { type: 'range', min: 88, max: 108, step: .1, value: 90, id: 'dial', ariaLabel: 'Radio frequency' }), quit = make('button', { className: 'plain', textContent: 'Give up on it' });
    const near = () => Math.max(0, 1 - Math.abs(f - o.freq) / 2.2);
    dial.addEventListener('input', () => { f = +dial.value; }); quit.addEventListener('click', () => { if (!over) { over = true; env.done(false); } }); env.box.append(dial, read, quit);
    return { type: 'radio', help: 'Drag the dial until the static clears, then hold it there.', stop: () => Sound.static(null),
      tick(dt) { if (over) return; const n = near(); Sound.static(1 - n); read.textContent = `${f.toFixed(1)} FM. ${n > .8 ? 'A woman’s voice. Hold it there.' : n > .3 ? 'There’s someone under the noise.' : 'Static.'}`; ok = n > .8 ? ok + dt : 0; if (ok > 1.5) { over = true; env.sound('find'); env.done(true); } },
      draw(g, t) { const n = near(); rect(g, '#0c1a17', 250, 268, 500, 130, 8); g.strokeStyle = n > .8 ? '#ffd25e' : '#6fc7b2'; g.lineWidth = 3.5; g.beginPath(); for (let x = 0; x <= 480; x += 4) { const clean = Math.sin(x * .07 + t * 7) * Math.sin(x * .013 + t * 2) * 44, y = 333 + clean * n + (Math.random() - .5) * 84 * (1 - n); x ? g.lineTo(260 + x, y) : g.moveTo(260, y); } g.stroke(); const X = 260 + (f - 88) / 20 * 480; line(g, '#ff5a47', 4, [[X, 274], [X, 392]]); } };
  }

  function keypad(o, env) {
    let code = '', over = false; const read = make('p', { className: 'code', role: 'status', textContent: '– – –' }), pad = make('div', { className: 'pad' }), quit = make('button', { className: 'plain', textContent: 'Leave it for now' });
    const show = () => { read.textContent = [0, 1, 2].map(i => code[i] || '–').join(' '); };
    const press = d => { if (over || code.length > 2) return; code += d; env.sound('click'); show(); if (code.length === 3) setTimeout(() => { if (over) return; if (code === o.code) { over = true; env.sound('find'); env.done(true); } else { env.sound('hit'); env.stage.hit(8, true); code = ''; read.textContent = 'Wrong code'; } }, 350); };
    '1234567890'.split('').forEach(d => { const b = make('button', { textContent: d }); b.addEventListener('click', () => press(d)); pad.append(b); }); quit.addEventListener('click', () => { if (!over) { over = true; env.done(false); } }); env.box.append(read, pad, quit);
    return { type: 'keypad', help: '', key(d, c) { const m = /(\d)$/.exec(c); if (d && m) press(m[1]); }, tick() {} };
  }
  return { start: (type, o, env) => ({ strike, shoot, sneak, radio, keypad })[type](o, env) };
})();
