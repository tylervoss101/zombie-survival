/* A small pixel-art renderer. It has the same drawing calls as a canvas, but every shape is
   filled pixel by pixel with hard edges, and gradients are dithered instead of smooth. */
var Pix = (() => {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const GLYPH = {
    0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111',
    ':': '000010000010000', A: '010101111101101', E: '111100110100111', N: '110101101101101', S: '011100010001110', M: '101111111101101', ' ': '000000000000000' };
  const cache = {};
  function colour(c) {
    if (cache[c]) return cache[c];
    let v; if (c[0] === '#') v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).concat(1); else { v = c.match(/[\d.]+/g).map(Number); if (v.length < 4) v.push(1); }
    return cache[c] = v;
  }
  /* The parts of SVG path syntax the scenes use, turned into commands. */
  class Shape {
    constructor(d) {
      this.c = []; const re = /([MLHVQZmlhvqz])([^MLHVQZmlhvqz]*)/g; let m, x = 0, y = 0, sx = 0, sy = 0;
      while ((m = re.exec(d))) {
        const n = (m[2].match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []).map(Number), k = m[1].toUpperCase(), r = m[1] !== k; let i = 0;
        if (k === 'Z') { this.c.push(['Z']); x = sx; y = sy; continue; }
        while (i < n.length) {
          const ox = r ? x : 0, oy = r ? y : 0;
          if (k === 'H') { x = ox + n[i++]; this.c.push(['L', x, y]); } else if (k === 'V') { y = oy + n[i++]; this.c.push(['L', x, y]); }
          else if (k === 'Q') { const a = ox + n[i++], b = oy + n[i++]; x = ox + n[i++]; y = oy + n[i++]; this.c.push(['Q', a, b, x, y]); }
          else { const first = k === 'M' && i === 0; x = ox + n[i++]; y = oy + n[i++]; this.c.push([first ? 'M' : 'L', x, y]); if (first) { sx = x; sy = y; } }
        }
      }
    }
  }
  class Surface {
    constructor(w, h) { this.w = w; this.h = h; this.canvas = document.createElement('canvas'); this.canvas.width = w; this.canvas.height = h; this.ctx = this.canvas.getContext('2d'); this.img = this.ctx.createImageData(w, h); this.d = this.img.data; this.stack = []; this.groups = []; this.reset(); }
    reset() { this.m = [1, 0, 0, 1, 0, 0]; this.globalAlpha = 1; this.fillStyle = '#000000'; this.strokeStyle = '#000000'; this.lineWidth = 1; this.mask = null; this.subs = []; this.font = ''; this.textAlign = 'left'; }
    clear() { this.d.fill(0); this.stack = []; this.reset(); }
    flush() { this.ctx.putImageData(this.img, 0, 0); return this.canvas; }
    save() { this.stack.push([this.m, this.globalAlpha, this.mask]); }
    restore() { const s = this.stack.pop(); if (s) [this.m, this.globalAlpha, this.mask] = s; }
    mul(a, b, c, d, e, f) { const m = this.m; this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; }
    translate(x, y) { this.mul(1, 0, 0, 1, x, y); } scale(x, y = x) { this.mul(x, 0, 0, y, 0, 0); } rotate(a) { const c = Math.cos(a), s = Math.sin(a); this.mul(c, s, -s, c, 0, 0); }
    at(x, y) { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
    get size() { const m = this.m; return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])); }
    createLinearGradient(x0, y0, x1, y1) { return { kind: 'line', a: this.at(x0, y0), b: this.at(x1, y1), s: [], addColorStop(t, c) { this.s.push([t, colour(c)]); } }; }
    createRadialGradient(x, y, _r, x1, y1, r) { return { kind: 'ring', a: this.at(x1, y1), r: r * this.size, s: [], addColorStop(t, c) { this.s.push([t, colour(c)]); } }; }
    put(x, y, r, g, b, a) {
      const w = this.w; if (x < 0 || y < 0 || x >= w || y >= this.h) return; if (this.mask && !this.mask[y * w + x]) return;
      const i = (y * w + x) * 4, d = this.d; a *= this.globalAlpha; if (a <= 0) return;
      if (a >= .995 || d[i + 3] === 0) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a * 255; return; }
      const b0 = d[i + 3] / 255 * (1 - a), o = a + b0; d[i] = (r * a + d[i] * b0) / o; d[i + 1] = (g * a + d[i + 1] * b0) / o; d[i + 2] = (b * a + d[i + 2] * b0) / o; d[i + 3] = o * 255;
    }
    paint(x, y, f) {
      if (Array.isArray(f)) return this.put(x, y, f[0], f[1], f[2], f[3]);
      const k = BAYER[(y & 3) * 4 + (x & 3)], [s0, s1] = f.s;
      if (f.kind === 'line') { const dx = f.b[0] - f.a[0], dy = f.b[1] - f.a[1], t = Math.max(0, Math.min(1, ((x - f.a[0]) * dx + (y - f.a[1]) * dy) / (dx * dx + dy * dy))), n = 9, q = Math.min(n, Math.floor(t * n + k)) / n, A = s0[1], B = s1[1]; this.put(x, y, A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q, A[2] + (B[2] - A[2]) * q, 1); }
      else { const t = Math.hypot(x - f.a[0], y - f.a[1]) / f.r; if (t < 1) { const n = 5, q = Math.floor((1 - t) * n + k) / n; if (q > 0) this.put(x, y, s0[1][0], s0[1][1], s0[1][2], s0[1][3] * q); } }
    }
    style(s) { return typeof s === 'string' ? colour(s) : s; }
    beginPath() { this.subs = []; }
    moveTo(x, y) { this.subs.push([this.at(x, y)]); }
    lineTo(x, y) { if (!this.subs.length) return this.moveTo(x, y); this.subs[this.subs.length - 1].push(this.at(x, y)); }
    quadraticCurveTo(a, b, x, y) { const s = this.subs[this.subs.length - 1], p = s[s.length - 1], c = this.at(a, b), q = this.at(x, y), n = Math.max(3, Math.min(16, Math.ceil((Math.hypot(c[0] - p[0], c[1] - p[1]) + Math.hypot(q[0] - c[0], q[1] - c[1])) / 4))); for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; s.push([u * u * p[0] + 2 * u * t * c[0] + t * t * q[0], u * u * p[1] + 2 * u * t * c[1] + t * t * q[1]]); } }
    closePath() { const s = this.subs[this.subs.length - 1]; if (s) { s.push(s[0]); } }
    ellipse(x, y, rx, ry, rot = 0, a = 0, b = Math.PI * 2) { const n = Math.max(12, Math.min(72, Math.ceil(Math.max(rx, ry) * this.size * 2))), c = Math.cos(rot), s = Math.sin(rot), p = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n, u = Math.cos(t) * rx, v = Math.sin(t) * ry; p.push(this.at(x + u * c - v * s, y + u * s + v * c)); } this.subs.push(p); }
    arc(x, y, r, a, b) { this.ellipse(x, y, r, r, 0, a, Math.min(b, Math.PI * 2)); }
    rect(x, y, w, h) { this.subs.push([this.at(x, y), this.at(x + w, y), this.at(x + w, y + h), this.at(x, y + h)]); }
    /* corners are cut, not curved, so small boxes stay crisp */
    roundRect(x, y, w, h, r = 0) { r = Math.min(r, w / 2, h / 2); if (r * this.size < .8) return this.rect(x, y, w, h); if (r * this.size < 2.2) { const q = Math.min(1 / this.size, r); this.subs.push([[x + q, y], [x + w - q, y], [x + w - q, y + q], [x + w, y + q], [x + w, y + h - q], [x + w - q, y + h - q], [x + w - q, y + h], [x + q, y + h], [x + q, y + h - q], [x, y + h - q], [x, y + q], [x + q, y + q]].map(p => this.at(...p))); return; } this.moveTo(x + r, y); this.lineTo(x + w - r, y); this.quadraticCurveTo(x + w, y, x + w, y + r); this.lineTo(x + w, y + h - r); this.quadraticCurveTo(x + w, y + h, x + w - r, y + h); this.lineTo(x + r, y + h); this.quadraticCurveTo(x, y + h, x, y + h - r); this.lineTo(x, y + r); this.quadraticCurveTo(x, y, x + r, y); }
    use(shape) { this.beginPath(); for (const c of shape.c) c[0] === 'M' ? this.moveTo(c[1], c[2]) : c[0] === 'L' ? this.lineTo(c[1], c[2]) : c[0] === 'Q' ? this.quadraticCurveTo(c[1], c[2], c[3], c[4]) : this.closePath(); }
    scan(fn) {
      const e = []; let lo = 1e9, hi = -1e9, x0 = 1e9, x1 = -1e9;
      for (const s of this.subs) for (let i = 0; i < s.length; i++) { const a = s[i], b = s[(i + 1) % s.length]; lo = Math.min(lo, a[1]); hi = Math.max(hi, a[1]); x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); if (a[1] !== b[1]) e.push(a[1] < b[1] ? [a[1], b[1], a[0], (b[0] - a[0]) / (b[1] - a[1]), 1] : [b[1], a[1], b[0], (a[0] - b[0]) / (a[1] - b[1]), -1]); }
      if (!e.length) return; let hit = false; const top = Math.max(0, Math.floor(lo)), bot = Math.min(this.h - 1, Math.ceil(hi));
      for (let y = top; y <= bot; y++) { const c = y + .5, xs = []; for (const q of e) if (c >= q[0] && c < q[1]) xs.push([q[2] + (c - q[0]) * q[3], q[4]]); if (xs.length < 2) continue; xs.sort((a, b) => a[0] - b[0]); let n = 0; for (let i = 0; i < xs.length - 1; i++) { n += xs[i][1]; if (!n) continue; const a = Math.max(0, Math.ceil(xs[i][0] - .5)), b = Math.min(this.w - 1, Math.ceil(xs[i + 1][0] - .5) - 1); for (let x = a; x <= b; x++) { hit = true; fn(x, y); } } }
      if (!hit && x1 - x0 < 3 && hi - lo < 3) fn(Math.floor((x0 + x1) / 2), Math.floor((lo + hi) / 2)); /* never lose a tiny detail */
    }
    fill(shape) { if (shape) this.use(shape); const f = this.style(this.fillStyle); this.scan((x, y) => this.paint(x, y, f)); }
    fillRect(x, y, w, h) { const k = this.subs; this.subs = []; this.rect(x, y, w, h); this.fill(); this.subs = k; }
    clip(shape) { if (shape) this.use(shape); const m = new Uint8Array(this.w * this.h), old = this.mask; this.scan((x, y) => { const i = y * this.w + x; m[i] = old ? old[i] : 1; }); this.mask = m; }
    stroke() {
      const f = this.style(this.strokeStyle), r = this.lineWidth * this.size / 2, w = this.w, done = new Set(), dot = (x, y) => { const i = y * w + x; if (x >= 0 && x < w && !done.has(i)) { done.add(i); this.paint(x, y, f); } };
      for (const s of this.subs) for (let i = 0; i < Math.max(1, s.length - 1); i++) {
        const a = s[i], b = s[i + 1] || a;
        if (r < .8) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let j = 0; j <= n; j++) dot(Math.floor(a[0] + (b[0] - a[0]) * j / n), Math.floor(a[1] + (b[1] - a[1]) * j / n)); continue; }
        const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
        for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1]) - r)); y <= Math.min(this.h - 1, Math.max(a[1], b[1]) + r); y++) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0]) - r)); x <= Math.min(w - 1, Math.max(a[0], b[0]) + r); x++) { const px = x + .5, py = y + .5, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L)); if (Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t) <= r) dot(x, y); }
      }
    }
    fillText(text, x, y) {
      const px = +(/(\d+)px/.exec(this.font) || [0, 14])[1] * this.size, n = Math.max(1, Math.round(px * .72 / 5)), f = this.style(this.fillStyle), p = this.at(x, y); let X = Math.round(p[0] - (this.textAlign === 'center' ? (text.length * 4 - 1) * n / 2 : 0)); const Y = Math.round(p[1]) - 5 * n;
      for (const ch of text) { const q = GLYPH[ch]; if (q) for (let i = 0; i < 15; i++) if (q[i] === '1') for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) this.paint(X + (i % 3) * n + a, Y + (i / 3 | 0) * n + b, f); X += 4 * n; }
    }
    /* Draw a figure on its own, then give it an outline and a lit edge before placing it. */
    group() { this.groups.push([this.d, this.globalAlpha]); this.d = new Uint8ClampedArray(this.w * this.h * 4); this.globalAlpha = 1; }
    ungroup(edge, rim) {
      const s = this.d, w = this.w, h = this.h, on = i => s[i * 4 + 3] > 127; const [under, al] = this.groups.pop(); let x0 = w, x1 = -1, y0 = h, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      this.d = under; this.globalAlpha = al; const E = edge && colour(edge);
      for (let y = Math.max(0, y0 - 1); y <= Math.min(h - 1, y1 + 1); y++) for (let x = Math.max(0, x0 - 1); x <= Math.min(w - 1, x1 + 1); x++) {
        const i = y * w + x, q = i * 4;
        if (s[q + 3]) { const lit = rim && on(i) && ((y > 0 && !on(i - w)) || (x < w - 1 && !on(i + 1))) ? rim : 0; this.put(x, y, s[q] + (255 - s[q]) * lit, s[q + 1] + (244 - s[q + 1]) * lit, s[q + 2] + (214 - s[q + 2]) * lit, s[q + 3] / 255); }
        else if (E && ((x > 0 && on(i - 1)) || (x < w - 1 && on(i + 1)) || (y > 0 && on(i - w)) || (y < h - 1 && on(i + w)))) this.put(x, y, E[0], E[1], E[2], 1);
      }
    }
  }
  return { Surface, Shape, BAYER };
})();
