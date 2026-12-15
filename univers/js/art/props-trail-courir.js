/* Kit Trail · Courir (Plaine des Premières Foulées) : piste ovale en cendrée, métronome géant, tour du chrono,
   moulin à vent, péniche et écluse du canal, balances, sabliers, panneaux, vitrine, canapé abandonné, plots.
   Plusieurs objets génériques (balance, sablier, chevalet, horloge sur poteau, plots, talus) servent aussi aux
   autres régions Trail. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART;
  const M = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stoneW, G = RAMPS.grass, INK = PX.INK, N = PX.NEON;
  const R5 = h => PX.rampFrom(h, 6); const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function fin(b, g, ax, ay, extra) { b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' }); return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {}); }
  const post = (b, x, y0, y1, ramp = WD) => { b.rect(x, y0, 3, y1 - y0 + 1, ramp[3]); b.vline(x, y0, y1, ramp[5]); b.vline(x + 2, y0, y1, ramp[1]); };

  /* piste ovale en cendrée (décalque) : anneau brique, couloirs blancs, ligne d'arrivée */
  ART.ovalTrack = (w = 640, h = 320, ring = 64) => PX.cached('oval:' + w + ':' + h + ':' + ring, () => {
    const b = PX.buf(w, h); const TR = ['#4a2a26', '#6a3a30', '#8a4a38', '#a65a40', '#bf6e4c', '#d48a64'].map(hex);
    const cx = w / 2, cy = h / 2, ry = h / 2 - 1, rx0 = w / 2 - 1;
    const half = rx0 - ry; // demi-longueur des lignes droites
    // distance signée à la ligne médiane d'un stade (rectangle + deux demi-cercles)
    const dist = (x, y) => { const dx = Math.max(0, Math.abs(x - cx) - half); return Math.hypot(dx, y - cy); };
    const lanes = 4;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const d = dist(x + 0.5, y + 0.5);
      if (d > ry || d < ry - ring) continue;
      const u = (ry - d) / ring; // 0 bord extérieur, 1 bord intérieur
      let c = rampPick(TR, clamp(0.55 + (PX.fbm(x / 18, y / 18, 71, 2) - 0.5) * 0.25 + (hash2(x, y, 7) < 0.05 ? 0.15 : 0)), x, y, 0.4);
      const lu = u * lanes;
      if (Math.abs(lu - Math.round(lu)) * ring / lanes < 0.9 && u > 0.02 && u < 0.98) c = hex('#efe8dc');
      if (d > ry - 1.5) c = hex('#e8dcc4');
      if (d < ry - ring + 2) c = hex('#cfc3a8');
      b.set(x, y, c);
    }
    // ligne d'arrivée et damier
    const fx = Math.round(cx + half * 0.55);
    for (let y = Math.round(cy + ry - ring); y < cy + ry; y++) for (let k = 0; k < 4; k++) b.set(fx + k, y, ((y >> 1) + k) & 1 ? hex('#f6f0e2') : hex('#26222e'));
    // numéros de couloirs
    for (let l = 0; l < lanes; l++) PX.text3(b, String(l + 1), fx - 10, Math.round(cy + ry - ring + l * ring / lanes + 4), hex('#f6f0e2'));
    return b.canvas();
  });

  /* empreintes de pas dans la terre (décalque) */
  ART.footprints = (n = 6, seed = 1) => PX.cached('feet:' + n + ':' + seed, () => {
    const b = PX.buf(30 + n * 14, 28); const C = hex('#5a3e30'), Cl = hex('#93765b');
    for (let k = 0; k < n; k++) { const x = 6 + k * 14, y = 7 + (k & 1) * 10; b.ellipse(x + 1, y, 2.8, 3.2, C); b.ellipse(x, y + 6, 2, 2.2, C); b.set(x + 1, y - 1, Cl); b.set(x, y + 5, Cl); }
    return b.canvas();
  });

  /* métronome géant : socle pyramidal en bois, balancier doré (9 positions) */
  ART.giantMetronome = () => PX.cached('gmetro', () => {
    const frames = [];
    for (let k = 0; k < 9; k++) {
      const b = PX.buf(84, 150);
      const a = (k - 4) / 4 * 0.42;
      ART.box(b, 6, 128, 72, 12, 8, ST);
      b.poly([[14, 132], [70, 132], [54, 16], [30, 16]], (x, y) => rampPick(WD, clamp(0.78 - (x - 14) / 56 * 0.55 + (hash2(x >> 1, y >> 3, 4) - 0.5) * 0.08), x, y));
      b.poly([[24, 124], [60, 124], [49, 30], [35, 30]], (x, y) => rampPick(WD, 0.18 + (y - 30) / 94 * 0.08, x, y));
      for (let y = 46; y < 120; y += 12) { b.hline(37, 41, y, hex('#e6c06a')); PX.text3(b, String(40 + (120 - y) * 2), 44, y - 2, hex('#c9a86a')); }
      for (let y = 20; y < 128; y += 9) b.hline(Math.round(30 - (y - 16) / 116 * 16) + 1, Math.round(30 - (y - 16) / 116 * 16) + 3, y, WD[7]);
      b.poly([[28, 10], [56, 10], [52, 18], [32, 18]], WD[6]); b.ellipse(42, 9, 8, 3, WD[7]);
      const px = 42, py = 120, L = 112;
      const tx = px + Math.sin(a) * L, ty = py - Math.cos(a) * L;
      b.line(px, py, Math.round(tx), Math.round(ty), M[7]); b.line(px + 1, py, Math.round(tx) + 1, Math.round(ty), M[4]); b.line(px + 2, py, Math.round(tx) + 2, Math.round(ty), M[2]);
      const wx = px + Math.sin(a) * 74, wy = py - Math.cos(a) * 74;
      b.rect(Math.round(wx) - 6, Math.round(wy) - 5, 14, 10, hex('#d8a83a')); b.hline(Math.round(wx) - 6, Math.round(wx) + 7, Math.round(wy) - 5, hex('#fff0b0')); b.hline(Math.round(wx) - 6, Math.round(wx) + 7, Math.round(wy) + 4, hex('#8a6a20'));
      b.ellipse(px + 1, py, 4, 4, M[6]); b.set(px, py - 1, M[8]);
      // plaque
      b.rect(30, 132, 24, 6, hex('#2a2238')); PX.text3(b, '180', 36, 132, hex('#ffd84f'));
      frames.push(fin(b, null, 42, 146).cv);
    }
    return { frames, w: 84, h: 150, ax: 42, ay: 146 };
  });

  /* tour du chrono : portique, grand afficheur à LED, horloge ronde à deux aiguilles */
  ART.chronoTower = (label = 'CHRONO') => PX.cached('ctower:' + label, () => [0, 1, 2, 3].map(f => {
    const W = 112, H = 150; const b = PX.buf(W, H), g = PX.buf(W, H);
    for (const x of [16, 92]) { b.rect(x, 52, 5, H - 56, M[4]); b.vline(x, 52, H - 5, M[6]); b.vline(x + 4, 52, H - 5, M[2]); for (let y = 60; y < H - 8; y += 10) b.line(x + 1, y, x + 3, y + 5, M[3]); }
    b.rect(12, H - 6, 14, 4, ST[3]); b.rect(88, H - 6, 14, 4, ST[3]);
    // horloge ronde
    b.ellipse(56, 20, 19, 19, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.86 ? M[d > 0.95 ? 2 : 6] : hex(dy < -0.3 && dx < 0 ? '#fffaf0' : '#f1e9d8'); });
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.set(Math.round(56 + Math.cos(a) * 14), Math.round(20 + Math.sin(a) * 14), INK); }
    const am = -Math.PI / 2 + f * Math.PI / 2;
    b.line(56, 20, Math.round(56 + Math.cos(am) * 12), Math.round(20 + Math.sin(am) * 12), hex('#e8402e'));
    b.line(56, 20, 56 + 8, 20 - 3, INK); b.set(56, 20, M[2]);
    b.rect(54, 38, 4, 10, M[3]);
    // afficheur
    ART.box(b, 4, 44, 104, 38, 6, R5('#2c2c3a'));
    b.rect(9, 54, 94, 26, hex('#0b0912'));
    const t = ['02:41.3', '02:41.4', '02:41.5', '02:41.6'][f];
    PX.text(b, t, 14, 58, N.red); PX.text(g, t, 14, 58, N.red);
    for (let x = 12; x < 100; x += 3) { b.set(x, 70, hex('#3a1820')); }
    PX.text3(b, 'TOUR 4', 14, 72, N.yellow); PX.text3(g, 'TOUR 4', 14, 72, N.yellow);
    PX.text3(b, label, 56 - label.length * 2, 46, hex('#f3ead6'));
    // projecteurs
    for (const x of [6, 98]) { b.rect(x, 40, 8, 5, M[5]); b.set(x + 2, 44, N.white); g.rect(x + 1, 41, 6, 3, hex('#fff2c8')); }
    return { cv: fin(b, null, 56, H - 3).cv, glow: g.canvas() };
  }));

  /* moulin à vent : tour de pierre, toit conique, ailes qui tournent */
  ART.windmill = () => PX.cached('windmill', () => [0, 1, 2, 3].map(f => {
    const W = 104, H = 140; const b = PX.buf(W, H);
    b.poly([[34, 134], [70, 134], [64, 52], [40, 52]], (x, y) => { const vo = PX.voronoi(x, y * 1.5, 7, 9); return vo.d2 - vo.d1 < 1 ? ST[1] : rampPick(ST, clamp(0.78 - (x - 34) / 36 * 0.55 + (hash2(vo.id, 1, 3) - 0.5) * 0.2), x, y); });
    b.rect(46, 112, 12, 22, WD[2]); b.rect(47, 113, 10, 21, WD[4]); b.vline(52, 113, 133, WD[2]);
    b.rect(49, 76, 6, 8, hex('#24304f')); b.set(50, 77, hex('#8fb0c4'));
    b.poly([[36, 54], [68, 54], [52, 30]], (x, y) => rampPick(RAMPS.roofR, clamp(0.8 - (x - 36) / 32 * 0.6), x, y));
    for (let y = 36; y < 54; y += 4) b.hline(52 - (y - 30) * 0.6 + 1, 52 + (y - 30) * 0.6 - 1, y, RAMPS.roofR[2]);
    const cx = 52, cy = 52;
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + f * Math.PI / 8 + 0.3;
      const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
      for (let s = 4; s < 46; s++) { b.set(Math.round(cx + ux * s), Math.round(cy + uy * s * 0.9), WD[2]); }
      for (let s = 10; s < 46; s++) for (let t = 1; t < 9; t++) {
        const x = Math.round(cx + ux * s + vx * t), y = Math.round(cy + (uy * s + vy * t) * 0.9);
        const lat = (s % 5 === 0 || t % 4 === 0);
        b.set(x, y, lat ? WD[3] : hex(t < 3 ? '#f6efe0' : '#e2d8c4'));
      }
    }
    b.ellipse(cx, cy, 4, 4, WD[5]); b.set(cx - 1, cy - 1, WD[7]);
    return fin(b, null, 52, 134).cv;
  }));

  /* balance à deux plateaux (générique : 80/20, saline, glucides, sac) */
  ART.scales = (tilt = 0.25, big = 1, load = ['#7cc46a', '#e25a5a']) => PX.cached('scales:' + tilt + big + load.join(), () => {
    const s = big; const W = Math.round(64 * s), H = Math.round(70 * s); const b = PX.buf(W, H);
    const cx = Math.round(W / 2);
    ART.box(b, cx - 10, H - 12, 20, 6, 5, WD);
    b.rect(cx - 2, Math.round(16 * s), 4, H - 12 - Math.round(16 * s), hex('#b8903a')); b.vline(cx - 2, Math.round(16 * s), H - 13, hex('#f0d080')); b.vline(cx + 1, Math.round(16 * s), H - 13, hex('#7a5a20'));
    const L = Math.round(26 * s), y0 = Math.round(16 * s);
    const lx = cx - L, ly = Math.round(y0 + tilt * 8 * s), rx = cx + L, ry = Math.round(y0 - tilt * 8 * s);
    b.line(lx, ly, rx, ry, hex('#d8b050')); b.line(lx, ly + 1, rx, ry + 1, hex('#8a6a28'));
    b.ellipse(cx, y0 - 3, 4, 4, hex('#e6c06a')); b.set(cx - 1, y0 - 5, hex('#fff0b0'));
    for (const [px, py, col] of [[lx, ly, load[0]], [rx, ry, load[1]]]) {
      const pd = Math.round(20 * s);
      b.line(px, py, px - 8 * s, py + pd, M[5]); b.line(px, py, px + 8 * s, py + pd, M[5]);
      b.ellipse(px, py + pd + 1, 11 * s, 3, (x, y, dx, dy) => dy < 0 ? hex('#f0d080') : hex('#a8802e'));
      if (col) PX.shadeBlob(b, px, py + pd - 3, 6 * s, 4 * s, R5(col), { amb: 0.2 });
    }
    return fin(b, null, cx, H - 2);
  });

  /* sablier (générique) : 'ok', 'leak' (qui fuit), 'old' (ancien, bois sombre), frames de sable qui coule */
  ART.hourglass = (kind = 'ok', big = 1) => PX.cached('hglass:' + kind + big, () => [0, 1, 2].map(f => {
    const s = big, W = Math.round(32 * s), H = Math.round(54 * s); const b = PX.buf(W + 10, H);
    const wood = kind === 'old' ? RAMPS.woodG : WD; const cx = Math.round(W / 2) + 2;
    ART.box(b, 2, H - Math.round(10 * s), W, Math.round(5 * s), Math.round(4 * s), wood);
    ART.box(b, 2, 1, W, Math.round(4 * s), Math.round(4 * s), wood);
    for (const x of [4, W - 1]) { b.rect(x, Math.round(8 * s), 2, H - Math.round(18 * s), wood[4]); b.vline(x, Math.round(8 * s), H - Math.round(11 * s), wood[6]); }
    const top = Math.round(9 * s), bot = H - Math.round(11 * s), mid = Math.round((top + bot) / 2), hw = Math.round(11 * s);
    for (let y = top; y <= bot; y++) {
      const u = Math.abs(y - mid) / (mid - top); const w = Math.max(1, Math.round(hw * Math.pow(u, 0.8)));
      for (let x = cx - w; x <= cx + w; x++) b.set(x, y, hex(x < cx - w + 2 ? '#e8f6ff' : '#bcd6e2'));
      const sandTop = y < mid && y > top + (bot - top) * (0.18 + f * 0.04);
      const sandBot = y > mid && y > bot - (bot - top) * (0.22 + f * 0.04) * (kind === 'leak' ? 0.5 : 1);
      if (sandTop || sandBot) for (let x = cx - w + 1; x <= cx + w - 1; x++) b.set(x, y, rampPick(RAMPS.sand, 0.6 + (x - cx) / (w + 1) * -0.25, x, y));
    }
    b.vline(cx, mid, bot - 2, hex('#dbc294'));
    if (kind === 'leak') { for (let k = 0; k < 4; k++) b.set(cx + 6 * s + k, bot + 2 + ((k + f) % 3), hex('#dbc294')); b.line(cx + 5 * s, mid + 6, cx + 8 * s, mid + 12, INK); }
    if (kind === 'old') { b.set(cx - 4, top + 3, hex('#7a6a5a')); b.hline(2, W + 1, H - Math.round(10 * s), hex('#c9a86a')); }
    return fin(b, null, cx, H - 2).cv;
  }));

  /* panneau sur poteau : rectangle, octogone (STOP), bulle (PARLE !) */
  ART.plateSign = (txt = 'STOP', shape = 'rect', bg = '#e8402e', fg = '#fff6e8') => PX.cached('psign:' + txt + shape + bg + fg, () => {
    const tw = PX.textWidth(txt); const pw = Math.max(26, tw + 12), ph = shape === 'octagon' ? pw : 18;
    const W = pw + 6, H = ph + 34; const b = PX.buf(W, H); const C = R5(bg);
    const cx = Math.round(W / 2);
    post(b, cx - 1, ph - 2, H - 3, RAMPS.metal);
    if (shape === 'octagon') {
      const r = pw / 2, c0 = 3 + r, cy = 2 + r;
      const pts = []; for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; pts.push([c0 + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      b.poly(pts, (x, y) => rampPick(C, clamp(0.62 - (y - cy) / r * 0.2), x, y));
      PX.text(b, txt, Math.round(c0 - tw / 2), Math.round(cy - 3), hex(fg));
    } else {
      b.rect(3, 2, pw, ph, C[3]); b.hline(3, pw + 2, 2, C[5]); b.hline(3, pw + 2, ph + 1, C[1]); b.vline(3, 2, ph + 1, C[4]);
      b.rect(5, 4, pw - 4, ph - 4, C[3]); b.hline(5, pw, 4, C[4]);
      if (shape === 'bubble') { b.poly([[cx - 6, ph + 1], [cx + 2, ph + 1], [cx - 8, ph + 7]], C[3]); }
      PX.text(b, txt, Math.round(3 + (pw - tw) / 2), 7, hex(fg), { shadow: C[1] });
    }
    return fin(b, null, cx, H - 3);
  });

  /* poteau marche-course : pictogrammes marcheur et coureur */
  ART.walkRunPost = () => PX.cached('wrpost', () => {
    const b = PX.buf(30, 62);
    post(b, 13, 6, 59);
    const plate = (y, col, run) => {
      b.rect(3, y, 24, 18, hex(col)); b.hline(3, 26, y, hex('#fff6e8')); b.hline(3, 26, y + 17, R5(col)[1]);
      const ink = hex('#fff6e8'); const x = 15;
      b.ellipse(x, y + 4, 2, 2, ink);
      if (run) { b.line(x, y + 6, x - 2, y + 11, ink); b.line(x - 2, y + 11, x + 3, y + 15, ink); b.line(x - 2, y + 11, x - 7, y + 14, ink); b.line(x - 1, y + 8, x + 4, y + 7, ink); b.line(x - 1, y + 8, x - 5, y + 9, ink); }
      else { b.vline(x, y + 6, y + 11, ink); b.line(x, y + 11, x + 2, y + 15, ink); b.line(x, y + 11, x - 2, y + 15, ink); b.line(x, y + 8, x + 3, y + 10, ink); b.line(x, y + 8, x - 2, y + 10, ink); }
    };
    plate(4, '#3f7a55', false); plate(24, '#e8402e', true);
    PX.text3(b, '2', 5, 6, hex('#fff6e8')); PX.text3(b, '1', 5, 26, hex('#fff6e8'));
    return fin(b, null, 14, 59);
  });

  /* vieux canapé abandonné dans les herbes */
  ART.oldSofa = (col = '#8a5a7a') => PX.cached('sofa:' + col, () => {
    const b = PX.buf(64, 36); const C = R5(col);
    ART.box(b, 4, 6, 56, 12, 6, C);
    ART.box(b, 4, 16, 56, 10, 6, C);
    for (const x of [2, 52]) ART.box(b, x, 10, 10, 14, 5, C);
    for (const x of [18, 32]) b.vline(x, 18, 24, C[1]);
    b.rect(36, 18, 7, 3, hex('#e8dcc4')); b.set(37, 19, C[1]); // déchirure
    for (let x = 0; x < 64; x += 3) { const hh = 2 + ((x * 7) % 5); for (let k = 0; k < hh; k++) b.set(x + (k & 1), 34 - k, G[3 + (k === hh - 1 ? 2 : 0)]); }
    return fin(b, null, 32, 33);
  });

  /* vitrine de fossiles : meuble vitré sur pieds */
  ART.fossilCase = () => PX.cached('fossils', () => {
    const b = PX.buf(56, 50);
    for (const x of [6, 46]) b.rect(x, 30, 4, 18, WD[2]);
    ART.box(b, 2, 12, 52, 20, 8, WD);
    b.rect(5, 14, 46, 5, hex('#bcd6e2')); b.line(8, 18, 14, 14, hex('#f0faff'));
    b.rect(5, 22, 46, 14, hex('#1d2033'));
    b.rect(6, 23, 44, 12, hex('#e6dcc4'));
    // os, crâne, empreinte
    b.hline(9, 21, 28, hex('#f8f2e2')); b.ellipse(9, 28, 2, 2, hex('#f8f2e2')); b.ellipse(21, 28, 2, 2, hex('#f8f2e2'));
    b.ellipse(31, 28, 5, 4, hex('#d8ccb0')); b.rect(29, 27, 2, 2, INK); b.rect(33, 27, 2, 2, INK);
    b.ellipse(43, 28, 3, 4, hex('#a88a6a')); b.set(42, 24, hex('#a88a6a')); b.set(44, 24, hex('#a88a6a'));
    for (const x of [8, 20, 31, 43]) b.rect(x - 2, 33, 5, 2, hex('#2a2238'));
    return fin(b, null, 28, 47);
  });

  /* cœur en bois sculpté sur souche */
  ART.woodHeart = () => PX.cached('wheart', () => {
    const b = PX.buf(40, 52);
    b.rect(13, 32, 14, 18, WD[3]); b.vline(13, 32, 49, WD[5]); b.ellipse(20, 32, 7, 2.5, WD[6]);
    const H = (x, y) => { const X = (x - 20) / 12, Y = -(y - 18) / 12; return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0; };
    for (let y = 2; y < 34; y++) for (let x = 4; x < 36; x++) if (H(x, y)) b.set(x, y, rampPick(R5('#b0503a'), clamp(0.75 - (x - 4) / 32 * 0.45 - (y - 4) / 30 * 0.2 + (hash2(x, y >> 2, 5) - 0.5) * 0.1), x, y));
    for (let y = 8; y < 26; y += 4) b.hline(14, 26, y, R5('#b0503a')[1]);
    PX.text3(b, '180', 14, 14, hex('#ffe0c0'));
    return fin(b, null, 20, 49);
  });

  /* plots de piste */
  ART.cones = (n = 3, col = '#ff8f3a') => PX.cached('cones:' + n + col, () => {
    const b = PX.buf(14 + n * 12, 20); const C = R5(col);
    for (let k = 0; k < n; k++) {
      const x = 8 + k * 12, y = 17 - (k & 1) * 2;
      b.rect(x - 6, y - 1, 12, 2, C[1]);
      b.poly([[x - 4, y - 1], [x + 4, y - 1], [x, y - 13]], (xx) => C[xx < x ? 4 : 3]);
      b.hline(x - 2, x + 2, y - 6, hex('#fff6e8'));
    }
    return fin(b, null, 7 + n * 6, 18);
  });

  /* talus pentu : bosse d'herbe avec trace de pas */
  ART.mound = (w = 96, seed = 1) => PX.cached('mound:' + w + seed, () => {
    const H = 34; const b = PX.buf(w, H);
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1); const top = Math.round(H - 4 - Math.pow(Math.sin(u * Math.PI), 0.8) * (H - 8) * (0.7 + 0.3 * u));
      for (let y = top; y < H - 2; y++) {
        const v = 0.7 - (y - top) / (H - top) * 0.3 - u * 0.15 + (hash2(x >> 1, y >> 1, seed) - 0.5) * 0.12;
        b.set(x, y, rampPick(G, clamp(v), x, y));
      }
      if (x > w * 0.3 && x < w * 0.75) b.set(x, top + 2, RAMPS.dirt[4]);
    }
    return fin(b, null, Math.round(w / 2), H - 3);
  });

  /* horloge de gare sur poteau (deux aiguilles) */
  ART.clockPost = () => PX.cached('clockpost', () => {
    const b = PX.buf(30, 72);
    post(b, 13, 22, 69, RAMPS.metal);
    b.ellipse(15, 13, 12, 12, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.82 ? M[d > 0.94 ? 2 : 5] : hex('#f6f0e2'); });
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.set(Math.round(15 + Math.cos(a) * 8), Math.round(13 + Math.sin(a) * 8), INK); }
    b.line(15, 13, 15, 6, INK); b.line(15, 13, 20, 15, INK); b.set(15, 13, hex('#e8402e'));
    return fin(b, null, 15, 69);
  });

  /* montre accrochée à une branche morte */
  ART.hangWatch = () => PX.cached('hwatch', () => {
    const b = PX.buf(40, 64);
    b.rect(16, 10, 7, 52, WD[2]); b.vline(16, 10, 61, WD[4]); b.ellipse(19.5, 10, 4, 2, WD[5]);
    b.line(20, 20, 36, 12, WD[3]); b.line(20, 21, 36, 13, WD[2]); b.line(18, 30, 4, 22, WD[3]);
    b.vline(32, 14, 22, INK);
    b.rect(28, 22, 9, 4, hex('#2c2c3a')); b.rect(28, 32, 9, 4, hex('#2c2c3a'));
    b.rect(27, 25, 11, 8, M[3]); b.rect(28, 26, 9, 6, hex('#0b0912')); b.hline(29, 35, 29, N.green);
    return fin(b, null, 19, 61);
  });

  /* chevalet : vieille photo ou affiche jaunie */
  ART.easel = (kind = 'photo') => PX.cached('easel:' + kind, () => {
    const b = PX.buf(44, 64);
    b.line(10, 62, 20, 4, WD[3]); b.line(34, 62, 24, 4, WD[3]); b.line(22, 6, 22, 62, WD[2]);
    b.rect(4, 8, 36, 36, WD[2]); b.rect(5, 9, 34, 34, WD[5]);
    if (kind === 'photo') {
      for (let y = 11; y < 41; y++) for (let x = 7; x < 37; x++) b.set(x, y, rampPick(['#3a2a20', '#6a5040', '#9a8064', '#c8b090', '#e8d8b8'].map(hex), clamp(0.7 - (y - 11) / 30 * 0.3 + (hash2(x, y, 3) - 0.5) * 0.15), x, y));
      b.hline(7, 36, 33, hex('#e8d8b8')); b.hline(7, 36, 34, hex('#8a7058'));
      for (const x of [14, 22, 30]) { b.ellipse(x, 22, 2, 2, hex('#3a2a20')); b.rect(x - 2, 24, 4, 6, hex('#3a2a20')); b.line(x - 1, 30, x - 3, 33, hex('#3a2a20')); b.line(x + 1, 30, x + 3, 33, hex('#3a2a20')); }
    } else {
      b.rect(7, 11, 30, 30, hex('#e8d49a'));
      b.ellipse(22, 20, 7, 7, (x, y, dx, dy) => Math.abs(Math.hypot(dx, dy) - 0.75) < 0.2 ? hex('#3a6ab0') : undefined);
      b.ellipse(16, 22, 5, 5, (x, y, dx, dy) => Math.abs(Math.hypot(dx, dy) - 0.75) < 0.25 ? hex('#e8402e') : undefined);
      b.ellipse(28, 22, 5, 5, (x, y, dx, dy) => Math.abs(Math.hypot(dx, dy) - 0.75) < 0.25 ? hex('#3f9a55') : undefined);
      PX.text3(b, '1984', 14, 31, hex('#6a4a2a'));
      for (let k = 0; k < 20; k++) b.set(7 + hash2(k, 1, 4) * 30, 11 + hash2(k, 2, 4) * 30, hex('#c8a860'));
    }
    return fin(b, null, 22, 62);
  });

  /* péniche amarrée (sur l'eau) */
  ART.barge = (col = '#2f6f9a', name = 'LA FOULÉE') => PX.cached('barge:' + col + name, () => {
    const W = 200, H = 64; const b = PX.buf(W, H); const C = R5(col);
    // coque
    b.poly([[4, 34], [196, 34], [188, 56], [14, 56]], (x, y) => rampPick(C, clamp(0.62 - (y - 34) / 22 * 0.4), x, y));
    b.hline(4, 195, 34, hex('#e8dcc4')); b.hline(6, 194, 35, hex('#e8dcc4')); b.hline(12, 190, 50, C[1]);
    PX.text(b, name, 120, 40, hex('#fff6e8'));
    for (let x = 18; x < 110; x += 14) { b.ellipse(x, 44, 3, 3, hex('#e6c06a')); b.ellipse(x, 44, 1.5, 1.5, C[1]); }
    // cabine
    ART.box(b, 120, 12, 60, 14, 8, R5('#e8dcc4'));
    for (let x = 126; x < 176; x += 12) { b.rect(x, 22, 8, 7, hex('#24304f')); b.set(x + 1, 23, hex('#8fb0c4')); }
    b.rect(120, 10, 60, 3, RAMPS.roofR[3]);
    // pont : pots de fleurs, vélo, linge
    for (let x = 22; x < 110; x += 16) { b.rect(x, 28, 7, 6, RAMPS.brick[4]); PX.shadeBlob(b, x + 3.5, 26, 5, 4, RAMPS.leaf, { amb: 0.25 }); b.set(x + 2, 24, hex('#ff8fb0')); b.set(x + 5, 25, hex('#ffd75e')); }
    b.vline(60, 6, 33, WD[3]); b.vline(100, 6, 33, WD[3]); b.line(60, 8, 100, 8, hex('#d8d0c0'));
    for (let k = 0; k < 5; k++) b.rect(64 + k * 7, 9, 5, 6 + (k & 1) * 2, hex(['#e25a5a', '#ffd84f', '#4f7fe0', '#f3ead6', '#7cc46a'][k]));
    b.rect(186, 14, 3, 20, M[3]); b.rect(189, 14, 8, 6, hex('#e8402e'));
    return fin(b, null, 100, 52);
  });

  /* portes d'écluse : bajoyers de pierre et balanciers de bois */
  ART.lockGate = (w = 128) => PX.cached('lock:' + w, () => {
    const H = 70; const b = PX.buf(w + 8, H);
    for (const x of [2, w - 14]) ART.box(b, x, 30, 18, 30, 10, ST);
    b.rect(20, 34, w - 36, 22, WD[3]);
    for (let y = 36; y < 56; y += 5) b.hline(20, w - 17, y, WD[2]);
    b.vline(Math.round(w / 2) + 2, 34, 55, WD[1]); b.vline(Math.round(w / 2) + 3, 34, 55, WD[5]);
    b.line(20, 34, Math.round(w / 2) + 2, 55, WD[5]); b.line(w - 17, 34, Math.round(w / 2) + 3, 55, WD[5]);
    for (const x of [10, w - 6]) { b.rect(x - 14, 22, 30, 4, WD[4]); b.hline(x - 14, x + 15, 22, WD[6]); b.vline(x, 26, 30, M[3]); }
    b.hline(20, w - 17, 33, M[5]);
    for (let x = 22; x < w - 18; x += 6) b.set(x, 32, M[6]);
    return fin(b, null, Math.round(w / 2) + 4, H - 6);
  });

  /* borne de jeu en bois : totem à écran (porteur des mini-jeux) */
  ART.trailKiosk = (col = '#7cc46a') => PX.cached('tkiosk:' + col, () => {
    const W = 34, H = 62; const b = PX.buf(W, H), g = PX.buf(W, H); const C = R5(col);
    ART.box(b, 5, 8, 24, 48, 5, WD);
    b.poly([[3, 9], [17, 1], [31, 9]], (x, y) => rampPick(RAMPS.roofR, clamp(0.8 - (x - 3) / 28 * 0.5), x, y));
    b.rect(8, 16, 18, 14, hex('#1a1426')); b.rect(9, 17, 16, 12, C[2]);
    for (let k = 0; k < 4; k++) { b.rect(11 + k * 3, 26 - k * 2, 2, 2 + k * 2, C[5]); g.rect(11 + k * 3, 26 - k * 2, 2, 2 + k * 2, C[5]); }
    b.hline(10, 23, 18, C[5]); g.hline(10, 23, 18, C[4]);
    b.ellipse(12, 37, 3, 2, hex('#e8402e')); b.ellipse(22, 37, 3, 2, hex('#ffd84f')); g.set(12, 36, N.red); g.set(22, 36, N.yellow);
    b.rect(9, 44, 16, 6, C[3]); PX.text3(b, 'JEU', 12, 45, hex('#fff6e8'));
    b.hline(6, 28, 56, WD[1]);
    return fin(b, g, 17, 59);
  });

  /* potence et chronomètre suspendu */
  ART.stopwatchPost = () => PX.cached('swpost', () => {
    const b = PX.buf(46, 74);
    post(b, 6, 4, 71); b.rect(6, 4, 34, 4, WD[4]); b.hline(6, 39, 4, WD[6]); b.line(9, 18, 22, 8, WD[3]);
    b.vline(32, 8, 26, hex('#c9b08a'));
    b.ellipse(32, 38, 11, 11, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.84 ? M[d > 0.95 ? 2 : 6] : hex('#f6f0e2'); });
    b.rect(30, 24, 5, 4, M[6]); b.rect(40, 27, 3, 3, M[5]);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.set(Math.round(32 + Math.cos(a) * 8), Math.round(38 + Math.sin(a) * 8), INK); }
    b.line(32, 38, 36, 32, hex('#e8402e')); b.set(32, 38, INK);
    b.ellipse(32, 41, 3, 1.5, hex('#e8e2d6'));
    return fin(b, null, 7, 71);
  });

  /* bancs de départ (starting-blocks) */
  ART.startBlocks = () => PX.cached('sblocks', () => {
    const b = PX.buf(30, 14);
    b.rect(2, 8, 26, 3, M[4]); b.hline(2, 27, 8, M[6]);
    for (const x of [6, 18]) { b.poly([[x, 10], [x + 7, 10], [x + 7, 3]], hex('#3a3a4a')); b.line(x, 10, x + 7, 3, hex('#e8e8f0')); }
    return fin(b, null, 15, 12);
  });

  /* buvette du club : comptoir sous bâche et ardoise */
  ART.clubBar = (col = '#2f6f9a', label = 'BUVETTE') => PX.cached('cbar:' + col + label, () => {
    const W = 92, H = 70; const b = PX.buf(W, H), g = PX.buf(W, H); const C = R5(col);
    for (const x of [6, 84]) b.rect(x, 16, 3, 50, WD[3]);
    for (let j = 0; j < 14; j++) for (let i = 2; i < 90; i++) b.set(i, 6 + j, (Math.floor(i / 9) & 1) ? C[j < 3 ? 4 : 3] : hex(j < 3 ? '#fff6e8' : '#e8dcc4'));
    for (let i = 2; i < 90; i += 9) b.ellipse(i + 4.5, 20, 4.5, 2.4, (Math.floor(i / 9) & 1) ? C[2] : hex('#cfc3a8'));
    ART.box(b, 8, 40, 76, 20, 8, WD);
    b.rect(10, 50, 72, 4, C[3]);
    PX.text(b, label, Math.round(46 - PX.textWidth(label) / 2), 49, hex('#fff6e8'));
    for (let x = 14; x < 78; x += 9) { b.rect(x, 36, 4, 5, hex(x % 2 ? '#f3ead6' : '#ffd84f')); }
    b.rect(60, 28, 14, 10, M[5]); b.rect(61, 29, 12, 6, hex('#3a2a20'));
    for (let i = 4; i < 88; i += 6) { const c = [N.yellow, N.orange, N.white][(i / 6) % 3 | 0]; b.set(i, 22 + Math.round(Math.sin(i / 88 * Math.PI) * 4), c); g.set(i, 22 + Math.round(Math.sin(i / 88 * Math.PI) * 4), c); }
    return fin(b, g, 46, 67);
  });
})();
