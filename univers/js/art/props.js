/* Objets de décor. Chaque objet renvoie { cv | frames, glow?, w, h, ax, ay } ; (ax, ay) = point de pose au sol. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex, mix } = PX;
  const ART = window.ART = window.ART || {};
  const INK = PX.INK, N = PX.NEON;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stone;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const R5 = h => PX.rampFrom(h, 6);

  /* boîte en vue 3/4 : dessus éclairé, face avant, arêtes */
  function box(b, x, y, w, hf, dt, ramp, opts = {}) {
    const { tex = null } = opts;
    for (let j = 0; j < dt; j++) for (let i = 0; i < w; i++) {
      let v = 0.78 - j / dt * 0.1; if (j === 0) v = 0.92; if (i === 0) v += 0.05; if (i === w - 1) v -= 0.1;
      if (tex) v += tex(i, j, 'top');
      b.set(x + i, y + j, rampPick(ramp, clamp(v), x + i, y + j));
    }
    for (let j = 0; j < hf; j++) for (let i = 0; i < w; i++) {
      let v = 0.48 - j / hf * 0.12; if (j === 0) v = 0.3; if (i === 0) v += 0.1; if (i === w - 1) v -= 0.14; if (j === hf - 1) v -= 0.15;
      if (tex) v += tex(i, j, 'front');
      b.set(x + i, y + dt + j, rampPick(ramp, clamp(v), x + i, y + dt + j));
    }
  }
  ART.box = box;
  function done(b, g, ax, ay, extra = {}) {
    b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' });
    return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra);
  }

  /* --- enceinte de façade (2 images : membrane au repos / poussée) --- */
  ART.speaker = function (size = 1) {
    return PX.cached('spk:' + size, () => {
      const w = 16 + size * 8, hf = 24 + size * 14, dt = 6;
      const frames = [0, 1].map(f => {
        const b = PX.buf(w + 2, hf + dt + 3);
        box(b, 1, 1, w, hf, dt, M, { tex: (i, j, s) => s === 'front' ? (hash2(i, j, 4) - 0.5) * 0.05 - 0.2 : -0.15 });
        const cx = 1 + w / 2;
        const woof = (cy, r) => b.ellipse(cx, cy, r + (f ? 0.6 : 0), r + (f ? 0.6 : 0), (x, y, dx, dy) => {
          const d = Math.hypot(dx, dy);
          if (d > 0.82) return M[5];
          if (d < 0.28) return M[f ? 6 : 4];
          return rampPick(M, clamp(0.3 - dx * 0.15 - dy * 0.2 + (f ? 0.12 : 0)), x, y);
        });
        woof(1 + dt + hf - 6 - w * 0.42, w * 0.38);
        if (size > 0) woof(1 + dt + 9, w * 0.2);
        else b.ellipse(cx, 1 + dt + 5, 2, 2, M[6]);
        b.hline(2, w - 1, 1 + dt + hf - 2, M[1]);
        return done(b, null, Math.round(cx), hf + dt + 1).cv;
      });
      return { frames, w: w + 2, h: hf + dt + 3, ax: Math.round(1 + w / 2), ay: hf + dt + 1 };
    });
  };

  /* --- cabine de DJ : deux platines (plateau qui tourne : 4 images), table de mixage à diodes --- */
  ART.djBooth = function (o = {}) {
    const { w = 86, color = '#2c2c3a', laptop = true, label = '' } = o;
    return PX.cached('booth:' + w + color + laptop + label, () => {
      const dt = 18, hf = 22, H = dt + hf + 10;
      const ramp = R5(color);
      const mk = f => {
        const b = PX.buf(w + 2, H), g = PX.buf(w + 2, H);
        box(b, 1, 8, w, hf, dt, ramp);
        // bandeau néon de façade
        for (let i = 4; i < w - 3; i++) { const c = [N.pink, N.violet, N.cyan][Math.floor((i + f * 3) / 10) % 3]; b.set(1 + i, 8 + dt + 6, c); g.set(1 + i, 8 + dt + 6, c); }
        if (label) { const tw = PX.textWidth(label); PX.text(b, label, 1 + Math.round((w - tw) / 2), 8 + dt + 10, hex('#f3ead6')); }
        // platines
        for (const px of [14, w - 14]) {
          b.rect(px - 11, 9, 22, 15, M[5]); b.rect(px - 11, 9, 22, 1, M[7]); b.rect(px - 11, 23, 22, 1, M[2]);
          b.ellipse(px - 1, 16, 8, 6, (x, y, dx, dy) => {
            const d = Math.hypot(dx, dy);
            if (d < 0.32) return hex(px < w / 2 ? '#ff4fa0' : '#52f2ff');
            const ring = Math.round(d * 7) & 1;
            return ring ? hex('#191621') : hex('#25212f');
          });
          // repère qui tourne
          const a = f * Math.PI / 2 + (px > w / 2 ? 1 : 0);
          b.set(Math.round(px - 1 + Math.cos(a) * 5), Math.round(16 + Math.sin(a) * 3.6), hex('#c8c3d6'));
          b.line(px + 8, 11, px + 5, 18, M[7]);
          b.set(px + 9, 21, N.green); g.set(px + 9, 21, N.green);
        }
        // table de mixage
        const mx = Math.round(w / 2) - 8;
        b.rect(mx, 10, 18, 14, M[2]); b.rect(mx, 10, 18, 1, M[5]);
        for (let k = 0; k < 4; k++) for (let r = 0; r < 3; r++) b.set(mx + 2 + k * 4, 12 + r * 3, M[6]);
        for (let k = 0; k < 2; k++) for (let r = 0; r < 4; r++) { const on = r < 2 + ((f + k) % 3); const c = r === 0 ? N.red : r === 1 ? N.yellow : N.green; if (on) { b.set(mx + 6 + k * 5, 21 - r, c); g.set(mx + 6 + k * 5, 21 - r, c); } }
        b.hline(mx + 5, mx + 12, 22, M[1]); b.set(mx + 7 + (f % 3), 22, M[7]);
        if (laptop) { b.rect(mx + 1, 2, 16, 9, M[3]); b.rect(mx + 2, 3, 14, 7, hex('#203050')); for (let k = 0; k < 6; k++) { b.set(mx + 4 + k * 2, 8 - ((k + f) % 3), N.cyan); g.set(mx + 4 + k * 2, 8 - ((k + f) % 3), N.cyan); } }
        return done(b, g, Math.round(w / 2) + 1, H - 2);
      };
      const fr = [0, 1, 2, 3].map(mk);
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: w + 2, h: H, ax: fr[0].ax, ay: fr[0].ay };
    });
  };

  /* --- caisse de vinyles : pochettes vues du dessus --- */
  ART.crate = function (seed = 1, full = true) {
    return PX.cached('crate:' + seed + full, () => {
      const b = PX.buf(26, 22);
      const rng = PX.rng(seed);
      box(b, 1, 3, 24, 9, 8, WD);
      if (full) {
        const cols = ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a', '#f3ead6', '#7cc46a', '#e25a5a', '#2c2c3a'];
        for (let k = 0; k < 7; k++) {
          const c = R5(rng.pick(cols)); const x = 3 + k * 3, top = rng.int(0, 3);
          b.rect(x, top, 3, 11 - top, c[3]); b.set(x, top, c[5]); b.vline(x + 2, top, 10, c[1]);
        }
      }
      for (let i = 2; i < 25; i += 7) b.vline(i, 12, 19, WD[2]);
      return done(b, null, 13, 20);
    });
  };
  ART.vinylRack = function (seed = 1, w = 48) {
    return PX.cached('vrack:' + seed + w, () => {
      const H = 40; const b = PX.buf(w + 2, H);
      const rng = PX.rng(seed);
      box(b, 1, 4, w, 32, 3, WD);
      const cols = ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a', '#f3ead6', '#7cc46a', '#e25a5a', '#3a3a5a'];
      for (let row = 0; row < 2; row++) for (let x = 4; x < w - 6; x += 9) {
        const c = R5(rng.pick(cols)), y = 9 + row * 15;
        b.rect(x, y, 8, 11, c[3]); b.hline(x, x + 7, y, c[5]); b.vline(x + 7, y, y + 10, c[1]);
        const art = rng.int(0, 3);
        if (art === 0) b.ellipse(x + 4, y + 5, 2.5, 2.5, hex('#191621'));
        else if (art === 1) b.rect(x + 2, y + 2, 4, 2, c[5]), b.rect(x + 2, y + 6, 4, 3, c[0]);
        else if (art === 2) { for (let k = 0; k < 6; k++) b.set(x + 1 + k, y + 8 - (k & 1) * 2, c[0]); }
        b.hline(2, w - 1, y + 12, WD[2]);
      }
      return done(b, null, Math.round(w / 2) + 1, H - 2);
    });
  };

  /* --- lampadaire (halo et lumière gérés par le moteur) --- */
  ART.lamp = function (kind = 'classic') {
    return PX.cached('lamp:' + kind, () => {
      const b = PX.buf(14, 58), g = PX.buf(14, 58);
      const P = RAMPS.metal;
      b.vline(6, 10, 55, P[3]); b.vline(7, 10, 55, P[2]); b.rect(5, 52, 4, 4, P[4]); b.rect(4, 55, 6, 2, P[2]);
      if (kind === 'classic') {
        b.rect(3, 3, 8, 8, P[2]); b.rect(4, 4, 6, 6, hex('#ffe7a8')); g.rect(4, 4, 6, 6, hex('#ffd27a'));
        b.hline(2, 11, 2, P[4]); b.hline(4, 9, 1, P[3]); b.set(6, 0, P[4]); b.vline(6, 4, 9, P[2]); g.vline(6, 4, 9, 0);
      } else {
        b.hline(6, 12, 8, P[3]); b.rect(9, 9, 5, 3, P[4]); b.hline(10, 12, 12, hex('#ffe7a8')); g.hline(10, 12, 12, hex('#ffd27a'));
      }
      return done(b, g, 7, 56);
    });
  };

  ART.bench = function (dir = 'down') {
    return PX.cached('bench:' + dir, () => {
      const b = PX.buf(36, 20);
      box(b, 1, 6, 34, 3, 5, WD);
      for (let i = 0; i < 34; i += 1) if ((i % 6) === 0) b.vline(1 + i, 6, 10, WD[2]);
      b.rect(1, 1, 34, 4, WD[4]); b.hline(1, 34, 1, WD[6]); b.hline(1, 34, 4, WD[2]);
      for (const x of [3, 31]) { b.vline(x, 1, 18, M[2]); b.vline(x + 1, 9, 18, M[3]); }
      return done(b, null, 18, 18);
    });
  };
  ART.picnic = function () {
    return PX.cached('picnic', () => {
      const b = PX.buf(44, 30);
      box(b, 4, 1, 36, 4, 12, WD);
      for (let i = 0; i < 36; i += 6) b.vline(4 + i, 1, 12, WD[3]);
      box(b, 1, 18, 42, 3, 4, WD);
      for (const x of [8, 36]) b.vline(x, 17, 27, WD[2]);
      // nappe et verres
      b.set(14, 5, hex('#ffd84f')); b.set(15, 4, hex('#fff6e8')); b.set(28, 7, hex('#ff8f3a'));
      return done(b, null, 22, 27);
    });
  };
  ART.cafeTable = function (umbrella = '#e25a5a') {
    return PX.cached('cafe:' + umbrella, () => {
      const b = PX.buf(40, 56);
      const U = R5(umbrella);
      b.vline(20, 14, 46, M[3]);
      b.ellipse(20, 46, 9, 3.4, (x, y, dx, dy) => WD[dy < 0 ? 5 : 3]); b.vline(20, 47, 53, M[2]); b.hline(16, 24, 53, M[2]);
      for (let j = 0; j < 14; j++) { const half = 3 + j * 1.25; for (let i = -half; i <= half; i++) { const st = Math.floor((i + 40) / 5) & 1; b.set(20 + Math.round(i), 2 + j, st ? U[3 - (j > 11 ? 1 : 0)] : hex(j > 11 ? '#d8cdb8' : '#f3ead6')); } }
      for (let i = -18; i <= 18; i += 6) b.ellipse(20 + i + 3, 16, 3, 1.5, U[1]);
      b.set(20, 1, M[5]);
      for (const x of [8, 32]) { b.rect(x - 3, 44, 6, 6, M[4]); b.vline(x - 3, 44, 53, M[2]); b.vline(x + 2, 44, 53, M[2]); b.rect(x - 3, 40, 6, 3, M[5]); }
      return done(b, null, 20, 53);
    });
  };

  /* --- food truck : vitrine, auvent, menu ; la fumée vient du moteur --- */
  ART.foodTruck = function (color = '#ffd84f', label = 'FRITES') {
    return PX.cached('truck:' + color + label, () => {
      const w = 92, H = 66; const b = PX.buf(w + 2, H), g = PX.buf(w + 2, H);
      const C = R5(color);
      // toit
      box(b, 1, 6, w, 38, 14, C);
      b.rect(10, 1, 22, 6, M[4]); b.hline(10, 31, 1, M[6]); // aération
      // vitrine de service
      b.rect(18, 26, 44, 16, hex('#1d1a2a')); b.rect(19, 27, 42, 14, hex('#3a2f3f'));
      for (let i = 0; i < 42; i++) for (let j = 0; j < 14; j++) g.set(19 + i, 27 + j, mix(hex('#ffcf7a'), hex('#ff9a4a'), j / 14) | 0xff000000);
      b.rect(19, 27, 42, 14, hex('#5a4050'));
      // comptoir
      b.rect(16, 41, 48, 3, M[6]); b.hline(16, 63, 41, M[7]);
      // auvent
      for (let j = 0; j < 7; j++) for (let i = -2 - Math.round(j / 2); i < 46 + Math.round(j / 2); i++) b.set(18 + i, 19 + j, (Math.floor((i + 20) / 6) & 1) ? hex('#f3ead6') : C[1]);
      // enseigne
      const tw = PX.textWidth(label); b.rect(16 + (48 - tw) / 2 - 3, 9, tw + 6, 11, hex('#1d1a2a')); PX.text(b, label, 16 + (48 - tw) / 2, 11, N.yellow); PX.text(g, label, 16 + (48 - tw) / 2, 11, N.orange);
      // cabine avant
      b.rect(70, 24, 20, 14, hex('#2b3a58')); b.line(72, 36, 80, 26, hex('#8fb0c4'));
      // roues
      for (const x of [20, 74]) { b.ellipse(x, 57, 7, 6, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.45 ? M[5] : hex('#16141c')); }
      b.rect(1, 50, w, 3, C[1]);
      return done(b, g, Math.round(w / 2), 62);
    });
  };
  ART.van = function (color = '#3fa7a0') {
    return PX.cached('van:' + color, () => {
      const w = 74, H = 52; const b = PX.buf(w + 2, H);
      const C = R5(color);
      box(b, 1, 2, w, 30, 12, C);
      b.rect(1, 28, w, 6, hex('#f3ead6')); b.hline(1, w, 28, hex('#fff6e8'));
      for (const x of [8, 26]) { b.rect(x, 18, 14, 9, hex('#2b3a58')); b.line(x + 2, 25, x + 7, 19, hex('#8fb0c4')); }
      b.rect(52, 16, 18, 11, hex('#2b3a58')); b.line(54, 25, 60, 17, hex('#8fb0c4'));
      for (const x of [16, 60]) b.ellipse(x, 44, 6, 5, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.45 ? M[5] : hex('#16141c'));
      b.ellipse(38, 30, 4, 3, hex('#ff8f3a'));
      return done(b, null, 38, 48);
    });
  };

  /* --- métronome géant : 9 positions du balancier --- */
  ART.metronome = function () {
    return PX.cached('metro', () => {
      const frames = [];
      for (let k = 0; k < 9; k++) {
        const b = PX.buf(52, 92);
        const a = (k - 4) / 4 * 0.5;
        b.poly([[10, 88], [42, 88], [33, 10], [19, 10]], (x, y) => rampPick(WD, clamp(0.72 - (x - 18) / 28 * 0.5 + (hash2(x, y >> 2, 4) - 0.5) * 0.08), x, y));
        b.poly([[16, 84], [36, 84], [31, 18], [21, 18]], (x, y) => rampPick(WD, 0.25, x, y));
        b.vline(26, 20, 82, hex('#e6c06a'));
        for (let y = 26; y < 80; y += 6) b.hline(25, 27, y, WD[6]);
        const px = 26, py = 80;
        const tx = px + Math.sin(a) * 66, ty = py - Math.cos(a) * 66;
        b.line(px, py, Math.round(tx), Math.round(ty), M[6]);
        b.line(px + 1, py, Math.round(tx) + 1, Math.round(ty), M[3]);
        const wx = px + Math.sin(a) * 42, wy = py - Math.cos(a) * 42;
        b.rect(Math.round(wx) - 3, Math.round(wy) - 3, 7, 6, hex('#e6c06a')); b.hline(Math.round(wx) - 3, Math.round(wx) + 3, Math.round(wy) - 3, hex('#fff0b0'));
        b.rect(8, 86, 36, 4, WD[2]); b.hline(8, 43, 86, WD[5]);
        b.ellipse(26, 9, 5, 3, WD[5]);
        frames.push(done(b, null, 26, 89).cv);
      }
      return { frames, w: 52, h: 92, ax: 26, ay: 89 };
    });
  };

  ART.fountain = function () {
    return PX.cached('fountain', () => {
      const frames = [0, 1, 2].map(f => {
        const w = 72, H = 52; const b = PX.buf(w, H);
        b.ellipse(36, 34, 34, 15, (x, y, dx, dy) => rampPick(ST, clamp(0.75 - dy * 0.3 - dx * 0.1), x, y));
        b.ellipse(36, 33, 29, 11.5, (x, y, dx, dy) => rampPick(RAMPS.water, clamp(0.55 + (PX.noise(x / 4 + f, y / 2, 3) - 0.5) * 0.4 - dy * 0.15), x, y));
        b.rect(32, 12, 8, 22, ST[5]); b.vline(32, 12, 33, ST[6]); b.vline(39, 12, 33, ST[3]);
        b.ellipse(36, 12, 9, 3.5, ST[6]); b.ellipse(36, 12, 7, 2.2, RAMPS.water[6]);
        for (let k = 0; k < 6; k++) { const ang = k / 6 * Math.PI * 2 + f; const r = 6 + (k + f) % 3; b.set(36 + Math.round(Math.cos(ang) * r), 5 + Math.round(Math.abs(Math.sin(ang)) * 3) + ((k + f) % 2), RAMPS.water[9]); }
        b.vline(36, 2, 10, RAMPS.water[8]);
        for (let k = 0; k < 8; k++) b.set(18 + ((k * 7 + f * 3) % 36), 30 + (k % 3) * 2, RAMPS.water[9]);
        return done(b, null, 36, 48).cv;
      });
      return { frames, w: 72, h: 52, ax: 36, ay: 48 };
    });
  };

  /* --- poteau indicateur --- */
  ART.signpost = function (labels = ['NORD', 'SUD']) {
    return PX.cached('post:' + labels.join('|'), () => {
      const wmax = Math.max(...labels.map(l => PX.textWidth(l))) + 14;
      const H = 22 + labels.length * 12; const b = PX.buf(wmax * 2 + 6, H);
      const cx = wmax + 3;
      b.rect(cx - 2, 6, 4, H - 8, WD[3]); b.vline(cx - 2, 6, H - 3, WD[5]); b.vline(cx + 1, 6, H - 3, WD[1]);
      labels.forEach((l, i) => {
        const y = 6 + i * 12, right = i % 2 === 0, tw = PX.textWidth(l);
        const x0 = right ? cx - 2 : cx + 1 - tw - 10;
        b.rect(x0, y, tw + 10, 10, WD[5]); b.hline(x0, x0 + tw + 9, y, WD[6]); b.hline(x0, x0 + tw + 9, y + 9, WD[2]);
        if (right) { b.set(x0 + tw + 10, y + 4, WD[5]); b.set(x0 + tw + 10, y + 5, WD[5]); b.vline(x0 + tw + 10, y + 1, y + 8, WD[4]); b.vline(x0 + tw + 11, y + 3, y + 6, WD[4]); }
        else { b.vline(x0 - 1, y + 1, y + 8, WD[4]); b.vline(x0 - 2, y + 3, y + 6, WD[4]); }
        PX.text(b, l, x0 + 5, y + 2, hex('#2a1a1c'));
      });
      return done(b, null, cx, H - 2);
    });
  };

  /* --- tableau d'affichage (tutos) --- */
  ART.noticeBoard = function (seed = 1) {
    return PX.cached('notice:' + seed, () => {
      const b = PX.buf(44, 46);
      const rng = PX.rng(seed);
      for (const x of [4, 38]) { b.rect(x, 6, 3, 38, WD[3]); b.vline(x, 6, 43, WD[5]); }
      b.rect(2, 4, 40, 28, WD[2]); b.rect(4, 6, 36, 24, hex('#b48a5e'));
      for (let y = 6; y < 30; y++) for (let x = 4; x < 40; x++) if (hash2(x, y, 3) < 0.2) b.set(x, y, hex('#a07850'));
      for (let k = 0; k < 6; k++) {
        const x = 6 + (k % 3) * 11 + rng.int(0, 2), y = 8 + Math.floor(k / 3) * 11 + rng.int(0, 1);
        const c = hex(rng.pick(['#f3ead6', '#fff6c0', '#c8e6ff', '#ffd0dc']));
        b.rect(x, y, 9, 9, c); b.set(x + 4, y, hex('#e25a5a'));
        for (let l = 0; l < 3; l++) b.hline(x + 1, x + 2 + rng.int(3, 6), y + 3 + l * 2, hex('#6a6a7a'));
      }
      b.rect(0, 2, 44, 3, WD[4]); b.hline(0, 43, 2, WD[6]);
      return done(b, null, 22, 44);
    });
  };

  /* --- bornes à écran (arcade = mini-jeu, juke-box, distributeur) --- */
  ART.arcade = function (color = '#a66bff') {
    return PX.cached('arcade:' + color, () => {
      const C = R5(color);
      const frames = [], glows = [];
      for (let f = 0; f < 4; f++) {
        const b = PX.buf(26, 50), g = PX.buf(26, 50);
        box(b, 2, 2, 22, 40, 4, C);
        b.rect(4, 6, 18, 6, hex('#1a1426')); PX.text3(b, 'PLAY', 6, 7, N.yellow); PX.text3(g, 'PLAY', 6, 7, N.yellow);
        b.rect(4, 14, 18, 14, hex('#0b0b16'));
        for (let k = 0; k < 7; k++) { const x = 6 + k * 2, hgt = 2 + ((k * 5 + f * 3) % 8); for (let j = 0; j < hgt; j++) { const c = j > 5 ? N.pink : j > 2 ? N.yellow : N.green; b.set(x, 26 - j, c); g.set(x, 26 - j, c); } }
        b.rect(3, 30, 20, 6, C[1]); b.set(8, 32, N.red); b.set(14, 32, N.cyan); b.set(17, 33, N.yellow); b.vline(7, 31, 32, M[6]);
        b.rect(4, 38, 18, 3, C[0]);
        const o = done(b, g, 13, 47); frames.push(o.cv); glows.push(o.glow);
      }
      return { frames, glows, w: 26, h: 50, ax: 13, ay: 47 };
    });
  };
  ART.jukebox = function () {
    return PX.cached('juke', () => {
      const frames = [], glows = [];
      for (let f = 0; f < 3; f++) {
        const b = PX.buf(30, 46), g = PX.buf(30, 46);
        b.ellipse(15, 14, 13, 12, (x, y, dx, dy) => rampPick(WD, clamp(0.7 - dx * 0.3 - dy * 0.3), x, y));
        b.rect(2, 14, 26, 28, WD[4]);
        b.ellipse(15, 15, 9, 8, hex('#2a1d36'));
        const cols = [N.pink, N.yellow, N.cyan, N.orange];
        for (let a = 0; a < 18; a++) { const ang = Math.PI + a / 17 * Math.PI; const x = Math.round(15 + Math.cos(ang) * 11), y = Math.round(15 + Math.sin(ang) * 10); const c = cols[(a + f) % 4]; b.set(x, y, c); g.set(x, y, c); }
        for (let k = 0; k < 4; k++) { b.hline(8, 21, 26 + k * 3, hex('#e6c06a')); }
        b.rect(6, 22, 18, 3, hex('#3a3a5a'));
        const o = done(b, g, 15, 43); frames.push(o.cv); glows.push(o.glow);
      }
      return { frames, glows, w: 30, h: 46, ax: 15, ay: 43 };
    });
  };
  ART.vending = function (color = '#e25a5a') {
    return PX.cached('vend:' + color, () => {
      const C = R5(color); const b = PX.buf(28, 50), g = PX.buf(28, 50);
      box(b, 2, 2, 24, 42, 4, C);
      b.rect(4, 8, 14, 28, hex('#c8e0f0')); g.rect(4, 8, 14, 28, hex('#d8efff'));
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const c = hex(['#e25a5a', '#ffd84f', '#52f2ff', '#7cc46a'][(r + k) % 4]); b.rect(5 + k * 3, 10 + r * 7, 2, 4, c); g.rect(5 + k * 3, 10 + r * 7, 2, 4, 0); }
      b.rect(20, 10, 4, 8, M[3]); b.set(21, 12, N.green); g.set(21, 12, N.green);
      b.rect(5, 38, 12, 4, hex('#16141c'));
      return done(b, g, 14, 47);
    });
  };
  ART.boombox = function () {
    return PX.cached('boom', () => {
      const frames = [0, 1].map(f => {
        const b = PX.buf(28, 18);
        box(b, 1, 3, 26, 12, 3, M);
        b.hline(8, 20, 0, M[5]); b.vline(8, 0, 3, M[5]); b.vline(20, 0, 3, M[5]);
        for (const x of [7, 21]) b.ellipse(x, 11, 4 + f * 0.4, 4 + f * 0.4, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.4 ? M[5] : M[1]);
        b.rect(12, 7, 5, 3, hex('#52f2ff')); b.set(13, 11, N.red);
        return done(b, null, 14, 16).cv;
      });
      return { frames, w: 28, h: 18, ax: 14, ay: 16 };
    });
  };

  /* --- monument : casque géant sur socle --- */
  ART.headphoneStatue = function () {
    return PX.cached('hpstat', () => {
      const b = PX.buf(64, 84);
      box(b, 12, 52, 40, 22, 8, RAMPS.stoneW);
      for (let a = 0; a <= 40; a++) { const ang = Math.PI + a / 40 * Math.PI; const x = 32 + Math.cos(ang) * 22, y = 34 + Math.sin(ang) * 26; b.ellipse(x, y, 3.2, 3.2, (xx, yy, dx, dy) => rampPick(M, clamp(0.7 - dx * 0.3 - dy * 0.35), xx, yy)); }
      for (const x of [10, 54]) { b.ellipse(x, 40, 9, 12, (xx, yy, dx, dy) => rampPick(R5('#e25a5a'), clamp(0.62 - dx * 0.4 - dy * 0.3), xx, yy)); b.ellipse(x, 40, 5, 8, (xx, yy, dx, dy) => rampPick(M, clamp(0.3 - dy * 0.2), xx, yy)); }
      PX.text3(b, 'MIX', 26, 64, RAMPS.stoneW[1]);
      return done(b, null, 32, 81);
    });
  };

  /* --- petits objets de rue --- */
  ART.trash = () => PX.cached('trash', () => { const b = PX.buf(14, 20); box(b, 1, 2, 12, 14, 4, R5('#3f7a55')); b.hline(1, 12, 1, M[5]); for (let x = 3; x < 12; x += 3) b.vline(x, 8, 15, R5('#3f7a55')[1]); return done(b, null, 7, 18); });
  ART.hydrant = () => PX.cached('hyd', () => { const b = PX.buf(12, 16); const C = R5('#e25a5a'); b.rect(3, 4, 6, 10, C[3]); b.vline(3, 4, 13, C[4]); b.vline(8, 4, 13, C[1]); b.ellipse(6, 4, 3, 2, C[4]); b.rect(1, 7, 10, 3, C[2]); b.rect(2, 13, 8, 2, C[1]); return done(b, null, 6, 14); });
  ART.barrel = () => PX.cached('barrel', () => { const b = PX.buf(18, 22); b.rect(2, 4, 14, 16, WD[4]); for (let x = 2; x < 16; x += 3) b.vline(x, 4, 19, WD[3]); b.vline(2, 4, 19, WD[5]); b.vline(15, 4, 19, WD[2]); for (const y of [7, 16]) b.hline(2, 15, y, M[3]); b.ellipse(9, 4, 7, 2.5, WD[5]); b.ellipse(9, 4, 5, 1.5, WD[3]); return done(b, null, 9, 20); });
  ART.pot = (seed = 1) => PX.cached('pot:' + seed, () => { const b = PX.buf(18, 24); b.poly([[4, 14], [14, 14], [12, 22], [6, 22]], (x, y) => RAMPS.brick[x < 8 ? 5 : x > 11 ? 3 : 4]); b.hline(3, 14, 14, RAMPS.brick[5]); PX.shadeBlob(b, 9, 9, 7, 6, seed % 2 ? RAMPS.leaf : RAMPS.leafB, { tex: (x, y) => (hash2(x, y, seed) - 0.5) * 0.2 }); if (seed % 3 === 0) for (let k = 0; k < 4; k++) b.set(5 + k * 3, 6 + (k & 1) * 3, hex('#ff8fb0')); return done(b, null, 9, 22); });
  ART.flightCase = (seed = 1) => PX.cached('fc:' + seed, () => { const b = PX.buf(30, 22); box(b, 1, 2, 28, 12, 6, R5('#2c2c3a')); for (const [x, y] of [[1, 2], [27, 2], [1, 18], [27, 18]]) b.rect(x, y, 2, 2, M[6]); b.hline(8, 21, 13, M[5]); b.rect(10, 4, 10, 3, hex(seed % 2 ? '#ffd84f' : '#f3ead6')); return done(b, null, 15, 20); });
  ART.cableReel = () => PX.cached('reel', () => { const b = PX.buf(18, 18); b.ellipse(9, 9, 8, 8, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.8 ? WD[5] : d < 0.3 ? WD[3] : (Math.round(d * 9) & 1 ? hex('#e8a83a') : hex('#c07a22')); }); return done(b, null, 9, 16); });
  ART.bike = (color = '#52f2ff') => PX.cached('bike:' + color, () => { const b = PX.buf(30, 20); const C = R5(color); for (const x of [6, 23]) b.ellipse(x, 13, 5.5, 5.5, (xx, yy, dx, dy) => Math.hypot(dx, dy) > 0.75 ? hex('#16141c') : 0); b.line(6, 13, 13, 6, C[3]); b.line(13, 6, 23, 13, C[3]); b.line(13, 6, 16, 13, C[2]); b.line(16, 13, 6, 13, C[2]); b.line(21, 4, 23, 13, C[3]); b.hline(11, 15, 5, hex('#2a2030')); b.hline(19, 23, 3, M[5]); return done(b, null, 15, 18); });
  ART.phoneBooth = () => PX.cached('phone', () => { const b = PX.buf(26, 58), g = PX.buf(26, 58); const C = R5('#c0405a'); box(b, 1, 2, 24, 50, 4, C); b.rect(4, 12, 18, 30, hex('#3a4f6a')); g.rect(5, 13, 16, 28, hex('#ffcf7a')); b.rect(5, 13, 16, 28, hex('#5a6f8a')); b.line(7, 38, 17, 16, hex('#9cc0d0')); b.rect(4, 7, 18, 4, hex('#f3ead6')); PX.text3(b, 'TEL', 8, 7, C[1]); return done(b, g, 13, 55); });
  ART.fence = (len = 3, kind = 'wood') => PX.cached('fence:' + len + kind, () => {
    const w = len * 32; const b = PX.buf(w + 2, 22);
    const R = kind === 'wood' ? WD : M;
    for (let x = 1; x < w; x += 16) { b.rect(x, 2, 4, 18, R[4]); b.vline(x, 2, 19, R[6]); b.vline(x + 3, 2, 19, R[2]); b.set(x + 1, 1, R[5]); b.set(x + 2, 1, R[5]); }
    for (const y of [6, 13]) { b.rect(1, y, w, 3, R[5]); b.hline(1, w, y, R[6]); b.hline(1, w, y + 2, R[2]); }
    return done(b, null, 1, 20);
  });
  ART.bollard = () => PX.cached('boll', () => { const b = PX.buf(8, 16); b.rect(1, 3, 6, 12, M[3]); b.vline(1, 3, 14, M[5]); b.ellipse(4, 3, 3, 2, M[6]); b.hline(1, 6, 7, N.yellow); return done(b, null, 4, 14); });
  ART.sandwichBoard = (txt = 'TUTO') => PX.cached('sand:' + txt, () => { const b = PX.buf(22, 26); b.poly([[3, 24], [6, 2], [16, 2], [19, 24]], WD[4]); b.poly([[6, 22], [8, 5], [14, 5], [16, 22]], hex('#23302a')); PX.text3(b, txt.slice(0, 4), 7, 8, hex('#f3ead6')); b.hline(8, 14, 15, hex('#ffd84f')); b.hline(8, 12, 18, hex('#f3ead6')); return done(b, null, 11, 24); });
  ART.antenna = () => PX.cached('ant', () => {
    const b = PX.buf(40, 130), g = PX.buf(40, 130);
    for (let y = 8; y < 126; y++) { const half = 3 + (y - 8) / 118 * 14; b.set(Math.round(20 - half), y, M[3]); b.set(Math.round(20 + half), y, M[2]); }
    for (let y = 14; y < 120; y += 10) { const h1 = 3 + (y - 8) / 118 * 14, h2 = 3 + (y + 10 - 8) / 118 * 14; b.line(Math.round(20 - h1), y, Math.round(20 + h2), y + 10, M[4]); b.line(Math.round(20 + h1), y, Math.round(20 - h2), y + 10, M[3]); }
    b.vline(20, 0, 10, M[5]); b.set(20, 0, N.red); g.set(20, 0, N.red);
    for (const y of [30, 60]) { b.rect(15, y, 10, 6, hex('#f3ead6')); b.vline(25, y, y + 5, M[2]); }
    return done(b, g, 20, 127);
  });
  ART.tent = (color = '#ff8f3a') => PX.cached('tent:' + color, () => {
    const C = R5(color); const b = PX.buf(64, 52);
    b.poly([[4, 44], [32, 4], [60, 44]], (x, y) => (Math.floor((x - 4) / 8) & 1 ? C[x < 32 ? 4 : 2] : hex(x < 32 ? '#f3ead6' : '#d8cdb8')));
    b.poly([[24, 44], [32, 22], [40, 44]], hex('#2a1d26'));
    b.vline(32, 0, 5, M[4]); b.set(33, 1, N.pink); b.set(34, 1, N.pink); b.set(34, 2, N.pink);
    b.rect(2, 44, 60, 3, C[1]);
    return done(b, null, 32, 46);
  });
  ART.waterTower = () => PX.cached('wtower', () => {
    const b = PX.buf(80, 150), g = PX.buf(80, 150);
    for (const x of [12, 30, 50, 68]) { b.rect(x - 1, 60, 3, 88, M[3]); b.vline(x - 1, 60, 147, M[5]); }
    for (let y = 70; y < 145; y += 18) { b.line(11, y, 67, y + 16, M[2]); b.line(67, y, 11, y + 16, M[2]); }
    box(b, 4, 18, 72, 44, 10, RAMPS.rust);
    b.poly([[2, 20], [40, 2], [78, 20]], (x, y) => rampPick(RAMPS.roofS, clamp(0.6 - (y - 2) / 18 * 0.4), x, y));
    b.rect(14, 38, 52, 12, hex('#1a1426'));
    PX.text(b, 'SOMMET', 22, 40, N.pink); PX.text(g, 'SOMMET', 22, 40, N.pink);
    for (let i = 6; i < 74; i += 5) { const c = [N.yellow, N.cyan, N.pink][(i / 5) % 3 | 0]; b.set(i, 62, c); g.set(i, 62, c); }
    return done(b, g, 40, 147);
  });
  ART.press = () => PX.cached('press', () => {
    const b = PX.buf(56, 64), g = PX.buf(56, 64);
    box(b, 4, 20, 48, 36, 8, R5('#4f7fe0'));
    b.rect(14, 2, 28, 20, M[4]); b.rect(16, 4, 24, 16, M[2]); b.vline(28, 0, 22, M[6]);
    b.ellipse(28, 40, 12, 5, hex('#16141c')); b.ellipse(28, 40, 3, 1.5, N.pink);
    b.rect(8, 30, 6, 4, hex('#1a1426')); b.set(9, 31, N.green); g.set(9, 31, N.green); b.set(11, 31, N.red); g.set(11, 31, N.red);
    PX.text3(b, 'PRESS', 30, 30, hex('#f3ead6'));
    return done(b, g, 28, 61);
  });
  ART.chalkboard = (lines = 3) => PX.cached('chalk:' + lines, () => {
    const b = PX.buf(58, 44);
    for (const x of [6, 50]) b.rect(x, 26, 3, 16, WD[3]);
    b.rect(2, 2, 54, 28, WD[3]); b.rect(4, 4, 50, 24, hex('#24352c'));
    for (let l = 0; l < lines; l++) for (let x = 7; x < 50; x++) if (PX.hash2(x >> 1, l, 9) < 0.7) b.set(x, 8 + l * 6, hex('#d8e0d0'));
    b.ellipse(44, 20, 5, 5, (x, y, dx, dy) => Math.abs(Math.hypot(dx, dy) - 0.8) < 0.22 ? hex('#ffd84f') : 0);
    return done(b, null, 29, 42);
  });
  ART.campfire = () => PX.cached('fire', () => [0, 1, 2].map(f => {
    const b = PX.buf(24, 26), g = PX.buf(24, 26);
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; b.ellipse(12 + Math.cos(a) * 9, 21 + Math.sin(a) * 3.5, 2.5, 2, ST[4 + (k & 1)]); }
    b.line(6, 21, 18, 18, WD[3]); b.line(6, 18, 18, 21, WD[2]);
    const fl = [[12, 6 + f], [9, 10 - f], [15, 9 + (f & 1)]];
    for (const [x, y] of fl) { b.poly([[x - 3, 19], [x, y], [x + 3, 19]], N.orange); b.poly([[x - 1, 19], [x, y + 4], [x + 1, 19]], N.yellow); g.poly([[x - 3, 19], [x, y], [x + 3, 19]], N.orange); }
    return { cv: b.canvas(), glow: g.canvas() };
  }));
  ART.bunting = null; // dessiné par le moteur (guirlandes)

  /* --- marqueur de découverte : étincelle (4 images) --- */
  ART.sparkle = function (color = '#fff6c8') {
    return PX.cached('spark:' + color, () => [0, 1, 2, 3].map(f => {
      const b = PX.buf(9, 9); const c = hex(color), c2 = mix(c, hex('#ffffff'), 0.6) | 0xff000000;
      const r = [1, 2, 3, 2][f];
      for (let k = -r; k <= r; k++) { b.set(4 + k, 4, Math.abs(k) === r ? c : c2); b.set(4, 4 + k, Math.abs(k) === r ? c : c2); }
      if (f === 2) { b.set(3, 3, c); b.set(5, 5, c); b.set(3, 5, c); b.set(5, 3, c); }
      return b.canvas();
    }));
  };
  /* icônes de type (bulle au-dessus d'un élément) */
  ART.icon = function (kind) {
    return PX.cached('icon:' + kind, () => {
      const b = PX.buf(11, 11);
      const col = { concept: '#ffd84f', ressource: '#52f2ff', experience: '#ff8f3a', defi: '#a66bff', jeu: '#ff4fa0', pnj: '#f3ead6', objet: '#7cc46a', secret: '#e6c06a' }[kind] || '#ffffff';
      const c = hex(col), k = hex('#1a1426');
      const P = {
        concept: ['00111100', '01111110', '01111110', '01111110', '00111100', '00011000', '00111100', '00011000'],
        ressource: ['11111110', '10000010', '10111010', '10000010', '10111010', '10000010', '11111110', '00000000'],
        experience: ['00011000', '00111100', '01111110', '11011011', '00011000', '00011000', '00111100', '00000000'],
        defi: ['01111110', '11000011', '00000110', '00011100', '00011000', '00000000', '00011000', '00000000'],
        jeu: ['01111110', '11111111', '11011011', '10000001', '11011011', '11111111', '01100110', '00000000'],
        pnj: ['11111111', '10000001', '10100101', '10000001', '11111111', '00110000', '01100000', '00000000'],
        objet: ['00111100', '01000010', '11111111', '10011001', '10011001', '10000001', '11111111', '00000000'],
        secret: ['00011000', '00111100', '11111111', '01111110', '00111100', '01100110', '01000010', '00000000']
      }[kind] || [];
      for (let y = 0; y < P.length; y++) for (let x = 0; x < 8; x++) if (P[y][x] === '1') b.set(x + 1, y + 1, c);
      b.outline(k, { diag: true });
      return b.canvas();
    });
  };
})();

/* --- compléments : train, rails, cordon de club, télescope, mur d'affiches, massif de fleurs --- */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const M = RAMPS.metal, WD = RAMPS.wood, N = PX.NEON, INK = PX.INK;
  const R5 = h => PX.rampFrom(h, 6);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function fin(b, g, ax, ay) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return { cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }; }
  ART.rails = function (len) {
    return PX.cached('rails:' + len, () => {
      const b = PX.buf(len, 30);
      for (let x = 0; x < len; x++) for (let y = 4; y < 28; y++) b.set(x, y, rampPick(RAMPS.stoneW, clamp(0.35 + (hash2(x, y, 5) - 0.5) * 0.35), x, y));
      for (let x = 2; x < len; x += 9) { b.rect(x, 6, 5, 20, WD[3]); b.hline(x, x + 4, 6, WD[5]); b.hline(x, x + 4, 25, WD[1]); }
      for (const y of [9, 21]) { b.hline(0, len - 1, y, M[7]); b.hline(0, len - 1, y + 1, M[4]); b.hline(0, len - 1, y + 2, M[1]); }
      return b.canvas();
    });
  };
  ART.train = function (color = '#3f7a55') {
    return PX.cached('train:' + color, () => {
      const w = 200, H = 70; const b = PX.buf(w + 2, H), g = PX.buf(w + 2, H);
      const C = R5(color);
      ART.box(b, 1, 2, w, 44, 14, C);
      for (let x = 1; x < w; x += 4) b.set(x, 3, C[5]);
      b.rect(1, 40, w, 4, hex('#e8c86a')); b.hline(1, w, 40, hex('#fff0b0'));
      for (let k = 0; k < 7; k++) { const x = 12 + k * 26; b.rect(x, 22, 18, 13, hex('#1d2a40')); b.rect(x + 1, 23, 16, 11, hex('#2b3a58')); b.line(x + 3, 32, x + 9, 24, hex('#8fb0c4')); g.rect(x + 1, 23, 16, 11, hex('#ffcf7a')); g.line(x + 3, 32, x + 9, 24, 0); }
      PX.text3(b, '122', 16, 50, hex('#e8e2d6'));
      for (const x of [30, 60, 140, 170]) b.ellipse(x, 60, 7, 5, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.45 ? M[5] : hex('#16141c'));
      b.rect(1, 52, w, 4, C[0]);
      return fin(b, g, Math.round(w / 2), 64);
    });
  };
  ART.rope = function (len = 64) {
    return PX.cached('rope:' + len, () => {
      const b = PX.buf(len + 4, 24);
      for (let x = 2; x <= len + 2; x += len / 2) { b.vline(Math.round(x), 4, 21, hex('#e6c06a')); b.vline(Math.round(x) + 1, 4, 21, hex('#a8843a')); b.ellipse(Math.round(x) + 0.5, 3, 2, 2, hex('#fff0b0')); b.rect(Math.round(x) - 2, 20, 6, 2, hex('#8a6a2a')); }
      for (let x = 2; x < len + 2; x++) { const u = ((x - 2) % (len / 2)) / (len / 2); const y = 6 + Math.round(Math.sin(u * Math.PI) * 6); b.set(x, y, hex('#b0204a')); b.set(x, y + 1, hex('#701230')); }
      return fin(b, null, Math.round(len / 2) + 2, 21);
    });
  };
  ART.telescope = () => PX.cached('tele', () => {
    const b = PX.buf(24, 34);
    b.line(12, 18, 5, 31, M[3]); b.line(12, 18, 19, 31, M[3]); b.line(12, 18, 12, 31, M[2]);
    for (let k = 0; k < 14; k++) { const x = 5 + k, y = 16 - Math.round(k * 0.6); b.rect(x, y, 2, 4 - (k > 10 ? 1 : 0), k < 3 ? M[6] : M[4]); b.set(x, y, M[7]); }
    b.rect(17, 5, 4, 5, M[2]);
    return fin(b, null, 12, 31);
  });
  ART.posterWall = function (seed = 1, w = 64) {
    return PX.cached('pwall:' + seed + ':' + w, () => {
      const b = PX.buf(w + 2, 46); const rng = PX.rng(seed);
      for (let y = 4; y < 40; y++) for (let x = 1; x <= w; x++) { const row = Math.floor(y / 5), off = (row & 1) * 5, lx = (x + off) % 10; b.set(x, y, (y % 5 === 0 || lx === 0) ? RAMPS.brick[1] : RAMPS.brick[3 + (hash2((x + off) / 10 | 0, row, 3) < 0.4 ? 1 : 0)]); }
      b.rect(0, 2, w + 2, 3, RAMPS.stone[5]); b.hline(0, w + 1, 2, RAMPS.stone[7]);
      const cols = ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a', '#f3ead6', '#7cc46a'];
      for (let x = 4; x < w - 8; x += 12) {
        const pw = 11, ph = 15 + rng.int(0, 4), py = 8 + rng.int(0, 6), C = R5(rng.pick(cols));
        b.rect(x, py, pw, ph, C[3]); b.hline(x, x + pw - 1, py, C[5]);
        const k = rng.int(0, 3);
        if (k === 0) b.ellipse(x + 5.5, py + 6, 3.5, 3.5, hex('#1a1426')), b.ellipse(x + 5.5, py + 6, 1, 1, C[5]);
        else if (k === 1) for (let i = 0; i < pw - 2; i++) b.set(x + 1 + i, py + 7 + Math.round(Math.sin(i) * 2), hex('#1a1426'));
        else { b.rect(x + 2, py + 3, pw - 4, 5, hex('#1a1426')); }
        b.hline(x + 1, x + pw - 3, py + ph - 4, hex('#1a1426')); b.hline(x + 1, x + pw - 5, py + ph - 2, hex('#1a1426'));
        if (rng() < 0.3) b.set(x + pw - 1, py + ph - 1, hex('#e8e2d6'));
      }
      b.rect(1, 40, w, 4, RAMPS.stone[3]);
      return fin(b, null, Math.round(w / 2) + 1, 43);
    });
  };
  ART.flowerBed = function (col, r = 40) {
    return PX.cached('fbed:' + col + r, () => {
      const n = r * 2 + 4, b = PX.buf(n, Math.round(n * 0.62));
      const C = PX.rampFrom(col, 5), cy = b.h / 2;
      b.ellipse(n / 2, cy, r + 1, r * 0.6 + 1, RAMPS.wood[2]);
      b.ellipse(n / 2, cy, r, r * 0.6, (x, y) => rampPick(RAMPS.dirt, 0.3 + hash2(x, y, 4) * 0.15, x, y));
      for (let k = 0; k < r * 2.2; k++) { const a = hash2(k, 1, r) * 6.28, d = Math.sqrt(hash2(k, 2, r)) * 0.85; const x = n / 2 + Math.cos(a) * r * d, y = cy + Math.sin(a) * r * 0.6 * d; b.set(x, y + 1, RAMPS.grass[3]); b.set(x, y, C[3]); b.set(x - 1, y, C[2]); b.set(x + 1, y, C[2]); b.set(x, y - 1, C[4]); }
      return b.canvas();
    });
  };
  ART.stage = function (w = 160) {
    return PX.cached('stage:' + w, () => {
      // portique de scène : deux mâts et une poutre à projecteurs
      const H = 92; const b = PX.buf(w + 4, H), g = PX.buf(w + 4, H);
      for (const x of [3, w - 3]) { for (let y = 8; y < H - 2; y++) { b.set(x, y, M[5]); b.set(x + 2, y, M[2]); if (y % 6 === 0) { b.set(x + 1, y, M[6]); } } b.rect(x - 2, H - 4, 8, 3, M[2]); }
      for (let x = 3; x < w; x++) { b.set(x, 6, M[6]); b.set(x, 11, M[2]); if (x % 6 === 0) b.vline(x, 7, 10, M[4]); }
      const cols = [N.pink, N.cyan, N.yellow, N.violet, N.orange];
      for (let k = 0; k < 7; k++) { const x = 16 + k * (w - 30) / 6; b.rect(Math.round(x) - 3, 12, 7, 6, M[1]); b.rect(Math.round(x) - 2, 17, 5, 2, cols[k % 5]); g.rect(Math.round(x) - 2, 17, 5, 2, cols[k % 5]); }
      return fin(b, g, Math.round(w / 2) + 2, H - 2);
    });
  };
})();

/* --- compléments 2 : cordon vertical, coffre à objet, plaque, bouche d'égout, stand de marché --- */
(function () {
  'use strict';
  const { RAMPS, hex } = PX; const M = RAMPS.metal, WD = RAMPS.wood, INK = PX.INK, N = PX.NEON;
  const R5 = h => PX.rampFrom(h, 6);
  function fin(b, g, ax, ay) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return { cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }; }
  ART.ropeV = (len = 80) => PX.cached('ropeV:' + len, () => {
    const b = PX.buf(12, len + 26);
    for (const y of [22, len + 22]) { b.vline(5, y - 18, y, hex('#e6c06a')); b.vline(6, y - 18, y, hex('#a8843a')); b.ellipse(5.5, y - 19, 2, 2, hex('#fff0b0')); b.rect(3, y - 1, 6, 2, hex('#8a6a2a')); }
    for (let y = 8; y < len + 8; y++) { const u = (y - 8) / len; const x = 5 + Math.round(Math.sin(u * Math.PI) * 3); b.set(x, y, hex('#b0204a')); b.set(x + 1, y, hex('#701230')); }
    return fin(b, null, 6, len + 23);
  });
  ART.chest = (color = '#e6c06a', open = false) => PX.cached('chest:' + color + open, () => {
    const b = PX.buf(22, 20); const C = R5(color);
    ART.box(b, 1, open ? 6 : 2, 20, 10, open ? 4 : 6, WD);
    if (!open) { b.hline(1, 20, 5, C[3]); b.rect(9, 5, 4, 4, C[4]); b.set(10, 7, INK); }
    else { b.rect(2, 1, 18, 5, WD[2]); b.rect(4, 6, 14, 3, C[5]); }
    for (const x of [3, 18]) b.vline(x, open ? 6 : 2, 17, C[2]);
    return fin(b, null, 11, 18);
  });
  ART.plaque = (color = '#3f7a55') => PX.cached('plaque:' + color, () => {
    const b = PX.buf(16, 22); const C = R5(color);
    b.vline(7, 8, 20, WD[2]); b.vline(8, 8, 20, WD[3]);
    b.rect(1, 1, 14, 10, C[3]); b.hline(1, 14, 1, C[5]); b.hline(1, 14, 10, C[1]);
    for (let k = 0; k < 3; k++) b.hline(3, 9 + (k % 2) * 3, 4 + k * 2, hex('#f3ead6'));
    return fin(b, null, 8, 20);
  });
  ART.manhole = () => PX.cached('manhole', () => { const b = PX.buf(18, 12); b.ellipse(9, 6, 8, 5, M[2]); b.ellipse(9, 6, 6.5, 3.8, M[3]); for (let x = 4; x < 15; x += 2) b.vline(x, 3, 9, M[2]); return b.canvas(); });
  ART.stall = (color = '#c0405a') => PX.cached('stall:' + color, () => {
    const C = R5(color); const b = PX.buf(56, 50);
    for (const x of [4, 50]) { b.vline(x, 8, 46, WD[2]); b.vline(x + 1, 8, 46, WD[4]); }
    for (let j = 0; j < 10; j++) for (let i = 0; i < 56; i++) b.set(i, 4 + j, (Math.floor(i / 7) & 1) ? C[j < 3 ? 4 : 3] : hex(j < 3 ? '#fff6e8' : '#efe3cc'));
    for (let i = 0; i < 56; i += 7) b.ellipse(i + 3.5, 14, 3.5, 2, (Math.floor(i / 7) & 1) ? C[2] : hex('#d8cdb8'));
    ART.box(b, 3, 28, 50, 14, 6, WD);
    const cols = ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a', '#7cc46a', '#f3ead6'];
    for (let k = 0; k < 8; k++) { const c = R5(cols[k % 7]); b.rect(6 + k * 6, 24 - (k % 3), 5, 7, c[3]); b.hline(6 + k * 6, 10 + k * 6, 24 - (k % 3), c[5]); }
    return fin(b, null, 28, 47);
  });
  ART.speakerStack = () => PX.cached('spkstack', () => {
    const a = ART.speaker(2), s = ART.speaker(0);
    const frames = [0, 1].map(f => { const c = document.createElement('canvas'); c.width = a.w; c.height = a.h + s.h - 4; const x = c.getContext('2d'); x.drawImage(s.frames[f], Math.round((a.w - s.w) / 2), 0); x.drawImage(a.frames[f], 0, s.h - 4); return c; });
    return { frames, w: a.w, h: a.h + s.h - 4, ax: a.ax, ay: a.h + s.h - 6 };
  });
})();

/* --- compléments 3 : vie de quartier --- */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX; const M = RAMPS.metal, WD = RAMPS.wood, INK = PX.INK, N = PX.NEON;
  const R5 = h => PX.rampFrom(h, 6); const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function fin(b, g, ax, ay) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return { cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }; }
  ART.mailbox = (c = '#ffd84f') => PX.cached('mail:' + c, () => { const b = PX.buf(12, 22); const C = R5(c); b.vline(5, 9, 20, WD[2]); b.vline(6, 9, 20, WD[4]); b.rect(1, 3, 10, 7, C[3]); b.hline(1, 10, 3, C[5]); b.rect(3, 6, 6, 1, C[1]); return fin(b, null, 6, 20); });
  ART.morris = (seed = 1) => PX.cached('morris:' + seed, () => {
    const b = PX.buf(30, 64); const rng = PX.rng(seed); const G = R5('#2f6a49');
    b.rect(3, 10, 24, 48, G[2]);
    const cols = ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a', '#f3ead6', '#e25a5a'];
    for (let k = 0; k < 6; k++) { const x = 4 + (k % 3) * 8, y = 13 + Math.floor(k / 3) * 21, C = R5(rng.pick(cols)); b.rect(x, y, 7, 18, C[3]); b.hline(x, x + 6, y, C[5]); b.rect(x + 1, y + 3, 5, 4, hex('#1a1426')); b.hline(x + 1, x + 5, y + 10, hex('#1a1426')); b.hline(x + 1, x + 4, y + 13, hex('#1a1426')); }
    for (let y = 10; y < 58; y++) { b.set(3, y, PX.mix(b.get(3, y), hex('#ffffff'), 0.25) | 0xff000000); b.set(26, y, PX.mix(b.get(26, y), INK, 0.4) | 0xff000000); b.set(25, y, PX.mix(b.get(25, y), INK, 0.25) | 0xff000000); }
    b.ellipse(15, 9, 14, 4, G[3]); b.ellipse(15, 7, 11, 3, G[4]); b.ellipse(15, 3, 5, 3, G[4]); b.set(15, 0, G[5]);
    b.rect(2, 57, 26, 4, G[1]);
    return fin(b, null, 15, 60);
  });
  ART.laundry = (seed = 1) => PX.cached('laundry:' + seed, () => {
    const b = PX.buf(80, 40); const rng = PX.rng(seed);
    for (const x of [2, 77]) { b.vline(x, 4, 38, WD[3]); b.vline(x + 1, 4, 38, WD[5]); b.hline(x - 2, x + 3, 5, WD[4]); }
    for (let x = 4; x < 77; x++) b.set(x, 7 + Math.round(Math.sin((x - 4) / 73 * Math.PI) * 4), hex('#e8e2d6'));
    const cols = ['#f3ead6', '#4f7fe0', '#e25a5a', '#ffd84f', '#7cc46a', '#ff8fb0'];
    for (let x = 8; x < 70; x += 12 + rng.int(0, 4)) { const y = 8 + Math.round(Math.sin((x - 4) / 73 * Math.PI) * 4); const C = R5(rng.pick(cols)); const w = rng.int(7, 10), hh = rng.int(9, 15); b.rect(x, y, w, hh, C[3]); b.vline(x, y, y + hh - 1, C[4]); b.vline(x + w - 1, y, y + hh - 1, C[1]); if (rng() < 0.5) b.rect(x - 2, y, 2, 5, C[3]), b.rect(x + w, y, 2, 5, C[3]); }
    return fin(b, null, 40, 38);
  });
  ART.car = (c = '#e25a5a', seed = 1) => PX.cached('car:' + c + seed, () => {
    const b = PX.buf(62, 40); const C = R5(c);
    ART.box(b, 2, 14, 58, 16, 6, C);
    b.poly([[12, 15], [16, 3], [44, 3], [50, 15]], (x, y) => C[y < 5 ? 5 : 4]);
    b.poly([[15, 14], [18, 5], [29, 5], [29, 14]], hex('#2b3a58')); b.poly([[32, 14], [32, 5], [43, 5], [47, 14]], hex('#2b3a58'));
    b.line(19, 12, 23, 6, hex('#8fb0c4')); b.line(34, 12, 37, 6, hex('#8fb0c4'));
    b.rect(2, 22, 4, 3, hex('#ffe7a8')); b.rect(56, 22, 4, 3, hex('#e25a5a'));
    for (const x of [14, 48]) b.ellipse(x, 33, 6, 5, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.45 ? M[5] : hex('#16141c'));
    b.hline(4, 57, 28, C[1]);
    return fin(b, null, 31, 37);
  });
  ART.scooter = (c = '#52f2ff') => PX.cached('scoot:' + c, () => { const b = PX.buf(30, 22); const C = R5(c); for (const x of [6, 23]) b.ellipse(x, 17, 4, 4, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.45 ? M[5] : hex('#16141c')); b.poly([[4, 15], [10, 9], [20, 9], [26, 15], [20, 17], [8, 17]], C[3]); b.hline(10, 19, 9, C[5]); b.rect(11, 6, 8, 3, hex('#2a2030')); b.line(23, 14, 21, 2, M[4]); b.hline(18, 24, 2, M[5]); b.set(24, 4, hex('#ffe7a8')); return fin(b, null, 15, 20); });
  ART.busStop = () => PX.cached('bus', () => {
    const b = PX.buf(72, 60), g = PX.buf(72, 60); const C = R5('#2f6f9a');
    for (const x of [4, 66]) { b.rect(x, 10, 3, 46, M[4]); b.vline(x, 10, 55, M[6]); }
    b.rect(2, 4, 68, 7, C[3]); b.hline(2, 69, 4, C[5]); b.hline(2, 69, 10, C[1]);
    b.rect(8, 14, 56, 30, hex('#9cc0d0')); for (let y = 14; y < 44; y++) for (let x = 8; x < 64; x++) if ((x + y) % 23 < 2) b.set(x, y, hex('#d8eef4'));
    b.rect(44, 16, 16, 22, hex('#ffd84f')); g.rect(44, 16, 16, 22, hex('#ffcf7a')); PX.text3(b, 'BUS', 46, 18, hex('#1a1426')); b.hline(46, 57, 26, hex('#1a1426')); b.hline(46, 55, 29, hex('#1a1426'));
    ART.box(b, 12, 42, 26, 4, 4, WD);
    return fin(b, g, 36, 57);
  });
  ART.waterfall = (h = 64, w = 64) => PX.cached('wfall:' + h + ':' + w, () => [0, 1, 2, 3].map(f => {
    const b = PX.buf(w, h + 14); const WA = RAMPS.water;
    for (let y = 0; y < h; y++) for (let x = 3; x < w - 3; x++) {
      const streak = PX.noise(x / 2.2, (y - f * 6) / 9, 7);
      let v = 0.62 + streak * 0.35 - (x < 6 || x > w - 7 ? 0.3 : 0);
      b.set(x, y, rampPick(WA, clamp(v), x, y));
    }
    for (let k = 0; k < 30; k++) { const x = 2 + ((k * 13 + f * 5) % (w - 4)), y = h - 4 + ((k * 7 + f * 3) % 14); b.ellipse(x, y, 3, 2, WA[9]); }
    return b.canvas();
  }));
  ART.camelotWheel = function (R = 210) {
    return PX.cached('camelot:' + R, () => {
      const n = R * 2 + 4, b = PX.buf(n, n);
      const HUES = ['#ff4f6a', '#ff7a45', '#ffb03a', '#ffe14a', '#c6ec4a', '#6fdc5a', '#45d6a0', '#3fc8e0', '#4f9aff', '#7a6bff', '#b05aff', '#ff4fc8'];
      const c = n / 2;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dx = x + 0.5 - c, dy = (y + 0.5 - c), r = Math.hypot(dx, dy) / R; if (r > 1) continue;
        const a = (Math.atan2(dy, dx) + Math.PI / 2 + Math.PI * 2 + Math.PI / 12) % (Math.PI * 2);
        const seg = Math.floor(a / (Math.PI * 2) * 12) % 12, fa = (a / (Math.PI * 2) * 12) % 1;
        let col = 0;
        if (r > 0.95) col = rampPick(RAMPS.leaf, 0.35 + hash2(x >> 1, y >> 1, 3) * 0.3, x, y);
        else if (r > 0.92) col = RAMPS.wood[2];
        else if (r < 0.3) { col = 0; continue; }
        else if (r < 0.36) col = rampPick(RAMPS.stoneW, 0.55 + hash2(x, y, 1) * 0.2, x, y);
        else if (fa < 0.035 || fa > 0.965) col = RAMPS.stoneW[4];
        else if (Math.abs(r - 0.64) < 0.02) col = RAMPS.stoneW[5];
        else {
          const C = PX.rampFrom(HUES[seg], 5);
          const inner = r < 0.64;
          const vo = PX.voronoi(x, y, 4, seg + 3);
          let v = (inner ? 0.42 : 0.6) + (vo.d1 < 1.4 ? 0.22 : 0) - (vo.d2 - vo.d1 < 0.8 ? 0.18 : 0);
          col = hash2(vo.id, 2, 3) < 0.15 ? RAMPS.grass[3] : C[Math.max(0, Math.min(4, Math.round(v * 4)))];
        }
        b.set(x, y, col);
      }
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
        for (const [rr, l] of [[0.5, 'A'], [0.79, 'B']]) {
          const s = `${k === 0 ? 12 : k}${l}`, tx = c + Math.cos(a) * R * rr - s.length * 2, ty = c + Math.sin(a) * R * rr - 2;
          b.rect(Math.round(tx) - 1, Math.round(ty) - 1, s.length * 4 + 1, 7, hex('#fff6e8'));
          PX.text3(b, s, Math.round(tx), Math.round(ty), hex('#1a1426'));
        }
      }
      return b.canvas();
    });
  };
  ART.vegPatch = (w = 96, h = 64, seed = 1) => PX.cached('veg:' + w + h + seed, () => {
    const b = PX.buf(w, h); const rng = PX.rng(seed);
    b.rect(0, 0, w, h, RAMPS.wood[2]);
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) b.set(x, y, rampPick(RAMPS.dirt, 0.25 + ((y % 12) < 6 ? 0.08 : 0) + hash2(x, y, seed) * 0.12, x, y));
    const cols = ['#7cc46a', '#94be58', '#e25a5a', '#ff9a4a', '#c6db7c'];
    for (let row = 0; row < Math.floor((h - 4) / 12); row++) { const C = R5(rng.pick(cols)); for (let x = 6; x < w - 6; x += 8) { const y = 6 + row * 12; b.ellipse(x, y, 3.2, 2.6, (xx, yy, dx, dy) => C[dy < 0 ? 4 : 2]); b.set(x, y - 2, RAMPS.grass[6]); } }
    return b.canvas();
  });
  ART.puddle = (seed = 1) => PX.cached('puddle:' + seed, () => { const b = PX.buf(30, 14); PX.shadeBlob(b, 15, 7, 13, 5, RAMPS.water.slice(3, 9), { amb: 0.2 }); b.hline(8, 14, 5, RAMPS.water[9]); return b.canvas(); });
  ART.lightTruss = null;
})();

/* --- poteau électrique (les câbles sont tirés par le moteur) --- */
(function () {
  'use strict';
  const { RAMPS, hex } = PX; const WD = RAMPS.wood, M = RAMPS.metal, INK = PX.INK;
  ART.pole = () => PX.cached('pole', () => {
    const b = PX.buf(30, 104);
    b.rect(13, 6, 4, 96, WD[3]); b.vline(13, 6, 101, WD[5]); b.vline(16, 6, 101, WD[1]);
    for (const y of [10, 20]) { b.rect(3, y, 24, 3, WD[4]); b.hline(3, 26, y, WD[6]); for (const x of [4, 10, 20, 26]) { b.rect(x - 1, y - 3, 3, 3, hex('#e8e2d6')); } }
    b.rect(18, 30, 8, 10, M[4]); b.hline(18, 25, 30, M[6]); b.rect(19, 32, 6, 6, M[2]);
    for (let y = 50; y < 96; y += 7) b.hline(12, 17, y, WD[2]);
    b.rect(11, 70, 8, 12, hex('#e8d8a0')); b.rect(12, 72, 6, 2, hex('#c0405a')); b.rect(12, 76, 6, 1, INK);
    b.outline(INK, { sides: 'lrb' });
    return { cv: b.canvas(), w: 30, h: 104, ax: 15, ay: 101 };
  });
})();

/* panneau d'interprétation (pupitre illustré) : porteur par défaut des ressources */
(function () {
  'use strict';
  const { RAMPS, hex } = PX; const WD = RAMPS.wood, INK = PX.INK;
  ART.interpBoard = (seed = 1) => PX.cached('interp:' + seed, () => {
    const b = PX.buf(34, 34); const rng = PX.rng(seed);
    for (const x of [7, 25]) { b.rect(x, 14, 3, 18, WD[3]); b.vline(x, 14, 31, WD[5]); }
    b.poly([[2, 16], [6, 3], [28, 3], [32, 16]], WD[4]); b.hline(6, 27, 3, WD[6]);
    b.poly([[5, 14], [8, 5], [26, 5], [29, 14]], hex('#f1e6cc'));
    const C = PX.rampFrom(rng.pick(['#4f9aff', '#7cc46a', '#ff8f3a', '#a66bff', '#e25a5a']), 5);
    b.rect(10, 6, 7, 5, C[3]); b.rect(11, 7, 2, 2, C[4]);
    for (let k = 0; k < 3; k++) b.hline(18, 25 - k, 7 + k * 2, hex('#6a5a5a'));
    b.hline(10, 26, 12, hex('#8a7a7a'));
    b.outline(INK, { sides: 'lrb' });
    return { cv: b.canvas(), w: 34, h: 34, ax: 17, ay: 31 };
  });
})();
