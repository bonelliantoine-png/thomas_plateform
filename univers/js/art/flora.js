/* Végétation : arbres à feuillage en grappes (ombrage sphérique + dômes de feuilles), buissons,
   touffes d'herbe animées, fleurs, rochers, souches. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, voronoi, hex } = PX;
  const ART = window.ART = window.ART || {};
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  /* feuillage : union de bulles, chacune ombrée comme une sphère, texturée de grappes */
  function canopy(b, blobs, ramp, seed, opts = {}) {
    const { cell = 6, lightBias = 0, flowers = null } = opts;
    const L = [-0.48, -0.72, 0.5];
    const ln = Math.hypot(L[0], L[1], L[2]); L[0] /= ln; L[1] /= ln; L[2] /= ln;
    let minY = 1e9, maxY = -1e9;
    for (const bl of blobs) { minY = Math.min(minY, bl.y - bl.r); maxY = Math.max(maxY, bl.y + bl.r); }
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
      const vo = voronoi(x, y, cell, seed + 3);
      const dome = 1 - Math.min(1, vo.d1 / (cell * 0.75));
      let best = null, bz = -1e9;
      for (const bl of blobs) {
        const dx = x + 0.5 - bl.x, dy = (y + 0.5 - bl.y) / (bl.sy || 1);
        const d = Math.hypot(dx, dy);
        const rr = bl.r + (dome - 0.45) * 3.2;
        if (d > rr) continue;
        const z = Math.sqrt(Math.max(0, rr * rr - d * d)) + (bl.z || 0);
        if (z > bz) { bz = z; best = { bl, dx, dy, rr, z: z - (bl.z || 0) }; }
      }
      if (!best) continue;
      const { bl, dx, dy, rr, z } = best;
      const nx = dx / rr, ny = dy / rr, nz = z / rr;
      let l = nx * L[0] + ny * L[1] + nz * L[2];
      // grappes : chaque grappe a son dôme éclairé en haut à gauche ; creux sombres seulement côté ombre
      const lcx = x - vo.cx, lcy = y - vo.cy;
      const dl = (-lcx * 0.45 - lcy * 0.85) / cell;
      l += dl * 0.3 + (PX.hash2(vo.id, 11, seed) - 0.5) * 0.1;
      if (vo.d2 - vo.d1 < 1.2 && l < 0.45 && dl < 0) l -= 0.12;
      if (PX.hash2(x, y, seed + 77) < 0.05 && l > 0.5) l += 0.14;
      // le bas du houppier est dans l'ombre de lui-même
      const t = (y - minY) / (maxY - minY);
      l -= Math.max(0, t - 0.55) * 0.75;
      l += lightBias;
      let v = 0.12 + l * 0.86;
      b.set(x, y, rampPick(ramp, Math.max(0, Math.min(1, v)), x, y));
      if (flowers && hash2(vo.id, 5, seed) < flowers.p && vo.d1 < 1.3) b.set(x, y, flowers.cols[Math.floor(hash2(vo.id, 6, seed) * flowers.cols.length)]);
    }
  }

  /* feuillage façon Eastward : grappes dentelées superposées, posterisées, dessinées du bas vers le haut
     (les grappes hautes recouvrent les basses et y projettent leur liseré sombre) */
  function canopy2(b, blobs, ramp, seed, opts = {}) {
    const { rc = 10, flowers = null, bias = 0 } = opts;
    const rng = PX.rng(seed * 3 + 11);
    const n = ramp.length;
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const bl of blobs) { minX = Math.min(minX, bl.x - bl.r); maxX = Math.max(maxX, bl.x + bl.r); minY = Math.min(minY, bl.y - bl.r * (bl.sy || 1)); maxY = Math.max(maxY, bl.y + bl.r * (bl.sy || 1)); }
    const ccx = (minX + maxX) / 2, ccy = (minY + maxY) / 2, RR = Math.max(maxX - minX, maxY - minY) / 2;
    const inside = (x, y) => { let m = -1e9; for (const bl of blobs) { const d = bl.r - Math.hypot(x - bl.x, (y - bl.y) / (bl.sy || 1)); if (d > m) m = d; } return m; };
    const clumps = [];
    for (let y = minY; y <= maxY; y += rc * 0.85) for (let x = minX; x <= maxX; x += rc * 1.05) {
      const cx = x + (rng() - 0.5) * rc * 0.7, cy = y + (rng() - 0.5) * rc * 0.6;
      if (inside(cx, cy) > -rc * 0.1 && cx > rc && cy > rc && cx < b.w - rc && cy < b.h - rc) clumps.push({ x: cx, y: cy, r: rc * (0.8 + rng() * 0.45), k: rng() * 9 });
    }
    clumps.sort((a, b) => b.y - a.y);
    for (const c of clumps) {
      // ton de la grappe selon sa place dans le houppier (lumière haut-gauche, bas dans l'ombre)
      const gx = (c.x - ccx) / RR, gy = (c.y - ccy) / RR;
      let base = 0.56 - gx * 0.22 - gy * 0.42 + bias + (rng() - 0.5) * 0.08;
      const bi = Math.max(1, Math.min(n - 2, Math.round(base * (n - 1))));
      const R0 = c.r;
      for (let y = Math.floor(c.y - R0 - 2); y <= c.y + R0 + 2; y++) for (let x = Math.floor(c.x - R0 - 2); x <= c.x + R0 + 2; x++) {
        const dx = x + 0.5 - c.x, dy = y + 0.5 - c.y, d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const rad = R0 * (1 + 0.1 * Math.sin(a * 6 + c.k) + 0.07 * Math.sin(a * 11 + c.k * 2)) + (hash2(x, y, seed) - 0.5) * 0.9;
        if (d > rad) continue;
        const lit = (dx * 0.55 + dy * 0.85) / rad;
        let idx = bi;
        if (lit < -0.62) idx += 2; else if (lit < -0.28) idx += 1;
        else if (lit > 0.7) idx -= 2; else if (lit > 0.42) idx -= 1;
        if (d > rad - 1.3 && dy > 0) idx -= 1;
        // éclats de feuilles côté lumière, feuilles sombres côté ombre
        const hsh = hash2(x, y, seed + 5);
        if (lit < -0.2 && hsh < 0.09) idx += 1;
        else if (lit > 0.3 && hsh < 0.07) idx -= 1;
        idx = Math.max(0, Math.min(n - 1, idx));
        b.set(x, y, ramp[idx]);
        if (flowers && lit < 0.2 && hash2(x >> 1, y >> 1, seed + 9) < flowers.p * 0.25) b.set(x, y, flowers.cols[Math.floor(hash2(x, y, seed + 10) * flowers.cols.length)]);
      }
    }
  }

  function trunk(b, cx, top, bottom, w, seed) {
    const WR = RAMPS.wood;
    for (let y = top; y <= bottom; y++) {
      const flare = y > bottom - 4 ? (y - (bottom - 4)) : 0;
      const half = w / 2 + flare * 0.9;
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const u = (x - (cx - half)) / (2 * half);
        let v = 0.62 - u * 0.5 + (hash2(x, (y / 3) | 0, seed) - 0.5) * 0.2;
        if (hash2(x, 7, seed) < 0.2) v -= 0.15;
        if (y < top + 5) v -= 0.25;
        b.set(x, y, rampPick(WR, Math.max(0, Math.min(1, v)), x, y));
      }
    }
  }

  /* arbre feuillu : renvoie { trunk, crown, w, h, ax, ay } (ax, ay : pied du tronc dans le sprite) */
  ART.tree = function (opts = {}) {
    const { r = 30, kind = 'leaf', seed = 1, trunkH = 16, flowers = null } = opts;
    const key = `tree:${r}:${kind}:${seed}:${trunkH}:${flowers ? 1 : 0}`;
    return PX.cached(key, () => {
      const rng = PX.rng(seed);
      const ramp = RAMPS[kind] || RAMPS.leaf;
      const w = Math.ceil(r * 2.5 + 8 + r / 2.1), cx = w / 2;
      const crownCy = r + 10;
      const h = Math.ceil(crownCy + r * 0.8 + trunkH + 4);
      const ay = h - 3;
      const blobs = [{ x: cx, y: crownCy, r: r * 0.86, sy: 0.92 }];
      const n = 6 + Math.floor(rng() * 4);
      for (let i = 0; i < n; i++) {
        const a = -Math.PI * 0.95 + (i / (n - 1)) * Math.PI * 0.9 * 2 * 0.62 + rng() * 0.3;
        const ang = Math.PI + a;
        const dist = r * (0.48 + rng() * 0.2);
        blobs.push({ x: cx + Math.cos(ang) * dist * 1.05, y: crownCy + Math.sin(ang) * dist * 0.8 - r * 0.05, r: r * (0.42 + rng() * 0.18), z: 2 + rng() * 4, sy: 0.9 });
      }
      blobs.push({ x: cx - r * 0.25, y: crownCy + r * 0.38, r: r * 0.5, z: 1 });
      blobs.push({ x: cx + r * 0.3, y: crownCy + r * 0.36, r: r * 0.48, z: 1 });
      const tb = PX.buf(w, h);
      trunk(tb, cx, crownCy + r * 0.3, ay, Math.max(5, r * 0.22), seed);
      // racines
      tb.set(cx - r * 0.2 - 2, ay, RAMPS.wood[2]); tb.set(cx + r * 0.2 + 2, ay, RAMPS.wood[2]);
      tb.outline(0, { auto: true });
      const cb = PX.buf(w, Math.ceil(crownCy + r * 0.95 + 10));
      canopy2(cb, blobs, ramp, seed, { flowers, rc: Math.max(7, Math.round(r / 4.2)) });
      cb.outline(ramp[0]);
      return { trunk: tb.canvas(), crown: cb.canvas(), w, h, ax: Math.round(cx), ay, r, crownH: cb.h };
    });
  };

  /* conifère : étages triangulaires, ombres indigo, pointes claires */
  ART.pine = function (opts = {}) {
    const { h = 96, seed = 1, kind = 'leafB' } = opts;
    return PX.cached(`pine:${h}:${seed}:${kind}`, () => {
      const ramp = RAMPS[kind] || RAMPS.leafB;
      const rng = PX.rng(seed);
      const w = Math.round(h * 0.62), cx = w / 2;
      const trunkH = Math.round(h * 0.16);
      const tb = PX.buf(w, h);
      trunk(tb, cx, h - trunkH - 6, h - 3, 6, seed);
      tb.outline(0, { auto: true });
      const cb = PX.buf(w, h - trunkH + 2);
      const tiers = 5 + Math.floor(rng() * 2);
      for (let k = tiers - 1; k >= 0; k--) {
        const ty = 4 + (k / tiers) * (h - trunkH - 16), bh = (h - trunkH) / tiers * 1.55;
        const half = (w / 2 - 3) * (0.35 + 0.65 * (k + 1) / tiers);
        for (let y = Math.floor(ty); y < ty + bh && y < cb.h; y++) {
          const t = (y - ty) / bh;
          const hw = half * Math.pow(t, 0.8) + (PX.hash2(y, k, seed) - 0.5) * 2;
          for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
            const u = (x - (cx - hw)) / (2 * hw + 0.01);
            let v = 0.75 - u * 0.55 - t * 0.32 + (PX.hash2(x >> 1, y, seed + k) - 0.5) * 0.16;
            // franges de branches en dents de scie
            if (t > 0.82 && ((x + k * 3) % 5) < 2) continue;
            if (Math.abs(x - cx) < 1 && t < 0.15) v += 0.1;
            cb.set(x, y, rampPick(ramp, clamp(v), x, y, 0.5));
          }
        }
      }
      cb.outline(ramp[0]);
      return { trunk: tb.canvas(), crown: cb.canvas(), w, h, ax: Math.round(cx), ay: h - 3, r: w / 2, crownH: cb.h };
    });
  };
  ART.bush = function (opts = {}) {
    const { r = 11, kind = 'leaf', seed = 1, flowers = null, wide = 1.4 } = opts;
    const key = `bush:${r}:${kind}:${seed}:${flowers ? flowers.cols.join() : 0}:${wide}`;
    return PX.cached(key, () => {
      const rng = PX.rng(seed + 99);
      const ramp = RAMPS[kind] || RAMPS.leaf;
      const w = Math.ceil(r * 2 * wide + 6 + r * 0.9), h = Math.ceil(r * 1.9 + 4 + r * 0.5);
      const b = PX.buf(w, h);
      const blobs = [];
      const n = 3 + Math.floor(rng() * 3);
      for (let i = 0; i < n; i++) blobs.push({ x: 3 + r * 0.9 + (i / (n - 1 || 1)) * (w - 6 - r * 1.8), y: h - r * 0.95 - 2 - rng() * r * 0.25, r: r * (0.75 + rng() * 0.3), z: rng() * 3 });
      canopy2(b, blobs, ramp, seed, { rc: Math.max(5, Math.round(r / 2.4)), flowers, bias: 0.06 });
      b.outline(ramp[0]);
      return { cv: b.canvas(), w, h, ax: Math.round(w / 2), ay: h - 2 };
    });
  };

  /* touffe d'herbe haute : 2 images pour le vent */
  ART.tuft = function (seed = 1, tall = false) {
    return PX.cached(`tuft:${seed}:${tall}`, () => {
      const G = RAMPS.grass;
      const frames = [];
      for (let f = 0; f < 2; f++) {
        const w = 11, h = tall ? 14 : 9;
        const b = PX.buf(w, h);
        const rng = PX.rng(seed);
        const blades = tall ? 7 : 5;
        for (let i = 0; i < blades; i++) {
          const bx = 1 + rng() * (w - 3), bh = (tall ? 7 : 4) + rng() * (tall ? 6 : 4), lean = (rng() - 0.5) * 3 + (f ? 1 : 0);
          for (let k = 0; k < bh; k++) {
            const t = k / bh;
            const x = Math.round(bx + lean * t * t), y = h - 1 - k;
            b.set(x, y, G[Math.min(G.length - 1, 2 + Math.floor(t * 6))]);
          }
        }
        b.outline(G[1], { sides: 'lr' });
        frames.push(b.canvas());
      }
      return { frames, w: 11, h: tall ? 14 : 9 };
    });
  };

  ART.flowerPatch = function (seed = 1, col = '#ff8fb0') {
    return PX.cached(`fp:${seed}:${col}`, () => {
      const b = PX.buf(14, 10);
      const rng = PX.rng(seed);
      const c = hex(col), c2 = PX.mix(c, hex('#ffffff'), 0.4) | 0xff000000;
      for (let i = 0; i < 5; i++) {
        const x = 2 + Math.floor(rng() * 10), y = 2 + Math.floor(rng() * 5);
        b.set(x, y + 1, RAMPS.grass[3]); b.set(x, y + 2, RAMPS.grass[2]);
        b.set(x, y, c); b.set(x - 1, y, c); b.set(x + 1, y, c); b.set(x, y - 1, c2);
        b.set(x, y, hex('#ffe58a'));
      }
      return { cv: b.canvas(), w: 14, h: 10 };
    });
  };

  ART.rock = function (seed = 1, r = 8) {
    return PX.cached(`rock:${seed}:${r}`, () => {
      const w = r * 2 + 4, h = Math.round(r * 1.5) + 4;
      const b = PX.buf(w, h);
      const S = RAMPS.stoneW;
      const rng = PX.rng(seed);
      PX.shadeBlob(b, w / 2, h - r * 0.7 - 2, r, r * 0.72, S, { tex: (x, y) => (hash2(x >> 1, y >> 1, seed) - 0.5) * 0.18, amb: 0.1 });
      if (rng() < 0.6) for (let i = 0; i < 6; i++) b.set(w / 2 - r * 0.5 + rng() * r, h - r * 1.3 + rng() * 3, RAMPS.grass[4 + (i & 1)]);
      b.outline(S[0]);
      return { cv: b.canvas(), w, h, ax: Math.round(w / 2), ay: h - 2 };
    });
  };

  ART.stump = function (seed = 1) {
    return PX.cached(`stump:${seed}`, () => {
      const b = PX.buf(18, 14);
      trunk(b, 9, 4, 12, 9, seed);
      b.ellipse(9, 4, 6, 2.5, (x, y, dx, dy) => (Math.round(Math.hypot(dx * 3, dy * 3)) & 1) ? RAMPS.wood[6] : RAMPS.wood[5]);
      b.outline(0, { auto: true });
      return { cv: b.canvas(), w: 18, h: 14, ax: 9, ay: 12 };
    });
  };

  /* ombre au sol (décalcomanie) : ellipse pleine, alpha appliqué au dessin */
  ART.shadow = function (rx, ry) {
    rx = Math.round(rx); ry = Math.round(ry);
    return PX.cached(`shadow:${rx}:${ry}`, () => {
      const b = PX.buf(rx * 2 + 2, ry * 2 + 2);
      b.ellipse(rx + 1, ry + 1, rx, ry, hex('#121838'));
      return b.canvas();
    });
  };
  ART.shadowRect = function (w, h, skew = 0) {
    return PX.cached(`shadowR:${w}:${h}:${skew}`, () => {
      const b = PX.buf(w + Math.abs(skew) + 2, h);
      for (let y = 0; y < h; y++) { const o = Math.round(skew * (y / h)); b.hline(o, o + w - 1, y, hex('#121838')); }
      return b.canvas();
    });
  };
})();
