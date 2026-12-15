/* Accessoires du Faubourg des Studios (planète Musique, branche Produire).
   Briques, ateliers éclairés, machines et meubles de studio, tous peints en code au même grain que props.js.
   Chaque fonction renvoie { cv | frames, glow | glows, w, h, ax, ay } ; (ax, ay) = point de pose au sol. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART = window.ART || {};
  const INK = PX.INK, N = PX.NEON;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stone, BR = RAMPS.brick, PL = RAMPS.plaster;
  const R5 = h => PX.rampFrom(h, 6);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const box = (b, x, y, w, hf, dt, ramp, o) => ART.box(b, x, y, w, hf, dt, ramp, o);
  const C = PX.cached;
  function fin(b, g, ax, ay, extra) {
    b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' });
    return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {});
  }
  function anim(n, mk) {
    const fr = []; for (let f = 0; f < n; f++) fr.push(mk(f));
    return { frames: fr.map(o => o.cv), glows: fr[0].glow ? fr.map(o => o.glow) : null, w: fr[0].w, h: fr[0].h, ax: fr[0].ax, ay: fr[0].ay };
  }
  /* cylindre vertical ombré (colonnes, fûts, pieds) */
  function cyl(b, x, y, w, h, ramp, base = 0.55) {
    for (let i = 0; i < w; i++) { const u = (i + 0.5) / w; const v = base + 0.32 * Math.cos((u - 0.3) * Math.PI) - 0.2; for (let j = 0; j < h; j++) b.set(x + i, y + j, rampPick(ramp, clamp(v), x + i, y + j)); }
  }
  /* socle de pierre */
  function plinth(b, x, y, w, h, ramp = ST) { box(b, x, y, w, h, 4, ramp, { tex: (i, j) => (hash2(i >> 1, j >> 1, 7) - 0.5) * 0.08 }); }
  /* écran sombre avec contenu lumineux */
  function screenRect(b, g, x, y, w, h, bg = '#0d1424') { b.rect(x, y, w, h, hex(bg)); b.hline(x, x + w - 1, y, hex('#26324a')); }
  function glowSet(b, g, x, y, c) { b.set(x, y, c); if (g) g.set(x, y, c); }
  function glowRect(b, g, x, y, w, h, c) { b.rect(x, y, w, h, c); if (g) g.rect(x, y, w, h, c); }
  function legs(b, x0, x1, y0, y1, ramp = M) { for (const x of [x0, x1]) { b.vline(x, y0, y1, ramp[3]); b.vline(x + 1, y0, y1, ramp[1]); } }
  const TRK = ['#ff6a5a', '#ffb03a', '#ffe14a', '#6fdc5a', '#3fc8e0', '#7a6bff', '#ff4fc8'];

  /* =============== PLACE DU PREMIER MORCEAU =============== */
  /* ordinateur géant sur un socle (repère) : écran cathodique, clavier, curseur qui clignote */
  ART.pdGiantComputer = () => C('pd:gpc', () => anim(4, f => {
    const W = 112, H = 126; const b = PX.buf(W, H), g = PX.buf(W, H);
    plinth(b, 8, 92, 96, 22, ST);
    PX.text(b, 'PREMIER MORCEAU', 11, 104, ST[1]);
    // caisson beige
    const BE = PX.rampFrom('#d8c8a0', 7);
    box(b, 16, 10, 80, 62, 12, BE, { tex: (i, j) => (hash2(i, j, 3) - 0.5) * 0.04 });
    b.rect(24, 26, 64, 42, BE[2]); b.rect(26, 28, 60, 38, hex('#0b1a1a'));
    // écran : forme d'onde + pistes
    const scr = (x, y, c) => glowSet(b, g, x, y, c);
    for (let i = 0; i < 56; i++) { const yy = 44 + Math.round(Math.sin((i + f * 4) / 4) * 6 * Math.sin(i / 18)); scr(28 + i, yy, N.green); }
    for (let k = 0; k < 3; k++) for (let i = 0; i < 56; i += 2) if (hash2(i >> 3, k, 5) > 0.35) scr(28 + i, 56 + k * 3, hex(TRK[(k * 2 + (i >> 3)) % 7]));
    PX.text3(b, '120 BPM', 30, 30, N.green); PX.text3(g, '120 BPM', 30, 30, N.green);
    if (f < 2) glowRect(b, g, 76, 30, 3, 5, N.green);
    b.hline(26, 85, 28, hex('#2a3a3a'));
    // reflet
    b.line(30, 63, 42, 34, hex('#1a2e2e'));
    // fente disquette, voyant
    b.rect(70, 77, 18, 2, BE[1]); glowSet(b, g, 30, 78, N.red);
    // clavier
    box(b, 10, 84, 92, 6, 6, BE);
    for (let k = 0; k < 14; k++) for (let r = 0; r < 2; r++) b.rect(13 + k * 6, 85 + r * 3, 5, 2, BE[r ? 4 : 5]);
    return fin(b, g, 56, 112);
  }));

  /* bureau d'ordinateur : table, écran, chaise */
  ART.pdDesk = (seed = 1) => C('pd:desk' + seed, () => {
    const b = PX.buf(48, 44), g = PX.buf(48, 44); const rng = PX.rng(seed);
    box(b, 2, 18, 44, 14, 6, WD);
    legs(b, 4, 42, 38, 41, WD);
    // écran
    b.rect(14, 2, 22, 15, M[2]); b.rect(15, 3, 20, 12, hex('#0d1424'));
    for (let k = 0; k < 4; k++) { const w = rng.int(4, 12), x = 16 + rng.int(0, 6); glowRect(b, g, x, 5 + k * 3, w, 2, hex(TRK[(k + seed) % 7])); }
    b.rect(23, 17, 4, 2, M[3]);
    // clavier, souris, tasse
    b.rect(12, 20, 18, 3, M[5]); b.hline(12, 29, 20, M[7]); b.rect(33, 21, 3, 2, M[6]);
    b.rect(6, 18, 4, 4, hex('#e25a5a')); b.set(10, 19, hex('#e25a5a'));
    // enceintes de bureau
    b.rect(3, 9, 7, 10, M[1]); b.ellipse(6.5, 15, 2, 2, M[4]); b.rect(39, 9, 7, 10, M[1]); b.ellipse(42.5, 15, 2, 2, M[4]);
    return fin(b, g, 24, 41);
  });
  ART.pdDesk.variants = [[1]];

  /* quadrillage au sol : grille de pas à plat (à poser avec z très bas) */
  ART.pdFloorGrid = () => C('pd:fgrid', () => anim(4, f => {
    const W = 104, H = 44; const b = PX.buf(W, H), g = PX.buf(W, H);
    b.rect(2, 4, 100, 36, hex('#2a2433'));
    for (let c = 0; c < 8; c++) for (let r = 0; r < 4; r++) {
      const x = 4 + c * 12, y = 6 + r * 8;
      const on = (c + r * 3) % 5 === 0 || (c === (f * 2) % 8);
      const col = on ? hex(TRK[(r * 2 + 1) % 7]) : hex('#3d3548');
      b.rect(x, y, 11, 7, col); b.hline(x, x + 10, y, on ? PX.mix(col, N.white, 0.4) : hex('#4a4256'));
      if (on) g.rect(x, y, 11, 7, col);
    }
    b.rect(2, 40, 100, 2, hex('#1a1622'));
    return { cv: b.canvas(), glow: g.canvas(), w: W, h: H, ax: 52, ay: 41 };
  }));

  /* petit manège : toit rayé, chevaux qui montent et descendent */
  ART.pdCarousel = () => C('pd:carou', () => anim(4, f => {
    const W = 80, H = 84; const b = PX.buf(W, H), g = PX.buf(W, H);
    b.ellipse(40, 72, 36, 9, WD[3]); b.ellipse(40, 71, 35, 8, WD[5]); b.ellipse(40, 75, 36, 6, (x, y) => y > 73 ? WD[2] : 0);
    b.rect(38, 22, 4, 48, M[6]); b.vline(38, 22, 69, M[7]);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5 + f / 20) * Math.PI * 2; const x = Math.round(40 + Math.cos(a) * 26), z = Math.sin(a);
      if (z < -0.2) continue;
      const y = 60 + Math.round(z * 4) - ((k + f) % 2) * 3;
      b.vline(x, 22, y - 6, M[5]);
      const H5 = R5(['#f3ead6', '#ffb03a', '#ff8fb0', '#52f2ff', '#a66bff'][k]);
      b.rect(x - 6, y - 6, 12, 6, H5[3]); b.hline(x - 6, x + 5, y - 6, H5[5]); b.rect(x + 4, y - 10, 3, 5, H5[4]); b.set(x + 6, y - 10, H5[2]);
      b.vline(x - 5, y, y + 3, H5[2]); b.vline(x + 4, y, y + 3, H5[2]);
    }
    // toit rayé
    for (let j = 0; j < 18; j++) { const half = 6 + j * 1.9; for (let i = -half; i <= half; i++) { const st = Math.floor((i / half + 1) * 5) & 1; b.set(40 + i, 6 + j, st ? hex('#e25a5a') : hex('#f3ead6')); } }
    for (let i = -40; i <= 40; i += 4) { b.ellipse(40 + i * 0.95, 25, 2, 2, hex('#e25a5a')); }
    b.rect(38, 1, 4, 6, hex('#ffd84f'));
    for (let i = -36; i <= 36; i += 6) glowSet(b, g, 40 + i, 23, (i / 6 + f) & 1 ? N.yellow : N.white);
    return fin(b, g, 40, 78);
  }));

  /* ligne d'arrivée : portique et damier */
  ART.pdFinishLine = () => C('pd:finish', () => {
    const W = 96, H = 66; const b = PX.buf(W, H), g = PX.buf(W, H);
    for (const x of [4, 88]) { cyl(b, x, 8, 4, 56, M); b.rect(x - 2, 61, 8, 3, M[2]); }
    for (let y = 8; y < 22; y++) for (let x = 8; x < 88; x++) b.set(x, y, ((x >> 2) + (y >> 2)) & 1 ? hex('#1a1622') : hex('#f3ead6'));
    b.rect(30, 9, 36, 11, hex('#ffd84f')); PX.text(b, 'FINI !', 34, 11, hex('#2a1a1c'));
    for (let x = 8; x < 88; x += 8) glowSet(b, g, x, 23, N.yellow);
    // bande au sol
    for (let x = 6; x < 90; x++) for (let y = 60; y < 64; y++) b.set(x, y, ((x >> 1) + (y >> 1)) & 1 ? hex('#2a2433') : hex('#e8e2d6'));
    return fin(b, g, 48, 63);
  });

  /* coffre-fort à molette */
  ART.pdSafe = () => C('pd:safe', () => {
    const b = PX.buf(32, 36); const S5 = PX.rampFrom('#4a5a6a', 7);
    box(b, 2, 2, 28, 26, 5, S5);
    b.rect(5, 10, 22, 18, S5[2]); b.rect(6, 11, 20, 16, S5[3]);
    b.ellipse(14, 18, 5, 5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.7 ? M[6] : M[4]); b.line(14, 18, 16, 15, M[1]);
    b.rect(21, 15, 3, 7, M[6]); b.set(16, 8, hex('#ffd84f'));
    b.rect(4, 31, 4, 3, M[1]); b.rect(24, 31, 4, 3, M[1]);
    return fin(b, null, 16, 33);
  });

  /* horloge à pauses : horloge de rue, cadran avec une part « pause » */
  ART.pdClock = () => C('pd:clock', () => anim(2, f => {
    const b = PX.buf(30, 74), g = PX.buf(30, 74);
    cyl(b, 13, 22, 4, 48, R5('#2f5a4a')); b.rect(10, 68, 10, 4, R5('#2f5a4a')[1]);
    b.ellipse(15, 14, 13, 13, R5('#2f5a4a')[2]); b.ellipse(15, 14, 11, 11, hex('#f3ead6'));
    // part pause (verte)
    b.ellipse(15, 14, 10, 10, (x, y, dx, dy) => { const a = Math.atan2(dy, dx); return a > -0.4 && a < 0.6 ? hex('#9be08a') : 0; });
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; b.set(Math.round(15 + Math.cos(a) * 9), Math.round(14 + Math.sin(a) * 9), INK); }
    const am = f ? 0.2 : 0.35; b.line(15, 14, Math.round(15 + Math.cos(am) * 7), Math.round(14 + Math.sin(am) * 7), INK); b.line(15, 14, 15, 8, INK);
    PX.text3(b, 'PAUSE', 6, 20, hex('#3f7a55'));
    g.ellipse(15, 14, 9, 9, hex('#ffe7a8'));
    b.rect(12, 0, 6, 2, hex('#ffd84f'));
    return fin(b, g, 15, 71);
  }));

  /* carte perforée sur un chevalet (secret) */
  ART.pdPunchCard = () => C('pd:punch', () => {
    const b = PX.buf(36, 36);
    b.line(6, 30, 10, 4, WD[3]); b.line(30, 30, 26, 4, WD[3]); b.line(18, 30, 18, 6, WD[2]);
    b.rect(4, 6, 28, 16, hex('#e8d9a8')); b.hline(4, 31, 6, hex('#f6ecc8')); b.set(4, 6, 0); b.set(5, 6, 0); b.set(4, 7, 0);
    for (let c = 0; c < 12; c++) for (let r = 0; r < 4; r++) if (hash2(c, r, 9) < 0.35) b.set(7 + c * 2, 9 + r * 3, hex('#2a1a1c'));
    return fin(b, null, 18, 32);
  });

  /* ordinateur de studio rétro (objet) */
  ART.pdRetroPC = () => C('pd:rpc', () => {
    const b = PX.buf(34, 34), g = PX.buf(34, 34); const BE = PX.rampFrom('#cbbd98', 7);
    box(b, 3, 16, 28, 10, 4, WD);
    box(b, 7, 2, 20, 14, 4, BE); b.rect(10, 7, 14, 8, hex('#0b1a1a')); for (let i = 0; i < 12; i++) glowSet(b, g, 11 + i, 11 + Math.round(Math.sin(i / 2) * 2), N.green);
    b.rect(8, 17, 18, 3, BE[5]);
    return fin(b, g, 17, 31);
  });

  /* =============== ATELIER DU LOGICIEL =============== */
  /* façade-écran : grande fenêtre affichant les pistes colorées d'un logiciel, tête de lecture qui défile.
     À poser juste devant la façade d'un bâtiment (pied un poil plus bas que le bâtiment), sans collision. */
  ART.pdTrackScreen = (w = 150, h = 60, lift = 14) => C('pd:tscreen' + w + ':' + h + ':' + lift, () => anim(6, f => {
    const H = h + lift + 8; const b = PX.buf(w + 8, H), g = PX.buf(w + 8, H);
    const y0 = 2;
    b.rect(2, y0, w + 4, h + 4, M[2]); b.rect(2, y0, w + 4, 1, M[5]);
    b.rect(4, y0 + 2, w, h, hex('#151a2a'));
    // règle de temps
    for (let x = 0; x < w; x += 4) { b.set(4 + x, y0 + 3, hex('#4a5670')); if (x % 16 === 0) b.vline(4 + x, y0 + 2, y0 + 5, hex('#8a96b0')); }
    const rows = Math.floor((h - 8) / 8);
    for (let r = 0; r < rows; r++) {
      const col = hex(TRK[r % 7]), y = y0 + 8 + r * 8;
      b.rect(4, y, 12, 7, PX.mix(col, INK, 0.5)); g.rect(4, y, 3, 7, col);
      for (let x = 18; x < w - 2; x += 2) {
        const seg = Math.floor(x / 24); if (hash2(seg, r, 31) < 0.3) continue;
        const sx = x % 24; if (sx === 0) continue;
        b.vline(4 + x, y, y + 6, col); b.vline(5 + x, y, y + 6, col); g.vline(4 + x, y + 1, y + 5, col);
        if (sx % 4 === 2) b.set(4 + x, y + 3 + Math.round(Math.sin(x / 3 + r) * 2), PX.mix(col, INK, 0.6));
      }
    }
    const px = 18 + Math.round((f / 6) * (w - 24));
    b.vline(4 + px, y0 + 2, y0 + h + 1, N.white); g.vline(4 + px, y0 + 2, y0 + h + 1, N.white);
    // reflets de vitre et meneaux
    for (let k = 1; k < 3; k++) { const mx = 4 + Math.round(w * k / 3); b.vline(mx, y0 + 2, y0 + h + 1, M[3]); }
    b.line(10, y0 + h - 2, 24, y0 + 6, hex('#3a4a6a'));
    return fin(b, g, Math.round(w / 2) + 4, H - 1);
  }));
  ART.pdTrackScreen.variants = [[110, 40, 10]];

  /* magnétophone à bandes et partition : bobines qui tournent */
  ART.pdTapeMachine = () => C('pd:tape', () => anim(2, f => {
    const b = PX.buf(46, 50), g = PX.buf(46, 50);
    box(b, 4, 14, 38, 30, 6, PX.rampFrom('#6a6058', 7));
    b.rect(7, 22, 32, 16, hex('#2a2430'));
    for (const cx of [14, 32]) { b.ellipse(cx, 28, 6.5, 6.5, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.3 ? M[6] : (Math.round((Math.atan2(dy, dx) + f) * 3 / 3.14) & 1) ? hex('#8a5a3a') : hex('#5a3a2a'); }); b.set(cx, 28, M[1]); }
    b.hline(14, 32, 35, hex('#8a5a3a'));
    for (let k = 0; k < 4; k++) b.rect(9 + k * 8, 39, 5, 3, M[k === 1 ? 7 : 5]); glowSet(b, g, 11, 40, N.red);
    // partition posée dessus
    b.rect(10, 2, 26, 14, hex('#f3ead6')); for (let l = 0; l < 5; l++) b.hline(12, 34, 4 + l * 2, hex('#9a9080'));
    for (let k = 0; k < 6; k++) { b.set(14 + k * 3, 5 + (k * 3) % 7, INK); b.vline(15 + k * 3, 2 + (k * 3) % 7, 5 + (k * 3) % 7, INK); }
    legs(b, 6, 38, 44, 47, M);
    return fin(b, g, 23, 47);
  }));

  /* piano mécanique et son rouleau perforé */
  ART.pdPianola = () => C('pd:pianola', () => {
    const b = PX.buf(52, 50); const W5 = WD;
    box(b, 2, 4, 48, 40, 6, W5, { tex: (i, j) => (hash2(i, j >> 2, 3) - 0.5) * 0.06 });
    b.rect(10, 12, 32, 14, hex('#3a2a22')); b.rect(12, 13, 28, 12, hex('#e8dcc0'));
    for (let r = 0; r < 12; r++) for (let c = 0; c < 14; c++) if (hash2(c, r, 41) < 0.22) b.rect(13 + c * 2, 13 + r, 1, 1, hex('#3a2a22'));
    b.ellipse(12, 13, 2, 2, WD[6]); b.ellipse(40, 13, 2, 2, WD[6]);
    b.rect(4, 28, 44, 5, hex('#f3ead6')); for (let k = 0; k < 15; k++) { b.vline(5 + k * 3, 28, 32, hex('#a09a90')); if (k % 7 !== 2 && k % 7 !== 6) b.rect(6 + k * 3, 28, 2, 3, INK); }
    b.rect(8, 44, 3, 4, WD[2]); b.rect(41, 44, 3, 4, WD[2]);
    return fin(b, null, 26, 47);
  });

  /* moniteur sur pied montrant un synthé virtuel */
  ART.pdScreenSynth = () => C('pd:ssynth', () => anim(3, f => {
    const b = PX.buf(44, 56), g = PX.buf(44, 56);
    b.rect(20, 34, 4, 18, M[3]); b.vline(20, 34, 51, M[5]); b.rect(12, 50, 20, 3, M[2]);
    b.rect(2, 2, 40, 32, M[2]); b.rect(3, 3, 38, 1, M[5]); screenRect(b, g, 4, 5, 36, 27);
    // façade de synthé virtuel : molettes et touches
    glowRect(b, g, 6, 7, 32, 3, hex('#7a6bff'));
    for (let k = 0; k < 5; k++) { const cx = 9 + k * 6; b.ellipse(cx, 15, 2.4, 2.4, hex('#c8c3d6')); const a = (k + f) * 1.3; glowSet(b, g, Math.round(cx + Math.cos(a) * 2), Math.round(15 + Math.sin(a) * 2), N.cyan); }
    for (let k = 0; k < 11; k++) { b.rect(6 + k * 3, 22, 2, 8, hex('#f3ead6')); g.rect(6 + k * 3, 22, 2, 8, hex('#9aa4c0')); if (k % 7 !== 2 && k % 7 !== 6) b.rect(7 + k * 3, 22, 2, 5, INK); }
    return fin(b, g, 22, 53);
  }));

  /* gros bouton rotatif qui tourne tout seul (automation) */
  ART.pdBigKnob = () => C('pd:bknob', () => anim(8, f => {
    const b = PX.buf(36, 44), g = PX.buf(36, 44);
    plinth(b, 4, 26, 28, 12, PX.rampFrom('#3a3448', 7));
    for (let k = 0; k <= 10; k++) { const a = Math.PI * 0.75 + k / 10 * Math.PI * 1.5; const on = k <= ((f < 5 ? f : 8 - f) * 2.5); glowSet(b, g, Math.round(18 + Math.cos(a) * 13), Math.round(16 + Math.sin(a) * 10), on ? N.orange : hex('#4a4256')); }
    b.ellipse(18, 18, 10, 8, M[2]); b.ellipse(18, 16, 10, 8, (x, y, dx, dy) => rampPick(M, clamp(0.75 - dx * 0.3 - dy * 0.35), x, y));
    const a = Math.PI * 0.75 + ((f < 5 ? f : 8 - f) / 4) * Math.PI * 1.5; b.line(18, 16, Math.round(18 + Math.cos(a) * 8), Math.round(16 + Math.sin(a) * 6), N.white);
    return fin(b, g, 18, 41);
  }));

  /* tuyaux et robinets : insert ou envoi */
  ART.pdPipes = () => C('pd:pipes', () => {
    const b = PX.buf(56, 48); const CU = PX.rampFrom('#b8743a', 7);
    const hp = (x0, x1, y) => { for (let x = x0; x <= x1; x++) for (let j = 0; j < 5; j++) b.set(x, y + j, rampPick(CU, clamp(0.85 - j * 0.16), x, y + j)); };
    const vp = (x, y0, y1) => { for (let y = y0; y <= y1; y++) for (let i = 0; i < 5; i++) b.set(x + i, y, rampPick(CU, clamp(0.8 - Math.abs(i - 1) * 0.18), x + i, y)); };
    vp(6, 6, 44); vp(44, 14, 44); hp(6, 48, 12); hp(10, 44, 28); vp(26, 28, 44);
    for (const [x, y, c] of [[24, 10, '#e25a5a'], [36, 26, '#4f7fe0'], [8, 34, '#ffd84f']]) { b.vline(x, y - 4, y, M[3]); b.ellipse(x, y - 5, 5, 2, R5(c)[3]); b.hline(x - 4, x + 4, y - 6, R5(c)[5]); }
    b.rect(2, 44, 52, 3, ST[3]);
    PX.text3(b, 'SEND', 30, 18, hex('#3a2010')); PX.text3(b, 'INS', 12, 20, hex('#3a2010'));
    return fin(b, null, 28, 46);
  });

  /* touches géantes : raccourcis clavier */
  ART.pdGiantKeys = () => C('pd:gkeys', () => {
    const b = PX.buf(76, 34);
    const key = (x, y, w, lbl, col) => { const K = PX.rampFrom(col, 7); box(b, x, y, w, 10, 10, K); PX.text(b, lbl, x + Math.round((w - PX.textWidth(lbl)) / 2), y + 2, K[1]); };
    key(2, 8, 26, 'CTRL', '#d8d0c0'); key(30, 4, 18, 'Z', '#ffd84f'); key(50, 10, 18, 'S', '#9be08a');
    return fin(b, null, 38, 31);
  });

  /* vitrine de boîtes de logiciels */
  ART.pdShowcase = () => C('pd:showcase', () => {
    const b = PX.buf(52, 54), g = PX.buf(52, 54);
    box(b, 2, 36, 48, 12, 4, WD);
    b.rect(3, 4, 46, 33, hex('#2a3a4a')); b.rect(4, 5, 44, 31, hex('#3a5068'));
    const cols = ['#ff8f3a', '#4f7fe0', '#e25a5a', '#7cc46a', '#a66bff', '#ffd84f'];
    for (let r = 0; r < 2; r++) { b.hline(4, 47, 20 + r * 15, M[5]); for (let k = 0; k < 4; k++) { const Cc = R5(cols[(k + r * 3) % 6]); const x = 6 + k * 10 + r * 2, y = 8 + r * 15; b.rect(x, y, 8, 11, Cc[3]); b.vline(x + 7, y, y + 10, Cc[1]); b.hline(x, x + 7, y, Cc[5]); b.rect(x + 2, y + 3, 4, 3, hex('#f3ead6')); } }
    for (let k = 0; k < 3; k++) b.line(8 + k * 14, 34, 16 + k * 14, 6, hex('#8fb0c4'));
    g.rect(4, 5, 44, 2, hex('#ffe7a8'));
    b.rect(2, 2, 48, 3, WD[4]);
    return fin(b, g, 26, 51);
  });

  /* clavier MIDI sur pied (objet) */
  ART.pdMidiKeys = () => C('pd:midi', () => {
    const b = PX.buf(50, 34), g = PX.buf(50, 34);
    b.line(10, 16, 18, 31, M[3]); b.line(18, 16, 10, 31, M[3]); b.line(32, 16, 40, 31, M[3]); b.line(40, 16, 32, 31, M[3]);
    box(b, 2, 4, 46, 10, 6, M);
    for (let k = 0; k < 14; k++) { b.rect(4 + k * 3, 10, 2, 8, hex('#f3ead6')); if (k % 7 !== 2 && k % 7 !== 6) b.rect(5 + k * 3, 10, 2, 5, INK); }
    for (let k = 0; k < 4; k++) glowRect(b, g, 6 + k * 4, 6, 3, 2, hex(TRK[k + 2]));
    b.ellipse(40, 7, 2, 1.5, M[7]);
    return fin(b, g, 25, 31);
  });

  /* =============== COUR DES GROOVES =============== */
  /* grille de 16 pavés lumineux (repère) : la colonne jouée s'allume, à poser à plat */
  ART.pdStepGrid = () => C('pd:sgrid', () => anim(8, f => {
    const W = 172, H = 92; const b = PX.buf(W, H), g = PX.buf(W, H);
    const pat = ['1000100010001000', '0000100000001001', '0010001000100010', '1010101010101010'];
    const cols = ['#ff6a5a', '#ffb03a', '#3fc8e0', '#a66bff'];
    b.rect(2, 2, W - 4, H - 6, hex('#2a2433'));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 16; c++) {
      const x = 5 + c * 10 + Math.floor(c / 4) * 1, y = 5 + r * 20;
      const on = pat[r][c] === '1'; const play = Math.floor(c / 2) === f;
      const base = hex(cols[r]);
      const col = on ? (play ? PX.mix(base, N.white, 0.5) : base) : (play ? hex('#5a5068') : hex('#3d3548'));
      b.rect(x, y, 8, 16, col); b.hline(x, x + 7, y, on ? PX.mix(col, N.white, 0.35) : hex('#4f4660')); b.hline(x, x + 7, y + 15, PX.mix(col, INK, 0.4));
      if (on) g.rect(x, y, 8, 16, col); else if (play) g.rect(x + 2, y + 6, 4, 4, hex('#6a5a88'));
    }
    b.rect(2, H - 4, W - 4, 2, hex('#1a1622'));
    return { cv: b.canvas(), glow: g.canvas(), w: W, h: H, ax: W / 2, ay: H - 3 };
  }));

  /* balançoire (le swing) */
  ART.pdSwing = () => C('pd:swing', () => anim(4, f => {
    const b = PX.buf(54, 58);
    const P5 = R5('#3f7a9a');
    b.line(4, 56, 14, 4, P5[3]); b.line(5, 56, 15, 4, P5[1]); b.line(50, 56, 40, 4, P5[3]); b.line(49, 56, 39, 4, P5[1]);
    b.rect(12, 3, 30, 3, P5[4]); b.hline(12, 41, 3, P5[5]);
    const sw = [-5, -2, 2, 5][f];
    for (const sx of [21, 33]) b.line(sx, 6, sx + sw, 40, M[5]);
    b.rect(19 + sw, 40, 16, 3, WD[4]); b.hline(19 + sw, 34 + sw, 40, WD[6]);
    return fin(b, null, 27, 56);
  }));

  /* pavé décalé : syncope (un pavé lumineux qui dépasse de la ligne) */
  ART.pdOffsetPaver = (col = '#ffb03a') => C('pd:opaver' + col, () => anim(2, f => {
    const b = PX.buf(40, 22), g = PX.buf(40, 22);
    for (let k = 0; k < 3; k++) { const x = 2 + k * 12, y = k === 1 ? 4 : 8; const c = k === 1 ? hex(col) : hex('#5a5068'); const K = PX.rampFrom(k === 1 ? col : '#5a5068', 7); box(b, x, y, 11, 4, 6, K); if (k === 1 && f === 0) g.rect(x, y, 11, 6, c); }
    return fin(b, g, 20, 19);
  }));
  ART.pdOffsetPaver.variants = [['#ffb03a'], ['#3fc8e0']];

  /* kaléidoscope sur trépied */
  ART.pdKaleido = () => C('pd:kaleido', () => anim(4, f => {
    const b = PX.buf(34, 46), g = PX.buf(34, 46);
    b.line(16, 22, 6, 43, WD[3]); b.line(16, 22, 26, 43, WD[3]); b.line(16, 22, 16, 43, WD[2]);
    const K = R5('#a66bff');
    for (let k = 0; k < 20; k++) { const x = 4 + k, y = 18 - Math.round(k * 0.45); b.rect(x, y, 2, 6, K[k < 2 ? 5 : 3]); b.set(x, y, K[5]); }
    b.ellipse(25, 9, 7, 7, M[5]); b.ellipse(25, 9, 5.5, 5.5, (x, y, dx, dy) => { const a = Math.atan2(dy, dx) + f * 0.8; const s = Math.floor((a + 7) / (Math.PI / 3)) % 3; return hex(['#ff4fa0', '#ffd84f', '#52f2ff'][s]); });
    g.ellipse(25, 9, 5, 5, hex('#ffb0e0'));
    return fin(b, g, 16, 43);
  }));

  /* caisse claire (fantôme : translucide) */
  ART.pdSnare = (ghost = true) => C('pd:snare' + ghost, () => anim(2, f => {
    const b = PX.buf(30, 40), g = PX.buf(30, 40);
    b.line(15, 24, 6, 37, M[3]); b.line(15, 24, 24, 37, M[3]); b.vline(15, 20, 36, M[4]);
    const sh = ghost ? PX.rampFrom('#9ad8e8', 7) : R5('#e25a5a');
    for (let i = 0; i < 24; i++) for (let j = 0; j < 9; j++) { const c = rampPick(sh, clamp(0.75 - Math.abs(i - 7) / 24), 3 + i, 12 + j); if (!ghost || (i + j + f) % 3) b.set(3 + i, 12 + j, c); }
    b.ellipse(15, 12, 12, 4, hex(ghost ? '#e8f8ff' : '#f3ead6')); b.hline(3, 26, 20, M[6]);
    for (let i = 4; i < 26; i += 5) b.vline(i, 12, 20, M[6]);
    if (ghost) g.ellipse(15, 15, 11, 6, hex('#7ac8e0'));
    b.line(20, 6, 26, 10, WD[5]); b.line(9, 4, 13, 9, WD[5]);
    return fin(b, ghost ? g : null, 15, 37);
  }));
  ART.pdSnare.variants = [[true], [false]];

  /* charleston : cymbales sur pied */
  ART.pdHihat = () => C('pd:hihat', () => anim(2, f => {
    const b = PX.buf(30, 52);
    b.vline(15, 8, 48, M[5]); b.vline(16, 8, 48, M[2]); b.line(15, 40, 5, 49, M[3]); b.line(15, 40, 25, 49, M[3]); b.rect(18, 46, 8, 3, M[2]);
    const CY = PX.rampFrom('#d8b048', 7);
    const cym = (y) => b.ellipse(15.5, y, 13, 3, (x, yy, dx) => rampPick(CY, clamp(0.75 - dx * 0.35), x, yy));
    cym(14 + f); cym(9); b.set(15, 7, M[7]);
    return fin(b, null, 15, 49);
  }));

  /* disque gravé au sol (secret) : galette à plat */
  ART.pdFloorDisc = () => C('pd:fdisc', () => {
    const b = PX.buf(50, 28);
    b.ellipse(25, 14, 23, 12, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d < 0.3) return hex('#c0405a'); if (d < 0.34) return hex('#2a1a1c'); return (Math.round(d * 14) & 1) ? hex('#3a3440') : hex('#4a4450'); });
    b.ellipse(25, 14, 1.2, 1, hex('#e8e2d6')); b.line(14, 6, 20, 9, hex('#8a8494'));
    return { cv: b.canvas(), glow: null, w: 50, h: 28, ax: 25, ay: 26 };
  });

  /* =============== CONSERVATOIRE DES ACCORDS =============== */
  /* piano à queue (repère) */
  ART.pdGrandPiano = () => C('pd:gpiano', () => {
    const b = PX.buf(92, 74); const K = PX.rampFrom('#2a2433', 7);
    // couvercle ouvert
    b.poly([[20, 26], [64, 2], [86, 10], [84, 26]], (x, y) => rampPick(K, clamp(0.55 + (x - 50) / 140 - (y - 10) / 60), x, y));
    b.line(64, 26, 62, 6, M[6]);
    // caisse
    b.poly([[6, 28], [84, 28], [88, 34], [84, 44], [40, 46], [6, 44]], (x, y) => rampPick(K, clamp(0.7 - (y - 28) / 40), x, y));
    b.rect(6, 44, 80, 10, K[1]); b.hline(6, 85, 44, K[3]);
    // intérieur doré
    b.poly([[10, 30], [80, 30], [82, 34], [78, 40], [10, 40]], hex('#b0843a')); for (let x = 14; x < 78; x += 3) b.line(x, 31, x + 2, 39, hex('#e0c070'));
    // clavier
    b.rect(4, 40, 36, 6, hex('#f3ead6')); for (let k = 0; k < 12; k++) { b.vline(5 + k * 3, 40, 45, hex('#a09a90')); if (k % 7 !== 2 && k % 7 !== 6) b.rect(6 + k * 3, 40, 2, 3, INK); }
    for (const x of [10, 76, 50]) { b.rect(x, 54, 4, 16, K[2]); b.vline(x, 54, 69, K[4]); b.rect(x - 1, 68, 6, 3, hex('#b0843a')); }
    // banc
    box(b, 8, 58, 22, 4, 4, K); b.vline(10, 66, 70, K[1]); b.vline(27, 66, 70, K[1]);
    return fin(b, null, 46, 70);
  });

  /* escalier à sept marches colorées (gamme) */
  ART.pdScaleSteps = () => C('pd:scales', () => {
    const b = PX.buf(80, 52);
    const cols = ['#ff6a5a', '#ffb03a', '#ffe14a', '#6fdc5a', '#3fc8e0', '#7a6bff', '#ff4fc8'];
    for (let k = 6; k >= 0; k--) { const K = PX.rampFrom(cols[k], 7); const h = 6 + k * 5; box(b, 3 + k * 10, 48 - h - 4, 10, h, 4, K); PX.text3(b, 'CDEFGAB'[k], 6 + k * 10, 48 - h + 2, K[1]); }
    return fin(b, null, 40, 49);
  });

  /* pile de trois briques : un accord (fondamentale, tierce, quinte) */
  ART.pdBricks3 = () => C('pd:bricks3', () => {
    const b = PX.buf(36, 38);
    [['#c97c5c', 'DO'], ['#d8a050', 'MI'], ['#e8c86a', 'SOL']].forEach(([c, l], k) => { const K = PX.rampFrom(c, 7); const y = 26 - k * 10; box(b, 3 + (k & 1) * 2, y, 28, 6, 4, K); PX.text3(b, l, 12 + (k & 1) * 2, y + 4, K[1]); });
    return fin(b, null, 18, 35);
  });

  /* roue à quatre rayons : une progression de quatre accords */
  ART.pdWheel4 = () => C('pd:wheel4', () => anim(4, f => {
    const b = PX.buf(44, 50);
    b.rect(20, 24, 4, 22, WD[3]); b.vline(20, 24, 45, WD[5]); b.rect(12, 44, 20, 4, WD[2]);
    b.ellipse(22, 20, 18, 18, WD[2]); b.ellipse(22, 20, 15.5, 15.5, 0);
    for (let y = 0; y < 50; y++) for (let x = 0; x < 44; x++) { const d = Math.hypot(x + 0.5 - 22, y + 0.5 - 20); if (d > 15.5 && d < 18) b.set(x, y, d < 16.5 ? WD[5] : WD[3]); }
    const lab = ['I', 'V', 'VI', 'IV'], cols = ['#ff6a5a', '#ffe14a', '#3fc8e0', '#7a6bff'];
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + f * Math.PI / 8; b.line(22, 20, Math.round(22 + Math.cos(a) * 15), Math.round(20 + Math.sin(a) * 15), WD[4]); const cx = Math.round(22 + Math.cos(a + 0.78) * 10), cy = Math.round(20 + Math.sin(a + 0.78) * 10); b.ellipse(cx, cy, 3.5, 3.5, hex(cols[k])); }
    b.ellipse(22, 20, 3, 3, M[5]);
    return fin(b, null, 22, 47);
  }));

  /* tuyaux d'orgue (octaves) */
  ART.pdOrgan = () => C('pd:organ', () => {
    const b = PX.buf(52, 66); const G5 = PX.rampFrom('#c8b070', 7);
    box(b, 2, 44, 48, 16, 4, WD);
    for (let k = 0; k < 9; k++) { const h = 40 - Math.abs(k - 4) * 6 - (k % 2) * 3; const x = 5 + k * 5; cyl(b, x, 48 - h, 4, h, G5); b.rect(x, 48 - h + Math.round(h * 0.7), 4, 2, INK); b.set(x + 1, 48 - h + Math.round(h * 0.7) - 1, G5[1]); }
    PX.text3(b, '8VA', 20, 52, WD[1]);
    return fin(b, null, 26, 63);
  });

  /* violoncelle couché sur un tréteau */
  ART.pdCello = () => C('pd:cello', () => {
    const b = PX.buf(60, 30); const V = PX.rampFrom('#a0502a', 7);
    legs(b, 10, 46, 18, 27, WD);
    b.rect(8, 16, 42, 3, WD[4]);
    b.ellipse(16, 11, 10, 7, (x, y, dx, dy) => rampPick(V, clamp(0.7 - dx * 0.2 - dy * 0.35), x, y));
    b.ellipse(31, 11, 8, 6, (x, y, dx, dy) => rampPick(V, clamp(0.7 - dx * 0.2 - dy * 0.35), x, y));
    b.rect(36, 9, 18, 3, hex('#2a1a1c')); b.ellipse(55, 10, 2.5, 2.5, V[2]);
    for (let s = 0; s < 3; s++) b.hline(12, 52, 10 + s, hex('#e8e2c0'));
    b.set(22, 8, INK); b.set(22, 14, INK); b.line(4, 22, 30, 4, WD[5]);
    return fin(b, null, 30, 27);
  });

  /* cage à oiseau chanteur */
  ART.pdBirdcage = () => C('pd:bird', () => anim(2, f => {
    const b = PX.buf(28, 60);
    b.vline(13, 26, 56, M[3]); b.vline(14, 26, 56, M[1]); b.rect(8, 55, 12, 3, M[2]);
    for (let x = 3; x <= 24; x += 3) b.vline(x, 8 + Math.round(Math.abs(x - 13.5) / 3), 26, hex('#d8b048'));
    b.ellipse(13.5, 9, 11, 6, (x, y, dx, dy) => dy < 0 ? (Math.abs(Math.round(dx * 6)) % 2 ? 0 : hex('#d8b048')) : 0);
    b.hline(2, 25, 26, hex('#b08a30')); b.hline(2, 25, 27, hex('#7a5a20')); b.set(13, 2, hex('#d8b048'));
    b.hline(6, 21, 19, WD[4]);
    const by = 15 - f; b.ellipse(13, by, 3.5, 2.6, hex('#ffd84f')); b.set(16, by - 1, hex('#ff8f3a')); b.set(17, by - 1 + f, hex('#ff8f3a')); b.set(14, by - 1, INK); b.line(10, by + 1, 8, by + 2, hex('#e0b030'));
    if (f) { b.set(20, 8, hex('#ff4fa0')); b.vline(21, 5, 8, hex('#ff4fa0')); }
    return fin(b, null, 14, 57);
  }));

  /* clavier aux touches cadenassées (mode gamme) */
  ART.pdLockedKeys = () => C('pd:lkeys', () => {
    const b = PX.buf(52, 34);
    box(b, 2, 4, 48, 14, 6, WD);
    for (let k = 0; k < 14; k++) { b.rect(4 + k * 3, 10, 2, 11, hex('#f3ead6')); if (k % 7 !== 2 && k % 7 !== 6) b.rect(5 + k * 3, 10, 2, 6, INK); }
    for (const k of [1, 4, 8, 11]) { const x = 5 + k * 3; b.rect(x - 1, 17, 4, 3, hex('#d8b048')); b.set(x, 16, M[6]); b.set(x + 1, 15, M[6]); b.set(x + 2, 16, M[6]); }
    legs(b, 6, 44, 24, 31, WD);
    return fin(b, null, 26, 31);
  });

  /* diapason ancien sur socle (secret) — servira aussi de trophée */
  ART.pdTuningFork = () => C('pd:fork', () => {
    const b = PX.buf(22, 48); const G5 = PX.rampFrom('#c8a050', 7);
    plinth(b, 2, 34, 18, 8, PX.rampFrom('#4a3a3a', 7));
    b.vline(10, 20, 34, G5[4]); b.vline(11, 20, 34, G5[2]);
    for (const x of [6, 14]) { cyl(b, x, 3, 3, 16, G5); }
    b.hline(6, 16, 19, G5[3]); b.hline(7, 15, 20, G5[2]);
    PX.text3(b, '435', 5, 39, hex('#e8d8a0'));
    return fin(b, null, 11, 45);
  });

  /* piano droit (objet) */
  ART.pdUprightPiano = () => C('pd:upiano', () => {
    const b = PX.buf(52, 50); const K = PX.rampFrom('#5a3020', 7);
    box(b, 2, 2, 48, 36, 6, K, { tex: (i, j) => (hash2(i >> 2, j, 9) - 0.5) * 0.06 });
    b.rect(8, 12, 36, 12, K[2]); b.rect(10, 14, 32, 8, K[3]); b.rect(18, 15, 16, 6, hex('#f3ead6')); for (let l = 0; l < 3; l++) b.hline(19, 33, 16 + l * 2, hex('#9a9080'));
    box(b, 2, 26, 48, 4, 6, K); b.rect(4, 28, 44, 4, hex('#f3ead6'));
    for (let k = 0; k < 15; k++) { b.vline(5 + k * 3, 28, 31, hex('#a09a90')); if (k % 7 !== 2 && k % 7 !== 6) b.rect(6 + k * 3, 28, 2, 2, INK); }
    for (const x of [6, 40]) b.ellipse(x + 2, 12, 2, 3, hex('#ffd84f'));
    b.rect(4, 40, 4, 8, K[1]); b.rect(44, 40, 4, 8, K[1]);
    return fin(b, null, 26, 47);
  });

  /* =============== ALLÉE DES SECTIONS =============== */
  /* parapet avant d'un pont en arc (repère), à poser sur des tuiles de bois au-dessus de l'eau */
  ART.pdArchBridge = (w = 192) => C('pd:abridge' + w, () => {
    const H = 64; const b = PX.buf(w + 4, H);
    const S5 = PX.rampFrom('#b8a888', 8);
    const arch = x => Math.round(Math.sin((x / w) * Math.PI) * 18);
    for (let x = 0; x < w; x++) {
      const top = 26 - arch(x);
      for (let y = top; y < H - 2; y++) {
        const u = x / w, under = y > 46 - arch(x) * 0.2 && x > w * 0.18 && x < w * 0.82 && ((x - w / 2) / (w * 0.32)) ** 2 + ((y - (H - 2)) / 22) ** 2 < 1;
        if (under) { b.set(2 + x, y, y > H - 8 ? hex('#1a3040') : hex('#141a26')); continue; }
        const brick = ((Math.floor((x + (Math.floor(y / 5) & 1) * 4) / 8)) + Math.floor(y / 5)) % 2;
        let v = 0.55 - (y - top) / 90 + (brick ? 0.04 : 0) + (hash2(x >> 2, y >> 2, 4) - 0.5) * 0.08; if (y === top) v = 0.92; if (y < top + 3) v = 0.78;
        if (u < 0.03 || u > 0.97) v -= 0.1;
        b.set(2 + x, y, rampPick(S5, clamp(v), x, y));
        if (y % 5 === 0 && y > top + 3) b.set(2 + x, y, S5[2]);
      }
    }
    // balustres
    for (let x = 6; x < w - 4; x += 8) { const t = 26 - arch(x); b.rect(2 + x, t - 8, 3, 8, S5[5]); b.vline(2 + x, t - 8, t - 1, S5[7]); }
    for (let x = 2; x < w - 2; x++) { const t = 26 - arch(x); b.set(2 + x, t - 9, S5[6]); b.set(2 + x, t - 10, S5[7]); }
    // lanternes
    for (const x of [6, w - 6]) { b.vline(2 + x, 0, 26, M[2]); b.rect(x, 0, 5, 6, M[2]); b.rect(x + 1, 1, 3, 4, hex('#ffe7a8')); }
    return fin(b, null, Math.round(w / 2) + 2, H - 2);
  });
  ART.pdArchBridge.variants = [[160]];

  /* blocs de pierre taillés (les sections) */
  ART.pdStoneBlocks = () => C('pd:sblocks', () => {
    const b = PX.buf(72, 38);
    const S5 = PX.rampFrom('#a8a090', 8);
    [['INTRO', 10, '#3fc8e0'], ['DROP', 16, '#ff6a5a'], ['FIN', 8, '#7a6bff']].forEach(([l, h, c], k) => {
      const x = 2 + k * 23; box(b, x, 34 - h - 6, 22, h, 6, S5, { tex: (i, j) => (hash2(i >> 1, j >> 1, k) - 0.5) * 0.12 });
      b.rect(x + 2, 34 - h + 1, 18, 2, hex(c)); PX.text3(b, l, x + 2, 34 - h + 4, S5[1]);
    });
    return fin(b, null, 36, 35);
  });

  /* escalier en colimaçon (montée d'énergie) */
  ART.pdSpiralStair = () => C('pd:spiral', () => {
    const b = PX.buf(48, 84); const I5 = PX.rampFrom('#3a4a5a', 7);
    cyl(b, 22, 6, 4, 74, I5);
    for (let k = 0; k < 12; k++) { const a = k * 0.9; const y = 76 - k * 6; const dx = Math.cos(a) * 18; const x0 = 24, x1 = Math.round(24 + dx); b.line(x0, y, x1, y - 2, I5[5]); b.line(x0, y + 1, x1, y - 1, I5[3]); b.line(x0, y + 2, x1, y, I5[1]); if (Math.abs(dx) > 8) b.vline(x1, y - 9, y - 1, I5[4]); }
    for (let y = 6; y < 78; y++) { const a = (78 - y) / 6 * 0.9; b.set(Math.round(24 + Math.cos(a) * 18), y - 9, I5[6]); }
    b.rect(14, 78, 20, 4, I5[1]);
    return fin(b, null, 24, 81);
  });

  /* porte tournante (transition) */
  ART.pdRevolvingDoor = () => C('pd:revolve', () => anim(4, f => {
    const b = PX.buf(52, 64), g = PX.buf(52, 64); const B5 = PX.rampFrom('#b08a30', 7);
    b.ellipse(26, 56, 22, 6, ST[3]); b.ellipse(26, 55, 22, 6, ST[5]);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + f * Math.PI / 8; const dx = Math.cos(a) * 20, dz = Math.sin(a); const x = Math.round(26 + dx); if (dz < -0.2) continue; const top = 14 + Math.round(dz * 2); for (let y = top; y < 54; y++) b.line(26, y, x, y + Math.round(dz * 3), y === top ? B5[5] : hex('#5a7a90')); b.vline(x, top, 54, B5[3]); }
    b.vline(26, 12, 56, B5[5]); b.vline(27, 12, 56, B5[2]);
    b.ellipse(26, 12, 23, 6, B5[3]); b.ellipse(26, 11, 23, 6, B5[5]);
    g.hline(8, 44, 12, hex('#ffe7a8'));
    return fin(b, g, 26, 60);
  }));

  /* tapis d'accueil (intro) : à plat */
  ART.pdWelcomeMat = () => C('pd:mat', () => {
    const b = PX.buf(50, 22);
    b.rect(2, 2, 46, 17, hex('#8a3a2a')); b.rect(4, 4, 42, 13, hex('#b85a3a'));
    for (let x = 2; x < 48; x += 2) { b.set(x, 1, hex('#d8a060')); b.set(x, 19, hex('#d8a060')); }
    PX.text(b, 'INTRO', 11, 7, hex('#f3d8a8'));
    return { cv: b.canvas(), glow: null, w: 50, h: 22, ax: 25, ay: 20 };
  });

  /* table à calque : un morceau de référence sous la feuille */
  ART.pdTracingTable = () => C('pd:trace', () => {
    const b = PX.buf(52, 36), g = PX.buf(52, 36);
    box(b, 2, 4, 48, 6, 14, WD);
    b.rect(6, 5, 40, 12, hex('#e8f0f0')); g.rect(6, 5, 40, 12, hex('#c8e0ff'));
    for (let k = 0; k < 4; k++) b.rect(8 + k * 9, 8, 8, 6, PX.mix(hex(TRK[k * 2]), hex('#e8f0f0'), 0.55));
    for (let k = 0; k < 4; k++) b.hline(8 + k * 9, 14 + k * 9, 9 + k, hex('#3a3a5a'));
    b.line(40, 4, 46, 12, hex('#e25a5a'));
    legs(b, 5, 45, 24, 33, WD);
    return fin(b, g, 26, 33);
  });

  /* boîte de cartes noires (stratégies obliques, secret) */
  ART.pdCardBox = () => C('pd:cards', () => {
    const b = PX.buf(30, 30);
    b.rect(13, 14, 4, 14, WD[3]); b.rect(8, 26, 14, 2, WD[2]);
    box(b, 4, 6, 22, 6, 6, PX.rampFrom('#2a2433', 7));
    b.rect(16, 1, 9, 8, hex('#f3ead6')); b.hline(17, 23, 3, hex('#3a3a3a')); b.hline(17, 21, 5, hex('#3a3a3a'));
    return fin(b, null, 15, 27);
  });

  /* =============== STUDIO D'ÉQUILIBRE =============== */
  /* console géante (repère) : mille boutons, vumètres qui dansent */
  ART.pdBigConsole = () => C('pd:bconsole', () => anim(4, f => {
    const W = 176, H = 86; const b = PX.buf(W, H), g = PX.buf(W, H);
    const K = PX.rampFrom('#4a4458', 8);
    // plan incliné
    for (let y = 0; y < 40; y++) for (let x = 4; x < W - 4; x++) b.set(x, 18 + y, rampPick(K, clamp(0.72 - y / 120 + (x === 4 ? 0.1 : x === W - 5 ? -0.15 : 0)), x, y));
    b.hline(4, W - 5, 18, K[7]);
    // pont de vumètres
    box(b, 10, 2, W - 20, 12, 4, K);
    for (let k = 0; k < 16; k++) { const x = 14 + k * 9.5 | 0; b.rect(x, 5, 7, 9, hex('#1a1622')); const lv = 2 + ((k * 7 + f * 5) % 8); for (let j = 0; j < lv; j++) glowSet(b, g, x + 2 + (j & 1), 13 - j, j > 6 ? N.red : j > 4 ? N.yellow : N.green); }
    // tranches : boutons et faders
    for (let k = 0; k < 24; k++) {
      const x = 9 + k * 6.6 | 0;
      for (let r = 0; r < 4; r++) { const c = r === 0 ? hex('#e25a5a') : r === 1 ? hex('#4f7fe0') : r === 2 ? hex('#7cc46a') : hex('#e8e2d6'); b.set(x, 22 + r * 4, c); b.set(x + 1, 22 + r * 4, c); b.set(x, 23 + r * 4, PX.mix(c, INK, 0.4)); }
      b.vline(x + 1, 40, 54, hex('#1a1622'));
      const fy = 44 + ((k * 5 + f * (k % 3)) % 9); b.rect(x - 1, fy, 4, 3, M[7]); b.hline(x - 1, x + 2, fy + 2, M[3]);
      if (k % 4 === f) glowSet(b, g, x + 1, 38, N.orange);
    }
    // façade
    b.rect(4, 58, W - 8, 16, K[1]); b.hline(4, W - 5, 58, K[3]);
    for (let x = 14; x < W - 14; x += 20) b.rect(x, 62, 10, 6, K[0]);
    PX.text(b, 'STUDIO D\'ÉQUILIBRE', 34, 62, hex('#d8d0c0'));
    for (const x of [8, W - 14]) b.rect(x, 74, 6, 8, K[0]);
    return fin(b, g, W / 2, H - 4);
  }));

  /* rangée de faders */
  ART.pdFaderRow = () => C('pd:faders', () => {
    const b = PX.buf(60, 40), g = PX.buf(60, 40); const K = PX.rampFrom('#3a3448', 7);
    box(b, 2, 4, 56, 24, 8, K);
    for (let k = 0; k < 6; k++) { const x = 8 + k * 9; b.vline(x, 6, 28, hex('#120f17')); const fy = 8 + ((k * 7) % 14); b.rect(x - 3, fy, 7, 5, M[6]); b.hline(x - 3, x + 3, fy, M[8]); b.hline(x - 3, x + 3, fy + 2, hex('#e25a5a')); for (let t = 8; t < 28; t += 4) b.set(x + 4, t, M[5]); }
    b.rect(4, 34, 4, 4, K[0]); b.rect(52, 34, 4, 4, K[0]);
    return fin(b, g, 30, 37);
  });

  /* égaliseur graphique à curseurs, lumineux */
  ART.pdEqBank = () => C('pd:eq', () => anim(3, f => {
    const b = PX.buf(50, 54), g = PX.buf(50, 54);
    box(b, 2, 2, 46, 40, 6, M);
    b.rect(5, 10, 40, 30, hex('#151a2a'));
    for (let k = 0; k < 10; k++) { const x = 8 + k * 4; b.vline(x, 12, 37, hex('#2a3048')); const lv = 4 + Math.round(8 + Math.sin(k * 0.9 + f) * 6 - (k < 2 ? 6 : 0)); const y = 37 - lv; glowRect(b, g, x - 1, y, 3, 2, hex(k < 3 ? '#ff6a5a' : k < 7 ? '#ffe14a' : '#3fc8e0')); }
    PX.text3(b, 'EQ', 6, 4, M[7]);
    legs(b, 6, 42, 47, 51, M);
    return fin(b, g, 25, 51);
  }));

  /* presse hydraulique écrasant une grosse caisse (compression) */
  ART.pdHydraulicPress = () => C('pd:hpress', () => anim(4, f => {
    const b = PX.buf(52, 72); const Y5 = PX.rampFrom('#e0a830', 7);
    for (const x of [4, 42]) { box(b, x, 4, 6, 60, 4, Y5); for (let y = 10; y < 60; y += 8) { b.set(x + 1, y, INK); b.set(x + 4, y + 4, INK); } }
    box(b, 4, 2, 44, 6, 6, Y5); b.rect(22, 14, 8, 8, M[6]);
    const d = [0, 4, 8, 4][f];
    b.rect(23, 14, 6, 10 + d, M[7]); box(b, 12, 22 + d, 28, 4, 4, M);
    // grosse caisse
    const sq = d / 2; b.ellipse(26, 52 - sq / 2 + 2, 15, 13 - sq, (x, y, dx, dy) => { const r = Math.hypot(dx, dy); return r > 0.85 ? hex('#c0405a') : r > 0.78 ? M[6] : rampPick(PX.rampFrom('#e8e2d6', 7), clamp(0.7 - dx * 0.2 - dy * 0.3), x, y); });
    PX.text3(b, 'KICK', 19, 50 - sq / 2, hex('#2a1a1c'));
    b.rect(2, 64, 48, 6, M[2]); b.hline(2, 49, 64, M[5]);
    return fin(b, null, 26, 69);
  }));

  /* pompe à bras (sidechain : quand le kick tape, la basse s'abaisse) */
  ART.pdHandPump = () => C('pd:hpump', () => anim(2, f => {
    const b = PX.buf(36, 50); const G5 = PX.rampFrom('#3f7a55', 7);
    cyl(b, 10, 12, 10, 32, G5); b.ellipse(15, 12, 6, 3, G5[5]);
    b.rect(18, 22, 10, 3, G5[3]); b.rect(26, 22, 3, 6, G5[2]);
    const hy = f ? 4 : 10; b.line(15, 10, 33, hy, M[3]); b.line(15, 11, 33, hy + 1, M[1]); b.ellipse(33, hy, 2, 2, M[5]);
    b.rect(6, 44, 18, 4, ST[3]); b.ellipse(27, 44, 5, 2, hex('#5aa0c0'));
    return fin(b, null, 15, 46);
  }));

  /* tamis géant (filtre passe-haut) */
  ART.pdSieve = () => C('pd:sieve', () => {
    const b = PX.buf(48, 44); const W5 = WD;
    legs(b, 8, 38, 20, 41, WD);
    b.ellipse(24, 14, 21, 9, W5[3]); b.ellipse(24, 13, 21, 9, W5[5]);
    b.ellipse(24, 14, 18, 7, (x, y) => ((x + y) & 1) ? hex('#8a8494') : hex('#3a3440'));
    for (const [x, y] of [[18, 12], [28, 15], [22, 17]]) b.ellipse(x, y, 2.5, 2, hex('#8a5a3a'));
    for (const [x, y] of [[20, 26], [26, 30], [24, 35]]) b.set(x, y, hex('#d8c8a0'));
    return fin(b, null, 24, 41);
  });

  /* couloir en perspective : arches de plus en plus petites (réverbe et profondeur) */
  ART.pdCorridor = () => C('pd:corr', () => {
    const b = PX.buf(64, 70), g = PX.buf(64, 70); const S5 = PX.rampFrom('#a89a8a', 8);
    b.rect(4, 6, 56, 60, S5[1]);
    for (let k = 0; k < 5; k++) { const m = k * 6; const x0 = 4 + m, x1 = 59 - m, y0 = 6 + m, y1 = 66 - Math.round(m * 0.4); for (let y = y0; y < y1; y++) for (let x = x0; x <= x1; x++) { const edge = x < x0 + 3 || x > x1 - 3 || y < y0 + 3; if (edge) b.set(x, y, rampPick(S5, clamp(0.75 - k * 0.12 - (x > x1 - 3 ? 0.15 : 0)), x, y)); } }
    b.rect(34, 30, 2, 36 - 4, hex('#ffe7a8')); g.rect(28, 34, 8, 26, hex('#ffcf7a'));
    b.rect(28, 34, 8, 28, hex('#ffe7a8'));
    return fin(b, g, 32, 67);
  });

  /* étagère d'enceintes (vérifier sur plusieurs écoutes) */
  ART.pdSpeakerShelf = () => C('pd:spkshelf', () => {
    const b = PX.buf(56, 60);
    box(b, 2, 2, 52, 52, 4, WD);
    for (let r = 0; r < 3; r++) { b.rect(4, 8 + r * 15, 48, 13, WD[1]); b.hline(4, 51, 21 + r * 15, WD[5]); }
    const spk = (x, y, w, h, col) => { const K = PX.rampFrom(col, 7); b.rect(x, y, w, h, K[3]); b.vline(x, y, y + h - 1, K[5]); b.ellipse(x + w / 2, y + h * 0.62, w * 0.32, w * 0.32, K[1]); b.ellipse(x + w / 2, y + h * 0.62, w * 0.12, w * 0.12, K[5]); };
    spk(6, 10, 10, 11, '#2c2c3a'); spk(18, 12, 8, 9, '#e8e2d6'); spk(30, 10, 10, 11, '#2c2c3a'); spk(42, 13, 8, 8, '#c0405a');
    b.rect(8, 30, 16, 6, hex('#3a3440')); b.rect(10, 28, 12, 2, M[5]); b.rect(30, 26, 18, 10, hex('#5a4a3a')); b.ellipse(35, 31, 3, 3, hex('#1a1622')); b.ellipse(43, 31, 3, 3, hex('#1a1622'));
    b.rect(8, 42, 6, 9, hex('#f3ead6')); b.ellipse(11, 47, 2, 2, hex('#2a2433')); b.rect(18, 40, 30, 11, hex('#2c2c3a')); b.ellipse(24, 46, 3, 3, M[4]); b.ellipse(42, 46, 3, 3, M[4]); b.ellipse(33, 46, 2, 2, M[4]);
    return fin(b, null, 28, 57);
  });

  /* enceinte de salon à cône blanc (secret) */
  ART.pdWhiteCone = () => C('pd:wcone', () => {
    const b = PX.buf(26, 40); const K = PX.rampFrom('#2a2433', 7);
    box(b, 2, 2, 22, 28, 4, K);
    b.ellipse(13, 22, 7, 7, hex('#f3ead6')); b.ellipse(13, 22, 5, 5, hex('#d8d0c0')); b.ellipse(13, 22, 1.5, 1.5, hex('#a8a090'));
    b.ellipse(13, 11, 3, 3, M[2]); b.set(13, 11, M[6]);
    legs(b, 5, 19, 34, 37, M);
    return fin(b, null, 13, 37);
  });

  /* =============== TOUR DU MASTERING =============== */
  /* vumètre géant (à poser au sommet de la tour, en surimpression devant la façade) */
  ART.pdVuMeter = (lift = 0) => C('pd:vu' + lift, () => anim(6, f => {
    const W = 92, H = 60 + lift; const b = PX.buf(W, H), g = PX.buf(W, H);
    const K = PX.rampFrom('#3a2f2a', 7);
    box(b, 2, 2, 88, 46, 6, K);
    b.rect(6, 10, 80, 34, hex('#f0dca0')); g.rect(6, 10, 80, 34, hex('#ffcf7a'));
    // graduations
    for (let k = 0; k <= 12; k++) { const a = Math.PI * (1.15 + k / 12 * 0.7); const x0 = 46 + Math.cos(a) * 34, y0 = 48 + Math.sin(a) * 34, x1 = 46 + Math.cos(a) * 29, y1 = 48 + Math.sin(a) * 29; b.line(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), k > 9 ? hex('#c0302a') : INK); }
    for (let a = 1.15; a < 1.85; a += 0.005) { const x = 46 + Math.cos(Math.PI * a) * 33, y = 48 + Math.sin(Math.PI * a) * 33; b.set(Math.round(x), Math.round(y), a > 1.72 ? hex('#c0302a') : INK); }
    PX.text3(b, 'VU', 42, 30, INK); PX.text3(b, '-14 LUFS', 30, 36, hex('#6a4a2a'));
    const t = [0.45, 0.6, 0.7, 0.62, 0.78, 0.55][f]; const a = Math.PI * (1.15 + t * 0.7);
    b.line(46, 46, Math.round(46 + Math.cos(a) * 32), Math.round(48 + Math.sin(a) * 32), hex('#1a1622'));
    b.ellipse(46, 46, 3, 2, K[2]);
    return fin(b, g, W / 2, H - 1);
  }));
  ART.pdVuMeter.variants = [[0]];

  /* jauge à aiguille (LUFS) sur poteau */
  ART.pdGauge = () => C('pd:gauge', () => anim(4, f => {
    const b = PX.buf(36, 60), g = PX.buf(36, 60);
    cyl(b, 16, 30, 4, 26, M); b.rect(12, 55, 12, 3, M[2]);
    b.ellipse(18, 18, 16, 16, M[3]); b.ellipse(18, 18, 14, 14, hex('#f3ead6')); g.ellipse(18, 18, 13, 13, hex('#ffe7a8'));
    b.ellipse(18, 18, 12, 12, (x, y, dx, dy) => { const a = Math.atan2(dy, dx); return a > -0.6 && a < -0.1 && Math.hypot(dx, dy) > 0.75 ? hex('#c0302a') : a > -1.5 && a <= -0.6 && Math.hypot(dx, dy) > 0.75 ? hex('#7cc46a') : 0; });
    const a = -2.4 + [1.2, 1.5, 1.4, 1.65][f]; b.line(18, 18, Math.round(18 + Math.cos(a) * 11), Math.round(18 + Math.sin(a) * 11), INK); b.set(18, 18, M[2]);
    PX.text3(b, 'LUFS', 11, 23, hex('#4a4a5a'));
    return fin(b, g, 18, 57);
  }));

  /* niveau à bulle géant sur tréteaux (normalisation) */
  ART.pdSpiritLevel = () => C('pd:level', () => {
    const b = PX.buf(64, 30), g = PX.buf(64, 30); const Y5 = PX.rampFrom('#e0b030', 7);
    legs(b, 8, 52, 14, 27, WD); b.line(8, 27, 14, 14, WD[3]); b.line(52, 27, 46, 14, WD[3]);
    box(b, 2, 4, 60, 8, 4, Y5);
    b.rect(24, 6, 16, 6, hex('#a8e0c0')); g.rect(24, 6, 16, 6, hex('#a8ffd0')); b.ellipse(33, 9, 3, 2, hex('#f0fff8')); b.vline(29, 6, 11, INK); b.vline(37, 6, 11, INK);
    for (let x = 6; x < 22; x += 3) b.vline(x, 9, 11, Y5[1]); for (let x = 42; x < 60; x += 3) b.vline(x, 9, 11, Y5[1]);
    return fin(b, g, 32, 27);
  });

  /* plafond bas : portique au linteau très bas (limiteur) */
  ART.pdLowCeiling = () => C('pd:lowceil', () => {
    const b = PX.buf(64, 44); const S5 = PX.rampFrom('#8a7a6a', 8);
    for (const x of [4, 52]) box(b, x, 18, 8, 22, 3, S5);
    box(b, 2, 10, 60, 8, 6, S5, { tex: (i, j) => (hash2(i >> 2, j, 5) - 0.5) * 0.1 });
    PX.text3(b, '-1 DB', 24, 18, hex('#ffd84f'));
    for (let x = 6; x < 58; x += 6) b.rect(x, 24, 4, 2, hex('#ffd84f'));
    for (let x = 16; x < 50; x += 7) { const h = 8 + (x * 7) % 9; b.rect(x, 40 - h, 4, h, hex('#7cc46a')); b.hline(x, x + 3, 40 - h, hex('#c8f0a0')); }
    b.rect(2, 40, 60, 2, S5[2]);
    return fin(b, null, 32, 41);
  });

  /* valise d'expédition à étiquettes */
  ART.pdSuitcase = () => C('pd:suitcase', () => {
    const b = PX.buf(40, 32); const K = PX.rampFrom('#8a5a3a', 7);
    box(b, 2, 6, 36, 16, 6, K);
    b.rect(14, 2, 12, 4, K[1]); b.rect(16, 3, 8, 2, 0);
    for (const x of [8, 30]) b.vline(x, 6, 27, K[5]);
    b.rect(10, 15, 9, 7, hex('#f3ead6')); PX.text3(b, 'MP3', 10, 16, hex('#c0302a'));
    b.rect(22, 14, 10, 6, hex('#52c0e0')); PX.text3(b, 'WAV', 22, 15, hex('#1a2a4a'));
    b.ellipse(30, 22, 3, 2, hex('#ffd84f'));
    return fin(b, null, 20, 29);
  });

  /* haut-parleur fissuré (guerre du volume) */
  ART.pdCrackedSpeaker = () => C('pd:crack', () => {
    const b = PX.buf(32, 44); const K = PX.rampFrom('#3a3440', 7);
    box(b, 2, 2, 28, 36, 5, K);
    b.ellipse(16, 26, 11, 11, K[1]); b.ellipse(16, 26, 9, 9, (x, y, dx, dy) => rampPick(M, clamp(0.4 - dx * 0.2 - dy * 0.2), x, y)); b.ellipse(16, 26, 3, 3, M[1]);
    b.line(10, 18, 16, 26, hex('#f3ead6')); b.line(16, 26, 22, 31, hex('#f3ead6')); b.line(14, 22, 9, 26, hex('#f3ead6')); b.line(19, 22, 24, 19, hex('#120f17'));
    b.ellipse(16, 11, 4, 4, K[1]); b.set(16, 11, M[6]);
    b.rect(4, 38, 4, 4, K[0]); b.rect(24, 38, 4, 4, K[0]);
    return fin(b, null, 16, 41);
  });

  /* fenêtre ouverte sur un pan de mur (oreilles fraîches) */
  ART.pdOpenWindow = () => C('pd:owin', () => {
    const b = PX.buf(44, 56), g = PX.buf(44, 56);
    for (let y = 2; y < 52; y++) for (let x = 2; x < 42; x++) { const row = Math.floor(y / 5), off = (row & 1) * 4; b.set(x, y, (y % 5 === 0 || (x + off) % 8 === 0) ? BR[2] : BR[4]); }
    b.rect(10, 10, 22, 26, hex('#8ac8e8')); g.rect(10, 10, 22, 26, hex('#c8e8ff'));
    PX.shadeBlob(b, 16, 20, 5, 3, PX.RAMPS.leafB.slice(4)); b.ellipse(26, 15, 4, 2, hex('#f8f8f8'));
    b.rect(9, 9, 24, 2, WD[5]); b.rect(9, 36, 24, 3, WD[4]); b.vline(9, 9, 36, WD[4]); b.vline(32, 9, 36, WD[4]);
    b.poly([[2, 10], [9, 12], [9, 34], [2, 38]], hex('#6a90b0')); b.poly([[33, 12], [41, 9], [41, 39], [33, 34]], hex('#7aa0c0'));
    b.rect(10, 38, 22, 3, hex('#c05a6a'));
    return fin(b, g, 22, 53);
  });

  /* tas de sable doré (dither), qui scintille */
  ART.pdGoldSand = () => C('pd:gsand', () => anim(3, f => {
    const b = PX.buf(32, 18), g = PX.buf(32, 18); const G5 = PX.rampFrom('#e0b040', 8);
    PX.shadeBlob(b, 16, 13, 13, 6, G5);
    for (let k = 0; k < 5; k++) { const x = 6 + ((k * 7 + f * 5) % 20), y = 9 + ((k * 3 + f) % 5); glowSet(b, g, x, y, N.white); }
    b.rect(2, 13, 28, 4, 0); PX.shadeBlob(b, 16, 13, 13, 3.5, G5, { bias: 0.1 });
    return fin(b, g, 16, 16);
  }));

  /* disque argenté sur présentoir (secret : le premier CD) */
  ART.pdCD = () => C('pd:cd', () => anim(3, f => {
    const b = PX.buf(28, 36), g = PX.buf(28, 36);
    b.rect(12, 20, 4, 12, M[3]); b.rect(6, 31, 16, 3, M[2]);
    b.ellipse(14, 12, 11, 11, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d < 0.18) return 0; if (d < 0.3) return M[5]; const a = Math.atan2(dy, dx) + f; const c = ['#d8e8f8', '#f8d8e8', '#e8f8d8', '#c8c8d8'][Math.floor((a + 7) * 2) % 4]; return hex(c); });
    g.ellipse(10, 8, 3, 3, hex('#ffffff'));
    return fin(b, g, 14, 33);
  }));

  /* =============== ENTREPÔT DES MACHINES =============== */
  /* boîte à rythmes sur une table : '808' (boutons colorés), '909' (argentée), 'red' (boutons rouges),
     'seq8' (huit lumières), 'mpc' (seize pads), 'groove' (groovebox) */
  ART.pdDrumMachine = (kind = '808') => C('pd:dm' + kind, () => anim(4, f => {
    const b = PX.buf(52, 42), g = PX.buf(52, 42);
    box(b, 2, 22, 48, 8, 4, WD); legs(b, 5, 45, 34, 39, WD);
    const body = { '808': '#c8c0b0', '909': '#b8c0c8', red: '#3a3440', seq8: '#2a3a4a', mpc: '#5a5a62', groove: '#2c2c3a' }[kind];
    const K = PX.rampFrom(body, 7);
    box(b, 4, 8, 44, 8, 8, K);
    if (kind === '808') { const cols = ['#e25a5a', '#ff8f3a', '#ffd84f', '#f3ead6']; for (let k = 0; k < 16; k++) { const c = hex(cols[Math.floor(k / 4)]); b.rect(6 + k * 2.6 | 0, 18, 2, 3, c); if (k === f * 4) glowSet(b, g, 6 + k * 2.6 | 0, 17, N.red); } for (let k = 0; k < 8; k++) b.ellipse(8 + k * 5, 11, 1.5, 1.5, hex('#2a2433')); PX.text3(b, '808', 36, 9, hex('#e25a5a')); }
    if (kind === '909') { for (let k = 0; k < 16; k++) { b.rect(6 + k * 2.6 | 0, 18, 2, 3, hex('#f3ead6')); if (k % 4 === f) glowSet(b, g, 6 + k * 2.6 | 0, 17, N.red); } for (let k = 0; k < 6; k++) { b.vline(8 + k * 4, 10, 14, INK); b.rect(7 + k * 4, 10 + (k * 3) % 4, 3, 2, M[7]); } PX.text3(b, '909', 36, 9, hex('#e8702a')); }
    if (kind === 'red') { for (let k = 0; k < 16; k++) { b.rect(6 + k * 2.6 | 0, 17, 2, 3, hex('#e25a5a')); b.set(6 + k * 2.6 | 0, 17, hex('#ff9a8a')); if ((k + f) % 4 === 0) glowSet(b, g, 6 + k * 2.6 | 0, 21, N.red); } for (let k = 0; k < 8; k++) b.ellipse(8 + k * 5, 11, 1.5, 1.5, M[6]); }
    if (kind === 'seq8') { for (let k = 0; k < 8; k++) { b.ellipse(9 + k * 5, 18, 1.8, 1.8, M[6]); glowSet(b, g, 9 + k * 5, 12, k === f * 2 || k === f * 2 + 1 ? N.green : hex('#2a4a2a')); } }
    if (kind === 'mpc') { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const on = (r * 4 + c) === (f * 5) % 16; b.rect(22 + c * 6, 9 + r * 3, 5, 2, on ? hex('#ff8f3a') : hex('#a8a8b0')); if (on) g.rect(22 + c * 6, 9 + r * 3, 5, 2, N.orange); } b.rect(6, 9, 13, 7, hex('#2a3a2a')); glowRect(b, g, 7, 10, 11, 1, N.green); PX.text3(b, 'MPC', 6, 17, M[7]); }
    if (kind === 'groove') { for (let k = 0; k < 16; k++) { const c = hex(TRK[k % 7]); b.rect(6 + k * 2.6 | 0, 18, 2, 3, c); if (k % 4 === f) g.rect(6 + k * 2.6 | 0, 18, 2, 3, c); } b.rect(6, 9, 16, 6, hex('#1a2a3a')); glowRect(b, g, 7, 10, 10, 1, N.cyan); for (let k = 0; k < 5; k++) b.ellipse(27 + k * 4, 11, 1.4, 1.4, M[6]); }
    return fin(b, g, 26, 39);
  }));
  ART.pdDrumMachine.variants = [['808'], ['909'], ['red'], ['seq8'], ['mpc'], ['groove']];

  /* boîte à outils (choisir une groovebox) */
  ART.pdToolbox = () => C('pd:tools', () => {
    const b = PX.buf(36, 30); const K = R5('#c0302a');
    box(b, 2, 10, 32, 12, 4, K); b.rect(12, 4, 12, 2, M[5]); b.vline(12, 4, 10, M[5]); b.vline(23, 4, 10, M[5]);
    b.line(6, 10, 10, 2, M[6]); b.rect(9, 1, 4, 2, M[3]); b.line(26, 10, 31, 3, WD[5]);
    b.hline(2, 33, 18, K[1]); b.rect(16, 17, 4, 3, M[6]);
    return fin(b, null, 18, 27);
  });

  /* étiquette « soldé » sur un présentoir (secret) */
  ART.pdSaleTag = () => C('pd:sale', () => {
    const b = PX.buf(34, 40);
    b.rect(15, 18, 4, 18, M[3]); b.rect(9, 35, 16, 3, M[2]);
    b.poly([[4, 6], [26, 2], [30, 16], [8, 20]], hex('#ffd84f')); b.line(4, 6, 8, 20, hex('#d8a030'));
    PX.text3(b, 'SOLDE', 9, 8, hex('#c0302a')); PX.text3(b, '-80', 12, 14, hex('#c0302a'));
    b.ellipse(25, 5, 1.5, 1.5, M[6]); b.line(25, 5, 18, 0, M[4]);
    return fin(b, null, 17, 37);
  });

  /* boîte à rythmes géante en vitrine (repère) */
  ART.pdGiantDrumMachine = () => C('pd:gdm', () => anim(8, f => {
    const W = 140, H = 100; const b = PX.buf(W, H), g = PX.buf(W, H);
    plinth(b, 6, 72, 128, 18, PX.rampFrom('#5a4a42', 7));
    // vitrine
    b.rect(8, 6, 124, 68, hex('#2a3a4a')); b.rect(10, 8, 120, 64, hex('#3a5470'));
    const K = PX.rampFrom('#c8c0b0', 7);
    box(b, 16, 26, 108, 22, 16, K);
    const cols = ['#e25a5a', '#ff8f3a', '#ffd84f', '#f3ead6'];
    for (let k = 0; k < 16; k++) { const x = 20 + k * 6.4 | 0; b.rect(x, 52, 5, 6, hex(cols[Math.floor(k / 4)])); b.hline(x, x + 4, 52, PX.mix(hex(cols[Math.floor(k / 4)]), N.white, 0.4)); const on = k === f * 2; glowSet(b, g, x + 2, 50, on ? N.red : hex('#5a2020')); if (on) g.rect(x, 52, 5, 6, hex(cols[Math.floor(k / 4)])); }
    for (let k = 0; k < 12; k++) { b.ellipse(22 + k * 8.5, 32, 2.6, 2.6, hex('#2a2433')); b.set(22 + k * 8.5, 30, M[7]); }
    PX.text(b, 'RHYTHM', 20, 39, hex('#e25a5a')); PX.text(b, '808', 96, 39, hex('#ff8f3a'));
    for (let k = 0; k < 4; k++) b.line(14 + k * 34, 70, 30 + k * 34, 10, hex('#5a7a98'));
    g.rect(10, 8, 120, 3, hex('#ffe7a8'));
    b.rect(6, 4, 128, 4, M[3]); b.hline(6, 133, 4, M[6]);
    return fin(b, g, W / 2, H - 4);
  }));
})();
