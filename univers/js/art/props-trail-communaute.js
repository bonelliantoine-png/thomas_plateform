/* Kit Trail · Hameau des Coureurs : grande fontaine de la place, main tendue sculptée, joëlette, comptoir aux
   baskets, pancartes d'allure, lampe de serre-file, ardoise du café, feu tricolore, coupe par équipe, pile de
   gilets fluo, boîte à merci, sac de rubalise, pioche, grand tableau noir, carte de la vallée, pupitre, sacoche,
   tables chargées (livres, classeurs, ravito, tasses, licences…), panneaux peints, traînée de farine. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stoneW, INK = PX.INK, N = PX.NEON;
  const R5 = h => PX.rampFrom(h, 6); const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const GOLD = R5('#e6b84a'), FLUO = R5('#d8ff4a'), ORA = R5('#ff9a3a');
  function fin(b, g, ax, ay, extra) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {}); }
  const post = (b, x, y0, y1, r = WD) => { b.rect(x, y0, 3, y1 - y0 + 1, r[3]); b.vline(x, y0, y1, r[5]); b.vline(x + 2, y0, y1, r[1]); };
  const frameBoard = (b, x, y, w, h, fill) => { b.rect(x, y, w, h, WD[2]); b.hline(x, x + w - 1, y, WD[5]); b.rect(x + 2, y + 2, w - 4, h - 4, fill); };

  /* ---------- table chargée ---------- */
  ART.comTable = (kind = 'book') => PX.cached('comtable:' + kind, () => {
    const b = PX.buf(48, 40);
    for (const x of [7, 38]) post(b, x, 28, 37);
    ART.box(b, 4, 16, 40, 4, 10, WD, { tex: (i, j) => (hash2(i >> 3, j, 11) - 0.5) * 0.12 });
    if (kind === 'book' || kind === 'code') {
      const pc = kind === 'book' ? '#e8d8a0' : '#f3ead6', cov = kind === 'book' ? '#8a5a2a' : '#2f4f8a';
      b.poly([[9, 22], [24, 19], [24, 12], [9, 15]], hex(pc)); b.poly([[24, 19], [39, 22], [39, 15], [24, 12]], R5(pc)[4]);
      for (let k = 0; k < 4; k++) { b.line(11, 16 + k * 1.4, 22, 13.4 + k * 1.4, hex('#8a7a6a')); b.line(26, 13.4 + k * 1.4, 37, 16 + k * 1.4, hex('#8a7a6a')); }
      b.poly([[8, 23], [24, 20], [40, 23], [40, 25], [24, 22], [8, 25]], hex(cov));
      if (kind === 'code') { b.rect(30, 6, 10, 12, hex(cov)); b.rect(31, 7, 8, 2, GOLD[5]); PX.text3(b, 'CODE', 28, 1, hex('#2a2238')); }
    } else if (kind === 'binder' || kind === 'binder2') {
      const cs = kind === 'binder' ? ['#e8402e', '#ffd84f', '#2f6fd8'] : ['#3fa76a', '#7a5ad8', '#ff8f3a'];
      cs.forEach((c, k) => { const C = R5(c); b.rect(9 + k * 9, 4 + k, 8, 16 - k, C[3]); b.vline(9 + k * 9, 4 + k, 19, C[5]); b.ellipse(13 + k * 9, 12, 2, 2, hex('#f3ead6')); b.rect(10 + k * 9, 7 + k, 6, 3, hex('#f3ead6')); });
      b.rect(36, 14, 6, 6, hex('#f3ead6')); b.line(36, 18, 42, 12, hex('#2a2238'));
    } else if (kind === 'scroll') {
      b.ellipse(24, 18, 15, 3.5, (x, y, dx, dy) => rampPick(R5('#e8dcb8'), clamp(0.8 - dy * 0.4), x, y)); b.ellipse(9, 18, 2.5, 3.5, R5('#e8dcb8')[2]);
      b.rect(22, 15, 4, 7, hex('#c0303a')); b.ellipse(24, 22, 2.5, 2, hex('#c0303a'));
    } else if (kind === 'slate') {
      b.rect(10, 9, 22, 13, WD[5]); b.rect(12, 11, 18, 9, hex('#2a3a34')); PX.text3(b, 'A+B', 14, 13, hex('#f3ead6'));
      for (let k = 0; k < 4; k++) b.rect(33 + (k % 2) * 4, 17 + (k >> 1) * 2, 3, 1, hex(['#f3ead6', '#ffd84f', '#ff8fb0', '#9fd8ff'][k]));
    } else if (kind === 'ravito') {
      for (let k = 0; k < 6; k++) { const x = 9 + k * 5; b.rect(x, 15, 4, 6, hex(k % 2 ? '#f3ead6' : '#bfe0ff')); b.hline(x, x + 3, 15, hex('#ffffff')); }
      for (let k = 0; k < 5; k++) b.ellipse(13 + k * 5, 22, 2.4, 1.6, hex('#ff9a3a')); b.rect(37, 8, 6, 13, hex('#52a8ff')); b.rect(38, 6, 4, 2, M[5]);
    } else if (kind === 'mugs') {
      for (let k = 0; k < 4; k++) { const x = 9 + k * 8; b.rect(x, 13, 6, 7, hex(['#f3ead6', '#c0303a', '#f3ead6', '#2f6fd8'][k])); b.ellipse(x + 3, 13, 3, 1.2, hex('#5a3020')); b.rect(x + 6, 15, 2, 3, hex('#d8d0c0')); }
      for (let k = 0; k < 3; k++) b.set(13 + k * 8, 10 - k % 2, PX.rgb(240, 240, 240, 150));
    } else if (kind === 'license') {
      for (let k = 0; k < 3; k++) { b.rect(9 + k * 10, 14 + (k & 1), 9, 6, hex('#f3ead6')); b.rect(9 + k * 10, 14 + (k & 1), 9, 2, hex('#2f6fd8')); b.rect(10 + k * 10, 17 + (k & 1), 3, 2, hex('#c9a27a')); }
      b.rect(36, 12, 6, 9, hex('#2f6fd8'));
    } else if (kind === 'thanks') {
      ART.box(b, 12, 6, 22, 10, 5, R5('#c0303a')); b.rect(18, 8, 10, 2, INK);
      b.ellipse(19, 14, 2, 2, hex('#ffb0c0')); b.ellipse(23, 14, 2, 2, hex('#ffb0c0')); b.poly([[17, 15], [25, 15], [21, 19]], hex('#ffb0c0'));
      for (let k = 0; k < 4; k++) b.rect(35 + (k % 2) * 3, 17 + (k >> 1) * 3, 3, 2, hex('#f3ead6'));
    }
    return fin(b, null, 24, 37);
  });

  /* ---------- panneau peint ---------- */
  ART.comPanel = (kind = 'crest') => PX.cached('companel:' + kind, () => {
    const b = PX.buf(46, 52);
    for (const x of [7, 36]) post(b, x, 20, 49);
    if (kind === 'crest') {
      b.rect(5, 4, 36, 28, WD[2]);
      b.poly([[10, 7], [36, 7], [36, 20], [23, 29], [10, 20]], hex('#c0303a')); b.poly([[14, 20], [23, 10], [32, 20]], hex('#f3ead6')); b.rect(14, 20, 18, 2, hex('#ffd84f'));
      PX.text3(b, 'ASH', 17, 22, hex('#f3ead6'));
    } else if (kind === 'map') {
      frameBoard(b, 1, 3, 44, 28, hex('#e8dcb8'));
      b.poly([[4, 26], [14, 12], [20, 18], [28, 8], [42, 24], [42, 28], [4, 28]], hex('#8fae6a')); b.poly([[26, 11], [28, 8], [30, 11]], hex('#f3ead6'));
      for (let x = 5; x < 41; x++) b.set(x, 22 + Math.round(Math.sin(x / 4) * 2), hex('#52a8ff'));
      b.line(8, 26, 20, 16, hex('#c0303a')); b.line(20, 16, 34, 14, hex('#c0303a')); b.rect(6, 25, 3, 3, hex('#2a2238')); b.ellipse(35, 14, 2, 2, hex('#ffd84f'));
    } else if (kind === 'license') {
      frameBoard(b, 2, 4, 42, 26, hex('#f3ead6'));
      b.rect(6, 8, 10, 12, hex('#c9a27a')); b.ellipse(11, 12, 3, 3, hex('#8a5a3a')); for (let k = 0; k < 4; k++) b.hline(19, 38 - k * 3, 9 + k * 3, hex('#8a8a9a'));
      b.rect(6, 23, 34, 4, hex('#2f6fd8')); PX.text3(b, 'LICENCE', 9, 23, hex('#f3ead6'));
    }
    return fin(b, null, 23, 49);
  });

  /* ---------- place du hameau ---------- */
  ART.bigFountain = () => PX.cached('bigfount', () => [0, 1, 2].map(f => {
    const b = PX.buf(104, 92);
    b.ellipse(52, 70, 50, 19, (x, y, dx, dy) => rampPick(ST, clamp(0.78 - dy * 0.3 - dx * 0.1), x, y));
    b.ellipse(52, 69, 44, 15, (x, y, dx, dy) => rampPick(RAMPS.water, clamp(0.55 + (PX.noise(x / 5 + f, y / 2, 3) - 0.5) * 0.4 - dy * 0.15), x, y));
    b.rect(46, 30, 12, 38, ST[5]); b.vline(46, 30, 67, ST[6]); b.vline(57, 30, 67, ST[3]);
    b.ellipse(52, 30, 18, 6, ST[6]); b.ellipse(52, 30, 15, 4, RAMPS.water[6]);
    b.ellipse(52, 12, 6, 8, (x, y, dx, dy) => R5('#8a6a3a')[dx < 0 ? 4 : 2]); b.rect(48, 18, 8, 10, R5('#8a6a3a')[3]); b.line(56, 18, 62, 10, R5('#8a6a3a')[3]); b.line(48, 20, 42, 26, R5('#8a6a3a')[3]);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + f * 0.4; b.set(52 + Math.round(Math.cos(a) * (14 + (k + f) % 3)), 33 + Math.round(Math.abs(Math.sin(a)) * 3), RAMPS.water[9]); }
    for (const s of [-1, 1]) for (let y = 31; y < 64; y++) b.set(52 + s * (16 + Math.round((y - 31) / 33 * 10)), y, (y + f) % 3 ? RAMPS.water[8] : RAMPS.water[9]);
    for (let k = 0; k < 12; k++) b.set(14 + ((k * 13 + f * 5) % 76), 64 + (k % 4) * 2, RAMPS.water[9]);
    return fin(b, null, 52, 86).cv;
  }));
  ART.handStatue = () => PX.cached('handstat', () => {
    const b = PX.buf(48, 70); const BR = R5('#7a6a8a');
    ART.box(b, 8, 52, 32, 12, 6, ST); PX.text3(b, 'ENSEMBLE', 9, 57, ST[1]);
    b.poly([[12, 50], [20, 30], [24, 34], [18, 50]], (x, y) => rampPick(BR, clamp(0.7 - (x - 12) / 12 * 0.4), x, y));
    b.poly([[36, 50], [28, 22], [24, 26], [30, 50]], (x, y) => rampPick(BR, clamp(0.6 - (x - 24) / 12 * 0.4), x, y));
    b.ellipse(23, 28, 6, 5, BR[4]); for (let k = 0; k < 4; k++) b.rect(19 + k * 2, 22, 2, 5, BR[5 - (k & 1)]);
    return fin(b, null, 24, 64);
  });
  ART.joelette = () => PX.cached('joelette', () => {
    const b = PX.buf(72, 40);
    b.ellipse(36, 30, 7, 7, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.75 ? hex('#1a1820') : d < 0.25 ? M[6] : (Math.abs(dx) < 0.1 || Math.abs(dy) < 0.1 ? M[4] : undefined); });
    b.hline(2, 70, 18, M[5]); b.hline(2, 70, 19, M[3]); b.line(36, 30, 36, 20, M[4]);
    b.rect(26, 8, 20, 10, hex('#e8402e')); b.rect(26, 4, 4, 14, hex('#c0303a')); b.hline(26, 45, 8, hex('#ff7060'));
    for (const x of [2, 66]) b.rect(x, 17, 4, 4, hex('#2a2238'));
    return fin(b, null, 36, 37);
  });
  /* ---------- café des run clubs ---------- */
  ART.shoeCounter = () => PX.cached('shoecount', () => {
    const b = PX.buf(84, 52);
    ART.box(b, 2, 22, 80, 22, 8, WD);
    for (let k = 0; k < 6; k++) { const x = 6 + k * 13, c = ['#e8402e', '#52a8ff', '#ffd84f', '#3fa76a', '#ff8fb0', '#f3ead6'][k]; b.poly([[x, 22], [x + 3, 15], [x + 7, 15], [x + 11, 19], [x + 11, 22]], hex(c)); b.hline(x, x + 11, 22, hex('#f3ead6')); b.hline(x, x + 11, 23, hex('#2a2238')); b.set(x + 5, 17, hex('#f3ead6')); }
    b.rect(6, 34, 72, 6, R5('#3a6a4a')[3]); PX.text3(b, 'BASKETS DU CLUB', 12, 35, hex('#f3ead6'));
    return fin(b, null, 42, 49);
  });
  ART.paceSigns = () => PX.cached('pacesigns', () => {
    const b = PX.buf(70, 58);
    [['5:00', '#e8402e'], ['5:45', '#ffd84f'], ['6:30', '#3fa76a']].forEach(([t, c], k) => {
      const x = 4 + k * 22, y = 4 + (k % 2) * 6; post(b, x + 8, y + 18, 55);
      b.rect(x, y, 19, 18, hex(c)); b.rect(x + 2, y + 2, 15, 14, hex('#f3ead6')); PX.text3(b, t, x + 2, y + 7, hex('#2a2238'));
    });
    return fin(b, null, 35, 55);
  });
  ART.tailLamp = () => PX.cached('taillamp', () => {
    const b = PX.buf(18, 50), g = PX.buf(18, 50);
    post(b, 7, 10, 47, M); b.rect(3, 2, 12, 9, M[2]); b.rect(5, 4, 8, 5, hex('#ff3a3a')); g.rect(5, 4, 8, 5, hex('#ff3a3a')); b.set(6, 5, hex('#ffb0b0'));
    return fin(b, g, 8, 47);
  });
  ART.cafeSlate = () => PX.cached('cafeslate', () => {
    const b = PX.buf(30, 40);
    b.poly([[3, 38], [7, 2], [23, 2], [27, 38]], WD[4]); b.poly([[7, 34], [9, 6], [21, 6], [23, 34]], hex('#23302a'));
    PX.text3(b, 'JEUDI', 9, 9, hex('#f3ead6')); PX.text3(b, '19H', 11, 16, hex('#ffd84f')); for (let k = 0; k < 3; k++) b.hline(10, 19 - k * 2, 23 + k * 3, hex('#f3ead6'));
    return fin(b, null, 15, 37);
  });
  ART.trafficLight = () => PX.cached('tlight', () => [0, 1, 2].map(f => {
    const b = PX.buf(18, 72), g = PX.buf(18, 72);
    b.vline(8, 26, 69, M[5]); b.vline(9, 26, 69, M[3]); b.rect(6, 68, 6, 3, M[2]);
    ART.box(b, 3, 2, 12, 24, 2, R5('#2c2c3a'));
    const cols = ['#ff3a3a', '#ffb03a', '#52ff8a'];
    for (let k = 0; k < 3; k++) { const on = k === f; b.ellipse(9, 8 + k * 7, 3, 3, on ? hex(cols[k]) : R5(cols[k])[1]); if (on) g.ellipse(9, 8 + k * 7, 3, 3, hex(cols[k])); }
    return fin(b, g, 9, 70);
  }));
  ART.flourTrail = () => PX.cached('flour', () => {
    const b = PX.buf(150, 30);
    for (let k = 0; k < 14; k++) { const x = 6 + k * 10, y = 15 + Math.round(Math.sin(k / 2) * 7); if (k % 4 === 3) { b.line(x - 3, y - 3, x, y, PX.rgb(250, 248, 240, 230)); b.line(x - 3, y + 3, x, y, PX.rgb(250, 248, 240, 230)); } else b.ellipse(x, y, 2.5, 1.4, PX.rgb(250, 248, 240, 210)); }
    return b.canvas();
  });
  /* ---------- stade du club ---------- */
  ART.teamCup = () => PX.cached('teamcup', () => {
    const b = PX.buf(40, 70);
    ART.box(b, 4, 44, 32, 20, 4, WD); PX.text3(b, 'RELAIS', 9, 52, hex('#f3ead6'));
    b.rect(16, 36, 8, 8, GOLD[2]); b.rect(18, 30, 4, 6, GOLD[3]);
    b.ellipse(20, 16, 11, 14, (x, y, dx, dy) => dy < -0.35 ? undefined : rampPick(GOLD, clamp(0.85 - dx * 0.4), x, y)); b.ellipse(20, 11, 11, 2.5, GOLD[1]);
    for (const s of [-1, 1]) b.ellipse(20 + s * 12, 16, 3, 6, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.6 ? GOLD[4] : undefined);
    b.rect(14, 20, 12, 3, hex('#c0303a'));
    return fin(b, null, 20, 66);
  });
  /* ---------- tente des bénévoles ---------- */
  ART.bigVestPile = () => PX.cached('bigvests', () => {
    const b = PX.buf(80, 60);
    ART.box(b, 4, 40, 72, 12, 6, WD);
    for (let k = 0; k < 9; k++) {
      const C = k % 3 === 1 ? ORA : FLUO; const y = 38 - k * 3.6, x = 8 + (k % 2) * 3 + Math.floor(k / 3) * 2;
      b.rect(x, y, 62 - Math.floor(k / 3) * 6, 5, C[3]); b.hline(x, x + 61 - Math.floor(k / 3) * 6, y, C[5]); b.hline(x + 6, x + 50 - Math.floor(k / 3) * 6, y + 2, hex('#e8e8e8'));
    }
    b.rect(30, 0, 20, 8, hex('#2a2238')); PX.text3(b, 'GILETS', 29, 2, FLUO[5]);
    return fin(b, null, 40, 57);
  });
  ART.tapeBag = () => PX.cached('tapebag', () => {
    const b = PX.buf(30, 30);
    b.ellipse(15, 18, 11, 10, (x, y, dx, dy) => rampPick(R5('#c9b08a'), clamp(0.7 - dx * 0.3 - dy * 0.2), x, y)); b.ellipse(15, 9, 8, 3, R5('#c9b08a')[2]);
    for (let k = 0; k < 4; k++) b.ellipse(10 + k * 3, 8 - (k & 1), 3, 3, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.4 ? M[3] : ((x + y) & 2 ? hex('#e8402e') : hex('#f3ead6')));
    for (let k = 0; k < 10; k++) b.set(20 + k, 20 + Math.round(Math.sin(k) * 2), k & 1 ? hex('#e8402e') : hex('#f3ead6'));
    return fin(b, null, 15, 27);
  });
  ART.pickaxe = () => PX.cached('pickaxe', () => {
    const b = PX.buf(30, 40);
    b.ellipse(15, 34, 10, 3, RAMPS.dirt[3]);
    b.line(10, 34, 20, 8, WD[3]); b.line(11, 34, 21, 8, WD[5]);
    b.poly([[8, 10], [20, 6], [28, 12], [20, 9]], M[5]); b.line(8, 10, 20, 6, M[7]);
    return fin(b, null, 15, 36);
  });
  /* ---------- école des meneurs ---------- */
  ART.bigBlackboard = () => PX.cached('bigboard', () => {
    const b = PX.buf(128, 88);
    for (const x of [12, 112]) post(b, x, 50, 85);
    b.rect(2, 4, 124, 54, WD[3]); b.hline(2, 125, 4, WD[5]); b.rect(6, 8, 116, 46, hex('#24342c'));
    PX.text(b, 'MENER UN GROUPE', 12, 12, hex('#f3ead6'));
    const c = hex('#e8e8dc');
    for (let k = 0; k < 4; k++) { b.rect(12, 26 + k * 6, 3, 3, hex(['#ffd84f', '#ff8fb0', '#9fd8ff', '#b0f0a0'][k])); b.hline(18, 60 - k * 5, 27 + k * 6, c); }
    for (let k = 0; k < 5; k++) b.ellipse(80 + k * 7, 38 + Math.round(Math.sin(k) * 4), 2.5, 2.5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.6 ? c : undefined);
    b.line(76, 46, 116, 30, hex('#ffd84f')); b.rect(8, 56, 112, 3, WD[5]); b.rect(20, 55, 6, 2, hex('#f3ead6'));
    return fin(b, null, 64, 85);
  });
  ART.schoolDesk = () => PX.cached('desk', () => {
    const b = PX.buf(40, 40);
    for (const x of [6, 31]) b.rect(x, 22, 3, 14, M[3]);
    b.poly([[4, 12], [36, 12], [36, 20], [4, 22]], (x, y) => rampPick(WD, clamp(0.75 - (y - 12) / 10 * 0.3), x, y)); b.rect(4, 22, 32, 4, WD[2]);
    b.ellipse(30, 14, 2, 1.4, hex('#2a2238')); b.rect(10, 14, 10, 5, hex('#f3ead6')); b.line(12, 16, 18, 16, hex('#2f6fd8'));
    for (let k = 0; k < 3; k++) b.set(22 + k * 3, 18, hex('#8a5a2a'));
    return fin(b, null, 20, 36);
  });
  ART.satchel = () => PX.cached('satchel', () => {
    const b = PX.buf(34, 30); const C = R5('#8a5a2a');
    b.rect(4, 10, 26, 16, C[3]); b.hline(4, 29, 10, C[5]); b.poly([[4, 10], [30, 10], [27, 18], [7, 18]], C[4]); b.rect(15, 16, 4, 4, GOLD[4]);
    b.line(6, 10, 17, 2, C[2]); b.line(28, 10, 17, 2, C[2]); b.rect(26, 18, 6, 6, hex('#c0303a')); b.rect(28, 19, 2, 4, hex('#f3ead6'));
    return fin(b, null, 17, 27);
  });
})();
