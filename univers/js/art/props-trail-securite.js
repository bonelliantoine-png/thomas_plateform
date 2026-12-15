/* Kit Trail · Crêtes de la Prudence : cloche de refuge, table d'orientation monumentale, mât de relais,
   grande manche à air, abri du brancard, hélicoptère, sérac, statue de bronze, abri météo, girouette,
   cadran solaire, paratonnerre, arbre fendu, nappe de brume, balise de course d'orientation, satellite de bois,
   tables chargées d'objets (cartes, règles, trousses…), panneaux peints, marmottes. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stoneW, INK = PX.INK, N = PX.NEON;
  const R5 = h => PX.rampFrom(h, 6); const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const BRZ = R5('#c8863a'), PAPER = R5('#e8dcb8'), RED = R5('#d8443a'), SNOWR = ['#5a6a9a', '#7a8cb8', '#9cadd0', '#bccbe2', '#d8e2ee', '#eef2f6', '#fbfbf8'].map(hex);
  function fin(b, g, ax, ay, extra) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {}); }
  const post = (b, x, y0, y1, r = WD) => { b.rect(x, y0, 3, y1 - y0 + 1, r[3]); b.vline(x, y0, y1, r[5]); b.vline(x + 2, y0, y1, r[1]); };
  const frameBoard = (b, x, y, w, h, fill) => { b.rect(x, y, w, h, WD[2]); b.hline(x, x + w - 1, y, WD[5]); b.rect(x + 2, y + 2, w - 4, h - 4, fill); };

  /* ---------- table de bois chargée d'un objet ---------- */
  ART.secTable = (kind = 'map') => PX.cached('sectable:' + kind, () => {
    const b = PX.buf(48, 40);
    for (const x of [7, 38]) post(b, x, 28, 37);
    ART.box(b, 4, 16, 40, 4, 10, WD, { tex: (i, j) => (hash2(i >> 3, j, 7) - 0.5) * 0.12 });
    const P = (x, y, w, h, c) => b.rect(x, y, w, h, c);
    if (kind === 'map' || kind === 'folded') {
      const w = kind === 'map' ? 34 : 18, x0 = kind === 'map' ? 7 : 9;
      for (let y = 17; y < 25; y++) for (let x = x0; x < x0 + w; x++) b.set(x, y, rampPick(PAPER, 0.7 - (kind === 'folded' && ((x - x0) >> 2) & 1 ? 0.25 : 0), x, y));
      for (let k = 0; k < 4; k++) b.ellipse(x0 + w * 0.45, 21, 3 + k * 3, 1.5 + k * 1.1, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.86 ? hex(k % 2 ? '#9a6a3a' : '#6a8a4a') : undefined);
      for (let x = x0 + 2; x < x0 + w - 2; x += 3) b.set(x, 19 + Math.round(Math.sin(x / 3) * 2), hex('#d8443a'));
      if (kind === 'map') { b.rect(x0 - 2, 16, 3, 10, PAPER[4]); b.rect(x0 + w - 1, 16, 3, 10, PAPER[4]); b.set(x0 + 4, 18, hex('#4f7fe0')); b.ellipse(36, 13, 3, 3, M[5]); }
      else { b.ellipse(34, 20, 5, 3, BRZ[4]); b.ellipse(34, 20, 3.5, 2, hex('#f3ead6')); b.line(32, 21, 36, 19, hex('#d8443a')); }
    } else if (kind === 'ruler') {
      P(5, 19, 38, 4, hex('#e6c06a')); b.hline(5, 42, 19, hex('#fff1b0')); b.hline(5, 42, 22, hex('#a6802a'));
      for (let x = 6; x < 42; x += 2) b.vline(x, 19, x % 10 === 6 ? 21 : 20, INK);
      PX.text3(b, '1:25', 8, 11, hex('#2a1d1f')); b.ellipse(33, 15, 4, 2, PAPER[5]);
    } else if (kind === 'protractor') {
      b.ellipse(24, 24, 15, 10, (x, y, dx, dy) => dy > 0 ? undefined : (Math.hypot(dx, dy) > 0.62 ? rampPick(BRZ, clamp(0.75 - dx * 0.3), x, y) : 0));
      for (let k = 0; k <= 9; k++) { const a = Math.PI + k / 9 * Math.PI; b.set(24 + Math.cos(a) * 13, 24 + Math.sin(a) * 8.5, INK); }
      b.line(24, 24, 32, 17, hex('#d8443a')); P(10, 23, 30, 2, BRZ[2]);
    } else if (kind === 'tracing') {
      for (let y = 17; y < 25; y++) for (let x = 9; x < 37; x++) b.set(x, y, PX.rgb(220, 236, 246, 200));
      for (let x = 11; x < 35; x++) b.set(x, 21 + Math.round(Math.sin(x / 4) * 2), hex('#5a6a9a'));
      b.line(26, 15, 40, 23, hex('#e6c040')); b.line(26, 16, 40, 24, hex('#c09020')); b.set(41, 24, hex('#3a2a20')); b.set(25, 15, hex('#ff8fb0'));
    } else if (kind === 'relief') {
      PX.shadeBlob(b, 16, 18, 10, 7, RAMPS.grass, { amb: 0.15 }); PX.shadeBlob(b, 30, 16, 11, 9, ST, { amb: 0.15 });
      b.ellipse(30, 10, 4, 2.5, hex('#f3f3ee')); b.ellipse(16, 14, 2.5, 1.5, hex('#e8e8e0')); b.line(8, 24, 40, 22, hex('#52a8ff'));
    } else if (kind === 'kit') {
      ART.box(b, 12, 8, 24, 8, 4, RED); P(22, 13, 4, 8, hex('#fff6e8')); P(19, 16, 10, 2, hex('#fff6e8')); b.hline(20, 28, 8, M[5]);
      b.ellipse(38, 19, 3, 2, hex('#e8dcc0')); b.ellipse(8, 20, 3, 2, hex('#52a8ff'));
    } else if (kind === 'bandage') {
      for (const [x, c] of [[12, '#d8c8a8'], [20, '#4f7fe0'], [28, '#e8dcc0']]) { b.ellipse(x, 18, 4, 3, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.35 ? R5(c)[1] : rampPick(R5(c), clamp(0.7 - dy * 0.3), xx, yy)); }
      b.line(33, 20, 40, 16, M[6]); b.line(33, 18, 40, 22, M[6]); b.ellipse(33, 19, 1.5, 1.5, hex('#d8443a'));
    } else if (kind === 'mat') {
      b.ellipse(14, 17, 6, 6, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.3 ? hex('#7a5a20') : (Math.round(Math.hypot(dx, dy) * 4) & 1 ? hex('#ffd84f') : hex('#c8a030'))); P(14, 11, 16, 12, hex('#ffd84f')); b.hline(14, 29, 11, hex('#fff0a0'));
      for (let y = 15; y < 24; y++) for (let x = 30; x < 42; x++) b.set(x, y, ((x + y) & 3) ? hex('#e6c040') : hex('#fff3a8'));
    } else if (kind === 'topo' || kind === 'book') {
      const pc = kind === 'topo' ? '#e0d0a8' : '#f3ead6';
      b.poly([[10, 22], [24, 19], [24, 13], [10, 16]], hex(pc)); b.poly([[24, 19], [38, 22], [38, 16], [24, 13]], R5(pc)[4]);
      for (let k = 0; k < 4; k++) { b.line(12, 17 + k, 22, 15 + k, hex('#8a7a6a')); b.line(26, 15 + k, 36, 17 + k, hex('#8a7a6a')); }
      b.poly([[9, 23], [24, 20], [39, 23], [39, 24], [24, 21], [9, 24]], hex(kind === 'topo' ? '#3f7a55' : '#8a2a3a'));
      if (kind === 'book') { b.line(36, 12, 41, 20, hex('#2a2238')); b.rect(6, 12, 3, 7, hex('#f3ead6')); b.set(7, 11, hex('#ffd84f')); }
      else b.rect(16, 21, 2, 4, hex('#d8443a'));
    } else if (kind === 'clock') {
      b.ellipse(24, 13, 8, 8, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.78 ? M[6] : hex('#f3ead6'));
      b.ellipse(18, 5, 3, 2.5, M[7]); b.ellipse(30, 5, 3, 2.5, M[7]); b.line(24, 13, 24, 8, INK); b.line(24, 13, 28, 14, INK); b.vline(19, 20, 23, M[4]); b.vline(29, 20, 23, M[4]);
      b.ellipse(36, 20, 3, 2, hex('#c8863a'));
    } else if (kind === 'heli') {
      b.ellipse(22, 15, 8, 4, (x, y, dx, dy) => rampPick(RED, clamp(0.7 - dy * 0.4), x, y)); b.ellipse(26, 14, 3, 2.5, hex('#9cc8dc'));
      b.hline(14, 6, 14, RED[3]); P(4, 12, 3, 4, RED[2]); b.hline(8, 38, 9, M[3]); b.vline(22, 9, 11, M[4]); b.hline(16, 30, 21, M[2]);
    } else if (kind === 'badge') {
      b.ellipse(24, 20, 12, 4, hex('#5a2a5a')); b.ellipse(24, 15, 5, 6, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.75 ? BRZ[5] : hex('#2f6f9a'));
      b.poly([[21, 16], [24, 11], [27, 16]], hex('#f3ead6')); b.set(24, 18, hex('#d8443a'));
    } else if (kind === 'sat') {
      P(20, 13, 8, 7, WD[5]); P(8, 14, 11, 5, hex('#2f4f8a')); P(29, 14, 11, 5, hex('#2f4f8a')); for (let x = 9; x < 40; x += 3) if (x < 19 || x > 29) b.vline(x, 14, 18, hex('#52a8ff'));
      b.ellipse(24, 10, 4, 2, M[6]); b.vline(24, 10, 13, M[3]);
    }
    return fin(b, null, 24, 37);
  });

  /* ---------- panneau peint sur deux poteaux ---------- */
  ART.secPanel = (kind = '112') => PX.cached('secpanel:' + kind, () => {
    const b = PX.buf(46, 52);
    for (const x of [7, 36]) post(b, x, 20, 49);
    const T3 = (s, y, c) => PX.text3(b, s, 23 - Math.round((s.length * 4 - 1) / 2), y, hex(c));
    if (kind === '112') {
      frameBoard(b, 2, 4, 42, 26, hex('#f3ead6'));
      PX.text(b, '112', 13, 8, hex('#d8443a')); T3('15  18', 18, '#2a2238'); T3('SECOURS', 24, '#2f4f8a');
    } else if (kind === 'uturn') {
      frameBoard(b, 2, 4, 42, 26, hex('#f0c43a'));
      for (let a = 0; a <= Math.PI; a += 0.05) { const x = 23 + Math.cos(a) * 9, y = 16 - Math.sin(a) * 7; b.rect(Math.round(x) - 1, Math.round(y), 3, 2, INK); }
      b.rect(13, 16, 3, 6, INK); b.rect(31, 16, 3, 3, INK); b.poly([[28, 19], [37, 19], [32.5, 24]], INK); T3('DEMI-TOUR', 25, '#2a1d1f');
    } else if (kind === 'avalanche') {
      frameBoard(b, 2, 4, 42, 26, hex('#f3ead6'));
      ['#6fbf4a', '#ffe14a', '#ff9a3a', '#e8402e', '#8a1a2a'].forEach((c, i) => b.rect(7 + i * 7, 18, 6, 6 - 0, hex(c)));
      b.poly([[23, 7], [31, 16], [15, 16]], hex('#2a2238')); b.poly([[23, 9], [29, 15], [17, 15]], hex('#f0c43a')); b.vline(23, 10, 13, INK); b.set(23, 14, INK); T3('RISQUE', 25, '#2a2238');
    } else if (kind === 'legend') {
      frameBoard(b, 2, 4, 42, 26, PAPER[5]);
      const sym = [['#3f7a55', 'BOIS'], ['#52a8ff', 'EAU'], ['#d8443a', 'GR'], ['#2a2238', 'REF']];
      sym.forEach(([c, t], i) => { const y = 7 + i * 5.5 | 0; b.rect(7, y, 6, 4, hex(c)); PX.text3(b, t, 16, y, hex('#3a2a20')); });
      b.rect(32, 8, 8, 8, hex('#9a6a3a')); b.ellipse(36, 12, 3, 3, PAPER[5]);
    } else if (kind === 'oldmap') {
      frameBoard(b, 2, 4, 42, 26, hex('#d8c08a'));
      b.poly([[6, 10], [16, 8], [22, 14], [18, 22], [8, 24]], hex('#b8a070')); b.poly([[26, 9], [38, 10], [40, 20], [30, 25], [25, 17]], hex('#b8a070'));
      b.ellipse(33, 16, 4, 4, (x, y, dx, dy) => Math.abs(dx) < 0.2 || Math.abs(dy) < 0.2 ? hex('#8a2a20') : undefined); for (let x = 6; x < 40; x += 4) b.set(x, 27, hex('#6a4a2a'));
    } else if (kind === 'diploma') {
      frameBoard(b, 2, 4, 42, 26, hex('#fbf3e0'));
      T3('PSC1', 7, '#2f4f8a'); for (let k = 0; k < 3; k++) b.hline(8, 38 - k * 5, 14 + k * 3, hex('#8a8a9a'));
      b.ellipse(35, 23, 4, 4, RED[3]); b.line(33, 26, 31, 30, RED[2]); b.line(37, 26, 39, 30, RED[2]);
    } else if (kind === 'guides') {
      b.rect(5, 4, 36, 28, ST[2]); b.ellipse(23, 17, 15, 12, (x, y, dx, dy) => rampPick(BRZ, clamp(0.75 - dx * 0.25 - dy * 0.35), x, y));
      b.poly([[23, 8], [31, 20], [15, 20]], BRZ[1]); b.poly([[23, 10], [26, 14], [20, 14]], hex('#f3ead6')); T3('GUIDES', 22, '#3a2010');
    } else if (kind === 'meteo') {
      frameBoard(b, 2, 4, 42, 26, hex('#2f4f8a'));
      b.ellipse(12, 13, 5, 5, hex('#ffd84f')); b.ellipse(25, 14, 7, 4, hex('#f3ead6')); b.ellipse(30, 12, 5, 4, hex('#f3ead6')); b.poly([[27, 17], [24, 23], [27, 22], [25, 27]], hex('#ffd84f'));
      T3('BULLETIN', 22, '#f3ead6');
    }
    return fin(b, null, 23, 49);
  });

  /* ---------- grands repères ---------- */
  ART.refugeBell = () => PX.cached('refbell', () => {
    const b = PX.buf(70, 104), g = PX.buf(70, 104);
    ART.box(b, 4, 82, 62, 10, 8, ST);
    for (const x of [10, 54]) { b.rect(x, 24, 6, 60, WD[3]); b.vline(x, 24, 83, WD[5]); b.vline(x + 5, 24, 83, WD[1]); }
    b.poly([[2, 22], [35, 4], [68, 22], [62, 24], [35, 10], [8, 24]], (x, y) => RAMPS.roofS[(y + (x >> 2)) % 3 + 2]);
    b.rect(8, 22, 54, 5, WD[4]); b.hline(8, 61, 22, WD[6]);
    b.poly([[26, 32], [44, 32], [49, 58], [21, 58]], (x, y) => rampPick(R5('#c89a3a'), clamp(0.85 - (x - 21) / 28 * 0.7), x, y));
    b.ellipse(35, 32, 9, 3, R5('#c89a3a')[4]); b.rect(20, 57, 30, 3, R5('#c89a3a')[2]); b.ellipse(35, 61, 3, 3, M[3]);
    b.vline(35, 27, 31, M[3]); for (let y = 62; y < 82; y++) b.set(38 + Math.round(Math.sin(y / 4)), y, hex('#c9b08a'));
    PX.text3(b, '1897', 28, 44, R5('#c89a3a')[1]);
    return fin(b, g, 35, 91);
  });
  ART.orientBig = () => PX.cached('orientbig', () => {
    const b = PX.buf(76, 64);
    for (let y = 30; y < 60; y++) for (let x = 24; x < 52; x++) b.set(x, y, rampPick(ST, clamp(0.62 - (x - 24) / 28 * 0.4 + (hash2(x >> 2, y >> 2, 5) - 0.5) * 0.15), x, y));
    for (let y = 34; y < 60; y += 6) b.hline(24, 51, y, ST[1]);
    b.ellipse(38, 22, 35, 17, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d > 0.9) return BRZ[2]; if (d > 0.82) return BRZ[4]; return rampPick(BRZ, clamp(0.72 - dx * 0.2 - dy * 0.3), x, y); });
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.line(38, 22, Math.round(38 + Math.cos(a) * 28), Math.round(22 + Math.sin(a) * 13.5), BRZ[1]); }
    for (let k = 0; k < 5; k++) { const x = 16 + k * 10; b.poly([[x - 4, 14 + (k & 1) * 2], [x, 9 + (k % 3)], [x + 4, 14 + (k & 1) * 2]], BRZ[1]); }
    b.ellipse(38, 22, 3, 2, hex('#d8443a')); PX.text3(b, 'N', 37, 7, hex('#d8443a'));
    return fin(b, null, 38, 60);
  });
  ART.relayMast = () => PX.cached('relaymast', () => {
    const b = PX.buf(56, 160), g = PX.buf(56, 160);
    ART.box(b, 10, 140, 36, 8, 8, ST);
    for (let y = 8; y < 142; y++) { const s = Math.round(3 + (y - 8) / 134 * 13); b.set(28 - s, y, M[5]); b.set(28 + s, y, M[3]); if (y % 12 === 0) b.hline(28 - s, 28 + s, y, M[4]); }
    for (let y = 8; y < 136; y += 12) { const s0 = 3 + (y - 8) / 134 * 13, s1 = 3 + (y + 4) / 134 * 13; b.line(28 - s0, y, 28 + s1, y + 12, M[2]); b.line(28 + s0, y, 28 - s1, y + 12, M[2]); }
    b.ellipse(16, 40, 7, 9, (x, y, dx, dy) => rampPick(M, clamp(0.85 - dx * 0.4), x, y)); b.hline(17, 25, 40, M[3]);
    b.ellipse(40, 64, 6, 8, (x, y, dx, dy) => rampPick(M, clamp(0.8 + dx * 0.3), x, y)); b.hline(31, 38, 64, M[3]);
    b.rect(26, 20, 4, 10, hex('#f3ead6')); b.rect(26, 50, 4, 10, hex('#d8443a')); b.rect(25, 80, 6, 10, hex('#f3ead6'));
    b.vline(28, 0, 8, M[6]); b.ellipse(28, 2, 2, 2, N.red); g.ellipse(28, 2, 3, 3, N.red);
    b.rect(20, 126, 16, 12, hex('#e8e2d6')); b.rect(22, 129, 6, 4, hex('#2f4f8a'));
    return fin(b, g, 28, 147);
  });
  ART.bigWindsock = () => PX.cached('bigsock', () => [0, 1, 2].map(f => {
    const b = PX.buf(90, 116);
    ART.box(b, 0, 104, 18, 4, 6, ST);
    b.vline(8, 4, 106, M[6]); b.vline(9, 4, 106, M[4]); b.vline(10, 4, 106, M[2]); b.ellipse(9, 4, 2.5, 2, M[7]);
    for (let k = 0; k < 6; k++) {
      const x0 = 11 + k * 12, hh = 20 - k * 2.4, wob = Math.round(Math.sin(f * 2.1 + k * 0.9) * k * 0.7);
      const C = k % 2 ? R5('#f3ead6') : RED;
      for (let x = 0; x < 12; x++) for (let y = 0; y < hh; y++) { const yy = 8 + wob + (20 - hh) / 2 + y; b.set(x0 + x, yy, C[y < 2 ? 5 : y > hh - 3 ? 2 : 3]); }
    }
    b.ellipse(11, 18, 2, 10, M[5]);
    return fin(b, null, 9, 110).cv;
  }));
  ART.stretcherShelter = () => PX.cached('strshelter', () => {
    const b = PX.buf(96, 80);
    for (const x of [8, 84]) post(b, x, 20, 76);
    b.poly([[2, 22], [94, 10], [94, 18], [2, 30]], (x, y) => WD[(y + (x >> 3)) % 2 ? 4 : 3]); b.line(2, 30, 94, 18, WD[1]);
    b.rect(14, 46, 70, 10, hex('#c06a3a')); b.rect(16, 48, 66, 6, hex('#e8dcc0'));
    b.hline(8, 90, 45, WD[5]); b.hline(8, 90, 46, WD[3]); b.hline(8, 90, 56, WD[5]); b.hline(8, 90, 57, WD[3]);
    for (const x of [24, 74]) { b.vline(x, 58, 74, WD[3]); b.vline(x + 1, 58, 74, WD[5]); }
    for (const x of [30, 46, 62]) { b.hline(x, x + 6, 50, hex('#8a5a3a')); b.hline(x, x + 6, 52, hex('#8a5a3a')); }
    b.rect(40, 30, 16, 12, hex('#f3ead6')); b.rect(46, 31, 4, 10, hex('#d8443a')); b.rect(42, 34, 12, 4, hex('#d8443a'));
    return fin(b, null, 48, 76);
  });
  ART.helicopter = () => PX.cached('heli', () => [0, 1].map(f => {
    const b = PX.buf(150, 70);
    for (let x = 6; x < 64; x++) { const y = 30 + Math.round((x - 6) / 58 * 4); b.rect(x, y, 1, 6 - Math.round((64 - x) / 30), RED[x < 20 ? 2 : 3]); }
    b.rect(2, 22, 8, 14, RED[3]); b.rect(3, 24, 6, 3, hex('#f3ead6')); b.ellipse(6, 28, 4, 4, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.7 ? M[3] : undefined);
    b.ellipse(92, 34, 34, 15, (x, y, dx, dy) => rampPick(RED, clamp(0.8 - dy * 0.45 - dx * 0.15), x, y));
    b.ellipse(112, 31, 13, 9, (x, y, dx, dy) => dx > -0.2 ? rampPick(R5('#5a8ab0'), clamp(0.75 - dy * 0.4 - dx * 0.2), x, y) : undefined);
    b.rect(70, 36, 30, 3, hex('#f3ead6')); PX.text3(b, 'SECOURS', 70, 41, hex('#f3ead6'));
    b.rect(84, 16, 18, 6, M[3]); b.vline(93, 10, 16, M[2]);
    for (const x of [74, 108]) b.vline(x, 48, 56, M[3]); b.hline(64, 122, 57, M[4]); b.hline(64, 122, 58, M[2]);
    const span = f ? [40, 146] : [52, 134]; b.hline(span[0], span[1], 9, M[2]); b.hline(span[0] + 6, span[1] - 6, 10, M[1]);
    return fin(b, null, 92, 60).cv;
  }));
  ART.helipad = (r = 64) => PX.cached('helipad:' + r, () => {
    const b = PX.buf(r * 2 + 4, r + 4); const cx = r + 2, cy = r / 2 + 2;
    b.ellipse(cx, cy, r, r / 2, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.9 ? hex('#f3ead6') : d > 0.84 ? hex('#4a4a5a') : hex('#5a5a6a'); });
    const s = r / 64;
    b.rect(cx - 16 * s, cy - 14 * s, 6 * s, 28 * s, hex('#f3ead6')); b.rect(cx + 10 * s, cy - 14 * s, 6 * s, 28 * s, hex('#f3ead6')); b.rect(cx - 10 * s, cy - 3 * s, 20 * s, 6 * s, hex('#f3ead6'));
    return b.canvas();
  });
  ART.serac = (seed = 1, w = 110) => PX.cached('serac:' + seed + ':' + w, () => {
    const H = 76; const b = PX.buf(w, H); const rng = PX.rng(seed);
    let x = 2;
    while (x < w - 8) {
      const bw = 10 + Math.floor(rng() * 14), top = 4 + Math.floor(rng() * 30), lean = Math.floor((rng() - 0.5) * 6);
      for (let y = top; y < H - 3; y++) for (let i = 0; i < bw; i++) {
        const xx = x + i + Math.round((y - top) / (H - top) * lean); if (xx >= w) continue;
        let v = 0.82 - i / bw * 0.45 - (y - top) / (H - top) * 0.25 + (hash2(xx >> 1, y >> 3, seed) - 0.5) * 0.18;
        if (y < top + 3) v = 0.98; b.set(xx, y, rampPick(SNOWR, clamp(v), xx, y, 0.5));
      }
      for (let y = top + 6; y < H - 6; y += 7) b.set(x + bw - 2, y, hex('#3a5a9a'));
      x += bw - 2;
    }
    for (let i = 0; i < w; i++) b.set(i, H - 3, hex('#5a7ab0'));
    return fin(b, null, Math.round(w / 2), H - 3);
  });
  ART.bronzeStatue = () => PX.cached('bronzestat', () => {
    const b = PX.buf(44, 96);
    ART.box(b, 6, 66, 32, 22, 6, ST); PX.text3(b, 'GUIDE', 13, 78, ST[1]);
    const BR = R5('#7a5a2a'); const s = (x, y, w, h, v) => b.rect(x, y, w, h, BR[v]);
    s(17, 40, 4, 26, 2); s(23, 40, 4, 26, 3); s(15, 20, 14, 22, 3); b.vline(15, 20, 41, BR[4]); s(26, 20, 3, 22, 1);
    b.ellipse(22, 14, 5, 6, (x, y, dx, dy) => BR[dx < 0 ? 4 : 2]); s(16, 8, 12, 3, 2);
    b.line(29, 24, 36, 10, BR[1]); b.line(30, 24, 37, 10, BR[3]); b.hline(33, 39, 10, BR[4]);
    b.ellipse(13, 30, 5, 7, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.6 ? BR[3] : undefined);
    for (let k = 0; k < 6; k++) b.set(18 + k, 66, hex('#6a9a7a'));
    return fin(b, null, 22, 88);
  });
  ART.weatherHut = () => PX.cached('whut', () => {
    const b = PX.buf(36, 62);
    for (const x of [7, 26]) b.rect(x, 30, 3, 30, WD[4]);
    ART.box(b, 3, 10, 30, 20, 4, R5('#f3ead6'));
    for (let y = 16; y < 32; y += 3) b.hline(5, 30, y, R5('#f3ead6')[2]);
    b.poly([[1, 11], [18, 2], [35, 11]], R5('#f3ead6')[4]); b.hline(1, 35, 11, R5('#f3ead6')[1]);
    return fin(b, null, 18, 59);
  });
  ART.weathervane = () => PX.cached('vane', () => [0, 1, 2, 3].map(f => {
    const b = PX.buf(40, 88);
    ART.box(b, 12, 78, 16, 4, 4, ST); b.vline(19, 10, 80, M[5]); b.vline(20, 10, 80, M[3]);
    b.hline(12, 28, 30, M[4]); PX.text3(b, 'N', 9, 28, M[6]); PX.text3(b, 'S', 29, 28, M[6]);
    const dir = [1, 0.4, -1, -0.4][f]; const L = Math.round(12 * dir);
    b.line(20 - L, 16, 20 + L, 16, M[6]); b.poly([[20 + L, 13], [20 + L + Math.sign(L || 1) * 4, 16], [20 + L, 19]], M[6]);
    b.ellipse(20, 8, 5, 4, (x, y, dx, dy) => R5('#2a2238')[dy < 0 ? 3 : 2]); b.set(20 + Math.sign(L || 1) * 4, 6, hex('#d8443a'));
    return fin(b, null, 20, 84).cv;
  }));
  ART.lightningRod = () => PX.cached('lrod', () => {
    const b = PX.buf(20, 120);
    ART.box(b, 2, 108, 16, 4, 4, ST); b.vline(9, 6, 110, M[6]); b.vline(10, 6, 110, M[3]);
    b.poly([[8, 6], [10, 0], [12, 6]], M[7]); for (let y = 20; y < 108; y += 18) b.hline(7, 13, y, M[2]);
    for (let y = 10; y < 108; y++) b.set(13 + Math.round(Math.sin(y / 9) * 0.8), y, hex('#c8863a'));
    return fin(b, null, 10, 115);
  });
  ART.sundial = () => PX.cached('sundial', () => {
    const b = PX.buf(36, 46);
    ART.box(b, 10, 16, 16, 22, 4, ST); ART.box(b, 4, 38, 28, 4, 2, ST);
    b.ellipse(18, 12, 15, 7, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.86 ? BRZ[2] : BRZ[5]);
    for (let k = 0; k < 9; k++) { const a = Math.PI + k / 8 * Math.PI; b.set(18 + Math.cos(a) * 11, 12 + Math.sin(a) * 5, BRZ[1]); }
    b.poly([[18, 12], [26, 12], [18, 3]], BRZ[2]); b.line(18, 12, 10, 15, hex('#3a2a20'));
    return fin(b, null, 18, 43);
  });
  ART.packBench = () => PX.cached('packbench', () => {
    const b = PX.buf(52, 36);
    for (const x of [6, 42]) b.rect(x, 22, 4, 12, WD[2]);
    ART.box(b, 2, 18, 48, 3, 4, WD);
    const C = R5('#2f6f9a'); b.ellipse(18, 12, 9, 9, (x, y, dx, dy) => rampPick(C, clamp(0.7 - dx * 0.3 - dy * 0.3), x, y)); b.ellipse(18, 6, 6, 3, C[1]);
    b.rect(13, 12, 10, 3, C[4]); b.rect(28, 13, 7, 6, hex('#e8402e')); b.rect(36, 15, 6, 4, hex('#ffd84f')); b.rect(43, 14, 4, 5, hex('#52a8ff'));
    b.line(24, 4, 30, 2, hex('#7cc46a'));
    return fin(b, null, 26, 33);
  });
  ART.splitTree = () => PX.cached('splittree', () => {
    const b = PX.buf(56, 96);
    const BK = RAMPS.woodG;
    for (const [dx, lean] of [[-4, -1], [4, 1]]) for (let y = 14; y < 90; y++) { const w = 4 + Math.round((y - 14) / 76 * 4); const x0 = 28 + dx + Math.round((90 - y) / 76 * 12 * lean) - (lean < 0 ? w : 0); for (let i = 0; i < w; i++) b.set(x0 + i, y, BK[lean < 0 ? (i < 2 ? 5 : 3) : (i > w - 2 ? 1 : 3)]); }
    for (let y = 40; y < 88; y++) b.set(28 + Math.round(Math.sin(y / 5)), y, hex('#e8dcc0'));
    b.line(16, 20, 6, 8, BK[4]); b.line(40, 22, 50, 10, BK[3]); b.line(12, 14, 14, 6, BK[3]);
    b.rect(18, 88, 22, 3, BK[2]);
    return fin(b, null, 28, 90);
  });
  ART.mistBank = (seed = 1, w = 140) => PX.cached('mist:' + seed + w, () => {
    const H = 44; const b = PX.buf(w, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
      const e = Math.min(1, x / 30, (w - x) / 30, (H - y) / 10, y / 14); const n = PX.fbm(x / 22, y / 9, seed, 2);
      const a = clamp(e * (n * 1.2 - 0.25)); if (a > 0.08 && PX.bayer(x, y) < a * 1.2) b.set(x, y, PX.rgb(232, 236, 240, Math.round(120 + a * 90)));
    }
    return { cv: b.canvas(), w, h: H, ax: Math.round(w / 2), ay: H - 4 };
  });
  ART.coBeacon = () => PX.cached('cobeacon', () => {
    const b = PX.buf(20, 36);
    b.vline(9, 4, 33, WD[3]); b.vline(10, 4, 33, WD[5]);
    b.poly([[3, 6], [17, 6], [17, 18], [3, 18]], (x, y) => (x - 3) + (y - 6) * 0.9 < 13 ? hex('#f3ead6') : hex('#ff7a20'));
    b.line(3, 18, 17, 6, hex('#c05a10')); b.rect(8, 20, 5, 4, hex('#2a2238'));
    return fin(b, null, 10, 33);
  });
  ART.woodSat = () => PX.cached('woodsat', () => {
    const b = PX.buf(76, 80);
    ART.box(b, 28, 66, 20, 6, 6, ST); b.rect(36, 40, 4, 28, WD[3]); b.vline(36, 40, 67, WD[5]);
    ART.box(b, 28, 24, 20, 14, 6, WD);
    for (const x0 of [2, 50]) { for (let y = 26; y < 40; y++) for (let x = x0; x < x0 + 24; x++) b.set(x, y, ((x - x0) % 6 === 5 || (y - 26) % 5 === 4) ? WD[2] : WD[5]); b.hline(x0 + 22 > 48 ? 48 : x0 + 24, x0 + 22 > 48 ? 50 : 28, 32, WD[2]); }
    b.ellipse(38, 14, 10, 6, (x, y, dx, dy) => rampPick(WD, clamp(0.85 - dx * 0.3 - dy * 0.3), x, y)); b.vline(38, 4, 14, M[4]); b.ellipse(38, 4, 2, 2, hex('#d8443a'));
    return fin(b, null, 38, 77);
  });
  ART.stoneTablet = () => PX.cached('stab', () => {
    const b = PX.buf(36, 50);
    for (let y = 6; y < 44; y++) for (let x = 6; x < 30; x++) { const r = Math.hypot((x - 18) / 12, Math.max(0, 14 - y) / 9); if (r > 1) continue; b.set(x, y, rampPick(ST, clamp(0.68 - (x - 6) / 24 * 0.35 + (hash2(x >> 1, y >> 2, 4) - 0.5) * 0.12), x, y)); }
    for (let k = 0; k < 18; k++) b.set(10 + k, 22 + Math.round(Math.sin(k / 2.4) * 5), ST[1]);
    b.set(10, 22, hex('#d8443a')); b.set(27, 22 + Math.round(Math.sin(17 / 2.4) * 5), hex('#7cc46a')); PX.text3(b, 'GPX', 13, 33, ST[1]);
    b.rect(3, 43, 30, 4, ST[3]);
    return fin(b, null, 18, 46);
  });
  ART.bigWatch = () => PX.cached('bigwatch', () => {
    const b = PX.buf(48, 54), g = PX.buf(48, 54);
    b.rect(20, 30, 6, 22, M[4]); ART.box(b, 12, 48, 22, 2, 3, ST);
    b.rect(18, 2, 10, 8, R5('#2a2238')[3]); b.rect(18, 26, 10, 8, R5('#2a2238')[3]);
    b.ellipse(23, 18, 12, 11, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.84 ? M[6] : hex('#1a2030'));
    b.line(16, 20, 20, 15, N.cyan); b.line(20, 15, 25, 21, N.cyan); b.line(25, 21, 30, 14, N.cyan); g.line(16, 20, 20, 15, N.cyan); g.line(20, 15, 25, 21, N.cyan); g.line(25, 21, 30, 14, N.cyan);
    b.set(30, 14, N.red); g.set(30, 14, N.red);
    for (let x = 34; x < 46; x++) b.set(x, 18 + Math.round((x - 34) * 2.5), hex('#2a2238'));
    b.rect(40, 46, 6, 4, M[5]);
    return fin(b, g, 23, 50);
  });
  ART.sosPhone = () => PX.cached('sosphone', () => {
    const b = PX.buf(26, 56), g = PX.buf(26, 56);
    ART.box(b, 3, 6, 20, 42, 4, R5('#f0c43a'));
    b.rect(6, 14, 14, 12, hex('#2a2238')); b.rect(8, 16, 4, 8, M[2]); b.ellipse(10, 15, 3, 1.5, M[2]); b.ellipse(10, 25, 3, 1.5, M[2]);
    for (let k = 0; k < 6; k++) b.set(14 + (k % 2) * 3, 16 + (k >> 1) * 3, hex('#f3ead6'));
    PX.text3(b, 'SOS', 7, 32, hex('#d8443a')); b.rect(9, 1, 8, 5, hex('#ff8f3a')); g.rect(9, 1, 8, 5, N.orange);
    b.rect(3, 48, 20, 6, ST[3]);
    return fin(b, g, 13, 53);
  });
  ART.cprDummy = () => PX.cached('cpr', () => {
    const b = PX.buf(60, 22);
    b.rect(2, 8, 56, 12, hex('#2f6f9a')); b.hline(2, 57, 8, hex('#4f8fba'));
    const S = R5('#e8c8a8'); b.ellipse(12, 12, 5, 4, S[4]); b.rect(17, 9, 18, 7, hex('#d8443a')); b.hline(17, 34, 9, hex('#f07060'));
    b.rect(35, 10, 18, 3, hex('#2a3a5a')); b.rect(35, 13, 18, 3, hex('#22304a')); b.rect(52, 9, 3, 7, S[3]);
    b.rect(22, 11, 6, 3, hex('#f3ead6'));
    return fin(b, null, 30, 19);
  });
  ART.foldMirror = () => PX.cached('foldmirror', () => {
    const b = PX.buf(30, 70);
    b.vline(14, 24, 67, M[5]); b.vline(15, 24, 67, M[3]);
    b.ellipse(15, 13, 12, 12, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d > 0.84) return hex('#ff7a20'); return dx + dy < -0.5 ? hex('#e8f6ff') : rampPick(R5('#7aa8cc'), clamp(0.7 - dy * 0.3), x, y); });
    b.rect(10, 64, 10, 4, ST[3]);
    return fin(b, null, 15, 66);
  });
  ART.oldPhone = () => PX.cached('oldphone', () => {
    const b = PX.buf(26, 58);
    post(b, 11, 22, 55);
    ART.box(b, 4, 4, 18, 18, 3, WD);
    b.ellipse(9, 6, 2.5, 2, BRZ[5]); b.ellipse(17, 6, 2.5, 2, BRZ[5]);
    b.rect(5, 12, 3, 9, INK); b.rect(4, 11, 5, 2, INK); b.rect(4, 20, 5, 2, INK); b.line(21, 14, 23, 18, M[4]); b.rect(13, 14, 5, 5, hex('#f3ead6'));
    return fin(b, null, 12, 55);
  });
  ART.whistlePost = () => PX.cached('whistle', () => {
    const b = PX.buf(20, 50);
    post(b, 8, 6, 47); b.hline(6, 13, 10, M[4]);
    for (let y = 11; y < 22; y++) b.set(12 + Math.round(Math.sin(y / 3)), y, hex('#2a2238'));
    b.rect(10, 22, 8, 4, hex('#ff7a20')); b.rect(16, 21, 2, 2, hex('#ff7a20')); b.set(12, 23, INK);
    return fin(b, null, 9, 47);
  });
  ART.compassStand = () => PX.cached('compstand', () => {
    const b = PX.buf(44, 46);
    ART.box(b, 14, 22, 16, 18, 4, ST); ART.box(b, 8, 40, 28, 2, 2, ST);
    b.ellipse(22, 16, 19, 10, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.88 ? BRZ[2] : d > 0.78 ? BRZ[5] : hex('#f3ead6'); });
    b.poly([[22, 9], [25, 16], [22, 23], [19, 16]], (x, y) => y < 16 ? hex('#d8443a') : hex('#2a2238'));
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; b.set(22 + Math.cos(a) * 13, 16 + Math.sin(a) * 6.5, BRZ[1]); }
    return fin(b, null, 22, 43);
  });
  ART.iceAxe = () => PX.cached('iceaxe', () => {
    const b = PX.buf(24, 44);
    b.ellipse(12, 38, 10, 4, SNOWR[5]); b.vline(11, 8, 38, hex('#3a6ab0')); b.vline(12, 8, 38, hex('#2a4a8a'));
    b.hline(3, 20, 7, M[6]); b.hline(3, 20, 8, M[4]); b.poly([[3, 7], [1, 11], [4, 9]], M[5]); b.rect(18, 5, 4, 4, M[5]);
    b.rect(10, 24, 4, 3, hex('#d8443a'));
    return fin(b, null, 12, 40);
  });
  ART.ropeCoil = (col = '#d8443a') => PX.cached('rcoil:' + col, () => {
    const b = PX.buf(36, 22); const C = R5(col);
    for (let k = 0; k < 5; k++) b.ellipse(18, 13 - k, 14 - k, 6 - k * 0.4, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.8 ? C[(x + y + k) % 3 + 2] : undefined);
    b.ellipse(18, 10, 6, 2, C[1]); b.line(30, 12, 35, 19, C[3]);
    return fin(b, null, 18, 19);
  });
  ART.crevasse = (seed = 1, w = 90) => PX.cached('crev:' + seed + w, () => {
    const b = PX.buf(w, 16); const rng = PX.rng(seed); let y = 8;
    for (let x = 2; x < w - 2; x++) { y = Math.max(4, Math.min(12, y + Math.round((rng() - 0.5) * 2))); const t = Math.min(x, w - x) / 10; const th = Math.max(1, Math.min(3, Math.round(t))); for (let k = 0; k < th; k++) b.set(x, y + k, k === 0 ? hex('#2a3a6a') : hex('#4a6aa8')); b.set(x, y + th, hex('#eef6fa')); }
    return b.canvas();
  });
  ART.marmot = () => PX.cached('marmot', () => [0, 1].map(f => {
    const b = PX.buf(14, 16); const C = R5('#9a6a3a');
    if (f) { b.ellipse(7, 9, 4, 6, (x, y, dx, dy) => C[dx < 0 ? 4 : 2]); b.ellipse(7, 4, 3, 3, C[4]); b.set(6, 3, INK); b.set(8, 3, INK); b.rect(6, 6, 2, 1, hex('#f3ead6')); b.rect(4, 14, 6, 1, C[1]); }
    else { b.ellipse(7, 12, 6, 3.5, (x, y, dx, dy) => C[dy < 0 ? 4 : 2]); b.ellipse(11, 10, 2.5, 2.5, C[4]); b.set(12, 9, INK); }
    return fin(b, null, 7, 15).cv;
  }));
})();
