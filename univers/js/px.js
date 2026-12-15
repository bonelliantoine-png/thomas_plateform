/* Univers des possibles · boîte à outils pixel art
   Palette commune, tampon de pixels, bruit, tramage, ombrage automatique, contours, police bitmap.
   Tout le décor est peint en code avec ces primitives : c'est ce qui garde le monde homogène. */
(function () {
  'use strict';
  const PX = {};
  window.PX = PX;

  /* ---------- couleurs ---------- */
  const hexCache = new Map();
  function hex(h) {
    let v = hexCache.get(h);
    if (v !== undefined) return v;
    const s = h.replace('#', '');
    const r = parseInt(s.slice(0, 2), 16), g = parseInt(s.slice(2, 4), 16), b = parseInt(s.slice(4, 6), 16);
    const a = s.length > 6 ? parseInt(s.slice(6, 8), 16) : 255;
    v = ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
    hexCache.set(h, v);
    return v;
  }
  PX.hex = hex;
  PX.rgb = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
  PX.r = c => c & 255; PX.g = c => (c >>> 8) & 255; PX.b = c => (c >>> 16) & 255; PX.a = c => c >>> 24;
  PX.mix = (c1, c2, t) => PX.rgb(
    Math.round(PX.r(c1) + (PX.r(c2) - PX.r(c1)) * t),
    Math.round(PX.g(c1) + (PX.g(c2) - PX.g(c1)) * t),
    Math.round(PX.b(c1) + (PX.b(c2) - PX.b(c1)) * t),
    Math.round(PX.a(c1) + (PX.a(c2) - PX.a(c1)) * t));
  PX.css = c => `rgba(${PX.r(c)},${PX.g(c)},${PX.b(c)},${(PX.a(c) / 255).toFixed(3)})`;

  /* Rampes du sombre au clair. Ombres teintées bleu-violet, lumières teintées jaune : le grain Eastward. */
  const R = {
    grass: ['#26333c', '#344a44', '#4a6346', '#637a45', '#819248', '#a2a955', '#c0c068', '#dad68a', '#ecebb4'],
    leaf: ['#151a34', '#1d2a4e', '#24405e', '#2e5a5e', '#3f7556', '#5f914f', '#8cab55', '#bcc56c', '#e0dd96'],
    leafB: ['#131632', '#19224a', '#20335f', '#294872', '#335f7c', '#4a7c86', '#6f9a90', '#a3bca0'],
    leafP: ['#1d1430', '#311a45', '#4a2257', '#6a2e64', '#8e3e6e', '#b55578', '#d77a86', '#efa7a0'],
    leafO: ['#20142a', '#3a1d2c', '#5c2a2c', '#83402c', '#a95c2e', '#cb7d36', '#e3a24a', '#f2c873'],
    dirt: ['#33262e', '#523e3d', '#72584a', '#93765b', '#b3946d', '#ccae86', '#dfc6a0', '#eedcbc', '#f7ead4'],
    stone: ['#23243a', '#33364a', '#474a5c', '#5e6270', '#787c86', '#959798', '#b2b2ab', '#cdccbf', '#e6e4d6'],
    stoneW: ['#34303f', '#4e4856', '#6a636c', '#868079', '#a39b8c', '#beb6a2', '#d6ceb8', '#e9e3ce'],
    wood: ['#21141a', '#361f22', '#4f2d2a', '#6b3f32', '#87553d', '#a46f4c', '#c18e60', '#dbb07c'],
    woodG: ['#1b1a22', '#2a2a32', '#3b3b42', '#504f53', '#686563', '#837e78', '#a09a90'],
    brick: ['#25141e', '#3e1a24', '#5a222a', '#783030', '#97443a', '#b25e48', '#c97c5c'],
    plaster: ['#3a3348', '#544a5c', '#706473', '#8c8088', '#a89b9c', '#c4b7af', '#ddd2c3', '#efe7d6'],
    teal: ['#0f2027', '#143139', '#19434b', '#20585c', '#2b706d', '#3f8b7f', '#5ea795', '#8cc5ac'],
    roofS: ['#14131f', '#1c1c2d', '#26273b', '#33354b', '#43465d', '#565a70', '#6d7186'],
    roofR: ['#24101c', '#3b1724', '#56202b', '#742c32', '#94393a', '#b14d40', '#cb6b4e'],
    roofG: ['#0f1a20', '#162a2c', '#1f3c38', '#2b5145', '#3a6852', '#4f8160', '#6d9b70'],
    roofB: ['#101528', '#17203a', '#1f2d4e', '#293d63', '#345078', '#44668c', '#5b7f9f'],
    metal: ['#16181f', '#22262f', '#313641', '#444b56', '#5c646e', '#79828a', '#9ba3a8', '#c3c9c9', '#e6eae6'],
    rust: ['#24151a', '#3d1f1f', '#5c2d24', '#7d3f29', '#9d562f', '#b87038', '#cf8f4a'],
    water: ['#0b1428', '#0f2138', '#13304b', '#18425d', '#1f566d', '#2a6d7c', '#3f8a8c', '#64aaa0', '#9fcdbd', '#d6eee0'],
    sand: ['#3b2c2c', '#574238', '#755a45', '#937454', '#ae8f66', '#c7aa7c', '#dbc294', '#ecd9b0'],
    asphalt: ['#2a2a3a', '#363848', '#424556', '#4f5264', '#5d6072', '#6b6e80', '#7a7d8e'],
    cloth: ['#1a1622', '#2a2333'],
    ink: ['#120f17']
  };
  PX.RAMPS = {};
  for (const k in R) PX.RAMPS[k] = R[k].map(hex);
  PX.RAMPHEX = R;

  PX.NEON = {
    pink: hex('#ff4fa0'), cyan: hex('#52f2ff'), yellow: hex('#ffd84f'), violet: hex('#a66bff'),
    orange: hex('#ff8f3a'), green: hex('#78ff8a'), red: hex('#ff4a4a'), white: hex('#fff6e8')
  };
  PX.INK = hex('#120f17');
  PX.CLEAR = 0;

  /* rampes générées depuis une couleur de base (vêtements, peintures murales, pochettes) :
     ombres décalées vers le bleu-violet, lumières vers le jaune */
  PX.rampFrom = function (h, n = 6) {
    const base = hex(h);
    const shadow = hex('#151030'), light = hex('#fff2c8');
    const out = [];
    const mid = Math.floor(n / 2);
    for (let i = 0; i < n; i++) {
      if (i < mid) out.push(PX.mix(shadow, base, 0.35 + 0.65 * (i / mid)));
      else if (i === mid) out.push(base);
      else out.push(PX.mix(base, light, 0.55 * ((i - mid) / (n - 1 - mid))));
    }
    return out;
  };

  /* ---------- hasard déterministe et bruit ---------- */
  PX.rng = function (seed) {
    let a = seed >>> 0 || 1;
    const f = function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.int = (a0, b0) => a0 + Math.floor(f() * (b0 - a0 + 1));
    f.pick = arr => arr[Math.floor(f() * arr.length)];
    f.range = (a0, b0) => a0 + f() * (b0 - a0);
    f.chance = p => f() < p;
    return f;
  };
  function hash2(x, y, s) {
    let h = (x | 0) * 374761393 + (y | 0) * 668265263 + (s | 0) * 1442695041;
    h = (h ^ (h >>> 13)) * 1274126177;
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  }
  PX.hash2 = hash2;
  PX.strSeed = function (s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  function vnoise(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  PX.noise = vnoise;
  PX.fbm = function (x, y, s, oct = 3) {
    let t = 0, amp = 0.5, f = 1, n = 0;
    for (let i = 0; i < oct; i++) { t += vnoise(x * f, y * f, s + i * 17) * amp; n += amp; amp *= 0.5; f *= 2.03; }
    return t / n;
  };
  /* cellules de Voronoï : distance au centre le plus proche et au second (pavés, feuilles, pierres) */
  PX.voronoi = function (x, y, cell, s) {
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
    let d1 = 1e9, d2 = 1e9, id = 0, px1 = 0, py1 = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const gx = cx + i, gy = cy + j;
      const fx = (gx + 0.15 + 0.7 * hash2(gx, gy, s)) * cell, fy = (gy + 0.15 + 0.7 * hash2(gx, gy, s + 9)) * cell;
      const dx = x - fx, dy = y - fy, d = dx * dx + dy * dy;
      if (d < d1) { d2 = d1; d1 = d; id = gx * 7919 + gy * 104729; px1 = fx; py1 = fy; }
      else if (d < d2) d2 = d;
    }
    return { d1: Math.sqrt(d1), d2: Math.sqrt(d2), id, cx: px1, cy: py1 };
  };

  /* tramage ordonné 4x4 : transitions douces entre deux teintes d'une rampe */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  PX.bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  /* valeur continue 0..1 → couleur d'une rampe, tramée */
  PX.rampPick = function (ramp, v, x, y, ditherAmt = 1) {
    const n = ramp.length;
    let f = v * (n - 1);
    if (f < 0) f = 0; if (f > n - 1) f = n - 1;
    let i = Math.floor(f);
    const frac = f - i;
    if (ditherAmt > 0 ? frac > PX.bayer(x, y) * ditherAmt + (1 - ditherAmt) * 0.5 : frac > 0.5) i++;
    return ramp[Math.min(n - 1, i)];
  };

  /* ---------- tampon de pixels ---------- */
  class Buf {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
    in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
    get(x, y) { x |= 0; y |= 0; return this.in(x, y) ? this.d[y * this.w + x] : 0; }
    set(x, y, c) { x |= 0; y |= 0; if (c !== undefined && this.in(x, y)) this.d[y * this.w + x] = c; }
    blend(x, y, c, t) { x |= 0; y |= 0; if (!this.in(x, y)) return; const i = y * this.w + x; const o = this.d[i]; if (!o) return; this.d[i] = PX.mix(o, c, t) | 0xff000000; }
    rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); return this; }
    hline(x0, x1, y, c) { for (let i = x0; i <= x1; i++) this.set(i, y, c); }
    vline(x, y0, y1, c) { for (let j = y0; j <= y1; j++) this.set(x, j, c); }
    line(x0, y0, x1, y1, c) {
      x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let e = dx + dy;
      for (;;) { this.set(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    }
    ellipse(cx, cy, rx, ry, c) {
      for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
        const dx = (i + 0.5 - cx) / rx, dy = (j + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.set(i, j, typeof c === 'function' ? c(i, j, dx, dy) : c);
      }
      return this;
    }
    /* remplissage par fonction (x, y) → couleur ou 0 */
    fill(fn, x = 0, y = 0, w = this.w, h = this.h) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const c = fn(i, j, this.get(i, j)); if (c) this.set(i, j, c); }
      return this;
    }
    poly(pts, c) {
      let minY = 1e9, maxY = -1e9;
      for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
      for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
        const xs = [];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          const yc = y + 0.5;
          if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
        xs.sort((p, q) => p - q);
        for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) this.set(x, y, typeof c === 'function' ? c(x, y) : c);
      }
      return this;
    }
    /* contour extérieur : chaque pixel vide touchant un pixel plein prend la couleur (ou une version sombre du voisin) */
    outline(col, opts = {}) {
      const { diag = false, auto = false, sides = 'all' } = opts;
      const w = this.w, h = this.h, src = this.d.slice();
      const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h) ? src[y * w + x] : 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (src[y * w + x]) continue;
        let n = 0;
        if (sides === 'all' || sides.includes('l')) n = n || at(x + 1, y);
        if (sides === 'all' || sides.includes('r')) n = n || at(x - 1, y);
        if (sides === 'all' || sides.includes('t')) n = n || at(x, y + 1);
        if (sides === 'all' || sides.includes('b')) n = n || at(x, y - 1);
        if (diag && !n) n = at(x + 1, y + 1) || at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1);
        if (n) this.d[y * w + x] = auto ? (PX.mix(n, PX.INK, 0.72) | 0xff000000) : col;
      }
      return this;
    }
    /* ombrage automatique : bord haut-gauche éclairci, bord bas-droit assombri, selon une rampe */
    autoshade(ramp, opts = {}) {
      const { light = 1, dark = 1 } = opts;
      const w = this.w, h = this.h, src = this.d.slice();
      const idx = new Map(ramp.map((c, i) => [c, i]));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const c = src[y * w + x]; if (!c) continue;
        const i = idx.get(c); if (i === undefined) continue;
        const up = y > 0 ? src[(y - 1) * w + x] : 0, lf = x > 0 ? src[y * w + x - 1] : 0;
        const dn = y < h - 1 ? src[(y + 1) * w + x] : 0, rt = x < w - 1 ? src[y * w + x + 1] : 0;
        if (light && (!up || !lf)) this.d[y * w + x] = ramp[Math.min(ramp.length - 1, i + light)];
        else if (dark && (!dn || !rt)) this.d[y * w + x] = ramp[Math.max(0, i - dark)];
      }
      return this;
    }
    blit(src, dx, dy, opts = {}) {
      const { flip = false } = opts;
      for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
        const c = src.d[y * src.w + (flip ? src.w - 1 - x : x)];
        if (c) this.set(dx + x, dy + y, c);
      }
      return this;
    }
    canvas(raw) {
      const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h;
      const ctx = cv.getContext('2d');
      const im = ctx.createImageData(this.w, this.h);
      const out = new Uint32Array(im.data.buffer);
      if (raw || !PX.GRADE) out.set(this.d);
      else { const d = this.d; for (let i = 0; i < d.length; i++) { const c = d[i]; out[i] = c ? PX.grade(c) : 0; } }
      ctx.putImageData(im, 0, 0);
      return cv;
    }
  }
  PX.Buf = Buf;

  /* Étalonnage global « Eastward » : moins saturé, verts vers le jaune, ombres bleu-violet, lumières crème.
     Appliqué à chaque pixel peint (sol, décor, personnages) : c'est ce qui rend le monde homogène. */
  PX.GRADE = true;
  const gradeCache = new Map();
  PX.grade = function (c) {
    const key = c & 0xffffff;
    let g = gradeCache.get(key);
    if (g === undefined) {
      let r = c & 255, gg = (c >>> 8) & 255, b = (c >>> 16) & 255;
      const L = (0.299 * r + 0.587 * gg + 0.114 * b) / 255;
      // verts : un peu vers le jaune-olive
      if (gg > r && gg > b) { const k = (gg - Math.max(r, b)) / 255; r += (gg - r) * 0.18 * (0.5 + k); b -= b * 0.08 * k; }
      // désaturation douce
      const Y = L * 255; const ds = 0.2;
      r += (Y - r) * ds; gg += (Y - gg) * ds; b += (Y - b) * ds;
      // virage : ombres bleu-violet, lumières crème
      const sh = Math.pow(1 - L, 2.2) * 0.3, hi = Math.pow(L, 2.2) * 0.2;
      r = r * (1 - sh - hi) + 44 * sh + 255 * hi; gg = gg * (1 - sh - hi) + 36 * sh + 240 * hi; b = b * (1 - sh - hi) + 84 * sh + 200 * hi;
      // noirs relevés (pas de noir pur)
      r = 10 + r * 0.95; gg = 8 + gg * 0.95; b = 16 + b * 0.94;
      g = (((c >>> 24) << 24) | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, gg | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
      gradeCache.set(key, g & 0xffffff);
      return g;
    }
    return (((c >>> 24) << 24) | g) >>> 0;
  };
  PX.buf = (w, h) => new Buf(w, h);
  PX.flipCanvas = function (cv) {
    const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height;
    const c = o.getContext('2d'); c.translate(cv.width, 0); c.scale(-1, 1); c.drawImage(cv, 0, 0); return o;
  };

  /* volume sphérique ombré : lumière haut-gauche, rampe tramée, texture optionnelle */
  PX.shadeBlob = function (b, cx, cy, rx, ry, ramp, opts = {}) {
    const { lx = -0.55, ly = -0.65, tex = null, bias = 0, amb = 0.18 } = opts;
    b.ellipse(cx, cy, rx, ry, (x, y, dx, dy) => {
      const dz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
      let l = -(dx * lx + dy * ly) * 0.6 + dz * 0.55 + amb + bias;
      if (tex) l += tex(x, y);
      return PX.rampPick(ramp, Math.max(0, Math.min(1, l)), x, y);
    });
  };

  /* ---------- police bitmap 5x7 (enseignes, écrans, panneaux) ---------- */
  const G = {
    A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01110100011000010000100001000101110',
    D: '11100100101000110001100011001011100', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000',
    G: '01110100011000010111100011000101111', H: '10001100011000111111100011000110001', I: '01110001000010000100001000010001110',
    J: '00111000100001000010000101001001100', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111',
    M: '10001110111010110101100011000110001', N: '10001100011100110101100111000110001', O: '01110100011000110001100011000101110',
    P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001',
    S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110',
    V: '10001100011000110001100010101000100', W: '10001100011000110101101011010101010', X: '10001100010101000100010101000110001',
    Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111',
    0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111',
    3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110',
    6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110',
    9: '01110100011000101111000010001001100', ' ': '00000000000000000000000000000000000', '.': '00000000000000000000000000110001100',
    ',': '00000000000000000000001100010001000', ':': '00000011000110000000011000110000000', '!': '00100001000010000100001000000000100',
    '?': '01110100010000100010001000000000100', '-': '00000000000000011111000000000000000', '+': '00000001000010011111001000010000000',
    '/': '00001000010001000100010001000010000', "'": '00100001000100000000000000000000000', '#': '01010010101111101010111110101001010',
    '&': '01100100101010001000101011001001101', '(': '00010001000100001000010000010000010', ')': '01000001000001000010000100010001000',
    '%': '11001110010001000100010001001110011', '*': '00000001001010101110101010010000000', '·': '00000000000000000100000000000000000',
    '♪': '00110001010010000100011001110001100', '>': '01000001000001000001000100010001000', '<': '00010001000100010000010000010000010',
    '=': '00000000001111100000111110000000000', '"': '01010010100000000000000000000000000'
  };
  const ACC = { 'É': 'E', 'È': 'E', 'Ê': 'E', 'Ë': 'E', 'À': 'A', 'Â': 'A', 'Ä': 'A', 'Î': 'I', 'Ï': 'I', 'Ô': 'O', 'Ö': 'O', 'Ù': 'U', 'Û': 'U', 'Ü': 'U', 'Ç': 'C', 'Œ': 'O', '’': "'" };
  PX.textWidth = (s, sp = 1) => s.length ? s.length * (5 + sp) - sp : 0;
  /* écrit un texte dans un tampon ; accents réduits à un point au-dessus */
  PX.text = function (b, s, x, y, col, opts = {}) {
    const { sp = 1, shadow = 0 } = opts;
    s = String(s).toUpperCase();
    let cx = x;
    for (const chRaw of s) {
      const acc = ACC[chRaw];
      const ch = acc || chRaw;
      const g = G[ch] || G['?'];
      for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (g[j * 5 + i] === '1') {
        if (shadow) b.set(cx + i + 1, y + j + 1, shadow);
        b.set(cx + i, y + j, col);
      }
      if (acc && acc !== "'" && chRaw !== 'Ç') { b.set(cx + 2, y - 2, col); if (chRaw === 'Ê' || chRaw === 'Â' || chRaw === 'Ô' || chRaw === 'Î' || chRaw === 'Û') { b.set(cx + 1, y - 1, col); b.set(cx + 3, y - 1, col); } }
      if (chRaw === 'Ç') b.set(cx + 2, y + 7, col);
      cx += 5 + sp;
    }
    return cx - x - sp;
  };
  /* police 3x5 pour les petites étiquettes (pochettes, écrans de BPM) */
  const G3 = {
    0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111',
    6: '111100111101111', 7: '111001001010010', 8: '111101111101111', 9: '111101111001111', A: '010101111101101', B: '110101110101110',
    C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
    I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101',
    O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111',
    ' ': '000000000000000', '.': '000000000000010', '-': '000000111000000', ':': '000010000010000', '/': '001001010100100', '+': '000010111010000'
  };
  PX.text3 = function (b, s, x, y, col) {
    s = String(s).toUpperCase(); let cx = x;
    for (const chRaw of s) {
      const g = G3[ACC[chRaw] || chRaw] || G3[' '];
      for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === '1') b.set(cx + i, y + j, col);
      cx += 4;
    }
    return cx - x - 1;
  };

  /* ---------- cache de sprites ---------- */
  const cache = new Map();
  PX.cached = function (key, make) {
    let v = cache.get(key);
    if (!v) { v = make(); cache.set(key, v); }
    return v;
  };
  PX.cacheSize = () => cache.size;
})();
