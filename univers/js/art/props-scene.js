/* Accessoires du Port des Scènes (planète Musique, branche Scène) : port animé le soir, scènes flottantes,
   péniches, loges, radios, hangars du live, labels. Même grain que props.js (vue 3/4, contour encre,
   ombres indigo, lumières crème). Chaque fonction renvoie { cv | frames, glow | glows, w, h, ax, ay }. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART = window.ART || {};
  const INK = PX.INK, N = PX.NEON;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stone;
  const R7 = h => PX.rampFrom(h, 7);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const box = (b, x, y, w, hf, dt, ramp, o) => ART.box(b, x, y, w, hf, dt, ramp, o);
  const C = PX.cached;
  function fin(b, g, ax, ay) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return { cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }; }
  function anim(n, mk) { const fr = []; for (let f = 0; f < n; f++) fr.push(mk(f)); return { frames: fr.map(o => o.cv), glows: fr[0].glow ? fr.map(o => o.glow) : null, w: fr[0].w, h: fr[0].h, ax: fr[0].ax, ay: fr[0].ay }; }
  function cyl(b, x, y, w, h, ramp, base = 0.55) { for (let i = 0; i < w; i++) { const u = (i + 0.5) / w; const v = base + 0.32 * Math.cos((u - 0.3) * Math.PI) - 0.2; for (let j = 0; j < h; j++) b.set(x + i, y + j, rampPick(ramp, clamp(v), x + i, y + j)); } }
  function gs(b, g, x, y, c) { b.set(x, y, c); if (g) g.set(x, y, c); }
  function gr(b, g, x, y, w, h, c) { b.rect(x, y, w, h, c); if (g) g.rect(x, y, w, h, c); }
  function legs(b, x0, x1, y0, y1, ramp = M) { for (const x of [x0, x1]) { b.vline(x, y0, y1, ramp[3]); b.vline(x + 1, y0, y1, ramp[1]); } }
  function post(b, cx, y0, y1, ramp = WD) { b.vline(cx, y0, y1, ramp[4]); b.vline(cx + 1, y0, y1, ramp[2]); }
  function lectern(b, cx, top, bot) { post(b, cx - 1, top + 6, bot, WD); b.rect(cx - 5, bot, 10, 2, WD[2]); b.poly([[cx - 9, top + 7], [cx + 9, top + 7], [cx + 7, top], [cx - 7, top]], WD[5]); }
  function brickWall(b, x0, y0, w, h, ramp = RAMPS.brick) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const row = Math.floor(y / 5), off = (row & 1) * 4; b.set(x, y, (y % 5 === 0 || (x + off) % 8 === 0) ? ramp[2] : ramp[4]); } }
  const BULB = hex('#ffe7a8');

  /* =============== PORT : péniches, camions, conteneurs, grue =============== */
  /* péniche à quai, fenêtres éclairées (à poser sur l'eau, sans collision) */
  ART.scBarge = (col = '#2f5a7a', label = '') => C('sc:barge' + col + label, () => anim(4, f => {
    const W = 200, H = 76; const b = PX.buf(W, H), g = PX.buf(W, H); const K = R7(col);
    const dy = [0, 1, 1, 0][f], by = 60 + dy;
    b.ellipse(100, by + 6, 98, 6, hex('#13304b'));
    b.poly([[2, by - 14], [196, by - 14], [188, by + 2], [12, by + 2]], (x, y) => rampPick(K, clamp(0.7 - (y - by + 14) / 26 - (x - 2) / 900), x, y));
    b.hline(2, 195, by - 14, K[6]); b.hline(10, 190, by - 6, hex('#c0403a'));
    for (let x = 20; x < 180; x += 24) b.ellipse(x, by - 9, 2, 2, K[1]);
    // cabine
    const CB = R7('#e8dcc0');
    box(b, 40, by - 44, 110, 26, 6, CB);
    for (let k = 0; k < 6; k++) { const x = 48 + k * 17; b.rect(x, by - 34, 10, 10, hex('#2a3448')); gr(b, g, x + 1, by - 33, 8, 8, hex('#ffcf7a')); if (k % 2) b.rect(x + 1, by - 33, 4, 8, hex('#c05a6a')); }
    b.rect(42, by - 48, 106, 4, K[2]);
    for (let x = 44; x < 148; x += 6) { const c = [N.pink, N.yellow, N.cyan, N.orange][((x / 6) | 0) % 4]; gs(b, g, x, by - 50 + ((x >> 3) & 1), c); }
    if (label) { const tw = PX.textWidth(label); b.rect(90 - tw / 2 - 3, by - 60, tw + 6, 11, hex('#1a1426')); PX.text(b, label, 90 - tw / 2, by - 58, N.pink); PX.text(g, label, 90 - tw / 2, by - 58, N.pink); }
    b.vline(170, by - 50, by - 14, M[4]); b.rect(166, by - 52, 10, 4, hex('#e25a5a'));
    for (let k = 0; k < 3; k++) b.ellipse(180 - k * 7, by - 20, 3, 3, hex('#e25a5a'));
    return fin(b, g, 100, H - 4);
  }));
  ART.scBarge.variants = [['#2f5a7a', 'BAR'], ['#7a3a3a', '']];

  /* camion de tournée */
  ART.scTourTruck = (col = '#2c2c3a', label = 'ON TOUR') => C('sc:truck' + col + label, () => {
    const W = 176, H = 84; const b = PX.buf(W, H), g = PX.buf(W, H); const K = R7(col);
    box(b, 4, 6, 122, 52, 12, K);
    for (let x = 8; x < 124; x += 10) b.vline(x, 20, 68, K[2]);
    const tw = PX.textWidth(label); b.rect(64 - tw / 2 - 4, 34, tw + 8, 13, hex('#f3ead6')); PX.text(b, label, 64 - tw / 2, 37, hex('#c0403a'));
    // cabine
    box(b, 128, 26, 44, 34, 10, R7('#c8c0b0'));
    b.rect(150, 30, 20, 14, hex('#3a4a6a')); b.line(152, 42, 160, 32, hex('#8fb0c4'));
    gr(b, g, 168, 52, 3, 4, hex('#ffe7a8'));
    for (const x of [26, 52, 140, 160]) b.ellipse(x, 74, 9, 7, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.42 ? M[5] : hex('#16141c'));
    b.rect(4, 68, 168, 4, K[0]);
    return fin(b, g, 88, 80);
  });
  ART.scTourTruck.variants = [['#2c2c3a', 'ON TOUR'], ['#c0403a', 'BACKLINE']];

  /* conteneur maritime */
  ART.scContainer = (col = '#3f7a9a', txt = '') => C('sc:cont' + col + txt, () => {
    const W = 132, H = 66; const b = PX.buf(W, H); const K = R7(col);
    box(b, 2, 2, 128, 52, 8, K, { tex: (i, j, s) => s === 'front' ? ((i % 6 < 2) ? -0.12 : 0) + (hash2(i >> 3, j >> 2, 3) - 0.5) * 0.06 : 0 });
    for (const x of [6, 124]) b.vline(x, 12, 60, K[1]);
    b.rect(104, 16, 18, 40, K[2]); b.vline(112, 16, 56, K[0]); for (const y of [24, 46]) b.hline(104, 121, y, M[6]);
    if (txt) PX.text(b, txt, 14, 28, K[6]);
    for (let k = 0; k < 8; k++) b.set(20 + k * 9, 52, PX.mix(K[3], hex('#b8743a'), 0.6));
    return fin(b, null, 66, 62);
  });
  ART.scContainer.variants = [['#3f7a9a', 'LABEL'], ['#c0603a', ''], ['#7a9a4a', 'MERCH']];

  /* grue de quai */
  ART.scCrane = () => C('sc:crane', () => {
    const W = 120, H = 170; const b = PX.buf(W, H), g = PX.buf(W, H); const Y = R7('#e0a830');
    for (const x of [30, 62]) { for (let y = 40; y < 164; y++) { b.set(x, y, Y[4]); b.set(x + 1, y, Y[2]); } }
    for (let y = 44; y < 160; y += 12) { b.line(30, y, 62, y + 12, Y[3]); b.line(62, y, 30, y + 12, Y[3]); }
    box(b, 20, 26, 54, 14, 6, Y);
    b.rect(48, 30, 20, 10, hex('#3a4a6a'));
    for (let x = 0; x < 116; x++) { b.set(x, 22, Y[4]); b.set(x, 23, Y[2]); if (x % 6 === 0) b.line(x, 22, x + 3, 16, Y[3]); }
    for (let x = 0; x < 116; x++) b.set(x, 16, Y[5]);
    b.vline(104, 24, 92, M[3]); b.rect(98, 92, 13, 6, M[2]); b.line(104, 98, 100, 104, M[5]);
    gs(b, g, 2, 15, N.red); gs(b, g, 114, 15, N.red);
    for (const x of [24, 64]) b.rect(x, 162, 12, 6, M[2]);
    return fin(b, g, 46, 166);
  });

  /* bouée de sauvetage sur poteau */
  ART.scLifebuoy = () => C('sc:lbuoy', () => {
    const b = PX.buf(22, 40);
    post(b, 10, 4, 36, WD); b.rect(6, 35, 10, 3, WD[2]);
    b.ellipse(11, 14, 8, 8, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d < 0.5) return 0; return (Math.floor((Math.atan2(dy, dx) + 3.15) / 0.785) & 1) ? hex('#f3ead6') : hex('#e25a5a'); });
    return fin(b, null, 11, 37);
  });

  /* =============== QUAI DU PREMIER SET =============== */
  /* check-list punaisée sur un pan de mur */
  ART.scChecklist = () => C('sc:check', () => {
    const b = PX.buf(40, 48);
    brickWall(b, 2, 2, 36, 42);
    b.rect(8, 8, 24, 30, hex('#f3ead6')); b.set(20, 8, hex('#e25a5a'));
    PX.text3(b, 'SET', 14, 10, INK);
    for (let k = 0; k < 4; k++) { b.rect(10, 17 + k * 5, 3, 3, hex('#3a3a4a')); if (k < 3) { b.set(10, 18 + k * 5, hex('#3a9a4a')); b.set(11, 19 + k * 5, hex('#3a9a4a')); b.set(12, 17 + k * 5, hex('#3a9a4a')); } b.hline(15, 28 - (k % 2) * 4, 18 + k * 5, hex('#6a6a7a')); }
    b.rect(2, 44, 36, 2, ST[3]);
    return fin(b, null, 20, 45);
  });

  /* loge : miroir entouré d'ampoules (le trac) */
  ART.scMirror = () => C('sc:mirror', () => anim(2, f => {
    const b = PX.buf(44, 52), g = PX.buf(44, 52);
    box(b, 2, 30, 40, 8, 6, WD); legs(b, 4, 38, 44, 49, WD);
    b.rect(8, 2, 28, 28, WD[2]); b.rect(10, 4, 24, 24, hex('#a8c8d8')); b.line(12, 24, 22, 6, hex('#e8f4f8'));
    for (let k = 0; k < 6; k++) { for (const [x, y] of [[8 + k * 5.5, 2], [8 + k * 5.5, 29]]) gs(b, g, Math.round(x), y, (k + f) % 5 ? BULB : hex('#8a7a5a')); }
    for (let k = 0; k < 5; k++) { gs(b, g, 8, 6 + k * 5, BULB); gs(b, g, 35, 6 + k * 5, (k + f) % 4 ? BULB : hex('#8a7a5a')); }
    b.rect(12, 31, 6, 3, hex('#e25a5a')); b.rect(24, 30, 3, 4, hex('#f3ead6')); b.ellipse(30, 32, 3, 1.5, hex('#c8a0e0'));
    return fin(b, g, 22, 49);
  }));

  /* bureau de l'organisateur */
  ART.scOrgDesk = () => C('sc:orgdesk', () => anim(2, f => {
    const b = PX.buf(56, 44), g = PX.buf(56, 44);
    box(b, 2, 18, 52, 14, 8, WD);
    b.rect(6, 12, 14, 8, hex('#f3ead6')); b.rect(8, 10, 12, 8, hex('#e8e0d0')); for (let k = 0; k < 3; k++) b.hline(9, 17, 12 + k * 2, hex('#8a8a9a'));
    b.rect(26, 6, 16, 12, M[2]); b.rect(27, 7, 14, 9, hex('#1a2a3a')); for (let k = 0; k < 3; k++) gs(b, g, 29 + k * 4, 10 + (k + f) % 3, N.cyan);
    b.rect(44, 14, 8, 4, hex('#c0403a')); b.rect(45, 12, 6, 2, INK);
    PX.text3(b, 'ORGA', 20, 30, WD[1]);
    return fin(b, g, 28, 41);
  }));

  /* feuille punaisée (fiche technique) sur un panneau de liège */
  ART.scPinnedSheet = () => C('sc:fiche', () => {
    const b = PX.buf(36, 50);
    for (const x of [5, 29]) post(b, x, 20, 46);
    b.rect(2, 2, 32, 24, WD[2]); b.rect(3, 3, 30, 22, hex('#b48a5e'));
    b.rect(9, 5, 18, 19, hex('#f3ead6')); b.set(18, 5, hex('#e25a5a'));
    PX.text3(b, 'FT', 11, 7, INK); for (let k = 0; k < 4; k++) b.hline(11, 24 - (k % 2) * 3, 13 + k * 2, hex('#6a6a7a'));
    b.rect(5, 18, 2, 2, hex('#e25a5a')); b.rect(29, 7, 3, 4, hex('#fff6c0'));
    return fin(b, null, 18, 47);
  });

  /* retour de scène : enceinte inclinée */
  ART.scWedge = () => C('sc:wedge', () => anim(2, f => {
    const b = PX.buf(40, 26); const K = R7('#2c2c3a');
    b.poly([[2, 22], [38, 22], [38, 12], [8, 4], [2, 4]], (x, y) => rampPick(K, clamp(0.5 - (x - 2) / 80), x, y));
    b.poly([[10, 6], [36, 13], [36, 20], [10, 20]], K[1]);
    b.ellipse(22, 14, 7 + f * 0.6, 5 + f * 0.4, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.3 ? M[5] : rampPick(M, clamp(0.35 - dx * 0.2 - dy * 0.2), x, y));
    b.ellipse(32, 15, 2, 2, M[4]);
    return fin(b, null, 20, 23);
  }));

  /* enveloppe de cachet dans une boîte à cachets */
  ART.scEnvelope = () => C('sc:env', () => {
    const b = PX.buf(30, 44);
    lectern(b, 15, 18, 40);
    b.rect(5, 8, 20, 13, hex('#e8dcc0')); b.line(5, 8, 15, 15, hex('#b8a888')); b.line(25, 8, 15, 15, hex('#b8a888'));
    b.ellipse(15, 15, 2.5, 2.5, hex('#c0302a')); PX.text3(b, '€', 21, 16, hex('#3a7a3a'));
    return fin(b, null, 15, 41);
  });

  /* boîte à idées */
  ART.scIdeaBox = () => C('sc:idea', () => anim(2, f => {
    const b = PX.buf(26, 46), g = PX.buf(26, 46);
    post(b, 12, 22, 42, M); b.rect(7, 41, 12, 3, M[2]);
    box(b, 3, 4, 20, 18, 4, R7('#3f7a9a'));
    b.rect(8, 6, 10, 2, INK); b.rect(10, 2, 6, 4, hex('#f3ead6'));
    b.ellipse(13, 14, 3, 3, hex('#ffd84f')); if (f) g.ellipse(13, 14, 3, 3, hex('#ffd84f')); b.rect(12, 17, 3, 2, M[5]);
    return fin(b, g, 13, 43);
  }));

  /* bouteille d'eau posée sur une caisse (secret) */
  ART.scWaterBottle = () => C('sc:water', () => {
    const b = PX.buf(26, 34);
    box(b, 2, 16, 22, 10, 4, R7('#2c2c3a'));
    b.rect(10, 4, 6, 12, hex('#a8d8f0')); b.rect(11, 2, 4, 2, hex('#3a7ac0')); b.hline(10, 15, 9, hex('#3a7ac0')); b.vline(11, 5, 14, hex('#e8f8ff'));
    return fin(b, null, 13, 31);
  });

  /* petite scène portative (objet) */
  ART.scMiniStage = () => C('sc:mini', () => anim(2, f => {
    const b = PX.buf(64, 52), g = PX.buf(64, 52);
    box(b, 2, 34, 60, 10, 6, WD);
    for (const x of [4, 58]) { b.vline(x, 4, 34, M[4]); b.vline(x + 1, 4, 34, M[2]); }
    b.hline(4, 59, 4, M[5]); for (let k = 0; k < 5; k++) { const c = [N.pink, N.yellow, N.cyan, N.violet, N.orange][(k + f) % 5]; gr(b, g, 10 + k * 11, 6, 4, 3, c); }
    b.rect(26, 26, 12, 8, R7('#3a3440')[3]); b.rect(28, 24, 8, 2, M[6]); gs(b, g, 30, 25, N.green);
    return fin(b, g, 32, 49);
  }));

  /* =============== MAISON DES COLLECTIFS =============== */
  /* portes grandes ouvertes, lumière chaude à l'intérieur (à poser devant la façade, sans collision) */
  ART.scOpenDoors = () => C('sc:odoors', () => anim(3, f => {
    const W = 64, H = 50; const b = PX.buf(W, H), g = PX.buf(W, H);
    b.rect(16, 6, 32, 40, hex('#ffcf7a')); g.rect(16, 6, 32, 40, hex('#ffcf7a'));
    for (let k = 0; k < 3; k++) { const x = 20 + k * 9, y = 26 + (k + f) % 2; b.rect(x, y, 5, 14, hex('#3a2a40')); b.ellipse(x + 2.5, y - 2, 3, 3, hex('#3a2a40')); }
    b.poly([[4, 2], [16, 6], [16, 46], [4, 48]], WD[4]); b.poly([[60, 2], [48, 6], [48, 46], [60, 48]], WD[3]);
    for (const x of [7, 56]) b.rect(x, 22, 2, 4, hex('#d8b048'));
    b.rect(14, 4, 36, 3, WD[2]);
    b.poly([[16, 46], [48, 46], [56, 50], [8, 50]], hex('#ffcf7a')); g.poly([[16, 46], [48, 46], [56, 50], [8, 50]], hex('#ffcf7a'));
    return { cv: b.canvas(), glow: g.canvas(), w: W, h: H, ax: 32, ay: 49 };
  }));

  /* tableau de réunion couvert de post-it */
  ART.scMeetingBoard = () => C('sc:meet', () => {
    const b = PX.buf(48, 52);
    b.line(10, 30, 4, 49, M[3]); b.line(38, 30, 44, 49, M[3]); b.line(24, 30, 24, 49, M[2]);
    b.rect(2, 2, 44, 30, M[5]); b.rect(4, 4, 40, 26, hex('#f3f3f0'));
    const cols = ['#ffd84f', '#ff8fb0', '#9be08a', '#8ac8ff'];
    for (let k = 0; k < 8; k++) { const x = 6 + (k % 4) * 9, y = 7 + Math.floor(k / 4) * 10; b.rect(x, y, 7, 7, hex(cols[k % 4])); b.hline(x + 1, x + 5, y + 3, hex('#6a6a7a')); }
    b.line(6, 27, 40, 27, hex('#3a5aa0')); PX.text3(b, 'SOIREE', 14, 22, hex('#c0302a'));
    return fin(b, null, 24, 49);
  });

  /* étagère commune : matériel partagé */
  ART.scSharedShelf = () => C('sc:shelf', () => {
    const b = PX.buf(52, 58);
    box(b, 2, 2, 48, 50, 4, WD);
    for (let r = 0; r < 3; r++) { b.rect(4, 8 + r * 15, 44, 13, WD[1]); b.hline(4, 47, 21 + r * 15, WD[5]); }
    box(b, 6, 12, 14, 8, 2, R7('#2c2c3a')); b.ellipse(13, 16, 3, 3, M[4]);
    box(b, 24, 14, 20, 6, 2, R7('#5a5a62')); for (let k = 0; k < 5; k++) b.set(26 + k * 4, 17, hex('#ffd84f'));
    for (let k = 0; k < 3; k++) b.ellipse(10 + k * 8, 32, 3.5, 3.5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.5 ? hex(['#e25a5a', '#ffd84f', '#52f2ff'][k]) : 0);
    box(b, 34, 28, 12, 8, 2, R7('#c0403a'));
    for (let k = 0; k < 5; k++) b.rect(6 + k * 8, 40, 6, 9, hex(['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#f3ead6'][k]));
    PX.text3(b, 'COMMUN', 13, 3, hex('#f3ead6'));
    return fin(b, null, 26, 55);
  });

  /* registre relié sur un pupitre (association loi 1901) */
  ART.scLedger = () => C('sc:ledger', () => {
    const b = PX.buf(30, 44);
    lectern(b, 15, 18, 40);
    b.poly([[6, 24], [24, 24], [23, 16], [7, 16]], hex('#7a2a3a')); b.poly([[8, 22], [22, 22], [21, 17], [9, 17]], hex('#f3ead6'));
    b.vline(15, 17, 22, hex('#c8c0b0')); PX.text3(b, '1901', 9, 18, hex('#7a2a3a'));
    return fin(b, null, 15, 41);
  });

  /* parchemin à l'entrée (charte d'accueil) */
  ART.scCharter = () => C('sc:charter', () => {
    const b = PX.buf(32, 56);
    for (const x of [4, 26]) post(b, x, 6, 52, WD);
    b.rect(6, 8, 20, 30, hex('#e8d8a8')); b.ellipse(16, 8, 11, 2, hex('#c8b888')); b.ellipse(16, 38, 11, 2, hex('#c8b888'));
    PX.text3(b, 'BIEN', 9, 12, hex('#7a3a2a')); PX.text3(b, 'VENUE', 7, 18, hex('#7a3a2a'));
    for (let k = 0; k < 4; k++) b.hline(9, 23, 25 + k * 3, hex('#8a7a5a'));
    b.set(14, 36, hex('#e25a5a')); b.set(16, 35, hex('#e25a5a')); b.set(18, 36, hex('#e25a5a')); b.set(16, 37, hex('#e25a5a'));
    return fin(b, null, 16, 53);
  });

  /* tableau de line-up */
  ART.scLineup = () => C('sc:lineup', () => anim(2, f => {
    const b = PX.buf(52, 56), g = PX.buf(52, 56);
    for (const x of [6, 44]) post(b, x, 28, 52, M);
    box(b, 2, 2, 48, 28, 3, R7('#1a1426'));
    PX.text3(b, 'LINE-UP', 13, 5, N.pink); PX.text3(g, 'LINE-UP', 13, 5, N.pink);
    const L = [['22H', 'WARM'], ['00H', 'LIVE'], ['02H', 'PEAK'], ['04H', 'CLOSE']];
    L.forEach(([h, n], k) => { PX.text3(b, h, 6, 12 + k * 5, hex('#ffd84f')); PX.text3(b, n, 22, 12 + k * 5, hex('#f3ead6')); });
    gs(b, g, 46, 12 + f * 5, N.green);
    return fin(b, g, 26, 53);
  }));

  /* pile d'affiches (faire connaître la soirée) */
  ART.scPosterPile = () => C('sc:ppile', () => {
    const b = PX.buf(36, 30);
    box(b, 4, 18, 28, 4, 4, WD);
    const cols = ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a'];
    for (let k = 0; k < 6; k++) { const y = 17 - k * 2, x = 6 + ((k * 3) % 5); b.rect(x, y, 22, 3, hex(cols[k % 5])); b.hline(x, x + 21, y, hex('#f3ead6')); }
    b.ellipse(26, 4, 5, 3, hex('#f3ead6')); b.rect(25, 2, 2, 6, hex('#c8c0b0'));
    return fin(b, null, 18, 27);
  });

  /* foulard noir accroché à une patère (secret) */
  ART.scScarf = () => C('sc:scarf', () => {
    const b = PX.buf(20, 52);
    post(b, 9, 4, 48, WD); b.rect(4, 47, 12, 3, WD[2]); b.rect(3, 6, 14, 2, WD[5]);
    b.poly([[4, 8], [9, 8], [8, 26], [5, 28]], hex('#2a2430')); b.poly([[11, 8], [16, 8], [15, 22], [12, 24]], hex('#3a3440'));
    return fin(b, null, 10, 49);
  });

  /* =============== TOUR DE LA RADIO =============== */
  /* studio vitré coiffé d'une lampe « ON AIR » (repère) */
  ART.scRadioStudio = () => C('sc:studio', () => anim(4, f => {
    const W = 136, H = 150; const b = PX.buf(W, H), g = PX.buf(W, H); const K = R7('#5a5a72');
    // tour en treillis derrière
    for (let y = 2; y < 70; y++) { const hw = 4 + (70 - y) * 0.12; b.set(Math.round(68 - hw), y, M[4]); b.set(Math.round(68 + hw), y, M[3]); if (y % 8 === 0) b.line(Math.round(68 - hw), y, Math.round(68 + hw), y + 8, M[4]); }
    gs(b, g, 68, 1, f % 2 ? N.red : hex('#5a2020'));
    for (const [x, y] of [[56, 20], [80, 30]]) { b.ellipse(x, y, 5, 6, M[6]); b.ellipse(x - 1, y, 3, 4, M[4]); }
    // bâtiment
    box(b, 8, 60, 120, 76, 8, K);
    b.rect(16, 74, 104, 40, hex('#26324a'));
    gr(b, g, 18, 76, 100, 36, hex('#7aa0c8')); b.rect(18, 76, 100, 36, hex('#3a4e70'));
    // intérieur : console, animateur, micro
    b.rect(30, 98, 76, 10, M[2]); for (let k = 0; k < 10; k++) gs(b, g, 34 + k * 7, 100, [N.green, N.yellow, N.red][(k + f) % 3]);
    b.rect(60, 86, 8, 10, hex('#c05a6a')); b.ellipse(64, 83, 4, 4, hex('#e6b48f')); b.rect(58, 80, 12, 2, M[1]);
    b.line(76, 90, 70, 84, M[5]); b.ellipse(69, 83, 2, 3, M[6]);
    for (let k = 0; k < 4; k++) b.vline(18 + k * 33, 76, 111, M[5]);
    b.line(22, 108, 34, 78, hex('#8fb0c4'));
    // ON AIR
    b.rect(44, 62, 48, 10, hex('#1a1426'));
    const on = f !== 3; PX.text(b, 'ON AIR', 50, 64, on ? hex('#ff4a4a') : hex('#5a2020')); if (on) PX.text(g, 'ON AIR', 50, 64, hex('#ff4a4a'));
    b.rect(60, 120, 16, 18, hex('#2a2a3a')); b.rect(61, 121, 14, 17, hex('#5a6a8a'));
    PX.text3(b, '93.9 FM', 20, 124, hex('#f3ead6'));
    return fin(b, g, 68, 144);
  }));

  /* valise de voyage (préparer une émission) */
  ART.scSuitcase = () => C('sc:valise', () => {
    const b = PX.buf(36, 34); const K = R7('#3f6a8a');
    box(b, 2, 8, 32, 16, 6, K); b.rect(13, 3, 10, 5, K[1]); b.rect(15, 4, 6, 3, 0);
    for (const x of [8, 28]) b.vline(x, 8, 29, K[5]);
    b.rect(12, 16, 8, 6, hex('#ffd84f')); b.rect(22, 14, 7, 5, hex('#f3ead6')); PX.text3(b, 'CD', 13, 17, INK);
    b.rect(4, 30, 4, 2, K[0]); b.rect(28, 30, 4, 2, K[0]);
    return fin(b, null, 18, 31);
  });

  /* micro sur bras articulé */
  ART.scBoomMic = () => C('sc:boom', () => {
    const b = PX.buf(40, 50);
    box(b, 2, 34, 36, 6, 6, WD); legs(b, 4, 34, 46, 48, WD);
    b.rect(30, 26, 4, 8, M[2]); b.line(32, 26, 20, 12, M[5]); b.line(33, 26, 21, 12, M[3]); b.line(20, 12, 10, 18, M[5]); b.line(20, 13, 10, 19, M[3]);
    b.ellipse(20, 12, 2, 2, M[6]);
    b.rect(5, 16, 7, 12, M[2]); b.ellipse(8.5, 16, 3.5, 3, M[6]); for (let y = 18; y < 27; y += 2) b.hline(5, 11, y, M[4]);
    b.ellipse(8.5, 12, 6, 2, hex('#3a3440'));
    return fin(b, null, 20, 47);
  });

  /* feuille de route sur un porte-bloc */
  ART.scRundown = () => C('sc:rundown', () => {
    const b = PX.buf(30, 46);
    post(b, 14, 22, 42, M); b.rect(9, 41, 12, 3, M[2]);
    b.rect(5, 2, 20, 24, WD[4]); b.rect(7, 5, 16, 20, hex('#f3ead6')); b.rect(11, 1, 8, 4, M[6]);
    for (let k = 0; k < 5; k++) { PX.text3(b, String(k + 1), 8, 6 + k * 4 - 1, hex('#c0403a')); b.hline(12, 21 - (k % 2) * 3, 7 + k * 4, hex('#6a6a7a')); }
    return fin(b, null, 15, 43);
  });

  /* antenne bricolée (radios libres) */
  ART.scDIYAntenna = () => C('sc:diyant', () => anim(2, f => {
    const b = PX.buf(40, 80), g = PX.buf(40, 80);
    b.line(20, 10, 18, 74, WD[4]); b.line(21, 10, 19, 74, WD[2]);
    for (const [y, w] of [[14, 14], [24, 10], [34, 16]]) { b.line(20 - w, y + 2, 20 + w, y - 2, M[5]); }
    b.line(20, 30, 4, 76, M[3]); b.line(20, 30, 36, 76, M[3]);
    b.ellipse(26, 46, 6, 4, hex('#c0603a')); PX.text3(b, 'FM', 23, 44, hex('#f3ead6'));
    b.rect(10, 70, 18, 6, R7('#3a3440')[3]); gs(b, g, 20, 10, f ? N.red : hex('#5a2020'));
    for (let k = 0; k < 2; k++) { const r = 4 + k * 4 + f * 2; gs(b, g, 20 - r, 8, N.cyan); gs(b, g, 20 + r, 8, N.cyan); }
    return fin(b, g, 20, 76);
  }));

  /* tampon officiel géant sur un bureau (droits de diffusion) */
  ART.scStamp = () => C('sc:stamp', () => {
    const b = PX.buf(40, 40);
    box(b, 2, 18, 36, 8, 6, WD); legs(b, 4, 34, 32, 37, WD);
    b.rect(8, 18, 16, 4, hex('#f3ead6')); b.ellipse(16, 20, 5, 2, hex('#c0302a'));
    b.rect(26, 12, 10, 4, M[3]); cyl(b, 29, 2, 4, 10, WD); b.ellipse(31, 2, 4, 2, WD[6]);
    PX.text3(b, 'OK', 13, 19, hex('#f3ead6'));
    return fin(b, null, 20, 37);
  });

  /* fauteuil d'auditeur avec poste */
  ART.scArmchair = () => C('sc:armchair', () => anim(2, f => {
    const b = PX.buf(44, 40), g = PX.buf(44, 40); const K = R7('#7a5a3a');
    box(b, 4, 4, 22, 16, 4, K); box(b, 4, 20, 22, 6, 6, K);
    for (const x of [1, 24]) box(b, x, 14, 5, 12, 3, R7('#5a3a2a'));
    b.rect(6, 34, 3, 4, K[0]); b.rect(21, 34, 3, 4, K[0]);
    box(b, 30, 22, 12, 10, 4, R7('#c8a070')); b.ellipse(34, 30, 2.5, 2.5, K[1]); gs(b, g, 39, 26, f ? N.orange : hex('#5a3a1a'));
    if (f) { gs(b, g, 36, 16, N.pink); gs(b, g, 37, 14, N.pink); }
    return fin(b, g, 22, 37);
  }));

  /* vieux poste à galène (secret) */
  ART.scCrystalRadio = () => C('sc:galene', () => {
    const b = PX.buf(32, 30);
    box(b, 2, 12, 28, 10, 6, R7('#6a4a2a'));
    b.ellipse(10, 14, 4, 2, hex('#c8a040')); b.line(10, 13, 14, 8, M[6]); b.ellipse(15, 7, 2, 2, hex('#a8c8d8'));
    for (let k = 0; k < 6; k++) b.ellipse(23, 10 - k, 4, 1.2, hex('#c87a3a'));
    b.line(4, 22, 2, 2, M[3]);
    return fin(b, null, 16, 27);
  });

  /* lampe « ON AIR » sur pied (objet) */
  ART.scOnAir = () => C('sc:onair', () => anim(2, f => {
    const b = PX.buf(40, 50), g = PX.buf(40, 50);
    post(b, 19, 18, 46, M); b.rect(13, 45, 14, 3, M[2]);
    box(b, 2, 2, 36, 14, 3, R7('#2a2430'));
    PX.text3(b, 'ON AIR', 8, 7, f ? hex('#ff4a4a') : hex('#6a2a2a')); if (f) { PX.text3(g, 'ON AIR', 8, 7, hex('#ff4a4a')); g.rect(5, 5, 30, 9, hex('#6a1010')); }
    return fin(b, g, 20, 47);
  }));

  /* =============== HANGAR DU LIVE =============== */
  /* table chargée de machines (repère) : tout clignote */
  ART.scLiveTable = () => C('sc:livetable', () => anim(4, f => {
    const W = 168, H = 76; const b = PX.buf(W, H), g = PX.buf(W, H);
    box(b, 4, 30, 160, 14, 10, R7('#2c2c3a'));
    for (const x of [10, 82, 156]) { b.rect(x, 54, 4, 18, M[2]); b.vline(x, 54, 71, M[4]); }
    const mach = [[8, 20, '#c8c0b0', 'dm'], [34, 30, '#3a3a4a', 'mixer'], [70, 24, '#5a5a62', 'pads'], [100, 28, '#c8a070', 'synth'], [134, 24, '#2a3a4a', 'seq']];
    for (const [x, w, c, k] of mach) {
      const K = R7(c); box(b, x, 18, w, 6, 8, K);
      if (k === 'dm' || k === 'seq') for (let i = 0; i < 8; i++) { const on = (i + f * 2) % 8 < 2; gs(b, g, x + 2 + i * 2.2 | 0, 27, on ? N.red : hex('#5a2020')); }
      if (k === 'mixer') for (let i = 0; i < 6; i++) { b.vline(x + 4 + i * 4, 20, 28, INK); b.rect(x + 3 + i * 4, 21 + (i * 3 + f) % 6, 3, 2, M[7]); }
      if (k === 'pads') for (let r = 0; r < 2; r++) for (let c2 = 0; c2 < 4; c2++) { const on = (r * 4 + c2) === (f * 3) % 8; b.rect(x + 2 + c2 * 5, 19 + r * 4, 4, 3, on ? N.orange : hex('#a8a8b0')); if (on) g.rect(x + 2 + c2 * 5, 19 + r * 4, 4, 3, N.orange); }
      if (k === 'synth') { for (let i = 0; i < 6; i++) b.ellipse(x + 3 + i * 4.4, 21, 1.4, 1.4, K[5]); b.rect(x + 1, 24, w - 2, 3, hex('#f3ead6')); }
    }
    // portable, câbles
    b.rect(64, 4, 26, 14, M[2]); b.rect(65, 5, 24, 12, hex('#1a2a3a')); for (let i = 0; i < 6; i++) gr(b, g, 67 + i * 4, 7 + ((i + f) % 3) * 3, 3, 2, [N.pink, N.cyan, N.yellow][i % 3]);
    b.rect(62, 18, 30, 2, M[4]);
    const cols = ['#ff4fa0', '#52f2ff', '#ffd84f', '#78ff8a'];
    for (let k = 0; k < 4; k++) { const x0 = 20 + k * 36, x1 = 40 + k * 34; for (let s = 0; s <= 20; s++) { const u = s / 20; b.set(Math.round(x0 + (x1 - x0) * u), Math.round(44 + Math.sin(u * 3.14) * 10), hex(cols[k])); } }
    return fin(b, g, W / 2, H - 4);
  }));

  /* deux pupitres (DJ set ou live ?) */
  ART.scTwoDesks = () => C('sc:2desks', () => anim(2, f => {
    const b = PX.buf(64, 40), g = PX.buf(64, 40);
    for (const [x, c, lbl] of [[2, '#3a3a4a', 'DJ'], [34, '#5a3a5a', 'LIVE']]) {
      box(b, x, 12, 28, 10, 6, R7(c)); legs(b, x + 3, x + 23, 28, 37, M);
      PX.text3(b, lbl, x + 10, 23, hex('#f3ead6'));
      if (lbl === 'DJ') { for (const px of [x + 7, x + 21]) b.ellipse(px, 15, 5, 3, hex('#191621')); gs(b, g, x + 14, 14, f ? N.cyan : N.pink); }
      else for (let i = 0; i < 8; i++) gs(b, g, x + 3 + i * 3, 15, (i + f * 3) % 4 ? hex('#5a3a5a') : N.orange);
    }
    return fin(b, g, 32, 37);
  }));

  /* casiers étiquetés (préparer un set live) */
  ART.scLockers = () => C('sc:lockers', () => {
    const b = PX.buf(56, 60); const K = R7('#4a6a7a');
    box(b, 2, 2, 52, 52, 4, K);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = 5 + c * 12, y = 8 + r * 15; b.rect(x, y, 10, 13, K[4]); b.hline(x, x + 9, y, K[5]); b.rect(x + 2, y + 2, 6, 3, hex('#f3ead6')); b.set(x + 8, y + 7, M[6]); for (let s = 0; s < 3; s++) b.hline(x + 2, x + 7, y + 8 + s, K[2]); }
    const L = ['KICK', 'BASS', 'PADS', 'FX'];
    L.forEach((l, c) => PX.text3(b, l.slice(0, 2), 6 + c * 12, 10, INK));
    return fin(b, null, 28, 57);
  });

  /* pupitre de chef et sa baguette (synchroniser des machines) */
  ART.scBaton = () => C('sc:baton', () => anim(4, f => {
    const b = PX.buf(40, 50);
    box(b, 4, 36, 32, 6, 6, R7('#5a2a3a'));
    lectern(b, 20, 14, 36);
    b.rect(12, 14, 16, 6, hex('#f3ead6'));
    const a = [-0.8, -0.3, 0.2, -0.3][f]; b.line(24, 10, Math.round(24 + Math.cos(a) * 14), Math.round(10 + Math.sin(a) * 14), hex('#f3ead6')); b.rect(23, 9, 3, 3, WD[5]);
    PX.text3(b, '120', 14, 38, hex('#ffd84f'));
    return fin(b, null, 20, 47);
  }));

  /* pédale de looper géante ('green' ou 'gold' pour l'objet rare) */
  ART.scLooper = (kind = 'green') => C('sc:looper' + kind, () => anim(4, f => {
    const b = PX.buf(44, 36), g = PX.buf(44, 36); const K = R7(kind === 'gold' ? '#e0b040' : '#3a9a5a');
    box(b, 4, 8, 36, 16, 8, K);
    b.ellipse(22, 16, 7, 4, M[6]); b.ellipse(22, 15, 6, 3, M[7]);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; gs(b, g, Math.round(22 + Math.cos(a) * 11), Math.round(14 + Math.sin(a) * 5), k === f * 2 ? N.red : PX.mix(K[2], INK, 0.3)); }
    b.rect(8, 26, 6, 3, M[5]); b.rect(30, 26, 6, 3, M[5]);
    PX.text3(b, 'LOOP', 15, 25, K[0]);
    return fin(b, g, 22, 33);
  }));
  ART.scLooper.variants = [['green'], ['gold']];

  /* petit mixeur à 8 voies */
  ART.scMixer8 = () => C('sc:mix8', () => anim(3, f => {
    const b = PX.buf(48, 34), g = PX.buf(48, 34);
    box(b, 2, 8, 44, 10, 8, R7('#2c2c3a')); legs(b, 5, 39, 26, 31, M);
    for (let k = 0; k < 8; k++) { const x = 6 + k * 5; b.set(x, 10, hex('#e25a5a')); b.set(x, 12, hex('#4f7fe0')); b.vline(x, 14, 17, INK); b.rect(x - 1, 14 + ((k + f) % 4), 3, 1, M[7]); gs(b, g, x + 1, 9, (k + f) % 3 ? N.green : N.yellow); }
    return fin(b, g, 24, 31);
  }));

  /* caisse à outils de régie (survivre à une panne) */
  ART.scToolbox = () => C('sc:tools', () => {
    const b = PX.buf(40, 32); const K = R7('#2c2c3a');
    box(b, 2, 10, 36, 12, 4, K); for (const [x, y] of [[2, 10], [36, 10], [2, 24], [36, 24]]) b.rect(x, y, 2, 2, M[6]);
    b.rect(14, 4, 12, 2, M[5]); b.vline(14, 4, 10, M[5]); b.vline(25, 4, 10, M[5]);
    b.rect(6, 16, 10, 5, hex('#ffd84f')); PX.text3(b, 'GAFF', 6, 16, INK);
    b.line(26, 10, 34, 2, M[6]); b.ellipse(22, 9, 3, 2, hex('#e8402e'));
    return fin(b, null, 20, 29);
  });

  /* caméra en plongée sur une perche (montrer son jeu) */
  ART.scOverheadCam = () => C('sc:ocam', () => anim(2, f => {
    const b = PX.buf(56, 70), g = PX.buf(56, 70);
    b.line(8, 66, 14, 50, M[3]); b.line(20, 66, 14, 50, M[3]); b.vline(14, 10, 64, M[4]); b.vline(15, 10, 64, M[2]);
    b.line(14, 10, 46, 14, M[5]); b.line(14, 11, 46, 15, M[3]);
    box(b, 40, 14, 12, 8, 3, R7('#2c2c3a')); b.ellipse(46, 25, 3, 2, M[1]); gs(b, g, 50, 16, f ? N.red : hex('#5a2020'));
    b.ellipse(46, 62, 10, 3, (x, y, dx, dy) => f ? hex('#52f2ff') : 0); g.ellipse(46, 62, 10, 3, f ? hex('#52f2ff') : 0);
    return fin(b, g, 14, 66);
  }));

  /* deux claviers reliés par un câble (secret : la première poignée de main MIDI) */
  ART.scLinkedKeys = () => C('sc:linked', () => {
    const b = PX.buf(64, 30);
    for (const [x, c] of [[2, '#c8a070'], [36, '#3a3a4a']]) { box(b, x, 6, 26, 6, 5, R7(c)); b.rect(x + 2, 12, 22, 4, hex('#f3ead6')); for (let k = 0; k < 7; k++) { b.vline(x + 3 + k * 3, 12, 15, hex('#a09a90')); if (k % 7 !== 2) b.rect(x + 4 + k * 3, 12, 2, 2, INK); } legs(b, x + 3, x + 21, 17, 27, M); }
    for (let x = 24; x < 40; x++) b.set(x, 8 + Math.round(Math.sin((x - 24) / 15 * Math.PI) * -5), hex('#e25a5a'));
    PX.text3(b, 'MIDI', 24, 22, hex('#f3ead6'));
    return fin(b, null, 32, 27);
  });

  /* =============== COMPTOIR DES LABELS =============== */
  /* grande presse à vinyles fumante (repère) */
  ART.scBigPress = () => C('sc:bpress', () => anim(4, f => {
    const W = 112, H = 116; const b = PX.buf(W, H), g = PX.buf(W, H); const K = R7('#6a7a8a');
    box(b, 6, 82, 100, 14, 10, R7('#3a3440'));
    for (const x of [14, 86]) box(b, x, 14, 12, 70, 4, K);
    box(b, 10, 6, 92, 12, 8, K);
    cyl(b, 48, 26, 16, 18 + [0, 4, 8, 4][f], M);
    box(b, 32, 44 + [0, 4, 8, 4][f], 48, 6, 4, M);
    // galette
    b.ellipse(56, 78, 22, 6, hex('#1a1622')); b.ellipse(56, 78, 7, 2, hex('#c0403a')); b.ellipse(56, 76, 24, 3, M[5]);
    gr(b, g, 34, 72, 44, 2, hex('#ff8a3a'));
    b.rect(90, 40, 14, 20, R7('#2c2c3a')[3]); for (let k = 0; k < 3; k++) gs(b, g, 94 + k * 3, 44, [N.green, N.yellow, N.red][(k + f) % 3]); b.ellipse(97, 54, 3, 3, M[6]);
    PX.text(b, 'PRESSAGE', 30, 88, hex('#f3ead6'));
    return fin(b, g, 56, 110);
  }));

  /* guichet à formulaires (déclarer une œuvre) */
  ART.scCounter = () => C('sc:counter', () => anim(2, f => {
    const b = PX.buf(64, 60), g = PX.buf(64, 60); const K = R7('#c8b890');
    box(b, 2, 4, 60, 48, 4, K);
    b.rect(10, 12, 44, 20, hex('#3a4a6a')); gr(b, g, 11, 13, 42, 18, hex('#ffe7a8')); b.rect(11, 13, 42, 18, hex('#8aa8c8'));
    b.rect(30, 18, 6, 10, hex('#7a5a8a')); b.ellipse(33, 16, 3, 3, hex('#e6b48f'));
    for (let k = 0; k < 3; k++) b.vline(10 + k * 22, 12, 31, M[5]);
    b.rect(6, 32, 52, 4, K[5]); b.rect(22, 30, 20, 2, hex('#f3ead6'));
    b.rect(4, 4, 56, 7, hex('#2f4f6f')); PX.text3(b, 'DEPOT', 22, 5, hex('#f3ead6'));
    for (let k = 0; k < 4; k++) b.rect(8 + k * 6, 40 + (k % 2), 5, 7, hex('#f3ead6'));
    b.rect(44, 38, 12, 10, hex('#e8e0d0')); PX.text3(b, 'N', 48, 40, hex('#c0402a'));
    return fin(b, g, 32, 57);
  }));

  /* étiquettes à code-barres sur une caisse */
  ART.scBarcodes = () => C('sc:barcode', () => {
    const b = PX.buf(40, 34);
    box(b, 2, 8, 36, 16, 6, WD);
    for (const [x, y] of [[6, 14], [22, 16]]) { b.rect(x, y, 12, 8, hex('#f3ead6')); for (let i = 0; i < 10; i++) if (hash2(i, x, 3) < 0.6) b.vline(x + 1 + i, y + 1, y + 5, INK); PX.text3(b, '00', x + 2, y + 5, hex('#3a3a4a')); }
    b.rect(10, 2, 16, 6, hex('#ffd84f')); PX.text3(b, 'ISRC', 11, 3, INK);
    return fin(b, null, 20, 31);
  });

  /* deux coffres (droits d'auteur et droits voisins) */
  ART.scTwoChests = () => C('sc:2chests', () => {
    const b = PX.buf(60, 34);
    for (const [x, c, l] of [[2, '#8a5a3a', 'AUTEUR'], [32, '#3a5a8a', 'VOISIN']]) { const K = R7(c); box(b, x, 10, 26, 14, 6, K); b.ellipse(x + 13, 10, 13, 4, (xx, yy, dx, dy) => dy < 0 ? K[5] : 0); for (const xx of [x + 4, x + 21]) b.vline(xx, 8, 29, hex('#d8b048')); b.rect(x + 11, 18, 4, 5, hex('#d8b048')); PX.text3(b, l, x + 2, 25, K[6]); }
    return fin(b, null, 30, 31);
  });

  /* tapis roulant de colis (distribution numérique) */
  ART.scConveyor = () => C('sc:conv', () => anim(4, f => {
    const W = 96, H = 44; const b = PX.buf(W, H);
    box(b, 2, 20, 92, 6, 6, R7('#3a3440')); legs(b, 6, 86, 32, 41, M);
    for (let x = 4; x < 92; x += 4) b.set(x + (f % 4), 22, M[6]);
    for (let k = 0; k < 4; k++) { const x = ((k * 24 + f * 6) % 88) + 4; const K = R7(['#c8a070', '#b89060', '#d8b080', '#a87a50'][k]); box(b, x, 10, 14, 7, 4, K); b.vline(x + 7, 10, 20, hex('#d8c8a0')); b.rect(x + 2, 15, 5, 3, hex('#f3ead6')); }
    b.ellipse(4, 26, 3, 3, M[5]); b.ellipse(92, 26, 3, 3, M[5]);
    return fin(b, null, W / 2, H - 3);
  }));

  /* galettes de vinyle chaud qui fument */
  ART.scHotVinyl = () => C('sc:hotvin', () => anim(3, f => {
    const b = PX.buf(40, 40), g = PX.buf(40, 40);
    box(b, 4, 22, 32, 6, 6, WD); legs(b, 6, 32, 34, 37, WD);
    for (let k = 0; k < 4; k++) { b.ellipse(20, 20 - k * 2, 12, 4, hex('#1a1622')); b.ellipse(20, 19 - k * 2, 12, 3.5, hex('#2a2430')); }
    b.ellipse(20, 13, 4, 1.5, hex('#c0403a'));
    for (let k = 0; k < 3; k++) { const y = 9 - ((f + k) % 3) * 3; b.set(14 + k * 6, y, hex('#e8e8f0')); b.set(15 + k * 6, y - 1, hex('#e8e8f0')); }
    g.ellipse(20, 16, 10, 3, hex('#ff8a3a'));
    return fin(b, g, 20, 37);
  }));

  /* stand de merch */
  ART.scMerch = () => C('sc:merch', () => {
    const b = PX.buf(72, 60); const K = R7('#1a1426');
    for (const x of [4, 66]) post(b, x, 10, 56, M);
    b.rect(2, 4, 68, 8, K[3]); PX.text(b, 'MERCH', 22, 5, N.pink);
    b.hline(4, 66, 16, M[4]);
    const cols = ['#f3ead6', '#2c2c3a', '#ff4fa0', '#52f2ff'];
    for (let k = 0; k < 4; k++) { const x = 9 + k * 15, C5 = R7(cols[k]); b.poly([[x, 18], [x + 12, 18], [x + 14, 22], [x + 11, 23], [x + 11, 32], [x + 1, 32], [x + 1, 23], [x - 2, 22]], C5[3]); b.ellipse(x + 6, 25, 2.5, 2.5, C5[k === 1 ? 5 : 1]); }
    box(b, 3, 38, 66, 10, 6, WD);
    for (let k = 0; k < 5; k++) { b.rect(8 + k * 12, 35, 9, 3, hex(['#ff4fa0', '#ffd84f', '#52f2ff', '#a66bff', '#ff8f3a'][k])); b.ellipse(12 + k * 12, 34, 4, 1.4, hex('#1a1622')); }
    return fin(b, null, 36, 57);
  });

  /* addition sur un comptoir de bar (secret) */
  ART.scBill = () => C('sc:bill', () => {
    const b = PX.buf(40, 34);
    box(b, 2, 10, 36, 12, 8, R7('#6a3a2a'));
    b.rect(8, 6, 10, 12, hex('#f3ead6')); for (let k = 0; k < 4; k++) b.hline(9, 16 - (k % 2) * 2, 8 + k * 2, hex('#6a6a7a')); PX.text3(b, '12', 9, 15, hex('#c0302a'));
    b.rect(24, 4, 6, 10, hex('#c8e8f0')); b.rect(24, 8, 6, 6, hex('#e8b040')); b.hline(24, 29, 8, hex('#fff6e0'));
    b.rect(5, 26, 4, 6, R7('#6a3a2a')[1]); b.rect(31, 26, 4, 6, R7('#6a3a2a')[1]);
    return fin(b, null, 20, 31);
  });

  /* test pressing sur présentoir (objet rare) */
  ART.scTestPress = () => C('sc:tpress', () => anim(3, f => {
    const b = PX.buf(30, 40), g = PX.buf(30, 40);
    post(b, 14, 24, 36, M); b.rect(9, 36, 12, 2, M[2]);
    b.rect(3, 2, 24, 24, hex('#f3ead6')); b.ellipse(15, 14, 9, 9, hex('#1a1622')); b.ellipse(15, 14, 3, 3, hex('#f3ead6')); PX.text3(b, 'TP', 12, 3, hex('#c0302a'));
    gs(b, g, 10 + f * 3, 9 + f, N.white);
    return fin(b, g, 15, 37);
  }));
})();
