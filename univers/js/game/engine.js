/* Moteur : boucle, caméra, rendu pixel net à échelle entière, lumière jour/nuit, particules,
   joueur, interactions. Le rendu se fait dans une petite toile « native » agrandie sans lissage. */
(function () {
  'use strict';
  const { T, CH } = TER;
  const G = window.GAME = {
    R: null, t: 0, hour: 17.4, scale: 3, zoom: 0, cam: { x: 0, y: 0 }, chunks: new Map(), parts: [], paused: false,
    player: null, near: null, keys: new Set(), path: null, joy: null, lastZone: null, fps: 60, dayLen: 960
  };
  const Q = new URLSearchParams(location.search);
  G.Q = Q;

  /* ---------- toiles ---------- */
  let cv, ctx, scene, sctx, lightCv, lctx, glowCv, gctx, vign;
  G.init = function (canvas) {
    cv = canvas; ctx = cv.getContext('2d', { alpha: false });
    scene = cv; sctx = ctx;
    lightCv = document.createElement('canvas'); lctx = lightCv.getContext('2d');
    glowCv = document.createElement('canvas'); gctx = glowCv.getContext('2d');
    G.resize();
    window.addEventListener('resize', G.resize);
    if (Q.get('hour')) G.hour = +Q.get('hour');
  };
  G.resize = function () {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const cw = window.innerWidth, chh = window.innerHeight;
    const devW = Math.round(cw * dpr), devH = Math.round(chh * dpr);
    // échelle entière en pixels de l'appareil : ~ 11 à 13 tuiles sur la petite largeur en portrait, ~ 18 à 22 en paysage
    const target = cw < chh ? 380 : 600;
    const base = Math.max(1, Math.round(devW / target));
    G.baseScale = base;
    G.scale = Math.max(1, base + G.zoom);
    G.vw = Math.ceil(devW / G.scale); G.vh = Math.ceil(devH / G.scale);
    // la toile est à la résolution du jeu ; le navigateur l'agrandit sans lissage (bien moins coûteux)
    cv.width = G.vw; cv.height = G.vh;
    cv.style.width = (G.vw * G.scale / dpr) + 'px'; cv.style.height = (G.vh * G.scale / dpr) + 'px';
    G.dpr = dpr;
    const crt = document.getElementById('crt'); if (crt) crt.style.backgroundSize = `100% ${G.scale / dpr}px`;
    lightCv.width = Math.ceil(G.vw / 2); lightCv.height = Math.ceil(G.vh / 2);
    glowCv.width = lightCv.width; glowCv.height = lightCv.height;
    vign = null;
    ctx.imageSmoothingEnabled = false;
  };
  G.setZoom = function (z) {
    const nz = Math.max(-Math.max(0, G.baseScale - 1), Math.min(3, z));
    if (nz === G.zoom) return false;
    G.zoom = nz; G.resize(); return true;
  };

  /* ---------- région ---------- */
  G.load = function (R, at) {
    G.R = R; G.chunks.clear(); jobs.clear(); G.parts = [];
    const sp = at || R.spawn;
    const look = SAVE.data.look;
    G.player = { x: sp.x, y: sp.y, dir: 'down', moving: false, f: 0, ft: 0, look, spr: ART.character(look), h: WORLD.heightAt(R, sp.x, sp.y) };
    G.cam.x = G.player.x - G.vw / 2; G.cam.y = G.player.y - G.vh / 2; clampCam();
    NPC.init(R);
    G.waterTiles = [];
    for (let y = 0; y < R.H; y++) for (let x = 0; x < R.W; x++) if (R.mat[y * R.W + x] === TER.M.WATER) G.waterTiles.push([x, y]);
    // morceaux visibles tout de suite, le reste au fil de l'eau
    ensureChunks(true);
    G.lastZone = null;
  };
  function clampCam() {
    const R = G.R; const mw = R.W * T, mh = R.H * T;
    G.cam.x = mw < G.vw ? (mw - G.vw) / 2 : Math.max(0, Math.min(mw - G.vw, G.cam.x));
    G.cam.y = mh < G.vh ? (mh - G.vh) / 2 : Math.max(0, Math.min(mh - G.vh, G.cam.y));
  }
  /* morceaux de sol : rendus par petites étapes, les visibles d'abord ; au chargement, l'écran est prêt d'emblée */
  const jobs = new Map();
  function chunk(cx, cy) { return G.chunks.get(cx + ',' + cy) || null; }
  function want(cx, cy) {
    const k = cx + ',' + cy; if (G.chunks.has(k) || jobs.has(k)) return;
    const R = G.R; if (cx < 0 || cy < 0 || cx * CH >= R.W * T || cy * CH >= R.H * T) return;
    jobs.set(k, { cx, cy, job: TER.chunkJob(R, cx, cy) });
  }
  function visibleRange(m) { return [Math.floor((G.cam.x - m) / CH), Math.floor((G.cam.y - m) / CH), Math.floor((G.cam.x + G.vw + m) / CH), Math.floor((G.cam.y + G.vh + m) / CH)]; }
  function ensureChunks(sync) {
    const [x0, y0, x1, y1] = visibleRange(0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) want(x, y);
    if (sync) { for (const [k, j] of jobs) { j.job.step(1e9); G.chunks.set(k, j.job.canvas); } jobs.clear(); }
  }
  function prefetch(budget) {
    // anneau autour de l'écran, puis le reste de la carte quand on a le temps
    const [x0, y0, x1, y1] = visibleRange(CH);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) want(x, y);
    if (!jobs.size) return;
    const cx = G.cam.x + G.vw / 2, cy = G.cam.y + G.vh / 2;
    let best = null, bd = 1e18;
    for (const [k, j] of jobs) { const d = Math.hypot((j.cx + 0.5) * CH - cx, (j.cy + 0.5) * CH - cy); if (d < bd) { bd = d; best = k; } }
    const j = jobs.get(best);
    if (j.job.step(budget)) { G.chunks.set(best, j.job.canvas); jobs.delete(best); }
  }

  /* ---------- heure et lumière ---------- */
  const AMB = [
    [0, '#5a5ea8'], [4.5, '#5a5ea8'], [6, '#a08cb8'], [7.5, '#ffe2c4'], [9, '#ffffff'], [15.5, '#ffffff'], [17.5, '#ffd8ae'],
    [19, '#eaa08e'], [20, '#9a7cb0'], [21, '#6264ac'], [24, '#5a5ea8']
  ].map(([h, c]) => [h, PX.hex(c)]);
  function ambientAt(h) {
    for (let i = 0; i < AMB.length - 1; i++) if (h >= AMB[i][0] && h <= AMB[i + 1][0]) return PX.mix(AMB[i][1], AMB[i + 1][1], (h - AMB[i][0]) / (AMB[i + 1][0] - AMB[i][0]));
    return AMB[0][1];
  }
  G.night = function () { const h = G.hour; if (h >= 21 || h < 5) return 1; if (h >= 18.5) return (h - 18.5) / 2.5; if (h < 7) return 1 - (h - 5) / 2; return 0; };
  const lightSprites = new Map();
  function lightSprite(col) {
    let s = lightSprites.get(col); if (s) return s;
    // halo en paliers tramés : plus « pixel » qu'un dégradé lisse
    const n = 64, b = PX.buf(n, n), c = PX.hex(col);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const d = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2); if (d >= 1) continue;
      let a = Math.pow(1 - d, 1.15);
      const steps = 5; a = Math.floor(a * steps + PX.bayer(x, y) * 0.9) / steps;
      if (a <= 0) continue;
      b.d[y * n + x] = ((Math.round(a * 255) << 24) | (c & 0xffffff)) >>> 0;
    }
    s = b.canvas(); lightSprites.set(col, s); return s;
  }

  /* ---------- joueur ---------- */
  function movePlayer(dt) {
    const P = G.player, R = G.R;
    let vx = 0, vy = 0;
    const k = G.keys;
    if (k.has('ArrowLeft') || k.has('a') || k.has('q')) vx -= 1;
    if (k.has('ArrowRight') || k.has('d')) vx += 1;
    if (k.has('ArrowUp') || k.has('w') || k.has('z')) vy -= 1;
    if (k.has('ArrowDown') || k.has('s')) vy += 1;
    if (G.joy && G.joy.active) { vx = G.joy.dx; vy = G.joy.dy; }
    if (vx || vy) G.path = null;
    if (!vx && !vy && G.path && G.path.length) {
      const wp = G.path[0];
      const dx = wp.x - P.x, dy = wp.y - P.y, d = Math.hypot(dx, dy);
      if (d < 3) { G.path.shift(); if (!G.path.length) { G.path = null; if (G.pendingItem) { const it = G.pendingItem; G.pendingItem = null; if (dist(it) < 60) G.interact(it); } } }
      else { vx = dx / d; vy = dy / d; }
    }
    const run = k.has('Shift') || (G.joy && G.joy.mag > 0.92) || (G.path && G.path.length > 6);
    const sp = (run ? 132 : 82) * dt;
    const m = Math.hypot(vx, vy);
    P.moving = m > 0.12;
    if (P.moving) {
      const nx = vx / Math.max(1, m), ny = vy / Math.max(1, m);
      if (Math.abs(nx) > Math.abs(ny) * 1.1) P.dir = nx > 0 ? 'right' : 'left'; else P.dir = ny > 0 ? 'down' : 'up';
      const h0 = WORLD.onStairs(R, P.x, P.y) ? null : WORLD.heightAt(R, P.x, P.y);
      const tx = P.x + nx * sp, ty = P.y + ny * sp;
      let moved = false;
      if (WORLD.free(R, tx, P.y, h0)) { P.x = tx; moved = true; }
      else if (Math.abs(nx) > 0.3) { // glisser le long des obstacles
        for (const s of [3, -3]) if (WORLD.free(R, tx, P.y + s, h0) && WORLD.free(R, P.x, P.y + s, h0)) { P.y += s * 0.5; break; }
      }
      if (WORLD.free(R, P.x, ty, h0)) { P.y = ty; moved = true; }
      else if (Math.abs(ny) > 0.3) {
        for (const s of [3, -3]) if (WORLD.free(R, P.x + s, ty, h0) && WORLD.free(R, P.x + s, P.y, h0)) { P.x += s * 0.5; break; }
      }
      if (!moved && G.path) { G.path = null; }
      P.ft += dt * (run ? 13 : 9); P.f = Math.floor(P.ft) % 4;
      if (run && Math.random() < dt * 14) G.emit({ kind: 'dust', x: P.x + (Math.random() - 0.5) * 8, y: P.y - 1, vx: -nx * 10, vy: -6, life: 0.45, max: 0.45 });
      if (Math.floor(P.ft) !== P.lastStep && P.f % 2 === 1) { P.lastStep = Math.floor(P.ft); AUDIO.step && AUDIO.step(TER.matAt(R, P.x, P.y)); }
    } else { P.f = 0; P.ft = 0; }
  }
  function dist(it) { return Math.hypot(it.x - G.player.x, (it.y - G.player.y) * 1.3); }
  G.interact = function (it) {
    if (!it) return;
    const P = G.player;
    const dx = it.x - P.x, dy = it.y - P.y;
    if (Math.abs(dx) > Math.abs(dy)) P.dir = dx > 0 ? 'right' : 'left'; else P.dir = dy > 0 ? 'down' : 'up';
    if (it.npc) it.npc.face = P;
    UI.openItem(it);
  };
  G.walkTo = function (x, y, item) {
    const p = WORLD.path(G.R, G.player.x, G.player.y, x, y);
    if (p && p.length) { p[p.length - 1] = item ? p[p.length - 1] : { x, y }; G.path = p.slice(1).length ? p.slice(1) : [{ x, y }]; G.pendingItem = item || null; }
    else if (item && dist(item) < 60) G.interact(item);
  };

  /* ---------- particules ---------- */
  G.emit = function (p) { if (G.parts.length < 400) G.parts.push(p); };
  function updParts(dt) {
    const out = [];
    for (const p of G.parts) {
      p.life -= dt; if (p.life <= 0) continue;
      p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
      if (p.kind === 'note') p.x += Math.sin((p.life + p.seed) * 5) * 8 * dt;
      if (p.kind === 'leaf') { p.x += Math.sin(p.life * 3 + p.seed) * 14 * dt; }
      if (p.kind === 'smoke') { p.vx = (p.vx || 0) + 3 * dt; p.size = (p.size || 2) + dt * 2; }
      if (p.kind === 'fly') { p.vx += (Math.random() - 0.5) * 40 * dt; p.vy += (Math.random() - 0.5) * 40 * dt; p.vx *= 0.98; p.vy *= 0.98; }
      out.push(p);
    }
    G.parts = out;
  }
  function noteSprite(c) {
    return PX.cached('note:' + c, () => { const b = PX.buf(7, 9); const col = PX.hex(c); b.rect(4, 0, 1, 7, col); b.set(5, 1, col); b.set(6, 2, col); b.ellipse(2.5, 7, 2.4, 1.7, col); b.outline(PX.hex('#120f17')); return b.canvas(); });
  }
  function emitters(dt) {
    const R = G.R, nf = G.night();
    for (const e of R.emitters) {
      if (Math.abs(e.x - G.player.x) > G.vw || Math.abs(e.y - G.player.y) > G.vh) continue;
      e.acc = (e.acc || 0) + dt * (e.rate || 1);
      while (e.acc > 1) {
        e.acc -= 1;
        if (e.kind === 'note') G.emit({ kind: 'note', x: e.x + (Math.random() - 0.5) * (e.spread || 10), y: e.y, vy: -14 - Math.random() * 8, life: 2.2, max: 2.2, seed: Math.random() * 9, spr: noteSprite(['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff'][(Math.random() * 4) | 0]) });
        if (e.kind === 'smoke') G.emit({ kind: 'smoke', x: e.x + Math.random() * 4, y: e.y, vy: -10, life: 3, max: 3, col: 'rgba(230,225,220,', size: 2 });
        if (e.kind === 'fire') G.emit({ kind: 'spark', x: e.x + (Math.random() - 0.5) * 8, y: e.y, vy: -22, vx: (Math.random() - 0.5) * 6, life: 1.2, max: 1.2, col: '#ffb45c' });
      }
    }
    // lucioles la nuit, feuilles le jour, papillons
    if (nf > 0.5 && Math.random() < dt * 3) G.emit({ kind: 'fly', x: G.cam.x + Math.random() * G.vw, y: G.cam.y + Math.random() * G.vh, vx: 0, vy: 0, life: 5, max: 5, col: '#e8ff8a', glow: true });
    if (nf < 0.5 && Math.random() < dt * 0.6) G.emit({ kind: 'leaf', x: G.cam.x + Math.random() * G.vw, y: G.cam.y - 10, vy: 16, vx: 8, life: 9, max: 9, seed: Math.random() * 9, col: ['#94be58', '#e3a24a', '#c6db7c'][(Math.random() * 3) | 0] });
    if (nf < 0.4 && Math.random() < dt * 0.25) G.emit({ kind: 'bfly', x: G.cam.x + Math.random() * G.vw, y: G.cam.y + Math.random() * G.vh, vx: 12 * (Math.random() < 0.5 ? -1 : 1), vy: -3, life: 8, max: 8, col: ['#fff6e8', '#ffd84f', '#ff8fb0', '#9fb8ff'][(Math.random() * 4) | 0], seed: Math.random() * 9 });
  }

  /* ---------- rendu ---------- */
  function drawEnt(e, t) {
    const cx = G.cam.x, cy = G.cam.y;
    if (e.type === 'tree') {
      const s = e.spr, x = Math.round(e.x - s.ax - cx), y = Math.round(e.y - s.ay - cy);
      if (x > G.vw || y > G.vh || x + s.w < 0 || y + s.h < 0) return;
      sctx.drawImage(s.trunk, x, y);
      // houppier en trois tranches qui ondulent d'un pixel
      const ch = s.crownH, b1 = Math.round(ch * 0.38), b2 = Math.round(ch * 0.7);
      const w1 = Math.round(Math.sin(t * 1.1 + e.sway) * 1.2), w2 = Math.round(Math.sin(t * 1.1 + e.sway - 0.6) * 0.7);
      sctx.drawImage(s.crown, 0, 0, s.w, b1, x + w1, y, s.w, b1);
      sctx.drawImage(s.crown, 0, b1, s.w, b2 - b1, x + w2, y + b1, s.w, b2 - b1);
      sctx.drawImage(s.crown, 0, b2, s.w, ch - b2, x, y + b2, s.w, ch - b2);
      return;
    }
    if (e.type === 'actor') { NPC.draw(sctx, e, cx, cy, t); return; }
    let img = e.cv;
    if (e.frames) img = e.frames[Math.floor(t * (e.fps || 4)) % e.frames.length];
    if (e.frameFn) img = e.frameFn(t);
    if (!img) return;
    const x = Math.round(e.x - e.ax - cx), y = Math.round(e.y - e.ay - cy);
    if (x > G.vw || y > G.vh || x + img.width < 0 || y + img.height < 0) return;
    sctx.drawImage(img, x, y);
  }
  function drawGlow(e, t, a) {
    let g = e.glow;
    if (e.glows) g = e.glows[Math.floor(t * (e.fps || 4)) % e.glows.length];
    if (!g) return;
    const x = Math.round(e.x - e.ax - G.cam.x), y = Math.round(e.y - e.ay - G.cam.y);
    if (x > G.vw || y > G.vh || x + g.width < 0 || y + g.height < 0) return;
    sctx.globalAlpha = a; sctx.drawImage(g, x, y); sctx.globalAlpha = 1;
  }
  function drawStrings(t, glowPass, nf) {
    for (const s of G.R.strings) {
      const n = Math.ceil(Math.hypot(s.x1 - s.x0, s.y1 - s.y0) / 2);
      for (let i = 0; i <= n; i++) {
        const u = i / n; const x = s.x0 + (s.x1 - s.x0) * u - G.cam.x, y = s.y0 + (s.y1 - s.y0) * u + Math.sin(u * Math.PI) * s.sag - G.cam.y;
        if (x < -4 || y < -4 || x > G.vw + 4 || y > G.vh + 4) continue;
        if (!glowPass) { sctx.fillStyle = '#1a1622'; sctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
        if (s.cable) continue;
        if (s.tape) { if (!glowPass) { sctx.fillStyle = (i >> 1) & 1 ? '#e8402e' : '#f3ead6'; sctx.fillRect(Math.round(x), Math.round(y), 1, 2); } continue; }
        if (s.bibs) { if (!glowPass && i % 6 === 3) { sctx.fillStyle = '#f3ead6'; sctx.fillRect(Math.round(x) - 2, Math.round(y) + 1, 5, 5); sctx.fillStyle = s.cols[(i / 6 | 0) % s.cols.length]; sctx.fillRect(Math.round(x) - 2, Math.round(y) + 1, 5, 1); sctx.fillStyle = '#1a1426'; sctx.fillRect(Math.round(x) - 1, Math.round(y) + 3, 3, 1); } continue; }
        if (i % 4 === 2) {
          const col = s.cols[(i / 4 | 0) % s.cols.length];
          const on = (Math.floor(t * 2) + (i / 4 | 0)) % 5 !== 0;
          if (!glowPass) { sctx.fillStyle = col; sctx.fillRect(Math.round(x), Math.round(y) + 1, 1, 2); }
          else if (on) { sctx.globalAlpha = 0.35 + 0.5 * nf; sctx.fillStyle = col; sctx.fillRect(Math.round(x) - 1, Math.round(y), 3, 4); sctx.globalAlpha = 1; }
        }
      }
    }
  }
  function drawWater(t) {
    const R = G.R;
    sctx.fillStyle = '#d6eee0';
    for (const [tx, ty] of G.waterTiles) {
      const X = tx * T - G.cam.x, Y = ty * T - G.cam.y;
      if (X < -T || Y < -T || X > G.vw || Y > G.vh) continue;
      for (let k = 0; k < 3; k++) {
        const h = PX.hash2(tx * 3 + k, ty, 77), ph = (t * 0.7 + h * 10) % 3;
        if (ph > 1) continue;
        const x = X + Math.floor(PX.hash2(tx, ty * 3 + k, 78) * 26) + 2, y = Y + Math.floor(PX.hash2(tx + k, ty, 79) * 26) + 2;
        if ((R.wdepth[ty * R.W + tx] || 0) < 2) continue;
        const w = ph < 0.5 ? 3 : 2;
        sctx.globalAlpha = 0.75; sctx.fillRect(Math.round(x), Math.round(y), w, 1); sctx.globalAlpha = 1;
      }
    }
  }
  const SPARK = () => ART.sparkle('#fff3b8');
  function drawMarkers(t) {
    const near = G.near;
    const P = G.player;
    for (const it of G.R.items) {
      if (it.hidden) continue;
      const dP = Math.hypot(it.x - P.x, it.y - P.y);
      if (dP > (it.hint && Date.now() - it.hint < 60000 ? 9999 : it.secret ? 70 : 230) && it !== near) continue;
      const x = Math.round(it.x - G.cam.x), y = Math.round(it.y - it.h - G.cam.y - 6 + Math.sin(t * 3 + it.x) * 1.5);
      if (x < -10 || y < -20 || x > G.vw + 10 || y > G.vh + 10) continue;
      const seen = SAVE.seen(it.id);
      if (!seen) { const f = SPARK()[Math.floor(t * 6 + it.x) % 4]; sctx.globalAlpha = Math.min(1, (260 - dP) / 80); sctx.drawImage(f, x - 4, y - 4); sctx.globalAlpha = 1; }
      if (it.hint && Date.now() - it.hint < 60000 && it !== near) { const a = Math.floor(t * 4) % 2; sctx.fillStyle = '#ff4fa0'; sctx.fillRect(x - 2, y - 14 + a, 5, 2); sctx.fillRect(x - 1, y - 12 + a, 3, 2); sctx.fillRect(x, y - 10 + a, 1, 2); }
      if (it === near) {
        const ic = ART.icon(it.kind);
        const lab = labelSprite(it.label || it.title || '');
        const bw = lab.width + ic.width + 8, bx = Math.round(x - bw / 2), by = y - 18;
        sctx.fillStyle = '#120f17'; sctx.fillRect(bx - 1, by - 1, bw + 2, 15);
        sctx.fillStyle = '#fff6e8'; sctx.fillRect(bx, by, bw, 13);
        sctx.fillStyle = '#d8cdb8'; sctx.fillRect(bx, by + 12, bw, 1);
        sctx.drawImage(ic, bx + 2, by + 1); sctx.drawImage(lab, bx + ic.width + 5, by + 3);
        sctx.fillStyle = '#120f17'; sctx.fillRect(x - 1, by + 14, 3, 1); sctx.fillRect(x, by + 15, 1, 1);
      }
    }
  }
  const labelCache = new Map();
  function labelSprite(s) {
    s = s.length > 26 ? s.slice(0, 25) + '.' : s;
    let c = labelCache.get(s); if (c) return c;
    const w = PX.textWidth(s) + 1; const b = PX.buf(Math.max(1, w), 9);
    PX.text(b, s, 0, 1, PX.hex('#1a1426'));
    c = b.canvas(); labelCache.set(s, c); return c;
  }
  G.labelSprite = labelSprite;

  function drawParts(t, glowPass) {
    for (const p of G.parts) {
      const x = Math.round(p.x - G.cam.x), y = Math.round(p.y - G.cam.y);
      if (x < -8 || y < -8 || x > G.vw + 8 || y > G.vh + 8) continue;
      const a = Math.min(1, p.life / p.max * 2.5);
      if (glowPass) {
        if (p.kind === 'fly') { const on = Math.sin(p.life * 4 + p.x) > -0.2; if (on) { sctx.globalAlpha = a * 0.9; sctx.fillStyle = p.col; sctx.fillRect(x - 1, y - 1, 3, 3); sctx.globalAlpha = 1; } }
        if (p.kind === 'spark') { sctx.globalAlpha = a; sctx.fillStyle = p.col; sctx.fillRect(x, y, 1, 1); sctx.globalAlpha = 1; }
        continue;
      }
      sctx.globalAlpha = a;
      if (p.kind === 'note') sctx.drawImage(p.spr, x - 3, y - 4);
      else if (p.kind === 'smoke') { sctx.globalAlpha = a * 0.45; sctx.fillStyle = '#e8e2da'; const s = Math.round(p.size); sctx.fillRect(x - s, y - s, s * 2, s * 2); }
      else if (p.kind === 'leaf') { sctx.fillStyle = p.col; sctx.fillRect(x, y, 2, 1); if (Math.sin(p.life * 6) > 0) sctx.fillRect(x + 1, y + 1, 1, 1); }
      else if (p.kind === 'bfly') { sctx.fillStyle = p.col; const fl = Math.sin(t * 18 + p.seed) > 0; sctx.fillRect(x - (fl ? 2 : 1), y, fl ? 2 : 1, 2); sctx.fillRect(x + 1, y, fl ? 2 : 1, 2); sctx.fillStyle = '#2a1a2a'; sctx.fillRect(x, y, 1, 2); }
      else if (p.kind === 'fly') { sctx.fillStyle = '#c8e060'; sctx.fillRect(x, y, 1, 1); }
      else if (p.kind === 'dust') { sctx.globalAlpha = a * 0.55; sctx.fillStyle = '#e8dcc0'; const r = 1 + Math.round((1 - p.life / p.max) * 2); sctx.fillRect(x - r, y - r, r * 2, r); }
      sctx.globalAlpha = 1;
    }
  }

  function render(t) {
    const R = G.R;
    G.cam.x = Math.round(G.cam.x); G.cam.y = Math.round(G.cam.y);
    // sol
    const x0 = Math.floor(G.cam.x / CH), y0 = Math.floor(G.cam.y / CH), x1 = Math.floor((G.cam.x + G.vw) / CH), y1 = Math.floor((G.cam.y + G.vh) / CH);
    sctx.fillStyle = '#17293a'; sctx.fillRect(0, 0, G.vw, G.vh);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (x < 0 || y < 0 || x * CH >= R.W * T || y * CH >= R.H * T) continue;
      const c = chunk(x, y); if (c) sctx.drawImage(c, x * CH - G.cam.x, y * CH - G.cam.y); else { sctx.fillStyle = '#566c47'; sctx.fillRect(x * CH - G.cam.x, y * CH - G.cam.y, CH, CH); }
    }
    drawWater(t);
    // entités triées par profondeur
    const list = [];
    const mx = G.cam.x - 80, my = G.cam.y - 40, Mx = G.cam.x + G.vw + 80, My = G.cam.y + G.vh + 200;
    for (const e of R.ents) if (e.x > mx - 120 && e.x < Mx + 120 && e.y > my && e.y < My && !e.hidden) list.push(e);
    for (const a of NPC.actors) if (a.x > mx && a.x < Mx && a.y > my && a.y < My) list.push(a);
    list.push(G.playerEnt);
    list.sort((a, b) => (a.y + (a.z || 0)) - (b.y + (b.z || 0)));
    for (const e of list) drawEnt(e, t);
    drawStrings(t, false, 0);
    drawParts(t, false);
    // lumière : ambiance × (halos additionnés)
    const nf = G.night();
    const amb = ambientAt(G.hour);
    if (amb !== 0xffffffff) {
      lctx.globalCompositeOperation = 'source-over';
      lctx.fillStyle = PX.css(amb | 0xff000000); lctx.fillRect(0, 0, lightCv.width, lightCv.height);
      lctx.globalCompositeOperation = 'lighter';
      gctx.clearRect(0, 0, glowCv.width, glowCv.height); gctx.globalCompositeOperation = 'lighter';
      for (const L of R.lights) {
        let i = L.i * (L.night ? nf : 1); if (i < 0.02) continue;
        if (L.flicker) i *= 1 - L.flicker + Math.random() * L.flicker * 2;
        let lx = L.x, ly = L.y; if (L.move) { const p = L.move(G.t); lx = p.x; ly = p.y; }
        const x = (lx - G.cam.x) / 2, y = (ly - G.cam.y) / 2, r = L.r / 2;
        if (x < -r || y < -r || x > lightCv.width + r || y > lightCv.height + r) continue;
        lctx.globalAlpha = Math.min(1, i);
        lctx.drawImage(lightSprite(L.col), x - r, y - r, r * 2, r * 2);
        if (i > 1) { lctx.globalAlpha = Math.min(1, i - 1); lctx.drawImage(lightSprite(L.col), x - r * 0.6, y - r * 0.6, r * 1.2, r * 1.2); }
        if (L.night || L.add) { gctx.globalAlpha = Math.min(1, i * (L.move ? 0.9 : 0.45)); gctx.drawImage(lightSprite(L.col), x - r, y - r, r * 2, r * 2); }
      }
      // le joueur porte une petite lueur la nuit, pour rester lisible
      if (nf > 0.2) { lctx.globalAlpha = 0.25 * nf; const r = 40; lctx.drawImage(lightSprite('#c8c0ff'), (G.player.x - G.cam.x) / 2 - r, (G.player.y - 16 - G.cam.y) / 2 - r, r * 2, r * 2); }
      lctx.globalAlpha = 1;
      sctx.globalCompositeOperation = 'multiply';
      sctx.imageSmoothingEnabled = false;
      sctx.drawImage(lightCv, 0, 0, lightCv.width * 2, lightCv.height * 2);
      if (nf > 0.05) { sctx.globalCompositeOperation = 'lighter'; sctx.globalAlpha = 0.32 * nf; sctx.drawImage(glowCv, 0, 0, glowCv.width * 2, glowCv.height * 2); sctx.globalAlpha = 1; }
      sctx.globalCompositeOperation = 'source-over';
    }
    // émissifs : vitres, néons, écrans, guirlandes, lucioles
    sctx.globalCompositeOperation = 'lighter';
    const ga = 0.18 + 0.82 * nf;
    for (const e of list) if (e.glow || e.glows) drawGlow(e, t, ga);
    drawStrings(t, true, nf);
    drawParts(t, true);
    sctx.globalCompositeOperation = 'source-over';
    drawMarkers(t);
    NPC.drawBubbles(sctx, G.cam.x, G.cam.y, t);
    // vignette
    if (!vign) {
      vign = document.createElement('canvas'); vign.width = G.vw; vign.height = G.vh;
      const v = vign.getContext('2d'); const gr = v.createRadialGradient(G.vw / 2, G.vh / 2, Math.min(G.vw, G.vh) * 0.35, G.vw / 2, G.vh / 2, Math.max(G.vw, G.vh) * 0.75);
      gr.addColorStop(0, 'rgba(20,14,40,0)'); gr.addColorStop(1, 'rgba(20,14,40,0.38)'); v.fillStyle = gr; v.fillRect(0, 0, G.vw, G.vh);
    }
    sctx.drawImage(vign, 0, 0);
    const crt = document.getElementById('crt'); if (crt) crt.style.display = SAVE.data.settings.crt !== false && G.scale >= 2 ? 'block' : 'none';
  }

  /* ---------- boucle ---------- */
  let last = 0, acc = 0, frames = 0, fpsT = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!G.R) return;
    let dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    frames++; fpsT += dt; if (fpsT > 1) { G.fps = frames / fpsT; frames = 0; fpsT = 0; }
    if (G.paused) { render(G.t); return; }
    G.t += dt;
    if (!G.Q.get('hour')) G.hour = (G.hour + dt * 24 / G.dayLen) % 24;
    movePlayer(dt);
    NPC.update(dt, G.t);
    emitters(dt); updParts(dt);
    // caméra
    const P = G.player;
    const tx = P.x - G.vw / 2, ty = P.y - 20 - G.vh / 2;
    G.cam.x += (tx - G.cam.x) * Math.min(1, dt * 6); G.cam.y += (ty - G.cam.y) * Math.min(1, dt * 6);
    clampCam();
    ensureChunks(false); prefetch(G.fps < 40 ? 3 : 5);
    // élément le plus proche
    let best = null, bd = 46;
    for (const it of G.R.items) { if (it.hidden) continue; const d = dist(it); if (d < bd) { bd = d; best = it; } }
    if (best !== G.near) { G.near = best; UI.onNear && UI.onNear(best); }
    // quartier
    const z = G.R.zones.find(z => P.x >= z.x * T && P.x < (z.x + z.w) * T && P.y >= z.y * T && P.y < (z.y + z.h) * T);
    if (z !== G.lastZone) { G.lastZone = z; if (z) UI.zone(z); }
    const ex = G.R.exits.find(e => P.x >= e.x * T && P.x < (e.x + e.w) * T && P.y >= e.y * T && P.y < (e.y + e.h) * T);
    if (ex && ex !== G.lastExit && G.t > 1) { G.lastExit = ex; UI.exit(ex); } else if (!ex) G.lastExit = null;
    AUDIO.update && AUDIO.update(G);
    SAVE.tick && SAVE.tick(dt);
    render(G.t);
  }
  G.start = function () {
    G.playerEnt = { type: 'actor', get x() { return G.player.x; }, get y() { return G.player.y; }, player: true };
    requestAnimationFrame(frame);
  };
  G.screenToWorld = (sx, sy) => ({ x: sx * (cv.width / cv.clientWidth) + G.cam.x, y: sy * (cv.height / cv.clientHeight) + G.cam.y });
  G.worldToScreen = (x, y) => ({ x: (x - G.cam.x) * (cv.clientWidth / cv.width), y: (y - G.cam.y) * (cv.clientHeight / cv.height) });
  G.itemAt = function (wx, wy) {
    let best = null, bd = 1e9;
    for (const it of G.R.items) {
      if (it.hidden) continue;
      const w = Math.max(18, (it.ent && (it.ent.cv ? it.ent.cv.width : it.ent.frames ? it.ent.frames[0].width : 20)) || 20);
      if (wx > it.x - w / 2 - 4 && wx < it.x + w / 2 + 4 && wy > it.y - it.h - 14 && wy < it.y + 6) { const d = Math.abs(wy - it.y); if (d < bd) { bd = d; best = it; } }
    }
    return best;
  };
})();
