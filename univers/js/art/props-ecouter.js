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

  /* ======================= SOUS-GENRES DE LA VALLÉE (v3) ======================= */
  /* séquence d'images (cv + lueur) dessinée par draw(b, g, f) */
  function seq(n, W, H, ax, ay, draw) {
    const fr = [];
    for (let f = 0; f < n; f++) { const b = PX.buf(W, H), g = PX.buf(W, H); draw(b, g, f); fr.push(fin(b, g, ax, ay)); }
    return { frames: fr.map(x => x.cv), glows: fr.map(x => x.glow), w: W, h: H, ax, ay };
  }
  /* gros bouton rotatif vu de 3/4 avec son repère */
  function knob(b, cx, cy, r, C, a) {
    b.ellipse(cx, cy + 1, r, r * 0.8, C[1]);
    b.ellipse(cx, cy, r, r * 0.8, (x, y, dx, dy) => rampPick(C, clamp(0.78 - dx * 0.2 - dy * 0.3), x, y));
    b.line(cx, cy, Math.round(cx + Math.cos(a) * (r - 1)), Math.round(cy + Math.sin(a) * (r - 1) * 0.8), INK);
  }
  /* bobine de bande */
  const reelFn = (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.25 ? MT[6] : d > 0.86 ? MT[3] : (Math.round(d * 5) & 1 ? hex('#4a3020') : hex('#3a2418')); };
  /* portant à vêtements (t-shirt, survêtement, veste) */
  function rack(b, W, top = 6, bot = 48) { const cx = W >> 1; b.vline(cx, top, bot, MT[4]); b.vline(cx - 1, top, bot, MT[2]); b.hline(cx - 12, cx + 11, top, MT[5]); b.ellipse(cx, bot + 1, 9, 2, MT[2]); b.line(cx, top, cx, top + 3, MT[6]); }
  function garment(b, cx, y, C, long = false, len = 26) {
    const sl = long ? 18 : 6;
    b.poly([[cx - 9, y], [cx + 9, y], [cx + 14, y + 6], [cx + 13, y + 6 + sl], [cx + 9, y + 6 + sl], [cx + 8, y + 7], [cx + 8, y + len], [cx - 8, y + len], [cx - 8, y + 7], [cx - 9, y + 6 + sl], [cx - 13, y + 6 + sl], [cx - 14, y + 6]], (x, yy) => rampPick(C, clamp(0.78 - (x - cx + 14) * 0.012 - (yy - y) * 0.005), x, yy));
    b.ellipse(cx, y, 3, 1.5, C[1]); b.hline(cx - 8, cx + 7, y + len - 1, C[1]);
  }

  /* --- points de repère --- */
  /* piano électrique sous un lustre aux lumières basses (Salon Deep) */
  ART.ecRhodes = function () {
    return PX.cached('ecRhodes', () => {
      const W = 76, H = 104; const b = PX.buf(W, H), g = PX.buf(W, H); const cx = 38;
      const G2 = R5('#d8b048');
      // potence de laiton qui porte le lustre au-dessus du clavier
      for (let y = 2; y < 70; y++) { b.set(66, y, G2[3]); b.set(67, y, G2[1]); }
      for (let x = cx; x <= 66; x++) { b.set(x, 2, G2[4]); b.set(x, 3, G2[2]); }
      b.ellipse(66, 2, 2, 2, G2[5]); b.vline(cx, 3, 9, MT[4]);
      b.ellipse(cx, 14, 19, 4, (x, y, dx, dy) => rampPick(G2, clamp(0.72 - dy * 0.3 - dx * 0.1), x, y));
      b.ellipse(cx, 13, 14, 2.5, G2[1]);
      for (let k = 0; k < 8; k++) { const x = cx - 16 + k * 4.6, y = 17 + (k % 2) * 3; b.vline(x, 17, y + 2, hex('#e8f0f8')); b.set(x, y + 3, hex('#c8e0f0')); g.set(x, y + 3, hex('#ffe8b0')); }
      for (const x of [cx - 16, cx - 8, cx, cx + 8, cx + 16]) { b.rect(x - 1, 7, 3, 5, hex('#f3ead6')); b.set(x, 5, N.yellow); b.set(x, 6, hex('#ffb84f')); g.rect(x - 1, 3, 3, 4, hex('#ffd27a')); }
      // pupitre
      b.poly([[12, 70], [64, 70], [60, 57], [16, 57]], (x, y) => rampPick(R5('#3a3040'), clamp(0.55 - (70 - y) * 0.01 - (x - 12) * 0.004), x, y));
      b.rect(27, 60, 22, 7, hex('#efe7d6')); for (let k = 0; k < 3; k++) b.hline(29, 46, 61 + k * 2, hex('#7a7080'));
      // corps : clavier sur le dessus, feutre rouge, façade
      box(b, 6, 70, 64, 14, 9, R5('#2c2834'));
      for (let i = 0; i < 58; i++) { const x = 9 + i; b.vline(x, 71, 77, hex(i % 2 ? '#efe7d6' : '#e2d8c4')); if ([1, 3, 7, 9, 11].includes(i % 14)) b.vline(x, 71, 74, hex('#1a1622')); }
      b.hline(9, 66, 78, hex('#8a2a3a'));
      PX.text3(b, 'RHODES', 27, 83, hex('#c8c0b0'));
      for (const x of [10, 66]) { b.rect(x - 1, 93, 3, 8, MT[6]); b.vline(x - 1, 93, 100, MT[7]); }
      b.rect(30, 94, 16, 2, MT[3]); b.ellipse(34, 99, 3, 1.6, MT[5]); b.ellipse(42, 99, 3, 1.6, MT[5]);
      return fin(b, g, cx, 101);
    });
  };
  /* TB-303 géante aux boutons qui tournent seuls (Atelier Acide) */
  ART.ecGiant303 = function () {
    return PX.cached('ecG303', () => seq(4, 108, 70, 54, 66, (b, g, f) => {
      box(b, 4, 14, 100, 30, 18, MT.slice(3));
      const KC = R5('#ecebe8');
      for (let k = 0; k < 6; k++) knob(b, 15 + k * 13, 22, 5, KC, -2.4 + ((k * 0.9 + f * (0.6 + k * 0.17)) % 4.8));
      b.rect(91, 18, 10, 10, hex('#2a2630')); b.rect(93 + (f >> 1) * 3, 20, 3, 6, hex('#e8e8ec'));
      PX.text(b, 'TB-303', 8, 34, hex('#2a2630')); PX.text3(b, 'BASS LINE', 62, 36, hex('#3a3448'));
      for (let k = 0; k < 13; k++) { const x = 8 + k * 7; const blk = k % 3 === 1; b.rect(x, 50, 5, 9, blk ? hex('#2a2630') : hex('#efe7d6')); b.hline(x, x + 4, 58, blk ? hex('#141018') : hex('#bdb3a0')); const on = (k + f * 3) % 13 < 2; b.rect(x + 1, 46, 3, 2, on ? N.red : hex('#5a1a1a')); if (on) g.rect(x, 45, 5, 4, N.red); }
      b.rect(5, 62, 6, 4, MT[2]); b.rect(97, 62, 6, 4, MT[2]);
    }));
  };
  /* baobab-enceinte (Cour des Tambours) */
  ART.ecBaobab = function () {
    return PX.cached('ecBaobab', () => {
      const W = 136, H = 144; const b = PX.buf(W, H), g = PX.buf(W, H); const cx = 68, base = 139;
      const TR = R5('#9a7a62');
      for (const [x1, y1] of [[22, 34], [44, 22], [68, 16], [94, 22], [116, 32], [34, 48], [104, 46]]) for (let t = 0; t <= 1; t += 0.015) { const x = cx + (x1 - cx) * t, y = 70 + (y1 - 70) * t - Math.sin(t * 3.1) * 6; const r = 5 - t * 3.5; b.rect(Math.round(x - r), Math.round(y - r / 2), Math.ceil(r * 2), Math.ceil(r + 1), rampPick(TR, clamp(0.6 - (x - cx) * 0.004), x | 0, y | 0)); }
      for (let y = 56; y < base; y++) { const t = (y - 56) / (base - 56); const hw = 14 + Math.sin(t * Math.PI * 0.85) * 17 + (t > 0.92 ? (t - 0.92) * 70 : 0); for (let x = Math.round(cx - hw); x < cx + hw; x++) { const u = (x - (cx - hw)) / (2 * hw); b.set(x, y, rampPick(TR, clamp(0.8 - u * 0.62 + (hash2(x >> 1, y >> 2, 3) - 0.5) * 0.12 + ((x * 3 + (y >> 3)) % 11 === 0 ? -0.15 : 0)), x, y)); } }
      for (const [ox, oy, r] of [[-11, 88, 8], [10, 102, 9], [-7, 118, 6], [14, 78, 5]]) { b.ellipse(cx + ox, oy, r + 1.5, r + 1.5, TR[1]); b.ellipse(cx + ox, oy, r, r, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.28 ? MT[5] : (Math.round(d * 5) & 1 ? hex('#22202a') : hex('#2e2c38')); }); b.set(cx + ox + r - 1, oy - r + 1, N.orange); g.set(cx + ox + r - 1, oy - r + 1, N.orange); }
      const crown = [[20, 30, 16, 8], [44, 18, 18, 9], [70, 12, 20, 9], [96, 18, 18, 9], [118, 28, 14, 8], [32, 44, 12, 6], [104, 42, 12, 6], [58, 24, 14, 7], [82, 26, 14, 7]];
      for (const [x, y, rx, ry] of crown) PX.shadeBlob(b, x, y, rx, ry, LF, { bias: 0.08 });
      for (let k = 0; k < 80; k++) { const [x, y, rx, ry] = crown[k % crown.length]; b.set(x + (hash2(k, 1, 5) - 0.5) * rx * 1.5, y + (hash2(k, 2, 5) - 0.7) * ry * 1.2, LF[7]); }
      return fin(b, g, cx, base);
    });
  };
  /* grand tambour de bois creusé dans un tronc (Terrasse Amapiano) */
  ART.ecLogDrum = function () {
    return PX.cached('ecLogDrum', () => {
      const W = 108, H = 54; const b = PX.buf(W, H), g = PX.buf(W, H); const TR = R5('#8a5a36');
      for (const x of [20, 86]) { b.line(x - 8, 50, x, 30, WD[2]); b.line(x + 8, 50, x, 30, WD[3]); b.line(x - 7, 50, x + 1, 30, WD[4]); }
      for (let x = 6; x < 102; x++) for (let y = 12; y < 40; y++) { const t = (y - 12) / 28; b.set(x, y, rampPick(TR, clamp(0.84 - t * 0.6 + (hash2(x >> 2, y, 7) - 0.5) * 0.1 + ((x + (y >> 2)) % 13 === 0 ? -0.12 : 0)), x, y)); }
      for (const ex of [6, 101]) b.ellipse(ex, 26, 5, 14, (x, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 5) & 1) ? hex('#c89a6a') : hex('#a8784a'));
      for (const [x0, x1] of [[18, 48], [58, 90]]) { b.rect(x0, 16, x1 - x0, 3, hex('#1a1210')); b.hline(x0, x1 - 1, 15, TR[5]); }
      b.rect(48, 14, 10, 6, TR[2]);
      for (let k = 0; k < 8; k++) b.line(12 + k * 11, 24, 16 + k * 11, 36, TR[1]);
      for (const [x, a] of [[34, -1], [74, 1]]) { b.line(x, 14, x + a * 8, 3, WD[5]); b.ellipse(x + a * 8, 3, 3, 2.4, hex('#c8403a')); }
      for (let k = 0; k < 4; k++) { b.set(30 + k * 14, 9 - (k & 1), N.yellow); g.set(30 + k * 14, 9 - (k & 1), N.yellow); }
      return fin(b, g, 54, 51);
    });
  };
  /* cercle de craie sur l'asphalte (décalque, Cercle Footwork) */
  ART.ecChalkCircle = function (r = 70) {
    return PX.cached('ecChalk:' + r, () => {
      const S = r * 2 + 8; const b = PX.buf(S, Math.round(S * 0.62)); const cx = S / 2, cy = b.h / 2, ry = cy - 4;
      const C1 = PX.rgb(236, 232, 220, 235), C2 = PX.rgb(236, 232, 220, 140);
      for (let a = 0; a < Math.PI * 2; a += 0.003) for (const k of [0, 1]) { const rr = r - k * 3 + Math.sin(a * 7) * 0.8; const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * ry * (rr / r); if (hash2((x * 2) | 0, (y * 2) | 0, 4) < 0.8) b.set(x, y, k ? C2 : C1); }
      for (let k = 0; k < 11; k++) { const a = k * 0.62, rr = r * 0.58; const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * ry * 0.58; b.ellipse(x, y, 2.2, 1.2, C2); b.ellipse(x + 3, y + 1, 1.3, 1, C2); }
      PX.text(b, '160', Math.round(cx - 9), Math.round(cy - 4), C1);
      return b.canvas();
    });
  };
  /* marelle à deux cases (décalque, Ruelle du 2-Step) */
  ART.ecHopscotch = function () {
    return PX.cached('ecHop', () => {
      const b = PX.buf(56, 104); const C1 = PX.rgb(240, 236, 226, 225);
      const cells = [[18, 84], [18, 66], [6, 48], [30, 48], [18, 30], [6, 12], [30, 12]];
      cells.forEach(([x, y], k) => { for (let i = 0; i < 20; i++) { b.set(x + i, y, C1); b.set(x + i, y + 17, C1); } for (let j = 0; j < 18; j++) { b.set(x, y + j, C1); b.set(x + 19, y + j, C1); } PX.text3(b, String(k + 1), x + 8, y + 6, C1); });
      PX.text3(b, '2STEP', 16, 0, PX.rgb(255, 216, 79, 230));
      return b.canvas();
    });
  };
  /* socle nu portant un seul charley (Galerie Minimale) */
  ART.ecHatPlinth = function () {
    return PX.cached('ecHatPl', () => {
      const W = 44, H = 98; const b = PX.buf(W, H), g = PX.buf(W, H); const WH = R5('#e8e4dc');
      box(b, 6, 62, 32, 28, 6, WH); b.hline(6, 37, 61, WH[5]);
      b.vline(22, 20, 61, MT[6]); b.vline(21, 30, 61, MT[4]); b.line(22, 52, 14, 61, MT[4]); b.line(22, 52, 30, 61, MT[4]);
      const CY = R5('#d8b048');
      b.ellipse(22, 27, 15, 3, (x, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 6) & 1) ? CY[2] : CY[3]);
      b.ellipse(22, 23, 15, 3, (x, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 6) & 1) ? CY[4] : CY[3]);
      b.ellipse(22, 22, 3, 1.4, CY[5]); b.set(22, 20, MT[7]); b.set(15, 22, CY[5]); g.set(15, 22, hex('#ffe8a0'));
      PX.text3(b, 'N1', 18, 75, hex('#a8a296'));
      for (let y = 0; y < 22; y++) for (let x = 22 - y * 0.7; x < 22 + y * 0.7; x++) if (hash2(x | 0, y, 3) < 0.22) g.set(x, y, hex('#fff2c8'));
      return fin(b, g, 22, 95);
    });
  };
  /* écho à bande géant dont la boucle tourne au-dessus de l'eau (Bassin des Échos) */
  ART.ecTapeLoop = function () {
    return PX.cached('ecTapeLoop', () => seq(4, 124, 124, 62, 120, (b, g, f) => {
      b.rect(60, 10, 4, 74, MT[3]); b.vline(60, 10, 83, MT[5]);
      b.ellipse(62, 10, 9, 9, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.25 ? MT[6] : d > 0.75 ? MT[4] : MT[2]; });
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + f * 0.4; b.line(62, 10, 62 + Math.cos(a) * 6, 10 + Math.sin(a) * 6, MT[5]); }
      const TP = hex('#5a3a2a'), TL = hex('#c8a070');
      for (const [x0, x1, s] of [[34, 54, 1], [90, 70, -1]]) for (let y = 12; y < 86; y++) { const t = (y - 12) / 74; const x = Math.round(x1 + (x0 - x1) * t); b.set(x, y, TP); b.set(x + 1, y, TP); if (((y + f * 4 * s) % 9 + 9) % 9 === 0) { b.set(x, y, TL); g.set(x, y, hex('#ffcf7a')); } }
      box(b, 8, 82, 108, 22, 14, R5('#4a6a5a'));
      for (const rx of [34, 90]) { b.ellipse(rx, 89, 16, 6, hex('#1a1416')); b.ellipse(rx, 88, 15, 5.4, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.3 ? MT[6] : (Math.round(d * 6 + f) & 1 ? hex('#4a3020') : hex('#3a2418')); }); }
      for (let k = 0; k < 6; k++) knob(b, 20 + k * 11, 101, 3, R5('#efe2c4'), -2 + k * 0.6 + f * 0.25);
      b.rect(86, 98, 22, 6, hex('#efe2a0')); b.vline(89 + f * 4, 99, 103, hex('#c03a3a')); g.rect(86, 98, 22, 6, hex('#ffcf7a'));
      PX.text(b, 'ECHO', 14, 107, hex('#f3ead6'));
      for (const x of [14, 50, 76, 108]) b.rect(x, 117, 4, 4, WD[2]);
    }));
  };
  /* marteau-pilon qui frappe un kick saturé (Forge Hardcore) */
  ART.ecPowerHammer = function () {
    return PX.cached('ecPHammer', () => seq(4, 88, 132, 44, 128, (b, g, f) => {
      const D = R5('#3a3440');
      for (const x of [10, 70]) { b.rect(x, 18, 8, 104, D[2]); b.vline(x, 18, 121, D[4]); b.vline(x + 7, 18, 121, D[1]); for (let y = 24; y < 118; y += 10) { b.set(x + 2, y, MT[6]); b.set(x + 5, y, MT[6]); } }
      box(b, 6, 8, 76, 12, 6, D);
      cyl(b, 44, 2, 12, 10, R5('#7a8a9a'), 3);
      const ry = [34, 52, 74, 52][f];
      b.rect(42, 20, 4, ry - 20, MT[7]); b.vline(42, 20, ry, MT[8]);
      box(b, 22, ry, 44, 14, 4, R5('#5a5a66'));
      for (let i = 0; i < 44; i += 6) b.rect(22 + i, ry + 4, 3, 2, i % 12 ? hex('#ffd84f') : INK);
      b.poly([[20, 96], [68, 96], [62, 104], [26, 104]], (x, y) => rampPick(MT, clamp(0.58 - (y - 96) * 0.04), x, y));
      box(b, 30, 104, 28, 12, 3, MT.slice(1));
      box(b, 14, 118, 60, 6, 4, SW);
      b.rect(36, 92, 16, 4, hex('#ff6a2a')); b.hline(36, 51, 92, hex('#ffd84f')); g.rect(35, 91, 18, 6, hex('#ff8a3a'));
      if (f === 2) for (let k = 0; k < 16; k++) { const a = Math.PI + (k / 15) * Math.PI; const r = 10 + hash2(k, 1, 9) * 18; const x = 44 + Math.cos(a) * r * 1.6, y = 90 + Math.sin(a) * r * 0.7; b.set(x, y, N.yellow); g.set(x, y, N.yellow); g.set(x + 1, y, N.orange); }
      else if (f === 3) for (let k = 0; k < 6; k++) { const x = 24 + hash2(k, 4, 2) * 40, y = 70 + hash2(k, 5, 2) * 16; b.set(x, y, N.orange); g.set(x, y, N.orange); }
    }));
  };
  /* horloge aux aiguilles désordonnées (Serre IDM) */
  ART.ecWonkyClock = function () {
    return PX.cached('ecWonky', () => seq(4, 56, 102, 28, 99, (b, g, f) => {
      b.rect(26, 40, 4, 56, MT[3]); b.vline(26, 40, 95, MT[5]); box(b, 16, 92, 24, 4, 3, SW);
      b.line(28, 60, 14, 50, MT[4]); b.line(28, 64, 44, 56, MT[4]);
      for (const [x, y, r] of [[12, 48, 6], [45, 54, 5]]) { for (let a = 0; a < 8; a++) { const an = a / 8 * 6.28 + f * (x < 28 ? 0.4 : -0.5); b.rect(x + Math.cos(an) * (r + 1) - 0.5, y + Math.sin(an) * (r + 1) - 0.5, 2, 2, MT[5]); } b.ellipse(x, y, r, r, (xx, yy, dx, dy) => Math.hypot(dx, dy) < 0.35 ? INK : MT[4]); }
      b.ellipse(28, 24, 22, 22, R5('#c8a040')[2]); b.ellipse(28, 23, 21, 21, R5('#c8a040')[4]);
      b.ellipse(28, 24, 19, 19, (x, y, dx, dy) => rampPick(R5('#efe7d6'), clamp(0.85 - dx * 0.1 - dy * 0.15), x, y));
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28 + hash2(k, 3, 1) * 0.6; const r = 13 + hash2(k, 4, 1) * 4; b.rect(Math.round(28 + Math.cos(a) * r), Math.round(24 + Math.sin(a) * r), 2, 2, k % 3 ? hex('#3a3448') : hex('#c03a3a')); }
      const hd = [[1.2, -0.4, 2.6], [3.3, 0.9, -1.8], [-0.7, 2.2, 1.1], [2.0, -2.5, 0.2]][f];
      [[hd[0], 12, hex('#2a2630')], [hd[1], 16, hex('#c03a3a')], [hd[2], 9, hex('#4f7fe0')]].forEach(([a, l, c]) => b.line(28, 24, Math.round(28 + Math.cos(a) * l), Math.round(24 + Math.sin(a) * l), c));
      b.ellipse(28, 24, 2, 2, hex('#c8a040'));
      g.set(28 + Math.round(Math.cos(hd[1]) * 16), 24 + Math.round(Math.sin(hd[1]) * 16), hex('#ff6a6a'));
    }));
  };
  /* serre vitrée pleine de machines (Serre IDM) */
  ART.ecGreenhouse = function (w = 192) {
    return PX.cached('ecGreen:' + w, () => {
      const W = w + 8, H = 132; const b = PX.buf(W, H), g = PX.buf(W, H); const x0 = 4, x1 = 4 + w, base = 126;
      const FR = R5('#e8e4dc');
      b.poly([[x0, 56], [x1, 56], [x1 - 22, 14], [x0 + 22, 14]], (x, y) => PX.mix(hex('#6aa8a0'), hex('#d8f0e8'), clamp((x - x0) / w * -0.3 + 0.35 + (56 - y) / 42 * 0.4 + (hash2(x >> 3, y >> 3, 2) - 0.5) * 0.1)));
      for (let x = x0 + 22; x <= x1 - 22; x += 12) b.line(x, 14, Math.round(x0 + (x - x0 - 22) * (w / (w - 44))), 56, FR[4]);
      b.hline(x0 + 22, x1 - 22, 14, FR[6]); b.hline(x0 + 22, x1 - 22, 15, FR[4]); b.hline(x0, x1, 56, FR[3]); b.hline(x0, x1, 57, FR[2]);
      for (let y = 58; y < base - 14; y++) for (let x = x0; x < x1; x++) b.set(x, y, PX.mix(hex('#24403e'), hex('#4f8078'), clamp((y - 58) / 60 * 0.45 + (hash2(x >> 2, y >> 2, 5) - 0.5) * 0.08)));
      const r = PX.rng(w);
      for (let k = 0; k < 7; k++) { const mx = Math.round(x0 + 8 + k * (w - 18) / 7); const mh = r.int(16, 30); box(b, mx, base - 14 - mh, 18, mh - 4, 4, MT.slice(1, 7)); for (let i = 0; i < 4; i++) { const c = [N.cyan, N.green, N.pink, N.yellow][(k + i) % 4]; b.set(mx + 3 + i * 4, base - 14 - mh + 8, c); g.set(mx + 3 + i * 4, base - 14 - mh + 8, c); } }
      for (let k = 0; k < 10; k++) { const px = x0 + 6 + r() * (w - 12), py = base - 18 - r() * 8; PX.shadeBlob(b, px, py - 6, 6, 5, LF); }
      for (let x = x0; x <= x1; x += 16) { b.vline(x, 57, base - 14, FR[5]); b.vline(x + 1, 57, base - 14, FR[2]); }
      b.hline(x0, x1, 84, FR[4]);
      for (let k = 0; k < 11; k++) { const sx = x0 + 6 + k * w / 11; b.line(sx, 70, sx + 10, 60, hex('#c8ecdf')); b.line(sx + 2, 72, sx + 12, 62, hex('#9ad0c4')); }
      const dx = Math.round(W / 2 - 10); b.rect(dx, base - 40, 20, 26, hex('#1a3030')); b.rect(dx + 1, base - 39, 8, 25, hex('#3a6a60')); b.rect(dx + 11, base - 39, 8, 25, hex('#3a6a60')); g.rect(dx + 2, base - 32, 16, 14, hex('#9ae0c0'));
      for (let y = base - 14; y < base; y++) for (let x = x0 - 2; x < x1 + 2; x++) { const row = (y - base + 14) >> 2; const m = ((y - base + 14) & 3) === 3 || ((x + row * 4) & 7) === 7; b.set(x, y, m ? BR[1] : rampPick(BR, clamp(0.58 - (x - x0) / w * 0.3), x, y)); }
      box(b, dx - 3, base - 14, 26, 10, 4, SW);
      const mx = Math.round(W / 2); b.vline(mx, 2, 14, MT[4]); b.rect(mx - 8, 3, 16, 7, hex('#1a2a28')); PX.text3(b, 'IDM', mx - 6, 4, N.green); PX.text3(g, 'IDM', mx - 6, 4, N.green);
      return fin(b, g, Math.round(W / 2), base);
    });
  };
  /* deux platines géantes sur une souche (Clairière du Break) */
  ART.ecTwinDecks = function () {
    return PX.cached('ecTwinDecks', () => seq(4, 124, 72, 62, 68, (b, g, f) => {
      cyl(b, 62, 30, 62, 56, WD, 10, 0.8);
      b.ellipse(62, 30, 54, 9, (x, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 7) & 1) ? hex('#c9a06a') : hex('#a8804a'));
      for (let k = 0; k < 10; k++) b.line(10 + k * 11, 36, 12 + k * 11, 62, WD[2]);
      for (const [x, d] of [[4, 1], [116, -1]]) b.line(x, 66, x + d * 10, 58, WD[3]);
      for (const [cx, dir] of [[36, 1], [88, -1]]) {
        box(b, cx - 22, 16, 44, 6, 14, R5('#2c2834'));
        b.ellipse(cx - 2, 23, 17, 6, hex('#141018'));
        b.ellipse(cx - 2, 22, 16, 5.4, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d < 0.32) { const a = Math.atan2(dy, dx) + f * dir * 1.57; return Math.cos(a) > 0.2 ? hex('#ffd84f') : hex('#c03a3a'); } return Math.round(d * 6) & 1 ? hex('#22202a') : hex('#2e2c38'); });
        b.line(cx + 18, 17, cx + 11, 25, MT[6]); b.ellipse(cx + 18, 18, 2, 2, MT[5]);
        b.rect(cx - 20, 32, 4, 2, N.green); g.rect(cx - 20, 32, 4, 2, N.green);
      }
    }));
  };
  /* antenne pirate (à poser derrière un immeuble de briques, Ruelle du 2-Step) */
  ART.ecPirateMast = function () {
    return PX.cached('ecPMast', () => seq(2, 48, 142, 24, 139, (b, g, f) => {
      for (let y = 10; y < 138; y++) { const t = (y - 10) / 128, hw = 3 + t * 9; b.set(24 - hw, y, MT[5]); b.set(24 + hw, y, MT[3]); if (y % 8 === 0) b.hline(Math.round(24 - hw), Math.round(24 + hw), y, MT[4]); }
      for (let y = 18; y < 130; y += 8) { const t = (y - 10) / 128, hw = 3 + t * 9; b.line(Math.round(24 - hw), y, Math.round(24 + hw + 1), y + 8, MT[3]); }
      b.vline(24, 0, 10, MT[6]);
      for (const [x, y, s] of [[12, 40, -1], [36, 58, 1], [14, 82, -1]]) { b.ellipse(x, y, 6, 7, (xx, yy, dx, dy) => rampPick(R5('#e8e8ec'), clamp(0.75 + dx * 0.3 * s - dy * 0.2), xx, yy)); b.line(x, y, x - s * 5, y - 2, MT[3]); }
      for (const [x, y] of [[24, 0], [18, 48], [30, 96], [24, 128]]) { const on = ((y >> 4) & 1) === f; b.rect(x - 1, y, 3, 3, on ? N.red : hex('#5a1a1a')); if (on) g.rect(x - 2, y - 1, 5, 5, N.red); }
      b.rect(14, 104, 20, 9, hex('#2a2630')); PX.text3(b, 'FM', 20, 106, N.pink); PX.text3(g, 'FM', 20, 106, N.pink);
    }));
  };
  /* caisson géant qui tremble (Caves de Croydon) */
  ART.ecGiantSub = function () {
    return PX.cached('ecGSub', () => seq(2, 96, 98, 48, 95, (b, g, f) => {
      const o = f ? 1 : 0;
      box(b, 4, 2 + o, 88, 80, 10, R5('#2a2834'), { tex: (i, j, s) => s === 'front' ? (hash2(i >> 1, j >> 1, 4) - 0.5) * 0.06 - 0.1 : -0.08 });
      const cy = 52 + o;
      b.ellipse(48, cy, 36, 33, MT[2]);
      b.ellipse(48, cy, 33 + f, 30 + f, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d < 0.22) return rampPick(MT, clamp(0.5 - dx * 0.2 - dy * 0.3 + f * 0.15), x, y); return Math.round(d * 8) & 1 ? hex('#1c1a24') : hex('#26242e'); });
      for (const [x, y] of [[10, 18], [86, 18], [10, 86], [86, 86]]) b.ellipse(x, y + o, 2, 2, MT[5]);
      PX.text3(b, 'SUB 140', 34, 15 + o, hex('#ff4a6a')); PX.text3(g, 'SUB 140', 34, 15 + o, hex('#ff4a6a'));
      if (f) for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28; b.set(48 + Math.cos(a) * 40, cy + Math.sin(a) * 36, hex('#a66bff')); g.set(48 + Math.cos(a) * 40, cy + Math.sin(a) * 36, hex('#a66bff')); }
    }));
  };
  /* boule à facettes géante sur un portique (Avenue Disco) */
  ART.ecMirrorBall = function () {
    return PX.cached('ecMirror', () => seq(3, 104, 152, 52, 149, (b, g, f) => {
      for (const x of [8, 92]) { for (let y = 10; y < 147; y++) { b.set(x, y, MT[5]); b.set(x + 4, y, MT[3]); if (y % 6 === 0) b.hline(x, x + 4, y, MT[4]); if (y % 6 < 4) b.set(x + (y % 6), y, MT[4]); } b.rect(x - 2, 145, 9, 3, MT[2]); }
      for (let x = 8; x < 97; x++) { b.set(x, 8, MT[6]); b.set(x, 13, MT[3]); if (x % 6 < 4) b.set(x, 9 + (x % 6), MT[4]); }
      b.vline(52, 14, 30, MT[6]);
      const cy = 56, R = 26;
      b.ellipse(52, cy, R, R, (x, y, dx, dy) => { const k = ((x >> 2) + (y >> 2) * 3 + f) % 5; const v = 0.85 - dx * 0.35 - dy * 0.35; return k === 0 ? hex('#ffffff') : rampPick(MT, clamp(v - (k === 2 ? 0.2 : 0) + ((((x >> 2) + (y >> 2)) & 1) ? 0.05 : -0.05)), x, y); });
      for (let y = cy - R + 2; y < cy + R; y += 4) { const hw = Math.round(Math.sqrt(Math.max(0, R * R - (y - cy) ** 2))) - 1; b.hline(52 - hw, 52 + hw, y, MT[2]); }
      for (let k = 0; k < 10; k++) { const x = 34 + ((k * 7 + f * 5) % 36), y = 36 + ((k * 11 + f * 3) % 36); if (Math.hypot(x - 52, y - cy) < R - 2) { b.set(x, y, hex('#ffffff')); g.rect(x - 1, y - 1, 3, 3, hex('#e8f4ff')); } }
      const cols = [N.pink, N.cyan, N.yellow, N.violet];
      for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.28 + f * 0.3; for (let r = R + 4; r < R + 20; r += 2) g.set(52 + Math.cos(a) * r * 1.4, cy + Math.sin(a) * r * 0.9, cols[k % 4]); }
    }));
  };
  /* soleil rayé posé sur l'horizon, panneau peint (Boulevard Néon) */
  ART.ecStripeSun = function () {
    return PX.cached('ecSun', () => {
      const W = 176, H = 124; const b = PX.buf(W, H), g = PX.buf(W, H);
      const x0 = 6, y0 = 5, w = 164, h = 84, hz = y0 + 52;
      for (const x of [30, 144]) { b.rect(x, y0 + h, 6, H - y0 - h - 2, MT[3]); b.vline(x, y0 + h, H - 3, MT[5]); }
      b.rect(x0 - 3, y0 - 3, w + 6, h + 6, hex('#1a1426'));
      for (let y = y0; y < hz; y++) b.hline(x0, x0 + w - 1, y, PX.mix(hex('#2a1a5a'), hex('#ff5a8a'), (y - y0) / (hz - y0)));
      for (let k = 0; k < 14; k++) { const sx = x0 + hash2(k, 1, 3) * w, sy = y0 + hash2(k, 2, 3) * 22; b.set(sx, sy, hex('#fff6e8')); g.set(sx, sy, hex('#fff6e8')); }
      const cx = x0 + w / 2, R = 34;
      for (let y = hz - R; y < hz; y++) { const t = (y - (hz - R)) / R; if (t > 0.4 && ((hz - y) % 6) < 1 + (t - 0.4) * 6) continue; const hw = Math.sqrt(Math.max(0, R * R - (hz - y) ** 2)); const c = PX.mix(hex('#ffe84f'), hex('#ff4f8a'), t); b.hline(Math.round(cx - hw), Math.round(cx + hw), y, c); g.hline(Math.round(cx - hw), Math.round(cx + hw), y, c); }
      for (let y = hz; y < y0 + h; y++) b.hline(x0, x0 + w - 1, y, PX.mix(hex('#1a0e30'), hex('#2a1450'), (y - hz) / (h - 52)));
      const GC = hex('#c84fff');
      for (let k = -12; k <= 12; k++) { b.line(cx + k * 3, hz, cx + k * 22, y0 + h - 1, GC); g.line(cx + k * 3, hz, cx + k * 22, y0 + h - 1, GC); }
      for (let k = 1; k < 6; k++) { const y = Math.round(hz + (h - 52) * (k * k) / 25); b.hline(x0, x0 + w - 1, y, GC); g.hline(x0, x0 + w - 1, y, GC); }
      b.hline(x0, x0 + w - 1, hz, hex('#ff8fd0')); g.hline(x0, x0 + w - 1, hz, hex('#ff8fd0'));
      for (const px of [x0 + 18, x0 + w - 22]) { for (let y = hz - 30; y < hz; y++) b.set(px + Math.round(Math.sin((y - hz) / 12) * 3), y, hex('#120a22')); for (let k = 0; k < 6; k++) { const a = -2.9 + k * 0.6; for (let r = 0; r < 14; r++) b.set(px - 2 + Math.cos(a) * r, hz - 30 + Math.sin(a) * r * 0.6 + r * r * 0.03, hex('#120a22')); } }
      b.rect(x0 - 3, y0 - 3, w + 6, 2, hex('#ff4fa0')); g.rect(x0 - 3, y0 - 3, w + 6, 2, hex('#ff4fa0'));
      b.rect(x0 - 3, y0 + h + 1, w + 6, 2, hex('#52f2ff')); g.rect(x0 - 3, y0 + h + 1, w + 6, 2, hex('#52f2ff'));
      return fin(b, g, W / 2, H - 3);
    });
  };
  /* palmier cerclé de néon */
  ART.ecNeonPalm = function (col = '#ff4fa0') {
    return PX.cached('ecPalm:' + col, () => {
      const W = 76, H = 124; const b = PX.buf(W, H), g = PX.buf(W, H); const NC = hex(col), base = 120;
      const TR = R5('#8a6a4a'); let tx = 34, ty = 31;
      for (let y = base; y > 30; y--) { const t = (base - y) / 90; const x = Math.round(34 + Math.sin(t * 2.2) * 8); for (let i = -3; i <= 3; i++) b.set(x + i, y, rampPick(TR, clamp(0.72 - (i + 3) / 7 * 0.5 + ((y % 5) === 0 ? -0.2 : 0)), x + i, y)); if (y % 9 === 0) { g.set(x + 4, y, NC); b.set(x + 4, y, NC); } tx = x; ty = y; }
      for (const [a, L] of [[-2.9, 30], [-2.4, 32], [-1.9, 26], [-1.2, 26], [-0.7, 32], [-0.2, 30], [-1.57, 16]]) for (let r = 0; r < L; r++) { const x = tx + Math.cos(a) * r, y = ty + Math.sin(a) * r * 0.7 + r * r * 0.025; const wd = Math.max(1, 4 - r / 9); for (let k = -wd; k <= wd; k++) b.set(x, y + k, rampPick(LF, clamp(0.62 - k / 8 - r / L * 0.25), x | 0, (y + k) | 0)); if (r % 2 === 0) { g.set(x, y - wd - 1, NC); b.set(x, y - wd - 1, NC); } }
      for (const [dx, dy] of [[-3, 2], [3, 3], [0, 5]]) PX.shadeBlob(b, tx + dx, ty + dy, 3, 3, R5('#6a4a2a'));
      return fin(b, g, 34, base);
    });
  };
  /* phare aux faisceaux tournants (Mont des Montées) */
  ART.ecLighthouse = function () {
    return PX.cached('ecLight', () => seq(4, 120, 164, 60, 160, (b, g, f) => {
      const cx = 60, top = 42, base = 156;
      for (let y = top; y < base; y++) { const t = (y - top) / (base - top), hw = 10 + t * 8; const Rm = (Math.floor((y - top) / 16) & 1) ? R5('#c83a4a') : R5('#efe7d6'); for (let x = Math.round(cx - hw); x < cx + hw; x++) b.set(x, y, rampPick(Rm, clamp(0.82 - (x - (cx - hw)) / (2 * hw) * 0.55), x, y)); }
      for (const y of [72, 106]) { b.rect(cx - 3, y, 6, 8, hex('#2a3a4a')); b.rect(cx - 2, y + 1, 4, 6, hex('#ffcf7a')); g.rect(cx - 2, y + 1, 4, 6, hex('#ffcf7a')); }
      box(b, cx - 20, base - 4, 40, 4, 3, SW);
      b.rect(cx - 15, top - 4, 30, 4, MT[3]); for (let x = cx - 15; x <= cx + 15; x += 3) b.vline(x, top - 9, top - 4, MT[5]); b.hline(cx - 15, cx + 15, top - 9, MT[6]);
      b.rect(cx - 9, top - 24, 18, 15, hex('#2a3a4a')); b.rect(cx - 7, top - 22, 14, 12, hex('#fff2c8')); g.rect(cx - 8, top - 23, 16, 14, hex('#fff2c8'));
      for (let x = cx - 9; x <= cx + 9; x += 6) b.vline(x, top - 24, top - 10, MT[2]);
      b.poly([[cx - 12, top - 24], [cx + 12, top - 24], [cx, top - 36]], (x, y) => rampPick(R5('#c83a4a'), clamp(0.8 - (x - cx + 12) / 24 * 0.5), x, y));
      b.vline(cx, top - 41, top - 36, MT[5]);
      const a = f * Math.PI / 4;
      for (const s of [0, Math.PI]) { const aa = a + s; for (let r = 10; r < 58; r++) { const sp = r * 0.18; for (let k = -sp; k <= sp; k += 1) { const x = cx + Math.cos(aa) * r - Math.sin(aa) * k * 0.3, y = top - 16 + Math.sin(aa) * r * 0.35 + k * 0.4; if (hash2(x | 0, y | 0, f) < 0.7 - r / 90) g.set(x, y, hex('#e8f4ff')); } } }
    }));
  };
  /* boîte à rythmes géante aux boutons colorés (Terrain Vague Electro) */
  ART.ecGiant808 = function () {
    return PX.cached('ecG808', () => seq(4, 136, 74, 68, 70, (b, g, f) => {
      box(b, 4, 12, 128, 34, 20, R5('#3a3638'));
      for (let k = 0; k < 12; k++) knob(b, 12 + k * 10, 19, 3, R5('#e8e2d0'), -2 + (k * 0.7) % 3);
      for (let k = 0; k < 12; k++) knob(b, 12 + k * 10, 27, 2.5, R5('#e8a040'), -1 + (k * 1.3) % 3);
      b.hline(8, 127, 33, hex('#e8a040'));
      PX.text(b, 'TR-808', 10, 36, hex('#f3ead6')); PX.text3(b, 'RHYTHM COMPOSER', 64, 38, hex('#e8a040'));
      const cols = ['#d84a3a', '#e8803a', '#e8c84a', '#efe7d6'];
      for (let k = 0; k < 16; k++) { const x = Math.round(8 + k * 7.5); const c = hex(cols[k >> 2]); b.rect(x, 52, 6, 10, c); b.hline(x, x + 5, 61, PX.mix(c, hex('#151030'), 0.4)); const on = k % 4 === f || k === f * 4 + 2; b.rect(x + 2, 48, 2, 2, on ? N.red : hex('#5a1a1a')); if (on) { g.rect(x + 1, 47, 4, 4, N.red); g.rect(x, 52, 6, 9, c); } }
      b.rect(6, 66, 8, 4, MT[2]); b.rect(122, 66, 8, 4, MT[2]);
    }));
  };
  /* enseigne au néon sur deux poteaux (ou murale) */
  ART.ecNeon = function (txt = 'OPEN', col = '#ff4fa0', posts = true) {
    return PX.cached('ecNeon:' + txt + col + posts, () => {
      const tw = PX.textWidth(txt);
      const W = tw + 14, H = posts ? 40 : 20; const b = PX.buf(W, H), g = PX.buf(W, H); const C = hex(col);
      if (posts) for (const x of [6, W - 8]) { b.rect(x, 16, 2, H - 18, MT[3]); b.vline(x, 16, H - 3, MT[5]); }
      b.rect(2, 2, W - 4, 15, hex('#1a1426')); b.rect(3, 3, W - 6, 13, hex('#241c34'));
      PX.text(b, txt, 7, 5, C); PX.text(g, txt, 7, 5, C);
      for (let x = 4; x < W - 4; x += 2) b.set(x, 3, PX.mix(C, hex('#241c34'), 0.6));
      b.hline(3, W - 4, 15, PX.mix(C, hex('#1a1426'), 0.5));
      return fin(b, g, Math.round(W / 2), H - 2);
    });
  };
  /* réverbère sous la pluie (Caves de Croydon) */
  ART.ecRainLamp = function () {
    return PX.cached('ecRainLamp', () => seq(3, 40, 64, 20, 61, (b, g, f) => {
      b.ellipse(20, 61, 14, 2.5, PX.rgb(80, 100, 140, 150));
      b.vline(20, 10, 58, MT[3]); b.vline(21, 10, 58, MT[2]); b.rect(17, 56, 7, 3, MT[2]);
      b.rect(14, 4, 13, 6, MT[2]); b.rect(15, 6, 11, 4, hex('#ffe7a8')); g.rect(13, 6, 15, 6, hex('#ffd27a')); b.hline(13, 27, 3, MT[4]);
      for (let k = 0; k < 26; k++) { const x = 2 + hash2(k, 1, 6) * 36, y = 4 + (((hash2(k, 2, 6) * 54) + f * 9) % 52); b.line(x, y, x - 1, y + 3, PX.rgb(170, 190, 225, 170)); }
    }));
  };
  /* --- petits objets des sous-genres : ART.ecObj(kind, couleur, texte) --- */
  const H2 = hex, gold = () => R5('#d8b048');
  const OBJ = {
    grandclock: [26, 64, (b) => {
      b.rect(5, 14, 16, 44, WD[3]); b.vline(5, 14, 57, WD[5]); b.vline(20, 14, 57, WD[1]);
      b.poly([[4, 14], [22, 14], [19, 4], [7, 4]], WD[4]); b.ellipse(13, 5, 6, 3, WD[4]); b.hline(4, 21, 14, WD[6]);
      b.ellipse(13, 13, 6, 6, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.8 ? H2('#c8a040') : H2('#efe7d6')); b.line(13, 13, 13, 9, INK); b.line(13, 13, 16, 14, INK);
      b.rect(8, 24, 10, 26, H2('#2a1a1a')); b.vline(13, 24, 43, H2('#c8a040')); b.ellipse(13, 44, 3, 3, (x, y, dx, dy) => rampPick(gold(), clamp(0.8 - dx * 0.3 - dy * 0.3), x, y));
      b.rect(3, 57, 20, 5, WD[2]); b.hline(3, 22, 57, WD[4]);
    }],
    ribbonmic: [18, 56, (b) => {
      b.vline(9, 20, 52, MT[5]); b.vline(8, 20, 52, MT[3]); b.ellipse(9, 53, 7, 2, MT[2]);
      b.rect(4, 4, 10, 16, MT[5]); for (let y = 5; y < 19; y++) b.hline(5, 12, y, y % 2 ? MT[3] : MT[6]);
      b.vline(3, 8, 15, MT[6]); b.vline(14, 8, 15, MT[2]); b.rect(7, 20, 4, 2, MT[4]); b.set(6, 6, H2('#ffffff'));
    }],
    vitrine: [40, 52, (b, g) => {
      box(b, 2, 6, 36, 36, 4, WD);
      b.rect(5, 12, 30, 30, H2('#8ab8b8')); b.hline(5, 34, 27, WD[5]); b.hline(5, 34, 28, WD[2]);
      box(b, 9, 19, 22, 4, 4, MT.slice(3)); for (let k = 0; k < 5; k++) b.set(11 + k * 4, 21, H2('#efe7d6')); b.set(28, 25, N.red); g.set(28, 25, N.red);
      PX.shadeBlob(b, 14, 37, 6, 4, R5('#8a5a32')); b.rect(23, 33, 9, 7, H2('#c8a070')); b.rect(24, 34, 4, 4, H2('#3a3448'));
      b.line(8, 40, 16, 13, H2('#cdeeee')); b.line(10, 40, 18, 13, H2('#b0dcdc'));
      b.rect(26, 15, 7, 4, H2('#efe7d6')); b.set(28, 16, H2('#c03a3a')); b.set(30, 16, H2('#c03a3a'));
      b.rect(4, 46, 3, 4, WD[2]); b.rect(33, 46, 3, 4, WD[2]);
    }],
    switch2: [30, 46, (b, g) => {
      b.rect(14, 28, 3, 16, MT[3]); b.rect(9, 43, 13, 2, MT[2]);
      box(b, 3, 4, 24, 22, 4, R5('#3a3448'));
      for (const [p, c] of [[[[6, 16], [9, 12], [9, 16], [12, 12], [12, 16]], N.yellow], [[[16, 16], [16, 12], [19, 12], [19, 16], [22, 16], [22, 12], [24, 12]], N.cyan]]) for (let i = 0; i + 1 < p.length; i++) { b.line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c); g.line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c); }
      b.ellipse(15, 23, 3, 2, MT[6]); b.line(15, 23, 10, 19, MT[7]); b.ellipse(10, 18, 2, 2, H2('#c03a3a'));
    }],
    knobs: [50, 44, (b, g) => {
      b.rect(6, 38, 3, 4, MT[3]); b.rect(41, 38, 3, 4, MT[3]);
      box(b, 2, 6, 46, 22, 10, R5('#c8c8d0'));
      knob(b, 10, 11, 5, R5('#2a2630'), -2.2); knob(b, 25, 11, 5, R5('#2a2630'), 0.3); knob(b, 40, 11, 5, R5('#2a2630'), 1.4);
      PX.text3(b, 'CUT', 4, 21, H2('#2a2630')); PX.text3(b, 'RES', 19, 21, H2('#2a2630')); PX.text3(b, 'ENV', 34, 21, H2('#2a2630'));
      b.set(44, 31, N.red); g.set(44, 31, N.red);
    }],
    tshirt: [32, 52, (b) => {
      rack(b, 32, 6, 48); garment(b, 16, 10, R5('#efe7d6'), false, 26);
      b.ellipse(16, 22, 5, 5, (x, y, dx, dy) => rampPick(R5('#ffd84f'), clamp(0.85 - dx * 0.2 - dy * 0.25), x, y));
      b.set(14, 21, INK); b.set(18, 21, INK); b.set(13, 23, INK); b.hline(14, 18, 24, INK); b.set(19, 23, INK);
    }],
    bighand: [40, 56, (b) => {
      box(b, 6, 40, 28, 10, 4, R5('#3a3448'));
      cyl(b, 20, 28, 40, 10, R5('#c8c8d0'), 4); b.line(20, 28, 27, 26, INK);
      const SK = R5('#e6b48f');
      blob(b, 20, 16, 11, 8, SK); for (let k = 0; k < 4; k++) { b.rect(10 + k * 5, 18, 4, 9, SK[3 + (k & 1)]); b.hline(10 + k * 5, 13 + k * 5, 26, SK[1]); }
      b.ellipse(31, 15, 3, 5, SK[4]); b.rect(12, 4, 16, 6, H2('#efe7d6')); b.hline(12, 27, 9, H2('#bdb3a0'));
    }],
    score: [30, 46, (b, g, C, txt) => {
      b.vline(15, 24, 42, MT[4]); b.line(15, 40, 8, 44, MT[3]); b.line(15, 40, 22, 44, MT[3]);
      b.poly([[3, 4], [27, 4], [28, 24], [2, 24]], H2('#efe7d6')); b.hline(2, 28, 24, MT[5]); b.hline(2, 28, 25, MT[3]);
      for (const y of [7, 9, 11, 15, 17, 19]) b.hline(5, 25, y, H2('#a8a2b0'));
      if (txt === 'rep') { for (const y0 of [7, 15]) for (let k = 0; k < 7; k++) b.rect(6 + k * 3, y0 + (k % 2) * 2, 2, 2, INK); }
      else { const r = PX.rng(3); for (let k = 0; k < 9; k++) b.rect(5 + r.int(0, 18), 7 + r.int(0, 12), 2, 2, INK); for (let k = 0; k < 5; k++) b.line(5 + r.int(0, 18), 6 + r.int(0, 14), 5 + r.int(0, 18), 6 + r.int(0, 14), H2('#c03a3a')); }
    }],
    drumrug: [44, 40, (b) => {
      b.ellipse(22, 32, 20, 6, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.85 ? H2('#c8a040') : ((Math.round(d * 4) + ((x >> 2) & 1)) & 1 ? H2('#c8503a') : H2('#2a6a5a')); });
      cyl(b, 22, 19, 31, 5, R5('#8a5a32'), 2); cyl(b, 22, 9, 19, 8, R5('#9a6a3a'), 2.8);
      b.ellipse(22, 9, 8, 2.8, H2('#e8d8b0')); for (let k = 0; k < 6; k++) b.line(15 + k * 2.8, 11, 19 + k * 0.8, 25, H2('#efe7d6'));
    }],
    congas: [40, 52, (b) => {
      for (const [cx, col] of [[13, '#c8503a'], [27, '#2a7a9a']]) { cyl(b, cx, 8, 46, 8, R5(col), 3); for (const y of [16, 32]) { b.hline(cx - 8, cx + 7, y, H2('#ffd84f')); b.hline(cx - 8, cx + 7, y + 1, H2('#2a6a3a')); } b.ellipse(cx, 8, 8, 3, H2('#e8d8b0')); for (let k = 0; k < 4; k++) b.set(cx - 6 + k * 4, 11, MT[6]); }
    }],
    stools: [56, 38, (b) => {
      const pts = []; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + 0.3; pts.push([28 + Math.cos(a) * 20, 22 + Math.sin(a) * 8]); }
      pts.sort((p, q) => p[1] - q[1]).forEach(([x, y]) => { b.vline(x - 3, y, y + 5, WD[2]); b.vline(x + 3, y, y + 5, WD[2]); cyl(b, x, y - 5, y, 4, WD, 1.5); });
    }],
    cup: [36, 40, (b) => {
      b.ellipse(18, 35, 16, 4, H2('#c8c0b0')); b.ellipse(18, 34, 15, 3.4, H2('#f3ead6'));
      b.ellipse(29, 22, 5, 6, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.55 ? H2('#d8d0c0') : 0);
      cyl(b, 17, 13, 32, 11, R5('#efe7d6'), 4); b.ellipse(17, 13, 10, 3.4, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.85 ? H2('#efe7d6') : H2('#4a2a1a'));
      PX.text3(b, 'BC', 13, 21, H2('#2a2630'));
      for (const sx of [12, 18, 23]) for (let y = 1; y < 9; y++) b.set(sx + Math.round(Math.sin(y / 2 + sx) * 1.2), y, PX.rgb(245, 245, 245, 150));
    }],
    choir: [60, 40, (b) => {
      box(b, 12, 6, 36, 22, 5, WD); box(b, 8, 14, 44, 18, 5, WD); box(b, 4, 22, 52, 12, 5, R5('#7a2a3a'));
      for (const x of [14, 30, 46]) { b.vline(x, 12, 21, MT[4]); b.rect(x - 3, 9, 7, 4, H2('#efe7d6')); }
    }],
    sax: [24, 56, (b) => {
      box(b, 2, 4, 20, 46, 2, WD); b.set(12, 8, MT[6]);
      const G = gold(); b.line(12, 8, 8, 13, G[4]);
      for (let y = 13; y < 40; y++) { const x = Math.round(8 + (y - 13) * 0.08); b.rect(x, y, 4, 1, rampPick(G, clamp(0.75 - (y - 13) * 0.008), x, y)); b.set(x, y, G[5]); }
      b.ellipse(14, 42, 5, 4, G[3]); b.ellipse(17, 37, 3, 3, G[1]); b.ellipse(17, 37, 2, 2, G[0]);
      for (let k = 0; k < 5; k++) b.set(11, 17 + k * 4, H2('#f3ead6'));
    }],
    upright: [52, 52, (b) => {
      const P = R5('#3a2230');
      box(b, 4, 6, 44, 38, 6, P);
      b.rect(10, 14, 32, 9, P[2]); b.rect(11, 15, 30, 7, P[3]);
      b.rect(4, 26, 44, 5, H2('#efe7d6')); for (let x = 5; x < 48; x += 3) b.vline(x, 26, 30, H2('#bdb3a0')); for (let k = 0; k < 14; k++) if ([0, 1, 3, 4, 5].includes(k % 7)) b.rect(6 + k * 3, 26, 1, 3, INK);
      b.hline(4, 47, 25, P[4]); b.rect(20, 46, 3, 2, H2('#d8b048')); b.rect(28, 46, 3, 2, H2('#d8b048'));
      b.rect(8, 2, 2, 5, H2('#efe7d6')); b.set(8, 1, N.yellow);
    }],
    shaker: [26, 48, (b) => {
      b.vline(13, 30, 44, WD[3]); b.ellipse(13, 45, 7, 2, WD[2]);
      blob(b, 13, 18, 10, 13, R5('#d89a3a'));
      for (let y = 8; y < 30; y += 4) for (let x = 5; x < 22; x += 4) { const dx = (x + ((y >> 2) & 1) * 2 - 13) / 10, dy = (y - 18) / 13; if (dx * dx + dy * dy < 0.85) b.set(x + ((y >> 2) & 1) * 2, y, (x + y) & 4 ? H2('#efe7d6') : H2('#c03a3a')); }
      b.rect(11, 3, 4, 3, WD[3]);
    }],
    deckchair: [44, 40, (b) => {
      b.line(30, 10, 38, 36, WD[2]); b.line(8, 36, 30, 10, WD[3]); b.line(9, 36, 31, 10, WD[4]); b.line(16, 36, 40, 28, WD[3]);
      b.poly([[10, 32], [29, 13], [35, 17], [17, 34]], (x, y) => (((x + y) >> 2) & 1) ? H2('#ff8f3a') : H2('#f3ead6'));
      b.line(6, 37, 18, 37, WD[2]); b.line(36, 37, 42, 30, WD[2]);
    }],
    roottree: [48, 60, (b) => {
      for (const [x1, y1, c] of [[6, 57, '#a66bff'], [24, 58, '#ffd84f'], [42, 57, '#ff8f3a']]) { b.line(24, 48, x1, y1, WD[3]); b.line(24, 49, x1, y1 - 1, WD[4]); b.line(23, 48, x1 - 1, y1, WD[2]); b.ellipse(x1, y1, 2, 1.5, H2(c)); }
      b.rect(21, 24, 6, 26, WD[3]); b.vline(21, 24, 49, WD[5]); b.vline(26, 24, 49, WD[1]);
      PX.shadeBlob(b, 24, 16, 19, 13, LF, { bias: 0.05 }); for (let k = 0; k < 20; k++) b.set(10 + hash2(k, 1, 4) * 28, 6 + hash2(k, 2, 4) * 14, LF[7]);
    }],
    crown: [26, 44, (b, g) => {
      box(b, 4, 30, 18, 10, 3, SW);
      const G = R5('#e6b830'); b.rect(6, 22, 14, 6, G[3]); b.hline(6, 19, 22, G[5]);
      for (const x of [6, 11, 16]) b.poly([[x, 22], [x + 4, 22], [x + 2, 15]], G[4]);
      for (const x of [8, 13, 18]) { b.set(x, 25, H2('#c03a3a')); g.set(x, 25, H2('#ff6a6a')); }
      for (let t = 0; t < 1; t += 0.06) b.set(20 + Math.sin(t * 3) * 4, 22 - t * 10 + Math.cos(t * 3) * 2, G[2]); b.poly([[22, 10], [25, 12], [22, 13]], G[5]);
    }],
    streetsign: [44, 62, (b, g, C, txt) => {
      b.rect(21, 14, 3, 44, MT[4]); b.vline(21, 14, 57, MT[6]); b.ellipse(22, 59, 5, 1.5, MT[2]);
      b.rect(2, 4, 40, 11, C[1]); b.rect(3, 5, 38, 9, C[3]); b.hline(3, 40, 5, C[4]);
      PX.text3(b, txt || 'RUE', 22 - (txt || 'RUE').length * 2, 7, H2('#f3ead6'));
    }],
    stopwatch: [24, 30, (b) => {
      b.rect(9, 24, 6, 4, MT[3]); b.rect(6, 27, 12, 1, MT[2]);
      b.ellipse(12, 14, 10, 10, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.8 ? MT[6] : H2('#efe7d6'));
      b.rect(10, 1, 4, 3, MT[5]); b.rect(18, 3, 2, 2, MT[5]);
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; b.set(12 + Math.cos(a) * 7, 14 + Math.sin(a) * 7, INK); }
      b.line(12, 14, 17, 10, H2('#c03a3a')); b.line(12, 14, 12, 9, INK);
    }],
    sneaker: [34, 22, (b, g, C) => {
      b.rect(3, 15, 28, 3, H2('#efe7d6')); b.hline(3, 30, 18, H2('#bdb3a0'));
      b.poly([[4, 15], [30, 15], [30, 12], [22, 8], [14, 4], [8, 4], [5, 8]], (x, y) => rampPick(C, clamp(0.72 - (y - 4) * 0.02 - (x - 4) * 0.01), x, y));
      b.line(10, 12, 24, 9, H2('#efe7d6')); for (let k = 0; k < 4; k++) b.set(14 + k * 2, 6 + k, H2('#efe7d6'));
      b.set(28, 16, H2('#8a8070')); b.set(9, 10, C[0]); b.set(26, 13, C[1]);
    }],
    chalkbucket: [22, 24, (b) => {
      cyl(b, 11, 9, 20, 8, MT.slice(2), 3); b.ellipse(11, 9, 7, 2.4, H2('#3a3448'));
      b.rect(8, 3, 2, 6, H2('#efe7d6')); b.rect(12, 2, 2, 7, H2('#ffd0e0')); b.rect(15, 4, 2, 5, H2('#c0e0ff'));
    }],
    tapedeck: [34, 28, (b, g) => {
      b.rect(9, 2, 16, 2, MT[3]); b.vline(9, 2, 6, MT[3]); b.vline(24, 2, 6, MT[3]);
      box(b, 2, 6, 30, 16, 4, R5('#3a3a44'));
      b.rect(5, 12, 14, 8, H2('#1a1622')); b.ellipse(9, 16, 2, 2, H2('#efe7d6')); b.ellipse(15, 16, 2, 2, H2('#efe7d6'));
      for (let y = 12; y < 22; y += 2) b.hline(22, 29, y, MT[2]);
      for (let k = 0; k < 5; k++) b.rect(5 + k * 4, 7, 3, 2, k === 0 ? H2('#c03a3a') : MT[5]);
      b.set(30, 8, N.red); g.set(30, 8, N.red);
    }],
    parcel: [30, 28, (b) => {
      box(b, 2, 6, 26, 12, 8, R5('#c8965a'));
      b.vline(15, 6, 13, H2('#e8d8a0')); b.vline(15, 14, 25, H2('#e8d8a0'));
      b.rect(4, 16, 6, 5, H2('#efe7d6')); b.rect(5, 17, 4, 3, H2('#4f7fe0')); b.rect(18, 16, 5, 4, H2('#efe7d6')); b.rect(19, 17, 3, 2, H2('#c03a3a'));
      PX.text3(b, 'LP', 18, 21, H2('#7a3a2a'));
    }],
    cap: [26, 22, (b, g, C) => {
      box(b, 4, 16, 18, 3, 2, WD);
      b.ellipse(12, 12, 9, 8, (x, y, dx, dy) => dy > 0.3 ? 0 : rampPick(C, clamp(0.72 - dx * 0.2 - dy * 0.3), x, y));
      b.poly([[12, 12], [25, 12], [24, 16], [12, 16]], C[2]); b.hline(12, 24, 15, C[1]); b.set(12, 4, C[5]);
      PX.text3(b, 'TEK', 6, 8, H2('#ffd84f'));
    }],
    eraser: [40, 30, (b) => {
      box(b, 3, 6, 34, 12, 9, R5('#f08aa0'));
      const BL = R5('#4f7fe0'); for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) b.set(3 + i, 6 + j, BL[j === 0 ? 5 : 4]); for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) b.set(3 + i, 15 + j, BL[j === 0 ? 1 : 2]);
      for (const [x, y] of [[36, 6], [35, 6], [36, 7]]) b.set(x, y, 0);
      for (let k = 0; k < 4; k++) b.set(30 + k * 2, 28 - (k & 1), H2('#f8b0c0'));
    }],
    threebtn: [36, 26, (b, g) => {
      box(b, 2, 6, 32, 10, 8, R5('#e8e4dc'));
      ['#c03a3a', '#efe7d6', '#2a2630'].forEach((c, k) => { b.ellipse(10 + k * 8, 10, 3, 2, PX.mix(H2(c), INK, 0.4)); b.ellipse(10 + k * 8, 9, 3, 2, H2(c)); });
      PX.text3(b, 'MIN', 4, 16, H2('#9a948a')); b.set(30, 17, N.red); g.set(30, 17, N.red);
    }],
    figurine: [22, 42, (b) => {
      box(b, 3, 30, 16, 8, 3, R5('#e8e4dc'));
      const K = R5('#2a2a3a'); PX.shadeBlob(b, 11, 10, 6, 7, K); b.rect(8, 16, 6, 10, K[2]); b.vline(8, 16, 25, K[4]);
      b.line(8, 18, 4, 24, K[3]); b.line(13, 18, 17, 24, K[2]); b.rect(8, 26, 2, 4, K[2]); b.rect(12, 26, 2, 4, K[1]);
      b.set(9, 9, H2('#ffffff')); b.set(13, 9, H2('#ffffff')); b.set(8, 6, H2('#ffffff'));
    }],
    reel: [40, 48, (b, g) => {
      for (const x of [6, 32]) b.rect(x, 38, 3, 8, MT[3]);
      box(b, 2, 4, 36, 30, 4, R5('#c8c0b0'));
      b.ellipse(11, 16, 7, 7, reelFn); b.ellipse(29, 16, 7, 7, reelFn);
      b.hline(11, 29, 25, H2('#5a3a2a')); b.rect(17, 24, 6, 4, MT[5]);
      b.rect(6, 29, 10, 4, H2('#efe2a0')); g.rect(6, 29, 10, 4, H2('#ffcf7a')); b.vline(10, 29, 32, H2('#c03a3a'));
      for (let k = 0; k < 3; k++) b.ellipse(22 + k * 5, 31, 1.5, 1.5, MT[6]);
    }],
    mixdesk: [48, 36, (b, g) => {
      box(b, 2, 8, 44, 14, 10, R5('#5a4a3a'));
      for (let k = 0; k < 8; k++) { b.vline(6 + k * 5, 9, 16, INK); b.rect(5 + k * 5, 10 + ((k * 3) % 5), 3, 2, H2('#efe7d6')); }
      b.rect(5, 20, 10, 6, H2('#efe2a0')); b.rect(17, 20, 10, 6, H2('#efe2a0')); g.rect(5, 20, 22, 6, H2('#ffcf7a'));
      b.vline(8, 21, 25, H2('#c03a3a')); b.vline(22, 21, 25, H2('#c03a3a'));
      PX.text3(b, 'DUB', 32, 22, H2('#ff8f3a')); b.rect(4, 32, 3, 2, WD[2]); b.rect(41, 32, 3, 2, WD[2]);
    }],
    well: [44, 52, (b, g) => {
      b.rect(7, 8, 3, 24, WD[3]); b.rect(35, 8, 3, 24, WD[3]);
      b.poly([[3, 9], [41, 9], [22, 0]], (x, y) => rampPick(R5('#7a3a2a'), clamp(0.8 - (x - 3) / 38 * 0.5 + ((y & 1) ? 0 : -0.06)), x, y));
      b.vline(22, 9, 22, H2('#c8bfa8')); b.rect(19, 19, 6, 5, WD[4]);
      cyl(b, 22, 32, 46, 16, SW, 6);
      for (let y = 36; y < 48; y += 4) b.hline(7, 37, y, SW[2]);
      b.ellipse(22, 32, 16, 6, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.72 ? SW[5] : H2('#0e1420'));
      for (const r of [4, 8]) for (let a = 0; a < 6.28; a += 0.25) { b.set(22 + Math.cos(a) * r, 32 + Math.sin(a) * r * 0.35, N.cyan); g.set(22 + Math.cos(a) * r, 32 + Math.sin(a) * r * 0.35, N.cyan); }
    }],
    gong: [44, 54, (b) => {
      b.rect(4, 4, 3, 46, WD[3]); b.rect(37, 4, 3, 46, WD[3]); b.rect(2, 2, 40, 4, WD[4]); b.hline(2, 41, 2, WD[6]);
      b.rect(1, 49, 9, 3, WD[2]); b.rect(34, 49, 9, 3, WD[2]);
      b.line(14, 6, 16, 12, H2('#c8bfa8')); b.line(30, 6, 28, 12, H2('#c8bfa8'));
      b.ellipse(22, 26, 14, 14, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.88 ? R5('#a87a30')[2] : d < 0.3 ? R5('#d8b048')[5] : rampPick(R5('#c89a40'), clamp(0.7 - dx * 0.3 - dy * 0.3 + (Math.round(d * 6) & 1) * 0.06), x, y); });
      for (let k = 0; k < 70; k++) { const x = 2 + hash2(k, 1, 8) * 40, y = 30 + hash2(k, 2, 8) * 20; b.set(x, y, PX.rgb(225, 232, 240, 140)); }
    }],
    fogmachine: [34, 26, (b, g) => {
      box(b, 2, 8, 26, 10, 6, R5('#2a2834'));
      b.rect(28, 15, 5, 3, MT[5]); for (let x = 5; x < 20; x += 3) b.vline(x, 15, 21, MT[1]);
      b.set(24, 16, N.red); g.set(24, 16, N.red);
      b.ellipse(29, 8, 4, 3, PX.rgb(230, 230, 236, 170)); b.ellipse(31, 4, 3, 2, PX.rgb(230, 230, 236, 120));
    }],
    sticks: [26, 22, (b) => {
      cyl(b, 13, 10, 15, 9, WD, 3); b.line(6, 15, 4, 20, WD[2]); b.line(20, 15, 22, 20, WD[2]); b.line(13, 17, 13, 20, WD[2]);
      b.line(4, 6, 21, 11, H2('#e8c890')); b.line(4, 7, 21, 12, H2('#c8a070')); b.line(5, 12, 21, 5, H2('#e8c890')); b.line(5, 13, 21, 6, H2('#c8a070'));
    }],
    flag: [30, 64, (b) => {
      b.vline(5, 2, 60, MT[5]); b.vline(4, 2, 60, MT[3]); b.ellipse(5, 61, 4, 1.5, MT[2]); b.ellipse(5, 2, 2, 2, H2('#d8b048'));
      for (let x = 6; x < 28; x++) for (let y = 4; y < 20; y++) { const yy = y + Math.round(Math.sin((x - 6) / 4) * 1.2); const s = y - 4 < 5 ? 0 : y - 4 < 11 ? 1 : 0; b.set(x, yy, rampPick(s ? R5('#efe7d6') : R5('#2a8a4a'), clamp(0.6 + Math.sin((x - 6) / 4) * 0.12), x, yy)); }
    }],
    anvil: [44, 40, (b, g) => {
      box(b, 10, 26, 24, 10, 3, WD);
      b.poly([[4, 12], [36, 12], [42, 9], [36, 16], [30, 16], [28, 22], [32, 26], [12, 26], [16, 22], [14, 16], [8, 16]], (x, y) => rampPick(MT, clamp(0.6 - (y - 9) * 0.02 - (x - 4) * 0.004), x, y));
      b.hline(5, 36, 12, MT[7]); b.rect(18, 10, 8, 2, H2('#ff6a2a')); g.rect(17, 9, 10, 4, H2('#ff8a3a'));
    }],
    vacuum: [32, 44, (b) => {
      for (let t = 0; t <= 1; t += 0.02) { const x = 18 + Math.sin(t * 4) * 6 + t * 6, y = 32 - t * 26; b.rect(x, y, 2, 2, (Math.round(t * 50) & 1) ? MT[3] : MT[5]); }
      b.rect(22, 3, 8, 3, MT[4]); b.hline(22, 29, 3, MT[6]);
      blob(b, 12, 32, 10, 8, RU); for (let k = 0; k < 8; k++) b.set(5 + hash2(k, 1, 2) * 14, 27 + hash2(k, 2, 2) * 9, RU[5]);
      b.ellipse(6, 40, 2.5, 2.5, INK); b.ellipse(18, 40, 2.5, 2.5, INK); b.rect(8, 28, 8, 3, MT[2]);
    }],
    tracksuit: [32, 56, (b, g, C) => {
      rack(b, 32, 6, 52); garment(b, 16, 10, C, true, 22);
      b.vline(16, 11, 31, H2('#efe7d6')); for (const s of [-1, 1]) { b.line(16 + s * 9, 11, 16 + s * 13, 33, H2('#efe7d6')); }
      b.rect(10, 33, 6, 16, C[2]); b.rect(17, 33, 6, 16, C[1]); b.vline(10, 33, 48, H2('#efe7d6')); b.vline(22, 33, 48, H2('#efe7d6'));
    }],
    twistedtree: [52, 64, (b) => {
      const K = R5('#4a3a44');
      for (let y = 30; y < 61; y++) { const x = 26 + Math.sin(y / 5) * 2; const w = 2 + (y - 30) / 12; for (let i = -w; i <= w; i++) b.set(x + i, y, rampPick(K, clamp(0.6 - i / w * 0.25), x + i | 0, y)); }
      const br = (x, y, a, l, d) => { if (d > 4 || l < 3) return; let cx = x, cy = y; for (let i = 0; i < l; i++) { cx += Math.cos(a + Math.sin(i * 0.9 + d) * 0.6); cy += Math.sin(a + Math.sin(i * 0.9 + d) * 0.6) * 0.9; b.rect(cx, cy, d < 2 ? 2 : 1, d < 2 ? 2 : 1, K[d < 2 ? 3 : 4]); } br(cx, cy, a - 0.7, l * 0.65, d + 1); br(cx, cy, a + 0.6, l * 0.6, d + 1); };
      br(26, 31, -1.57, 12, 0); br(26, 40, -2.6, 9, 1); br(27, 37, -0.4, 10, 1);
    }],
    label: [26, 50, (b) => {
      b.vline(13, 16, 46, WD[3]); b.vline(12, 16, 46, WD[5]); b.ellipse(13, 47, 6, 1.5, WD[2]);
      b.poly([[2, 4], [24, 4], [24, 10], [20, 12], [22, 14], [17, 17], [14, 15], [10, 18], [2, 16]], H2('#efe7d6'));
      PX.text3(b, 'INTEL', 4, 6, H2('#c03a3a')); b.hline(4, 13, 13, H2('#8a8090')); b.set(13, 5, MT[6]);
    }],
    vinylpile: [34, 40, (b) => {
      const cols = ['#5a3a8a', '#1a1622', '#efe7d6', '#5a3a8a', '#2a2630', '#c8c0d8', '#5a3a8a', '#1a1622'];
      for (let k = 0; k < 8; k++) { const off = Math.round((hash2(k, 1, 7) - 0.5) * 4); box(b, 3 + off, 33 - k * 3.4, 26, 2, 3, R5(cols[k])); }
      b.ellipse(16, 8, 6, 2, H2('#191621')); b.ellipse(16, 8, 2, 1, H2('#ffd84f')); PX.text3(b, 'WARP', 6, 2, H2('#5a3a8a'));
    }],
    mask: [26, 40, (b) => {
      b.vline(13, 26, 36, MT[4]); b.ellipse(13, 37, 7, 2, MT[2]);
      b.ellipse(13, 14, 10, 12, (x, y, dx, dy) => rampPick(R5('#e8d0b0'), clamp(0.85 - dx * 0.25 - dy * 0.25), x, y));
      b.ellipse(9, 10, 2, 1.4, INK); b.ellipse(17, 10, 2, 1.4, INK);
      for (let x = 5; x <= 21; x++) { const u = Math.round(((x - 13) ** 2) * 0.05); const lo = 19 - Math.round(u * 0.3); b.vline(x, 16 - u, lo, x % 3 === 0 ? H2('#d8d0c8') : H2('#f6f6f6')); b.set(x, 15 - u, INK); b.set(x, lo + 1, INK); }
    }],
    brokenbox: [40, 30, (b) => {
      box(b, 4, 10, 22, 8, 6, R5('#3a3638'));
      b.poly([[22, 4], [38, 8], [36, 14], [20, 10]], R5('#3a3638')[3]); b.line(22, 4, 38, 8, R5('#3a3638')[5]);
      b.rect(6, 11, 18, 4, H2('#2a7a4a')); b.rect(9, 12, 3, 2, INK); b.rect(15, 12, 4, 2, INK); b.hline(6, 23, 14, H2('#d8b048'));
      for (const [x, y, c] of [[28, 24, '#d84a3a'], [33, 20, '#e8c84a'], [8, 26, '#e8803a'], [24, 27, '#efe7d6']]) { b.rect(x, y, 3, 2, H2(c)); b.set(x, y + 2, INK); }
    }],
    cables: [44, 30, (b) => {
      const cols = ['#e25a5a', '#4f7fe0', '#ffd84f', '#7cc46a', '#2c2c3a', '#ff8f3a', '#a66bff'];
      cols.forEach((c, k) => { const C = R5(c); for (let t = 0; t < 1; t += 0.004) { const x = 22 + Math.cos(t * 12 + k) * (8 + k * 1.6) + Math.sin(t * 7 + k) * 3, y = 17 + Math.sin(t * 12 + k * 2) * (4 + k * 0.6) + Math.cos(t * 5) * 1.5; b.set(x, y, C[3]); b.set(x, y + 1, C[1]); } });
      b.rect(2, 25, 4, 3, MT[5]); b.rect(38, 23, 4, 3, H2('#d8b048'));
    }],
    drumkit: [56, 52, (b) => {
      b.vline(5, 14, 48, MT[5]); b.ellipse(5, 14, 6, 1.6, H2('#d8b048')); b.ellipse(5, 17, 6, 1.6, H2('#c89a30'));
      b.vline(50, 8, 30, MT[5]); b.ellipse(50, 8, 8, 2, H2('#d8b048'));
      cyl(b, 20, 16, 22, 6, R5('#c03a3a'), 2.5); cyl(b, 36, 16, 22, 6, R5('#c03a3a'), 2.5);
      b.ellipse(20, 16, 6, 2.5, H2('#efe7d6')); b.ellipse(36, 16, 6, 2.5, H2('#efe7d6'));
      b.vline(12, 34, 48, MT[4]); cyl(b, 12, 30, 35, 6, R5('#c8c8d0'), 2.5); b.ellipse(12, 30, 6, 2.5, H2('#efe7d6'));
      cyl(b, 46, 32, 44, 7, R5('#c03a3a'), 2.5); b.ellipse(46, 32, 7, 2.5, H2('#efe7d6'));
      b.ellipse(28, 36, 13, 13, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.86 ? H2('#efe7d6') : d > 0.78 ? R5('#c03a3a')[2] : rampPick(R5('#e8d8b0'), clamp(0.7 - dx * 0.15 - dy * 0.2), x, y); });
      PX.text3(b, 'FUNK', 21, 34, H2('#c03a3a')); b.line(20, 48, 16, 50, MT[4]); b.line(36, 48, 40, 50, MT[4]);
    }],
    splitdrum: [44, 40, (b) => {
      for (const x of [8, 36]) b.rect(x - 1, 30, 3, 8, WD[2]);
      box(b, 4, 12, 36, 18, 8, R5('#8a5a36'));
      b.rect(9, 15, 26, 2, INK); b.rect(21, 13, 2, 6, INK); b.line(8, 22, 14, 28, R5('#8a5a36')[1]);
      b.line(30, 4, 26, 13, WD[5]); b.ellipse(30, 4, 2.5, 2, H2('#c8403a'));
    }],
    megaphone: [36, 34, (b) => {
      box(b, 6, 20, 24, 8, 4, WD);
      b.poly([[8, 14], [20, 10], [32, 3], [32, 22], [20, 16]], (x, y) => rampPick(R5('#efe7d6'), clamp(0.85 - (y - 3) / 19 * 0.5), x, y));
      b.line(20, 10, 20, 16, H2('#c03a3a')); b.ellipse(32, 12, 2, 9, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.6 ? H2('#3a3448') : H2('#d8d0c0')); b.rect(12, 16, 3, 4, INK);
    }],
    carvedlog: [56, 40, (b) => {
      for (let x = 6; x < 50; x++) for (let y = 14; y < 32; y++) b.set(x, y, rampPick(WD, clamp(0.82 - (y - 14) / 18 * 0.55 + (hash2(x >> 2, y, 4) - 0.5) * 0.1), x, y));
      for (const ex of [6, 49]) b.ellipse(ex, 23, 4, 9, (x, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 4) & 1) ? H2('#c89a6a') : H2('#a8784a'));
      ['73', '82', '88', '96'].forEach((t, k) => { b.vline(12 + k * 9, 16, 28, WD[1]); PX.text3(b, t, 14 + k * 9, 20, WD[1]); });
      for (const x of [14, 40]) { b.line(x, 32, x - 4, 37, WD[2]); b.line(x, 32, x + 4, 37, WD[2]); }
    }],
    bongos: [30, 26, (b) => {
      cyl(b, 10, 8, 20, 7, R5('#a8703a'), 2.5); cyl(b, 21, 10, 20, 5.5, R5('#a8703a'), 2); b.rect(14, 13, 4, 3, WD[2]);
      b.ellipse(10, 8, 7, 2.5, H2('#d8c8a0')); b.ellipse(21, 10, 5.5, 2, H2('#d8c8a0'));
      for (let k = 0; k < 24; k++) b.set(3 + hash2(k, 1, 9) * 24, 6 + hash2(k, 2, 9) * 16, PX.rgb(205, 196, 186, 200));
    }],
    scissormic: [30, 52, (b) => {
      b.vline(15, 16, 48, MT[5]); b.vline(14, 16, 48, MT[3]); b.ellipse(15, 49, 8, 2, MT[2]);
      b.ellipse(15, 10, 4, 5, (x, y, dx, dy) => ((x + y) & 1) ? MT[6] : MT[4]); b.rect(13, 14, 5, 3, MT[3]);
      b.line(4, 26, 24, 19, MT[7]); b.line(4, 19, 24, 26, MT[6]); b.ellipse(3, 18, 3, 2, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.5 ? H2('#c03a3a') : 0); b.ellipse(3, 27, 3, 2, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.5 ? H2('#c03a3a') : 0); b.set(14, 22, INK);
      for (let k = 0; k < 10; k++) b.set(20 + hash2(k, 1, 3) * 9, 28 + hash2(k, 2, 3) * 16, H2(['#ff4fa0', '#52f2ff', '#ffd84f'][k % 3]));
    }],
    lowdoor: [40, 40, (b, g) => {
      box(b, 2, 10, 36, 24, 4, R5('#5a5a66'));
      b.rect(10, 22, 20, 16, H2('#1a1622')); b.rect(11, 23, 18, 15, R5('#3a2a3a')[2]); b.set(26, 30, H2('#d8b048'));
      b.rect(8, 15, 24, 6, H2('#1a1426')); PX.text3(b, 'FWD', 14, 16, N.pink); PX.text3(g, 'FWD', 14, 16, N.pink);
      b.set(5, 17, N.red); g.rect(4, 16, 3, 3, N.red);
    }],
    crackedspk: [30, 48, (b) => {
      box(b, 2, 4, 26, 38, 4, R5('#2a2834'));
      b.ellipse(15, 28, 10, 10, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.25 ? MT[4] : (Math.round(d * 5) & 1 ? H2('#22202a') : H2('#2e2c38')); });
      b.ellipse(15, 13, 4, 4, MT[3]);
      b.line(6, 8, 14, 20, H2('#8a8090')); b.line(14, 20, 10, 32, H2('#8a8090')); b.line(14, 20, 24, 26, H2('#8a8090')); b.line(10, 32, 12, 40, H2('#8a8090'));
      for (let k = 0; k < 6; k++) b.set(16 + hash2(k, 1, 5) * 6, 26 + hash2(k, 2, 5) * 6, INK);
    }],
    hoodie: [30, 34, (b) => {
      box(b, 2, 20, 26, 8, 4, SW);
      const G = R5('#5a5a66'); blob(b, 15, 16, 12, 6, G); PX.shadeBlob(b, 8, 12, 6, 5, G); b.ellipse(8, 12, 3, 3, G[0]);
      b.line(12, 14, 13, 22, H2('#efe7d6')); b.line(14, 14, 16, 21, H2('#efe7d6')); b.hline(10, 22, 19, G[1]);
    }],
    sparklebass: [24, 60, (b, g) => {
      b.line(12, 46, 5, 58, MT[3]); b.line(12, 46, 19, 58, MT[3]);
      b.rect(11, 2, 3, 32, WD[5]); b.rect(10, 0, 5, 4, WD[3]); for (const y of [1, 3]) { b.set(9, y, MT[6]); b.set(15, y, MT[6]); }
      const sp = (x, y, dx, dy) => hash2(x, y, 7) < 0.18 ? H2('#ffffff') : rampPick(R5('#c84fd0'), clamp(0.72 - dx * 0.25 - dy * 0.25), x, y);
      b.ellipse(7, 33, 3, 5, sp); b.ellipse(17, 34, 3, 4, sp); b.ellipse(12, 42, 8, 9, sp);
      b.vline(12, 4, 47, H2('#e8e8e8')); b.rect(9, 40, 7, 2, INK); b.rect(9, 45, 7, 1, MT[6]);
      for (let k = 0; k < 6; k++) g.set(6 + hash2(k, 3, 1) * 12, 34 + hash2(k, 4, 1) * 14, H2('#ffe0ff'));
    }],
    cymbal: [32, 52, (b, g) => {
      b.vline(16, 12, 47, MT[5]); b.line(16, 40, 8, 50, MT[3]); b.line(16, 40, 24, 50, MT[3]);
      b.ellipse(16, 12, 14, 3.5, (x, y, dx, dy) => (Math.round(Math.hypot(dx, dy) * 6) & 1) ? H2('#e6b830') : H2('#c89a30'));
      b.ellipse(16, 11, 3, 1.5, H2('#f0d060')); b.set(9, 11, H2('#ffffff')); g.set(9, 11, H2('#fff0a0'));
    }],
    modular: [52, 48, (b, g) => {
      box(b, 2, 4, 48, 36, 6, R5('#4a3026'));
      for (let r = 0; r < 3; r++) { b.rect(4, 11 + r * 11, 44, 10, H2('#2a2630')); for (let k = 0; k < 10; k++) { const x = 6 + k * 4.3, y = 13 + r * 11; b.set(x, y, MT[6]); b.ellipse(x, y + 5, 1.2, 1.2, (k + r) % 3 ? MT[5] : H2('#efe7d6')); if ((k + r) % 4 === 0) { b.set(x + 1, y + 2, N.red); g.set(x + 1, y + 2, N.red); } } }
      const cols = ['#e25a5a', '#ffd84f', '#52f2ff', '#7cc46a', '#ff8f3a', '#a66bff'];
      for (let k = 0; k < 9; k++) { const x1 = 6 + hash2(k, 1, 4) * 40, x2 = 6 + hash2(k, 2, 4) * 40, y1 = 14 + (k % 3) * 11, y2 = 14 + ((k + 1) % 3) * 11; const c = H2(cols[k % 6]); for (let t = 0; t <= 1; t += 0.03) b.set(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 6, c); }
    }],
    giantdisc: [48, 52, (b) => {
      b.line(10, 38, 6, 50, WD[3]); b.line(38, 38, 42, 50, WD[3]); b.rect(10, 40, 28, 3, WD[4]);
      b.ellipse(24, 22, 21, 21, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.06 ? INK : d < 0.32 ? H2('#ff4fa0') : (Math.round(d * 14) & 1 ? H2('#191621') : H2('#2a2630')); });
      for (let a = -2.6; a < -1.4; a += 0.05) b.set(24 + Math.cos(a) * 17, 22 + Math.sin(a) * 17, H2('#6a6878'));
      PX.text3(b, '12', 20, 19, H2('#f3ead6'));
    }],
    brokencrate: [40, 34, (b) => {
      box(b, 4, 12, 32, 12, 8, WD);
      for (const [x, y] of [[14, 20], [15, 21], [15, 22], [16, 23], [16, 24]]) b.set(x, y, 0);
      for (const p of [[[8, 8], [14, 4], [16, 12]], [[18, 6], [26, 2], [24, 12]], [[28, 9], [34, 6], [32, 13]], [[4, 30], [10, 28], [8, 33]], [[30, 30], [37, 29], [34, 33]]]) b.poly(p, H2('#191621'));
      b.poly([[20, 7], [23, 6], [22, 9]], H2('#e25a5a'));
    }],
    velvetrope: [52, 40, (b) => {
      const G = R5('#d8b048');
      for (let x = 8; x < 45; x++) { const y = Math.round(12 + Math.sin((x - 8) / 37 * Math.PI) * 10); for (let j = 0; j < 3; j++) b.set(x, y + j, rampPick(R5('#a81a3a'), clamp(0.75 - j * 0.2), x, y + j)); }
      for (const x of [6, 46]) { b.rect(x - 2, 8, 4, 26, G[3]); b.vline(x - 2, 8, 33, G[5]); b.ellipse(x, 7, 3, 3, G[4]); b.ellipse(x, 35, 6, 2, G[2]); }
    }],
    vcr: [40, 26, (b, g) => {
      box(b, 2, 8, 36, 10, 6, R5('#2a2830'));
      b.rect(6, 15, 16, 2, INK); b.rect(8, 9, 14, 5, H2('#1a1622')); b.rect(10, 10, 8, 2, H2('#efe7d6'));
      b.rect(26, 15, 10, 5, H2('#0a1a10')); PX.text3(b, '12', 28, 15, N.green); PX.text3(g, '12', 28, 15, N.green);
      for (let k = 0; k < 4; k++) b.rect(6 + k * 4, 19, 3, 2, MT[5]);
    }],
    snare: [30, 36, (b) => {
      b.line(15, 24, 8, 34, MT[4]); b.line(15, 24, 22, 34, MT[4]); b.vline(15, 22, 34, MT[5]);
      cyl(b, 15, 10, 20, 12, MT.slice(2), 4); b.ellipse(15, 10, 12, 4, H2('#efe7d6'));
      for (let k = 0; k < 6; k++) b.rect(4 + k * 4, 13, 1, 6, MT[7]);
      b.line(6, 6, 20, 9, H2('#e8c890')); b.line(10, 4, 24, 8, H2('#e8c890'));
    }],
    jacket: [32, 54, (b) => {
      rack(b, 32, 6, 50); garment(b, 16, 10, R5('#efe7d6'), true, 26);
      const G = R5('#d8b048'); b.ellipse(16, 23, 3, 2, G[4]); for (let t = 0; t < 1; t += 0.08) b.set(19 + Math.sin(t * 3) * 3, 22 - t * 7, G[3]); b.set(12, 21, G[4]); b.set(11, 20, G[4]); b.set(20, 21, G[4]);
      b.vline(16, 12, 35, H2('#bdb3a0'));
    }],
    projector: [40, 44, (b, g) => {
      b.line(18, 34, 10, 42, MT[3]); b.line(18, 34, 26, 42, MT[3]); b.vline(18, 34, 42, MT[4]);
      box(b, 8, 20, 22, 10, 6, R5('#3a3a44'));
      b.ellipse(12, 12, 7, 7, reelFn); b.ellipse(26, 13, 6, 6, reelFn); b.line(12, 12, 26, 13, H2('#5a3a2a'));
      b.rect(30, 26, 6, 5, MT[5]); b.ellipse(36, 28, 2, 3, H2('#e8f4ff')); g.ellipse(36, 28, 3, 4, H2('#fff2c8'));
    }],
    spiral: [44, 72, (b) => {
      const steps = []; for (let k = 0; k < 15; k++) { const a = k * 0.82; steps.push([a, 66 - k * 4.1]); }
      const draw = front => steps.forEach(([a, y]) => { if ((Math.sin(a) > 0) !== front) return; const x = 22 + Math.cos(a) * 14, yy = y + Math.sin(a) * 3; b.line(22, y, x, yy, front ? MT[6] : MT[3]); b.line(22, y + 1, x, yy + 1, MT[2]); b.set(x, yy - 6, MT[5]); b.vline(x, yy - 6, yy, MT[4]); });
      draw(false); b.vline(22, 4, 68, MT[5]); b.vline(21, 4, 68, MT[3]); draw(true);
      b.ellipse(22, 6, 10, 3, MT[4]); b.ellipse(22, 69, 12, 2.5, SW[3]);
    }],
    crystalmetro: [26, 52, (b, g) => {
      b.poly([[3, 48], [23, 48], [15, 4], [11, 4]], (x, y) => PX.mix(H2('#d8f0fb'), H2('#6aa0d0'), clamp((x - 3) / 20 * 0.6 + (y - 4) / 44 * 0.15)));
      b.line(13, 4, 9, 48, H2('#f0fcff')); b.line(13, 4, 18, 48, H2('#a0c8e8'));
      b.line(13, 40, 17, 10, H2('#ffffff')); b.rect(15, 18, 4, 3, H2('#d8b048'));
      b.rect(2, 47, 22, 3, MT[4]); for (const [x, y] of [[10, 14], [16, 30], [8, 40]]) g.set(x, y, H2('#e8f8ff'));
    }],
    tapestry: [48, 58, (b, g) => {
      b.rect(3, 4, 3, 52, WD[3]); b.rect(42, 4, 3, 52, WD[3]); b.rect(2, 3, 44, 3, WD[4]);
      const cols = [N.pink, N.green, N.yellow, N.violet, N.cyan];
      for (let y = 6; y < 46; y++) for (let x = 7; x < 41; x++) { const d = Math.hypot(x - 24, (y - 26) * 1.2); const c = cols[(Math.floor(d / 3 + Math.sin(Math.atan2(y - 26, x - 24) * 6) * 1.2) % 5 + 5) % 5]; b.set(x, y, PX.mix(c, H2('#1a1030'), 0.35)); if (hash2(x >> 1, y >> 1, 2) < 0.3) g.set(x, y, c); }
      for (let x = 7; x < 41; x += 2) b.vline(x, 46, 49, H2('#c8a0e0'));
    }],
    glassorgan: [52, 56, (b, g) => {
      for (let k = 0; k < 10; k++) { const x = 6 + k * 4, h = 12 + Math.round(Math.sin(k / 9 * Math.PI) * 16) + k; b.rect(x, 36 - h, 3, h, H2('#bfe4f4')); b.vline(x, 36 - h, 35, H2('#f0fcff')); b.vline(x + 2, 36 - h, 35, H2('#7ab0d0')); b.rect(x, 36 - h - 1, 3, 1, MT[6]); if (k % 3 === 0) g.set(x + 1, 36 - h + 3, H2('#c8f0ff')); }
      box(b, 4, 36, 44, 10, 8, WD);
      for (let x = 7; x < 45; x += 2) b.vline(x, 38, 42, x % 4 ? H2('#efe7d6') : INK);
    }],
    harp: [40, 60, (b, g) => {
      const K = R5('#3a3448');
      b.rect(5, 6, 4, 46, K[3]); b.vline(5, 6, 51, K[5]);
      for (let x = 5; x < 35; x++) { const y = Math.round(6 - Math.sin((x - 5) / 30 * Math.PI) * 4); b.rect(x, y, 1, 3, K[4]); }
      for (let t = 0; t <= 1; t += 0.01) { const x = 34 - t * 24, y = 8 + t * 44; b.rect(x, y, 3, 2, K[2]); }
      const cols = [N.cyan, N.pink, N.violet];
      for (let k = 0; k < 8; k++) { const x = 11 + k * 3; const yTop = Math.round(6 - Math.sin((x - 5) / 30 * Math.PI) * 4) + 3; const yBot = Math.round(8 + (34 - x) / 24 * 44); b.vline(x, yTop, yBot, cols[k % 3]); g.vline(x, yTop, yBot, cols[k % 3]); }
      b.rect(3, 52, 32, 4, K[2]); b.hline(3, 34, 52, K[4]);
    }],
    tribune: [64, 42, (b, g) => {
      const cols = ['#c03a3a', '#4f7fe0', '#ffd84f', '#7a5ad8'];
      for (let r = 0; r < 4; r++) { box(b, 4, 6 + r * 7, 56, 4, 3, MT.slice(1, 7)); b.hline(4, 59, 7 + r * 7, H2(cols[r])); }
      for (const x of [6, 32, 58]) b.vline(x, 37, 40, MT[2]);
      for (const x of [1, 62]) { b.vline(x, 0, 40, MT[4]); b.rect(x - 1, 0, 3, 3, H2('#fff2c8')); g.rect(x - 2, 0, 5, 4, H2('#fff2c8')); }
    }],
    wheel: [28, 32, (b) => {
      box(b, 6, 20, 16, 8, 3, SW);
      b.ellipse(14, 12, 11, 6, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.72 ? R5('#2a2630')[d > 0.9 ? 1 : 3] : d < 0.25 ? MT[6] : 0; });
      b.line(14, 12, 4, 12, MT[4]); b.line(14, 12, 24, 12, MT[4]); b.line(14, 12, 14, 18, MT[4]); b.set(14, 12, H2('#c03a3a'));
    }],
    badsign: [44, 58, (b) => {
      for (const x of [8, 34]) { b.rect(x, 26, 3, 30, WD[3]); b.vline(x, 26, 55, WD[5]); }
      b.rect(2, 4, 40, 24, WD[2]); b.rect(3, 5, 38, 22, H2('#efe7d6'));
      PX.text3(b, 'ELEKTRO', 7, 8, INK); b.line(5, 10, 38, 11, H2('#c03a3a')); b.line(5, 11, 38, 12, H2('#c03a3a'));
      PX.text3(b, 'ELECTRO', 7, 17, H2('#2f4f9f')); b.set(36, 19, H2('#c03a3a'));
    }],
    cardboard: [48, 26, (b) => {
      for (let k = 0; k < 4; k++) box(b, 4 + k * 2 - (k & 1) * 3, 16 - k * 3, 36, 2, 6, R5(k % 2 ? '#c8965a' : '#b8885a'));
      PX.text3(b, 'UP', 30, 15, H2('#7a3a2a')); b.line(10, 8, 18, 6, H2('#7a5a3a'));
    }],
    tinrobot: [32, 56, (b, g) => {
      b.rect(10, 40, 5, 12, MT[4]); b.rect(18, 40, 5, 12, MT[3]); b.rect(8, 51, 8, 3, MT[2]); b.rect(17, 51, 8, 3, MT[2]);
      box(b, 7, 22, 18, 16, 3, MT.slice(2)); for (const [x, y] of [[9, 27], [22, 27], [9, 36], [22, 36]]) b.set(x, y, MT[7]);
      for (let k = 0; k < 3; k++) { const c = [N.red, N.yellow, N.green][k]; b.rect(11 + k * 4, 30, 2, 2, c); g.rect(11 + k * 4, 30, 2, 2, c); }
      box(b, 9, 8, 14, 10, 3, MT.slice(2)); b.rect(11, 13, 3, 2, N.cyan); b.rect(18, 13, 3, 2, N.cyan); g.rect(11, 13, 10, 2, N.cyan); for (let x = 12; x < 20; x += 2) b.vline(x, 17, 19, MT[2]);
      b.vline(16, 2, 8, MT[5]); b.set(16, 1, N.red); g.set(16, 1, N.red);
      b.line(7, 25, 2, 17, MT[5]); b.rect(1, 15, 3, 3, MT[4]); b.line(25, 25, 30, 34, MT[5]); b.rect(28, 34, 3, 3, MT[4]);
    }],
    factorymodel: [48, 40, (b) => {
      box(b, 2, 24, 44, 6, 8, WD);
      box(b, 8, 18, 26, 6, 4, BR); for (let k = 0; k < 4; k++) b.poly([[8 + k * 6.5, 18], [14 + k * 6.5, 18], [14 + k * 6.5, 13]], k & 1 ? MT[5] : MT[4]);
      b.rect(36, 6, 3, 18, BR[2]); b.rect(30, 9, 3, 12, BR[2]); for (const [x, y] of [[37, 3], [38, 1], [31, 6]]) b.set(x, y, PX.rgb(200, 200, 210, 170));
      for (let k = 0; k < 4; k++) b.set(10 + k * 6, 22, H2('#ffcf7a'));
      PX.text3(b, 'DETROIT', 6, 34, WD[6]);
    }],
    diving: [32, 40, (b) => {
      box(b, 4, 26, 24, 8, 4, WD);
      const BZ = R5('#b8803a'); PX.shadeBlob(b, 16, 15, 11, 11, BZ, { bias: 0.05 });
      b.ellipse(16, 15, 5, 5, (x, y, dx, dy) => Math.hypot(dx, dy) > 0.7 ? R5('#d8b048')[4] : H2('#2a4a5a')); b.set(14, 13, H2('#9ad0e0'));
      for (const x of [7, 25]) b.ellipse(x, 15, 2, 3, (xx, yy, dx, dy) => Math.hypot(dx, dy) > 0.6 ? BZ[5] : H2('#2a4a5a'));
      b.rect(6, 24, 20, 3, BZ[2]); for (let k = 0; k < 10; k++) b.set(7 + hash2(k, 1, 2) * 18, 6 + hash2(k, 2, 2) * 16, RU[3]);
    }],
    belljar: [24, 40, (b) => {
      box(b, 3, 30, 18, 6, 3, WD);
      b.rect(10, 22, 4, 5, INK); b.set(11, 23, MT[6]); for (const dx of [10, 12, 13]) b.vline(dx, 27, 29, MT[6]);
      for (let y = 4; y < 30; y++) { const hw = y < 10 ? Math.sqrt(Math.max(0, 36 - (10 - y) ** 2)) * 1.33 : 8; for (let x = Math.round(12 - hw); x <= Math.round(12 + hw); x++) { const edge = x <= Math.round(12 - hw) + 0 || x >= Math.round(12 + hw); if (edge || y === 4) b.set(x, y, H2('#d8f0f8')); else if (!b.get(x, y)) b.set(x, y, PX.rgb(200, 230, 240, 70)); } }
      b.vline(6, 10, 27, H2('#ffffff')); b.ellipse(12, 3, 2, 1.5, H2('#d8f0f8'));
    }]
  };
  ART.ecObj = function (kind, col = '#c03a3a', txt = '') {
    return PX.cached('ecObj:' + kind + col + txt, () => {
      const d = OBJ[kind] || OBJ.parcel; const [W, H, draw] = d;
      const b = PX.buf(W, H), g = PX.buf(W, H);
      draw(b, g, R5(col), txt, W, H);
      return fin(b, g, Math.round(W / 2), H - 2);
    });
  };
  ART.ecObjKinds = Object.keys(OBJ);
})();
