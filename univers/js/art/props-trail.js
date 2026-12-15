/* Kit Trail : arches de départ, ravitaillements, balisage, cairns, panneaux de randonnée, croix de sommet,
   table d'orientation, manche à air, chronomètre géant, rondins, refuges (via ART.building, mur 'stone'),
   glacier, lac gelé, hamac, portique, roue à aubes, bornes. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex, mix } = PX;
  const ART = window.ART;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stoneW, INK = PX.INK, N = PX.NEON;
  const R5 = h => PX.rampFrom(h, 6); const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function fin(b, g, ax, ay, extra) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {}); }

  /* arche de départ / d'arrivée : bois ou gonflable */
  ART.startArch = (label = 'DÉPART', kind = 'wood', color = '#e25a5a', w = 150) => PX.cached('arch:' + label + kind + color + w, () => {
    const H = 96; const b = PX.buf(w + 4, H); const C = R5(color);
    if (kind === 'wood') {
      for (const x of [6, w - 8]) { b.rect(x, 10, 8, H - 12, WD[3]); b.vline(x, 10, H - 3, WD[5]); b.vline(x + 7, 10, H - 3, WD[1]); for (let y = 20; y < H; y += 12) b.hline(x, x + 7, y, WD[2]); }
      b.rect(2, 6, w, 16, WD[4]); b.hline(2, w + 1, 6, WD[6]); b.hline(2, w + 1, 21, WD[1]);
      const tw = PX.textWidth(label); PX.text(b, label, 2 + Math.round((w - tw) / 2), 10, hex('#fff1cf'), { shadow: WD[1] });
      for (let x = 10; x < w - 6; x += 9) { b.set(x, 24, C[3]); b.line(x, 24, x + 4, 30, C[3]); b.line(x + 8, 24, x + 4, 30, C[2]); }
    } else {
      // gonflable : boudins arrondis, bandeau sponsor
      const t = 14;
      for (let y = 0; y < H - 2; y++) for (let x = 0; x < w; x++) {
        const inLeft = x < t && y > t / 2, inRight = x >= w - t && y > t / 2, inTop = y < t + 4;
        if (!(inLeft || inRight || inTop)) continue;
        let u = inTop && !(inLeft || inRight) ? (y / (t + 4)) : (inLeft ? x / t : (x - (w - t)) / t);
        let v = 0.75 - Math.abs(u - 0.35) * 0.9;
        b.set(x + 2, y + 2, rampPick(C, clamp(v), x, y, 0.4));
      }
      b.rect(t + 6, 4, w - 2 * t - 8, 13, hex('#fff6e8'));
      const tw = PX.textWidth(label); PX.text(b, label, 2 + Math.round((w - tw) / 2), 7, C[1]);
      for (const x of [4, w - t + 2]) b.hline(x, x + t - 4, H - 3, hex('#2a2238'));
    }
    return fin(b, null, Math.round(w / 2) + 2, H - 2, { inner: w });
  });

  /* tente de ravitaillement avec table, gobelets, fruits */
  ART.aidTent = (color = '#3f7a55', label = 'RAVITO') => PX.cached('aid:' + color + label, () => {
    const w = 112, H = 78; const b = PX.buf(w + 4, H); const C = R5(color);
    for (const x of [6, w - 4]) b.vline(x, 18, H - 4, M[4]);
    for (let j = 0; j < 20; j++) { const inset = Math.round((20 - j) * 0.6); for (let i = -inset + 2; i < w + inset; i++) b.set(i + 2, j + 2, (Math.floor((i + 40) / 10) & 1) ? C[j < 4 ? 4 : 3] : hex(j < 4 ? '#fff6e8' : '#efe3cc')); }
    for (let i = 0; i < w; i += 10) b.ellipse(i + 7, 22, 5, 2.5, (Math.floor((i + 40) / 10) & 1) ? C[2] : hex('#d8cdb8'));
    b.rect(30, 6, PX.textWidth(label) + 8, 11, hex('#fff6e8')); PX.text(b, label, 34, 8, C[1]);
    ART.box(b, 10, 44, w - 16, 14, 10, WD);
    for (let x = 14; x < w - 10; x += 7) { b.rect(x, 46 + (x % 3), 3, 4, x % 14 ? hex('#f3ead6') : hex('#52f2ff')); }
    b.ellipse(30, 48, 4, 3, hex('#ff9a4a')); b.ellipse(36, 49, 3, 2.5, hex('#e25a5a')); b.ellipse(78, 48, 5, 3, hex('#ffd84f'));
    b.rect(88, 36, 10, 18, M[5]); b.rect(89, 38, 8, 10, hex('#52a8ff')); b.set(92, 50, M[2]);
    return fin(b, null, Math.round(w / 2) + 2, H - 3);
  });

  /* balisage */
  ART.trailPost = (cols = ['#e8402e', '#f3ead6']) => PX.cached('tpost:' + cols.join(), () => {
    const b = PX.buf(10, 34);
    b.rect(3, 4, 4, 28, WD[3]); b.vline(3, 4, 31, WD[5]); b.vline(6, 4, 31, WD[1]);
    b.rect(3, 6, 4, 3, hex(cols[1])); b.rect(3, 9, 4, 3, hex(cols[0]));
    b.ellipse(5, 4, 2.5, 1.5, WD[5]);
    return fin(b, null, 5, 31);
  });
  ART.markRock = (seed = 1) => PX.cached('mrock:' + seed, () => {
    const r = ART.rock(seed, 10); const c = document.createElement('canvas'); c.width = r.w; c.height = r.h; const x = c.getContext('2d'); x.drawImage(r.cv, 0, 0);
    x.fillStyle = '#f3ead6'; x.fillRect(Math.round(r.w / 2) - 3, r.h - 15, 6, 2); x.fillStyle = '#e8402e'; x.fillRect(Math.round(r.w / 2) - 3, r.h - 13, 6, 2);
    return { cv: c, w: r.w, h: r.h, ax: r.ax, ay: r.ay };
  });
  ART.cairn = (seed = 1) => PX.cached('cairn:' + seed, () => {
    const b = PX.buf(26, 40); const rng = PX.rng(seed);
    let y = 36;
    for (let k = 0; k < 6; k++) { const rw = 10 - k * 1.2 + rng() * 2, rh = 3.2 + rng() * 1.4; PX.shadeBlob(b, 13 + (rng() - 0.5) * 3, y - rh, rw, rh, ST, { amb: 0.12, tex: (xx, yy) => (hash2(xx, yy, seed) - 0.5) * 0.15 }); y -= rh * 1.7; }
    b.outline(ST[0]);
    return { cv: b.canvas(), w: 26, h: 40, ax: 13, ay: 37 };
  });
  /* poteau directionnel de randonnée : plaques jaunes, destinations et temps */
  ART.hikeSign = (lines = [['REFUGE', '1H20'], ['COL', '2H45']]) => PX.cached('hike:' + JSON.stringify(lines), () => {
    const wmax = Math.max(...lines.map(l => PX.textWidth(l[0]) + PX.textWidth(l[1]))) + 22;
    const H = 34 + lines.length * 12; const b = PX.buf(wmax + 8, H);
    const cx = Math.round(wmax / 2) + 4;
    b.rect(cx - 2, 6, 4, H - 8, M[4]); b.vline(cx - 2, 6, H - 3, M[6]); b.vline(cx + 1, 6, H - 3, M[2]);
    b.rect(cx - 10, 1, 20, 6, hex('#fff6e8')); PX.text3(b, 'GR', cx - 5, 1, hex('#e8402e'));
    lines.forEach((l, i) => {
      const y = 9 + i * 12, x0 = 2, w = wmax;
      b.rect(x0, y, w, 10, hex('#f0c43a')); b.hline(x0, x0 + w - 1, y, hex('#ffe07a')); b.hline(x0, x0 + w - 1, y + 9, hex('#b08a20'));
      b.vline(x0 + w, y + 1, y + 8, hex('#f0c43a')); b.vline(x0 + w + 1, y + 3, y + 6, hex('#f0c43a'));
      PX.text(b, l[0], x0 + 3, y + 2, hex('#2a1d1f')); PX.text(b, l[1], x0 + w - PX.textWidth(l[1]) - 3, y + 2, hex('#7a2a20'));
    });
    return fin(b, null, cx, H - 2);
  });
  ART.summitCross = () => PX.cached('cross', () => {
    const b = PX.buf(40, 70);
    b.rect(18, 6, 5, 56, M[5]); b.vline(18, 6, 61, M[7]); b.vline(22, 6, 61, M[2]);
    b.rect(8, 18, 25, 5, M[5]); b.hline(8, 32, 18, M[7]); b.hline(8, 32, 22, M[2]);
    for (let k = 0; k < 6; k++) b.set(12 + k * 3, 25 + (k & 1), [N.red, N.yellow, N.green, N.cyan, '#f3ead6'].map(c => typeof c === 'string' ? hex(c) : c)[k % 5]);
    PX.shadeBlob(b, 20, 64, 12, 4, ST, { amb: 0.2 });
    return fin(b, null, 20, 67);
  });
  ART.orientTable = () => PX.cached('otable', () => {
    const b = PX.buf(40, 34);
    ART.box(b, 14, 18, 12, 12, 3, ST);
    b.ellipse(20, 12, 18, 9, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.86 ? ST[3] : rampPick(R5('#c9a86a'), clamp(0.65 - dy * 0.3), x, y));
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; b.line(20, 12, Math.round(20 + Math.cos(a) * 13), Math.round(12 + Math.sin(a) * 6.5), hex('#5a4030')); }
    b.set(20, 5, hex('#e8402e')); PX.text3(b, 'N', 19, 3, hex('#e8402e'));
    return fin(b, null, 20, 31);
  });
  ART.windsock = () => PX.cached('sock', () => [0, 1, 2].map(f => {
    const b = PX.buf(44, 60);
    b.vline(6, 4, 57, M[5]); b.vline(7, 4, 57, M[3]);
    for (let k = 0; k < 5; k++) { const x0 = 8 + k * 7, wob = Math.round(Math.sin(f * 2 + k) * (k * 0.6)); const hh = 10 - k; b.rect(x0, 6 + wob + (10 - hh) / 2, 7, hh, hex(k % 2 ? '#f3ead6' : '#e8402e')); }
    return fin(b, null, 7, 57).cv;
  }));
  ART.bigClock = (label = 'CHRONO') => PX.cached('clock:' + label, () => [0, 1, 2, 3].map(f => {
    const b = PX.buf(70, 64), g = PX.buf(70, 64);
    for (const x of [10, 56]) b.rect(x, 30, 4, 32, M[4]);
    ART.box(b, 2, 2, 66, 26, 4, R5('#2c2c3a'));
    b.rect(6, 9, 58, 16, hex('#0b0912'));
    const t = ['03:41', '03:42', '03:43', '03:44'][f];
    PX.text(b, t, 9, 13, N.red); PX.text(g, t, 9, 13, N.red);
    PX.text3(b, label, 20, 3, hex('#f3ead6'));
    return fin(b, g, 35, 61);
  }));
  ART.logPile = (seed = 1) => PX.cached('logs:' + seed, () => {
    const b = PX.buf(46, 24);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++) { const cx = 8 + k * 14 + r * 7, cy = 18 - r * 8; b.rect(cx, cy - 4, 30 - r * 6, 8, WD[3]); b.ellipse(cx, cy, 4, 4, (x, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 3) & 1) ? WD[6] : WD[5]); }
    return fin(b, null, 23, 22);
  });
  ART.fallenTree = () => PX.cached('fallen', () => {
    const b = PX.buf(90, 22);
    for (let x = 6; x < 84; x++) for (let y = 6; y < 16; y++) b.set(x, y, rampPick(WD, clamp(0.6 - (y - 6) / 10 * 0.5 + (hash2(x >> 2, y, 3) - 0.5) * 0.2), x, y, 0.4));
    b.ellipse(84, 11, 4, 5, (x, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 3) & 1) ? WD[6] : WD[5]);
    for (let k = 0; k < 6; k++) b.set(12 + k * 11, 5, RAMPS.grass[5]), b.set(13 + k * 11, 4, RAMPS.grass[4]);
    b.line(6, 10, 1, 4, WD[2]); b.line(6, 13, 2, 18, WD[2]);
    return fin(b, null, 45, 19);
  });
  ART.boulder = (seed = 1, r = 22) => ART.rock(seed, r);
  ART.glacier = (w = 220) => PX.cached('glacier:' + w, () => {
    const H = 80; const b = PX.buf(w, H); const I = ['#3a5a8a', '#5a82b0', '#7aa8cc', '#a6cce0', '#cfe6ee', '#eef8fa'].map(hex);
    for (let x = 0; x < w; x++) {
      const top = 6 + Math.round(PX.fbm(x / 24, 1, 5, 2) * 14);
      for (let y = top; y < H; y++) {
        let v = 0.75 - (y - top) / (H - top) * 0.5 + (PX.noise(x / 3, y / 18, 9) - 0.5) * 0.35;
        if (y < top + 4) v = 0.95;
        b.set(x, y, rampPick(I, clamp(v), x, y, 0.5));
      }
    }
    return b.canvas();
  });
  ART.hammock = () => PX.cached('hammock', () => {
    const b = PX.buf(70, 30); const C = R5('#e6a040');
    for (let x = 6; x < 64; x++) { const y = 10 + Math.round(Math.sin((x - 6) / 58 * Math.PI) * 9); for (let k = 0; k < 5; k++) b.set(x, y + k - 2, (Math.floor(x / 4) & 1) ? C[3 - (k > 2 ? 1 : 0)] : hex('#f3ead6')); }
    b.line(2, 4, 6, 10, WD[2]); b.line(68, 4, 64, 10, WD[2]);
    return fin(b, null, 35, 26);
  });
  ART.rig = () => PX.cached('rig', () => {
    const b = PX.buf(80, 70);
    for (const x of [6, 70]) { b.rect(x, 6, 6, 62, WD[3]); b.vline(x, 6, 67, WD[5]); }
    b.rect(4, 6, 74, 6, WD[4]); b.hline(4, 77, 6, WD[6]);
    for (const x of [24, 40, 56]) { b.vline(x, 12, 36, hex('#c9b08a')); b.ellipse(x, 38, 3, 2, M[5]); }
    b.rect(16, 56, 44, 4, WD[4]);
    return fin(b, null, 40, 67);
  });
  ART.waterWheel = () => PX.cached('wheel', () => [0, 1, 2, 3].map(f => {
    const b = PX.buf(72, 76);
    b.ellipse(36, 38, 32, 32, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); const a = Math.atan2(dy, dx) + f * Math.PI / 16; if (d > 0.92) return WD[2]; if (d > 0.82) return WD[4]; if (d < 0.16) return M[4]; return (Math.abs(((a / (Math.PI / 4)) % 1 + 1) % 1 - 0.5) < 0.08) ? WD[5] : 0; });
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + f * Math.PI / 24; const x = 36 + Math.cos(a) * 30, y = 38 + Math.sin(a) * 30; b.rect(Math.round(x) - 3, Math.round(y) - 2, 6, 4, WD[3]); }
    return fin(b, null, 36, 72).cv;
  }));
  ART.minuteStone = (n = 5) => PX.cached('mstone:' + n, () => {
    const b = PX.buf(18, 26);
    ART.box(b, 2, 4, 14, 16, 4, ST); b.ellipse(9, 4, 7, 2.5, ST[6]);
    const s = String(n); PX.text3(b, s, 9 - s.length * 2, 12, hex('#3a2a20'));
    return fin(b, null, 9, 23);
  });
  ART.bell = () => PX.cached('bell', () => { const b = PX.buf(30, 50); b.rect(4, 4, 4, 44, WD[3]); b.rect(22, 4, 4, 44, WD[3]); b.rect(2, 2, 26, 4, WD[5]); b.poly([[9, 12], [21, 12], [24, 30], [6, 30]], (x, y) => rampPick(R5('#e6c06a'), clamp(0.8 - (x - 6) / 18 * 0.6), x, y)); b.ellipse(15, 31, 2, 2, M[3]); return fin(b, null, 15, 47); });
  ART.stretcher = () => PX.cached('stretch', () => { const b = PX.buf(60, 22); b.rect(4, 8, 52, 8, hex('#c0405a')); b.hline(0, 59, 8, WD[3]); b.hline(0, 59, 15, WD[2]); for (const x of [10, 48]) b.vline(x, 16, 20, M[3]); return fin(b, null, 30, 20); });
  ART.mannequin = (color = '#ff8f3a') => PX.cached('mann:' + color, () => { const b = PX.buf(24, 54); const C = R5(color); b.ellipse(12, 7, 5, 5, hex('#d8c8a8')); b.rect(6, 13, 12, 18, hex('#d8c8a8')); b.rect(5, 13, 14, 16, C[3]); b.vline(8, 13, 28, C[1]); b.vline(15, 13, 28, C[1]); b.rect(9, 16, 6, 3, hex('#52a8ff')); b.vline(12, 31, 48, M[3]); b.rect(6, 48, 12, 3, M[2]); return fin(b, null, 12, 50); });
  ART.bigBoot = () => PX.cached('boot', () => { const b = PX.buf(48, 70); b.vline(24, 0, 20, M[3]); b.poly([[14, 20], [30, 20], [30, 44], [44, 52], [44, 62], [10, 62], [12, 40]], (x, y) => rampPick(WD, clamp(0.7 - (x - 10) / 34 * 0.5), x, y)); b.hline(10, 44, 60, hex('#2a2238')); b.hline(10, 44, 61, hex('#2a2238')); for (let y = 24; y < 42; y += 4) b.hline(18, 26, y, hex('#f3ead6')); return fin(b, null, 24, 66); });
  ART.vestPile = () => PX.cached('vests', () => { const b = PX.buf(36, 24); for (let k = 0; k < 4; k++) { const C = R5(k % 2 ? '#d8ff4a' : '#ff9a3a'); b.rect(4 + k, 16 - k * 4, 28, 5, C[3]); b.hline(4 + k, 31 + k, 16 - k * 4, C[4]); b.hline(8 + k, 28 + k, 18 - k * 4, hex('#e8e8e8')); } return fin(b, null, 18, 21); });
  ART.tribune = (w = 160) => PX.cached('trib:' + w, () => {
    const H = 64; const b = PX.buf(w + 4, H);
    for (let r = 0; r < 4; r++) { const y = 8 + r * 12; ART.box(b, 2, y, w, 6, 6, WD); }
    b.rect(2, 2, w, 5, R5('#2f6f9a')[3]); b.hline(2, w + 1, 2, R5('#2f6f9a')[5]);
    for (const x of [4, w / 2, w - 4]) b.vline(Math.round(x), 2, H - 3, M[3]);
    return fin(b, null, Math.round(w / 2) + 2, H - 2);
  });
  ART.calendarBoard = () => PX.cached('cal', () => {
    const b = PX.buf(80, 56);
    for (const x of [8, 70]) b.rect(x, 30, 4, 24, WD[3]);
    b.rect(2, 2, 76, 34, WD[3]); b.rect(4, 4, 72, 30, hex('#f3ead6'));
    const cols = ['#7cc46a', '#ffd84f', '#e25a5a', '#4f9aff', '#a66bff', '#c9b08a', '#f3ead6'];
    for (let w = 0; w < 4; w++) for (let d = 0; d < 7; d++) { b.rect(6 + d * 10, 7 + w * 7, 8, 5, hex(cols[(w * 3 + d * 5) % 7])); }
    return fin(b, null, 40, 53);
  });
  ART.soupPot = () => PX.cached('soup', () => [0, 1].map(f => { const b = PX.buf(30, 30), g = PX.buf(30, 30); b.ellipse(15, 15, 11, 5, M[2]); b.rect(4, 15, 22, 10, M[3]); b.ellipse(15, 15, 9, 3.5, hex('#e8a040')); for (const x of [8, 15, 22]) { b.poly([[x - 2, 29], [x, 25 - f], [x + 2, 29]], N.orange); g.poly([[x - 2, 29], [x, 25 - f], [x + 2, 29]], N.orange); } return { cv: fin(b, null, 15, 28).cv, glow: g.canvas() }; }));
  ART.fountainStone = () => PX.cached('fstone', () => [0, 1, 2].map(f => {
    const b = PX.buf(48, 44);
    ART.box(b, 4, 18, 40, 14, 10, ST);
    b.rect(8, 20, 32, 7, RAMPS.water[5]); for (let k = 0; k < 4; k++) b.set(10 + ((k * 9 + f * 3) % 28), 22 + (k & 1), RAMPS.water[9]);
    b.rect(20, 2, 8, 18, ST[4]); b.vline(20, 2, 19, ST[6]); b.rect(18, 0, 12, 3, ST[5]);
    b.rect(23, 10, 2, 2, M[4]); for (let y = 12; y < 20; y++) b.set(24 + (y + f) % 2 * 0, y, RAMPS.water[8]);
    return fin(b, null, 24, 41).cv;
  }));
})();

/* compléments montagne : fanion, lanterne sur perche, chouette, loupe géante, instruments, main courante, vache */
(function () {
  'use strict';
  const { RAMPS, rampPick, hex } = PX; const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stoneW, INK = PX.INK, N = PX.NEON;
  const R5 = h => PX.rampFrom(h, 6); const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function fin(b, g, ax, ay) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return { cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }; }
  ART.flag = (color = '#e8402e', txt = '') => PX.cached('flag:' + color + txt, () => [0, 1, 2].map(f => {
    const b = PX.buf(40, 54); const C = R5(color);
    b.vline(4, 2, 51, WD[3]); b.vline(5, 2, 51, WD[5]);
    for (let x = 0; x < 26; x++) { const wob = Math.round(Math.sin(x / 5 + f * 2) * 1.5); for (let y = 0; y < 14 - Math.round(x / 4); y++) b.set(6 + x, 4 + wob + y + Math.round(x / 8), C[y < 2 ? 4 : 3]); }
    if (txt) PX.text3(b, txt, 9, 7, hex('#fff6e8'));
    return fin(b, null, 5, 51).cv;
  })).reduce((o, c, i, a) => ({ frames: a, w: 40, h: 54, ax: 5, ay: 51 }), null);
  ART.lanternPost = (color = '#ffcf7a') => PX.cached('lpost:' + color, () => {
    const b = PX.buf(24, 60), g = PX.buf(24, 60);
    b.vline(5, 4, 57, WD[3]); b.vline(6, 4, 57, WD[5]); b.hline(5, 18, 6, WD[4]); b.vline(16, 6, 12, M[3]);
    b.rect(13, 12, 7, 9, M[2]); b.rect(14, 13, 5, 7, hex(color)); g.rect(14, 13, 5, 7, hex(color)); b.hline(12, 20, 12, M[4]);
    return fin(b, g, 6, 57);
  });
  ART.owlStump = () => PX.cached('owl', () => [0, 1].map(f => {
    const b = PX.buf(26, 40);
    b.rect(6, 18, 14, 20, WD[3]); b.vline(6, 18, 37, WD[5]); b.ellipse(13, 18, 7, 2.5, WD[5]);
    b.ellipse(13, 10, 6, 7, (x, y, dx, dy) => R5('#8a6a4a')[dy < -0.2 ? 4 : 3]); b.ellipse(13, 12, 3.5, 4, hex('#d8c8a8'));
    const e = f ? hex('#ffd84f') : hex('#2a1d1f'); b.rect(10, 8, 2, 2, e); b.rect(15, 8, 2, 2, e); b.set(13, 11, hex('#e8a83a')); b.set(9, 3, R5('#8a6a4a')[2]); b.set(17, 3, R5('#8a6a4a')[2]);
    return fin(b, null, 13, 37).cv;
  }));
  ART.magnifier = () => PX.cached('loupe', () => {
    const b = PX.buf(44, 64);
    b.line(26, 36, 38, 60, WD[2]); b.line(27, 36, 39, 60, WD[4]); b.line(28, 36, 40, 60, WD[3]);
    b.ellipse(18, 20, 16, 16, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.8 ? M[d > 0.92 ? 3 : 6] : hex(dx + dy < -0.6 ? '#e8f6ff' : '#9cc8dc'); });
    return fin(b, null, 30, 60);
  });
  ART.instrument = (kind = 'baro') => PX.cached('instr:' + kind, () => {
    const b = PX.buf(24, 50);
    b.vline(11, 18, 47, WD[3]); b.vline(12, 18, 47, WD[5]);
    if (kind === 'thermo') { b.rect(8, 2, 8, 22, hex('#f3ead6')); b.vline(12, 4, 20, hex('#c0c0c0')); b.vline(12, 12, 20, hex('#e8402e')); b.ellipse(12, 21, 2.5, 2.5, hex('#e8402e')); }
    else if (kind === 'alti') { b.rect(1, 4, 22, 12, hex('#3f7a55')); PX.text3(b, '2150', 4, 7, hex('#f3ead6')); }
    else { b.ellipse(12, 12, 10, 10, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.82 ? hex('#c9a040') : hex('#f3ead6')); b.line(12, 12, 17, 7, INK); for (let k = 0; k < 8; k++) { const a = Math.PI + k / 7 * Math.PI; b.set(12 + Math.cos(a) * 7, 12 + Math.sin(a) * 7, hex('#3a2a20')); } }
    return fin(b, null, 12, 47);
  });
  ART.handrail = (len = 96) => PX.cached('rail:' + len, () => {
    const b = PX.buf(len + 4, 22);
    for (let x = 2; x <= len; x += 24) { b.rect(x, 4, 3, 16, WD[3]); b.vline(x, 4, 19, WD[5]); }
    b.rect(1, 4, len + 2, 3, WD[5]); b.hline(1, len + 2, 4, WD[6]);
    return fin(b, null, 2, 19);
  });
  ART.pastureGate = () => PX.cached('pgate', () => {
    const b = PX.buf(70, 28);
    for (const x of [3, 64]) { b.rect(x, 2, 4, 24, WD[3]); b.vline(x, 2, 25, WD[5]); }
    for (const y of [6, 12, 18]) { b.rect(7, y, 57, 3, WD[5]); b.hline(7, 63, y, WD[6]); }
    b.line(7, 20, 63, 6, WD[4]);
    return fin(b, null, 4, 25);
  });
  ART.cow = () => PX.cached('cow', () => [0, 1].map(f => {
    const b = PX.buf(40, 28); const C = ['#f3ead6', '#2a2238'];
    b.rect(6, 8, 24, 12, hex(C[0])); b.ellipse(12, 12, 4, 3, hex(C[1])); b.ellipse(24, 10, 3, 2, hex(C[1]));
    b.rect(30, 6, 8, 9, hex(C[0])); b.rect(34, 12, 4, 3, hex('#e8a0a0')); b.set(32, 8, hex(C[1])); b.hline(29, 31, 5, hex('#c9b08a'));
    const l = f ? 1 : 0; for (const x of [8 + l, 12 - l, 24 + l, 28 - l]) b.vline(x, 20, 25, hex('#d8cdb8'));
    b.line(6, 9, 3, 15, hex(C[0])); b.set(33, 17, hex('#e6c06a'));
    return fin(b, null, 20, 25).cv;
  }));
})();
