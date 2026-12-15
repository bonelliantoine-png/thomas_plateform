/* Kit Trail · Préparer (Camp de la Progression) : grand tableau des semaines, calendrier géant épinglé,
   portique en rondins et agrès, escalier de rondins, ressort géant, cible en paille, boulier, semainier,
   maquette du parcours, meule, roue cassée, tente de l'ultra, tour de guet, pupitres à objets. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stoneW, G = RAMPS.grass, INK = PX.INK, N = PX.NEON;
  const R5 = h => PX.rampFrom(h, 6); const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function fin(b, g, ax, ay, extra) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {}); }
  const post = (b, x, y0, y1, ramp = WD, w = 3) => { b.rect(x, y0, w, y1 - y0 + 1, ramp[3]); b.vline(x, y0, y1, ramp[5]); b.vline(x + w - 1, y0, y1, ramp[1]); };
  /* rondin horizontal avec bout à cernes */
  const logH = (b, x0, x1, y, r = 3) => { for (let x = x0; x <= x1; x++) for (let j = -r; j <= r; j++) b.set(x, y + j, rampPick(WD, clamp(0.6 - j / r * 0.3 + (hash2(x >> 2, j, 9) - 0.5) * 0.15), x, y + j)); b.ellipse(x1, y, r * 0.8, r, (x, yy, dx, dy) => (Math.round(Math.hypot(dx, dy) * 3) & 1) ? WD[6] : WD[5]); };
  const logV = (b, x, y0, y1, r = 3) => { for (let y = y0; y <= y1; y++) for (let i = -r; i <= r; i++) b.set(x + i, y, rampPick(WD, clamp(0.62 - i / r * 0.32 + (hash2(i, y >> 2, 8) - 0.5) * 0.15), x + i, y)); b.ellipse(x, y0, r, r * 0.5, WD[6]); };

  /* grand tableau des semaines : douze colonnes de charge empilées */
  ART.weekBoard = (w = 168, title = 'SEMAINES') => PX.cached('wboard:' + w + title, () => {
    const H = 104; const b = PX.buf(w + 8, H);
    for (const x of [10, w - 8]) logV(b, x, 6, H - 3, 3);
    b.rect(2, 10, w + 2, 66, WD[2]); b.rect(4, 12, w - 2, 62, hex('#f1e6cc'));
    b.rect(4, 12, w - 2, 10, R5('#2f4f6f')[3]); PX.text(b, title, Math.round(4 + (w - 2 - PX.textWidth(title)) / 2), 14, hex('#fff6e8'));
    const cols = 12, cw = Math.floor((w - 14) / cols); const load = [3, 4, 5, 2, 4, 5, 6, 3, 5, 6, 7, 2];
    const C = ['#7cc46a', '#ffd84f', '#ff8f3a', '#e25a5a'].map(hex);
    for (let k = 0; k < cols; k++) {
      const x = 8 + k * cw; for (let j = 0; j < load[k]; j++) { const c = C[Math.min(3, Math.floor(j / 2))]; b.rect(x, 61 - j * 5, cw - 3, 4, c); b.hline(x, x + cw - 4, 61 - j * 5, PX.mix(c, hex('#fff2c8'), 0.4) | 0xff000000); }
      PX.text3(b, String(k + 1), x + (k < 9 ? 2 : 0), 67, hex('#3a2a20'));
    }
    b.line(8, 44, w - 6, 30, hex('#e8402e'));
    b.rect(2, 8, w + 2, 3, WD[5]); b.hline(2, w + 3, 8, WD[7]);
    return fin(b, null, Math.round(w / 2) + 4, H - 3);
  });

  /* calendrier géant épinglé : grille de jours, punaises, croix rouges */
  ART.giantCalendar = () => PX.cached('gcal', () => {
    const W = 132, H = 108; const b = PX.buf(W, H);
    for (const x of [8, W - 12]) post(b, x, 60, H - 3, WD, 4);
    b.rect(2, 2, W - 4, 72, WD[3]); b.rect(4, 4, W - 8, 68, hex('#c9a86a'));
    for (let k = 0; k < 40; k++) b.set(5 + hash2(k, 1, 2) * (W - 10), 5 + hash2(k, 2, 2) * 66, hex('#a8884a'));
    b.rect(10, 7, W - 20, 62, hex('#fbf4e2')); b.rect(10, 7, W - 20, 9, hex('#e8402e'));
    PX.text(b, '12 SEMAINES', 26, 8, hex('#fff6e8'));
    for (let w = 0; w < 6; w++) for (let d = 0; d < 7; d++) {
      const x = 12 + d * 16, y = 18 + w * 8; b.rect(x, y, 14, 7, hex(d === 6 ? '#e8e0f0' : '#ffffff')); b.hline(x, x + 13, y + 6, hex('#d8ccb0'));
      if (w * 7 + d < 23) { b.line(x + 3, y + 1, x + 10, y + 5, hex('#e8402e')); b.line(x + 10, y + 1, x + 3, y + 5, hex('#e8402e')); }
      if ((w * 7 + d) % 7 === 5) b.rect(x + 2, y + 2, 10, 3, hex('#7cc46a'));
    }
    for (const [x, y, c] of [[12, 6, '#e8402e'], [W - 14, 6, '#4f9aff'], [12, 68, '#ffd84f'], [W - 14, 68, '#7cc46a'], [60, 34, '#a66bff']]) { b.ellipse(x, y, 2.5, 2.5, hex(c)); b.set(x - 1, y - 1, hex('#ffffff')); }
    return fin(b, null, Math.round(W / 2), H - 3);
  });

  /* escalier de rondins (paliers de progression) */
  ART.logStairs = () => PX.cached('logstairs', () => {
    const b = PX.buf(76, 52);
    for (let k = 0; k < 5; k++) { const x = 4 + k * 14, top = 44 - k * 8; for (let y = top; y < 48; y += 7) logH(b, x, x + 13, y, 3); PX.text3(b, String(k + 1), x + 4, top - 2, hex('#fff6e8')); }
    return fin(b, null, 38, 50);
  });

  /* ressort géant (surcompensation) */
  ART.giantSpring = () => PX.cached('spring', () => {
    const b = PX.buf(40, 70);
    ART.box(b, 4, 58, 32, 6, 5, ST);
    let px0 = null;
    for (let t = 0; t <= 400; t++) { const u = t / 400; const ph = u * Math.PI * 14; const x = 20 + Math.sin(ph) * 12, y = 13 + u * 44 + Math.cos(ph) * 2; const front = Math.cos(ph) > 0; for (let k = -1; k <= 1; k++) b.set(Math.round(x), Math.round(y) + k, front ? (k < 0 ? M[8] : k > 0 ? M[3] : M[6]) : M[2]); px0 = [x, y]; }
    b.ellipse(20, 10, 13, 4, M[5]); b.ellipse(20, 10, 10, 2.5, M[7]);
    b.rect(16, 2, 8, 8, hex('#e8402e')); b.hline(16, 23, 2, hex('#ff8a7a'));
    return fin(b, null, 20, 67);
  });

  /* cible en paille sur chevalet */
  ART.strawTarget = () => PX.cached('target', () => {
    const b = PX.buf(46, 56);
    b.line(8, 54, 16, 20, WD[3]); b.line(38, 54, 30, 20, WD[3]); b.line(23, 54, 23, 30, WD[2]);
    b.ellipse(23, 24, 20, 20, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); const ring = Math.floor(d * 5); const base = ['#ffd84f', '#e8402e', '#4f9aff', '#2c2c3a', '#f3ead6'][ring] || '#e8c878'; const c = hex(d > 0.95 ? '#c8a860' : base); return hash2(x, y, 3) < 0.2 ? PX.mix(c, hex('#c8a860'), 0.5) | 0xff000000 : c; });
    b.line(30, 14, 40, 6, WD[5]); b.set(23, 24, INK); b.poly([[40, 4], [44, 6], [40, 8]], hex('#e8402e'));
    return fin(b, null, 23, 54);
  });

  /* boulier de bois */
  ART.abacus = () => PX.cached('abacus', () => {
    const b = PX.buf(60, 50);
    for (const x of [4, 54]) post(b, x, 4, 47, WD, 4);
    b.rect(4, 4, 54, 4, WD[4]); b.rect(4, 38, 54, 4, WD[4]); b.hline(4, 57, 4, WD[6]);
    const cols = ['#e25a5a', '#ffd84f', '#7cc46a', '#4f9aff', '#a66bff'];
    for (let r = 0; r < 5; r++) { const y = 12 + r * 6; b.hline(8, 53, y, M[5]); const n = [7, 4, 9, 2, 5][r]; for (let k = 0; k < 10; k++) { const x = k < n ? 10 + k * 4 : 20 + k * 3.4; b.ellipse(x, y, 2, 2.4, R5(cols[r])[k < n ? 3 : 2]); b.set(x - 1, y - 1, R5(cols[r])[5]); } }
    return fin(b, null, 30, 47);
  });

  /* pupitre de bois portant un objet : carnet, livre, lettre, chrono, stéthoscope, microscope, dossard */
  ART.lectern = (kind = 'notebook') => PX.cached('lect:' + kind, () => {
    const b = PX.buf(40, 48);
    post(b, 18, 22, 45, WD, 4); ART.box(b, 10, 42, 20, 3, 3, WD);
    b.poly([[3, 26], [8, 14], [32, 14], [37, 26]], (x, y) => rampPick(WD, clamp(0.7 - (y - 14) / 12 * 0.3), x, y)); b.hline(8, 31, 14, WD[7]);
    if (kind === 'notebook') { b.poly([[9, 24], [12, 15], [28, 15], [31, 24]], hex('#2f4f6f')); b.line(26, 15, 28, 24, hex('#e8402e')); b.line(27, 15, 29, 24, hex('#e8402e')); b.rect(13, 17, 8, 3, hex('#f1e6cc')); }
    else if (kind === 'book') { b.poly([[8, 24], [11, 15], [20, 16], [20, 25]], hex('#f1e6cc')); b.poly([[20, 16], [29, 15], [32, 24], [20, 25]], hex('#e6dcc4')); for (let k = 0; k < 4; k++) { b.hline(12, 18, 17 + k * 2, hex('#8a2a3a')); b.hline(22, 29, 17 + k * 2, hex('#5a4a4a')); } PX.text3(b, 'CCCP', 10, 9, hex('#e8402e')); b.rect(9, 7, 18, 1, hex('#e8402e')); }
    else if (kind === 'letter') { b.poly([[10, 24], [12, 16], [28, 16], [30, 24]], hex('#f1e6cc')); b.line(12, 16, 20, 21, hex('#c9b08a')); b.line(28, 16, 20, 21, hex('#c9b08a')); b.ellipse(20, 21, 3, 2.5, hex('#b0203a')); b.set(19, 20, hex('#e8606a')); }
    else if (kind === 'chrono') { b.ellipse(20, 18, 7, 6, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.78 ? hex('#d8b050') : hex('#f6f0e2')); b.rect(19, 9, 3, 4, hex('#d8b050')); b.ellipse(20.5, 8, 2.5, 1.5, hex('#d8b050')); b.line(20, 18, 23, 15, INK); b.line(20, 18, 20, 14, INK); }
    else if (kind === 'stetho') { b.poly([[9, 24], [12, 15], [28, 15], [31, 24]], hex('#e8f0f0')); b.line(13, 17, 18, 23, M[2]); b.line(18, 23, 24, 23, M[2]); b.line(24, 23, 27, 17, M[2]); b.ellipse(21, 19, 3, 2.5, M[6]); b.set(20, 18, M[8]); b.ellipse(13, 17, 1.5, 1.5, M[5]); b.ellipse(27, 17, 1.5, 1.5, M[5]); }
    else if (kind === 'microscope') { b.rect(12, 20, 16, 4, M[3]); b.rect(15, 6, 4, 14, M[5]); b.line(17, 6, 24, -1 + 6, M[6]); b.rect(22, 4, 5, 6, M[4]); b.rect(13, 14, 10, 2, M[6]); b.ellipse(17, 17, 2, 1, hex('#bcd6e2')); b.rect(20, 18, 7, 2, hex('#7cc46a')); }
    else if (kind === 'bib') { b.rect(10, 13, 20, 14, hex('#fff6e8')); b.rect(10, 13, 20, 3, hex('#e8402e')); PX.text3(b, '042', 14, 18, INK); for (const x of [11, 28]) { b.set(x, 14, M[3]); b.set(x, 25, M[3]); } }
    else if (kind === 'bolts') { b.rect(10, 18, 8, 6, hex('#c8c0b0')); b.rect(22, 18, 8, 6, hex('#e8402e')); b.hline(10, 17, 18, hex('#fff6e8')); b.hline(22, 29, 18, hex('#ff8a7a')); }
    return fin(b, null, 20, 46);
  });

  /* damier noir et blanc sur table */
  ART.checkerTable = () => PX.cached('checker', () => {
    const b = PX.buf(52, 34);
    for (const x of [6, 44]) post(b, x, 14, 31, WD);
    for (let j = 0; j < 12; j++) for (let i = 0; i < 44; i++) { const cx = Math.floor((i - j * 0.5 + 12) / 5.5), cy = Math.floor(j / 3); b.set(4 + i + Math.round(j * 0.0), 4 + j, (cx + cy) & 1 ? hex('#f3ead6') : hex('#2c2c3a')); }
    b.rect(4, 16, 44, 3, WD[3]); b.hline(4, 47, 16, WD[5]);
    return fin(b, null, 26, 31);
  });

  /* semainier en bois : sept tiroirs */
  ART.weekChest = () => PX.cached('wchest', () => {
    const b = PX.buf(40, 62);
    ART.box(b, 4, 4, 32, 52, 5, WD);
    const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    for (let k = 0; k < 7; k++) { const y = 11 + k * 7; b.rect(7, y, 26, 6, WD[k === 6 ? 5 : 4]); b.hline(7, 32, y, WD[6]); b.rect(18, y + 2, 4, 2, hex('#d8b050')); PX.text3(b, days[k], 9, y + 1, hex('#3a2a20')); }
    b.rect(9, 45, 20, 4, hex('#e8e0c8')); b.rect(29, 32, 6, 3, hex('#f1e6cc'));
    return fin(b, null, 20, 60);
  });

  /* maquette du parcours sur table : collines, sentier rouge, fanions */
  ART.reliefModel = () => PX.cached('relief', () => {
    const W = 72, H = 46; const b = PX.buf(W, H);
    for (const x of [6, 64]) post(b, x, 26, 43, WD);
    ART.box(b, 2, 20, 68, 6, 4, WD);
    for (let i = 0; i < 64; i++) { const h = 6 + Math.round(Math.sin(i / 9) * 5 + Math.sin(i / 4 + 1) * 2 + (i > 30 && i < 46 ? 6 : 0)); for (let j = 0; j < h; j++) b.set(4 + i, 22 - j, rampPick(G, clamp(0.4 + j / h * 0.5), 4 + i, j)); if (h > 12) for (let j = h - 3; j < h; j++) b.set(4 + i, 22 - j, hex('#f6f6f0')); b.set(4 + i, 22 - Math.round(h * 0.6), hex('#e8402e')); }
    for (const x of [8, 40, 66]) { b.vline(x, 2, 12, M[5]); b.rect(x + 1, 2, 4, 3, hex('#ffd84f')); }
    return fin(b, null, 36, 43);
  });

  /* punaise géante plantée dans l'herbe */
  ART.bigPin = (col = '#e8402e') => PX.cached('pin:' + col, () => {
    const b = PX.buf(24, 34); const C = R5(col);
    b.line(12, 20, 15, 31, M[6]); b.line(13, 20, 16, 31, M[3]);
    PX.shadeBlob(b, 11, 15, 8, 6, C, { amb: 0.2 }); b.rect(7, 6, 9, 6, C[3]); PX.shadeBlob(b, 11, 6, 7, 4, C, { amb: 0.25 });
    return fin(b, null, 15, 32);
  });

  /* portique en rondins : anneaux, corde, barre, filet */
  ART.logGantry = () => PX.cached('lgantry', () => {
    const W = 170, H = 118; const b = PX.buf(W, H);
    for (const x of [10, 84, 158]) { logV(b, x, 10, H - 4, 4); b.line(x - 4, H - 4, x - 12, H - 22, WD[3]); }
    logH(b, 4, W - 4, 10, 4);
    b.line(28, 14, 28, 66, hex('#c9b08a')); b.line(29, 14, 29, 66, hex('#9a8050'));
    for (let y = 22; y < 66; y += 6) b.set(28, y, hex('#e8d8a8'));
    for (const x of [48, 64]) { b.vline(x, 14, 44, M[4]); b.ellipse(x, 50, 5, 6, (xx, yy, dx, dy) => Math.hypot(dx, dy) > 0.6 ? hex('#d8b050') : undefined); }
    b.hline(88, 152, 44, M[6]); b.hline(88, 152, 45, M[3]);
    for (let x = 92; x < 156; x += 8) b.line(x, 50, x + 4, 100, hex('#c9b08a'));
    for (let y = 54; y < 100; y += 8) b.line(90, y, 156, y + 2, hex('#c9b08a'));
    b.rect(60, 96, 20, 4, WD[3]); b.hline(60, 79, 96, WD[5]);
    return fin(b, null, Math.round(W / 2), H - 4);
  });

  /* planche de gainage posée sur deux rondins */
  ART.plank = () => PX.cached('plank', () => { const b = PX.buf(70, 22); for (const x of [10, 58]) b.ellipse(x, 15, 6, 5, (xx, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 3) & 1) ? WD[6] : WD[4]); ART.box(b, 2, 6, 66, 3, 4, WD); return fin(b, null, 35, 20); });
  /* plateau instable sur demi-sphère */
  ART.wobbleBoard = (col = '#4f9aff') => PX.cached('wobble:' + col, () => { const b = PX.buf(36, 20); PX.shadeBlob(b, 18, 15, 7, 4, R5(col), { amb: 0.2 }); b.ellipse(18, 9, 16, 5, (x, y, dx, dy) => rampPick(WD, clamp(0.75 - dy * 0.3), x, y)); b.ellipse(18, 9, 13, 3.5, WD[5]); for (let k = 0; k < 6; k++) b.set(8 + k * 4, 9, WD[3]); return fin(b, null, 18, 18); });
  /* marche d'escalier (step) */
  ART.stepBox = () => PX.cached('step', () => { const b = PX.buf(40, 26); ART.box(b, 2, 4, 36, 12, 7, WD); b.rect(4, 16, 32, 2, hex('#2c2c3a')); for (let x = 6; x < 36; x += 4) b.set(x, 7, WD[3]); return fin(b, null, 20, 23); });
  /* kettlebells en fonte */
  ART.kettlebells = (n = 3) => PX.cached('kb:' + n, () => {
    const b = PX.buf(14 + n * 14, 26);
    for (let k = 0; k < n; k++) { const x = 9 + k * 14, s = 1 - k * 0.12; PX.shadeBlob(b, x, 18, 7 * s, 6 * s, RAMPS.metal, { amb: 0.12 }); b.ellipse(x, 10 - k, 5 * s, 4 * s, (xx, y, dx, dy) => Math.hypot(dx, dy) > 0.55 ? M[3] : undefined); PX.text3(b, String(16 - k * 4), x - 3, 16, hex('#d8d8d8')); }
    return fin(b, null, 7 + n * 7, 24);
  });
  /* escabeau */
  ART.stepladder = () => PX.cached('ladder', () => { const b = PX.buf(36, 62); b.line(8, 60, 16, 4, M[6]); b.line(9, 60, 17, 4, M[4]); b.line(28, 60, 20, 4, M[5]); b.line(27, 60, 19, 4, M[3]); for (let y = 14; y < 58; y += 10) { const u = (y - 4) / 56; b.hline(Math.round(16 - u * 8), Math.round(20 + u * 8), y, M[7]); b.hline(Math.round(16 - u * 8), Math.round(20 + u * 8), y + 1, M[3]); } b.rect(14, 2, 8, 3, hex('#e8402e')); return fin(b, null, 18, 60); });
  /* tapis roulé */
  ART.rolledMat = (col = '#a66bff') => PX.cached('mat:' + col, () => { const b = PX.buf(40, 20); const C = R5(col); for (let x = 4; x < 32; x++) for (let j = -6; j <= 6; j++) b.set(x, 11 + j, C[clamp(0.6 - j / 6 * 0.4) * 5 | 0]); b.ellipse(32, 11, 4, 6.5, (x, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 4) & 1) ? C[4] : C[2]); b.vline(12, 5, 17, hex('#2c2c3a')); b.vline(24, 5, 17, hex('#2c2c3a')); return fin(b, null, 20, 18); });
  /* chevillère pendue à un crochet */
  ART.ankleBrace = () => PX.cached('brace', () => { const b = PX.buf(30, 56); post(b, 4, 4, 53); b.rect(4, 4, 20, 3, WD[5]); b.vline(20, 7, 12, M[4]); b.poly([[14, 14], [24, 14], [25, 30], [30, 34], [30, 40], [16, 40], [14, 30]], (x, y) => rampPick(R5('#2c2c3a'), clamp(0.6 - (x - 14) / 16 * 0.4), x, y)); b.hline(14, 25, 20, hex('#e8402e')); b.hline(15, 29, 34, hex('#e8402e')); return fin(b, null, 6, 53); });

  /* meule à aiguiser à manivelle */
  ART.grindstone = () => PX.cached('grind', () => [0, 1].map(f => {
    const b = PX.buf(52, 50);
    ART.box(b, 4, 30, 44, 8, 6, WD);
    for (const x of [8, 42]) post(b, x, 42, 48, WD);
    b.ellipse(26, 22, 14, 14, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.9 ? ST[2] : rampPick(ST, clamp(0.72 - dx * 0.25 - dy * 0.25 + (hash2(x, y, 5) - 0.5) * 0.1), x, y); });
    b.rect(24, 20, 4, 4, M[4]); b.line(26, 22, 26 + (f ? 10 : -6), 22 + (f ? 6 : 10), M[6]); b.rect(26 + (f ? 10 : -6) - 1, 22 + (f ? 6 : 10) - 1, 3, 3, WD[5]);
    b.rect(34, 26, 10, 3, M[6]); b.hline(34, 43, 26, M[8]);
    return fin(b, null, 26, 48).cv;
  }));

  /* roue cassée (rayons brisés) */
  ART.brokenWheel = () => PX.cached('bwheel', () => {
    const b = PX.buf(62, 50);
    b.ellipse(30, 26, 24, 20, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); const a = Math.atan2(dy, dx); if (a > 0.3 && a < 1.3) return undefined; if (d > 0.84) return WD[d > 0.95 ? 2 : 4]; if (d < 0.18) return M[4]; return (Math.abs(((a / (Math.PI / 4)) % 1 + 1) % 1 - 0.5) < 0.1 && !(a > -0.2 && a < 1.6)) ? WD[5] : 0; });
    for (const [x, y] of [[44, 44], [50, 40], [38, 46]]) b.rect(x, y, 6, 3, WD[3]);
    b.line(30, 26, 46, 38, WD[3]);
    for (let x = 4; x < 60; x += 3) b.set(x, 47 - (x & 1), G[4]);
    return fin(b, null, 30, 47);
  });

  /* tente de l'ultra : grande tente d'expédition, haubans, fanions */
  ART.ultraTent = () => PX.cached('utent', () => {
    const W = 150, H = 96; const b = PX.buf(W, H); const C = R5('#e8802e'), C2 = R5('#3f7a55');
    b.poly([[10, 88], [140, 88], [116, 22], [34, 22]], (x, y) => rampPick(C, clamp(0.78 - (y - 22) / 66 * 0.3 - (x - 10) / 130 * 0.25), x, y));
    b.poly([[34, 22], [116, 22], [75, 6]], (x, y) => rampPick(C2, clamp(0.85 - (x - 34) / 82 * 0.5), x, y));
    for (const x of [44, 75, 106]) b.line(x, 22, x + (x - 75) * 0.35, 88, C[2]);
    b.poly([[60, 88], [90, 88], [80, 40], [70, 40]], hex('#2a1d1f')); b.poly([[62, 88], [70, 88], [70, 44]], C[4]);
    b.rect(52, 30, 46, 9, hex('#fff6e8')); PX.text(b, 'ULTRA', 61, 31, C[1]);
    for (const [x0, y0, x1] of [[10, 88, 0], [140, 88, 149], [34, 22, 2], [116, 22, 148]]) b.line(x0, y0, x1, 92, hex('#d8d0c0'));
    b.vline(75, 0, 8, M[4]); b.poly([[76, 0], [86, 3], [76, 6]], hex('#e8402e'));
    for (let k = 0; k < 9; k++) { const x = 36 + k * 9, y = 21 + Math.round(Math.sin(k / 8 * Math.PI) * 4); b.poly([[x, y], [x + 6, y], [x + 3, y + 6]], hex(['#e8402e', '#ffd84f', '#4f9aff', '#7cc46a', '#f3ead6'][k % 5])); }
    return fin(b, null, 75, 90);
  });

  /* deux sacs côte à côte */
  ART.twoBags = () => PX.cached('2bags', () => {
    const b = PX.buf(52, 34);
    for (const [x, col, s] of [[14, '#3f6a9a', 1], [36, '#c0503a', 0.85]]) { const C = R5(col); PX.shadeBlob(b, x, 20, 10 * s, 12 * s, C, { amb: 0.2 }); b.rect(x - 6 * s, 10, 12 * s, 3, C[1]); b.ellipse(x, 24, 6 * s, 4 * s, C[2]); b.hline(x - 5, x + 5, 24, C[4]); b.vline(x - 9 * s, 12, 26, hex('#2c2c3a')); }
    PX.text3(b, '1', 12, 16, hex('#fff6e8')); PX.text3(b, '2', 34, 18, hex('#fff6e8'));
    return fin(b, null, 26, 32);
  });

  /* galet gravé */
  ART.engravedPebble = (txt = 'AVANCE') => PX.cached('pebble:' + txt, () => {
    const b = PX.buf(46, 26);
    PX.shadeBlob(b, 23, 14, 20, 10, ST, { amb: 0.2, tex: (x, y) => (hash2(x, y, 3) - 0.5) * 0.08 });
    PX.text3(b, txt, 23 - txt.length * 2, 11, ST[1]);
    return fin(b, null, 23, 24);
  });

  /* montre à gousset géante sur pied */
  ART.pocketWatch = () => PX.cached('pwatch', () => {
    const b = PX.buf(40, 60);
    post(b, 18, 34, 57, M, 4); b.rect(10, 55, 20, 3, M[3]);
    b.ellipse(20, 20, 15, 15, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.84 ? hex(d > 0.95 ? '#8a6a20' : '#e0b850') : hex(dy < -0.2 && dx < 0 ? '#fffaf0' : '#f1e9d8'); });
    b.rect(18, 2, 5, 4, hex('#e0b850')); b.ellipse(20.5, 2, 3, 2, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.5 ? hex('#e0b850') : undefined);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.set(Math.round(20 + Math.cos(a) * 10), Math.round(20 + Math.sin(a) * 10), INK); }
    b.line(20, 20, 20, 12, INK); b.line(20, 20, 26, 22, INK); b.ellipse(20, 26, 3, 3, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.6 ? hex('#a89070') : undefined);
    return fin(b, null, 20, 57);
  });

  /* tour de guet en bois avec escalier */
  ART.watchTower = () => PX.cached('wtowerT', () => {
    const W = 86, H = 150; const b = PX.buf(W, H);
    for (const x of [14, 66]) { logV(b, x, 40, H - 4, 3); }
    for (let y = 60; y < H - 8; y += 26) { b.line(16, y, 64, y + 22, WD[2]); b.line(64, y, 16, y + 22, WD[2]); }
    for (let k = 0; k < 9; k++) { const y = H - 8 - k * 11, x = 20 + k * 4; b.rect(x, y, 14, 3, WD[5]); b.hline(x, x + 13, y, WD[7]); }
    b.line(22, H - 6, 58, 50, WD[3]);
    ART.box(b, 6, 34, 74, 8, 6, WD);
    for (let x = 8; x < 78; x += 6) b.vline(x, 22, 34, WD[3]); b.hline(6, 79, 22, WD[5]);
    b.poly([[2, 22], [84, 22], [43, 2]], (x, y) => rampPick(RAMPS.roofS, clamp(0.85 - (x - 2) / 82 * 0.6), x, y));
    b.vline(43, 0, 4, M[4]); b.poly([[44, 0], [52, 2], [44, 4]], hex('#e8402e'));
    return fin(b, null, 40, H - 3);
  });

  /* statue de mollet sur socle */
  ART.calfMonument = () => PX.cached('calfmon', () => {
    const b = PX.buf(44, 76);
    ART.box(b, 6, 54, 32, 14, 6, ST);
    PX.text3(b, 'SOLEUS', 10, 62, ST[1]);
    const BR = R5('#7a9a8a');
    b.poly([[16, 4], [26, 4], [30, 20], [28, 36], [24, 46], [26, 50], [34, 52], [34, 55], [14, 55], [16, 44], [14, 30], [13, 16]], (x, y) => rampPick(BR, clamp(0.78 - (x - 13) / 20 * 0.55 + (hash2(x, y, 2) - 0.5) * 0.08), x, y));
    b.line(20, 10, 18, 34, BR[1]);
    return fin(b, null, 22, 73);
  });

  /* moulin à eau : bâtiment de pierre avec bief (la roue à aubes se pose devant) */
  ART.millRace = (w = 96) => PX.cached('race:' + w, () => {
    const b = PX.buf(w, 26);
    for (let x = 0; x < w; x++) { b.rect(x, 4, 1, 4, ST[x % 9 === 0 ? 2 : 4]); for (let y = 8; y < 22; y++) b.set(x, y, rampPick(RAMPS.water, clamp(0.55 + (PX.noise(x / 4, y / 2, 3) - 0.5) * 0.4), x, y)); }
    for (let k = 0; k < 10; k++) b.set(hash2(k, 1, 4) * w, 10 + hash2(k, 2, 4) * 10, RAMPS.water[9]);
    return fin(b, null, Math.round(w / 2), 22);
  });
})();
