/* Région « Les Ateliers de l'Équipement » : branche Matériel de la planète Trail.
   Un bourg de montagne coupé par un torrent : en bas la Grand-Rue des Échoppes (enseigne en fer forgé) et,
   à l'ouest, la Cordonnerie (botte géante) ; au-dessus, le Banc des Crampons (2, bac de boue) et la Sellerie
   des Gilets (2) ; plus haut le Contrôle du Matériel (4) ; tout en haut la Forge des Lumières (6). */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = { root: 'trail-materiel', shoes: 'trail-materiel-chaussures', cramp: 'trail-materiel-crantees', sac: 'trail-materiel-sac', oblig: 'trail-materiel-obligatoire', forge: 'trail-materiel-frontale-batons' };
  REG['trail-materiel'] = {
    id: 'trail-materiel', planet: 'trail', branch: 'materiel', name: 'Les Ateliers de l\'Équipement', nodes: N,
    games: { 'trail-materiel': 'pack-bag', 'trail-materiel-chaussures': 'pack-bag', 'trail-materiel-crantees': 'contour-read', 'trail-materiel-sac': 'pack-bag', 'trail-materiel-obligatoire': 'pack-bag', 'trail-materiel-frontale-batons': 'pack-bag' },
    build() {
      const W = 92, H = 72;
      const B = WORLD.builder({ id: 'trail-materiel', planet: 'trail', branch: 'materiel', name: 'Les Ateliers de l\'Équipement', W, H, seed: 8807 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = []; const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const npcSlots = B.npcSlots = []; const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const HIKE = (x, y, lines) => B.prop('hikeSign', x, y, [lines], { sw: 6, sh: 5 });
      const kiosk = (node, x, y, col) => { const e = B.prop('trailKiosk', x, y, [col], { sw: 22, sh: 8 }); B.light(e.x, e.y - 30, 44, col, 0.6, { night: true }); return slot(node, ['jeu'], e, ['jeu']); };
      const chalk = (node, x, y, l = 3) => slot(node, ['defi'], B.prop('chalkboard', x, y, [l], { sw: 50, sh: 8 }), ['quiz', 'défi']);
      const board = (node, x, y, seed, tags) => slot(node, ['experience', 'ressource'], B.prop('noticeBoard', x, y, [seed], { sw: 40, sh: 8 }), tags);
      const pupitre = (node, x, y, seed, tags = []) => slot(node, ['ressource'], B.prop('interpBoard', x, y, [seed], { sw: 26, sh: 6 }), tags);
      const chest = (node, x, y, col) => slot(node, ['objet'], B.prop('chest', x, y, [col], { sw: 18, sh: 6 }));
      const bench = (x, y, kind) => B.prop('workbench', x, y, [kind], { sw: 48, sh: 8 });
      const line = (x, y, kind) => { const f = ART.hangLine(kind); return B.sprite(x, y, { frames: f, w: f[0].width, h: f[0].height, ax: 32, ay: 59 }, { fps: 1.5, sw: 56, sh: 6 }); };
      const look = (seed, o) => Object.assign(ART.randomLook(seed), o);
      const shop = (x, y, o) => B.building(x, y, Object.assign({ roof: 'slate', roofRamp: 'roofS', wall: 'wood', door: 'glass', shop: true, windows: 1, signStyle: 'wood', flowerbox: 1 }, o));

      /* ================= SOLS ET RELIEF ================= */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x, y, H - 1 - y); if (e < 2 + PX.fbm(x / 6, y / 6, 83, 2) * 3.5) B.set(x, y, M.FOREST); }
      const e2 = [], e4 = [], e6 = [];
      for (let x = 0; x < W; x++) {
        let a = 46 + Math.round((PX.fbm(x / 5, 1, 29, 2) - 0.5) * 3), b = 28 + Math.round((PX.fbm(x / 5, 3, 29, 2) - 0.5) * 2.4), c = 12 + Math.round((PX.fbm(x / 5, 5, 29, 2) - 0.5) * 2.4);
        if ((x >= 10 && x <= 16) || (x >= 29 && x <= 37) || (x >= 60 && x <= 66)) a = 46;
        if ((x >= 32 && x <= 37) || (x >= 70 && x <= 76)) b = 28;
        if (x >= 56 && x <= 62) c = 12;
        e2.push(a); e4.push(b); e6.push(c);
        if (x === 32 || x === 33) { B.heightRect(x, 0, 1, 46, 2); B.heightRect(x, 0, 1, 28, 4); continue; }
        B.heightRect(x, 0, 1, a, 2);
        if (x >= 34) B.heightRect(x, 0, 1, b, 4);
        if (x >= 40 && x < 80) B.heightRect(x, 0, 1, c, 6);
      }
      B.rect(34, 66, 58, 5, M.GRASS); B.rect(1, 66, 30, 5, M.GRASS);
      B.blob(14, 4, 14, 5, M.FOREST, 0.3); B.blob(56, 31.8, 3, 1.6, M.WATER, 0.3); B.blob(86, 6, 5, 6, M.FOREST, 0.3); B.blob(37, 6, 3, 4, M.FOREST, 0.3);
      B.blob(8, 30, 4, 6, M.MEADOW, 0.3); B.blob(86, 38, 5, 4, M.MEADOW, 0.3); B.blob(60, 6, 12, 3, M.MEADOW, 0.3);
      // la Grand-Rue et ses trottoirs
      B.rect(0, 55, W, 4, M.COBBLE); B.rect(34, 59, 58, 1, M.PLAZA); B.rect(34, 54, 58, 1, M.PLAZA);
      B.rect(51, 59, 9, 8, M.PLAZA);                               // place de l'enseigne et ruelle vers la navette
      B.rect(48, 66, 16, 3, M.ASPHALT); B.path([[57, 72], [57, 68]], 3, M.ASPHALT);
      // cordonnerie : petite place au sud de la rue
      B.rect(2, 59, 24, 6, M.PLAZA);
      B.path([[13.5, 54], [13.5, 48]], 2, M.COBBLE);
      // banc des crampons : boucle d'essai boueuse
      const mudLoop = [[13.5, 44], [8, 39], [6, 30], [9, 20], [17, 14], [25, 18], [27, 29], [21, 38], [13.5, 44]];
      B.path(mudLoop, 2, M.DIRT);
      for (const [x, y, rx, ry] of [[6.4, 32, 2, 1.6], [24.6, 24, 2.2, 1.4], [16, 15, 2, 1.2], [20, 37.4, 1.8, 1.2]]) B.blob(x, y, rx, ry, M.MUD, 0.3);
      B.rect(11, 26, 10, 7, M.GRAVEL);
      // sellerie : cour pavée
      B.path([[63.5, 46], [63.5, 41]], 2, M.COBBLE); B.rect(38, 37, 50, 5, M.COBBLE);
      B.path([[73.5, 37], [73.5, 30]], 2, M.COBBLE);
      // contrôle : aire de départ
      B.rect(38, 17, 50, 8, M.GRAVEL); B.path([[59.5, 17], [59.5, 14]], 2, M.GRAVEL);
      // forge : terre battue
      B.rect(42, 4, 36, 7, M.DIRT);
      // torrent (après les chemins) et ponts
      B.path([[33, 0], [33, 72]], 2, M.WATER);
      B.rect(32, 55, 2, 4, M.WOOD);
      // escaliers
      B.stairs(12, e2[12], 3, 2); B.stairs(62, e2[62], 3, 2); B.stairs(72, e4[72], 3, 2); B.stairs(58, e6[58], 3, 2);
      // cascades du torrent
      for (const y0 of [28, 46]) { const wf = ART.waterfall(64, 64); B.ent({ type: 'sprite', x: 33 * T, y: (y0 + 2) * T + 10, frames: wf, fps: 8, ax: 32, ay: 74, z: 40 }); B.emitter({ kind: 'smoke', x: 33 * T, y: (y0 + 2) * T + 6, rate: 3 }); }

      /* ============ LA GRAND-RUE DES ÉCHOPPES (racine) ============ */
      const iron = B.prop('ironSign', 52.4, 60.8, ['ÉCHOPPES'], { sw: 16, sh: 8 });
      slot(N.root, ['experience', 'concept'], iron, ['enseigne', 'fer forgé', 'magasin']);
      B.light(iron.x + 50, iron.y - 80, 110, '#ffd9a0', 0.9, { night: true });
      // rang nord
      const nShops = [
        [35.6, { w: 128, sign: 'LAINAGES', wall: 'wood', seed: 101, awning: '#c0503a' }],
        [40.2, { w: 160, wallH: 76, sign: 'ÉCHOPPE ARMAND', seed: 102, wall: 'plaster', wallColor: '#e0c8a0', awning: '#2f6f9a', awningW: 60 }],
        [45.8, { w: 128, sign: 'VÊTEMENTS', seed: 103, awning: '#3f7a55' }],
        [50.4, { w: 160, sign: 'TESTS & AVIS', seed: 104, wall: 'plaster', wallColor: '#c9b8d8', awning: '#7a5ad8', awningW: 56 }],
        [56, { w: 128, sign: 'HORLOGER', seed: 105, wall: 'stone', roof: 'tile', roofRamp: 'roofR' }],
        [66.8, { w: 160, wallH: 76, sign: 'AUBERGE', shop: false, door: 'double', windows: 3, seed: 106, wall: 'wood', chimney: 1, roof: 'tile', roofRamp: 'roofR' }],
        [72.4, { w: 128, sign: 'GPS & MONTRES', seed: 107, awning: '#e25a5a' }],
        [77, { w: 160, sign: 'SPORTS', seed: 108, wall: 'plaster', wallColor: '#b8d0c0', awning: '#e8a040', awningW: 60 }],
        [82.6, { w: 128, sign: 'LIBRAIRIE', seed: 109, awning: '#2f4f6f' }]];
      const nb = nShops.map(([x, o]) => shop(x, 54.4, o));
      B.emitter({ kind: 'smoke', x: nb[5].x + 40, y: nb[5].y - 150, rate: 1 });
      slot(N.root, ['experience', 'ressource'], nb[1], ['magasin', 'running', 'sortie']);
      // rang sud
      const sShops = [
        [35.6, { w: 160, sign: 'REFUGE-BAR', seed: 111, wall: 'wood', roof: 'tile', roofRamp: 'roofR', shop: false, door: 'double', windows: 2, chimney: 1 }],
        [41.2, { w: 128, sign: 'FROMAGES', seed: 112, awning: '#ffd84f' }],
        [45.8, { w: 160, sign: 'CARTES', seed: 113, wall: 'stone', roof: 'tile' }],
        [60, { w: 128, sign: 'PHARMACIE', seed: 114, wall: 'plaster', wallColor: '#e8e0d0', awning: '#3fa040' }],
        [64.6, { w: 160, wallH: 76, sign: 'HÔTEL DES CIMES', shop: false, door: 'double', windows: 3, seed: 115, wall: 'plaster', wallColor: '#d9c9a8', roof: 'tile' }],
        [70.2, { w: 128, sign: 'GLACES', seed: 116, awning: '#ff8fb0' }],
        [74.8, { w: 160, sign: 'LOCATION', seed: 117, wall: 'wood', awning: '#4f7fe0', awningW: 56 }],
        [80.4, { w: 128, sign: 'POSTE', seed: 118, wall: 'plaster', wallColor: '#e8d0a8', shop: false, door: 'single' }],
        [85, { w: 128, sign: 'BOULANGER', seed: 119, awning: '#c0503a', chimney: 1 }]];
      const sb = sShops.map(([x, o]) => shop(x, 65.6, o));
      B.emitter({ kind: 'smoke', x: sb[0].x + 40, y: sb[0].y - 120, rate: 0.9 });
      // les objets de la rue
      const vit = B.prop('vitrine', 44.6, 58.6, [], { sw: 56, sh: 8 });
      slot(N.root, ['concept'], vit, ['vitrine', 'essentiel']);
      const rack = B.prop('clothesRack', 48.8, 58.8, [], { sw: 60, sh: 6 });
      slot(N.root, ['concept'], rack, ['portant', '3 couches']);
      const tee = line(38.6, 61.4, 'shirt');
      slot(N.root, ['concept'], tee, ['tee-shirt trempé', 'coton']);
      const tag = B.prop('tagCrate', 70.4, 58.6, [], { sw: 36, sh: 8 });
      slot(N.root, ['concept'], tag, ['étiquette', 'testé']);
      const rules = B.prop('rulePoster', 79.6, 58.8, [], { sw: 36, sh: 6 });
      slot(N.root, ['concept'], rules, ['règlement', 'affiche']);
      const clk = B.prop('clockPost', 58.2, 54.2, [], { sw: 6, sh: 5 });
      slot(N.root, ['concept'], clk, ['horloge', 'montre gps']);
      const yarn = B.prop('yarnBall', 37.4, 54.8, [], { sw: 32, sh: 6 });
      slot(N.root, ['secret'], yarn, ['pelote', 'laine', 'mouton']);
      kiosk(N.root, 75.6, 58.6, '#7cc46a');
      chalk(N.root, 86.4, 59, 3);
      board(N.root, 66, 58.8, 121, ['magasin', 'salomon']);
      pupitre(N.root, 55.4, 62.4, 61, ['matériel obligatoire', 'ultra']);
      pupitre(N.root, 41.6, 59.2, 62, ['chaussures', 'running']);
      pupitre(N.root, 83, 59.2, 63, ['sac de running']);
      chest(N.root, 59, 62.6, '#e6c06a');
      for (let x = 36; x < 91; x += 5) { B.lampAt(x, 54.3); }
      for (let x = 38.6; x < 91; x += 6.4) B.lampAt(x, 59.6);
      for (let k = 0; k < 6; k++) B.string((36 + k * 9) * T, 54 * T - 70, (40.5 + k * 9) * T, 59.6 * T - 60, { sag: 14, cols: k % 2 ? ['#ffd84f', '#fff6e8'] : ['#ff4fa0', '#ffd84f', '#52f2ff'] });
      B.prop('bench', 54, 64, [], { sw: 32, sh: 6 }); B.prop('bike', 62.4, 59.6, ['#e25a5a'], { sw: 26, sh: 6 }); B.prop('trash', 51.6, 64.6, [], { sw: 12, sh: 6 });
      const bus = B.prop('busStop', 61.6, 67.6, [], { sw: 66, sh: 8 }); B.light(bus.x + 10, bus.y - 30, 50, '#ffe7a8', 0.6, { night: true });
      B.prop('car', 50.6, 68.6, ['#4f7fe0', 11], { sw: 56, sh: 12 });
      HIKE(55, 66, [['GRAND-RUE', '0H01'], ['CORDONNERIE', '0H05'], ['FORGE', '0H40']]);
      // vie de la rue
      npcSlot(N.root, 47, 57.6, 'stand', { dir: 'down' });
      npcSlot(N.root, 53.6, 57.6, 'stand', { dir: 'left' });
      for (let k = 0; k < 5; k++) B.npc({ id: 'gr-w' + k, x: 40 + k * 10, y: 56.6, role: 'wander', area: [34, 55, 57, 4], seed: 1201 + k, look: k % 2 ? look(1201 + k, { backpack: ['#e25a5a', '#3f7a55', '#2c2c3a'][k % 3] }) : null });
      B.npc({ id: 'gr-b1', x: 45.8, y: 55.2, role: 'browse', dir: 'up', seed: 1207 }); B.npc({ id: 'gr-b2', x: 78.6, y: 55.2, role: 'browse', dir: 'up', seed: 1208 });
      B.npc({ id: 'gr-s1', x: 54, y: 64.3, role: 'sit', seed: 1209 });
      B.npc({ id: 'gr-r1', x: 60, y: 57.4, role: 'run', speed: 100, seed: 1210, look: look(1210, { top: '#e8402e', bottom: 'shorts' }), route: [[1, 57], [91, 57]] });
      B.animal({ kind: 'cat', x: 67.4, y: 54.8, col: '#7a4a2a' }); B.animal({ kind: 'pigeon', x: 55.6, y: 63, n: 5, spread: 40 });

      /* ============ LA CORDONNERIE ============ */
      const cord = shop(6, 65.4, { w: 192, wallH: 76, sign: 'CORDONNERIE', seed: 131, wall: 'wood', roof: 'tile', roofRamp: 'roofR', awning: '#7a2a20', awningW: 70, chimney: 1 });
      B.emitter({ kind: 'smoke', x: cord.x + 50, y: cord.y - 150, rate: 0.8 });
      slot(N.shoes, ['experience', 'ressource'], cord, ['chaussures de trail', 'choisir']);
      const boot = B.prop('hangingBoot', 15.4, 65.2, [], { sw: 14, sh: 6 });
      slot(N.shoes, ['concept'], boot, ['botte', 'géante']);
      const ruler = bench(4.6, 61.8, 'ruler'); slot(N.shoes, ['concept'], ruler, ['règle', 'drop']);
      const sole = bench(9, 61.8, 'sole'); slot(N.shoes, ['concept'], sole, ['semelle découpée', 'amorti']);
      const fitb = B.prop('fittingBench', 22.4, 64.6, [], { sw: 64, sh: 6 }); slot(N.shoes, ['concept'], fitb, ['banc d\'essayage', 'fin de journée']);
      const gauge = bench(19.6, 60.8, 'gauge'); slot(N.shoes, ['concept'], gauge, ['gabarit', 'largeur']);
      const holed = bench(24.4, 60.8, 'holed'); slot(N.shoes, ['concept'], holed, ['semelle trouée', 'usure']);
      const mism = bench(18.6, 53.8, 'mismatch'); slot(N.shoes, ['concept'], mism, ['dépareillées', 'route ou trail']);
      const laces = line(24.4, 54.2, 'laces'); slot(N.shoes, ['concept'], laces, ['lacets', 'laçage']);
      const foot = B.prop('plasterFoot', 3.6, 53.6, [], { sw: 26, sh: 8 }); slot(N.shoes, ['secret'], foot, ['pied en plâtre', 'ongle']);
      B.house(4.8, 52.6, { seed: 41, w: 96, garden: false, b: { wall: 'wood', roof: 'tile' } });
      kiosk(N.shoes, 7.6, 53.8, '#ffd84f');
      chalk(N.shoes, 21.6, 68.4, 3);
      board(N.shoes, 16.4, 53.6, 131, ['salomon', 'magasin']);
      pupitre(N.shoes, 2.8, 64.4, 64, ['quelles chaussures', 'running']);
      pupitre(N.shoes, 14, 61.6, 65, ['comment choisir', 'trail']);
      pupitre(N.shoes, 25.2, 67.8, 66, ['quelle chaussure']);
      pupitre(N.shoes, 2.4, 60.2, 67, ['choisir ses chaussures']);
      chest(N.shoes, 11.4, 68.4, '#ff8f3a');
      for (const [x, y] of [[2, 59.6], [12, 59.6], [26, 59.6], [10, 54.2], [21, 54.2]]) B.lampAt(x, y);
      B.string(2 * T, 59.6 * T - 48, 26 * T, 59.6 * T - 48, { sag: 18 });
      npcSlot(N.shoes, 12.4, 63.4, 'stand', { dir: 'down' });
      npcSlot(N.shoes, 21, 62.4, 'stand', { dir: 'left' });
      B.npc({ id: 'co-1', x: 22.4, y: 64.9, role: 'sit', seed: 1221 }); B.npc({ id: 'co-2', x: 6.6, y: 62.4, role: 'browse', dir: 'up', seed: 1222 });
      B.npc({ id: 'co-w', x: 15, y: 57, role: 'wander', area: [2, 55, 28, 4], seed: 1223 });

      /* ============ LE BANC DES CRAMPONS (2) ============ */
      const tubF = ART.mudTub();
      const tub = B.sprite(16.6, 32.4, { frames: tubF, w: 136, h: 64, ax: 66, ay: 60 }, { fps: 3, sw: 130, sh: 14 });
      slot(N.cramp, ['experience', 'concept'], tub, ['bac de boue', 'boue']);
      const gs = B.prop('giantSole', 24.4, 27.6, [], { sw: 30, sh: 8 }); slot(N.cramp, ['concept'], gs, ['semelle crantée', 'crampons']);
      const rub = bench(9.6, 25.6, 'rubber'); slot(N.cramp, ['concept'], rub, ['caoutchouc', 'gomme']);
      const flask = bench(16, 23.4, 'flask'); slot(N.cramp, ['concept'], flask, ['flasque', 'moitié vide']);
      const brush = bench(22, 34.8, 'brush'); slot(N.cramp, ['concept'], brush, ['brosse', 'entretenir']);
      const gait = line(11, 40.6, 'gaiters'); slot(N.cramp, ['concept'], gait, ['guêtres']);
      const spk = line(28.4, 40.4, 'spikes'); slot(N.cramp, ['concept'], spk, ['microcrampons', 'hiver']);
      const olds = bench(4.2, 18.6, 'oldsole'); slot(N.cramp, ['secret'], olds, ['semelle ancienne', 'montagne']);
      const atel = B.building(17.6, 12.4, { w: 160, wallH: 56, roof: 'tile', roofRamp: 'roofR', wall: 'wood', sign: 'BANC DES CRAMPONS', signStyle: 'board', signColor: '#7a2a20', door: 'double', windows: 2, seed: 132, chimney: 1 });
      B.emitter({ kind: 'smoke', x: atel.x + 36, y: atel.y - 116, rate: 0.8 });
      slot(N.cramp, ['experience', 'ressource'], atel, ['salomon', 'accroche']);
      kiosk(N.cramp, 27.6, 34.6, '#52f2ff');
      chalk(N.cramp, 4.4, 37.6, 3);
      board(N.cramp, 18.4, 43.4, 141, ['comparatif', 'accroche']);
      pupitre(N.cramp, 8.6, 43.6, 68, ['choisir', 'chaussures']);
      pupitre(N.cramp, 27, 21.4, 69, ['quelle chaussure']);
      chest(N.cramp, 3.6, 25.4, '#52f2ff');
      for (const [x, y] of [[11, 26], [21, 26], [4, 30], [28, 30], [13, 16.4]]) B.lampAt(x, y);
      B.string(11 * T, 26 * T - 50, 21 * T, 26 * T - 50, { tape: true, sag: 8 });
      const mudR = mudLoop.slice(0, -1);
      B.npc({ id: 'cp-r1', x: 8, y: 38, role: 'run', speed: 80, seed: 1231, look: look(1231, { top: '#7cc46a', bottom: 'shorts' }), route: mudR });
      B.npc({ id: 'cp-r2', x: 26, y: 26, role: 'run', speed: 95, seed: 1232, look: look(1232, { top: '#ff8f3a' }), route: mudR.slice(5).concat(mudR.slice(0, 5)) });
      B.npc({ id: 'cp-s', x: 15.4, y: 35.4, role: 'stand', dir: 'up', seed: 1233, bubble: 'talk' });
      npcSlot(N.cramp, 19.4, 30.4, 'stand', { dir: 'left' });
      npcSlot(N.cramp, 12, 34.6, 'stand', { dir: 'right' });
      B.gates.push({ req: N.shoes, opens: N.cramp, x: 13.5, y: e2[13] + 2.7, kind: 'h', len: 96, label: 'Le Banc des Crampons' });

      /* ============ LA SELLERIE DES GILETS (2) ============ */
      const sel = B.building(37.6, 36.6, { w: 192, wallH: 64, roof: 'tile', roofRamp: 'roofR', wall: 'wood', sign: 'SELLERIE DES GILETS', signStyle: 'board', signColor: '#7a2a20', shop: true, door: 'glass', awning: '#c0503a', awningW: 70, seed: 141, chimney: 1 });
      slot(N.sac, ['experience', 'ressource'], sel, ['gilet', 'sac d\'hydratation']);
      const mann = B.prop('bigMannequin', 46.6, 39.6, ['#ff8f3a'], { sw: 30, sh: 8 });
      slot(N.sac, ['concept'], mann, ['mannequin', 'gilet ou sac']);
      const shelf = B.prop('vestShelf', 51.6, 39.2, [], { sw: 66, sh: 8 }); slot(N.sac, ['concept'], shelf, ['étagère', 'volume']);
      const strap = line(56.8, 43.6, 'strap'); slot(N.sac, ['concept'], strap, ['sangle', 'seconde peau']);
      const bal = B.prop('scales', 60.2, 43.8, [0.1, 1, ['#ff8f3a', '#4f9aff']], { sw: 28, sh: 8 }); slot(N.sac, ['concept'], bal, ['balance à plateaux', 'équilibré']);
      const pock = bench(67.6, 43.6, 'pockets'); slot(N.sac, ['concept'], pock, ['poches', 'accessible']);
      const dry = bench(78.6, 43.6, 'drybag'); slot(N.sac, ['concept'], dry, ['sachet étanche', 'sec']);
      const blad = bench(88.2, 33.4, 'bladder'); slot(N.sac, ['secret'], blad, ['poche à eau', 'texan']);
      const cout = B.building(76.6, 36.6, { w: 160, wallH: 60, roof: 'slate', wall: 'plaster', wallColor: '#e0c8a0', sign: 'COUTURE', signStyle: 'wood', shop: true, door: 'glass', awning: '#2f6f9a', seed: 142 });
      slot(N.sac, ['experience', 'ressource'], cout, ['sac de trail', 'choisir']);
      kiosk(N.sac, 70.6, 39, '#ff8f3a');
      chalk(N.sac, 84.4, 43.6, 3);
      board(N.sac, 39.6, 43.6, 151, ['salomon', 'magasin']);
      pupitre(N.sac, 44.4, 43.8, 70, ['gilet', 'comment choisir']);
      pupitre(N.sac, 50.6, 43.8, 71, ['sac de running']);
      pupitre(N.sac, 88.8, 40.4, 72, ['flasque']);
      pupitre(N.sac, 66.4, 33.4, 73, ['bien choisir']);
      chest(N.sac, 89.6, 43.8, '#ff8f3a');
      for (const [x, y] of [[44.6, 37], [55.8, 37], [62.4, 37], [72, 37], [86.4, 37]]) B.lampAt(x, y);
      B.string(44.6 * T, 37 * T - 48, 72 * T, 37 * T - 48, { sag: 24 });
      B.npc({ id: 'sl-1', x: 52.4, y: 40.6, role: 'browse', dir: 'up', seed: 1241 }); B.npc({ id: 'sl-2', x: 60, y: 39.4, role: 'wander', area: [40, 37, 46, 4], seed: 1242, look: look(1242, { backpack: '#ff8f3a' }) });
      B.npc({ id: 'sl-3', x: 80, y: 39.4, role: 'wander', area: [40, 37, 46, 4], seed: 1243 });
      npcSlot(N.sac, 48.4, 41.4, 'stand', { dir: 'left' });
      npcSlot(N.sac, 64.4, 42.4, 'stand', { dir: 'down' });
      B.animal({ kind: 'cat', x: 74.6, y: 37.2, col: '#2c2c3a' }); B.animal({ kind: 'duck', x: 56, y: 32, n: 2, spread: 30 });
      for (const [x, y, c] of [[6, 10, null], [9.4, 12.6, '#c9905a'], [26.6, 8, null]]) B.animal({ kind: 'cow', x, y, col: c || undefined });
      B.prop('logPile', 26, 13.6, [5], { sw: 40, sh: 8 }); B.sprite(6.6, 22.4, ART.tent('#e8a040'), { sw: 56, sh: 14 });
      B.animal({ kind: 'cat', x: 8.6, y: 66.6, col: '#efe6d6' }); B.animal({ kind: 'pigeon', x: 70, y: 57, n: 4, spread: 50 });
      B.gates.push({ req: N.root, opens: N.sac, x: 63.5, y: e2[63] + 2.7, kind: 'h', len: 96, label: 'La Sellerie des Gilets' });

      /* ============ LE CONTRÔLE DU MATÉRIEL (4) ============ */
      const ct = B.prop('controlTable', 56.6, 22.6, [], { sw: 166, sh: 12 });
      slot(N.oblig, ['concept'], ct, ['table de contrôle', 'liste obligatoire']);
      B.light(ct.x, ct.y - 40, 140, '#ffd9a0', 0.8, { night: true });
      const arch = B.sprite(80.4, 18.4, ART.startArch('DÉPART', 'gonflable', '#e8402e', 140), { solid: false, shadow: false });
      B.solid(arch.x - 70, arch.y - 7, 16, 8); B.solid(arch.x + 56, arch.y - 7, 16, 8);
      slot(N.oblig, ['experience', 'ressource'], arch, ['ecotrail', 'départ', 'course']);
      const blank = line(41.4, 22.8, 'blanket'); slot(N.oblig, ['concept'], blank, ['couverture', 'survie']);
      const jack = line(46.2, 22.8, 'jacket'); slot(N.oblig, ['concept'], jack, ['veste', 'imperméable']);
      const cupB = bench(67, 22.8, 'cup'); slot(N.oblig, ['concept'], cupB, ['gobelet pliable', 'personnel']);
      const ks = bench(71.6, 25.6, 'kscale'); slot(N.oblig, ['concept'], ks, ['balance de cuisine', 'grammes']);
      const calB = bench(40, 26.2, 'calendar'); slot(N.oblig, ['concept'], calB, ['calendrier de comptoir', 'dates']);
      const stamp = bench(51.4, 26.2, 'stamp'); slot(N.oblig, ['concept'], stamp, ['tampon', 'contrôle']);
      const rocket = bench(88.4, 14.6, 'rocket'); slot(N.oblig, ['secret'], rocket, ['fusée', 'espace']);
      for (const [x, y, c] of [[38.6, 18.6, '#4f7fe0'], [86.4, 25.6, '#ffd84f']]) B.sprite(x, y, ART.tent(c), { sw: 56, sh: 14 });
      kiosk(N.oblig, 63.6, 26.4, '#a66bff');
      chalk(N.oblig, 45.6, 26.4, 4);
      board(N.oblig, 36.8, 26.2, 161, ['mont-blanc', 'marathon']);
      pupitre(N.oblig, 56.6, 26.4, 74, ['checklist', 'utmb']);
      pupitre(N.oblig, 75.6, 26.2, 75, ['équipement obligatoire', 'guide']);
      pupitre(N.oblig, 84.6, 14.4, 76, ['20k', 'document']);
      pupitre(N.oblig, 82, 26.4, 77, ['checklist du matériel']);
      chest(N.oblig, 89.6, 20.8, '#a66bff');
      B.string(38 * T, 17 * T - 30, 88 * T, 17 * T - 30, { bibs: true, sag: 24, cols: ['#e8402e', '#ffd84f', '#4f9aff', '#7cc46a', '#f3ead6'] });
      B.string(60 * T, 24.6 * T, 76 * T, 24.6 * T, { tape: true, sag: 4 });
      for (const [x, y] of [[38, 17.2], [50, 17.2], [68, 17.2], [88, 17.2], [60, 26.6]]) B.lampAt(x, y);
      for (let k = 0; k < 5; k++) B.npc({ id: 'ct-q' + k, x: 50 + k * 1.3, y: 24.6, role: 'stand', dir: 'up', seed: 1251 + k, look: look(1251 + k, { backpack: ['#e25a5a', '#3f7a55', '#2c2c3a', '#4f7fe0', '#ff8f3a'][k], bottom: 'shorts' }) });
      B.npc({ id: 'ct-v1', x: 60, y: 21.2, role: 'stand', dir: 'down', seed: 1256, look: look(1256, { top: '#ff9a4a', topStyle: 'jacket' }) });
      B.npc({ id: 'ct-r', x: 80, y: 20, role: 'run', speed: 90, seed: 1257, look: look(1257, { top: '#e8402e', backpack: '#2c2c3a', hat: 'cap' }), route: [[73.5, 30.4], [73.5, 22], [80.4, 19.6], [87, 19.6], [80.4, 19.6], [73.5, 22]] });
      npcSlot(N.oblig, 62.6, 22.4, 'stand', { dir: 'down' });
      npcSlot(N.oblig, 69.4, 21, 'stand', { dir: 'left' });
      B.gates.push({ req: N.sac, opens: N.oblig, x: 73.5, y: e4[73] + 2.7, kind: 'h', len: 96, label: 'Le Contrôle du Matériel' });

      /* ============ LA FORGE DES LUMIÈRES (6) ============ */
      const fF = ART.forge();
      const forge = B.sprite(49.4, 9.4, { frames: fF.map(o => o.cv), glows: fF.map(o => o.glow), w: 104, h: 104, ax: 50, ay: 98 }, { fps: 6, sw: 90, sh: 14 });
      B.light(forge.x - 12, forge.y - 50, 150, '#ff8a3a', 1.1, { flicker: 0.15 }); B.emitter({ kind: 'smoke', x: forge.x - 13, y: forge.y - 104, rate: 1.6 });
      slot(N.forge, ['experience', 'ressource'], forge, ['forge', 'saintélyon', 'nuit']);
      const prack = B.prop('poleRack', 63.4, 8.8, [], { sw: 100, sh: 10 });
      slot(N.forge, ['concept'], prack, ['râtelier', 'régler']);
      const lampB = bench(56.6, 10.6, 'lamp'); slot(N.forge, ['concept'], lampB, ['lampe allumée', 'lumens']);
      const bat = bench(71.4, 10.6, 'battery'); slot(N.forge, ['concept'], bat, ['batterie', 'froid']);
      const dl = B.prop('doubleLantern', 42.6, 10.4, [], { sw: 10, sh: 6 }); B.light(dl.x, dl.y - 50, 90, '#ffcf7a', 1, { night: true, flicker: 0.1 });
      slot(N.forge, ['concept'], dl, ['deux lanternes', 'deux lampes']);
      const xp = B.prop('crossedPoles', 75.6, 6.6, [], { sw: 40, sh: 6 }); slot(N.forge, ['concept'], xp, ['bâtons croisés', 'montée']);
      const bent = bench(66.4, 11, 'bent'); slot(N.forge, ['concept'], bent, ['bâton tordu', 'descente']);
      const quiv = B.prop('quiver', 78.6, 10.8, [], { sw: 16, sh: 6 }); slot(N.forge, ['concept'], quiv, ['carquois', 'ranger']);
      const skis = B.prop('woodSkis', 42.2, 5.4, [], { sw: 24, sh: 6 }); slot(N.forge, ['secret'], skis, ['skis', 'ski de fond']);
      kiosk(N.forge, 70.2, 5.4, '#ffd84f');
      chalk(N.forge, 52.8, 3.8, 3);
      board(N.forge, 46.6, 3.6, 171, ['saintélyon', 'nuit']);
      pupitre(N.forge, 61.8, 11.2, 78, ['lampe frontale', 'choisir']);
      pupitre(N.forge, 58.6, 3.8, 79, ['courir de nuit']);
      pupitre(N.forge, 64.4, 3.6, 80, ['frontales', 'guide']);
      pupitre(N.forge, 74.8, 11, 81, ['bâtons', 'utiliser']);
      pupitre(N.forge, 77.6, 3.4, 82, ['courir avec des bâtons']);
      chest(N.forge, 45.6, 11, '#ffd84f'); chest(N.forge, 79.4, 6.4, '#e6c06a');
      for (const [x, y] of [[53, 6.4], [68, 6.6]]) B.lampAt(x, y);
      B.npc({ id: 'fo-1', x: 53.4, y: 9.6, role: 'stand', dir: 'left', seed: 1261, look: look(1261, { top: '#2c2c3a', topStyle: 'jacket' }) });
      B.npc({ id: 'fo-2', x: 64, y: 10.6, role: 'browse', dir: 'up', seed: 1262 });
      npcSlot(N.forge, 59.4, 7.6, 'stand', { dir: 'down' });
      npcSlot(N.forge, 72.4, 8, 'stand', { dir: 'left' });
      B.gates.push({ req: N.oblig, opens: N.forge, x: 59.5, y: e6[59] + 2.7, kind: 'h', len: 96, label: 'La Forge des Lumières' });

      /* ================= SORTIES, QUARTIERS, ARRIVÉE ================= */
      HIKE(3, 54.2, [['VALLÉE DES RAVITOS', '0H35']]);
      HIKE(89.4, 60.6, [['CRÊTES DE LA PRUDENCE', '1H20']]);
      R.exits.push({ x: 0, y: 55, w: 2, h: 4, to: 'trail-aliment', label: 'Vallée des Ravitos' });
      R.exits.push({ x: 90, y: 55, w: 2, h: 4, to: 'trail-securite', label: 'Les Crêtes de la Prudence' });
      R.exits.push({ x: 54, y: 70, w: 6, h: 2, to: 'planete', label: 'Reprendre la navette' });
      B.zone({ x: 0, y: 47, w: 31, h: 25, name: 'La Cordonnerie', node: N.shoes });
      B.zone({ x: 31, y: 47, w: 61, h: 25, name: 'La Grand-Rue des Échoppes', node: N.root });
      B.zone({ x: 0, y: 0, w: 32, h: 47, name: 'Le Banc des Crampons', node: N.cramp });
      B.zone({ x: 34, y: 29, w: 58, h: 18, name: 'La Sellerie des Gilets', node: N.sac });
      B.zone({ x: 40, y: 0, w: 40, h: 13, name: 'La Forge des Lumières', node: N.forge });
      B.zone({ x: 34, y: 0, w: 58, h: 29, name: 'Le Contrôle du Matériel', node: N.oblig });
      R.spawn = { x: 57 * T, y: 68.6 * T };

      /* ================= VÉGÉTATION ================= */
      // aucun arbre ne pousse juste devant un objet à découvrir
      const _tree = B.tree, _pine = B.pine;
      const hides = (tx, ty) => S.some(s => Math.abs(tx * T - s.ent.x) < 40 && ty * T - s.ent.y > 0 && ty * T - s.ent.y < 84);
      B.tree = (x, y, o) => hides(x, y) ? null : _tree(x, y, o);
      B.pine = (x, y, o) => hides(x, y) ? null : _pine(x, y, o);
      for (let x = 1; x < W - 1; x++) {
        if (x >= 31 && x <= 34) continue;
        if (rng() < 0.3 && !(x >= 11 && x <= 16) && !(x >= 61 && x <= 66)) B.bush(x + rng() * 0.6, e2[x] + 2.5, { r: rng.int(8, 11), wide: 1.2 });
        if (x >= 35 && rng() < 0.3 && !(x >= 71 && x <= 76)) B.bush(x + rng() * 0.6, e4[x] + 2.5, { r: rng.int(8, 10), wide: 1.2, kind: 'leafB' });
        if (x >= 40 && x < 80 && rng() < 0.3 && !(x >= 57 && x <= 62)) B.bush(x + rng() * 0.6, e6[x] + 2.5, { r: rng.int(8, 10), wide: 1.2, kind: 'leafB' });
      }
      for (let y = 2; y < 70; y += 1.5) { if (y > 53 && y < 60) continue; if (rng() < 0.45) B.bush(31.2, y, { r: 7, wide: 1.2, kind: 'leafB', walk: true }); if (rng() < 0.45) B.bush(34.9, y, { r: 7, wide: 1.2, kind: 'leafB', walk: true }); }
      for (let x = 1.4; x < 91; x += 1.5) { if ((x > 30 && x < 35.6) || (x > 53 && x < 61)) continue; B.bush(x, 67.6 + rng() * 0.4, { r: rng.int(9, 11), wide: 1.1, kind: rng() < 0.5 ? 'leafB' : 'leaf' }); if (rng() < 0.5) B.pine(x + 0.6, 70.6, { h: rng.int(70, 90), kind: 'leafB' }); }
      B.forestFill(0.7, ['leafB', 'leaf'], 0.6);
      const keep = [[33, 48, 59, 20], [1, 50, 28, 20], [3, 14, 27, 32], [36, 30, 54, 16], [36, 14, 54, 13], [40, 2, 40, 10]];
      B.scatter(2, 2, 88, 68, 110, 2.8, (x, y) => {
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3]) && rng() < 0.85) return;
        const r = rng();
        if (r < 0.5) B.pine(x, y, { kind: rng() < 0.6 ? 'leafB' : 'leaf', h: rng.int(80, 120) });
        else if (r < 0.65) B.tree(x, y, { kind: 'leafB', r: rng.int(30, 44) });
        else if (r < 0.9) B.bush(x, y, { r: rng.int(9, 12), kind: 'leafB' });
        else B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 11)), { sw: 14, sh: 6, shadow: false });
      });
      for (let i = 0; i < 1000; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST) continue;
        if (rng() < 0.8) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.4); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.7 + rng() * 0.6, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff', '#c8a0ff'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      B.tree = _tree; B.pine = _pine;
      return B;
    }
  };
})();
