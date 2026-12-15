/* Région « Les Crêtes de la Prudence » : branche Sécurité de la planète Trail.
   On monte en terrasses avec l'arbre : Refuge des Sages (0) → Cabane des Secours et Tour des Cartographes (2)
   → Belvédère des Traces (4) → Col des Nuages (4 puis 6, par le pont du torrent) → Seuil des Glaciers (8).
   Un torrent glaciaire descend au milieu et sépare les deux versants. */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = {
    root: 'trail-securite', carte: 'trail-securite-carte', gpx: 'trail-securite-gpx', meteo: 'trail-securite-meteo',
    secours: 'trail-securite-secours', alpi: 'trail-securite-alpinisme'
  };
  REG['trail-securite'] = {
    id: 'trail-securite', planet: 'trail', branch: 'securite', name: 'Les Crêtes de la Prudence', nodes: N,
    games: { 'trail-securite': 'pack-bag', 'trail-securite-carte': 'contour-read', 'trail-securite-gpx': 'contour-read', 'trail-securite-meteo': 'pack-bag', 'trail-securite-secours': 'pack-bag', 'trail-securite-alpinisme': 'pack-bag' },
    build() {
      const W = 92, H = 76;
      const B = WORLD.builder({ id: 'trail-securite', planet: 'trail', branch: 'securite', name: 'Les Crêtes de la Prudence', W, H, seed: 7311 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = []; const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const npcSlots = B.npcSlots = []; const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const put = (node, kinds, name, x, y, args, o, tags) => slot(node, kinds, B.prop(name, x, y, args || [], o || {}), tags || []);
      const HIKE = (x, y, lines) => B.prop('hikeSign', x, y, [lines], { sw: 6, sh: 5 });
      const anim = (x, y, frames, o = {}) => { const f0 = frames[0]; return B.sprite(x, y, { frames, w: f0.width, h: f0.height, ax: o.ax != null ? o.ax : Math.round(f0.width / 2), ay: o.ay != null ? o.ay : f0.height - 3 }, o); };
      const fire = (x, y, r = 110) => { const f = ART.campfire(); const e = B.sprite(x, y, { frames: f.map(o => o.cv), glows: f.map(o => o.glow), w: 24, h: 26, ax: 12, ay: 24 }, { fps: 8, sw: 18, sh: 8 }); B.light(e.x, e.y - 10, r, '#ff9a4a', 1, { flicker: 0.12 }); B.emitter({ kind: 'fire', x: e.x, y: e.y - 12, rate: 4 }); return e; };
      const lantern = (x, y, c = '#ffcf7a') => { const l = B.prop('lanternPost', x, y, [c], { sw: 6, sh: 5 }); B.light(l.x + 10, l.y - 44, 74, c, 1.15, { night: true, flicker: 0.12 }); return l; };
      const lamp = (x, y) => { const l = B.prop('lamp', x, y, ['classic'], { sw: 6, sh: 5, shadowW: 5 }); B.light(l.x, l.y - 40, 80, '#ffd9a0', 1.2, { night: true, flicker: 0.04 }); return l; };
      /* frontale qui suit un sentier (aller-retour) */
      const headlamp = (pts, speed, off, col = '#fff2c8') => {
        const P = pts.map(p => [p[0] * T, p[1] * T]); const seg = []; let tot = 0;
        for (let k = 0; k + 1 < P.length; k++) { const l = Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]); seg.push(l); tot += l; }
        B.light(P[0][0], P[0][1], 46, col, 1.25, { night: true, move: t => {
          let d = (t * speed + off) % (2 * tot); if (d > tot) d = 2 * tot - d;
          for (let k = 0; k < seg.length; k++) { if (d <= seg[k]) { const u = d / seg[k]; return { x: P[k][0] + (P[k + 1][0] - P[k][0]) * u, y: P[k][1] + (P[k + 1][1] - P[k][1]) * u - 22 }; } d -= seg[k]; }
          return { x: P[P.length - 1][0], y: P[P.length - 1][1] - 22 };
        } });
      };
      const runner = (id, route, speed, seed, look = {}) => B.npc({ id, x: route[0][0], y: route[0][1], role: 'run', route, speed, seed, look: Object.assign(ART.randomLook(seed), { bottom: 'shorts' }, look) });
      const marmot = (x, y, fps) => anim(x, y, ART.marmot(), { fps, solid: false, shadow: false });

      /* ============ SOLS ET RELIEF ============ */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x, H - 1 - y); if (e < 1.6 + PX.fbm(x / 6, y / 6, 13, 2) * 2.4) B.set(x, y, M.FOREST); }
      // lignes de crête : bruit + éperons qui avancent vers le bas
      const bump = (x, c, w, a) => a * Math.exp(-(((x - c) / w) ** 2));
      const E8 = [], E6 = [], E4 = [], E2 = [];
      for (let x = 0; x < W; x++) {
        E8.push(Math.round(13 + PX.fbm(x / 7, 2, 41, 2) * 3 + bump(x, 70, 4, 2)));
        E6.push(Math.round(24 + PX.fbm(x / 6, 4, 42, 2) * 3 + bump(x, 38, 4, 2)));
        E4.push(Math.round(38 + PX.fbm(x / 7, 6, 43, 2) * 3 + bump(x, 8, 4, 2) + bump(x, 60, 3, 2)));
        E2.push(Math.round(56 + PX.fbm(x / 7, 8, 44, 2) * 3 + bump(x, 84, 4, 3) + bump(x, 34, 4, 2.4) - bump(x, 6, 3, 2)));
      }
      // bords de falaise réguliers autour des escaliers (aucun accès par le côté)
      for (const [E, x0] of [[E2, 20], [E2, 64], [E4, 78], [E6, 14], [E8, 30]]) for (let x = x0 - 3; x < x0 + 6; x++) E[x] = E[x0 + 1];
      for (let x = 0; x < W; x++) {
        B.heightRect(x, 0, 1, E2[x], 2); B.heightRect(x, 0, 1, E4[x], 4);
        if (x < 46) B.heightRect(x, 0, 1, E6[x], 6);
        B.heightRect(x, 0, 1, E8[x], 8);
      }
      // hauts : neige, roche ; versants : alpages, éboulis, mousse
      for (let x = 0; x < W; x++) for (let y = 0; y < E8[x]; y++) B.set(x, y, M.SNOW);
      B.blob(9, 6, 12, 8, M.ROCK, 0.4); B.blob(3, 12, 5, 3, M.ROCK, 0.4); B.blob(90, 10, 4, 5, M.ROCK, 0.4); B.blob(30, 4, 5, 2, M.ROCK, 0.5);
      for (let x = 0; x < W; x++) for (let y = 0; y < E4[x]; y++) if (B.get(x, y) === M.FOREST) B.set(x, y, y < E8[x] + 4 ? M.ROCK : M.SCREE);
      B.blob(8, 20, 7, 3, M.SCREE, 0.3); B.blob(38, 19, 6, 2.6, M.ROCK, 0.4); B.blob(26, 22, 6, 2, M.MEADOW, 0.3, [M.GRASS]);
      B.blob(24, 33, 14, 4, M.MEADOW, 0.3, [M.GRASS]); B.blob(7, 34, 6, 3, M.SCREE, 0.3);
      B.blob(66, 31, 12, 5, M.MEADOW, 0.3, [M.GRASS]); B.blob(87, 22, 4, 3, M.SCREE, 0.35); B.blob(56, 21, 5, 2.5, M.ROCK, 0.4); B.blob(88, 35, 4, 3, M.SCREE, 0.35);
      B.blob(31, 45, 9, 3, M.MOSS, 0.3, [M.GRASS]); B.blob(85, 54, 5, 3, M.SCREE, 0.3); B.blob(57, 44, 5, 2, M.MOSS, 0.3, [M.GRASS]); B.blob(10, 54, 5, 2, M.MOSS, 0.3, [M.GRASS]);
      B.blob(8, 72, 7, 3, M.MEADOW, 0.3, [M.GRASS]); B.blob(84, 72, 8, 3, M.MEADOW, 0.3, [M.GRASS]); B.blob(62, 74, 6, 2, M.MEADOW, 0.3, [M.GRASS]);
      for (let y = 60; y < 76; y++) for (let x = 20; x < 62; x++) if (B.get(x, y) === M.FOREST && !(y > 73 && (x < 36 || x > 54))) B.set(x, y, M.GRASS);

      /* torrent glaciaire */
      B.blob(47.5, 7.6, 3.2, 1.7, M.WATER, 0.2);
      B.path([[47.5, 8.4], [47.6, 12], [47.6, 18], [49.4, 21.6], [46.6, 26], [45.8, 29], [47, 32.4], [47.6, 36], [47.6, 42], [49.6, 45.6], [46.4, 50.4], [47.6, 54], [47.6, 60], [49.4, 62]], 3.2, M.WATER);
      B.blob(51.5, 63.4, 6.4, 4, M.MEADOW, 0.2, [M.GRASS]); B.blob(51.5, 63.4, 4.8, 2.6, M.WATER, 0.25);
      for (let y = 9; y < 62; y++) for (let x = 43; x < 53; x++) { const m = B.get(x, y); if ((m === M.GRASS || m === M.MEADOW || m === M.MOSS) && (B.get(x - 1, y) === M.WATER || B.get(x + 1, y) === M.WATER) && rng() < 0.7) B.set(x, y, M.SAND); }
      B.blob(46.6, 32.5, 5.6, 4, M.WATER, 0.08); B.rect(43, 31, 8, 3, M.WOOD);          // pont du Col des Nuages (gardé)
      B.rect(45, 10, 5, 2, M.WOOD);           // passerelle du glacier

      /* sols du bas : parking, place du refuge, sentiers */
      B.rect(38, 70, 14, 6, M.GRAVEL); B.path([[44, 76], [44, 72]], 4, M.ASPHALT);
      B.rect(24, 66, 22, 4, M.COBBLE); B.rect(26, 65, 18, 1, M.COBBLE);
      B.path([[44, 70.5], [40, 69]], 2.2, M.DIRT);
      B.path([[24.6, 68], [21.5, 64.4], [21.5, 59]], 2, M.DIRT);
      B.path([[21.5, 64.4], [12, 66.6], [4, 65], [0, 65]], 2, M.DIRT);
      B.path([[51.5, 71.6], [58, 68.4], [64, 64.6], [65.5, 59]], 2, M.DIRT);
      B.path([[64, 65], [74, 67.2], [84, 66.8], [92, 67]], 2, M.DIRT);
      B.path([[64, 65], [66, 70.6]], 1.4, M.DIRT);
      B.disc(84.6, 71.6, 2.2, M.DIRT);
      // versant 2
      B.path([[21.5, 55], [21.5, 51.4], [16, 51.4], [10.5, 51.6]], 2, M.DIRT); B.path([[21.5, 51.4], [27, 49.8]], 2, M.DIRT);
      B.rect(27, 45.6, 10, 5, M.PLAZA);
      B.path([[65.5, 55], [66, 53], [72, 50.4], [76, 47], [79.5, 43]], 2, M.DIRT); B.path([[66, 53.2], [58, 53.2]], 1.6, M.DIRT);
      B.disc(74, 46.8, 3.2, M.PLAZA); B.rect(80, 48.4, 10, 6, M.COBBLE);
      // versant 4 : belvédère et col
      B.path([[79.5, 38], [78, 33.6], [72, 30.6], [62, 31.4], [54, 32.4], [51, 32.4]], 2, M.DIRT);
      B.rect(70, 21, 15, 5, M.WOOD);
      B.path([[78, 33.6], [78, 26]], 1.6, M.DIRT);
      B.path([[43, 32.4], [34, 33], [24, 32], [16, 30.4], [15, E6[15] + 2]], 2, M.DIRT);
      B.path([[15, E6[15] - 1], [18, 21.6], [22, 19.4], [28, 18.4], [31, E8[31] + 2]], 1.8, M.DIRT);
      B.rect(4, 23.6, 6, 1.6, M.GRAVEL);
      // haut : trace sur la neige
      B.path([[31, E8[31] - 1], [36, 11.4], [44, 11.2], [52, 10.8], [66, 10.4], [80, 10.6], [88, 10]], 1.6, M.DIRT, [M.SNOW]);

      /* escaliers */
      B.stairs(20, E2[21], 3, 2);   // refuge → secours
      B.stairs(64, E2[65], 3, 2);   // refuge → cartes
      B.stairs(78, E4[79], 3, 2);   // cartes → belvédère
      B.stairs(14, E6[15], 3, 2);   // col bas → col haut
      B.stairs(30, E8[31], 3, 2);   // col haut → glacier

      /* cascades du torrent */
      for (const [e, hh, x] of [[E8[47], 4, 47.6], [E4[47], 2, 47.6], [E2[47], 2, 47.6]]) {
        const wf = ART.waterfall(hh * T, 3 * T);
        B.ent({ type: 'sprite', x: x * T, y: (e + hh) * T + 10, frames: wf, fps: 8, ax: 1.5 * T, ay: hh * T + 10, z: 40 });
        B.emitter({ kind: 'smoke', x: x * T, y: (e + hh) * T + 6, rate: 3 });
      }

      /* ============ LE REFUGE DES SAGES (racine, niveau 0) ============ */
      const refuge = B.building(27, 66.2, { w: 256, wallH: 84, roof: 'slate', wall: 'stone', sign: 'REFUGE DES SAGES', signStyle: 'wood', door: 'double', doorW: 24, windows: 3, chimney: 1, flowerbox: 1, seed: 301, extras: ['plants'] });
      slot(N.root, ['experience', 'ressource'], refuge, ['refuge', 'sortie', 'stage']);
      B.emitter({ kind: 'smoke', x: refuge.x + 60, y: refuge.y - 156, rate: 1 });
      const dort = B.building(12.4, 63.4, { w: 128, wallH: 56, roof: 'slate', wall: 'stone', sign: 'DORTOIR', signStyle: 'wood', windows: 2, seed: 303, chimney: 1 });
      B.emitter({ kind: 'smoke', x: dort.x + 26, y: dort.y - 112, rate: 0.8 });
      slot(N.root, ['concept'], B.sprite(38.8, 66.6, ART.refugeBell(), { sw: 54, sh: 12 }), ['cloche', 'cloche du refuge']);
      put(N.root, ['concept'], 'secTable', 31.6, 69.2, ['book'], { sw: 36, sh: 8 }, ['carnet du refuge']);
      put(N.root, ['concept'], 'secPanel', 43, 68.8, ['112'], { sw: 34, sh: 6 }, ['plaque des numéros']);
      put(N.root, ['concept'], 'secPanel', 25, 62.6, ['uturn'], { sw: 34, sh: 6 }, ['panneau demi-tour']);
      put(N.root, ['concept'], 'foldMirror', 60.6, 67.6, [], { sw: 8, sh: 5 }, ['miroir du refuge', 'miroir']);
      put(N.root, ['concept'], 'oldPhone', 24.2, 66.8, [], { sw: 8, sh: 5 }, ['vieux combiné']);
      put(N.root, ['concept'], 'bench', 56.2, 67.4, [], { sw: 32, sh: 6 }, ['banc solitaire']);
      put(N.root, ['concept'], 'whistlePost', 36.2, 69.8, [], { sw: 6, sh: 5 }, ['sifflet orange', 'sifflet']);
      put(N.root, ['secret'], 'phoneBooth', 9.6, 62.4, [], { sw: 22, sh: 8 }, ['vieux combiné téléphonique', 'téléphonique']);
      put(N.root, ['jeu'], 'arcade', 45.8, 67.4, ['#ff8f3a'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.root, ['defi'], 'chalkboard', 30, 73.8, [7], { sw: 50, sh: 8 }, ['quiz']);
      put(N.root, ['experience', 'ressource'], 'noticeBoard', 24.6, 73.6, [21], { sw: 40, sh: 8 }, ['sortie', 'stage']);
      slot(N.root, ['ressource'], HIKE(46.8, 71.2, [['REFUGE', '0H05'], ['CARTES', '0H25'], ['GLACIER', '3H30']]), ['temps']);
      slot(N.root, ['ressource'], B.prop('busStop', 36.8, 75.2, [], { sw: 66, sh: 8 }), ['navette']);
      put(N.root, ['objet'], 'chest', 57.4, 73.4, ['#e6c06a'], { sw: 18, sh: 6 });
      // terrasse : tables, guirlande, lanternes
      B.prop('picnic', 27.2, 71.4, [], { sw: 40, sh: 10 }); B.prop('picnic', 34.6, 72.4, [], { sw: 40, sh: 10 });
      B.string(27 * T, 66.2 * T - 60, 35.4 * T, 66.2 * T - 60, { sag: 16, cols: ['#ffd84f', '#fff6e8', '#ff8f3a'] });
      for (const [x, y] of [[24, 70.2], [46.2, 66], [36.4, 66.4]]) lantern(x, y);
      lamp(53, 70.4); lamp(38.6, 71.4);
      B.prop('logPile', 18.2, 64, [3], { sw: 40, sh: 8 }); B.prop('barrel', 22.6, 66.2, [], { sw: 14, sh: 6 }); B.prop('barrel', 10.2, 64.6, [], { sw: 14, sh: 6 });
      B.prop('bike', 48, 70.8, ['#e25a5a'], { sw: 26, sh: 6 }); B.sprite(40.6, 74.6, ART.van('#2f4f8a'), { sw: 70, sh: 14 });
      B.prop('car', 49.8, 75.2, ['#e8a040', 4], { sw: 56, sh: 12 });
      for (const [x, y, s] of [[17.6, 61.6, 3], [58.6, 61.8, 5], [5.4, 62.4, 7], [71, 63.4, 9], [88.6, 65, 11], [33.4, 62.2, 13]]) B.prop('cairn', x, y, [s], { sw: 16, sh: 6 });
      // pâturage ouest
      B.sprite(2.4, 68.6, ART.fence(4, 'wood'), { sw: 128, sh: 6, sx: 64, shadow: false });
      B.sprite(2.4, 74.2, ART.fence(4, 'wood'), { sw: 128, sh: 6, sx: 64, shadow: false });
      B.sprite(14.4, 72, ART.pastureGate(), { sw: 4, sh: 4, shadow: false });
      for (let k = 0; k < 3; k++) B.animal({ kind: 'cow', x: 5 + k * 3, y: 71 + (k % 2) * 1.6, col: k === 1 ? '#f3ead6' : null });
      // hameau d'alpage et bivouac (est)
      B.house(66.8, 74.4, { seed: 41, w: 128, wall: 'stone', garden: false, b: { roof: 'slate', roofRamp: 'roofS' } });
      B.house(72.4, 74.6, { seed: 43, w: 96, wall: 'stone', garden: false, b: { roof: 'slate', roofRamp: 'roofS', sign: 'FROMAGES', signStyle: 'wood' } });
      B.sprite(64.2, 71, { frames: ART.fountainStone(), w: 48, h: 44, ax: 24, ay: 41 }, { fps: 5, sw: 40, sh: 10 });
      B.prop('bench', 61, 71.8, [], { sw: 32, sh: 6 });
      for (const [x, y, c] of [[79.6, 72, '#e8a040'], [88.4, 70.2, '#3f7a55'], [86.6, 74.6, '#e25a5a']]) B.sprite(x, y, ART.tent(c), { sw: 56, sh: 14 });
      fire(84.6, 72.2);
      B.npc({ id: 'sb1', x: 83.2, y: 72.6, role: 'sit', seed: 1101 }); B.npc({ id: 'sb2', x: 86, y: 72.6, role: 'sit', seed: 1102 });
      B.sprite(76.6, 70.4, ART.hammock(), { sw: 60, sh: 6 });
      slot(N.root, ['ressource'], HIKE(89, 65.2, [['TERRES DES DOSSARDS', '1H40']]), ['temps']);
      slot(N.root, ['experience'], HIKE(3.4, 63.2, [['MILLE SENTIERS', '2H10']]), ['sortie']);
      B.decal(ART.puddle(4), 43 * T, 70.6 * T, 0.8); B.decal(ART.puddle(6), 14 * T, 67.6 * T, 0.8);
      B.animal({ kind: 'duck', x: 52, y: 63.4, n: 3, spread: 50 }); B.animal({ kind: 'cat', x: 29.6, y: 67.2, col: '#7a5a3a' });
      npcSlot(N.root, 37.6, 68.2, 'stand', { dir: 'down' }); npcSlot(N.root, 27.6, 67.6, 'stand', { dir: 'right' }); npcSlot(N.root, 44, 73, 'wander', { area: [38, 71, 13, 3] });
      B.npc({ id: 'sr-sit1', x: 27.2, y: 71.6, role: 'sit', seed: 1103 }); B.npc({ id: 'sr-sit2', x: 34.6, y: 72.6, role: 'sit', seed: 1104 });
      B.npc({ id: 'sr-sit3', x: 56.2, y: 67.6, role: 'sit', seed: 1105 }); B.npc({ id: 'sr-sit4', x: 61, y: 72, role: 'sit', seed: 1111 });
      B.npc({ id: 'sr-w1', x: 30, y: 68, role: 'wander', area: [24, 66, 22, 3], seed: 1106, look: Object.assign(ART.randomLook(1106), { backpack: '#e25a5a', hat: 'bucket' }) });
      B.npc({ id: 'sr-w2', x: 70, y: 67, role: 'wander', area: [60, 65, 26, 3], seed: 1107, look: Object.assign(ART.randomLook(1107), { backpack: '#3f7a55' }) });
      B.npc({ id: 'sr-w3', x: 12, y: 66, role: 'wander', area: [4, 64, 16, 3], seed: 1108 });
      B.npc({ id: 'sr-w4', x: 66, y: 71.6, role: 'wander', area: [60, 70, 14, 2], seed: 1112 });
      runner('sr-r1', [[2, 65], [12, 66.6], [21.5, 64.4], [24.6, 68], [40, 69], [44, 70.5], [51.5, 71.6], [58, 68.4], [64, 65], [74, 67.2], [84, 66.8], [74, 67.2], [64, 65], [58, 68.4], [51.5, 71.6], [44, 70.5], [40, 69], [24.6, 68], [21.5, 64.4], [12, 66.6]], 110, 1109, { top: '#ff8f3a', hat: 'cap' });
      runner('sr-r2', [[89, 67], [74, 67.2], [64, 65], [58, 68.4], [51.5, 71.6], [58, 68.4], [64, 65], [74, 67.2]], 95, 1110, { top: '#52a8ff' });
      headlamp([[2, 65], [12, 66.6], [21.5, 64.4], [24.6, 68], [40, 69]], 70, 0); headlamp([[89, 67], [74, 67.2], [64, 65], [58, 68.4], [51.5, 71.6]], 60, 400);
      B.zone({ x: 0, y: 58, w: 92, h: 18, name: 'Le Refuge des Sages', node: N.root });

      /* ============ LA CABANE DES SECOURS (2) ============ */
      const cab = B.building(4.6, 49, { w: 160, wallH: 64, roof: 'tile', roofRamp: 'roofR', wall: 'wood', sign: 'SECOURS', signStyle: 'board', signColor: '#c0405a', door: 'double', windows: 2, seed: 311, extras: ['banner'], bannerColor: '#d8443a', chimney: 1 });
      slot(N.secours, ['experience', 'ressource'], cab, ['secours', 'formation', 'stage']);
      B.emitter({ kind: 'smoke', x: cab.x + 38, y: cab.y - 124, rate: 0.8 });
      slot(N.secours, ['concept'], B.sprite(15.8, 54.6, ART.stretcherShelter(), { sw: 86, sh: 12 }), ['brancard de bois', 'brancard']);
      B.decal(ART.helipad(64), 32 * T - 66, 48 * T - 34, 1);
      slot(N.secours, ['experience'], anim(32, 49.4, ART.helicopter(), { fps: 0, ax: 92, ay: 60, sw: 110, sh: 14 }), ['hélicoptère', 'secours', 'alerte']);
      put(N.secours, ['concept'], 'sosPhone', 25.4, 44.6, [], { sw: 18, sh: 6 }, ['téléphone de secours']);
      B.light(25.4 * T, 44.6 * T - 52, 40, '#ff8f3a', 0.9, { night: true, flicker: 0.3 });
      put(N.secours, ['concept'], 'cprDummy', 39.8, 53, [], { sw: 54, sh: 8 }, ['mannequin de secourisme', 'mannequin']);
      put(N.secours, ['concept'], 'secTable', 6.8, 53.4, ['mat'], { sw: 36, sh: 8 }, ['tapis isolant']);
      put(N.secours, ['concept'], 'secTable', 27.4, 53.6, ['bandage'], { sw: 36, sh: 8 }, ['bande élastique']);
      put(N.secours, ['concept'], 'secTable', 13.8, 45, ['kit'], { sw: 36, sh: 8 }, ['trousse de secours']);
      put(N.secours, ['concept'], 'secPanel', 42, 45.4, ['diploma'], { sw: 34, sh: 6 }, ['diplôme encadré']);
      put(N.secours, ['secret'], 'secTable', 41.6, 49.8, ['heli'], { sw: 36, sh: 8 }, ['hélicoptère miniature']);
      put(N.secours, ['jeu'], 'arcade', 19, 44.6, ['#e25a5a'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.secours, ['defi'], 'chalkboard', 36.4, 44.2, [11], { sw: 50, sh: 8 }, ['quiz']);
      put(N.secours, ['experience', 'ressource'], 'noticeBoard', 33.6, 54.2, [41], { sw: 40, sh: 8 }, ['formation']);
      slot(N.secours, ['ressource'], HIKE(24.6, 55.4, [['SECOURS', '0H02'], ['HÉLISURFACE', '0H03']]), ['temps']);
      put(N.secours, ['objet'], 'chest', 18.6, 48.2, ['#d8443a'], { sw: 18, sh: 6 });
      B.prop('barrel', 2.6, 50.4, [], { sw: 14, sh: 6 }); B.prop('logPile', 10.8, 49.8, [5], { sw: 40, sh: 8 });
      anim(43.6, 53.6, ART.windsock(), { fps: 4, ax: 7, ay: 57, sw: 6, sh: 5 });
      for (const [x, y] of [[27.6, 45.8], [36.4, 45.8], [27.6, 50.6], [36.4, 50.6]]) lamp(x, y);
      npcSlot(N.secours, 22.6, 48, 'stand', { dir: 'left' }); npcSlot(N.secours, 30.4, 52.4, 'stand', { dir: 'up' }); npcSlot(N.secours, 14, 51, 'wander', { area: [4, 50, 18, 3] });
      B.npc({ id: 'ss-1', x: 37.6, y: 52.8, role: 'stand', dir: 'left', seed: 1121, look: Object.assign(ART.randomLook(1121), { top: '#d8443a', topStyle: 'jacket' }) });
      B.npc({ id: 'ss-2', x: 35.6, y: 48.4, role: 'stand', dir: 'left', seed: 1122, look: Object.assign(ART.randomLook(1122), { top: '#d8443a', topStyle: 'jacket', hat: 'cap' }) });
      B.npc({ id: 'ss-3', x: 9, y: 53.8, role: 'stand', dir: 'left', seed: 1123 });
      B.gates.push({ req: N.root, opens: N.secours, x: 21.5, y: E2[21] + 2.7, kind: 'h', len: 96, label: 'La Cabane des Secours' });
      B.zone({ x: 0, y: 40, w: 46, h: 18, name: 'La Cabane des Secours', node: N.secours });

      /* ============ LA TOUR DES CARTOGRAPHES (2) ============ */
      const tour = B.building(53.2, 51.6, { w: 96, wallH: 120, roof: 'slate', wall: 'stone', sign: 'CARTES', signStyle: 'wood', door: 'single', windows: 1, seed: 321, antenna: 1 });
      slot(N.carte, ['ressource', 'experience'], tour, ['carte', 'cartographe', 'lecture', 'atelier']);
      const atel = B.building(57.4, 51.6, { w: 160, wallH: 64, roof: 'tile', roofRamp: 'roofB', wall: 'plaster', wallColor: '#d9c9a8', sign: 'ATELIER', signStyle: 'board', signColor: '#2f4f6f', door: 'glass', shop: true, windows: 2, seed: 323, extras: ['plants'] });
      slot(N.carte, ['experience', 'ressource'], atel, ['atelier', 'course d\'orientation', 'sortie']);
      slot(N.carte, ['concept'], B.sprite(74, 47.8, ART.orientBig(), { sw: 56, sh: 12 }), ['table d\'orientation', 'relief', 'lire le relief']);
      put(N.carte, ['concept'], 'secTable', 82.4, 50.8, ['ruler'], { sw: 36, sh: 8 }, ['règle graduée']);
      put(N.carte, ['concept'], 'secTable', 86.8, 50.8, ['map'], { sw: 36, sh: 8 }, ['carte déroulée']);
      put(N.carte, ['concept'], 'secTable', 82.4, 54.2, ['protractor'], { sw: 36, sh: 8 }, ['rapporteur de cuivre']);
      put(N.carte, ['concept'], 'secTable', 86.8, 54.2, ['tracing'], { sw: 36, sh: 8 }, ['crayon et calque']);
      put(N.carte, ['concept'], 'secPanel', 68.6, 45.4, ['legend'], { sw: 34, sh: 6 }, ['légende encadrée']);
      put(N.carte, ['concept'], 'compassStand', 79.8, 46.8, [], { sw: 30, sh: 8 }, ['boussole de laiton']);
      put(N.carte, ['concept'], 'secTable', 61.6, 55.4, ['relief'], { sw: 36, sh: 8 }, ['maquette en relief']);
      put(N.carte, ['secret'], 'secPanel', 52.8, 55.4, ['oldmap'], { sw: 34, sh: 6 }, ['carte ancienne encadrée']);
      put(N.carte, ['jeu'], 'arcade', 70.6, 54.4, ['#52f2ff'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.carte, ['defi'], 'chalkboard', 57.4, 44.6, [13], { sw: 50, sh: 8 }, ['quiz']);
      put(N.carte, ['ressource', 'experience'], 'noticeBoard', 63.6, 44.8, [51], { sw: 40, sh: 8 }, ['carte']);
      put(N.carte, ['ressource', 'experience'], 'secTable', 86.4, 45.6, ['folded'], { sw: 36, sh: 8 }, ['carte', 'livret']);
      slot(N.carte, ['ressource'], HIKE(68.4, 56, [['CARTOGRAPHES', '0H05'], ['BELVÉDÈRE', '0H30']]), ['temps']);
      put(N.carte, ['objet'], 'chest', 76.4, 54.6, ['#c9a86a'], { sw: 18, sh: 6 });
      B.string(80.4 * T, 48.6 * T, 89.4 * T, 48.6 * T, { sag: 12, cols: ['#ffd84f', '#fff6e8'] });
      lantern(80.2, 48.8); lantern(89.6, 48.8);
      B.prop('bench', 70.6, 48.8, [], { sw: 32, sh: 6 }); B.prop('bench', 76.8, 50.8, [], { sw: 32, sh: 6 });
      B.prop('telescope', 89.2, 45.4, [], { sw: 14, sh: 6 }); B.prop('flightCase', 52.4, 52.4, [2], { sw: 26, sh: 8 });
      npcSlot(N.carte, 76.4, 52.6, 'stand', { dir: 'left' }); npcSlot(N.carte, 84.6, 52.4, 'stand', { dir: 'down' }); npcSlot(N.carte, 64, 53.4, 'wander', { area: [58, 52.6, 14, 1.6] });
      B.npc({ id: 'sc-1', x: 70.6, y: 49, role: 'sit', seed: 1131 });
      B.npc({ id: 'sc-2', x: 82.4, y: 49.4, role: 'browse', dir: 'up', seed: 1132, look: Object.assign(ART.randomLook(1132), { glasses: true }) });
      B.gates.push({ req: N.root, opens: N.carte, x: 65.5, y: E2[65] + 2.7, kind: 'h', len: 96, label: 'La Tour des Cartographes' });
      B.zone({ x: 50, y: 40, w: 42, h: 18, name: 'La Tour des Cartographes', node: N.carte });

      /* ============ LE BELVÉDÈRE DES TRACES (4) ============ */
      slot(N.gpx, ['concept'], B.sprite(61.4, 27.8, ART.relayMast(), { sw: 34, sh: 12 }), ['antenne du belvédère', 'antenne']);
      B.light(61.4 * T, 27.8 * T - 146, 50, '#ff4a4a', 1, { night: true, flicker: 0.5 });
      put(N.gpx, ['concept'], 'bigWatch', 74.4, 28, [], { sw: 22, sh: 6 }, ['câble de montre', 'montre']);
      B.light(74.4 * T, 28 * T - 20, 36, '#52f2ff', 0.7, { night: true });
      put(N.gpx, ['concept'], 'bell', 56.4, 36.6, [], { sw: 26, sh: 6 }, ['cloche d\'alerte']);
      put(N.gpx, ['concept'], 'secTable', 82.6, 28.2, ['folded'], { sw: 36, sh: 8 }, ['carte papier pliée']);
      put(N.gpx, ['concept'], 'woodSat', 87, 33.4, [], { sw: 40, sh: 10 }, ['satellite de bois']);
      put(N.gpx, ['concept'], 'coBeacon', 68.4, 35.2, [], { sw: 6, sh: 4 }, ['balise orange et blanche', 'balise']);
      put(N.gpx, ['concept'], 'stoneTablet', 57.8, 32, [], { sw: 22, sh: 6 }, ['tablette de pierre']);
      for (const [x, y] of [[88.6, 24.2], [86.4, 37.2], [53.4, 26.4], [66, 24.8]]) B.prop('coBeacon', x, y, [], { sw: 6, sh: 4 });
      put(N.gpx, ['secret'], 'secTable', 67.2, 28.6, ['sat'], { sw: 36, sh: 8 }, ['satellite miniature']);
      put(N.gpx, ['jeu'], 'arcade', 87.4, 28.6, ['#a66bff'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.gpx, ['defi'], 'chalkboard', 82.6, 37, [15], { sw: 50, sh: 8 }, ['quiz']);
      put(N.gpx, ['ressource', 'experience'], 'noticeBoard', 71.8, 36.8, [61], { sw: 40, sh: 8 }, ['course d\'orientation', 'trace']);
      put(N.gpx, ['ressource', 'experience'], 'noticeBoard', 52.4, 36.4, [63], { sw: 40, sh: 8 }, ['course d\'orientation']);
      put(N.gpx, ['experience', 'ressource'], 'telescope', 72.4, 21.4, [], { sw: 14, sh: 6 }, ['regarder']);
      put(N.gpx, ['ressource'], 'telescope', 81.6, 21.4, [], { sw: 14, sh: 6 }, ['regarder']);
      slot(N.gpx, ['ressource'], HIKE(75.6, 36.8, [['BELVÉDÈRE', '0H05'], ['COL DES NUAGES', '0H40']]), ['temps']);
      put(N.gpx, ['objet'], 'chest', 89, 31, ['#52a8ff'], { sw: 18, sh: 6 });
      B.sprite(70.2, 20.8, ART.handrail(448), { sw: 448, sh: 4, sx: 224, shadow: false });
      B.prop('bench', 77, 24.6, [], { sw: 32, sh: 6 });
      lantern(70.2, 25.8, '#bfe0ff'); lantern(85, 25.8, '#bfe0ff');
      marmot(56.4, 23.6, 0.5); marmot(88.4, 26.2, 0.35); marmot(64.2, 34.4, 0.45);
      npcSlot(N.gpx, 78.6, 23.2, 'stand', { dir: 'up' }); npcSlot(N.gpx, 64.2, 32, 'stand', { dir: 'left' }); npcSlot(N.gpx, 69, 30.4, 'wander', { area: [64, 29.6, 12, 2.4] });
      runner('sg-r1', [[79.5, 37], [78, 33.6], [72, 30.6], [62, 31.4], [54, 32.4], [62, 31.4], [72, 30.6], [78, 33.6]], 85, 1141, { top: '#ff7a20', hat: 'cap' });
      B.npc({ id: 'sg-2', x: 76, y: 22.6, role: 'browse', dir: 'up', seed: 1142 });
      B.npc({ id: 'sg-3', x: 80, y: 24.8, role: 'wander', area: [71, 22.6, 13, 2.4], seed: 1143, look: Object.assign(ART.randomLook(1143), { backpack: '#ffd84f' }) });
      B.prop('picnic', 60.4, 35.6, [], { sw: 40, sh: 10 }); B.npc({ id: 'sg-4', x: 60.4, y: 35.8, role: 'sit', seed: 1144 });
      for (const [x, y, s, r] of [[66.4, 37.4, 37, 14], [53.6, 29.4, 39, 12], [84.4, 30.4, 41, 11]]) B.sprite(x, y, ART.rock(s, r), { sw: r * 2, sh: 8 });
      B.gates.push({ req: N.carte, opens: N.gpx, x: 79.5, y: E4[79] + 2.7, kind: 'h', len: 96, label: 'Le Belvédère des Traces' });
      B.zone({ x: 50, y: 15, w: 42, h: 25, name: 'Le Belvédère des Traces', node: N.gpx });

      /* ============ LE COL DES NUAGES (4 et 6) ============ */
      slot(N.meteo, ['concept'], anim(24.4, 21.4, ART.bigWindsock(), { fps: 4, ax: 9, ay: 110, sw: 18, sh: 8 }), ['manche à air']);
      const obs = B.building(4.2, 23.4, { w: 128, wallH: 48, roofD: 34, roof: 'metal', wall: 'stone', sign: 'MÉTÉO', signStyle: 'board', signColor: '#2f4f8a', windows: 2, seed: 331, dish: 1 });
      slot(N.meteo, ['experience', 'ressource'], obs, ['météo', 'prévision', 'observatoire']);
      put(N.meteo, ['concept'], 'instrument', 10, 23.6, ['baro'], { sw: 6, sh: 5 }, ['baromètre mural', 'baromètre']);
      put(N.meteo, ['concept'], 'lightningRod', 37.2, 20.6, [], { sw: 8, sh: 5 }, ['paratonnerre']);
      slot(N.meteo, ['concept'], anim(32.6, 22.8, ART.weathervane(), { fps: 1.2, ax: 20, ay: 84, sw: 14, sh: 6 }), ['girouette']);
      put(N.meteo, ['concept'], 'sundial', 33.6, 36.4, [], { sw: 24, sh: 8 }, ['cadran solaire']);
      put(N.meteo, ['concept'], 'packBench', 26.8, 36.6, [], { sw: 44, sh: 8 }, ['sac ouvert sur un banc']);
      slot(N.meteo, ['concept'], B.sprite(9.4, 35.4, ART.mistBank(3, 160), { solid: false, shadow: false }), ['nappe de brume', 'brouillard']);
      B.sprite(39.4, 30, ART.mistBank(5, 120), { solid: false, shadow: false }); B.sprite(20, 19.4, ART.mistBank(7, 130), { solid: false, shadow: false });
      put(N.meteo, ['secret'], 'splitTree', 5, 31.4, [], { sw: 22, sh: 8 }, ['arbre fendu']);
      put(N.meteo, ['jeu'], 'arcade', 40, 23.2, ['#ffd84f'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.meteo, ['defi'], 'chalkboard', 19.6, 37.2, [17], { sw: 50, sh: 8 }, ['quiz']);
      put(N.meteo, ['ressource', 'experience'], 'secPanel', 13.6, 23.4, ['meteo'], { sw: 34, sh: 6 }, ['bulletin', 'prévision']);
      put(N.meteo, ['experience', 'ressource'], 'noticeBoard', 40.8, 37, [71], { sw: 40, sh: 8 }, ['sortie']);
      put(N.meteo, ['ressource', 'experience'], 'noticeBoard', 9.4, 37.4, [73], { sw: 40, sh: 8 }, ['sécurité']);
      put(N.meteo, ['ressource'], 'weatherHut', 20.6, 23.4, [], { sw: 24, sh: 6 }, ['abri météo']);
      put(N.meteo, ['ressource'], 'telescope', 42.6, 20.4, [], { sw: 14, sh: 6 }, ['regarder', 'nuages']);
      slot(N.meteo, ['ressource'], HIKE(11.6, 30.6, [['COL DES NUAGES', '0H10'], ['GLACIER', '1H00']]), ['temps']);
      put(N.meteo, ['objet'], 'chest', 42.4, 29.4, ['#e8e2d6'], { sw: 18, sh: 6 });
      for (const [x, y, s] of [[35, 23.6, 13], [44, 25.6, 15], [6.4, 28.6, 17], [30.6, 29.6, 19]]) B.prop('cairn', x, y, [s], { sw: 16, sh: 6 });
      marmot(36.6, 32.6, 0.4); marmot(22.2, 29.6, 0.6); marmot(8.4, 19.4, 0.5);
      npcSlot(N.meteo, 24.6, 23, 'stand', { dir: 'down' }); npcSlot(N.meteo, 30.4, 34.6, 'stand', { dir: 'left' }); npcSlot(N.meteo, 18, 33, 'wander', { area: [12, 31.6, 24, 2] });
      runner('sm-r1', [[44, 32.4], [34, 33], [24, 32], [16, 30.4], [15, E6[15] + 2.6], [15, E6[15] - 0.6], [18, 21.6], [22, 19.4], [28, 18.4], [30.6, E8[31] + 2], [28, 18.4], [22, 19.4], [18, 21.6], [15, E6[15] - 0.6], [15, E6[15] + 2.6], [16, 30.4], [24, 32], [34, 33]], 80, 1151, { top: '#e8402e', hat: 'beanie' });
      B.npc({ id: 'sm-2', x: 33, y: 24.2, role: 'stand', dir: 'up', seed: 1152, look: Object.assign(ART.randomLook(1152), { hat: 'bucket', topStyle: 'jacket' }) });
      // alpage du col : cabane de berger, vaches, blocs
      B.building(27.6, 30.8, { w: 96, wallH: 40, roofD: 30, roof: 'slate', wall: 'stone', windows: 1, seed: 333, chimney: 1 });
      B.emitter({ kind: 'smoke', x: 27.6 * T + 70, y: 30.8 * T - 82, rate: 0.6 });
      B.prop('logPile', 32.6, 30.6, [7], { sw: 40, sh: 8 });
      B.animal({ kind: 'cow', x: 18, y: 35.4 }); B.animal({ kind: 'cow', x: 36.4, y: 34.4, col: '#f3ead6' }); B.animal({ kind: 'cow', x: 12, y: 33.6 });
      for (const [x, y, s, r] of [[22.6, 29, 31, 16], [38.6, 28.6, 33, 13], [14.4, 36.2, 35, 12]]) B.sprite(x, y, ART.rock(s, r), { sw: r * 2, sh: 8 });
      B.gates.push({ req: N.gpx, opens: N.meteo, x: 51.3, y: 34.1, kind: 'v', len: 96, label: 'Le Col des Nuages' });
      B.zone({ x: 0, y: 15, w: 46, h: 25, name: 'Le Col des Nuages', node: N.meteo });

      /* ============ LE SEUIL DES GLACIERS (8) ============ */
      B.rect(22, 0, 70, 2, M.SNOW);
      B.decal(ART.glacier(2240), 22 * T, -0.4 * T, 1);
      for (const [x, s, w] of [[57, 2, 120], [72, 3, 110], [85.6, 4, 96], [38, 5, 80]]) { const e = B.sprite(x, 6.2, ART.serac(s, w), { sw: w - 10, sh: 10 }); if (x === 72) slot(N.alpi, ['concept'], e, ['front du glacier', 'glacier']); }
      for (const [x, y, s] of [[40, 8, 1], [62, 12, 2], [77, 8.6, 3], [52, 6.6, 4], [26, 6.4, 5]]) B.decal(ART.crevasse(s, 90), x * T, y * T, 1);
      const refH = B.building(29.6, 10.2, { w: 128, wallH: 48, roofD: 34, roof: 'slate', wall: 'stone', sign: 'REFUGE DU SEUIL', signStyle: 'wood', windows: 1, seed: 341, chimney: 1 });
      slot(N.alpi, ['experience', 'ressource'], refH, ['refuge', 'cordée', 'stage', 'guide']);
      B.emitter({ kind: 'smoke', x: refH.x + 26, y: refH.y - 100, rate: 0.8 });
      put(N.alpi, ['concept'], 'iceAxe', 43.4, 8.6, [], { sw: 8, sh: 5 }, ['piolet planté', 'piolet']);
      put(N.alpi, ['concept'], 'ropeCoil', 51.6, 12.4, [], { sw: 26, sh: 6 }, ['corde lovée', 'corde']);
      put(N.alpi, ['concept'], 'secPanel', 64, 9, ['avalanche'], { sw: 34, sh: 6 }, ['panneau d\'avalanche', 'avalanche']);
      put(N.alpi, ['concept'], 'secPanel', 25.6, 12.4, ['guides'], { sw: 34, sh: 6 }, ['plaque de compagnie']);
      put(N.alpi, ['concept'], 'secTable', 39.4, 12.4, ['topo'], { sw: 36, sh: 8 }, ['topo-guide usé', 'topo']);
      put(N.alpi, ['concept'], 'secTable', 20.4, 11.2, ['clock'], { sw: 36, sh: 8 }, ['réveil de refuge', 'réveil']);
      put(N.alpi, ['secret'], 'bronzeStatue', 81.4, 12.6, [], { sw: 30, sh: 8 }, ['statue de bronze']);
      put(N.alpi, ['secret'], 'secTable', 88.2, 12.6, ['badge'], { sw: 36, sh: 8 }, ['insigne de guide']);
      put(N.alpi, ['objet'], 'chest', 68.6, 12.6, ['#52a8ff'], { sw: 18, sh: 6 });
      put(N.alpi, ['objet'], 'ropeCoil', 58.4, 12.6, ['#c9a86a'], { sw: 26, sh: 6 });
      put(N.alpi, ['jeu'], 'arcade', 75.8, 12.4, ['#52f2ff'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.alpi, ['defi'], 'chalkboard', 14.6, 9.4, [19], { sw: 50, sh: 8 }, ['quiz']);
      put(N.alpi, ['experience', 'ressource'], 'noticeBoard', 87, 8.8, [81], { sw: 40, sh: 8 }, ['alpinisme', 'stage']);
      put(N.alpi, ['ressource', 'experience'], 'noticeBoard', 8.6, 12.2, [83], { sw: 40, sh: 8 }, ['club alpin']);
      slot(N.alpi, ['ressource', 'experience'], HIKE(44, 12.8, [['GLACIER', '0H10'], ['REFUGE', '0H05']]), ['temps']);
      for (const [x, y, c] of [[54.6, 8.6, '#e8402e'], [61, 9.4, '#ffd84f'], [74.6, 9, '#e8402e'], [83.4, 9.2, '#52a8ff']]) B.prop('flag', x, y, [c, ''], { sw: 4, sh: 4, fps: 3 });
      for (const [x, y, s] of [[18.4, 6.6, 21], [4.4, 8, 23], [70.6, 7.6, 25], [34.8, 12.6, 27]]) B.prop('cairn', x, y, [s], { sw: 16, sh: 6 });
      npcSlot(N.alpi, 54.2, 12.2, 'stand', { dir: 'right' }); npcSlot(N.alpi, 66.4, 11.4, 'stand', { dir: 'left' }); npcSlot(N.alpi, 32.4, 11.6, 'stand', { dir: 'down' });
      // cordée sur le glacier
      for (let k = 0; k < 3; k++) runner('sa-c' + k, [[52 + k * 1.4, 10.8], [66 + k * 1.4, 10.4], [80 + k * 1.4, 10.6], [66 + k * 1.4, 10.4]], 34, 1161 + k, { top: ['#e8402e', '#ffd84f', '#3f7aa0'][k], topStyle: 'jacket', hat: 'beanie', backpack: '#2c2c3a', bottom: 'pants' });
      headlamp([[52, 10.8], [66, 10.4], [80, 10.6]], 34, 0); headlamp([[53.4, 10.8], [67.4, 10.4], [81.4, 10.6]], 34, 0);
      headlamp([[30.6, 18.4], [28, 18.4], [22, 19.4], [18, 21.6], [15, 23]], 40, 120); headlamp([[79.5, 37], [78, 33.6], [72, 30.6], [62, 31.4]], 50, 200);
      B.gates.push({ req: N.meteo, opens: N.alpi, x: 31.5, y: E8[31] + 2.7, kind: 'h', len: 96, label: 'Le Seuil des Glaciers' });
      B.zone({ x: 0, y: 0, w: 92, h: 15, name: 'Le Seuil des Glaciers', node: N.alpi });

      /* sorties, arrivée */
      R.exits.push({ x: 0, y: 62.6, w: 2, h: 5, to: 'trail-terrain', label: 'Massif des Mille Sentiers' });
      R.exits.push({ x: 90, y: 64.6, w: 2, h: 5, to: 'trail-courses', label: 'Terres des Dossards' });
      R.exits.push({ x: 40, y: 74.6, w: 8, h: 1.4, to: 'planete', label: 'Reprendre la navette' });
      R.spawn = { x: 44 * T, y: 71.6 * T };

      /* ============ VÉGÉTATION ET ROCHERS ============ */
      B.forestFill(0.7, ['leafB', 'leaf'], 0.7);
      const keep = [[22, 60, 34, 16], [26, 43, 18, 12], [66, 44, 26, 12], [68, 20, 20, 9], [60, 69, 30, 7], [2, 17, 40, 8], [14, 4, 80, 10]];
      const busy = (x, y) => npcSlots.concat(R.npcs).some(n => Math.hypot(n.x - x, n.y - y) < 1.8) || S.some(s => Math.hypot(s.ent.x / T - x, s.ent.y / T - y) < 1.6);
      B.scatter(2, 1, 88, 73, 330, 2.2, (x, y) => {
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3]) && rng() < 0.85) return;
        if (busy(x, y)) return;
        const h = WORLD.heightAt(R, x * T, y * T); const r = rng();
        if (h >= 8) { if (r < 0.7) B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 14)), { sw: 16, sh: 6, shadow: false }); else if (r < 0.8) B.pine(x, y, { kind: 'leafB', h: rng.int(50, 70) }); }
        else if (h >= 4) { if (r < 0.32) B.pine(x, y, { kind: 'leafB', h: rng.int(64, 96) }); else if (r < 0.75) B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 13)), { sw: 16, sh: 6, shadow: false }); else B.bush(x, y, { r: 8, kind: 'leafB' }); }
        else if (r < 0.5) B.pine(x, y, { kind: rng() < 0.6 ? 'leafB' : 'leaf' });
        else if (r < 0.65) B.tree(x, y, { kind: 'leafB', r: rng.int(30, 44) });
        else if (r < 0.88) B.bush(x, y, { r: rng.int(8, 12), kind: 'leafB', flowers: rng() < 0.25 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#9fb8ff']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 11)), { sw: 14, sh: 6, shadow: false });
      }, [M.GRASS, M.FOREST, M.MEADOW, M.MOSS, M.SCREE, M.ROCK, M.SNOW]);
      // pied des falaises : blocs éboulés et buissons
      for (let x = 1; x < W - 1; x++) for (const E of [E2, E4, E6]) {
        if (Math.abs(x - 47.5) < 3.5 || (E === E6 && x > 44)) continue;
        if (rng() < 0.2) { const y = E[x] + 2.5 + rng() * 0.4; const m = B.get(x, Math.floor(y)); if ([M.GRASS, M.MOSS, M.MEADOW, M.SCREE].includes(m) && !busy(x, y) && !R.solids.some(s => Math.abs(s.x + s.w / 2 - x * T) < s.w / 2 + 12 && Math.abs(s.y - y * T) < 20)) { if (rng() < 0.6) B.sprite(x + rng() * 0.6, y, ART.rock(rng.int(1, 40), rng.int(5, 9)), { sw: 12, sh: 5, shadow: false }); else B.bush(x + 0.4, y, { r: rng.int(8, 10), kind: 'leafB', wide: 1.2 }); } }
      }
      for (let i = 0; i < 1200; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST && m !== M.MOSS) continue;
        if (rng() < 0.84) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.45); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.9 + rng() * 0.8, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff', '#c8a0ff'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
