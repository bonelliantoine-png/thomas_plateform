/* Kit Trail · Matériel (Les Ateliers de l'Équipement) : enseigne en fer forgé, botte géante suspendue,
   bac de boue d'essai, mannequin en gilet, table de contrôle, râtelier de bâtons, forge, portants, établis
   à objets (règle, semelles, gabarit, flasque, poches, balance, tampon, fusée…), cordes à linge (tee-shirt
   trempé, guêtres, microcrampons, veste, couverture de survie). */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stoneW, G = RAMPS.grass, INK = PX.INK, N = PX.NEON;
  const R5 = h => PX.rampFrom(h, 6); const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function fin(b, g, ax, ay, extra) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {}); }
  const post = (b, x, y0, y1, ramp = WD, w = 3) => { b.rect(x, y0, w, y1 - y0 + 1, ramp[3]); b.vline(x, y0, y1, ramp[5]); b.vline(x + w - 1, y0, y1, ramp[1]); };
  const IRON = ['#141218', '#22202a', '#34303e', '#4a4656', '#666274'].map(hex);
  /* volute de fer forgé */
  const scroll = (b, cx, cy, r, dir = 1, turns = 1.6) => { for (let t = 0; t < turns * Math.PI * 2; t += 0.05) { const rr = r * (1 - t / (turns * Math.PI * 2)); b.set(Math.round(cx + Math.cos(t) * rr * dir), Math.round(cy + Math.sin(t) * rr), IRON[2]); } };
  /* chaussure de trail vue de profil */
  const shoe = (b, x, y, col = '#e8402e', s = 1, flip = false) => {
    const C = R5(col); const f = v => flip ? x + (16 * s - v) : x + v;
    for (let i = 0; i < 16 * s; i++) { const top = y - (i < 7 * s ? 7 * s : 7 * s - (i - 7 * s) * 0.6); for (let j = Math.round(top); j < y; j++) b.set(f(i), j, rampPick(C, clamp(0.7 - (j - top) / (y - top) * 0.4), i, j)); }
    for (let i = 0; i < 16 * s; i++) { b.set(f(i), y, hex('#2a2238')); if (i % 3 === 0) b.set(f(i), y + 1, hex('#2a2238')); }
    b.hline(Math.min(f(2 * s), f(6 * s)), Math.max(f(2 * s), f(6 * s)), Math.round(y - 5 * s), hex('#fff6e8'));
  };

  /* grande enseigne en fer forgé : potence à volutes, panneau suspendu */
  ART.ironSign = (label = 'ÉCHOPPES') => PX.cached('iron:' + label, () => {
    const W = 104, H = 128; const b = PX.buf(W, H);
    ART.box(b, 4, H - 14, 20, 8, 6, ST);
    b.rect(11, 8, 6, H - 18, IRON[2]); b.vline(11, 8, H - 11, IRON[4]); b.vline(16, 8, H - 11, IRON[0]);
    b.rect(11, 12, 88, 4, IRON[2]); b.hline(11, 98, 12, IRON[4]);
    b.line(17, 40, 60, 16, IRON[2]); b.line(17, 41, 60, 17, IRON[1]);
    scroll(b, 30, 26, 8, 1); scroll(b, 46, 24, 6, -1); scroll(b, 76, 9, 5, 1); scroll(b, 92, 9, 4, -1);
    b.ellipse(14, 6, 4, 4, IRON[3]); b.set(13, 5, IRON[4]);
    for (const x of [44, 90]) b.vline(x, 16, 30, IRON[1]);
    const tw = PX.textWidth(label); const pw = Math.max(54, tw + 14);
    const px0 = 67 - Math.round(pw / 2);
    b.rect(px0, 30, pw, 26, IRON[1]); b.rect(px0 + 2, 32, pw - 4, 22, hex('#7a2a20')); b.hline(px0 + 2, px0 + pw - 3, 32, hex('#a8443a'));
    PX.text(b, label, px0 + Math.round((pw - tw) / 2), 34, hex('#ffd890'));
    // pictogramme : chaussure et lampe
    shoe(b, px0 + 8, 52, '#e6c06a', 0.8); b.ellipse(px0 + pw - 12, 47, 4, 3, hex('#ffd84f'));
    for (let k = 0; k < 5; k++) b.set(px0 + 6 + k * Math.round((pw - 12) / 4), 58, IRON[3]);
    return fin(b, null, 14, H - 4);
  });

  /* botte géante suspendue à une potence */
  ART.hangingBoot = () => PX.cached('hboot', () => {
    const W = 96, H = 132; const b = PX.buf(W, H);
    b.rect(8, 6, 6, H - 10, IRON[2]); b.vline(8, 6, H - 5, IRON[4]); ART.box(b, 2, H - 10, 18, 6, 4, ST);
    b.rect(8, 8, 76, 4, IRON[2]); b.hline(8, 83, 8, IRON[4]); b.line(14, 34, 46, 12, IRON[2]); scroll(b, 24, 22, 7, 1);
    for (const x of [52, 76]) b.vline(x, 12, 26, IRON[1]);
    const C = R5('#8a4a2a');
    b.poly([[48, 26], [80, 26], [80, 70], [94, 82], [94, 98], [36, 98], [40, 66]], (x, y) => rampPick(C, clamp(0.78 - (x - 36) / 58 * 0.5 + (hash2(x >> 2, y >> 2, 3) - 0.5) * 0.08), x, y));
    b.rect(36, 96, 58, 5, hex('#2a2238')); for (let x = 38; x < 92; x += 5) b.rect(x, 100, 3, 3, hex('#2a2238'));
    for (let y = 32; y < 66; y += 6) { b.hline(56, 72, y, hex('#f3ead6')); b.set(55, y, M[6]); b.set(73, y, M[6]); }
    b.rect(46, 26, 36, 4, C[1]); b.hline(48, 78, 80, C[4]);
    return fin(b, null, 11, H - 4);
  });

  /* bac de boue d'essai : cuve de bois, boue qui bouillonne, rampe d'essai */
  ART.mudTub = () => PX.cached('mudtub', () => [0, 1, 2].map(f => {
    const W = 136, H = 64; const b = PX.buf(W, H);
    ART.box(b, 4, 18, 92, 30, 14, WD);
    for (let y = 20; y < 32; y++) for (let x = 7; x < 93; x++) { const p = PX.fbm(x / 9 + f * 0.3, y / 5, 5, 2); b.set(x, y, p > 0.62 ? rampPick(RAMPS.water, 0.4, x, y) : rampPick(RAMPS.dirt, clamp(0.22 + p * 0.25), x, y)); }
    for (let k = 0; k < 5; k++) { const x = 14 + ((k * 17 + f * 7) % 74), y = 24 + (k % 3) * 2; b.ellipse(x, y, 2, 1.4, RAMPS.dirt[3]); b.set(x, y - 1, RAMPS.dirt[5]); }
    for (let x = 6; x < 94; x += 7) b.vline(x, 34, 47, WD[2]);
    b.poly([[96, 48], [132, 48], [132, 40], [100, 22]], (x, y) => rampPick(WD, clamp(0.7 - (y - 22) / 26 * 0.3), x, y));
    for (let k = 0; k < 6; k++) b.line(100 + k * 5, 24 + k * 3, 132, 41 + (k & 1), WD[3]);
    b.rect(110, 6, 18, 10, hex('#f1e6cc')); b.vline(118, 16, 30, WD[3]); PX.text3(b, 'BOUE', 111, 8, hex('#5a3a20'));
    shoe(b, 20, 18, '#4f9aff', 1); for (let k = 0; k < 6; k++) b.set(22 + k * 2, 18 + (k & 1), RAMPS.dirt[2]);
    return fin(b, null, 66, H - 4).cv;
  }));

  /* mannequin en gilet sur socle (grand) */
  ART.bigMannequin = (col = '#ff8f3a') => PX.cached('bmann:' + col, () => {
    const W = 56, H = 104; const b = PX.buf(W, H); const C = R5(col); const skin = R5('#d8c8a8');
    ART.box(b, 10, H - 14, 36, 8, 6, WD);
    b.rect(26, 62, 4, H - 76, M[4]); b.vline(26, 62, H - 14, M[6]);
    PX.shadeBlob(b, 28, 12, 9, 10, skin, { amb: 0.2 }); b.rect(25, 21, 6, 5, skin[3]);
    b.poly([[12, 26], [44, 26], [42, 62], [14, 62]], (x, y) => rampPick(skin, clamp(0.75 - (x - 12) / 32 * 0.4), x, y));
    b.poly([[12, 26], [24, 26], [24, 60], [14, 60]], (x, y) => rampPick(C, clamp(0.8 - (y - 26) / 34 * 0.3), x, y));
    b.poly([[32, 26], [44, 26], [42, 60], [32, 60]], (x, y) => rampPick(C, clamp(0.6 - (y - 26) / 34 * 0.3), x, y));
    for (const x of [14, 36]) { b.rect(x, 32, 7, 13, hex('#bfe0f4')); b.rect(x + 1, 30, 5, 3, M[2]); b.rect(x + 1, 38, 5, 6, hex('#52a8ff')); b.hline(x, x + 6, 32, hex('#ffffff')); }
    for (const y of [48, 54]) b.hline(14, 42, y, C[1]); b.rect(24, 46, 8, 3, M[5]);
    for (let k = 0; k < 3; k++) b.rect(16 + k * 4, 52, 3, 5, hex('#2c2c3a'));
    return fin(b, null, 28, H - 4);
  });

  /* table de contrôle : nappe, liste, matériel aligné, banderole */
  ART.controlTable = () => PX.cached('ctable', () => {
    const W = 176, H = 84; const b = PX.buf(W, H);
    for (const x of [6, W - 8]) post(b, x, 4, H - 26, M);
    b.rect(6, 6, W - 12, 14, hex('#fff6e8')); b.rect(6, 6, W - 12, 3, hex('#e8402e')); PX.text(b, 'CONTRÔLE MATÉRIEL', Math.round(W / 2 - PX.textWidth('CONTRÔLE MATÉRIEL') / 2), 10, hex('#2a2238'));
    for (const x of [14, W - 16]) post(b, x, 56, H - 4);
    ART.box(b, 8, 46, W - 16, 22, 10, R5('#2f6f9a'));
    b.rect(8, 56, W - 16, 3, hex('#fff6e8'));
    // matériel aligné
    b.ellipse(24, 50, 7, 3, hex('#ffd84f')); b.set(22, 49, hex('#fff6c0'));
    b.rect(36, 46, 12, 7, hex('#e6c06a')); b.hline(36, 47, 46, hex('#fff0b0'));
    b.rect(54, 47, 10, 6, hex('#e8402e')); b.vline(58, 44, 47, M[3]);
    b.rect(70, 45, 8, 8, hex('#f3ead6')); b.hline(70, 77, 45, hex('#c8c0b0'));
    b.ellipse(88, 49, 5, 4, hex('#2c2c3a')); b.ellipse(88, 49, 2.4, 2, hex('#ffd84f'));
    b.rect(98, 46, 14, 8, hex('#3f7a55')); b.rect(116, 46, 10, 7, hex('#c0503a'));
    b.rect(132, 44, 16, 11, hex('#f6f0e2')); for (let k = 0; k < 4; k++) { b.hline(135, 145, 46 + k * 2, hex('#8a8a9a')); b.set(134, 46 + k * 2, hex('#3fa040')); }
    b.rect(152, 47, 8, 6, M[4]); b.vline(155, 42, 46, M[6]);
    return fin(b, null, Math.round(W / 2), H - 4);
  });

  /* râtelier de bâtons */
  ART.poleRack = () => PX.cached('prack', () => {
    const W = 112, H = 96; const b = PX.buf(W, H);
    for (const x of [6, W - 10]) post(b, x, 10, H - 4, WD, 5);
    b.rect(6, 12, W - 12, 5, WD[4]); b.hline(6, W - 7, 12, WD[6]); b.rect(6, 70, W - 12, 5, WD[3]); b.hline(6, W - 7, 70, WD[5]);
    const cols = ['#e8402e', '#4f9aff', '#ffd84f', '#7cc46a', '#a66bff', '#2c2c3a', '#ff8f3a'];
    for (let k = 0; k < 12; k++) { const x = 14 + k * 7.4; const c = R5(cols[k % cols.length]); b.line(Math.round(x), 8, Math.round(x + (k % 3 - 1)), 86, M[6]); b.line(Math.round(x) + 1, 8, Math.round(x + 1 + (k % 3 - 1)), 86, M[3]); b.rect(Math.round(x) - 1, 8, 4, 10, c[3]); b.hline(Math.round(x) - 1, Math.round(x) + 2, 8, c[5]); b.rect(Math.round(x) - 2, 84, 5, 3, hex('#2a2238')); }
    b.rect(36, 0, 40, 8, hex('#f1e6cc')); PX.text3(b, 'BATONS', 44, 2, hex('#5a3a20'));
    return fin(b, null, Math.round(W / 2), H - 4);
  });

  /* forge : foyer rougeoyant, hotte, enclume, soufflet */
  ART.forge = () => PX.cached('forge', () => [0, 1, 2].map(f => {
    const W = 104, H = 104; const b = PX.buf(W, H), g = PX.buf(W, H);
    b.poly([[22, 6], [52, 6], [62, 40], [12, 40]], (x, y) => rampPick(RAMPS.brick, clamp(0.7 - (x - 12) / 50 * 0.4 + (hash2(x >> 2, y >> 1, 2) - 0.5) * 0.15), x, y));
    b.rect(28, 0, 18, 8, RAMPS.brick[3]);
    ART.box(b, 6, 40, 62, 36, 12, ST);
    b.ellipse(37, 50, 18, 6, hex('#1a1016'));
    for (let k = 0; k < 9; k++) { const x = 23 + k * 3.4, hh = 4 + ((k * 7 + f * 3) % 6); const c = k % 2 ? N.orange : N.yellow; b.poly([[x - 2, 52], [x, 52 - hh], [x + 2, 52]], c); g.poly([[x - 2, 52], [x, 52 - hh], [x + 2, 52]], c); }
    g.ellipse(37, 50, 18, 6, hex('#c05020'));
    // enclume sur billot
    b.rect(76, 74, 16, 22, WD[3]); b.ellipse(84, 74, 8, 3, WD[6]);
    b.poly([[70, 64], [100, 64], [96, 70], [88, 70], [88, 74], [80, 74], [80, 70], [74, 70]], IRON[2]); b.hline(70, 99, 64, IRON[4]); b.poly([[66, 64], [70, 64], [70, 68]], IRON[2]);
    b.line(82, 58, 92, 64, WD[4]); b.rect(78, 56, 7, 4, IRON[3]);
    // soufflet
    b.poly([[2, 70], [16, 64], [16, 80]], R5('#7a4a2a')[3]); b.line(2, 70, 0, 74, WD[2]);
    return { cv: fin(b, null, 50, H - 6).cv, glow: g.canvas() };
  }));

  /* portant à vêtements : trois couches */
  ART.clothesRack = () => PX.cached('crack', () => {
    const W = 72, H = 64; const b = PX.buf(W, H);
    for (const x of [6, W - 8]) { b.vline(x, 6, H - 6, M[5]); b.vline(x + 1, 6, H - 6, M[3]); b.hline(x - 4, x + 5, H - 5, M[4]); }
    b.hline(6, W - 7, 7, M[6]); b.hline(6, W - 7, 8, M[3]);
    [['#f3ead6', 'tee'], ['#3fa7a0', 'polaire'], ['#e8402e', 'veste'], ['#ffd84f', 'veste'], ['#2f4f6f', 'tee']].forEach(([c, k], i) => {
      const x = 12 + i * 11, C = R5(c); b.line(x + 4, 8, x + 4, 12, M[6]);
      b.poly([[x, 13], [x + 9, 13], [x + 10, 20], [x + 9, 40 + (k === 'veste' ? 6 : 0)], [x, 40 + (k === 'veste' ? 6 : 0)], [x - 1, 20]], (xx, y) => rampPick(C, clamp(0.72 - (xx - x) / 10 * 0.3 - (y - 13) / 40 * 0.2), xx, y));
      if (k === 'veste') b.vline(x + 4, 14, 45, C[1]);
      PX.text3(b, String(i % 3 + 1), x + 3, 22, C[1]);
    });
    return fin(b, null, Math.round(W / 2), H - 5);
  });

  /* corde à linge entre deux piquets : tee-shirt trempé, guêtres, microcrampons, veste, couverture, sangle, lacets */
  ART.hangLine = (kind = 'shirt') => PX.cached('hline:' + kind, () => [0, 1].map(f => {
    const W = 64, H = 62; const b = PX.buf(W, H);
    for (const x of [4, W - 7]) post(b, x, 6, H - 3);
    for (let x = 6; x < W - 6; x++) b.set(x, 8 + Math.round(Math.sin((x - 6) / (W - 12) * Math.PI) * 4), hex('#d8d0c0'));
    const cx = W / 2;
    if (kind === 'shirt') { const C = R5('#4f7fe0'); b.poly([[cx - 12, 14], [cx + 12, 14], [cx + 16, 20], [cx + 10, 22], [cx + 10, 42], [cx - 10, 42], [cx - 10, 22], [cx - 16, 20]], (x, y) => rampPick(C, clamp(0.4 - (y - 14) / 30 * 0.15 + (hash2(x >> 2, y >> 2, 3) - 0.5) * 0.1), x, y)); for (let k = 0; k < 5; k++) { const x = cx - 9 + k * 4.4, y = 44 + ((k + f * 2) % 5) * 2; b.set(x, y, RAMPS.water[8]); b.set(x, y + 1, RAMPS.water[6]); } b.ellipse(cx, 58, 10, 2, RAMPS.water[5]); }
    else if (kind === 'gaiters') { for (const dx of [-10, 6]) { const C = R5('#ffd84f'); b.poly([[cx + dx, 13], [cx + dx + 8, 13], [cx + dx + 9, 36], [cx + dx - 1, 38]], (x, y) => rampPick(C, clamp(0.75 - (x - cx - dx) / 9 * 0.4), x, y)); b.hline(cx + dx, cx + dx + 8, 30, hex('#2c2c3a')); b.vline(cx + dx + 4, 14, 36, C[1]); } }
    else if (kind === 'spikes') { for (const dx of [-10, 4]) { b.vline(cx + dx + 3, 12, 18, M[5]); b.poly([[cx + dx - 2, 18], [cx + dx + 9, 18], [cx + dx + 10, 34], [cx + dx - 3, 34]], hex('#e8402e')); for (let y = 21; y < 34; y += 3) { b.hline(cx + dx - 2, cx + dx + 9, y, M[6]); for (let x = cx + dx - 2; x < cx + dx + 10; x += 3) b.set(x, y + 1, M[8]); } } }
    else if (kind === 'jacket') { const C = R5('#e8402e'); b.poly([[cx - 12, 14], [cx + 12, 14], [cx + 17, 22], [cx + 14, 44], [cx + 10, 46], [cx - 10, 46], [cx - 14, 44], [cx - 17, 22]], (x, y) => rampPick(C, clamp(0.78 - (x - cx + 17) / 34 * 0.4), x, y)); b.vline(cx, 15, 46, M[6]); b.ellipse(cx, 13, 6, 3, C[2]); for (let k = 0; k < 4; k++) b.set(cx - 8 + k * 5, 50 + ((k + f) % 3) * 2, RAMPS.water[8]); }
    else if (kind === 'blanket') { for (let y = 12; y < 46; y++) for (let x = cx - 16; x < cx + 16; x++) { const v = 0.5 + Math.sin(x / 3 + y / 5 + f) * 0.3 + (hash2(x, y, 4) - 0.5) * 0.2; b.set(x, y + Math.round(Math.sin(x / 6 + f) * 1.5), rampPick(['#7a5a20', '#b08a30', '#e0b850', '#f6dc80', '#fff6c8'].map(hex), clamp(v), x, y)); } }
    else if (kind === 'strap') { const C = R5('#8a4a2a'); b.rect(cx - 3, 12, 6, 36, C[3]); b.vline(cx - 3, 12, 47, C[5]); b.rect(cx - 5, 30, 10, 6, M[6]); b.rect(cx - 3, 32, 6, 2, C[3]); for (let y = 16; y < 46; y += 6) b.set(cx, y, C[1]); b.rect(cx + 8, 12, 4, 26, C[2]); }
    else if (kind === 'laces') { const cols = ['#e8402e', '#4f9aff', '#ffd84f', '#7cc46a', '#f3ead6']; cols.forEach((c, k) => { const x = cx - 14 + k * 7; for (let y = 12; y < 44 + (k % 2) * 4; y++) b.set(x + Math.round(Math.sin(y / 4 + k + f) * 1), y, hex(c)); b.rect(x - 1, 44 + (k % 2) * 4, 3, 3, hex('#2c2c3a')); }); }
    return fin(b, null, cx, H - 3).cv;
  }));

  /* établi portant un objet */
  ART.workbench = (kind = 'ruler') => PX.cached('wbench:' + kind, () => {
    const W = 56, H = 46; const b = PX.buf(W, H);
    for (const x of [6, W - 9]) post(b, x, 24, H - 3);
    b.hline(8, W - 9, 36, WD[2]);
    ART.box(b, 2, 18, W - 4, 6, 6, WD);
    const y = 20, cx = W / 2;
    switch (kind) {
      case 'ruler': b.rect(8, y - 3, 40, 5, hex('#e6c06a')); for (let x = 10; x < 46; x += 3) b.vline(x, y - 3, y - (x % 6 ? 2 : 0), hex('#5a3a20')); PX.text3(b, '10MM', 30, y - 10, hex('#e8402e')); shoe(b, 10, y - 4, '#e8402e', 0.8); break;
      case 'sole': for (const dx of [-10, 6]) { b.ellipse(cx + dx, y - 3, 6, 3, hex('#e8e0c8')); b.ellipse(cx + dx, y - 3, 6, 1.5, hex('#2a2238')); } b.ellipse(cx - 10, y - 4, 5, 1.2, hex('#ffd84f')); break;
      case 'gauge': b.rect(cx - 14, y - 8, 28, 9, M[6]); for (let x = cx - 12; x < cx + 12; x += 3) b.set(x, y - 7, INK); b.ellipse(cx, y - 4, 9, 3, hex('#e6c8a8')); for (let k = 0; k < 5; k++) b.ellipse(cx + 8, y - 6 + k * 1.2, 1.4, 1, hex('#e6c8a8')); break;
      case 'holed': b.ellipse(cx, y - 3, 14, 3.4, hex('#3a3a4a')); b.ellipse(cx + 4, y - 3, 3, 1.6, WD[5]); b.ellipse(cx - 7, y - 3, 2, 1.2, WD[5]); break;
      case 'mismatch': shoe(b, cx - 22, y - 1, '#e8402e', 1); shoe(b, cx + 4, y - 1, '#4f9aff', 1, true); break;
      case 'rubber': ART.box(b, cx - 12, y - 10, 24, 6, 5, R5('#3a3a4a')); for (let x = cx - 10; x < cx + 10; x += 4) b.rect(x, y - 9, 2, 3, hex('#2a2238')); break;
      case 'brush': b.rect(cx - 14, y - 6, 26, 5, WD[5]); for (let x = cx - 13; x < cx + 11; x += 2) b.vline(x, y - 1, y + 1, hex('#2a2238')); b.ellipse(cx + 14, y - 4, 4, 3, WD[4]); break;
      case 'flask': b.poly([[cx - 6, y - 2], [cx + 6, y - 2], [cx + 5, y - 18], [cx - 5, y - 18]], hex('#bfe0f4')); b.poly([[cx - 6, y - 2], [cx + 6, y - 2], [cx + 6, y - 9], [cx - 6, y - 9]], hex('#52a8ff')); b.rect(cx - 2, y - 22, 4, 4, hex('#2c2c3a')); b.set(cx - 4, y - 15, hex('#ffffff')); break;
      case 'pockets': b.rect(cx - 18, y - 14, 36, 14, hex('#2f6f9a')); for (let k = 0; k < 3; k++) { b.rect(cx - 16 + k * 12, y - 12, 9, 9, hex('#3f8ab8')); b.rect(cx - 15 + k * 12, y - 6, 7, 3, hex('#fff6e8')); } break;
      case 'drybag': PX.shadeBlob(b, cx, y - 8, 9, 8, R5('#ffd84f'), { amb: 0.2 }); b.rect(cx - 6, y - 18, 12, 4, hex('#2c2c3a')); b.hline(cx - 6, cx + 5, y - 11, hex('#fff6e8')); break;
      case 'bladder': b.poly([[cx - 12, y - 2], [cx + 10, y - 2], [cx + 8, y - 16], [cx - 10, y - 14]], hex('#a8c8b8')); b.line(cx + 8, y - 12, cx + 18, y - 22, hex('#5a7a6a')); b.rect(cx - 4, y - 14, 6, 3, hex('#5a7a6a')); PX.text3(b, '1993', cx - 9, y - 9, hex('#3a5a4a')); break;
      case 'kscale': ART.box(b, cx - 10, y - 8, 20, 5, 3, R5('#f3ead6')); b.rect(cx - 5, y - 4, 10, 3, hex('#0b0912')); PX.text3(b, '320', cx - 5, y - 4, N.green); b.ellipse(cx, y - 9, 9, 1.5, M[7]); break;
      case 'calendar': b.rect(cx - 10, y - 18, 20, 16, hex('#fff6e8')); b.rect(cx - 10, y - 18, 20, 5, hex('#e8402e')); PX.text3(b, '27', cx - 3, y - 11, INK); b.line(cx - 10, y - 2, cx - 14, y + 1, WD[3]); break;
      case 'stamp': b.rect(cx - 5, y - 20, 10, 10, WD[4]); b.ellipse(cx, y - 21, 6, 3, WD[6]); b.rect(cx - 8, y - 10, 16, 6, M[3]); b.rect(cx + 10, y - 6, 12, 6, hex('#fff6e8')); b.ellipse(cx + 16, y - 3, 3.5, 2, hex('#e8402e')); break;
      case 'rocket': b.poly([[cx - 4, y - 4], [cx + 4, y - 4], [cx + 4, y - 22], [cx, y - 30], [cx - 4, y - 22]], hex('#f3ead6')); b.rect(cx - 4, y - 18, 8, 3, hex('#e8402e')); b.poly([[cx - 4, y - 8], [cx - 8, y - 2], [cx - 4, y - 2]], hex('#e8402e')); b.poly([[cx + 4, y - 8], [cx + 8, y - 2], [cx + 4, y - 2]], hex('#e8402e')); b.ellipse(cx, y - 14, 1.6, 1.6, hex('#52a8ff')); break;
      case 'battery': PX.shadeBlob(b, cx, y - 7, 11, 7, R5('#c0405a'), { amb: 0.2 }); for (let x = cx - 10; x < cx + 10; x += 3) b.vline(x, y - 12, y - 2, R5('#c0405a')[2]); b.rect(cx + 6, y - 6, 8, 6, M[4]); b.rect(cx + 14, y - 4, 2, 2, M[6]); break;
      case 'lamp': b.rect(cx - 10, y - 10, 14, 8, hex('#2c2c3a')); b.ellipse(cx - 3, y - 6, 3, 3, hex('#fff6c8')); b.rect(cx + 4, y - 9, 10, 2, hex('#e8402e')); break;
      case 'bent': b.line(cx - 22, y - 3, cx - 2, y - 5, M[6]); b.line(cx - 2, y - 5, cx + 20, y - 14, M[6]); b.line(cx - 22, y - 2, cx - 2, y - 4, M[3]); b.line(cx - 2, y - 4, cx + 20, y - 13, M[3]); b.rect(cx + 18, y - 16, 5, 4, hex('#e8402e')); break;
      case 'cup': for (let k = 0; k < 4; k++) b.rect(cx - 7 + k, y - 4 - k * 3, 14 - k * 2, 3, R5('#3fa7a0')[2 + (k & 1)]); b.ellipse(cx, y - 16, 4, 1.4, R5('#3fa7a0')[4]); b.rect(cx + 8, y - 6, 8, 5, R5('#ff8f3a')[3]); b.hline(cx + 8, cx + 15, y - 6, R5('#ff8f3a')[5]); break;
      case 'oldsole': b.ellipse(cx, y - 3, 15, 4, R5('#6a4a2a')[3]); for (let k = 0; k < 9; k++) b.set(cx - 12 + k * 3, y - 3 + (k & 1), M[7]); break;
    }
    return fin(b, null, cx, H - 3);
  });

  /* vitrine sur pieds : chaussures et gilet */
  ART.vitrine = () => PX.cached('vitrine', () => {
    const W = 64, H = 60; const b = PX.buf(W, H);
    for (const x of [6, W - 10]) b.rect(x, 44, 4, 14, WD[2]);
    ART.box(b, 2, 6, W - 4, 36, 6, WD);
    b.rect(6, 14, W - 12, 26, hex('#bcd6e2')); b.rect(7, 15, W - 14, 24, hex('#2a2a3a'));
    shoe(b, 10, 36, '#e8402e', 1); shoe(b, 30, 36, '#4f9aff', 1, true);
    b.rect(46, 18, 8, 14, hex('#ff8f3a')); b.rect(47, 20, 2, 6, hex('#52a8ff'));
    b.line(8, 30, 22, 15, hex('#e8f6ff')); b.line(9, 30, 23, 15, hex('#a8c8d8'));
    return fin(b, null, Math.round(W / 2), H - 3);
  });
  /* caisse de matériel à étiquette « TESTÉ » */
  ART.tagCrate = () => PX.cached('tagcrate', () => { const b = PX.buf(44, 40); ART.box(b, 4, 14, 36, 16, 7, WD); shoe(b, 8, 16, '#7cc46a', 0.8); b.rect(24, 8, 10, 7, hex('#ff8f3a')); b.line(24, 2, 30, 14, hex('#c9b08a')); b.poly([[22, 0], [40, 0], [42, 8], [22, 8]], hex('#fff6e8')); PX.text3(b, 'TESTE', 24, 2, hex('#3fa040')); return fin(b, null, 22, 37); });
  /* affiche de règlement encadrée */
  ART.rulePoster = () => PX.cached('rules', () => { const b = PX.buf(44, 64); for (const x of [6, 34]) post(b, x, 36, 61); b.rect(2, 2, 40, 38, WD[2]); b.rect(4, 4, 36, 34, hex('#f6f0e2')); PX.text3(b, 'REGLEMENT', 5, 6, hex('#7a2a20')); for (let k = 0; k < 6; k++) { b.set(7, 14 + k * 4, hex('#7a2a20')); b.hline(9, 34 - (k * 5) % 9, 14 + k * 4, hex('#8a8a9a')); } b.ellipse(34, 34, 4, 3, hex('#e8402e')); return fin(b, null, 22, 61); });
  /* semelle crantée géante plantée debout */
  ART.giantSole = () => PX.cached('gsole', () => { const b = PX.buf(44, 92); b.ellipse(22, 44, 18, 40, (x, y, dx, dy) => rampPick(R5('#3a3a4a'), clamp(0.7 - dx * 0.25 - dy * 0.15), x, y)); for (let y = 10; y < 82; y += 7) for (let x = 8; x < 38; x += 7) if (((x - 22) / 18) ** 2 + ((y - 44) / 40) ** 2 < 0.8) { b.rect(x, y, 4, 4, hex('#22202a')); b.hline(x, x + 3, y, hex('#6a6a7a')); } b.ellipse(22, 44, 18, 40, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.94 ? hex('#e8402e') : undefined); ART.box(b, 8, 82, 28, 4, 4, ST); return fin(b, null, 22, 89); });
  /* étagère de gilets (volumes 5 à 20 L) */
  ART.vestShelf = () => PX.cached('vshelf', () => { const W = 76, H = 70; const b = PX.buf(W, H); ART.box(b, 2, 4, W - 4, 58, 5, WD); b.rect(6, 10, W - 12, 50, WD[1]); const cols = ['#ff8f3a', '#4f9aff', '#7cc46a', '#e8402e', '#ffd84f', '#a66bff']; for (let r = 0; r < 3; r++) { b.rect(6, 25 + r * 16, W - 12, 3, WD[5]); for (let k = 0; k < 4; k++) { const x = 9 + k * 16, y = 13 + r * 16, s = 0.7 + r * 0.15; const C = R5(cols[(k + r * 2) % 6]); b.poly([[x, y + 12], [x + 12, y + 12], [x + 11, y + 12 - 11 * s], [x + 1, y + 12 - 11 * s]], (xx, yy) => rampPick(C, clamp(0.7 - (xx - x) / 12 * 0.4), xx, yy)); PX.text3(b, String([5, 8, 12][r]), x + 2, y + 5, hex('#fff6e8')); } } return fin(b, null, Math.round(W / 2), H - 4); });
  /* carquois en cuir, skis en bois, bâtons croisés, pied en plâtre, banc d'essayage, double lanterne */
  ART.quiver = () => PX.cached('quiver', () => { const b = PX.buf(30, 60); const C = R5('#8a4a2a'); for (const [x, c] of [[10, '#e8402e'], [15, '#4f9aff'], [20, '#ffd84f']]) { b.line(x, 2, x + 1, 30, M[6]); b.rect(x - 1, 2, 3, 5, hex(c)); } b.poly([[6, 20], [24, 20], [22, 56], [8, 56]], (x, y) => rampPick(C, clamp(0.75 - (x - 6) / 18 * 0.4), x, y)); for (let y = 26; y < 54; y += 8) b.hline(7, 23, y, C[1]); b.line(5, 22, 26, 40, hex('#5a3a20')); return fin(b, null, 15, 57); });
  ART.woodSkis = () => PX.cached('wskis', () => { const b = PX.buf(36, 110); for (const [x, s] of [[10, 0], [22, 2]]) { b.rect(x, 12 + s, 6, 94 - s, WD[5]); b.vline(x, 12 + s, 105, WD[7]); b.vline(x + 5, 12 + s, 105, WD[3]); b.poly([[x, 12 + s], [x + 6, 12 + s], [x + 3 + 4, 2 + s]], WD[6]); b.rect(x, 60, 6, 6, hex('#2c2c3a')); } b.line(28, 6, 32, 104, M[5]); b.ellipse(32, 92, 4, 1.5, M[3]); return fin(b, null, 18, 106); });
  ART.crossedPoles = () => PX.cached('xpoles', () => { const b = PX.buf(56, 70); b.line(6, 66, 48, 6, M[6]); b.line(7, 66, 49, 6, M[3]); b.line(50, 66, 8, 6, M[6]); b.line(49, 66, 7, 6, M[3]); for (const [x, y] of [[46, 4], [6, 4]]) { b.rect(x, y, 5, 8, hex('#e8402e')); b.hline(x, x + 4, y, hex('#ff8a7a')); } for (const x of [4, 48]) b.ellipse(x + 2, 64, 4, 1.5, M[4]); b.rect(22, 30, 12, 8, hex('#f1e6cc')); PX.text3(b, 'D+', 24, 32, hex('#3fa040')); return fin(b, null, 28, 66); });
  ART.plasterFoot = () => PX.cached('pfoot', () => { const b = PX.buf(40, 56); ART.box(b, 6, 34, 28, 16, 6, ST); const P = R5('#f3ead6'); b.poly([[12, 32], [18, 8], [24, 8], [24, 22], [32, 28], [32, 34], [12, 34]], (x, y) => rampPick(P, clamp(0.8 - (x - 12) / 20 * 0.4), x, y)); for (let k = 0; k < 4; k++) b.ellipse(30 - k * 0.5, 30 + k * 0.6, 1.4, 1.2, P[3]); b.rect(29, 31, 3, 2, hex('#2a2238')); return fin(b, null, 20, 53); });
  ART.fittingBench = () => PX.cached('fitb', () => { const b = PX.buf(72, 34); ART.box(b, 2, 14, 68, 4, 5, WD); for (const x of [6, 62]) post(b, x, 22, 31); for (const [x, c] of [[8, '#e8402e'], [30, '#3fa7a0']]) { ART.box(b, x, 6, 18, 6, 4, R5(c)); b.hline(x, x + 17, 8, hex('#fff6e8')); } b.rect(52, 8, 12, 8, M[6]); for (let k = 0; k < 4; k++) b.set(54 + k * 3, 9, INK); shoe(b, 49, 22, '#ffd84f', 0.7); return fin(b, null, 36, 31); });
  ART.yarnBall = () => PX.cached('yarn', () => { const b = PX.buf(40, 30); const C = R5('#c9a060'); b.poly([[4, 14], [36, 14], [32, 28], [8, 28]], (x, y) => (((x + y) >> 1) & 1) ? C[3] : C[4]); for (const [x, y, c] of [[12, 12, '#f3ead6'], [21, 10, '#e8c8a0'], [29, 12, '#d8d0c0']]) { PX.shadeBlob(b, x, y, 6, 5, R5(c), { amb: 0.25 }); for (let k = -4; k < 5; k += 2) b.line(x - 4, y + k * 0.4, x + 4, y - 2 + k * 0.6, R5(c)[2]); } b.line(29, 14, 38, 26, hex('#f3ead6')); b.line(36, 4, 30, 14, M[6]); b.line(38, 5, 28, 12, M[6]); return fin(b, null, 20, 28); });
  ART.doubleLantern = () => PX.cached('dlant', () => { const b = PX.buf(46, 70), g = PX.buf(46, 70); post(b, 21, 6, 67, IRON, 4); b.rect(4, 8, 38, 3, IRON[2]); scroll(b, 12, 16, 5, 1); scroll(b, 34, 16, 5, -1); for (const x of [6, 34]) { b.vline(x + 3, 11, 16, IRON[3]); b.rect(x, 16, 7, 10, IRON[1]); b.rect(x + 1, 17, 5, 8, hex('#ffd890')); g.rect(x + 1, 17, 5, 8, hex('#ffcf7a')); b.hline(x - 1, x + 7, 16, IRON[3]); } return fin(b, g, 23, 67); });
})();
