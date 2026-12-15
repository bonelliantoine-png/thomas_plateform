/* Région « Terres des Dossards » : branche Courses de la planète Trail.
   Une rivière descend du glacier et coupe le pays en deux. En bas, la Place des Inscriptions (0) et, de l'autre
   côté du pont, le Village du 1er Dossard (0) avec le Bureau des Cotes perché sur sa butte (2) ; au-dessus, la
   Route des Ravitos fait une grande boucle (2) ; puis le Camp de Nuit (4) ; tout en haut, la Haute Route (6-8)
   à gauche et le Chemin des Refuges (4-8) à droite, au-delà du pont des refuges. */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = {
    root: 'trail-courses', k10: 'trail-courses-10km', mid: 'trail-courses-30-50', itra: 'trail-courses-itra',
    ultra: 'trail-courses-ultra', mont: 'trail-courses-ultra-montagne', trav: 'trail-courses-traversee'
  };
  REG['trail-courses'] = {
    id: 'trail-courses', planet: 'trail', branch: 'courses', name: 'Terres des Dossards', nodes: N,
    games: { 'trail-courses': 'pace-estimate', 'trail-courses-10km': 'pace-estimate', 'trail-courses-30-50': 'fuel-plan', 'trail-courses-itra': 'pace-estimate', 'trail-courses-ultra': 'pack-bag', 'trail-courses-ultra-montagne': 'pace-estimate', 'trail-courses-traversee': 'contour-read' },
    build() {
      const W = 96, H = 74;
      const B = WORLD.builder({ id: 'trail-courses', planet: 'trail', branch: 'courses', name: 'Terres des Dossards', W, H, seed: 8822 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = []; const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const npcSlots = B.npcSlots = []; const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const put = (node, kinds, name, x, y, args, o, tags) => slot(node, kinds, B.prop(name, x, y, args || [], o || {}), tags || []);
      const HIKE = (x, y, lines) => B.prop('hikeSign', x, y, [lines], { sw: 6, sh: 5 });
      const anim = (x, y, frames, o = {}) => { const f0 = frames[0]; return B.sprite(x, y, { frames, w: f0.width, h: f0.height, ax: o.ax != null ? o.ax : Math.round(f0.width / 2), ay: o.ay != null ? o.ay : f0.height - 3 }, o); };
      const glowAnim = (x, y, arr, o = {}) => { const f0 = arr[0].cv; return B.sprite(x, y, { frames: arr.map(a => a.cv), glows: arr.map(a => a.glow), w: f0.width, h: f0.height, ax: arr[0].ax, ay: arr[0].ay }, o); };
      const fire = (x, y, r = 110) => { const e = glowAnim(x, y, ART.campfire().map(o => ({ cv: o.cv, glow: o.glow, ax: 12, ay: 24 })), { fps: 8, sw: 18, sh: 8 }); B.light(e.x, e.y - 10, r, '#ff9a4a', 1, { flicker: 0.12 }); B.emitter({ kind: 'fire', x: e.x, y: e.y - 12, rate: 4 }); return e; };
      const lantern = (x, y, c = '#ffcf7a') => { const l = B.prop('lanternPost', x, y, [c], { sw: 6, sh: 5 }); B.light(l.x + 10, l.y - 44, 74, c, 1.15, { night: true, flicker: 0.12 }); return l; };
      const lamp = (x, y) => { const l = B.prop('lamp', x, y, ['classic'], { sw: 6, sh: 5, shadowW: 5 }); B.light(l.x, l.y - 40, 80, '#ffd9a0', 1.2, { night: true, flicker: 0.04 }); return l; };
      const clock = (x, y, label, o = {}) => glowAnim(x, y, ART.bigClock(label), Object.assign({ fps: 1, sw: 50, sh: 8 }, o));
      const headlamp = (pts, speed, off, col = '#fff2c8') => {
        const P = pts.map(p => [p[0] * T, p[1] * T]); const seg = []; let tot = 0;
        for (let k = 0; k + 1 < P.length; k++) { const l = Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]); seg.push(l); tot += l; }
        B.light(P[0][0], P[0][1], 46, col, 1.25, { night: true, move: t => {
          let d = (t * speed + off) % (2 * tot); if (d > tot) d = 2 * tot - d;
          for (let k = 0; k < seg.length; k++) { if (d <= seg[k]) { const u = d / seg[k]; return { x: P[k][0] + (P[k + 1][0] - P[k][0]) * u, y: P[k][1] + (P[k + 1][1] - P[k][1]) * u - 22 }; } d -= seg[k]; }
          return { x: P[P.length - 1][0], y: P[P.length - 1][1] - 22 };
        } });
      };
      const BIBS = ['#e8402e', '#2f6fd8', '#ffd84f', '#3fa76a', '#ff8f3a'];
      const runner = (id, route, speed, seed, look = {}) => B.npc({ id, x: route[0][0], y: route[0][1], role: 'run', route, speed, seed, look: Object.assign(ART.randomLook(seed), { bottom: 'shorts', top: BIBS[seed % 5] }, look) });
      const tape = (x0, y0, x1, y1, sag = 6) => B.string(x0 * T, y0 * T - 24, x1 * T, y1 * T - 24, { tape: true, sag });
      const bibs = (x0, y0, x1, y1, sag = 14) => B.string(x0 * T, y0 * T, x1 * T, y1 * T, { bibs: true, cols: BIBS, sag });

      /* ============ SOLS ET RELIEF ============ */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x, H - 1 - y); if (e < 1.6 + PX.fbm(x / 6, y / 6, 17, 2) * 2.4) B.set(x, y, M.FOREST); }
      const bump = (x, c, w, a) => a * Math.exp(-(((x - c) / w) ** 2));
      const E8 = [], E6 = [], E4 = [], E2 = [];
      for (let x = 0; x < W; x++) {
        E8.push(Math.round(9 + PX.fbm(x / 7, 1, 51, 2) * 2 + bump(x, 40, 5, 1.5)));
        E6.push(Math.round(19 + PX.fbm(x / 6, 3, 52, 2) * 2 + bump(x, 26, 4, 1.5) + bump(x, 82, 16, 2.4)));
        E4.push(Math.round(33 + PX.fbm(x / 7, 5, 53, 2) * 3 + bump(x, 36, 4, 2) - bump(x, 80, 5, 2)));
        E2.push(Math.round(51 + PX.fbm(x / 7, 7, 54, 2) * 3 - bump(x, 20, 8, 2) - bump(x, 84, 9, 2)));
      }
      // bords réguliers autour des escaliers et des cascades
      for (const [E, x0] of [[E2, 66], [E4, 18], [E6, 10], [E8, 30], [E6, 76], [E8, 86], [E8, 55], [E6, 53], [E4, 51], [E2, 45]]) for (let x = x0 - 3; x < x0 + 6; x++) E[x] = E[x0 + 1];
      for (let x = 0; x < W; x++) { B.heightRect(x, 0, 1, E2[x], 2); B.heightRect(x, 0, 1, E4[x], 4); B.heightRect(x, 0, 1, E6[x], 6); B.heightRect(x, 0, 1, E8[x], 8); }
      // butte du Bureau des Cotes
      B.heightRect(70, 57, 25, 10, 2);
      // hauts : neige, roche, éboulis, alpages
      for (let x = 0; x < W; x++) for (let y = 0; y < E8[x]; y++) B.set(x, y, M.SNOW);
      for (let x = 0; x < W; x++) for (let y = 0; y < E4[x]; y++) if (B.get(x, y) === M.FOREST) B.set(x, y, y < E6[x] ? M.ROCK : M.SCREE);
      B.blob(10, 3, 6, 3, M.ROCK, 0.4); B.blob(46, 5, 5, 3, M.ROCK, 0.4); B.blob(92, 6, 4, 4, M.ROCK, 0.4);
      B.blob(30, 15, 8, 2.4, M.SCREE, 0.3); B.blob(66, 15, 6, 2, M.MEADOW, 0.3, [M.GRASS]); B.blob(88, 14, 5, 2, M.SCREE, 0.3);
      B.blob(34, 27, 10, 4, M.MOSS, 0.3, [M.GRASS]); B.blob(70, 25, 10, 3, M.MEADOW, 0.3, [M.GRASS]);
      B.blob(26, 44, 10, 4, M.MEADOW, 0.3, [M.GRASS]); B.blob(78, 42, 9, 3, M.MEADOW, 0.3, [M.GRASS]); B.blob(8, 48, 5, 2, M.MOSS, 0.3, [M.GRASS]);
      for (let y = 54; y < 74; y++) for (let x = 6; x < 95; x++) if (B.get(x, y) === M.FOREST && !(y > 72 && (x < 12 || x > 90))) B.set(x, y, M.GRASS);
      // dune de sable du chemin des refuges
      B.blob(90, 30.4, 3.6, 1.8, M.SAND, 0.4);

      /* rivière du glacier */
      B.path([[56, -1], [56, 14], [54, 17], [54, 24], [53, 27], [53, 31], [52, 33], [52, 40], [48.6, 44], [46, 48], [46, 57], [43, 60], [43, 75]], 3.2, M.WATER);
      B.blob(86, 26.4, 3.6, 2.2, M.WATER, 0.25);
      for (let y = 0; y < H; y++) for (let x = 38; x < 60; x++) { const m = B.get(x, y); if ([M.GRASS, M.MEADOW, M.MOSS].includes(m) && (B.get(x - 1, y) === M.WATER || B.get(x + 1, y) === M.WATER) && rng() < 0.7) B.set(x, y, M.SAND); }
      B.blob(53, 28.5, 5, 4, M.WATER, 0.08); B.rect(50, 27, 6, 3, M.WOOD);   // pont des refuges (gardé)
      B.rect(45, 43, 7, 3, M.WOOD);                                // passerelle de la boucle
      B.blob(43, 64.5, 5, 4, M.WATER, 0.08); B.rect(40, 63, 6, 3, M.WOOD);   // pont du village (gardé)

      /* sentiers */
      // place et village
      B.rect(9, 59, 27, 10, M.PLAZA); B.path([[22, 74], [22, 70]], 4, M.ASPHALT); B.rect(16, 69, 12, 2, M.PLAZA);
      B.path([[10, 65], [0, 65]], 2, M.DIRT); B.path([[35, 64.5], [40, 64.5]], 2.4, M.COBBLE);
      B.path([[46, 64.5], [56, 64.5], [66, 65.6], [69, 71], [96, 71]], 2.2, M.COBBLE);
      B.path([[66, E2[66] + 2], [64.4, 59.4], [58, 62]], 2, M.DIRT);
      B.rect(50, 60, 16, 4, M.GRAVEL); B.rect(48, 66, 14, 6, M.GRAVEL);
      B.path([[83.5, 69], [83.5, 70]], 2, M.COBBLE);
      // boucle des ravitos
      B.path([[66, E2[66] - 1], [72, 48], [84, 47.6], [90, 42], [84, 38.6], [66, 38.6], [58, 40.6], [52, 44], [44, 44], [34, 41], [22, 40.4], [12, 43], [0, 44]], 1.8, M.DIRT);
      B.path([[12, 43], [14, 48], [28, 49], [38, 47], [44, 44]], 1.8, M.DIRT);
      B.path([[22, 40.4], [19.5, E4[19] + 2]], 1.8, M.DIRT);
      // camp de nuit
      B.path([[19.5, E4[19] - 1], [19.5, 30], [26, 28.4], [36, 28], [49, 28.4]], 1.8, M.DIRT);
      B.path([[19.5, 30], [13, 26.4], [11.5, E6[11] + 2]], 1.8, M.DIRT);
      B.disc(30, 26, 4, M.DIRT);
      // haute route
      B.path([[11.5, E6[11] - 1], [16, 15.6], [26, 15.4], [31.5, E8[31] + 2]], 1.6, M.DIRT);
      B.path([[31.5, E8[31] - 1], [26, 7.4], [14, 7], [4, 7.4]], 1.4, M.DIRT, [M.SNOW]); B.path([[31.5, E8[31] - 1], [40, 6.4], [50, 6.6]], 1.4, M.DIRT, [M.SNOW]);
      // chemin des refuges
      B.path([[56, 28.4], [59, 31], [68, 31.4], [77, E6[77] + 2]], 1.6, M.DIRT); B.path([[68, 31.4], [80, 31], [88, 30.6]], 1.4, M.DIRT);
      B.path([[77, E6[77] - 1], [80, 16], [87, E8[87] + 2]], 1.6, M.DIRT); B.path([[77.6, 18.6], [65, 18.8]], 1.4, M.DIRT);
      B.path([[87, E8[87] - 1], [80, 5], [66, 5.4], [60, 4]], 1.4, M.DIRT, [M.SNOW]);

      /* escaliers */
      B.stairs(65, E2[66], 3, 2); B.stairs(18, E4[19], 3, 2); B.stairs(10, E6[11], 3, 2); B.stairs(30, E8[31], 3, 2);
      B.stairs(76, E6[77], 3, 2); B.stairs(86, E8[87], 3, 2); B.stairs(82, 67, 3, 2);
      /* cascades */
      for (const [e, hh, x] of [[E8[56], 2, 56], [E6[54], 2, 54], [E4[52], 2, 52], [E2[46], 2, 46]]) {
        B.ent({ type: 'sprite', x: x * T, y: (e + hh) * T + 10, frames: ART.waterfall(hh * T, 3 * T), fps: 8, ax: 1.5 * T, ay: hh * T + 10, z: 40 });
        B.emitter({ kind: 'smoke', x: x * T, y: (e + hh) * T + 6, rate: 3 });
      }

      /* ============ LA PLACE DES INSCRIPTIONS (racine, 0) ============ */
      const mairie = B.building(11, 59.4, { w: 192, wallH: 84, roof: 'tile', wall: 'plaster', wallColor: '#e0c8a0', sign: 'MAIRIE', signStyle: 'board', signColor: '#2f4f6f', door: 'double', windows: 3, seed: 401, flowerbox: 1, extras: ['banner'], bannerColor: '#2f6fd8' });
      slot(N.root, ['experience', 'ressource'], mairie, ['inscription', 'sortie', 'course']);
      const cafe = B.building(25, 59.4, { w: 160, wallH: 84, roof: 'tile', roofRamp: 'roofB', wall: 'brick', sign: 'CAFÉ DU DÉPART', signStyle: 'wood', shop: true, door: 'glass', awning: '#e8402e', awningW: 60, extras: ['lights', 'plants'], seed: 403 });
      slot(N.root, ['ressource', 'experience'], cafe, ['café', 'rencontre']);
      slot(N.root, ['concept'], B.sprite(22, 65.2, ART.posterColumn(), { sw: 40, sh: 12 }), ['colonne d\'affiches']);
      put(N.root, ['concept'], 'crsPanel', 13.4, 64.6, ['poster'], { sw: 34, sh: 6 }, ['affiche de course']);
      put(N.root, ['concept'], 'regBooth', 31.6, 65.6, [], { sw: 66, sh: 10 }, ['guichet d\'inscription']);
      put(N.root, ['concept'], 'scrollStand', 17.4, 68.4, [], { sw: 12, sh: 6 }, ['parchemin du règlement']);
      put(N.root, ['concept'], 'crsTable', 27.2, 68.6, ['folder'], { sw: 36, sh: 8 }, ['dossier d\'inscription']);
      put(N.root, ['concept'], 'crsTable', 35.4, 68.2, ['pins'], { sw: 36, sh: 8 }, ['épingles à nourrice']);
      put(N.root, ['concept'], 'calendarBoard', 6.2, 61.6, [], { sw: 60, sh: 8 }, ['almanach de la place', 'almanach']);
      put(N.root, ['secret'], 'trophy', 3.6, 57.4, [], { sw: 20, sh: 8 }, ['trophée centenaire']);
      put(N.root, ['jeu'], 'arcade', 10.2, 68.6, ['#ff8f3a'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.root, ['defi'], 'chalkboard', 31.4, 71.6, [5], { sw: 50, sh: 8 }, ['quiz']);
      put(N.root, ['experience', 'ressource'], 'noticeBoard', 37.4, 60.4, [11], { sw: 40, sh: 8 }, ['course', 'sortie']);
      slot(N.root, ['ressource'], B.prop('busStop', 13.4, 72.6, [], { sw: 66, sh: 8 }), ['navette']);
      slot(N.root, ['ressource', 'experience'], HIKE(3.2, 63.4, [['CRÊTES DE LA PRUDENCE', '1H40']]), ['temps']);
      put(N.root, ['objet'], 'chest', 37.6, 72.4, ['#e6c06a'], { sw: 18, sh: 6 });
      for (const [x, c] of [[26.6, '#e25a5a'], [29.4, '#3fa7a0']]) B.prop('cafeTable', x, 61.4, [c], { sw: 24, sh: 8 });
      B.sprite(18.4, 61.4, ART.fountain(), { fps: 6, sw: 56, sh: 18 });
      bibs(9.4, 59.4, 35.6, 59.4, 22); bibs(9.6, 66, 21, 62, 10); B.string(23 * T, 62 * T, 35 * T, 66.4 * T, { sag: 12 });
      for (const [x, y] of [[9.4, 60], [35.8, 60], [9.4, 69.2], [35.8, 69.4]]) lamp(x, y);
      B.prop('bike', 37.6, 63.4, ['#2f6fd8'], { sw: 26, sh: 6 }); B.prop('bike', 37.8, 64.8, ['#e8402e'], { sw: 26, sh: 6 });
      B.house(2.4, 71.4, { seed: 51, w: 96, garden: false }); B.house(30, 74, { seed: 53, w: 96, garden: false, b: { wallH: 40, roofD: 30 } });
      for (const [x, y, c] of [[10, 59.6, '#ff8fb0'], [34.6, 70, '#ffd75e'], [9.6, 70, '#9fb8ff']]) B.decal(ART.flowerBed(c, 34), x * T - 34, y * T - 17, 1);
      B.tree(35.4, 60.2, { kind: 'leafO', r: 30 }); B.tree(9, 63.2, { kind: 'leaf', r: 30 });
      B.prop('bench', 6, 66.8, [], { sw: 32, sh: 6 });
      B.animal({ kind: 'pigeon', x: 20, y: 67, n: 5, spread: 60 }); B.animal({ kind: 'cat', x: 33.6, y: 61.6, col: '#e8a050' });
      npcSlot(N.root, 32, 67.4, 'stand', { dir: 'up' }); npcSlot(N.root, 16, 66, 'stand', { dir: 'left' }); npcSlot(N.root, 24, 67.6, 'wander', { area: [12, 66, 22, 3] });
      for (let k = 0; k < 3; k++) B.npc({ id: 'cq' + k, x: 29.4 + k * 1.1, y: 67 + (k % 2) * 0.3, role: 'stand', dir: 'up', seed: 1201 + k });
      B.npc({ id: 'cs1', x: 26.6, y: 61.6, role: 'sit', seed: 1204 }); B.npc({ id: 'cs2', x: 29.4, y: 61.6, role: 'sit', seed: 1205 }); B.npc({ id: 'cs3', x: 6, y: 67, role: 'sit', seed: 1206 });
      B.npc({ id: 'cw1', x: 18, y: 63, role: 'wander', area: [10, 62, 24, 6], seed: 1207 }); B.npc({ id: 'cw2', x: 26, y: 64, role: 'wander', area: [10, 62, 24, 6], seed: 1208 });
      runner('cr1', [[2, 65], [10, 65], [22, 66.8], [36, 64.6], [40, 64.5], [36, 64.6], [22, 66.8], [10, 65]], 100, 1209);
      B.zone({ x: 0, y: 54, w: 42, h: 20, name: 'La Place des Inscriptions', node: N.root });

      /* ============ LE BUREAU DES COTES (butte, 2) ============ */
      const bureau = B.building(70.8, 61.4, { w: 160, wallH: 56, roof: 'slate', wall: 'stone', sign: 'BUREAU DES COTES', signStyle: 'wood', door: 'double', windows: 2, seed: 411 });
      slot(N.itra, ['ressource', 'experience'], bureau, ['registre', 'résultats', 'article']);
      slot(N.itra, ['concept'], B.sprite(84, 61.4, ART.scoreBoard(), { sw: 110, sh: 10 }), ['tableau des indices']);
      put(N.itra, ['concept'], 'crsTable', 74.4, 64.6, ['ledger'], { sw: 36, sh: 8 }, ['registre de l\'itra', 'registre']);
      put(N.itra, ['concept'], 'crsTable', 79, 64.6, ['stamp'], { sw: 36, sh: 8 }, ['tampon à points']);
      put(N.itra, ['concept'], 'chalkboard', 90.8, 59.6, [9], { sw: 50, sh: 8 }, ['double tableau noir']);
      B.prop('chalkboard', 90.8, 62, [12], { sw: 50, sh: 8 });
      put(N.itra, ['concept'], 'crsPanel', 78.6, 59.8, ['crest'], { sw: 34, sh: 6 }, ['écusson à trois sommets']);
      put(N.itra, ['concept'], 'urn', 87.4, 64.2, [], { sw: 24, sh: 8 }, ['urne du tirage']);
      put(N.itra, ['concept'], 'crsTable', 91, 65.6, ['labels'], { sw: 36, sh: 8 }, ['étiquettes de tailles']);
      put(N.itra, ['secret'], 'horseshoe', 92.4, 63.4, [], { sw: 6, sh: 4 }, ['fer à cheval']);
      put(N.itra, ['jeu'], 'arcade', 80.8, 62, ['#52f2ff'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.itra, ['defi'], 'chalkboard', 87.8, 66.4, [3], { sw: 50, sh: 8 }, ['quiz']);
      put(N.itra, ['ressource', 'experience'], 'noticeBoard', 75.8, 66.4, [21], { sw: 40, sh: 8 }, ['résultats']);
      put(N.itra, ['ressource', 'experience'], 'noticeBoard', 87.4, 59.8, [23], { sw: 40, sh: 8 }, ['index']);
      slot(N.itra, ['ressource'], HIKE(80.4, 66.6, [['BUREAU DES COTES', '0H01']]), ['temps']);
      put(N.itra, ['objet'], 'chest', 72.8, 65.4, ['#8a5a3a'], { sw: 18, sh: 6 });
      B.sprite(76.4, 57.6, ART.fence(5, 'wood'), { sw: 160, sh: 6, sx: 80, shadow: false }); B.sprite(86.6, 57.6, ART.fence(7, 'wood'), { sw: 224, sh: 6, sx: 112, shadow: false });
      lantern(82.2, 64.8); lantern(85.8, 65.2, '#bfe0ff');
      npcSlot(N.itra, 77, 62.6, 'stand', { dir: 'down' }); npcSlot(N.itra, 89.6, 64, 'stand', { dir: 'left' });
      B.npc({ id: 'ci1', x: 83.4, y: 62.6, role: 'browse', dir: 'up', seed: 1211 }); B.npc({ id: 'ci2', x: 85, y: 62.8, role: 'browse', dir: 'up', seed: 1212 });
      B.gates.push({ req: N.k10, opens: N.itra, x: 83.5, y: 69.7, kind: 'h', len: 96, label: 'Le Bureau des Cotes' });
      B.zone({ x: 70, y: 57, w: 25, h: 10, name: 'Le Bureau des Cotes', node: N.itra });

      /* ============ LE VILLAGE DU 1ER DOSSARD (0) ============ */
      slot(N.k10, ['concept'], B.sprite(58, 63.6, ART.startArch('ARRIVÉE', 'gonflable', '#e8402e', 150), { sw: 10, sh: 6, sx: -70, shadow: false }), ['arche gonflable']);
      B.solid(58 * T + 64, 63.6 * T - 6, 10, 6);
      B.decal(ART.startLine(150), 58 * T - 75, 63.6 * T - 8, 1);
      const line = B.sprite(56.4, 63.8, { cv: ART.icon('concept'), w: 11, h: 11, ax: 5, ay: 11 }, { solid: false, shadow: false }); line.hidden = true;
      slot(N.k10, ['concept'], line, ['ligne de départ peinte']);
      slot(N.k10, ['concept'], clock(63.6, 61.6, 'ARRIVÉE'), ['horloge de l\'arche']);
      put(N.k10, ['concept'], 'crsTable', 51.6, 61.4, ['oranges'], { sw: 36, sh: 8 }, ['quartier d\'orange']);
      const tp1 = put(N.k10, ['concept'], 'tapePost', 62.4, 60.2, [true], { sw: 6, sh: 4 }, ['entonnoir de rubalise']);
      put(N.k10, ['concept'], 'tapePost', 65.6, 57.6, [false], { sw: 6, sh: 4 }, ['rubalise au vent']);
      put(N.k10, ['concept'], 'podium', 54.4, 70.6, [], { sw: 90, sh: 10 }, ['podium de bois']);
      put(N.k10, ['secret'], 'woodCross', 48.8, 56.8, [], { sw: 8, sh: 5 }, ['croix templière en bois']);
      put(N.k10, ['objet'], 'crsTable', 60, 70.4, ['medals'], { sw: 36, sh: 8 }, ['médaille']);
      put(N.k10, ['jeu'], 'arcade', 47.6, 61.6, ['#ffd84f'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.k10, ['defi'], 'chalkboard', 49.6, 70.4, [7], { sw: 50, sh: 8 }, ['quiz']);
      slot(N.k10, ['experience'], B.sprite(69.6, 62.4, ART.aidTent('#e8402e', 'RAVITO'), { sw: 100, sh: 12 }), ['ravito', 'course']);
      slot(N.k10, ['experience'], B.sprite(53.6, 58.8, ART.tribune(160), { sw: 150, sh: 12 }), ['spectateurs', 'course']);
      put(N.k10, ['experience', 'ressource'], 'noticeBoard', 66.4, 70.4, [31], { sw: 40, sh: 8 }, ['course', 'inscription']);
      put(N.k10, ['ressource', 'experience'], 'noticeBoard', 88.4, 73.4, [33], { sw: 40, sh: 8 }, ['course']);
      put(N.k10, ['ressource'], 'calendarBoard', 76.4, 73.6, [], { sw: 60, sh: 8 }, ['programme', 'calendrier']);
      slot(N.k10, ['ressource'], HIKE(69.6, 57.4, [['ROUTE DES RAVITOS', '0H20'], ['ARRIVÉE', '0H02']]), ['temps']);
      slot(N.k10, ['ressource', 'experience'], HIKE(92.4, 69.8, [['HAMEAU DES COUREURS', '0H50']]), ['temps']);
      put(N.k10, ['ressource'], 'morris', 49.4, 68.8, [5], { sw: 24, sh: 10 }, ['affiche']);
      // entonnoir de rubalise devant l'arche
      for (const [x, y] of [[60.6, 61.6], [62.4, 60.2]]) B.prop('trailPost', x, y + 3.6, [['#e8402e', '#f3ead6']], { sw: 6, sh: 4, shadowW: 4 });
      tape(55.6, 63.6, 51, 66.4); tape(60.4, 63.6, 62.4, 60.2); tape(62.4, 60.2, 65.6, 57.6, 4); tape(55.6, 63.6, 56.6, 60.4);
      bibs(46.4, 60, 56, 58.2, 10); bibs(62, 66, 71, 66.6, 12);
      B.house(46.8, 73.6, { seed: 61, w: 96, garden: false, b: { wallH: 40, roofD: 30 } }); B.house(64, 73.8, { seed: 63, w: 96, garden: false, b: { wallH: 40, roofD: 30, sign: 'BOULANGERIE', signStyle: 'wood' } });
            for (const [x, y] of [[47, 64.2], [68.2, 64.2], [72, 69.4], [80, 69.6], [90, 72.8]]) lamp(x, y);
      B.prop('car', 83.2, 73.6, ['#2f6fd8', 7], { sw: 56, sh: 12 });
      // spectateurs et coureurs
      for (let k = 0; k < 6; k++) B.npc({ id: 'kf' + k, x: 49.6 + k * 1.6, y: 57.9 + (k % 2) * 0.2, role: 'sit', seed: 1220 + k });
      for (let k = 0; k < 4; k++) B.npc({ id: 'ks' + k, x: 52 + k * 1.4, y: 66.6, role: 'stand', dir: 'up', seed: 1230 + k, bubble: k === 1 ? 'heart' : null });
      npcSlot(N.k10, 57.4, 66, 'stand', { dir: 'up' }); npcSlot(N.k10, 66.4, 59.6, 'stand', { dir: 'left', look: Object.assign(ART.randomLook(1236), { top: '#ffd84f', topStyle: 'jacket' }) }); npcSlot(N.k10, 52, 63.4, 'wander', { area: [48, 62, 8, 3] });
      runner('kr1', [[66, 55.4], [64.4, 59.4], [58, 63], [56, 65.4], [64.4, 59.4], [66, 55.4]], 120, 1240);
      runner('kr2', [[64.4, 59.4], [58, 63], [56, 65.4], [51, 64.4], [56, 65.4], [58, 63]], 90, 1241);
      runner('kr3', [[46.6, 64.5], [56, 64.5], [66, 65.6], [69, 71], [94, 71], [69, 71], [66, 65.6], [56, 64.5]], 105, 1242);
      B.animal({ kind: 'cat', x: 66.6, y: 71.8, col: '#2c2c3a' }); B.animal({ kind: 'pigeon', x: 60, y: 67.6, n: 4, spread: 40 });
      B.gates.push({ req: N.root, opens: N.k10, x: 46.3, y: 66.1, kind: 'v', len: 96, label: 'Le Village du 1er Dossard' });
      B.zone({ x: 42, y: 54, w: 54, h: 20, name: 'Le Village du 1er Dossard', node: N.k10 });

      /* ============ LA ROUTE DES RAVITOS (2) ============ */
      slot(N.mid, ['concept'], B.sprite(62, 44.6, ART.aidTent('#3f7a55', 'RAVITO 2'), { sw: 100, sh: 12 }), ['tente de ravitaillement']);
      slot(N.mid, ['experience'], B.sprite(80.4, 45.2, ART.aidTent('#2f6fd8', 'RAVITO 1'), { sw: 100, sh: 12 }), ['ravito', 'course']);
      slot(N.mid, ['experience'], B.sprite(27.6, 47, ART.aidTent('#e8a040', 'RAVITO 3'), { sw: 100, sh: 12 }), ['ravito', 'course']);
      put(N.mid, ['concept'], 'crsPanel', 70.2, 50.4, ['sections'], { sw: 34, sh: 6 }, ['carte des tronçons']);
      put(N.mid, ['concept'], 'bench', 40.4, 42.2, [], { sw: 32, sh: 6 }, ['banc du coup de mou']);
      put(N.mid, ['concept'], 'calfStatue', 87.6, 38.4, [], { sw: 24, sh: 8 }, ['mollet sculpté']);
      put(N.mid, ['concept'], 'mannequin', 57, 42.4, ['#3fa76a'], { sw: 12, sh: 5 }, ['gilet bien rempli']);
      put(N.mid, ['concept'], 'signpost', 16.6, 46.4, [['DERNIER', 'LACET']], { sw: 6, sh: 5 }, ['dernier lacet']);
      put(N.mid, ['secret'], 'flag', 4.6, 40.4, ['#2f5fb0', 'X'], { sw: 4, sh: 4, fps: 3 }, ['drapeau des highlands']);
      put(N.mid, ['objet'], 'chest', 35.6, 50.2, ['#3fa76a'], { sw: 18, sh: 6 });
      put(N.mid, ['jeu'], 'arcade', 74.6, 41.6, ['#7cc46a'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.mid, ['defi'], 'chalkboard', 61, 49.8, [13], { sw: 50, sh: 8 }, ['quiz']);
      put(N.mid, ['experience', 'ressource'], 'noticeBoard', 88.4, 49.8, [41], { sw: 40, sh: 8 }, ['course']);
      put(N.mid, ['experience', 'ressource'], 'noticeBoard', 8.8, 49.6, [43], { sw: 40, sh: 8 }, ['course']);
      slot(N.mid, ['ressource', 'experience'], HIKE(46, 41.2, [['CAMP DE NUIT', '1H15'], ['ARRIVÉE', '0H40']]), ['temps']);
      slot(N.mid, ['ressource', 'experience'], HIKE(3.4, 42.4, [['VALLÉE DES RAVITOS', '1H00']]), ['temps']);
      put(N.mid, ['ressource'], 'telescope', 33, 38.6, [], { sw: 14, sh: 6 }, ['regarder']);
      // balisage, rubalise, spectateurs
      const route = [[72, 48], [84, 47.6], [90, 42], [84, 38.6], [66, 38.6], [58, 40.6], [52, 44], [44, 44], [34, 41], [22, 40.4], [12, 43], [14, 48], [28, 49], [38, 47], [44, 44]];
      for (let k = 0; k + 1 < route.length; k++) { const [a, b] = [route[k], route[k + 1]]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 7 || (a[0] > 43 && a[0] < 53) || (b[0] > 43 && b[0] < 53)) continue; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 1.6; B.prop('trailPost', mx - 2, my, [['#e8402e', '#f3ead6']], { sw: 6, sh: 4, shadowW: 4 }); B.prop('trailPost', mx + 2, my, [['#e8402e', '#f3ead6']], { sw: 6, sh: 4, shadowW: 4 }); tape(mx - 2, my, mx + 2, my, 3); }
      for (const [x, y] of [[66.4, 44.8], [81.6, 49.2], [24.6, 50.4]]) B.prop('barrel', x, y, [], { sw: 14, sh: 6 });
      for (let k = 0; k < 3; k++) B.npc({ id: 'ms' + k, x: 76.4 + k * 1.4, y: 50, role: 'stand', dir: 'up', seed: 1250 + k, bubble: k === 0 ? 'talk' : null });
      B.npc({ id: 'mb', x: 40.4, y: 42.4, role: 'sit', seed: 1254 });
      npcSlot(N.mid, 64.8, 45.4, 'stand', { dir: 'left', look: Object.assign(ART.randomLook(1255), { top: '#f3ead6', topStyle: 'jacket' }) }); npcSlot(N.mid, 42.6, 42.6, 'stand', { dir: 'left' }); npcSlot(N.mid, 30.6, 48, 'stand', { dir: 'down' });
      for (let k = 0; k < 5; k++) { const rt = route.slice(0, 11).concat(route.slice(0, 11).reverse().slice(1, -1)); const off = (k * 4) % rt.length; runner('mr' + k, rt.slice(off).concat(rt.slice(0, off)), 80 + k * 9, 1260 + k); }
      for (const [x, y, c] of [[54.6, 48.4, '#e8402e'], [70.4, 41.2, '#ffd84f'], [86.4, 44.8, '#2f6fd8'], [18.6, 44.8, '#3fa76a'], [36, 45.6, '#ff8f3a']]) B.prop('flag', x, y, [c, ''], { sw: 4, sh: 4, fps: 3 });
      for (let k = 0; k < 3; k++) B.npc({ id: 'mf' + k, x: 55.6 + k * 1.2, y: 48.6, role: 'stand', dir: 'up', seed: 1300 + k, bubble: k === 2 ? 'heart' : null });
      for (let k = 0; k < 2; k++) B.npc({ id: 'mg' + k, x: 19.6 + k * 1.2, y: 45, role: 'stand', dir: 'up', seed: 1305 + k });
      B.animal({ kind: 'cow', x: 30, y: 37.8 }); B.animal({ kind: 'cow', x: 76, y: 40.4, col: '#f3ead6' }); B.animal({ kind: 'cow', x: 8, y: 47 });
      B.prop('picnic', 69.2, 45.4, [], { sw: 40, sh: 10 }); B.npc({ id: 'mpic', x: 69.2, y: 45.6, role: 'sit', seed: 1308 });
      B.gates.push({ req: N.k10, opens: N.mid, x: 66.5, y: E2[66] + 2.7, kind: 'h', len: 96, label: 'La Route des Ravitos' });
      B.zone({ x: 0, y: 34, w: 96, h: 20, name: 'La Route des Ravitos', node: N.mid });

      /* ============ LE CAMP DE NUIT (4) ============ */
      slot(N.ultra, ['concept'], clock(28.6, 31.4, 'BARRIÈRE', { sw: 50, sh: 8 }), ['horloge de la barrière']);
      slot(N.ultra, ['experience'], B.sprite(36.4, 31.6, ART.barrierGate(), { sw: 90, sh: 8 }), ['barrière horaire', 'course']);
      put(N.ultra, ['concept'], 'musette', 13.8, 32.4, [], { sw: 50, sh: 6 }, ['musette de ravito']);
      const hl = put(N.ultra, ['concept'], 'headlampHook', 24.8, 24.8, [], { sw: 6, sh: 4 }, ['frontale accrochée']);
      B.light(hl.x + 6, hl.y - 34, 40, '#fff2c8', 1.1, { flicker: 0.05 });
      put(N.ultra, ['concept'], 'campBed', 39.6, 24.8, ['#3f7a55'], { sw: 52, sh: 6 }, ['lit de camp']);
      B.prop('campBed', 39.6, 26.4, ['#7a5a8a'], { sw: 52, sh: 6 });
      put(N.ultra, ['concept'], 'bearStump', 4.8, 27.2, [], { sw: 28, sh: 8 }, ['souche qui ressemble à un ours']);
      put(N.ultra, ['concept'], 'signpost', 44.6, 30.6, [['ENCORE', 'UN PAS']], { sw: 6, sh: 5 }, ['borne « encore un pas »', 'encore un pas']);
      slot(N.ultra, ['concept'], anim(33.2, 24.4, ART.basin(), { fps: 1.5, ax: 20, ay: 22, sw: 30, sh: 6 }), ['bassine d\'eau tiède']);
      put(N.ultra, ['secret'], 'crsTable', 3.8, 24.2, ['pages'], { sw: 36, sh: 8 }, ['pages de livre arrachées']);
      put(N.ultra, ['objet'], 'chest', 47.6, 31.6, ['#2c2c3a'], { sw: 18, sh: 6 });
      put(N.ultra, ['jeu'], 'arcade', 16, 23.8, ['#ff4fa0'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.ultra, ['defi'], 'chalkboard', 22.6, 32.2, [15], { sw: 50, sh: 8 }, ['quiz']);
      for (const [x, y, c] of [[8.6, 25.2, '#e8a040'], [44.4, 25.2, '#3f7a55'], [28.6, 23.4, '#2f6fd8']]) slot(N.ultra, ['experience', 'ressource'], B.sprite(x, y, ART.tent(c), { sw: 56, sh: 14 }), ['nuit', 'bivouac', 'course']);
      slot(N.ultra, ['experience', 'ressource'], B.sprite(6.8, 32, ART.aidTent('#8a2a3a', 'SOUPE'), { sw: 100, sh: 12 }), ['soupe', 'ravito', 'nuit']);
      put(N.ultra, ['ressource', 'experience'], 'noticeBoard', 40.8, 32.2, [51], { sw: 40, sh: 8 }, ['ultra']);
      put(N.ultra, ['ressource', 'experience'], 'noticeBoard', 33.4, 32.4, [53], { sw: 40, sh: 8 }, ['nuit']);
      slot(N.ultra, ['ressource'], HIKE(21.6, 27.6, [['HAUTE ROUTE', '2H30'], ['REFUGES', '1H50']]), ['temps']);
      const soup = glowAnim(10, 32.6, ART.soupPot().map(o => ({ cv: o.cv, glow: o.glow, ax: 15, ay: 28 })), { fps: 3, sw: 22, sh: 6 });
      B.light(soup.x, soup.y - 8, 60, '#ff9a4a', 0.9, { flicker: 0.1 }); B.emitter({ kind: 'smoke', x: soup.x, y: soup.y - 20, rate: 1.4 });
      fire(30.4, 25.8); fire(10.4, 29.4, 90);
      for (const [x, y] of [[26.4, 30.8], [34.6, 29.8], [15.4, 25.4], [42, 29.8]]) lantern(x, y, rng() < 0.5 ? '#ffcf7a' : '#e8402e');
      B.npc({ id: 'us1', x: 29.2, y: 26.4, role: 'sit', seed: 1270 }); B.npc({ id: 'us2', x: 31.6, y: 26.4, role: 'sit', seed: 1271 }); B.npc({ id: 'us3', x: 39.6, y: 25, role: 'sit', seed: 1272 });
      B.npc({ id: 'us4', x: 9.2, y: 29.8, role: 'sit', seed: 1273 });
      npcSlot(N.ultra, 26.6, 31.8, 'stand', { dir: 'down', look: Object.assign(ART.randomLook(1274), { top: '#e8402e', topStyle: 'jacket' }) }); npcSlot(N.ultra, 35.4, 26.6, 'stand', { dir: 'left', look: Object.assign(ART.randomLook(1275), { hat: 'cap', scarf: '#7a5ad8' }) });
      runner('ur1', [[19.5, 32.6], [19.5, 30], [26, 28.4], [36, 28], [48, 28.4], [36, 28], [26, 28.4], [19.5, 30]], 70, 1276, { hat: 'beanie' });
      headlamp([[19.5, 32.6], [19.5, 30], [26, 28.4], [36, 28], [48, 28.4]], 60, 0); headlamp([[19.5, 32.6], [19.5, 30], [26, 28.4], [36, 28], [48, 28.4]], 60, 180); headlamp([[19.5, 30], [12, 26], [11.5, E6[11] + 2.5]], 40, 90);
      B.gates.push({ req: N.mid, opens: N.ultra, x: 19.5, y: E4[19] + 2.7, kind: 'h', len: 96, label: 'Le Camp de Nuit' });
      B.zone({ x: 0, y: 20, w: 51, h: 14, name: 'Le Camp de Nuit', node: N.ultra });

      /* ============ LA HAUTE ROUTE (6 et 8) ============ */
      slot(N.mont, ['concept'], B.sprite(24.2, 5.2, ART.colSign('COL 2763'), { sw: 60, sh: 8 }), ['col enneigé balisé']);
      slot(N.mont, ['concept'], B.sprite(21.6, 17.8, ART.aidTent('#c0303a', 'BASE VIE'), { sw: 100, sh: 12 }), ['tente de base de vie']);
      put(N.mont, ['concept'], 'minuteStone', 6.6, 16.4, [100], { sw: 12, sh: 6 }, ['borne des 100 km']);
      const fl = [[14.4, 5.4, '#e8402e'], [16.8, 4.8, '#f3ead6'], [19.2, 5.4, '#2f6fd8']].map(([x, y, c]) => B.prop('flag', x, y, [c, ''], { sw: 4, sh: 4, fps: 3 }));
      slot(N.mont, ['concept'], fl[1], ['trois drapeaux alpins']);
      slot(N.mont, ['concept'], anim(40.6, 16.8, ART.weathervane(), { fps: 1, ax: 20, ay: 84, sw: 14, sh: 6 }), ['girouette du col']);
      const esc = B.sprite(34, E8[31] + 2.4, { cv: ART.icon('concept'), w: 11, h: 11, ax: 5, ay: 11 }, { solid: false, shadow: false }); esc.hidden = true;
      slot(N.mont, ['concept'], esc, ['escalier de pierre']);
      put(N.mont, ['secret'], 'framedBib', 46.4, 4.2, [], { sw: 8, sh: 5 }, ['dossard de 2003']);
      put(N.mont, ['objet'], 'chest', 5.6, 4.8, ['#e8e2d6'], { sw: 18, sh: 6 });
      put(N.mont, ['objet'], 'chest', 49.4, 3.8, ['#c9a86a'], { sw: 18, sh: 6 });
      put(N.mont, ['jeu'], 'arcade', 36.6, 4.4, ['#52f2ff'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.mont, ['defi'], 'chalkboard', 45.6, 17.4, [17], { sw: 50, sh: 8 }, ['quiz']);
      put(N.mont, ['experience', 'ressource'], 'noticeBoard', 28.6, 17.6, [61], { sw: 40, sh: 8 }, ['ultra', 'montagne']);
      put(N.mont, ['ressource', 'experience'], 'noticeBoard', 10, 3.6, [63], { sw: 40, sh: 8 }, ['montagne']);
      slot(N.mont, ['experience', 'ressource'], HIKE(17, 14.6, [['COL', '0H45'], ['BASE VIE', '0H05']]), ['temps']);
      slot(N.mont, ['ressource', 'experience'], HIKE(29.8, 4.4, [['SOMMET', '0H30'], ['BASE VIE', '0H40']]), ['temps']);
      slot(N.mont, ['experience', 'ressource'], B.sprite(41.6, 4, ART.tent('#e25a5a'), { sw: 56, sh: 14 }), ['bivouac', 'montagne']);
      slot(N.mont, ['experience', 'ressource'], B.sprite(36.6, 17.2, ART.tent('#ff8f3a'), { sw: 56, sh: 14 }), ['bivouac', 'base de vie']);
      put(N.mont, ['ressource', 'experience'], 'telescope', 48, 8.4, [], { sw: 14, sh: 6 }, ['regarder']);
      slot(N.mont, ['ressource', 'experience'], B.prop('summitCross', 2.8, 3.6, [], { sw: 14, sh: 6 }), ['sommet']);
      for (const [x, y, s] of [[26.4, 2.4, 31], [8.4, 9.4, 33], [44, 14.4, 35], [3, 13.6, 37]]) B.prop('cairn', x, y, [s], { sw: 16, sh: 6 });
      npcSlot(N.mont, 26.6, 8.2, 'stand', { dir: 'down', look: Object.assign(ART.randomLook(1280), { scarf: '#3fa76a', backpack: '#2c2c3a' }) }); npcSlot(N.mont, 13.4, 16.6, 'stand', { dir: 'right' });
      runner('hr1', [[11.5, E6[11] - 1], [16, 15.6], [26, 15.4], [31.5, E8[31] + 2], [31.5, E8[31] - 1], [26, 7.4], [14, 7], [26, 7.4], [31.5, E8[31] - 1], [31.5, E8[31] + 2], [26, 15.4], [16, 15.6]], 70, 1281, { hat: 'cap', backpack: '#2c2c3a' });
      runner('hr2', [[31.5, E8[31] - 1], [40, 6.4], [50, 6.6], [40, 6.4]], 55, 1282, { hat: 'beanie' });
      for (let k = 0; k < 4; k++) headlamp([[11.5, E6[11] - 1], [16, 15.6], [26, 15.4], [31.5, E8[31] + 2], [31.5, E8[31] - 1], [26, 7.4], [14, 7]], 45, k * 90);
      B.gates.push({ req: N.ultra, opens: N.mont, x: 11.5, y: E6[11] + 2.7, kind: 'h', len: 96, label: 'La Haute Route' });
      B.zone({ x: 0, y: 0, w: 54, h: 20, name: 'La Haute Route', node: N.mont });

      /* ============ LE CHEMIN DES REFUGES (4 à 8) ============ */
      const ref1 = B.building(61, 29.6, { w: 160, wallH: 48, roofD: 34, roof: 'slate', wall: 'stone', sign: 'REFUGE DU LAC', signStyle: 'wood', windows: 2, seed: 421, chimney: 1 });
      slot(N.trav, ['experience', 'ressource'], ref1, ['refuge', 'itinérance', 'sortie']);
      B.emitter({ kind: 'smoke', x: ref1.x + 38, y: ref1.y - 100, rate: 0.8 });
      const ref2 = B.building(61.6, 17.6, { w: 192, wallH: 56, roofD: 40, roof: 'slate', roofRamp: 'roofS', wall: 'stone', sign: 'REFUGE DES LAUZES', signStyle: 'wood', door: 'double', windows: 2, seed: 423, chimney: 1, flowerbox: 1 });
      slot(N.trav, ['experience', 'concept'], ref2, ['refuge au toit de lauzes', 'refuge']);
      B.emitter({ kind: 'smoke', x: ref2.x + 46, y: ref2.y - 116, rate: 1 });
      put(N.trav, ['concept'], 'crsTable', 82.2, 17.4, ['carnet'], { sw: 36, sh: 8 }, ['carnet de route']);
      put(N.trav, ['concept'], 'waterFilter', 81.4, 28.4, [], { sw: 16, sh: 6 }, ['filtre à eau']);
      put(N.trav, ['concept'], 'packedTent', 71.6, 29.4, [], { sw: 34, sh: 6 }, ['tente repliée']);
      put(N.trav, ['concept'], 'slippers', 70.8, 16.6, [], { sw: 42, sh: 6 }, ['chaussons de refuge']);
      put(N.trav, ['concept'], 'patchedPack', 74.4, 25.4, [], { sw: 20, sh: 6 }, ['sac à dos rapiécé']);
      put(N.trav, ['concept'], 'crsPanel', 90.4, 17.2, ['gr'], { sw: 34, sh: 6 }, ['panneau gr']);
      put(N.trav, ['concept'], 'crsTable', 74.6, 6.4, ['watch'], { sw: 36, sh: 8 }, ['chronomètre de poche']);
      const dune = B.sprite(90.4, 30.8, { cv: ART.icon('concept'), w: 11, h: 11, ax: 5, ay: 11 }, { solid: false, shadow: false }); dune.hidden = true;
      slot(N.trav, ['secret'], dune, ['dune de sable']);
      put(N.trav, ['objet'], 'chest', 92.4, 4.4, ['#8a5a3a'], { sw: 18, sh: 6 });
      put(N.trav, ['jeu'], 'arcade', 64.6, 7, ['#a66bff'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.trav, ['defi'], 'chalkboard', 92, 24.4, [19], { sw: 50, sh: 8 }, ['quiz']);
      put(N.trav, ['ressource', 'experience'], 'noticeBoard', 59.8, 24.8, [71], { sw: 40, sh: 8 }, ['itinérance']);
      slot(N.trav, ['ressource', 'experience'], HIKE(59.2, 33, [['REFUGE DU LAC', '0H10'], ['LAUZES', '1H20'], ['SOMMET', '2H40']]), ['temps']);
      B.prop('summitCross', 84.6, 3.6, [], { sw: 14, sh: 6 }); B.prop('bench', 59.4, 19.6, [], { sw: 32, sh: 6 }); B.prop('logPile', 59.2, 16.2, [6], { sw: 40, sh: 8 }); B.prop('bench', 69.6, 29.8, [], { sw: 32, sh: 6 });
      B.animal({ kind: 'duck', x: 86, y: 26.4, n: 2, spread: 30 });
      for (const [x, y, s] of [[78, 21.8, 41], [92.6, 12.6, 43], [70.4, 2.6, 45], [88.6, 8.4, 47]]) B.prop('cairn', x, y, [s], { sw: 16, sh: 6 });
      lantern(68.4, 30.4); lantern(72.6, 18.4);
      npcSlot(N.trav, 67.6, 30.2, 'stand', { dir: 'down', look: Object.assign(ART.randomLook(1290), { hairC: '#e8e8e8', hair: 'long', top: '#8a5a3a' }) }); npcSlot(N.trav, 84.6, 18.6, 'stand', { dir: 'left', look: Object.assign(ART.randomLook(1291), { backpack: '#3f6a8a' }) });
      B.npc({ id: 'tw1', x: 59.4, y: 19.8, role: 'sit', seed: 1292 }); B.npc({ id: 'tw2', x: 69.6, y: 30, role: 'sit', seed: 1293 });
      runner('tr1', [[56, 28.4], [59, 31], [68, 31.4], [77, E6[77] + 2.4], [77, E6[77] - 0.6], [80, 16], [87, E8[87] + 2.4], [87, E8[87] - 0.6], [80, 5], [66, 5.4], [80, 5], [87, E8[87] - 0.6], [87, E8[87] + 2.4], [80, 16], [77, E6[77] - 0.6], [77, E6[77] + 2.4], [68, 31.4], [59, 31]], 60, 1294, { backpack: '#3f6a8a', hat: 'bucket' });
      headlamp([[56, 28.4], [59, 31], [68, 31.4], [77, E6[77] + 2.4], [77, E6[77] - 0.6], [80, 16], [87, E8[87] + 2]], 40, 0);
      B.gates.push({ req: N.ultra, opens: N.trav, x: 56.3, y: 30.1, kind: 'v', len: 96, label: 'Le Chemin des Refuges' });
      B.zone({ x: 56, y: 0, w: 40, h: 34, name: 'Le Chemin des Refuges', node: N.trav });

      /* sorties, arrivée */
      R.exits.push({ x: 0, y: 63, w: 2, h: 4, to: 'trail-securite', label: 'Les Crêtes de la Prudence' });
      R.exits.push({ x: 94, y: 69, w: 2, h: 4, to: 'trail-communaute', label: 'Le Hameau des Coureurs' });
      R.exits.push({ x: 0, y: 42, w: 2, h: 4, to: 'trail-aliment', label: 'Vallée des Ravitos' });
      R.exits.push({ x: 18, y: 72.6, w: 8, h: 1.4, to: 'planete', label: 'Reprendre la navette' });
      R.spawn = { x: 22 * T, y: 70 * T };

      /* ============ VÉGÉTATION ============ */
      B.forestFill(0.68, ['leaf', 'leafB', 'leaf'], 0.5);
      const keep = [[8, 58, 30, 16], [44, 55, 50, 19], [48, 37, 46, 14], [2, 22, 48, 12], [56, 22, 38, 12], [56, 12, 38, 8], [2, 12, 48, 8], [2, 0, 92, 10]];
      const busy = (x, y) => npcSlots.concat(R.npcs).some(n => Math.hypot(n.x - x, n.y - y) < 1.8) || S.some(s => Math.hypot(s.ent.x / T - x, s.ent.y / T - y) < 1.6);
      B.scatter(2, 1, 92, 71, 320, 2.2, (x, y) => {
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3]) && rng() < 0.8) return;
        if (busy(x, y)) return;
        const h = WORLD.heightAt(R, x * T, y * T); const r = rng();
        if (h >= 8) { if (r < 0.75) B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 14)), { sw: 16, sh: 6, shadow: false }); }
        else if (h >= 6) { if (r < 0.3) B.pine(x, y, { kind: 'leafB', h: rng.int(56, 80) }); else if (r < 0.8) B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 12)), { sw: 16, sh: 6, shadow: false }); }
        else if (h >= 4) { if (r < 0.6) B.pine(x, y, { kind: rng() < 0.7 ? 'leafB' : 'leaf' }); else if (r < 0.8) B.bush(x, y, { r: 9, kind: 'leafB' }); else B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 11)), { sw: 14, sh: 6, shadow: false }); }
        else if (r < 0.45) B.tree(x, y, { kind: rng() < 0.15 ? 'leafO' : rng() < 0.3 ? 'leafB' : 'leaf', r: rng.int(30, 46) });
        else if (r < 0.6) B.pine(x, y);
        else if (r < 0.9) B.bush(x, y, { r: rng.int(9, 13), flowers: rng() < 0.35 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 11)), { sw: 14, sh: 6, shadow: false });
      }, [M.GRASS, M.FOREST, M.MEADOW, M.MOSS, M.SCREE, M.ROCK, M.SNOW]);
      // butte : haie et murets sur les bords
      for (let y = 58.6; y < 66; y += 1.4) { B.bush(71.4, y, { r: 9, wide: 1, kind: 'leafB', walk: true }); if (y > 59.5) B.bush(94.4, y, { r: 9, wide: 1, kind: 'leafB', walk: true }); }
      for (let x = 1; x < W - 1; x++) for (const E of [E2, E4, E6]) {
        if ([46, 52, 54].some(c => Math.abs(x - c) < 4)) continue;
        if (rng() < 0.2) { const y = E[x] + 2.5 + rng() * 0.4; const m = B.get(x, Math.floor(y)); if ([M.GRASS, M.MOSS, M.MEADOW, M.SCREE].includes(m) && !busy(x, y) && !R.solids.some(s => Math.abs(s.x + s.w / 2 - x * T) < s.w / 2 + 12 && Math.abs(s.y - y * T) < 20)) { if (rng() < 0.55) B.sprite(x + rng() * 0.6, y, ART.rock(rng.int(1, 40), rng.int(5, 9)), { sw: 12, sh: 5, shadow: false }); else B.bush(x + 0.4, y, { r: rng.int(8, 10), kind: 'leafB', wide: 1.2 }); } }
      }
      for (let i = 0; i < 1200; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST && m !== M.MOSS) continue;
        if (rng() < 0.8) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.4); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.8 + rng() * 0.7, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff', '#ffb35c'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
