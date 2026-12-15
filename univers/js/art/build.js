/* Bâtiments en vue 3/4 (toit vu de dessus, façade de face).
   Chaque bâtiment renvoie { cv, glow, w, h, base } : glow = pixels émissifs (vitres, néons) allumés la nuit. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex, mix } = PX;
  const ART = window.ART = window.ART || {};
  const INK = PX.INK;
  const WARM = ['#ffcf7a', '#ffb45c', '#ffe3a3'].map(hex);

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* toits */
  function roofTiles(b, g, x0, y0, w, h, ramp, seed, style) {
    const tw = style === 'slate' ? 7 : 9, th = style === 'slate' ? 6 : 7;
    for (let y = 0; y < h; y++) {
      const row = Math.floor(y / th), ly = y % th;
      const off = (row & 1) ? Math.floor(tw / 2) : 0;
      for (let x = 0; x < w; x++) {
        const col = Math.floor((x + off) / tw), lx = (x + off) % tw;
        let v = 0.56 + (y / h) * -0.12 + (hash2(col, row, seed) - 0.5) * 0.22;
        if (style === 'tile') {
          // tuiles arrondies : bord bas sombre, dos éclairé
          const cxx = Math.abs(lx - tw / 2) / (tw / 2);
          v += (1 - cxx) * 0.18 - (ly / th) * 0.2;
          if (ly === th - 1) v -= 0.35;
          if (lx === 0) v -= 0.18;
        } else {
          if (ly === th - 1) v -= 0.32;
          if (ly === 0) v += 0.15;
          if (lx === 0) v -= 0.2;
        }
        if (hash2(x >> 1, y >> 1, seed + 3) < 0.03) v += 0.15;
        let c = rampPick(ramp, clamp(v), x0 + x, y0 + y);
        // mousse et usure
        if (hash2(col, row, seed + 9) < 0.06 && hash2(x, y, seed) < 0.5) c = RAMPS.roofG[3 + (x & 1)];
        b.set(x0 + x, y0 + y, c);
      }
    }
    // faîtage et rives
    for (let x = 0; x < w; x++) { b.set(x0 + x, y0, ramp[ramp.length - 1]); b.set(x0 + x, y0 + 1, ramp[ramp.length - 2]); b.set(x0 + x, y0 + 2, ramp[1]); }
    for (let y = 0; y < h; y++) { b.set(x0, y0 + y, ramp[0]); b.set(x0 + 1, y0 + y, ramp[ramp.length - 3]); b.set(x0 + w - 1, y0 + y, ramp[0]); b.set(x0 + w - 2, y0 + y, ramp[1]); }
  }
  function roofFlat(b, x0, y0, w, h, seed) {
    const S = RAMPS.stone;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = 0.5 + (hash2(x, y, seed) - 0.5) * 0.12 + (PX.fbm(x / 20, y / 20, seed, 2) - 0.5) * 0.2;
      if (x < 3 || x > w - 4 || y < 3 || y > h - 4) v = (y < 2 || x < 2) ? 0.78 : (y > h - 2 || x > w - 2) ? 0.2 : 0.62;
      b.set(x0 + x, y0 + y, rampPick(S, clamp(v), x, y));
    }
    // flaques et gravier
    for (let i = 0; i < 3; i++) { const px = x0 + 8 + hash2(i, 1, seed) * (w - 16), py = y0 + 8 + hash2(i, 2, seed) * (h - 16); b.ellipse(px, py, 5, 2, S[3]); }
  }
  function roofMetal(b, x0, y0, w, h, ramp, seed) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const lx = x % 6;
      let v = 0.52 + (lx === 0 ? -0.3 : lx === 1 ? 0.22 : lx === 2 ? 0.1 : 0) - (y / h) * 0.15;
      if (hash2(x >> 2, y >> 2, seed) < 0.05) v -= 0.1;
      let c = rampPick(ramp, clamp(v), x, y);
      if (PX.fbm(x / 14, y / 14, seed + 5, 2) > 0.66) c = rampPick(RAMPS.rust, clamp(v), x, y);
      b.set(x0 + x, y0 + y, c);
    }
    for (let x = 0; x < w; x++) { b.set(x0 + x, y0, ramp[ramp.length - 1]); b.set(x0 + x, y0 + h - 1, ramp[0]); }
  }

  /* murs */
  function wallFill(b, x0, y0, w, h, kind, color, seed) {
    const ramp = color ? PX.rampFrom(color, 7) : (kind === 'brick' ? RAMPS.brick : kind === 'wood' ? RAMPS.wood : kind === 'concrete' ? RAMPS.stone : RAMPS.plaster);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = 0.55;
      if (kind === 'brick') {
        const row = Math.floor(y / 5), off = (row & 1) * 5, lx = (x + off) % 10, ly = y % 5;
        if (ly === 4 || lx === 0) v = 0.18; else v = 0.5 + (hash2(Math.floor((x + off) / 10), row, seed) - 0.5) * 0.25 + (ly === 0 ? 0.1 : 0);
      } else if (kind === 'wood') {
        const lx = x % 8;
        v = lx === 0 ? 0.15 : lx === 1 ? 0.7 : 0.52 + (PX.noise(x / 3, y / 14, seed) - 0.5) * 0.25;
      } else if (kind === 'concrete') {
        v = 0.55 + (PX.fbm(x / 10, y / 10, seed, 2) - 0.5) * 0.22 + (y % 24 === 0 ? -0.2 : 0) + ((x % 48) === 0 ? -0.12 : 0);
      } else {
        v = 0.6 + (PX.fbm(x / 12, y / 12, seed, 2) - 0.5) * 0.18;
        if (hash2(x >> 2, y >> 2, seed + 1) < 0.02) v -= 0.12;
      }
      // ombre de l'avant-toit, pied plus sombre, coin gauche éclairé
      v -= Math.max(0, 1 - y / 7) * 0.4;
      v -= Math.max(0, (y - (h - 6)) / 6) * 0.15;
      if (x < 2) v += 0.1; if (x > w - 3) v -= 0.12;
      b.set(x0 + x, y0 + y, rampPick(ramp, clamp(v), x0 + x, y0 + y));
    }
    return ramp;
  }

  /* fenêtre : cadre, vitre avec reflet diagonal, intérieur chaud émissif */
  function windowAt(b, g, x, y, w, h, opts = {}) {
    const { frame = RAMPS.wood, shop = false, lit = true, curtain = null, seed = 1, sill = true } = opts;
    b.rect(x - 1, y - 1, w + 2, h + 2, frame[1]);
    b.rect(x, y, w, h, frame[4]);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const diag = (i + j * 0.7) % (w + 6);
      let c = mix(hex('#24304f'), hex('#3c5476'), j / h);
      if (diag > 2 && diag < 4.5) c = hex('#8fb0c4');
      if (diag >= 4.5 && diag < 5.5) c = hex('#5a7894');
      b.set(x + i, y + j, c | 0xff000000);
      if (lit) g.set(x + i, y + j, WARM[(i + j + seed) % 3]);
    }
    if (curtain) { for (let j = 1; j < h - 1; j++) { b.set(x + 1, y + j, hex(curtain)); b.set(x + 2, y + j, hex(curtain)); b.set(x + w - 2, y + j, hex(curtain)); g.set(x + 1, y + j, 0); g.set(x + w - 2, y + j, 0); } }
    if (!shop) { b.vline(x + Math.floor(w / 2), y, y + h - 1, frame[3]); b.hline(x, x + w - 1, y + Math.floor(h / 2), frame[3]); g.vline(x + Math.floor(w / 2), y, y + h - 1, 0); g.hline(x, x + w - 1, y + Math.floor(h / 2), 0); }
    else { b.hline(x, x + w - 1, y + h - 4, frame[3]); g.hline(x, x + w - 1, y + h - 4, 0); }
    if (sill) { b.hline(x - 2, x + w + 1, y + h + 1, frame[5]); b.hline(x - 2, x + w + 1, y + h + 2, frame[1]); }
  }
  function doorAt(b, g, x, y, w, h, opts = {}) {
    const { kind = 'single', ramp = RAMPS.wood, lit = true } = opts;
    b.rect(x - 2, y - 2, w + 4, h + 2, ramp[1]);
    b.rect(x - 1, y - 1, w + 2, h + 1, ramp[5]);
    if (kind === 'shutter') {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.set(x + i, y + j, j % 3 === 0 ? RAMPS.metal[2] : RAMPS.metal[4 + (j % 3 === 1 ? 1 : 0)]);
      return;
    }
    if (kind === 'glass') {
      windowAt(b, g, x, y, w, h, { shop: true, lit, sill: false });
      return;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let v = 0.45 + (i === 0 ? 0.2 : 0) - (j < 3 ? 0.15 : 0);
      if (kind === 'double' && i === Math.floor(w / 2)) v = 0.12;
      if ((i - 2) % 6 === 0 && j > 3 && j < h - 3) v -= 0.1;
      b.set(x + i, y + j, rampPick(ramp, clamp(v), x + i, y + j));
    }
    // petite vitre haute et poignée
    if (h > 26) { b.rect(x + 3, y + 4, w - 6, 6, hex('#2b3a58')); if (lit) g.rect(x + 3, y + 4, w - 6, 6, WARM[0]); }
    b.set(x + w - 4, y + Math.floor(h * 0.55), hex('#e8c86a'));
    // marche
    b.rect(x - 3, y + h, w + 6, 3, RAMPS.stone[5]); b.hline(x - 3, x + w + 2, y + h + 2, RAMPS.stone[2]);
  }

  /* enseigne : planche, néon ou panneau lumineux */
  function signAt(b, g, cx, y, text, style, color) {
    const tw = PX.textWidth(text);
    const w = tw + 10, h = 13, x = Math.round(cx - w / 2);
    const col = hex(color || '#ff4fa0');
    if (style === 'neon') {
      b.rect(x, y, w, h, hex('#15121f')); b.rect(x + 1, y + 1, w - 2, h - 2, hex('#221c33'));
      b.hline(x, x + w - 1, y + h, INK);
      PX.text(b, text, x + 5, y + 3, mix(col, hex('#ffffff'), 0.45) | 0xff000000);
      PX.text(g, text, x + 5, y + 3, col);
      // halo de néon dans le calque émissif
      for (let j = y + 1; j < y + h - 1; j++) for (let i = x + 1; i < x + w - 1; i++) if (!g.get(i, j) && (g.get(i - 1, j) || g.get(i + 1, j) || g.get(i, j - 1) || g.get(i, j + 1))) g.set(i, j, mix(col, hex('#000000'), 0.55) | 0xff000000);
      // vis
      b.set(x + 2, y + 2, RAMPS.metal[6]); b.set(x + w - 3, y + 2, RAMPS.metal[6]);
    } else if (style === 'board') {
      b.rect(x, y, w, h, hex('#f1e6cc')); b.rect(x, y, w, 1, hex('#fff8e6')); b.rect(x, y + h - 1, w, 1, hex('#a8977a'));
      b.rect(x - 1, y - 1, 1, h + 2, INK); b.rect(x + w, y - 1, 1, h + 2, INK); b.hline(x, x + w - 1, y - 1, INK); b.hline(x, x + w - 1, y + h, INK);
      PX.text(b, text, x + 5, y + 3, col);
    } else {
      const R = RAMPS.wood;
      b.rect(x, y, w, h, R[4]); b.hline(x, x + w - 1, y, R[6]); b.hline(x, x + w - 1, y + h - 1, R[2]);
      for (let i = x; i < x + w; i++) if (hash2(i, y, 3) < 0.2) b.set(i, y + 5, R[3]);
      b.outline(0, {});
      PX.text(b, text, x + 5, y + 3, hex('#fff1cf'), { shadow: R[1] });
    }
    return { x, w, h };
  }

  function awningAt(b, x, y, w, color, color2) {
    const c1 = PX.rampFrom(color, 5), c2 = PX.rampFrom(color2 || '#f3ead6', 5);
    const h = 9;
    for (let j = 0; j < h; j++) {
      const inset = Math.round((h - j) * 0.35);
      for (let i = -inset; i < w + inset; i++) {
        const stripe = Math.floor((i + 40) / 6) & 1;
        const r = stripe ? c1 : c2;
        b.set(x + i, y + j, r[j < 2 ? 3 : j > h - 3 ? 1 : 2]);
      }
    }
    // festons
    for (let i = -1; i < w + 1; i += 6) { b.ellipse(x + i + 3, y + h, 3, 2, (xx, yy) => (Math.floor((xx - x + 40) / 6) & 1 ? c1 : c2)[1]); }
    for (let i = -3; i < w + 3; i++) b.set(x + i, y + h + 3, 0);
    return h + 2;
  }

  /* Bâtiment paramétrique */
  ART.building = function (o) {
    const key = 'bld:' + JSON.stringify(o);
    return PX.cached(key, () => {
      const seed = o.seed || 1;
      const rng = PX.rng(seed);
      const w = o.w || 128, roofD = o.roofD == null ? 44 : o.roofD, wallH = o.wallH || 56;
      const top = o.chimney || o.antenna || o.dish ? 18 : 4;
      const eave = o.roof === 'flat' ? 2 : 5;
      const h = top + roofD + eave + wallH + 5;
      const b = PX.buf(w + 8, h + 2), g = PX.buf(w + 8, h + 2);
      const X = 4;
      const ry = top, wy = top + roofD + eave;
      // mur
      wallFill(b, X, wy, w, wallH, o.wall || 'plaster', o.wallColor, seed);
      // soubassement
      for (let i = 0; i < w; i++) for (let j = 0; j < 5; j++) b.set(X + i, wy + wallH + j, rampPick(RAMPS.stone, j === 0 ? 0.7 : 0.35 - j * 0.04 + (hash2(i >> 2, j, seed) - 0.5) * 0.1, i, j));
      // toit
      const rr = RAMPS[o.roofRamp || (o.roof === 'tile' ? 'roofR' : o.roof === 'metal' ? 'metal' : 'roofS')];
      if (o.roof === 'flat') roofFlat(b, X - 2, ry, w + 4, roofD, seed);
      else if (o.roof === 'metal') roofMetal(b, X - 3, ry, w + 6, roofD, rr, seed);
      else roofTiles(b, g, X - 3, ry, w + 6, roofD, rr, seed, o.roof === 'slate' ? 'slate' : 'tile');
      // avant-toit : épaisseur sombre
      for (let i = -3; i < w + 3; i++) for (let j = 0; j < eave; j++) b.set(X + i, ry + roofD + j, j === 0 ? rr[2] : j < 3 ? RAMPS.wood[1] : 0);
      if (o.roof === 'flat') { b.hline(X - 2, X + w + 1, ry + roofD, RAMPS.stone[1]); b.hline(X - 2, X + w + 1, ry + roofD + 1, RAMPS.stone[0]); }
      // cheminée, antenne, parabole
      if (o.chimney) { const cx = X + Math.round(w * 0.72); b.rect(cx, 4, 10, ry + 10 - 4, RAMPS.brick[4]); b.rect(cx, 4, 10, 3, RAMPS.brick[2]); b.rect(cx - 1, 3, 12, 2, RAMPS.stone[5]); b.vline(cx, 4, ry + 9, RAMPS.brick[5]); b.vline(cx + 9, 4, ry + 9, RAMPS.brick[2]); }
      if (o.antenna) { const ax = X + Math.round(w * 0.25); b.vline(ax, 1, ry + 12, RAMPS.metal[3]); b.hline(ax - 5, ax + 5, 5, RAMPS.metal[4]); b.hline(ax - 3, ax + 3, 9, RAMPS.metal[4]); g.set(ax, 1, PX.NEON.red); }
      if (o.dish) { const dx = X + Math.round(w * 0.45); b.ellipse(dx, 10, 7, 6, (x, y, ddx, ddy) => rampPick(RAMPS.metal, clamp(0.75 - ddx * 0.3 - ddy * 0.2), x, y)); b.vline(dx + 2, 14, ry + 8, RAMPS.metal[2]); }
      // ouvertures
      const doorW = o.doorW || 20, doorH = Math.min(wallH - 10, o.doorH || 34);
      const doorX = X + Math.round((o.doorAt == null ? 0.5 : o.doorAt) * w - doorW / 2);
      const doorY = wy + wallH - doorH;
      const lit = o.lit !== false;
      const winY = wy + Math.max(10, Math.round(wallH * 0.28));
      const winH = o.shop ? Math.min(wallH - 20, 26) : Math.min(16, wallH - 24);
      const winW = o.shop ? (o.shopW || 34) : (o.winW || 14);
      const slots = [];
      const nWin = o.windows == null ? Math.max(1, Math.floor((w - doorW - 16) / (winW + 14))) : o.windows;
      const free = [];
      for (let x = X + 8; x + winW < X + w - 6; x += 2) if (x + winW < doorX - 6 || x > doorX + doorW + 6) free.push(x);
      for (let k = 0; k < nWin && free.length; k++) {
        const t = nWin === 1 ? 0.5 : k / (nWin - 1);
        let target = X + 8 + t * (w - 16 - winW);
        let best = free[0]; for (const f of free) if (Math.abs(f - target) < Math.abs(best - target)) best = f;
        if (slots.some(s => Math.abs(s - best) < winW + 6)) continue;
        slots.push(best);
      }
      const frame = o.frame ? PX.rampFrom(o.frame, 7) : RAMPS.wood;
      for (const sx of slots) {
        windowAt(b, g, sx, o.shop ? wy + wallH - winH - 6 : winY, winW, winH, { frame, shop: !!o.shop, lit: lit && rng() < 0.85, curtain: o.curtain || (rng() < 0.3 ? '#c05a6a' : null), seed: (sx | 0) });
        if (o.flowerbox && !o.shop) { const fy = winY + winH + 3; b.rect(sx - 1, fy, winW + 2, 4, RAMPS.wood[3]); for (let i = 0; i < winW; i += 2) { b.set(sx + i, fy - 1, RAMPS.grass[4]); b.set(sx + i + 1, fy - 2, hex(rng() < 0.5 ? '#ff8fb0' : '#ffd75e')); } }
      }
      doorAt(b, g, doorX, doorY, doorW, doorH, { kind: o.door || 'single', ramp: o.doorColor ? PX.rampFrom(o.doorColor, 7) : RAMPS.wood, lit });
      // auvent
      if (o.awning) awningAt(b, doorX - 6 - (o.awningW ? (o.awningW - doorW - 12) / 2 : 0), wy + wallH - doorH - 12, o.awningW || doorW + 12, o.awning, o.awning2);
      // enseigne
      let signY = o.signY != null ? wy + o.signY : wy + 3;
      if (o.sign) signAt(b, g, o.signX != null ? X + o.signX : doorX + doorW / 2, signY, o.sign, o.signStyle || 'wood', o.signColor);
      // extras
      const ex = o.extras || [];
      if (ex.includes('ac')) { const ax = X + w - 22, ay = wy + 12; b.rect(ax, ay, 16, 12, RAMPS.metal[5]); b.rect(ax + 2, ay + 2, 12, 8, RAMPS.metal[3]); for (let i = 0; i < 12; i += 2) b.vline(ax + 2 + i, ay + 2, ay + 9, RAMPS.metal[2]); b.hline(ax, ax + 15, ay, RAMPS.metal[7]); b.vline(ax + 8, ay + 12, wy + wallH - 2, RAMPS.metal[2]); }
      if (ex.includes('pipes')) { const px = X + 3; b.vline(px, wy + 2, wy + wallH, RAMPS.metal[4]); b.vline(px + 1, wy + 2, wy + wallH, RAMPS.metal[2]); for (let y = wy + 8; y < wy + wallH; y += 14) b.hline(px - 1, px + 2, y, RAMPS.metal[5]); }
      if (ex.includes('lights')) { for (let i = 0; i < w; i += 7) { const yy = wy + 2 + Math.round(Math.sin(i / w * Math.PI) * 5); b.set(X + i, yy - 1, INK); const c = [PX.NEON.yellow, PX.NEON.pink, PX.NEON.cyan, PX.NEON.orange][(i / 7) % 4 | 0]; b.set(X + i, yy, c); g.set(X + i, yy, c); } }
      if (ex.includes('posters')) { const cols = ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a']; let px = X + 6; for (let k = 0; k < 3; k++) { const pw = 9, ph = 13, py = wy + wallH - ph - 9 - (k % 2) * 3; if (px + pw > doorX - 2 && px < doorX + doorW + 2) px = doorX + doorW + 4; if (px + pw > X + w - 4) break; b.rect(px, py, pw, ph, hex(cols[(k + seed) % 5])); b.rect(px + 1, py + 1, pw - 2, 5, hex('#1a1426')); b.hline(px + 1, px + pw - 2, py + 8, hex('#ffffff')); b.hline(px + 1, px + pw - 4, py + 10, hex('#1a1426')); px += pw + 3; } }
      if (ex.includes('graffiti')) { const gx = X + w - 40, gy = wy + wallH - 20; const cols = [PX.NEON.cyan, PX.NEON.pink, PX.NEON.yellow]; for (let i = 0; i < 26; i++) { const yy = gy + Math.round(Math.sin(i / 3) * 3); b.set(gx + i, yy, cols[(i >> 3) % 3]); b.set(gx + i, yy + 1, cols[(i >> 3) % 3]); b.set(gx + i, yy + 3, INK); } }
      if (ex.includes('plants')) { for (const px of [doorX - 10, doorX + doorW + 3]) { b.rect(px, wy + wallH - 7, 7, 7, RAMPS.brick[4]); b.hline(px, px + 6, wy + wallH - 7, RAMPS.brick[5]); b.ellipse(px + 3.5, wy + wallH - 11, 5, 5, (x, y, dx, dy) => rampPick(RAMPS.leaf, clamp(0.6 - dx * 0.3 - dy * 0.4), x, y)); } }
      if (ex.includes('vents')) { for (let i = 0; i < 2; i++) { const vx = X + 10 + i * 24, vy = ry + 8; b.rect(vx, vy, 8, 6, RAMPS.metal[4]); b.hline(vx, vx + 7, vy, RAMPS.metal[6]); b.hline(vx, vx + 7, vy + 5, RAMPS.metal[1]); } }
      if (ex.includes('skylight')) { const sx = X + w / 2 - 10, sy = ry + roofD / 2 - 6; b.rect(sx, sy, 20, 12, RAMPS.metal[2]); b.rect(sx + 1, sy + 1, 18, 10, hex('#3f5a7a')); b.line(sx + 3, sy + 9, sx + 9, sy + 2, hex('#9cc0d0')); g.rect(sx + 1, sy + 1, 18, 10, WARM[2]); }
      if (ex.includes('banner')) { const bx = X + 6, by = wy + 6; b.vline(bx, by - 2, by + 24, RAMPS.metal[3]); b.rect(bx + 1, by, 8, 20, hex(o.bannerColor || '#c0405a')); b.rect(bx + 2, by + 2, 6, 3, hex('#ffd84f')); b.vline(bx + 9, by, by + 19, hex('#6a1f33')); }
      b.outline(INK, { sides: 'lrb' });
      return { cv: b.canvas(), glow: g.canvas(), w: w + 8, h: h + 2, X, wallTop: wy, base: wy + wallH + 5, doorX: doorX + doorW / 2, doorY: wy + wallH };
    });
  };
})();
