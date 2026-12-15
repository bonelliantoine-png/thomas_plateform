/* Accessoires des Collines des Archives (branche Culture) : musée du temps, studio des pionniers,
   boulevard French touch, quai des deux berceaux (Chicago, Detroit). Préfixe cu.
   Utilise les outils ux de props-ecouter.js. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART = window.ART || {};
  const INK = PX.INK, N = PX.NEON;
  const MT = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stone, SW = RAMPS.stoneW, BR = RAMPS.brick, RU = RAMPS.rust, PL = RAMPS.plaster;
  const R5 = h => PX.rampFrom(h, 6);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const box = (b, x, y, w, hf, dt, ramp, o) => ART.box(b, x, y, w, hf, dt, ramp, o);
  function fin(b, g, ax, ay, extra) {
    b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' });
    return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {});
  }
  function reel(b, cx, cy, r, f, col = '#8a6a4a') {
    b.ellipse(cx, cy, r, r, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d > 0.9) return MT[6]; if (d < 0.18) return MT[3]; if (d < 0.55) return hex(col); const a = Math.atan2(dy, dx) + f * 0.8; return (Math.floor(a / (Math.PI / 3)) & 1) ? MT[5] : MT[4]; });
  }

  /* segment de la frise chronologique géante (panneaux sur muret) */
  ART.cuTimeline = function (seg = 0) {
    return PX.cached('cuTime:' + seg, () => {
      const W = 160, H = 58; const b = PX.buf(W, H);
      box(b, 2, 40, 156, 10, 5, SW);
      const eras = [[['1920', '#c8a060'], ['1948', '#8a7a9a'], ['1958', '#7a9ab0']], [['1977', '#e25a5a'], ['1984', '#ffd84f'], ['1988', '#7cc46a']], [['1992', '#52a8ff'], ['1997', '#ff8fb0'], ['2010', '#a66bff']]][seg % 3];
      // bande de temps continue
      b.rect(2, 30, 156, 4, hex('#2c2c3a')); for (let x = 2; x < 158; x += 8) b.set(x, 31, hex('#f3ead6'));
      eras.forEach(([yr, col], k) => {
        const x = 8 + k * 50; const C = R5(col);
        b.rect(x + 20, 34, 3, 8, MT[3]);
        b.rect(x, 4, 44, 26, C[1]); b.rect(x + 1, 5, 42, 24, C[3]); b.hline(x, x + 43, 4, C[4]);
        PX.text(b, yr, x + 9, 7, hex('#f3ead6'));
        // pictogramme d'époque
        if (k === 0) { b.ellipse(x + 22, 22, 5, 4, C[5]); b.rect(x + 14, 20, 4, 6, C[1]); }
        if (k === 1) { b.rect(x + 12, 18, 20, 8, C[5]); for (let i = 0; i < 4; i++) b.rect(x + 14 + i * 4, 20, 2, 4, C[1]); }
        if (k === 2) { b.ellipse(x + 22, 22, 6, 5, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.3 ? C[5] : hex('#191621')); }
        b.ellipse(x + 21, 32, 2.5, 2.5, hex(col));
      });
      return fin(b, null, 80, 53);
    });
  };
  /* façade de musée : colonnes, fronton, bannière */
  ART.cuMuseumFacade = function (o) {
    return PX.cached('cuMus:' + JSON.stringify(o), () => {
      const spr = ART.building(o);
      const b = PX.buf(spr.w, spr.h);
      const base = spr.base - 5, top = spr.wallTop, X = spr.X, w = spr.w - 8;
      // colonnade
      const n = 6;
      for (let k = 0; k < n; k++) { const x = X + 10 + Math.round(k * (w - 30) / (n - 1)); if (Math.abs(x + 5 - (spr.doorX)) < 30) continue; for (let y = top + 18; y < base - 2; y++) for (let i = 0; i < 10; i++) b.set(x + i, y, rampPick(PL, clamp(0.88 - i * 0.06 + ((i % 3) === 0 ? -0.08 : 0)), x + i, y)); b.rect(x - 2, top + 14, 14, 4, PL[7]); b.rect(x - 2, base - 3, 14, 3, PL[6]); }
      // fronton
      b.poly([[X - 2, top + 15], [X + w + 2, top + 15], [X + w / 2, top - 10]], (x, y) => rampPick(PL, clamp(0.85 - (y - top + 10) * 0.008), x, y));
      b.hline(X - 2, X + w + 1, top + 15, PL[3]); b.hline(X - 2, X + w + 1, top + 13, PL[7]);
      b.ellipse(X + w / 2, top + 4, 7, 5, hex('#c8a040')); b.ellipse(X + w / 2, top + 4, 4, 3, hex('#efe2a0'));
      if (o.title) { const tw = PX.textWidth(o.title); b.rect(Math.round(X + w / 2 - tw / 2 - 4), top + 17, tw + 8, 10, PL[2]); PX.text(b, o.title, Math.round(X + w / 2 - tw / 2), top + 18, hex('#efe2a0')); }
      // marches
      for (let k = 0; k < 3; k++) b.rect(X + 4 - k * 2, base - 1 + k, w - 8 + k * 4, 1, SW[6 - k]);
      const cv = document.createElement('canvas'); cv.width = spr.w; cv.height = spr.h; const c = cv.getContext('2d'); c.drawImage(spr.cv, 0, 0); c.drawImage(b.canvas(), 0, 0);
      return { cv, glow: spr.glow };
    });
  };
  ART.cuVitrine = function (kind = 'theremin') {
    return PX.cached('cuVit:' + kind, () => {
      const W = 40, H = 48; const b = PX.buf(W, H), g = PX.buf(W, H);
      box(b, 2, 30, 36, 12, 4, WD); for (const x of [4, 34]) b.rect(x, 42, 2, 4, WD[2]);
      // objets
      if (kind === 'theremin') { box(b, 8, 22, 22, 6, 4, WD.slice(2)); b.vline(26, 6, 22, MT[6]); b.vline(27, 6, 22, MT[4]); b.ellipse(12, 20, 4, 2, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.6 ? MT[6] : 0); b.ellipse(16, 26, 2, 1, hex('#ffcf7a')); g.ellipse(16, 26, 2, 1, hex('#ffcf7a')); }
      else if (kind === 'sleeves') { for (let k = 0; k < 3; k++) { const x = 6 + k * 10; b.rect(x, 12 + (k % 2) * 2, 9, 12, hex(['#ffd84f', '#2c2c3a', '#e25a5a'][k])); b.ellipse(x + 4.5, 18 + (k % 2) * 2, 3, 3, hex(['#2c2c3a', '#c8c8d0', '#f3ead6'][k])); } }
      else if (kind === 'synth') { box(b, 6, 20, 28, 4, 6, R5('#c8b090')); for (let i = 0; i < 12; i++) b.rect(7 + i * 2, 25, 1, 3, i % 3 ? hex('#f3ead6') : INK); for (let k = 0; k < 5; k++) b.set(9 + k * 5, 22, hex('#c03a3a')); }
      // verre
      for (let y = 4; y < 30; y++) for (let x = 3; x < 37; x++) { if (!b.get(x, y)) b.set(x, y, PX.mix(hex('#bcd8e0'), hex('#8ab0c0'), (y - 4) / 30) | 0); }
      for (let y = 4; y < 30; y++) for (let x = 3; x < 37; x++) if (b.get(x, y) && (x + y) % 11 === 0) b.set(x, y, hex('#e8f4f8'));
      b.rect(2, 3, 36, 2, MT[5]); b.vline(2, 3, 30, MT[4]); b.vline(37, 3, 30, MT[3]);
      return fin(b, g, 20, 45);
    });
  };
  ART.cuBellJar = function () {
    return PX.cached('cuBell', () => {
      const W = 64, H = 44; const b = PX.buf(W, H), g = PX.buf(W, H);
      box(b, 2, 30, 60, 6, 4, WD);
      for (let k = 0; k < 3; k++) {
        const cx = 12 + k * 20;
        if (k === 0) { box(b, cx - 7, 22, 14, 5, 4, R5('#c8b090')); for (let i = 0; i < 6; i++) b.set(cx - 6 + i * 2, 24, hex(['#ff4a4a', '#ff8f3a', '#ffd84f'][i % 3])); }
        if (k === 1) { box(b, cx - 8, 22, 16, 4, 5, R5('#c8c8d0')); for (let i = 0; i < 4; i++) b.set(cx - 6 + i * 4, 24, hex('#2c2c3a')); b.rect(cx - 6, 27, 12, 1, hex('#ff8f3a')); }
        if (k === 2) { box(b, cx - 7, 22, 14, 4, 5, R5('#3a3448')); b.rect(cx - 5, 24, 10, 2, hex('#7cc46a')); g.rect(cx - 5, 24, 10, 2, hex('#7cc46a')); }
        b.ellipse(cx, 18, 9, 13, (x, y, dx, dy) => { if (y > 30 || b.get(x, y)) return undefined; return Math.hypot(dx, dy) > 0.86 ? hex('#a8c8d4') : (dx < -0.4 && dy < 0 ? hex('#e8f4f8') : hex('#c8e0e8')); });
        b.rect(cx - 1, 3, 3, 3, MT[6]);
      }
      return fin(b, g, 32, 40);
    });
  };
  ART.cuMidiPlug = function () {
    return PX.cached('cuMidi', () => {
      const W = 56, H = 52; const b = PX.buf(W, H);
      box(b, 10, 40, 36, 6, 4, SW);
      // câble en boucle
      for (let a = 0; a < Math.PI * 1.6; a += 0.02) { const x = 40 + Math.cos(a) * 10, y = 30 + Math.sin(a) * 8; b.rect(x - 1, y - 1, 3, 3, hex('#2c2c3a')); }
      // fiche DIN
      b.ellipse(22, 22, 15, 15, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.86 ? MT[3] : rampPick(MT, clamp(0.8 - dx * 0.3 - dy * 0.3), x, y); });
      b.ellipse(22, 22, 11, 11, hex('#22202a'));
      for (let k = 0; k < 5; k++) { const a = Math.PI + k * Math.PI / 4; b.ellipse(22 + Math.cos(a) * 6, 22 + Math.sin(a) * 6 + 2, 1.6, 1.6, hex('#e0b050')); }
      b.rect(20, 10, 4, 3, MT[6]);
      PX.text3(b, 'MIDI', 14, 42, hex('#2c2c3a'));
      return fin(b, null, 28, 49);
    });
  };
  ART.cuSequins = function () {
    return PX.cached('cuSeq', () => {
      const fr = [0, 1].map(f => {
        const b = PX.buf(28, 60), g = PX.buf(28, 60);
        b.ellipse(14, 54, 9, 2.5, WD[3]); b.vline(14, 40, 53, MT[4]);
        b.ellipse(14, 7, 4, 5, hex('#e8d8c8'));
        b.poly([[6, 14], [22, 14], [24, 30], [20, 42], [8, 42], [4, 30]], (x, y) => { const k = (x * 3 + y * 5 + f * 7) % 9; return k === 0 ? hex('#ffffff') : k < 3 ? hex('#e8c050') : rampPick(R5('#c89a30'), clamp(0.6 - (x - 4) * 0.02), x, y); });
        for (let k = 0; k < 6; k++) { const x = 6 + ((k * 7 + f * 3) % 16), y = 16 + ((k * 11) % 24); g.set(x, y, hex('#fff0b0')); }
        b.rect(5, 15, 2, 14, hex('#d8b040')); b.rect(21, 15, 2, 14, hex('#c89a30'));
        return fin(b, g, 14, 56);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: 28, h: 60, ax: 14, ay: 56 };
    });
  };
  /* magnétophone à bandes géant (repère du studio) */
  ART.cuTapeMachine = function () {
    return PX.cached('cuTape', () => {
      const W = 120, H = 128;
      const fr = [0, 1, 2, 3].map(f => {
        const b = PX.buf(W, H), g = PX.buf(W, H);
        box(b, 6, 18, 108, 98, 8, R5('#8a8a7a'));
        b.rect(10, 30, 100, 58, R5('#8a8a7a')[2]);
        reel(b, 34, 52, 21, f); reel(b, 86, 52, 21, -f);
        // tête de lecture et bande
        b.rect(50, 74, 20, 8, MT[6]); b.rect(55, 76, 10, 4, MT[3]);
        b.line(14, 52, 50, 78, hex('#5a3a2a')); b.line(106, 52, 70, 78, hex('#5a3a2a'));
        // vumètres, boutons
        for (const x of [20, 64]) { b.rect(x, 92, 34, 14, MT[2]); b.rect(x + 2, 94, 30, 10, hex('#efe2a0')); g.rect(x + 2, 94, 30, 10, hex('#ffd890')); const a = -2.2 + ((f + (x > 40 ? 1 : 0)) % 4) * 0.25; b.line(x + 17, 103, x + 17 + Math.cos(a) * 9, 103 + Math.sin(a) * 9, INK); }
        for (let k = 0; k < 4; k++) { b.rect(24 + k * 20, 108, 12, 5, k === 1 ? hex('#c03a3a') : MT[6]); }
        PX.text(b, 'MAGNÉTOPHONE', 22, 21, hex('#2c2c3a'));
        for (const x of [10, 104]) b.rect(x, 116, 6, 8, MT[2]);
        return fin(b, g, W / 2, 124);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: W, h: H, ax: W / 2, ay: 124 };
    });
  };
  ART.cuLocomotive = function () {
    return PX.cached('cuLoco', () => {
      const W = 112, H = 66; const b = PX.buf(W, H); const C = R5('#2c3a34');
      // rails
      b.rect(0, 60, W, 3, WD[2]); for (let x = 2; x < W; x += 8) b.rect(x, 59, 4, 5, WD[3]); b.hline(0, W - 1, 58, MT[6]);
      // chaudière
      for (let y = 24; y < 46; y++) for (let x = 20; x < 76; x++) b.set(x, y, rampPick(C, clamp(0.8 - (y - 24) / 22 * 0.6), x, y));
      for (const x of [34, 50, 64]) b.vline(x, 24, 45, hex('#c8a040'));
      b.ellipse(20, 35, 4, 11, C[4]); b.rect(26, 10, 9, 15, C[2]); b.rect(24, 8, 13, 3, C[1]);
      // cabine
      box(b, 74, 14, 28, 30, 4, C); b.rect(80, 22, 14, 10, hex('#3a5a6a'));
      b.rect(16, 44, 90, 6, hex('#5a1a1a'));
      for (const [x, r] of [[34, 9], [56, 9], [90, 6]]) b.ellipse(x, 52, r, r, (xx, yy, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.8 ? hex('#8a1a1a') : d < 0.2 ? MT[6] : (Math.abs(dx) < 0.12 || Math.abs(dy) < 0.12) ? hex('#8a1a1a') : 0; });
      b.line(34, 52, 56, 52, MT[6]);
      // micro sur pied
      b.vline(12, 22, 58, MT[5]); b.line(12, 22, 18, 18, MT[5]); b.ellipse(19, 17, 3, 4, (x, y) => ((x + y) & 1) ? MT[6] : MT[4]);
      return fin(b, null, 56, 63);
    });
  };
  ART.cuTwoDoors = function () {
    return PX.cached('cuDoors', () => {
      const W = 64, H = 58; const b = PX.buf(W, H), g = PX.buf(W, H);
      box(b, 1, 4, 62, 46, 4, SW);
      for (const [x, col, lab] of [[6, '#8a5a32', 'CONCRÈTE'], [36, '#3a5a7a', 'ÉLECTRO']]) {
        const C = R5(col); b.rect(x, 18, 22, 32, C[1]); b.rect(x + 2, 20, 18, 30, C[3]); b.hline(x + 2, x + 19, 20, C[5]); b.set(x + 16, 34, hex('#e0b050'));
        b.rect(x, 10, 22, 6, hex('#2c2c3a')); PX.text3(b, lab.slice(0, 5), x + 1, 11, hex('#f3ead6'));
        b.rect(x + 8, 7, 6, 2, hex('#c03a3a')); g.rect(x + 8, 7, 6, 2, hex('#ff4a4a'));
      }
      return fin(b, g, 32, 53);
    });
  };
  ART.cuHangingReels = function () {
    return PX.cached('cuReels', () => {
      const fr = [0, 1].map(f => {
        const W = 60, H = 60; const b = PX.buf(W, H);
        for (const x of [4, 55]) { b.rect(x, 2, 3, 56, WD[3]); b.vline(x, 2, 57, WD[5]); }
        b.rect(4, 2, 54, 3, WD[4]);
        for (let k = 0; k < 4; k++) { const x = 13 + k * 12, len = 10 + (k % 2) * 8; b.vline(x, 5, 5 + len, hex('#5a3a2a')); reel(b, x, 12 + len, 5, f + k, '#c8a070'); for (let y = 18 + len; y < 50; y++) b.set(x + Math.round(Math.sin(y / 3 + k + f) * 1.2), y, hex('#6a4a32')); }
        return fin(b, null, 30, 58).cv;
      });
      return { frames: fr, w: 60, h: 60, ax: 30, ay: 58 };
    });
  };
  /* kiosque à disques haussmannien (repère du boulevard) */
  ART.cuDiscKiosk = function () {
    return PX.cached('cuKiosk', () => {
      const W = 84, H = 112; const b = PX.buf(W, H), g = PX.buf(W, H); const G2 = R5('#3f6a4a'), cx = 42;
      // corps octogonal vert bouteille
      for (let y = 46; y < 104; y++) for (let x = 10; x < 74; x++) { const t = (x - 10) / 64; b.set(x, y, rampPick(G2, clamp(0.7 - t * 0.45 + (((x - 10) % 16) === 0 ? -0.2 : 0)), x, y)); }
      // vitrines de pochettes
      for (let k = 0; k < 3; k++) { const x = 14 + k * 20; b.rect(x, 54, 16, 26, hex('#1a1426')); for (let r = 0; r < 2; r++) { const c = hex(['#ffd84f', '#ff4fa0', '#52f2ff', '#e25a5a', '#7cc46a', '#f3ead6'][(k * 2 + r) % 6]); b.rect(x + 2, 56 + r * 12, 12, 10, c); b.ellipse(x + 8, 61 + r * 12, 3, 3, hex('#191621')); } for (let j = 54; j < 80; j++) for (let i = x; i < x + 16; i++) { const c = b.get(i, j); g.set(i, j, c === hex('#1a1426') ? hex('#7a5a40') : c); } }
      b.rect(30, 84, 24, 20, G2[1]); b.rect(32, 86, 20, 18, hex('#ffcf7a')); g.rect(32, 86, 20, 18, hex('#ffcf7a'));
      b.rect(8, 102, 68, 4, G2[1]);
      // bandeau et dôme à écailles
      b.rect(6, 38, 72, 8, G2[2]); PX.text(b, 'DISQUES', 21, 38, hex('#efe2a0'));
      for (let y = 8; y < 38; y++) { const hw = 36 * Math.sqrt(Math.max(0, 1 - ((38 - y) / 30) ** 2)); for (let x = Math.round(cx - hw); x < cx + hw; x++) { const sc = ((x + ((y >> 2) & 1) * 3) % 6 === 0) || ((y & 3) === 3); b.set(x, y, sc ? G2[1] : rampPick(G2, clamp(0.75 - (x - cx + hw) / (2 * hw) * 0.4), x, y)); } }
      b.ellipse(cx, 6, 4, 4, hex('#c8a040')); b.vline(cx, 0, 4, hex('#c8a040'));
      for (const x of [14, 70]) { b.vline(x, 46, 103, hex('#c8a040')); }
      return fin(b, g, cx, 106);
    });
  };
  ART.cuSwingDoor = function () {
    return PX.cached('cuSwing', () => {
      const fr = [0, 1, 2].map(f => {
        const b = PX.buf(44, 50); const C = R5('#a05a3a');
        for (const x of [3, 39]) { b.rect(x, 2, 3, 46, WD[2]); }
        const open = [0, 3, 6][f];
        b.rect(6, 12, 16 - open, 22, C[3]); b.rect(22 + open, 12, 16 - open, 22, C[2]);
        for (let y = 14; y < 32; y += 4) { b.hline(7, 20 - open, y, C[4]); b.hline(23 + open, 37, y, C[1]); }
        b.rect(4, 0, 38, 4, hex('#2c2c3a')); PX.text3(b, 'FILTRE', 10, 0, hex('#ff8fb0'));
        b.rect(6, 46, 32, 2, SW[3]);
        return fin(b, null, 22, 47).cv;
      });
      return { frames: fr, w: 44, h: 50, ax: 22, ay: 47 };
    });
  };
  /* garde-corps du pont entre Chicago et Detroit (le repère) */
  ART.cuBridgeRail = function (len = 128, sign = true) {
    return PX.cached('cuBRail:' + len + sign, () => {
      const W = len + 8, H = sign ? 46 : 22; const b = PX.buf(W, H), g = PX.buf(W, H); const base = H - 4;
      b.rect(4, base - 4, len, 5, SW[3]); b.hline(4, len + 3, base - 4, SW[6]);
      for (let x = 4; x < len + 4; x += 6) b.rect(x, base - 14, 2, 10, MT[3]);
      b.rect(4, base - 16, len, 3, MT[5]); b.hline(4, len + 3, base - 16, MT[7]);
      for (const x of [4, len + 1]) { b.rect(x - 2, base - 22, 6, 22, SW[4]); b.ellipse(x + 1, base - 23, 4, 3, hex('#ffe7a8')); g.ellipse(x + 1, base - 23, 4, 3, hex('#ffcf7a')); }
      if (sign) {
        const cx = Math.round(W / 2); b.rect(cx - 34, 2, 68, 18, hex('#2c2c3a')); b.rect(cx - 33, 3, 66, 16, hex('#3a3448'));
        PX.text3(b, 'CHICAGO', cx - 31, 5, hex('#52a8ff')); PX.text3(b, 'DETROIT', cx + 3, 5, hex('#ff8f3a')); b.hline(cx - 26, cx + 26, 13, hex('#f3ead6')); b.set(cx - 27, 12, hex('#f3ead6')); b.set(cx + 27, 12, hex('#f3ead6')); b.set(cx - 27, 14, hex('#f3ead6')); b.set(cx + 27, 14, hex('#f3ead6'));
        g.rect(cx - 33, 3, 66, 16, hex('#6a6a90'));
        for (const x of [cx - 20, cx + 20]) b.rect(x, 20, 2, base - 36, MT[4]);
      }
      return fin(b, g, Math.round(W / 2), base);
    });
  };
  ART.cuMusicBox = function () {
    return PX.cached('cuMBox', () => {
      const fr = [0, 1, 2].map(f => {
        const W = 52, H = 52; const b = PX.buf(W, H), g = PX.buf(W, H);
        box(b, 4, 18, 44, 24, 10, R5('#7a3a2a'));
        b.poly([[4, 18], [48, 18], [44, 2], [8, 2]], (x, y) => rampPick(R5('#8a4a32'), clamp(0.75 - (18 - y) * 0.02), x, y));
        b.rect(10, 5, 32, 10, hex('#efe2c4')); b.ellipse(26, 10, 4, 3, hex('#3a2a20'));
        for (let k = 0; k < 4; k++) { b.set(14 + k * 7, 8 + ((k + f) % 3), hex('#2c2c3a')); }
        b.rect(10, 32, 32, 7, hex('#c8a040')); PX.text3(b, 'MUSIC', 13, 33, hex('#3a2a20'));
        b.line(48, 30, 52, 26 + f, MT[6]); b.rect(50, 24 + f, 2, 4, MT[4]);
        const nx = 16 + f * 10; g.set(nx, 0, hex('#ffd84f')); b.set(nx, 0, hex('#ffd84f'));
        return fin(b, g, 26, 49);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: 52, h: 52, ax: 26, ay: 49 };
    });
  };
  ART.cuBrokenDisc = function () {
    return PX.cached('cuBroken', () => {
      const b = PX.buf(44, 28);
      const disc = (cx, cy, a0, a1) => { for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) { const d = Math.hypot(x, y * 1.6) / 12; if (d > 1) continue; const a = Math.atan2(y, x); if (a < a0 || a > a1) continue; b.set(cx + x, cy + y * 0.6, d < 0.3 ? hex('#e25a5a') : (Math.round(d * 7) & 1 ? hex('#191621') : hex('#2c2a36'))); } };
      disc(16, 16, -Math.PI, 0.6); disc(28, 18, 0.7, Math.PI);
      b.line(4, 22, 12, 12, hex('#f3ead6'));
      return fin(b, null, 22, 25);
    });
  };
  ART.cuTwoFlags = function () {
    return PX.cached('cuFlags', () => {
      const fr = [0, 1].map(f => {
        const W = 48, H = 60; const b = PX.buf(W, H);
        for (const x of [8, 38]) { b.vline(x, 4, 56, MT[5]); b.ellipse(x, 3, 1.5, 1.5, hex('#c8a040')); }
        // Chicago : bandes bleu ciel, étoiles rouges
        for (let y = 0; y < 14; y++) for (let x = 0; x < 16; x++) { const yy = 6 + y + Math.round(Math.sin((x + f * 3) / 3) * 1); b.set(9 + x, yy, (y > 3 && y < 6) || (y > 8 && y < 11) ? hex('#7ac0f0') : hex('#f3f3f0')); }
        for (let k = 0; k < 4; k++) b.set(11 + k * 4, 13 + Math.round(Math.sin((k * 4 + f * 3) / 3)), hex('#e03a3a'));
        // Detroit : quartiers bleu, rouge, or
        for (let y = 0; y < 14; y++) for (let x = 0; x < 16; x++) { const yy = 6 + y + Math.round(Math.sin((x + f * 3 + 2) / 3) * 1); const q = (x < 8 ? 0 : 1) + (y < 7 ? 0 : 2); b.set(22 + x, yy, hex(['#2f4f9f', '#e8e0d0', '#c03a3a', '#d8b040'][q])); }
        b.ellipse(24, 58, 18, 2.5, SW[3]);
        return fin(b, null, 24, 57).cv;
      });
      return { frames: fr, w: 48, h: 60, ax: 24, ay: 57 };
    });
  };
  ART.cuTram = function () {
    return PX.cached('cuTram', () => {
      const W = 176, H = 72; const b = PX.buf(W, H), g = PX.buf(W, H); const C = R5('#c8a040'), C2 = R5('#2f5f4a');
      b.line(70, 2, 90, 14, MT[4]); b.line(90, 14, 110, 2, MT[4]); b.hline(60, 120, 1, MT[3]);
      box(b, 8, 16, 160, 42, 6, C2);
      b.rect(8, 34, 160, 4, C[3]); b.rect(8, 56, 160, 4, C2[1]);
      for (let x = 16; x < 160; x += 18) { b.rect(x, 24, 12, 9, hex('#3a5a6a')); b.line(x + 2, 31, x + 8, 25, hex('#9cc0d0')); if ((x / 18 | 0) % 2) { g.rect(x, 24, 12, 9, hex('#ffcf7a')); b.rect(x, 24, 12, 9, hex('#ffcf7a')); } }
      b.rect(12, 40, 20, 14, C2[2]); b.rect(144, 40, 20, 14, C2[2]);
      PX.text(b, 'LIGNE 1913', 56, 42, hex('#efe2a0'));
      for (const x of [30, 52, 124, 146]) b.ellipse(x, 62, 6, 6, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.4 ? MT[6] : hex('#22202a'));
      b.rect(4, 44, 4, 3, hex('#ffe7a8')); g.rect(2, 43, 6, 5, hex('#ffe7a8'));
      return fin(b, g, W / 2, 66);
    });
  };
  ART.cuPlaque = function (col = '#c8a040', txt = 'GRM') {
    return PX.cached('cuPlaque:' + col + txt, () => {
      const W = 40, H = 40; const b = PX.buf(W, H); const C = R5(col);
      box(b, 2, 28, 36, 6, 4, SW);
      b.rect(4, 4, 32, 22, C[1]); b.rect(5, 5, 30, 20, C[3]); b.hline(5, 34, 5, C[5]);
      const tw = PX.textWidth(txt); PX.text(b, txt, Math.round(20 - tw / 2), 7, C[0]);
      for (let k = 0; k < 3; k++) b.hline(9, 31 - k * 3, 17 + k * 3, C[1]);
      for (const [x, y] of [[6, 6], [33, 6], [6, 23], [33, 23]]) b.set(x, y, C[5]);
      b.rect(18, 26, 4, 3, SW[3]);
      return fin(b, null, 20, 37);
    });
  };
  ART.cuRadioCassette = function () {
    return PX.cached('cuRK7', () => {
      const b = PX.buf(36, 26); const C = R5('#3a3448');
      box(b, 2, 6, 32, 14, 4, C);
      for (const x of [9, 27]) b.ellipse(x, 15, 5, 5, (xx, yy, dx, dy) => (Math.round(Math.hypot(dx, dy) * 4) & 1) ? hex('#2a2836') : MT[4]);
      b.rect(14, 11, 8, 6, hex('#efe7d6')); b.ellipse(16, 14, 1, 1, INK); b.ellipse(20, 14, 1, 1, INK);
      b.line(6, 6, 10, 1, MT[6]); b.hline(10, 26, 1, MT[6]); b.line(26, 1, 30, 6, MT[6]);
      return fin(b, null, 18, 24);
    });
  };
})();
