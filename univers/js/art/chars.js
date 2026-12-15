/* Personnages et animaux.
   Un personnage = paramètres (peau, cheveux, haut, bas, chaussures, accessoires) → planche d'images
   par direction (bas, haut, gauche, droite) et pose (marche, repos, danse, mix, assis, salut). */
(function () {
  'use strict';
  const { hex, mix } = PX;
  const ART = window.ART = window.ART || {};
  const CW = 28, CHH = 48;
  ART.CW = CW; ART.CH = CHH;

  ART.SKINS = ['#f3d2b6', '#e6b48f', '#c98c62', '#a8693f', '#7a4a2b', '#5a3421'];
  ART.HAIRC = ['#2a1d1f', '#4a2e22', '#7a4a2a', '#c48a3a', '#e8c46a', '#d9572e', '#8a8f9a', '#efe6d6', '#5a3aa8', '#e0507a', '#3a8a8a'];
  ART.HAIRS = ['short', 'bob', 'long', 'bun', 'afro', 'buzz', 'ponytail', 'curly', 'mohawk'];
  ART.HATS = ['none', 'cap', 'beanie', 'headphones', 'bucket'];
  ART.TOPS = ['tee', 'hoodie', 'jacket', 'tank', 'stripe'];
  ART.BOTS = ['pants', 'shorts', 'skirt', 'cargo'];
  ART.CLOTH = ['#e25a5a', '#ff9a4a', '#ffd84f', '#7cc46a', '#3fa7a0', '#4f7fe0', '#7a5ad8', '#d65aa8', '#f3ead6', '#2c2c3a', '#5a6a7a', '#8a5a3a', '#2f4f6f', '#c9b08a'];

  function ramp(h, n = 5) { return PX.rampFrom(h, n); }

  /* paint(dir, pose, f) : un personnage complet, 28 × 48, pieds en bas */
  function paint(p, dir, pose, f) {
    const b = PX.buf(CW, CHH);
    const SK = ramp(p.skin, 5), HR = ramp(p.hairC, 5), TP = ramp(p.top, 5), BT = ramp(p.bot, 5), SH = ramp(p.shoe || '#3a3040', 5);
    const AC = ramp(p.acc || '#ff4fa0', 5), IN = ramp(p.inner || '#f3ead6', 5);
    const side = dir === 'left' || dir === 'right', back = dir === 'up', R = dir === 'right';
    let bob = 0, lL = 0, lR = 0, aL = 0, aR = 0, st = 0, upL = 0, upR = 0, fwd = 0;
    if (pose === 'walk') { const ph = [0, 1, 0, -1][f % 4]; bob = f % 2 ? -1 : 0; lL = ph > 0 ? 2 : 0; lR = ph < 0 ? 2 : 0; aL = ph * 2; aR = -ph * 2; st = ph; }
    else if (pose === 'dance') { const ph = [0, 1, 0, -1][f % 4]; bob = f % 2 ? -2 : 0; upL = ph > 0 ? 3 : 0; upR = ph < 0 ? 3 : 0; lL = ph > 0 ? 2 : 0; lR = ph < 0 ? 2 : 0; }
    else if (pose === 'dj') { bob = f % 2; fwd = 1; }
    else if (pose === 'wave') { upR = f % 2 ? 3 : 4; }
    else if (pose === 'idle') { bob = 0; }
    const sit = pose === 'sit';
    const oy = bob + (sit ? 7 : 0);
    const X = (x) => x; // repère
    const set = (x, y, c) => b.set(x, y, c);
    const rect = (x, y, w, h, c) => b.rect(x, y, w, h, c);
    const shade3 = (R5, u) => R5[u < 0.22 ? 3 : u > 0.75 ? 1 : 2];

    // ---------- jambes et chaussures ----------
    const legTop = 34 + oy, legBot = sit ? 39 + bob : 43;
    const leg = (x0, lift, dx) => {
      for (let y = legTop; y <= legBot - lift; y++) for (let x = x0; x < x0 + 5; x++) {
        let c = shade3(BT, (x - x0) / 4);
        const ky = y - legTop;
        if (p.bottom === 'shorts' && ky > 3) c = shade3(SK, (x - x0) / 4);
        if (p.bottom === 'skirt' && ky > 4) c = shade3(SK, (x - x0) / 4);
        if (p.bottom === 'cargo' && ky === 4 && x === x0 + 1) c = BT[1];
        set(x + dx, y, c);
      }
      const sy = legBot - lift + 1;
      for (let y = sy; y < sy + 3; y++) for (let x = x0 - 1; x < x0 + 6; x++) set(x + dx + (side ? (R ? 1 : -1) : 0), y, y === sy ? SH[3] : y === sy + 2 ? SH[1] : SH[2]);
      set(x0 + dx + (side ? (R ? 4 : 0) : 1), sy + 2, PX.hex('#efe8dc'));
    };
    if (!side) {
      leg(8, lL, 0); leg(15, lR, 0);
      if (p.bottom === 'skirt') for (let y = legTop; y < legTop + 7; y++) { const sp = y - legTop > 3 ? 1 : 0; for (let x = 7 - sp; x < 21 + sp; x++) set(x, y, shade3(BT, (x - 7) / 13)); }
    } else {
      const s = R ? 1 : -1;
      leg(11, st !== 0 ? 1 : 0, -st * 2 * s);
      leg(12, 0, st * 2 * s);
    }

    // ---------- torse ----------
    const tT = 21 + oy, tB = 35 + oy;
    const tx0 = side ? 9 : 7, tx1 = side ? 19 : 21;
    for (let y = tT; y <= tB; y++) {
      const round = y === tT ? 2 : y === tT + 1 ? 1 : 0;
      for (let x = tx0 + round; x < tx1 - round; x++) {
        const u = (x - tx0) / (tx1 - tx0 - 1);
        let c = u < 0.2 ? TP[3] : u > 0.78 ? TP[1] : TP[2];
        if (y <= tT + 1) c = TP[3];
        if (y >= tB - 1) c = TP[1];
        if (p.topStyle === 'stripe' && (y - tT) % 3 === 2) c = PX.mix(c, PX.hex('#f3ead6'), 0.7) | 0xff000000;
        if (p.topStyle === 'jacket' && !back && !side && x >= 12 && x <= 15) c = IN[x === 12 ? 3 : 2];
        if (p.topStyle === 'tank' && (x <= tx0 + 2 || x >= tx1 - 3) && y < tT + 5) c = shade3(SK, u);
        set(x, y, c);
      }
    }
    if (!back && !side) {
      // col en V et détails
      set(13, tT, SK[1]); set(14, tT, SK[1]); set(13, tT + 1, SK[2]); set(14, tT + 1, SK[2]);
      if (p.topStyle === 'hoodie') { b.hline(10, 17, tB - 4, TP[1]); b.hline(10, 17, tB - 5, TP[3]); set(12, tT + 2, IN[3]); set(12, tT + 4, IN[3]); set(15, tT + 2, IN[3]); set(15, tT + 5, IN[3]); }
      if (p.topStyle === 'jacket') { b.vline(11, tT + 2, tB - 1, TP[0]); b.vline(16, tT + 2, tB - 1, TP[0]); }
      if (p.topStyle === 'tee') { set(10, tT + 5, TP[1]); }
      if (p.necklace) { set(12, tT + 3, PX.hex('#e6c06a')); set(15, tT + 3, PX.hex('#e6c06a')); set(14, tT + 4, PX.hex('#e6c06a')); }
    }
    if (back && p.topStyle === 'hoodie') { rect(9, tT, 10, 4, TP[1]); b.hline(9, 18, tT + 4, TP[0]); }
    if (p.bottom !== 'skirt') for (let x = tx0; x < tx1; x++) set(x, tB, BT[1]);
    // sac à dos
    if (p.backpack) {
      const BP = ramp(p.backpack, 5);
      if (back) { rect(8, tT + 2, 12, 11, BP[2]); b.hline(8, 19, tT + 2, BP[3]); rect(10, tT + 7, 8, 4, BP[1]); b.hline(10, 17, tT + 7, BP[3]); }
      else if (side) { const sx = R ? 5 : 19; rect(sx, tT + 2, 4, 10, BP[2]); b.vline(R ? sx : sx + 3, tT + 2, tT + 11, BP[1]); }
      else { b.vline(9, tT + 1, tT + 8, BP[1]); b.vline(18, tT + 1, tT + 8, BP[1]); }
    }

    // ---------- bras ----------
    const arm = (x0, swing, up, dx) => {
      const top = tT + 2;
      if (up) {
        for (let y = top - up * 3; y <= top + 3; y++) for (let x = x0; x < x0 + 3; x++) set(x, y, y < top - up * 3 + 3 ? SK[x === x0 ? 3 : 2] : TP[x === x0 ? 3 : 1]);
        return;
      }
      for (let k = 0; k < 12; k++) {
        const y = top + k + (k > 5 ? Math.round(swing / 2) : 0);
        for (let x = x0; x < x0 + 3; x++) {
          const sk = k >= 10 || (p.topStyle === 'tank') || (p.topStyle === 'tee' && k > 4);
          const R5 = sk ? SK : TP;
          set(x + (k > 5 ? dx : 0), y - (dx && k > 7 ? 1 : 0), R5[x === x0 ? 3 : x === x0 + 2 ? 1 : 2]);
        }
      }
    };
    if (!side) {
      arm(4, aL, upL, fwd); arm(21, aR, upR, -fwd);
      if (pose === 'dj') { for (const x0 of [8, 18]) rect(x0, tT + 10 - (f % 2), 3, 2, SK[2]); }
    } else {
      arm(13, 0, 0, st * (R ? 2 : -2));
    }

    // ---------- tête ----------
    const hy = 13 + oy, hcx = side ? (R ? 14.5 : 13.5) : 14;
    b.ellipse(hcx, hy, side ? 7.4 : 8.1, 7.4, (x, y, dx, dy) => SK[dx < -0.45 || dy < -0.6 ? 3 : (dx > 0.55 || dy > 0.62) ? 1 : 2]);
    // cou
    rect(12, tT - 1, 4, 1, SK[1]);
    const eye = PX.hex('#24182a'), white = PX.hex('#fff8ee');
    if (!back) {
      if (side) {
        const ex = R ? 18 : 9;
        set(ex, hy + 1, eye); set(ex, hy + 2, eye); set(ex + (R ? 1 : 0), hy + 1, eye); set(ex + (R ? 1 : 0), hy + 2, eye); set(ex + (R ? 1 : 0), hy, white);
        set(R ? 21 : 6, hy + 3, SK[2]); set(R ? 22 : 5, hy + 3, SK[1]); // nez
        set(R ? 18 : 9, hy + 5, SK[0]);
        set(R ? 11 : 16, hy + 2, SK[1]); set(R ? 11 : 16, hy + 3, SK[1]); // oreille
        set(ex + (R ? -2 : 2), hy - 1, HR[1]); set(ex + (R ? -1 : 1), hy - 1, HR[1]);
      } else {
        for (const ex of [10, 17]) { rect(ex, hy, 2, 3, eye); set(ex, hy, white); }
        b.hline(9, 11, hy - 2, HR[1]); b.hline(16, 18, hy - 2, HR[1]);
        set(8, hy + 3, PX.hex('#ec9a92')); set(20, hy + 3, PX.hex('#ec9a92')); set(9, hy + 3, PX.hex('#f0b0a0')); set(19, hy + 3, PX.hex('#f0b0a0'));
        set(14, hy + 3, SK[1]);
        if (p.mouth === 'smile') { b.hline(13, 15, hy + 5, SK[0]); set(12, hy + 4, SK[0]); set(16, hy + 4, SK[0]); }
        else if (p.mouth !== 'none') b.hline(13, 15, hy + 5, SK[0]);
        if (p.glasses) { const g = PX.hex('#1a1622'); rect(9, hy - 1, 4, 4, g); rect(16, hy - 1, 4, 4, g); b.hline(13, 15, hy, g); set(10, hy, PX.hex('#8fb0c4')); set(17, hy, PX.hex('#8fb0c4')); set(11, hy + 1, PX.hex('#5a7894')); set(18, hy + 1, PX.hex('#5a7894')); }
        if (p.beard) { const B5 = HR; for (let x = 9; x <= 19; x++) for (let y = hy + 3; y <= hy + 7; y++) if (b.get(x, y) && (y > hy + 4 || x < 12 || x > 16)) set(x, y, B5[(x + y) % 3 === 0 ? 1 : 2]); b.hline(13, 15, hy + 5, SK[0]); }
      }
    }
    // ---------- cheveux ----------
    const hs = p.hair;
    const hf = (x, y, dx, dy) => HR[(dx < -0.25 && dy < -0.1) ? 3 : (dy > 0.45 || dx > 0.55) ? 1 : 2];
    const top = hy - 8;
    const shine = () => { for (let k = 0; k < 4; k++) set(9 + k, top + 2 + (k >> 1), HR[4]); };
    if (hs === 'afro' || hs === 'curly') {
      const rx = hs === 'afro' ? 10.5 : 9, ry = hs === 'afro' ? 9 : 7.6;
      b.ellipse(hcx, hy - 3, rx, ry, (x, y, dx, dy) => { const bump = PX.hash2(x >> 1, y >> 1, 5) < 0.3; return bump ? HR[Math.max(0, hf(x, y, dx, dy) === HR[3] ? 2 : 1)] : hf(x, y, dx, dy); });
      if (!back) { for (let y = hy - 1; y <= hy + 6; y++) for (let x = side ? (R ? 14 : 7) : 8; x <= (side ? (R ? 21 : 14) : 20); x++) { const dx = (x + 0.5 - hcx) / 7.4, dy = (y + 0.5 - hy) / 7.4; if (dx * dx + dy * dy <= 1 && y >= hy - 1) set(x, y, SK[dx < -0.45 ? 3 : dx > 0.55 || dy > 0.62 ? 1 : 2]); }
        if (!side) { for (const ex of [10, 17]) { rect(ex, hy, 2, 3, eye); set(ex, hy, white); } set(14, hy + 3, SK[1]); b.hline(13, 15, hy + 5, SK[0]); set(8, hy + 3, PX.hex('#ec9a92')); set(20, hy + 3, PX.hex('#ec9a92')); }
        else { const ex = R ? 18 : 9; set(ex, hy + 1, eye); set(ex, hy + 2, eye); set(ex + (R ? 1 : 0), hy + 1, eye); set(ex + (R ? 1 : 0), hy + 2, eye); set(R ? 21 : 6, hy + 3, SK[2]); } }
    } else if (hs === 'buzz') {
      b.ellipse(hcx, hy - 4, side ? 7.4 : 8.2, 4.4, (x, y, dx, dy) => (PX.hash2(x, y, 2) < 0.3 ? HR[1] : HR[2]));
    } else {
      if (side) b.ellipse(hcx - (R ? 1 : -1), hy - 4.3, 7.8, 4.6, hf); else b.ellipse(hcx, hy - 3.6, 8.8, 5.4, hf);
      if (back) {
        const len = hs === 'long' ? 16 : hs === 'bob' ? 9 : hs === 'ponytail' ? 6 : 5;
        for (let y = hy - 3; y < hy - 3 + len; y++) for (let x = 6; x <= 21; x++) { const edge = y > hy + 3 ? (x < 7 || x > 20 ? 0 : 1) : 1; if (edge) set(x, y, HR[(x < 9 ? 3 : x > 18 ? 1 : 2) - ((y - hy) > 8 ? 1 : 0)]); }
        if (hs === 'ponytail') for (let y = hy + 2; y < hy + 13; y++) { set(13, y, HR[2]); set(14, y, HR[1]); set(15, y, HR[1]); }
      } else if (!side) {
        // frange en mèches
        for (let x = 6; x <= 22; x++) { const len = [2, 3, 1, 3, 2, 1, 3, 2, 2, 3, 1, 2, 3, 1, 2, 3, 2][x - 6]; for (let k = 0; k < len; k++) set(x, hy - 3 + k, HR[k === len - 1 ? 1 : 2]); }
        for (const ex of [10, 17]) { if (b.get(ex, hy) === HR[1] || b.get(ex, hy) === HR[2]) { rect(ex, hy, 2, 3, eye); set(ex, hy, white); } }
        const sideLen = hs === 'long' ? 18 : hs === 'bob' ? 9 : hs === 'ponytail' ? 4 : 3;
        for (let y = hy - 2; y < hy - 2 + sideLen; y++) { set(6, y, HR[3]); set(5, y, HR[2]); set(22, y, HR[1]); set(23, y, HR[0]); if (y > hy + 6 && hs === 'long') { set(4, y, HR[1]); set(24, y, HR[1]); } }
        if (hs === 'mohawk') { for (let x = 6; x <= 22; x++) if (x < 11 || x > 17) for (let y = top; y < hy - 1; y++) if (b.get(x, y)) set(x, y, SK[2]); }
      } else {
        const bx = R ? 7 : 21, s = R ? 1 : -1;
        const len = hs === 'long' ? 17 : hs === 'bob' ? 9 : 5;
        for (let y = hy - 4; y < hy - 4 + len; y++) for (let k = 0; k < 4; k++) set(bx + k * s, y, HR[k === 0 ? 1 : k === 3 ? 3 : 2]);
        for (let k = 0; k < 4; k++) set(hcx + s * (5 + k) - s * 2, hy - 3 + (k > 1 ? 1 : 0), HR[2]);
        if (hs === 'ponytail') for (let y = hy - 2; y < hy + 9; y++) { set(bx - s, y, HR[2]); set(bx - s * 2, y + 1, HR[1]); }
      }
      if (hs === 'bun') b.ellipse(14, top - 1, 4.2, 3.6, hf);
      if (hs === 'mohawk') for (let y = top - 4; y < top + 3; y++) { set(13, y, HR[3]); set(14, y, HR[2]); set(15, y, HR[1]); }
      if (!back && hs !== 'mohawk') shine();
    }
    // ---------- couvre-chefs, casque ----------
    if (p.hat === 'cap') {
      const CP = ramp(p.hatC || '#e25a5a', 5);
      b.ellipse(hcx, hy - 4.6, side ? 7.8 : 8.6, 4.6, (x, y, dx, dy) => CP[dy < -0.3 ? 3 : dx > 0.5 ? 1 : 2]);
      if (!side && !back) { b.hline(6, 22, hy - 1, CP[1]); b.hline(7, 21, hy, CP[0]); set(14, top + 1, CP[4]); }
      if (side) for (let k = 0; k < 6; k++) { set(R ? 19 + k : 9 - k, hy - 1, CP[1]); set(R ? 19 + k : 9 - k, hy - 2, CP[2]); }
    } else if (p.hat === 'beanie') {
      const CP = ramp(p.hatC || '#3fa7a0', 5);
      b.ellipse(hcx, hy - 5, side ? 8 : 8.8, 5.2, (x, y, dx, dy) => CP[(x & 1) ? 2 : 3]);
      for (let x = 5; x <= 23; x++) if (b.get(x, hy - 1)) { set(x, hy - 1, CP[1]); set(x, hy - 2, CP[2]); }
      b.ellipse(14, top - 2, 2.2, 2, CP[4]);
    } else if (p.hat === 'bucket') {
      const CP = ramp(p.hatC || '#c9b08a', 5);
      b.ellipse(hcx, hy - 5, 7.4, 4.4, CP[3]);
      for (let x = 3; x <= 25; x++) { set(x, hy - 1, CP[2]); if (x < 6 || x > 22) set(x, hy, CP[1]); }
    }
    if (p.hat === 'headphones' || p.phones) {
      const HP = ramp(p.hatC || '#2c2c3a', 5);
      for (let x = 7; x <= 21; x++) { const y = top - 1 + Math.round(Math.pow((x - 14) / 7, 2) * 6); set(x, y, HP[3]); set(x, y + 1, HP[1]); }
      if (!side) { rect(4, hy - 1, 4, 7, HP[2]); rect(20, hy - 1, 4, 7, HP[2]); b.vline(4, hy - 1, hy + 5, HP[3]); set(5, hy + 1, AC[3]); set(21, hy + 1, AC[3]); set(5, hy + 2, AC[2]); set(21, hy + 2, AC[2]); }
      else { const ex = R ? 11 : 13; rect(ex, hy - 1, 4, 7, HP[2]); set(ex + 1, hy + 1, AC[3]); set(ex + 2, hy + 2, AC[2]); }
    }
    if (p.scarf) { const SC = ramp(p.scarf, 5); for (let x = tx0; x < tx1; x++) { set(x, tT, SC[3]); set(x, tT + 1, SC[2]); set(x, tT + 2, SC[1]); } if (!side && !back) { b.vline(17, tT + 2, tT + 7, SC[2]); b.vline(18, tT + 2, tT + 6, SC[1]); } }
    // contour coloré automatique, plus sombre en bas
    b.outline(0, { auto: true });
    return b.canvas();
  }

  /* planche complète d'un personnage */
  ART.character = function (p) {
    const key = 'chr:' + JSON.stringify(p);
    return PX.cached(key, () => {
      const out = {};
      for (const dir of ['down', 'up', 'left', 'right']) {
        out[dir] = {
          walk: [0, 1, 2, 3].map(f => paint(p, dir, 'walk', f)),
          idle: [paint(p, dir, 'idle', 0)],
        };
      }
      out.down.dance = [0, 1, 2, 3].map(f => paint(p, 'down', 'dance', f));
      out.up.dj = [0, 1].map(f => paint(p, 'up', 'dj', f));
      out.down.dj = [0, 1].map(f => paint(p, 'down', 'dj', f));
      out.down.sit = [paint(p, 'down', 'sit', 0)];
      out.down.wave = [0, 1].map(f => paint(p, 'down', 'wave', f));
      return out;
    });
  };

  /* personnage aléatoire mais harmonieux */
  ART.randomLook = function (seed) {
    const r = PX.rng(seed * 7919 + 13);
    const tops = ['#e25a5a', '#ff9a4a', '#ffd84f', '#7cc46a', '#3fa7a0', '#4f7fe0', '#7a5ad8', '#d65aa8', '#f3ead6', '#2c2c3a', '#5a6a7a'];
    const bots = ['#2c2c3a', '#2f4f6f', '#5a6a7a', '#3a3040', '#8a5a3a', '#c9b08a', '#4a3a5a'];
    return {
      skin: r.pick(ART.SKINS), hair: r.pick(ART.HAIRS), hairC: r.pick(ART.HAIRC),
      top: r.pick(tops), topStyle: r.pick(ART.TOPS), inner: r.pick(tops), bot: r.pick(bots), bottom: r.pick(ART.BOTS),
      shoe: r.pick(['#3a3040', '#f3ead6', '#e25a5a', '#2c2c3a', '#8a5a3a']),
      hat: r.chance(0.35) ? r.pick(['cap', 'beanie', 'headphones', 'bucket']) : 'none', hatC: r.pick(tops),
      glasses: r.chance(0.15), backpack: r.chance(0.2) ? r.pick(tops) : null, scarf: r.chance(0.08) ? r.pick(tops) : null,
      mouth: r.pick(['smile', 'flat', 'smile'])
    };
  };

  /* ---------- animaux ---------- */
  ART.cat = function (col = '#2c2c3a', pose = 'sleep') {
    return PX.cached(`cat:${col}:${pose}`, () => {
      const R = ramp(col, 5);
      const frames = [];
      for (let f = 0; f < 2; f++) {
        const b = PX.buf(16, 12);
        if (pose === 'sleep') {
          b.ellipse(8, 8 - (f ? 0.4 : 0), 6, 3.4 + (f ? 0.3 : 0), (x, y, dx, dy) => R[dy < -0.3 ? 3 : dy > 0.4 ? 1 : 2]);
          b.ellipse(4, 7, 2.6, 2.4, R[2]); b.set(2, 5, R[2]); b.set(5, 5, R[2]);
          b.hline(9, 14, 10, R[1]); b.set(3, 7, R[0]);
        } else {
          b.rect(4, 5, 8, 4, R[2]); b.hline(4, 11, 5, R[3]);
          b.ellipse(12, 4, 2.6, 2.4, R[2]); b.set(11, 1, R[2]); b.set(13, 1, R[2]); b.set(13, 4, hex('#c8e05a'));
          const l = f ? 1 : 0; b.vline(5 + l, 9, 11, R[1]); b.vline(10 - l, 9, 11, R[1]); b.vline(7 - l, 9, 11, R[2]); b.vline(9 + l, 9, 11, R[2]);
          b.line(4, 5, 1, 2 + f, R[2]);
        }
        b.outline(0, { auto: true });
        frames.push(b.canvas());
      }
      return frames;
    });
  };
  ART.pigeon = function () {
    return PX.cached('pigeon', () => {
      const G = PX.RAMPS.stone;
      const mk = (peck, fly) => {
        const b = PX.buf(12, 10);
        if (fly) { b.ellipse(6, 6, 3, 2, G[5]); b.line(1, 2 + fly, 5, 5, G[6]); b.line(11, 2 + fly, 7, 5, G[6]); b.set(6, 4, G[4]); }
        else {
          b.ellipse(6, 6, 3.6, 2.6, (x, y, dx, dy) => G[dy < 0 ? 5 : 4]);
          b.ellipse(peck ? 9 : 8, peck ? 7 : 3.5, 1.8, 1.8, G[5]);
          b.set(peck ? 10 : 9, peck ? 7 : 3, hex('#7cc4a0'));
          b.set(peck ? 11 : 10, peck ? 8 : 4, hex('#e8b04a'));
          b.set(5, 9, hex('#d0605a')); b.set(7, 9, hex('#d0605a'));
          b.hline(2, 4, 6, G[3]);
        }
        b.outline(0, { auto: true });
        return b.canvas();
      };
      return { stand: mk(0, 0), peck: mk(1, 0), fly: [mk(0, 1), mk(0, 3)] };
    });
  };
  ART.duck = function () {
    return PX.cached('duck', () => [0, 1].map(f => {
      const b = PX.buf(14, 10);
      b.ellipse(7, 6, 5, 2.6, (x, y, dx, dy) => hex(dy < 0 ? '#e9e2cf' : '#c9c0aa'));
      b.ellipse(10, 3, 2, 2, hex('#2f6a49')); b.set(11, 2, hex('#111111')); b.hline(12, 13, 3, hex('#e8a83a'));
      b.hline(2, 4, 5, hex('#c9c0aa'));
      b.hline(1 + f, 12 - f, 9, hex('#9fcdbd'));
      b.outline(0, { auto: true });
      return b.canvas();
    }));
  };
})();
