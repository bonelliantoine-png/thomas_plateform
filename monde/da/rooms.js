/*!
 * MondeKit · salles supplémentaires (paliers 2 à 4 de la musique et du trail, 5 paliers des plantes).
 * Chaque scène est une liste de primitives peintes par le peintre actif (même vocabulaire que kit.js),
 * dans une toile 400 × 260, avec des emplacements d'habitants [x, y du pied, échelle].
 * Enregistrement : MondeKit.ROOM_SCENES['domaine-palier'] = function (prim, rng) → { prims, spots }.
 * Les paliers 1 et 5 de la musique et du trail restent dessinés dans kit.js.
 */
(function () {
  'use strict';
  var K = window.MondeKit; if (!K) return;
  var P = K.prim, rct = P.rect, cir = P.circle, ell = P.ellipse, pth = P.path, txt = P.text;
  var SP5 = [[56, 246, 0.31], [126, 252, 0.33], [200, 246, 0.32], [272, 252, 0.33], [344, 246, 0.31]];

  /* ───── vocabulaire ───── */
  function floorBoards(out, y, c, line) {
    out.push(rct(0, y, 400, 260 - y, 'flat', c));
    for (var i = 1; i < 4; i++) out.push(pth('M0 ' + (y + i * (260 - y) / 4) + 'L400 ' + (y + i * (260 - y) / 4), 'line', line, { sw: 1 }));
  }
  function lamp(out, x, len, shade, light) {
    out.push(cir(x, len + 20, 44, 'glow', light || '#ffcf70', { cls: 'mk-breathe' }), pth('M' + x + ' 0V' + len, 'line', '#2b1a12', { sw: 1.4 }),
      pth('M' + (x - 14) + ' ' + (len + 15) + 'L' + (x - 6) + ' ' + len + 'L' + (x + 6) + ' ' + len + 'L' + (x + 14) + ' ' + (len + 15) + 'Z', 'solid', shade || '#e9b949'),
      cir(x, len + 17, 4, 'emit', '#fff1c4'));
  }
  function pot(out, x, y, s, leaf, kind, potCol) {
    s = s || 1; potCol = potCol || '#d9824f';
    out.push(pth('M' + (x - 11 * s) + ' ' + (y - 18 * s) + 'L' + (x + 11 * s) + ' ' + (y - 18 * s) + 'L' + (x + 8 * s) + ' ' + y + 'L' + (x - 8 * s) + ' ' + y + 'Z', 'solid', potCol));
    out.push(rct(x - 12.5 * s, y - 21 * s, 25 * s, 5 * s, 'solid', K.util.mix(potCol, '#ffffff', 0.15), { rx: 1.5 }));
    var top = y - 21 * s;
    if (kind === 'cactus') {
      out.push(pth('M' + (x - 5 * s) + ' ' + top + 'V' + (top - 26 * s) + 'C' + (x - 5 * s) + ' ' + (top - 34 * s) + ' ' + (x + 5 * s) + ' ' + (top - 34 * s) + ' ' + (x + 5 * s) + ' ' + (top - 26 * s) + 'V' + top + 'Z', 'solid', leaf),
        pth('M' + (x + 5 * s) + ' ' + (top - 12 * s) + 'H' + (x + 11 * s) + 'V' + (top - 22 * s), 'line', leaf, { sw: 5 * s }), cir(x, top - 32 * s, 2.4 * s, 'solid', '#ff8fb0'));
    } else if (kind === 'monstera') {
      [[-16, -30, -0.5], [14, -34, 0.45], [-2, -44, 0], [18, -18, 0.9], [-18, -14, -0.9]].forEach(function (l) {
        var cx = x + l[0] * s, cy = top + l[1] * s, r = 12 * s;
        out.push(pth('M' + x + ' ' + top + 'Q' + (x + l[0] * s * 0.4) + ' ' + (top + l[1] * s * 0.6) + ' ' + cx + ' ' + cy, 'line', '#3f7a3c', { sw: 1.6 }));
        out.push(ell(cx, cy, r, r * 0.78, 'solid', leaf, { transform: 'rotate(' + (l[2] * 40) + ' ' + cx + ' ' + cy + ')' }));
        out.push(pth('M' + (cx - r * 0.2) + ' ' + (cy - r * 0.55) + 'L' + cx + ' ' + (cy - r * 0.1) + 'M' + (cx + r * 0.6) + ' ' + (cy - r * 0.2) + 'L' + (cx + r * 0.1) + ' ' + cy, 'line', '#e9f6e0', { sw: 1.6 }));
      });
    } else if (kind === 'fern') {
      for (var i = -3; i <= 3; i++) out.push(pth('M' + x + ' ' + top + 'Q' + (x + i * 6 * s) + ' ' + (top - 30 * s) + ' ' + (x + i * 13 * s) + ' ' + (top - 12 * s + Math.abs(i) * 3 * s), 'line', leaf, { sw: 3.4 * s }));
    } else if (kind === 'trailing') {
      out.push(ell(x, top - 4 * s, 14 * s, 7 * s, 'solid', leaf));
      [-10, -3, 5, 11].forEach(function (dx, j) { var len = (22 + j * 9) * s; out.push(pth('M' + (x + dx * s) + ' ' + top + 'C' + (x + dx * s * 1.6) + ' ' + (top + len * 0.4) + ' ' + (x + dx * s * 1.2) + ' ' + (top + len * 0.8) + ' ' + (x + dx * s * 1.4) + ' ' + (top + len), 'line', leaf, { sw: 2.6 * s })); });
    } else if (kind === 'bonsai') {
      out.push(pth('M' + x + ' ' + top + 'C' + (x - 2 * s) + ' ' + (top - 10 * s) + ' ' + (x + 8 * s) + ' ' + (top - 14 * s) + ' ' + (x + 4 * s) + ' ' + (top - 26 * s), 'line', '#7a5236', { sw: 4 * s }),
        ell(x - 8 * s, top - 22 * s, 14 * s, 7 * s, 'solid', leaf), ell(x + 10 * s, top - 30 * s, 12 * s, 6 * s, 'solid', K.util.mix(leaf, '#ffffff', 0.15)), ell(x + 2 * s, top - 36 * s, 9 * s, 5 * s, 'solid', leaf));
    } else {
      out.push(ell(x, top - 10 * s, 15 * s, 13 * s, 'solid', leaf), ell(x - 8 * s, top - 18 * s, 9 * s, 8 * s, 'solid', K.util.mix(leaf, '#ffffff', 0.2)), cir(x + 6 * s, top - 16 * s, 2.4 * s, 'solid', '#ffd36e'));
    }
  }
  function tree(out, x, y, s, c, trunk) {
    out.push(pth('M' + (x - 3 * s) + ' ' + y + 'L' + (x - 2 * s) + ' ' + (y - 26 * s) + 'L' + (x + 2 * s) + ' ' + (y - 26 * s) + 'L' + (x + 3 * s) + ' ' + y + 'Z', 'solid', trunk || '#8a6248'),
      pth('M' + x + ' ' + (y - 70 * s) + 'L' + (x - 22 * s) + ' ' + (y - 22 * s) + 'L' + (x + 22 * s) + ' ' + (y - 22 * s) + 'Z', 'solid', c),
      pth('M' + x + ' ' + (y - 86 * s) + 'L' + (x - 16 * s) + ' ' + (y - 46 * s) + 'L' + (x + 16 * s) + ' ' + (y - 46 * s) + 'Z', 'solid', K.util.mix(c, '#ffffff', 0.12)));
  }
  function roundTree(out, x, y, s, c) {
    out.push(rct(x - 2.5 * s, y - 24 * s, 5 * s, 24 * s, 'solid', '#8a6248'), cir(x, y - 34 * s, 18 * s, 'solid', c), cir(x - 10 * s, y - 28 * s, 11 * s, 'solid', K.util.mix(c, '#ffffff', 0.12)));
  }
  function speaker(out, x, y, h) {
    out.push(rct(x, y, 30, h, 'solid', '#2b2b30', { rx: 3 }), cir(x + 15, y + 14, 7, 'solid', '#4a4a52'), cir(x + 15, y + h - 18, 11, 'solid', '#4a4a52'), cir(x + 15, y + h - 18, 4, 'dark', '#18181c'));
  }
  function stars(out, rng, n, h, col) {
    for (var i = 0; i < n; i++) out.push(cir(Math.round(rng() * 400), Math.round(rng() * h), 0.6 + rng() * 1.1, 'emit', col || '#fff6d6', i % 3 ? {} : { cls: 'mk-twinkle', style: 'animation-delay:' + (rng() * 4).toFixed(1) + 's' }));
  }

  /* ───── musique ───── */
  K.ROOM_SCENES['musique-2'] = function (p, rng) {   // la cabine
    var out = [rct(0, 0, 400, 260, 'flat', '#2a2140')];
    [['#ff7ac8', 60], ['#7ad7ff', 200], ['#b29bff', 340]].forEach(function (b, i) {
      out.push(pth('M' + b[1] + ' 0L' + (b[1] - 70) + ' 210L' + (b[1] + 70) + ' 210Z', 'glow', b[0], { cls: 'mk-breathe', style: 'animation-delay:' + (i * 1.1) + 's' }));
      out.push(rct(b[1] - 8, 0, 16, 10, 'solid', '#3a3550', { rx: 2 }), cir(b[1], 10, 3.4, 'emit', b[0]));
    });
    floorBoards(out, 206, '#3a2d52', '#2a2140');
    speaker(out, 18, 96, 112); speaker(out, 352, 96, 112);
    out.push(rct(120, 120, 160, 16, 'solid', '#544a6e', { rx: 3 }), rct(128, 136, 144, 66, 'solid', '#40375a'));
    [160, 240].forEach(function (x) { out.push(ell(x, 120, 26, 7, 'dark', '#141220'), ell(x, 120, 8, 2.4, 'emit', '#ff7ac8'), pth('M' + (x + 22) + ' 116L' + (x + 10) + ' 112', 'line', '#c9c9cf', { sw: 1.6 })); });
    out.push(rct(186, 108, 28, 12, 'solid', '#2b2b30', { rx: 2 }));
    [190, 196, 202, 208].forEach(function (x, i) { out.push(cir(x, 114, 1.6, 'emit', i % 2 ? '#7ad7ff' : '#ffd84d', { cls: 'mk-step', style: 'animation-delay:' + (i * 0.25) + 's' })); });
    out.push(rct(150, 150, 100, 26, 'solid', '#2f2843', { rx: 3 }), txt(200, 168, 11, '#b29bff', 'LA CABINE', { 'font-weight': 700, 'letter-spacing': '2' }));
    return { prims: out, spots: SP5 };
  };
  K.ROOM_SCENES['musique-3'] = function (p, rng) {   // le studio
    var out = [rct(0, 0, 400, 260, 'flat', '#5b4a6e')];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) out.push(rct(14 + c * 24, 24 + r * 24, 22, 22, 'solid', (r + c) % 2 ? '#463a58' : '#4f4264', { rx: 2 }));
    out.push(rct(262, 22, 120, 78, 'solid', '#2c3a5c', { rx: 3 }), cir(352, 44, 9, 'emit', '#f4f1de'), pth('M264 98L264 76L290 64L320 84L350 70L380 82L380 98Z', 'flat', '#3a4a72'), pth('M322 22V100M262 60H382', 'line', '#3d3250', { sw: 3 }));
    lamp(out, 200, 26);
    floorBoards(out, 200, '#8a6a52', '#6e5240');
    out.push(rct(120, 140, 200, 10, 'solid', '#b0703f'), rct(130, 150, 8, 50, 'solid', '#7a4a2c'), rct(302, 150, 8, 50, 'solid', '#7a4a2c'));
    out.push(rct(170, 86, 100, 54, 'solid', '#22222a', { rx: 4 }), rct(176, 92, 88, 40, 'flat', '#1a2440'));
    out.push(pth('M180 112C188 98 194 126 202 112C210 98 216 126 224 112C232 98 238 126 246 112C252 102 256 118 260 112', 'line', '#7df0c8', { sw: 1.6 }));
    speaker(out, 128, 96, 44); speaker(out, 282, 96, 44);
    out.push(rct(30, 168, 84, 22, 'solid', '#efe8da', { rx: 4 }), rct(30, 168, 84, 8, 'solid', '#e2683c', { rx: 4 }), pth('M36 190V214M108 190V214', 'line', '#3d3250', { sw: 3 }));
    for (var k = 0; k < 10; k++) out.push(rct(34 + k * 8, 178, 3.4, 10, 'dark', '#2b2b30'));
    pot(out, 370, 200, 1.1, '#6cc46a', 'monstera');
    return { prims: out, spots: [[60, 248, 0.32], [140, 254, 0.33], [214, 250, 0.33], [286, 254, 0.33], [350, 248, 0.31]] };
  };
  K.ROOM_SCENES['musique-4'] = function (p, rng) {   // le labo
    var out = [rct(0, 0, 400, 260, 'flat', '#2e3550')];
    floorBoards(out, 204, '#3c4466', '#2e3550');
    [[20, 40], [120, 40], [220, 40], [320, 40]].forEach(function (q, i) {
      out.push(rct(q[0], q[1], 70, 120, 'solid', '#1f2438', { rx: 4 }));
      for (var r = 0; r < 4; r++) {
        out.push(rct(q[0] + 5, q[1] + 6 + r * 28, 60, 24, 'solid', ['#c9ccd4', '#e2c15a', '#9aa3b5', '#d1495b'][(r + i) % 4], { rx: 2 }));
        for (var c = 0; c < 4; c++) out.push(cir(q[0] + 14 + c * 14, q[1] + 18 + r * 28, 2.2, c === (r + i) % 4 ? 'emit' : 'dark', ['#ff5fa2', '#5ee7ff', '#ffd84d', '#7df0c8'][c], c === (r + i) % 4 ? { cls: 'mk-twinkle', style: 'animation-delay:' + ((r + c + i) * 0.3).toFixed(1) + 's' } : {}));
      }
    });
    out.push(pth('M55 160C90 200 150 200 155 160', 'cable', '#ff5fa2', { sw: 2, cls: 'mk-cable' }), pth('M155 140C200 190 250 190 255 140', 'cable', '#5ee7ff', { sw: 2, cls: 'mk-cable', style: 'animation-delay:.7s' }),
      pth('M255 150C300 196 340 196 355 150', 'cable', '#ffd84d', { sw: 2, cls: 'mk-cable', style: 'animation-delay:1.4s' }));
    out.push(rct(150, 168, 100, 34, 'solid', '#3a3d48', { rx: 4 }), rct(158, 174, 40, 22, 'flat', '#0f1a2a'), pth('M160 185C166 176 172 194 178 185C184 176 190 194 196 185', 'line', '#7df0c8', { sw: 1.4 }));
    for (var s = 0; s < 8; s++) out.push(rct(206 + s * 5, 176, 3.4, 8, 'emit', s % 4 ? '#ffb347' : '#ff6b6b', { cls: 'mk-step', style: 'animation-delay:' + (s * 0.25) + 's' }));
    return { prims: out, spots: SP5 };
  };

  /* ───── trail ───── */
  K.ROOM_SCENES['trail-2'] = function (p, rng) {   // le sentier de forêt
    var out = [rct(0, 0, 400, 260, 'flat', '#cfe9e0'), pth('M0 150L60 120L130 140L200 110L280 136L340 116L400 130L400 260L0 260Z', 'flat', '#a8d793')];
    [[30, 150, 0.9], [90, 140, 1.1], [160, 136, 0.8], [250, 140, 1.05], [320, 136, 0.9], [380, 146, 1.1]].forEach(function (t, i) { tree(out, t[0], t[1], t[2], i % 2 ? '#5f9e5a' : '#6fae62'); });
    out.push(pth('M0 260L0 214C80 196 150 210 200 196C250 182 330 196 400 186L400 260Z', 'flat', '#b8dd9c'));
    out.push(pth('M120 260C150 230 210 220 230 200C246 186 280 180 300 176', 'line', '#e8d2a6', { sw: 26 }), pth('M120 260C150 230 210 220 230 200C246 186 280 180 300 176', 'line', '#d8bd8c', { sw: 2, dash: '2 10' }));
    out.push(rct(46, 180, 6, 34, 'solid', '#8a6248'), pth('M30 184H80L86 190L80 196H30Z', 'solid', '#e8c27a'), txt(56, 193, 8, '#5a3a20', 'Forêt · 12 km', { 'font-weight': 700 }));
    [[340, 220], [24, 236], [380, 244]].forEach(function (q) { for (var i = -2; i <= 2; i++) out.push(pth('M' + q[0] + ' ' + q[1] + 'Q' + (q[0] + i * 5) + ' ' + (q[1] - 18) + ' ' + (q[0] + i * 10) + ' ' + (q[1] - 6), 'line', '#5f9e5a', { sw: 3 })); });
    return { prims: out, spots: [[60, 252, 0.31], [146, 250, 0.33], [222, 240, 0.32], [292, 252, 0.33], [358, 254, 0.31]] };
  };
  K.ROOM_SCENES['trail-3'] = function (p, rng) {   // le ravito
    var out = [rct(0, 0, 400, 260, 'flat', '#d9eef5'), pth('M0 150L90 100L160 130L240 86L320 124L400 104L400 260L0 260Z', 'flat', '#b9d9a6'), rct(0, 196, 400, 64, 'flat', '#cfe6b0')];
    out.push(pth('M90 70L310 70L330 110L70 110Z', 'solid', '#e2683c'), pth('M70 110L90 120L110 110L130 120L150 110L170 120L190 110L210 120L230 110L250 120L270 110L290 120L310 110L330 120L330 110Z', 'solid', '#f2f0e8'),
      rct(84, 110, 5, 96, 'solid', '#8a8a92'), rct(312, 110, 5, 96, 'solid', '#8a8a92'), txt(200, 96, 13, '#ffffff', 'RAVITAILLEMENT', { 'font-weight': 700, 'letter-spacing': '1.5' }));
    out.push(rct(100, 156, 200, 10, 'solid', '#e9e4d8'), rct(108, 166, 6, 34, 'solid', '#b0b0b8'), rct(286, 166, 6, 34, 'solid', '#b0b0b8'));
    [120, 136, 152].forEach(function (x) { out.push(pth('M' + x + ' 156L' + (x - 4) + ' 140H' + (x + 4) + 'Z', 'solid', '#f6f3ee')); });
    out.push(pth('M176 150C180 140 196 140 200 150Z', 'solid', '#ffd36e'), pth('M204 152C210 138 222 138 228 150', 'line', '#f2c94c', { sw: 5 }));
    [244, 262, 280].forEach(function (x, i) { out.push(rct(x - 7, 130, 14, 26, 'solid', ['#8fd3f4', '#ffb3a0', '#c9f0a6'][i], { rx: 3 })); });
    [30, 370].forEach(function (x, i) { out.push(rct(x, 120, 3, 90, 'solid', '#8a8a92'), pth('M' + (x + 3) + ' 120L' + (x + 33 * (i ? -1 : 1) + (i ? 3 : 0)) + ' 130L' + (x + 3) + ' 140Z', 'solid', i ? '#5f9e5a' : '#4c8fe0')); });
    return { prims: out, spots: [[50, 252, 0.31], [130, 254, 0.33], [206, 246, 0.32], [280, 254, 0.33], [352, 250, 0.31]] };
  };
  K.ROOM_SCENES['trail-4'] = function (p, rng) {   // le refuge
    var out = [rct(0, 0, 400, 260, 'flat', '#f2c9a8'), rct(0, 0, 400, 70, 'flat', '#e8b8a8')];
    out.push(pth('M0 170L70 70L120 120L190 40L250 110L310 60L400 150L400 260L0 260Z', 'flat', '#a99bc4'),
      pth('M190 40L176 62L186 60L192 68L200 58L206 62Z', 'solid', '#fafaf5'), pth('M310 60L298 76L306 74L312 82L318 74Z', 'solid', '#fafaf5'), pth('M70 70L60 86L68 84L74 90Z', 'solid', '#fafaf5'));
    out.push(pth('M0 210L100 170L200 190L300 160L400 186L400 260L0 260Z', 'flat', '#c9c3b0'));
    out.push(pth('M230 196V130L290 96L350 130V196Z', 'solid', '#b98e6a'), pth('M222 134L290 90L358 134L350 138L290 100L230 138Z', 'solid', '#6e4f6a'),
      rct(250, 140, 22, 18, 'emit', '#ffcf70'), rct(306, 140, 22, 18, 'emit', '#ffcf70'), rct(278, 160, 22, 36, 'solid', '#6e4f36', { rx: 2 }), cir(290, 150, 40, 'glow', '#ffcf70', { cls: 'mk-breathe' }));
    out.push(pth('M330 96V80H340V100', 'solid', '#8a7a6a'), cir(338, 70, 6, 'flat', '#ffffff', { cls: 'mk-breathe' }), cir(346, 58, 8, 'flat', '#ffffff', { cls: 'mk-breathe', style: 'animation-delay:1s' }));
    out.push(rct(120, 200, 70, 8, 'solid', '#8a6248'), rct(126, 208, 6, 14, 'solid', '#6e4f36'), rct(178, 208, 6, 14, 'solid', '#6e4f36'));
    out.push(pth('M40 200V178M40 178L56 182L40 188', 'line', '#3b2f55', { sw: 2 }), pth('M40 178L56 182L40 188Z', 'solid', '#e58a56'));
    return { prims: out, spots: [[56, 250, 0.31], [130, 252, 0.33], [206, 244, 0.32], [286, 254, 0.33], [358, 250, 0.31]] };
  };

  /* ───── plantes d'intérieur ───── */
  K.ROOM_SCENES['plantes-1'] = function (p, rng) {   // le rebord de fenêtre
    var out = [rct(0, 0, 400, 260, 'flat', '#f3e4cf')];
    out.push(rct(120, 18, 160, 130, 'solid', '#cfe9f5', { rx: 4 }), pth('M200 18V148M120 82H280', 'line', '#e9d8bf', { sw: 5 }), cir(244, 48, 12, 'emit', '#fff3b0'));
    out.push(rct(110, 146, 180, 10, 'solid', '#e9d8bf'));
    pot(out, 142, 146, 0.8, '#6cc46a', 'cactus'); pot(out, 182, 146, 0.75, '#7cc35a', 'round'); pot(out, 222, 146, 0.8, '#4f9a52', 'fern'); pot(out, 260, 146, 0.75, '#93d26b', 'round', '#e8a0b0');
    out.push(rct(18, 40, 80, 6, 'solid', '#b98e6a'), rct(18, 96, 80, 6, 'solid', '#b98e6a'));
    pot(out, 40, 40, 0.6, '#7cc35a', 'trailing'); pot(out, 76, 40, 0.55, '#6cc46a', 'round', '#f2f0e8'); pot(out, 56, 96, 0.6, '#5f9e5a', 'trailing', '#e8a0b0');
    lamp(out, 340, 40, '#93c97a');
    floorBoards(out, 206, '#d9b48c', '#c49c74');
    out.push(ell(200, 236, 120, 16, 'flat', '#e8a0b0'), ell(200, 236, 104, 12, 'line', '#ffffff', { sw: 1 }));
    pot(out, 358, 210, 1.3, '#4f9a52', 'monstera', '#f2f0e8'); pot(out, 36, 214, 1.1, '#6cc46a', 'fern');
    return { prims: out, spots: [[80, 250, 0.31], [150, 254, 0.33], [222, 250, 0.33], [292, 254, 0.33], [350, 252, 0.3]] };
  };
  K.ROOM_SCENES['plantes-2'] = function (p, rng) {   // l'atelier de rempotage
    var out = [rct(0, 0, 400, 260, 'flat', '#e6dccb'), rct(0, 0, 400, 120, 'flat', '#d9cdb6')];
    for (var i = 0; i < 9; i++) for (var j = 0; j < 4; j++) out.push(cir(40 + i * 40, 20 + j * 24, 1.8, 'dark', '#b8a88c'));
    out.push(pth('M60 40L76 64M100 36V70M140 40L128 66', 'line', '#6e5a48', { sw: 3 }), rct(56, 30, 10, 6, 'solid', '#e2683c', { rx: 2 }), rct(95, 28, 10, 8, 'solid', '#5f8f5a', { rx: 2 }), rct(136, 30, 10, 6, 'solid', '#4c8fe0', { rx: 2 }));
    out.push(rct(200, 24, 170, 70, 'solid', '#cfe9f5', { rx: 3 }), pth('M285 24V94', 'line', '#e9d8bf', { sw: 4 }));
    floorBoards(out, 204, '#bfa98c', '#a8927a');
    out.push(rct(90, 140, 230, 14, 'solid', '#a8784c'), rct(100, 154, 8, 50, 'solid', '#7a5236'), rct(302, 154, 8, 50, 'solid', '#7a5236'));
    out.push(pth('M120 140L118 104C118 96 150 96 152 104L150 140Z', 'solid', '#c9a26e'), txt(135, 126, 8, '#5a3a20', 'TERREAU', { 'font-weight': 700 }));
    out.push(ell(196, 136, 26, 6, 'flat', '#6e4a30'));
    pot(out, 236, 140, 0.7, '#7cc35a', 'round'); pot(out, 270, 140, 0.6, '#93d26b', 'fern');
    [0, 1, 2].forEach(function (k) { out.push(pth('M' + (300 - k * 2) + ' ' + (140 - k * 7) + 'L' + (318 + k * 2) + ' ' + (140 - k * 7) + 'L' + (316 + k * 2) + ' ' + (134 - k * 7) + 'L' + (302 - k * 2) + ' ' + (134 - k * 7) + 'Z', 'solid', '#d9824f')); });
    pot(out, 40, 210, 1.2, '#4f9a52', 'monstera'); pot(out, 370, 212, 1, '#6cc46a', 'cactus');
    return { prims: out, spots: SP5 };
  };
  K.ROOM_SCENES['plantes-3'] = function (p, rng) {   // la serre
    var out = [rct(0, 0, 400, 260, 'flat', '#e3f3ee')];
    out.push(pth('M0 60L200 0L400 60', 'line', '#9fc4b8', { sw: 4 }));
    for (var i = 0; i <= 8; i++) out.push(pth('M' + (i * 50) + ' ' + (i <= 4 ? 60 - i * 15 : (i - 4) * 15) + 'V200', 'line', '#b5d6cc', { sw: 2.4 }));
    out.push(pth('M0 120H400', 'line', '#b5d6cc', { sw: 2 }));
    [[30, 210, 1.6, '#4f9a52'], [120, 206, 1.4, '#6cc46a'], [300, 206, 1.5, '#3f8a4a'], [380, 212, 1.3, '#5fae5a']].forEach(function (q) { pot(out, q[0], q[1], q[2], q[3], 'monstera', '#e9e4d8'); });
    out.push(rct(0, 200, 400, 60, 'flat', '#cbb79a'), pth('M0 222H400M0 242H400', 'line', '#b8a488', { sw: 1 }));
    pot(out, 200, 206, 1.2, '#7cc35a', 'fern', '#d9824f');
    for (var k = 0; k < 14; k++) out.push(cir(40 + rng() * 320, 40 + rng() * 120, 1.4, 'emit', '#ffffff', { cls: 'mk-twinkle', style: 'animation-delay:' + (rng() * 3).toFixed(1) + 's' }));
    return { prims: out, spots: [[70, 252, 0.31], [146, 254, 0.33], [250, 254, 0.33], [326, 250, 0.32]] };
  };
  K.ROOM_SCENES['plantes-4'] = function (p, rng) {   // culture sous lampe et collection
    var out = [rct(0, 0, 400, 260, 'flat', '#3a3150')];
    floorBoards(out, 204, '#4a3f62', '#3a3150');
    [[24, 30], [24, 100], [250, 30], [250, 100]].forEach(function (q, i) {
      out.push(rct(q[0], q[1], 126, 6, 'solid', '#8a8a92'), rct(q[0] + 10, q[1] + 6, 106, 5, 'emit', '#e7a6ff'), pth('M' + (q[0] + 10) + ' ' + (q[1] + 12) + 'L' + q[0] + ' ' + (q[1] + 62) + 'H' + (q[0] + 126) + 'L' + (q[0] + 116) + ' ' + (q[1] + 12) + 'Z', 'glow', '#e7a6ff', { cls: 'mk-breathe', style: 'animation-delay:' + (i * 0.8) + 's' }));
      out.push(rct(q[0], q[1] + 62, 126, 5, 'solid', '#6e6a7a'));
      for (var k = 0; k < 4; k++) pot(out, q[0] + 18 + k * 30, q[1] + 62, 0.5, ['#7cc35a', '#4f9a52', '#93d26b', '#6cc46a'][(k + i) % 4], ['round', 'fern', 'cactus', 'trailing'][(k + i) % 4], '#f2f0e8');
    });
    out.push(rct(170, 150, 60, 6, 'solid', '#b98e6a'), rct(194, 156, 12, 48, 'solid', '#8a6248'));
    pot(out, 200, 150, 0.9, '#5f9e5a', 'bonsai', '#6e5a8a');
    out.push(cir(200, 110, 46, 'glow', '#d8ffb0', { cls: 'mk-breathe' }));
    return { prims: out, spots: SP5 };
  };
  K.ROOM_SCENES['plantes-5'] = function (p, rng) {   // le conservatoire des raretés
    var out = [rct(0, 0, 400, 260, 'flat', '#1f2a44')];
    stars(out, rng, 30, 120);
    out.push(pth('M330 30C318 34 312 46 316 58C320 68 332 72 342 68C332 66 324 58 324 48C324 40 326 34 330 30Z', 'emit', '#fff1c4'));
    out.push(pth('M40 200C40 80 360 80 360 200', 'line', '#9fc4d8', { sw: 4 }));
    [80, 140, 200, 260, 320].forEach(function (x) { out.push(pth('M200 92Q' + (200 + (x - 200) * 0.7) + ' 110 ' + x + ' 200', 'line', '#6f8fb0', { sw: 1.6 })); });
    out.push(pth('M60 150H340', 'line', '#6f8fb0', { sw: 1.6 }));
    [[70, 206, 1.5, '#3f8a4a', 'monstera'], [150, 204, 1.1, '#6cc46a', 'fern'], [250, 204, 1.2, '#93d26b', 'cactus'], [330, 206, 1.4, '#4f9a52', 'monstera']].forEach(function (q) { pot(out, q[0], q[1], q[2], q[3], q[4], '#8a7aa8'); });
    out.push(rct(0, 200, 400, 60, 'flat', '#2c3768'), pth('M0 222H400', 'line', '#3c4a80', { sw: 1 }));
    out.push(cir(200, 170, 30, 'glow', '#ffcfe9', { cls: 'mk-breathe' }));
    pot(out, 200, 200, 1, '#ff8fb0', 'round', '#e9e4d8');
    [[60, 120], [140, 100], [260, 110], [340, 130], [100, 160], [300, 166]].forEach(function (q, j) { out.push(cir(q[0], q[1], 2.2, 'emit', '#d8ff7a', { cls: 'mk-twinkle', style: 'animation-delay:' + (j * 0.5) + 's' })); });
    return { prims: out, spots: [[66, 250, 0.32], [146, 248, 0.33], [254, 250, 0.33], [334, 254, 0.32]] };
  };
})();
