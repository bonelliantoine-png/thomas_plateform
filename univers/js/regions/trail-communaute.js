/* Région « Le Hameau des Coureurs » : branche Communauté de la planète Trail.
   En bas, le village : la Place du Hameau et sa fontaine (0), le Café des Run Clubs à l'ouest (0, ouvert).
   Sur la terrasse du dessus, le Stade du Club et sa piste en cendrée (2), puis, de l'autre côté du ruisseau,
   la Tente des Bénévoles (2). Tout en haut, l'École des Meneurs et ses vergers (4). */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = {
    root: 'trail-communaute', run: 'trail-communaute-runclub', club: 'trail-communaute-club',
    bene: 'trail-communaute-benevole', enc: 'trail-communaute-encadrer'
  };
  REG['trail-communaute'] = {
    id: 'trail-communaute', planet: 'trail', branch: 'communaute', name: 'Le Hameau des Coureurs', nodes: N,
    games: { 'trail-communaute': 'tap-tempo', 'trail-communaute-runclub': 'pace-estimate', 'trail-communaute-club': 'plan-builder', 'trail-communaute-benevole': 'pack-bag', 'trail-communaute-encadrer': 'plan-builder' },
    build() {
      const W = 94, H = 70;
      const B = WORLD.builder({ id: 'trail-communaute', planet: 'trail', branch: 'communaute', name: 'Le Hameau des Coureurs', W, H, seed: 9933 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = []; const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const npcSlots = B.npcSlots = []; const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const put = (node, kinds, name, x, y, args, o, tags) => slot(node, kinds, B.prop(name, x, y, args || [], o || {}), tags || []);
      const HIKE = (x, y, lines) => B.prop('hikeSign', x, y, [lines], { sw: 6, sh: 5 });
      const anim = (x, y, frames, o = {}) => { const f0 = frames[0]; return B.sprite(x, y, { frames, w: f0.width, h: f0.height, ax: o.ax != null ? o.ax : Math.round(f0.width / 2), ay: o.ay != null ? o.ay : f0.height - 3 }, o); };
      const glowAnim = (x, y, arr, o = {}) => { const f0 = arr[0].cv; return B.sprite(x, y, { frames: arr.map(a => a.cv), glows: arr.map(a => a.glow), w: f0.width, h: f0.height, ax: arr[0].ax, ay: arr[0].ay }, o); };
      const lamp = (x, y) => { const l = B.prop('lamp', x, y, ['classic'], { sw: 6, sh: 5, shadowW: 5 }); B.light(l.x, l.y - 40, 84, '#ffd9a0', 1.25, { night: true, flicker: 0.04 }); return l; };
      const lantern = (x, y, c = '#ffcf7a') => { const l = B.prop('lanternPost', x, y, [c], { sw: 6, sh: 5 }); B.light(l.x + 10, l.y - 44, 74, c, 1.15, { night: true, flicker: 0.12 }); return l; };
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
      const bibs = (x0, y0, x1, y1, sag = 14) => B.string(x0 * T, y0 * T, x1 * T, y1 * T, { bibs: true, cols: BIBS, sag });
      const garland = (x0, y0, x1, y1, sag = 14) => B.string(x0 * T, y0 * T, x1 * T, y1 * T, { sag, cols: ['#ffd84f', '#fff6e8', '#ff8f3a', '#ff8fb0'] });
      const hidden = (x, y) => { const e = B.sprite(x, y, { cv: ART.icon('concept'), w: 11, h: 11, ax: 5, ay: 11 }, { solid: false, shadow: false }); e.hidden = true; return e; };

      /* ============ SOLS ET RELIEF ============ */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x, y, H - 1 - y); if (e < 1.6 + PX.fbm(x / 6, y / 6, 23, 2) * 2.4) B.set(x, y, M.FOREST); }
      const bump = (x, c, w, a) => a * Math.exp(-(((x - c) / w) ** 2));
      const E4 = [], E2 = [];
      for (let x = 0; x < W; x++) {
        E4.push(Math.round(18 + PX.fbm(x / 7, 2, 61, 2) * 2 + bump(x, 68, 6, 1.5)));
        E2.push(Math.round(40 + PX.fbm(x / 7, 4, 62, 2) * 2 + bump(x, 30, 6, 1.5)));
      }
      for (const [E, x0] of [[E2, 70], [E4, 18], [E2, 47], [E4, 47]]) for (let x = x0 - 3; x < x0 + 6; x++) E[x] = E[x0 + 1];
      for (let x = 0; x < W; x++) { B.heightRect(x, 0, 1, E2[x], 2); B.heightRect(x, 0, 1, E4[x], 4); }
      B.blob(70, 8, 16, 6, M.MEADOW, 0.3, [M.GRASS]); B.blob(16, 30, 10, 5, M.MEADOW, 0.3, [M.GRASS]); B.blob(82, 50, 8, 4, M.MEADOW, 0.3, [M.GRASS]);
      for (let y = 42; y < 69; y++) for (let x = 3; x < 91; x++) if (B.get(x, y) === M.FOREST) B.set(x, y, M.GRASS);

      /* ruisseau : source au pied de l'école, étang du village */
      B.blob(48.6, 15.4, 2.6, 1.4, M.WATER, 0.2);
      B.path([[48.6, 16], [48.6, 22], [47.6, 28], [48.2, 33], [48.6, 38], [48.6, 44]], 2.6, M.WATER);
      B.blob(48.6, 46.2, 4.4, 2.4, M.MEADOW, 0.2, [M.GRASS]); B.blob(48.6, 46.2, 3.2, 1.8, M.WATER, 0.25);
      B.blob(48, 29.5, 5.2, 4, M.WATER, 0.08); B.rect(45, 28, 7, 3, M.WOOD);   // pont des bénévoles (gardé)
      B.rect(46, 9, 5, 2, M.WOOD);                                   // passerelle de l'école
      for (let y = 16; y < 46; y++) for (let x = 43; x < 54; x++) { const m = B.get(x, y); if ((m === M.GRASS || m === M.MEADOW) && (B.get(x - 1, y) === M.WATER || B.get(x + 1, y) === M.WATER) && rng() < 0.6) B.set(x, y, M.SAND); }

      /* village : place pavée, rues, jardins */
      B.rect(33, 52, 28, 12, M.COBBLE);
      B.path([[46, 70], [46, 64]], 4, M.ASPHALT);
      B.path([[0, 58], [33, 58]], 2.4, M.COBBLE);                     // rue du café
      B.path([[61, 57], [92, 56]], 2.4, M.COBBLE);                    // rue de l'est
      B.path([[71.5, E2[71] + 2], [71.5, 48], [66, 52], [61, 54]], 2, M.DIRT);
      B.rect(4, 52.4, 16, 3, M.WOOD);                                 // terrasse du café
      B.path([[64, 47.6], [90, 47.6]], 1.6, M.GRAVEL); B.disc(76.6, 47.6, 2.6, M.GRAVEL);   // jardin public
      // terrasse 2 : stade, chemin des bénévoles
      B.rect(60, 25, 26, 10, M.TRACK); B.disc(60, 30, 5, M.TRACK); B.disc(86, 30, 5, M.TRACK);
      B.rect(60, 27.4, 26, 5.2, M.GRASS); B.disc(60, 30, 2.6, M.GRASS); B.disc(86, 30, 2.6, M.GRASS);
      B.path([[71.5, E2[71] - 1], [71.5, 35.6]], 2, M.DIRT); B.path([[52, 29.5], [54.6, 29.5]], 2, M.DIRT);
      B.path([[86, 34.6], [91, 32], [94, 31]], 2, M.DIRT);
      B.path([[45, 29.5], [36, 30.4], [26, 33], [19.5, E4[19] + 2]], 2, M.DIRT); B.path([[36, 30.4], [36, 37.4]], 1.6, M.DIRT);
      
      // terrasse 4 : école, cour, vergers
      B.rect(4, 12, 40, 5, M.PLAZA);
      B.path([[19.5, E4[19] - 1], [19.5, 15]], 2, M.DIRT); B.path([[44, 14], [58, 12], [72, 13], [86, 10]], 1.6, M.DIRT);

      /* escaliers, cascades */
      B.stairs(70, E2[71], 3, 2); B.stairs(18, E4[19], 3, 2);
      for (const [e] of [[E4[48]], [E2[48]]]) { B.ent({ type: 'sprite', x: 48.6 * T, y: (e + 2) * T + 10, frames: ART.waterfall(2 * T, 3 * T), fps: 8, ax: 1.5 * T, ay: 2 * T + 10, z: 40 }); B.emitter({ kind: 'smoke', x: 48.6 * T, y: (e + 2) * T + 6, rate: 3 }); }

      /* ============ LA PLACE DU HAMEAU (racine, 0) ============ */
      slot(N.root, ['concept'], anim(47, 59.6, ART.bigFountain(), { fps: 6, ax: 52, ay: 86, sw: 96, sh: 26 }), ['fontaine de la place']);
      const maison = B.building(33.6, 51.4, { w: 224, wallH: 84, roof: 'tile', wall: 'plaster', wallColor: '#e8c8a8', sign: 'MAISON DES COUREURS', signStyle: 'board', signColor: '#c0303a', door: 'double', windows: 3, flowerbox: 1, seed: 501, extras: ['banner', 'plants'], bannerColor: '#3fa76a' });
      slot(N.root, ['experience', 'ressource'], maison, ['association', 'rencontre', 'sortie']);
      const boul = B.building(52.6, 51.4, { w: 160, wallH: 84, roof: 'tile', roofRamp: 'roofG', wall: 'brick', sign: 'BOULANGERIE', signStyle: 'wood', shop: true, door: 'glass', awning: '#ffd84f', awningW: 56, seed: 503, chimney: 1, extras: ['plants'] });
      slot(N.root, ['ressource', 'experience'], boul, ['pause', 'rencontre']);
      B.emitter({ kind: 'smoke', x: boul.x + 34, y: boul.y - 150, rate: 1 });
      put(N.root, ['concept'], 'noticeBoard', 37, 55.4, [5], { sw: 40, sh: 8 }, ['panneau d\'affichage']);
      slot(N.root, ['concept'], glowAnim(57.6, 59.8, ART.bigClock('PARC'), { fps: 1, sw: 50, sh: 8 }), ['chronomètre de parc']);
      put(N.root, ['concept'], 'bell', 40.6, 61.4, [], { sw: 26, sh: 6 }, ['cloche de rassemblement']);
      put(N.root, ['concept'], 'handStatue', 76.6, 48.6, [], { sw: 30, sh: 8 }, ['main tendue sculptée']);
      put(N.root, ['concept'], 'joelette', 82.4, 47.8, [], { sw: 60, sh: 6 }, ['joëlette']);
      put(N.root, ['secret'], 'comTable', 88.4, 45.2, ['book'], { sw: 36, sh: 8 }, ['livre jauni']);
      put(N.root, ['jeu'], 'arcade', 59.8, 54.6, ['#ff8f3a'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.root, ['defi'], 'chalkboard', 35, 62.6, [5], { sw: 50, sh: 8 }, ['quiz']);
      put(N.root, ['ressource', 'experience'], 'morris', 55.4, 62.8, [9], { sw: 24, sh: 10 }, ['affiche', 'sortie']);
      slot(N.root, ['ressource'], B.prop('busStop', 40.6, 67.6, [], { sw: 66, sh: 8 }), ['navette']);
      slot(N.root, ['ressource', 'experience'], HIKE(89.6, 54.6, [['PREMIÈRES FOULÉES', '1H10']]), ['temps']);
      put(N.root, ['objet'], 'chest', 66.2, 45.2, ['#e6c06a'], { sw: 18, sh: 6 });
      // jardin public, maisons, vie
      for (const [x, y] of [[66, 49.4], [72.4, 49.4]]) B.prop('bench', x, y, [], { sw: 32, sh: 6 });
      B.prop('pot', 63.4, 52.8, [3], { sw: 12, sh: 6 }); B.prop('pot', 65, 53.4, [5], { sw: 12, sh: 6 });
      for (const [x, y, c] of [[69.4, 46.8, '#ff8fb0'], [86.4, 50.8, '#ffd75e'], [38, 64.4, '#9fb8ff'], [57.4, 64.6, '#ff8fb0']]) B.decal(ART.flowerBed(c, 30), x * T - 32, y * T - 19, 1);
      B.house(63.4, 63.6, { seed: 71, w: 128 }); B.house(71.6, 63.4, { seed: 73, w: 96 }); B.house(79, 63.8, { seed: 75, w: 128 }); B.house(86.6, 63.4, { seed: 77, w: 96, garden: false });
      B.house(77, 54, { seed: 81, w: 128, garden: false, b: { wallH: 56, sign: 'ÉPICERIE', signStyle: 'wood', shop: true, awning: '#3fa76a' } });
      B.sprite(84.6, 54.4, ART.laundry(3), { sw: 4, sh: 4, shadow: false });
      garland(33.6, 52.2, 47, 55.6, 12); garland(47, 55.6, 60.6, 52.2, 12); bibs(33.4, 64, 46, 60.4, 10); bibs(48, 60.4, 60.6, 64, 10);
      for (const [x, y] of [[33.4, 53.2], [60.6, 53.2], [33.4, 63.6], [60.8, 63.6], [44, 66.4], [50, 66.4], [68, 56.4], [84, 56.2]]) lamp(x, y);
      for (const [x, y, s] of [[34, 57.4, 2], [60.4, 57.2, 4], [52, 62.6, 6], [42.4, 62.6, 8]]) B.prop('pot', x, y, [s], { sw: 12, sh: 6 });
      B.prop('bike', 62.6, 60.4, ['#e8402e'], { sw: 26, sh: 6 }); B.prop('bike', 62.4, 61.6, ['#52a8ff'], { sw: 26, sh: 6 }); B.prop('car', 52.6, 68.4, ['#3fa76a', 9], { sw: 56, sh: 12 });
      B.animal({ kind: 'pigeon', x: 44, y: 61, n: 5, spread: 60 }); B.animal({ kind: 'cat', x: 58.6, y: 57.6, col: '#e8a050' }); B.animal({ kind: 'duck', x: 48.6, y: 46.4, n: 3, spread: 40 });
      npcSlot(N.root, 43.6, 62.4, 'stand', { dir: 'right' }); npcSlot(N.root, 51.8, 57.6, 'stand', { dir: 'down' }); npcSlot(N.root, 47, 63.6, 'wander', { area: [35, 61, 24, 2.6] });
      B.npc({ id: 'hp1', x: 66, y: 49.6, role: 'sit', seed: 1401 }); B.npc({ id: 'hp2', x: 72.4, y: 49.6, role: 'sit', seed: 1402 }); B.npc({ id: 'hp3', x: 73.6, y: 49.6, role: 'sit', seed: 1403 });
      for (let k = 0; k < 4; k++) B.npc({ id: 'hw' + k, x: 40 + k * 4, y: 60.6, role: 'wander', area: [34, 56, 26, 7], seed: 1404 + k, bubble: k === 1 ? 'talk' : null });
      B.npc({ id: 'hw4', x: 80, y: 56, role: 'wander', area: [62, 55.4, 28, 1.6], seed: 1408 }); B.npc({ id: 'hk1', x: 80, y: 46.6, role: 'stand', dir: 'left', seed: 1409 });
      B.npc({ id: 'hq1', x: 55.6, y: 52.6, role: 'stand', dir: 'up', seed: 1410 }); B.npc({ id: 'hq2', x: 54.4, y: 52.8, role: 'stand', dir: 'up', seed: 1411 });
      runner('hr1', [[2, 58], [33, 58], [40, 60.6], [54, 60.6], [61, 57], [92, 56], [61, 57], [54, 60.6], [40, 60.6], [33, 58]], 110, 1412);
      headlamp([[2, 58], [33, 58], [40, 60.6], [54, 60.6], [61, 57], [92, 56]], 80, 0); headlamp([[2, 58], [33, 58], [40, 60.6], [54, 60.6], [61, 57], [92, 56]], 80, 600);
      B.zone({ x: 31, y: 42, w: 63, h: 28, name: 'La Place du Hameau', node: N.root });

      /* ============ LE CAFÉ DES RUN CLUBS (0) ============ */
      const cafe = B.building(5, 51.6, { w: 224, wallH: 84, roof: 'tile', roofRamp: 'roofB', wall: 'wood', sign: 'CAFÉ DES RUN CLUBS', signStyle: 'neon', signColor: '#ffd84f', shop: true, door: 'glass', doorW: 22, awning: '#c0303a', awning2: '#f3ead6', awningW: 64, seed: 511, extras: ['lights', 'plants'] });
      slot(N.run, ['concept'], cafe, ['porte du café']);
      put(N.run, ['concept'], 'shoeCounter', 22.4, 55.8, [], { sw: 76, sh: 10 }, ['comptoir aux baskets']);
      put(N.run, ['concept'], 'paceSigns', 27.8, 61.6, [], { sw: 60, sh: 6 }, ['pancartes d\'allure']);
      const tl = put(N.run, ['concept'], 'tailLamp', 13, 61.4, [], { sw: 6, sh: 4 }, ['lampe de serre-file']);
      B.light(tl.x, tl.y - 42, 40, '#ff3a3a', 1, { night: true, flicker: 0.2 });
      put(N.run, ['concept'], 'cafeSlate', 4.4, 55.6, [], { sw: 20, sh: 6 }, ['ardoise du café']);
      slot(N.run, ['concept'], glowAnim(31.2, 56.4, ART.trafficLight(), { fps: 0.5, sw: 6, sh: 4 }), ['feu tricolore']);
      B.decal(ART.flourTrail(), 10 * T, 64.4 * T, 1);
      slot(N.run, ['secret'], hidden(14.4, 65.2), ['traînée de farine']);
      put(N.run, ['objet'], 'comTable', 16.2, 54, ['mugs'], { sw: 36, sh: 8 }, ['tasse']);
      put(N.run, ['jeu'], 'arcade', 5.8, 64.6, ['#ffd84f'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.run, ['defi'], 'chalkboard', 21.4, 61.8, [9], { sw: 50, sh: 8 }, ['quiz']);
      put(N.run, ['experience', 'ressource'], 'noticeBoard', 26.6, 56, [15], { sw: 40, sh: 8 }, ['run club', 'sortie']);
      B.building(19, 51.4, { w: 128, wallH: 56, roof: 'tile', roofRamp: 'roofG', wall: 'plaster', wallColor: '#c9d8c0', sign: 'BOUTIQUE TRAIL', signStyle: 'wood', shop: true, door: 'glass', awning: '#3fa76a', awningW: 48, seed: 513, extras: ['plants'] });
      B.building(24.4, 51.4, { w: 160, wallH: 84, roof: 'tile', wall: 'brick', windows: 3, seed: 515, chimney: 1, flowerbox: 1 });
      garland(2, 57.2, 16, 57.4, 10); garland(16, 57.4, 30, 57.2, 10);
      put(N.run, ['experience', 'ressource'], 'morris', 9.6, 62, [13], { sw: 24, sh: 10 }, ['affiche', 'sortie']);
      slot(N.run, ['experience', 'ressource'], HIKE(3.6, 60.8, [['TERRES DES DOSSARDS', '0H50']]), ['temps']);
      slot(N.run, ['ressource', 'experience'], B.prop('signpost', 30.6, 61.4, [['CAFÉ', 'STADE', 'ÉCOLE']], { sw: 6, sh: 5 }), ['carte', 'chemin']);
      slot(N.run, ['experience', 'ressource'], B.sprite(16.6, 68.6, ART.van('#c0303a'), { sw: 70, sh: 14 }), ['sortie', 'covoiturage']);
      slot(N.run, ['ressource', 'experience'], B.prop('sandwichBoard', 10.4, 55.8, ['RUN'], { sw: 14, sh: 6 }), ['podcast', 'vidéo']);
      put(N.run, ['ressource', 'experience'], 'noticeBoard', 8.4, 66.6, [17], { sw: 40, sh: 8 }, ['run club']);
      put(N.run, ['ressource', 'experience'], 'phoneBooth', 29.4, 66.2, [], { sw: 22, sh: 8 }, ['contact', 'club']);
      for (const [x, c] of [[6.6, '#e8402e'], [9.4, '#3fa7a0'], [13.6, '#ffd84f']]) B.prop('cafeTable', x, 54.2, [c], { sw: 24, sh: 8 });
      garland(5, 52, 12, 53, 8); garland(12, 53, 19, 52, 8); bibs(4, 56.6, 30, 56.6, 16);
      for (const [x, y] of [[4.4, 59.6], [19.4, 59.6], [27, 59.4]]) lamp(x, y);
      B.house(3, 68.6, { seed: 85, w: 96, garden: false, b: { wallH: 40, roofD: 30 } }); B.house(23.4, 68.8, { seed: 87, w: 128, garden: false, b: { wallH: 40, roofD: 30 } });
      B.prop('bike', 17.6, 56, ['#ffd84f'], { sw: 26, sh: 6 }); B.prop('pot', 23.6, 52, [7], { sw: 12, sh: 6 });
      B.animal({ kind: 'cat', x: 8, y: 52.6, col: '#2c2c3a' });
      npcSlot(N.run, 24.6, 59.8, 'stand', { dir: 'up', look: Object.assign(ART.randomLook(1420), { hat: 'cap', top: '#3fa76a' }) }); npcSlot(N.run, 18.6, 57.4, 'stand', { dir: 'left' });
      B.npc({ id: 'rc1', x: 6.6, y: 54.4, role: 'sit', seed: 1421 }); B.npc({ id: 'rc2', x: 9.4, y: 54.4, role: 'sit', seed: 1422 }); B.npc({ id: 'rc3', x: 13.6, y: 54.4, role: 'sit', seed: 1423 });
      for (let k = 0; k < 5; k++) B.npc({ id: 'rg' + k, x: 16 + (k % 3) * 1.4, y: 60 + Math.floor(k / 3) * 1.2, role: 'stand', dir: 'right', seed: 1424 + k, look: Object.assign(ART.randomLook(1424 + k), { bottom: 'shorts', top: BIBS[k] }), bubble: k === 3 ? 'talk' : null });
      runner('rr1', [[2, 58], [30, 58], [30, 62.6], [10, 63.4], [2, 58]], 95, 1430); runner('rr2', [[30, 58], [2, 58], [10, 63.4], [30, 62.6]], 88, 1431);
      B.zone({ x: 0, y: 42, w: 31, h: 28, name: 'Le Café des Run Clubs', node: N.run });

      /* ============ LE STADE DU CLUB (2) ============ */
      slot(N.club, ['concept'], B.sprite(73, 24.4, ART.tribune(224), { sw: 220, sh: 12 }), ['tribune en bois']);
      const vest = B.building(53.6, 38.6, { w: 160, wallH: 56, roof: 'metal', wall: 'concrete', wallColor: '#c9c0b0', sign: 'VESTIAIRES', signStyle: 'board', signColor: '#c0303a', door: 'double', windows: 2, seed: 521, extras: ['vents'] });
      slot(N.club, ['concept'], vest, ['vestiaire du club']);
      put(N.club, ['concept'], 'comPanel', 61.6, 38.2, ['crest'], { sw: 34, sh: 6 }, ['écusson du club']);
      put(N.club, ['concept'], 'comPanel', 81, 38.4, ['license'], { sw: 34, sh: 6 }, ['carte de licence']);
      put(N.club, ['concept'], 'whistlePost', 67, 36.6, [], { sw: 6, sh: 5 }, ['sifflet de l\'entraîneur']);
      put(N.club, ['concept'], 'teamCup', 89.6, 24.6, [], { sw: 28, sh: 8 }, ['coupe par équipe']);
      put(N.club, ['secret'], 'plaque', 57.4, 22.6, ['#8a6a3a'], { sw: 8, sh: 5 }, ['plaque commémorative']);
      put(N.club, ['objet'], 'chest', 83.6, 36.6, ['#c0303a'], { sw: 18, sh: 6 });
      put(N.club, ['jeu'], 'arcade', 54.6, 23.4, ['#52f2ff'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.club, ['defi'], 'chalkboard', 76.4, 38.2, [11], { sw: 50, sh: 8 }, ['quiz']);
      put(N.club, ['experience', 'ressource'], 'noticeBoard', 86, 38.2, [21], { sw: 40, sh: 8 }, ['club', 'entraînement']);
      put(N.club, ['experience', 'ressource'], 'comTable', 66.4, 22.8, ['license'], { sw: 36, sh: 8 }, ['licence', 'inscription']);
      slot(N.club, ['experience', 'ressource'], HIKE(91.6, 33.6, [['CAMP DE LA PROGRESSION', '0H45']]), ['temps']);
      slot(N.club, ['ressource', 'experience'], B.prop('calendarBoard', 82, 22.8, [], { sw: 60, sh: 8 }), ['calendrier', 'entraînement']);
      put(N.club, ['ressource', 'experience'], 'sandwichBoard', 74.6, 36.6, ['VMA'], { sw: 14, sh: 6 }, ['vidéo', 'séance']);
      put(N.club, ['experience', 'ressource'], 'flag', 59.6, 37.6, ['#c0303a', 'ASH'], { sw: 4, sh: 4, fps: 3 }, ['club']);
      put(N.club, ['ressource', 'experience'], 'noticeBoard', 52.8, 35.2, [23], { sw: 40, sh: 8 }, ['fédération', 'club']);
      put(N.club, ['ressource', 'experience'], 'bench', 66.4, 34.4, [], { sw: 32, sh: 6 }, ['repos']);
      for (const [x, y] of [[58.4, 25.6], [88, 25.6], [58.4, 35.4], [88, 35.4]]) lamp(x, y);
      for (let k = 0; k < 6; k++) B.npc({ id: 'cf' + k, x: 66.4 + k * 2.6, y: 23.1 + (k % 2) * 0.4, role: 'sit', seed: 1440 + k, bubble: k === 2 ? 'heart' : null });
      const track = [[60, 26.2], [86, 26.2], [89.6, 30], [86, 33.8], [60, 33.8], [56.4, 30]];
      for (let k = 0; k < 5; k++) { const off = k % track.length; runner('ct' + k, track.slice(off).concat(track.slice(0, off)), 95 + k * 12, 1450 + k); }
      for (let k = 0; k < 3; k++) headlamp(track.concat([track[0]]), 90, k * 300);
      npcSlot(N.club, 70.6, 30, 'stand', { dir: 'right', look: Object.assign(ART.randomLook(1456), { top: '#c0303a', topStyle: 'jacket' }) }); npcSlot(N.club, 79.4, 30.2, 'stand', { dir: 'left' }); npcSlot(N.club, 63.4, 36.8, 'stand', { dir: 'down' });
      B.npc({ id: 'cw1', x: 74, y: 29.8, role: 'wander', area: [64, 28.6, 20, 3], seed: 1457 });
      B.gates.push({ req: N.root, opens: N.club, x: 71.5, y: E2[71] + 2.7, kind: 'h', len: 96, label: 'Le Stade du Club' });
      B.zone({ x: 50, y: 20, w: 44, h: 22, name: 'Le Stade du Club', node: N.club });

      /* ============ LA TENTE DES BÉNÉVOLES (2) ============ */
      slot(N.bene, ['concept'], B.sprite(24.2, 31.2, ART.bigVestPile(), { sw: 74, sh: 10 }), ['pile de gilets fluo']);
      slot(N.bene, ['experience', 'ressource'], B.sprite(12.2, 30, ART.aidTent('#ff9a3a', 'BÉNÉVOLES'), { sw: 100, sh: 12 }), ['bénévole', 'mission', 'course']);
      slot(N.bene, ['experience', 'ressource'], B.sprite(34.6, 26.6, ART.aidTent('#3fa76a', 'ACCUEIL'), { sw: 100, sh: 12 }), ['accueil', 'mission']);
      put(N.bene, ['concept'], 'comTable', 29.6, 35.8, ['ravito'], { sw: 36, sh: 8 }, ['table de ravito']);
      put(N.bene, ['concept'], 'flag', 40.6, 33.4, ['#d8ff4a', ''], { sw: 4, sh: 4, fps: 3 }, ['drapeau de signaleur']);
      put(N.bene, ['concept'], 'comTable', 6.2, 35.8, ['binder'], { sw: 36, sh: 8 }, ['classeur d\'organisation']);
      put(N.bene, ['concept'], 'comTable', 18.2, 36.2, ['thanks'], { sw: 36, sh: 8 }, ['boîte à merci']);
      put(N.bene, ['concept'], 'tapeBag', 41.6, 37.2, [], { sw: 22, sh: 6 }, ['sac de rubalise']);
      put(N.bene, ['secret'], 'pickaxe', 3.6, 27.4, [], { sw: 10, sh: 5 }, ['pioche de cantonnier']);
      put(N.bene, ['objet'], 'chest', 43.2, 24.6, ['#d8ff4a'], { sw: 18, sh: 6 });
      put(N.bene, ['jeu'], 'arcade', 8.6, 24.6, ['#a66bff'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.bene, ['defi'], 'chalkboard', 25.6, 37.6, [13], { sw: 50, sh: 8 }, ['quiz']);
      put(N.bene, ['ressource', 'experience'], 'noticeBoard', 31.4, 22.6, [31], { sw: 40, sh: 8 }, ['bénévolat']);
      slot(N.bene, ['ressource', 'experience'], HIKE(22.2, 22.8, [['ÉCOLE DES MENEURS', '0H15']]), ['temps']);
      B.sprite(14.6, 37.4, ART.van('#ffd84f'), { sw: 70, sh: 14 });
      for (const [x, y] of [[38.6, 27.4], [3.4, 31.4], [44.6, 35.4]]) B.prop('barrel', x, y, [], { sw: 14, sh: 6 });
      for (const [x, y] of [[43.8, 26.2], [41.4, 26.6]]) B.prop('flightCase', x, y, [x | 0], { sw: 26, sh: 8 });
      for (const [x, y] of [[28, 33.4], [32, 33.4], [36, 33.4]]) B.prop('trailPost', x, y, [['#e8402e', '#f3ead6']], { sw: 6, sh: 4, shadowW: 4 });
      B.string(28 * T, 33.4 * T - 24, 32 * T, 33.4 * T - 24, { tape: true, sag: 4 }); B.string(32 * T, 33.4 * T - 24, 36 * T, 33.4 * T - 24, { tape: true, sag: 4 });
      const soup = glowAnim(19.4, 33.8, ART.soupPot().map(o => ({ cv: o.cv, glow: o.glow, ax: 15, ay: 28 })), { fps: 3, sw: 22, sh: 6 });
      B.light(soup.x, soup.y - 8, 60, '#ff9a4a', 0.9, { flicker: 0.1 }); B.emitter({ kind: 'smoke', x: soup.x, y: soup.y - 20, rate: 1.4 });
      garland(7, 26.4, 17.4, 26.4, 10); lantern(6.6, 33.2); lantern(38.6, 35.6);
      const fluo = l => Object.assign(ART.randomLook(l), { top: l % 2 ? '#d8ff4a' : '#ff9a3a', topStyle: 'jacket' });
      npcSlot(N.bene, 21, 34, 'stand', { dir: 'right', look: fluo(1461) }); npcSlot(N.bene, 28, 30.2, 'stand', { dir: 'left', look: fluo(1462) });
      for (let k = 0; k < 4; k++) B.npc({ id: 'bv' + k, x: 9 + k * 2.4, y: 33 + (k % 2) * 0.6, role: k < 2 ? 'stand' : 'wander', dir: 'up', area: [6, 32, 18, 3], seed: 1463 + k, look: fluo(1463 + k) });
      B.npc({ id: 'bv5', x: 40, y: 34.4, role: 'stand', dir: 'right', seed: 1468, look: fluo(1468) });
      B.gates.push({ req: N.club, opens: N.bene, x: 52.3, y: 31.1, kind: 'v', len: 96, label: 'La Tente des Bénévoles' });
      B.zone({ x: 0, y: 20, w: 50, h: 22, name: 'La Tente des Bénévoles', node: N.bene });

      /* ============ L'ÉCOLE DES MENEURS (4) ============ */
      const ecole = B.building(5, 12, { w: 256, wallH: 84, roof: 'tile', roofRamp: 'roofR', wall: 'stone', sign: 'ÉCOLE DES MENEURS', signStyle: 'wood', door: 'double', windows: 3, flowerbox: 1, seed: 531, chimney: 1, extras: ['plants'] });
      slot(N.enc, ['experience', 'ressource'], ecole, ['formation', 'école', 'diplôme']);
      B.emitter({ kind: 'smoke', x: ecole.x + 70, y: ecole.y - 156, rate: 0.8 });
      slot(N.enc, ['concept'], B.sprite(32.4, 12.4, ART.bigBlackboard(), { sw: 120, sh: 8 }), ['tableau noir']);
      put(N.enc, ['concept'], 'comTable', 22, 15.4, ['code'], { sw: 36, sh: 8 }, ['code du sport relié']);
      put(N.enc, ['concept'], 'comTable', 41, 15.6, ['scroll'], { sw: 36, sh: 8 }, ['diplôme roulé']);
      put(N.enc, ['concept'], 'comTable', 6.4, 16.4, ['binder2'], { sw: 36, sh: 8 }, ['classeur de formation']);
      put(N.enc, ['concept'], 'comPanel', 60, 10.6, ['map'], { sw: 34, sh: 6 }, ['carte de la vallée']);
      put(N.enc, ['concept'], 'comTable', 26.6, 16.6, ['slate'], { sw: 36, sh: 8 }, ['craie et ardoise']);
      put(N.enc, ['concept'], 'satchel', 13.6, 16.4, [], { sw: 22, sh: 6 }, ['sacoche du meneur']);
      put(N.enc, ['concept'], 'whistlePost', 44.2, 12, [], { sw: 6, sh: 5 }, ['sifflet', 'meneur']);
      put(N.enc, ['secret'], 'schoolDesk', 88.4, 6.4, [], { sw: 30, sh: 6 }, ['pupitre d\'écolier']);
      put(N.enc, ['objet'], 'chest', 3.6, 6, ['#e8e2d6'], { sw: 18, sh: 6 });
      put(N.enc, ['objet'], 'chest', 76.4, 15.4, ['#e6b84a'], { sw: 18, sh: 6 });
      put(N.enc, ['jeu'], 'arcade', 52.6, 15.6, ['#7cc46a'], { sw: 22, sh: 8 }, ['jeu']);
      put(N.enc, ['defi'], 'chalkboard', 64.6, 15.6, [15], { sw: 50, sh: 8 }, ['quiz']);
      put(N.enc, ['ressource', 'experience'], 'noticeBoard', 37.6, 8, [41], { sw: 40, sh: 8 }, ['formation']);
      slot(N.enc, ['experience', 'ressource'], HIKE(56.6, 6.4, [['BOUCLE DES MENEURS', '1H00']]), ['temps', 'sortie']);
      put(N.enc, ['ressource', 'experience'], 'noticeBoard', 44, 5.4, [43], { sw: 40, sh: 8 }, ['métier', 'formation']);
      put(N.enc, ['ressource', 'experience'], 'telescope', 84.4, 14.8, [], { sw: 14, sh: 6 }, ['regarder', 'vallée']);
      // classe dehors : pupitres et élèves
      for (let k = 0; k < 6; k++) { const x = 29 + (k % 3) * 3.4, y = 15.6 + Math.floor(k / 3) * 1.8; if (k === 2) continue; B.prop('schoolDesk', x, y, [], { sw: 30, sh: 6 }); B.npc({ id: 'es' + k, x, y: y + 0.2, role: 'sit', seed: 1470 + k }); }
      // vergers et boucle d'entraînement
      for (let k = 0; k < 12; k++) B.tree(60 + (k % 6) * 4.4 + (Math.floor(k / 6) % 2) * 2, 3.6 + Math.floor(k / 6) * 3.8, { kind: k % 3 ? 'leafP' : 'leafO', r: 26 + (k % 3) * 3, flowers: k % 2 ? { p: 0.2, cols: [PX.hex('#fff0f4')] } : null });
      for (const [x, y] of [[70, 12.8], [82, 11.4]]) B.prop('trailPost', x, y, [['#ffd84f', '#3fa76a']], { sw: 6, sh: 4, shadowW: 4 });
      B.prop('bench', 80, 15.8, [], { sw: 32, sh: 6 }); B.npc({ id: 'eb', x: 80, y: 16, role: 'sit', seed: 1477 });
      for (const [x, y] of [[18, 12.6], [46.8, 12.6]]) lamp(x, y);
      B.animal({ kind: 'cow', x: 86, y: 10.4 }); B.animal({ kind: 'cat', x: 12, y: 12.8, col: '#f3ead6' });
      npcSlot(N.enc, 35.6, 13.6, 'stand', { dir: 'down', look: Object.assign(ART.randomLook(1478), { glasses: true, hairC: '#c8c8c8' }) }); npcSlot(N.enc, 44.4, 16.2, 'stand', { dir: 'left' }); npcSlot(N.enc, 58, 14, 'wander', { area: [50, 12.6, 30, 2.4] });
      const leader = [[44, 14], [58, 12], [72, 13], [86, 10], [72, 13], [58, 12]];
      for (let k = 0; k < 4; k++) runner('eg' + k, leader.map(p => [p[0] - k * 1.1, p[1] + (k % 2) * 0.4]), 70, 1480 + k, k === 0 ? { top: '#ffd84f', topStyle: 'jacket' } : {});
      B.gates.push({ req: N.bene, opens: N.enc, x: 19.5, y: E4[19] + 2.7, kind: 'h', len: 96, label: 'L\'École des Meneurs' });
      B.zone({ x: 0, y: 0, w: 94, h: 20, name: 'L\'École des Meneurs', node: N.enc });

      /* sorties, arrivée */
      R.exits.push({ x: 0, y: 56, w: 2, h: 4, to: 'trail-courses', label: 'Terres des Dossards' });
      R.exits.push({ x: 92, y: 54, w: 2, h: 4, to: 'trail-courir', label: 'Plaine des Premières Foulées' });
      R.exits.push({ x: 92, y: 29, w: 2, h: 4, to: 'trail-preparer', label: 'Camp de la Progression' });
      R.exits.push({ x: 42, y: 68.6, w: 8, h: 1.4, to: 'planete', label: 'Reprendre la navette' });
      R.spawn = { x: 46 * T, y: 66 * T };

      /* ============ VÉGÉTATION ============ */
      B.forestFill(0.66, ['leaf', 'leaf', 'leafB'], 0.3);
      const keep = [[2, 50, 90, 20], [56, 21, 36, 18], [2, 21, 44, 18], [2, 4, 56, 14]];
      const busy = (x, y) => npcSlots.concat(R.npcs).some(n => Math.hypot(n.x - x, n.y - y) < 1.8) || S.some(s => Math.hypot(s.ent.x / T - x, s.ent.y / T - y) < 1.6);
      B.scatter(2, 1, 90, 67, 260, 2.3, (x, y) => {
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3]) && rng() < 0.85) return;
        if (busy(x, y)) return;
        const r = rng();
        if (r < 0.5) B.tree(x, y, { kind: rng() < 0.15 ? 'leafO' : rng() < 0.1 ? 'leafP' : rng() < 0.3 ? 'leafB' : 'leaf', r: rng.int(30, 48) });
        else if (r < 0.62) B.pine(x, y);
        else if (r < 0.92) B.bush(x, y, { r: rng.int(9, 13), flowers: rng() < 0.4 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 10)), { sw: 14, sh: 6, shadow: false });
      });
      for (let x = 1; x < W - 1; x++) for (const E of [E2, E4]) {
        if (Math.abs(x - 48.6) < 4) continue;
        if (rng() < 0.22) { const y = E[x] + 2.5 + rng() * 0.4; const m = B.get(x, Math.floor(y)); if ([M.GRASS, M.MEADOW].includes(m) && !busy(x, y) && !R.solids.some(s => Math.abs(s.x + s.w / 2 - x * T) < s.w / 2 + 12 && Math.abs(s.y - y * T) < 20)) B.bush(x + 0.4, y, { r: rng.int(8, 11), wide: 1.2, flowers: rng() < 0.3 ? { p: 0.25, cols: [PX.hex('#ff8fb0')] } : null }); }
      }
      for (let i = 0; i < 1000; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST) continue;
        if (rng() < 0.75) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.3); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.7 + rng() * 0.6, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff', '#ffb35c'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
