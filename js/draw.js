/* Draws rooms from the sprite sheets in art/. One canvas pixel is one art pixel; CSS scales it up whole. */
var Draw = (() => {
  const img = {}, need = ['props', 'land', ...Object.keys(ATLAS.people)];
  const ready = Promise.all(need.map(n => new Promise(ok => { const i = img[n] = new Image(); i.onload = i.onerror = ok; i.src = `art/${n}.png`; })));
  const cv = document.getElementById('scene'), g = cv.getContext('2d'), dark = document.createElement('canvas'), dk = dark.getContext('2d');
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const view = { w: 320, h: 180, scale: 4, gy: 140 }, cam = { x: 0, shake: 0, y: 0 };
  let T = 0, tod = 'dusk';

  function resize(pad) {
    const b = cv.parentElement.getBoundingClientRect(), d = devicePixelRatio || 1; if (b.width < 2) return;
    view.scale = Math.max(1, Math.round(Math.min((b.height - pad * .6) * d / 178, b.width * d / 212))); view.w = Math.ceil(b.width * d / view.scale); view.h = Math.ceil(b.height * d / view.scale); view.css = view.scale / d; view.gy = view.h - Math.max(38, Math.round(pad / view.css + 24));
    for (const c of [cv, dark]) { c.width = view.w; c.height = view.h; } cv.style.width = view.w * view.css + 'px'; cv.style.height = view.h * view.css + 'px'; g.imageSmoothingEnabled = dk.imageSmoothingEnabled = false;
  }
  const size = n => ATLAS.props[n][0].slice(2);
  /* Named by its middle and its foot. */
  function prop(n, x, y, f = 0) { const a = ATLAS.props[n], [sx, sy, w, h] = a[(f % a.length + a.length) % a.length]; x = Math.round(x - w / 2); if (x > view.w || x + w < 0) return; g.drawImage(img.props, sx, sy, w, h, x, Math.round(y - h), w, h); }
  function land(n, x, y, h0) { const [sx, sy, w, h] = ATLAS.land[n][0]; x = Math.round(x % w); if (x > 0) x -= w; for (; x < view.w; x += w) g.drawImage(img.land, sx, sy, w, h0 || h, x, Math.round(y), w, h0 || h); }
  function person(n, f, x, y, dir = 1, clip) { const [w, h, , mid, foot] = ATLAS.people[n]; x = Math.round(x); y = Math.round(y); if (x < -60 || x > view.w + 60) return; g.save(); g.translate(x, y - foot); if (dir < 0) g.scale(-1, 1); const k = clip || h; g.drawImage(img[n], f * w, 0, w, k, -mid, 0, w, k); g.restore(); }
  /* the same sprite as a plain white shape, for the moment something is hit */
  const whites = {}; function white(n) { if (whites[n]) return whites[n]; const c = document.createElement('canvas'), i = img[n]; c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff8d8'; x.fillRect(0, 0, c.width, c.height); return whites[n] = c; }
  function flash(n, f, x, y, dir = 1) { const was = img[n]; img[n] = white(n); person(n, f, x, y, dir); img[n] = was; }
  const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  /* ---- light: a dark sheet with stippled holes ---- */
  const stamps = {};
  function stamp(key, w, h, f) { if (stamps[key]) return stamps[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h); for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o += 4) { const v = Math.max(0, Math.min(.999, f(i, j))) * 4, q = Math.min(4, Math.floor(v + BAYER[(j & 3) * 4 + (i & 3)] / 16 * .999)); d.data[o] = d.data[o + 1] = d.data[o + 2] = 255; d.data[o + 3] = q * 63; } x.putImageData(d, 0, 0); return stamps[key] = c; }
  const round = r => stamp('r' + r, r * 2, r * 2, (i, j) => { const q = Math.hypot(i - r, j - r) / r; return (1 - q) * 1.9; });
  const beam = big => stamp('b' + big, big ? 150 : 120, 100, (i, j) => { const L = big ? 150 : 120, a = Math.abs(j - 50) / (6 + i * (big ? .42 : .3)); return a > 1 ? 0 : Math.min(1, (1 - i / L) * 1.7) * Math.min(1, (1 - a) * 2.4); });
  const tinted = {};
  function glow(c, r) { const k = c + r; if (!tinted[k]) { const s = round(r), t = document.createElement('canvas'); t.width = t.height = r * 2; const x = t.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, r * 2, r * 2); tinted[k] = t; } return tinted[k]; }
  function lights(level, colour, list, torch) {
    dk.globalCompositeOperation = 'source-over'; dk.clearRect(0, 0, view.w, view.h); dk.globalAlpha = level; dk.fillStyle = colour; dk.fillRect(0, 0, view.w, view.h); dk.globalAlpha = 1; dk.globalCompositeOperation = 'destination-out';
    for (const [x, y, r] of list) { const s = round(r); dk.drawImage(s, Math.round(x - r) & ~1, Math.round(y - r) & ~1); }
    if (torch) { const s = beam(torch.big), x = Math.round(torch.x), y = Math.round(torch.y - 50); if (torch.dir > 0) dk.drawImage(s, x, y); else { dk.save(); dk.scale(-1, 1); dk.drawImage(s, -x, y); dk.restore(); } }
    g.drawImage(dark, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .13; for (const [x, y, r, c] of list) if (c) { const k = Math.max(8, Math.round(r * .8)); g.drawImage(glow(c, k), Math.round(x - k) & ~1, Math.round(y - k) & ~1); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  /* ---- backdrops ---- */
  const TOP = { dusk: '#2b2350', night: '#0d1128', dawn: '#4d5a92', day: '#5a8aa8', blood: '#1c0a18' }, WATER = { dusk: ['#5b3560', '#a3556a', '#f0935a'], night: ['#132a45', '#24506c', '#7fb8c0'], dawn: ['#6a6f9c', '#c79aa4', '#ffe0a0'], day: ['#4a7a94', '#7faab4', '#dfeee4'], blood: ['#34101f', '#86282c', '#e06a3a'] };
  const SET = {
    forest: { ground: 'forest', mid: 1, far: 1 }, field: { ground: 'field', far: 1, hills: 1 }, road: { ground: 'road', far: 1, hills: 1 }, river: { ground: 'forest', mid: 1, far: 1, water: 20 }, camp: { ground: 'camp', far: 1, hills: 1 }, bridge: { ground: 'planks', far: 1, hills: 1, water: 16, behind: 1 },
    street: { ground: 'road', hills: 1, city: 1 },
    lookout: { far: 1, hills: 1, high: 1 }, climb: { mid: 1, far: 1, ground: 'field' }, boat: { mid: 1, far: 1, water: -8 }, sea: { hills: 1, water: -14 },
    shop: { wall: 'shop', ground: 'lino', dark: .42 }, school: { wall: 'school', ground: 'lino', dark: .42 }, police: { wall: 'police', ground: 'lino', dark: .42 }, ward: { wall: 'ward', ground: 'tile', dark: .36 }, lab: { wall: 'lab', ground: 'tile', dark: .42 },
    cave: { wall: 'cave', ground: 'stone', dark: .5 }, cache: { wall: 'cache', ground: 'concrete', dark: .4 }, bus: { wall: 'bus', ground: 'bus', dark: .5 }, house: { wall: 'house', ground: 'wood', dark: .5 }, cellar: { wall: 'cellar', ground: 'concrete', dark: .55 }, tent: { wall: 'tent', ground: 'cloth', dark: .3 },
  };
  const LEVEL = { dusk: .3, night: .44, dawn: .06, day: 0, blood: .28 }, SHADE = { dusk: '#1a1030', night: '#070a1c', dawn: '#2a2040', day: '#2a2040', blood: '#14040c' };
  function water(y, x, h) { const c = WATER[tod]; box(c[0], 0, y, view.w, h); for (let j = 0; j < h; j += 3) { const n = 3 + j / 4; for (let i = 0; i < 9; i++) { const u = ((i * 71 + j * 37 - x * (1 + j / 40) + Math.sin(T * 1.2 + j) * 4) % (view.w + 40) + view.w + 40) % (view.w + 40) - 20; box(c[(i + j) % 5 === 0 ? 2 : 1], u, y + j, n + i % 4 * 2, 1); } } box(c[1], 0, y, view.w, 1); }
  function back(set, x, w, up = 0) {
    const s = SET[set], G = view.gy + up; if (s.wall) { box('#0b0812', 0, 0, view.w, view.h); g.save(); g.beginPath(); g.rect(Math.round(-x), 0, w, view.h); g.clip(); const top = G - 150; if (top > 0) box({ cave: '#120d1c', cellar: '#241a22', house: '#33202e', bus: '#2b3440', cache: '#252c34', tent: '#5e4a40', shop: '#3a4a44', school: '#3a4650', police: '#2a3346', ward: '#445e5c', lab: '#2a3440' }[s.wall], 0, 0, view.w, top + 1); land('wall_' + s.wall, -x, top); land('ground_' + s.ground, -x, G - 3); g.restore(); return; }
    box(TOP[tod], 0, 0, view.w, view.h); const base = Math.min(G + 4, view.h); land('sky_' + tod, -x * .04, base - 150 + up * .2);
    if (tod === 'night') prop('moon', view.w * .72 - x * .05, Math.max(62, base - 92) + up * .2); if (tod === 'dawn' || tod === 'dusk') prop('sun', view.w * .34 - x * .06, base - 8 + up * .2);
    const lift = s.high ? 14 : 0; if (s.hills) land('hills_' + tod, -x * .12, G - 66 + lift + up * .3); if (s.city) land('city_' + tod, -x * .3, G - 86); if (s.far) land('far_' + tod, -x * .3, G - 76 + lift * 2 + up * .4); if (s.mid) land('mid_' + tod, -x * .55, G - 126 + up * .7);
    if (s.high) { land('mid_' + tod, -x * .5, G - 48); box('#0b1018', 0, G + 80, view.w, 99); }
    if (s.behind) water(G + s.water, x, view.h);
    if (s.ground) { land('ground_' + s.ground, -x, G - 3); if (G + 58 < view.h && !s.behind) box({ field: '#403038', forest: '#3a2733', road: '#3a2733', camp: '#3a2733' }[s.ground], 0, G + 56, view.w, view.h); }
    if (s.water && !s.behind) { water(G + s.water, x, view.h); if (s.ground) { box('#2a1b28', 0, G + s.water - 2, view.w, 2); } }
  }
  return { flash, ready, view, cam, g, resize, prop, size, land, person, box, lights, back, water, SET, LEVEL, SHADE, hex, get t() { return T; }, set t(v) { T = v; }, get tod() { return tod; }, set tod(v) { tod = v; } };
})();
