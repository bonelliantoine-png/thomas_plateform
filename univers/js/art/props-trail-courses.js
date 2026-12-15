/* Kit Trail · Terres des Dossards : colonne d'affiches, guichet d'inscription, podium, trophée, tableau des indices,
   urne du tirage, mollet sculpté, horloge de barrière, lits de camp, souche-ours, bassine, panneau de col,
   dossard encadré, filtre à eau, tente repliée, chaussons de refuge, sac rapiécé, tables chargées (dossiers,
   épingles, oranges, registres, tampons…), panneaux peints, poteaux de rubalise, ligne de départ. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stoneW, INK = PX.INK, N = PX.NEON;
  const R5 = h => PX.rampFrom(h, 6); const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const PAPER = R5('#e8dcb8'), GOLD = R5('#e6b84a'), RED = R5('#d8443a');
  const BIBC = ['#e8402e', '#2f6fd8', '#ffd84f', '#3fa76a', '#ff8f3a', '#a66bff'];
  function fin(b, g, ax, ay, extra) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {}); }
  const post = (b, x, y0, y1, r = WD) => { b.rect(x, y0, 3, y1 - y0 + 1, r[3]); b.vline(x, y0, y1, r[5]); b.vline(x + 2, y0, y1, r[1]); };
  const frameBoard = (b, x, y, w, h, fill) => { b.rect(x, y, w, h, WD[2]); b.hline(x, x + w - 1, y, WD[5]); b.rect(x + 2, y + 2, w - 4, h - 4, fill); };
  const bib = (b, x, y, n, c) => { b.rect(x, y, 9, 7, hex('#f3ead6')); b.hline(x, x + 8, y, hex(c)); PX.text3(b, String(n).slice(0, 2), x + 1, y + 2, hex('#2a2238')); };
  const poster = (b, x, y, w, h, seed) => { const r = PX.rng(seed); const C = R5(BIBC[seed % 6]); b.rect(x, y, w, h, C[4]); b.poly([[x + 1, y + h - 3], [x + w * 0.35, y + h * 0.35], [x + w * 0.55, y + h * 0.6], [x + w * 0.75, y + h * 0.25], [x + w - 1, y + h - 3]], C[1]); b.poly([[x + w * 0.7, y + h * 0.33], [x + w * 0.75, y + h * 0.25], [x + w * 0.8, y + h * 0.33]], hex('#f3ead6')); b.rect(x + 1, y + 1, w - 2, 3, hex('#f3ead6')); b.hline(x + 2, x + 2 + Math.floor(r() * (w - 5)), y + 2, C[1]); b.rect(x + 1, y + h - 3, w - 2, 2, hex('#2a2238')); };

  /* ---------- table chargée ---------- */
  ART.crsTable = (kind = 'folder') => PX.cached('crstable:' + kind, () => {
    const b = PX.buf(48, 40);
    for (const x of [7, 38]) post(b, x, 28, 37);
    ART.box(b, 4, 16, 40, 4, 10, WD, { tex: (i, j) => (hash2(i >> 3, j, 9) - 0.5) * 0.12 });
    if (kind === 'folder') {
      for (let k = 0; k < 4; k++) { const c = R5(['#2f6fd8', '#e8402e', '#3fa76a', '#e6c040'][k]); b.rect(8 + k * 2, 18 - k * 2, 16, 6, c[3]); b.hline(8 + k * 2, 23 + k * 2, 18 - k * 2, c[5]); }
      b.rect(28, 14, 12, 9, hex('#f3ead6')); for (let y = 16; y < 22; y += 2) b.hline(30, 38, y, hex('#8a8a9a')); b.line(36, 12, 42, 18, hex('#2a2238'));
    } else if (kind === 'pins') {
      b.rect(8, 17, 14, 7, hex('#c9b08a')); b.hline(8, 21, 17, hex('#e8d8b0'));
      for (let k = 0; k < 14; k++) { const x = 10 + (k * 5) % 12, y = 18 + ((k * 3) % 5); b.set(x, y, M[7]); b.set(x + 1, y, M[5]); }
      for (let k = 0; k < 3; k++) bib(b, 25 + k * 3, 12 + k * 2, 100 + k * 7, BIBC[k]);
    } else if (kind === 'oranges') {
      for (let k = 0; k < 9; k++) { const x = 9 + (k % 5) * 6 + (k > 4 ? 3 : 0), y = 20 - (k > 4 ? 4 : 0); b.ellipse(x, y, 3, 2.4, (xx, yy, dx, dy) => dx + dy < -0.5 ? hex('#ffd08a') : hex(dx > 0.3 ? '#d86a1a' : '#ff9a3a')); b.set(x, y - 1, hex('#fff0c0')); }
      b.rect(36, 12, 6, 10, hex('#52a8ff')); b.rect(37, 10, 4, 2, M[5]);
    } else if (kind === 'ledger') {
      b.poly([[8, 22], [24, 19], [24, 11], [8, 14]], hex('#f3ead6')); b.poly([[24, 19], [40, 22], [40, 14], [24, 11]], PAPER[5]);
      for (let k = 0; k < 5; k++) { b.line(10, 15 + k * 1.4, 22, 12.4 + k * 1.4, hex('#7a6a8a')); b.line(26, 12.4 + k * 1.4, 38, 15 + k * 1.4, hex('#7a6a8a')); }
      b.poly([[7, 23], [24, 20], [41, 23], [41, 25], [24, 22], [7, 25]], hex('#5a2a2a')); b.rect(4, 12, 3, 8, hex('#2a2238'));
    } else if (kind === 'stamp') {
      b.rect(10, 18, 12, 5, hex('#2f2f3a')); b.rect(11, 19, 10, 3, hex('#b0303a'));
      b.rect(27, 14, 8, 7, WD[5]); b.ellipse(31, 11, 4, 3, WD[6]); b.rect(26, 21, 10, 2, M[3]);
      for (const [x, y] of [[13, 13], [19, 12], [36, 19]]) { b.ellipse(x, y, 2.5, 1.5, (xx, yy, dx, dy) => Math.hypot(dx, dy) > 0.6 ? hex('#c0303a') : undefined); }
    } else if (kind === 'labels') {
      for (let k = 0; k < 5; k++) { const c = BIBC[k]; b.rect(7 + k * 7, 15 + (k & 1), 6, 8, hex('#f3ead6')); b.rect(7 + k * 7, 15 + (k & 1), 6, 2, hex(c)); PX.text3(b, ['XS', 'S', 'M', 'L', 'XL'][k][0], 8 + k * 7, 18 + (k & 1), hex('#2a2238')); }
    } else if (kind === 'carnet') {
      b.rect(10, 15, 16, 9, hex('#8a4a2a')); b.rect(12, 16, 12, 7, hex('#f3ead6'));
      for (let k = 0; k < 4; k++) b.ellipse(14 + k * 3, 19 + (k & 1), 1.5, 1.5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.5 ? hex(['#c0303a', '#2f6fd8', '#3fa76a', '#a66bff'][k]) : undefined);
      b.line(30, 22, 38, 14, hex('#2a2238')); b.rect(32, 18, 8, 5, hex('#3f7a55'));
    } else if (kind === 'watch') {
      b.ellipse(24, 17, 7, 6, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.78 ? GOLD[4] : hex('#f3ead6')); b.line(24, 17, 24, 13, INK); b.line(24, 17, 27, 18, INK);
      b.rect(23, 9, 3, 3, GOLD[5]); for (let x = 27; x < 40; x++) b.set(x, 12 + Math.round(Math.sin(x / 2)), GOLD[3]);
    } else if (kind === 'pages') {
      for (let k = 0; k < 5; k++) { const x = 8 + k * 6, y = 16 + (k * 7) % 5; b.poly([[x, y], [x + 8, y - 1], [x + 9, y + 6], [x + 1, y + 7]], hex(k % 2 ? '#f3ead6' : '#e8dcc0')); b.hline(x + 2, x + 6, y + 2, hex('#8a8a9a')); b.hline(x + 2, x + 5, y + 4, hex('#8a8a9a')); }
    } else if (kind === 'medals') {
      for (let k = 0; k < 5; k++) { const x = 10 + k * 7; b.line(x, 10, x + 2, 18, hex(BIBC[k])); b.line(x + 4, 10, x + 2, 18, hex(BIBC[k])); b.ellipse(x + 2, 20, 3, 3, (xx, yy, dx, dy) => rampPick(GOLD, clamp(0.8 - dx * 0.3 - dy * 0.3), xx, yy)); }
    }
    return fin(b, null, 24, 37);
  });

  /* ---------- panneau peint ---------- */
  ART.crsPanel = (kind = 'sections') => PX.cached('crspanel:' + kind, () => {
    const b = PX.buf(46, 52);
    for (const x of [7, 36]) post(b, x, 20, 49);
    const T3 = (s, y, c) => PX.text3(b, s, 23 - Math.round((s.length * 4 - 1) / 2), y, hex(c));
    if (kind === 'sections') {
      frameBoard(b, 2, 4, 42, 26, PAPER[5]);
      const pts = [[6, 24], [12, 14], [17, 20], [23, 9], [29, 18], [35, 12], [40, 24]];
      for (let k = 0; k + 1 < pts.length; k++) b.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], hex('#c0303a'));
      for (const [x, y] of pts.slice(1, -1)) { b.rect(x - 1, y - 1, 3, 3, hex('#2f6fd8')); }
      T3('KM 0  15  32  50', 25, '#3a2a20');
    } else if (kind === 'poster') {
      b.rect(2, 2, 42, 30, WD[2]); poster(b, 4, 4, 38, 26, 3); PX.text3(b, 'TRAIL', 13, 6, hex('#2a2238'));
    } else if (kind === 'crest') {
      b.rect(5, 4, 36, 28, WD[2]);
      b.poly([[10, 7], [36, 7], [36, 20], [23, 29], [10, 20]], hex('#2f4f8a')); b.poly([[12, 22], [17, 13], [21, 18], [23, 11], [26, 17], [29, 13], [34, 22]], hex('#f3ead6'));
      b.hline(10, 36, 7, GOLD[5]); T3('ITRA', 8, '#ffd84f');
    } else if (kind === 'reglement') {
      frameBoard(b, 2, 4, 42, 26, hex('#f3ead6'));
      T3('REGLEMENT', 7, '#c0303a'); for (let k = 0; k < 5; k++) b.hline(7, 39 - (k * 7) % 12, 14 + k * 3, hex('#8a8a9a'));
    } else if (kind === 'gr') {
      frameBoard(b, 2, 4, 42, 26, hex('#f3ead6'));
      b.rect(8, 10, 30, 4, hex('#f3ead6')); b.rect(8, 10, 30, 3, hex('#f3ead6')); b.rect(8, 11, 30, 3, hex('#e8402e')); b.rect(8, 8, 30, 3, hex('#f3ead6'));
      PX.text(b, 'GR', 17, 16, hex('#2a2238')); T3('5 JOURS', 24, '#3a2a20');
    }
    return fin(b, null, 23, 49);
  });

  /* ---------- place des inscriptions ---------- */
  ART.posterColumn = () => PX.cached('pcol', () => {
    const b = PX.buf(64, 132);
    ART.box(b, 10, 116, 44, 8, 6, ST);
    for (let y = 26; y < 118; y++) for (let x = 14; x < 50; x++) { const u = (x - 14) / 36; b.set(x, y, rampPick(R5('#3a6a4a'), clamp(0.75 - Math.abs(u - 0.35) * 0.9), x, y)); }
    for (let k = 0; k < 6; k++) poster(b, 16 + (k % 3) * 11, 32 + Math.floor(k / 3) * 26 + (k % 2) * 4, 10, 20, k + 2);
    for (let k = 0; k < 3; k++) poster(b, 16 + k * 11, 86 + (k % 2) * 3, 10, 22, k + 9);
    b.ellipse(32, 26, 22, 6, (x, y, dx, dy) => rampPick(R5('#3a6a4a'), clamp(0.85 - dy * 0.3), x, y));
    b.poly([[12, 26], [32, 6], [52, 26]], (x, y) => rampPick(R5('#3a6a4a'), clamp(0.8 - (x - 12) / 40 * 0.5), x, y));
    b.vline(32, 0, 7, M[4]); b.poly([[33, 0], [42, 2], [33, 5]], hex('#e8402e'));
    b.hline(12, 52, 26, GOLD[5]);
    return fin(b, null, 32, 122);
  });
  ART.regBooth = () => PX.cached('regbooth', () => {
    const b = PX.buf(76, 74), g = PX.buf(76, 74);
    ART.box(b, 4, 30, 68, 34, 8, R5('#c94a3a'));
    b.rect(10, 40, 56, 16, hex('#2a2238')); g.rect(12, 42, 52, 12, hex('#ffcf7a')); b.rect(12, 42, 52, 12, hex('#5a4a3a'));
    b.rect(8, 56, 60, 4, WD[5]); b.hline(8, 67, 56, WD[6]);
    for (let k = 0; k < 3; k++) bib(b, 16 + k * 16, 45, 1 + k * 31, BIBC[k]);
    b.poly([[0, 30], [76, 30], [70, 18], [6, 18]], (x, y) => ((x >> 3) & 1) ? hex('#f3ead6') : hex('#e8402e'));
    b.rect(12, 6, 52, 12, hex('#f3ead6')); PX.text3(b, 'INSCRIPTIONS', 15, 9, hex('#c0303a')); b.vline(14, 2, 6, M[3]); b.vline(61, 2, 6, M[3]);
    return fin(b, g, 38, 70);
  });
  ART.scrollStand = () => PX.cached('scroll', () => {
    const b = PX.buf(34, 60);
    post(b, 15, 30, 57); ART.box(b, 8, 54, 18, 2, 3, ST);
    b.rect(5, 6, 24, 26, PAPER[5]); for (let y = 10; y < 30; y += 3) b.hline(8, 26 - (y % 4), y, hex('#7a6a5a'));
    b.ellipse(17, 5, 14, 3, PAPER[3]); b.ellipse(17, 33, 14, 3, PAPER[3]); b.rect(3, 4, 2, 3, WD[4]); b.rect(29, 4, 2, 3, WD[4]); b.ellipse(22, 27, 3, 3, hex('#c0303a'));
    return fin(b, null, 17, 57);
  });
  ART.trophy = () => PX.cached('trophy', () => {
    const b = PX.buf(34, 64);
    ART.box(b, 6, 40, 22, 18, 4, ST); PX.text3(b, '1925', 9, 48, ST[1]);
    b.rect(13, 32, 8, 8, GOLD[2]); b.rect(15, 26, 4, 6, GOLD[3]);
    b.ellipse(17, 14, 10, 12, (x, y, dx, dy) => dy < -0.3 ? undefined : rampPick(GOLD, clamp(0.85 - dx * 0.4 - dy * 0.1), x, y)); b.ellipse(17, 9, 10, 2.5, GOLD[1]);
    for (const s of [-1, 1]) b.ellipse(17 + s * 11, 14, 3, 5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.6 ? GOLD[4] : undefined);
    return fin(b, null, 17, 61);
  });
  /* ---------- village du premier dossard ---------- */
  ART.podium = () => PX.cached('podium', () => {
    const b = PX.buf(96, 52);
    for (const [x, h, n] of [[4, 14, '2'], [34, 24, '1'], [64, 9, '3']]) { ART.box(b, x, 44 - h - 8, 28, h + 2, 8, WD); PX.text(b, n, x + 12, 44 - h + 2, hex('#f3ead6')); }
    b.rect(2, 44, 92, 6, R5('#c0303a')[2]); b.hline(2, 93, 44, R5('#c0303a')[4]);
    b.vline(48, 2, 10, M[4]); b.rect(49, 2, 14, 6, hex('#2f6fd8'));
    return fin(b, null, 48, 49);
  });
  ART.woodCross = () => PX.cached('wcross', () => { const b = PX.buf(30, 52); post(b, 13, 6, 49); b.rect(4, 14, 22, 4, WD[4]); b.hline(4, 25, 14, WD[6]); b.rect(10, 12, 10, 8, hex('#c0303a')); b.rect(14, 10, 2, 12, hex('#f3ead6')); b.rect(11, 15, 8, 2, hex('#f3ead6')); return fin(b, null, 14, 49); });
  ART.tapePost = (roll = true) => PX.cached('tpost2:' + roll, () => {
    const b = PX.buf(20, 40);
    b.rect(8, 6, 3, 32, hex('#e8e0d0')); b.vline(8, 6, 37, hex('#fff6e8')); for (let y = 8; y < 36; y += 8) b.rect(8, y, 3, 4, hex('#e8402e'));
    if (roll) { b.ellipse(15, 30, 4, 4, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.35 ? M[3] : ((x + y) & 2 ? hex('#e8402e') : hex('#f3ead6'))); }
    for (let k = 0; k < 8; k++) b.set(11 + k, 8 + Math.round(Math.sin(k) * 1.5), k & 1 ? hex('#e8402e') : hex('#f3ead6'));
    return fin(b, null, 9, 37);
  });
  ART.startLine = (w = 160) => PX.cached('sline:' + w, () => {
    const b = PX.buf(w, 14);
    for (let x = 0; x < w; x++) for (let y = 3; y < 11; y++) b.set(x, y, ((x >> 2) + (y >> 2)) & 1 ? PX.rgb(240, 236, 226, 230) : PX.rgb(40, 34, 56, 200));
    return b.canvas();
  });
  /* ---------- bureau des cotes ---------- */
  ART.scoreBoard = () => PX.cached('scoreb', () => {
    const b = PX.buf(120, 96), g = PX.buf(120, 96);
    for (const x of [10, 104]) { b.rect(x, 50, 6, 44, WD[3]); b.vline(x, 50, 93, WD[5]); }
    ART.box(b, 2, 6, 116, 50, 6, WD);
    b.rect(6, 12, 108, 44, hex('#1f2a26'));
    PX.text3(b, 'INDICE  COTE  PTS', 10, 15, hex('#ffd84f'));
    const rows = [['812', '4'], ['764', '4'], ['701', '3'], ['655', '3'], ['598', '2'], ['540', '2']];
    rows.forEach((r, i) => { const y = 23 + i * 5; PX.text3(b, r[0], 14, y, hex('#f3ead6')); PX.text3(b, r[1], 50, y, hex('#f3ead6')); for (let k = 0; k < +r[1]; k++) b.rect(70 + k * 6, y + 1, 4, 3, hex('#52f2ff')); b.rect(96, y + 1, 12, 3, hex(BIBC[i])); });
    g.rect(10, 15, 60, 5, hex('#ffd84f'));
    b.rect(40, 0, 40, 8, hex('#c0303a')); PX.text3(b, 'COTES', 50, 2, hex('#f3ead6'));
    return fin(b, g, 60, 93);
  });
  ART.urn = () => PX.cached('urn', () => {
    const b = PX.buf(34, 50);
    ART.box(b, 4, 36, 26, 10, 4, WD);
    b.ellipse(17, 22, 13, 13, (x, y, dx, dy) => dx * dx + dy * dy > 0.8 ? rampPick(GOLD, clamp(0.8 - dx * 0.4), x, y) : (dx + dy < -0.4 ? hex('#e8f6ff') : PX.rgb(160, 200, 220, 140)));
    for (let k = 0; k < 9; k++) b.ellipse(11 + (k * 5) % 13, 26 + (k * 3) % 6, 2, 2, hex(BIBC[k % 6]));
    b.rect(14, 8, 6, 2, GOLD[2]); b.line(30, 22, 33, 16, GOLD[3]);
    return fin(b, null, 17, 47);
  });
  ART.horseshoe = () => PX.cached('hshoe', () => { const b = PX.buf(20, 46); post(b, 8, 4, 43); b.ellipse(10, 14, 6, 6, (x, y, dx, dy) => (Math.hypot(dx, dy) > 0.55 && dy > -0.6) ? rampPick(M, clamp(0.8 - dx * 0.3), x, y) : undefined); b.set(7, 17, INK); b.set(13, 17, INK); return fin(b, null, 9, 43); });
  /* ---------- route des ravitos ---------- */
  ART.calfStatue = () => PX.cached('calf', () => {
    const b = PX.buf(40, 80);
    ART.box(b, 6, 56, 28, 16, 6, ST);
    const SK = R5('#c9a27a');
    b.poly([[14, 6], [24, 6], [27, 24], [25, 44], [27, 50], [16, 52], [16, 44], [12, 24]], (x, y) => rampPick(SK, clamp(0.8 - (x - 12) / 16 * 0.6 + (y > 18 && y < 34 ? 0.1 : 0)), x, y));
    b.poly([[16, 50], [30, 50], [32, 56], [14, 56]], hex('#e8402e')); b.hline(15, 31, 53, hex('#f3ead6'));
    b.rect(15, 6, 10, 5, hex('#2a2238'));
    return fin(b, null, 20, 72);
  });
  /* ---------- camp de nuit ---------- */
  ART.barrierGate = () => PX.cached('barrier', () => {
    const b = PX.buf(100, 40);
    ART.box(b, 2, 18, 10, 18, 4, R5('#2c2c3a')); b.rect(4, 24, 6, 4, hex('#ffd84f'));
    for (let x = 12; x < 96; x++) { const c = ((x - 12) >> 3) & 1 ? hex('#f3ead6') : hex('#e8402e'); b.set(x, 20, c); b.set(x, 21, c); b.set(x, 22, c); }
    b.rect(92, 18, 4, 18, M[4]);
    return fin(b, null, 50, 37);
  });
  ART.musette = () => PX.cached('musette', () => {
    const b = PX.buf(56, 46);
    for (const x of [4, 50]) post(b, x, 4, 43); b.rect(4, 6, 49, 3, WD[5]);
    for (let k = 0; k < 4; k++) { const x = 9 + k * 11, c = R5(BIBC[k + 1]); b.line(x + 4, 9, x + 1, 16, c[2]); b.line(x + 4, 9, x + 7, 16, c[2]); b.rect(x, 16, 9, 11, c[3]); b.hline(x, x + 8, 16, c[5]); b.rect(x + 2, 20, 5, 4, hex('#f3ead6')); PX.text3(b, String(k + 1), x + 3, 20, c[1]); }
    return fin(b, null, 28, 43);
  });
  ART.headlampHook = () => PX.cached('hlhook', () => {
    const b = PX.buf(22, 56), g = PX.buf(22, 56);
    post(b, 9, 6, 53); b.hline(9, 17, 10, M[4]);
    b.ellipse(16, 18, 4, 5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.65 ? hex('#2a2238') : undefined);
    b.rect(13, 21, 6, 4, hex('#ff8f3a')); b.rect(14, 22, 3, 2, hex('#fff6c8')); g.rect(14, 22, 3, 2, hex('#fff6c8'));
    return fin(b, g, 10, 53);
  });
  ART.campBed = (col = '#3f7a55') => PX.cached('cbed:' + col, () => {
    const b = PX.buf(56, 24); const C = R5(col);
    for (const x of [6, 26, 48]) { b.line(x, 12, x - 3, 21, M[3]); b.line(x, 12, x + 3, 21, M[3]); }
    b.rect(2, 8, 52, 6, C[3]); b.hline(2, 53, 8, C[5]); b.hline(2, 53, 13, C[1]);
    b.rect(4, 4, 10, 5, hex('#f3ead6')); b.rect(20, 6, 30, 4, R5('#c9a06a')[3]);
    return fin(b, null, 28, 21);
  });
  ART.bearStump = () => PX.cached('bearstump', () => {
    const b = PX.buf(46, 50); const BR = RAMPS.wood;
    b.ellipse(23, 30, 16, 16, (x, y, dx, dy) => dy > 0.9 ? undefined : rampPick(BR, clamp(0.62 - dx * 0.3 - dy * 0.25 + (hash2(x >> 1, y >> 2, 5) - 0.5) * 0.2), x, y));
    b.rect(8, 36, 30, 12, BR[3]); for (let x = 8; x < 38; x += 4) b.vline(x, 36, 47, BR[2]);
    b.ellipse(13, 15, 4, 4, BR[4]); b.ellipse(33, 15, 4, 4, BR[4]); b.ellipse(23, 26, 5, 3.5, BR[5]); b.set(23, 25, INK); b.set(18, 20, INK); b.set(28, 20, INK);
    for (let k = 0; k < 5; k++) b.set(10 + k * 6, 46 - (k & 1), RAMPS.grass[5]);
    return fin(b, null, 23, 47);
  });
  ART.basin = () => PX.cached('basin', () => [0, 1].map(f => {
    const b = PX.buf(40, 26);
    b.ellipse(20, 14, 17, 7, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.8 ? M[6] : rampPick(RAMPS.water, clamp(0.75 - dy * 0.2), x, y));
    b.rect(4, 14, 32, 6, M[4]); b.hline(4, 35, 19, M[2]);
    b.rect(12 + f, 2 + f, 2, 3, PX.rgb(240, 240, 240, 140)); b.rect(24 - f, 1, 2, 4, PX.rgb(240, 240, 240, 120));
    return fin(b, null, 20, 22).cv;
  }));
  /* ---------- haute route ---------- */
  ART.colSign = (txt = 'COL 2763') => PX.cached('colsign:' + txt, () => {
    const b = PX.buf(76, 92);
    for (const x of [10, 62]) post(b, x, 30, 89, M);
    b.rect(4, 8, 68, 30, M[2]); b.rect(6, 10, 64, 26, hex('#f3ead6'));
    PX.text(b, txt.split(' ')[0], 38 - PX.textWidth(txt.split(' ')[0]) / 2, 12, hex('#2a2238')); PX.text(b, (txt.split(' ')[1] || '') + 'M', 38 - PX.textWidth((txt.split(' ')[1] || '') + 'M') / 2, 23, hex('#c0303a'));
    b.poly([[8, 8], [38, 0], [68, 8]], hex('#e8402e'));
    for (let y = 40; y < 88; y += 8) { b.rect(10, y, 3, 4, hex('#e8402e')); b.rect(62, y, 3, 4, hex('#e8402e')); }
    return fin(b, null, 38, 89);
  });
  ART.framedBib = () => PX.cached('fbib', () => { const b = PX.buf(36, 52); post(b, 16, 26, 49); b.rect(2, 2, 32, 26, WD[2]); b.rect(4, 4, 28, 22, hex('#f3ead6')); b.rect(4, 4, 28, 5, hex('#2f6fd8')); PX.text(b, '2003', 6, 12, hex('#2a2238')); for (const [x, y] of [[5, 5], [29, 5], [5, 22], [29, 22]]) b.set(x, y, M[6]); return fin(b, null, 17, 49); });
  /* ---------- chemin des refuges ---------- */
  ART.waterFilter = () => PX.cached('wfilter', () => {
    const b = PX.buf(30, 50);
    ART.box(b, 4, 36, 22, 10, 3, ST);
    b.rect(9, 8, 12, 26, hex('#52a8ff')); b.rect(10, 9, 10, 24, PX.rgb(150, 210, 240, 200)); b.rect(8, 4, 14, 5, M[5]); b.rect(9, 34, 12, 3, M[4]);
    b.vline(15, 37, 40, M[3]); b.set(15, 42, hex('#9fd8ff'));
    return fin(b, null, 15, 47);
  });
  ART.packedTent = () => PX.cached('ptent', () => {
    const b = PX.buf(40, 20); const C = R5('#e8a040');
    b.ellipse(20, 11, 16, 6, (x, y, dx, dy) => rampPick(C, clamp(0.75 - dy * 0.4), x, y)); for (const x of [10, 20, 30]) b.vline(x, 6, 16, hex('#2a2238'));
    b.line(4, 15, 36, 6, M[5]);
    return fin(b, null, 20, 17);
  });
  ART.slippers = () => PX.cached('slippers', () => {
    const b = PX.buf(48, 34);
    ART.box(b, 2, 8, 44, 18, 4, WD); b.hline(4, 43, 18, WD[2]);
    for (let k = 0; k < 4; k++) for (const row of [0, 1]) { const x = 6 + k * 10, y = 10 + row * 10; const c = ['#c0303a', '#2f6fd8', '#3fa76a', '#e6a040'][(k + row) % 4]; b.ellipse(x + 2, y + 3, 3, 2, hex(c)); b.ellipse(x + 6, y + 3, 3, 2, R5(c)[2]); }
    return fin(b, null, 24, 31);
  });
  ART.patchedPack = (col = '#3f6a8a') => PX.cached('ppack:' + col, () => {
    const b = PX.buf(30, 36); const C = R5(col);
    b.ellipse(15, 20, 11, 13, (x, y, dx, dy) => rampPick(C, clamp(0.72 - dx * 0.3 - dy * 0.2), x, y));
    b.rect(8, 22, 14, 6, C[4]); b.rect(9, 10, 5, 5, hex('#c0303a')); b.rect(18, 26, 5, 4, hex('#e6a040')); for (let k = 0; k < 4; k++) b.set(9 + k, 15, hex('#f3ead6'));
    b.ellipse(15, 7, 8, 3, C[2]); b.rect(3, 26, 4, 8, hex('#8a8a9a'));
    return fin(b, null, 15, 33);
  });
})();
