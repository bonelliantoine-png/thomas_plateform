/* Accessoires de la Cité de la Nuit (branche Sortir) : gare de minuit, clubs, refuge de prévention,
   friches et sound systems, prairie des festivals. Préfixe so. Utilise les outils ux de props-ecouter.js. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART = window.ART || {};
  const INK = PX.INK, N = PX.NEON;
  const MT = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stone, SW = RAMPS.stoneW, BR = RAMPS.brick, RU = RAMPS.rust;
  const R5 = h => PX.rampFrom(h, 6);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const box = (b, x, y, w, hf, dt, ramp, o) => ART.box(b, x, y, w, hf, dt, ramp, o);
  function fin(b, g, ax, ay, extra) {
    b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' });
    return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {});
  }
  function cyl(b, cx, y0, y1, rx, ramp, ry) {
    ry = ry || Math.max(1.5, rx * 0.4);
    b.ellipse(cx, y1, rx, ry, (x, y, dx) => rampPick(ramp, clamp(0.42 - dx * 0.25), x, y));
    for (let y = y0; y <= y1; y++) for (let x = Math.round(cx - rx); x < Math.round(cx + rx); x++) { const t = (x + 0.5 - (cx - rx)) / (2 * rx); b.set(x, y, rampPick(ramp, clamp(0.72 - t * 0.5), x, y)); }
    b.ellipse(cx, y0, rx, ry, (x, y, dx, dy) => rampPick(ramp, clamp(0.85 - dx * 0.15 - dy * 0.1), x, y));
  }
  function neonText(b, g, s, x, y, col) { PX.text(b, s, x, y, hex(col)); if (g) PX.text(g, s, x, y, hex(col)); }

  /* tour de l'horloge de la gare, aiguilles bloquées sur minuit */
  ART.soClockTower = function () {
    return PX.cached('soClock', () => {
      const W = 60, H = 168; const b = PX.buf(W, H), g = PX.buf(W, H);
      for (let y = 40; y < 160; y++) for (let x = 10; x < 50; x++) { const row = (y - 40) >> 3, joint = ((y - 40) & 7) === 7 || ((x + (row & 1) * 6) % 12) === 0; b.set(x, y, joint ? RAMPS.brick[1] : rampPick(BR, clamp(0.62 - (x - 10) / 40 * 0.4 + (hash2(x >> 2, y >> 2, 3) - 0.5) * 0.1), x, y)); }
      for (const y of [74, 120]) { b.rect(8, y, 44, 4, SW[5]); b.hline(8, 51, y + 3, SW[2]); }
      for (const y of [86, 130]) { b.rect(24, y, 12, 20, SW[2]); b.rect(25, y + 1, 10, 18, hex('#ffcf7a')); g.rect(25, y + 1, 10, 18, hex('#ffcf7a')); b.vline(30, y + 1, y + 18, SW[2]); b.ellipse(30, y, 6, 4, SW[2]); }
      b.rect(6, 156, 48, 8, SW[3]); b.hline(6, 53, 156, SW[6]);
      // cadran
      b.rect(6, 36, 48, 40, SW[5]); b.hline(6, 53, 36, SW[7]); b.vline(53, 36, 75, SW[2]);
      b.ellipse(30, 56, 18, 18, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.88 ? hex('#c8a040') : rampPick(R5('#f3ead6'), clamp(0.85 - dx * 0.1 - dy * 0.15), x, y); });
      g.ellipse(30, 56, 16, 16, hex('#fff0c0'));
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.set(Math.round(30 + Math.sin(a) * 13), Math.round(56 - Math.cos(a) * 13), INK); if (k % 3 === 0) b.set(Math.round(30 + Math.sin(a) * 12), Math.round(56 - Math.cos(a) * 12), INK); }
      b.vline(30, 44, 56, INK); b.vline(31, 47, 56, INK); b.rect(29, 55, 3, 3, hex('#c03a3a'));
      PX.text3(b, 'XII', 25, 45, hex('#7a5a3a'));
      // toit pointu et girouette
      b.poly([[2, 36], [58, 36], [30, 4]], (x, y) => rampPick(RAMPS.roofB, clamp(0.75 - (x - 2) / 56 * 0.5 + ((y >> 2) & 1) * 0.04), x, y));
      b.hline(2, 57, 36, RAMPS.roofB[1]); b.vline(30, 0, 6, MT[5]); b.hline(27, 33, 2, MT[6]);
      return fin(b, g, 30, 163);
    });
  };
  ART.soLockers = function () {
    return PX.cached('soLock', () => {
      const b = PX.buf(52, 46); const C = R5('#4f7a8a');
      box(b, 1, 2, 50, 38, 4, C);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = 4 + c * 12, y = 8 + r * 11; b.rect(x, y, 10, 9, C[2]); b.rect(x + 1, y + 1, 8, 7, C[4]); b.set(x + 7, y + 4, MT[7]); PX.text3(b, String(r * 4 + c + 1), x + 2, y + 2, C[1]); if ((r + c) % 3 === 1) { b.rect(x + 1, y + 1, 8, 7, hex('#1a1426')); b.rect(x + 2, y + 3, 6, 5, hex('#c0405a')); } }
      return fin(b, null, 26, 43);
    });
  };
  ART.soFootprints = function () {
    return PX.cached('soFoot', () => {
      const b = PX.buf(44, 20);
      b.ellipse(22, 11, 21, 8, hex('#3a3448')); b.ellipse(22, 10, 20, 7, hex('#4a4058'));
      const steps = [[8, 12], [13, 7], [19, 13], [25, 8], [30, 13], [36, 8]];
      steps.forEach(([x, y], k) => { b.ellipse(x, y, 2, 1.5, hex(k % 2 ? '#ffd84f' : '#52f2ff')); b.set(x + 2, y - 1, hex(k % 2 ? '#ffd84f' : '#52f2ff')); });
      return fin(b, null, 22, 18);
    });
  };
  ART.soMetro = function () {
    return PX.cached('soMetro', () => {
      const W = 64, H = 60; const b = PX.buf(W, H), g = PX.buf(W, H);
      // garde-corps et trémie
      b.rect(4, 34, 56, 20, hex('#1a1622'));
      for (let k = 0; k < 6; k++) b.rect(8 + k * 3, 36 + k * 3, 48 - k * 6, 2, SW[4 - (k >> 1)]);
      for (const x of [3, 58]) { b.rect(x, 30, 3, 26, hex('#3f6a4a')); }
      b.rect(3, 30, 58, 3, hex('#3f6a4a')); b.hline(3, 60, 30, hex('#6a9a6a'));
      for (let x = 6; x < 58; x += 4) b.vline(x, 33, 36, hex('#3f6a4a'));
      // portique art nouveau et enseigne
      for (const x of [6, 57]) { b.rect(x - 1, 4, 3, 28, hex('#3f6a4a')); b.ellipse(x, 4, 3, 3, hex('#ff8f3a')); g.ellipse(x, 4, 3, 3, hex('#ffb84f')); }
      b.rect(12, 10, 40, 11, hex('#efe2a0')); b.rect(12, 10, 40, 1, hex('#3f6a4a')); b.rect(12, 20, 40, 1, hex('#3f6a4a')); g.rect(13, 11, 38, 9, hex('#ffe6a0'));
      PX.text(b, 'MÉTRO', 18, 12, hex('#2a3a2a'));
      b.line(6, 6, 20, 10, hex('#3f6a4a')); b.line(57, 6, 44, 10, hex('#3f6a4a'));
      return fin(b, g, 32, 56);
    });
  };
  /* façade de club : grande porte capitonnée, marquise lumineuse, cordon de velours */
  ART.soClubFacade = function (o) {
    return PX.cached('soClub:' + JSON.stringify(o), () => {
      const spr = ART.building(o);
      const b = PX.buf(spr.w, spr.h), g = PX.buf(spr.w, spr.h);
      const base = spr.base - 5, dw = 36, dh = 44, dx = Math.round(spr.doorX - dw / 2), dy = base - dh;
      b.rect(dx - 4, dy - 4, dw + 8, dh + 4, hex('#1a1426'));
      for (let j = 0; j < dh; j++) for (let i = 0; i < dw; i++) b.set(dx + i, dy + j, rampPick(R5('#5a1a2a'), clamp(0.5 - Math.hypot((i % 6) - 3, (j % 6) - 3) * 0.06 + (i < 2 ? 0.1 : 0)), dx + i, dy + j));
      b.vline(dx + dw / 2, dy, base - 1, hex('#2a0a14'));
      for (let j = 0; j < dh; j += 6) for (let i = 0; i < dw; i += 6) b.set(dx + i + 3, dy + j + 3, hex('#e0b050'));
      // marquise
      const my = dy - 14; b.rect(dx - 14, my, dw + 28, 8, hex('#2c2c3a'));
      for (let i = 0; i < dw + 28; i += 3) { const c = [N.pink, N.yellow, N.cyan][(i / 3) % 3 | 0]; b.set(dx - 14 + i, my + 7, c); g.set(dx - 14 + i, my + 7, c); b.set(dx - 14 + i, my, c); g.set(dx - 14 + i, my, c); }
      if (o.marquee) { const tw = PX.textWidth(o.marquee); neonText(b, g, o.marquee, Math.round(spr.doorX - tw / 2), my + 1, o.marqueeColor || '#ff4fa0'); }
      const cv = document.createElement('canvas'); cv.width = spr.w; cv.height = spr.h; const c = cv.getContext('2d'); c.drawImage(spr.cv, 0, 0); c.drawImage(b.canvas(), 0, 0);
      const gv = document.createElement('canvas'); gv.width = spr.w; gv.height = spr.h; const gc = gv.getContext('2d'); if (spr.glow) gc.drawImage(spr.glow, 0, 0); gc.drawImage(g.canvas(), 0, 0);
      return { cv, glow: gv };
    });
  };
  ART.soVelvetRope = function (len = 48) {
    return PX.cached('soRope:' + len, () => {
      const b = PX.buf(len + 8, 26); const G2 = R5('#d8b040');
      const posts = [4, len + 3];
      for (let x = posts[0]; x < posts[1]; x++) { const t = (x - posts[0]) / (posts[1] - posts[0]); const y = 8 + Math.round(Math.sin(t * Math.PI) * 6); b.set(x, y, hex('#a8202a')); b.set(x, y + 1, hex('#6a1020')); }
      for (const x of posts) { b.rect(x - 1, 6, 3, 16, G2[3]); b.vline(x - 1, 6, 21, G2[5]); b.ellipse(x, 5, 2.5, 2, G2[4]); b.ellipse(x, 22, 4, 1.6, G2[2]); }
      return fin(b, null, Math.round((len + 8) / 2), 23);
    });
  };
  ART.soWindRose = function () {
    return PX.cached('soRose', () => {
      const b = PX.buf(30, 46);
      box(b, 7, 18, 16, 22, 3, SW);
      b.ellipse(15, 12, 12, 7, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.86 ? hex('#c8a040') : hex('#efe7d6'));
      b.poly([[15, 5], [17, 12], [15, 19], [13, 12]], hex('#c03a3a')); b.poly([[3, 12], [15, 10], [27, 12], [15, 14]], hex('#2f4f6f'));
      b.set(15, 4, INK); PX.text3(b, 'N', 13, 0, hex('#c03a3a'));
      return fin(b, null, 15, 42);
    });
  };
  ART.soNeonSign = function (txt = 'OPEN', col = '#ff4fa0') {
    return PX.cached('soNeon:' + txt + col, () => {
      const tw = PX.textWidth(txt), W = tw + 16, H = 40; const b = PX.buf(W, H), g = PX.buf(W, H);
      for (const x of [5, W - 6]) { b.rect(x, 14, 2, 24, MT[3]); b.vline(x, 14, 37, MT[5]); }
      b.rect(2, 2, W - 4, 14, hex('#1a1426')); b.rect(3, 3, W - 6, 12, hex('#241c30'));
      neonText(b, g, txt, 8, 5, col); for (let i = 4; i < W - 4; i += 2) { b.set(i, 3, hex(col)); g.set(i, 3, hex(col)); }
      return fin(b, g, Math.round(W / 2), 37);
    });
  };
  /* théâtre transformé en club : rideau de scène rouge dans un portique */
  ART.soTheatre = function () {
    return PX.cached('soTheatre', () => {
      const W = 112, H = 104; const b = PX.buf(W, H), g = PX.buf(W, H);
      for (let y = 20; y < 98; y++) for (let x = 4; x < 108; x++) b.set(x, y, rampPick(RAMPS.plaster, clamp(0.75 - (x - 4) / 104 * 0.35 + (hash2(x >> 2, y >> 2, 6) - 0.5) * 0.06), x, y));
      b.poly([[0, 22], [112, 22], [56, 2]], (x, y) => rampPick(RAMPS.plaster, clamp(0.85 - (y - 2) * 0.01), x, y)); b.ellipse(56, 15, 8, 5, hex('#c8a040'));
      for (const x of [12, 30, 82, 100]) { b.rect(x - 3, 24, 6, 70, RAMPS.plaster[6]); b.vline(x + 2, 24, 93, RAMPS.plaster[3]); b.rect(x - 4, 22, 8, 3, RAMPS.plaster[7]); }
      // rideau
      b.rect(36, 30, 40, 64, hex('#2a0a14'));
      for (let y = 30; y < 94; y++) for (let x = 36; x < 76; x++) { const fold = Math.sin((x - 36) / 2.6); const open = Math.abs(x - 56) < 6 - (94 - y) * 0.06; if (open) continue; b.set(x, y, rampPick(R5('#b8202a'), clamp(0.5 + fold * 0.25 - (y > 88 ? 0.1 : 0)), x, y)); }
      for (let x = 36; x < 76; x++) b.set(x, 31 + Math.round(Math.abs(Math.sin((x - 36) / 5)) * 3), hex('#e0b050'));
      g.rect(50, 60, 12, 34, hex('#ffb86a'));
      b.rect(30, 24, 52, 5, hex('#2c2c3a')); neonText(b, g, 'THÉÂTRE', 36, 23, '#ffd84f');
      b.rect(0, 96, W, 6, SW[3]); b.hline(0, W - 1, 96, SW[6]);
      return fin(b, g, 56, 100);
    });
  };
  ART.soEarplugStand = function () {
    return PX.cached('soPlugs', () => {
      const b = PX.buf(34, 44), g = PX.buf(34, 44);
      b.rect(15, 26, 4, 15, MT[3]); b.rect(9, 40, 16, 2, MT[2]);
      box(b, 3, 6, 28, 18, 4, R5('#f3ead6'));
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const x = 6 + c * 5, y = 12 + r * 5; b.rect(x, y, 4, 3, hex(['#ffd84f', '#ff8f3a', '#52f2ff', '#7cc46a'][(r + c) % 4])); b.set(x, y, hex('#ffffff')); }
      b.rect(1, 1, 32, 6, hex('#3f7a55')); PX.text3(b, 'BOUCHONS', 2, 2, hex('#f3ead6'));
      return fin(b, g, 17, 41);
    });
  };
  ART.soSoundMeter = function () {
    return PX.cached('soMeter', () => {
      const fr = [0, 1, 2, 3].map(f => {
        const b = PX.buf(36, 66), g = PX.buf(36, 66);
        b.rect(16, 44, 4, 18, MT[3]); b.rect(10, 61, 16, 3, MT[2]);
        b.rect(4, 2, 28, 44, hex('#2c2c3a')); b.rect(4, 2, 28, 2, MT[5]);
        const lv = [6, 8, 7, 9][f];
        for (let k = 0; k < 10; k++) { const c = k < 5 ? '#7cc46a' : k < 8 ? '#ffd84f' : '#ff4a4a'; const on = k < lv; b.rect(9, 40 - k * 3.6, 18, 2, on ? hex(c) : hex('#3a3448')); if (on) g.rect(9, 40 - k * 3.6, 18, 2, hex(c)); }
        PX.text3(b, 'DB', 14, 4, hex('#f3ead6'));
        for (const [k, t] of [[0, '80'], [4, '95'], [8, '105']]) PX.text3(b, t, 27 - t.length * 4 + 4, 37 - k * 3.6, hex('#8a8f9a'));
        return fin(b, g, 18, 63);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: 36, h: 66, ax: 18, ay: 63 };
    });
  };
  /* stand de prévention aux lanternes (repère du Refuge) */
  ART.soLanternStand = function () {
    return PX.cached('soLantern', () => {
      const W = 100, H = 84; const b = PX.buf(W, H), g = PX.buf(W, H);
      // tente-auvent
      const C = R5('#3f7a8a');
      b.poly([[6, 30], [94, 30], [86, 12], [14, 12]], (x, y) => ((x >> 3) & 1) ? C[4] : hex('#efe7d6'));
      for (let x = 6; x < 94; x += 8) b.poly([[x, 30], [x + 8, 30], [x + 4, 35]], ((x >> 3) & 1) ? C[3] : hex('#d8d0c0'));
      for (const x of [10, 89]) { b.rect(x, 30, 3, 46, MT[4]); }
      // comptoir
      box(b, 14, 52, 72, 18, 6, R5('#e8e0d0'));
      b.rect(19, 59, 62, 9, C[3]); PX.text(b, 'PRÉVENTION', 21, 60, hex('#f3ead6'));
      for (let k = 0; k < 5; k++) { const x = 20 + k * 14; b.rect(x, 48, 6, 4, hex(['#ffd84f', '#52f2ff', '#ff8f3a', '#7cc46a', '#ff8fb0'][k])); }
      // lanternes en papier
      for (let k = 0; k < 6; k++) {
        const x = 14 + k * 14, y = 36 + (k % 2) * 3; const col = ['#ff8f3a', '#ffd84f', '#ff4f6a', '#ffd84f', '#ff8f3a', '#ffcf7a'][k];
        b.vline(x, 30, y - 5, INK); PX.shadeBlob(b, x, y, 5, 5, R5(col), { bias: 0.15 }); for (let j = -3; j <= 3; j += 2) b.hline(x - 4, x + 4, y + j, R5(col)[2]);
        b.rect(x - 2, y - 6, 5, 2, MT[2]); b.rect(x - 2, y + 5, 5, 1, MT[2]); g.ellipse(x, y, 5, 5, hex(col));
      }
      return fin(b, g, 50, 78);
    });
  };
  ART.soWaterFountain = function () {
    return PX.cached('soWater', () => {
      const fr = [0, 1].map(f => {
        const b = PX.buf(26, 44);
        cyl(b, 13, 14, 40, 8, R5('#4f7fa0'), 3);
        b.ellipse(13, 13, 9, 3.5, MT[6]); b.ellipse(13, 13, 6, 2.2, hex('#3a78a0'));
        for (let k = 0; k < 5; k++) b.set(13 + (k - 2) * (f ? 1 : 0.6), 8 - Math.abs(k - 2) - f, hex('#bfe8ff'));
        b.rect(10, 22, 7, 7, hex('#f3ead6')); b.rect(12, 23, 3, 5, hex('#4f7fe0')); b.rect(11, 25, 5, 1, hex('#4f7fe0'));
        return fin(b, null, 13, 41).cv;
      });
      return { frames: fr, w: 26, h: 44, ax: 13, ay: 41 };
    });
  };
  ART.soPaintedTruck = function (seed = 1) {
    return PX.cached('soTruck:' + seed, () => {
      const W = 112, H = 60; const b = PX.buf(W, H); const r = PX.rng(seed);
      const base = R5(r.pick(['#5a3a8a', '#2f6a5a', '#8a3a3a', '#3a4a7a']));
      box(b, 2, 6, 74, 36, 6, base);
      // peintures : spirales, damiers, lettres
      for (let k = 0; k < 5; k++) { const cx = 10 + k * 14, cy = 24 + (k % 2) * 6, c = hex(['#ffd84f', '#ff4fa0', '#52f2ff', '#7cc46a', '#ff8f3a'][(k + seed) % 5]); for (let a = 0; a < 12; a += 0.25) b.set(cx + Math.cos(a) * a * 0.6, cy + Math.sin(a) * a * 0.5, c); }
      for (let i = 0; i < 70; i += 4) b.rect(4 + i, 40, 2, 2, (i >> 2) & 1 ? hex('#f3ead6') : INK);
      PX.text(b, ['TEKNO', 'SOUND', 'TRIBE', 'BASS'][seed % 4], 14, 10, hex('#f3ead6'));
      // cabine
      const cab = R5('#c8c0b0'); box(b, 76, 16, 32, 26, 6, cab); b.rect(82, 22, 22, 10, hex('#3a5a7a')); b.line(84, 30, 92, 23, hex('#9cc0d0')); b.rect(106, 34, 3, 4, hex('#ffe7a8'));
      for (const x of [16, 62, 92]) b.ellipse(x, 48, 7, 7, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.4 ? MT[5] : hex('#16141c'));
      return fin(b, null, 56, 55);
    });
  };
  /* vieux ferry rouillé à quai (posé sur l'eau) */
  ART.soFerry = function () {
    return PX.cached('soFerry', () => {
      const W = 176, H = 92; const b = PX.buf(W, H), g = PX.buf(W, H);
      b.ellipse(88, 80, 86, 8, hex('#13304b'));
      // coque
      b.poly([[4, 50], [172, 50], [160, 80], [16, 80]], (x, y) => rampPick(RU, clamp(0.55 - (y - 50) / 30 * 0.35 + (hash2(x >> 2, y >> 2, 3) - 0.5) * 0.2), x, y));
      b.hline(4, 171, 50, RU[6]); b.hline(8, 168, 62, hex('#e8e0d0')); b.hline(8, 168, 63, hex('#c8c0b0'));
      for (let x = 20; x < 160; x += 18) b.ellipse(x, 56, 2.5, 2.5, (xx, yy, dx, dy) => Math.hypot(dx, dy) > 0.6 ? MT[5] : hex('#2a3a4a'));
      // superstructure
      box(b, 40, 26, 90, 20, 6, R5('#e8e0d0'));
      for (let x = 46; x < 126; x += 10) { b.rect(x, 36, 6, 5, hex('#3a5a7a')); if (x % 20 === 6) { b.rect(x, 36, 6, 5, hex('#ffcf7a')); g.rect(x, 36, 6, 5, hex('#ffcf7a')); } }
      box(b, 70, 10, 34, 14, 4, R5('#e8e0d0')); b.rect(74, 16, 26, 5, hex('#3a5a7a'));
      // cheminée
      b.rect(108, 2, 12, 24, hex('#c8303a')); b.rect(108, 2, 12, 4, INK); b.rect(108, 10, 12, 3, hex('#f3ead6'));
      PX.text(b, 'DOVER', 132, 66, hex('#f3ead6'));
      for (let k = 0; k < 30; k++) b.set(10 + hash2(k, 1, 4) * 150, 52 + hash2(k, 2, 4) * 26, RU[2]);
      return fin(b, g, 88, 80);
    });
  };
  ART.soBarrier = function () {
    return PX.cached('soBarrier', () => {
      const b = PX.buf(72, 34);
      for (const x of [4, 66]) { b.rect(x - 2, 4, 5, 28, MT[3]); b.vline(x - 2, 4, 31, MT[5]); b.ellipse(x, 4, 3, 2, MT[6]); }
      // battant gauche fermé, droit entrouvert
      for (let k = 0; k < 2; k++) { const y = 8 + k * 12; b.hline(6, 32, y, MT[6]); b.hline(6, 32, y + 1, MT[3]); }
      for (let x = 8; x < 32; x += 4) b.vline(x, 8, 21, MT[4]);
      b.poly([[64, 8], [44, 14], [44, 27], [64, 22]], (x, y) => (((x + y) >> 1) % 4 === 0) ? MT[6] : 0);
      b.line(64, 8, 44, 14, MT[6]); b.line(64, 22, 44, 27, MT[6]); b.vline(44, 14, 27, MT[5]);
      b.rect(14, 12, 12, 6, hex('#ffd84f')); for (let i = 0; i < 12; i += 4) b.rect(14 + i, 12, 2, 6, INK);
      return fin(b, null, 36, 32);
    });
  };
  ART.soTrashBags = function () {
    return PX.cached('soBags', () => {
      const b = PX.buf(64, 26);
      for (let k = 0; k < 5; k++) { const x = 8 + k * 12, y = 15 + (k % 2); PX.shadeBlob(b, x, y, 7, 8, R5(k % 2 ? '#2c2c3a' : '#3a3a48'), { bias: 0.1 }); b.rect(x - 1, y - 9, 3, 3, R5('#2c2c3a')[1]); b.set(x - 2, y - 10, hex('#ffd84f')); b.set(x + 2, y - 10, hex('#ffd84f')); b.set(x - 3, y - 3, hex('#ffffff')); }
      return fin(b, null, 32, 24);
    });
  };
  /* hangar ouvert : voûte métallique et mur d'enceintes */
  ART.soHangar = function () {
    return PX.cached('soHangar', () => {
      const W = 224, H = 140;
      const fr = [0, 1].map(f => {
        const b = PX.buf(W, H), g = PX.buf(W, H);
        // intérieur sombre
        b.rect(8, 40, 208, 94, hex('#16121e'));
        for (let y = 112; y < 134; y++) b.hline(8, 215, y, PX.mix(hex('#2a2230'), hex('#3a3040'), (y - 112) / 22));
        // mur d'enceintes
        for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
          const x = 30 + c * 21, y = 50 + r * 16; b.rect(x, y, 20, 15, hex('#22202a')); b.rect(x, y, 20, 1, MT[4]);
          b.ellipse(x + 10, y + 8, 5.5 + (f && (r + c) % 2 ? 0.7 : 0), 5.5 + (f && (r + c) % 2 ? 0.7 : 0), (xx, yy, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.3 ? MT[4] : (Math.round(d * 4) & 1 ? hex('#2e2c38') : hex('#191621')); });
          if ((r * 8 + c + f) % 5 === 0) { b.set(x + 17, y + 3, N.green); g.set(x + 17, y + 3, N.green); }
        }
        // table de mix sur caisses
        box(b, 94, 112, 36, 8, 5, R5('#3a3448')); for (let k = 0; k < 4; k++) { const c = [N.pink, N.cyan, N.yellow, N.green][(k + f) % 4]; b.set(100 + k * 7, 114, c); g.set(100 + k * 7, 114, c); }
        // voûte en tôle
        for (let x = 0; x < W; x++) { const t = (x - W / 2) / (W / 2); const top = Math.round(40 - Math.sqrt(Math.max(0, 1 - t * t)) * 34); for (let y = top; y < 44; y++) b.set(x, y, rampPick(MT, clamp(0.62 - t * 0.3 + ((x >> 2) & 1) * 0.06 - (y - top) * 0.004 + (hash2(x >> 3, y >> 3, 7) < 0.15 ? -0.2 : 0)), x, y)); }
        for (let x = 0; x < W; x += 6) for (let y = 0; y < 44; y++) if (b.get(x, y)) b.set(x, y, MT[2]);
        b.hline(0, W - 1, 44, MT[1]); b.hline(0, W - 1, 45, RU[2]);
        // piliers et bords de façade
        for (const x of [0, W - 8]) { b.rect(x, 44, 8, 92, RU[3]); b.vline(x, 44, 135, RU[5]); for (let y = 50; y < 134; y += 10) b.line(x, y, x + 7, y + 8, RU[2]); }
        neonText(b, g, 'SOUND SYSTEM', 76, 30, f ? '#ff4fa0' : '#52f2ff');
        for (let k = 0; k < 6; k++) { const x = 20 + k * 36; const c = [N.pink, N.cyan, N.violet][k % 3]; b.set(x, 46, c); g.ellipse(x, 48, 3, 3, c); }
        return fin(b, g, W / 2, 136);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: W, h: H, ax: W / 2, ay: 136 };
    });
  };
  ART.soScale = function () {
    return PX.cached('soScale', () => {
      const b = PX.buf(44, 46); const G2 = R5('#c8a040');
      b.rect(20, 10, 4, 30, G2[3]); b.vline(20, 10, 39, G2[5]); b.ellipse(22, 41, 10, 3, G2[2]); b.ellipse(22, 9, 3, 3, G2[4]);
      b.line(4, 12, 40, 8, G2[4]); b.line(4, 13, 40, 9, G2[2]);
      for (const [x, y] of [[5, 12], [39, 8]]) { b.line(x, y, x - 4, y + 12, MT[5]); b.line(x, y, x + 4, y + 12, MT[5]); b.ellipse(x, y + 13, 7, 2.5, G2[4]); }
      b.rect(-1 + 4, 20, 6, 4, hex('#ff4fa0')); b.rect(36, 16, 6, 4, hex('#52f2ff'));
      return fin(b, null, 22, 43);
    });
  };
  ART.soTentFlag = function (col = '#3fa7a0', flag = '#ffd84f') {
    return PX.cached('soTentF:' + col + flag, () => {
      const t = ART.tent(col);
      const W = t.w, H = t.h + 22; const b = PX.buf(W, H);
      const top = 22; const cx = Math.round(W / 2);
      b.vline(cx, 2, top + 6, MT[5]); b.poly([[cx + 1, 2], [cx + 13, 6], [cx + 1, 10]], hex(flag)); b.set(cx + 4, 5, hex('#ffffff'));
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
      c.drawImage(b.canvas(), 0, 0); c.drawImage(t.cv, 0, top);
      return { cv, w: W, h: H, ax: t.ax, ay: t.ay + top };
    });
  };
  ART.soWeatherVane = function () {
    return PX.cached('soVane', () => {
      const fr = [0, 1, 2].map(f => {
        const b = PX.buf(34, 64);
        b.rect(15, 20, 3, 40, MT[3]); b.vline(15, 20, 59, MT[5]); b.ellipse(16, 60, 7, 2, MT[2]);
        b.hline(6, 26, 26, MT[4]); b.vline(16, 16, 36, MT[4]); PX.text3(b, 'N', 14, 10, hex('#c8a040')); PX.text3(b, 'S', 14, 37, hex('#c8a040')); PX.text3(b, 'O', 2, 24, hex('#c8a040')); PX.text3(b, 'E', 28, 24, hex('#c8a040'));
        const a = [-0.3, 0, 0.3][f]; const dx = Math.cos(a) * 11, dy = Math.sin(a) * 4;
        b.line(16 - dx, 20 - dy, 16 + dx, 20 + dy, hex('#2c2c3a')); b.poly([[16 + dx, 20 + dy - 3], [16 + dx + 5, 20 + dy], [16 + dx, 20 + dy + 3]], hex('#2c2c3a'));
        b.poly([[16 - dx, 20 - dy], [16 - dx - 4, 20 - dy - 5], [16 - dx - 1, 20 - dy]], hex('#c8a040'));
        b.ellipse(26, 6, 4, 4, hex('#ffd84f')); for (let k = 0; k < 3; k++) b.ellipse(6 + k * 3, 8, 3, 2, hex('#e8eef2'));
        return fin(b, null, 16, 61).cv;
      });
      return { frames: fr, w: 34, h: 64, ax: 16, ay: 61 };
    });
  };
  ART.soMiniFloat = function () {
    return PX.cached('soFloat', () => {
      const b = PX.buf(40, 34);
      box(b, 4, 18, 32, 6, 5, R5('#ff8fb0'));
      for (const x of [9, 31]) b.ellipse(x, 29, 3, 3, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.4 ? MT[6] : hex('#2c2c3a'));
      b.rect(16, 8, 8, 10, hex('#52f2ff')); b.ellipse(20, 7, 5, 3, hex('#ffd84f'));
      for (let i = 4; i < 36; i += 3) b.set(i, 17 - (i % 2), hex(['#ffd84f', '#7cc46a', '#a66bff'][i % 3]));
      b.vline(6, 4, 18, MT[5]); b.poly([[7, 4], [14, 6], [7, 9]], hex('#e25a5a'));
      b.vline(34, 6, 18, MT[5]); b.poly([[33, 6], [27, 8], [33, 11]], hex('#7cc46a'));
      return fin(b, null, 20, 31);
    });
  };
  /* grande scène sous chapiteau */
  ART.soBigTop = function () {
    return PX.cached('soBigTop', () => {
      const W = 240, H = 176;
      const fr = [0, 1].map(f => {
        const b = PX.buf(W, H), g = PX.buf(W, H); const cx = W / 2;
        // mât et toile rayée
        b.rect(cx - 2, 0, 4, 20, MT[4]); b.poly([[cx + 2, 2], [cx + 22, 7], [cx + 2, 12]], hex('#ffd84f'));
        b.poly([[cx, 12], [W - 4, 92], [4, 92]], (x, y) => { const t = (x - cx) / Math.max(1, (y - 12)); const stripe = Math.floor((t + 3) * 3.4) & 1; const v = 0.7 - (x - 4) / (W - 8) * 0.4 + (y - 12) * 0.002; return rampPick(R5(stripe ? '#c8303a' : '#efe7d6'), clamp(v), x, y); });
        for (let x = 4; x < W - 4; x += 12) b.poly([[x, 92], [x + 12, 92], [x + 6, 100]], ((x / 12) & 1) ? hex('#c8303a') : hex('#efe7d6'));
        b.hline(4, W - 5, 92, hex('#7a1a2a'));
        // ouverture de scène
        b.rect(40, 100, 160, 64, hex('#1a1426'));
        for (let y = 100; y < 164; y++) for (let x = 40; x < 200; x++) if (hash2(x, y, 4) < 0.02) b.set(x, y, hex('#2a2440'));
        // rampe lumineuse
        for (let x = 46; x < 196; x += 10) { const c = [N.pink, N.cyan, N.yellow, N.violet][((x / 10 | 0) + f) % 4]; b.rect(x, 104, 4, 3, c); g.ellipse(x + 2, 106, 6, 4, c); }
        // enceintes et plateau
        for (const x of [44, 180]) { box(b, x, 118, 16, 32, 4, R5('#2c2c3a')); b.ellipse(x + 8, 128, 5, 5, hex('#191621')); b.ellipse(x + 8, 142, 6, 6, hex('#191621')); }
        box(b, 36, 152, 168, 8, 8, WD); for (let x = 40; x < 200; x += 8) b.vline(x, 160, 167, WD[2]);
        box(b, 104, 136, 32, 8, 8, R5('#3a3448')); b.rect(110, 139, 8, 3, N.cyan); g.rect(110, 139, 8, 3, N.cyan);
        // piquets et haubans
        for (const [x0, x1] of [[4, -2], [W - 4, W + 2]]) b.line(x0, 92, x1, 170, hex('#c8bfa8'));
        for (const x of [24, 216]) { b.rect(x - 2, 92, 4, 76, WD[3]); }
        neonText(b, g, 'GRANDE SCÈNE', cx - 34, 80, '#ffd84f');
        return fin(b, g, cx, 168);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: W, h: H, ax: W / 2, ay: 168 };
    });
  };
  ART.soArch = function (txt = 'FESTIVAL') {
    return PX.cached('soArch:' + txt, () => {
      const W = 136, H = 84; const b = PX.buf(W, H), g = PX.buf(W, H);
      for (const x of [6, W - 14]) { b.rect(x, 16, 8, 64, WD[3]); b.vline(x, 16, 79, WD[5]); b.vline(x + 7, 16, 79, WD[1]); for (let y = 24; y < 78; y += 12) b.hline(x, x + 7, y, WD[2]); }
      b.rect(2, 8, W - 4, 16, WD[4]); b.hline(2, W - 3, 8, WD[6]); b.hline(2, W - 3, 23, WD[1]);
      const tw = PX.textWidth(txt); neonText(b, g, txt, Math.round(W / 2 - tw / 2), 12, '#ffd84f');
      for (let x = 4; x < W - 4; x += 6) { const c = [N.pink, N.cyan, N.yellow, N.orange][(x / 6 | 0) % 4]; const y = 26 + Math.round(Math.sin((x - 4) / (W - 8) * Math.PI) * 8); b.set(x, y, c); g.set(x, y, c); }
      for (let x = 10; x < W - 10; x += 8) b.poly([[x, 24], [x + 7, 24], [x + 3, 31]], hex(['#e25a5a', '#ffd84f', '#3fa7a0', '#a66bff'][(x / 8 | 0) % 4]));
      return fin(b, g, W / 2, 80);
    });
  };
  ART.soQueuePosts = function (len = 96) {
    return PX.cached('soQueue:' + len, () => {
      const b = PX.buf(len + 6, 20);
      for (let x = 3; x < len + 3; x++) b.set(x, 7 + Math.round(Math.sin((x - 3) / 24 * Math.PI) * 2), hex('#2c2c3a'));
      for (let x = 3; x <= len + 3; x += 24) { b.rect(x - 1, 5, 3, 12, MT[5]); b.ellipse(x, 17, 3, 1.4, MT[3]); }
      return fin(b, null, Math.round((len + 6) / 2), 18);
    });
  };
  ART.soTaxi = function () {
    return PX.cached('soTaxi', () => {
      const c = ART.car('#ffd84f', 3);
      const b = PX.buf(c.w, c.h); const tw = 18, x = Math.round(c.w / 2 - tw / 2);
      const cv = document.createElement('canvas'); cv.width = c.w; cv.height = c.h; const ctx = cv.getContext('2d'); ctx.drawImage(c.cv, 0, 0);
      b.rect(x, 2, tw, 5, hex('#2c2c3a')); PX.text3(b, 'TAXI', x + 1, 2, hex('#ffd84f'));
      const g = PX.buf(c.w, c.h); PX.text3(g, 'TAXI', x + 1, 2, hex('#ffd84f'));
      ctx.drawImage(b.canvas(), 0, 0);
      return { cv, glow: g.canvas(), w: c.w, h: c.h, ax: c.ax, ay: c.ay };
    });
  };

  ART.soFerris = function () {
    return PX.cached('soFerris', () => {
      const W = 132, H = 150;
      const fr = [0, 1, 2, 3].map(f => {
        const b = PX.buf(W, H), g = PX.buf(W, H); const cx = 66, cy = 62, Rr = 56;
        for (const [x0, x1] of [[cx, 30], [cx, 102]]) { b.line(x0, cy, x1, 144, MT[3]); b.line(x0 + 1, cy, x1 + 1, 144, MT[5]); }
        b.ellipse(cx, cy, Rr, Rr, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.96 ? MT[5] : d > 0.93 ? MT[3] : 0; });
        for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + f * Math.PI / 24; b.line(cx, cy, cx + Math.cos(a) * Rr, cy + Math.sin(a) * Rr, MT[4]); const c = [N.pink, N.yellow, N.cyan][k % 3]; const lx = cx + Math.cos(a + 0.13) * (Rr - 2), ly = cy + Math.sin(a + 0.13) * (Rr - 2); b.set(lx, ly, c); g.ellipse(lx, ly, 2, 2, c); }
        for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + f * Math.PI / 24; const x = cx + Math.cos(a) * Rr, y = cy + Math.sin(a) * Rr; const C = R5(['#e25a5a', '#3fa7a0', '#ffd84f', '#a66bff'][k % 4]); b.vline(x, y, y + 3, MT[2]); box(b, Math.round(x - 6), Math.round(y + 3), 12, 7, 3, C); }
        b.ellipse(cx, cy, 6, 6, MT[6]);
        box(b, cx - 24, 138, 48, 6, 4, R5('#3a3448'));
        return fin(b, g, cx, 146);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: W, h: H, ax: 66, ay: 146 };
    });
  };
  ART.soToilets = function (n = 3) {
    return PX.cached('soWC:' + n, () => {
      const W = n * 20 + 4, H = 50; const b = PX.buf(W, H);
      for (let k = 0; k < n; k++) { const x = 2 + k * 20; const C = R5(['#3f7a8a', '#4f8a5a', '#3f6a9a'][k % 3]); box(b, x, 4, 18, 38, 4, C); b.ellipse(x + 9, 5, 9, 3, C[4]); b.rect(x + 3, 14, 12, 26, C[2]); b.rect(x + 12, 26, 2, 3, MT[6]); b.ellipse(x + 9, 18, 2, 2, hex(k % 2 ? '#e25a5a' : '#7cc46a')); }
      return fin(b, null, Math.round(W / 2), 47);
    });
  };
  ART.soHayBale = function () {
    return PX.cached('soHay', () => {
      const b = PX.buf(30, 24); const Hc = R5('#d8b060');
      box(b, 1, 3, 28, 12, 6, Hc, { tex: (i, j) => (hash2(i, j, 5) - 0.5) * 0.25 });
      for (const x of [9, 20]) b.vline(x, 3, 20, hex('#8a5a32'));
      return fin(b, null, 15, 21);
    });
  };

  /* marquage au sol (décalque) */
  ART.soDash = function (w = 20, h = 3, col = '#e8e2d0') { return PX.cached('soDash:' + w + h + col, () => { const b = PX.buf(w, h); b.rect(0, 0, w, h, hex(col)); for (let i = 0; i < w; i += 3) b.set(i + (i % 2), (i % h), hex('#b8b0a0')); return b.canvas(); }); };
  ART.soTire = function () { return PX.cached('soTire', () => { const b = PX.buf(22, 14); for (let k = 0; k < 2; k++) b.ellipse(11, 9 - k * 4, 9, 3.5, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.45 ? 0 : hex(k ? '#2a2830' : '#22202a')); return fin(b, null, 11, 12); }); };
  ART.soWreck = function () {
    return PX.cached('soWreck', () => { const c = ART.car('#8a5a3a', 9); const b = PX.buf(c.w, c.h); const cv = document.createElement('canvas'); cv.width = c.w; cv.height = c.h; const ctx = cv.getContext('2d'); ctx.drawImage(c.cv, 0, 0);
      for (let k = 0; k < 60; k++) b.set(hash2(k, 1, 3) * c.w, c.h * 0.3 + hash2(k, 2, 3) * c.h * 0.6, RU[1 + (k % 4)]); ctx.drawImage(b.canvas(), 0, 0); return { cv, w: c.w, h: c.h, ax: c.ax, ay: c.ay }; });
  };
})();
