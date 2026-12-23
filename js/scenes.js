/* All the scenes, drawn as pixel art on a 320 x 205 grid. Positions use a 1000 x 640 space, so one
   art pixel is 3.125 units. Each scene is a stack of layers.
   Layers are painted once per visit, then slid against each other for depth.
   Actors (zombies, the rabbit, fire, fog) are drawn live on top. */
var Scenes = (() => {
  const W = 1000, H = 640, PAD = 70, UNIT = 3.125, INK = '#160f1c', TAU = Math.PI * 2;

  /* ---- colour: the sky moves from dusk to teal night to a blood-red hour to dawn ---- */
  const KEYS = [
    [0,    { top: '#43264f', bot: '#f07a5c', far: '#9c4a5e', mid: '#5c2b4c', near: '#23111f', glow: '#ffd9a0' }],
    [.28,  { top: '#062129', bot: '#2f8580', far: '#1f5f61', mid: '#113f46', near: '#06191e', glow: '#e9f5d8' }],
    [.52,  { top: '#07191f', bot: '#1f5c60', far: '#174449', mid: '#0d2d33', near: '#041216', glow: '#e9f5d8' }],
    [.76,  { top: '#1c0911', bot: '#a3363a', far: '#6b2531', mid: '#3d1520', near: '#17070c', glow: '#ffb59a' }],
    [1,    { top: '#46578f', bot: '#ffcf9f', far: '#c08a8c', mid: '#70496a', near: '#2b1a33', glow: '#fff3d0' }]];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const fade = (h, a) => `rgba(${rgb(h).join()},${a})`;
  function palette(t) {
    t = Math.max(0, Math.min(1, t));
    let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
    const [a, A] = KEYS[i], [b, B] = KEYS[i + 1], k = Math.max(0, Math.min(1, (t - a) / (b - a))), o = {};
    for (const c in A) o[c] = mix(A[c], B[c], k);
    return o;
  }
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---- drawing helpers ---- */
  const poly = (g, c, p) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
  const path = (g, c, d) => { g.fillStyle = c; g.fill(new Pix.Shape(d)); };
  const rect = (g, c, x, y, w, h, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const oval = (g, c, x, y, rx, ry = rx, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
  const line = (g, c, w, p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => i ? q.length > 2 ? g.quadraticCurveTo(...q) : g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
  const glow = (g, c, x, y, r, a = 1) => { const z = g.createRadialGradient(x, y, 0, x, y, r); z.addColorStop(0, fade(c, a)); z.addColorStop(1, fade(c, 0)); g.fillStyle = z; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const down = (g, a, b, y0 = 0, y1 = H) => { const z = g.createLinearGradient(0, y0, 0, y1); z.addColorStop(0, a); z.addColorStop(1, b); return z; };

  const solid = (g, edge, rim, fn) => { g.group(); fn(); g.ungroup(edge, rim); };

  function sky(g, p, r, o = {}) {
    g.fillStyle = down(g, p.top, p.bot, -PAD, H * .8); g.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2);
    for (let i = 0; i < 90; i++) { g.globalAlpha = r() * .7; rect(g, p.glow, r() * W, r() * 300, UNIT, UNIT); } g.globalAlpha = 1;
    const mx = o.mx ?? 660, my = o.my ?? 170, mr = o.mr ?? 74;
    glow(g, p.glow, mx, my, mr * 3.6, .35); oval(g, p.glow, mx, my, mr);
    g.globalAlpha = o.sun ? 0 : .1; [[-.3, -.2, .24], [.25, .3, .32], [.32, -.38, .13], [-.35, .42, .15]].forEach(([a, b, c]) => oval(g, p.mid, mx + a * mr, my + b * mr, c * mr)); g.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { g.globalAlpha = .16; const x = r() * W, y = 90 + r() * 260, w = 140 + r() * 240; oval(g, p.far, x, y, w, 9 + r() * 9); oval(g, p.far, x + w * .3, y - 9, w * .5, 9); } g.globalAlpha = 1;
  }
  function pine(g, x, y, h, c, r) {
    const w = h * .23, n = 7; rect(g, c, x - h * .018, y - h * .2, h * .036, h * .24);
    g.fillStyle = c; g.beginPath(); g.moveTo(x, y - h);
    for (let i = 1; i <= n; i++) { const yy = y - h + h * .9 * i / n, ww = w * i / n * (.8 + r() * .4); g.quadraticCurveTo(x + ww * .3, yy - h * .05, x + ww, yy + h * .02); g.lineTo(x + ww * .42, yy - h * .012); }
    for (let i = n; i >= 1; i--) { const yy = y - h + h * .9 * i / n, ww = w * i / n * (.8 + r() * .4); g.lineTo(x - ww * .42, yy - h * .012); g.lineTo(x - ww, yy + h * .02); g.quadraticCurveTo(x - ww * .3, yy - h * .05, x - w * (i - 1) / n * .35, yy - h * .9 / n); }
    g.fill();
  }
  const pines = (g, c, r, n, base, h0, h1) => { for (let i = 0; i < n; i++) solid(g, null, .1, () => pine(g, -PAD + (W + PAD * 2) * (i + r() * .8) / n, base + r() * 24, h0 + r() * (h1 - h0), c, r)); };
  function ground(g, c, y, r, amp = 14, c2) {
    g.fillStyle = c2 ? down(g, c, c2, y, H + PAD) : c; g.beginPath(); g.moveTo(-PAD, H + PAD); g.lineTo(-PAD, y);
    for (let x = -PAD; x <= W + PAD; x += 80) g.quadraticCurveTo(x + 40, y + (r() - .5) * amp * 2, x + 80, y + (r() - .5) * amp);
    g.lineTo(W + PAD, H + PAD); g.fill();
  }
  function grass(g, c, y, r, n = 120, h = 26) { for (let i = 0; i < n; i++) { const x = -PAD + r() * (W + PAD * 2), k = h * (.5 + r()), l = (r() - .5) * 18, yy = y + r() * 14; line(g, c, 1, [[x, yy + 6], [x + l, yy - k]]); } }
  function trunk(g, x, w, c, edge, r) {
    path(g, c, `M${x - w * .8} ${H + PAD}Q${x - w * .45} ${H - 60} ${x - w * .42} 300L${x - w * .36} ${-PAD}H${x + w * .36}L${x + w * .42} 300Q${x + w * .45} ${H - 60} ${x + w * .9} ${H + PAD}Z`);
    line(g, edge, 3, [[x + w * .38, -PAD], [x + w * .4, 300], [x + w * .5, H - 40]]);
    for (let i = 0; i < 9; i++) { const y = r() * H; line(g, edge, 1.4, [[x + (r() - .6) * w * .5, y], [x + (r() - .6) * w * .5, y + 40 + r() * 50]]); }
    for (let i = 0; i < 3; i++) { const y = 40 + r() * 260, d = r() < .5 ? -1 : 1; line(g, c, 9 - i * 2, [[x, y + 30], [x + d * w, y, x + d * (w + 60 + r() * 60), y - 30 - r() * 40]]); }
  }
  function ferns(g, c, r, n = 9, y = H + 20) { for (let i = 0; i < n; i++) { const x = -PAD + (W + PAD * 2) * (i + r()) / n; for (let k = -3; k <= 3; k++) { const ex = x + k * 34, ey = y - 92 + Math.abs(k) * 16 + r() * 10; line(g, c, 4, [[x, y], [x + k * 12, y - 80, ex, ey]]); for (let q = 1; q < 6; q++) { const t = q / 6, px = x + (ex - x) * t, py = y + (ey - y) * t - 20 * Math.sin(t * 3); line(g, c, 3, [[px - 9 * (1.2 - t), py - 7], [px, py], [px + 9 * (1.2 - t), py - 7]]); } } } }

  /* ---- people ---- */
  const SKIN = ['#a3b48c', '#8fae9f', '#b8ad86', '#9aa3a8'], CLOTH = ['#a8483f', '#d9b45b', '#4f7f86', '#cfc4b0', '#7a5a86', '#5f7a4d'];
  function person(g, x, y, k, o = {}) {
    const t = o.t || 0, z = o.zombie !== false, a = t * (z ? 1.7 : 1) + (o.ph || 0), sw = Math.sin(a) * (z ? 1 : .15), id = o.id || 0;
    const skin = o.skin || (z ? SKIN[id % 4] : '#d9a27e'), shirt = o.shirt || CLOTH[id % 6], leg = o.legs || ['#39414f', '#4a3b34', '#2f4544'][id % 3];
    const dk = c => mix(c, '#101018', .42), lt = c => mix(c, '#ffffff', .22), reach = o.reach || 0;
    g.save(); g.translate(x, y); g.scale(k * (o.flip ? -1 : 1), k);
    g.globalAlpha *= .4; oval(g, '#000000', 0, 0, 46, 8); g.globalAlpha /= .4;
    g.rotate(sw * (z ? .045 : .02)); g.group();
    /* legs */
    const st = Math.sin(a) * 7;
    line(g, dk(leg), 19, [[-11, -84], [-16, -44, -15 - st * .4, -8]]); line(g, leg, 19, [[12, -84], [19, -42, 16 + st * .4, -8]]);
    path(g, '#1c1719', `M${-31 - st * .4} 0q0-13 14-13h9v13zM${8 + st * .4} 0v-13h10q14 0 15 13z`);
    if (z) { g.fillStyle = dk(leg); poly(g, skin, [[9, -52], [25, -50], [21, -38], [12, -41]]); }
    /* far arm, body, near arm */
    const arm = (d, up) => {
      const sx = d * 27, sy = -148, ex = d * (40 - reach * 12) + sw * 4, ey = z ? -128 - up * 26 + sw * 6 : -112, hx = z ? d * (34 - reach * 20) + sw * 9 : d * 32, hy = z ? -104 - up * 74 + Math.sin(a + d) * 6 + reach * 14 : -80;
      line(g, d < 0 ? dk(shirt) : shirt, 17, [[sx, sy], [ex, ey]]); line(g, d < 0 ? mix(skin, '#101018', .22) : skin, 12, [[ex, ey], [hx, hy]]);
      oval(g, skin, hx, hy, 9 + reach * 6); if (z) for (let f = -2; f <= 2; f++) line(g, skin, 4 + reach * 2, [[hx, hy], [hx + f * (4 + reach * 3), hy - (up > .3 ? 17 : -17) * (1 - Math.abs(f) * .1) * (1 + reach * .5)]]);
    };
    arm(-1, z ? (o.arms ?? .55) : 0);
    const hem = z ? 'L25-74L18-84L10-70L2-80L-7-68L-14-79L-25-72' : 'L28-68H-28';
    path(g, shirt, `M-14-163Q-33-161-34-146L-27-108${hem.replace('L25', 'L-25').includes('H-28') ? 'L-28-68H28' : 'L-25-72L-14-79L-7-68L2-80L10-70L18-84L25-74'}L27-108L34-146Q33-161 14-163Z`);
    g.save(); g.clip(new Pix.Shape('M-36-166H-4L-10-60H-36Z')); path(g, dk(shirt), 'M-14-163Q-33-161-34-146L-27-108L-25-72L-14-79L-7-68L2-80L2-163Z'); g.restore();
    if (z) { path(g, '#6e1f24', id % 2 ? 'M2-134q16-8 20 8q-4 18-16 14q-12-6-4-22z' : 'M-9-160q9 16 18 0q5 26-4 38q-10-4-14-38z'); if (id % 3 === 0) for (let i = 0; i < 3; i++) line(g, lt(skin), 3, [[8, -104 + i * 8], [22, -106 + i * 8]]); }
    if (o.coat) { path(g, o.coat, 'M-15-164Q-38-160-38-144L-34-48H-8L-5-160ZM15-164Q38-160 38-144L34-48H8L5-160Z'); path(g, dk(o.coat), 'M-15-164Q-38-160-38-144L-34-48H-22L-20-160Z'); }
    arm(1, z ? (o.arms ?? .55) + .15 : 0);
    /* head */
    g.save(); g.translate(sw * 4, -162); g.rotate((z ? .16 : 0) * Math.sin(a * .7 + id) + (o.tilt || 0)); g.scale(1.28, 1.28);
    rect(g, dk(skin), -8, -8, 16, 18, 4);
    const jaw = z ? 5 + Math.sin(a * 1.3) * 4 + reach * 7 : 0;
    if (z) { path(g, mix(skin, '#101018', .2), `M-17-14Q-15 ${6 + jaw} 0 ${8 + jaw}Q15 ${6 + jaw} 17-14Z`); path(g, '#3a0f14', `M-12-13Q-10 ${1 + jaw} 0 ${2 + jaw}Q10 ${1 + jaw} 12-13Z`); for (let i = -2; i < 3; i++) rect(g, '#e9e0bd', i * 4.6 - 1.6, -13, 3.4, 5 - Math.abs(i % 2), 1); }
    path(g, skin, z ? 'M-22-34Q-23-58 0-59Q23-58 22-34Q21-20 14-12H-14Q-21-20-22-34Z' : 'M-20-34Q-21-58 0-58Q21-58 20-34Q19-8 0-3Q-19-8-20-34Z');
    g.save(); g.clip(new Pix.Shape('M-24-62H-7Q-14-34-8-8H-24Z')); path(g, mix(skin, '#101018', .25), 'M-22-34Q-23-58 0-59Q23-58 22-34Q21-20 14-12H-14Q-21-20-22-34Z'); g.restore();
    if (z) {
      oval(g, '#231a22', -9, -35, 7.5, 7); oval(g, '#231a22', 10, -34, 7, 7.5);
      const e = o.look === 0 ? '#5d5a50' : '#fff6c8'; oval(g, e, -8, -34, 3.2); oval(g, e, 10, -33, 3); if (o.look !== 0) { oval(g, '#a3201f', -8, -34, 1.2); oval(g, '#a3201f', 10, -33, 1.2); }
      poly(g, '#231a22', [[-2, -24], [1, -28], [4, -24], [1, -22]]);
      if (id % 4 !== 2) for (let i = -4; i < 5; i++) line(g, ['#2c2024', '#59402f', '#8b8577'][id % 3], 5, [[i * 4.4, -54 + Math.abs(i) * 1.7], [i * 5.4 + (id % 3) - 1, -62 + Math.abs(i) * 2.6 + (i * 7 % 3) * 2]]);
      if (id % 5 === 1) { path(g, '#d96a78', 'M9-58q10-4 11 8q-8 6-13 1z'); }
    } else {
      oval(g, '#241a1c', -8, -32, 2.6); oval(g, '#241a1c', 8, -32, 2.6); line(g, '#5b3a2a', 3, [[-13, -39], [-4, -39]]); line(g, '#5b3a2a', 3, [[4, -39], [13, -39]]);
      if (o.beard !== false) { path(g, '#7d6a58', 'M-20-30Q-21 0 0 5Q21 0 20-30Q14-20 8-21Q0-25-8-21Q-14-20-20-30Z'); line(g, '#5b2a28', 2.6, [[-5, -14], [0, -12, 5, -14]]); } else line(g, '#7a3a34', 2.6, [[-6, -15], [0, -13, 6, -15]]);
      if (o.cap) { path(g, o.cap, 'M-22-42Q-22-64 0-64Q22-64 22-42Z'); path(g, dk(o.cap), 'M-22-42Q-22-64-4-64Q-12-54-10-42Z'); path(g, dk(o.cap), 'M-24-43Q0-52 26-43Q28-36 22-37Q0-44-22-37Z'); } else path(g, o.hair || '#4a2f2a', 'M-22-26Q-28-64 0-64Q28-64 22-26Q18-46 6-48Q-12-46-22-26Z');
    }
    g.restore(); g.ungroup(INK, .22); g.restore();
  }
  /* props get the same outline as people */
  const boxed = fn => (g, ...a) => solid(g, INK, .22, () => fn(g, ...a));
  const zed = (g, x, y, k, id, t, o) => person(g, x, y, k, { id, t, ph: id * 1.9, ...o });
  const wade = (g, x, y, k, t, o) => person(g, x, y, k, { zombie: false, t, cap: '#f0782f', coat: '#6d5a42', shirt: '#cdbd98', legs: '#34414d', ...o });

  function _rabbit(g, x, y, k, t) {
    const tw = Math.sin(t * 9) * 1.4, ear = Math.sin(t * 1.3) > .8 ? .25 : 0, c = '#e9dccb', d = '#c3ab98';
    g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha = .4; oval(g, '#000000', 0, 2, 62, 9); g.globalAlpha = 1;
    oval(g, '#fff8ee', 52, -26, 14); oval(g, d, 14, -34, 48, 36); oval(g, c, 10, -38, 46, 34); oval(g, d, 34, -10, 26, 11); oval(g, c, 32, -13, 25, 10);
    const e = (a, s) => { g.save(); g.translate(-32, -82); g.rotate(a); oval(g, s ? c : d, 0, -32, 10, 34); oval(g, '#e79a94', 0, -30, 4.5, 25); g.restore(); };
    e(.22 + ear, 0); e(-.12, 1); oval(g, c, -34, -66, 27, 24); oval(g, '#fff8ee', -48, -56, 13, 11);
    oval(g, '#241a1c', -38, -70, 4.6, 5.4); oval(g, '#ffffff', -39.5, -72, 1.7); poly(g, '#d9716e', [[-62, -62 + tw * .4], [-54, -62 + tw * .4], [-58, -57 + tw * .4]]);
    for (const i of [-4, 0, 4]) line(g, '#fff8ee', 1, [[-52, -56 + i * .5], [-76, -58 + i * 2 + tw]]);
    oval(g, c, -26, -8, 13, 8); oval(g, c, -46, -10, 11, 7);
    g.restore();
  }
  const finger = (g, x, y, k = 1) => { g.save(); g.group(); g.translate(x, y); g.scale(k, k); g.rotate(-.12); rect(g, '#b8ad86', -34, -9, 56, 18, 9); path(g, '#e3dcc0', 'M-33-4q-2-5 5-5h9v9h-9q-5 0-5-4z'); rect(g, '#8e2429', 17, -10, 9, 20, 4); rect(g, '#f4ead0', 23, -4, 10, 8, 3); line(g, '#97895f', 1.5, [[-6, -7], [-4, 0, -6, 7]]); g.ungroup(INK, .2); g.restore(); };
  function flame(g, x, y, k, t) { for (const [c, s, o] of [['#e4472b', 1, 0], ['#ff8a33', .7, 1], ['#ffe08a', .38, 2]]) { const w = 34 * k * s, h = 96 * k * s * (1 + .16 * Math.sin(t * 9 + o + x)), l = Math.sin(t * 5 + x + o) * 12 * k; path(g, c, `M${x - w} ${y}Q${x - w * 1.1} ${y - h * .5} ${x + l * .4} ${y - h * .62}Q${x + l} ${y - h * .8} ${x + l * 1.5} ${y - h}Q${x + w * .5} ${y - h * .66} ${x + w} ${y - h * .3}Q${x + w * 1.1} ${y} ${x} ${y + 6}Z`); } }
  function tents(g, x, y, k, on = 1, n = 5) { for (let i = 0; i < n; i++) { const X = x + i * 84 * k, Y = y + (i % 2) * 12 * k, c = ['#ffd58a', '#ffb87a', '#ffe3ad'][i % 3]; if (on) glow(g, '#ffd58a', X, Y - 20 * k, 90 * k, .4); poly(g, on ? c : '#8d6f72', [[X - 48 * k, Y], [X, Y - 66 * k], [X + 48 * k, Y]]); poly(g, on ? mix(c, '#a0442e', .45) : '#6a5060', [[X - 48 * k, Y], [X, Y - 66 * k], [X - 12 * k, Y]]); poly(g, '#4a2430', [[X - 2 * k, Y], [X + 6 * k, Y - 40 * k], [X + 18 * k, Y]]); } }
  function _truck(g, x, y, k, lights = true) {
    g.save(); g.translate(x, y); g.scale(k, k);
    path(g, '#4f6148', 'M-150-40V-150Q-60-172 40-150V-40Z'); path(g, '#64785a', 'M-150-150Q-60-172 40-150V-128Q-60-146-150-128Z'); for (let i = 0; i < 5; i++) line(g, '#3c4b38', 3, [[-150 + i * 47, -158 + Math.abs(i - 2) * 4], [-150 + i * 47, -46]]);
    path(g, '#57694f', 'M44-40V-126H96L118-86L150-78V-40Z'); path(g, '#bfe0dc', 'M56-90V-116H90L106-88Z'); rect(g, '#2a2f2b', -156, -46, 310, 16, 4);
    for (const w of [-110, -50, 108]) { oval(g, '#191616', w, -22, 24); oval(g, '#8a8578', w, -22, 10); }
    oval(g, '#fff3d0', 148, -60, 7); if (lights) { g.globalAlpha = .22; poly(g, '#fff3d0', [[150, -66], [420, -120], [420, 20], [150, -52]]); g.globalAlpha = 1; }
    g.restore();
  }
  function _busOut(g, x, y, k, p) {
    g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha = .45; oval(g, '#000000', 0, 2, 270, 16); g.globalAlpha = 1;
    path(g, '#e2dccb', 'M-250-30V-160Q-250-190-220-190H226Q252-190 256-160L262-30Z'); path(g, '#c23f36', 'M-250-84H259L262-30H-250Z'); path(g, '#9b2f2c', 'M-250-48H261L262-30H-250Z');
    for (let i = 0; i < 6; i++) { rect(g, '#22323a', -232 + i * 62, -172, 52, 62, 6); g.globalAlpha = .35; poly(g, '#9fc4c0', [[-228 + i * 62, -114], [-204 + i * 62, -168], [-190 + i * 62, -168], [-214 + i * 62, -114]]); g.globalAlpha = 1; }
    line(g, '#e2dccb', 2, [[-80, -168], [-66, -140], [-84, -118]]); rect(g, '#171c22', 146, -170, 48, 138, 4); path(g, '#c8d6cf', 'M146-170L132-160V-26L146-32Z');
    path(g, '#22323a', 'M206-170H240Q246-168 248-156L250-104H206Z'); rect(g, '#1b1512', 196, -188, 54, 16, 3); g.fillStyle = '#ffd25e'; g.font = '14px'; g.textAlign = 'center'; g.fillText('108', 223, -175.5);
    g.font = '46px'; g.fillStyle = '#fbeedd'; g.fillText('108', -30, -42);
    for (const w of [-170, 100]) { oval(g, '#171315', w, -26, 32); oval(g, '#7d776c', w, -26, 14); }
    path(g, '#7a1d20', 'M-120-110q8 10 4 30q-6 18-10-4q-4-14 6-26zM-104-108q6 6 2 18q-6 4-6-6z');
    g.restore();
  }
  function _houseOut(g, x, y, k) {
    g.save(); g.translate(x, y); g.scale(k, k); rect(g, '#8c7467', -110, -130, 220, 132); rect(g, '#6d5750', -110, -130, 70, 132); for (let i = 1; i < 8; i++) line(g, '#5c4943', 1.5, [[-110, -130 + i * 16], [110, -130 + i * 16]]);
    poly(g, '#3f2b33', [[-134, -124], [-70, -214], [74, -214], [134, -124]]); poly(g, '#573a42', [[-20, -124], [74, -214], [134, -124]]); rect(g, '#5a4144', 40, -238, 26, 50);
    glow(g, '#ffc76b', 50, -76, 120, .5); rect(g, '#ffd98f', 26, -102, 48, 46, 2); line(g, '#4a3438', 4, [[50, -102], [50, -56]]); line(g, '#4a3438', 4, [[26, -79], [74, -79]]); rect(g, '#2b1f26', -84, -102, 40, 42, 2); line(g, '#a08474', 6, [[-88, -96], [-40, -66]]); line(g, '#a08474', 6, [[-88, -66], [-40, -94]]);
    rect(g, '#33232a', -20, -78, 34, 80, 3); oval(g, '#d9b45b', 8, -38, 3); g.restore();
  }
  function _boat(g, x, y, k, oar) { g.save(); g.translate(x, y); g.scale(k, k); path(g, '#5d3528', 'M-112-26Q0-6 116-34Q104 20 64 24H-66Q-100 18-112-26Z'); path(g, '#a5603b', 'M-112-26Q0-6 116-34L112-18Q0 10-108-12Z'); path(g, '#2e1a1a', 'M-96-24Q0-8 100-31Q40-34-20-32Q-60-32-96-24Z'); rect(g, '#c07a4a', -30, -32, 18, 22, 3); rect(g, '#c07a4a', 36, -34, 18, 20, 3); if (oar) { line(g, '#d8a868', 6, [[-40, -60], [70, 40]]); oval(g, '#d8a868', 80, 50, 9, 22, -.8); } g.restore(); }

  const rabbit = boxed(_rabbit), truck = boxed(_truck), busOut = boxed(_busOut), houseOut = boxed(_houseOut), boat = boxed(_boat), knife = boxed(_knife), cake = boxed(_cake);

  /* ---- scene layers. Each entry is [depth, paint(g, palette, random)] ---- */
  const woodsBack = o => [[.15, (g, p, r) => sky(g, p, r, o)], [.35, (g, p, r) => { pines(g, p.far, r, 20, 420, 170, 330); ground(g, p.far, 410, r); }], [.6, (g, p, r) => { pines(g, p.mid, r, 11, 480, 260, 430); ground(g, p.mid, 465, r); grass(g, p.mid, 470, r, 140); }]];
  const floor = (g, p, r) => { ground(g, mix(p.mid, p.near, .55), 500, r, 12, p.near); grass(g, mix(p.mid, p.near, .55), 506, r, 170, 24); };
  const frame = [1.25, (g, p, r) => { trunk(g, 60, 110, p.near, mix(p.near, p.bot, .3), r); trunk(g, 955, 130, p.near, mix(p.near, p.bot, .3), r); ferns(g, p.near, r); }];
  const forest = (extra = () => {}, o) => [...woodsBack(o), [.85, (g, p, r) => { floor(g, p, r); extra(g, p, r); }], frame];
  const room = (wall, low, extra) => [[.4, (g, p, r) => { g.fillStyle = down(g, wall, mix(wall, '#0c0a0e', .5)); g.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2); extra(g, p, r); }], [1, (g, p, r) => low(g, p, r)]];
  const shelf = (g, x, y, w, n, r, cs = ['#c8574a', '#e0b65c', '#6f9a8d', '#d9cfb8']) => { rect(g, '#7a5238', x, y, w, 10, 2); rect(g, '#4b3024', x, y + 10, w, 5); for (let i = 0; i < n; i++) { const X = x + 8 + i * (w - 16) / n, h = 24 + (i * 7 % 3) * 7, ww = (w - 16) / n - 5, c = cs[i % cs.length]; rect(g, c, X, y - h, ww, h, 3); rect(g, mix(c, '#101018', .35), X, y - h, ww * .35, h, 3); rect(g, '#f3e9d2', X + 2, y - h * .68, ww - 4, h * .32); } };
  const camp = (g, p, r) => { pines(g, p.far, r, 16, 440, 120, 240); ground(g, p.far, 420, r); };

  const S = {
    clearing: { l: forest((g, p) => {
      path(g, '#3d4c5c', 'M570 505Q590 462 640 470Q704 464 716 500Q690 520 640 514Q600 524 570 505Z'); path(g, '#556a7c', 'M600 480Q640 466 690 484Q660 500 640 492Q620 498 600 480Z'); rect(g, '#f3e9d2', 642, 478, 24, 16, 2);
      for (let i = 0; i < 6; i++) { oval(g, p.near, 560 - i * 34, 584 - i * 14, 13 - i, 6, -.4); oval(g, p.near, 545 - i * 34, 568 - i * 13, 12 - i, 5, -.4); }
      line(g, '#c98f6e', 34, [[150, 690], [250, 590, 330, 522]]); line(g, '#e0a985', 22, [[158, 682], [254, 584, 334, 518]]); line(g, '#f4f1e4', 16, [[306, 520], [334, 548]]); line(g, '#3b7d8c', 3, [[310, 524], [330, 544]]);
      oval(g, '#e0a985', 366, 492, 27, 23, -.7); for (const [a, b] of [[412, 470], [416, 482], [410, 496], [400, 508]]) line(g, '#e0a985', 11, [[374, 490], [a, b]]); line(g, '#e0a985', 12, [[358, 488], [362, 458]]); }) },
    forest: { l: forest() },
    woods: { l: forest(), live: (g, t, x) => zed(g, 490 + (x.mx - .5) * 24, 620, 2.45, 0, t, { reach: .7, arms: .7 }) },
    rustle: { l: forest((g, p) => { path(g, '#6d4a38', 'M655 540Q672 420 664 240L660-80H742L738 240Q738 430 764 540Z'); path(g, '#4a3029', 'M655 540Q672 420 664 240L660-80H684L690 240Q694 430 684 540Z'); knife(g, 664, 318); }),
      live: (g, t) => { const s = Math.sin(t * 22) * (Math.sin(t * 2.2) > 0 ? 5 : 0); oval(g, '#e9dccb', 318 + s, 418, 7, 26, -.1); oval(g, '#e9dccb', 338 + s, 416, 7, 27, .14); for (const [x, y, r, c] of [[260, 500, 52, '#2b5140'], [390, 500, 50, '#2b5140'], [322, 484, 64, '#3c6b4c'], [286, 520, 44, '#4d8258'], [366, 522, 44, '#4d8258']]) oval(g, c, x + s * (r / 60), y, r, r * .86); for (const [x, y] of [[282, 482], [340, 456], [374, 504], [308, 520]]) oval(g, '#c23f36', x + s, y, 4.5); } },
    rabbit: { l: forest(), live: (g, t) => { rabbit(g, 540, 566, 2.5, t); finger(g, 340, 506, 1.7); } },
    machete: { l: [...woodsBack(), [.9, (g, p, r) => { floor(g, p, r); path(g, '#6d4a38', 'M330 720Q390 500 384 240L380-80H650L640 240Q636 500 720 720Z'); path(g, '#4a3029', 'M330 720Q390 500 384 240L380-80H440L452 240Q456 500 400 720Z'); for (let i = 0; i < 31; i++) line(g, '#d9b98d', 3, [[556 + (i % 8) * 9, 290 + (i >> 3) * 30], [554 + (i % 8) * 9, 310 + (i >> 3) * 30]]); line(g, '#d9b98d', 3, [[556, 412], [600, 418, 628, 446]]); knife(g, 380, 330, 1.9); }], frame] },
    ambush: { l: forest(), live: (g, t) => { zed(g, 310, 560, 1.45, 1, t); zed(g, 690, 566, 1.5, 3, t, { flip: 1 }); zed(g, 500, 606, 1.85, 2, t, { reach: .3 }); } },
    breather: { l: forest((g, p, r) => { path(g, '#57505a', 'M560 540L590 380L660 300L770 270L880 330L960 540Z'); path(g, '#77707a', 'M660 300L770 270L800 400L720 540H640Z'); for (const [x, y, a] of [[280, 556, .1], [420, 580, -.1], [520, 548, .05]]) { g.save(); g.translate(x, y); g.rotate(a); rect(g, CLOTH[x % 6], -50, -14, 66, 26, 9); oval(g, '#8fae9f', -66, 0, 17, 14); line(g, '#39414f', 14, [[16, -4], [70, 2]]); g.restore(); } }) },
    river: { l: [[.15, (g, p, r) => sky(g, p, r, { mx: 420, my: 150 })], [.35, (g, p, r) => { pines(g, p.far, r, 22, 380, 120, 260); ground(g, p.far, 370, r); }],
      [.6, (g, p, r) => { g.fillStyle = down(g, p.bot, p.mid, 380, 640); g.fillRect(-PAD, 384, W + PAD * 2, 400); for (let i = 0; i < 46; i++) { const y = 392 + r() * 200; g.globalAlpha = .28; oval(g, p.glow, 420 + (r() - .5) * (y - 330) * 1.6, y, 12 + r() * 34, 1.6); } g.globalAlpha = 1; glow(g, '#ffd58a', 850, 380, 90, .5); }],
      [.9, (g, p, r) => { path(g, p.near, `M-70 480Q200 490 330 540Q520 590 760 560Q900 540 1070 548V720H-70Z`); for (let i = 0; i < 40; i++) { const x = 200 + r() * 200, h = 60 + r() * 70; line(g, mix(p.near, '#5f8a5a', .5), 3, [[x, 560], [x + 4, 560 - h * .5, x + (r() - .5) * 26, 560 - h]]); if (i % 3 === 0) oval(g, '#7d5233', x, 556 - h, 4, 13); } rect(g, '#c23f36', 268, 488, 66, 34, 5); rect(g, '#f3e9d2', 264, 480, 74, 12, 4); }], frame],
      live: (g, t) => boat(g, 640, 496 + Math.sin(t * 1.4) * 3, 1.25) },
    road: { l: [[.15, (g, p, r) => sky(g, p, r, { mx: 330, my: 130, mr: 58 })], [.35, camp], [.6, (g, p, r) => { ground(g, p.mid, 440, r); houseOut(g, 720, 452, 1.2); pines(g, p.mid, r, 5, 470, 180, 260); }],
      [.9, (g, p, r) => { ground(g, mix(p.mid, p.near, .4), 484, r, 6, p.near); path(g, '#3a343c', 'M-70 540L1070 500V620L-70 690Z'); for (let i = 0; i < 9; i++) poly(g, '#d9cfb8', [[-40 + i * 130, 608 - i * 6], [30 + i * 130, 604 - i * 6], [32 + i * 130, 611 - i * 6], [-38 + i * 130, 615 - i * 6]]); busOut(g, 400, 580, 1, p); grass(g, p.near, 640, r, 90, 40); }]] },
    bus: { l: room('#6c7f7a', (g) => {
      path(g, '#241d22', 'M400 720L455 330H545L600 720Z'); for (const [k, y] of [[.62, 392], [.86, 480], [1.25, 610]]) for (const d of [-1, 1]) { const x = 500 + d * 178 * k, c = '#b8433a'; rect(g, mix(c, '#101018', .45), x - 62 * k, y - 118 * k, 124 * k, 122 * k, 16 * k); rect(g, c, x - 56 * k, y - 112 * k, 112 * k, 84 * k, 13 * k); rect(g, '#d8604f', x - 58 * k, y - 26 * k, 116 * k, 28 * k, 8 * k); }
      cake(g, 322, 446, .7); path(g, '#f0ece0', 'M650 360Q690 342 730 362L746 452L716 446L700 460L676 448L648 458Z'); path(g, '#a3282c', 'M668 382q18-10 26 8q2 26-14 30q-20-6-12-38z'); line(g, '#c9c3b4', 3, [[690, 354], [692, 444]]); }, (g, p) => {
      path(g, '#8fa29b', 'M-70-70H1070L640 170H360Z'); path(g, '#55665f', 'M-70-70L360 170V400L-70 720Z'); path(g, '#4b5a54', 'M1070-70L640 170V400L1070 720Z');
      for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const a = 175 + i * 105, b = a + 82, X = v => 500 + d * v, T = v => 170 - (v - 140) * .28, B = v => 292 + (v - 140) * .42; poly(g, p.top, [[X(a), T(a) + 34], [X(b), T(b) + 34], [X(b), B(b)], [X(a), B(a)]]); poly(g, p.bot, [[X(a), B(a) - 40], [X(b), B(b) - 50], [X(b), B(b)], [X(a), B(a)]]); }
      rect(g, '#3a4642', 372, 170, 256, 190, 8); g.fillStyle = down(g, p.top, p.bot, 200, 300); g.beginPath(); g.roundRect(392, 204, 216, 88, 8); g.fill(); rect(g, '#1b1512', 456, 176, 88, 22, 4); g.fillStyle = '#ffd25e'; g.textAlign = 'center'; g.font = '20px'; g.fillText('108', 500, 194); rect(g, '#262e2c', 392, 294, 216, 60, 6); oval(g, '#161a19', 446, 300, 30, 24); oval(g, '#262e2c', 446, 300, 21, 16);
      rect(g, '#151313', 484, 254, 40, 26, 4); oval(g, '#6fe08d', 516, 262, 3); line(g, '#151313', 3, [[500, 280], [510, 300, 520, 288]]);
      rect(g, '#f3efe2', 712, 186, 62, 54, 6); rect(g, '#c23f36', 738, 196, 10, 34); rect(g, '#c23f36', 726, 208, 34, 10); line(g, '#c9c3b4', 4, [[260, 60], [262, 330]]); path(g, '#d7e9e4', 'M246 70h32v46q-16 14-32 0z'); }) },
    twinkie: { l: room('#74453b', (g) => { rect(g, '#b8433a', 100, 300, 800, 500, 60); rect(g, '#d8604f', 120, 420, 760, 400, 50); for (const x of [320, 500, 680]) line(g, '#a83a32', 5, [[x, 440], [x - 6, 640]]); cake(g, 500, 500, 2.9); }, g => { rect(g, '#8f362f', 60, -80, 880, 460, 60); }) },
    radio: { l: room('#2f3a38', () => {}, (g, p) => { g.fillStyle = down(g, p.top, p.bot, -40, 200); g.fillRect(-PAD, -PAD, 1200, 250); pines(g, p.near, rng(4), 14, 200, 90, 170); rect(g, '#47564f', -PAD, 176, 1200, 600); rect(g, '#5f726a', -PAD, 176, 1200, 14); rect(g, '#151a1a', 210, 240, 580, 300, 22); rect(g, '#262e2d', 222, 252, 556, 276, 16); for (let i = 0; i < 9; i++) line(g, '#0e1111', 5, [[250, 440 + i * 9], [420, 440 + i * 9]]); oval(g, '#0e1111', 690, 476, 40); oval(g, '#c9c3b4', 686, 472, 34); line(g, '#c23f36', 5, [[686, 472], [686, 444]]); for (const x of [470, 530, 590]) rect(g, '#6d7a75', x, 460, 42, 26, 5); }) },
    house: { l: room('#8a5a45', g => {
      rect(g, '#c98b56', 250, 486, 430, 24, 6); rect(g, '#7a4a30', 250, 508, 430, 12); rect(g, '#7a4a30', 280, 516, 22, 200); rect(g, '#7a4a30', 628, 516, 22, 200); glow(g, '#ffcf7a', 420, 430, 260, .6); path(g, '#d8a24a', 'M398 486q-4-20 8-26h28q12 6 8 26z'); path(g, '#ffe9b0', 'M404 460q-10-34 16-52q26 18 16 52z'); path(g, '#ff9d3c', 'M412 458q-4-18 8-30q12 12 8 30z'); rect(g, '#dcd3bd', 520, 470, 34, 18, 4); }, (g, p) => {
      for (let i = 0; i < 26; i++) { g.globalAlpha = .12; rect(g, '#f3c58f', -PAD + i * 46, -PAD, 20, 560); } g.globalAlpha = 1; path(g, '#5a3427', 'M-70 500H1070V720H-70Z'); for (let i = 0; i < 8; i++) line(g, '#3f2219', 3, [[500 + (i - 3.5) * 110, 500], [500 + (i - 3.5) * 220, 720]]);
      rect(g, '#5a3427', 196, 90, 156, 250, 4); [150, 240, 326].forEach((y, i) => shelf(g, 200, y, 148, 6 - i, 0));
      rect(g, '#f0dfc0', 440, 160, 82, 98, 3); rect(g, '#6d3f2c', 432, 152, 98, 114, 4); rect(g, '#b9d0c2', 444, 164, 74, 90); oval(g, '#d9a27e', 464, 200, 10); path(g, '#f0782f', 'M453 198q0-13 11-13q11 0 11 13z'); path(g, '#6d5a42', 'M448 254q0-42 16-42q16 0 16 42z'); oval(g, '#a8705a', 497, 204, 9); path(g, '#a8483f', 'M483 254q0-40 14-40q14 0 14 40z'); oval(g, '#d9a27e', 481, 226, 7); path(g, '#e0b65c', 'M471 254q0-20 10-20q10 0 10 20z');
      g.save(); g.translate(610, 250); g.rotate(.12); rect(g, '#d8a868', -5, -140, 10, 210, 4); path(g, '#d8a868', 'M-14 60q14-14 28 0l4 78q-18 14-36 0z'); path(g, '#a87a45', 'M-14 60q8-8 12-7l-3 91q-8-1-13-6z'); g.restore(); rect(g, '#2c1b1a', 590, 160, 36, 7, 3);
      rect(g, '#4a2a22', 664, 96, 172, 410, 4); rect(g, '#170f13', 676, 108, 148, 398); path(g, '#7a4a35', 'M824 108L880 84V530L824 506Z'); line(g, '#8d8577', 5, [[676, 134], [824, 134]]); path(g, '#4f7f86', 'M690 138h34l6 170h-46z'); path(g, '#6b5a72', 'M732 138h30l8 150h-42z'); g.save(); g.translate(790, 500); g.rotate(.06); rect(g, '#8a5a3a', -10, -110, 18, 110, 5); rect(g, '#7e8890', -7, -300, 6, 200); rect(g, '#a5b0b6', 1, -300, 6, 200); g.restore(); path(g, '#2f2523', 'M690 506v-40h18v26l20 6v8z'); }) },
    cellar: { l: room('#3a4246', (g) => { path(g, '#17181d', 'M-70 540H1070V720H-70Z'); for (let i = 0; i < 5; i++) { rect(g, '#5a4638', 60 - i * 40, 560 + i * 34, 220, 14); } }, (g, p, r) => { for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { g.globalAlpha = .1 + r() * .16; rect(g, '#87969a', -60 + x * 92 + (y % 2) * 46, -40 + y * 46, 86, 40, 4); } g.globalAlpha = 1; path(g, '#22262b', 'M-70 460H1070V720H-70Z'); shelf(g, 560, 250, 220, 0); g.save(); g.translate(670, 232); rect(g, '#f0782f', -34, -14, 54, 18, 6); path(g, '#c4521c', 'M8 0h16l8 26h-16z'); rect(g, '#ffb07a', -44, -16, 16, 22, 4); g.restore(); glow(g, '#ff9d5c', 670, 230, 80, .3); }),
      live: (g, t, x) => { [[270, 0], [370, 4], [470, 2], [580, 5], [690, 3], [780, 1]].forEach(([X, i], n) => zed(g, X, 540 + (n % 2) * 34, 1.3, i, t * .5, { arms: -.2, look: x.look ?? 0, flip: n % 2 })); } },
    cave: { l: room('#3f3a40', (g, p, r) => { path(g, '#1d191f', 'M-70-70H1070V60Q960 40 900 90Q850 40 790 60Q720 20 640 40Q560 6 470 44Q380 10 300 56Q230 40 180 110Q120 90 60 150Q20 300 90 420Q60 540 140 720H-70ZM1070 0V720H880Q940 560 900 430Q960 260 1070 0Z'); path(g, '#2a252b', 'M100 560Q500 520 940 570V720H60Z'); path(g, '#6f5a3c', 'M610 540q0-52 44-54q44 2 48 54z'); rect(g, '#8d744d', 624, 508, 62, 24, 6); for (let i = 0; i < 4; i++) path(g, '#1d191f', `M${300 + i * 130} 20l18 ${70 + r() * 60}l20-${80}z`); }, (g, p, r) => {
      for (let i = 0; i < 34; i++) { g.globalAlpha = .25; const x = r() * W, y = r() * 520; path(g, i % 2 ? '#57505a' : '#2d282e', `M${x} ${y}l${50 + r() * 60} ${-20 - r() * 20}l${40} ${50}l${-60} ${40}z`); } g.globalAlpha = 1;
      rect(g, '#23272b', 418, 150, 184, 390, 8); rect(g, '#7f8d92', 430, 162, 160, 378, 6); rect(g, '#5f6c71', 430, 162, 50, 378, 6); for (const y of [186, 500]) for (const x of [446, 574]) oval(g, '#3a4448', x, y, 5); rect(g, '#5f6c71', 456, 210, 108, 90, 4); rect(g, '#1b2022', 612, 310, 44, 66, 5); for (let i = 0; i < 9; i++) rect(g, '#cfd8d4', 618 + (i % 3) * 12, 330 + (i / 3 | 0) * 14, 8, 9, 2); oval(g, '#ff5a47', 634, 320, 4); rect(g, '#3a4448', 550, 344, 22, 60, 5);
      g.strokeStyle = '#efe6d6'; g.lineWidth = 3; [[276, 250, 370, 246], [276, 270, 356, 268], [276, 290, 380, 288], [276, 310, 330, 309]].forEach(a => line(g, '#efe6d6', 3, [[a[0], a[1]], [(a[0] + a[2]) / 2, a[1] + 4, a[2], a[3]]])); g.beginPath(); g.ellipse(310, 362, 22, 14, 0, 0, TAU); g.moveTo(296, 344); g.ellipse(290, 344, 9, 9, 0, 0, TAU); g.moveTo(290, 334); g.lineTo(284, 312); g.moveTo(294, 334); g.lineTo(298, 312); g.stroke(); }) },
    cache: { l: room('#7b6a52', (g, p, r) => { path(g, '#3d2d28', 'M-70 540H1070V720H-70Z'); rect(g, '#e6e2d4', 440, 380, 120, 172, 8); rect(g, '#bfb9a8', 440, 380, 34, 172, 8); line(g, '#8d8778', 3, [[440, 430], [560, 430]]); rect(g, '#7fd6c4', 520, 396, 24, 14, 3); rect(g, '#6f7d5a', 610, 480, 170, 24, 8); rect(g, '#c8574a', 610, 462, 60, 22, 9); rect(g, '#5a4638', 604, 502, 182, 20, 3); for (const [x, y, c] of [[230, 480, '#a5764b'], [310, 490, '#8f6540'], [262, 424, '#b98755']]) { rect(g, c, x, y, 78, 66, 3); rect(g, mix(c, '#101018', .3), x, y, 22, 66, 3); rect(g, '#e6d3ae', x + 34, y, 12, 66); } }, (g) => { [110, 200, 290, 378].forEach((y, i) => { shelf(g, 190, y, 300, 11 - i, 0); shelf(g, 520, y, 290, 9 + i % 2, 0); }); glow(g, '#ffe2a6', 500, 60, 380, .45); oval(g, '#fff6da', 500, 30, 18); }), bright: 1 },
    field: { l: [[.15, (g, p, r) => sky(g, p, r, { mx: 500, my: 240, mr: 112 })], [.35, (g, p, r) => { pines(g, p.far, r, 24, 420, 60, 150); ground(g, p.far, 416, r, 8); }], [.6, (g, p, r) => { ground(g, p.mid, 446, r, 8); for (let i = 0; i < 15; i++) line(g, p.near, 7, [[-60 + i * 80, 470], [-58 + i * 80, 412 + (i % 3) * 5]]); line(g, p.near, 4, [[-70, 430], [1070, 426]]); line(g, p.near, 4, [[-70, 448], [1070, 446]]); }], [1, (g, p, r) => { ground(g, mix(p.mid, p.near, .5), 510, r, 10, p.near); grass(g, p.near, 560, r, 320, 70); grass(g, p.near, 640, r, 200, 110); }]], live: (g, t, x) => { const X = 420 + ((t * 5) % 160); wade(g, X, 476, .52, t, { flip: x.look === 1 }); if (x.look === 1) glow(g, '#fff3d0', X, 400, 60, .7); } },
    wade: { l: [[.15, (g, p, r) => sky(g, p, r, { mx: 330, my: 190, mr: 90 })], [.35, (g, p, r) => { pines(g, p.far, r, 20, 440, 100, 210); ground(g, p.far, 430, r, 8); }], [.8, (g, p, r) => { ground(g, mix(p.mid, p.near, .4), 500, r, 10, p.near); grass(g, p.near, 540, r, 240, 60); }]], live: (g, t) => { wade(g, 520, 690, 2.5, t); g.save(); g.translate(598, 480); glow(g, '#ffd58a', 0, 30, 130, .55); path(g, '#3a3136', 'M-16 0h32v8h-32zM-18 56h36v8h-36z'); rect(g, '#ffe2a0', -13, 8, 26, 48, 5); flame(g, 0, 50, .28, t); line(g, '#3a3136', 3, [[-14, 0], [0, -26, 14, 0]]); g.restore(); } },
    cap: { l: [[.3, (g, p, r) => sky(g, p, r, { mx: 500, my: 180, mr: 100 })], [.6, (g, p, r) => { pines(g, p.mid, r, 14, 440, 100, 200); ground(g, p.mid, 430, r); }], [1, (g, p, r) => { ground(g, p.near, 480, r); grass(g, p.near, 500, r, 260, 70); path(g, '#f0782f', 'M380 540Q384 432 490 430Q596 434 604 540Z'); path(g, '#a8481c', 'M380 540Q384 432 480 430Q430 470 432 540Z'); path(g, '#c9571f', 'M590 520Q700 516 726 552Q660 562 372 548Q372 530 390 526Z'); oval(g, '#ffb07a', 490, 432, 9, 5); grass(g, mix(p.near, p.mid, .3), 570, r, 150, 44); }]] },
    horde: { l: [[.15, (g, p, r) => sky(g, p, r, { mx: 500, my: 220, mr: 130 })], [.35, (g, p, r) => { pines(g, p.far, r, 20, 420, 90, 190); ground(g, p.far, 410, r); }], [.8, (g, p, r) => { ground(g, p.mid, 455, r, 10, p.near); grass(g, p.mid, 460, r, 160, 26); }]],
      live: (g, t, x) => { if (x.shoot) return; for (let i = 0; i < 9; i++) zed(g, 120 + i * 95, 470 + (i % 3) * 8, .72, i + 2, t, { look: x.look }); for (let i = 0; i < 6; i++) zed(g, 170 + i * 135, 545 + (i % 2) * 16, 1.15, i * 3 + 1, t, { look: x.look }); for (let i = 0; i < 3; i++) zed(g, 290 + i * 215, 680, 1.9, i + 4, t, { reach: .4, look: x.look }); } },
    tent: { l: room('#c9a878', (g) => { rect(g, '#8a8f90', 250, 520, 470, 12, 5); for (const x of [270, 690]) line(g, '#6c7172', 7, [[x, 530], [x, 640]]); path(g, '#e8e4d8', 'M250 520q0-44 70-46q200-26 330 0q70 4 70 46z'); path(g, '#5f8a8c', 'M390 520q0-66 130-64q190 4 200 64z'); path(g, '#4a6f72', 'M390 520q0-66 90-64q-40 20-46 64z'); rect(g, '#f5f1e6', 256, 462, 100, 40, 16); }, (g, p) => { path(g, '#e2c594', 'M500-70L1070 130V-70ZM500-70L-70 130V-70Z'); path(g, '#a5845c', 'M470-70h60l20 640h-100z'); path(g, '#7a5f45', 'M-70 560H1070V720H-70Z'); path(g, p.top, 'M452 200Q500 140 548 200L566 560H434Z'); path(g, p.bot, 'M440 440h120l6 120H434z'); oval(g, '#fff6da', 330, 120, 24); glow(g, '#fff0c4', 330, 120, 320, .6); line(g, '#8a8f90', 5, [[230, 180], [230, 560]]); path(g, '#d7e9e4', 'M212 190h36v60q-18 16-36 0z'); path(g, '#b03038', 'M212 220h36v30q-18 16-36 0z'); }), bright: 1, live: (g, t) => wade(g, 760, 660, 1.75, t, { coat: '#e8e4d8', flip: 1 }) },
    lookout: { l: [[.1, (g, p, r) => sky(g, p, r, { mx: 500, my: 130, mr: 62 })], [.25, (g, p, r) => { path(g, p.far, 'M-70 380L90 300L220 350L360 270L520 350L680 280L820 340L960 290L1070 340V720H-70Z'); }],
      [.45, (g, p, r) => { pines(g, mix(p.far, p.mid, .5), r, 34, 470, 60, 130); ground(g, mix(p.far, p.mid, .5), 440, r); tents(g, 660, 452, .42, 1, 5); }], [.65, (g, p, r) => { pines(g, p.mid, r, 30, 580, 70, 150); ground(g, p.mid, 556, r); }], [1.3, (g, p, r) => { path(g, p.near, 'M-70 600Q300 560 520 600Q800 640 1070 570V720H-70Z'); line(g, p.near, 26, [[-70, 80], [200, 130, 330, 60]]); line(g, p.near, 12, [[120, 104], [180, 190, 260, 210]]); for (let i = 0; i < 60; i++) { const x = -40 + r() * 400; line(g, p.near, 3, [[x, 100 + r() * 100], [x + (r() - .5) * 40, 130 + r() * 110]]); } }]],
      live: (g, t, x) => { glow(g, '#ff7a3c', 290, 440, 70, .8); for (let i = 0; i < 12; i++) { const k = (i / 12 + t * .05) % 1; g.globalAlpha = .5 * (1 - k); oval(g, '#4a4048', 290 + k * k * 120 + Math.sin(i * 5) * 9, 436 - k * 300, 12 + k * 46); } g.globalAlpha = 1; if (x.node === 'flarefail') flare(g, t); } },
    heli: { l: [[.1, (g, p, r) => sky(g, p, r, { mx: 500, my: 150, mr: 90 })], [.45, (g, p, r) => { pines(g, p.far, r, 26, 520, 90, 190); ground(g, p.far, 500, r); }], [.8, (g, p, r) => { pines(g, p.near, r, 16, 660, 160, 260); }]], live: (g, t) => { flare(g, t); g.save(); g.translate(500, 270 + Math.sin(t * 1.6) * 8); g.rotate(-.05); g.globalAlpha = .25; poly(g, '#fff3d0', [[-20, 60], [-130, 420], [130, 420], [20, 60]]); g.globalAlpha = 1; path(g, '#33424a', 'M-120-10Q-110-70-20-72H50L70-38L240-54L262-92H280L270-28L80 14Q40 56-50 54Q-124 50-120-10Z'); path(g, '#4c606a', 'M-20-72H50L70-38L-120-14Q-108-70-20-72Z'); path(g, '#bfe0dc', 'M-116-10Q-106-58-40-60V-8Z'); rect(g, '#1b2429', -20, -52, 56, 62, 6); rect(g, '#33424a', -4, -92, 14, 24); line(g, '#1b2429', 6, [[-90, 72], [70, 72]]); line(g, '#1b2429', 4, [[-50, 52], [-56, 72]]); line(g, '#1b2429', 4, [[30, 52], [36, 72]]); g.globalAlpha = .6; oval(g, '#dfe8e4', 3, -94, 230 * Math.abs(Math.cos(t * 24)) + 20, 4); g.globalAlpha = 1; if (Math.sin(t * 6) > 0) glow(g, '#ff5a47', -50, 60, 40, 1); line(g, '#1b2429', 2.5, [[8, 10], [10, 190]]); g.restore(); person(g, 512, 556 + Math.sin(t * 1.6) * 8, .55, { zombie: false, beard: false, t, shirt: '#3b7d8c' }); } },
    smoke: { l: forest((g, p, r) => { for (let i = 0; i < 22; i++) { const row = i < 9 ? 0 : i < 16 ? 1 : i < 20 ? 2 : 3, n = [9, 7, 4, 2][row], j = i - [0, 9, 16, 20][row]; const x = 500 + (j - (n - 1) / 2) * 46, y = 552 - row * 36; g.save(); g.translate(x, y); g.rotate((r() - .5) * .5); rect(g, mix(CLOTH[i % 6], '#2a1518', .45), -36, -13, 70, 27, 11); oval(g, mix(SKIN[i % 4], '#2a1518', .35), i % 2 ? 40 : -42, 0, 13); g.restore(); } line(g, '#8fae9f', 15, [[390, 560], [340, 540, 306, 524]]); for (let f = 0; f < 4; f++) line(g, '#8fae9f', 5, [[306, 524], [286, 514 + f * 7]]); line(g, '#f4f1e4', 9, [[330, 524], [322, 540]]); }), live: (g, t, x) => { glow(g, '#ff7a3c', 500, 440, 380, .55 + Math.sin(t * 11) * .04); [[380, 520, .9], [450, 470, 1.3], [520, 440, 1.7], [580, 480, 1.3], [640, 530, .9]].forEach(a => flame(g, a[0], a[1], a[2], t)); if (!x.shoot) { zed(g, 240, 520, .9, 3, t * 1.6, { look: x.look }); zed(g, 760, 524, .95, 1, t * 1.6, { flip: 1, look: x.look }); } } },
    boat: { l: [[.15, (g, p, r) => sky(g, p, r, { mx: 500, my: 190, mr: 84 })], [.35, (g, p, r) => { pines(g, p.far, r, 22, 390, 110, 230); ground(g, p.far, 378, r, 6); tents(g, 590, 396, .62); }], [.6, (g, p, r) => { g.fillStyle = down(g, p.bot, p.mid, 390, 640); g.fillRect(-PAD, 392, W + PAD * 2, 400); for (let i = 0; i < 60; i++) { const y = 398 + r() * 230; g.globalAlpha = .3; oval(g, i % 3 ? p.glow : '#ffd58a', (i % 3 ? 500 : 720) + (r() - .5) * (y - 330) * 1.5, y, 14 + r() * 34, 1.8); } g.globalAlpha = 1; }]], live: (g, t) => { for (const [x, i] of [[250, 1], [330, 3], [800, 2]]) { g.save(); g.beginPath(); g.rect(0, 0, W, 470); g.clip(); zed(g, x, 540, .8, i, t); g.restore(); } boat(g, 500, 590 + Math.sin(t * 1.4) * 4, 2.1, 1); } },
    bridge: { l: [[.15, (g, p, r) => sky(g, p, r, { mx: 280, my: 140, mr: 60 })], [.35, (g, p, r) => { pines(g, p.far, r, 20, 370, 100, 200); ground(g, p.far, 356, r, 6); tents(g, 440, 372, .72, 1, 5); }], [.6, (g, p, r) => { g.fillStyle = down(g, p.bot, p.near, 380, 660); g.fillRect(-PAD, 380, W + PAD * 2, 400); for (let i = 0; i < 40; i++) { g.globalAlpha = .3; oval(g, '#ffd58a', 520 + (r() - .5) * 400, 390 + r() * 90, 10 + r() * 30, 1.6); } g.globalAlpha = 1; }],
      [.9, (g, p) => { path(g, '#7a5138', 'M430 380H570L760 720H240Z'); for (let i = 0; i < 11; i++) { const y = 386 + i * i * 2.9, w = 70 + (y - 380) * .56; line(g, '#4a2e26', 2 + i * .4, [[500 - w, y], [500 + w, y]]); } for (const d of [-1, 1]) { line(g, '#8f6244', 9, [[500 + d * 70, 330], [500 + d * 270, 560]]); for (let i = 0; i < 5; i++) { const k = i / 4; line(g, '#8f6244', 5 + k * 9, [[500 + d * (70 + k * 200), 330 + k * 230], [500 + d * (70 + k * 200), 384 + k * 330]]); } } }]],
      live: (g, t, x) => { if (x.shoot) return; const f = x.node === 'bridgewade' || x.node === 'bridgetwinkie' ? 0 : 1; [[470, 410, .42, 1], [525, 414, .44, 2], [500, 440, .55, 0], [450, 470, .7, 4], [560, 476, .72, 5], [505, 510, .92, 3], [420, 560, 1.15, 7], [590, 570, 1.2, 6]].forEach(a => zed(g, a[0] + (f ? 0 : -210), a[1], a[2], a[3], t, { look: x.look, flip: !f })); if (x.node === 'bridgewade') wade(g, 640, 600, 1.4, t, { flip: 1 }); if (x.node === 'bridgetwinkie') cake(g, 330, 610, .8); } },
    gate: { l: [[.15, (g, p, r) => sky(g, p, r, { mx: 760, my: 120, mr: 50 })], [.35, (g, p, r) => { camp(g, p, r); tents(g, 180, 446, .95, 1, 8); }], [.8, (g, p, r) => { ground(g, mix(p.mid, '#8a6a4c', .3), 470, r, 6, p.near); truck(g, 400, 556, 1.12); }], [1, (g) => { for (const x of [180, 820]) { line(g, '#3a343c', 12, [[x, 640], [x, 90]]); rect(g, '#3a343c', x - 36, 70, 72, 34, 4); rect(g, '#fff8dc', x - 28, 78, 56, 20, 3); glow(g, '#fff3d0', x, 90, 260, .6); } g.strokeStyle = 'rgba(210,205,190,.45)'; g.lineWidth = 1.6; g.beginPath(); for (let i = -10; i < 12; i++) { g.moveTo(-60 + i * 26, 640); g.lineTo(180, 640 - (240 - i * 26 + 0) * .9); } for (let i = 0; i < 14; i++) { g.moveTo(820, 300 + i * 26); g.lineTo(1070, 180 + i * 26); g.moveTo(820, 260 + i * 26); g.lineTo(1070, 400 + i * 26); } g.stroke(); line(g, '#8d8778', 7, [[820, 270], [1070, 270]]); line(g, '#8d8778', 7, [[-70, 270], [180, 270]]); }]], bright: 1,
      live: (g, t) => { person(g, 640, 650, 1.75, { zombie: false, beard: false, t, coat: '#3e6a63', shirt: '#d9cfb8', skin: '#a8705a', hair: '#241a1c' }); g.save(); g.translate(690, 500); g.rotate(.12); rect(g, '#8f6540', -34, -46, 68, 92, 5); rect(g, '#f7f2e4', -28, -36, 56, 76); for (let i = 0; i < 5; i++) line(g, '#8d8778', 2.5, [[-20, -22 + i * 13], [18, -22 + i * 13]]); g.restore(); } },
    dawncamp: { tod: 1, bright: 2, l: [[.15, (g, p, r) => sky(g, p, r, { mx: 500, my: 330, mr: 120, sun: 1 })], [.35, (g, p, r) => { path(g, p.far, 'M-70 420L120 330L300 400L470 340L660 410L840 340L1070 420V720H-70Z'); }], [.6, (g, p, r) => { pines(g, p.mid, r, 18, 500, 80, 170); ground(g, p.mid, 470, r); tents(g, 60, 490, .8, 0, 4); }], [.9, (g, p, r) => { path(g, mix(p.near, p.mid, .5), 'M-70 500Q500 480 1070 500V720H-70Z'); path(g, '#b98a72', 'M430 494H560L900 720H100Z'); grass(g, p.near, 640, r, 110, 60); }]],
      live: (g, t, x) => { if (!x.empty) { truck(g, 520, 590 + Math.sin(t * 14) * 1, 1.35); for (let i = 0; i < 5; i++) { const k = (i / 5 + t * .4) % 1; g.globalAlpha = .5 * (1 - k); oval(g, '#d9b79c', 300 - k * 120, 580 - k * 40, 12 + k * 34); } g.globalAlpha = 1; if (x.S && x.S.rabbit) rabbit(g, 760, 624, .8, t); } else { truck(g, 498, 494, .16, false); g.save(); g.translate(690, 560); line(g, '#4a2e26', 12, [[-60, 80], [-60, -80]]); line(g, '#4a2e26', 12, [[60, 80], [60, -80]]); rect(g, '#8f6540', -90, -100, 180, 100, 5); rect(g, '#f7f2e4', -74, -88, 148, 76); g.fillStyle = '#a3282c'; g.font = '25px'; g.textAlign = 'center'; g.fillText('6:00 MEANS', 0, -54); g.fillText('6:00', 0, -26); g.restore(); } } },
    dawnrabbit: { tod: 1, bright: 2, l: [[.15, (g, p, r) => sky(g, p, r, { mx: 420, my: 300, mr: 120, sun: 1 })], [.4, (g, p, r) => { pines(g, p.far, r, 18, 460, 80, 170); ground(g, p.far, 440, r); tents(g, 560, 466, .9, 0, 5); }], [.9, (g, p, r) => { ground(g, mix(p.mid, '#5f8a4a', .45), 500, r, 10, p.near); grass(g, mix(p.mid, '#5f8a4a', .5), 520, r, 200, 40); for (let i = 0; i < 16; i++) { const x = 80 + r() * 840, y = 530 + r() * 90; line(g, '#4d6b3a', 3, [[x, y + 40], [x, y]]); oval(g, '#ffd25e', x, y, 8); } }]], live: (g, t) => rabbit(g, 520, 580, 2.2, t) },
    dawnshelter: { tod: 1, bright: 2, l: forest((g) => { path(g, '#57505a', 'M560 540L620 300L770 250L900 330L980 540Z'); poly(g, '#a5724a', [[320, 560], [320, 400], [650, 400], [650, 560]]); for (let i = 0; i < 7; i++) line(g, '#6d4430', 4, [[320, 416 + i * 22], [650, 416 + i * 22]]); poly(g, '#5a7a4a', [[280, 408], [380, 300], [620, 300], [700, 408]]); poly(g, '#456238', [[280, 408], [380, 300], [430, 300], [370, 408]]); rect(g, '#3a221c', 450, 446, 60, 114, 4); rect(g, '#ffd98f', 556, 446, 54, 46, 3); rect(g, '#c98b56', 290, 556, 390, 16, 3); line(g, '#c98b56', 8, [[300, 560], [300, 408]]); line(g, '#c98b56', 8, [[668, 560], [668, 408]]); glow(g, '#ffc76b', 582, 468, 110, .5); }, { mx: 500, my: 180, mr: 90, sun: 1 }) },
    dawnriver: { tod: 1, bright: 2, l: [[.15, (g, p, r) => sky(g, p, r, { mx: 500, my: 310, mr: 120, sun: 1 })], [.5, (g, p, r) => { g.fillStyle = down(g, p.bot, p.top, 370, 660); g.fillRect(-PAD, 370, W + PAD * 2, 420); for (let i = 0; i < 80; i++) { const y = 376 + r() * 240; g.globalAlpha = .5; oval(g, p.glow, 500 + (r() - .5) * (y - 310) * 1.7, y, 12 + r() * 38, 2); } g.globalAlpha = 1; path(g, p.mid, 'M620 384Q660 330 730 336Q790 320 860 384Z'); pines(g, p.mid, rng(3), 0, 0, 0, 0); for (const x of [680, 706, 790]) pine(g, x, 350, 70, p.mid, r); rect(g, '#7a4a40', 736, 316, 34, 28); poly(g, '#4a2f3a', [[728, 318], [753, 296], [778, 318]]); line(g, p.mid, 5, [[630, 384], [570, 386]]); }]], live: (g, t) => { boat(g, 450, 560 + Math.sin(t * 1.4) * 5, 2.2, 1); for (let i = 0; i < 5; i++) { const x = 240 + i * 100 + Math.sin(t * .4 + i) * 40, y = 130 + (i * 53) % 90, f = Math.sin(t * 6 + i) * 7; line(g, '#fff8ee', 3.5, [[x - 18, y - f], [x - 8, y - 9, x, y], [x + 8, y - 9, x + 18, y - f]]); } } },
    grave: { l: [[.2, (g) => { g.fillStyle = down(g, '#3d0a10', '#c5322c'); g.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2); oval(g, '#e8564a', 500, 260, 220); oval(g, '#f07a5c', 500, 260, 170); }], [.5, (g, p, r) => { pines(g, '#7a1a1e', r, 16, 480, 160, 300); ground(g, '#7a1a1e', 460, r); }]], bright: 2, live: (g, t, x) => { zed(g, 265, 690, 2.2, 1, t, { reach: .5 }); zed(g, 740, 690, 2.2, 3, t, { reach: .5, flip: 1 }); zed(g, 500, 860, 3.3, 0, t, { reach: 1, arms: .6 }); if (x.node === 'd_rabbit') { rabbit(g, 700, 610, 1.3, t); finger(g, 604, 580, .8); } } },
    title: { tod: 0, bright: 2, l: [[.1, (g, p, r) => sky(g, p, r, { mx: 500, my: 455, mr: 190 })], [.3, (g, p, r) => { pines(g, p.far, r, 22, 480, 130, 290); ground(g, p.far, 470, r); }], [.55, (g, p, r) => { pines(g, p.mid, r, 6, 530, 200, 330); ground(g, p.mid, 520, r); busOut(g, 530, 562, .82, p); }]],
      live: (g, t) => { [[230, 585, .9, 2], [335, 600, 1, 5], [670, 596, .98, 4], [775, 590, .92, 7]].forEach(a => zed(g, ...a, t)); [[290, 700, 1.55, 1], [500, 720, 1.75, 0], [705, 704, 1.6, 3]].forEach(a => zed(g, ...a, t, { reach: .3 })); } },
  };
  function _knife(g, x, y, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); g.rotate(-.12); path(g, '#dfe8e4', 'M0-8L-62-12Q-76-4-72 12L0 8Z'); path(g, '#9fb0ae', 'M0 0L-73 3Q-73 9-72 12L0 8Z'); rect(g, '#2b1f1c', -114, -9, 48, 18, 7); oval(g, '#c9a25e', -102, 0, 3); oval(g, '#c9a25e', -82, 0, 3); g.restore(); }
  function _cake(g, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha = .35; oval(g, '#000000', 0, 28, 86, 8); g.globalAlpha = 1; rect(g, '#d8902e', -66, -26, 132, 54, 27); rect(g, '#f6c35a', -66, -26, 132, 42, 21); rect(g, '#ffe19a', -48, -20, 84, 9, 5); for (const a of [-34, 0, 34]) oval(g, '#fff6e0', a, 23, 6, 4); g.globalAlpha = .22; path(g, '#dff0ee', 'M-94-34L-70-28V28L-94 36L-86 0ZM94-34L70-28V28L94 36L86 0Z'); rect(g, '#dff0ee', -72, -32, 144, 64, 20); g.globalAlpha = .8; line(g, '#ffffff', 3, [[-50, -26], [-20, -28]]); line(g, '#ffffff', 2, [[56, -8], [48, 18]]); g.globalAlpha = 1; g.restore(); }
  function flare(g, t) { glow(g, '#ff3b30', 500, 120, 520, .55 + Math.sin(t * 17) * .05); oval(g, '#fff0e0', 500 + Math.sin(t) * 6, 110, 6); }

  /* ---- the renderer ---- */
  function Stage(canvas) {
    const g = canvas.getContext('2d'), SW = Math.ceil((W + PAD * 2) / UNIT), SH = Math.ceil((H + PAD * 2) / UNIT);
    const surface = () => { const s = new Pix.Surface(SW, SH); return s; }, ready = s => { s.clear(); s.scale(1 / UNIT, 1 / UNIT); s.translate(PAD, PAD); return s; };
    const actors = surface(), over = surface(), mask = document.createElement('canvas'), old = document.createElement('canvas'), cut = document.createElement('canvas');
    let layers = [], pal = palette(0), sc = S.title, ctx = {}, w = 1, h = 1, bw = 0, bh = 0, px = 1, born = 0, last = null, drawn = -1, drawnOver = -1, maskKey = '', fogArt = null, dim = null;
    const m = { x: .5, y: .45, tx: .5, ty: .45 }, st = { shake: 0, flash: 0, game: null, calm: false, pal: null };
    const fog = Array.from({ length: 6 }, (_, i) => ({ x: i * 70, y: 130 + (i * 23) % 50, v: 2 + i % 4 * 1.4 }));
    /* 16 dissolve patterns, one for each step of a scene change */
    const holes = Array.from({ length: 17 }, (_, n) => { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); for (let i = 0; i < 16; i++) if (Pix.BAYER[i] * 16 > n) x.fillRect(i % 4, i >> 2, 1, 1); return c; });
    function size() {
      const b = canvas.parentElement.getBoundingClientRect(), dpr = devicePixelRatio || 1; if (!b.width || !b.height) return; w = b.width; h = b.height;
      /* whole device pixels only, so every art pixel is the same size */
      const need = Math.max(w * dpr / (W / UNIT), h * dpr / (H / UNIT)), lo = Math.max(1, Math.floor(need)); const s = w * dpr / lo <= SW && h * dpr / lo <= SH ? lo : lo + 1;
      px = s / dpr; bw = Math.ceil(w / px); bh = Math.ceil(h / px); canvas.width = old.width = cut.width = bw; canvas.height = old.height = cut.height = bh; canvas.style.width = bw * px + 'px'; canvas.style.height = bh * px + 'px'; maskKey = ''; born = 0;
    }
    function paint() { layers = sc.l.map(([d, fn], i) => { const s = ready(surface()); fn(s, pal, rng(11 + i * 97)); return [d, s.flush()]; }); const f = new Pix.Surface(130, 60); f.scale(1, .42); glow(f, pal.bot, 65, 70, 62, .3); fogArt = f.flush(); }
    function show(name, tod, x = {}) { if (bw && layers.length) { const o = old.getContext('2d'); o.clearRect(0, 0, bw, bh); o.drawImage(canvas, 0, 0); } sc = S[name]; ctx = x; const t = sc.tod ?? tod; pal = st.pal = palette(name === 'grave' ? .76 : t); born = performance.now(); drawn = -1; maskKey = ''; if (last !== name + t) paint(); last = name + t; }
    const toUnit = (x, y) => [W / 2 + (x / px - bw / 2) * UNIT, H / 2 + (y / px - bh / 2) * UNIT], toPx = (x, y) => [((x - W / 2) / UNIT + bw / 2) * px, ((y - H / 2) / UNIT + bh / 2) * px];
    /* The dark, with a stippled hole for the flashlight. The dots stay on the grid as the light moves. */
    function darkness(deep) {
      const cx = Math.round(m.x * bw), cy = Math.round(m.y * bh), key = [deep, pal.near, cx, cy, bw, bh].join(); if (key === maskKey) return; maskKey = key;
      const R = Math.max(bw, bh) * .42, x = mask.getContext('2d'), c = rgb(mix(pal.near, '#000000', .35)), A = [0, 1, 2, 3].map(i => deep * 255 * i / 3); if (mask.width !== bw || mask.height !== bh) { mask.width = bw; mask.height = bh; dim = x.createImageData(bw, bh); } const d = dim.data;
      for (let j = 0, o = 0; j < bh; j++) for (let i = 0; i < bw; i++, o += 4) { const q = (Math.hypot(i - cx, j - cy) / R - .42) / .58, v = q <= 0 ? 0 : Math.min(3, Math.floor(q * 3 + Pix.BAYER[(j & 3) * 4 + (i & 3)])); d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = A[v]; }
      x.putImageData(dim, 0, 0);
    }
    function frameFn(now) {
      requestAnimationFrame(frameFn); if (document.hidden || !layers.length || !bw) return;
      const t = st.calm ? 1 : now / 1000, slot = Math.floor(now / 110), gslot = Math.floor(now / 34);
      m.x += (m.tx - m.x) * .16; m.y += (m.ty - m.y) * .16;
      const ax = st.calm ? 0 : m.x - .5, ay = st.calm ? 0 : m.y - .5, X0 = Math.floor((bw - SW) / 2), Y0 = Math.floor((bh - SH) / 2);
      let kx = 0, ky = 0; if (st.shake > .8) { kx = Math.round((Math.random() - .5) * st.shake * .4); ky = Math.round((Math.random() - .5) * st.shake * .4); st.shake *= .88; }
      const hold = (v, room) => Math.max(room, Math.min(0, v)), lay = (c, d) => g.drawImage(c, hold(X0 + kx - Math.round(ax * 14 * d), bw - SW), hold(Y0 + ky - Math.round(ay * 7 * d), bh - SH));
      g.imageSmoothingEnabled = false; g.fillStyle = pal.near; g.fillRect(0, 0, bw, bh); layers.forEach(([d, c]) => lay(c, d));
      /* actors move in steps, about nine a second */
      if (sc.live) { if (slot !== drawn) { drawn = slot; ready(actors); sc.live(actors, st.calm ? 1 : slot * .11, { ...ctx, mx: m.x, look: st.game ? st.game.look : ctx.look, shoot: st.game && st.game.type === 'shoot' }); actors.flush(); } lay(actors.canvas, .85); }
      if (st.game && st.game.draw) { if (gslot !== drawnOver) { drawnOver = gslot; ready(over); st.game.draw(over, Math.floor(t * 9) / 9); over.flush(); } g.drawImage(over.canvas, X0 + kx, Y0 + ky); }
      if (!sc.bright || sc.tod) for (const f of fog) g.drawImage(fogArt, Math.round((f.x + t * f.v * 3) % (bw + 260)) - 130, Math.round(f.y + (bh - 205) / 2));
      const deep = st.game ? .28 : [.62, .2, 0][sc.bright || 0];
      if (deep) { darkness(deep); g.drawImage(mask, 0, 0); }
      if (st.flash > .03) { g.fillStyle = `rgba(${st.hurt ? '200,30,30' : '255,240,200'},${Math.ceil(st.flash * 6) / 6})`; g.fillRect(0, 0, bw, bh); st.flash *= .84; }
      const step = Math.max(0, Math.floor((now - born) / 24)); if (born && step < 17 && !st.calm) { const o = cut.getContext('2d'); o.globalCompositeOperation = 'copy'; o.drawImage(old, 0, 0); o.globalCompositeOperation = 'destination-in'; o.fillStyle = o.createPattern(holes[step], 'repeat'); o.fillRect(0, 0, bw, bh); g.drawImage(cut, 0, 0); }
    }
    new ResizeObserver(size).observe(canvas.parentElement); size(); requestAnimationFrame(frameFn);
    return Object.assign(st, { show, toUnit, toPx, repaint() { last = null; },
      aim(x, y) { m.tx = x / w; m.ty = y / h; }, aimed: () => toUnit(m.tx * w, m.ty * h),
      hit(n = 18, red = true) { st.shake = st.calm ? 0 : n; st.flash = st.calm ? .15 : .5; st.hurt = red; } });
  }
  return { Stage, palette, mix, list: S, zed, line, oval, rect, glow, poly };
})();
