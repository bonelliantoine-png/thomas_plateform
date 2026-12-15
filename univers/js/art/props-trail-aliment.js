/* Kit Trail · Aliment (Vallée des Ravitos) : halle couverte en bois, puits, jarres, paniers, bols et marmites,
   salines et blocs de sel, grande fontaine de source, nuancier, ombrelle, comptoir à gels, double porte,
   buffet du ravito, cafetière, sacs d'allègement, thermes (chaises longues, squelette, radiographie). */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stoneW, G = RAMPS.grass, WA = RAMPS.water, INK = PX.INK, N = PX.NEON;
  const R5 = h => PX.rampFrom(h, 6); const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function fin(b, g, ax, ay, extra) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {}); }
  const post = (b, x, y0, y1, ramp = WD, w = 3) => { b.rect(x, y0, w, y1 - y0 + 1, ramp[3]); b.vline(x, y0, y1, ramp[5]); b.vline(x + w - 1, y0, y1, ramp[1]); };
  const FRUIT = ['#e25a5a', '#ff9a3a', '#ffd84f', '#7cc46a', '#a66bff', '#e8402e'];
  const pile = (b, x0, y0, w, rows, seed, cols = FRUIT) => { for (let r = 0; r < rows; r++) for (let x = x0 + (r & 1) * 2; x < x0 + w - 2; x += 4) { const c = R5(cols[Math.floor(hash2(x, r, seed) * cols.length)]); b.ellipse(x + 1.5, y0 - r * 2.6, 2.2, 2, c[3]); b.set(x + 1, y0 - r * 2.6 - 1, c[5]); } };

  /* halle couverte : charpente, toit de tuiles, étals de fruits et légumes sous l'auvent */
  ART.marketHall = (w = 288, label = 'HALLE DU CARBURANT') => PX.cached('hall:' + w + label, () => {
    const H = 170; const b = PX.buf(w + 8, H), g = PX.buf(w + 8, H);
    const X = 4, roofTop = 8, roofD = 56, eave = roofTop + roofD, base = H - 6;
    // poteaux et contreventements
    const nP = Math.round(w / 48);
    for (let k = 0; k <= nP; k++) { const x = X + Math.round(k * (w - 8) / nP); post(b, x, eave, base, WD, 6); b.line(x + 6, eave + 4, x + 18, eave + 1, WD[4]); b.line(x - 1, eave + 4, x - 12, eave + 1, WD[4]); }
    b.rect(X - 4, eave - 2, w + 8, 7, WD[3]); b.hline(X - 4, X + w + 3, eave - 2, WD[6]); b.hline(X - 4, X + w + 3, eave + 4, WD[1]);
    // toit
    for (let y = 0; y < roofD; y++) for (let x = -6; x < w + 6; x++) {
      const row = Math.floor(y / 7), lx = (x + 40 + (row & 1) * 4) % 9, ly = y % 7;
      let v = 0.6 - y / roofD * 0.12 + (hash2(Math.floor((x + 40 + (row & 1) * 4) / 9), row, 7) - 0.5) * 0.2 + (1 - Math.abs(lx - 4.5) / 4.5) * 0.15 - (ly === 6 ? 0.35 : 0);
      b.set(X + x, roofTop + y, rampPick(RAMPS.roofR, clamp(v), x, y));
    }
    for (let x = -6; x < w + 6; x++) { b.set(X + x, roofTop, RAMPS.roofR[6]); b.set(X + x, roofTop + 1, RAMPS.roofR[5]); }
    // lanterneau et enseigne
    b.rect(X + w / 2 - 40, roofTop - 6, 80, 8, WD[3]); b.hline(X + w / 2 - 40, X + w / 2 + 39, roofTop - 6, WD[6]);
    const tw = PX.textWidth(label); b.rect(X + Math.round(w / 2 - tw / 2) - 5, eave + 6, tw + 10, 11, hex('#2f4f2f')); PX.text(b, label, X + Math.round(w / 2 - tw / 2), eave + 8, hex('#ffe8a0')); PX.text(g, label, X + Math.round(w / 2 - tw / 2), eave + 8, hex('#ffcf7a'));
    // pénombre sous la halle
    for (let y = eave + 5; y < base - 26; y++) for (let x = X + 2; x < X + w - 2; x++) if (!b.get(x, y)) b.set(x, y, PX.mix(hex('#2a2030'), hex('#4a3a3a'), (y - eave) / 60) | 0xff000000);
    // lampions
    for (let x = X + 10; x < X + w - 6; x += 16) { const y = eave + 22 + Math.round(Math.sin((x - X) / w * Math.PI) * 4); b.rect(x, y, 4, 5, hex('#ffb45c')); g.rect(x, y, 4, 5, hex('#ffcf7a')); }
    // étals
    const nS = Math.max(2, Math.floor(w / 72));
    for (let k = 0; k < nS; k++) {
      const sx = X + 10 + Math.round(k * (w - 20) / nS), sw = Math.round((w - 20) / nS) - 10;
      ART.box(b, sx, base - 30, sw, 18, 8, WD);
      for (let c = 0; c < 3; c++) { const cx = sx + 4 + Math.round(c * (sw - 8) / 3), cw = Math.round((sw - 8) / 3) - 3; b.rect(cx, base - 30, cw, 7, WD[2]); pile(b, cx + 1, base - 30, cw, 3, k * 7 + c, [FRUIT[(k + c) % 6], FRUIT[(k + c + 2) % 6], '#7cc46a']); }
      b.rect(sx + sw / 2 - 8, base - 16, 16, 6, hex('#f1e6cc')); PX.text3(b, ['2,50', '1,80', '3,20', '0,90', '4,00'][k % 5], sx + sw / 2 - 7, base - 15, hex('#3a2a20'));
      b.hline(sx, sx + sw - 1, base - 3, WD[1]);
    }
    return fin(b, g, Math.round(w / 2) + 4, base);
  });

  /* puits de pierre à toiture */
  ART.well = () => PX.cached('well', () => {
    const b = PX.buf(56, 80);
    b.ellipse(28, 62, 22, 9, (x, y, dx, dy) => { const vo = PX.voronoi(x, y * 1.6, 6, 4); return vo.d2 - vo.d1 < 0.9 ? ST[1] : rampPick(ST, clamp(0.7 - dy * 0.3 - dx * 0.15), x, y); });
    b.rect(6, 62, 44, 14, ST[3]); for (let y = 64; y < 76; y += 4) for (let x = 6 + ((y >> 2) & 1) * 4; x < 50; x += 8) b.vline(x, y, y + 3, ST[1]);
    b.ellipse(28, 60, 17, 6, hex('#0f1828'));
    for (const x of [10, 44]) post(b, x, 22, 62, WD, 4);
    b.poly([[2, 26], [54, 26], [46, 6], [10, 6]], (x, y) => rampPick(RAMPS.roofR, clamp(0.85 - (y - 6) / 20 * 0.3 - (x - 2) / 52 * 0.3), x, y));
    b.hline(14, 42, 30, WD[4]); b.vline(28, 30, 46, hex('#c9b08a')); ART.box(b, 23, 46, 10, 7, 3, R5('#8a8f9a'));
    return fin(b, null, 28, 76);
  });

  /* jarre de miel */
  ART.honeyJar = () => PX.cached('honey', () => {
    const b = PX.buf(36, 44); const C = R5('#c97a3a');
    PX.shadeBlob(b, 18, 26, 15, 15, C, { amb: 0.2 }); b.rect(10, 6, 16, 6, C[2]); b.ellipse(18, 6, 8, 2.5, C[4]); b.ellipse(18, 6, 6, 1.6, hex('#e8a020'));
    for (const x of [13, 19, 24]) { b.vline(x, 7, 13 + (x % 5), hex('#f0b030')); b.ellipse(x, 14 + (x % 5), 1.5, 1.5, hex('#f0b030')); }
    b.rect(11, 24, 14, 8, hex('#f1e6cc')); PX.text3(b, 'MIEL', 11, 26, hex('#7a4a20'));
    return fin(b, null, 18, 41);
  });

  /* panier : vide ou garni */
  ART.basket = (full = true) => PX.cached('basket:' + full, () => {
    const b = PX.buf(40, 34); const C = R5('#c9a060');
    b.ellipse(20, 17, 14, 14, (x, y, dx, dy) => Math.abs(Math.hypot(dx, dy) - 0.9) < 0.13 && dy < 0 ? C[2] : undefined);
    if (full) pile(b, 8, 18, 26, 3, 5); else b.ellipse(20, 18, 14, 3.5, C[1]);
    b.poly([[4, 18], [36, 18], [32, 31], [8, 31]], (x, y) => (((x + y) >> 1) & 1) ? C[3] : C[4]); b.hline(4, 35, 18, C[5]);
    return fin(b, null, 20, 31);
  });

  /* bols et assiettes fumants sur petite table */
  ART.foodBowl = (kind = 'porridge') => PX.cached('bowl:' + kind, () => {
    const b = PX.buf(40, 40);
    for (const x of [8, 30]) post(b, x, 22, 37);
    ART.box(b, 4, 18, 32, 4, 4, WD);
    if (kind === 'plate') { b.ellipse(20, 17, 12, 4, hex('#f6f0e2')); b.ellipse(20, 16.5, 9, 2.6, hex('#e8e0cc')); b.ellipse(16, 16, 3, 1.5, hex('#e8c060')); b.ellipse(23, 16, 3, 1.6, hex('#7cc46a')); b.ellipse(20, 17, 2.5, 1.2, hex('#c0503a')); }
    else { const fill = kind === 'soup' ? '#e8a040' : '#e8dcc0'; b.ellipse(20, 16, 10, 3, hex('#f6f0e2')); b.poly([[10, 16], [30, 16], [26, 21], [14, 21]], hex(kind === 'soup' ? '#4f7fe0' : '#c0503a')); b.ellipse(20, 15.6, 8.5, 2.2, hex(fill)); if (kind === 'porridge') { b.set(17, 15, hex('#a66bff')); b.set(21, 15, hex('#e25a5a')); b.set(23, 16, hex('#a66bff')); } }
    for (let k = 0; k < 3; k++) for (let y = 2; y < 12; y++) b.set(14 + k * 6 + Math.round(Math.sin(y / 2 + k) * 1.2), y, (y & 1) ? hex('#f6f6f6') : 0);
    return fin(b, null, 20, 37);
  });

  /* marmite : 'big' (soupe fumante sur feu, repère), 'overflow' (qui déborde) */
  ART.cauldron = (kind = 'big') => PX.cached('cauld:' + kind, () => [0, 1, 2].map(f => {
    const big = kind === 'big'; const W = big ? 96 : 50, H = big ? 96 : 50; const b = PX.buf(W, H), g = PX.buf(W, H);
    const cx = W / 2, s = big ? 1.8 : 1;
    if (big) { for (const x of [10, W - 14]) { b.line(x, H - 4, cx, 12, M[3]); b.line(x + 1, H - 4, cx + 1, 12, M[5]); } b.vline(cx, 10, 30, M[4]); }
    for (let k = 0; k < 5; k++) { const x = cx - 14 * s + k * 7 * s; b.poly([[x, H - 6], [x + 3 * s, H - 6 - (10 + ((k + f) % 3) * 4) * s], [x + 6 * s, H - 6]], N.orange); g.poly([[x, H - 6], [x + 3 * s, H - 6 - (10 + ((k + f) % 3) * 4) * s], [x + 6 * s, H - 6]], N.orange); b.poly([[x + 2 * s, H - 6], [x + 3 * s, H - 10 * s], [x + 4 * s, H - 6]], N.yellow); }
    PX.shadeBlob(b, cx, H - 22 * s, 20 * s, 15 * s, RAMPS.metal, { amb: 0.12 });
    b.ellipse(cx, H - 34 * s, 19 * s, 5 * s, M[2]); b.ellipse(cx, H - 34 * s, 16 * s, 3.6 * s, hex(kind === 'big' ? '#e8a040' : '#d8e8c0'));
    for (let k = 0; k < 5; k++) b.ellipse(cx - 10 * s + k * 5 * s, H - 34 * s + ((k + f) & 1), 2 * s, 1.2 * s, hex(kind === 'big' ? '#f0c060' : '#ffffff'));
    if (kind === 'overflow') for (const x of [cx - 16, cx + 12, cx + 4]) { b.vline(x, H - 34, H - 22 + ((x + f) % 5), hex('#f6f6f0')); b.ellipse(x, H - 21 + ((x + f) % 5), 2, 1.5, hex('#f6f6f0')); }
    g.ellipse(cx, H - 34 * s, 16 * s, 3.6 * s, kind === 'big' ? hex('#c07030') : undefined);
    for (const x of [cx - 20 * s, cx + 20 * s]) b.ellipse(x, H - 30 * s, 3 * s, 2.5 * s, (xx, yy, dx, dy) => Math.hypot(dx, dy) > 0.5 ? M[4] : undefined);
    return { cv: fin(b, null, cx, H - 3).cv, glow: g.canvas() };
  }));

  /* salines : bassins d'évaporation (décalque) */
  ART.saltPans = (cols = 4, rows = 2, cw = 64, ch = 44) => PX.cached('pans:' + cols + rows + cw + ch, () => {
    const W = cols * cw + 6, H = rows * ch + 6; const b = PX.buf(W, H);
    b.rect(0, 0, W, H, hex('#8a7a62'));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x0 = 4 + c * cw, y0 = 4 + r * ch, salt = (c + r * 2) % 4;
      for (let y = y0; y < y0 + ch - 6; y++) for (let x = x0; x < x0 + cw - 6; x++) {
        let col = rampPick(['#6a8a9a', '#8aaab4', '#a8c4c8', '#c8dcd8', '#e6eeea'].map(hex), clamp(0.3 + salt * 0.18 + (PX.fbm(x / 9, y / 9, 7, 2) - 0.5) * 0.35), x, y, 0.6);
        if (salt >= 2 && hash2(x, y, 9) < 0.15) col = hex('#f8f8f2');
        b.set(x, y, col);
      }
      b.hline(x0, x0 + cw - 7, y0, hex('#5a4a3a'));
    }
    return b.canvas();
  });
  /* tas de sel avec râteau ; bloc de sel taillé */
  ART.saltPile = () => PX.cached('saltpile', () => {
    const b = PX.buf(56, 40);
    b.poly([[4, 36], [52, 36], [30, 8], [24, 8]], (x, y) => rampPick(['#9aa8b0', '#c8d0d0', '#e8ece8', '#fafaf6'].map(hex), clamp(0.9 - (x - 4) / 48 * 0.6 + (hash2(x, y, 2) - 0.5) * 0.2), x, y));
    b.line(40, 36, 52, 4, WD[3]); b.hline(48, 56, 4, M[4]); for (let x = 48; x < 56; x += 2) b.vline(x, 4, 7, M[4]);
    return fin(b, null, 28, 37);
  });
  ART.saltBlock = () => PX.cached('saltblock', () => { const b = PX.buf(36, 34); ART.box(b, 4, 6, 28, 16, 8, ['#8a9aa4', '#a8b8c0', '#c8d4d8', '#dfe6e8', '#f2f6f6', '#ffffff'].map(hex)); for (let k = 0; k < 8; k++) b.set(8 + hash2(k, 1, 3) * 20, 16 + hash2(k, 2, 3) * 12, hex('#e8a0a0')); PX.text3(b, 'NACL', 10, 20, hex('#6a7a84')); return fin(b, null, 18, 31); });

  /* grande fontaine de pierre : vasque, mascarons, quatre jets */
  ART.saltFountain = () => PX.cached('saltfount', () => [0, 1, 2].map(f => {
    const W = 120, H = 104; const b = PX.buf(W, H);
    b.ellipse(60, 80, 56, 20, (x, y, dx, dy) => rampPick(ST, clamp(0.76 - dy * 0.3 - dx * 0.12), x, y));
    b.ellipse(60, 79, 50, 16, (x, y, dx, dy) => rampPick(WA, clamp(0.55 + (PX.noise(x / 5 + f, y / 2, 3) - 0.5) * 0.4 - dy * 0.15), x, y));
    b.rect(48, 30, 24, 50, ST[5]); b.vline(48, 30, 79, ST[6]); b.vline(71, 30, 79, ST[2]); for (let y = 36; y < 78; y += 8) b.hline(48, 71, y, ST[3]);
    b.ellipse(60, 30, 22, 7, ST[6]); b.ellipse(60, 29, 18, 5, WA[6]); b.rect(56, 10, 8, 20, ST[5]); b.ellipse(60, 10, 6, 3, ST[6]);
    for (const [x, d] of [[44, -1], [76, 1]]) { b.ellipse(x, 48, 5, 5, ST[4]); b.set(x - 1, 47, INK); b.set(x + 1, 47, INK); for (let k = 0; k < 18; k++) { const t = k / 18; b.set(Math.round(x + d * (4 + t * 16)), Math.round(50 + t * t * 22 + ((k + f) & 1)), WA[8 + (k & 1)]); } }
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28 + f; b.set(60 + Math.cos(a) * 8, 4 + Math.abs(Math.sin(a)) * 3, WA[9]); }
    b.vline(60, 2, 9, WA[8]);
    for (let k = 0; k < 10; k++) b.set(20 + ((k * 11 + f * 5) % 80), 76 + (k % 3) * 2, WA[9]);
    return fin(b, null, 60, 99).cv;
  }));
  /* petite source dans la roche, gobelet en fer blanc à la chaîne */
  ART.springCup = () => PX.cached('spcup', () => [0, 1].map(f => {
    const b = PX.buf(44, 40);
    PX.shadeBlob(b, 22, 22, 18, 14, ST, { amb: 0.15, tex: (x, y) => (hash2(x >> 1, y >> 1, 4) - 0.5) * 0.15 });
    b.rect(20, 18, 6, 3, M[5]); for (let y = 21; y < 36; y++) b.set(23 + (y + f) % 2 * 0, y, WA[8]);
    b.ellipse(23, 36, 6, 2, WA[6]); b.line(26, 20, 32, 28, M[4]); b.rect(31, 28, 5, 6, M[6]); b.hline(31, 35, 28, M[8]);
    return fin(b, null, 22, 37).cv;
  }));
  /* casquette blanchie de sel sur un crochet */
  ART.capPost = () => PX.cached('cappost', () => { const b = PX.buf(30, 54); post(b, 12, 8, 51); b.hline(12, 22, 10, WD[5]); b.ellipse(19, 18, 8, 6, hex('#2f4f6f')); b.rect(11, 20, 16, 3, hex('#1f3a50')); for (let k = 0; k < 14; k++) b.set(12 + hash2(k, 1, 6) * 14, 13 + hash2(k, 2, 6) * 9, hex('#f6f6f0')); b.hline(12, 26, 17, hex('#e8e8e0')); return fin(b, null, 13, 51); });
  /* carafe qui déborde sur guéridon */
  ART.carafe = () => PX.cached('carafe', () => [0, 1].map(f => { const b = PX.buf(34, 46); post(b, 15, 26, 43); ART.box(b, 4, 22, 26, 3, 3, WD); b.poly([[11, 22], [23, 22], [21, 8], [19, 4], [15, 4], [13, 8]], (x, y) => hex(y < 10 + f ? '#d8ecf4' : '#7ab0d0')); b.line(19, 4, 24, 2, hex('#d8ecf4')); for (const x of [9, 24]) b.vline(x, 18 - f, 30 + f, WA[8]); b.ellipse(17, 44, 9, 2, WA[7]); return fin(b, null, 17, 44).cv; }));
  /* nuancier des couleurs */
  ART.colorChart = () => PX.cached('nuancier', () => { const b = PX.buf(40, 60); post(b, 18, 30, 57); b.rect(4, 2, 32, 32, WD[2]); b.rect(6, 4, 28, 28, hex('#f6f0e2')); const C = ['#f8f4c0', '#f4e890', '#f0d860', '#e8c040', '#d8a030', '#b87a28', '#8a5a20', '#5a3a18']; C.forEach((c, k) => { b.rect(8 + (k % 2) * 13, 6 + Math.floor(k / 2) * 6, 11, 5, hex(c)); }); b.line(8, 30, 32, 30, hex('#7cc46a')); return fin(b, null, 20, 57); });
  /* ombrelle plantée */
  ART.parasol = (col = '#ff8fb0') => PX.cached('parasol:' + col, () => { const b = PX.buf(46, 56); const C = R5(col); b.ellipse(23, 14, 21, 10, (x, y, dx, dy) => dy > 0.2 ? undefined : rampPick(C, clamp(0.75 - dx * 0.25 - dy * 0.2), x, y)); for (let x = 3; x < 44; x += 5) b.ellipse(x + 2, 15, 2.5, 2, hex('#fff6e8')); b.set(23, 3, C[5]); b.line(23, 16, 25, 53, WD[2]); b.line(24, 16, 26, 53, WD[4]); return fin(b, null, 25, 53); });

  /* comptoir à gels : étal vitré, tubes géants alignés, enseigne lumineuse */
  ART.gelCounter = () => PX.cached('gelc', () => {
    const W = 132, H = 96; const b = PX.buf(W, H), g = PX.buf(W, H);
    b.rect(4, 4, W - 8, 30, WD[2]); b.rect(6, 6, W - 12, 26, WD[4]);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 10; k++) { const x = 10 + k * 11, y = 8 + r * 12; const c = ['#e25a5a', '#ffd84f', '#7cc46a', '#4f9aff', '#ff9a3a'][(k + r) % 5]; b.rect(x, y, 7, 10, hex(c)); b.rect(x + 1, y + 8, 5, 3, M[6]); b.hline(x, x + 6, y, hex('#ffffff')); }
    ART.box(b, 4, 50, W - 8, 34, 10, WD);
    b.rect(10, 62, W - 20, 18, hex('#1d2033')); b.rect(11, 63, W - 22, 10, hex('#bcd6e2'));
    for (let k = 0; k < 14; k++) b.rect(14 + k * 8, 66, 5, 6, hex(['#e25a5a', '#ffd84f', '#7cc46a', '#ff9a3a'][k % 4]));
    b.rect(30, 36, 72, 12, hex('#1a1426')); PX.text(b, 'GELS & BARRES', 34, 39, N.yellow); PX.text(g, 'GELS & BARRES', 34, 39, N.yellow);
    b.rect(W - 26, 40, 14, 10, M[5]); b.rect(W - 25, 41, 12, 6, hex('#0b0912')); PX.text3(b, '60G', W - 24, 42, N.green); PX.text3(g, '60G', W - 24, 42, N.green);
    return fin(b, g, W / 2, H - 3);
  });
  /* double porte dans un cadre de bois */
  ART.doubleDoor = () => PX.cached('ddoor', () => { const b = PX.buf(52, 66); post(b, 4, 4, 63, WD, 5); post(b, 43, 4, 63, WD, 5); b.rect(4, 2, 44, 6, WD[4]); b.hline(4, 47, 2, WD[6]); for (const [x, c, t] of [[9, '#4f9aff', 'G'], [26, '#ff9a3a', 'F']]) { b.rect(x, 10, 16, 52, R5(c)[3]); b.vline(x, 10, 61, R5(c)[5]); b.rect(x + 3, 14, 10, 10, R5(c)[2]); b.rect(x + 3, 30, 10, 26, R5(c)[2]); b.set(x + (x < 20 ? 13 : 2), 38, hex('#ffd84f')); PX.text(b, t, x + 5, 16, hex('#fff6e8')); } return fin(b, null, 26, 63); });
  /* bocal de bretzels */
  ART.pretzelJar = () => PX.cached('pretzel', () => { const b = PX.buf(32, 40); b.ellipse(16, 24, 13, 14, (x, y, dx, dy) => hex(dx < -0.4 && dy < 0 ? '#eef8fc' : '#bcd6e2')); for (let k = 0; k < 6; k++) { const x = 9 + (k % 3) * 6, y = 22 + Math.floor(k / 3) * 7; b.ellipse(x, y, 3, 2.5, (xx, yy, dx, dy) => Math.hypot(dx, dy) > 0.5 ? hex('#a8642a') : undefined); b.set(x - 1, y - 2, hex('#ffffff')); } b.rect(8, 6, 16, 5, M[5]); b.hline(8, 23, 6, M[7]); return fin(b, null, 16, 37); });
  /* tube de gel géant */
  ART.giantGel = (col = '#ff9a3a') => PX.cached('ggel:' + col, () => { const b = PX.buf(30, 64); const C = R5(col); b.poly([[4, 18], [26, 18], [24, 58], [6, 58]], (x, y) => rampPick(C, clamp(0.8 - (x - 4) / 22 * 0.5), x, y)); b.rect(11, 6, 8, 12, M[6]); b.rect(9, 2, 12, 5, M[4]); b.rect(7, 30, 16, 14, hex('#fff6e8')); PX.text3(b, 'GEL', 10, 32, C[1]); PX.text3(b, '25G', 10, 38, C[1]); b.hline(6, 24, 58, C[1]); return fin(b, null, 15, 60); });

  /* buffet du ravito : longue table, nappe, assiettes, gobelets, fruits */
  ART.buffet = (w = 160) => PX.cached('buffet:' + w, () => {
    const H = 40; const b = PX.buf(w + 4, H);
    for (const x of [6, w - 6]) post(b, x, 24, H - 3);
    ART.box(b, 2, 14, w, 12, 6, R5('#f3ead6'));
    for (let x = 4; x < w; x += 8) b.vline(x, 20, 25, hex('#e25a5a'));
    for (let x = 8; x < w - 8; x += 14) { const k = (x / 14) | 0; if (k % 3 === 0) pile(b, x, 14, 12, 2, k); else if (k % 3 === 1) { b.ellipse(x + 5, 15, 5, 2, hex('#f6f0e2')); b.ellipse(x + 5, 14.6, 3, 1.2, hex(['#e8c060', '#c0503a', '#7a4a2a'][k % 3])); } else for (let j = 0; j < 3; j++) b.rect(x + j * 4, 10, 3, 5, hex(j & 1 ? '#52f2ff' : '#f3ead6')); }
    return fin(b, null, Math.round(w / 2) + 2, H - 3);
  });
  /* seau de secours */
  ART.bucket = () => PX.cached('bucket', () => { const b = PX.buf(26, 30); b.poly([[4, 10], [22, 10], [20, 27], [6, 27]], (x, y) => rampPick(R5('#3f7fd0'), clamp(0.8 - (x - 4) / 18 * 0.5), x, y)); b.ellipse(13, 10, 9, 2.5, R5('#3f7fd0')[1]); b.ellipse(13, 6, 8, 5, (x, y, dx, dy) => Math.abs(Math.hypot(dx, dy) - 0.9) < 0.14 && dy < 0 ? M[5] : undefined); b.rect(7, 16, 12, 5, hex('#fff6e8')); b.rect(12, 16, 2, 5, hex('#e8402e')); b.rect(10, 18, 6, 1, hex('#e8402e')); return fin(b, null, 13, 27); });
  /* cafetière en émail sur réchaud */
  ART.coffeePot = () => PX.cached('coffee', () => [0, 1].map(f => { const b = PX.buf(32, 46), g = PX.buf(32, 46); ART.box(b, 4, 34, 24, 6, 3, R5('#2c2c3a')); b.rect(9, 32, 14, 2, N.orange); g.rect(9, 32, 14, 2, N.orange); const C = R5('#3f8a7a'); b.poly([[9, 32], [23, 32], [21, 16], [11, 16]], (x, y) => rampPick(C, clamp(0.8 - (x - 9) / 14 * 0.5), x, y)); for (let k = 0; k < 10; k++) b.set(10 + hash2(k, 1, 3) * 12, 18 + hash2(k, 2, 3) * 13, hex('#f6f6f0')); b.ellipse(16, 15, 6, 2, C[4]); b.ellipse(16, 13, 2, 1.5, C[2]); b.line(9, 20, 4, 16, C[3]); b.ellipse(25, 23, 3, 5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.6 ? C[2] : undefined); for (let y = 2; y < 11; y++) b.set(16 + Math.round(Math.sin(y / 2 + f) * 1.5), y, (y & 1) ? hex('#f6f6f6') : undefined); return { cv: fin(b, null, 16, 39).cv, glow: g.canvas() }; }));
  /* sacs d'allègement étiquetés */
  ART.dropBags = () => PX.cached('dropbags', () => { const b = PX.buf(60, 34); [['#e25a5a', 12, '12'], ['#4f9aff', 30, '27'], ['#7cc46a', 48, '42']].forEach(([c, x, t]) => { const C = R5(c); PX.shadeBlob(b, x, 21, 9, 10, C, { amb: 0.2 }); b.rect(x - 4, 8, 8, 4, C[1]); b.rect(x - 5, 18, 10, 6, hex('#fff6e8')); PX.text3(b, t, x - 3, 19, INK); }); return fin(b, null, 30, 32); });
  /* boîte de cachets barrée */
  ART.pillBox = () => PX.cached('pills', () => { const b = PX.buf(36, 40); post(b, 16, 20, 37); ART.box(b, 4, 6, 28, 12, 5, R5('#f3ead6')); b.rect(8, 12, 8, 4, hex('#e25a5a')); for (let k = 0; k < 3; k++) b.ellipse(22 + k * 3, 14, 1.4, 1.4, hex('#ffffff')); b.line(3, 4, 33, 22, hex('#e8402e')); b.line(3, 5, 33, 23, hex('#e8402e')); b.line(33, 4, 3, 22, hex('#e8402e')); b.line(33, 5, 3, 23, hex('#e8402e')); return fin(b, null, 18, 37); });
  /* bouteilles : 'cola', 'vintage' ; vieux gobelet de ravito */
  ART.bottle = (kind = 'cola') => PX.cached('bottle:' + kind, () => { const b = PX.buf(20, 46); const c = kind === 'cola' ? '#4a2418' : '#5a8a6a'; b.poly([[5, 44], [15, 44], [15, 22], [12, 14], [12, 4], [8, 4], [8, 14], [5, 22]], (x, y) => rampPick(R5(c), clamp(0.8 - (x - 5) / 10 * 0.5), x, y)); b.rect(7, 2, 6, 3, kind === 'cola' ? hex('#e8402e') : M[5]); b.rect(5, 26, 10, 9, hex(kind === 'cola' ? '#e8402e' : '#f1e6cc')); b.hline(6, 13, 30, hex(kind === 'cola' ? '#ffffff' : '#7a4a2a')); b.vline(7, 16, 40, hex('#ffffff')); return fin(b, null, 10, 44); });
  ART.oldCup = () => PX.cached('oldcup', () => { const b = PX.buf(24, 26); b.poly([[4, 4], [20, 4], [17, 23], [7, 23]], (x, y) => rampPick(R5('#d8d0b8'), clamp(0.8 - (x - 4) / 16 * 0.5 + (hash2(x, y, 3) - 0.5) * 0.2), x, y)); b.ellipse(12, 4, 8, 2, hex('#a89870')); b.rect(7, 10, 10, 4, hex('#3a6ab0')); b.line(16, 6, 9, 20, hex('#8a7a5a')); return fin(b, null, 12, 23); });
  /* pan de mur de briques « le mur » */
  ART.brickWall = (w = 64, txt = '30 KM') => PX.cached('bwall:' + w + txt, () => { const H = 44; const b = PX.buf(w, H); for (let y = 4; y < H - 2; y++) for (let x = 0; x < w; x++) { const row = Math.floor(y / 5), off = (row & 1) * 5, lx = (x + off) % 10, ly = y % 5; if (y < 8 && x > w - 14 - (y * 2) % 7) continue; b.set(x, y, ly === 4 || lx === 0 ? RAMPS.brick[1] : rampPick(RAMPS.brick, clamp(0.5 + (hash2(Math.floor((x + off) / 10), row, 3) - 0.5) * 0.3), x, y)); } PX.text(b, txt, Math.round(w / 2 - PX.textWidth(txt) / 2), 18, hex('#f3ead6')); for (let x = 2; x < w; x += 3) b.set(x, H - 3, G[4]); return fin(b, null, Math.round(w / 2), H - 2); });

  /* thermes : chaise longue, béquille contre un muret, squelette, radiographie, plaque, fossile */
  ART.deckChair = (col = '#3fa7a0') => PX.cached('deck:' + col, () => { const b = PX.buf(56, 30); const C = R5(col); b.line(6, 26, 16, 10, WD[3]); b.line(46, 26, 40, 18, WD[3]); for (let x = 16; x < 50; x++) { const y = x < 26 ? 10 + (x - 16) * 0.8 : 18; for (let j = 0; j < 4; j++) b.set(x, Math.round(y) + j, (Math.floor(x / 4) & 1) ? C[3] : hex('#fff6e8')); } b.line(8, 26, 12, 8, WD[4]); b.ellipse(16, 8, 5, 3, hex('#fff6e8')); return fin(b, null, 28, 27); });
  ART.crutchWall = () => PX.cached('crutch', () => { const b = PX.buf(56, 50); for (let y = 16; y < 46; y++) for (let x = 2; x < 54; x++) { const vo = PX.voronoi(x, y * 1.4, 8, 6); b.set(x, y, vo.d2 - vo.d1 < 0.9 ? ST[1] : rampPick(ST, clamp(0.6 + (hash2(vo.id, 1, 2) - 0.5) * 0.3), x, y)); } b.rect(2, 14, 52, 3, ST[6]); b.line(30, 46, 40, 4, M[6]); b.line(31, 46, 41, 4, M[4]); b.rect(36, 2, 10, 3, hex('#2c2c3a')); b.rect(33, 20, 7, 3, hex('#2c2c3a')); return fin(b, null, 28, 47); });
  ART.skeleton = () => PX.cached('skel', () => { const b = PX.buf(32, 76); const bone = hex('#f3ead6'), sh = hex('#c8bca0'); b.vline(16, 16, 72, M[4]); b.rect(8, 72, 16, 3, M[3]); b.ellipse(16, 8, 6, 7, bone); b.rect(13, 7, 2, 2, INK); b.rect(17, 7, 2, 2, INK); b.hline(14, 18, 12, sh); b.vline(16, 15, 44, bone); for (let k = 0; k < 5; k++) { b.hline(9 + k, 23 - k, 19 + k * 3, bone); b.hline(10 + k, 22 - k, 20 + k * 3, sh); } b.line(9, 18, 5, 38, bone); b.line(23, 18, 27, 38, bone); b.ellipse(16, 46, 7, 3, bone); b.line(12, 48, 11, 70, bone); b.line(20, 48, 21, 70, bone); return fin(b, null, 16, 74); });
  ART.xrayBoard = () => PX.cached('xray', () => { const b = PX.buf(50, 62), g = PX.buf(50, 62); for (const x of [8, 40]) post(b, x, 36, 59, M); b.rect(2, 2, 46, 36, M[3]); b.rect(4, 4, 42, 32, hex('#a8d8f0')); g.rect(4, 4, 42, 32, hex('#6ab0d8')); for (let y = 8; y < 33; y++) { b.set(20, y, hex('#ffffff')); b.set(30, y, hex('#ffffff')); } b.line(18, 18, 22, 21, hex('#e8402e')); b.ellipse(20, 8, 3, 2, hex('#ffffff')); b.ellipse(30, 8, 3, 2, hex('#ffffff')); b.ellipse(20, 33, 4, 2, hex('#ffffff')); b.ellipse(30, 33, 4, 2, hex('#ffffff')); return fin(b, g, 25, 59); });
  ART.doctorPlate = () => PX.cached('docplate', () => { const b = PX.buf(36, 50); post(b, 16, 20, 47, M); b.rect(2, 4, 32, 18, hex('#a8843a')); b.rect(4, 6, 28, 14, hex('#e0b850')); b.hline(4, 31, 6, hex('#fff0b0')); PX.text3(b, 'DR KINE', 5, 8, hex('#5a3a10')); PX.text3(b, 'CABINET', 5, 14, hex('#5a3a10')); return fin(b, null, 18, 47); });
  ART.boneFossil = () => PX.cached('bonefos', () => { const b = PX.buf(54, 34); PX.shadeBlob(b, 27, 20, 24, 12, ST, { amb: 0.2, tex: (x, y) => (hash2(x >> 1, y, 8) - 0.5) * 0.12 }); const c = hex('#f3ead6'); b.hline(12, 40, 19, c); b.hline(12, 40, 20, hex('#d8ccb0')); for (const x of [11, 41]) { b.ellipse(x, 17.5, 2.5, 2, c); b.ellipse(x, 22, 2.5, 2, c); } b.line(20, 15, 24, 25, ST[2]); return fin(b, null, 27, 31); });
})();
