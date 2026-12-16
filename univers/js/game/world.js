/* Construction d'une région : un petit langage de mise en page (sols, plateaux, chemins, forêts,
   bâtiments, objets, éléments à découvrir, habitants), puis collisions et grille de navigation. */
(function () {
  'use strict';
  const { M, T } = TER;
  const WORLD = window.WORLD = {};

  WORLD.builder = function (def) {
    const W = def.W, H = def.H, seed = def.seed || 1;
    const R = {
      id: def.id, planet: def.planet, branch: def.branch, name: def.name, W, H, seed,
      mat: new Uint8Array(W * H), height: new Uint8Array(W * H),
      decals: [], ents: [], solids: [], zones: [], items: [], npcs: [], animals: [], lights: [], emitters: [], strings: [], exits: [],
      spawn: { x: W * T / 2, y: H * T / 2 }, music: def.music || null, mood: def.mood || {}, gates: []
    };
    const rng = PX.rng(seed);
    const B = { R, rng, gates: R.gates };
    const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
    B.set = (x, y, m) => { if (inb(x, y)) R.mat[y * W + x] = m; };
    B.get = (x, y) => inb(x, y) ? R.mat[y * W + x] : M.FOREST;
    B.fill = m => R.mat.fill(m);
    B.rect = (x, y, w, h, m) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) B.set(i, j, m); };
    B.disc = (cx, cy, r, m, sy = 1) => { for (let j = Math.floor(cy - r * sy); j <= cy + r * sy; j++) for (let i = Math.floor(cx - r); i <= cx + r; i++) if (((i + 0.5 - cx) / r) ** 2 + ((j + 0.5 - cy) / (r * sy)) ** 2 <= 1) B.set(i, j, m); };
    B.blob = (cx, cy, rx, ry, m, wob = 0.25, only = null) => {
      for (let j = Math.floor(cy - ry - 2); j <= cy + ry + 2; j++) for (let i = Math.floor(cx - rx - 2); i <= cx + rx + 2; i++) {
        const a = Math.atan2(j - cy, i - cx);
        const rr = 1 + (PX.noise(Math.cos(a) * 2 + 9, Math.sin(a) * 2 + cx, seed) - 0.5) * 2 * wob;
        if (((i + 0.5 - cx) / rx) ** 2 + ((j + 0.5 - cy) / ry) ** 2 <= rr * rr && (!only || only.includes(B.get(i, j)))) B.set(i, j, m);
      }
    };
    /* chemin épais le long d'une ligne brisée (coordonnées en tuiles) */
    B.path = (pts, width, m, only = null) => {
      for (let k = 0; k + 1 < pts.length; k++) {
        const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
        const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 3);
        for (let s = 0; s <= n; s++) {
          const x = x0 + (x1 - x0) * s / n, y = y0 + (y1 - y0) * s / n;
          for (let j = Math.floor(y - width / 2); j < y + width / 2; j++) for (let i = Math.floor(x - width / 2); i < x + width / 2; i++) if (!only || only.includes(B.get(i, j))) B.set(i, j, m);
        }
      }
    };
    B.heightRect = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (inb(i, j)) R.height[j * W + i] = v; };
    B.heightPoly = (pts, v) => {
      let minY = 1e9, maxY = -1e9; for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
      for (let y = Math.floor(minY); y <= maxY; y++) {
        const xs = []; const yc = y + 0.5;
        for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
        xs.sort((p, q) => p - q);
        for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) if (inb(x, y)) R.height[y * W + x] = v;
      }
    };
    /* escalier vertical (tuiles) entre un plateau et le bas */
    B.stairs = (x, y, w, h = 1) => { B.rect(x, y, w, h, M.STAIRS); };

    /* ---- entités ---- */
    const px = t => Math.round(t * T);
    B.ent = (e) => { R.ents.push(e); return e; };
    B.solid = (x, y, w, h) => R.solids.push({ x, y, w, h });
    B.decal = (cv, x, y, alpha) => R.decals.push({ cv, x, y, alpha });
    B.shadowAt = (x, y, rx, ry, alpha = 0.32) => B.decal(ART.shadow(rx, ry), x - rx, y - ry, alpha);

    B.tree = (tx, ty, o = {}) => {
      const r = o.r || rng.int(30, 48);
      const spr = ART.tree({ r, kind: o.kind || 'leaf', seed: o.seed || rng.int(1, 40), trunkH: o.trunkH || 20 + (r >> 1), flowers: o.flowers || null });
      const x = px(tx), y = px(ty);
      B.shadowAt(x + 8, y - 4, r * 0.95, r * 0.36, 0.3);
      B.solid(x - 7, y - 6, 14, 8);
      return B.ent({ type: 'tree', x, y, spr, sway: rng() * 6.28 });
    };
    B.bush = (tx, ty, o = {}) => {
      const spr = ART.bush({ r: o.r || rng.int(9, 14), kind: o.kind || 'leaf', seed: o.seed || rng.int(1, 60), flowers: o.flowers || null, wide: o.wide || 1.4 });
      const x = px(tx), y = px(ty);
      B.shadowAt(x + 3, y - 1, spr.w * 0.42, 5, 0.28);
      if (!o.walk) B.solid(x - spr.w * 0.36, y - 7, spr.w * 0.72, 8);
      return B.ent({ type: 'sprite', x, y, cv: spr.cv, ax: spr.ax, ay: spr.ay });
    };
    B.sprite = (tx, ty, spr, o = {}) => {
      if (Array.isArray(spr)) { const f0 = spr[0].cv || spr[0]; spr = { frames: spr.map(f => f.cv || f), glows: spr[0].glow ? spr.map(f => f.glow) : null, w: f0.width, h: f0.height, ax: Math.round(f0.width / 2), ay: f0.height - 2 }; }
      const x = o.px ? tx : px(tx), y = o.px ? ty : px(ty);
      const e = B.ent(Object.assign({ type: 'sprite', x, y, cv: spr.cv, frames: spr.frames, glow: spr.glow, glows: spr.glows, ax: spr.ax, ay: spr.ay, fps: o.fps || 0 }, o.ent || {}));
      if (o.solid !== false) {
        const sw = o.sw || spr.w * 0.8, sh = o.sh || Math.min(14, spr.h * 0.35);
        B.solid(x - sw / 2 + (o.sx || 0), y - sh + 2 + (o.sy || 0), sw, sh);
      }
      if (o.shadow !== false) B.shadowAt(x + 2, y, (o.shadowW || spr.w * 0.5), o.shadowH || 4, 0.3);
      return e;
    };
    B.prop = (name, tx, ty, args = [], o = {}) => B.sprite(tx, ty, ART[name](...args), o);
    B.building = (tx, ty, o) => {
      const spr = ART.building(o);
      const x = px(tx), y = px(ty); // (x, y) : coin bas gauche du soubassement
      const left = x - spr.X;
      const e = B.ent({ type: 'sprite', x: left + spr.w / 2, y: y, cv: spr.cv, glow: spr.glow, ax: spr.w / 2, ay: spr.base, building: true });
      // collision : toute l'emprise, toit compris (on ne passe pas derrière un bâtiment)
      B.solid(x - 3, y - spr.base + spr.wallTop - (o.roofD == null ? 44 : o.roofD) + 6, spr.w - 10, spr.base - spr.wallTop + (o.roofD == null ? 44 : o.roofD) - 6);
      // ombre portée à droite
      B.decal(ART.shadowRect(14, spr.base - spr.wallTop + 6, 0), x + spr.w - 12, y - (spr.base - spr.wallTop) + 2, 0.28);
      B.decal(ART.shadowRect(spr.w - 8, 6, 0), x, y, 0.22);
      e.door = { x: x - spr.X + spr.doorX, y: y };
      // lumière des fenêtres la nuit
      R.lights.push({ x: left + spr.w / 2, y: y - 18, r: spr.w * 0.6, col: '#ffcf8a', i: 0.35, night: true });
      return e;
    };
    /* maison avec jardinet : clôture, fleurs, boîte aux lettres, allée */
    B.house = (tx, ty, o = {}) => {
      const r = PX.rng((o.seed || 1) * 31 + 7);
      const walls = [['plaster', '#d9c9a8'], ['plaster', '#c9b8d8'], ['plaster', '#b8d0c0'], ['brick', null], ['wood', null], ['plaster', '#e8c8a8'], ['plaster', '#a8c0d8']];
      const [wall, wallColor] = o.wall ? [o.wall, o.wallColor] : r.pick(walls);
      const w = o.w || r.pick([96, 128, 128, 160]);
      const e = B.building(tx, ty, Object.assign({ w, wallH: o.wallH || (r() < 0.45 ? 84 : 56), roof: r.pick(['tile', 'tile', 'slate']), roofRamp: r.pick(['roofR', 'roofS', 'roofB', 'roofG', 'roofR']), wall, wallColor, windows: Math.max(1, Math.floor(w / 48)), flowerbox: r() < 0.6, chimney: r() < 0.5, extras: r() < 0.5 ? ['plants'] : [], seed: o.seed || 1, curtain: r.pick(['#c05a6a', '#4f7fe0', '#ffd84f', null]) }, o.b || {}));
      if (o.garden !== false) {
        const gy = ty + 0.2;
        const cx = e.door.x / T;
        B.path([[cx, gy], [cx, gy + (o.gardenH || 2.2)]], 1, TER.M.DIRT);
        if (r() < 0.8) B.prop('mailbox', cx + 0.9, gy + 1.4, [r.pick(['#ffd84f', '#e25a5a', '#4f7fe0'])], { sw: 6, sh: 4, shadowW: 3 });
        for (let k = 0; k < 3; k++) { const fp = ART.flowerPatch(r.int(1, 40), r.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff'])); B.decal(fp.cv, (tx + 0.3 + r() * (w / T - 1)) * T, (gy + 0.2 + r() * 1.2) * T, 1); }
        if (o.fence !== false) { const fl = Math.max(1, Math.floor((cx - tx - 0.6))); B.sprite(tx - 0.1, gy + (o.gardenH || 2.2), ART.fence(fl, 'wood'), { sw: fl * 32, sh: 6, sx: fl * 16, shadow: false }); }
      }
      return e;
    };
    /* élément à découvrir : attaché à une entité (ou invisible) */
    B.item = (e, it) => {
      it.x = it.x != null ? it.x : e.x; it.y = it.y != null ? it.y : e.y;
      it.ent = e; it.h = it.h || (e.cv ? e.cv.height : e.frames ? e.frames[0].height : e.spr ? e.spr.h : 30);
      R.items.push(it); e.item = it;
      return it;
    };
    B.light = (x, y, r, col, i = 0.8, o = {}) => R.lights.push(Object.assign({ x, y, r, col, i }, o));
    B.lampAt = (tx, ty, kind = 'classic') => {
      const e = B.prop('lamp', tx, ty, [kind], { sw: 6, sh: 5, shadowW: 5 });
      B.light(e.x, e.y - 40, 96, '#ffd9a0', 1.35, { night: true, flicker: 0.04 });
      return e;
    };
    /* guirlande lumineuse entre deux points (px) */
    B.string = (x0, y0, x1, y1, o = {}) => R.strings.push(Object.assign({ x0, y0, x1, y1, sag: 10, cols: ['#ffd84f', '#ff4fa0', '#52f2ff', '#ff8f3a'] }, o));
    /* poteaux reliés par des câbles (motif de rue) */
    B.poles = (pts) => {
      let prev = null;
      for (const [tx, ty] of pts) {
        const e = B.prop('pole', tx, ty, [], { sw: 6, sh: 5, shadowW: 6 });
        if (prev) for (const [dy, dx0, dx1] of [[-91, -11, -11], [-91, 11, 11], [-81, -11, -11]]) R.strings.push({ x0: prev.x + dx0, y0: prev.y + dy, x1: e.x + dx1, y1: e.y + dy, sag: 9, cable: true, cols: [] });
        prev = e;
      }
    };
    B.npc = (n) => { R.npcs.push(n); return n; };
    B.zone = (z) => { R.zones.push(z); return z; };
    B.emitter = (e) => { R.emitters.push(e); return e; };
    B.animal = (a) => { R.animals.push(a); return a; };

    /* semis de Poisson dans un rectangle (tuiles) sur sols verts, à distance des solides */
    B.scatter = (x, y, w, h, n, minD, fn, okMats = [M.GRASS, M.FOREST, M.MEADOW, M.MOSS]) => {
      const pts = [];
      let tries = 0;
      while (pts.length < n && tries < n * 30) {
        tries++;
        const tx = x + rng() * w, ty = y + rng() * h;
        if (!okMats.includes(B.get(Math.floor(tx), Math.floor(ty)))) continue;
        if (pts.some(p => Math.hypot(p[0] - tx, p[1] - ty) < minD)) continue;
        const X = tx * T, Y = ty * T;
        if (R.solids.some(s => X > s.x - 20 && X < s.x + s.w + 20 && Y > s.y - 12 && Y < s.y + s.h + 24)) continue;
        pts.push([tx, ty]);
        fn(tx, ty);
      }
      return pts;
    };
    /* bordure de forêt dense le long d'un masque (tuiles FOREST) */
    B.pine = (tx, ty, o = {}) => {
      const spr = ART.pine({ h: o.h || rng.int(80, 124), seed: o.seed || rng.int(1, 30), kind: o.kind || (rng() < 0.6 ? 'leafB' : 'leaf') });
      const x = px(tx), y = px(ty);
      B.shadowAt(x + 10, y - 3, spr.w * 0.42, 9, 0.3);
      B.solid(x - 6, y - 6, 12, 8);
      return B.ent({ type: 'tree', x, y, spr, sway: rng() * 6.28 });
    };
    B.forestFill = (density = 0.55, kinds = ['leaf', 'leaf', 'leafB'], pineRatio = 0.3) => {
      for (let ty = 0; ty < H; ty += 1.6) for (let tx = 0; tx < W; tx += 1.8) {
        const jx = tx + (rng() - 0.5) * 1.4, jy = ty + (rng() - 0.5) * 1.2;
        const m = B.get(Math.floor(jx), Math.floor(jy));
        if (m !== M.FOREST || rng() > density) continue;
        const X = jx * T, Y = jy * T;
        if (R.solids.some(s => X > s.x - 10 && X < s.x + s.w + 10 && Y > s.y - 6 && Y < s.y + s.h + 10)) continue;
        if (rng() < pineRatio) B.pine(jx, jy); else B.tree(jx, jy, { kind: rng.pick(kinds), r: rng.int(34, 54) });
      }
    };

    B.finish = () => {
      TER.computeCliffs(R);
      TER.computeWater(R);
      WORLD.buildNav(R);
      return R;
    };
    return B;
  };

  /* case libre au hasard dans un quartier (px) */
  WORLD.findFree = function (R, z) {
    for (let k = 0; k < 300; k++) {
      const x = (z.x + 1 + Math.random() * (z.w - 2)) * TER.T, y = (z.y + 1 + Math.random() * (z.h - 2)) * TER.T;
      const tx = Math.floor(x / TER.T), ty = Math.floor(y / TER.T);
      if (R.nav[ty * R.W + tx]) continue;
      if (R.mat[ty * R.W + tx] === TER.M.FOREST) continue;
      if (WORLD.free(R, x, y)) return { x, y };
    }
    return null;
  };
  /* ---------- collisions ---------- */
  const BLOCK = new Set([M.WATER, M.CLIFF]);
  WORLD.tileBlocked = (R, tx, ty) => {
    if (tx < 0 || ty < 0 || tx >= R.W || ty >= R.H) return true;
    return BLOCK.has(R.mat[ty * R.W + tx]);
  };
  WORLD.buildNav = function (R) {
    const { W, H } = R;
    const nav = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (WORLD.tileBlocked(R, x, y)) { nav[y * W + x] = 1; continue; }
      const cx = x * T + 16, cy = y * T + 16;
      for (const s of R.solids) if (cx > s.x - 4 && cx < s.x + s.w + 4 && cy > s.y - 4 && cy < s.y + s.h + 4) { nav[y * W + x] = 1; break; }
    }
    R.nav = nav;
    // grille spatiale des solides (cellules de 64 px)
    const G = new Map();
    for (const s of R.solids) {
      for (let gy = Math.floor(s.y / 64); gy <= Math.floor((s.y + s.h) / 64); gy++) for (let gx = Math.floor(s.x / 64); gx <= Math.floor((s.x + s.w) / 64); gx++) {
        const k = gx + gy * 4096; let a = G.get(k); if (!a) G.set(k, a = []); a.push(s);
      }
    }
    R.sgrid = G;
  };
  WORLD.addSolid = function (R, s) {
    R.solids.push(s);
    for (let gy = Math.floor(s.y / 64); gy <= Math.floor((s.y + s.h) / 64); gy++) for (let gx = Math.floor(s.x / 64); gx <= Math.floor((s.x + s.w) / 64); gx++) {
      const k = gx + gy * 4096; let a = R.sgrid.get(k); if (!a) R.sgrid.set(k, a = []); a.push(s);
    }
  };
  WORLD.removeSolid = function (R, s) {
    R.solids = R.solids.filter(o => o !== s);
    for (const a of R.sgrid.values()) { const i = a.indexOf(s); if (i >= 0) a.splice(i, 1); }
  };
  /* boîte des pieds (12 × 6 px) libre ? marches de hauteur bloquantes sauf escaliers */
  WORLD.free = function (R, x, y, fromH) {
    const bx = x - 6, by = y - 5, bw = 12, bh = 6;
    for (const [cx, cy] of [[bx, by], [bx + bw, by], [bx, by + bh], [bx + bw, by + bh]]) {
      const tx = Math.floor(cx / T), ty = Math.floor(cy / T);
      if (WORLD.tileBlocked(R, tx, ty)) return false;
      if (fromH != null) {
        const h = R.height[ty * R.W + tx], m = R.mat[ty * R.W + tx];
        if (h !== fromH && m !== M.STAIRS && !WORLD.onStairs(R, x, y)) return false;
      }
    }
    const gx0 = Math.floor(bx / 64), gx1 = Math.floor((bx + bw) / 64), gy0 = Math.floor(by / 64), gy1 = Math.floor((by + bh) / 64);
    for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
      const a = R.sgrid.get(gx + gy * 4096); if (!a) continue;
      for (const s of a) if (bx < s.x + s.w && bx + bw > s.x && by < s.y + s.h && by + bh > s.y && !(s.pass && R.playerMove)) return false;
    }
    return true;
  };
  WORLD.onStairs = (R, x, y) => R.mat[Math.floor(y / T) * R.W + Math.floor(x / T)] === M.STAIRS;
  WORLD.heightAt = (R, x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); return (tx < 0 || ty < 0 || tx >= R.W || ty >= R.H) ? 0 : R.height[ty * R.W + tx]; };

  /* ---------- A* sur la grille des tuiles ---------- */
  WORLD.path = function (R, sx, sy, tx, ty, maxN = 6000) {
    const { W, H, nav } = R;
    const s = Math.floor(sy / T) * W + Math.floor(sx / T);
    let goal = Math.floor(ty / T) * W + Math.floor(tx / T);
    if (goal < 0 || goal >= W * H) return null;
    // si la cible est bloquée, viser la case libre la plus proche
    if (nav[goal]) {
      let best = -1, bd = 1e9; const gx = goal % W, gy = (goal / W) | 0;
      for (let r = 1; r < 4 && best < 0; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const x = gx + i, y = gy + j; if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const k = y * W + x; if (nav[k]) continue; const d = i * i + j * j; if (d < bd) { bd = d; best = k; }
      }
      if (best < 0) return null; goal = best;
    }
    const hgt = R.height, mat = R.mat;
    const open = [s], came = new Map(), g = new Map([[s, 0]]), f = new Map();
    const hfun = k => Math.abs(k % W - goal % W) + Math.abs(((k / W) | 0) - ((goal / W) | 0));
    f.set(s, hfun(s));
    let n = 0;
    while (open.length && n++ < maxN) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (f.get(open[i]) < f.get(open[bi])) bi = i;
      const cur = open.splice(bi, 1)[0];
      if (cur === goal) {
        const out = []; let c = cur; while (c !== undefined) { out.push(c); c = came.get(c); }
        return out.reverse().map(k => ({ x: (k % W) * T + 16, y: ((k / W) | 0) * T + 18 }));
      }
      const cx = cur % W, cy = (cur / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const k = ny * W + nx; if (nav[k]) continue;
        if (dx && dy && (nav[cy * W + nx] || nav[ny * W + cx])) continue;
        if (hgt[k] !== hgt[cur] && mat[k] !== M.STAIRS && mat[cur] !== M.STAIRS) continue;
        const ng = g.get(cur) + (dx && dy ? 1.41 : 1);
        if (ng < (g.has(k) ? g.get(k) : 1e9)) { came.set(k, cur); g.set(k, ng); f.set(k, ng + hfun(k)); if (!open.includes(k)) open.push(k); }
      }
    }
    return null;
  };
})();
