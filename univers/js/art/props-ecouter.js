/* Accessoires de la Vallée des Échos (branche Écouter) et petits outils de dessin partagés par
   les régions Écouter, Sortir et Culture (préfixe ux : panneaux sur chevalet, objets sur socle,
   fauteuils, retouche de façade). Préfixe ec : objets propres à la vallée. */
(function () {
  'use strict';
  const { RAMPS, rampPick, hash2, hex } = PX;
  const ART = window.ART = window.ART || {};
  const INK = PX.INK, N = PX.NEON;
  const MT = RAMPS.metal, WD = RAMPS.wood, ST = RAMPS.stone, SW = RAMPS.stoneW, LF = RAMPS.leaf, BR = RAMPS.brick, RU = RAMPS.rust;
  const R5 = h => PX.rampFrom(h, 6);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const box = (b, x, y, w, hf, dt, ramp, o) => ART.box(b, x, y, w, hf, dt, ramp, o);
  function fin(b, g, ax, ay, extra) {
    b.outline(INK, { sides: 'lrb' }); b.outline(0, { auto: true, sides: 't' });
    return Object.assign({ cv: b.canvas(), glow: g ? g.canvas() : null, w: b.w, h: b.h, ax, ay }, extra || {});
  }
  /* cylindre vertical vu de 3/4 : fond, flanc ombré, dessus éclairé */
  function cyl(b, cx, y0, y1, rx, ramp, ry, topV = 0.85) {
    ry = ry || Math.max(1.5, rx * 0.4);
    b.ellipse(cx, y1, rx, ry, (x, y, dx) => rampPick(ramp, clamp(0.42 - dx * 0.25), x, y));
    for (let y = y0; y <= y1; y++) for (let x = Math.round(cx - rx); x < Math.round(cx + rx); x++) {
      const t = (x + 0.5 - (cx - rx)) / (2 * rx);
      b.set(x, y, rampPick(ramp, clamp(0.72 - t * 0.5 + (t < 0.12 ? -0.12 : 0) - (y - y0) / Math.max(1, y1 - y0) * 0.08), x, y));
    }
    b.ellipse(cx, y0, rx, ry, (x, y, dx, dy) => rampPick(ramp, clamp(topV - dx * 0.15 - dy * 0.1), x, y));
  }
  function blob(b, cx, cy, rx, ry, ramp, bias = 0) { PX.shadeBlob(b, cx, cy, rx, ry, ramp, { bias }); }
  function legsA(b, x0, x1, y0, y1, ramp = WD) { b.line(x0, y0, x0 - 2, y1, ramp[2]); b.line(x0 + 1, y0, x0 - 1, y1, ramp[4]); b.line(x1, y0, x1 + 2, y1, ramp[2]); b.line(x1 - 1, y0, x1 + 1, y1, ramp[3]); }
  const ux = { fin, cyl, blob, box, R5, clamp };
  ART.uxKit = ux;

  /* ======================= OUTILS PARTAGÉS (ux) ======================= */
  /* image peinte dans un cadre (x, y, w, h) : photos, cartes, affiches, tableaux de départs… */
  function picture(b, g, kind, x, y, w, h, seed = 1) {
    const r = PX.rng(seed * 13 + 7);
    const bgc = { photo: '#c9a77a', portraits: '#3a2a3a', map: '#e8dcc0', departures: '#1c1e2a', metro: '#efe9dc', smiley: '#2a2a44', sleeve: '#2c2c3a', tree: '#e6dcc4', text: '#efe7d6', poster: '#2a2040', chart: '#e9e0c8', press: '#e4dccb', law: '#f1ece0', flyer: '#1d1a30', rules: '#f3eee2', portraits2: '#d9cbb0', posters: '#2a2338', cover: '#f3ead6', plan: '#dfe6e8' }[kind] || '#ddd';
    b.rect(x, y, w, h, hex(bgc));
    const C = c => hex(c);
    if (kind === 'photo' || kind === 'portraits2') {
      for (let y2 = y; y2 < y + h; y2++) b.hline(x, x + w - 1, y2, PX.mix(hex('#e0c49a'), hex('#8a6a4a'), (y2 - y) / h * 0.6));
      const n = kind === 'photo' ? 3 : 4; const sp = w / n;
      for (let k = 0; k < n; k++) { const cx = Math.round(x + sp * k + sp / 2); const hy = y + Math.round(h * 0.32); b.ellipse(cx, hy, 2.4, 2.8, C('#6a4a32')); b.rect(cx - 3, hy + 3, 7, h - (hy - y) - 3, C(['#4a3a30', '#3a2e2a', '#5a4434', '#40342c'][k % 4])); b.set(cx - 1, hy - 2, C('#2a1d1f')); b.hline(cx - 2, cx + 1, hy - 3, C('#2a1d1f')); }
    } else if (kind === 'portraits') {
      const n = Math.max(2, Math.floor(w / 9)); const fw = Math.floor((w - 2) / n) - 1;
      for (let k = 0; k < n; k++) { const fx = x + 1 + k * (fw + 1), fy = y + 2 + (k % 2); b.rect(fx, fy, fw, h - 4, C('#d8a640')); b.rect(fx + 1, fy + 1, fw - 2, h - 6, C(['#c9b08a', '#9fb0c0', '#c0a0b0', '#b0c0a0'][k % 4])); const cx = fx + fw / 2; b.ellipse(cx, fy + 5, 2, 2.4, C(['#a8693f', '#e6b48f', '#7a4a2b', '#f3d2b6'][(k + seed) % 4])); b.rect(Math.round(cx - 2.5), fy + 8, 5, h - 14, C('#2c2c3a')); }
    } else if (kind === 'map' || kind === 'plan') {
      for (let k = 0; k < 6; k++) { b.line(x + r.int(0, w), y, x + r.int(0, w), y + h - 1, C(['#c05a4a', '#e0b040', '#7a9ab0'][k % 3])); }
      b.ellipse(x + w * 0.65, y + h * 0.4, w * 0.18, h * 0.15, C('#8fb0c8'));
      for (let k = 1; k < 3; k++) b.vline(x + Math.round(w * k / 3), y, y + h - 1, C('#bfae8e'));
      b.ellipse(x + w * 0.3, y + h * 0.6, 1.5, 1.5, C('#e25a5a'));
    } else if (kind === 'departures') {
      for (let row = 0; row < Math.floor((h - 2) / 4); row++) { const yy = y + 2 + row * 4; b.hline(x + 2, x + 2 + r.int(6, 10), yy, C('#ffd84f')); b.hline(x + w - 10, x + w - 4, yy, C('#ffd84f')); if (g) { g.hline(x + 2, x + 8, yy, C('#ffb84f')); } if (row % 3 === 1) b.set(x + w - 3, yy, C('#7cc46a')); }
    } else if (kind === 'metro') {
      const cols = ['#e25a5a', '#4f7fe0', '#ffd84f', '#7cc46a', '#a66bff'];
      for (let k = 0; k < 4; k++) { const yy = y + 3 + k * Math.floor((h - 6) / 3.2); b.line(x + 2, yy, x + w - 3, yy + r.int(-3, 3), C(cols[k])); for (let s = 0; s < 4; s++) b.set(x + 3 + s * Math.floor((w - 6) / 3), yy + (s === 3 ? 0 : 0), C('#ffffff')); }
      b.line(x + w / 2, y + 2, x + w / 2 + 2, y + h - 3, C(cols[4]));
    } else if (kind === 'smiley') {
      const cx = x + w / 2, cy = y + h / 2, rr = Math.min(w, h) / 2 - 2; b.ellipse(cx, cy, rr, rr, (xx, yy, dx, dy) => rampPick(R5('#ffd84f'), clamp(0.8 - dx * 0.2 - dy * 0.3), xx, yy));
      b.rect(Math.round(cx - rr * 0.4), Math.round(cy - rr * 0.35), 2, 3, INK); b.rect(Math.round(cx + rr * 0.25), Math.round(cy - rr * 0.35), 2, 3, INK);
      for (let a = 0.2; a < Math.PI - 0.2; a += 0.15) b.set(Math.round(cx + Math.cos(a) * rr * 0.6), Math.round(cy + Math.sin(a) * rr * 0.5), INK);
    } else if (kind === 'sleeve' || kind === 'cover') {
      const col = r.pick(['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a', '#e25a5a']);
      b.rect(x, y, w, h, C(kind === 'cover' ? '#f3ead6' : col));
      b.ellipse(x + w / 2, y + h / 2, Math.min(w, h) * 0.34, Math.min(w, h) * 0.34, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.3 ? C(kind === 'cover' ? col : '#f3ead6') : C('#191621'));
      if (kind === 'cover') { b.hline(x + 2, x + w - 3, y + 2, C(col)); }
    } else if (kind === 'tree') {
      const pts = [[0.5, 0.15], [0.25, 0.45], [0.75, 0.45], [0.12, 0.8], [0.38, 0.8], [0.62, 0.8], [0.88, 0.8]];
      const lk = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
      for (const [a, c2] of lk) b.line(x + pts[a][0] * w, y + pts[a][1] * h, x + pts[c2][0] * w, y + pts[c2][1] * h, C('#6a4a32'));
      pts.forEach((p, k) => b.rect(Math.round(x + p[0] * w) - 2, Math.round(y + p[1] * h) - 1, 4, 3, C(['#3f7a55', '#ff8f3a', '#4f7fe0', '#ff4fa0', '#ffd84f', '#a66bff', '#52f2ff'][k])));
    } else if (kind === 'text' || kind === 'law' || kind === 'rules') {
      if (kind === 'law') { b.rect(x + 2, y + 2, 3, 4, C('#2f4f9f')); b.rect(x + 5, y + 2, 3, 4, C('#f3f3f3')); b.rect(x + 8, y + 2, 3, 4, C('#d03a3a')); }
      for (let yy = y + (kind === 'law' ? 8 : 3); yy < y + h - 2; yy += 2) b.hline(x + 2, x + 2 + r.int(Math.floor(w * 0.45), w - 5), yy, C('#5a5560'));
      if (kind === 'text') b.ellipse(x + w - 6, y + h - 6, 3, 3, (xx, yy, dx, dy) => Math.hypot(dx, dy) > 0.6 ? C('#c03a3a') : 0);
      if (kind === 'rules') { b.rect(x + 2, y + 2, w - 4, 3, C('#a66bff')); }
    } else if (kind === 'poster' || kind === 'flyer' || kind === 'posters') {
      const n = kind === 'posters' ? Math.max(2, Math.floor(w / 9)) : 1;
      for (let k = 0; k < n; k++) {
        const pw = Math.floor(w / n), px = x + k * pw;
        const col = R5(r.pick(['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a', '#7cc46a']));
        b.rect(px + 1, y + 1, pw - 2, h - 2, col[3]); b.rect(px + 2, y + 2, pw - 4, Math.floor(h * 0.4), col[1]);
        b.ellipse(px + pw / 2, y + h * 0.25, pw * 0.22, pw * 0.22, col[5]);
        b.hline(px + 2, px + pw - 3, y + Math.floor(h * 0.6), C('#f3ead6')); b.hline(px + 2, px + pw - 5, y + Math.floor(h * 0.6) + 2, C('#1a1426')); b.hline(px + 2, px + pw - 4, y + h - 4, C('#f3ead6'));
        if (g && kind === 'flyer') g.ellipse(px + pw / 2, y + h * 0.25, pw * 0.22, pw * 0.22, col[5]);
      }
    } else if (kind === 'chart') {
      b.hline(x + 2, x + w - 3, y + h - 3, C('#3a3448'));
      for (let k = 0; k < 6; k++) { const bh = r.int(3, h - 6); b.rect(x + 3 + k * Math.floor((w - 6) / 6), y + h - 3 - bh, 3, bh, C(['#ff8f3a', '#4f7fe0', '#7cc46a', '#e25a5a', '#a66bff', '#ffd84f'][k])); }
    } else if (kind === 'press') {
      b.rect(x + 2, y + 2, w - 4, 3, C('#2a2630'));
      for (let c2 = 0; c2 < 2; c2++) for (let yy = y + 7; yy < y + h - 2; yy += 2) b.hline(x + 2 + c2 * Math.floor(w / 2), x + c2 * Math.floor(w / 2) + Math.floor(w / 2) - 3, yy, C('#77727a'));
      b.rect(x + w - 10, y + 7, 7, 6, C('#8a8a92'));
    }
  }
  /* panneau peint : chevalet, poteaux, pied central ou panneau mural épais */
  ART.uxEasel = function (kind = 'photo', o = {}) {
    const { w = 26, h = 20, legs = 'easel', frame = '#8a5a32', seed = 1, lit = false } = o;
    return PX.cached('uxEasel:' + kind + w + h + legs + frame + seed + lit, () => {
      const legH = legs === 'wall' ? 6 : legs === 'low' ? 6 : 14;
      const W = w + 8, H = h + legH + 8;
      const b = PX.buf(W, H), g = lit || kind === 'departures' || kind === 'flyer' ? PX.buf(W, H) : null;
      const F = R5(frame);
      const x = 4, y = 2;
      if (legs === 'easel') { b.line(x + w / 2, y, x + w / 2 + 3, H - 2, WD[2]); legsA(b, x + 4, x + w - 5, y + h - 2, H - 2); }
      else if (legs === 'post' || legs === 'low') { for (const px of [x + 3, x + w - 4]) { b.rect(px, y + h, 2, H - y - h - 1, MT[3]); b.vline(px, y + h, H - 2, MT[5]); } }
      else if (legs === 'stand') { b.rect(x + w / 2 - 1, y + h, 3, H - y - h - 2, MT[3]); b.rect(x + w / 2 - 5, H - 3, 11, 2, MT[2]); }
      else if (legs === 'wall') { box(b, x - 3, y + h - 2, w + 6, legH, 2, SW); }
      b.rect(x - 1, y - 1, w + 2, h + 2, F[1]); b.rect(x, y, w, h, F[3]); b.hline(x - 1, x + w, y - 1, F[4]);
      picture(b, g, kind, x + 1, y + 1, w - 2, h - 2, seed);
      if (lit && g) g.rect(x + 1, y + 1, w - 2, h - 2, hex('#fff0c0'));
      b.hline(x, x + w - 1, y + h - 1, F[1]);
      return fin(b, g, Math.round(x + w / 2), H - 2);
    });
  };
  /* objet posé sur un socle de pierre */
  ART.uxPedestal = function (kind = 'compass', col = '#d8a640', o = {}) {
    const { plinth = 'stone', ph = 14 } = o;
    return PX.cached('uxPed:' + kind + col + plinth + ph, () => {
      const W = 26, H = 30 + ph;
      const b = PX.buf(W, H), g = PX.buf(W, H);
      const PR = plinth === 'wood' ? WD : plinth === 'stump' ? WD : plinth === 'metal' ? MT : SW;
      if (plinth === 'stump') { cyl(b, 13, H - ph - 1, H - 4, 9, WD, 3); b.ellipse(13, H - ph - 1, 7, 2.2, (x, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 4) & 1) ? hex('#c9a06a') : hex('#a8804a')); for (const dx of [-10, 9]) b.set(13 + dx, H - 4, WD[2]); }
      else { box(b, 3, H - ph - 4, 20, ph - 1, 4, PR); b.rect(2, H - ph - 5, 22, 2, PR[PR.length - 2]); }
      const top = H - ph - 4, C = R5(col);
      if (kind === 'compass') { b.ellipse(13, top - 3, 9, 4, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.8 ? C[2] : hex('#efe7d6')); b.line(5, top - 3, 21, top - 3, hex('#c03a3a')); b.line(13, top - 6, 13, top, INK); PX.text3(b, 'L', 4, top - 11, hex('#4f7fe0')); PX.text3(b, 'R', 19, top - 11, hex('#e25a5a')); b.rect(12, top - 4, 3, 2, C[4]); }
      else if (kind === 'book') { b.poly([[4, top - 2], [13, top - 5], [22, top - 2], [13, top + 1]], hex('#efe7d6')); b.line(13, top - 5, 13, top + 1, hex('#bdb3a0')); for (let k = 0; k < 3; k++) { b.hline(6, 11, top - 3 + k, hex('#8a8090')); b.hline(15, 20, top - 3 + k, hex('#8a8090')); } b.poly([[19, top - 4], [22, top - 2], [20, top - 1]], hex('#d8cdb4')); b.hline(4, 22, top, C[1]); }
      else if (kind === 'gear') { const cx = 13, cy = top - 9; for (let a = 0; a < 8; a++) { const an = a / 8 * Math.PI * 2; b.rect(Math.round(cx + Math.cos(an) * 8) - 1, Math.round(cy + Math.sin(an) * 8) - 1, 3, 3, C[2]); } b.ellipse(cx, cy, 7.5, 7.5, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.35 ? INK : rampPick(C, clamp(0.7 - dx * 0.3 - dy * 0.3), x, y)); }
      else if (kind === 'trophy') { const G2 = R5('#e6b830'); b.rect(10, top - 3, 7, 3, G2[2]); b.rect(12, top - 9, 3, 6, G2[3]); b.poly([[7, top - 20], [19, top - 20], [16, top - 10], [10, top - 10]], (x, y) => rampPick(G2, clamp(0.85 - (x - 7) / 14), x, y)); b.ellipse(6, top - 16, 2, 3, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.5 ? G2[2] : 0); b.ellipse(20, top - 16, 2, 3, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.5 ? G2[2] : 0); b.set(9, top - 18, G2[5]); g.set(9, top - 18, G2[5]); }
      else if (kind === 'glass') { b.ellipse(13, top - 1, 4, 1.4, hex('#d6e8ee')); b.vline(13, top - 8, top - 1, hex('#d6e8ee')); b.poly([[7, top - 17], [19, top - 17], [13, top - 8]], (x, y) => y < top - 13 ? hex('#ff7aa0') : hex('#c8e8f0')); b.hline(7, 19, top - 17, hex('#ffffff')); b.ellipse(16, top - 19, 2, 2, hex('#c8243a')); b.line(17, top - 21, 19, top - 25, hex('#6a3a2a')); }
      else if (kind === 'piggy') { blob(b, 13, top - 7, 9, 7, WD); b.rect(6, top - 2, 2, 3, WD[2]); b.rect(17, top - 2, 2, 3, WD[2]); b.ellipse(21, top - 7, 2, 2.5, WD[5]); b.set(21, top - 7, WD[1]); b.hline(11, 15, top - 13, INK); b.set(17, top - 10, INK); b.poly([[8, top - 13], [10, top - 16], [11, top - 12]], WD[4]); }
      else if (kind === 'box303') { box(b, 4, top - 9, 18, 5, 5, MT.slice(3)); for (let k = 0; k < 6; k++) b.set(6 + k * 3, top - 7, hex(['#f3ead6', '#c03a3a', '#f3ead6'][k % 3])); for (let k = 0; k < 8; k++) b.set(5 + k * 2, top - 3, k % 2 ? hex('#2a2630') : hex('#f3ead6')); b.set(20, top - 8, N.red); g.set(20, top - 8, N.red); }
      else if (kind === 'globe') { b.rect(12, top - 3, 3, 3, MT[3]); b.line(6, top - 20, 6, top - 4, C[2]); blob(b, 13, top - 12, 8, 8, RAMPS.water); for (let k = 0; k < 9; k++) b.set(9 + hash2(k, 1, 3) * 9, top - 16 + hash2(k, 2, 3) * 9, LF[5]); b.ellipse(11, top - 14, 3, 2, LF[5]); b.ellipse(16, top - 9, 2.5, 2, LF[4]); }
      else if (kind === 'loupe') { b.rect(6, top - 3, 14, 2, hex('#8a6a4a')); b.ellipse(12, top - 4, 3, 2, hex('#e25a5a')); b.line(16, top - 6, 21, top - 12, WD[3]); b.ellipse(12, top - 10, 6, 5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.78 ? C[2] : hex('#bfe0f0')); b.set(10, top - 12, hex('#ffffff')); }
      else if (kind === 'goldDisc') { b.rect(4, top - 22, 18, 20, hex('#2c2c3a')); b.rect(5, top - 21, 16, 18, hex('#3a3448')); b.ellipse(13, top - 12, 7, 7, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.25 ? hex('#c03a3a') : rampPick(R5('#e6b830'), clamp(0.8 - dx * 0.3 - dy * 0.3), x, y)); g.set(10, top - 15, hex('#ffe9a0')); }
      else if (kind === 'whistle') { b.ellipse(11, top - 4, 5, 3.5, (x, y, dx, dy) => rampPick(MT, clamp(0.8 - dx * 0.3 - dy * 0.3), x, y)); b.rect(14, top - 7, 8, 3, MT[6]); b.hline(14, 21, top - 7, MT[7]); b.line(8, top - 7, 4, top - 14, hex('#c03a3a')); }
      else if (kind === 'tv') { box(b, 4, top - 16, 18, 13, 3, WD); b.rect(6, top - 12, 11, 9, hex('#2a3a3a')); b.rect(7, top - 11, 9, 7, hex('#7ab0a0')); g.rect(7, top - 11, 9, 7, hex('#80c0b0')); for (let k = 0; k < 3; k++) b.hline(7, 15, top - 10 + k * 2, hex('#a0d0c0')); b.set(19, top - 10, MT[6]); b.set(19, top - 7, MT[6]); b.line(9, top - 16, 6, top - 22, MT[4]); b.line(15, top - 16, 19, top - 22, MT[4]); }
      else if (kind === 'shell') { b.poly([[5, top - 1], [13, top - 14], [21, top - 1]], (x, y) => rampPick(R5('#f0c8b0'), clamp(0.85 - (top - y) * 0.02 - (x - 5) * 0.02), x, y)); for (let k = 0; k < 4; k++) b.line(13, top - 13, 7 + k * 4, top - 1, hex('#c8908a')); b.ellipse(13, top, 8, 2, hex('#e8b0a0')); }
      else if (kind === 'ear') { b.ellipse(13, top - 10, 7, 9, (x, y, dx, dy) => rampPick(R5('#e6a088'), clamp(0.8 - dx * 0.3 - dy * 0.2), x, y)); b.ellipse(14, top - 10, 4, 6, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.5 ? hex('#a04a4a') : hex('#c87a6a')); b.ellipse(14, top - 6, 2, 2, hex('#7a2a3a')); b.rect(11, top - 2, 6, 2, MT[3]); }
      else if (kind === 'clock') { b.ellipse(13, top - 10, 9, 9, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.82 ? C[2] : hex('#f3ead6')); b.line(13, top - 10, 13, top - 17, INK); b.line(13, top - 10, 14, top - 16, INK); b.rect(11, top - 2, 5, 2, C[1]); }
      else if (kind === 'jar') { for (let k = 0; k < 3; k++) { const jx = 6 + k * 7; b.rect(jx - 3, top - 10, 6, 9, hex('#c8e0e0')); b.rect(jx - 3, top - 12, 6, 2, MT[4]); const cc = hex(['#ff4fa0', '#52f2ff', '#ffd84f'][k]); for (let i = 0; i < 6; i++) b.set(jx - 3 + i, top - 6 + Math.round(Math.sin(i * 1.3 + k) * 2), cc); g.set(jx, top - 6, cc); } }
      else if (kind === 'disc') { b.ellipse(13, top - 10, 9, 9, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.3 ? C[4] : (Math.round(d * 8) & 1 ? hex('#191621') : hex('#2a2630')); }); }
      else if (kind === 'cassette') { b.rect(4, top - 12, 18, 11, hex('#2c2c3a')); b.rect(6, top - 11, 14, 5, C[4]); b.ellipse(9, top - 5, 2, 2, hex('#f3ead6')); b.ellipse(17, top - 5, 2, 2, hex('#f3ead6')); b.hline(6, 19, top - 9, hex('#f3ead6')); }
      else if (kind === 'lamp') { b.rect(10, top - 12, 7, 10, MT[4]); b.rect(9, top - 14, 9, 2, MT[6]); b.rect(11, top - 10, 5, 6, hex('#ffe7a8')); g.rect(11, top - 10, 5, 6, hex('#ffcf7a')); b.line(10, top - 14, 13, top - 18, MT[5]); b.line(17, top - 14, 13, top - 18, MT[5]); }
      else if (kind === 'stamp') { b.rect(5, top - 6, 16, 5, hex('#e8d8b0')); b.rect(7, top - 13, 12, 7, hex('#efe7d6')); b.ellipse(13, top - 10, 3, 2.5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.6 ? hex('#c03a3a') : 0); b.rect(16, top - 18, 3, 6, WD[4]); b.ellipse(17.5, top - 19, 3, 2, WD[5]); }
      return fin(b, g, 13, H - 3);
    });
  };
  /* fauteuil capitonné (velours) */
  function armchairAt(b, x, y, col) {
    const C = R5(col);
    b.rect(x + 2, y, 16, 12, C[2]); b.rect(x + 3, y + 1, 14, 10, C[3]); for (const [i, j] of [[6, 4], [10, 4], [14, 4], [8, 7], [12, 7]]) b.set(x + i, y + j, C[1]);
    b.hline(x + 3, x + 16, y + 1, C[4]);
    b.rect(x, y + 8, 5, 10, C[2]); b.rect(x + 15, y + 8, 5, 10, C[1]); b.hline(x, x + 4, y + 8, C[4]); b.hline(x + 15, x + 19, y + 8, C[3]);
    b.rect(x + 5, y + 11, 10, 4, C[4]); b.hline(x + 5, x + 14, y + 11, C[5]);
    b.rect(x + 5, y + 15, 10, 3, C[2]);
    b.set(x + 1, y + 18, WD[2]); b.set(x + 18, y + 18, WD[2]);
  }
  ART.uxArmchair = function (col = '#8a2a4a') {
    return PX.cached('uxArm:' + col, () => { const b = PX.buf(22, 22); armchairAt(b, 1, 1, col); return fin(b, null, 11, 20); });
  };
  /* retouche d'une façade (ART.building) : porte grande ouverte sur un intérieur éclairé, etc. */
  ART.uxBldOverlay = function (o, kind, extra = {}) {
    return PX.cached('uxBld:' + JSON.stringify(o) + kind + JSON.stringify(extra), () => {
      const spr = ART.building(o);
      const b = PX.buf(spr.w, spr.h), g = PX.buf(spr.w, spr.h);
      const base = spr.base - 5, X = spr.X;
      if (kind === 'openDoors') {
        const dw = extra.dw || 56, dh = extra.dh || 40, dx = Math.round(spr.doorX - dw / 2), dy = base - dh;
        // encadrement, intérieur chaud, piste et boule à facettes, silhouettes
        b.rect(dx - 3, dy - 3, dw + 6, dh + 3, BR[1]); b.rect(dx - 2, dy - 2, dw + 4, 2, ST[5]);
        for (let j = 0; j < dh; j++) for (let i = 0; i < dw; i++) { const t = j / dh; b.set(dx + i, dy + j, PX.mix(hex(extra.inside || '#5a2a5a'), hex('#ffb86a'), clamp(t * 0.8 + hash2(i, j, 3) * 0.08))); }
        for (let i = 0; i < dw; i += 4) for (let j = dh - 8; j < dh; j++) if (((i >> 2) + (j >> 2)) & 1) b.set(dx + i + (j & 3), dy + j, hex(['#ff4fa0', '#52f2ff', '#ffd84f'][(i >> 2) % 3]));
        b.ellipse(dx + dw / 2, dy + 8, 4, 4, (x, y, ddx, ddy) => (x + y) & 1 ? hex('#e6eef8') : hex('#8a9ab8')); b.vline(Math.round(dx + dw / 2), dy, dy + 4, MT[3]);
        for (let k = 0; k < 5; k++) { const sx = dx + 6 + k * Math.floor((dw - 12) / 4), sy = dy + dh - 14 - (k % 2) * 2; b.ellipse(sx, sy, 2, 2.4, hex('#2a1830')); b.rect(sx - 2, sy + 2, 5, 9, hex('#2a1830')); if (k % 2) { b.line(sx - 2, sy + 3, sx - 5, sy - 2, hex('#2a1830')); } else b.line(sx + 2, sy + 3, sx + 5, sy - 1, hex('#2a1830')); }
        for (let j = 0; j < dh; j++) for (let i = 0; i < dw; i++) if ((j > dh * 0.45 || hash2(i, j, 5) < 0.3) && !(b.get(dx + i, dy + j) === hex('#2a1830'))) g.set(dx + i, dy + j, b.get(dx + i, dy + j));
        // vantaux coulissants repoussés de chaque côté
        for (const sx of [dx - 3 - 14, dx + dw + 3]) { b.rect(sx, dy - 2, 14, dh + 2, MT[3]); for (let i = 0; i < 14; i += 3) b.vline(sx + i, dy - 1, base - 1, MT[2]); b.hline(sx, sx + 13, dy - 2, MT[5]); b.rect(sx + 1, dy + dh / 2, 12, 3, hex('#ffd84f')); for (let i = 0; i < 12; i += 4) b.rect(sx + 1 + i, dy + dh / 2, 2, 3, INK); }
      } else if (kind === 'brokenWindows') {
        // vitres cassées : on repère les fenêtres claires et on y dessine des éclats sombres
        const src = spr.cv.getContext('2d').getImageData(0, 0, spr.w, spr.h).data;
        for (let y = 2; y < base - 4; y++) for (let x = 2; x < spr.w - 2; x++) {
          const i = (y * spr.w + x) * 4; const r = src[i], gg = src[i + 1], bb = src[i + 2];
          if (src[i + 3] && r > 200 && gg > 160 && bb < 170 && hash2(x >> 2, y >> 2, 11) < 0.55) b.set(x, y, hash2(x, y, 4) < 0.5 ? hex('#1a1a26') : hex('#2c3040'));
        }
      }
      const cv = document.createElement('canvas'); cv.width = spr.w; cv.height = spr.h; const c = cv.getContext('2d');
      c.drawImage(spr.cv, 0, 0); c.drawImage(b.canvas(), 0, 0);
      const gv = document.createElement('canvas'); gv.width = spr.w; gv.height = spr.h; const gc = gv.getContext('2d');
      if (spr.glow) gc.drawImage(spr.glow, 0, 0); gc.drawImage(g.canvas(), 0, 0);
      return { cv, glow: gv };
    });
  };
  /* petite table ronde avec un objet */
  ART.uxTable = function (kind = 'map', col = '#8a5a32') {
    return PX.cached('uxTable:' + kind + col, () => {
      const b = PX.buf(34, 30), g = PX.buf(34, 30); const C = R5(col);
      b.rect(15, 14, 3, 12, WD[2]); b.rect(10, 25, 13, 2, WD[2]);
      b.ellipse(17, 13, 15, 5, (x, y, dx, dy) => rampPick(C, clamp(0.8 - dy * 0.2 - dx * 0.1), x, y)); b.hline(3, 31, 16, C[1]);
      if (kind === 'map') { b.poly([[6, 12], [16, 9], [28, 11], [20, 16]], hex('#e8dcc0')); b.line(11, 10, 15, 15, hex('#bfae8e')); b.line(16, 9, 20, 16, hex('#bfae8e')); b.line(8, 12, 26, 12, hex('#c05a4a')); b.line(13, 14, 22, 10, hex('#4f7fe0')); b.set(18, 12, hex('#e25a5a')); }
      else if (kind === 'croissants') { for (let k = 0; k < 3; k++) { const cx = 10 + k * 7; b.ellipse(cx, 11, 4, 2.4, (x, y, dx, dy) => rampPick(R5('#d8963a'), clamp(0.8 - dy * 0.3), x, y)); b.set(cx - 1, 10, hex('#a8682a')); b.set(cx + 1, 11, hex('#a8682a')); } b.ellipse(25, 12, 3, 2, hex('#f3ead6')); b.ellipse(25, 11, 2, 1, hex('#5a3a2a')); }
      else if (kind === 'cups') { for (let k = 0; k < 4; k++) { const cx = 9 + k * 5; for (let s = 0; s < 3 + (k % 2); s++) b.rect(cx - 2, 11 - s * 2, 4, 2, hex(s % 2 ? '#e8e0d0' : '#c8d8e8')); } }
      else if (kind === 'program') { b.poly([[8, 10], [17, 8], [17, 14], [8, 15]], hex('#ffd84f')); b.poly([[17, 8], [26, 10], [26, 15], [17, 14]], hex('#f3ead6')); for (let k = 0; k < 3; k++) { b.hline(10, 15, 10 + k * 1.5, hex('#2a2630')); b.hline(19, 24, 11 + k * 1.5, hex('#2a2630')); } }
      else if (kind === 'stickers') { b.ellipse(15, 11, 4, 3, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.4 ? hex('#efe7d6') : hex('#e25a5a')); b.line(19, 11, 26, 12, hex('#efe7d6')); b.rect(23, 11, 4, 2, hex('#e25a5a')); }
      return fin(b, g, 17, 27);
    });
  };

  /* ======================= VALLÉE DES ÉCHOS (ec) ======================= */
  /* kiosque d'écoute : plancher rond, poteaux, toit conique, fauteuils et platine */
  ART.ecKiosk = function () {
    return PX.cached('ecKiosk', () => {
      const W = 124, H = 112; const b = PX.buf(W, H), g = PX.buf(W, H);
      const cx = 62, fy = 92;
      // plancher
      b.ellipse(cx, fy + 4, 58, 13, WD[2]);
      b.ellipse(cx, fy, 58, 13, (x, y, dx, dy) => rampPick(WD, clamp(0.72 - dy * 0.12 + ((x >> 2) & 1) * 0.04), x, y));
      for (let x = cx - 56; x < cx + 56; x += 6) b.line(x, fy - 12, x + (x - cx) * 0.1, fy + 12, WD[3]);
      // tapis
      b.ellipse(cx, fy, 34, 7, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.85 ? hex('#c8a040') : (Math.round(d * 5) & 1 ? hex('#8a2a4a') : hex('#a83a5a')); });
      // poteaux arrière
      for (const px of [cx - 40, cx + 40]) { b.rect(px - 2, 40, 4, fy - 52, WD[3]); b.vline(px - 2, 40, fy - 13, WD[5]); }
      // fauteuils et platine
      armchairAt(b, cx - 44, fy - 24, '#8a2a4a'); armchairAt(b, cx + 22, fy - 24, '#2f5f7a'); armchairAt(b, cx - 11, fy - 30, '#7a5a2a');
      box(b, cx - 9, fy - 8, 18, 6, 6, WD); b.ellipse(cx - 1, fy - 5, 5, 2, hex('#191621')); b.set(cx - 1, fy - 5, hex('#ff4fa0')); b.line(cx + 5, fy - 7, cx + 2, fy - 4, MT[6]);
      // casques suspendus
      for (const hx of [cx - 24, cx + 18]) { b.vline(hx, 44, 52, MT[4]); b.ellipse(hx, 56, 4, 4, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.6 ? hex('#2c2c3a') : 0); b.rect(hx - 5, 55, 2, 4, hex('#e25a5a')); b.rect(hx + 4, 55, 2, 4, hex('#e25a5a')); }
      // poteaux avant
      for (const px of [cx - 54, cx - 20, cx + 20, cx + 54]) { const bot = fy + (Math.abs(px - cx) > 30 ? 4 : 11); b.rect(px - 2, 42, 4, bot - 42, WD[4]); b.vline(px - 2, 42, bot, WD[6]); b.vline(px + 1, 42, bot, WD[2]); b.rect(px - 3, bot - 2, 6, 3, SW[3]); }
      // toit conique en tuiles vertes
      const RR = RAMPS.roofG;
      b.poly([[cx, 2], [cx + 62, 42], [cx - 62, 42]], (x, y) => { const row = Math.floor((y - 2) / 5); const t = (x - (cx - 62)) / 124; let v = 0.72 - t * 0.45 + (row & 1 ? 0.06 : 0); if ((y - 2) % 5 === 4) v -= 0.2; if (((x + row * 3) % 7) === 0) v -= 0.12; return rampPick(RR, clamp(v), x, y); });
      for (let x = cx - 62; x <= cx + 62; x++) { const s = Math.floor((x - cx + 62) / 8) & 1; for (let j = 0; j < 4 + s; j++) b.set(x, 42 + j, j === 0 ? RR[2] : hex(s ? '#c8a040' : '#8a2a4a')); }
      b.rect(cx - 2, 0, 4, 4, hex('#c8a040')); b.set(cx, 0, hex('#ffe08a'));
      // guirlande sous l'avant-toit
      for (let x = cx - 58; x < cx + 58; x += 6) { const yy = 48 + Math.round(Math.sin((x - cx + 58) / 116 * Math.PI) * 4); const c = [N.yellow, N.pink, N.cyan, N.orange][((x + 58) / 6 | 0) % 4]; b.set(x, yy, c); g.set(x, yy, c); }
      // panneau
      b.rect(cx - 22, 30, 44, 10, WD[2]); b.rect(cx - 21, 31, 42, 8, hex('#2f4f3f')); PX.text(b, 'ÉCOUTE', cx - 17, 32, hex('#f3ead6')); g.rect(cx - 21, 31, 42, 8, 0);
      return fin(b, g, cx, fy + 12);
    });
  };
  ART.ecHourglass = function () {
    return PX.cached('ecHour', () => {
      const fr = [0, 1].map(f => {
        const b = PX.buf(26, 46);
        for (const y of [2, 39]) box(b, 1, y, 24, 3, 3, WD);
        for (const x of [3, 21]) { b.rect(x, 7, 2, 32, WD[3]); b.vline(x, 7, 38, WD[5]); }
        const glass = (y) => { const t = Math.abs(y - 22.5) / 16; return Math.max(1, Math.round(8 * t + 1)); };
        for (let y = 7; y < 39; y++) { const hw = glass(y); for (let x = 13 - hw; x < 13 + hw; x++) b.set(x, y, hex(x < 12 ? '#d8eef0' : '#a8c8d0')); }
        for (let y = 9; y < 17; y++) { const hw = glass(y) - 1; for (let x = 13 - hw; x < 13 + hw; x++) if (y > 11) b.set(x, y, rampPick(R5('#e0b050'), clamp(0.7 - (x - 13) * 0.06), x, y)); }
        for (let y = 31; y < 39; y++) { const hw = Math.min(glass(y) - 1, (y - 30) * 1.4); for (let x = Math.round(13 - hw); x < 13 + hw; x++) b.set(x, y, rampPick(R5('#e0b050'), clamp(0.7 - (x - 13) * 0.06 - (y - 31) * 0.02), x, y)); }
        for (let y = 23; y < 31; y++) if ((y + f) % 2) b.set(13, y, hex('#e0b050'));
        b.set(9, 10, hex('#ffffff')); b.set(9, 34, hex('#ffffff'));
        return fin(b, null, 13, 44).cv;
      });
      return { frames: fr, w: 26, h: 46, ax: 13, ay: 44 };
    });
  };
  ART.ecBigDrum = function () {
    return PX.cached('ecDrum', () => {
      const b = PX.buf(40, 42);
      for (const x of [6, 33]) b.line(x, 40, x + (x < 20 ? 4 : -4), 22, WD[2]);
      cyl(b, 20, 10, 32, 17, R5('#b03a3a'), 6);
      for (let x = 4; x < 37; x += 4) { b.line(x, 14, x + 2, 30, hex('#f3ead6')); b.line(x + 2, 30, x + 4, 14, hex('#e8dcc4')); }
      b.ellipse(20, 10, 17, 6, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.88 ? hex('#c8a040') : rampPick(R5('#efe2c4'), clamp(0.8 - dx * 0.1 - dy * 0.15), x, y));
      b.ellipse(20, 32, 17, 6, (x, y, dx, dy) => dy > 0.2 && Math.hypot(dx, dy) > 0.82 ? hex('#c8a040') : 0);
      b.line(26, 8, 36, 0, WD[5]); b.ellipse(26, 8, 3, 2, hex('#f3ead6'));
      return fin(b, null, 20, 40);
    });
  };
  ART.ecStoneBass = function () {
    return PX.cached('ecSBass', () => {
      const b = PX.buf(30, 64);
      box(b, 3, 52, 24, 6, 4, SW);
      const S5 = SW;
      blob(b, 15, 42, 11, 9, S5); blob(b, 15, 30, 9, 8, S5);
      b.rect(12, 34, 6, 4, S5[3]);
      b.ellipse(10, 37, 1.5, 3, S5[1]); b.ellipse(20, 37, 1.5, 3, S5[1]);
      b.rect(14, 6, 3, 24, S5[4]); b.vline(14, 6, 29, S5[6]); b.ellipse(15.5, 5, 3, 3, S5[5]); b.set(16, 4, S5[2]);
      for (const x of [14, 15, 16]) b.vline(x, 8, 46, hex('#e8e4d8'));
      b.rect(12, 46, 7, 2, S5[1]);
      for (let k = 0; k < 6; k++) b.set(5 + hash2(k, 1, 7) * 20, 28 + hash2(k, 2, 7) * 22, LF[4]);
      return fin(b, null, 15, 60);
    });
  };
  ART.ecCarpet = function () {
    return PX.cached('ecCarpet', () => {
      const fr = [0, 1, 2, 3].map(f => {
        const b = PX.buf(46, 30); const off = [0, 1, 2, 1][f];
        b.ellipse(23, 26, 16, 3, hex('#2a2440'));
        const y0 = 6 + off;
        for (let j = 0; j < 12; j++) for (let i = 0; i < 36; i++) {
          const x = 5 + i + Math.round(j * 0.3), y = y0 + j + Math.round(Math.sin((i + f * 3) / 6) * 1.5);
          const border = j < 2 || j > 9 || i < 2 || i > 33;
          const pat = ((i >> 2) + (j >> 1)) % 3;
          b.set(x, y, border ? hex('#c8a040') : hex(['#8a2a4a', '#2f4f7a', '#a83a5a'][pat]));
        }
        b.hline(5, 40, y0 + 13, hex('#5a1a2a'));
        for (const ty of [y0 + 2, y0 + 6, y0 + 10]) { b.set(3, ty, hex('#ffd84f')); b.set(43, ty + 3, hex('#ffd84f')); }
        return fin(b, null, 23, 27).cv;
      });
      return { frames: fr, w: 46, h: 30, ax: 23, ay: 27 };
    });
  };
  ART.ecLectern = function () {
    return PX.cached('ecLect', () => {
      const b = PX.buf(24, 36);
      b.rect(10, 14, 4, 18, WD[3]); b.vline(10, 14, 31, WD[5]); b.rect(5, 31, 14, 3, WD[2]);
      b.poly([[2, 14], [22, 14], [20, 6], [4, 6]], (x, y) => rampPick(WD, clamp(0.7 - (14 - y) * 0.02), x, y));
      b.poly([[4, 12], [12, 11], [12, 4], [5, 5]], hex('#efe7d6')); b.poly([[12, 11], [20, 12], [19, 5], [12, 4]], hex('#e2d8c4'));
      for (let k = 0; k < 3; k++) { b.hline(6, 10, 6 + k * 2, hex('#6a6070')); b.hline(14, 18, 6 + k * 2, hex('#6a6070')); }
      b.line(19, 4, 22, 0, hex('#c03a3a'));
      return fin(b, null, 12, 33);
    });
  };
  ART.ecYarn = function () {
    return PX.cached('ecYarn', () => {
      const b = PX.buf(40, 26); const C = R5('#c8405a');
      for (let x = 22; x < 39; x++) b.set(x, 22 + Math.round(Math.sin(x / 3) * 1.5), C[3]);
      blob(b, 14, 13, 11, 10, C);
      for (let k = 0; k < 7; k++) { const a = k * 0.9; b.line(14 + Math.cos(a) * 9, 13 + Math.sin(a) * 8, 14 - Math.cos(a + 1.2) * 9, 13 - Math.sin(a + 1.2) * 8, C[1]); }
      b.line(7, 6, 12, 3, C[5]);
      return fin(b, null, 14, 23);
    });
  };
  ART.ecPaddedDoor = function () {
    return PX.cached('ecPadDoor', () => {
      const b = PX.buf(32, 54);
      box(b, 1, 4, 30, 44, 4, SW);
      b.rect(6, 12, 20, 34, WD[2]);
      const C = R5('#7a3a4a');
      for (let j = 0; j < 32; j++) for (let i = 0; i < 18; i++) { const dx = ((i + (j >> 2 & 1) * 2) % 4) - 2, dy = (j % 4) - 2; b.set(7 + i, 13 + j, rampPick(C, clamp(0.55 - Math.hypot(dx, dy) * 0.12 + (i < 2 ? 0.1 : 0)), 7 + i, 13 + j)); }
      for (let j = 0; j < 32; j += 4) for (let i = 0; i < 18; i += 4) b.set(7 + i + (j >> 2 & 1) * 2, 13 + j, hex('#e0b050'));
      b.rect(22, 28, 2, 4, hex('#e0b050'));
      b.rect(10, 6, 12, 4, hex('#2c2c3a')); PX.text3(b, 'CHUT', 11, 6, hex('#ff4a4a'));
      return fin(b, null, 16, 51);
    });
  };
  /* poteau indicateur à sept flèches */
  ART.ecGenrePost = function () {
    return PX.cached('ecGenre', () => {
      const W = 96, H = 112; const b = PX.buf(W, H), g = PX.buf(W, H); const cx = 48;
      b.rect(cx - 3, 6, 6, H - 12, WD[3]); b.vline(cx - 3, 6, H - 7, WD[5]); b.vline(cx + 2, 6, H - 7, WD[1]);
      b.ellipse(cx, H - 6, 9, 3, SW[3]); b.rect(cx - 5, H - 9, 10, 4, SW[4]);
      b.ellipse(cx, 5, 4, 3, hex('#c8a040'));
      const arr = [['HOUSE', '#e25a5a', 1], ['TECHNO', '#5a6a8a', -1], ['AMBIENT', '#3fa7a0', -1], ['BREAKS', '#7cc46a', 1], ['TRANCE', '#a66bff', -1], ['ELECTRO', '#ffd84f', 1], ['DUB', '#ff8f3a', 1]];
      arr.forEach(([t, col, dir], k) => {
        const y = 10 + k * 12, w = 42; const C = R5(col);
        const x0 = dir > 0 ? cx + 1 : cx - w - 1, x1 = x0 + w;
        b.rect(x0, y, w, 9, C[3]); b.hline(x0, x1 - 1, y, C[4]); b.hline(x0, x1 - 1, y + 8, C[1]);
        const tip = dir > 0 ? x1 : x0 - 1;
        for (let j = 0; j < 9; j++) { const L = 5 - Math.abs(j - 4); for (let i = 0; i <= L; i++) b.set(tip + dir * i, y + j, C[3]); }
        const tw = t.length * 4; PX.text3(b, t, dir > 0 ? x0 + 3 : x1 - tw - 2, y + 2, hex(col === '#ffd84f' ? '#2a2630' : '#f3ead6'));
        b.set(dir > 0 ? x0 + 1 : x1 - 2, y + 4, MT[6]);
      });
      return fin(b, g, cx, H - 4);
    });
  };
  ART.ecSpeedometer = function () {
    return PX.cached('ecSpeedo', () => {
      const fr = [0, 1, 2, 3].map(f => {
        const b = PX.buf(32, 46), g = PX.buf(32, 46);
        b.rect(15, 22, 3, 22, MT[3]); b.vline(15, 22, 43, MT[5]); b.rect(10, 42, 13, 2, MT[2]);
        b.ellipse(16, 15, 14, 13, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.86 ? MT[5] : hex('#1c1e2a'));
        for (let k = 0; k <= 8; k++) { const a = Math.PI * (0.85 + k * 0.1625); const c = k < 3 ? hex('#7cc46a') : k < 6 ? hex('#ffd84f') : hex('#ff4a4a'); b.set(Math.round(16 + Math.cos(a) * 10), Math.round(16 + Math.sin(a) * 10), c); g.set(Math.round(16 + Math.cos(a) * 10), Math.round(16 + Math.sin(a) * 10), c); }
        const a = Math.PI * (1.25 + [0, 0.15, 0.3, 0.15][f]); b.line(16, 16, Math.round(16 + Math.cos(a) * 9), Math.round(16 + Math.sin(a) * 9), hex('#ff4a4a'));
        b.ellipse(16, 16, 1.5, 1.5, MT[6]); PX.text3(b, 'BPM', 11, 20, hex('#f3ead6'));
        return fin(b, g, 16, 44);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: 32, h: 46, ax: 16, ay: 44 };
    });
  };
  ART.ecKickPedal = function () {
    return PX.cached('ecKick', () => {
      const b = PX.buf(36, 36);
      b.ellipse(18, 15, 13, 13, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.86 ? hex('#c8c8d0') : d > 0.74 ? hex('#b03a3a') : rampPick(R5('#efe2c4'), clamp(0.8 - dx * 0.2 - dy * 0.2), x, y); });
      PX.text3(b, 'KICK', 11, 12, hex('#b03a3a'));
      b.rect(5, 27, 26, 3, MT[3]); b.rect(14, 22, 8, 10, MT[4]); b.poly([[12, 34], [24, 34], [22, 28], [14, 28]], MT[2]); b.line(18, 22, 18, 14, MT[6]); b.ellipse(18, 13, 2, 2, hex('#f3ead6'));
      return fin(b, null, 18, 34);
    });
  };
  ART.ecTapeEcho = function () {
    return PX.cached('ecEcho', () => {
      const fr = [0, 1].map(f => {
        const b = PX.buf(40, 30), g = PX.buf(40, 30);
        b.rect(17, 20, 6, 8, MT[2]);
        box(b, 1, 6, 38, 10, 8, R5('#4a6a5a'));
        b.ellipse(12, 9, 6, 2.6, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.35 ? MT[6] : hex('#4a3020'));
        b.ellipse(28, 9, 6, 2.6, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.35 ? MT[6] : hex('#4a3020'));
        b.set(12 + (f ? 3 : -3), 9, hex('#c8a070')); b.set(28 + (f ? -3 : 3), 9, hex('#c8a070'));
        for (let k = 0; k < 6; k++) b.set(5 + k * 6, 18, MT[6]);
        b.rect(28, 16, 8, 4, hex('#efe2a0')); b.set(30 + f * 2, 17, hex('#c03a3a')); g.rect(28, 16, 8, 4, hex('#ffcf7a'));
        PX.text3(b, 'ECHO', 4, 20, hex('#f3ead6'));
        return fin(b, g, 20, 28);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: 40, h: 30, ax: 20, ay: 28 };
    });
  };
  ART.ecGraffitiWall = function (seed = 1) {
    return PX.cached('ecGraf:' + seed, () => {
      const W = 76, H = 44; const b = PX.buf(W, H);
      for (let j = 0; j < 36; j++) for (let i = 0; i < 72; i++) { const row = j >> 2, off = (row & 1) * 4; const mortar = (j & 3) === 3 || ((i + off) & 7) === 7; b.set(2 + i, 4 + j, mortar ? BR[1] : rampPick(BR, clamp(0.55 - j * 0.006 + (hash2((i + off) >> 3, row, seed) - 0.5) * 0.2), i, j)); }
      b.hline(2, 73, 3, SW[5]); b.hline(2, 73, 4, SW[3]);
      // robot stylisé et lettres
      const C = [hex('#ff4fa0'), hex('#52f2ff'), hex('#ffd84f'), hex('#7cc46a')];
      b.rect(8, 10, 12, 10, C[1]); b.rect(10, 13, 3, 2, INK); b.rect(15, 13, 3, 2, INK); b.hline(11, 17, 17, INK); b.rect(9, 20, 10, 12, C[1]); b.vline(13, 6, 9, C[1]);
      PX.text(b, 'KLING', 24, 12, C[0]); PX.text(b, 'KLANG', 28, 22, C[2]);
      for (let i = 0; i < 70; i += 3) b.set(4 + i, 36 + Math.round(Math.sin(i / 4) * 1.5), C[3]);
      return fin(b, null, 38, H - 2);
    });
  };
  /* observatoire : tour ronde et coupole fendue */
  ART.ecObservatory = function () {
    return PX.cached('ecObs', () => {
      const W = 104, H = 118; const b = PX.buf(W, H), g = PX.buf(W, H); const cx = 52;
      // tour
      for (let y = 56; y < 110; y++) for (let x = cx - 42; x < cx + 42; x++) { const t = (x - (cx - 42)) / 84; const row = (y - 56) >> 3; const joint = ((y - 56) & 7) === 7 || ((x + row * 6) % 14) === 0; b.set(x, y, joint ? SW[2] : rampPick(SW, clamp(0.78 - t * 0.55 + (hash2(x >> 2, y >> 2, 9) - 0.5) * 0.1), x, y)); }
      b.ellipse(cx, 110, 42, 6, (x, y, dx, dy) => dy > 0 ? SW[1] : 0);
      // porte et fenêtres
      b.rect(cx - 8, 84, 16, 26, WD[2]); b.ellipse(cx, 84, 8, 6, WD[2]); b.rect(cx - 6, 86, 12, 24, WD[4]); b.vline(cx, 86, 109, WD[2]); b.set(cx + 4, 98, hex('#e0b050'));
      for (const wx of [cx - 30, cx + 22]) { b.rect(wx, 72, 8, 12, WD[1]); b.rect(wx + 1, 73, 6, 10, hex('#ffcf7a')); g.rect(wx + 1, 73, 6, 10, hex('#ffcf7a')); b.vline(wx + 4, 73, 82, WD[2]); }
      b.hline(cx - 42, cx + 41, 56, SW[6]); b.hline(cx - 43, cx + 42, 57, SW[1]);
      // coupole (demi-sphère posée sur la tour)
      const d = PX.buf(W, H); PX.shadeBlob(d, cx, 56, 44, 44, MT, { lx: -0.6, ly: -0.7 });
      for (let y = 10; y < 56; y++) for (let x = 0; x < W; x++) { const c = d.get(x, y); if (c) b.set(x, y, c); }
      for (let x = cx - 44; x < cx + 44; x++) for (let y = 54; y < 58; y++) b.set(x, y, y < 56 ? MT[2] : SW[2]);
      for (let k = -3; k <= 3; k++) { const x0 = cx + k * 12; for (let y = 14; y < 54; y++) { const xx = Math.round(cx + (x0 - cx) * Math.sqrt(Math.max(0, 1 - ((56 - y) / 44) ** 2))); if (b.get(xx, y)) b.set(xx, y, MT[2]); } }
      // fente ouverte et lunette
      for (let y = 12; y < 54; y++) for (let x = cx - 5; x <= cx + 5; x++) if (b.get(x, y)) b.set(x, y, hex('#141830'));
      b.line(cx - 2, 46, cx + 14, 6, MT[6]); b.line(cx - 1, 46, cx + 15, 6, MT[4]); b.line(cx, 46, cx + 16, 6, MT[3]); b.rect(cx + 13, 3, 5, 4, MT[7]);
      for (let k = 0; k < 4; k++) { const sx = 10 + k * 25, sy = 4 + (k % 2) * 6; g.set(sx, sy, hex('#fff6c8')); }
      return fin(b, g, cx, 112);
    });
  };
  ART.ecSpectroscope = function () {
    return PX.cached('ecSpectro', () => {
      const W = 72, H = 88; const b = PX.buf(W, H), g = PX.buf(W, H);
      // trépied
      b.line(36, 50, 18, 84, WD[2]); b.line(37, 50, 19, 84, WD[4]); b.line(36, 50, 54, 84, WD[2]); b.line(37, 50, 55, 84, WD[3]); b.line(36, 50, 36, 84, WD[3]);
      b.ellipse(36, 50, 6, 4, MT[3]);
      // tube
      for (let k = 0; k < 44; k++) { const x = 18 + k, y = 58 - k * 0.95; for (let r = -5; r <= 5; r++) b.set(x - r * 0.3, y + r, rampPick(R5('#c8a040'), clamp(0.75 - r * 0.06 + (k % 9 === 0 ? -0.2 : 0)), x, y + r)); }
      b.ellipse(62, 16, 4, 6, MT[2]); b.ellipse(62, 16, 3, 4.6, hex('#bfe0f0')); b.ellipse(18, 58, 3, 5, MT[4]);
      // prisme et arc-en-ciel
      b.poly([[2, 42], [14, 42], [8, 32]], hex('#d8eef4')); b.line(2, 42, 8, 32, hex('#ffffff'));
      const cols = ['#ff4f6a', '#ff8f3a', '#ffd84f', '#7cc46a', '#52c8ff', '#7a6bff'];
      cols.forEach((c, k) => { for (let i = 0; i < 12; i++) { b.set(14 + i, 38 + k + Math.round(i * 0.25), hex(c)); g.set(14 + i, 38 + k + Math.round(i * 0.25), hex(c)); } });
      return fin(b, g, 36, 85);
    });
  };
  ART.ecBassNet = function () {
    return PX.cached('ecNet', () => {
      const b = PX.buf(48, 40), g = PX.buf(48, 40);
      for (const x of [3, 44]) { b.rect(x, 4, 2, 34, WD[3]); b.vline(x, 4, 37, WD[5]); }
      for (let y = 6; y < 30; y += 3) for (let x = 5; x < 44; x++) b.set(x, y + Math.round(Math.sin(x / 7) * 1), hex('#c8bfa8'));
      for (let x = 6; x < 44; x += 3) for (let y = 6; y < 30; y++) b.set(x + Math.round(Math.sin(y / 5)), y, hex('#b0a890'));
      for (let x = 7; x < 42; x++) { const y = 20 + Math.round(Math.sin(x / 5) * 6); b.set(x, y, hex('#52a8ff')); b.set(x, y + 1, hex('#3a78d0')); g.set(x, y, hex('#52a8ff')); }
      return fin(b, g, 24, 37);
    });
  };
  ART.ecSwatches = function () {
    return PX.cached('ecSwatch', () => {
      const b = PX.buf(36, 42);
      b.rect(3, 4, 30, 2, WD[4]); b.hline(3, 32, 4, WD[6]); for (const x of [4, 31]) { b.rect(x, 4, 2, 36, WD[3]); }
      const cols = ['#c8405a', '#3f7a55', '#c8a040', '#4f7fe0', '#efe2c4', '#7a5ad8'];
      cols.forEach((c, k) => { const x = 7 + (k % 3) * 8, y = 8 + Math.floor(k / 3) * 15; const C = R5(c); b.vline(x + 3, 6, y, MT[4]); for (let j = 0; j < 12; j++) for (let i = 0; i < 7; i++) b.set(x + i, y + j, rampPick(C, clamp(0.55 + (k === 1 ? ((i + j) & 1) * 0.2 : k === 3 ? (j % 3 === 0 ? 0.2 : 0) : k === 5 ? hash2(i, j, k) * 0.3 : 0) - i * 0.03), x + i, y + j)); });
      return fin(b, null, 18, 40);
    });
  };
  ART.ecMillefeuille = function () {
    return PX.cached('ecMille', () => {
      const b = PX.buf(36, 40);
      b.ellipse(18, 34, 16, 4, hex('#e8e4dc')); b.ellipse(18, 33, 15, 3.4, hex('#f6f2ea'));
      const layers = ['#d8963a', '#f3ead6', '#c8803a', '#f3ead6', '#d8963a', '#f3e2b0', '#c8803a'];
      layers.forEach((c, k) => { const y = 30 - k * 3; const C = R5(c); for (let j = 0; j < 3; j++) for (let i = 0; i < 26; i++) b.set(5 + i, y - j, rampPick(C, clamp(0.65 - i * 0.012 - (j === 2 ? -0.1 : 0)), 5 + i, y - j)); });
      for (let i = 0; i < 26; i++) b.set(5 + i, 9, i % 4 < 2 ? hex('#6a3a2a') : hex('#f3ead6'));
      b.rect(5, 8, 26, 1, hex('#f6f2ea'));
      return fin(b, null, 18, 37);
    });
  };
  ART.ecThreeShelf = function () {
    return PX.cached('ec3Shelf', () => {
      const b = PX.buf(36, 52), g = PX.buf(36, 52);
      box(b, 2, 2, 32, 44, 3, WD);
      for (const [y, c, lab] of [[8, '#52c8ff', 'AIGU'], [22, '#7cc46a', 'MÉD'], [36, '#ff4f6a', 'GRAVE']]) {
        b.rect(4, y, 28, 10, WD[1]); b.hline(4, 31, y + 10, WD[5]);
        const C = R5(c);
        if (lab === 'AIGU') { for (let k = 0; k < 4; k++) { b.ellipse(8 + k * 6, y + 6, 2, 3, C[4]); b.set(8 + k * 6, y + 2, C[5]); } }
        else if (lab === 'MÉD') { b.ellipse(12, y + 5, 5, 4, C[3]); b.rect(18, y + 2, 9, 8, C[2]); }
        else { b.ellipse(17, y + 5, 10, 5, C[2]); b.ellipse(17, y + 5, 5, 3, C[1]); }
        PX.text3(b, lab, 5, y - 1, hex('#f3ead6'));
        g.set(30, y + 2, C[4]);
      }
      return fin(b, g, 18, 49);
    });
  };
  ART.ecDiscoBall = function () {
    return PX.cached('ecDisco', () => {
      const fr = [0, 1, 2].map(f => {
        const b = PX.buf(24, 54), g = PX.buf(24, 54);
        b.line(12, 20, 4, 52, MT[3]); b.line(12, 20, 20, 52, MT[3]); b.vline(12, 20, 52, MT[4]);
        b.ellipse(12, 11, 9, 9, (x, y, dx, dy) => { const k = ((x >> 1) + (y >> 1) + f) % 4; return k === 0 ? hex('#ffffff') : rampPick(MT, clamp(0.85 - dx * 0.35 - dy * 0.3 - (k === 2 ? 0.15 : 0)), x, y); });
        for (let k = 0; k < 3; k++) { const x = 6 + ((k * 5 + f * 3) % 12), y = 6 + ((k * 7 + f * 2) % 10); b.set(x, y, hex('#ffffff')); g.set(x, y, hex('#e0f0ff')); }
        return fin(b, g, 12, 52);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: 24, h: 54, ax: 12, ay: 52 };
    });
  };
  ART.ecGoldMic = function () {
    return PX.cached('ecMic', () => {
      const b = PX.buf(18, 54), g = PX.buf(18, 54); const G2 = R5('#e6b830');
      b.vline(9, 12, 50, G2[3]); b.vline(8, 12, 50, G2[5]); b.ellipse(9, 51, 7, 2, G2[2]);
      b.ellipse(9, 7, 4, 5, (x, y, dx, dy) => ((x + y) & 1) ? MT[6] : MT[4]); b.rect(7, 11, 5, 3, G2[2]);
      g.set(7, 5, hex('#ffe9a0'));
      return fin(b, g, 9, 52);
    });
  };
  ART.ecFloorLight = function () {
    return PX.cached('ecFloorL', () => {
      const fr = [0, 1, 2].map(f => {
        const b = PX.buf(20, 20), g = PX.buf(20, 20);
        box(b, 2, 6, 16, 6, 6, MT.slice(1));
        const c = hex(['#ff4fa0', '#52f2ff', '#ffd84f'][f]);
        b.ellipse(10, 8, 5, 2, c); g.ellipse(10, 8, 6, 3, c);
        return fin(b, g, 10, 18);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: 20, h: 20, ax: 10, ay: 18 };
    });
  };
  /* parapet de pont en briques (une rive) */
  ART.ecParapet = function (len = 64) {
    return PX.cached('ecPara:' + len, () => {
      const b = PX.buf(len + 4, 18);
      box(b, 2, 2, len, 9, 4, BR);
      for (let i = 0; i < len; i += 8) b.vline(2 + i, 6, 14, BR[1]);
      b.hline(2, len + 1, 6, BR[2]);
      return fin(b, null, Math.round(len / 2) + 2, 16);
    });
  };
  /* chaîne d'assemblage : tapis, caisses qui avancent, marteaux en rythme */
  ART.ecAssembly = function () {
    return PX.cached('ecAssembly', () => {
      const W = 176, H = 66;
      const fr = [0, 1, 2, 3].map(f => {
        const b = PX.buf(W, H), g = PX.buf(W, H);
        // portiques
        for (const px of [30, 88, 146]) { b.rect(px - 16, 4, 3, 44, MT[3]); b.rect(px + 13, 4, 3, 44, MT[2]); b.rect(px - 16, 2, 32, 5, R5('#e0a030')[3]); for (let i = 0; i < 32; i += 6) b.rect(px - 16 + i, 2, 3, 5, INK); }
        // tapis
        box(b, 2, 38, W - 4, 12, 10, MT.slice(0, 6));
        for (let i = 0; i < W - 6; i += 6) b.vline(4 + ((i + f * 2) % (W - 6)), 39, 46, MT[1]);
        for (let i = 6; i < W - 6; i += 14) { b.ellipse(i, 54, 3, 3, MT[5]); b.set(i, 54, MT[2]); }
        for (const lx of [8, W - 12]) b.rect(lx, 58, 4, 6, MT[2]);
        // caisses
        for (let k = 0; k < 6; k++) { const x = 6 + ((k * 30 + f * 7) % (W - 22)); box(b, x, 30, 14, 6, 4, R5(k % 2 ? '#b07a40' : '#8a5a32')); b.hline(x, x + 13, 33, WD[2]); }
        // marteaux (temps forts)
        [30, 88, 146].forEach((px, k) => {
          const down = (f + k) % 2 === 0; const y = down ? 26 : 12;
          b.rect(px - 1, 7, 3, y - 7, MT[6]); box(b, px - 8, y, 16, 6, 3, R5('#b03a3a'));
          if (down) { b.set(px - 9, 34, hex('#ffd84f')); b.set(px + 9, 34, hex('#ffd84f')); g.set(px - 9, 34, hex('#ffd84f')); g.set(px + 9, 34, hex('#ffd84f')); }
        });
        // voyants
        for (let k = 0; k < 3; k++) { const c = (f + k) % 2 ? N.red : hex('#5a1a1a'); b.rect(20 + k * 58, 8, 3, 3, c); if ((f + k) % 2) g.rect(19 + k * 58, 7, 5, 5, N.red); }
        return fin(b, g, W / 2, H - 2);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: W, h: H, ax: W / 2, ay: H - 2 };
    });
  };
  ART.ecPiston = function () {
    return PX.cached('ecPiston', () => {
      const fr = [0, 1, 2, 3].map(f => {
        const b = PX.buf(30, 60), g = PX.buf(30, 60);
        box(b, 2, 44, 26, 10, 4, MT.slice(1));
        for (const x of [3, 25]) { b.rect(x, 4, 2, 41, MT[3]); b.vline(x, 4, 44, MT[5]); } b.rect(3, 3, 24, 3, MT[4]);
        const ext = [0, 8, 14, 8][f];
        cyl(b, 15, 6, 26, 8, R5('#7a8a9a'), 3);
        b.rect(13, 28, 5, 4 + ext, MT[7]); b.vline(13, 28, 31 + ext, MT[8]);
        box(b, 7, 32 + ext, 16, 3, 3, R5('#b03a3a'));
        for (let k = 0; k < 4; k++) b.set(6 + k * 6, 14, MT[2]);
        const c = f === 2 ? N.yellow : hex('#6a5a2a'); b.rect(13, 8, 4, 2, c); if (f === 2) g.rect(12, 7, 6, 4, N.yellow);
        return fin(b, g, 15, 57);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: 30, h: 60, ax: 15, ay: 57 };
    });
  };
  ART.ecRobotArm = function () {
    return PX.cached('ecRobot', () => {
      const fr = [0, 1, 2, 3].map(f => {
        const b = PX.buf(52, 56), g = PX.buf(52, 56); const O = R5('#e08a30');
        cyl(b, 18, 44, 50, 11, MT, 3);
        cyl(b, 18, 36, 44, 7, O, 2.5);
        const a1 = -1.2 + [0, 0.25, 0.4, 0.25][f], a2 = 0.5 + [0, 0.3, 0.6, 0.3][f];
        const ex = 18 + Math.cos(a1) * 20, ey = 36 + Math.sin(a1) * 20; const hx = ex + Math.cos(a2) * 16, hy = ey + Math.sin(a2) * 16;
        for (let t = 0; t <= 1; t += 0.05) { const x = 18 + (ex - 18) * t, y = 36 + (ey - 36) * t; b.rect(x - 3, y - 3, 6, 6, rampPick(O, 0.6 - t * 0.1, x | 0, y | 0)); }
        for (let t = 0; t <= 1; t += 0.06) { const x = ex + (hx - ex) * t, y = ey + (hy - ey) * t; b.rect(x - 2, y - 2, 4, 4, O[2]); }
        b.ellipse(ex, ey, 4, 4, MT[5]); b.ellipse(18, 36, 4, 4, MT[5]);
        b.line(hx, hy, hx + 4, hy + 4, MT[6]); b.line(hx, hy, hx - 3, hy + 5, MT[6]);
        b.set(hx, hy - 3, N.cyan); g.set(hx, hy - 3, N.cyan);
        return fin(b, g, 18, 52);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: 52, h: 56, ax: 18, ay: 52 };
    });
  };
  ART.ecWallChunk = function () {
    return PX.cached('ecWallChunk', () => {
      const b = PX.buf(40, 56);
      for (let y = 4; y < 50; y++) for (let x = 4; x < 36; x++) b.set(x, y, rampPick(ST, clamp(0.72 - (x - 4) * 0.012 + (hash2(x >> 1, y >> 1, 3) - 0.5) * 0.12), x, y));
      b.ellipse(20, 5, 16, 4, (x, y, dx, dy) => dy < 0 ? ST[7] : 0);
      PX.text(b, 'MAUER', 6, 14, hex('#ff4fa0')); for (let i = 6; i < 34; i++) b.set(i, 26 + Math.round(Math.sin(i / 2) * 2), hex('#52f2ff')); b.ellipse(14, 38, 5, 5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.6 ? hex('#ffd84f') : 0); b.rect(23, 33, 8, 9, hex('#7cc46a'));
      box(b, 1, 48, 38, 3, 3, ST);
      return fin(b, null, 20, 53);
    });
  };
  ART.ecMannequins = function () {
    return PX.cached('ecManne', () => {
      const W = 70, H = 52; const b = PX.buf(W, H);
      box(b, 2, 40, 66, 5, 4, R5('#2c2c3a'));
      for (let k = 0; k < 4; k++) {
        const x = 11 + k * 16;
        b.ellipse(x, 10, 3.5, 4, hex('#e8d8c8')); b.hline(x - 3, x + 3, 6, hex('#2a1d1f')); b.hline(x - 3, x + 2, 7, hex('#2a1d1f'));
        b.rect(x - 5, 14, 11, 12, hex('#c8303a')); b.vline(x, 15, 23, hex('#1a1426')); b.vline(x - 5, 14, 25, hex('#e8484a'));
        b.rect(x - 4, 26, 9, 14, hex('#22202a')); b.vline(x, 30, 39, INK);
        b.rect(x - 7, 15, 2, 10, hex('#c8303a')); b.rect(x + 6, 15, 2, 10, hex('#a8202a'));
      }
      return fin(b, null, W / 2, 46);
    });
  };
  ART.ecTubeRadio = function () {
    return PX.cached('ecRadio', () => {
      const b = PX.buf(34, 40), g = PX.buf(34, 40);
      for (const x of [6, 27]) b.rect(x, 28, 2, 10, WD[2]); b.rect(4, 27, 26, 3, WD[4]);
      b.poly([[4, 27], [30, 27], [30, 10], [24, 3], [10, 3], [4, 10]], (x, y) => rampPick(WD, clamp(0.75 - (x - 4) * 0.015 - (27 - y) * -0.004), x, y));
      b.ellipse(17, 12, 9, 6, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.8 ? WD[2] : ((x + y) & 1 ? hex('#c8b08a') : hex('#a89070')));
      b.rect(8, 20, 18, 4, hex('#efe2a0')); b.vline(14, 20, 23, hex('#c03a3a')); g.rect(8, 20, 18, 4, hex('#ffcf7a'));
      for (const x of [8, 25]) b.ellipse(x, 25, 1.5, 1.5, hex('#e0b050'));
      return fin(b, g, 17, 38);
    });
  };
  /* ascenseur de mine : chevalement à molette, cage, voyants rouges */
  ART.ecMineLift = function () {
    return PX.cached('ecMine', () => {
      const W = 96, H = 150;
      const fr = [0, 1].map(f => {
        const b = PX.buf(W, H), g = PX.buf(W, H); const RS = RAMPS.rust;
        // jambes du chevalement
        for (const [x0, x1] of [[14, 40], [82, 56]]) { b.line(x0, 140, x1, 22, RS[3]); b.line(x0 + 1, 140, x1 + 1, 22, RS[4]); b.line(x0 + 2, 140, x1 + 2, 22, RS[2]); }
        for (let y = 40; y < 136; y += 16) { const t = (140 - y) / 118; const xl = 14 + (40 - 14) * t, xr = 82 + (56 - 82) * t; b.hline(Math.round(xl), Math.round(xr), y, RS[3]); b.line(Math.round(xl), y, Math.round(xr), y + 16, RS[2]); }
        b.line(70, 140, 52, 30, RS[2]);
        // molette
        b.ellipse(48, 20, 16, 16, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.86 ? RS[4] : d < 0.18 ? MT[6] : 0; });
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + f * 0.5; b.line(48, 20, 48 + Math.cos(a) * 14, 20 + Math.sin(a) * 14, RS[3]); }
        b.rect(36, 34, 24, 4, RS[2]);
        // câbles et cage
        b.vline(40, 36, 92, MT[5]); b.vline(56, 36, 92, MT[5]);
        box(b, 34, 92, 28, 30, 4, MT.slice(1, 7)); b.rect(37, 99, 22, 22, hex('#1c1820')); for (let x = 38; x < 58; x += 4) b.vline(x, 99, 120, MT[4]);
        if (f) { b.rect(46, 106, 4, 8, hex('#ffcf7a')); g.rect(46, 106, 4, 8, hex('#ffcf7a')); }
        // socle
        box(b, 6, 126, 84, 12, 6, SW); b.rect(30, 130, 36, 8, hex('#141018'));
        // voyants rouges
        for (const [x, y] of [[48, 2], [24, 84], [72, 84], [10, 128], [86, 128]]) { const on = ((x + y) >> 3 & 1) === f; b.rect(x - 1, y, 3, 3, on ? N.red : hex('#5a1a1a')); if (on) g.rect(x - 2, y - 1, 5, 5, N.red); }
        PX.text(b, 'PUITS 4', 28, 130, hex('#ffd84f'));
        return fin(b, g, W / 2, 140);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: W, h: H, ax: W / 2, ay: 140 };
    });
  };
  ART.ecTunnel = function () {
    return PX.cached('ecTunnel', () => {
      const W = 64, H = 56; const b = PX.buf(W, H);
      PX.shadeBlob(b, 32, 30, 32, 26, SW, { bias: -0.05 });
      for (let y = 26; y < 54; y++) for (let x = 2; x < 62; x++) if (y > 52) b.set(x, y, 0);
      b.rect(14, 18, 36, 36, hex('#0e0c14')); b.ellipse(32, 18, 18, 8, hex('#0e0c14'));
      for (const x of [12, 48]) { b.rect(x, 14, 4, 40, WD[3]); b.vline(x, 14, 53, WD[5]); }
      b.rect(10, 12, 44, 5, WD[2]); b.hline(10, 53, 12, WD[5]);
      for (let y = 30; y < 54; y += 4) { b.hline(22, 42, y, WD[2]); } b.line(26, 30, 22, 53, MT[5]); b.line(38, 30, 42, 53, MT[5]);
      b.rect(18, 4, 28, 7, WD[3]); PX.text3(b, 'DUB', 26, 5, hex('#f3ead6'));
      return fin(b, null, 32, 53);
    });
  };
  ART.ecBareRoom = function () {
    return PX.cached('ecBare', () => {
      const W = 56, H = 58; const b = PX.buf(W, H), g = PX.buf(W, H);
      box(b, 2, 4, 52, 4, 6, SW);
      b.rect(2, 14, 52, 38, hex('#e8e4dc')); b.rect(2, 14, 4, 38, SW[4]); b.rect(50, 14, 4, 38, SW[2]);
      for (let y = 40; y < 52; y++) b.hline(6, 49, y, PX.mix(hex('#c8c0b8'), hex('#a8a098'), (y - 40) / 12));
      b.rect(27, 30, 8, 2, WD[3]); b.rect(27, 32, 2, 10, WD[2]); b.rect(33, 32, 2, 10, WD[2]); b.rect(27, 22, 2, 8, WD[3]);
      b.vline(20, 14, 22, INK); b.ellipse(20, 24, 3, 2, hex('#ffe7a8')); g.ellipse(20, 24, 6, 5, hex('#ffcf7a'));
      b.rect(2, 52, 52, 3, SW[1]);
      return fin(b, g, 28, 55);
    });
  };
  ART.ecJackhammer = function () {
    return PX.cached('ecJack', () => {
      const fr = [0, 1].map(f => {
        const b = PX.buf(24, 46); const o = f;
        b.rect(4, 3 + o, 16, 3, MT[3]); b.rect(10, 6 + o, 4, 6, MT[4]);
        cyl(b, 12, 12 + o, 30 + o, 5, R5('#e0a030'), 2);
        b.vline(12, 31 + o, 42, MT[6]); b.vline(11, 31 + o, 42, MT[4]);
        b.rect(4, 42, 16, 2, SW[3]); if (f) { b.set(7, 41, SW[6]); b.set(17, 40, SW[6]); }
        return fin(b, null, 12, 43).cv;
      });
      return { frames: fr, w: 24, h: 46, ax: 12, ay: 43 };
    });
  };
  ART.ecRustyPipes = function () {
    return PX.cached('ecPipes', () => {
      const W = 60, H = 52; const b = PX.buf(W, H), RS = RAMPS.rust;
      const pipe = (pts, r) => { for (let k = 0; k + 1 < pts.length; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1]; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let s = 0; s <= n; s++) { const x = x0 + (x1 - x0) * s / n, y = y0 + (y1 - y0) * s / n; for (let i = -r; i <= r; i++) { if (x0 === x1) b.set(x + i, y, rampPick(RS, clamp(0.6 - i / r * 0.3 + hash2(x | 0, y | 0, 2) * 0.1), x + i, y)); else b.set(x, y + i, rampPick(RS, clamp(0.6 - i / r * 0.3 + hash2(x | 0, y | 0, 2) * 0.1), x, y + i)); } } } };
      pipe([[6, 48], [6, 10], [30, 10], [30, 30]], 3); pipe([[18, 48], [18, 22], [52, 22], [52, 48]], 3); pipe([[40, 48], [40, 4]], 2);
      for (const [x, y] of [[6, 10], [30, 10], [18, 22], [52, 22]]) b.rect(x - 4, y - 4, 8, 8, RS[2]);
      b.ellipse(30, 32, 5, 2, hex('#c03a3a')); b.vline(30, 30, 32, MT[5]);
      b.ellipse(40, 28, 4, 4, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.7 ? MT[5] : hex('#efe7d6')); b.line(40, 28, 42, 26, INK);
      return fin(b, null, 30, 49);
    });
  };
  ART.ecSoundJars = function () {
    return PX.cached('ecJars', () => {
      const b = PX.buf(40, 44), g = PX.buf(40, 44);
      box(b, 2, 4, 36, 34, 3, WD);
      for (const y of [8, 24]) { b.rect(4, y, 32, 14, WD[1]); b.hline(4, 35, y + 14, WD[5]); for (let k = 0; k < 4; k++) { const jx = 6 + k * 8; b.rect(jx, y + 4, 6, 9, hex('#bcd8dc')); b.rect(jx, y + 2, 6, 2, MT[4]); const c = hex(['#ff4fa0', '#52f2ff', '#ffd84f', '#7cc46a', '#a66bff', '#ff8f3a', '#e25a5a', '#ffffff'][k + (y > 10 ? 4 : 0)]); for (let i = 0; i < 6; i++) b.set(jx + i, y + 8 + Math.round(Math.sin(i * (1 + k * 0.6)) * 2), c); g.set(jx + 2, y + 8, c); } }
      return fin(b, g, 20, 41);
    });
  };
  ART.ecCoatHook = function () {
    return PX.cached('ecHook', () => {
      const b = PX.buf(22, 52);
      b.vline(11, 6, 48, WD[3]); b.vline(10, 6, 48, WD[5]); for (const dx of [-6, 6]) b.line(11, 44, 11 + dx, 49, WD[2]);
      b.line(11, 8, 5, 4, WD[4]); b.line(11, 8, 17, 4, WD[4]);
      b.rect(3, 10, 6, 10, hex('#22202a')); b.rect(3, 13, 6, 3, hex('#c8303a')); b.rect(14, 8, 5, 22, hex('#3a3448'));
      return fin(b, null, 11, 49);
    });
  };
  ART.ecDepartures = function () { return ART.uxEasel('departures', { w: 48, h: 26, legs: 'post', frame: '#3a3a44', seed: 4, lit: true }); };
  ART.ecFoghorn = function () {
    return PX.cached('ecFog', () => {
      const b = PX.buf(40, 34); const BRS = R5('#c89a40');
      box(b, 12, 18, 16, 10, 4, WD);
      b.poly([[14, 16], [22, 12], [38, 2], [38, 22], [22, 18]], (x, y) => rampPick(BRS, clamp(0.85 - (y - 2) / 20 * 0.6), x, y));
      b.ellipse(38, 12, 2.5, 10, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.6 ? hex('#3a2a20') : BRS[4]);
      b.rect(10, 12, 6, 6, BRS[2]); b.line(13, 12, 9, 6, MT[5]);
      return fin(b, null, 20, 32);
    });
  };
  ART.ecPebbles = function () {
    return PX.cached('ecPebbles', () => {
      const b = PX.buf(30, 26);
      const st = [[15, 21, 10, 4, '#8a8f9a'], [14, 15, 8, 3.5, '#a8a8a0'], [16, 10, 6, 3, '#c8c0b0'], [15, 6, 4, 2.5, '#9aa8b8'], [15, 3, 2.5, 1.6, '#d8d0c0']];
      for (const [x, y, rx, ry, c] of st) PX.shadeBlob(b, x, y, rx, ry, R5(c), { bias: 0.05 });
      PX.shadeBlob(b, 5, 22, 3, 2, R5('#7a8a9a')); PX.shadeBlob(b, 25, 22, 3.5, 2.2, R5('#b0a890'));
      return fin(b, null, 15, 24);
    });
  };
  ART.ecHammock = function () {
    return PX.cached('ecHammock', () => {
      const b = PX.buf(72, 34);
      for (const x of [4, 67]) { b.rect(x - 2, 2, 4, 30, WD[3]); b.vline(x - 2, 2, 31, WD[5]); }
      b.line(4, 8, 14, 16, hex('#c8bfa8')); b.line(67, 8, 57, 16, hex('#c8bfa8'));
      for (let x = 14; x <= 57; x++) { const sag = Math.sin((x - 14) / 43 * Math.PI) * 8; for (let j = 0; j < 4; j++) b.set(x, 16 + sag + j - 2, hex(((x >> 2) & 1) ? '#e8d4a0' : '#c8503a')); }
      return fin(b, null, 36, 32);
    });
  };
  ART.ecSheetPiano = function () {
    return PX.cached('ecPiano', () => {
      const b = PX.buf(48, 40); const S = R5('#e8e4dc');
      b.poly([[4, 8], [44, 6], [46, 34], [40, 36], [30, 33], [18, 36], [6, 34], [2, 30]], (x, y) => rampPick(S, clamp(0.85 - (y - 6) * 0.012 - (x - 2) * 0.006 + Math.sin(x / 3) * 0.05), x, y));
      for (const x of [12, 24, 36]) b.line(x, 10, x - 2, 33, S[2]);
      b.rect(6, 36, 3, 2, WD[2]); b.rect(40, 36, 3, 2, WD[2]);
      return fin(b, null, 24, 37);
    });
  };
  ART.ecCushions = function () {
    return PX.cached('ecCush', () => {
      const b = PX.buf(56, 26);
      b.ellipse(28, 18, 26, 6, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.85 ? hex('#c8a040') : (((x >> 2) + (y >> 1)) & 1 ? hex('#5a4a7a') : hex('#6a5a8a')));
      for (const [x, y, c, rx] of [[12, 14, '#3fa7a0', 8], [28, 12, '#e8a050', 9], [44, 15, '#c8405a', 7], [20, 19, '#efe2c4', 5]]) PX.shadeBlob(b, x, y, rx, rx * 0.65, R5(c), { bias: 0.08 });
      return fin(b, null, 28, 23);
    });
  };
  ART.ecGramophone = function () {
    return PX.cached('ecGramo', () => {
      const b = PX.buf(34, 42); const BRS = R5('#c89a40');
      box(b, 6, 22, 22, 8, 6, WD); for (const x of [8, 25]) b.rect(x, 36, 2, 4, WD[2]);
      b.ellipse(15, 24, 8, 2.5, hex('#191621'));
      b.line(22, 22, 24, 14, BRS[3]);
      b.poly([[22, 14], [32, 2], [33, 14], [26, 18]], (x, y) => rampPick(BRS, clamp(0.85 - (x - 22) * 0.04), x, y));
      b.ellipse(31, 8, 3, 7, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.6 ? hex('#3a2a20') : BRS[5]);
      return fin(b, null, 17, 39);
    });
  };
  ART.ecWindChime = function () {
    return PX.cached('ecChime', () => {
      const fr = [0, 1, 2].map(f => {
        const b = PX.buf(26, 52);
        b.vline(4, 4, 50, WD[3]); b.rect(4, 4, 20, 3, WD[4]);
        b.ellipse(16, 9, 6, 1.5, WD[2]);
        for (let k = 0; k < 4; k++) { const x = 11 + k * 3 + [0, 1, -1][(f + k) % 3]; const len = 10 + k * 3; b.vline(x, 10, 10 + len, MT[7]); b.vline(x + 1, 10, 10 + len, MT[5]); }
        b.rect(15 + [0, 1, -1][f], 30, 2, 6, WD[5]);
        return fin(b, null, 6, 50).cv;
      });
      return { frames: fr, w: 26, h: 52, ax: 6, ay: 50 };
    });
  };
  ART.ecControlTower = function () {
    return PX.cached('ecTower', () => {
      const W = 44, H = 112; const b = PX.buf(W, H), g = PX.buf(W, H);
      for (let y = 34; y < 106; y++) for (let x = 15; x < 29; x++) b.set(x, y, rampPick(ST, clamp(0.8 - (x - 15) * 0.04), x, y));
      for (let y = 40; y < 100; y += 8) b.hline(17, 26, y, ST[3]);
      b.poly([[4, 22], [40, 22], [34, 36], [10, 36]], (x, y) => rampPick(MT, clamp(0.7 - (x - 4) * 0.012), x, y));
      b.rect(6, 12, 32, 10, hex('#3a5a7a')); for (let x = 8; x < 38; x += 6) b.vline(x, 12, 21, MT[5]); g.rect(7, 13, 30, 8, hex('#9fd8ff'));
      b.rect(4, 8, 36, 4, MT[6]); b.vline(22, 0, 8, MT[4]); b.rect(21, 0, 3, 2, N.red); g.rect(20, 0, 5, 3, N.red);
      box(b, 8, 102, 28, 4, 3, ST);
      return fin(b, g, 22, 108);
    });
  };
  ART.ecPlane = function () {
    return PX.cached('ecPlane', () => {
      const W = 84, H = 34; const b = PX.buf(W, H), g = PX.buf(W, H);
      b.ellipse(40, 20, 34, 5, (x, y, dx, dy) => rampPick(R5('#e8eef2'), clamp(0.85 - dy * 0.35), x, y));
      b.poly([[30, 20], [52, 20], [62, 32], [56, 32]], R5('#c8d0d8')[2]);
      b.poly([[30, 18], [48, 18], [42, 8], [36, 8]], R5('#c8d0d8')[4]);
      b.poly([[70, 18], [78, 4], [82, 4], [80, 18]], hex('#c8405a'));
      for (let x = 12; x < 66; x += 4) b.set(x, 18, hex('#3a5a7a'));
      b.ellipse(8, 19, 3, 3, hex('#3a5a7a')); b.hline(10, 70, 22, hex('#4f7fe0'));
      b.set(80, 6, N.red); g.set(80, 6, N.red); b.set(60, 30, N.green); g.set(60, 30, N.green);
      return fin(b, g, 40, 29);
    });
  };
  /* arbre-enceinte couvert de lianes (tronc creusé d'enceintes, lianes qui pendent) */
  ART.ecSpeakerTree = function () {
    return PX.cached('ecSpkTree', () => {
      const t = ART.tree({ r: 62, kind: 'leaf', seed: 17, trunkH: 46 });
      const W = t.w, H = t.h;
      const s = PX.buf(W, H), v = PX.buf(W, H), g = PX.buf(W, H);
      const cx = t.ax, base = t.ay;
      // tronc élargi
      for (let y = base - 50; y < base; y++) { const hw = 16 + (base - y < 8 ? (8 - (base - y)) * 1.5 : 0); for (let x = Math.round(cx - hw); x < cx + hw; x++) s.set(x, y, rampPick(WD, clamp(0.62 - (x - cx + hw) / (2 * hw) * 0.45 + (hash2(x >> 1, y >> 3, 5) - 0.5) * 0.15), x, y)); }
      for (const [ox, oy, r] of [[-7, -36, 6], [6, -22, 7], [-6, -14, 4]]) { s.ellipse(cx + ox, base + oy, r + 1, r + 1, WD[1]); s.ellipse(cx + ox, base + oy, r, r, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.3 ? MT[5] : (Math.round(d * 5) & 1 ? hex('#22202a') : hex('#2c2a36')); }); g.set(cx + ox + r, base + oy - r, N.green); s.set(cx + ox + r, base + oy - r, N.green); }
      s.outline(INK, { sides: 'lrb' });
      // lianes
      const rng = PX.rng(9);
      for (let k = 0; k < 16; k++) { const x0 = cx - 60 + rng() * 120, y0 = 50 + rng() * 40, len = 18 + rng() * 40; for (let y = 0; y < len; y++) { const x = x0 + Math.sin((y + k) / 5) * 1.5; v.set(x, y0 + y, LF[3 + (y & 1)]); if (y % 6 === 3) { v.set(x - 1, y0 + y, LF[5]); v.set(x + 1, y0 + y + 1, LF[4]); } } }
      for (let k = 0; k < 6; k++) { const yy = base - 48 + k * 8; for (let i = -16; i < 16; i++) if (hash2(i, k, 2) < 0.5) v.set(cx + i, yy + Math.round(Math.sin(i / 3) * 2), LF[4]); }
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
      c.drawImage(t.trunk, 0, 0); c.drawImage(s.canvas(), 0, 0); c.drawImage(t.crown, 0, 0); c.drawImage(v.canvas(), 0, 0);
      return { cv, glow: g.canvas(), w: W, h: H, ax: cx, ay: base };
    });
  };
  ART.ecVineDrums = function () {
    return PX.cached('ecVDrums', () => {
      const b = PX.buf(52, 42);
      const C = R5('#3a7aa0');
      cyl(b, 26, 18, 34, 10, C, 4); b.ellipse(26, 26, 7, 7, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.8 ? MT[6] : hex('#efe2c4'));
      cyl(b, 10, 22, 30, 6, C, 2.5); cyl(b, 42, 22, 30, 6, C, 2.5); cyl(b, 19, 12, 18, 5, C, 2); cyl(b, 33, 12, 18, 5, C, 2);
      for (const [x, y] of [[4, 8], [48, 6]]) { b.vline(x, y + 2, 38, MT[4]); b.ellipse(x, y, 7, 2, R5('#d8b040')[4]); }
      for (let k = 0; k < 40; k++) { const x = 4 + hash2(k, 1, 6) * 44, y = 10 + hash2(k, 2, 6) * 28; b.set(x, y, LF[4 + (k & 1)]); b.set(x + 1, y + 1, LF[3]); }
      return fin(b, null, 26, 38);
    });
  };
  ART.ecMonkey = function () {
    return PX.cached('ecMonkey', () => {
      const fr = [0, 1, 2, 3].map(f => {
        const b = PX.buf(36, 52);
        b.rect(16, 6, 4, 44, WD[3]); b.vline(16, 6, 49, WD[5]); b.rect(4, 8, 28, 3, WD[3]);
        const a = [-0.5, 0, 0.5, 0][f]; const hx = 18 + Math.sin(a) * 14, hy = 10 + Math.cos(a) * 14;
        b.line(18, 10, hx, hy, hex('#6a4a2a')); b.line(19, 10, hx + 1, hy, hex('#8a6a3a'));
        PX.shadeBlob(b, hx, hy + 6, 6, 7, R5('#8a5a32')); PX.shadeBlob(b, hx, hy + 14, 5, 4, R5('#8a5a32'));
        b.ellipse(hx, hy + 7, 3.5, 3, hex('#e0b890')); b.set(hx - 1, hy + 6, INK); b.set(hx + 1, hy + 6, INK); b.ellipse(hx - 6, hy + 5, 2, 2, hex('#e0b890')); b.ellipse(hx + 6, hy + 5, 2, 2, hex('#e0b890'));
        b.line(hx + 4, hy + 16, hx + 9, hy + 10 + f, hex('#6a4a2a'));
        b.rect(6, 44, 24, 5, WD[4]); PX.text3(b, '170', 12, 44, hex('#f3ead6'));
        return fin(b, null, 18, 50).cv;
      });
      return { frames: fr, w: 36, h: 52, ax: 18, ay: 50 };
    });
  };
  ART.ecVibroRock = function () {
    return PX.cached('ecVibro', () => {
      const fr = [0, 1].map(f => {
        const b = PX.buf(44, 32), g = PX.buf(44, 32);
        const o = f ? 1 : -1;
        PX.shadeBlob(b, 22 + o, 18, 16, 12, SW, { tex: (x, y) => (hash2(x >> 1, y >> 1, 4) - 0.5) * 0.15 });
        b.ellipse(22 + o, 18, 7, 6, (x, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 4) & 1) ? hex('#2a2836') : hex('#3a3848'));
        for (const r of [19, 21]) for (let a = 0; a < Math.PI * 2; a += 0.3) if (((a * 10) | 0) % 3 === f) { b.set(22 + Math.cos(a) * r, 18 + Math.sin(a) * r * 0.6, hex('#7a6bff')); g.set(22 + Math.cos(a) * r, 18 + Math.sin(a) * r * 0.6, hex('#7a6bff')); }
        for (let k = 0; k < 5; k++) b.set(10 + hash2(k, 3, 2) * 24, 8 + hash2(k, 4, 2) * 6, LF[4]);
        return fin(b, g, 22, 29);
      });
      return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: 44, h: 32, ax: 22, ay: 29 };
    });
  };
  ART.ecMossySub = function () {
    return PX.cached('ecSub', () => {
      const b = PX.buf(40, 44);
      box(b, 2, 4, 36, 32, 5, R5('#2c2a36'));
      b.ellipse(20, 23, 13, 12, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.3 ? MT[4] : d > 0.85 ? MT[3] : (Math.round(d * 6) & 1 ? hex('#22202a') : hex('#2e2c38')); });
      for (let k = 0; k < 90; k++) { const x = 2 + hash2(k, 1, 8) * 36, y = 3 + Math.pow(hash2(k, 2, 8), 1.8) * 36; if (y < 10 || x < 6 || x > 34 || hash2(k, 3, 8) < 0.3) b.set(x, y, LF[3 + (k % 3)]); }
      PX.text3(b, 'SUB', 14, 38, hex('#7cc46a'));
      return fin(b, null, 20, 41);
    });
  };
  /* conteneur de fret ondulé */
  ART.ecContainer = function (col = '#b0503a', seed = 1) {
    return PX.cached('ecCont:' + col + seed, () => {
      const W = 70, H = 46; const b = PX.buf(W, H); const C = R5(col);
      box(b, 1, 2, 68, 30, 10, C, { tex: (i, j, s) => s === 'front' ? ((i % 4) < 2 ? 0.08 : -0.06) + (hash2(i >> 3, j >> 3, seed) - 0.5) * 0.08 : 0 });
      b.rect(4, 14, 2, 26, C[1]); b.rect(64, 14, 2, 26, C[1]); b.vline(35, 13, 41, C[1]);
      for (const y of [18, 34]) { b.hline(30, 33, y, MT[5]); b.hline(37, 40, y, MT[5]); }
      PX.text3(b, ['SONIC', 'BPM', 'KLANG', 'DUB'][seed % 4], 8, 16, C[5]);
      for (let k = 0; k < 10; k++) b.set(2 + hash2(k, 1, seed) * 66, 12 + hash2(k, 2, seed) * 28, RU[3]);
      return fin(b, null, 35, 43);
    });
  };
  ART.ecPallet = function (seed = 1) {
    return PX.cached('ecPallet:' + seed, () => {
      const b = PX.buf(34, 30); const r = PX.rng(seed);
      box(b, 1, 20, 32, 3, 4, WD); for (let x = 2; x < 32; x += 6) b.rect(x, 24, 3, 3, WD[2]);
      const n = r.int(2, 3);
      for (let k = 0; k < n; k++) { const x = 2 + k * 10, h = r.int(8, 14); box(b, x, 20 - h - 3, 10, h, 3, R5(r.pick(['#b07a40', '#8a5a32', '#c8a060']))); b.hline(x, x + 9, 20 - h + 2, WD[2]); }
      b.line(2, 6, 30, 18, hex('#e8e0c8'));
      return fin(b, null, 17, 28);
    });
  };
  ART.ecForklift = function () {
    return PX.cached('ecFork', () => {
      const b = PX.buf(44, 40); const Y = R5('#e0a030');
      b.rect(30, 4, 3, 30, MT[3]); b.rect(35, 4, 3, 30, MT[2]); b.hline(30, 37, 4, MT[5]);
      b.rect(36, 30, 8, 2, MT[5]);
      box(b, 6, 16, 26, 12, 6, Y);
      b.rect(10, 4, 2, 14, MT[2]); b.rect(24, 4, 2, 14, MT[2]); b.rect(9, 3, 18, 2, MT[3]);
      b.rect(13, 10, 8, 6, hex('#2c2c3a'));
      for (const x of [11, 27]) b.ellipse(x, 33, 5, 5, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.4 ? MT[5] : hex('#16141c'));
      b.rect(2, 20, 4, 8, Y[1]); b.set(30, 14, N.orange);
      return fin(b, null, 22, 37);
    });
  };
  ART.ecBoat = function () {
    return PX.cached('ecBoat', () => {
      const fr = [0, 1].map(f => {
        const b = PX.buf(48, 24); const C = R5('#c8503a');
        b.ellipse(24, 18 + f * 0.5, 22, 3, hex('#18425d'));
        b.poly([[2, 8], [46, 8], [40, 17], [8, 17]], (x, y) => rampPick(C, clamp(0.75 - (y - 8) * 0.05), x, y));
        b.poly([[5, 8], [43, 8], [39, 12], [9, 12]], WD[4]); b.hline(5, 43, 8, hex('#f3ead6'));
        for (const x of [16, 30]) b.rect(x, 8, 2, 4, WD[2]);
        b.line(10, 6, 38, 14, WD[5]);
        return fin(b, null, 24, 18 + f).cv;
      });
      return { frames: fr, w: 48, h: 24, ax: 24, ay: 18 };
    });
  };
  /* nénuphars (décalque) */
  ART.ecLily = function (seed = 1) {
    return PX.cached('ecLily:' + seed, () => {
      const b = PX.buf(40, 24); const r = PX.rng(seed);
      for (let k = 0; k < 6; k++) { const x = 6 + r() * 28, y = 5 + r() * 14, rx = 3.5 + r() * 3; b.ellipse(x, y, rx, rx * 0.6, (xx, yy, dx, dy) => (dx > 0 && Math.abs(dy) < 0.2) ? 0 : rampPick(LF, clamp(0.55 - dy * 0.2), xx, yy)); if (r() < 0.4) { b.set(x - 1, y - 1, hex('#ff8fb0')); b.set(x, y - 1, hex('#ffd0e0')); } }
      return b.canvas();
    });
  };
  /* piste d'aérodrome (décalque) */
  ART.ecRunway = function (h = 512) {
    return PX.cached('ecRun:' + h, () => {
      const b = PX.buf(64, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < 64; x++) b.set(x, y, rampPick(RAMPS.asphalt, clamp(0.5 + (hash2(x >> 1, y >> 1, 3) - 0.5) * 0.15), x, y));
      for (let y = 8; y < h - 8; y += 24) b.rect(30, y, 4, 12, hex('#efe8dc'));
      for (let x = 6; x < 58; x += 6) { b.rect(x, 4, 3, 8, hex('#efe8dc')); b.rect(x, h - 12, 3, 8, hex('#efe8dc')); }
      b.vline(2, 0, h - 1, hex('#e0c060')); b.vline(61, 0, h - 1, hex('#e0c060'));
      return b.canvas();
    });
  };
})();
