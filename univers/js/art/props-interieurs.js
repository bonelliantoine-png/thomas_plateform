/* Intérieurs : murs de face, plinthes, sols, fenêtres et meubles peints en code.
   Vue 3/4 façon Eastward : objets patinés, ombres indigo, lumières crème.
   Chaque meuble renvoie { cv, glow?, w, h, ax, ay } comme les autres accessoires ; (ax, ay) = pied. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex, mix, fbm } = PX;
  const ART = window.ART = window.ART || {};
  const INK = PX.INK;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stone;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const R6 = h => PX.rampFrom(h, 6);
  const R8 = h => PX.rampFrom(h, 8);
  const box = (...a) => ART.box(...a);
  const SHADE = hex('#1a1630'), CREAM = hex('#fff2c8'), GLASS = hex('#2a3550');
  const POP = ['#e25a5a', '#4f7fe0', '#ffd84f', '#7cc46a', '#a66bff', '#ff8f3a', '#f3ead6', '#3fa7a0', '#c0405a', '#2f4f6f', '#e8a050', '#8a5a9a'];
  function done(b, g, ax, ay, extra) {
    b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' });
    return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {});
  }
  /* pixel lumineux : couleur dans le dessin et halo dans la couche d'émission */
  const lit = (b, g, x, y, c, gc) => { b.set(x, y, c); if (g) g.set(x, y, gc == null ? c : gc); };
  const shade = (b, x, y, t) => b.blend(x, y, SHADE, t);
  const light = (b, x, y, t) => b.blend(x, y, CREAM, t);

  /* ======================= SOLS ======================= */
  /* chaque sol : (x, y, rampe, rampe2, graine) → couleur */
  const FLOORS = {
    parquet(x, y, r, r2, s) {
      const row = Math.floor(y / 6), ly = y % 6;
      const off = Math.floor(hash2(row, 3, s) * 40), L = 30 + Math.floor(hash2(row, 4, s) * 14);
      const px = x + off, k = Math.floor(px / L), lx = px % L;
      const t = hash2(k, row, s);
      let v = 0.5 + (t - 0.5) * 0.28 + (fbm(x / 9, y / 1.6 + k * 3, s, 2) - 0.5) * 0.16;
      if (ly === 0) v += 0.1; if (ly === 5) v = 0.12; if (lx === 0) v = 0.16; if (lx === 1) v += 0.05;
      if (hash2(x >> 1, row, s + 5) > 0.985) v -= 0.12; // nœud du bois
      return rampPick(t > 0.82 ? r2 : r, clamp(v), x, y);
    },
    planks(x, y, r, r2, s) {
      const row = Math.floor(y / 10), ly = y % 10;
      const off = Math.floor(hash2(row, 7, s) * 90), L = 80;
      const px = x + off, k = Math.floor(px / L), lx = px % L;
      const t = hash2(k, row, s + 1);
      let v = 0.46 + (t - 0.5) * 0.3 + (fbm(x / 14, y / 2.4 + k * 5, s, 3) - 0.5) * 0.22;
      if (ly === 0) v += 0.1; if (ly === 9) v = 0.1; if (lx === 0) v = 0.12; if (lx === 1) v += 0.06;
      if ((lx === 4 || lx === L - 5) && (ly === 3 || ly === 6)) v = 0.82; // clous
      if (fbm(x / 30, y / 30, s + 3, 3) > 0.62) v -= 0.08; // usure
      return rampPick(r, clamp(v), x, y);
    },
    tiles(x, y, r, r2, s) {
      const c = 14, i = Math.floor(x / c), j = Math.floor(y / c), lx = x % c, ly = y % c;
      const R = (i + j) & 1 ? r2 : r;
      let v = 0.58 + (hash2(i, j, s) - 0.5) * 0.1 + (fbm(x / 7, y / 7, s, 2) - 0.5) * 0.08;
      if (lx === 0 || ly === 0) return rampPick(RAMPS.stoneW, 0.3, x, y);
      if (ly === 1 || lx === 1) v += 0.08; if (ly === c - 1 || lx === c - 1) v -= 0.08;
      if (lx === 3 && ly === 3) v += 0.15;
      return rampPick(R, clamp(v), x, y);
    },
    carpet(x, y, r, r2, s) {
      let v = 0.42 + (hash2(x, y, s) - 0.5) * 0.18 + (fbm(x / 18, y / 18, s, 3) - 0.5) * 0.16;
      const m = ((x >> 3) + (y >> 3)) & 1; if (m && ((x + y) & 7) === 0) v += 0.12; // motif discret
      return rampPick(r, clamp(v), x, y);
    },
    concrete(x, y, r, r2, s) {
      let v = 0.48 + (fbm(x / 22, y / 22, s, 4) - 0.5) * 0.3 + (hash2(x, y, s) - 0.5) * 0.08;
      if (x % 96 === 0 || y % 64 === 0) v -= 0.18;
      return rampPick(r, clamp(v), x, y);
    }
  };
  /* ======================= MURS ======================= */
  const WALLS = {
    paper(x, y, r, r2, s) {
      const st = Math.floor(x / 6) & 1;
      let v = 0.56 + st * 0.07 + (fbm(x / 20, y / 20, s, 2) - 0.5) * 0.08;
      const mx = x % 12, my = (y + (Math.floor(x / 12) & 1) * 7) % 14;
      if ((mx === 6 && (my === 6 || my === 8)) || (my === 7 && (mx === 5 || mx === 7))) v += 0.2;
      if (mx === 6 && my === 7) return rampPick(r2, 0.5, x, y);
      return rampPick(r, clamp(v), x, y);
    },
    brick(x, y, r, r2, s) {
      const row = Math.floor(y / 5), off = (row & 1) * 6, bx = Math.floor((x + off) / 12);
      if (y % 5 === 4 || (x + off) % 12 === 11) return rampPick(RAMPS.stoneW, 0.3 + hash2(x, y, s) * 0.1, x, y);
      const t = hash2(bx, row, s);
      let v = 0.42 + (t - 0.5) * 0.35 + (hash2(x, y, s + 2) - 0.5) * 0.1;
      if (y % 5 === 0) v += 0.1;
      if (fbm(x / 26, y / 26, s + 4, 3) > 0.6) v -= 0.12; // suie
      return rampPick(t > 0.9 ? r2 : r, clamp(v), x, y);
    },
    panel(x, y, r, r2, s) {
      const k = Math.floor(x / 8), lx = x % 8;
      let v = 0.5 + (hash2(k, 1, s) - 0.5) * 0.2 + (fbm(x / 3, y / 16 + k, s, 2) - 0.5) * 0.18;
      if (lx === 0) v = 0.14; if (lx === 1) v += 0.08; if (lx === 7) v -= 0.06;
      return rampPick(r, clamp(v), x, y);
    },
    stone(x, y, r, r2, s) {
      const c = PX.voronoi(x, y * 1.3, 11, s);
      if (c.d2 - c.d1 < 1.5) return rampPick(RAMPS.stoneW, 0.22, x, y);
      const t = hash2(c.id, 3, s);
      let v = 0.48 + (t - 0.5) * 0.32 - (y * 1.3 - c.cy) / 22 - (x - c.cx) / 40 + (hash2(x, y, s) - 0.5) * 0.1;
      if (c.d2 - c.d1 < 2.6) v -= 0.1;
      return rampPick(t > 0.85 ? r2 : r, clamp(v), x, y);
    },
    acoustic(x, y, r, r2, s) {
      const P = 26, gx = x % P, gy = y % P, pi = Math.floor(x / P), pj = Math.floor(y / P);
      if (gx < 3 || gy < 3) return rampPick(r, 0.28 + (hash2(x, y, s) - 0.5) * 0.06, x, y);
      const R = (pi * 3 + pj) % 5 === 1 ? r2 : r;
      const cx = (gx - 3) % 6, cy = (gy - 3) % 6;  // pyramides de mousse
      let v = 0.5 + (cx < 3 ? 0.08 : -0.06) + (cy < 3 ? 0.06 : -0.08);
      if (cx === cy) v += 0.08;
      return rampPick(R, clamp(v), x, y);
    },
    plaster(x, y, r, r2, s) {
      let v = 0.58 + (fbm(x / 16, y / 16, s, 3) - 0.5) * 0.18 + (hash2(x, y, s) - 0.5) * 0.05;
      if (fbm(x / 40, y / 10, s + 8, 2) > 0.68) v -= 0.1;
      return rampPick(r, clamp(v), x, y);
    },
    metro(x, y, r, r2, s) {
      const row = Math.floor(y / 5), off = (row & 1) * 5, k = Math.floor((x + off) / 10);
      if (y % 5 === 4 || (x + off) % 10 === 9) return rampPick(RAMPS.stoneW, 0.4, x, y);
      let v = 0.72 + (hash2(k, row, s) - 0.5) * 0.08; if (y % 5 === 0) v += 0.1; if ((x + off) % 10 === 1 && y % 5 === 1) v = 1;
      return rampPick(r, clamp(v), x, y);
    }
  };
  ART.IN_FLOORS = Object.keys(FLOORS); ART.IN_WALLS = Object.keys(WALLS);

  /* fenêtre du mur du fond, avec vue (collines, cimes, ville) */
  function windowPaint(b, cx, y0, w, h, o) {
    const x0 = Math.round(cx - w / 2), F = o.frameCol ? R6(o.frameCol) : R6('#efe4cf');
    const sky = [hex('#9cc8e6'), hex('#b9d8ea'), hex('#dfe6dc'), hex('#f3e7cc')];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = x0 + i, y = y0 + j;
      const edge = i < 2 || j < 2 || i >= w - 2 || j >= h - 2;
      if (edge) { b.set(x, y, F[i < 2 || j < 2 ? 4 : 2]); continue; }
      const u = (j - 2) / (h - 4);
      let c = rampPick(sky, u * 0.9, x, y);
      const hx = i / w;
      if (o.view === 'peaks') {
        const pk = h * 0.42 + Math.abs(((hx * 2.6 + 0.2) % 1) - 0.5) * h * 0.7 - 4;
        if (j > pk) c = j < pk + 4 && Math.abs(((hx * 2.6 + 0.2) % 1) - 0.5) < 0.18 ? hex('#f3f0ea') : rampPick(R6('#5f6f8a'), 0.5 - (j - pk) / h, x, y);
        if (j > h * 0.8) c = rampPick(R6('#3f6a4f'), 0.5, x, y);
      } else if (o.view === 'city') {
        const bh = h * (0.45 + hash2(Math.floor(i / 6), 1, 9) * 0.3);
        if (j > bh) { c = rampPick(R6('#6a6080'), 0.45, x, y); if (i % 6 === 2 && j % 5 === 2 && hash2(i, j, 3) > 0.4) c = hex('#ffd98a'); }
      } else if (o.view !== 'none') {
        const hh = h * 0.62 + Math.sin(hx * 5 + 1) * 3;
        if (j > hh) c = rampPick(R6('#6f9a5a'), 0.55 - (j - hh) / h, x, y);
        if (j > h * 0.62 - 6 && j < h * 0.62 && (i % 9 === 3 || i % 9 === 4)) c = hex('#3f6a4f');
      }
      if ((i + j) % 11 === 0 && i < w * 0.7) c = mix(c, hex('#ffffff'), 0.35) | 0xff000000; // reflet
      b.set(x, y, c);
    }
    // croisillons
    const mx = x0 + Math.floor(w / 2), my = y0 + Math.floor(h * 0.45);
    for (let j = 2; j < h - 2; j++) b.set(mx, y0 + j, F[3]);
    for (let i = 2; i < w - 2; i++) b.set(x0 + i, my, F[3]);
    // appui
    for (let i = -2; i < w + 2; i++) { b.set(x0 + i, y0 + h, F[5]); b.set(x0 + i, y0 + h + 1, F[3]); b.set(x0 + i, y0 + h + 2, F[1]); }
    if (o.curtain) {
      const C = R6(o.curtain);
      for (const side of [0, 1]) for (let j = -2; j < h + 2; j++) {
        const cw = 5 + Math.round(Math.sin(j / 4) * 1) + (j > h * 0.6 ? 1 : 0);
        for (let i = 0; i < cw; i++) { const x = side ? x0 + w + 1 - i : x0 - 2 + i; b.set(x, y0 + j, C[((i + (j >> 2)) % 3 === 0 ? 2 : 3) + (i === 0 ? 1 : 0)]); }
      }
      for (let i = -4; i < w + 4; i++) b.set(x0 + i, y0 - 3, M[5]);
    }
  }
  /* ======================= LA PIÈCE ======================= */
  /* o : { W, H (tuiles), wall, wallCol, wall2Col, wainscot, wainsCol, floor, floorCol, floorCol2, windows: [{x, w, h, y, view, curtain}], door: { x, w }, rugs, seed } */
  ART.inRoom = function (o) {
    const W = o.W * 32, H = o.H * 32, b = PX.buf(W, H), s = o.seed || 7;
    const cap = 10, wallH = o.wallH || 86, fy = cap + wallH, sw = 8, bot = 12;
    const FL = FLOORS[o.floor || 'parquet'], WL = WALLS[o.wall || 'paper'];
    const fr = R8(o.floorCol || '#a4704a'), fr2 = R8(o.floorCol2 || o.floorCol || '#a4704a');
    const dx = o.door ? o.door.x : W / 2, dw = o.door ? o.door.w : 44;
    // sol
    for (let y = fy; y < H; y++) for (let x = sw; x < W - sw; x++) b.d[y * W + x] = FL(x, y, fr, fr2, s);
    // tapis
    for (const r of o.rugs || []) rug(b, r, s);
    // lumière des fenêtres posée au sol (soleil venant de la gauche)
    for (const w of o.windows || []) {
      const len = Math.min(H - fy - bot - 4, 120), ww = w.w || 36;
      for (let j = 0; j < len; j++) {
        const t = 0.2 * (1 - j / len), sh = j * 0.45;
        for (let i = -ww / 2 - 2; i < ww / 2 + 2; i++) {
          const x = Math.round(w.x + i + sh), y = fy + j;
          if (x < sw || x >= W - sw) continue;
          const e = Math.min(i + ww / 2 + 2, ww / 2 + 2 - i) / 4;
          if (PX.bayer(x, y) < Math.min(1, e) * 0.95) light(b, x, y, t);
        }
      }
    }
    // mur du fond
    const wr = R8(o.wallCol || '#c9a88a'), wr2 = R8(o.wall2Col || o.wallCol || '#c9a88a');
    const wains = o.wainscot ? Math.round(wallH * (o.wainsH || 0.38)) : 0, WA = o.wainscot ? WALLS[o.wainscot] : null;
    const wa = R8(o.wainsCol || '#6b4a3a');
    for (let y = cap; y < fy; y++) for (let x = sw; x < W - sw; x++) {
      const ly = y - cap;
      let c = (wains && y >= fy - wains) ? WA(x, y, wa, wa, s + 3) : WL(x, ly, wr, wr2, s);
      b.d[y * W + x] = c;
      // ombre du plafond en haut, pied de mur assombri
      if (ly < 10) shade(b, x, y, (1 - ly / 10) * 0.42);
    }
    // corniche
    for (let x = sw; x < W - sw; x++) { b.set(x, cap, wr[6]); b.set(x, cap + 1, wr[7]); b.set(x, cap + 2, wr[5]); b.set(x, cap + 3, wr[2]); }
    // cimaise
    if (wains) { const ry = fy - wains - 3; for (let x = sw; x < W - sw; x++) { b.set(x, ry, WD[6]); b.set(x, ry + 1, WD[5]); b.set(x, ry + 2, WD[3]); b.set(x, ry + 3, WD[1]); } }
    // plinthe
    const PL = o.plinthCol ? R6(o.plinthCol) : R6('#5a3a2e');
    for (let x = sw; x < W - sw; x++) { b.set(x, fy - 5, PL[5]); for (let y = fy - 4; y < fy - 1; y++) b.set(x, y, PL[3]); b.set(x, fy - 1, PL[1]); }
    // fenêtres
    for (const w of o.windows || []) windowPaint(b, w.x, cap + (w.y || 16), w.w || 36, w.h || 40, w);
    // occlusion au pied des murs
    for (let y = fy; y < Math.min(H, fy + 16); y++) { const t = Math.pow(1 - (y - fy) / 16, 2) * 0.55; for (let x = sw; x < W - sw; x++) shade(b, x, y, t); }
    for (let k = 0; k < 10; k++) { const t = Math.pow(1 - k / 10, 2) * 0.4; for (let y = cap; y < H; y++) { shade(b, sw + k, y, t); shade(b, W - sw - 1 - k, y, t); } }
    for (let k = 0; k < 8; k++) { const t = Math.pow(1 - k / 8, 2) * 0.35; for (let x = sw; x < W - sw; x++) if (Math.abs(x - dx) > dw / 2) shade(b, x, H - bot - 1 - k, t); }
    // pas de porte : sol qui continue, paillasson, lumière du dehors
    for (let y = H - bot; y < H; y++) for (let x = Math.round(dx - dw / 2); x < Math.round(dx + dw / 2); x++) b.d[y * W + x] = FL(x, y, fr, fr2, s);
    const mw = dw - 10, mx0 = Math.round(dx - mw / 2), my0 = H - bot - 9;
    for (let j = 0; j < 12; j++) for (let i = 0; i < mw; i++) { const edge = i < 2 || j < 2 || i >= mw - 2 || j >= 10; if (j >= 11) { shade(b, mx0 + i, my0 + j, 0.3); continue; } b.set(mx0 + i, my0 + j, edge ? hex('#5a3a2e') : rampPick(R6(o.matCol || '#9a6a3a'), 0.45 + ((i + j) & 1) * 0.12 + ((j >> 1) & 1) * 0.05, mx0 + i, my0 + j)); }
    for (let y = H - 30; y < H; y++) for (let x = Math.round(dx - dw / 2 - 6); x < Math.round(dx + dw / 2 + 6); x++) { const t = ((y - (H - 30)) / 30) * 0.32 * (1 - Math.max(0, Math.abs(x - dx) - dw / 2 + 4) / 10); if (t > 0 && PX.bayer(x, y) < 0.85) light(b, x, y, t); }
    // arases des murs (vues de dessus)
    const CAP = R6(o.capCol || '#3a3148');
    const capPx = (x, y, edge) => b.set(x, y, edge ? CAP[4] : rampPick(CAP, 0.32 + (hash2(x >> 2, y >> 2, 5) - 0.5) * 0.1, x, y));
    for (let y = 0; y < cap; y++) for (let x = 0; x < W; x++) capPx(x, y, y === cap - 1);
    for (let y = 0; y < H; y++) for (let x = 0; x < sw; x++) { capPx(x, y, x === sw - 1); capPx(W - 1 - x, y, x === sw - 1); }
    for (let y = H - bot; y < H; y++) for (let x = 0; x < W; x++) if (Math.abs(x + 0.5 - dx) > dw / 2) capPx(x, y, y === H - bot);
    for (const side of [-1, 1]) { const px = Math.round(dx + side * dw / 2) + (side < 0 ? -1 : 0); for (let y = H - bot - 2; y < H; y++) { b.set(px, y, CAP[5]); b.set(px - side, y, CAP[1]); } }
    for (let x = 0; x < W; x++) b.set(x, 0, INK);
    for (let y = 0; y < H; y++) { b.set(0, y, INK); b.set(W - 1, y, INK); }
    return { cv: b.canvas(), fy, cap, sw, bot, W, H };
  };
  function rug(b, r, s) {
    const C = R6(r.col || '#a8443a'), C2 = R6(r.col2 || '#e8c890');
    for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) {
      const x = r.x + i, y = r.y + j, bd = Math.min(i, j, r.w - 1 - i, r.h - 1 - j);
      let c;
      if (bd === 0) c = C[1];
      else if (bd < 3) c = (i + j) & 1 ? C2[2] : C2[3];
      else if (bd === 3) c = C[2];
      else {
        const u = Math.abs(i - r.w / 2) / (r.w / 2), v = Math.abs(j - r.h / 2) / (r.h / 2);
        const d = u + v;
        c = rampPick(r.kind === 'stripes' ? ((j >> 2) & 1 ? C2 : C) : (d < 0.5 ? C2 : C), 0.45 + (((Math.floor(d * 8)) & 1) ? 0.12 : 0) + (hash2(x, y, s) - 0.5) * 0.1, x, y);
      }
      b.set(x, y, c);
    }
    for (let i = 0; i < r.w; i++) shade(b, r.x + i, r.y + r.h, 0.4);
    for (let k = 0; k < r.w; k += 3) { b.set(r.x + k, r.y - 1, C2[4]); b.set(r.x + k, r.y + r.h, C2[3]); } // franges
  }

  /* ======================= MEUBLES ======================= */
  /* étagère haute contre le mur : livres, vinyles, bocaux, tasses, machines */
  ART.inShelf = function (w = 64, h = 76, kind = 'books', seed = 1, col = null) {
    return PX.cached(`inShelf:${w}:${h}:${kind}:${seed}:${col}`, () => {
      const b = PX.buf(w + 2, h + 2), g = PX.buf(w + 2, h + 2), rng = PX.rng(seed);
      const Wr = col ? R8(col) : WD, dt = 7;
      box(b, 1, 1, w, h - dt, dt, Wr, { tex: (i, j, sd) => (hash2(i, j >> 2, seed) - 0.5) * 0.08 });
      const n = kind === 'vinyl' ? 3 : kind === 'gear' ? 4 : 4;
      const top = 1 + dt + 3, bottom = h - 6, sh = (bottom - top) / n;
      for (let k = 0; k < n; k++) {
        const y0 = Math.round(top + k * sh), y1 = Math.round(top + (k + 1) * sh) - 3;
        for (let y = y0; y < y1; y++) for (let x = 4; x < w - 2; x++) b.set(x, y, rampPick(Wr, 0.1 + (y - y0) / (y1 - y0) * 0.12, x, y));
        for (let x = 3; x < w - 1; x++) { b.set(x, y1, Wr[6]); b.set(x, y1 + 1, Wr[4]); b.set(x, y1 + 2, Wr[2]); }
        fillShelf(b, g, kind, 5, y0 + 1, w - 3, y1, rng, k);
      }
      for (let y = 1 + dt; y < h - 1; y++) { b.set(2, y, Wr[5]); b.set(w - 1, y, Wr[2]); }
      b.rect(2, h - 4, w - 1, 3, Wr[2]);
      return done(b, g, Math.round(w / 2) + 1, h);
    });
  };
  function fillShelf(b, g, kind, x0, y0, x1, y1, rng, k) {
    const H = y1 - y0;
    if (kind === 'books') {
      let x = x0;
      while (x < x1 - 2) {
        if (rng() < 0.1) { x += rng.int(2, 5); continue; }
        if (rng() < 0.12 && x < x1 - 12) { // pile couchée
          let y = y1; for (let q = 0; q < rng.int(2, 4); q++) { const C = R6(rng.pick(POP)), bw = rng.int(9, 12); b.rect(x, y - 3, bw, 3, C[3]); b.hline(x, x + bw - 1, y - 3, C[5]); b.set(x + bw - 1, y - 2, C[1]); y -= 3; }
          x += 13; continue;
        }
        const bw = rng.int(2, 4), bh = rng.int(Math.round(H * 0.55), H - 1), C = R6(rng.pick(POP));
        for (let y = y1 - bh; y < y1; y++) for (let i = 0; i < bw; i++) b.set(x + i, y, C[i === 0 ? 4 : i === bw - 1 ? 2 : 3]);
        const band = y1 - Math.round(bh * 0.7); b.hline(x, x + bw - 1, band, C[5]);
        if (bw > 2) b.set(x + 1, y1 - Math.round(bh * 0.4), hex('#e6c06a'));
        x += bw;
      }
    } else if (kind === 'vinyl') {
      let x = x0;
      while (x < x1 - 1) {
        if (rng() < 0.16 && x < x1 - 15) { // pochette de face
          const C = R6(rng.pick(POP)), sz = Math.min(H - 1, 13);
          b.rect(x, y1 - sz, sz, sz, C[3]); b.hline(x, x + sz - 1, y1 - sz, C[5]); b.vline(x + sz - 1, y1 - sz, y1 - 1, C[1]);
          const art = rng.int(0, 3), cx = x + sz / 2, cy = y1 - sz / 2;
          if (art === 0) b.ellipse(cx, cy, 4, 4, (i, j, dx, dy) => Math.hypot(dx, dy) < 0.35 ? C[5] : hex('#1a1622'));
          else if (art === 1) { b.rect(x + 2, y1 - sz + 3, sz - 4, 3, C[0]); b.rect(x + 2, y1 - 5, sz - 6, 2, C[5]); }
          else if (art === 2) { for (let q = 0; q < sz - 2; q++) b.set(x + 1 + q, y1 - 2 - Math.round(Math.abs(Math.sin(q / 2)) * (sz - 5)), C[0]); }
          else { b.rect(x + 3, y1 - sz + 3, sz - 6, sz - 6, C[5]); }
          x += sz + 1; continue;
        }
        const C = R6(rng.pick(POP)), lean = rng() < 0.2 ? 1 : 0;
        for (let y = y1 - H + 2; y < y1; y++) b.set(x + (y < y1 - H / 2 ? lean : 0), y, C[(y & 3) === 0 ? 4 : 3]);
        x += 1 + (rng() < 0.3 ? 1 : 0);
      }
    } else if (kind === 'jars') {
      let x = x0;
      while (x < x1 - 6) {
        const t = rng.int(0, 3);
        if (t === 0) { const jw = rng.int(6, 8), jh = rng.int(8, Math.min(12, H - 1)), C = R6(rng.pick(['#e8a050', '#c0405a', '#7cc46a', '#e6c06a', '#a66bff'])); b.rect(x, y1 - jh + 3, jw, jh - 3, C[3]); b.rect(x, y1 - jh + 3, jw, 2, C[4]); b.rect(x - 0, y1 - jh, jw, 3, M[5]); b.vline(x + 1, y1 - jh + 4, y1 - 2, hex('#f3ead6')); x += jw + 2; }
        else if (t === 1) { const C = R6(rng.pick(['#e8dcc0', '#7a9ab0', '#c08060'])); for (let q = 0; q < 3; q++) { b.ellipse(x + 5, y1 - 2 - q * 2, 5, 1.6, C[q === 2 ? 5 : 3]); } x += 12; }
        else if (t === 2) { const C = R6(rng.pick(['#c0405a', '#2f6a49', '#e6c06a'])); b.rect(x, y1 - 9, 7, 9, C[3]); b.hline(x, x + 6, y1 - 9, M[6]); b.rect(x + 1, y1 - 6, 5, 3, hex('#f3ead6')); x += 9; }
        else { b.rect(x, y1 - 11, 3, 11, hex('#3f6a4f')); b.rect(x, y1 - 13, 3, 2, M[4]); x += 5; }
      }
    } else if (kind === 'cups') {
      let x = x0;
      while (x < x1 - 5) {
        if (k % 2 === 0) { const C = R6(rng.pick(['#f3ead6', '#e8a050', '#3fa7a0', '#c0405a', '#f3ead6'])); b.rect(x, y1 - 6, 5, 6, C[4]); b.hline(x, x + 4, y1 - 6, C[5]); b.set(x + 5, y1 - 4, C[3]); b.set(x + 5, y1 - 3, C[3]); x += 7; }
        else { const C = R6(rng.pick(['#8a5a3a', '#2c2c3a', '#c9a060'])); b.rect(x, y1 - 11, 7, 11, C[3]); b.rect(x + 1, y1 - 8, 5, 4, hex('#f3ead6')); b.hline(x, x + 6, y1 - 11, C[1]); x += 9; }
      }
    } else if (kind === 'gear') {
      for (let y = y0 + 1; y < y1 - 1; y += 6) {
        const C = rng() < 0.5 ? M : R6(rng.pick(['#5a5a72', '#3a3a52', '#8a7a6a']));
        b.rect(x0, y, x1 - x0, 5, C[3]); b.hline(x0, x1 - 1, y, C[5]);
        for (let x = x0 + 3; x < x1 - 3; x += 5) b.set(x, y + 2, M[7]);
        const led = rng.pick(['#78ff8a', '#ff4a4a', '#ffd84f', '#52f2ff']);
        lit(b, g, x0 + 1, y + 2, hex(led));
        if (rng() < 0.6) { const mx = x1 - 10; b.rect(mx, y + 1, 7, 3, hex('#f3e2b0')); g.rect(mx, y + 1, 7, 3, hex('#ffd98a')); b.set(mx + 2 + rng.int(0, 3), y + 2, INK); }
      }
    } else if (kind === 'boots') {
      let x = x0;
      while (x < x1 - 8) { const C = R6(rng.pick(['#6b3f32', '#3a3a52', '#8a5a3a', '#4a5a3a'])); b.rect(x, y1 - 9, 4, 9, C[3]); b.rect(x, y1 - 3, 8, 3, C[2]); b.hline(x, x + 7, y1 - 1, INK); b.set(x + 1, y1 - 7, C[5]); x += 10; }
    }
  }

  /* bac de disquaire sur pieds : disques debout, intercalaires, étiquette de genre */
  ART.inCrateBin = function (w = 72, seed = 1, label = 'HOUSE') {
    return PX.cached(`inBin:${w}:${seed}:${label}`, () => {
      const H = 44, b = PX.buf(w + 2, H), rng = PX.rng(seed);
      for (const x of [4, w - 4]) { b.rect(x - 1, 28, 3, 14, WD[2]); b.vline(x - 1, 28, 41, WD[3]); }
      b.rect(3, 38, w - 4, 2, WD[1]);
      // disques
      for (let x = 3; x < w - 1; x += 2) {
        const C = R6(rng.pick(POP)), top = 6 + rng.int(0, 4) + (rng() < 0.08 ? -3 : 0);
        for (let y = top; y < 20; y++) { b.set(x, y, C[y === top ? 5 : 3]); b.set(x + 1, y, C[y === top ? 4 : 2]); }
        if (rng() < 0.07) { b.rect(x, top - 5, 4, 5, hex('#f3ead6')); b.set(x + 1, top - 3, INK); }
      }
      box(b, 1, 16, w, 14, 4, WD, { tex: (i, j) => (hash2(i >> 3, j, seed) - 0.5) * 0.08 });
      for (let i = 1; i < w - 1; i += 18) b.vline(1 + i, 21, 33, WD[2]);
      const tw = PX.textWidth(label.slice(0, 8)), px = Math.round(w / 2 - tw / 2);
      b.rect(px - 2, 22, tw + 4, 9, hex('#f3ead6')); b.hline(px - 2, px + tw + 1, 30, hex('#c9b89a'));
      PX.text(b, label.slice(0, 8), px, 23, hex('#2a2238'));
      return done(b, null, Math.round(w / 2) + 1, H - 2);
    });
  };

  /* comptoir : façade en bois, carreaux ou métal, plateau clair */
  ART.inCounter = function (w = 112, style = 'wood', topCol = '#d8c0a0', faceCol = null) {
    return PX.cached(`inCounter:${w}:${style}:${topCol}:${faceCol}`, () => {
      const hf = 24, dt = 10, H = hf + dt + 3, b = PX.buf(w + 2, H);
      const T = R8(topCol), F = faceCol ? R8(faceCol) : WD;
      for (let j = 0; j < dt; j++) for (let i = 0; i < w; i++) { let v = 0.62 + (fbm(i / 10, j / 3, 4, 2) - 0.5) * 0.12; if (j === 0) v = 0.82; if (j === dt - 1) v = 0.9; b.set(1 + i, 1 + j, rampPick(T, clamp(v), 1 + i, 1 + j)); }
      for (let j = 0; j < hf; j++) for (let i = 0; i < w; i++) {
        const x = 1 + i, y = 1 + dt + j; let c;
        if (style === 'tiles') { const lx = i % 7, ly = j % 7; c = lx === 0 || ly === 0 ? rampPick(F, 0.25, x, y) : rampPick(F, 0.58 + (hash2(i / 7 | 0, j / 7 | 0, 3) - 0.5) * 0.14 + (ly === 1 ? 0.1 : 0), x, y); }
        else if (style === 'metal') { c = rampPick(M, 0.45 + (i % 12 === 0 ? -0.15 : 0) + (j < 2 ? 0.15 : 0) + (fbm(i / 6, j / 20, 2, 2) - 0.5) * 0.1, x, y); }
        else { const k = Math.floor(i / 9), lx = i % 9; let v = 0.42 + (hash2(k, 2, 5) - 0.5) * 0.15 + (fbm(i / 3, j / 14 + k, 6, 2) - 0.5) * 0.15; if (lx === 0) v = 0.14; if (lx === 1) v += 0.08; c = rampPick(F, clamp(v), x, y); }
        if (j < 2) c = mix(c, hex('#120f17'), 0.45) | 0xff000000;
        if (j >= hf - 3) c = rampPick(F, 0.12, x, y);
        b.set(x, y, c);
      }
      if (style === 'wood') for (let i = 0; i < w; i += 28) { for (let q = 0; q < 20; q++) { b.set(1 + i + 4 + q, 1 + dt + 5, F[2]); b.set(1 + i + 4 + q, 1 + dt + 17, F[5]); } for (let q = 0; q < 12; q++) { b.set(1 + i + 4, 1 + dt + 5 + q, F[2]); b.set(1 + i + 24, 1 + dt + 5 + q, F[5]); } }
      return done(b, null, Math.round(w / 2) + 1, H - 2);
    });
  };
  /* objets posés sur un comptoir ou une table (pied au niveau du plateau) */
  ART.inEspresso = function () {
    return PX.cached('inEspresso', () => {
      const b = PX.buf(36, 30), g = PX.buf(36, 30);
      box(b, 2, 6, 32, 18, 5, M, { tex: (i, j, s) => s === 'front' ? (i % 8 === 0 ? -0.1 : 0) + (j < 3 ? 0.12 : 0) : 0 });
      b.rect(4, 13, 28, 3, R6('#c0405a')[3]); b.hline(4, 31, 13, R6('#c0405a')[5]);
      for (const x of [9, 22]) { b.rect(x, 17, 6, 4, M[2]); b.rect(x + 1, 21, 4, 2, M[4]); b.rect(x - 2, 21, 3, 1, INK); }
      b.rect(5, 25, 26, 3, M[1]); for (let x = 6; x < 30; x += 2) b.set(x, 25, M[5]);
      b.ellipse(17, 9, 3, 3, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.7 ? M[6] : hex('#f3ead6')); b.set(17, 8, INK); b.set(18, 9, INK);
      for (const x of [5, 10, 24, 29]) { b.rect(x - 1, 2, 4, 4, hex('#f3ead6')); b.hline(x - 1, x + 2, 2, hex('#ffffff')); b.set(x + 1, 4, hex('#c9b89a')); }
      b.vline(32, 16, 23, M[6]); b.set(33, 23, M[6]);
      lit(b, g, 27, 9, hex('#78ff8a')); lit(b, g, 7, 9, hex('#ffb03a'));
      return done(b, g, 18, 28);
    });
  };
  ART.inPastry = function () {
    return PX.cached('inPastry', () => {
      const b = PX.buf(34, 22), g = PX.buf(34, 22);
      box(b, 1, 10, 32, 8, 3, R6('#8a5a3a'));
      for (let j = 0; j < 9; j++) for (let i = 0; i < 30; i++) b.set(2 + i, 1 + j, mix(hex('#cfe6ee'), hex('#f3e7cc'), j / 9) | 0xff000000);
      for (let k = 0; k < 4; k++) { const cx = 6 + k * 7, cy = 8; for (let a = 0; a < 9; a++) { const an = Math.PI * (0.1 + a / 9 * 0.8); b.set(cx + Math.cos(an) * 3.2, cy - Math.sin(an) * 2.4, R6('#e3a24a')[a % 3 === 0 ? 4 : 3]); b.set(cx + Math.cos(an) * 2.2, cy - Math.sin(an) * 1.5, R6('#e3a24a')[2]); } }
      for (let j = 1; j < 9; j++) b.set(2 + j * 2, 1 + j, hex('#ffffff'));
      b.rect(1, 0, 32, 1, M[5]);
      for (let i = 2; i < 32; i++) g.set(i, 2, hex('#fff2c8'));
      return done(b, g, 17, 20);
    });
  };
  ART.inRegister = function () {
    return PX.cached('inRegister', () => {
      const b = PX.buf(22, 20), g = PX.buf(22, 20);
      box(b, 1, 9, 20, 8, 3, R6('#c9b89a'));
      b.rect(3, 3, 14, 7, R6('#8a7a6a')[2]); b.rect(4, 4, 12, 3, hex('#1a2a20'));
      for (let i = 0; i < 4; i++) lit(b, g, 5 + i * 3, 5, hex('#78ff8a'));
      for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) b.rect(4 + i * 4, 10 + j * 3, 3, 2, hex(j ? '#f3ead6' : '#e8c890'));
      return done(b, g, 11, 18);
    });
  };
  ART.inTurntable = function (withPhones = true) {
    return PX.cached('inTT:' + withPhones, () => {
      const b = PX.buf(40, 20), g = PX.buf(40, 20);
      box(b, 1, 3, 30, 10, 6, M, { tex: (i, j, s) => s === 'top' ? -0.35 : -0.1 });
      b.ellipse(13, 8, 10, 4.2, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.28 ? hex('#e25a5a') : (Math.round(d * 7) & 1 ? hex('#1a1622') : hex('#2c2636')); });
      b.set(13, 8, M[7]);
      b.line(27, 4, 25, 10, M[6]); b.line(25, 10, 20, 11, M[6]); b.rect(26, 3, 3, 2, M[4]);
      lit(b, g, 29, 13, hex('#ff4a4a'));
      if (withPhones) { for (let a = 0; a <= 10; a++) { const an = Math.PI + a / 10 * Math.PI; b.set(35 + Math.cos(an) * 4, 14 + Math.sin(an) * 4, M[2]); } b.rect(30, 13, 3, 4, hex('#2c2c3a')); b.rect(37, 13, 3, 4, hex('#2c2c3a')); }
      return done(b, g, 18, 18);
    });
  };
  /* bureau de studio : grand écran avec séquenceur, clavier maître */
  ART.inStudioDesk = function () {
    return PX.cached('inStudioDesk', () => {
      const w = 104, H = 62, b = PX.buf(w + 2, H), g = PX.buf(w + 2, H);
      const D = R8('#3a2f3a');
      for (const x of [6, w - 6]) { b.rect(x - 2, 40, 4, 20, D[2]); b.vline(x - 2, 40, 59, D[4]); }
      b.rect(6, 52, w - 12, 2, D[1]);
      box(b, 1, 30, w, 6, 9, R8('#6b4a3a'));
      // écran
      const sx = 22, sy = 2, sw = 60, sh = 28;
      b.rect(sx - 2, sy - 2, sw + 4, sh + 4, M[1]); b.hline(sx - 2, sx + sw + 1, sy - 2, M[3]);
      for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) b.set(sx + i, sy + j, hex(j < 3 ? '#3a3f55' : '#1f2232'));
      const CL = ['#ff8f3a', '#52f2ff', '#a66bff', '#ffd84f', '#78ff8a', '#ff4fa0'];
      for (let r = 0; r < 6; r++) { const y = sy + 4 + r * 4; for (let i = 0; i < sw - 6;) { const L = 4 + ((r * 7 + i) % 9); if (((r + i) % 5) !== 3) for (let q = 0; q < L && i + q < sw - 6; q++) { const x = sx + 5 + i + q; lit(b, g, x, y, hex(CL[r]), hex(CL[r])); lit(b, g, x, y + 1, hex(CL[r]), 0); if (q % 2) b.set(x, y + 2, mix(hex(CL[r]), hex('#1f2232'), 0.5) | 0xff000000); } i += L + 2; } b.set(sx + 1, y, hex(CL[r])); b.set(sx + 2, y, hex(CL[r])); }
      for (let j = 3; j < sh; j++) lit(b, g, sx + 24, sy + j, hex('#f3ead6'));
      b.rect(sx + sw / 2 - 3, sy + sh + 2, 6, 3, M[2]);
      // clavier maître et souris
      b.rect(30, 33, 42, 6, M[2]); for (let i = 0; i < 20; i++) { b.rect(31 + i * 2, 35, 1, 4, hex('#f3ead6')); } for (let i = 0; i < 6; i++) lit(b, g, 32 + i * 6, 33, hex(i % 2 ? '#ff4fa0' : '#52f2ff'));
      b.rect(78, 34, 4, 3, M[5]);
      b.rect(10, 32, 8, 5, R6('#e8c890')[3]); b.hline(10, 17, 32, R6('#e8c890')[5]); // carnet
      return done(b, g, Math.round(w / 2) + 1, H - 2);
    });
  };
  /* enceinte de monitoring sur pied (cône jaune) */
  ART.inMonitor = function () {
    return PX.cached('inMonitor', () => {
      const b = PX.buf(22, 64), g = PX.buf(22, 64);
      b.vline(10, 30, 58, M[3]); b.vline(11, 30, 58, M[2]); b.rect(5, 58, 12, 3, M[2]); b.hline(5, 16, 58, M[4]);
      box(b, 2, 2, 18, 26, 4, R8('#2c2c3a'));
      b.ellipse(11, 20, 6.5, 6.5, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.8 ? M[2] : d < 0.25 ? hex('#3a3a52') : rampPick(R6('#ffd84f'), 0.55 - dx * 0.2 - dy * 0.25, x, y); });
      b.ellipse(11, 10, 2.6, 2.6, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.6 ? M[4] : M[1]);
      lit(b, g, 16, 27, hex('#52f2ff'));
      return done(b, g, 11, 62);
    });
  };
  /* console de mixage inclinée, vumètres allumés */
  ART.inConsole = function (w = 96) {
    return PX.cached('inConsole:' + w, () => {
      const H = 50, b = PX.buf(w + 2, H), g = PX.buf(w + 2, H);
      const D = R8('#4a4058');
      for (const x of [8, w - 8]) { b.rect(x - 2, 32, 4, 16, M[2]); b.vline(x - 2, 32, 47, M[4]); }
      // pont de vumètres
      b.rect(3, 2, w - 4, 8, D[2]); b.hline(3, w - 2, 2, D[5]);
      for (let k = 0; k < 8; k++) { const x = 6 + k * ((w - 12) / 8); for (let i = 0; i < 6; i++) { const on = i < 3 + ((k * 3) % 4); lit(b, g, Math.round(x + i), 6, on ? hex(i > 4 ? '#ff4a4a' : i > 3 ? '#ffd84f' : '#78ff8a') : hex('#2a2a3a'), on ? undefined : 0); } }
      // plan incliné
      for (let j = 0; j < 22; j++) for (let i = 0; i < w; i++) b.set(1 + i, 10 + j, rampPick(D, 0.55 - j / 60 + (i % 6 === 0 ? -0.08 : 0), 1 + i, 10 + j));
      for (let x = 5; x < w - 3; x += 6) {
        for (let r = 0; r < 3; r++) b.ellipse(x + 1.5, 13 + r * 4, 1.3, 1.3, (r === 0 ? hex('#c0405a') : r === 1 ? hex('#ffd84f') : M[6]));
        b.vline(x + 1, 24, 31, INK); b.rect(x, 25 + ((x * 7) % 5), 3, 2, M[7]);
      }
      box(b, 1, 31, w, 3, 2, D);
      return done(b, g, Math.round(w / 2) + 1, H - 2);
    });
  };
  /* synthé sur stand en X */
  ART.inSynth = function (col = '#c0405a') {
    return PX.cached('inSynth:' + col, () => {
      const w = 64, H = 40, b = PX.buf(w + 2, H), g = PX.buf(w + 2, H), C = R6(col);
      b.line(10, 22, 52, 38, M[3]); b.line(52, 22, 10, 38, M[3]); b.line(11, 22, 53, 38, M[2]); b.line(53, 22, 11, 38, M[2]);
      box(b, 1, 6, w, 12, 6, R8('#2c2c3a'));
      b.rect(1, 6, 3, 18, WD[4]); b.rect(w - 2, 6, 3, 18, WD[3]);
      for (let i = 0; i < 28; i++) { b.rect(6 + i * 2, 16, 1, 6, hex('#f3ead6')); }
      for (let i = 0; i < 28; i++) if ([1, 3, 6, 8, 10].includes(i % 12 % 12) && i % 2 === 0) b.rect(7 + i * 2, 16, 1, 3, INK);
      for (let i = 0; i < 9; i++) b.ellipse(8 + i * 6, 9, 1.4, 1.4, i % 3 === 0 ? C[4] : M[6]);
      b.rect(48, 7, 10, 4, hex('#1a2a30')); for (let i = 0; i < 8; i++) lit(b, g, 49 + i, 8 + (i & 1), hex('#52f2ff'));
      return done(b, g, 33, H - 2);
    });
  };
  /* baie de périphériques (compresseurs, égaliseurs) */
  ART.inRack = function () {
    return PX.cached('inRack', () => {
      const b = PX.buf(30, 60), g = PX.buf(30, 60);
      box(b, 1, 2, 28, 54, 4, R8('#2c2c3a'));
      const units = [['#8a8f9a', 1], ['#c9b89a', 2], ['#3a3a52', 1], ['#b85a3a', 2], ['#8a8f9a', 1], ['#2f4f6f', 1]];
      let y = 8;
      for (const [c, n] of units) {
        const C = R6(c), hh = n * 7 - 1;
        b.rect(3, y, 24, hh, C[3]); b.hline(3, 26, y, C[5]); b.hline(3, 26, y + hh - 1, C[1]);
        b.set(4, y + 2, M[7]); b.set(25, y + 2, M[7]);
        if (n === 2) { b.rect(7, y + 2, 7, 6, hex('#f3e2b0')); for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) g.set(7 + i, y + 2 + j, hex('#ffcf7a')); b.line(10, y + 7, 12, y + 3, INK); for (let k = 0; k < 2; k++) b.ellipse(18 + k * 5, y + 5, 1.5, 1.5, M[6]); }
        else { for (let k = 0; k < 4; k++) b.ellipse(8 + k * 4, y + 3, 1.2, 1.2, M[6]); lit(b, g, 24, y + 3, hex(c === '#3a3a52' ? '#ff4a4a' : '#78ff8a')); }
        y += hh + 1;
      }
      return done(b, g, 15, 58);
    });
  };
  ART.inMicStand = function () {
    return PX.cached('inMic', () => {
      const b = PX.buf(22, 60);
      b.vline(11, 14, 56, M[4]); b.vline(12, 14, 56, M[2]);
      b.line(11, 56, 4, 58, M[3]); b.line(12, 56, 19, 58, M[3]); b.line(11, 56, 11, 58, M[3]);
      b.line(12, 14, 15, 10, M[4]);
      b.rect(13, 2, 6, 10, M[5]); b.ellipse(16, 3, 3, 2.5, M[6]); for (let j = 3; j < 11; j += 2) b.hline(13, 18, j, M[3]);
      b.ellipse(7, 7, 4.5, 5.5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.78 ? M[2] : ((x + y) & 1 ? hex('#2a2a3a') : 0));
      return done(b, null, 11, 58);
    });
  };
  /* canapé */
  ART.inSofa = function (col = '#7a4a5a', w = 72) {
    return PX.cached(`inSofa:${col}:${w}`, () => {
      const H = 42, b = PX.buf(w + 2, H), C = R8(col);
      box(b, 4, 2, w - 6, 16, 4, C, { tex: (i, j) => (hash2(i, j, 3) - 0.5) * 0.05 });
      for (let k = 0; k < 2; k++) { const x0 = 9 + k * Math.round((w - 18) / 2), cw = Math.round((w - 18) / 2) - 2; for (let j = 0; j < 13; j++) for (let i = 0; i < cw; i++) { const cx = Math.min(i, cw - 1 - i), cy = Math.min(j, 12 - j); if (cx + cy < 2) continue; let v = 0.5 + (j < 3 ? 0.18 : 0) - j / 50 + (i < 2 ? 0.08 : 0) - (i > cw - 3 ? 0.12 : 0); if (j === 12) v = 0.2; b.set(x0 + i, 6 + j, rampPick(C, clamp(v), x0 + i, 6 + j)); } b.set(x0 + (cw >> 1), 11, C[3]); }
      box(b, 6, 18, w - 10, 12, 8, C);
      for (let k = 1; k < 2; k++) b.vline(6 + Math.round((w - 10) / 2), 19, 25, C[2]);
      for (const x of [1, w - 8]) { box(b, x, 10, 9, 22, 5, C); }
      for (const x of [5, w - 4]) b.rect(x, 38, 3, 3, WD[2]);
      return done(b, null, Math.round(w / 2) + 1, H - 2);
    });
  };
  /* tables : longue (refuge), ronde (café), basse */
  ART.inTable = function (w = 64, kind = 'long', col = null, things = '') {
    return PX.cached(`inTable:${w}:${kind}:${col}:${things}`, () => {
      const T = col ? R8(col) : WD;
      if (kind === 'round') {
        const b = PX.buf(32, 34);
        b.rect(15, 14, 3, 16, M[2]); b.vline(15, 14, 29, M[4]); b.ellipse(16, 31, 8, 2.4, M[2]);
        b.ellipse(16, 10, 14, 6.4, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.88 ? T[3] : rampPick(T, 0.62 - dy * 0.15 - dx * 0.1, x, y));
        b.hline(4, 28, 15, T[1]);
        if (things.includes('cups')) { b.rect(10, 7, 4, 4, hex('#f3ead6')); b.set(14, 8, hex('#f3ead6')); b.set(11, 7, hex('#6b3f32')); b.rect(19, 9, 4, 3, hex('#e8a050')); b.hline(19, 22, 9, hex('#f7d080')); }
        return done(b, null, 16, 32);
      }
      const dt = kind === 'low' ? 10 : 18, H = dt + 4 + (kind === 'low' ? 10 : 20), b = PX.buf(w + 2, H + 2);
      for (const x of [4, w - 3]) { b.rect(x - 1, dt + 4, 3, H - dt - 4, T[2]); b.vline(x - 1, dt + 4, H - 1, T[3]); }
      box(b, 1, 1, w, 4, dt, T, { tex: (i, j, s) => s === 'top' ? (i % 11 === 0 ? -0.1 : 0) + (fbm(i / 8, j / 2, 3, 2) - 0.5) * 0.1 : 0 });
      const rng = PX.rng(w + things.length);
      if (things.includes('bowls')) for (let x = 8; x < w - 8; x += 15) { b.ellipse(x, 8 + (x % 2) * 2, 4, 2, hex('#e8dcc0')); b.ellipse(x, 7 + (x % 2) * 2, 3, 1, R6('#c08060')[2]); }
      if (things.includes('cups')) for (let x = 12; x < w - 6; x += 18) { b.rect(x, 6 + (x % 3), 4, 4, hex('#f3ead6')); b.set(x + 4, 7 + (x % 3), hex('#f3ead6')); }
      if (things.includes('map')) { b.rect(Math.round(w / 2) - 12, 4, 24, 12, hex('#efe2c0')); for (let k = 0; k < 4; k++) for (let i = 0; i < 22; i++) b.set(Math.round(w / 2) - 11 + i, 6 + k * 3 + Math.round(Math.sin(i / 3 + k) * 1), hex('#b8a070')); b.line(Math.round(w / 2) - 9, 14, Math.round(w / 2) + 8, 6, hex('#e25a5a')); }
      if (things.includes('book')) { b.rect(Math.round(w / 2) - 7, 5, 14, 9, hex('#f3ead6')); b.vline(Math.round(w / 2), 5, 13, hex('#c9b89a')); b.rect(Math.round(w / 2) - 8, 13, 16, 1, R6('#8a2a3a')[3]); for (let k = 0; k < 3; k++) { b.hline(Math.round(w / 2) - 5, Math.round(w / 2) - 2, 7 + k * 2, hex('#8a7a8a')); b.hline(Math.round(w / 2) + 2, Math.round(w / 2) + 5, 7 + k * 2, hex('#8a7a8a')); } }
      if (things.includes('candle')) { b.rect(6, 4, 3, 5, hex('#f3ead6')); b.set(7, 3, hex('#ffd84f')); }
      void rng;
      return done(b, null, Math.round(w / 2) + 1, H);
    });
  };
  ART.inChair = function (col = '#8a5a3a', dir = 'down') {
    return PX.cached(`inChair:${col}:${dir}`, () => {
      const b = PX.buf(16, 28), C = R6(col);
      if (dir === 'up') { box(b, 2, 4, 12, 8, 3, C); b.rect(3, 15, 10, 3, C[4]); }
      else { b.rect(3, 2, 10, 10, C[3]); b.hline(3, 12, 2, C[5]); b.rect(5, 5, 6, 4, C[2]); box(b, 2, 12, 12, 2, 4, C); }
      for (const x of [3, 12]) b.rect(x, 18, 2, 8, C[2]);
      return done(b, null, 8, 26);
    });
  };
  ART.inStool = function (col = '#c0405a') {
    return PX.cached('inStool:' + col, () => {
      const b = PX.buf(14, 26), C = R6(col);
      b.ellipse(7, 5, 6, 2.6, (x, y, dx, dy) => C[dy < 0 ? 4 : 3]); b.hline(1, 13, 7, C[1]);
      b.line(4, 8, 2, 24, M[3]); b.line(10, 8, 12, 24, M[3]); b.hline(4, 10, 17, M[4]);
      return done(b, null, 7, 24);
    });
  };
  ART.inBench = function (w = 64) {
    return PX.cached('inBench:' + w, () => {
      const b = PX.buf(w + 2, 18);
      box(b, 1, 2, w, 3, 6, WD);
      for (const x of [4, w - 4]) b.rect(x - 1, 11, 3, 6, WD[2]);
      return done(b, null, Math.round(w / 2) + 1, 16);
    });
  };
  /* poêle à bois en fonte, tuyau qui monte au plafond */
  ART.inStove = function (pipe = 78) {
    return PX.cached('inStove:' + pipe, () => {
      const H = pipe + 48, b = PX.buf(40, H), g = PX.buf(40, H), F = R8('#3a3444');
      for (let y = 0; y < pipe; y++) { b.rect(17, y, 6, 1, rampPick(F, 0.35, 17, y)); b.set(17, y, F[5]); b.set(22, y, F[1]); }
      for (const y of [10, 40]) b.rect(16, y, 8, 2, F[4]);
      box(b, 3, pipe, 34, 32, 8, F, { tex: (i, j, s) => (hash2(i, j, 4) - 0.5) * 0.06 });
      // porte vitrée et feu
      b.rect(9, pipe + 16, 22, 15, F[1]);
      for (let j = 0; j < 12; j++) for (let i = 0; i < 18; i++) {
        const f = clamp(1 - j / 12 + Math.sin(i * 1.7) * 0.2 + (hash2(i, j, 9) - 0.5) * 0.3);
        const c = f > 0.75 ? hex('#fff2a8') : f > 0.5 ? hex('#ffb03a') : f > 0.25 ? hex('#e25a2a') : hex('#5a2020');
        lit(b, g, 11 + i, pipe + 18 + (11 - j), c, f > 0.25 ? c : 0);
      }
      b.rect(11, pipe + 28, 18, 2, hex('#3a2020'));
      b.vline(20, pipe + 17, pipe + 30, F[2]);
      b.rect(30, pipe + 20, 2, 6, M[6]);
      for (const x of [5, 33]) b.rect(x, pipe + 40, 3, 6, F[2]);
      // bouilloire
      b.ellipse(12, pipe + 2, 6, 4.5, (x, y, dx, dy) => rampPick(M, 0.6 - dx * 0.2 - dy * 0.3, x, y)); b.line(17, pipe + 1, 21, pipe - 2, M[5]);
      for (let a = 0; a < 8; a++) b.set(12 + Math.cos(Math.PI + a / 7 * Math.PI) * 4, pipe - 2 + Math.sin(Math.PI + a / 7 * Math.PI) * 3, M[3]);
      return done(b, g, 20, H - 2);
    });
  };
  ART.inWoodPile = function () {
    return PX.cached('inWoodPile', () => {
      const b = PX.buf(34, 26);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) {
        const cx = 6 + k * 8 + r * 4, cy = 21 - r * 7;
        b.rect(cx - 4, cy - 3, 8, 6, WD[3 + (k + r) % 2]);
        b.ellipse(cx, cy, 3.6, 3.2, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.8 ? WD[2] : (Math.round(d * 3) & 1 ? hex('#dbb07c') : hex('#c18e60')); });
      }
      return done(b, null, 17, 24);
    });
  };
  /* lits superposés, couvertures écossaises */
  ART.inBunk = function (c1 = '#c0405a', c2 = '#2f6a49') {
    return PX.cached(`inBunk:${c1}:${c2}`, () => {
      const w = 48, H = 82, b = PX.buf(w + 2, H), F = WD;
      for (const x of [2, w - 2]) { b.rect(x - 1, 2, 3, H - 4, F[3]); b.vline(x - 1, 2, H - 3, F[5]); }
      const bed = (y, col) => {
        const C = R6(col);
        b.rect(3, y, w - 4, 4, hex('#efe4d0')); b.hline(3, w - 2, y, hex('#fff6e8'));
        for (let j = 0; j < 14; j++) for (let i = 0; i < w - 14; i++) { const x = 11 + i, yy = y + 2 + j; const plaid = ((i >> 2) & 1) ^ ((j >> 2) & 1); b.set(x, yy, C[(plaid ? 3 : 2) + (j === 0 ? 2 : 0) + ((i & 3) === 0 && (j & 3) === 0 ? 1 : 0)]); }
        b.rect(4, y + 1, 9, 6, hex('#f3ead6')); b.hline(4, 12, y + 1, hex('#ffffff')); b.hline(4, 12, y + 6, hex('#c9b89a'));
        b.rect(3, y + 16, w - 4, 4, F[4]); b.hline(3, w - 2, y + 19, F[1]);
      };
      bed(10, c1); bed(50, c2);
      for (let y = 26; y < 52; y += 5) b.hline(w - 9, w - 3, y, F[5]);
      b.vline(w - 9, 26, 52, F[3]);
      return done(b, null, Math.round(w / 2) + 1, H - 2);
    });
  };
  /* lit double avec édredon */
  ART.inBed = function (col = '#4f7fe0') {
    return PX.cached('inBed:' + col, () => {
      const w = 60, H = 64, b = PX.buf(w + 2, H), C = R8(col);
      box(b, 1, 2, w, 14, 3, WD); for (let i = 8; i < w - 6; i += 10) b.vline(1 + i, 6, 15, WD[2]);
      b.rect(3, 16, w - 4, 34, hex('#efe4d0'));
      for (const x of [6, 32]) { PX.shadeBlob(b, x + 11, 21, 11, 5, R6('#f3ead6'), { amb: 0.35 }); }
      for (let j = 0; j < 28; j++) for (let i = 0; i < w - 4; i++) { const x = 3 + i, y = 28 + j; let v = 0.5 + (j < 2 ? 0.25 : 0) - j / 90; if ((i % 12 === 0) || (j % 10 === 4)) v -= 0.1; if (((i >> 2) + (j >> 2)) % 6 === 0) v += 0.08; b.set(x, y, rampPick(C, clamp(v), x, y)); }
      b.rect(3, 56, w - 4, 4, WD[3]); b.hline(3, w - 2, 56, WD[5]);
      for (const x of [3, w - 2]) b.rect(x, 58, 3, 4, WD[2]);
      return done(b, null, Math.round(w / 2) + 1, H - 2);
    });
  };
  ART.inWardrobe = function () {
    return PX.cached('inWardrobe', () => {
      const w = 44, H = 84, b = PX.buf(w + 2, H), C = R8('#8a5a3a');
      box(b, 1, 2, w, 74, 6, C, { tex: (i, j) => (fbm(i / 3, j / 18, 5, 2) - 0.5) * 0.12 });
      b.vline(Math.round(w / 2) + 1, 10, 76, C[1]);
      for (let j = 0; j < 56; j++) for (let i = 0; i < 16; i++) { const x = 26 + i, y = 14 + j; b.set(x, y, rampPick(R6('#9ab0c8'), 0.45 + (i - j * 0.4 + 30) % 14 / 30, x, y)); }
      b.rect(25, 13, 18, 1, C[5]); b.rect(25, 70, 18, 1, C[2]);
      b.rect(19, 40, 2, 6, hex('#e6c06a')); b.rect(25, 40, 1, 6, hex('#e6c06a'));
      b.rect(4, 2, w - 6, 2, C[6]);
      return done(b, null, Math.round(w / 2) + 1, H - 2);
    });
  };
  /* plantes en pot */
  ART.inPlant = function (kind = 'monstera', seed = 1) {
    return PX.cached(`inPlant:${kind}:${seed}`, () => {
      const H = kind === 'ficus' ? 70 : kind === 'cactus' ? 40 : 52, b = PX.buf(36, H), rng = PX.rng(seed);
      const L = RAMPS.leaf, P = R6(kind === 'cactus' ? '#c9b89a' : '#c06a3a');
      if (kind === 'ficus') { b.vline(18, 24, H - 12, WD[3]); b.vline(17, 30, H - 12, WD[2]); for (const [cx, cy, r] of [[18, 14, 11], [10, 24, 8], [26, 24, 8], [14, 34, 7], [23, 36, 7]]) PX.shadeBlob(b, cx, cy, r, r * 0.85, L, { tex: (x, y) => (hash2(x >> 1, y >> 1, seed) - 0.5) * 0.4, amb: 0.2 }); }
      else if (kind === 'cactus') { for (const [cx, top, w2] of [[18, 6, 5], [11, 16, 3], [25, 12, 3]]) for (let y = top; y < H - 12; y++) for (let i = -w2; i <= w2; i++) b.set(cx + i, y, rampPick(RAMPS.grass, 0.55 - i / w2 * 0.25, cx + i, y)); for (let k = 0; k < 14; k++) b.set(13 + rng.int(0, 10), 8 + rng.int(0, H - 22), hex('#f3ead6')); }
      else {
        for (let k = 0; k < 7; k++) {
          const a = -Math.PI / 2 + (k - 3) * 0.42, len = 14 + rng.int(0, 8), ex = 18 + Math.cos(a) * len, ey = H - 16 + Math.sin(a) * len * 1.1;
          b.line(18, H - 14, ex, ey + 4, L[3]);
          PX.shadeBlob(b, ex, ey, 7, 5, kind === 'fern' ? RAMPS.grass : L, { amb: 0.25, tex: (x, y) => kind === 'monstera' && ((x + y) % 5 === 0) ? -0.4 : 0 });
        }
      }
      b.poly([[10, H - 14], [26, H - 14], [24, H - 2], [12, H - 2]], (x, y) => rampPick(P, 0.6 - (x - 10) / 30, x, y));
      b.rect(9, H - 15, 18, 3, P[4]); b.hline(9, 26, H - 15, P[5]);
      return done(b, null, 18, H - 2);
    });
  };
  ART.inFloorLamp = function (col = '#e8c890') {
    return PX.cached('inFloorLamp:' + col, () => {
      const b = PX.buf(22, 66), g = PX.buf(22, 66), C = R6(col);
      b.vline(11, 16, 62, M[3]); b.vline(12, 16, 62, M[2]); b.ellipse(11.5, 62, 6, 2, M[2]);
      b.poly([[5, 16], [18, 16], [16, 3], [7, 3]], (x, y) => rampPick(C, 0.75 - (x - 5) / 30, x, y));
      for (let x = 5; x < 18; x++) { lit(b, g, x, 16, hex('#fff2c8')); g.set(x, 15, hex('#ffd98a')); }
      for (let y = 4; y < 16; y++) for (let x = 7; x < 17; x++) g.set(x, y, hex('#a07840'));
      return done(b, g, 11, 63);
    });
  };
  /* objets accrochés au mur (pied fictif au bas du mur, dessin en hauteur) */
  ART.inWall = function (kind, seed = 1, opts = {}) {
    return PX.cached(`inWall:${kind}:${seed}:${JSON.stringify(opts)}`, () => {
      const rng = PX.rng(seed);
      let b, g = null;
      const frame = (w, h, col = '#6b3f32') => { const F = R6(col); b = PX.buf(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = i < 2 || j < 2 || i >= w - 2 || j >= h - 2; if (e) b.set(i, j, F[i < 2 || j < 2 ? 4 : 2]); } };
      if (kind === 'map') { // carte topographique avec itinéraire
        frame(58, 42, '#8a5a3a');
        for (let j = 2; j < 40; j++) for (let i = 2; i < 56; i++) { const hgt = fbm(i / 14, j / 14, seed, 3); const band = Math.floor(hgt * 9); let c = rampPick(R6('#e8dcb0'), 0.55 + band * 0.03, i, j); if (Math.abs(hgt * 9 - band - 0.5) > 0.44) c = hex('#b08a5a'); if (hgt > 0.68) c = mix(c, hex('#ffffff'), 0.4) | 0xff000000; if (hgt < 0.32) c = hex('#8ab8c8'); b.set(i, j, c); }
        let x = 6, y = 36; while (x < 52) { const nx = x + 3, ny = y - 2 + Math.round(Math.sin(x / 5) * 2); b.line(x, y, nx, ny, hex('#e25a5a')); x = nx; y = Math.max(5, ny); }
        b.rect(48, 5, 4, 4, hex('#e25a5a')); b.set(49, 4, INK);
      } else if (kind === 'poster') {
        const C = R6(opts.col || rng.pick(POP)), C2 = R6(rng.pick(POP));
        b = PX.buf(30, 40); b.rect(0, 0, 30, 40, C[3]); b.hline(0, 29, 0, C[5]);
        const m = seed % 4;
        if (m === 0) { b.ellipse(15, 15, 10, 10, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.3 ? C2[4] : (Math.round(d * 6) & 1 ? hex('#1a1622') : hex('#2c2636')); }); }
        else if (m === 1) { for (let k = 0; k < 6; k++) b.rect(3 + k * 4, 26 - k * 3, 3, 4 + k * 3, C2[2 + (k % 3)]); }
        else if (m === 2) { for (let j = 4; j < 28; j++) b.hline(4, 25, j, ((j >> 2) & 1) ? C2[3] : C[4]); b.ellipse(15, 16, 6, 6, hex('#f3ead6')); }
        else { b.poly([[15, 3], [27, 27], [3, 27]], C2[3]); b.poly([[15, 10], [22, 24], [8, 24]], C[5]); }
        if (opts.txt) PX.text3(b, opts.txt.slice(0, 7), 2, 31, hex('#fff6e8')); else { b.hline(3, 26, 32, hex('#fff6e8')); b.hline(3, 18, 35, hex('#fff6e8')); }
        b.set(14, 0, M[6]);
      } else if (kind === 'clock') {
        b = PX.buf(18, 18); b.ellipse(9, 9, 8.5, 8.5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.8 ? WD[3] : hex('#f3ead6'));
        for (let k = 0; k < 12; k++) b.set(9 + Math.cos(k / 6 * Math.PI) * 6, 9 + Math.sin(k / 6 * Math.PI) * 6, hex('#5a4a5a'));
        b.line(9, 9, 9, 4, INK); b.line(9, 9, 13, 10, INK); b.set(9, 9, hex('#e25a5a'));
      } else if (kind === 'baro') {
        b = PX.buf(22, 22); b.ellipse(11, 11, 10.5, 10.5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.82 ? hex('#c9a040') : Math.hypot(dx, dy) > 0.74 ? WD[2] : hex('#efe4cf'));
        for (let k = -4; k <= 4; k++) { const a = -Math.PI / 2 + k * 0.3; b.set(11 + Math.cos(a) * 7, 11 + Math.sin(a) * 7, k < -1 ? hex('#4f7fe0') : k > 1 ? hex('#e25a5a') : INK); }
        b.line(11, 11, 15, 6, INK); b.line(11, 11, 8, 6, hex('#c9a040')); b.set(11, 11, INK);
        PX.text3(b, 'BARO', 4, 14, hex('#6a5a5a'));
      } else if (kind === 'thermo') {
        b = PX.buf(10, 34); b.rect(1, 0, 8, 34, WD[4]); b.vline(1, 0, 33, WD[6]); b.vline(4, 3, 27, hex('#f3ead6')); b.vline(5, 3, 27, hex('#f3ead6'));
        b.vline(4, 14, 28, hex('#e25a5a')); b.ellipse(4.5, 29, 2.2, 2.2, hex('#e25a5a'));
        for (let y = 4; y < 27; y += 3) b.set(7, y, INK);
      } else if (kind === 'chalk') { // ardoise menu
        const w = opts.w || 54, h = 36; frame(w, h, '#8a5a3a');
        for (let j = 2; j < h - 2; j++) for (let i = 2; i < w - 2; i++) b.set(i, j, rampPick(R6('#2f3a34'), 0.4 + (fbm(i / 8, j / 8, seed, 2) - 0.5) * 0.2, i, j));
        const lines = opts.lines || ['CAFE 1.5', 'NOISETTE 2', 'CREME 3', 'THE 2.5'];
        lines.slice(0, 5).forEach((s, k) => PX.text3(b, s, 5, 5 + k * 6, hex(k === 0 && opts.title ? '#ffd84f' : '#e8e2d0')));
        for (let i = 4; i < w - 4; i += 2) b.set(i, h - 6, hex('#a0a8a0'));
      } else if (kind === 'cork') { // panneau de liège et affichettes
        const w = opts.w || 50, h = opts.h || 36; frame(w, h, '#8a5a3a');
        for (let j = 2; j < h - 2; j++) for (let i = 2; i < w - 2; i++) b.set(i, j, rampPick(R6('#c08a50'), 0.45 + (hash2(i, j, seed) - 0.5) * 0.3, i, j));
        const n = opts.n || 6;
        for (let k = 0; k < n; k++) {
          const pw = rng.int(9, 14), ph = rng.int(10, 14), x = 3 + rng.int(0, w - pw - 6), y = 3 + rng.int(0, h - ph - 6), C = R6(opts.photos && k % 2 === 0 ? '#e8dcc0' : rng.pick(POP));
          b.rect(x, y, pw, ph, C[4]); b.hline(x, x + pw - 1, y, C[5]); b.vline(x + pw - 1, y, y + ph - 1, C[2]);
          if (opts.photos && k % 2 === 0) { b.rect(x + 1, y + 1, pw - 2, ph - 4, R6(rng.pick(['#6f9a5a', '#7ab8e8', '#c08060']))[3]); b.ellipse(x + pw / 2, y + ph / 2, 2, 2, hex('#e6b48f')); }
          else for (let q = 0; q < 3; q++) b.hline(x + 2, x + pw - 3, y + 3 + q * 3, C[1]);
          b.set(x + (pw >> 1), y + 1, hex(rng.pick(['#e25a5a', '#4f7fe0', '#ffd84f'])));
        }
        if (opts.medal) { b.line(w - 12, 3, w - 9, 12, hex('#4f7fe0')); b.line(w - 6, 3, w - 9, 12, hex('#e25a5a')); b.ellipse(w - 9, 15, 3.5, 3.5, hex('#e6c06a')); b.set(w - 10, 14, hex('#fff6c8')); }
        if (opts.bib) { b.rect(4, h - 15, 14, 11, hex('#f3ead6')); b.rect(4, h - 15, 14, 3, hex('#e8402e')); PX.text3(b, '42', 7, h - 10, INK); }
      } else if (kind === 'metro') {
        frame(48, 32, '#3a3a52');
        for (let j = 2; j < 30; j++) for (let i = 2; i < 46; i++) b.set(i, j, hex('#f3ead6'));
        const cols = ['#e25a5a', '#4f7fe0', '#ffd84f', '#7cc46a', '#a66bff'];
        cols.forEach((c, k) => { let x = 4, y = 6 + k * 5; for (let s = 0; s < 6; s++) { const nx = x + 7, ny = Math.max(4, Math.min(27, y + rng.int(-4, 4))); b.line(x, y, nx, ny, hex(c)); b.set(nx, ny, INK); x = nx; y = ny; } });
        b.rect(20, 14, 4, 4, INK); b.rect(21, 15, 2, 2, hex('#ffffff'));
      } else if (kind === 'onair') {
        b = PX.buf(34, 14); g = PX.buf(34, 14); b.rect(0, 0, 34, 14, hex('#2c2c3a')); b.rect(2, 2, 30, 10, hex('#7a1a2a'));
        for (let j = 2; j < 12; j++) for (let i = 2; i < 32; i++) g.set(i, j, hex('#ff4a4a'));
        PX.text3(b, 'ON AIR', 5, 5, hex('#ffd0c8')); PX.text3(g, 'ON AIR', 5, 5, hex('#fff6e8'));
      } else if (kind === 'neon') {
        const txt = opts.txt || 'OPEN', w = PX.textWidth(txt) + 8; b = PX.buf(w, 15); g = PX.buf(w, 15);
        b.rect(0, 0, w, 15, hex('#2a2238')); b.rect(1, 1, w - 2, 13, hex('#3a3148'));
        PX.text(b, txt, 4, 4, hex(opts.col || '#ff4fa0')); PX.text(g, txt, 4, 4, hex(opts.col || '#ff4fa0')); PX.text(g, txt, 5, 4, hex(opts.col || '#ff4fa0'));
      } else if (kind === 'records') { // disques d'or encadrés
        b = PX.buf(56, 22);
        for (let k = 0; k < 3; k++) { const x = k * 19; for (let j = 0; j < 20; j++) for (let i = 0; i < 18; i++) { const e = i < 2 || j < 2 || i >= 16 || j >= 18; b.set(x + i, j, e ? (i < 2 || j < 2 ? hex('#5a3a2e') : hex('#3a2420')) : hex('#1a1622')); } b.ellipse(x + 9, 10, 6, 6, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.3 ? hex('#e25a5a') : (Math.round(Math.hypot(dx, dy) * 5) & 1 ? hex('#e6c06a') : hex('#c9a040'))); }
      } else if (kind === 'hooks') { // frontales et vestes suspendues
        b = PX.buf(46, 40); b.rect(0, 2, 46, 3, WD[4]); b.hline(0, 45, 2, WD[6]);
        for (let k = 0; k < 4; k++) { const x = 5 + k * 11; b.set(x, 5, M[6]); b.set(x, 6, M[6]);
          if (k % 2 === 0) { const C = R6(k === 0 ? '#e25a5a' : '#ffd84f'); b.ellipse(x, 12, 4, 5, (xx, yy, dx, dy) => C[dy < -0.3 ? 4 : 3]); b.rect(x - 2, 10, 4, 3, M[5]); b.rect(x - 1, 11, 2, 1, hex('#fff6c8')); }
          else { const C = R6(k === 1 ? '#2f6a49' : '#4f7fe0'); b.poly([[x - 5, 7], [x + 5, 7], [x + 7, 36], [x - 7, 36]], (xx, yy) => C[(xx + yy) % 7 === 0 ? 2 : 3]); b.vline(x, 8, 35, C[1]); } }
      } else if (kind === 'skis') {
        b = PX.buf(30, 60); b.line(6, 2, 22, 58, R6('#e25a5a')[3]); b.line(7, 2, 23, 58, R6('#e25a5a')[4]); b.line(24, 2, 8, 58, R6('#4f7fe0')[3]); b.line(25, 2, 9, 58, R6('#4f7fe0')[4]);
      } else if (kind === 'pans') {
        b = PX.buf(44, 26); b.rect(0, 1, 44, 2, M[3]);
        for (let k = 0; k < 4; k++) { const x = 5 + k * 11, r = 3 + (k % 2) * 1.5; b.vline(x, 3, 8, M[4]); b.ellipse(x, 10 + r, r + 1, r, (xx, yy, dx, dy) => rampPick(k === 2 ? RAMPS.rust : M, 0.55 - dx * 0.25 - dy * 0.2, xx, yy)); }
      } else if (kind === 'souvenirs') { // le mur des souvenirs : photos, billets, médailles, dossards
        const n = opts.n || 0, w = 92, h = 52; frame(w, h, '#8a5a3a');
        for (let j = 2; j < h - 2; j++) for (let i = 2; i < w - 2; i++) b.set(i, j, rampPick(R6('#c89a64'), 0.45 + (hash2(i, j, seed) - 0.5) * 0.3, i, j));
        PX.text3(b, 'SOUVENIRS', 28, h - 8, hex('#5a3a2e'));
        const pins = Math.min(16, 4 + n);
        for (let k = 0; k < pins; k++) {
          const t = k % 5, x = 4 + ((k * 23) % (w - 22)), y = 6 + ((k * 13 + (k >> 2) * 7) % (h - 26));
          if (t === 0) { b.rect(x, y, 14, 16, hex('#f3ead6')); b.rect(x + 1, y + 1, 12, 11, R6(rng.pick(['#6f9a5a', '#7ab8e8', '#c08060', '#a66bff']))[3]); b.ellipse(x + 7, y + 8, 2, 2.5, hex('#e6b48f')); b.rect(x + 5, y + 10, 5, 2, R6(rng.pick(POP))[3]); }
          else if (t === 1) { b.rect(x, y, 16, 8, R6(rng.pick(['#ffd84f', '#ff8fb0', '#52f2ff']))[4]); for (let q = 0; q < 16; q += 3) b.set(x + q, y + 4, hex('#5a4a5a')); b.vline(x + 11, y, y + 7, hex('#5a4a5a')); }
          else if (t === 2) { b.line(x + 2, y, x + 5, y + 8, hex('#4f7fe0')); b.line(x + 8, y, x + 5, y + 8, hex('#e25a5a')); b.ellipse(x + 5, y + 11, 3.5, 3.5, hex('#e6c06a')); b.set(x + 4, y + 10, hex('#fff6c8')); }
          else if (t === 3) { b.rect(x, y, 15, 12, hex('#f3ead6')); b.rect(x, y, 15, 3, hex(rng.pick(['#e8402e', '#4f7fe0', '#2f6a49']))); PX.text3(b, String(10 + (k * 37) % 89), x + 4, y + 5, INK); }
          else { b.rect(x, y, 13, 13, R6(rng.pick(POP))[3]); b.ellipse(x + 6.5, y + 6.5, 4.5, 4.5, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.3 ? hex('#f3ead6') : hex('#1a1622')); }
          b.set(x + 3, y + 1, hex('#e25a5a'));
        }
        // ficelle de guirlande photo
        for (let i = 2; i < w - 2; i++) b.set(i, 3 + Math.round(Math.sin(i / w * Math.PI) * 3), hex('#5a4a3a'));
      } else if (kind === 'sconce') {
        b = PX.buf(12, 16); g = PX.buf(12, 16); b.rect(5, 8, 2, 7, M[3]); b.poly([[1, 8], [11, 8], [9, 1], [3, 1]], (x, y) => rampPick(R6('#e8c890'), 0.8 - x / 20, x, y));
        for (let x = 2; x < 10; x++) for (let y = 1; y < 9; y++) g.set(x, y, hex('#ffcf7a'));
      } else if (kind === 'vents') {
        b = PX.buf(40, 16); b.rect(0, 0, 40, 16, M[3]); for (let y = 2; y < 15; y += 3) b.hline(2, 37, y, M[1]); b.hline(0, 39, 0, M[5]);
      } else if (kind === 'booth') { // vitre de la cabine de prise de voix
        b = PX.buf(56, 44); g = PX.buf(56, 44);
        for (let j = 0; j < 44; j++) for (let i = 0; i < 56; i++) { const e = i < 3 || j < 3 || i >= 53 || j >= 41; b.set(i, j, e ? (i < 3 || j < 3 ? M[4] : M[2]) : rampPick(R6('#2a3550'), 0.35 + (j / 44) * 0.2, i, j)); }
        for (let j = 6; j < 30; j++) for (let i = 8; i < 48; i++) if (((i + j) & 3) === 0) g.set(i, j, hex('#3a2a20'));
        b.vline(30, 18, 40, M[1]); b.rect(28, 12, 5, 8, M[1]); b.ellipse(24, 15, 3.5, 4, M[1]);
        b.rect(10, 30, 10, 11, M[1]); b.rect(38, 8, 9, 5, hex('#ffcf7a')); g.rect(38, 8, 9, 5, hex('#ffcf7a'));
        for (let k = 0; k < 6; k++) b.set(8 + k * 7, 6 + k, hex('#9ab0c8'));
      }
      return { cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h };
    });
  };
  /* platine de salon sur meuble bas, disques adossés */
  ART.inHifi = function () {
    return PX.cached('inHifi', () => {
      const w = 52, H = 44, b = PX.buf(w + 2, H), g = PX.buf(w + 2, H);
      box(b, 1, 18, w, 18, 6, R8('#8a5a3a'));
      for (let x = 5; x < w - 2; x += 3) b.vline(x, 26, 40, R6(POP[(x * 7) % POP.length])[3]);
      for (const x of [3, w - 2]) b.rect(x, 41, 3, 2, WD[2]);
      box(b, 6, 8, 28, 6, 5, M, { tex: (i, j, s) => s === 'top' ? -0.3 : -0.1 });
      b.ellipse(17, 12, 9, 3.4, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.3 ? hex('#ffd84f') : (Math.round(d * 6) & 1 ? hex('#1a1622') : hex('#2c2636')); });
      b.line(31, 9, 28, 14, M[6]); lit(b, g, 32, 16, hex('#78ff8a'));
      b.rect(38, 2, 12, 18, R6('#2c2c3a')[3]); b.ellipse(44, 13, 4, 4, M[2]); b.ellipse(44, 6, 2, 2, M[3]);
      return done(b, g, Math.round(w / 2) + 1, H - 2);
    });
  };
  /* bureau de la maison : lampe, carnet ouvert, tasse */
  ART.inHomeDesk = function () {
    return PX.cached('inHomeDesk', () => {
      const w = 64, H = 56, b = PX.buf(w + 2, H), g = PX.buf(w + 2, H);
      box(b, 1, 24, w, 6, 10, R8('#a4704a'));
      for (const x of [4, w - 3]) { b.rect(x - 1, 40, 3, 14, WD[3]); }
      box(b, w - 22, 34, 20, 14, 2, R8('#a4704a'));
      b.rect(w - 14, 40, 4, 2, hex('#e6c06a'));
      // lampe d'architecte
      b.line(10, 26, 14, 10, M[3]); b.line(14, 10, 22, 6, M[3]); b.poly([[19, 4], [27, 4], [29, 10], [21, 11]], (x, y) => R6('#2f6a49')[3]); for (let x = 21; x < 30; x++) { lit(b, g, x, 11, hex('#fff2c8')); }
      for (let y = 12; y < 26; y++) for (let x = 18 + (y - 12) / 2; x < 34 + (y - 12) / 2; x++) g.set(x, y, hex('#5a4020'));
      // carnet ouvert
      b.rect(24, 26, 22, 8, hex('#f3ead6')); b.vline(35, 26, 33, hex('#c9b89a')); b.rect(23, 33, 24, 1, R6('#c0405a')[3]);
      for (let k = 0; k < 3; k++) { b.hline(26, 33, 28 + k * 2, hex('#8a7a8a')); b.hline(37, 44, 28 + k * 2, hex('#8a7a8a')); }
      b.rect(50, 25, 5, 5, hex('#3fa7a0')); b.set(55, 27, hex('#3fa7a0')); b.hline(50, 54, 25, hex('#6b3f32'));
      b.rect(6, 22, 3, 4, hex('#ffd84f')); b.rect(7, 18, 1, 4, hex('#e25a5a'));
      return done(b, g, Math.round(w / 2) + 1, H - 2);
    });
  };
  /* paire de chaussures de trail */
  ART.inShoes = function (col = '#e25a5a') {
    return PX.cached('inShoes:' + col, () => {
      const b = PX.buf(26, 12), C = R6(col);
      for (const x of [1, 13]) { b.poly([[x, 10], [x + 2, 3], [x + 7, 3], [x + 8, 6], [x + 11, 7], [x + 11, 10]], C[3]); b.hline(x, x + 11, 9, hex('#efe8dc')); b.hline(x, x + 11, 10, hex('#5a5a6a')); b.hline(x + 3, x + 6, 4, C[5]); b.set(x + 4, 6, hex('#ffffff')); b.set(x + 6, 6, hex('#ffffff')); }
      return done(b, null, 13, 10);
    });
  };
  ART.inCoatRack = function () {
    return PX.cached('inCoatRack', () => {
      const b = PX.buf(26, 66);
      b.vline(13, 6, 60, WD[3]); b.vline(12, 6, 60, WD[5]); b.line(13, 60, 6, 63, WD[3]); b.line(13, 60, 20, 63, WD[3]);
      for (const [x, c] of [[6, '#2f6a49'], [19, '#c0405a']]) { const C = R6(c); b.poly([[x - 5, 10], [x + 5, 10], [x + 6, 38], [x - 6, 38]], (xx, yy) => C[(xx + yy) % 6 === 0 ? 2 : 3]); b.vline(x, 11, 37, C[1]); b.rect(x - 2, 8, 4, 3, C[4]); }
      b.ellipse(13, 6, 6, 3, R6('#ffd84f')[3]);
      return done(b, null, 13, 63);
    });
  };
  ART.inBootRack = function () {
    return PX.cached('inBootRack', () => {
      const w = 50, b = PX.buf(w + 2, 40), rng = PX.rng(4);
      for (let k = 0; k < 3; k++) { b.line(8 + k * 6, 2, 6 + k * 6, 26, M[4]); b.set(8 + k * 6, 2, INK); }
      box(b, 1, 24, w, 10, 4, WD);
      for (let x = 4; x < w - 6; x += 10) { const C = R6(rng.pick(['#6b3f32', '#3a3a52', '#8a5a3a', '#c0405a'])); b.rect(x, 14, 4, 12, C[3]); b.rect(x, 22, 8, 4, C[2]); b.hline(x, x + 7, 25, INK); b.set(x + 1, 16, C[5]); }
      return done(b, null, Math.round(w / 2) + 1, 38);
    });
  };
  /* petite table d'appoint avec une boîte à rythmes */
  ART.inDrumTable = function () {
    return PX.cached('inDrumTable', () => {
      const w = 40, H = 40, b = PX.buf(w + 2, H), g = PX.buf(w + 2, H);
      for (const x of [4, w - 3]) b.rect(x - 1, 22, 3, 16, M[2]);
      box(b, 1, 16, w, 4, 6, R8('#5a4a5a'));
      box(b, 6, 6, 30, 8, 6, R8('#c9c0b0'));
      const C = ['#e25a5a', '#ff8f3a', '#ffd84f', '#f3ead6'];
      for (let i = 0; i < 8; i++) { b.rect(8 + i * 3.5, 15, 2, 3, hex(C[i >> 1])); if (i % 3 === 0) lit(b, g, 8 + i * 3.5, 14, hex('#ff4a4a')); }
      for (let i = 0; i < 6; i++) b.ellipse(10 + i * 4.5, 9, 1.2, 1.2, hex('#3a3a52'));
      PX.text3(b, '808', 28, 7, hex('#e25a5a'));
      return done(b, g, Math.round(w / 2) + 1, H - 2);
    });
  };
  /* tabouret de bar et carafe d'eau */
  ART.inCarafe = function () {
    return PX.cached('inCarafe', () => {
      const b = PX.buf(20, 18);
      b.rect(3, 4, 6, 12, hex('#bcdbe6')); b.rect(4, 1, 4, 3, hex('#bcdbe6')); b.vline(4, 6, 14, hex('#ffffff')); b.rect(3, 9, 6, 7, hex('#8ab8d8'));
      for (const x of [12, 16]) { b.rect(x, 9, 3, 7, hex('#cfe6ee')); b.rect(x, 12, 3, 4, hex('#8ab8d8')); }
      return done(b, null, 10, 16);
    });
  };

  /* brosse à disques en velours */
  ART.inBrush = function () {
    return PX.cached('inBrush', () => {
      const b = PX.buf(18, 10);
      b.rect(2, 2, 13, 4, WD[4]); b.hline(2, 14, 2, WD[6]); b.rect(3, 6, 11, 2, R6('#8a2a3a')[3]); b.hline(3, 13, 7, R6('#8a2a3a')[1]);
      b.rect(6, 3, 5, 2, hex('#e6c06a'));
      return done(b, null, 9, 8);
    });
  };
  /* présentoir à bouchons d'oreilles */
  ART.inEarplugs = function () {
    return PX.cached('inEarplugs', () => {
      const b = PX.buf(20, 22);
      box(b, 1, 3, 18, 15, 3, R6('#3fa7a0'));
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const c = R6(['#ffd84f', '#ff8f3a', '#ff8fb0'][(i + j) % 3]); b.ellipse(5 + i * 5, 9 + j * 4, 1.6, 1.4, c[4]); b.set(5 + i * 5, 9 + j * 4, c[5]); }
      PX.text3(b, 'DB', 7, 0, hex('#2a2238'));
      return done(b, null, 10, 20);
    });
  };
})();
