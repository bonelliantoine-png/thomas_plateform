/* Accessoires du Rivage des Ondes (planète Musique, branche Son) : littoral scientifique, vagues-sinusoïdes,
   phares, appareils de mesure, synthés, forêt de câbles. Même grain que props.js : vue 3/4, contours encre,
   ombres indigo, lumières crème. Chaque fonction renvoie { cv | frames, glow | glows, w, h, ax, ay }. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART = window.ART || {};
  const INK = PX.INK, N = PX.NEON;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stone, SA = RAMPS.sand;
  const R5 = h => PX.rampFrom(h, 6), R7 = h => PX.rampFrom(h, 7);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const box = (b, x, y, w, hf, dt, ramp, o) => ART.box(b, x, y, w, hf, dt, ramp, o);
  const C = PX.cached;
  function fin(b, g, ax, ay) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return { cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }; }
  function anim(n, mk) { const fr = []; for (let f = 0; f < n; f++) fr.push(mk(f)); return { frames: fr.map(o => o.cv), glows: fr[0].glow ? fr.map(o => o.glow) : null, w: fr[0].w, h: fr[0].h, ax: fr[0].ax, ay: fr[0].ay }; }
  function cyl(b, x, y, w, h, ramp, base = 0.55) { for (let i = 0; i < w; i++) { const u = (i + 0.5) / w; const v = base + 0.32 * Math.cos((u - 0.3) * Math.PI) - 0.2; for (let j = 0; j < h; j++) b.set(x + i, y + j, rampPick(ramp, clamp(v), x + i, y + j)); } }
  function plinth(b, x, y, w, h, ramp = ST) { box(b, x, y, w, h, 4, ramp, { tex: (i, j) => (hash2(i >> 1, j >> 1, 7) - 0.5) * 0.08 }); }
  function gs(b, g, x, y, c) { b.set(x, y, c); if (g) g.set(x, y, c); }
  function gr(b, g, x, y, w, h, c) { b.rect(x, y, w, h, c); if (g) g.rect(x, y, w, h, c); }
  function legs(b, x0, x1, y0, y1, ramp = M) { for (const x of [x0, x1]) { b.vline(x, y0, y1, ramp[3]); b.vline(x + 1, y0, y1, ramp[1]); } }
  function post(b, cx, y0, y1, ramp = WD) { b.vline(cx, y0, y1, ramp[4]); b.vline(cx + 1, y0, y1, ramp[2]); }
  function sandMound(b, cx, cy, rx, ry) { PX.shadeBlob(b, cx, cy, rx, ry, SA, { amb: 0.3 }); }
  function lectern(b, cx, top, bot) { post(b, cx - 1, top + 6, bot, WD); b.rect(cx - 5, bot, 10, 2, WD[2]); b.poly([[cx - 9, top + 7], [cx + 9, top + 7], [cx + 7, top], [cx - 7, top]], WD[5]); }
  const GREEN = hex('#78ff8a'), GDIM = hex('#2a6a3a');

  /* =============== PORT DES INGRÉDIENTS =============== */
  /* phare en forme de diapason : deux branches, lanterne qui tourne (repère) */
  ART.snForkLighthouse = () => C('sn:forklh', () => anim(4, f => {
    const W = 84, H = 176; const b = PX.buf(W, H), g = PX.buf(W, H);
    const S5 = R7('#e8e2d6'), RD = R7('#c0403a');
    plinth(b, 14, 150, 56, 18, R7('#6a6a78'));
    cyl(b, 34, 96, 16, 56, S5); for (let y = 104; y < 150; y += 16) cyl(b, 34, y, 16, 6, RD);
    b.rect(38, 128, 8, 14, hex('#3a3a4a')); b.rect(39, 129, 6, 12, hex('#5a4a3a'));
    // branches
    for (const x of [18, 58]) { cyl(b, x, 26, 9, 66, S5); for (let y = 36; y < 92; y += 14) cyl(b, x, y, 9, 4, RD); }
    for (let i = 0; i < 49; i++) { const x = 18 + i, y = 92 + Math.round(Math.sin(i / 48 * Math.PI) * 8); for (let j = 0; j < 7; j++) b.set(x, y + j - 3, rampPick(S5, clamp(0.7 - j * 0.08), x, y + j)); }
    // lanternes au bout des branches
    for (const x of [22, 62]) { b.rect(x - 6, 14, 13, 12, M[2]); gr(b, g, x - 4, 16, 9, 8, hex('#fff2b0')); b.rect(x - 7, 10, 15, 4, RD[2]); b.set(x, 7, M[5]); b.vline(x, 7, 10, M[4]); }
    const a = f * Math.PI / 2; for (const x of [22, 62]) { const dx = Math.round(Math.cos(a) * 3); gs(b, g, x + dx, 20, N.white); }
    PX.text3(b, '440 HZ', 30, 156, hex('#f3ead6'));
    return fin(b, g, 42, 166);
  }));

  /* vagues sculptées : 'amp' (vague haute et vague basse) / 'sine' (vague parfaite) */
  ART.snWaves = (kind = 'amp') => C('sn:waves' + kind, () => anim(4, f => {
    const W = 64, H = 44; const b = PX.buf(W, H), g = PX.buf(W, H); const WA = RAMPS.water;
    plinth(b, 4, 30, 56, 8, R7('#8a8a96'));
    for (let x = 6; x < 58; x++) {
      const u = (x - 6) / 52 * Math.PI * 4 + f * Math.PI / 2;
      const amp = kind === 'amp' ? (x < 32 ? 12 : 4) : 8;
      const top = 22 - Math.round(Math.sin(u) * amp);
      for (let y = top; y < 32; y++) b.set(x, y, rampPick(WA, clamp(0.85 - (y - top) / 30), x, y));
      b.set(x, top, WA[9]); b.set(x, top + 1, WA[8]);
    }
    if (kind === 'amp') { PX.text3(b, 'FORT', 8, 34, hex('#f3ead6')); PX.text3(b, 'DOUX', 38, 34, hex('#f3ead6')); }
    return fin(b, null, 32, 40);
  }));
  ART.snWaves.variants = [['amp'], ['sine']];

  /* étal d'instruments (timbre) */
  ART.snInstrStall = () => C('sn:istall', () => {
    const b = PX.buf(64, 60); const A = R7('#3f7a9a');
    for (const x of [4, 58]) post(b, x, 14, 56);
    for (let i = 0; i < 60; i++) for (let j = 0; j < 10; j++) b.set(2 + i, 6 + j, ((i >> 3) & 1) ? hex('#f3ead6') : A[3]);
    for (let i = 2; i < 62; i += 8) b.ellipse(i + 4, 16, 4, 2, ((i >> 3) & 1) ? hex('#f3ead6') : A[3]);
    box(b, 3, 36, 58, 14, 6, WD);
    // instruments posés
    b.ellipse(14, 35, 7, 4, hex('#d8a048')); b.rect(18, 26, 14, 3, hex('#8a5a3a')); // guitare
    b.ellipse(16, 34, 5, 3, hex('#b0784a')); b.set(16, 34, INK);
    for (let k = 0; k < 4; k++) b.rect(36 + k * 4, 30 - k * 2, 3, 6 + k * 2, hex('#d8b048')); // flûte de pan
    b.ellipse(54, 34, 5, 3, hex('#c04040')); b.ellipse(54, 33, 4, 2, hex('#f3ead6'));
    b.line(8, 22, 14, 30, M[6]);
    return fin(b, null, 32, 56);
  });

  /* bougie qui se consume dans une lanterne (enveloppe d'un son) */
  ART.snCandle = () => C('sn:candle', () => anim(3, f => {
    const b = PX.buf(22, 50), g = PX.buf(22, 50);
    post(b, 10, 24, 46, M); b.rect(6, 45, 10, 3, M[2]);
    b.rect(4, 6, 14, 18, M[2]); b.rect(5, 8, 12, 14, hex('#3a3040')); b.poly([[3, 6], [19, 6], [11, 0]], M[4]);
    b.rect(9, 14, 4, 8, hex('#f3ead6')); b.set(9, 14, hex('#d8c8a8'));
    const fy = 11 - (f % 2); gr(b, g, 10, fy, 2, 3, hex('#ffd84f')); gs(b, g, 10 + (f === 2 ? 1 : 0), fy - 1, hex('#fff6c0'));
    g.rect(6, 9, 10, 12, hex('#ffb04a'));
    return fin(b, g, 11, 47);
  }));

  /* écran de capitainerie : spectre de fréquences sur un panneau */
  ART.snHarborScreen = () => C('sn:hscreen', () => anim(4, f => {
    const b = PX.buf(52, 58), g = PX.buf(52, 58);
    for (const x of [8, 42]) post(b, x, 30, 55, M);
    box(b, 2, 2, 48, 30, 4, M);
    b.rect(5, 8, 42, 24, hex('#0d1424'));
    for (let k = 0; k < 20; k++) { const hgt = Math.max(1, Math.round(16 * Math.exp(-k / 6) * (0.7 + 0.3 * Math.sin(k * 1.7 + f)))) + (k === 3 ? 4 : 0); for (let j = 0; j < hgt; j++) gs(b, g, 6 + k * 2, 30 - j, j > 12 ? N.red : j > 8 ? N.yellow : hex('#52f2ff')); }
    PX.text3(b, 'HZ', 40, 10, hex('#8a96b0'));
    return fin(b, g, 26, 55);
  }));

  /* bouée à cloche (vitesse du son), qui se balance */
  ART.snBellBuoy = (col = '#e25a5a') => C('sn:buoy' + col, () => anim(4, f => {
    const b = PX.buf(30, 46), g = PX.buf(30, 46); const K = R7(col);
    const t = [-1, 0, 1, 0][f];
    b.ellipse(15, 38, 13, 5, hex('#2a6d7c'));
    b.ellipse(15, 34, 11, 6, (x, y, dx, dy) => rampPick(K, clamp(0.7 - dx * 0.3 - dy * 0.3), x, y));
    b.hline(5, 25, 34, hex('#f3ead6'));
    for (const x of [8, 22]) b.line(x, 32, 15 + t, 6, M[4]);
    b.line(15, 32, 15 + t, 6, M[3]);
    b.ellipse(15 + t, 18, 5, 5, (x, y, dx, dy) => dy > 0.6 ? 0 : rampPick(R7('#d8b048'), clamp(0.7 - dx * 0.4), x, y)); b.hline(10 + t, 20 + t, 22, hex('#8a6a20'));
    gs(b, g, 15 + t, 4, N.red); b.set(15 + t, 5, M[5]);
    return fin(b, g, 15, 42);
  }));
  ART.snBellBuoy.variants = [['#e25a5a'], ['#ffd84f']];

  /* boîtier sous un petit porche (secret) */
  ART.snPorchBox = () => C('sn:porch', () => {
    const b = PX.buf(40, 54);
    for (const x of [4, 32]) post(b, x, 16, 50, WD);
    b.poly([[0, 16], [40, 16], [34, 4], [6, 4]], RAMPS.roofR[4]); b.hline(0, 39, 16, RAMPS.roofR[2]); b.hline(6, 33, 4, RAMPS.roofR[6]);
    b.rect(6, 17, 28, 3, WD[1]);
    box(b, 14, 24, 12, 8, 3, M); b.ellipse(20, 30, 2, 2, M[1]); b.set(24, 27, N.red);
    b.rect(2, 48, 36, 3, ST[3]);
    return fin(b, null, 20, 50);
  });

  /* =============== PLAGE DES ONDES =============== */
  /* oscilloscope géant sur la dune (repère) */
  ART.snOscilloscope = () => C('sn:osc', () => anim(6, f => {
    const W = 120, H = 112; const b = PX.buf(W, H), g = PX.buf(W, H);
    sandMound(b, 60, 96, 56, 14);
    const K = R7('#9a8a6a');
    box(b, 14, 14, 92, 64, 10, K);
    b.rect(20, 28, 60, 44, K[1]); b.rect(22, 30, 56, 40, hex('#0a1a10'));
    for (let x = 22; x < 78; x += 7) b.vline(x, 30, 69, GDIM); for (let y = 30; y < 70; y += 8) b.hline(22, 77, y, GDIM);
    const shapes = [i => Math.sin(i / 5), i => (Math.sin(i / 5) > 0 ? 1 : -1), i => ((i / 31.4 * 2) % 2) - 1, i => Math.abs(((i / 15.7) % 2) - 1) * 2 - 1];
    const sh = shapes[Math.floor(f / 1.5) % 4];
    let py = null;
    for (let i = 0; i < 56; i++) { const y = Math.round(50 - sh(i + f * 3) * 14); if (py !== null) for (let yy = Math.min(py, y); yy <= Math.max(py, y); yy++) gs(b, g, 22 + i, yy, GREEN); else gs(b, g, 22 + i, y, GREEN); py = y; }
    g.rect(22, 30, 56, 40, hex('#103a1a'));
    for (let k = 0; k < 4; k++) { b.ellipse(92, 34 + k * 11, 4, 4, M[5]); b.set(92 + (k % 2 ? 2 : -1), 32 + k * 11, INK); }
    PX.text3(b, 'CH1', 84, 75, hex('#f3ead6'));
    b.line(10, 98, 22, 82, M[2]); b.line(110, 98, 98, 82, M[2]);
    return fin(b, g, 60, 104);
  }));

  /* château de sable à créneaux (onde carrée) */
  ART.snSandcastle = () => C('sn:castle', () => {
    const b = PX.buf(50, 40); const S = SA;
    sandMound(b, 25, 33, 24, 6);
    for (let k = 0; k < 4; k++) { const x = 5 + k * 11, h = k % 2 ? 10 : 20; box(b, x, 32 - h - 4, 9, h, 4, S); }
    box(b, 4, 20, 42, 10, 3, S);
    b.vline(24, 2, 10, WD[3]); b.rect(25, 2, 7, 4, hex('#e25a5a'));
    return fin(b, null, 25, 36);
  });

  /* scie plantée dans le sable (dent de scie) */
  ART.snSaw = () => C('sn:saw', () => {
    const b = PX.buf(44, 40);
    sandMound(b, 22, 35, 20, 4);
    b.poly([[6, 32], [38, 32], [38, 14], [6, 26]], (x, y) => rampPick(M, clamp(0.85 - (x - 6) / 80 - (y - 14) / 60), x, y));
    for (let x = 6; x < 38; x += 4) { b.set(x, 33, M[6]); b.set(x + 1, 34, M[6]); b.set(x + 2, 35, M[6]); b.line(x + 3, 35, x + 3, 32, M[3]); }
    b.rect(36, 10, 6, 14, WD[4]); b.vline(36, 10, 23, WD[6]); b.rect(38, 14, 2, 6, WD[1]);
    return fin(b, null, 22, 37);
  });

  /* quatre coquillages (reconnaître une onde) */
  ART.snShells = () => C('sn:shells', () => {
    const b = PX.buf(46, 20);
    const cols = ['#f3d8c8', '#e8c0a0', '#f8e8d0', '#d8b8c8'];
    for (let k = 0; k < 4; k++) { const cx = 6 + k * 11, K = R7(cols[k]); b.ellipse(cx, 12, 5, 4, (x, y, dx, dy) => rampPick(K, clamp(0.7 - dy * 0.3 + (Math.round(Math.atan2(dy, dx) * 3) & 1) * 0.1), x, y)); const sh = [(i) => Math.sin(i), (i) => (Math.sin(i) > 0 ? 1 : -1), (i) => (i % 3) / 1.5 - 1, (i) => Math.abs(i % 4 - 2) - 1][k]; for (let i = 0; i < 6; i++) b.set(cx - 3 + i, 12 - Math.round(sh(i) * 1.5), K[1]); }
    return fin(b, null, 23, 17);
  });

  /* poste de surveillance avec échelle de corde (harmoniques) */
  ART.snLifeguard = () => C('sn:guard', () => {
    const b = PX.buf(56, 86); const R = R7('#e25a5a');
    legs(b, 10, 44, 36, 82, WD); b.line(10, 82, 44, 40, WD[3]);
    box(b, 4, 22, 48, 10, 8, WD);
    for (let i = 0; i < 48; i++) for (let j = 0; j < 4; j++) b.set(4 + i, 18 + j, ((i >> 2) & 1) ? hex('#f3ead6') : R[3]);
    b.poly([[2, 18], [54, 18], [46, 4], [10, 4]], (x, y) => ((x >> 2) & 1) ? hex('#f3ead6') : R[3]);
    b.rect(20, 24, 16, 6, hex('#5a7aa0'));
    // échelle de corde : barreaux de plus en plus serrés (harmoniques)
    for (const x of [24, 32]) for (let y = 40; y < 82; y++) b.set(x + Math.round(Math.sin(y / 8) * 1), y, hex('#c8a870'));
    let y = 44; for (let k = 1; k < 9; k++) { b.hline(24, 32, Math.round(y), WD[4]); y += 16 / k; }
    b.rect(38, 8, 2, 10, M[5]); b.rect(40, 8, 8, 5, hex('#ffd84f'));
    return fin(b, null, 28, 83);
  });

  /* oscilloscope rétro portatif (objet) */
  ART.snRetroScope = () => C('sn:rscope', () => anim(2, f => {
    const b = PX.buf(34, 30), g = PX.buf(34, 30); const K = R7('#7a8a6a');
    box(b, 3, 4, 28, 18, 6, K); b.rect(6, 11, 15, 11, hex('#0a1a10'));
    for (let i = 0; i < 13; i++) gs(b, g, 7 + i, 16 - Math.round(Math.sin(i / 2 + f) * 3), GREEN);
    b.ellipse(26, 13, 2, 2, M[6]); b.ellipse(26, 19, 2, 2, M[6]);
    box(b, 1, 24, 32, 2, 2, WD);
    return fin(b, g, 17, 28);
  }));

  /* =============== ATELIER DU SCULPTEUR =============== */
  /* entonnoir géant (filtre) : le son brut entre en haut, ressort fin en bas (repère) */
  ART.snFunnel = () => C('sn:funnel', () => anim(4, f => {
    const W = 96, H = 120; const b = PX.buf(W, H), g = PX.buf(W, H); const CU = R7('#b87a3a');
    plinth(b, 18, 100, 60, 12, R7('#6a5a5a'));
    for (let y = 8; y < 62; y++) { const hw = 42 - (y - 8) * 0.62; for (let x = Math.round(48 - hw); x <= Math.round(48 + hw); x++) { const u = (x - 48 + hw) / (2 * hw); b.set(x, y, rampPick(CU, clamp(0.4 + 0.45 * Math.cos((u - 0.3) * Math.PI) - (y - 8) / 200), x, y)); } }
    b.ellipse(48, 9, 42, 7, CU[1]); b.ellipse(48, 9, 38, 5, hex('#1a1426'));
    cyl(b, 43, 62, 10, 30, CU);
    for (let k = 0; k < 3; k++) b.hline(43, 52, 66 + k * 9, CU[1]);
    // ondes brutes en haut, sinus propre en bas
    for (let i = 0; i < 40; i++) gs(b, g, 28 + i, 4 - Math.round(((i + f * 3) % 8) / 2), hex('#ff8f3a'));
    for (let i = 0; i < 20; i++) gs(b, g, 38 + i, 96 + Math.round(Math.sin((i + f * 2) / 3) * 2), N.cyan);
    PX.text3(b, 'LPF', 41, 104, hex('#f3ead6'));
    return fin(b, g, 48, 112);
  }));

  /* bloc de marbre à moitié taillé (soustractif) */
  ART.snMarble = () => C('sn:marble', () => {
    const b = PX.buf(44, 48); const MB = R7('#e8e4dc');
    plinth(b, 4, 36, 36, 6, R7('#7a7680'));
    box(b, 8, 10, 28, 24, 6, MB, { tex: (i, j) => (hash2(i, j, 3) < 0.05 ? -0.2 : 0) });
    b.poly([[14, 16], [30, 16], [27, 32], [17, 32]], (x, y) => rampPick(MB, clamp(0.85 - (x - 14) / 30), x, y));
    b.ellipse(22, 12, 6, 5, (x, y, dx, dy) => rampPick(MB, clamp(0.9 - dx * 0.3 - dy * 0.3), x, y));
    for (const [x, y] of [[6, 40], [36, 41], [10, 42]]) b.rect(x, y, 3, 2, MB[4]);
    b.line(36, 8, 42, 2, WD[4]); b.rect(33, 8, 4, 3, M[5]);
    return fin(b, null, 22, 44);
  });

  /* verre qui chante (résonance), qui vibre */
  ART.snGlass = () => C('sn:glass', () => anim(3, f => {
    const b = PX.buf(30, 44), g = PX.buf(30, 44);
    box(b, 4, 30, 22, 6, 4, WD);
    b.vline(15, 20, 29, hex('#c8e0e8')); b.ellipse(15, 29, 5, 1.5, hex('#c8e0e8'));
    b.ellipse(15, 12, 8, 9, (x, y, dx, dy) => dy < -0.5 ? 0 : PX.mix(hex('#a8d0e0'), hex('#f0faff'), clamp(0.5 - dx * 0.5)));
    b.ellipse(15, 12, 6, 7, (x, y, dx, dy) => dy < -0.1 ? 0 : hex('#c04060'));
    g.ellipse(15, 12, 7, 8, hex('#a0d8ff'));
    for (let k = 0; k < 3; k++) { const r = 10 + k * 3 + f; for (const s of [-1, 1]) gs(b, g, 15 + s * r, 8 + k, hex('#e8f8ff')); }
    return fin(b, g, 15, 39);
  }));

  /* colline à quatre pentes (ADSR) */
  ART.snADSR = () => C('sn:adsr', () => {
    const b = PX.buf(64, 34);
    const prof = x => x < 10 ? x * 2.4 : x < 22 ? 24 - (x - 10) * 0.8 : x < 44 ? 14.4 : Math.max(0, 14.4 - (x - 44) * 0.8);
    for (let x = 0; x < 62; x++) { const top = 30 - Math.round(prof(x)); for (let y = top; y < 31; y++) b.set(x + 1, y, rampPick(RAMPS.grass, clamp(0.75 - (y - top) / 40 + (x < 10 ? 0.1 : x > 44 ? -0.1 : 0)), x, y)); b.set(x + 1, top, RAMPS.grass[7]); }
    for (const [x, l] of [[3, 'A'], [14, 'D'], [30, 'S'], [50, 'R']]) PX.text3(b, l, x, 26, hex('#2a3a2a'));
    for (const x of [11, 23, 45]) b.vline(x, 4, 30, hex('#f3ead6'));
    return fin(b, null, 32, 31);
  });

  /* horloge à balancier (LFO) */
  ART.snPendulum = () => C('sn:pend', () => anim(6, f => {
    const b = PX.buf(30, 70), g = PX.buf(30, 70); const K = R7('#6a3a2a');
    box(b, 3, 4, 24, 60, 4, K);
    b.ellipse(15, 16, 8, 8, hex('#f3ead6')); b.line(15, 16, 15, 10, INK); b.line(15, 16, 19, 18, INK);
    b.rect(7, 28, 16, 30, hex('#2a1a1a'));
    const a = Math.sin(f / 6 * Math.PI * 2) * 0.45; const ex = Math.round(15 + Math.sin(a) * 18), ey = Math.round(29 + Math.cos(a) * 18);
    b.line(15, 29, ex, ey, hex('#d8b048')); b.ellipse(ex, ey, 3, 3, hex('#d8b048')); g.ellipse(ex, ey, 2, 2, hex('#ffe08a'));
    b.poly([[2, 4], [28, 4], [15, -2]], K[4]);
    return fin(b, g, 15, 67);
  }));

  /* volet qui s'ouvre (enveloppe du filtre) */
  ART.snShutter = () => C('sn:shut', () => anim(6, f => {
    const b = PX.buf(40, 52), g = PX.buf(40, 52);
    for (let y = 2; y < 48; y++) for (let x = 2; x < 38; x++) { const row = Math.floor(y / 5), off = (row & 1) * 4; b.set(x, y, (y % 5 === 0 || (x + off) % 8 === 0) ? RAMPS.stoneW[2] : RAMPS.stoneW[4]); }
    b.rect(10, 10, 20, 26, hex('#ffcf7a')); g.rect(10, 10, 20, 26, hex('#ffcf7a'));
    const open = [0, 0.3, 0.7, 1, 0.7, 0.3][f]; const sh = Math.round(open * 9);
    for (const s of [0, 1]) { const x0 = s ? 20 + sh : 10, w = 10 - sh; if (w <= 0) continue; for (let y = 10; y < 36; y++) for (let x = 0; x < w; x++) b.set(x0 + x, y, (y % 3) ? R7('#3f7a9a')[3] : R7('#3f7a9a')[1]); }
    b.rect(9, 36, 22, 3, ST[5]);
    return fin(b, g, 20, 49);
  }));

  /* échelle appuyée au mur (secret : le filtre en échelle) */
  ART.snLadderWall = () => C('sn:ladder', () => {
    const b = PX.buf(36, 60);
    for (let y = 2; y < 56; y++) for (let x = 2; x < 34; x++) { const row = Math.floor(y / 5), off = (row & 1) * 4; b.set(x, y, (y % 5 === 0 || (x + off) % 8 === 0) ? RAMPS.brick[2] : RAMPS.brick[4]); }
    b.line(10, 56, 16, 4, WD[5]); b.line(22, 56, 28, 4, WD[5]); b.line(11, 56, 17, 4, WD[3]); b.line(23, 56, 29, 4, WD[3]);
    for (let k = 0; k < 8; k++) { const y = 52 - k * 6; const t = (56 - y) / 52 * 6; b.hline(Math.round(10 + t), Math.round(22 + t), y, WD[4]); }
    return fin(b, null, 18, 57);
  });

  /* synthé analogique sur pied (objet) */
  ART.snSynth = (col = '#c8a070') => C('sn:synth' + col, () => anim(2, f => {
    const b = PX.buf(52, 36), g = PX.buf(52, 36); const K = R7(col);
    b.line(10, 18, 18, 33, M[3]); b.line(18, 18, 10, 33, M[3]); b.line(34, 18, 42, 33, M[3]); b.line(42, 18, 34, 33, M[3]);
    box(b, 2, 2, 48, 8, 6, R7('#2c2c3a'));
    b.rect(3, 2, 2, 14, WD[4]); b.rect(47, 2, 2, 14, WD[4]);
    for (let k = 0; k < 9; k++) b.ellipse(8 + k * 4.4, 6, 1.4, 1.4, K[5]);
    gs(b, g, 44, 4, f ? N.red : hex('#5a2020'));
    b.rect(4, 12, 44, 6, hex('#f3ead6')); for (let k = 0; k < 14; k++) { b.vline(5 + k * 3, 12, 17, hex('#a09a90')); if (k % 7 !== 2 && k % 7 !== 6) b.rect(6 + k * 3, 12, 2, 3, INK); }
    return fin(b, g, 26, 33);
  }));
  ART.snSynth.variants = [['#c8a070'], ['#3a3a4a']];

  /* =============== FABRIQUE DE TIMBRES =============== */
  /* cheminée qui souffle des nappes (repère, à compléter d'émetteurs de fumée) */
  ART.snPadChimney = () => C('sn:chim', () => {
    const b = PX.buf(44, 112);
    for (let y = 8; y < 104; y++) { const hw = 9 + (y - 8) * 0.06; for (let x = Math.round(22 - hw); x <= Math.round(22 + hw); x++) { const row = Math.floor(y / 4), off = (row & 1) * 3; const u = (x - 22 + hw) / (2 * hw); const base = clamp(0.35 + 0.4 * Math.cos((u - 0.3) * Math.PI)); b.set(x, y, (y % 4 === 0 || (x + off) % 6 === 0) ? RAMPS.brick[1] : rampPick(RAMPS.brick, base, x, y)); } }
    for (const y of [8, 40, 72]) { b.rect(10, y, 25, 3, ST[5]); b.hline(10, 34, y, ST[7]); }
    b.ellipse(22, 8, 11, 3, hex('#1a1426'));
    const cols = ['#ff8fb0', '#9fb8ff', '#ffd84f'];
    for (let k = 0; k < 3; k++) b.rect(16, 48 + k * 8, 13, 4, hex(cols[k]));
    b.rect(8, 104, 28, 5, ST[3]);
    return fin(b, null, 22, 108);
  });

  /* enclume (basse) */
  ART.snAnvil = () => C('sn:anvil', () => {
    const b = PX.buf(44, 32); const K = R7('#4a4a56');
    box(b, 14, 18, 16, 8, 3, WD);
    b.poly([[4, 6], [36, 6], [40, 10], [30, 12], [26, 18], [18, 18], [14, 12], [4, 10]], (x, y) => rampPick(K, clamp(0.75 - (y - 6) / 16 - (x - 4) / 120), x, y));
    b.hline(4, 36, 6, K[6]); b.line(36, 6, 40, 10, K[5]);
    b.line(34, 2, 42, 8, WD[4]); b.rect(30, 0, 6, 4, M[3]);
    return fin(b, null, 22, 29);
  });

  /* nuage en coton sur un mât (pad) */
  ART.snCloud = () => C('sn:cloud', () => anim(4, f => {
    const b = PX.buf(50, 60), g = PX.buf(50, 60);
    post(b, 24, 26, 56, M); b.rect(18, 55, 14, 3, M[2]);
    const dy = [0, -1, -1, 0][f];
    const CL = R7('#f0ecf8');
    for (const [x, y, r] of [[14, 18, 9], [26, 14, 12], [37, 19, 9], [24, 22, 10]]) PX.shadeBlob(b, x, y + dy, r, r * 0.7, CL);
    g.ellipse(25, 18 + dy, 18, 9, hex('#d8d0ff'));
    return fin(b, g, 25, 57);
  }));

  /* gong géant (impact) */
  ART.snGong = () => C('sn:gong', () => anim(2, f => {
    const b = PX.buf(56, 64); const G5 = R7('#c89838');
    for (const x of [4, 48]) { b.rect(x, 4, 4, 56, WD[3]); b.vline(x, 4, 59, WD[5]); }
    b.rect(2, 2, 52, 4, WD[4]); b.hline(2, 53, 2, WD[6]);
    b.line(28, 6, 28, 12, M[4]);
    b.ellipse(28, 32 + f, 20, 20, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d > 0.9) return G5[2]; return rampPick(G5, clamp(0.75 - dx * 0.3 - dy * 0.3 + (Math.round(d * 6) & 1) * 0.06), x, y); });
    b.ellipse(28, 32 + f, 5, 5, G5[5]);
    b.line(48, 52, 40, 42, WD[5]); b.ellipse(39, 41, 3, 3, hex('#c04040'));
    return fin(b, null, 28, 61);
  }));

  /* trompette en cuivre géante (lead qui perce) */
  ART.snTrumpet = () => C('sn:trump', () => {
    const b = PX.buf(60, 40); const G5 = R7('#d8a840');
    plinth(b, 18, 30, 24, 6, R7('#6a5a5a'));
    for (let x = 6; x < 44; x++) { const r = x < 14 ? 2 : 2; for (let j = -r; j <= r; j++) b.set(x, 16 + j, rampPick(G5, clamp(0.7 - j * 0.15), x, 16 + j)); }
    for (let x = 44; x < 58; x++) { const r = 2 + Math.round((x - 44) ** 1.6 / 6); for (let j = -r; j <= r; j++) b.set(x, 16 + j, rampPick(G5, clamp(0.75 - j * 0.04 - (x - 44) / 60), x, 16 + j)); }
    b.ellipse(57, 16, 2, 11, G5[1]);
    b.rect(20, 18, 14, 6, G5[3]); for (const x of [22, 26, 30]) { b.rect(x, 9, 2, 6, G5[5]); b.ellipse(x + 1, 9, 2, 1, G5[6]); }
    b.rect(3, 14, 4, 5, G5[2]);
    b.vline(30, 22, 30, M[3]);
    return fin(b, null, 30, 36);
  });

  /* sept scies en éventail (supersaw) */
  ART.snSawFan = () => C('sn:sawfan', () => {
    const b = PX.buf(64, 44);
    for (let k = 0; k < 7; k++) { const a = Math.PI * (1.15 + k * 0.7 / 6); const x1 = Math.round(32 + Math.cos(a) * 28), y1 = Math.round(40 + Math.sin(a) * 34); b.line(32, 40, x1, y1, M[6]); b.line(33, 40, x1 + 1, y1, M[4]); for (let s = 0.3; s < 1; s += 0.12) { const x = Math.round(32 + Math.cos(a) * 28 * s), y = Math.round(40 + Math.sin(a) * 34 * s); b.set(x - 1, y, M[7]); } }
    b.ellipse(32, 40, 5, 3, WD[4]);
    return fin(b, null, 32, 42);
  });

  /* gâteau à étages (superposer des couches) */
  ART.snCake = () => C('sn:cake', () => {
    const b = PX.buf(44, 48);
    box(b, 3, 40, 38, 2, 4, R7('#d8d0c8'));
    const L = [['#c06a8a', 36, 10], ['#f0d8a0', 28, 9], ['#8ac0e0', 20, 8]]; let y = 40;
    for (const [c, w, h] of L) { y -= h + 3; const K = R7(c); box(b, 22 - w / 2, y, w, h, 3, K); for (let x = 22 - w / 2; x < 22 + w / 2; x += 3) b.set(x, y + 3, hex('#fff6e8')); }
    b.vline(22, y - 6, y, hex('#f3ead6')); b.set(22, y - 7, hex('#ffd84f'));
    return fin(b, null, 22, 45);
  });

  /* fauteuil de cinéma (secret) */
  ART.snCinemaSeat = () => C('sn:cine', () => {
    const b = PX.buf(30, 36); const K = R7('#b0303a');
    box(b, 4, 2, 22, 16, 4, K); box(b, 4, 18, 22, 6, 6, K);
    for (const x of [1, 25]) box(b, x, 14, 4, 12, 3, R7('#3a2a2a'));
    b.rect(6, 30, 3, 4, M[2]); b.rect(21, 30, 3, 4, M[2]);
    b.rect(12, 4, 6, 3, hex('#d8b048')); PX.text3(b, '7', 14, 4, INK);
    return fin(b, null, 15, 33);
  });

  /* =============== MARCHÉ AUX SAMPLES =============== */
  /* étal de boucles suspendues (repère) : rubans de bande magnétique qui oscillent */
  ART.snLoopStall = (col = '#3fa7a0', w = 96) => C('sn:loops' + col + w, () => anim(4, f => {
    const H = 86; const b = PX.buf(w + 4, H), g = PX.buf(w + 4, H); const K = R7(col);
    for (const x of [4, w - 2]) post(b, x, 10, H - 4, WD);
    for (let i = 0; i < w; i++) for (let j = 0; j < 10; j++) b.set(2 + i, 4 + j, ((i >> 3) & 1) ? hex('#f3ead6') : K[3]);
    for (let i = 0; i < w; i += 8) b.ellipse(6 + i, 14, 4, 2, ((i >> 3) & 1) ? hex('#f3ead6') : K[3]);
    b.hline(4, w, 20, M[3]);
    const cols = ['#ff6a5a', '#ffb03a', '#ffe14a', '#6fdc5a', '#3fc8e0', '#a66bff'];
    for (let k = 0; k < Math.floor((w - 12) / 12); k++) { const x = 10 + k * 12, sw = Math.round(Math.sin(f / 4 * 6.28 + k) * 1.5); b.vline(x, 20, 26, M[5]); b.ellipse(x + sw, 34, 5, 8, (xx, yy, dx, dy) => Math.hypot(dx, dy) > 0.65 ? hex('#3a2a20') : 0); b.rect(x - 3 + sw, 40, 6, 4, hex(cols[k % 6])); g.set(x + sw, 42, hex(cols[k % 6])); }
    box(b, 3, H - 30, w - 2, 16, 6, WD);
    for (let k = 0; k < 6; k++) b.rect(8 + k * (w - 16) / 6, H - 28, 8, 3, hex(cols[k]));
    return fin(b, g, Math.round(w / 2) + 2, H - 3);
  }));
  ART.snLoopStall.variants = [['#3fa7a0', 96], ['#c0405a', 64]];

  /* planche à découper (découper un sample) */
  ART.snCuttingBoard = () => C('sn:cut', () => {
    const b = PX.buf(44, 34);
    box(b, 2, 14, 40, 8, 4, WD); legs(b, 4, 38, 24, 31, WD);
    box(b, 6, 8, 30, 3, 6, R7('#d8b07a'));
    for (let i = 0; i < 26; i++) b.set(8 + i, 11 + Math.round(Math.sin(i * 1.3) * 2 * Math.sin(i / 8)), hex('#3a6a8a'));
    for (const x of [14, 22, 30]) b.vline(x, 8, 13, hex('#e25a5a'));
    b.line(34, 4, 40, 10, M[6]); b.rect(31, 2, 4, 3, WD[2]);
    return fin(b, null, 22, 31);
  });

  /* élastique géant tendu entre deux poteaux (caler un sample) */
  ART.snElastic = () => C('sn:elastic', () => anim(4, f => {
    const b = PX.buf(64, 40);
    for (const x of [4, 58]) { post(b, x, 4, 36, M); b.rect(x - 2, 35, 6, 3, M[2]); }
    const sag = [0, 3, 6, 3][f];
    for (let x = 6; x < 58; x++) { const u = (x - 6) / 52; const y = 12 + Math.round(Math.sin(u * Math.PI) * sag); b.set(x, y, hex('#e25a5a')); b.set(x, y + 1, hex('#a03030')); }
    PX.text3(b, '120', 4, 0, hex('#f3ead6')); PX.text3(b, '128', 50, 0, hex('#f3ead6'));
    return fin(b, null, 32, 37);
  }));

  /* balance de justice (cadre légal) */
  ART.snScales = () => C('sn:scales', () => {
    const b = PX.buf(48, 50); const G5 = R7('#c8a040');
    plinth(b, 14, 40, 20, 6, R7('#5a4a4a'));
    cyl(b, 22, 8, 4, 32, G5);
    b.line(6, 12, 42, 8, G5[4]); b.line(6, 13, 42, 9, G5[2]);
    for (const [x, y] of [[6, 12], [42, 8]]) { b.line(x, y, x - 5, y + 12, G5[3]); b.line(x, y, x + 5, y + 12, G5[3]); b.ellipse(x, y + 13, 7, 2.5, G5[4]); }
    b.rect(36, 16, 6, 4, hex('#f3ead6')); b.ellipse(6, 24, 3, 1.5, hex('#3a6a8a'));
    b.ellipse(24, 6, 3, 3, G5[5]);
    return fin(b, null, 24, 46);
  });

  /* hachoir de boucher sur son billot (chop) */
  ART.snCleaver = () => C('sn:cleaver', () => {
    const b = PX.buf(36, 36);
    cyl(b, 6, 14, 24, 16, WD); b.ellipse(18, 14, 12, 4, (x, y) => (Math.round(Math.hypot(x - 18, (y - 14) * 3)) & 1) ? WD[6] : WD[5]);
    b.poly([[14, 2], [28, 2], [28, 12], [14, 12]], (x, y) => rampPick(M, clamp(0.85 - (x - 14) / 30), x, y)); b.rect(6, 4, 9, 3, WD[2]);
    for (let k = 0; k < 4; k++) b.rect(8 + k * 5, 14, 3, 2, hex(['#ff6a5a', '#ffe14a', '#3fc8e0', '#a66bff'][k]));
    return fin(b, null, 18, 32);
  });

  /* machines en rayon (histoire du sampler) */
  ART.snShelfMachines = () => C('sn:shelfm', () => {
    const b = PX.buf(56, 58);
    box(b, 2, 2, 52, 50, 4, WD);
    for (let r = 0; r < 3; r++) { b.rect(4, 8 + r * 15, 48, 13, WD[1]); b.hline(4, 51, 21 + r * 15, WD[5]); }
    const mach = (x, y, w, h, c, k) => { const K = R7(c); box(b, x, y, w, h - 3, 3, K); for (let i = 0; i < k; i++) b.rect(x + 2 + i * 4, y + h - 3, 3, 2, i % 2 ? hex('#f3ead6') : hex('#e25a5a')); };
    mach(6, 12, 20, 9, '#c8c0b0', 4); mach(30, 13, 18, 8, '#3a3a4a', 4);
    mach(6, 27, 14, 9, '#5a5a62', 3); mach(23, 26, 26, 10, '#b8b0a0', 6);
    mach(6, 42, 24, 9, '#2a3a4a', 5); mach(34, 43, 14, 8, '#c07040', 3);
    return fin(b, null, 28, 55);
  });

  /* chaudron à sons qui bouillonne (transformer un sample) */
  ART.snCauldron = () => C('sn:cauld', () => anim(4, f => {
    const b = PX.buf(40, 40), g = PX.buf(40, 40); const K = R7('#3a3440');
    for (const [x0, x1] of [[6, 14], [34, 26]]) b.line(x0, 38, x1, 24, M[3]);
    b.ellipse(20, 26, 15, 11, (x, y, dx, dy) => rampPick(K, clamp(0.6 - dx * 0.3 - dy * 0.2), x, y));
    b.ellipse(20, 17, 14, 4, K[4]); b.ellipse(20, 17, 12, 3, hex('#7a4ad8')); g.ellipse(20, 17, 12, 3, hex('#a66bff'));
    for (let k = 0; k < 3; k++) { const x = 12 + k * 7 + (f + k) % 2, y = 15 - ((f + k * 2) % 4) * 3; b.ellipse(x, y, 1.5, 1.5, hex('#c8a0ff')); g.set(x, y, hex('#c8a0ff')); }
    b.ellipse(20, 38, 7, 2, hex('#ff8f3a')); g.ellipse(20, 38, 6, 2, hex('#ffb04a'));
    return fin(b, g, 20, 37);
  }));

  /* panier en libre-service (sons libres de droits) */
  ART.snBasket = () => C('sn:basket', () => {
    const b = PX.buf(36, 34);
    b.poly([[4, 12], [32, 12], [28, 30], [8, 30]], (x, y) => ((x + y) % 4 < 2) ? WD[5] : WD[3]);
    b.hline(3, 32, 12, WD[6]); b.ellipse(18, 6, 10, 7, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.8 && dy < 0.2 ? WD[4] : 0);
    for (let k = 0; k < 4; k++) b.rect(8 + k * 5, 9, 4, 4, hex(['#ff6a5a', '#ffe14a', '#6fdc5a', '#3fc8e0'][k]));
    b.rect(20, 18, 14, 7, hex('#f3ead6')); PX.text3(b, 'FREE', 21, 19, hex('#3a7a3a'));
    return fin(b, null, 18, 31);
  });

  /* clavier en bois (secret : un sampler à bandes) */
  ART.snWoodKeys = () => C('sn:woodk', () => {
    const b = PX.buf(52, 44); const K = R7('#8a5a3a');
    box(b, 2, 4, 48, 26, 8, K);
    b.rect(6, 8, 40, 6, K[1]); for (let k = 0; k < 8; k++) b.rect(8 + k * 5, 9, 3, 4, hex('#f3ead6'));
    b.rect(4, 22, 44, 6, hex('#f3ead6')); for (let k = 0; k < 15; k++) { b.vline(5 + k * 3, 22, 27, hex('#a09a90')); if (k % 7 !== 2 && k % 7 !== 6) b.rect(6 + k * 3, 22, 2, 3, INK); }
    b.rect(6, 38, 4, 4, K[1]); b.rect(42, 38, 4, 4, K[1]);
    return fin(b, null, 26, 41);
  });

  /* =============== SENTIER DES ENREGISTREURS =============== */
  /* micro géant à bonnette en fourrure (repère) */
  ART.snGiantMic = () => C('sn:gmic', () => anim(3, f => {
    const W = 72, H = 130; const b = PX.buf(W, H), g = PX.buf(W, H);
    plinth(b, 14, 112, 44, 10, R7('#5a5a66'));
    cyl(b, 33, 54, 6, 60, M);
    b.line(20, 112, 33, 90, M[3]); b.line(52, 112, 39, 90, M[3]);
    b.rect(28, 50, 16, 6, M[2]);
    // bonnette : ellipse poilue
    const FR = R7('#8a7a6a');
    for (let y = 4; y < 52; y++) for (let x = 6; x < 66; x++) { const dx = (x - 36) / 28, dy = (y - 28) / 23; const d = dx * dx + dy * dy; const fuzz = (hash2(x, y, 3 + f) - 0.5) * 0.25; if (d < 1 + fuzz) b.set(x, y, rampPick(FR, clamp(0.7 - dx * 0.25 - dy * 0.35 + (hash2(x, y >> 1, 9) - 0.5) * 0.3), x, y)); }
    gs(b, g, 36, 58, N.red);
    return fin(b, g, 36, 120);
  }));

  /* présentoir de micros */
  ART.snMicStand = () => C('sn:mics', () => {
    const b = PX.buf(48, 46);
    box(b, 2, 30, 44, 8, 4, WD);
    const mic = (x, h, k) => { b.vline(x, 30 - h, 30, M[4]); if (k === 0) { b.ellipse(x, 30 - h - 4, 3, 5, M[6]); for (let y = -8; y < 0; y += 2) b.hline(x - 2, x + 2, 30 - h + y, M[3]); } else if (k === 1) { b.rect(x - 2, 30 - h - 12, 4, 12, M[5]); b.rect(x - 2, 30 - h - 12, 4, 2, M[7]); } else b.ellipse(x, 30 - h - 4, 4, 4, hex('#3a3440')); };
    mic(8, 8, 0); mic(18, 12, 1); mic(28, 6, 2); mic(38, 10, 0);
    b.rect(4, 36, 40, 2, hex('#f3ead6'));
    return fin(b, null, 24, 43);
  });

  /* enregistreur de poche sur un piquet */
  ART.snRecorder = () => C('sn:rec', () => anim(2, f => {
    const b = PX.buf(22, 44), g = PX.buf(22, 44);
    post(b, 10, 20, 40, WD);
    box(b, 3, 4, 16, 14, 3, R7('#3a3a44'));
    b.rect(5, 9, 12, 5, hex('#1a2a20')); for (let k = 0; k < 8; k++) gs(b, g, 6 + k, 13 - ((k * 3 + f) % 4), GREEN);
    for (const x of [6, 15]) b.ellipse(x, 3, 2.5, 2, M[6]);
    gs(b, g, 16, 16, f ? N.red : hex('#5a2020'));
    return fin(b, g, 11, 41);
  }));

  /* petit micro à bonnette sur perche (objet) */
  ART.snFurMic = () => C('sn:fmic', () => {
    const b = PX.buf(40, 40);
    b.line(4, 36, 30, 10, M[5]); b.line(5, 36, 31, 10, M[2]);
    for (let y = 0; y < 16; y++) for (let x = 24; x < 40; x++) { const d = ((x - 32) / 8) ** 2 + ((y - 7) / 6) ** 2; if (d < 1 + (hash2(x, y, 2) - 0.5) * 0.4) b.set(x, y, rampPick(R7('#9a8a7a'), clamp(0.6 + (hash2(x, y, 5) - 0.5) * 0.4), x, y)); }
    b.line(4, 36, 2, 38, M[3]); b.line(4, 36, 8, 38, M[3]);
    return fin(b, null, 6, 38);
  });

  /* hydrophone : câble plongé depuis un poteau (objet rare) */
  ART.snHydrophone = () => C('sn:hydro', () => anim(3, f => {
    const b = PX.buf(30, 52), g = PX.buf(30, 52);
    post(b, 6, 6, 40, WD); b.rect(4, 4, 10, 3, WD[5]);
    for (let y = 6; y < 44; y++) b.set(13 + Math.round(Math.sin(y / 6) * 1.5), y, hex('#e8c040'));
    b.ellipse(13, 46, 4, 3, M[5]); gs(b, g, 13, 46, N.cyan);
    for (let k = 0; k < 2; k++) { const r = 5 + ((f + k * 2) % 3) * 3; b.ellipse(13, 47, r, r * 0.35, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.85 ? hex('#9fcdbd') : 0); }
    return fin(b, g, 8, 42);
  }));

  /* fichier à tiroirs ('closed') / tiroirs étiquetés ('labels') / tiroir entrouvert ('open') */
  ART.snDrawers = (kind = 'closed') => C('sn:draw' + kind, () => {
    const b = PX.buf(34, 50); const K = kind === 'labels' ? R7('#5a6a7a') : R7('#7a5a3a');
    box(b, 2, 2, 30, 42, 4, K);
    const rows = kind === 'labels' ? 6 : 4; const rh = Math.floor(40 / rows);
    for (let r = 0; r < rows; r++) { const y = 7 + r * rh; for (let c = 0; c < (kind === 'labels' ? 2 : 1); c++) { const w = kind === 'labels' ? 12 : 24, x = 5 + c * 13; b.rect(x, y, w, rh - 2, K[4]); b.hline(x, x + w - 1, y, K[5]); b.rect(x + w / 2 - 3, y + 2, 6, 2, hex('#f3ead6')); b.set(x + w / 2, y + rh - 4, M[6]); } }
    if (kind === 'open') { box(b, 3, 22, 28, 4, 4, K); b.rect(6, 22, 22, 3, hex('#d8c8a0')); for (let k = 0; k < 4; k++) b.vline(8 + k * 5, 20, 22, hex('#f3ead6')); }
    b.rect(4, 46, 4, 3, K[1]); b.rect(26, 46, 4, 3, K[1]);
    return fin(b, null, 17, 48);
  });
  ART.snDrawers.variants = [['closed'], ['labels'], ['open']];

  /* présentoir de cartes postales (presque rien : l'aube) */
  ART.snPostcards = () => C('sn:cards', () => {
    const b = PX.buf(30, 52);
    post(b, 14, 6, 48, M); b.rect(8, 47, 14, 3, M[2]);
    const sky = [['#ffb08a', '#ffe0a0'], ['#8ab0e0', '#e8f0f8'], ['#c890c0', '#ffd0a0']];
    for (let k = 0; k < 3; k++) { const y = 6 + k * 13; for (const s of [0, 1]) { const x = s ? 16 : 3; for (let j = 0; j < 10; j++) b.hline(x, x + 10, y + j, PX.mix(hex(sky[k][0]), hex(sky[k][1]), j / 10)); b.hline(x, x + 10, y + 8, hex('#3a6a8a')); b.ellipse(x + 6, y + 7, 2, 1.5, hex('#fff0a0')); } }
    return fin(b, null, 15, 49);
  });

  /* panneau « silence, nature » */
  ART.snSilenceSign = () => C('sn:silence', () => {
    const b = PX.buf(40, 44);
    post(b, 19, 18, 40, WD);
    box(b, 2, 2, 36, 16, 3, R7('#3f7a55'));
    PX.text3(b, 'SILENCE', 6, 6, hex('#f3ead6')); PX.text3(b, 'NATURE', 8, 12, hex('#c8e8a0'));
    b.ellipse(33, 9, 3, 3, hex('#f3ead6')); b.vline(33, 7, 10, INK); b.set(33, 11, INK);
    return fin(b, null, 20, 41);
  });

  /* carnet d'oiseaux sur un pupitre (secret) */
  ART.snBirdBook = () => C('sn:birdbk', () => {
    const b = PX.buf(30, 44);
    lectern(b, 15, 18, 40);
    b.poly([[7, 24], [23, 24], [22, 18], [8, 18]], hex('#f3ead6')); b.vline(15, 18, 24, hex('#c8c0b0'));
    b.ellipse(11, 21, 2, 1.5, hex('#6a8ab0')); b.set(13, 20, hex('#e25a5a'));
    for (let k = 0; k < 3; k++) b.hline(17, 21, 19 + k * 2, hex('#8a8a9a'));
    // oiseau perché
    b.ellipse(22, 14, 3, 2.4, hex('#7a5a3a')); b.set(25, 13, hex('#e8a040')); b.set(23, 13, INK); b.ellipse(21, 13, 1.5, 1.5, hex('#c86a40'));
    return fin(b, null, 15, 41);
  });

  /* =============== OBSERVATOIRE FM =============== */
  /* coupole aux six opérateurs (repère) : six hublots qui s'allument tour à tour */
  ART.snDome = () => C('sn:dome', () => anim(6, f => {
    const W = 136, H = 132; const b = PX.buf(W, H), g = PX.buf(W, H); const S5 = R7('#d8d4cc'), DM = R7('#8a9aa8');
    box(b, 14, 64, 108, 52, 8, S5, { tex: (i, j) => (hash2(i >> 3, j >> 2, 3) - 0.5) * 0.05 });
    b.ellipse(68, 64, 52, 52, (x, y, dx, dy) => dy > 0 ? 0 : rampPick(DM, clamp(0.8 - dx * 0.35 - dy * 0.1 + ((Math.round(dx * 10) & 1) ? 0.04 : 0)), x, y));
    b.rect(60, 14, 16, 50, hex('#1a2030')); for (let y = 14; y < 64; y += 6) b.hline(60, 75, y, hex('#2a3448'));
    // lunette qui dépasse
    for (let k = 0; k < 22; k++) b.rect(64 + k, 22 - k, 4, 5, M[k < 4 ? 6 : 4]);
    // six opérateurs
    for (let k = 0; k < 6; k++) { const x = 24 + k * 17; const on = k === f || k === (f + 3) % 6; b.ellipse(x, 84, 5, 5, M[2]); b.ellipse(x, 84, 3.6, 3.6, on ? hex('#ffd84f') : hex('#3a4458')); if (on) g.ellipse(x, 84, 4, 4, hex('#ffd84f')); PX.text3(b, String(k + 1), x - 1, 92, M[2]); }
    b.rect(60, 98, 16, 18, hex('#3a3040')); b.rect(61, 99, 14, 17, hex('#5a4a3a'));
    PX.text3(b, 'OBSERVATOIRE FM', 38, 70, hex('#3a3a5a'));
    return fin(b, g, 68, 120);
  }));

  /* deux planètes en orbite (principe de la FM) */
  ART.snOrrery = () => C('sn:orrery', () => anim(8, f => {
    const b = PX.buf(52, 56), g = PX.buf(52, 56); const G5 = R7('#c8a040');
    plinth(b, 14, 44, 24, 6, R7('#5a4a5a'));
    cyl(b, 24, 28, 4, 16, G5);
    b.ellipse(26, 22, 22, 7, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.9 ? G5[3] : 0);
    const a = f / 8 * Math.PI * 2; const px = Math.round(26 + Math.cos(a) * 21), py = Math.round(22 + Math.sin(a) * 7);
    PX.shadeBlob(b, 26, 20, 8, 8, R7('#e8a040'));
    PX.shadeBlob(b, px, py - 1, 4, 4, R7('#52a0e0')); g.ellipse(26, 20, 6, 6, hex('#ffb04a'));
    return fin(b, g, 26, 52);
  }));

  /* cloche de bronze (le ratio) */
  ART.snBell = () => C('sn:bell', () => anim(2, f => {
    const b = PX.buf(44, 58); const G5 = R7('#b88a3a');
    for (const x of [4, 36]) { b.rect(x, 6, 4, 50, WD[3]); b.vline(x, 6, 55, WD[5]); }
    b.rect(2, 4, 40, 4, WD[4]); b.hline(2, 41, 4, WD[6]);
    const t = f ? 1 : -1;
    b.poly([[13 + t, 14], [31 + t, 14], [35 + t, 40], [9 + t, 40]], (x, y) => rampPick(G5, clamp(0.8 - (x - 9) / 40 - (y - 14) / 120), x, y));
    b.ellipse(22 + t, 14, 9, 4, G5[5]); b.ellipse(22 + t, 40, 13, 3, G5[2]); b.hline(10 + t, 34 + t, 34, G5[1]);
    b.ellipse(22 + t * 2, 43, 3, 3, G5[3]);
    PX.text3(b, '1:2', 17 + t, 24, G5[1]);
    return fin(b, null, 22, 55);
  }));

  /* clavier beige et brun (DX7) */
  ART.snDX7 = () => C('sn:dx7', () => anim(2, f => {
    const b = PX.buf(56, 36), g = PX.buf(56, 36); const K = R7('#5a4a3a');
    legs(b, 8, 44, 18, 33, M);
    box(b, 2, 2, 52, 8, 6, K);
    b.rect(6, 4, 14, 4, hex('#1a2a1a')); PX.text3(g, 'E.PIANO', 6, 4, GREEN); PX.text3(b, 'E.PIANO', 6, 4, f ? GREEN : GDIM);
    for (let k = 0; k < 8; k++) b.rect(24 + k * 3, 4, 2, 2, hex(['#c8c0a0', '#6ad0c0', '#e8a060'][k % 3]));
    b.rect(4, 10, 48, 7, hex('#e8dcc0')); for (let k = 0; k < 16; k++) { b.vline(5 + k * 3, 10, 16, hex('#a8a090')); if (k % 7 !== 2 && k % 7 !== 6) b.rect(6 + k * 3, 10, 2, 4, K[1]); }
    PX.text3(b, 'DX7', 44, 3, hex('#c8a870'));
    return fin(b, g, 28, 33);
  }));

  /* carte des constellations (opérateurs et algorithmes) */
  ART.snStarMap = () => C('sn:stars', () => anim(2, f => {
    const b = PX.buf(44, 54), g = PX.buf(44, 54);
    for (const x of [6, 36]) post(b, x, 26, 50, WD);
    b.rect(2, 2, 40, 28, WD[3]); b.rect(4, 4, 36, 24, hex('#1a2040'));
    const st = [[8, 8], [14, 14], [20, 10], [26, 18], [32, 8], [34, 22]];
    for (let k = 0; k + 1 < st.length; k++) if (k !== 2) b.line(st[k][0], st[k][1], st[k + 1][0], st[k + 1][1], hex('#4a5a8a'));
    st.forEach(([x, y], k) => { gs(b, g, x, y, (k + f) % 3 ? hex('#fff0b0') : N.cyan); PX.text3(b, String(k + 1), x + 2, y + 1, hex('#6a7aa0')); });
    return fin(b, g, 22, 51);
  }));

  /* cahier de recettes sur un pupitre (programmer un son DX) */
  ART.snRecipeBook = () => C('sn:recipe', () => {
    const b = PX.buf(30, 44);
    lectern(b, 15, 18, 40);
    b.poly([[6, 24], [24, 24], [23, 17], [7, 17]], hex('#f3ead6')); b.vline(15, 17, 24, hex('#c8c0b0'));
    PX.text3(b, 'DX', 8, 18, hex('#c0403a')); for (let k = 0; k < 3; k++) b.hline(17, 22, 18 + k * 2, hex('#8a8a9a'));
    b.rect(14, 15, 2, 4, hex('#e25a5a'));
    return fin(b, null, 15, 41);
  });

  /* parchemin scellé (secret : un brevet en or) */
  ART.snScroll = () => C('sn:scroll', () => {
    const b = PX.buf(30, 34);
    box(b, 3, 16, 24, 6, 4, R7('#5a3a4a'));
    b.rect(6, 6, 18, 12, hex('#e8d8a8')); b.ellipse(6, 12, 2, 6, hex('#c8b888')); b.ellipse(24, 12, 2, 6, hex('#c8b888'));
    for (let k = 0; k < 3; k++) b.hline(9, 20, 8 + k * 2, hex('#8a7a5a'));
    b.ellipse(15, 15, 3, 3, hex('#c0302a')); b.set(15, 15, hex('#ffd84f'));
    b.rect(5, 26, 3, 5, R7('#5a3a4a')[1]); b.rect(22, 26, 3, 5, R7('#5a3a4a')[1]);
    return fin(b, null, 15, 31);
  });

  /* grand télescope à ondes (objet) */
  ART.snBigTelescope = () => C('sn:btele', () => {
    const b = PX.buf(56, 60); const K = R7('#e8e2d6');
    b.line(28, 36, 14, 57, M[3]); b.line(28, 36, 42, 57, M[3]); b.line(28, 36, 28, 57, M[2]);
    for (let k = 0; k < 34; k++) { const x = 8 + k, y = 34 - Math.round(k * 0.85); b.rect(x, y, 4, 8 - (k > 26 ? 2 : 0), K[k < 4 ? 6 : 4]); b.set(x, y, K[6]); }
    b.ellipse(44, 7, 6, 6, M[3]); b.ellipse(44, 7, 4, 4, hex('#3a4a7a'));
    for (let k = 0; k < 3; k++) b.set(48 + k * 2, 2 - k, N.cyan);
    return fin(b, null, 28, 57);
  });

  /* =============== DUNES GRANULAIRES =============== */
  /* sablier géant qui chante (repère) */
  ART.snHourglass = () => C('sn:hglass', () => anim(6, f => {
    const W = 64, H = 120; const b = PX.buf(W, H), g = PX.buf(W, H); const WD5 = WD;
    box(b, 4, 4, 56, 4, 6, WD5); box(b, 4, 104, 56, 4, 6, WD5);
    for (const x of [6, 54]) { cyl(b, x, 14, 4, 90, WD5); }
    const hw = y => { const u = (y - 14) / 90; return 3 + Math.abs(u - 0.5) * 2 * 20; };
    for (let y = 14; y < 104; y++) { const w = hw(y); for (let x = Math.round(32 - w); x <= Math.round(32 + w); x++) b.set(x, y, PX.mix(hex('#a8c8d8'), hex('#e8f4f8'), clamp(0.3 + (x - 32 + w) / (4 * w)))); }
    const lvl = f / 6;
    for (let y = 14; y < 59; y++) if (y > 26 + lvl * 26) { const w = hw(y) - 1; for (let x = Math.round(32 - w); x <= Math.round(32 + w); x++) b.set(x, y, rampPick(SA, clamp(0.7 - (x - 32 + w) / (6 * w)), x, y)); }
    for (let y = 104; y > 59; y--) if (y > 100 - lvl * 22 - 6) { const w = hw(y) - 1; for (let x = Math.round(32 - w); x <= Math.round(32 + w); x++) b.set(x, y, rampPick(SA, clamp(0.7 - (x - 32 + w) / (6 * w)), x, y)); }
    for (let y = 59; y < 98; y += 3) gs(b, g, 32 + ((y + f) % 2), y + (f % 3), hex('#f8e8b0'));
    for (let k = 0; k < 3; k++) gs(b, g, 10 + k * 22, 2 - (f + k) % 2, hex('#ffe08a'));
    b.line(16, 30, 22, 80, hex('#ffffff'));
    return fin(b, g, 32, 114);
  }));

  /* poignée de sable : main sculptée qui laisse filer les grains */
  ART.snSandHand = () => C('sn:hand', () => anim(3, f => {
    const b = PX.buf(34, 44), g = PX.buf(34, 44); const SK = R7('#c8a878');
    plinth(b, 6, 32, 22, 6, R7('#7a6a5a'));
    PX.shadeBlob(b, 17, 18, 9, 8, SK);
    for (let k = 0; k < 4; k++) b.rect(9 + k * 4, 6 + (k === 0 ? 4 : 0), 3, 10, SK[k === 0 ? 4 : 3]);
    for (let k = 0; k < 4; k++) gs(b, g, 15 + (k % 2), 26 + k * 2 - (f % 2), hex('#f0d890'));
    return fin(b, g, 17, 40);
  }));

  /* tamis à sable (taille et densité des grains) */
  ART.snSandSieve = () => C('sn:ssieve', () => {
    const b = PX.buf(40, 34);
    sandMound(b, 20, 29, 16, 4);
    b.ellipse(20, 12, 17, 7, WD[3]); b.ellipse(20, 11, 17, 7, WD[5]);
    b.ellipse(20, 12, 14, 5, (x, y) => ((x + y) & 1) ? hex('#8a8494') : hex('#c8a878'));
    for (let k = 0; k < 6; k++) b.set(12 + k * 3, 20 + (k % 3) * 2, hex('#e8c888'));
    return fin(b, null, 20, 31);
  });

  /* accordéon de sable (étirer sans changer la hauteur) */
  ART.snAccordion = () => C('sn:accord', () => anim(4, f => {
    const b = PX.buf(56, 36); const K = R7('#c04040');
    sandMound(b, 28, 31, 26, 4);
    const ext = [0, 4, 8, 4][f], w = 30 + ext, x0 = 28 - w / 2;
    box(b, Math.round(x0) - 6, 8, 8, 18, 3, K); box(b, Math.round(x0 + w) - 2, 8, 8, 18, 3, K);
    for (let x = Math.round(x0) + 2; x < Math.round(x0 + w) - 2; x++) { const fold = ((x - x0) * 6 / w) % 2 < 1; for (let y = 10; y < 28; y++) b.set(x, y, rampPick(SA, clamp((fold ? 0.75 : 0.45) - (y - 10) / 60), x, y)); }
    for (let k = 0; k < 4; k++) b.set(Math.round(x0) - 3, 12 + k * 4, hex('#f3ead6'));
    return fin(b, null, 28, 33);
  }));

  /* dune ondulée (créer une texture) */
  ART.snRippleDune = () => C('sn:ripple', () => {
    const b = PX.buf(72, 30);
    PX.shadeBlob(b, 36, 22, 34, 10, SA, { amb: 0.32 });
    for (let k = 0; k < 7; k++) for (let x = 8; x < 64; x++) { const y = 15 + k * 2 + Math.round(Math.sin(x / 5 + k) * 1.2); if (b.get(x, y)) b.set(x, y, SA[2]); }
    b.rect(0, 26, 72, 4, 0); PX.shadeBlob(b, 36, 24, 34, 4, SA, { amb: 0.2 });
    return fin(b, null, 36, 27);
  });

  /* trois bustes de sable (Gabor, Xenakis, Roads) */
  ART.snBusts = () => C('sn:busts', () => {
    const b = PX.buf(64, 40);
    for (let k = 0; k < 3; k++) { const cx = 11 + k * 21; box(b, cx - 8, 26, 16, 6, 4, R7('#8a7a6a')); PX.shadeBlob(b, cx, 21, 7, 5, SA); PX.shadeBlob(b, cx, 11, 5, 6, SA); b.set(cx - 2, 10, SA[2]); b.set(cx + 2, 10, SA[2]); if (k === 1) b.rect(cx - 4, 8, 8, 2, hex('#3a3a4a')); }
    return fin(b, null, 32, 37);
  });

  /* curseur planté sur la dune (tête de lecture) */
  ART.snCursor = () => C('sn:cursor', () => anim(2, f => {
    const b = PX.buf(30, 64), g = PX.buf(30, 64);
    sandMound(b, 15, 58, 12, 4);
    b.vline(14, 10, 56, N.yellow); b.vline(15, 10, 56, hex('#c8a020')); g.vline(14, 10, 56, N.yellow);
    b.poly([[6, 2], [24, 2], [15, 12]], hex('#ffd84f')); g.poly([[8, 3], [22, 3], [15, 10]], hex('#ffd84f'));
    if (f) { gs(b, g, 18, 30, N.white); gs(b, g, 11, 44, N.white); }
    return fin(b, g, 15, 59);
  }));

  /* médaille dans le sable (secret) */
  ART.snMedal = () => C('sn:medal', () => anim(3, f => {
    const b = PX.buf(26, 18), g = PX.buf(26, 18);
    sandMound(b, 13, 12, 12, 5);
    b.ellipse(13, 9, 5, 4, (x, y, dx, dy) => rampPick(R7('#e0b040'), clamp(0.8 - dx * 0.4 - dy * 0.3), x, y));
    b.line(10, 4, 8, 0, hex('#4f7fe0')); b.line(16, 4, 18, 0, hex('#e25a5a'));
    gs(b, g, 11 + f, 7, N.white);
    return fin(b, g, 13, 15);
  }));

  /* =============== LABO DU CODE =============== */
  /* terminal géant à l'écran vert (repère) */
  ART.snTerminal = () => C('sn:term', () => anim(4, f => {
    const W = 120, H = 116; const b = PX.buf(W, H), g = PX.buf(W, H); const K = R7('#c8c0a8');
    plinth(b, 8, 90, 104, 16, R7('#4a4a56'));
    box(b, 14, 6, 92, 76, 10, K);
    b.rect(22, 22, 76, 54, K[1]); b.rect(24, 24, 72, 50, hex('#081408'));
    const lines = ['OSC~ 440', '*~ 0.5', 'DAC~', '> PLAY', 'LOOP 4', 'SEQ 1 0 1'];
    for (let k = 0; k < 6; k++) { const s = lines[(k + f) % 6]; PX.text3(b, s, 27, 27 + k * 7, GREEN); PX.text3(g, s, 27, 27 + k * 7, GREEN); }
    if (f % 2) gr(b, g, 27 + 4 * 5, 69, 3, 5, GREEN);
    g.rect(24, 24, 72, 50, hex('#0a3a14'));
    box(b, 18, 84, 84, 4, 4, K); for (let k = 0; k < 16; k++) b.rect(21 + k * 5, 85, 4, 2, K[5]);
    return fin(b, g, 60, 106);
  }));

  /* trois boîtes reliées (premier patch Pure Data) */
  ART.snPatchBoxes = () => C('sn:pd', () => anim(2, f => {
    const b = PX.buf(52, 50), g = PX.buf(52, 50);
    for (const x of [6, 44]) post(b, x, 30, 46, M);
    b.rect(2, 2, 48, 32, hex('#f3ead6')); b.rect(2, 2, 48, 2, M[5]);
    const bx = (x, y, s) => { b.rect(x, y, 4 * s.length + 4, 7, INK); b.rect(x + 1, y + 1, 4 * s.length + 2, 5, hex('#f3ead6')); PX.text3(b, s, x + 2, y + 1, INK); };
    bx(6, 6, 'OSC~'); bx(18, 16, '*~'); bx(8, 25, 'DAC~');
    b.line(8, 13, 20, 16, INK); b.line(20, 23, 12, 25, INK);
    gs(b, g, 14 + f * 4, 14, N.cyan);
    return fin(b, g, 26, 47);
  }));

  /* rouleau de nombres (un oscillateur en code) */
  ART.snNumberRoll = () => C('sn:nroll', () => anim(3, f => {
    const b = PX.buf(44, 40);
    box(b, 2, 24, 40, 6, 6, WD);
    b.ellipse(10, 14, 6, 8, M[4]); b.ellipse(10, 14, 3, 5, M[2]);
    b.rect(10, 6, 30, 16, hex('#f3ead6'));
    for (let k = 0; k < 3; k++) PX.text3(b, ['0.71', '1.00', '0.71', '0.00', '-0.7'][(k + f) % 5], 14 + (k % 2) * 12, 8 + k * 5, hex('#3a3a5a'));
    return fin(b, null, 22, 37);
  }));

  /* ordinateur à bandes (Max Mathews et MUSIC) */
  ART.snTapeComputer = () => C('sn:tapec', () => anim(4, f => {
    const b = PX.buf(64, 64), g = PX.buf(64, 64); const K = R7('#8a9aa0');
    box(b, 2, 4, 28, 52, 4, K); box(b, 34, 4, 28, 52, 4, K);
    for (const x of [16, 48]) for (const y of [16, 34]) { b.ellipse(x, y, 8, 8, (xx, yy, dx, dy) => { const d = Math.hypot(dx, dy); if (d < 0.25) return M[6]; return (Math.round((Math.atan2(dy, dx) + f * (x > 30 ? -0.8 : 0.8)) * 2) & 1) ? hex('#5a4a3a') : hex('#3a2a20'); }); }
    for (let k = 0; k < 6; k++) gs(b, g, 8 + k * 4, 48, (k + f) % 3 === 0 ? N.yellow : hex('#5a5a20'));
    for (let k = 0; k < 6; k++) gs(b, g, 40 + k * 4, 48, (k + f) % 2 ? N.red : hex('#5a2020'));
    PX.text3(b, 'MUSIC', 38, 51, INK);
    return fin(b, g, 32, 60);
  }));

  /* station météo chantante (relier code et son) */
  ART.snWeatherStation = () => C('sn:meteo', () => anim(4, f => {
    const b = PX.buf(40, 76), g = PX.buf(40, 76);
    post(b, 19, 10, 72, M); b.rect(13, 71, 14, 3, M[2]);
    const a = f * Math.PI / 4; for (let k = 0; k < 3; k++) { const aa = a + k * 2.09; const x = Math.round(20 + Math.cos(aa) * 9), y = Math.round(8 + Math.sin(aa) * 3); b.line(20, 8, x, y, M[5]); b.ellipse(x, y, 2.4, 2, M[6]); }
    box(b, 8, 34, 24, 14, 3, R7('#f3ead6')); for (let k = 0; k < 4; k++) b.hline(10, 29, 38 + k * 3, hex('#c8c0b0'));
    b.rect(26, 20, 8, 3, hex('#e25a5a')); b.poly([[34, 18], [38, 21], [34, 24]], hex('#e25a5a'));
    gs(b, g, 15, 51, N.green); b.ellipse(24, 54, 4, 4, M[2]); b.ellipse(24, 54, 2, 2, M[5]);
    if (f % 2) { gs(b, g, 30, 52, N.pink); gs(b, g, 31, 50, N.pink); }
    return fin(b, g, 20, 73);
  }));

  /* écran projeté (live coding) : toile sur trépied */
  ART.snProjScreen = () => C('sn:pscreen', () => anim(4, f => {
    const b = PX.buf(64, 64), g = PX.buf(64, 64);
    b.line(32, 40, 18, 61, M[3]); b.line(32, 40, 46, 61, M[3]); b.vline(32, 6, 60, M[4]);
    b.rect(2, 2, 60, 4, M[5]); b.rect(4, 6, 56, 36, hex('#e8e8f0'));
    const code = ['D1 $ S "BD*2"', '# SPEED 2', 'D2 $ N "0 3"', '  # S "SUP"'];
    for (let k = 0; k < 4; k++) { const s = code[k].slice(0, 13); PX.text3(b, s, 7, 9 + k * 7, k === f ? hex('#c0403a') : hex('#2a2a4a')); }
    g.rect(4, 6, 56, 36, hex('#d8e0ff'));
    return fin(b, g, 32, 61);
  }));

  /* gros bouton d'arrêt rouge */
  ART.snStopButton = () => C('sn:stop', () => anim(2, f => {
    const b = PX.buf(30, 40), g = PX.buf(30, 40);
    box(b, 5, 16, 20, 18, 5, R7('#ffd84f'));
    for (let k = 0; k < 4; k++) b.line(5 + k * 6, 37, 9 + k * 6, 21, INK);
    b.ellipse(15, 14, 9, 5, M[2]); b.ellipse(15, 11 + f, 8, 5, (x, y, dx, dy) => rampPick(R7('#e02a2a'), clamp(0.8 - dx * 0.3 - dy * 0.4), x, y));
    if (!f) g.ellipse(15, 11, 6, 3, hex('#ff4a4a'));
    PX.text3(b, 'STOP', 8, 26, INK);
    return fin(b, g, 15, 37);
  }));

  /* œil rouge sur un écran (secret) */
  ART.snHAL = () => C('sn:hal', () => anim(3, f => {
    const b = PX.buf(30, 48), g = PX.buf(30, 48);
    box(b, 3, 2, 24, 40, 4, R7('#3a3a44'));
    b.rect(6, 6, 18, 6, hex('#c8c0b0')); PX.text3(b, 'HAL', 9, 7, INK);
    b.ellipse(15, 26, 8, 8, M[6]); b.ellipse(15, 26, 6.5, 6.5, hex('#1a0a0a'));
    const r = [3, 4, 3.5][f]; b.ellipse(15, 26, r, r, hex('#e02020')); b.ellipse(15, 26, 1.5, 1.5, hex('#ffd84f')); g.ellipse(15, 26, r + 1, r + 1, hex('#ff2a2a'));
    return fin(b, g, 15, 45);
  }));

  /* petit terminal rétro (objet) */
  ART.snMiniTerminal = () => C('sn:mterm', () => anim(2, f => {
    const b = PX.buf(36, 34), g = PX.buf(36, 34); const K = R7('#c8c0a8');
    box(b, 3, 18, 30, 8, 4, WD); legs(b, 6, 28, 28, 31, WD);
    box(b, 8, 2, 20, 16, 4, K); b.rect(11, 7, 14, 9, hex('#081408'));
    for (let k = 0; k < 3; k++) b.hline(12, 12 + 4 + ((k * 5 + f * 3) % 8), 8 + k * 3, GREEN), g.hline(12, 16, 8 + k * 3, GREEN);
    b.rect(8, 19, 20, 3, K[5]);
    return fin(b, g, 18, 31);
  }));

  /* =============== FORÊT MODULAIRE =============== */
  /* arbre-rack : tronc couvert de modules et de câbles (repère si big) */
  ART.snRackTree = (big = true) => C('sn:racktree' + big, () => anim(4, f => {
    const W = big ? 112 : 48, H = big ? 150 : 76; const b = PX.buf(W, H), g = PX.buf(W, H); const cx = W / 2;
    const tw = big ? 30 : 14, top = big ? 54 : 30;
    // houppier
    const L = RAMPS.leafB;
    const blobs = big ? [[cx - 26, 34, 26, 20], [cx + 24, 30, 26, 20], [cx, 20, 32, 20], [cx, 44, 34, 16]] : [[cx, 18, 20, 16]];
    for (const [x, y, rx, ry] of blobs) PX.shadeBlob(b, x, y, rx, ry, L, { tex: (xx, yy) => (hash2(xx >> 1, yy >> 1, 4) - 0.5) * 0.3 });
    // tronc
    for (let y = top; y < H - 4; y++) { const w = tw + (y > H - 14 ? (y - H + 14) : 0); for (let x = Math.round(cx - w / 2); x < Math.round(cx + w / 2); x++) { const u = (x - cx + w / 2) / w; b.set(x, y, rampPick(WD, clamp(0.35 + 0.35 * Math.cos((u - 0.3) * Math.PI) + (hash2(x, y >> 2, 6) - 0.5) * 0.12), x, y)); } }
    // modules vissés
    const rows = big ? 4 : 2; const mw = big ? 22 : 10;
    for (let r = 0; r < rows; r++) { const y = top + 8 + r * (big ? 18 : 16); b.rect(Math.round(cx - mw / 2) - 1, y - 1, mw + 2, (big ? 14 : 12) + 2, M[1]); for (let m = 0; m < (big ? 3 : 1); m++) { const mx = Math.round(cx - mw / 2) + m * 7 + (big ? 1 : 2), K = R7(['#c8c8d0', '#2c2c3a', '#c8a070'][(m + r) % 3]); b.rect(mx, y, big ? 6 : 6, big ? 14 : 12, K[3]); b.vline(mx, y, y + (big ? 13 : 11), K[5]); for (let k = 0; k < 3; k++) b.set(mx + 2, y + 2 + k * 4, M[6]); gs(b, g, mx + 4, y + 2, ((r + m + f) % 3) ? N.red : N.green); } }
    // câbles
    const cols = ['#ff4fa0', '#ffd84f', '#52f2ff', '#78ff8a', '#ff8f3a'];
    for (let k = 0; k < (big ? 6 : 2); k++) { const x0 = Math.round(cx - mw / 2 + 2 + (k * 7) % mw), y0 = top + 12 + (k * 13) % (rows * 16), x1 = k % 2 ? 4 : W - 4, y1 = H - 6 - (k * 5) % 20; for (let s = 0; s <= 30; s++) { const u = s / 30; const x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 10); b.set(x, y, hex(cols[k % 5])); } }
    return fin(b, g, cx, H - 3);
  }));
  ART.snRackTree.variants = [[false]];

  /* liane-câble entre deux piquets */
  ART.snCableVine = () => C('sn:vine', () => anim(2, f => {
    const b = PX.buf(64, 56), g = PX.buf(64, 56);
    for (const x of [4, 58]) { post(b, x, 4, 52, WD); b.rect(x - 2, 6, 6, 8, R7('#c8c8d0')[3]); gs(b, g, x, 8, N.yellow); }
    for (let x = 6; x < 58; x++) { const u = (x - 6) / 52; const y = 12 + Math.round(Math.sin(u * Math.PI) * 18); b.set(x, y, hex('#ff4fa0')); b.set(x, y + 1, hex('#a02a60')); if (x % 7 === 0) { b.set(x, y + 2, RAMPS.leaf[5]); b.set(x + 1, y + 3, RAMPS.leaf[4]); } }
    gs(b, g, 6 + ((f * 26) % 52), 12 + Math.round(Math.sin(((f * 26) % 52) / 52 * Math.PI) * 18), N.white);
    return fin(b, g, 32, 53);
  }));

  /* feu tricolore (CV et gate) */
  ART.snTrafficLight = () => C('sn:traffic', () => anim(3, f => {
    const b = PX.buf(20, 66), g = PX.buf(20, 66);
    post(b, 9, 30, 62, M); b.rect(5, 61, 10, 3, M[2]);
    box(b, 3, 2, 14, 28, 3, R7('#2c2c3a'));
    const cols = [N.red, N.yellow, N.green]; for (let k = 0; k < 3; k++) { const on = k === f; b.ellipse(10, 9 + k * 8, 3.4, 3.4, on ? cols[k] : PX.mix(cols[k], INK, 0.75)); if (on) g.ellipse(10, 9 + k * 8, 3, 3, cols[k]); }
    PX.text3(b, 'CV', 4, 34, hex('#f3ead6'));
    return fin(b, g, 10, 63);
  }));

  /* règle graduée en HP (format Eurorack) */
  ART.snRuler = () => C('sn:ruler', () => {
    const b = PX.buf(70, 30);
    legs(b, 8, 60, 14, 27, WD);
    box(b, 2, 4, 66, 6, 4, R7('#e8d070'));
    for (let x = 4; x < 66; x += 2) b.vline(x, 4, x % 10 === 4 ? 8 : 6, INK);
    PX.text3(b, '84 HP', 26, 11, R7('#e8d070')[1]);
    return fin(b, null, 35, 27);
  });

  /* arbre holographique (VCV Rack) */
  ART.snHoloTree = () => C('sn:holo', () => anim(4, f => {
    const b = PX.buf(56, 80), g = PX.buf(56, 80);
    b.ellipse(28, 74, 14, 4, M[2]); b.ellipse(28, 73, 12, 3, M[4]); gs(b, g, 28, 73, N.cyan);
    const c = PX.mix(N.cyan, N.white, 0.2);
    for (let y = 6; y < 72; y++) { const on = (y + f * 2) % 4 !== 0; if (!on) continue; const w = y < 48 ? Math.round(22 * Math.sin((y - 6) / 42 * Math.PI)) : 2; for (let x = 28 - w; x <= 28 + w; x++) if ((x + y) % 3 === 0 || x === 28 - w || x === 28 + w) { b.set(x, y, PX.mix(c, hex('#1a3a5a'), 0.5)); g.set(x, y, c); } }
    for (let k = 0; k < 4; k++) gr(b, g, 20 + (k % 2) * 10, 16 + k * 8, 6, 5, hex('#52f2ff'));
    return fin(b, g, 28, 75);
  }));

  /* coucou qui joue tout seul (patch génératif) */
  ART.snCuckoo = () => C('sn:cuckoo', () => anim(4, f => {
    const b = PX.buf(36, 66), g = PX.buf(36, 66); const K = R7('#7a4a2a');
    post(b, 17, 34, 62, WD);
    b.poly([[2, 14], [34, 14], [18, 0]], K[4]); b.hline(2, 33, 14, K[2]);
    box(b, 5, 14, 26, 20, 3, K);
    b.ellipse(18, 22, 6, 6, hex('#f3ead6')); b.line(18, 22, 18 + (f % 2 ? 3 : 0), 18 + (f % 2 ? 1 : 0), INK);
    if (f === 2) { b.rect(15, 15, 6, 4, hex('#ffd84f')); b.set(20, 16, hex('#ff8f3a')); gs(b, g, 24, 12, N.pink); gs(b, g, 25, 10, N.pink); }
    b.vline(11, 34, 46, M[4]); b.ellipse(11, 48, 2, 3, hex('#d8b048')); b.vline(25, 34, 42, M[4]); b.ellipse(25, 44, 2, 3, hex('#d8b048'));
    return fin(b, g, 18, 63);
  }));

  /* boussole à deux aiguilles (côte Est, côte Ouest) */
  ART.snCompass = () => C('sn:compass', () => anim(4, f => {
    const b = PX.buf(40, 40);
    plinth(b, 6, 24, 28, 8, R7('#6a6a78'));
    b.ellipse(20, 18, 15, 8, R7('#b88a3a')[2]); b.ellipse(20, 17, 13, 7, hex('#f3ead6'));
    PX.text3(b, 'E', 31, 15, INK); PX.text3(b, 'O', 6, 15, INK);
    const a = Math.sin(f / 4 * 6.28) * 0.3;
    b.line(20, 17, Math.round(20 + Math.cos(a) * 11), Math.round(17 + Math.sin(a) * 5), hex('#c0302a'));
    b.line(20, 17, Math.round(20 - Math.cos(-a) * 11), Math.round(17 - Math.sin(-a) * 5), hex('#3a5aa0'));
    b.set(20, 17, INK);
    return fin(b, null, 20, 36);
  }));

  /* vieux standard téléphonique (secret : d'où vient « patch » ?) */
  ART.snSwitchboard = () => C('sn:switch', () => {
    const b = PX.buf(48, 52); const K = R7('#5a3a2a');
    box(b, 2, 2, 44, 44, 5, K);
    b.rect(6, 8, 36, 20, hex('#2a1a14'));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) b.set(9 + c * 4, 11 + r * 5, hex('#d8b048'));
    const cols = ['#e25a5a', '#ffd84f', '#3f7a9a'];
    for (let k = 0; k < 3; k++) { const x0 = 9 + k * 8, y0 = 11 + k * 5; for (let s = 0; s <= 20; s++) { const u = s / 20; b.set(Math.round(x0 + (12 + k * 4 - x0) * u), Math.round(y0 + (34 - y0) * u + Math.sin(u * 3.14) * 4), hex(cols[k])); } }
    box(b, 4, 30, 40, 4, 6, K);
    b.rect(6, 46, 4, 4, K[1]); b.rect(38, 46, 4, 4, K[1]);
    return fin(b, null, 24, 49);
  });

  /* câble doré enroulé (objet rare) */
  ART.snGoldCable = () => C('sn:gcable', () => anim(3, f => {
    const b = PX.buf(30, 24), g = PX.buf(30, 24); const G5 = R7('#e0b040');
    box(b, 3, 12, 24, 6, 4, WD);
    for (let k = 0; k < 3; k++) b.ellipse(15, 10, 10 - k * 3, 5 - k * 1.5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.75 ? G5[4 - k] : 0);
    b.rect(22, 4, 4, 3, M[6]); b.line(20, 8, 24, 5, G5[4]);
    gs(b, g, 9 + f * 5, 6, N.white);
    return fin(b, g, 15, 21);
  }));

  /* =============== ATELIER DU FER À SOUDER =============== */
  /* fer à souder géant, pointe fumante (repère) */
  ART.snSolderIron = () => C('sn:solder', () => anim(3, f => {
    const W = 136, H = 84; const b = PX.buf(W, H), g = PX.buf(W, H);
    // support à ressort
    plinth(b, 70, 60, 54, 12, R7('#3a3a44'));
    for (let k = 0; k < 9; k++) b.ellipse(84 + k * 4, 46 - k * 2, 5, 9, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.75 ? M[6] : 0);
    // manche
    for (let x = 60; x < 128; x++) { const y = 40 - Math.round((x - 60) * 0.22); for (let j = -6; j <= 6; j++) b.set(x, y + j, rampPick(R7('#3a7ac0'), clamp(0.7 - j * 0.07), x, y + j)); }
    for (let x = 70; x < 120; x += 8) { const y = 40 - Math.round((x - 60) * 0.22); b.vline(x, y - 6, y + 6, R7('#3a7ac0')[1]); }
    // tige et panne
    for (let x = 10; x < 60; x++) { const y = 49 - Math.round((x - 10) * 0.18); for (let j = -2; j <= 2; j++) b.set(x, y + j, rampPick(M, clamp(0.8 - j * 0.15), x, y + j)); }
    b.poly([[2, 54], [12, 49], [12, 53]], hex('#ff8a3a')); g.poly([[2, 54], [12, 49], [12, 53]], hex('#ffb04a'));
    b.line(128, 26, 134, 60, hex('#2a2a2a')); b.line(129, 26, 135, 60, hex('#4a4a4a'));
    b.ellipse(10, 70, 10, 3, hex('#c8c8d0')); gs(b, g, 8 + f, 69, N.white);
    return fin(b, g, 68, 72);
  }));

  /* bobine d'étain */
  ART.snSpool = () => C('sn:spool', () => {
    const b = PX.buf(30, 30);
    b.ellipse(15, 22, 12, 5, R7('#c04040')[2]);
    cyl(b, 5, 8, 20, 14, M, 0.6); for (let y = 9; y < 21; y += 2) b.hline(5, 24, y, M[4]);
    b.ellipse(15, 8, 11, 4, R7('#c04040')[4]); b.ellipse(15, 8, 3, 1.5, INK);
    b.line(24, 14, 29, 26, M[6]);
    return fin(b, null, 15, 27);
  });

  /* panneau de sécurité */
  ART.snSafetySign = () => C('sn:safety', () => {
    const b = PX.buf(40, 50);
    post(b, 19, 24, 46, M);
    box(b, 2, 2, 36, 22, 3, R7('#2a6ac0'));
    b.ellipse(10, 12, 5, 5, hex('#f3ead6')); b.rect(7, 10, 6, 3, R7('#2a6ac0')[2]);
    PX.text3(b, 'LUNETTES', 16, 6, hex('#f3ead6')); PX.text3(b, 'AERATION', 16, 13, hex('#f3ead6'));
    b.poly([[28, 26], [36, 26], [32, 19]], hex('#ffd84f'));
    return fin(b, null, 20, 47);
  });

  /* carte bleue à broches (microcontrôleur) */
  ART.snArduino = () => C('sn:arduino', () => anim(2, f => {
    const b = PX.buf(44, 32), g = PX.buf(44, 32); const K = R7('#2a7ab0');
    legs(b, 5, 37, 16, 29, WD);
    box(b, 2, 4, 40, 6, 6, K);
    for (let k = 0; k < 14; k++) { b.set(5 + k * 2, 4, INK); b.set(5 + k * 2, 13, INK); }
    b.rect(16, 6, 12, 5, INK); for (let k = 0; k < 6; k++) b.set(17 + k * 2, 5, M[6]);
    b.rect(3, 6, 6, 5, M[6]); gs(b, g, 36, 8, f ? N.green : hex('#1a4a2a')); gs(b, g, 36, 10, N.orange);
    return fin(b, g, 22, 29);
  }));

  /* boîte de kit ouverte */
  ART.snKitBox = () => C('sn:kit', () => {
    const b = PX.buf(44, 32);
    box(b, 4, 12, 36, 10, 6, R7('#e8e0d0'));
    b.poly([[4, 12], [40, 12], [36, 2], [8, 2]], R7('#e25a5a')[3]); PX.text3(b, 'SYNTH KIT', 9, 5, hex('#f3ead6'));
    b.rect(6, 14, 32, 6, R7('#3a8a4a')[3]); for (let k = 0; k < 6; k++) b.rect(8 + k * 5, 15, 3, 2, hex(['#d8a040', '#3a3a3a', '#5aa0e0'][k % 3]));
    return fin(b, null, 22, 29);
  });

  /* jouet éventré (circuit bending) / 'rare' : jouet tordu */
  ART.snToy = (kind = 'open') => C('sn:toy' + kind, () => anim(2, f => {
    const b = PX.buf(40, 32), g = PX.buf(40, 32); const K = R7(kind === 'open' ? '#ffb03a' : '#a66bff');
    box(b, 4, 10, 32, 10, 6, K);
    b.ellipse(12, 16, 4, 3, hex('#e25a5a')); b.ellipse(22, 16, 4, 3, hex('#3fc8e0'));
    if (kind === 'open') { b.rect(26, 8, 10, 8, R7('#3a8a4a')[3]); for (let k = 0; k < 3; k++) b.line(28 + k * 3, 8, 30 + k * 4, 1, hex(['#e25a5a', '#ffd84f', '#52f2ff'][k])); }
    else { for (let x = 4; x < 36; x++) b.set(x, 9 + Math.round(Math.sin(x / 3) * 2), hex('#f3ead6')); }
    gs(b, g, 30, 18, f ? N.pink : hex('#5a2040'));
    return fin(b, g, 20, 29);
  }));
  ART.snToy.variants = [['open'], ['bent']];

  /* multimètre jaune */
  ART.snMultimeter = () => C('sn:multi', () => anim(2, f => {
    const b = PX.buf(30, 40), g = PX.buf(30, 40); const K = R7('#f0c030');
    box(b, 4, 4, 22, 28, 4, K);
    b.rect(7, 9, 16, 8, hex('#a8b8a0')); PX.text3(b, f ? '9.01' : '9.00', 8, 11, INK);
    b.ellipse(15, 24, 5, 5, M[2]); b.line(15, 24, 18, 21, M[6]);
    b.line(8, 32, 4, 38, hex('#e25a5a')); b.line(22, 32, 26, 38, INK);
    return fin(b, g, 15, 36);
  }));

  /* établi d'électronique (objet) */
  ART.snWorkbench = () => C('sn:bench', () => anim(2, f => {
    const b = PX.buf(72, 52), g = PX.buf(72, 52);
    box(b, 2, 22, 68, 8, 6, WD); legs(b, 4, 64, 36, 49, WD);
    b.rect(4, 2, 64, 20, WD[2]); for (let k = 0; k < 8; k++) { b.set(8 + k * 8, 6, M[6]); b.line(8 + k * 8, 6, 6 + k * 8, 12, M[4]); }
    b.rect(8, 16, 14, 8, R7('#3a3a44')[3]); gr(b, g, 10, 18, 8, 3, f ? N.green : hex('#2a5a2a'));
    b.rect(28, 18, 16, 6, R7('#3a8a4a')[3]); for (let k = 0; k < 5; k++) b.set(30 + k * 3, 19, hex('#d8a040'));
    b.ellipse(54, 20, 6, 3, hex('#e8e0c8')); b.vline(54, 10, 18, M[5]); b.ellipse(54, 9, 4, 2, M[6]); gs(b, g, 54, 11, hex('#ffe7a8'));
    return fin(b, g, 36, 49);
  }));

  /* =============== JARDIN GÉNÉRATIF =============== */
  /* fontaine à boucles déphasées (repère) : deux jets qui battent à des vitesses voisines */
  ART.snPhaseFountain = () => C('sn:pfount', () => anim(8, f => {
    const W = 112, H = 76; const b = PX.buf(W, H), g = PX.buf(W, H); const S5 = R7('#b8b0a0'), WA = RAMPS.water;
    b.ellipse(56, 52, 52, 18, S5[2]); b.ellipse(56, 50, 52, 18, S5[5]); b.ellipse(56, 51, 46, 14, (x, y) => rampPick(WA, clamp(0.45 + (hash2(x >> 1, y, 5) - 0.5) * 0.2), x, y));
    for (const [cx, per] of [[38, 8], [74, 7]]) {
      plinth(b, cx - 6, 36, 12, 12, S5);
      const ph = (f % per) / per; const hgt = 10 + Math.round(Math.abs(Math.sin(ph * Math.PI)) * 22);
      for (let y = 36 - hgt; y < 36; y++) { b.set(cx, y, WA[9]); b.set(cx + 1, y, WA[8]); g.set(cx, y, hex('#a8e8ff')); }
      for (let k = -2; k <= 2; k++) b.set(cx + k * 2, 36 - hgt + Math.abs(k), WA[9]);
      for (let r = 1; r < 3; r++) b.ellipse(cx, 52, 6 + r * 5 + (f % 2) * 2, 2 + r, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.85 ? WA[8] : 0);
    }
    return fin(b, g, 56, 70);
  }));

  /* panneau de règles */
  ART.snRuleBoard = () => C('sn:rules', () => {
    const b = PX.buf(44, 50);
    for (const x of [6, 36]) post(b, x, 24, 46, WD);
    box(b, 2, 2, 40, 22, 3, R7('#2f5a4a'));
    const rules = ['1 NOTE/4', 'DO MI SOL', 'SI HASARD', '> REPETE'];
    rules.forEach((s, k) => PX.text3(b, s, 5, 4 + k * 5, hex('#e8f0d8')));
    return fin(b, null, 22, 47);
  });

  /* roue de la fortune (hasard contrôlé) */
  ART.snFortune = () => C('sn:fortune', () => anim(6, f => {
    const b = PX.buf(48, 62), g = PX.buf(48, 62);
    post(b, 23, 30, 58, WD); b.rect(16, 57, 16, 3, WD[2]);
    const cols = ['#ff6a5a', '#ffe14a', '#6fdc5a', '#3fc8e0', '#a66bff', '#ff4fc8'];
    b.ellipse(24, 22, 20, 20, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d > 0.9) return WD[3]; const a = Math.atan2(dy, dx) + f * 0.5; return hex(cols[Math.floor(((a % 6.283) + 6.283) % 6.283 / 1.047)]); });
    b.ellipse(24, 22, 3, 3, M[5]);
    b.poly([[20, 0], [28, 0], [24, 6]], hex('#f3ead6'));
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; gs(b, g, Math.round(24 + Math.cos(a) * 19), Math.round(22 + Math.sin(a) * 19), (k + f) % 2 ? N.yellow : N.white); }
    return fin(b, g, 24, 59);
  }));

  /* deux roues de moulin (boucles qui se déphasent) */
  ART.snMillWheels = () => C('sn:mills', () => anim(8, f => {
    const b = PX.buf(72, 48);
    box(b, 2, 34, 68, 6, 4, R7('#7a7a86'));
    for (const [cx, sp] of [[20, 1], [52, 1.15]]) {
      const a0 = f / 8 * Math.PI * 2 * sp;
      b.ellipse(cx, 22, 15, 15, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.85 ? WD[3] : 0);
      for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4; b.line(cx, 22, Math.round(cx + Math.cos(a) * 14), Math.round(22 + Math.sin(a) * 14), WD[4]); b.rect(Math.round(cx + Math.cos(a) * 14) - 1, Math.round(22 + Math.sin(a) * 14) - 1, 3, 3, WD[5]); }
      b.ellipse(cx, 22, 3, 3, M[4]);
    }
    return fin(b, null, 36, 45);
  }));

  /* partition en spirale (In C), à plat */
  ART.snSpiralScore = () => C('sn:spiral', () => {
    const b = PX.buf(64, 36);
    b.ellipse(32, 18, 30, 16, hex('#e8dcc0')); b.ellipse(32, 18, 30, 16, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.94 ? hex('#a89870') : 0);
    for (let t = 0; t < 26; t += 0.05) { const r = 2 + t, a = t * 0.9; const x = Math.round(32 + Math.cos(a) * r), y = Math.round(18 + Math.sin(a) * r * 0.52); if (Math.hypot((x - 32) / 30, (y - 18) / 16) < 0.92) b.set(x, y, hex('#5a4a3a')); if (Math.floor(t * 3) % 7 === 0) b.set(x, y - 1, INK); }
    PX.text3(b, 'IN C', 26, 4, hex('#8a3a2a'));
    return { cv: b.canvas(), glow: null, w: 64, h: 36, ax: 32, ay: 34 };
  });

  /* cadran solaire (rythmes euclidiens) */
  ART.snSundial = () => C('sn:sundial', () => {
    const b = PX.buf(44, 40); const S5 = R7('#b8b0a0');
    plinth(b, 12, 22, 20, 12, S5);
    b.ellipse(22, 20, 19, 8, S5[3]); b.ellipse(22, 19, 18, 7, S5[6]);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; const on = [0, 3, 5].includes(k); b.ellipse(Math.round(22 + Math.cos(a) * 14), Math.round(19 + Math.sin(a) * 5.5), 1.5, 1.2, on ? hex('#c0302a') : S5[2]); }
    b.poly([[22, 19], [30, 19], [22, 8]], M[4]); b.line(22, 8, 30, 19, M[6]);
    return fin(b, null, 22, 37);
  });

  /* plante grimpante sur treillage (faire évoluer une boucle) */
  ART.snVinePlant = () => C('sn:vplant', () => {
    const b = PX.buf(40, 66);
    box(b, 6, 50, 28, 10, 4, RAMPS.brick);
    for (let x = 8; x < 33; x += 6) b.vline(x, 4, 50, WD[4]); for (let y = 6; y < 50; y += 8) b.hline(8, 32, y, WD[3]);
    for (let y = 48; y > 4; y--) { const x = 20 + Math.round(Math.sin(y / 5) * 9); b.set(x, y, RAMPS.leaf[3]); if (y % 4 === 0) { PX.shadeBlob(b, x + (y % 8 ? 3 : -3), y, 3, 2.4, RAMPS.leaf); } if (y % 11 === 0) b.set(x + 2, y - 2, hex('#ff8fb0')); }
    return fin(b, null, 20, 63);
  });

  /* table de jeu ancienne (jeu de dés musical) */
  ART.snGameTable = () => C('sn:gtable', () => {
    const b = PX.buf(50, 36);
    box(b, 2, 8, 46, 6, 6, R7('#5a3a2a')); legs(b, 5, 43, 20, 33, WD);
    b.rect(6, 9, 38, 4, hex('#2a5a3a'));
    for (const [x, c] of [[14, '#f3ead6'], [26, '#e25a5a']]) { box(b, x, 3, 7, 4, 3, R7(c)); b.set(x + 2, 4, INK); b.set(x + 4, 6, INK); }
    b.rect(34, 6, 8, 6, hex('#e8dcc0')); for (let k = 0; k < 3; k++) b.hline(35, 41, 7 + k * 2, hex('#8a7a5a'));
    return fin(b, null, 25, 33);
  });

  /* disquette ancienne sur présentoir (secret) */
  ART.snFloppy = () => C('sn:floppy', () => {
    const b = PX.buf(26, 36);
    post(b, 12, 18, 32, M); b.rect(7, 32, 12, 2, M[2]);
    b.rect(3, 2, 20, 20, hex('#2a2a3a')); b.rect(7, 2, 12, 7, M[6]); b.rect(14, 3, 3, 5, hex('#2a2a3a'));
    b.rect(6, 12, 14, 9, hex('#f3ead6')); PX.text3(b, 'ENO', 8, 14, hex('#3a3a8a'));
    return fin(b, null, 13, 34);
  });

  /* dés de compositeur (objet rare) */
  ART.snDice = () => C('sn:dice', () => anim(2, f => {
    const b = PX.buf(32, 22), g = PX.buf(32, 22);
    box(b, 2, 12, 28, 4, 4, WD);
    for (const [x, c] of [[6, '#f3ead6'], [17, '#ffd84f']]) { box(b, x, 2 + (f && x > 10 ? 1 : 0), 9, 7, 3, R7(c)); for (const [dx, dy] of [[2, 4], [6, 4], [4, 6]]) b.set(x + dx, 2 + dy + (f && x > 10 ? 1 : 0), INK); }
    gs(b, g, 22, 2, N.white);
    return fin(b, g, 16, 19);
  }));

  /* =============== DÔME AUDIOVISUEL =============== */
  /* dôme couvert de projections (repère) */
  ART.snAVDome = () => C('sn:avdome', () => anim(6, f => {
    const W = 152, H = 104; const b = PX.buf(W, H), g = PX.buf(W, H);
    b.rect(10, 88, 132, 8, ST[3]); b.hline(10, 141, 88, ST[6]);
    const pal = [['#ff4fa0', '#52f2ff'], ['#ffd84f', '#a66bff'], ['#78ff8a', '#ff8f3a']];
    const [c1, c2] = pal[Math.floor(f / 2) % 3];
    b.ellipse(76, 90, 66, 84, (x, y, dx, dy) => { if (dy > 0) return 0; const pat = Math.sin(dx * 8 + f) * Math.cos(dy * 9 - f * 0.7); const base = PX.mix(hex('#1a1430'), hex('#2a2a48'), clamp(0.5 - dx * 0.4)); return pat > 0.45 ? PX.mix(base, hex(c1), 0.75) : pat < -0.55 ? PX.mix(base, hex(c2), 0.7) : base; });
    g.ellipse(76, 90, 64, 82, (x, y, dx, dy) => { if (dy > 0) return 0; const pat = Math.sin(dx * 8 + f) * Math.cos(dy * 9 - f * 0.7); return pat > 0.45 ? hex(c1) : pat < -0.55 ? hex(c2) : 0; });
    for (let k = 1; k < 5; k++) { const yy = 90 - k * 17; const hw = 66 * Math.sqrt(1 - (k * 17 / 84) ** 2); b.hline(Math.round(76 - hw), Math.round(76 + hw), yy, hex('#3a3458')); }
    b.rect(66, 68, 20, 22, hex('#0a0814')); b.rect(68, 70, 16, 20, hex('#2a1a3a'));
    return fin(b, g, 76, 96);
  }));

  /* forme qui pulse (visuel réactif) */
  ART.snPulse = () => C('sn:pulse', () => anim(4, f => {
    const b = PX.buf(40, 48), g = PX.buf(40, 48);
    plinth(b, 8, 34, 24, 8, R7('#2a2a3a'));
    const r = [7, 10, 13, 10][f];
    b.ellipse(20, 20, r, r, (x, y, dx, dy) => PX.mix(hex('#ff4fa0'), hex('#ffd0e8'), clamp(0.6 - dx * 0.3 - dy * 0.3)));
    g.ellipse(20, 20, r + 2, r + 2, hex('#ff4fa0'));
    return fin(b, g, 20, 45);
  }));

  /* métronome lumineux (synchroniser son et image) */
  ART.snLightMetronome = () => C('sn:lmetro', () => anim(4, f => {
    const b = PX.buf(32, 52), g = PX.buf(32, 52); const K = R7('#2a2a3a');
    b.poly([[4, 48], [28, 48], [20, 4], [12, 4]], (x, y) => rampPick(K, clamp(0.65 - (x - 4) / 50), x, y));
    const a = [-0.4, 0, 0.4, 0][f]; const ex = Math.round(16 + Math.sin(a) * 18), ey = Math.round(40 - Math.cos(a) * 30);
    b.line(16, 40, ex, ey, M[6]); gr(b, g, ex - 2, ey - 2, 4, 4, f % 2 ? N.cyan : N.pink);
    for (let k = 0; k < 4; k++) gs(b, g, 10 + k * 4, 45, k === f ? N.yellow : hex('#3a3a20'));
    return fin(b, g, 16, 49);
  }));

  /* régie vidéo (VJing) */
  ART.snVJDesk = () => C('sn:vj', () => anim(4, f => {
    const b = PX.buf(72, 52), g = PX.buf(72, 52); const K = R7('#2c2c3a');
    box(b, 2, 26, 68, 10, 8, K); legs(b, 5, 63, 44, 49, M);
    const pal = ['#ff4fa0', '#52f2ff', '#ffd84f', '#78ff8a'];
    for (let k = 0; k < 3; k++) { const x = 4 + k * 23; b.rect(x, 4, 20, 16, M[2]); b.rect(x + 1, 5, 18, 13, hex('#0a0a16')); for (let j = 0; j < 13; j++) for (let i = 0; i < 18; i++) if (((i + j + f * 3 + k * 5) >> 2) % 3 === 0) gs(b, g, x + 1 + i, 5 + j, hex(pal[(k + f) % 4])); b.rect(x + 8, 20, 4, 6, M[3]); }
    for (let k = 0; k < 10; k++) { b.rect(8 + k * 6, 29, 3, 3, hex(pal[k % 4])); if ((k + f) % 4 === 0) g.rect(8 + k * 6, 29, 3, 3, hex(pal[k % 4])); }
    b.vline(36, 32, 36, INK); b.rect(34, 33 + (f % 2), 5, 2, M[7]);
    return fin(b, g, 36, 49);
  }));

  /* projections sur une façade (mapping vidéo) : à poser devant le mur d'un bâtiment, sans collision */
  ART.snMapping = (w = 128, h = 44, lift = 10) => C('sn:mapping' + w + ':' + h + ':' + lift, () => anim(6, f => {
    const H = h + lift; const b = PX.buf(w, H), g = PX.buf(w, H);
    const pal = ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#78ff8a'];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = Math.sin((x + f * 6) / 9) + Math.cos((y - f * 3) / 6) + Math.sin((x + y) / 14 - f);
      if (v > 1.1) { const c = hex(pal[(Math.floor((x + y) / 24) + f) % 5]); b.blend ? 0 : 0; g.set(x, y, c); if ((x + y) % 2 === 0) b.set(x, y, PX.mix(c, hex('#ffffff'), 0.2)); }
    }
    return { cv: b.canvas(), glow: g.canvas(), w, h: H, ax: Math.round(w / 2), ay: H - 1 };
  }));
  ART.snMapping.variants = [[96, 40, 8]];

  /* stroboscope sous cloche de verre (flashs et épilepsie) */
  ART.snStrobe = () => C('sn:strobe', () => anim(4, f => {
    const b = PX.buf(32, 48), g = PX.buf(32, 48);
    box(b, 4, 32, 24, 8, 4, WD);
    b.ellipse(16, 22, 11, 14, (x, y, dx, dy) => dy > 0.7 ? 0 : (Math.hypot(dx, dy) > 0.85 ? hex('#c8e0f0') : 0));
    box(b, 10, 20, 12, 8, 3, R7('#3a3a44')); b.rect(11, 22, 10, 3, f === 0 ? N.white : hex('#8a8a9a'));
    if (f === 0) g.ellipse(16, 22, 12, 12, N.white);
    b.line(8, 14, 11, 9, hex('#ffffff'));
    PX.text3(b, '!', 15, 34, hex('#ffd84f'));
    return fin(b, g, 16, 44);
  }));

  /* valise de câbles (préparer une performance) */
  ART.snCableCase = () => C('sn:ccase', () => {
    const b = PX.buf(40, 30); const K = R7('#2c2c3a');
    box(b, 2, 10, 36, 10, 6, K); for (const [x, y] of [[2, 10], [36, 10], [2, 24], [36, 24]]) b.rect(x, y, 2, 2, M[6]);
    b.poly([[2, 10], [38, 10], [36, 2], [4, 2]], K[2]);
    const cols = ['#e25a5a', '#ffd84f', '#52f2ff', '#78ff8a'];
    for (let k = 0; k < 4; k++) b.ellipse(9 + k * 7, 12, 3, 2, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.5 ? hex(cols[k]) : 0);
    return fin(b, null, 20, 27);
  });

  /* pellicule peinte (musique visuelle) */
  ART.snFilmStrip = () => C('sn:film', () => anim(3, f => {
    const b = PX.buf(56, 52), g = PX.buf(56, 52);
    for (const x of [6, 48]) post(b, x, 4, 48, M);
    for (let y = 6; y < 42; y++) for (let x = 8; x < 48; x++) { const edge = y < 9 || y > 38; if (edge) { b.set(x, y, ((x + f * 2) % 4 < 2) ? hex('#f3ead6') : hex('#2a2a2a')); continue; } const fr = Math.floor((x - 8 + f * 4) / 10) % 4; const c = ['#ff4fa0', '#ffd84f', '#52f2ff', '#a66bff'][fr]; const shape = Math.hypot(((x - 8 + f * 4) % 10) - 5, y - 24) < 3 + fr; b.set(x, y, shape ? hex(c) : hex('#3a2a20')); if (shape) g.set(x, y, hex(c)); }
    return fin(b, g, 28, 49);
  }));

  /* bobine de film (secret) */
  ART.snFilmReel = () => C('sn:reel', () => {
    const b = PX.buf(34, 40);
    post(b, 16, 24, 36, M); b.rect(10, 36, 14, 2, M[2]);
    b.ellipse(17, 14, 13, 13, M[5]); b.ellipse(17, 14, 11, 11, hex('#2a2a2a'));
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; b.ellipse(Math.round(17 + Math.cos(a) * 6), Math.round(14 + Math.sin(a) * 6), 2.6, 2.6, M[6]); }
    b.ellipse(17, 14, 2, 2, M[3]);
    return fin(b, null, 17, 37);
  });

  /* projecteur vidéo (objet) */
  ART.snProjector = () => C('sn:proj', () => anim(2, f => {
    const b = PX.buf(40, 40), g = PX.buf(40, 40);
    b.line(20, 22, 10, 37, M[3]); b.line(20, 22, 30, 37, M[3]); b.vline(20, 18, 36, M[4]);
    box(b, 6, 6, 28, 10, 6, R7('#d8d4cc'));
    b.ellipse(10, 14, 4, 4, M[2]); b.ellipse(10, 14, 2.5, 2.5, hex('#a8d8ff')); g.ellipse(10, 14, 3, 3, hex('#e8f8ff'));
    gs(b, g, 30, 8, f ? N.green : hex('#1a4a2a'));
    return fin(b, g, 20, 37);
  }));

  /* =============== PORT : barques et goélands =============== */
  /* barque amarrée (à poser sur l'eau, sans collision), qui tangue */
  ART.snBoat = (col = '#e8e2d6', mast = false) => C('sn:boat' + col + mast, () => anim(4, f => {
    const W = 72, H = mast ? 76 : 36; const b = PX.buf(W, H), g = PX.buf(W, H); const K = R7(col);
    const dy = [0, 1, 1, 0][f]; const by = H - 14 + dy;
    b.ellipse(36, by + 6, 32, 5, hex('#18425d'));
    b.poly([[4, by - 8], [68, by - 8], [60, by + 4], [12, by + 4]], (x, y) => rampPick(K, clamp(0.75 - (y - by + 8) / 20 - (x - 4) / 200), x, y));
    b.hline(4, 67, by - 8, K[6]); b.hline(8, 63, by - 3, hex('#c0403a'));
    b.poly([[8, by - 8], [64, by - 8], [62, by - 6], [10, by - 6]], WD[5]);
    for (let x = 14; x < 60; x += 10) b.vline(x, by - 8, by - 6, WD[2]);
    if (mast) { b.vline(30, 4, by - 8, WD[4]); b.vline(31, 4, by - 8, WD[2]); b.poly([[32, 8], [32, by - 12], [56, by - 12]], hex('#f3ead6')); b.line(32, 8, 56, by - 12, hex('#c8c0b0')); b.rect(28, 3, 6, 3, hex('#e25a5a')); }
    else { b.line(18, by - 10, 30, by - 14, WD[4]); b.line(50, by - 10, 38, by - 14, WD[4]); }
    return fin(b, null, 36, H - 4);
  }));
  ART.snBoat.variants = [['#e8e2d6', true], ['#3f7a9a', false]];
  /* goéland en vol (2 images) */
  ART.snGull = () => C('sn:gull', () => [0, 1].map(f => { const b = PX.buf(16, 8); const c = hex('#f3ead6'), d = hex('#8a8a9a'); if (f) { b.line(1, 2, 7, 5, d); b.line(14, 2, 8, 5, d); } else { b.line(1, 6, 7, 4, d); b.line(14, 6, 8, 4, d); } b.rect(6, 4, 4, 2, c); b.set(10, 4, hex('#e8a040')); return b.canvas(); }));
})();
