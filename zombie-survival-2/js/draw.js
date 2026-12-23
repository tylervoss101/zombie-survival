/* The stage: rooms, people walking in and out, snow. Everything comes from the sprite sheets in art/.
   One canvas pixel is one art pixel; the page scales it up by a whole number. */
const Stage = (() => {
  const img = {}, cv = document.getElementById('scene'), g = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)');
  for (const n of ['props', 'land', ...Object.keys(ATLAS.people)]) { img[n] = new Image(); img[n].src = `art/${n}.png`; }
  const view = { w: 320, h: 180, css: 4, gy: 120 }; let T = 0, last = 0, tod = 'dusk', want = 120, cur = null, next = null, black = 0;
  const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  /* props are placed by their middle and their foot, measured from the middle of the stage */
  function prop(n, x, y, f = 0) { const a = ATLAS.props[n], [sx, sy, w, h] = a[f % a.length]; g.drawImage(img.props, sx, sy, w, h, Math.round(view.w / 2 + x - w / 2), Math.round(y - h), w, h); }
  function land(n, y, shift = 0) { const [sx, sy, w, h] = ATLAS.land[n][0]; let x = Math.round((view.w / 2 + shift) % w) - w; for (; x < view.w; x += w) g.drawImage(img.land, sx, sy, w, h, x, Math.round(y), w, h); }
  /* the floor, and whatever is under it all the way down the window */
  const UNDER = { ground_concrete: '#3c3846', ground_stone: '#312c40', ground_snow: '#8098bc', ground_ice: '#78a8c4', ground_top: '#5b6575', ground_field: '#403038' };
  function floor(n, y) { if (UNDER[n]) { box(UNDER[n], 0, y + 50, view.w, view.h); return land(n, y); } const [sx, sy, w] = ATLAS.land[n][0]; land(n, y); for (let r = y + 54; r < view.h; r += 48) for (let x = Math.round(view.w / 2) % w - w; x < view.w; x += w) g.drawImage(img.land, sx, sy + 6, w, 48, x, Math.round(r), w, 48); }
  function person(n, f, x, y, dir = 1) { const [w, h, , mid, foot] = ATLAS.people[n]; g.save(); g.translate(Math.round(view.w / 2 + x), Math.round(y) - foot); if (dir < 0) g.scale(-1, 1); g.drawImage(img[n], f * w, 0, w, h, -mid, 0, w, h); g.restore(); }
  const crowd = (n, y, k) => land(n, y, still.matches ? 0 : Math.round(Math.sin(T * .7 + k) * 1.2));

  const inside = (w, under) => G => { box({ wall_cache: '#252c34', wall_cellar: '#241a22', wall_lab: '#223040', wall_ward: '#35504e', wall_school: '#2e3f44' }[w], 0, 0, view.w, G - 146); land(w, G - 150); floor(under, G - 3); };
  const sky = (G, up = 0) => { box({ dusk: '#2b2350', night: '#0d1128', dawn: '#4d5a92' }[tod], 0, 0, view.w, view.h); land('sky_' + tod, G - 150 - up); if (tod === 'night') prop('moon', 88, G - 100 - up); if (tod === 'dawn') prop('sun', -60, G - 50 - up); };
  /* back: the backdrop, set: [prop, x, height above the floor], folk: people who are simply there */
  const PLACE = {
    room: { back: inside('wall_cache', 'ground_concrete'), set: [['bed', -84, 0], ['chair', 22, 0], ['door', 108, 0], ['lampwall', -10, 100]] },
    mess: { back: inside('wall_school', 'ground_lino'), set: [['garland', -96, 112], ['garland', 96, 112], ['kitchen', 128, 0], ['tree', -118, 0]], folk: [['woman', -52, -5], ['man', -4, -5], ['band', 44, -5, -1]], front: [['table', 0, -3]] },
    corridor: { back: inside('wall_cache', 'ground_concrete'), set: [['down', -86, 0], ['mess', 2, 0], ['up', 88, 0], ['lampwall', -42, 98], ['lampwall', 45, 98]] },
    crest: { back: G => { sky(G, 34); land('peaks_' + tod, G - 128); land('specks', G - 62); floor('ground_top', G - 6); }, set: [], front: [['rail', -128, 2], ['rail', 0, 2], ['rail', 128, 2]], snow: 1 },
    crowd: { back: G => { sky(G, 10); land('far_' + tod, G - 110); land('ground_snow', G - 44); box('#8098bc', 0, G + 16, view.w, 90); crowd('crowd0', G - 78, 0); crowd('crowd0', G - 68, 2); crowd('crowd1', G - 56, 1); crowd('crowd2', G - 46, 3); }, set: [], snow: 1 },
    gate: { back: G => { sky(G); land('far_' + tod, G - 104); land('ground_snow', G - 36); crowd('crowd0', G - 72, 0); crowd('crowd1', G - 62, 1); crowd('crowd2', G - 53, 2); floor('ground_snow', G - 3); }, set: [['gate', -128, 0], ['gate', 0, 0], ['gate', 128, 0], ['floodlight', 118, 0], ['speaker', -110, 0]], snow: 1 },
    radio: { back: inside('wall_lab', 'ground_tile'), set: [['rack0', -112, 0], ['rack1', -62, 0], ['rack2', 62, 0], ['rack0', 112, 0], ['micdesk', 0, 0]] },
    control: { back: inside('wall_cache', 'ground_tile'), set: [-125, -75, -25, 25, 75, 125].map(x => ['wheel', x, 0]).concat([['lampwall', 0, 100]]) },
    gallery: { back: inside('wall_cellar', 'ground_stone'), set: [['pipe', -74, 4], ['marks', -2, 38], ['celldoor', 88, 0], ['tray', 58, -3], ['barrel', -118, 0]] },
    clinic: { back: inside('wall_ward', 'ground_tile'), set: [['shelf', -104, 0], ['gurney', -44, 0], ['cow', 26, 56], ['scale', 74, 0], ['shelf2', 120, 0], ['iv', -76, 0]] },
    dispatch: { back: inside('wall_lab', 'ground_tile'), set: [['switchboard', 0, 48], ['workdesk', 0, 0]], red: 1 },
    flood: { back: G => { sky(G, 20); land('peaks_' + tod, G - 128); floor('ground_snow', G - 3); }, set: [['spill', -320, 2], ['spill', 0, 2], ['spill', 320, 2]] },
    dawn: { back: G => { sky(G); land('peaks_' + tod, G - 84); land('far_' + tod, G - 74); floor('ground_field', G - 3); }, set: [['campfire', 84, 0]], folk: [['man', 108, 2, -1], ['woman', 62, 0], ['calebwoke', -96, 0], ['man', -120, 1]] },
    lake: { back: G => { sky(G); land('peaks_' + tod, G - 84); floor('ground_ice', G - 5); }, set: [['pine1', 124, 0], ['pine2', -120, 0]], snow: .4 },
  };
  /* what's different at particular moments */
  const AT = {
    wake: { with: 'idris' }, co_b: { set: [['boat', 128, 0]] }, ce1: { set: [['cello', 48, -8]] },
    e_church: { set: [['throne', -28, -2]] }, e_harrow: { folk: [['band', 60, 6, -1], ['band', 88, 8, -1]], set: [['tuba', 80, 14]] }, e_splash: { set: [['boat', 24, 4]] }, e_cold: { set: [['freezer', -72, 0]] }, e_queue: { set: [['ticketdesk', 26, -10]], folk: [['zombie0', 66, 8, -1], ['zombie2', 88, 8, -1], ['zombie1', 110, 8, -1], ['zombie3', 132, 8, -1]] },
    e_oats: { folk: [['zombie0', -76, 6], ['zombie1', 84, 6, -1], ['zombie3', 110, 7, -1]] }, e_tuba: { folk: [['band', -60, 8], ['band', -86, 8], ['zombie2', -112, 8], ['zombie1', -136, 8]], set: [['tuba', -50, 12]] }, e_nap: { folk: [['bear', 52, 8, -1]] }, e_choir: { set: [['cello', -58, -6]], folk: [['idris', -72, 8]] },
    e_pizza: { set: [['van', 96, -8]], folk: [['kid', 36, 8, -1]] }, e_coast: { set: [['phonebox', 70, 0]] }, e_general: { folk: [['zombie0', -70, 8], ['zombie1', -92, 8], ['zombie2', -114, 8], ['zombie3', -136, 8]] }, e_answered: { folk: [['zombie2', -70, 5]] }, e_low: { folk: [['band', 70, 8, -1], ['band', 94, 8, -1]], set: [['tuba', 90, 14]] },
  };
  const SAME = { caleb: 'calebwoke', calebwoke: 'caleb', nell: 'nellwoke', nellwoke: 'nell', ruth: 'ruthdead', ruthdead: 'ruth', casey: 'caseydead', caseydead: 'casey' };
  const half = () => view.w / 2 + 30, blank = (name, node, t) => ({ name, at: AT[node] || {}, tod: t, folk: [], you: null, talk: null });
  function enter(s) { cur = s; tod = s.tod; if (s.at.with) s.folk.push({ n: s.at.with, x: 22, to: 22, dir: -1 }); if (!s.you) s.you = { n: 'casey', x: still.matches ? -30 : -half(), to: -30, dir: 1 }; if (s.first) { const f = s.first; s.first = null; talk(...f); } }
  /* Go to a place. Walking there means Casey leaves on one side and comes in on the other. */
  function go(name, node, t) { if (cur && !next && cur.name === name) { cur.at = AT[node] || {}; tod = cur.tod = t; return; } const s = blank(name, node, t); if (!cur || still.matches) return enter(s); if (next) { next = s; return; } next = s; cur.talk = null; cur.you.to = half(); }
  /* Somebody speaks or appears. New people walk up; the ones already here make room. */
  function talk(who, mood, says) {
    const s = next || cur; if (!s) return; if (next) { next.first = [who, mood, says]; const a = cur.folk.find(p => p.n === who); /* coming with you */ if (a) { a.to = half() + 34; next.came = who; } return; } if (!who) { s.talk = null; return; }
    if (who === 'casey' || who === 'caseydead') { s.you.n = who; s.talk = { a: s.you, mood, t: 0 }; return; }
    if (s.you.n === 'caseydead' && s.name !== 'room' && s.name !== 'crowd' && s.name !== 'crest') s.you.n = 'casey';
    let a = s.folk.find(p => p.n === who); if (!a && SAME[who] && (a = s.folk.find(p => p.n === SAME[who]))) a.n = who; if (!a) { a = { n: who, x: still.matches ? 24 : s.came === who ? 34 - half() : half() + s.folk.length * 10, dir: -1 }; s.folk.push(a); }
    s.folk = [a, ...s.folk.filter(p => p !== a)].slice(0, 3); s.folk.forEach((p, i) => { p.to = [22, 58, 92][i]; if (still.matches) p.x = p.to; }); s.talk = { a, mood, t: 0, says };
  }
  function walk(a, dt, v) { const d = a.to - a.x; if (Math.abs(d) < v * dt) { a.x = a.to; a.go = false; a.dir = a.home; } else { a.x += Math.sign(d) * v * dt; a.dir = Math.sign(d); a.go = true; } }
  const frame = (a, k) => a.go ? 2 + Math.floor(T * 11) % 6 : still.matches ? 0 : Math.floor(T * 1.6 + k * .37) % 2;
  const flakes = Array.from({ length: 80 }, (_, i) => ({ x: i * 97 % 640, y: i * 53 % 240, v: 9 + i % 4 * 5, d: i % 7 }));

  function draw(now) {
    requestAnimationFrame(draw); const dt = Math.min(.1, (now - last) / 1000); if (dt < .03 || !cur || cv.offsetParent === null) return; last = now; T += dt;
    view.gy += Math.abs(want - view.gy) < 1 || still.matches ? want - view.gy : (want - view.gy) * Math.min(1, dt * 9);
    if (next) { black = Math.min(1, black + dt * 2.2); if (black >= 1) { const s = next; next = null; enter(s); } } else black = Math.max(0, black - dt * 3);
    const s = cur, P = PLACE[s.name], G = Math.round(view.gy), F = G + 10; P.back(G); for (const [n, x, y] of P.set) prop(n, x, G - y, n === 'spill' ? Math.floor(T * 7) % 2 : Math.floor(T * 8) % 4);
    (P.folk || []).forEach(([n, x, y, d], i) => person(n, frame({}, i), x, G + y, d)); for (const [n, x, y] of P.front || []) prop(n, x, G - y);
    if (P.snow || s.at.snow) flakes.forEach((f, i) => { if (i > 80 * P.snow) return; if (!still.matches) { f.y = (f.y + f.v * dt) % (view.h + 4); f.x = (f.x + Math.sin(T + f.d) * 6 * dt + 640) % 640; } if (f.x < view.w) box(f.v > 18 ? '#ffffff' : '#c4d4e4', f.x, f.y, f.v > 18 ? 2 : 1, f.v > 18 ? 2 : 1); });
    for (const [n, x, y] of s.at.set || []) prop(n, x, F - y); (s.at.folk || []).forEach(([n, x, y, d], i) => person(n, frame({}, i + 3), x, G + y, d));
    s.you.home = 1; walk(s.you, dt, next ? 150 : 105); s.folk.forEach(a => { a.home = -1; walk(a, dt, 110); }); [...s.folk].reverse().forEach((a, i) => person(a.n, frame(a, i + 1), a.x, F, a.dir)); person(s.you.n, frame(s.you, 0), s.you.x, F, s.you.dir);
    if (s.talk) { s.talk.t += dt; const a = s.talk.a, h = ATLAS.people[a.n]; if (!a.go && (s.talk.says || s.talk.mood !== 'calm')) prop('say_' + s.talk.mood, a.x + (a === s.you ? 4 : -4), F - (a.n === 'pip' ? 31 : a.n === 'boyd' ? 52 : 44) - (still.matches ? 0 : s.talk.t < .14 ? 0 : s.talk.t < .28 ? 4 : 2)); }
    if (P.red) { g.globalAlpha = .16 + (still.matches ? 0 : Math.sin(T * 3) * .05); box('#ff3020', 0, 0, view.w, view.h); g.globalAlpha = 1; if (Math.sin(T * 6) < 0) box('#3a2420', view.w / 2 + 30, G - 88, 7, 5); }
    if (black) { const n = Math.ceil(black * 8) / 8; box('#0b0812', 0, 0, view.w, view.h * n / 2); box('#0b0812', 0, view.h - view.h * n / 2, view.w, view.h * n / 2 + 1); }
  }
  /* pad: how much of the bottom the words cover; base: how much they usually do, so the size stays put */
  function size(pad, base) {
    const b = cv.parentElement.getBoundingClientRect(), d = devicePixelRatio || 1; if (b.width < 2) return; const k = Math.max(1, Math.round(Math.min((b.height - base) * d / 118, b.width * d / 212))), w = Math.ceil(b.width * d / k), h = Math.ceil(b.height * d / k); view.css = k / d;
    if (w !== cv.width || h !== cv.height) { cv.width = view.w = w; cv.height = view.h = h; g.imageSmoothingEnabled = false; view.gy = 0; }
    cv.style.width = w * view.css + 'px'; cv.style.height = h * view.css + 'px';
    want = Math.round(h - pad / view.css - 17); if (!view.gy) view.gy = want;
  }
  requestAnimationFrame(draw);
  return { go, talk, size, PLACE, AT, get tod() { return tod; }, reset() { cur = next = null; black = 0; }, img, get now() { return { place: (next || cur || {}).name, moving: !!next, folk: cur ? cur.folk.map(f => f.n) : [], you: cur && cur.you.x }; } };
})();
