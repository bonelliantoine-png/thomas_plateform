/* Sol peint au pixel près, par morceaux de 256 px mis en cache.
   Matériaux à bords organiques (herbe, terre, sable) et à bords nets (pavés, dalles, bois),
   falaises vues de face, eau avec rives et profondeur, ombres posées en décalcomanies. */
(function () {
  'use strict';
  const { RAMPS, rampPick, fbm, noise, hash2, voronoi, hex } = PX;
  const M = {
    GRASS: 0, DIRT: 1, COBBLE: 2, PLAZA: 3, WOOD: 4, ASPHALT: 5, WATER: 6, SAND: 7, FOREST: 8, MEADOW: 9,
    CLIFF: 10, STAIRS: 11, DANCE: 12, GRAVEL: 13, BRICKP: 14, MOSS: 15,
    SNOW: 16, SCREE: 17, ROCK: 18, TRACK: 19, MUD: 20
  };
  const SOFT = new Set([M.GRASS, M.DIRT, M.SAND, M.FOREST, M.MEADOW, M.GRAVEL, M.MOSS, M.SNOW, M.SCREE, M.ROCK, M.MUD]);
  const GREEN = new Set([M.GRASS, M.FOREST, M.MEADOW, M.MOSS]);
  const T = 32, CH = 256;
  const TER = { M, SOFT, GREEN, T, CH };
  window.TER = TER;

  const G = RAMPS.grass, D = RAMPS.dirt, S = RAMPS.stone, SW = RAMPS.stoneW, W = RAMPS.wood, A = RAMPS.asphalt, WA = RAMPS.water, SA = RAMPS.sand;
  const FLOWERS = ['#f4efe0', '#ffd75e', '#ff8fb0', '#9fb8ff', '#ffffff', '#ffb35c', '#d58cff'].map(hex);

  function matAt(R, x, y) {
    const tx = Math.floor(x / T), ty = Math.floor(y / T);
    if (tx < 0 || ty < 0 || tx >= R.W || ty >= R.H) return M.FOREST;
    return R.mat[ty * R.W + tx];
  }
  function hAt(R, x, y) {
    const tx = Math.floor(x / T), ty = Math.floor(y / T);
    if (tx < 0 || ty < 0 || tx >= R.W || ty >= R.H) return 0;
    return R.height[ty * R.W + tx];
  }
  /* matériau visible en un pixel, avec bords tordus par le bruit pour les sols souples */
  let VC = null; // cache du matériau visible, rempli par morceau
  function visMat(R, x, y, s) {
    if (VC) { const i = (x | 0) - VC.x0, j = (y | 0) - VC.y0; if (i >= 0 && j >= 0 && i < VC.w && j < VC.h) return VC.d[j * VC.w + i]; }
    const m0 = matAt(R, x, y);
    if (!SOFT.has(m0) && m0 !== M.WATER) return m0;
    const amp = 7;
    const wx = (fbm(x / 23, y / 23, s + 3, 2) - 0.5) * 2 * amp, wy = (fbm(x / 23, y / 23, s + 41, 2) - 0.5) * 2 * amp;
    const m1 = matAt(R, x + wx, y + wy);
    if (m0 === M.WATER) return m1 === M.WATER || SOFT.has(m1) ? m1 : m0;
    if (m1 === M.WATER) return m1;
    if (SOFT.has(m1)) {
      // une rive ne déborde jamais d'une marche de hauteur
      if (hAt(R, x + wx, y + wy) !== hAt(R, x, y)) return m0;
      return m1;
    }
    return m0;
  }
  TER.visMat = visMat; TER.matAt = matAt; TER.hAt = hAt;

  /* --- herbe : aplats olive, grandes taches de lumière en nuage, touffes sombres groupées --- */
  function grass(R, x, y, s, shift) {
    const base = fbm(x / 60, y / 60, s, 3);
    const lp = fbm(x / 120, y / 100, s + 5, 3);
    let v = 0.56 + (base - 0.5) * 0.22 + shift;
    // taches de lumière en forme de nuage, bord net
    if (lp > 0.6) v += 0.13; else if (lp < 0.36) v -= 0.1;
    // touffes : grappes de 2 à 4 brins sombres, pointes claires
    const C = 9, cx = Math.floor(x / C), cy = Math.floor(y / C);
    const h = hash2(cx, cy, s + 7);
    if (h < 0.42 + (lp < 0.4 ? 0.2 : 0)) {
      const ox = cx * C + 1 + Math.floor(hash2(cx, cy, s + 8) * 4), oy = cy * C + 2 + Math.floor(hash2(cx, cy, s + 9) * 3);
      const lx = x - ox, ly = y - oy;
      const nb = 2 + Math.floor(hash2(cx, cy, s + 10) * 3);
      for (let k = 0; k < nb; k++) {
        const bx = k * 2 - (k > 1 ? 1 : 0), lean = k === 0 ? -1 : k === nb - 1 ? 1 : 0;
        for (let t = 0; t < 5; t++) {
          const px = bx + Math.round(lean * t / 3), py = 4 - t;
          if (lx === px && ly === py) { v += t >= 3 ? -0.04 : -0.22; return rampPick(G, Math.max(0.02, Math.min(0.98, v)), x, y, 0); }
        }
      }
      if (ly === 5 && lx >= -1 && lx <= nb * 2) v -= 0.12;
    }
    return rampPick(G, Math.max(0.02, Math.min(0.98, v)), x, y, 0.5);
  }
  function forest(R, x, y, s) {
    let c = grass(R, x, y, s, -0.24);
    const hh = hash2(x >> 1, y >> 1, s + 21);
    if (hh < 0.012) c = RAMPS.leafO[3 + ((hh * 1000) | 0) % 3];
    else if (hh < 0.022) c = RAMPS.dirt[3];
    return c;
  }
  function meadow(R, x, y, s) {
    const cx = Math.floor(x / 6), cy = Math.floor(y / 6);
    const h = hash2(cx, cy, s + 31);
    const zone = fbm(x / 60, y / 60, s + 32, 2);
    if (h < 0.22 + zone * 0.35) {
      const fx = cx * 6 + 1 + Math.floor(hash2(cx, cy, s + 33) * 3), fy = cy * 6 + 1 + Math.floor(hash2(cx, cy, s + 34) * 3);
      const col = FLOWERS[Math.floor(hash2(cx, cy, s + 35) * FLOWERS.length)];
      const lx = x - fx, ly = y - fy;
      if ((lx === 0 && ly === 0) || (lx === 1 && ly === 1) || (lx === -1 && ly === 1) || (lx === 0 && ly === 2)) return col;
      if (lx === 0 && ly === 1) return hex('#ffe9a0');
      if (lx === 0 && ly === 3) return G[2];
    }
    return grass(R, x, y, s, 0.05);
  }
  function dirt(R, x, y, s, ramp, shift = 0) {
    let v = 0.55 + (fbm(x / 26, y / 26, s + 50, 2) - 0.5) * 0.3 + shift;
    // ornières légères
    v += (fbm(x / 6, y / 40, s + 52, 1) - 0.5) * 0.08;
    const vo = voronoi(x, y, 7, s + 53);
    if (hash2(vo.id, 1, s) < 0.07 && vo.d1 < 1.7) {
      const dy = y - vo.cy;
      return dy > 0.3 ? ramp[2] : (dy < -0.5 ? S[6] : S[5]);
    }
    // bord : l'herbe surplombe et fait une ombre sur la terre
    const up = visMat(R, x, y - 2, s), up1 = visMat(R, x, y - 1, s);
    if (GREEN.has(up1) && hash2(x, y, s + 54) < 0.55) return G[4];
    if (GREEN.has(up)) v -= 0.22;
    const lf = visMat(R, x - 2, y, s), rt = visMat(R, x + 2, y, s), dn = visMat(R, x, y + 1, s);
    if (GREEN.has(lf) || GREEN.has(rt)) v -= 0.1;
    if (GREEN.has(dn)) v += 0.1;
    return rampPick(ramp, Math.max(0, Math.min(1, v)), x, y, 0.4);
  }
  function gravel(R, x, y, s) {
    const h = hash2(x, y, s + 60), h2 = hash2(x >> 1, y >> 1, s + 61);
    const v = 0.35 + h2 * 0.35 + (h < 0.12 ? 0.25 : 0) - (h > 0.9 ? 0.2 : 0);
    return rampPick(SW, v, x, y);
  }
  function cobble(R, x, y, s) {
    const vo = voronoi(x, y * 1.25, 12, s + 70);
    const e = vo.d2 - vo.d1;
    const st = fbm(x / 60, y / 60, s + 72, 2);
    if (e < 1.0) return hash2(vo.id, 3, s) < 0.12 ? G[3] : SW[2];
    const t = hash2(vo.id, 2, s);
    let v = 0.56 + (t - 0.5) * 0.12 + (st - 0.5) * 0.25;
    if (e < 2.2 && y > vo.cy / 1.25) v -= 0.08;
    if (e < 2.2 && y < vo.cy / 1.25) v += 0.07;
    return rampPick(SW, Math.max(0, Math.min(1, v)), x, y, 0.3);
  }
  function plaza(R, x, y, s, ramp = RAMPS.stoneW) {
    const row = Math.floor(y / 16), off = (row & 1) * 16;
    const col = Math.floor((x + off) / 32);
    const lx = (x + off) % 32, ly = y % 16;
    const t = hash2(col, row, s + 80);
    // taches et usure à grande échelle, pas de bruit pixel
    const st = fbm(x / 70, y / 70, s + 81, 2);
    let v = 0.62 + (t - 0.5) * 0.08 + (st - 0.5) * 0.28;
    if (lx === 0 || ly === 0) { v -= 0.16; if (hash2(x, y, s + 84) < 0.12) return G[3]; }
    else if (ly === 1 || lx === 1) v += 0.07;
    else if (ly === 15) v -= 0.05;
    // fissure rare
    if (t < 0.04 && ly > 3 && ly < 13 && Math.abs(lx - 6 - (ly >> 1)) < 0.6) v -= 0.25;
    return rampPick(ramp, Math.max(0, Math.min(1, v)), x, y, 0.35);
  }
  function wood(R, x, y, s) {
    const row = Math.floor(y / 6), ly = y % 6;
    const len = 40, off = Math.floor(hash2(row, 0, s + 90) * len);
    const col = Math.floor((x + off) / len), lx = (x + off) % len;
    if (ly === 5) return W[1];
    if (lx === 0) return W[2];
    const t = hash2(col, row, s + 91);
    let v = 0.5 + (t - 0.5) * 0.25 + (noise(x / 9, y * 2 + row * 13, s + 92) - 0.5) * 0.2;
    if (ly === 0) v += 0.12;
    if ((lx === 2 || lx === len - 3) && (ly === 2)) return W[1];
    return rampPick(W, Math.max(0, Math.min(1, v)), x, y);
  }
  function asphalt(R, x, y, s) {
    const h = hash2(x, y, s + 100);
    let v = 0.45 + (fbm(x / 40, y / 40, s + 101, 2) - 0.5) * 0.3 + (h < 0.08 ? 0.25 : 0);
    return rampPick(A, v, x, y);
  }
  function dance(R, x, y, s) {
    const cx = Math.floor(x / 16), cy = Math.floor(y / 16), lx = x % 16, ly = y % 16;
    const on = (cx + cy) & 1;
    if (lx === 0 || ly === 0) return hex('#120f1c');
    const pal = on ? ['#2a1d3f', '#3a2553', '#4c2d66'] : ['#171528', '#1f1c35', '#2a2645'];
    let v = 1 - (lx + ly) / 30;
    return hex(pal[v > 0.75 ? 2 : v > 0.4 ? 1 : 0]);
  }
  function brickp(R, x, y, s) {
    const row = Math.floor(y / 8), off = (row & 1) * 8;
    const lx = (x + off) % 16, ly = y % 8;
    if (lx === 0 || ly === 0) return RAMPS.brick[1];
    const t = hash2(Math.floor((x + off) / 16), row, s + 110);
    let v = 0.5 + (t - 0.5) * 0.3 + (ly === 1 ? 0.15 : 0) + (ly === 7 ? -0.1 : 0);
    return rampPick(RAMPS.brick, v, x, y);
  }
  function stairs(R, x, y, s) {
    const ly = y % 8;
    const v = ly < 2 ? 0.8 : ly < 5 ? 0.6 : 0.32;
    if (ly === 7) return S[1];
    const edge = x % T;
    if (edge < 2 || edge > T - 3) return S[2];
    return rampPick(S, v + (hash2(x, y, s) - 0.5) * 0.08, x, y);
  }
  /* falaise vue de face : strates, fissures verticales, herbe qui pend du bord */
  function cliff(R, x, y, s) {
    const ty = Math.floor(y / T);
    // hauteur totale de la face : on remonte jusqu'au sommet
    let top = ty; while (top > 0 && R.mat[(top - 1) * R.W + Math.floor(x / T)] === M.CLIFF) top--;
    let bot = ty; while (bot < R.H - 1 && R.mat[(bot + 1) * R.W + Math.floor(x / T)] === M.CLIFF) bot++;
    const fy = y - top * T, fh = (bot - top + 1) * T;
    const hang = 2 + Math.floor(hash2(x >> 1, top, s + 120) * 6) + Math.floor(noise(x / 5, top, s + 121) * 4);
    if (fy < hang) return fy === hang - 1 ? G[2] : G[Math.max(2, 5 - fy)];
    const vo = voronoi(x, y * 0.45, 11, s + 122);
    const crack = vo.d2 - vo.d1 < 1.1;
    let v = 0.62 - (fy / fh) * 0.35 + (fbm(x / 7, y / 22, s + 123, 2) - 0.5) * 0.3;
    if (crack) v -= 0.28;
    else if (vo.d2 - vo.d1 < 2.3) v += 0.12;
    if (fy > fh - 3) v -= 0.25;
    if (hash2(x, y, s + 124) < 0.02) return G[3];
    return rampPick(RAMPS.stoneW, Math.max(0, Math.min(1, v)), x, y);
  }
  function water(R, x, y, s) {
    const tx = Math.floor(x / T), ty = Math.floor(y / T);
    const depth = R.wdepth ? R.wdepth[ty * R.W + tx] : 3;
    let near = 99;
    for (let k = 1; k <= 9; k++) {
      if (visMat(R, x, y - k, s) !== M.WATER || visMat(R, x - k, y, s) !== M.WATER || visMat(R, x + k, y, s) !== M.WATER || visMat(R, x, y + k, s) !== M.WATER) { near = k; break; }
    }
    // rive nord : le bord de terre fait une bande d'ombre sur l'eau
    if (near <= 3 && visMat(R, x, y - near, s) !== M.WATER) return near === 1 ? WA[1] : WA[2];
    // haut-fond clair près des rives, profond au centre
    let v = 0.5 - Math.min(depth, 5) * 0.06 + (near < 10 ? (10 - near) * 0.035 : 0);
    v += (PX.fbm(x / 30, y / 14, s + 130, 2) - 0.5) * 0.2;
    // petites rides horizontales
    const rz = PX.noise(x / 9, y / 2.2, s + 131);
    if (rz > 0.78) v += 0.16; else if (rz < 0.16) v -= 0.08;
    if (near === 1) v = 0.82;
    return rampPick(WA, Math.max(0, Math.min(0.92, v)), x, y);
  }
  function sand(R, x, y, s) { return dirt(R, x, y, s, SA, 0.1); }
  const SNOWR = ['#5a6a9a', '#7a8cb8', '#9cadd0', '#bccbe2', '#d8e2ee', '#eef2f6', '#fbfbf8'].map(hex);
  function snow(R, x, y, s) {
    let v = 0.74 + (fbm(x / 40, y / 30, s + 140, 2) - 0.5) * 0.25;
    // congères : ombres bleues sous les bosses
    const dr = fbm(x / 14, y / 7, s + 141, 2);
    if (dr > 0.62) v -= 0.2; else if (dr > 0.56) v += 0.08;
    if (hash2(x, y, s + 142) < 0.01) v += 0.15;
    const up = visMat(R, x, y - 2, s); if (up !== M.SNOW && up !== M.CLIFF) v -= 0.25;
    return rampPick(SNOWR, Math.max(0, Math.min(1, v)), x, y, 0.4);
  }
  function scree(R, x, y, s) {
    const vo = voronoi(x, y, 6, s + 150);
    if (vo.d2 - vo.d1 < 0.9) return RAMPS.stoneW[1];
    const t = hash2(vo.id, 1, s);
    let v = 0.45 + t * 0.3 + ((vo.cy - y) * 0.06) + ((vo.cx - x) * 0.02);
    return rampPick(RAMPS.stoneW, Math.max(0, Math.min(1, v)), x, y, 0.3);
  }
  function rock(R, x, y, s) {
    let v = 0.52 + (fbm(x / 20, y / 14, s + 160, 3) - 0.5) * 0.4;
    const cr = voronoi(x, y * 0.7, 18, s + 161); if (cr.d2 - cr.d1 < 1.2) v -= 0.25;
    if (fbm(x / 8, y / 8, s + 162, 1) > 0.72) return G[3];
    return rampPick(RAMPS.stoneW, Math.max(0, Math.min(1, v)), x, y, 0.35);
  }
  const TRACKR = ['#4a2a26', '#6a3a30', '#8a4a38', '#a65a40', '#bf6e4c', '#d48a64'].map(hex);
  function track(R, x, y, s) {
    if (y % 40 === 0 || y % 40 === 1) return hex('#efe8dc');
    const v = 0.55 + (fbm(x / 20, y / 20, s + 170, 2) - 0.5) * 0.2 + (hash2(x, y, s + 171) < 0.05 ? 0.15 : 0);
    return rampPick(TRACKR, v, x, y, 0.4);
  }
  function mud(R, x, y, s) {
    let v = 0.35 + (fbm(x / 12, y / 12, s + 180, 2) - 0.5) * 0.35;
    const pd = fbm(x / 18, y / 9, s + 181, 2); if (pd > 0.64) return rampPick(RAMPS.water, 0.35 + (pd - 0.64), x, y, 0.4);
    return rampPick(RAMPS.dirt, Math.max(0, Math.min(1, v)), x, y, 0.4);
  }

  function shadePixel(R, x, y, s) {
    const m = visMat(R, x, y, s);
    switch (m) {
      case M.GRASS: return grass(R, x, y, s, 0);
      case M.MOSS: return grass(R, x, y, s, -0.1);
      case M.FOREST: return forest(R, x, y, s);
      case M.MEADOW: return meadow(R, x, y, s);
      case M.DIRT: return dirt(R, x, y, s, D);
      case M.SAND: return sand(R, x, y, s);
      case M.GRAVEL: return gravel(R, x, y, s);
      case M.COBBLE: return cobble(R, x, y, s);
      case M.PLAZA: return plaza(R, x, y, s);
      case M.WOOD: return wood(R, x, y, s);
      case M.ASPHALT: return asphalt(R, x, y, s);
      case M.DANCE: return dance(R, x, y, s);
      case M.BRICKP: return brickp(R, x, y, s);
      case M.STAIRS: return stairs(R, x, y, s);
      case M.CLIFF: return cliff(R, x, y, s);
      case M.WATER: return water(R, x, y, s);
      case M.SNOW: return snow(R, x, y, s);
      case M.SCREE: return scree(R, x, y, s);
      case M.ROCK: return rock(R, x, y, s);
      case M.TRACK: return track(R, x, y, s);
      case M.MUD: return mud(R, x, y, s);
    }
    return grass(R, x, y, s, 0);
  }

  /* bords des sols durs : bordure sombre et liseré clair, comme une marche */
  function hardEdge(R, x, y, m, c) {
    if (SOFT.has(m) || m === M.WATER || m === M.CLIFF) return c;
    const n = matAt(R, x, y - 1), sN = matAt(R, x, y + 1), w = matAt(R, x - 1, y), e = matAt(R, x + 1, y);
    if (m === M.DANCE || m === M.STAIRS) return c;
    if (sN !== m && SOFT.has(sN)) return PX.mix(c, PX.INK, 0.45) | 0xff000000;
    if ((w !== m && SOFT.has(w)) || (e !== m && SOFT.has(e))) return PX.mix(c, PX.INK, 0.3) | 0xff000000;
    if (n !== m && SOFT.has(n)) return PX.mix(c, hex('#fff2c8'), 0.25) | 0xff000000;
    return c;
  }

  /* rebords latéraux des plateaux, ombre au pied des falaises */
  function heightShade(R, x, y, c) {
    const h = hAt(R, x, y), m = matAt(R, x, y);
    if (m === M.CLIFF) return c;
    for (let k = 1; k <= 3; k++) {
      if (hAt(R, x - k, y) > h && matAt(R, x - k, y) !== M.CLIFF && matAt(R, x - k, y) !== M.STAIRS) return PX.mix(c, hex('#141a3a'), 0.5 - k * 0.1) | 0xff000000;
      if (hAt(R, x + k, y) > h && matAt(R, x + k, y) !== M.CLIFF && matAt(R, x + k, y) !== M.STAIRS) return PX.mix(c, hex('#141a3a'), 0.42 - k * 0.1) | 0xff000000;
    }
    // bord du plateau vu d'en haut : liseré
    if (hAt(R, x - 1, y) < h && matAt(R, x - 1, y) !== M.STAIRS && m !== M.STAIRS) return PX.mix(c, PX.INK, 0.55) | 0xff000000;
    if (hAt(R, x + 1, y) < h && matAt(R, x + 1, y) !== M.STAIRS && m !== M.STAIRS) return PX.mix(c, PX.INK, 0.55) | 0xff000000;
    if (hAt(R, x - 2, y) < h && m !== M.STAIRS) return PX.mix(c, hex('#fff2c8'), 0.18) | 0xff000000;
    // pied de falaise
    for (let k = 1; k <= 5; k++) if (matAt(R, x, y - k) === M.CLIFF) return PX.mix(c, hex('#141a3a'), 0.42 - k * 0.07) | 0xff000000;
    return c;
  }

  /* rendu d'un morceau en petites étapes (pour ne jamais bloquer une image) */
  const MG = 12;
  TER.chunkJob = function (R, cx, cy) {
    const s = R.seed, x0 = cx * CH, y0 = cy * CH;
    const vc = { x0: x0 - MG, y0: y0 - MG, w: CH + 2 * MG, h: CH + 2 * MG, d: new Uint8Array((CH + 2 * MG) * (CH + 2 * MG)) };
    const b = PX.buf(CH, CH);
    let phase = 0, row = 0, canvas = null;
    return {
      get canvas() { return canvas; },
      step(budget) {
        const t0 = performance.now();
        while (performance.now() - t0 < budget) {
          if (phase === 0) {
            const y = vc.y0 + row;
            for (let i = 0; i < vc.w; i++) vc.d[row * vc.w + i] = visMat(R, vc.x0 + i, y, s);
            if (++row >= vc.h) { phase = 1; row = 0; }
          } else if (phase === 1) {
            VC = vc;
            for (let r = 0; r < 4 && row < CH; r++, row++) {
              const y = y0 + row;
              for (let i = 0; i < CH; i++) {
                const x = x0 + i;
                const m = matAt(R, x, y);
                let c = shadePixel(R, x, y, s);
                c = hardEdge(R, x, y, m, c);
                c = heightShade(R, x, y, c);
                b.d[row * CH + i] = c;
              }
            }
            VC = null;
            if (row >= CH) phase = 2;
          } else {
            const cv = b.canvas();
            const ctx = cv.getContext('2d');
            for (const dc of R.decals) {
              const w = dc.cv.width, h = dc.cv.height;
              if (dc.x + w < x0 || dc.y + h < y0 || dc.x > x0 + CH || dc.y > y0 + CH) continue;
              ctx.globalAlpha = dc.alpha == null ? 1 : dc.alpha;
              ctx.drawImage(dc.cv, Math.round(dc.x - x0), Math.round(dc.y - y0));
            }
            ctx.globalAlpha = 1;
            canvas = cv; return true;
          }
        }
        return false;
      }
    };
  };
  TER.renderChunk = function (R, cx, cy) { const j = TER.chunkJob(R, cx, cy); while (!j.step(1000)); return j.canvas; };

  /* profondeur d'eau (distance en tuiles à la rive) */
  TER.computeWater = function (R) {
    const { W, H } = R;
    const d = new Uint8Array(W * H);
    let changed = true;
    for (let i = 0; i < W * H; i++) d[i] = R.mat[i] === M.WATER ? 99 : 0;
    while (changed) {
      changed = false;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; if (!d[i]) continue;
        let m = 99;
        if (x > 0) m = Math.min(m, d[i - 1]); if (x < W - 1) m = Math.min(m, d[i + 1]);
        if (y > 0) m = Math.min(m, d[i - W]); if (y < H - 1) m = Math.min(m, d[i + W]);
        if (m + 1 < d[i]) { d[i] = m + 1; changed = true; }
      }
    }
    R.wdepth = d;
  };

  /* transforme les marches de hauteur en faces de falaise */
  TER.computeCliffs = function (R) {
    const { W, H } = R;
    for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (R.mat[i] === M.STAIRS || R.mat[i - W] === M.STAIRS) continue;
      if (R.height[i] < R.height[i - W] && R.mat[i - W] !== M.CLIFF) {
        const diff = R.height[i - W] - R.height[i];
        for (let k = 0; k < diff && y + k < H; k++) R.mat[i + k * W] = M.CLIFF;
      }
    }
  };
})();
