/* Région « Les Crêtes de la Prudence » : branche Sécurité de la planète Trail.
   On monte en terrasses avec l'arbre : Refuge des Sages (0) → Cabane des Secours et Tour des Cartographes (2)
   → Belvédère des Traces (4) → Col des Nuages (4 puis 6, par le pont du torrent) → Seuil des Glaciers (8).
   Un torrent glaciaire descend au milieu et sépare les versants. */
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
      const W = 92, H = 72;
      const B = WORLD.builder({ id: 'trail-securite', planet: 'trail', branch: 'securite', name: 'Les Crêtes de la Prudence', W, H, seed: 7311 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = []; const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const npcSlots = B.npcSlots = []; const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const put = (node, kinds, name, x, y, args, o, tags) => slot(node, kinds, B.prop(name, x, y, args || [], o || {}), tags || []);
      const HIKE = (x, y, lines) => B.prop('hikeSign', x, y, [lines], { sw: 6, sh: 5 });
      const anim = (x, y, frames, o = {}) => { const f0 = frames[0]; return B.sprite(x, y, { frames, w: f0.width, h: f0.height, ax: o.ax != null ? o.ax : Math.round(f0.width / 2), ay: o.ay != null ? o.ay : f0.height - 3 }, o); };
      const hidden = (x, y) => { const e = B.sprite(x, y, { cv: ART.icon('concept'), w: 11, h: 11, ax: 5, ay: 11 }, { solid: false, shadow: false }); e.hidden = true; return e; };
      const fire = (x, y, r = 110) => { const f = ART.campfire(); const e = B.sprite(x, y, { frames: f.map(o => o.cv), glows: f.map(o => o.glow), w: 24, h: 26, ax: 12, ay: 24 }, { fps: 8, sw: 18, sh: 8 }); B.light(e.x, e.y - 10, r, '#ff9a4a', 1, { flicker: 0.12 }); B.emitter({ kind: 'fire', x: e.x, y: e.y - 12, rate: 4 }); return e; };
      const lantern = (x, y, c = '#ffcf7a') => { const l = B.prop('lanternPost', x, y, [c], { sw: 6, sh: 5 }); B.light(l.x + 10, l.y - 44, 74, c, 1.15, { night: true, flicker: 0.12 }); return l; };
      /* frontale qui suit un sentier (aller-retour), en px */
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

      /* ============ SOLS ET RELIEF ============ */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x, H - 1 - y); if (e < 1.6 + PX.fbm(x / 6, y / 6, 13, 2) * 2.4) B.set(x, y, M.FOREST); }
      const E8 = [], E6 = [], E4 = [], E2 = [];
      for (let x = 0; x < W; x++) {
        E8.push(10 + Math.round(PX.fbm(x / 6, 2, 41, 2) * 2)); E6.push(20 + Math.round(PX.fbm(x / 5, 4, 42, 2) * 2));
        E4.push(33 + Math.round(PX.fbm(x / 6, 6, 43, 2) * 2)); E2.push(50 + Math.round(PX.fbm(x / 6, 8, 44, 2) * 2));
      }
      // bords de falaise réguliers autour des escaliers (pas d'accès par le côté)
      for (const [E, x0] of [[E2, 20], [E2, 64], [E4, 78], [E6, 14], [E8, 30]]) for (let x = x0 - 3; x < x0 + 6; x++) E[x] = E[x0 + 1];
      for (let x = 0; x < W; x++) {
        B.heightRect(x, 0, 1, E2[x], 2); B.heightRect(x, 0, 1, E4[x], 4);
        if (x < 46) B.heightRect(x, 0, 1, E6[x], 6);
        B.heightRect(x, 0, 1, E8[x], 8);
      }
      // hauts : neige, roche, éboulis ; versants : alpages et éboulis
      B.rect(0, 0, W, 12, M.SNOW);
      B.blob(10, 4, 12, 7, M.ROCK, 0.4); B.blob(4, 9, 5, 3, M.ROCK, 0.4); B.blob(90, 8, 4, 4, M.ROCK, 0.4);
      for (let x = 0; x < W; x++) for (let y = 0; y < E8[x] + 4; y++) if (B.get(x, y) === M.FOREST) B.set(x, y, M.ROCK);
      B.blob(10, 16, 9, 4, M.SCREE, 0.3); B.blob(38, 15, 6, 3, M.ROCK, 0.4);
      B.blob(24, 28, 14, 5, M.MEADOW, 0.3, [M.GRASS]); B.blob(8, 29, 6, 3, M.SCREE, 0.3);
      B.blob(66, 26, 12, 6, M.MEADOW, 0.3, [M.GRASS]); B.blob(86, 18, 5, 3, M.SCREE, 0.35); B.blob(56, 17, 5, 2.5, M.ROCK, 0.4);
      B.blob(30, 40, 10, 4, M.MOSS, 0.3, [M.GRASS]); B.blob(84, 46, 6, 3, M.SCREE, 0.3); B.blob(58, 39, 6, 3, M.MOSS, 0.3, [M.GRASS]);
      B.blob(8, 67, 7, 4, M.MEADOW, 0.3, [M.GRASS]); B.blob(78, 68, 9, 3, M.MEADOW, 0.3, [M.GRASS]);
      // lisières hautes : roche plutôt que forêt au-dessus du premier versant
      for (let y = 0; y < 50; y++) for (const x of [0, 1, 90, 91]) if (B.get(x, y) === M.FOREST && y < 34) B.set(x, y, M.ROCK);

      for (let y = 56; y < 72; y++) for (let x = 20; x < 62; x++) if (B.get(x, y) === M.FOREST && !(y > 70 && (x < 36 || x > 54))) B.set(x, y, M.GRASS);
      /* torrent glaciaire */
      B.blob(47.5, 6.4, 3, 1.6, M.WATER, 0.2);
      B.path([[47.5, 7], [47.6, 14], [48, 20], [47.4, 27], [47.6, 33], [47.8, 40], [47.3, 46], [47.6, 52], [48.4, 56]], 3.2, M.WATER);
      B.blob(50.5, 58.2, 4.6, 2.6, M.WATER, 0.25);
      for (let y = 8; y < 57; y++) for (const dx of [-3, 3]) { const x = 47 + dx + (dx > 0 ? 1 : 0); const m = B.get(x, y); if ((m === M.GRASS || m === M.MEADOW || m === M.MOSS) && rng() < 0.6) B.set(x, y, M.SAND); }
      B.blob(50.5, 58.2, 6.2, 3.8, M.MEADOW, 0.2, [M.GRASS]); B.blob(50.5, 58.2, 4.6, 2.6, M.WATER, 0.25);
      // ponts
      B.rect(44, 26, 6, 3, M.WOOD);        // Col des Nuages (gardé)
      B.rect(45, 8, 5, 2, M.WOOD);          // passerelle du glacier

      /* sols du bas : parking, place du refuge, sentiers */
      B.rect(38, 66, 14, 6, M.GRAVEL); B.path([[44, 72], [44, 68]], 4, M.ASPHALT);
      B.rect(24, 62, 22, 4, M.COBBLE); B.rect(26, 61, 18, 1, M.COBBLE);
      B.path([[44, 66], [40, 64.5]], 2.4, M.DIRT);
      B.path([[25, 64], [21.5, 60], [21.5, 54]], 2.4, M.DIRT);
      B.path([[21.5, 60], [12, 62], [4, 60.5], [0, 60.5]], 2.4, M.DIRT);
      B.path([[51, 67.5], [58, 64], [64, 60], [65.5, 54]], 2.4, M.DIRT);
      B.path([[64, 61], [74, 63], [84, 62.5], [92, 62.5]], 2.4, M.DIRT);
      B.disc(80, 68, 2.4, M.DIRT);
      // versant 2
      B.path([[21.5, 50], [21.5, 46], [16, 45.6], [10, 45.6]], 2.2, M.DIRT); B.path([[21.5, 46], [30, 44]], 2.2, M.DIRT);
      B.rect(28, 41, 8, 4, M.PLAZA);
      B.path([[65.5, 50], [66, 46], [72, 44], [79.5, 38]], 2.2, M.DIRT); B.path([[66, 47.6], [58, 47.6]], 2, M.DIRT);
      B.disc(74, 41.6, 3.2, M.PLAZA); B.rect(80, 43, 10, 5, M.COBBLE);
      // versant 4 : belvédère, col
      B.path([[79.5, 33], [78, 28], [72, 25], [62, 26], [54, 27.5], [50, 27.5]], 2.2, M.DIRT);
      B.rect(70, 17, 15, 5, M.WOOD);
      B.path([[44, 27.5], [34, 28], [24, 27], [16, 25], [15, 22]], 2.2, M.DIRT);
      B.path([[15, 20], [18, 17], [26, 16], [31, 13]], 2, M.DIRT);
      B.rect(4, 19, 6, 2, M.GRAVEL);
      // haut
      B.path([[31, 10], [36, 8], [44, 8.5], [52, 8], [66, 7.4], [80, 7.6], [88, 7]], 1.8, M.DIRT, [M.SNOW]);

      /* escaliers */
      B.stairs(20, E2[21], 3, 2);   // refuge → secours
      B.stairs(64, E2[65], 3, 2);   // refuge → cartes
      B.stairs(78, E4[79], 3, 2);   // cartes → belvédère
      B.stairs(14, E6[15], 3, 2);   // col bas → col haut
      B.stairs(30, E8[31], 3, 2);   // col haut → glacier

      /* cascades du torrent */
      for (const [e, hh] of [[E8[47], 4], [E4[47], 2], [E2[47], 2]]) {
        const wf = ART.waterfall(hh * T, 3 * T);
        B.ent({ type: 'sprite', x: 47.6 * T, y: (e + hh) * T + 10, frames: wf, fps: 8, ax: 1.5 * T, ay: hh * T + 10, z: 40 });
        B.emitter({ kind: 'smoke', x: 47.6 * T, y: (e + hh) * T + 6, rate: 3 });
      }

      /* ============ LE REFUGE DES SAGES (racine, niveau 0) ============ */
      const refuge = B.building(27, 61.6, { w: 256, wallH: 84, roof: 'slate', wall: 'stone', sign: 'REFUGE DES SAGES', signStyle: 'wood', door: 'double', doorW: 24, windows: 3, chimney: 1, flowerbox: 1, seed: 301, extras: ['plants'] });
      slot(N.root, ['experience', 'ressource'], refuge, ['refuge', 'sortie', 'stage']);
      B.emitter({ kind: 'smoke', x: refuge.x + 60, y: refuge.y - 156, rate: 1 });
      const dort = B.building(12.6, 58.8, { w: 128, wallH: 56, roof: 'slate', wall: 'stone', sign: 'DORTOIR', signStyle: 'wood', windows: 2, seed: 303, chimney: 1 });
      B.emitter({ kind: 'smoke', x: dort.x + 26, y: dort.y - 112, rate: 0.8 });
      const bell = B.sprite(38.6, 61.8, ART.refugeBell(), { sw: 54, sh: 12 });
      slot(N.root, ['concept'], bell, ['cloche', 'cloche du refuge', 'heure de retour', 'demi-tour']);
      const carnet = put(N.root, ['concept'], 'secTable', 31.6, 64.6, ['book'], { sw: 36, sh: 8 }, ['carnet du refuge']);
      const nums = put(N.root, ['concept'], 'secPanel', 42.6, 65.2, ['112'], { sw: 34, sh: 6 }, ['plaque des numéros']);
      const ut = put(N.root, ['concept'], 'secPanel', 24, 57.8, ['uturn'], { sw: 34, sh: 6 }, ['panneau demi-tour']);
      const mir = put(N.root, ['concept'], 'foldMirror', 59.4, 62.2, [], { sw: 8, sh: 5 }, ['miroir du refuge', 'miroir']);
      const tel = put(N.root, ['concept'], 'oldPhone', 25.2, 62.4, [], { sw: 8, sh: 5 }, ['vieux combiné']);
      const banc = put(N.root, ['concept'], 'bench', 54.2, 61.8, [], { sw: 32, sh: 6 }, ['banc solitaire']);
      const sif = put(N.root, ['concept'], 'whistlePost', 36, 65.4, [], { sw: 6, sh: 5 }, ['sifflet orange', 'sifflet']);
      const booth = B.prop('phoneBooth', 9.8, 57.4, [], { sw: 22, sh: 8 }); slot(N.root, ['secret'], booth, ['vieux combiné téléphonique', 'téléphonique']);
      put(N.root, ['jeu'], 'arcade', 45.6, 63.2, ['#ff8f3a'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.root, ['defi'], 'chalkboard', 34.6, 69.6, [7], { sw: 50, sh: 8 }, ['quiz']);
      put(N.root, ['experience', 'ressource'], 'noticeBoard', 28.2, 69.6, [21], { sw: 40, sh: 8 }, ['sortie', 'stage']);
      slot(N.root, ['ressource'], HIKE(46.6, 67.2, [['REFUGE', '0H05'], ['CARTES', '0H25'], ['GLACIER', '3H30']]), ['temps']);
      slot(N.root, ['ressource'], B.prop('busStop', 37.4, 71.2, [], { sw: 66, sh: 8 }), ['navette']);
      put(N.root, ['objet'], 'chest', 56.6, 69.6, ['#e6c06a'], { sw: 18, sh: 6 });
      // terrasse : tables, guirlande, lanternes
      B.prop('picnic', 26.6, 67.4, [], { sw: 40, sh: 10 }); B.prop('picnic', 40, 68.8, [], { sw: 40, sh: 10 });
      B.string(27 * T, 61.6 * T - 60, 35.4 * T, 61.6 * T - 60, { sag: 16, cols: ['#ffd84f', '#fff6e8', '#ff8f3a'] });
      for (const [x, y] of [[24.2, 66], [45.8, 61.6], [33, 61.9]]) lantern(x, y);
      B.prop('logPile', 14, 64, [3], { sw: 40, sh: 8 }); B.prop('barrel', 21, 62.2, [], { sw: 14, sh: 6 });
      B.prop('bike', 47.6, 66.8, ['#e25a5a'], { sw: 26, sh: 6 }); B.sprite(41, 70.4, ART.van('#2f4f8a'), { sw: 70, sh: 14 });
      B.prop('car', 49.6, 71.4, ['#e8a040', 4], { sw: 56, sh: 12 });
      for (const [x, y, s] of [[18, 56.6, 3], [57.6, 56.2, 5], [5.4, 57.8, 7], [70.4, 58.4, 9], [86, 60, 11]]) B.prop('cairn', x, y, [s], { sw: 16, sh: 6 });
      // pâturage ouest
      B.sprite(2.4, 64.4, ART.fence(4, 'wood'), { sw: 128, sh: 6, sx: 64, shadow: false });
      B.sprite(2.4, 70.6, ART.fence(4, 'wood'), { sw: 128, sh: 6, sx: 64, shadow: false });
      B.sprite(14.4, 68, ART.pastureGate(), { sw: 4, sh: 4, shadow: false });
      for (let k = 0; k < 3; k++) B.animal({ kind: 'cow', x: 5 + k * 3, y: 67 + (k % 2) * 1.6, col: k === 1 ? '#f3ead6' : null });
      // bivouac est
      for (const [x, y, c] of [[74.6, 67.4, '#e8a040'], [84.6, 66.8, '#3f7a55'], [78.4, 70.4, '#e25a5a']]) B.sprite(x, y, ART.tent(c), { sw: 56, sh: 14 });
      fire(80, 68.2);
      B.npc({ id: 'sb1', x: 78.6, y: 68.6, role: 'sit', seed: 1101 }); B.npc({ id: 'sb2', x: 81.4, y: 68.6, role: 'sit', seed: 1102 });
      slot(N.root, ['ressource'], HIKE(88.4, 61, [['TERRES DES DOSSARDS', '1H40']]), ['temps']);
      slot(N.root, ['experience'], HIKE(3.6, 58.8, [['MILLE SENTIERS', '2H10']]), ['sortie']);
      B.decal(ART.puddle(4), 43 * T, 66.4 * T, 0.8);
      B.animal({ kind: 'duck', x: 51, y: 58.4, n: 3, spread: 50 }); B.animal({ kind: 'cat', x: 29.6, y: 62.8, col: '#7a5a3a' });
      npcSlot(N.root, 37.4, 63.4, 'stand', { dir: 'down' }); npcSlot(N.root, 27.2, 63.2, 'stand', { dir: 'right' }); npcSlot(N.root, 44, 69, 'wander', { area: [38, 66, 13, 4] });
      B.npc({ id: 'sr-sit1', x: 26.6, y: 67.6, role: 'sit', seed: 1103 }); B.npc({ id: 'sr-sit2', x: 40, y: 69, role: 'sit', seed: 1104 });
      B.npc({ id: 'sr-sit3', x: 54.2, y: 62, role: 'sit', seed: 1105 });
      B.npc({ id: 'sr-w1', x: 30, y: 64, role: 'wander', area: [24, 62, 22, 4], seed: 1106, look: Object.assign(ART.randomLook(1106), { backpack: '#e25a5a', hat: 'bucket' }) });
      B.npc({ id: 'sr-w2', x: 70, y: 62, role: 'wander', area: [58, 60, 30, 5], seed: 1107, look: Object.assign(ART.randomLook(1107), { backpack: '#3f7a55' }) });
      B.npc({ id: 'sr-w3', x: 12, y: 61, role: 'wander', area: [4, 58, 16, 5], seed: 1108 });
      runner('sr-r1', [[2, 60.5], [12, 62], [21.5, 60], [25, 64], [40, 64.5], [44, 66], [51, 67.5], [58, 64], [64, 61], [74, 63], [84, 62.5], [74, 63], [64, 61], [58, 64], [51, 67.5], [44, 66], [40, 64.5], [25, 64], [21.5, 60], [12, 62]], 110, 1109, { top: '#ff8f3a', hat: 'cap' });
      runner('sr-r2', [[88, 62.5], [74, 63], [64, 61], [58, 64], [51, 67.5], [58, 64], [64, 61], [74, 63]], 95, 1110, { top: '#52a8ff' });
      headlamp([[2, 60.5], [12, 62], [21.5, 60], [25, 64], [40, 64.5]], 70, 0); headlamp([[88, 62.5], [74, 63], [64, 61], [58, 64], [51, 67.5]], 60, 400);
      B.zone({ x: 0, y: 53, w: 92, h: 19, name: 'Le Refuge des Sages', node: N.root });

      /* ============ LA CABANE DES SECOURS (2) ============ */
      const cab = B.building(5, 43.6, { w: 160, wallH: 64, roof: 'tile', roofRamp: 'roofR', wall: 'wood', sign: 'SECOURS', signStyle: 'board', signColor: '#c0405a', door: 'double', windows: 2, seed: 311, extras: ['banner'], bannerColor: '#d8443a', chimney: 1 });
      slot(N.secours, ['experience', 'ressource'], cab, ['secours', 'formation', 'stage']);
      B.emitter({ kind: 'smoke', x: cab.x + 38, y: cab.y - 124, rate: 0.8 });
      const shel = B.sprite(15.6, 48.4, ART.stretcherShelter(), { sw: 86, sh: 12 });
      slot(N.secours, ['concept'], shel, ['brancard de bois', 'brancard']);
      B.decal(ART.helipad(64), 32 * T - 66, 42.6 * T - 34, 1);
      const heli = anim(32, 44, ART.helicopter(), { fps: 0, ax: 92, ay: 60, sw: 110, sh: 14 });
      slot(N.secours, ['experience'], heli, ['hélicoptère', 'secours', 'alerte']);
      put(N.secours, ['concept'], 'sosPhone', 25.4, 38.6, [], { sw: 18, sh: 6 }, ['téléphone de secours']);
      B.light(25.4 * T, 38.6 * T - 52, 40, '#ff8f3a', 0.9, { night: true, flicker: 0.3 });
      put(N.secours, ['concept'], 'cprDummy', 39, 46.6, [], { sw: 54, sh: 8 }, ['mannequin de secourisme', 'mannequin']);
      put(N.secours, ['concept'], 'secTable', 6.4, 47.4, ['mat'], { sw: 36, sh: 8 }, ['tapis isolant']);
      put(N.secours, ['concept'], 'secTable', 27, 47.6, ['bandage'], { sw: 36, sh: 8 }, ['bande élastique']);
      put(N.secours, ['concept'], 'secTable', 11, 39.4, ['kit'], { sw: 36, sh: 8 }, ['trousse de secours']);
      put(N.secours, ['concept'], 'secPanel', 41.2, 40.2, ['diploma'], { sw: 34, sh: 6 }, ['diplôme encadré']);
      put(N.secours, ['secret'], 'secTable', 6, 38.4, ['heli'], { sw: 36, sh: 8 }, ['hélicoptère miniature']);
      put(N.secours, ['jeu'], 'arcade', 18.4, 38.4, ['#e25a5a'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.secours, ['defi'], 'chalkboard', 36.6, 37.8, [11], { sw: 50, sh: 8 }, ['quiz']);
      put(N.secours, ['experience', 'ressource'], 'noticeBoard', 33.2, 49.2, [41], { sw: 40, sh: 8 }, ['formation']);
      slot(N.secours, ['ressource'], HIKE(24.6, 48.4, [['SECOURS', '0H02'], ['HÉLISURFACE', '0H03']]), ['temps']);
      put(N.secours, ['objet'], 'chest', 42.6, 44, ['#d8443a'], { sw: 18, sh: 6 });
      B.prop('barrel', 3.6, 45.6, [], { sw: 14, sh: 6 }); B.prop('logPile', 9.6, 49.8, [5], { sw: 40, sh: 8 });
      anim(42.6, 47.6, ART.windsock(), { fps: 4, ax: 7, ay: 57, sw: 6, sh: 5 });
      for (const [x, y] of [[28.4, 40.4], [35.4, 40.4], [28.4, 44.8], [35.4, 44.8]]) { const l = B.prop('lamp', x, y, ['classic'], { sw: 6, sh: 5, shadowW: 5 }); B.light(l.x, l.y - 40, 70, '#ffd9a0', 1.1, { night: true }); }
      npcSlot(N.secours, 22.6, 42.6, 'stand', { dir: 'left' }); npcSlot(N.secours, 30.4, 47.8, 'stand', { dir: 'up' }); npcSlot(N.secours, 13.6, 45.6, 'wander', { area: [4, 44, 18, 4] });
      B.npc({ id: 'ss-1', x: 37, y: 46.4, role: 'stand', dir: 'left', seed: 1121, look: Object.assign(ART.randomLook(1121), { top: '#d8443a', topStyle: 'jacket' }) });
      B.npc({ id: 'ss-2', x: 34.6, y: 43.2, role: 'stand', dir: 'left', seed: 1122, look: Object.assign(ART.randomLook(1122), { top: '#d8443a', topStyle: 'jacket', hat: 'cap' }) });
      B.gates.push({ req: N.root, opens: N.secours, x: 21.5, y: E2[21] + 2.7, kind: 'h', len: 96, label: 'La Cabane des Secours' });
      B.zone({ x: 0, y: 35, w: 46, h: 17, name: 'La Cabane des Secours', node: N.secours });

      /* ============ LA TOUR DES CARTOGRAPHES (2) ============ */
      const tour = B.building(53.4, 46.4, { w: 96, wallH: 120, roof: 'slate', wall: 'stone', sign: 'CARTES', signStyle: 'wood', door: 'single', windows: 1, seed: 321, antenna: 1 });
      slot(N.carte, ['ressource', 'experience'], tour, ['carte', 'cartographe', 'lecture', 'atelier']);
      const atel = B.building(57.4, 46.4, { w: 160, wallH: 64, roof: 'tile', roofRamp: 'roofB', wall: 'plaster', wallColor: '#d9c9a8', sign: 'ATELIER', signStyle: 'board', signColor: '#2f4f6f', door: 'glass', shop: true, windows: 2, seed: 323, extras: ['plants'] });
      slot(N.carte, ['experience', 'ressource'], atel, ['atelier', 'course d\'orientation', 'sortie']);
      const ot = B.sprite(74, 42.6, ART.orientBig(), { sw: 56, sh: 12 });
      slot(N.carte, ['concept'], ot, ['table d\'orientation', 'relief', 'lire le relief']);
      put(N.carte, ['concept'], 'secTable', 82.4, 45.4, ['ruler'], { sw: 36, sh: 8 }, ['règle graduée']);
      put(N.carte, ['concept'], 'secTable', 86.8, 45.4, ['map'], { sw: 36, sh: 8 }, ['carte déroulée']);
      put(N.carte, ['concept'], 'secTable', 82.4, 48.8, ['protractor'], { sw: 36, sh: 8 }, ['rapporteur de cuivre']);
      put(N.carte, ['concept'], 'secTable', 86.8, 48.8, ['tracing'], { sw: 36, sh: 8 }, ['crayon et calque']);
      put(N.carte, ['concept'], 'secPanel', 68.8, 40, ['legend'], { sw: 34, sh: 6 }, ['légende encadrée']);
      put(N.carte, ['concept'], 'compassStand', 79.6, 41.6, [], { sw: 30, sh: 8 }, ['boussole de laiton']);
      put(N.carte, ['concept'], 'secTable', 61.2, 49.4, ['relief'], { sw: 36, sh: 8 }, ['maquette en relief']);
      put(N.carte, ['secret'], 'secPanel', 52.8, 49.8, ['oldmap'], { sw: 34, sh: 6 }, ['carte ancienne encadrée']);
      put(N.carte, ['jeu'], 'arcade', 70, 48.6, ['#52f2ff'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.carte, ['defi'], 'chalkboard', 57, 38.2, [13], { sw: 50, sh: 8 }, ['quiz']);
      put(N.carte, ['ressource', 'experience'], 'noticeBoard', 63.2, 38.4, [51], { sw: 40, sh: 8 }, ['carte']);
      slot(N.carte, ['ressource'], HIKE(68.8, 51, [['CARTOGRAPHES', '0H05'], ['BELVÉDÈRE', '0H30']]), ['temps']);
      put(N.carte, ['ressource', 'experience'], 'secTable', 61.6, 38.6, ['folded'], { sw: 36, sh: 8 }, ['carte', 'livret']);
      put(N.carte, ['objet'], 'chest', 86.2, 40.4, ['#c9a86a'], { sw: 18, sh: 6 });
      B.string(80.4 * T, 43 * T, 89.4 * T, 43 * T, { sag: 12, cols: ['#ffd84f', '#fff6e8'] });
      for (const [x, y] of [[80.2, 43.2], [89.6, 43.2]]) lantern(x, y);
      for (const [x, y] of [[71, 44.2], [77, 44.2]]) B.prop('bench', x, y, [], { sw: 32, sh: 6 });
      B.prop('telescope', 85.4, 38.4, [], { sw: 14, sh: 6 }); B.prop('flightCase', 52.6, 46.8, [2], { sw: 26, sh: 8 });
      npcSlot(N.carte, 76.6, 45.4, 'stand', { dir: 'up' }); npcSlot(N.carte, 84.6, 47, 'stand', { dir: 'down' }); npcSlot(N.carte, 64, 47.6, 'wander', { area: [58, 46, 14, 3] });
      B.npc({ id: 'sc-1', x: 72.6, y: 44.6, role: 'sit', seed: 1131 });
      B.npc({ id: 'sc-2', x: 82, y: 44, role: 'browse', dir: 'up', seed: 1132, look: Object.assign(ART.randomLook(1132), { glasses: true }) });
      B.gates.push({ req: N.root, opens: N.carte, x: 65.5, y: E2[65] + 2.7, kind: 'h', len: 96, label: 'La Tour des Cartographes' });
      B.zone({ x: 50, y: 35, w: 42, h: 17, name: 'La Tour des Cartographes', node: N.carte });

      /* ============ LE BELVÉDÈRE DES TRACES (4) ============ */
      const mast = B.sprite(61.4, 22.8, ART.relayMast(), { sw: 34, sh: 12 });
      slot(N.gpx, ['concept'], mast, ['antenne du belvédère', 'antenne']);
      B.light(61.4 * T, 22.8 * T - 146, 50, '#ff4a4a', 1, { night: true, flicker: 0.5 });
      put(N.gpx, ['concept'], 'bigWatch', 74.2, 22.6, [], { sw: 22, sh: 6 }, ['câble de montre', 'montre']);
      B.light(74.2 * T, 22.6 * T - 20, 36, '#52f2ff', 0.7, { night: true });
      put(N.gpx, ['concept'], 'bell', 55, 31.4, [], { sw: 26, sh: 6 }, ['cloche d\'alerte']);
      put(N.gpx, ['concept'], 'secTable', 80.6, 22.6, ['folded'], { sw: 36, sh: 8 }, ['carte papier pliée']);
      put(N.gpx, ['concept'], 'woodSat', 86.8, 27.6, [], { sw: 40, sh: 10 }, ['satellite de bois']);
      put(N.gpx, ['concept'], 'coBeacon', 68.4, 29.6, [], { sw: 6, sh: 4 }, ['balise orange et blanche', 'balise']);
      put(N.gpx, ['concept'], 'stoneTablet', 58, 27.2, [], { sw: 22, sh: 6 }, ['tablette de pierre']);
      for (const [x, y] of [[64.4, 17.6], [84.6, 17.6], [88.6, 31.6], [52.8, 21.4]]) B.prop('coBeacon', x, y, [], { sw: 6, sh: 4 });
      put(N.gpx, ['secret'], 'secTable', 66.4, 21.2, ['sat'], { sw: 36, sh: 8 }, ['satellite miniature']);
      put(N.gpx, ['jeu'], 'arcade', 85.4, 22.6, ['#a66bff'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.gpx, ['defi'], 'chalkboard', 82.4, 31.6, [15], { sw: 50, sh: 8 }, ['quiz']);
      put(N.gpx, ['ressource', 'experience'], 'noticeBoard', 71.8, 31.6, [61], { sw: 40, sh: 8 }, ['course d\'orientation', 'trace']);
      put(N.gpx, ['experience', 'ressource'], 'telescope', 72, 17.4, [], { sw: 14, sh: 6 }, ['regarder']);
      put(N.gpx, ['ressource'], 'telescope', 81.6, 17.4, [], { sw: 14, sh: 6 }, ['regarder']);
      slot(N.gpx, ['ressource'], HIKE(76.4, 31.2, [['BELVÉDÈRE', '0H05'], ['COL DES NUAGES', '0H40']]), ['temps']);
      put(N.gpx, ['ressource', 'experience'], 'noticeBoard', 52.6, 31.2, [63], { sw: 40, sh: 8 }, ['course d\'orientation']);
      put(N.gpx, ['objet'], 'chest', 87.4, 20.4, ['#52a8ff'], { sw: 18, sh: 6 });
      B.sprite(70.2, 16.8, ART.handrail(448), { sw: 448, sh: 4, sx: 224, shadow: false });
      B.prop('bench', 77, 20.4, [], { sw: 32, sh: 6 });
      for (const [x, y] of [[70, 21.6], [84.6, 21.6]]) lantern(x, y, '#bfe0ff');
      anim(56.4, 18.6, ART.marmot(), { fps: 0.5, solid: false, shadow: false }); anim(88.2, 25.2, ART.marmot(), { fps: 0.35, solid: false, shadow: false });
      npcSlot(N.gpx, 78.6, 19.4, 'stand', { dir: 'up' }); npcSlot(N.gpx, 62.6, 28.6, 'stand', { dir: 'left' }); npcSlot(N.gpx, 69, 26, 'wander', { area: [62, 24, 16, 5] });
      runner('sg-r1', [[79.5, 32], [78, 28], [72, 25], [62, 26], [54, 27.5], [62, 26], [72, 25], [78, 28]], 85, 1141, { top: '#ff7a20', hat: 'cap' });
      B.npc({ id: 'sg-2', x: 76, y: 18.6, role: 'browse', dir: 'up', seed: 1142 });
      B.gates.push({ req: N.carte, opens: N.gpx, x: 79.5, y: E4[79] + 2.7, kind: 'h', len: 96, label: 'Le Belvédère des Traces' });
      B.zone({ x: 50, y: 12, w: 42, h: 23, name: 'Le Belvédère des Traces', node: N.gpx });

      /* ============ LE COL DES NUAGES (4 et 6) ============ */
      const sock = anim(24, 17.2, ART.bigWindsock(), { fps: 4, ax: 9, ay: 110, sw: 18, sh: 8 });
      slot(N.meteo, ['concept'], sock, ['manche à air']);
      const obs = B.building(4.4, 19.6, { w: 128, wallH: 56, roof: 'metal', wall: 'stone', sign: 'MÉTÉO', signStyle: 'board', signColor: '#2f4f8a', windows: 2, seed: 331, dish: 1 });
      slot(N.meteo, ['experience', 'ressource'], obs, ['météo', 'prévision', 'observatoire']);
      put(N.meteo, ['concept'], 'instrument', 9.8, 20.2, ['baro'], { sw: 6, sh: 5 }, ['baromètre mural', 'baromètre']);
      put(N.meteo, ['concept'], 'lightningRod', 36.4, 15.6, [], { sw: 8, sh: 5 }, ['paratonnerre']);
      slot(N.meteo, ['concept'], anim(31.6, 18, ART.weathervane(), { fps: 1.2, ax: 20, ay: 84, sw: 14, sh: 6 }), ['girouette']);
      put(N.meteo, ['concept'], 'sundial', 33.6, 30.4, [], { sw: 24, sh: 8 }, ['cadran solaire']);
      put(N.meteo, ['concept'], 'packBench', 26.6, 30.6, [], { sw: 44, sh: 8 }, ['sac ouvert sur un banc']);
      const mist = B.sprite(9, 30.4, ART.mistBank(3, 160), { solid: false, shadow: false });
      slot(N.meteo, ['concept'], mist, ['nappe de brume', 'brouillard']);
      B.sprite(39, 25.2, ART.mistBank(5, 120), { solid: false, shadow: false }); B.sprite(17.6, 14.2, ART.mistBank(7, 130), { solid: false, shadow: false });
      put(N.meteo, ['secret'], 'splitTree', 4, 26.8, [], { sw: 22, sh: 8 }, ['arbre fendu']);
      put(N.meteo, ['jeu'], 'arcade', 38.6, 18.4, ['#ffd84f'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.meteo, ['defi'], 'chalkboard', 19.8, 31.6, [17], { sw: 50, sh: 8 }, ['quiz']);
      put(N.meteo, ['ressource', 'experience'], 'secPanel', 13.2, 19.4, ['meteo'], { sw: 34, sh: 6 }, ['bulletin', 'prévision']);
      put(N.meteo, ['experience', 'ressource'], 'noticeBoard', 40.8, 31.4, [71], { sw: 40, sh: 8 }, ['sortie']);
      put(N.meteo, ['ressource'], 'weatherHut', 20.4, 19.6, [], { sw: 24, sh: 6 }, ['abri météo']);
      put(N.meteo, ['ressource'], 'telescope', 42.2, 15.6, [], { sw: 14, sh: 6 }, ['regarder', 'nuages']);
      slot(N.meteo, ['ressource'], HIKE(11.2, 25, [['COL DES NUAGES', '0H10'], ['GLACIER', '1H00']]), ['temps']);
      put(N.meteo, ['ressource', 'experience'], 'noticeBoard', 3.6, 32, [73], { sw: 40, sh: 8 }, ['sécurité']);
      put(N.meteo, ['objet'], 'chest', 42.4, 25, ['#e8e2d6'], { sw: 18, sh: 6 });
      for (const [x, y, s] of [[28, 13.6, 13], [40, 21.4, 15], [6.4, 23.6, 17], [30.4, 24.8, 19]]) B.prop('cairn', x, y, [s], { sw: 16, sh: 6 });
      anim(36.6, 27.4, ART.marmot(), { fps: 0.4, solid: false, shadow: false }); anim(22.2, 24.6, ART.marmot(), { fps: 0.6, solid: false, shadow: false });
      npcSlot(N.meteo, 24.4, 19.6, 'stand', { dir: 'down' }); npcSlot(N.meteo, 30.6, 28.4, 'stand', { dir: 'left' }); npcSlot(N.meteo, 16, 28, 'wander', { area: [10, 26, 26, 5] });
      runner('sm-r1', [[44, 27.5], [34, 28], [24, 27], [16, 25], [15, 22.6], [15, 19.6], [18, 17], [26, 16], [31, 13.6], [26, 16], [18, 17], [15, 19.6], [15, 22.6], [16, 25], [24, 27], [34, 28]], 80, 1151, { top: '#e8402e', hat: 'beanie' });
      B.gates.push({ req: N.gpx, opens: N.meteo, x: 50.3, y: 29.1, kind: 'v', len: 96, label: 'Le Col des Nuages' });
      B.zone({ x: 0, y: 12, w: 46, h: 23, name: 'Le Col des Nuages', node: N.meteo });

      /* ============ LE SEUIL DES GLACIERS (8) ============ */
      B.decal(ART.glacier(2240), 22 * T, -0.6 * T, 1);
      for (const [x, s, w] of [[57, 2, 120], [72, 3, 110], [85, 4, 96]]) { const e = B.sprite(x, 4.2, ART.serac(s, w), { sw: w - 10, sh: 10 }); if (x === 72) slot(N.alpi, ['concept'], e, ['front du glacier', 'glacier']); }
      for (const [x, y, s] of [[40, 5.4, 1], [64, 9.2, 2], [78, 5.6, 3], [52, 3.8, 4]]) B.decal(ART.crevasse(s, 90), x * T, y * T, 1);
      const refH = B.building(33.6, 6.8, { w: 128, wallH: 48, roofD: 34, roof: 'slate', wall: 'stone', sign: 'REFUGE DU SEUIL', signStyle: 'wood', windows: 1, seed: 341, chimney: 1 });
      slot(N.alpi, ['experience', 'ressource'], refH, ['refuge', 'cordée', 'stage', 'guide']);
      B.emitter({ kind: 'smoke', x: refH.x + 26, y: refH.y - 100, rate: 0.8 });
      put(N.alpi, ['concept'], 'iceAxe', 46, 4.4, [], { sw: 8, sh: 5 }, ['piolet planté', 'piolet']);
      put(N.alpi, ['concept'], 'ropeCoil', 51, 9.6, [], { sw: 26, sh: 6 }, ['corde lovée', 'corde']);
      put(N.alpi, ['concept'], 'secPanel', 63.6, 6.2, ['avalanche'], { sw: 34, sh: 6 }, ['panneau d\'avalanche', 'avalanche']);
      put(N.alpi, ['concept'], 'secPanel', 29.2, 9.2, ['guides'], { sw: 34, sh: 6 }, ['plaque de compagnie']);
      put(N.alpi, ['concept'], 'secTable', 39.4, 8.8, ['topo'], { sw: 36, sh: 8 }, ['topo-guide usé', 'topo']);
      put(N.alpi, ['concept'], 'secTable', 25.2, 8.4, ['clock'], { sw: 36, sh: 8 }, ['réveil de refuge', 'réveil']);
      put(N.alpi, ['secret'], 'bronzeStatue', 81.6, 9.4, [], { sw: 30, sh: 8 }, ['statue de bronze']);
      put(N.alpi, ['secret'], 'secTable', 89.2, 9.6, ['badge'], { sw: 36, sh: 8 }, ['insigne de guide']);
      put(N.alpi, ['ressource', 'experience'], 'noticeBoard', 23.4, 5.6, [83], { sw: 40, sh: 8 }, ['club alpin']);
      put(N.alpi, ['objet'], 'chest', 68.6, 9.6, ['#52a8ff'], { sw: 18, sh: 6 });
      put(N.alpi, ['objet'], 'ropeCoil', 58.4, 9.8, ['#c9a86a'], { sw: 26, sh: 6 });
      put(N.alpi, ['jeu'], 'arcade', 76, 9.4, ['#52f2ff'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.alpi, ['defi'], 'chalkboard', 20.6, 9, [19], { sw: 50, sh: 8 }, ['quiz']);
      put(N.alpi, ['experience', 'ressource'], 'noticeBoard', 85.6, 6, [81], { sw: 40, sh: 8 }, ['alpinisme', 'stage']);
      slot(N.alpi, ['ressource', 'experience'], HIKE(43.4, 9.6, [['GLACIER', '0H10'], ['REFUGE', '0H05']]), ['temps']);
      for (const [x, c] of [[54.6, '#e8402e'], [61, '#ffd84f'], [74.6, '#e8402e'], [83.4, '#52a8ff']]) B.prop('flag', x, 5.6 + (x % 3) * 0.6, [c, ''], { sw: 4, sh: 4, fps: 3 });
      for (const [x, y, s] of [[17.6, 7, 21], [12, 10, 23], [70.6, 4.6, 25]]) B.prop('cairn', x, y, [s], { sw: 16, sh: 6 });
      npcSlot(N.alpi, 48.6, 8, 'stand', { dir: 'right' }); npcSlot(N.alpi, 66.4, 8.4, 'stand', { dir: 'left' }); npcSlot(N.alpi, 32, 9.2, 'stand', { dir: 'down' });
      // cordée sur le glacier
      for (let k = 0; k < 3; k++) B.npc({ id: 'sa-c' + k, x: 0, y: 0, role: 'run', speed: 34, seed: 1161 + k, look: Object.assign(ART.randomLook(1161 + k), { top: ['#e8402e', '#ffd84f', '#3f7aa0'][k], topStyle: 'jacket', hat: 'beanie', backpack: '#2c2c3a' }), route: [[52 + k * 1.4, 8], [66 + k * 1.4, 7.4], [80 + k * 1.4, 7.6], [66 + k * 1.4, 7.4]] });
      for (const n of R.npcs.slice(-3)) { n.x = n.route[0][0]; n.y = n.route[0][1]; }
      headlamp([[52, 8], [66, 7.4], [80, 7.6]], 34, 0); headlamp([[53.4, 8], [67.4, 7.4], [81.4, 7.6]], 34, 0); headlamp([[31, 13.6], [26, 16], [18, 17], [15, 19.6]], 40, 120);
      B.gates.push({ req: N.meteo, opens: N.alpi, x: 31.5, y: E8[31] + 2.7, kind: 'h', len: 96, label: 'Le Seuil des Glaciers' });
      B.zone({ x: 0, y: 0, w: 92, h: 12, name: 'Le Seuil des Glaciers', node: N.alpi });

      /* sorties, arrivée */
      R.exits.push({ x: 0, y: 58, w: 2, h: 5, to: 'trail-terrain', label: 'Massif des Mille Sentiers' });
      R.exits.push({ x: 90, y: 60, w: 2, h: 5, to: 'trail-courses', label: 'Terres des Dossards' });
      R.exits.push({ x: 40, y: 70.6, w: 8, h: 1.4, to: 'planete', label: 'Reprendre la navette' });
      R.spawn = { x: 44 * T, y: 67.4 * T };

      /* ============ VÉGÉTATION ET ROCHERS ============ */
      B.forestFill(0.7, ['leafB', 'leaf'], 0.7);
      const keep = [[22, 54, 30, 18], [36, 64, 18, 8], [26, 37, 18, 12], [66, 39, 26, 12], [68, 15, 20, 9], [70, 64, 18, 8]];
      B.scatter(2, 1, 88, 69, 300, 2.3, (x, y) => {
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3]) && rng() < 0.85) return;
        if (npcSlots.concat(R.npcs).some(n => Math.hypot(n.x - x, n.y - y) < 1.8)) return;
        const h = WORLD.heightAt(R, x * T, y * T); const r = rng();
        if (h >= 8) { if (r < 0.7) B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 14)), { sw: 16, sh: 6, shadow: false }); }
        else if (h >= 4) { if (r < 0.3) B.pine(x, y, { kind: 'leafB', h: rng.int(64, 92) }); else if (r < 0.75) B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 13)), { sw: 16, sh: 6, shadow: false }); else B.bush(x, y, { r: 8, kind: 'leafB' }); }
        else if (r < 0.5) B.pine(x, y, { kind: rng() < 0.6 ? 'leafB' : 'leaf' });
        else if (r < 0.65) B.tree(x, y, { kind: 'leafB', r: rng.int(30, 44) });
        else if (r < 0.88) B.bush(x, y, { r: rng.int(8, 12), kind: 'leafB', flowers: rng() < 0.2 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#9fb8ff']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 11)), { sw: 14, sh: 6, shadow: false });
      }, [M.GRASS, M.FOREST, M.MEADOW, M.MOSS, M.SCREE, M.ROCK, M.SNOW]);
      // pied des falaises : blocs éboulés
      for (let x = 1; x < W - 1; x++) for (const E of [E2, E4]) { if (Math.abs(x - 47.5) < 3) continue; if (rng() < 0.16) { const y = E[x] + 2.5 + rng() * 0.4; const m = B.get(x, Math.floor(y)); if (m === M.GRASS || m === M.MOSS || m === M.MEADOW || m === M.SCREE) B.sprite(x + rng() * 0.6, y, ART.rock(rng.int(1, 40), rng.int(5, 9)), { sw: 12, sh: 5, shadow: false }); } }
      for (let i = 0; i < 1100; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST && m !== M.MOSS) continue;
        if (rng() < 0.84) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.45); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.9 + rng() * 0.8, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff', '#c8a0ff'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
