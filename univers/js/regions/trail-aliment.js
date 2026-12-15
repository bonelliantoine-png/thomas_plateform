/* Région « Vallée des Ravitos » : branche Aliment de la planète Trail.
   Une vallée en terrasses le long d'une rivière : au fond, le Marché du Carburant (halle couverte, vergers,
   potagers) ; au-dessus, la Source Salée (2 : grande fontaine, salines) ; plus haut l'Épicerie de l'Effort (4)
   et tout en haut la Grande Table du Ravito (6). Sur l'autre rive, les Thermes du Repos et leurs vergers. */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = { root: 'trail-aliment', hydra: 'trail-aliment-hydratation', effort: 'trail-aliment-effort', ultra: 'trail-aliment-ultra', recup: 'trail-aliment-recup' };
  REG['trail-aliment'] = {
    id: 'trail-aliment', planet: 'trail', branch: 'aliment', name: 'Vallée des Ravitos', nodes: N,
    games: { 'trail-aliment': 'fuel-plan', 'trail-aliment-hydratation': 'fuel-plan', 'trail-aliment-effort': 'fuel-plan', 'trail-aliment-ultra': 'fuel-plan', 'trail-aliment-recup': 'plan-builder' },
    build() {
      const W = 94, H = 72;
      const B = WORLD.builder({ id: 'trail-aliment', planet: 'trail', branch: 'aliment', name: 'Vallée des Ravitos', W, H, seed: 6403 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = []; const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const npcSlots = B.npcSlots = []; const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const HIKE = (x, y, lines) => B.prop('hikeSign', x, y, [lines], { sw: 6, sh: 5 });
      const kiosk = (node, x, y, col) => { const e = B.prop('trailKiosk', x, y, [col], { sw: 22, sh: 8 }); B.light(e.x, e.y - 30, 44, col, 0.6, { night: true }); return slot(node, ['jeu'], e, ['jeu']); };
      const chalk = (node, x, y, l = 3) => slot(node, ['defi'], B.prop('chalkboard', x, y, [l], { sw: 50, sh: 8 }), ['quiz', 'défi']);
      const board = (node, x, y, seed, tags) => slot(node, ['experience', 'ressource'], B.prop('noticeBoard', x, y, [seed], { sw: 40, sh: 8 }), tags);
      const pupitre = (node, x, y, seed, tags = []) => slot(node, ['ressource'], B.prop('interpBoard', x, y, [seed], { sw: 26, sh: 6 }), tags);
      const chest = (node, x, y, col) => slot(node, ['objet'], B.prop('chest', x, y, [col], { sw: 18, sh: 6 }));
      const look = (seed, o) => Object.assign(ART.randomLook(seed), o);
      const anim = (x, y, frames, o = {}) => B.sprite(x, y, { frames, w: frames[0].width, h: frames[0].height, ax: Math.round(frames[0].width / 2), ay: frames[0].height - 3 }, Object.assign({ fps: 3 }, o));
      const fruitTree = (x, y, c) => B.tree(x, y, { kind: 'leaf', r: rng.int(26, 34), seed: rng.int(1, 40), flowers: { p: 0.45, cols: [PX.hex(c)] } });

      /* ================= SOLS ET RELIEF ================= */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x, y, H - 1 - y); if (e < 2 + PX.fbm(x / 6, y / 6, 61, 2) * 3.5) B.set(x, y, M.FOREST); }
      // terrasses sur la rive ouest : 2 (source), 4 (épicerie), 6 (grande table)
      const e2 = [], e4 = [], e6 = [];
      for (let x = 0; x < W; x++) {
        let a = 46 + Math.round((PX.fbm(x / 5, 1, 17, 2) - 0.5) * 3), b = 26 + Math.round((PX.fbm(x / 5, 3, 17, 2) - 0.5) * 2.4), c = 12 + Math.round((PX.fbm(x / 5, 5, 17, 2) - 0.5) * 2.4);
        if (x >= 28 && x <= 34) a = 46; if (x >= 17 && x <= 23) b = 26; if (x >= 38 && x <= 44) c = 12;
        e2.push(a); e4.push(b); e6.push(c);
        if (x < 58) { B.heightRect(x, 0, 1, a, 2); B.heightRect(x, 0, 1, b, 4); if (x >= 8) B.heightRect(x, 0, 1, c, 6); }
      }
      B.blob(4, 6, 6, 8, M.FOREST, 0.3);
      // la rivière (fond de vallée, 0) et la rive des thermes
      B.blob(10, 60, 9, 9, M.MEADOW, 0.3);                       // vergers
      B.blob(78, 28, 12, 6, M.MEADOW, 0.3);
      B.blob(30, 4, 9, 4, M.MEADOW, 0.3);
      B.rect(16, 50, 30, 17, M.COBBLE);                          // place du marché
      B.path([[31, 72], [31, 66]], 3, M.ASPHALT); B.rect(19, 69, 11, 3, M.GRAVEL);
      B.path([[0, 60], [16, 60]], 2, M.DIRT); B.path([[46, 58], [56, 58]], 2.2, M.DIRT);
      B.path([[31, 50], [31, 47]], 2.2, M.DIRT);
      B.path([[34, 69.4], [94, 69.4]], 2.4, M.GRAVEL);           // route de l'est (au sud de la haie des thermes)
      // source salée : esplanade, salines, sentiers
      B.disc(22, 36.4, 5, M.PLAZA);
      B.rect(33, 28, 15, 7, M.GRAVEL); B.path([[40, 35], [40, 38], [34, 36]], 1.4, M.GRAVEL);
      B.path([[31, 45], [28, 40], [22, 41.4]], 2, M.DIRT); B.path([[17, 36], [8, 33], [20, 28]], 1.6, M.DIRT);
      B.path([[27, 36], [34, 35]], 1.6, M.DIRT);
      // épicerie : la rue
      B.rect(6, 16, 50, 3, M.COBBLE); B.path([[20, 25], [20, 18]], 2, M.COBBLE);
      B.path([[40, 16], [41, 13]], 2, M.COBBLE);
      // grande table : terre battue
      B.rect(15, 4, 38, 6, M.MEADOW); B.path([[16, 7], [52, 7]], 2.4, M.DIRT); B.path([[41.5, 12], [41.5, 8]], 2, M.DIRT);
      // thermes : dallage, bassins chauds
      B.rect(66, 40, 22, 16, M.PLAZA);
      B.path([[62, 58], [70, 56]], 2.4, M.DIRT);
      B.path([[76, 40], [78, 30], [84, 24]], 1.6, M.DIRT);
      // rivière (après les chemins), ponts
      const river = [[61, 0], [62.6, 8], [59.8, 18], [62.4, 28], [59.8, 38], [62.2, 48], [60.2, 58], [62, 72]];
      B.path(river, 3, M.WATER);
      B.path([[56, 58], [64, 58]], 3, M.WOOD, [M.WATER]);
      B.path([[56, 69.4], [66, 69.4]], 2.6, M.WOOD, [M.WATER]);
      for (const [x, y, w, h] of [[68, 43, 6, 4], [76, 43, 7, 4], [69, 49, 9, 4]]) { B.rect(x, y, w, h, M.WATER); }
      // escaliers
      B.stairs(30, e2[30], 3, 2); B.stairs(19, e4[19], 3, 2); B.stairs(40, e6[40], 3, 2);

      /* ============ LE MARCHÉ DU CARBURANT (racine) ============ */
      const hall = B.prop('marketHall', 31, 56.4, [352, 'HALLE DU CARBURANT'], { sw: 344, sh: 14 });
      slot(N.root, ['experience', 'ressource'], hall, ['halle', 'marché', 'conseils']);
      B.light(hall.x, hall.y - 50, 170, '#ffcf7a', 0.8, { night: true });
      const porridge = B.prop('foodBowl', 19.6, 59.8, ['porridge'], { sw: 28, sh: 8 });
      slot(N.root, ['concept'], porridge, ['porridge', 'repas d\'avant']);
      const panierV = B.prop('basket', 23.6, 60.2, [false], { sw: 30, sh: 8 });
      slot(N.root, ['concept'], panierV, ['panier vide', 'ventre léger']);
      const miel = B.prop('honeyJar', 42.4, 60, [], { sw: 26, sh: 8 });
      slot(N.root, ['concept'], miel, ['miel', 'glycogène']);
      const well = B.prop('well', 31, 63.6, [], { sw: 44, sh: 14 });
      slot(N.root, ['concept'], well, ['puits', 'gorgées']);
      const plate = B.prop('foodBowl', 37.6, 60.2, ['plate'], { sw: 28, sh: 8 });
      slot(N.root, ['concept'], plate, ['assiette', 'repas d\'après']);
      const pot = anim(44.6, 63.4, ART.cauldron('overflow').map(o => o.cv), { fps: 3, sw: 36, sh: 10 });
      slot(N.root, ['concept'], pot, ['marmite qui déborde', 'erreurs']);
      B.emitter({ kind: 'smoke', x: pot.x, y: pot.y - 40, rate: 1.2 });
      const garni = B.prop('basket', 18, 63.6, [true], { sw: 30, sh: 8 });
      slot(N.root, ['concept'], garni, ['panier garni', 'manger assez']);
      const mur = B.prop('brickWall', 51.6, 50.6, [80, 'LE MUR'], { sw: 76, sh: 8 });
      slot(N.root, ['secret'], mur, ['mur', 'briques']);
      // boutiques autour de la place
      const boul = B.building(5.6, 51, { w: 160, wallH: 76, roof: 'tile', wall: 'plaster', wallColor: '#e8d0a8', sign: 'BOULANGERIE', signStyle: 'wood', shop: true, door: 'glass', awning: '#c0503a', awningW: 60, chimney: 1, seed: 91, extras: ['plants'] });
      B.emitter({ kind: 'smoke', x: boul.x + 34, y: boul.y - 150, rate: 1 });
      slot(N.root, ['experience', 'ressource'], boul, ['alimentation', 'trail court']);
      B.building(46.4, 54.6, { w: 128, wallH: 60, roof: 'tile', roofRamp: 'roofB', wall: 'wood', sign: 'PRIMEUR', signStyle: 'board', signColor: '#3f7a55', shop: true, door: 'glass', awning: '#3f7a55', seed: 92 });
      for (const [x, y, c] of [[17.6, 66.2, '#e25a5a'], [44.4, 66.6, '#ffd84f'], [21.4, 66.4, '#3f7a55'], [40.6, 66.6, '#7a5ad8']]) B.sprite(x, y, ART.stall(c), { sw: 52, sh: 12 });
      const truck = B.sprite(17.6, 54.4, ART.foodTruck('#e25a5a', 'SOUPES'), { sw: 88, sh: 14 }); B.emitter({ kind: 'smoke', x: truck.x - 30, y: truck.y - 62, rate: 1 }); B.light(truck.x, truck.y - 24, 70, '#ffcf7a', 0.6, { night: true });
      for (const [x, y, sd] of [[46, 61.6, 3], [46.8, 62.8, 5], [15.6, 61.4, 7]]) B.prop('crate', x, y, [sd], { sw: 22, sh: 6 });
      B.prop('barrel', 15.8, 63.4, [], { sw: 14, sh: 6 }); B.prop('cafeTable', 28.4, 61.4, ['#ffd84f'], { sw: 24, sh: 8 });
      B.prop('cafeTable', 37.6, 66.2, ['#3fa7a0'], { sw: 24, sh: 8 }); B.prop('cafeTable', 24.4, 66.6, ['#e25a5a'], { sw: 24, sh: 8 });
      for (const [x, y] of [[16.6, 51], [45.6, 51], [16.6, 65], [46, 65], [27, 66.4], [35, 66.4]]) B.lampAt(x, y);
      B.string(17 * T, 51 * T - 50, 45 * T, 51 * T - 50, { sag: 18 }); B.string(17 * T, 65 * T - 48, 45 * T, 65 * T - 48, { sag: 18, cols: ['#ffd84f', '#fff6e8'] });
      kiosk(N.root, 48.6, 61.2, '#7cc46a');
      chalk(N.root, 13, 56.2, 4);
      board(N.root, 50.6, 58.6, 61, ['marché', 'trail']);
      pupitre(N.root, 21.8, 52.6, 41, ['nutrition', 'avant', 'pendant']);
      pupitre(N.root, 40, 52.4, 42, ['trail court', '25']);
      pupitre(N.root, 27.2, 66.4, 43, ['gels', 'barres']);
      chest(N.root, 52.6, 64.8, '#e6c06a');
      // vergers et potagers
      for (let y = 51; y < 68; y += 4) for (let x = 3; x < 12; x += 4) fruitTree(x + (y % 8 ? 2 : 0) + rng() * 0.5, y + rng() * 0.5, rng.pick(['#e25a5a', '#ff9a3a', '#ffd84f']));
      B.decal(ART.vegPatch(160, 80, 7), 47 * T, 66.4 * T, 1);
      B.decal(ART.vegPatch(128, 64, 9), 2 * T, 68.6 * T, 1);
      // arrivée
      const bus = B.prop('busStop', 35.4, 70.4, [], { sw: 66, sh: 8 }); B.light(bus.x + 10, bus.y - 30, 50, '#ffe7a8', 0.6, { night: true });
      B.prop('car', 26, 70.6, ['#4f7fe0', 9], { sw: 56, sh: 12 }); B.sprite(22, 71, ART.van('#c0503a'), { sw: 70, sh: 14 });
      HIKE(28.4, 68.6, [['MARCHÉ', '0H02'], ['SOURCE SALÉE', '0H12'], ['THERMES', '0H10']]);
      // vie du marché
      npcSlot(N.root, 22.4, 61.4, 'stand', { dir: 'down' });
      npcSlot(N.root, 39.6, 61.8, 'stand', { dir: 'left' });
      B.npc({ id: 'al-m1', x: 26, y: 58.6, role: 'browse', dir: 'up', seed: 1101 }); B.npc({ id: 'al-m2', x: 34.6, y: 58.6, role: 'browse', dir: 'up', seed: 1102 });
      B.npc({ id: 'al-m3', x: 30, y: 61, role: 'wander', area: [17, 58, 28, 8], seed: 1103, look: look(1103, { backpack: '#c9b08a' }) });
      B.npc({ id: 'al-m4', x: 40, y: 64, role: 'wander', area: [17, 58, 28, 8], seed: 1104 });
      B.npc({ id: 'al-m5', x: 37.6, y: 66.5, role: 'sit', seed: 1105 }); B.npc({ id: 'al-m6', x: 24.4, y: 66.9, role: 'sit', seed: 1106, bubble: 'talk' });
      B.npc({ id: 'al-m7', x: 17.6, y: 67.4, role: 'stand', dir: 'up', seed: 1107, look: look(1107, { top: '#3f7a55', topStyle: 'jacket' }) });
      B.npc({ id: 'al-m8', x: 9, y: 58, role: 'wander', area: [3, 51, 12, 16], seed: 1108, look: look(1108, { hat: 'bucket' }) });
      B.npc({ id: 'al-r1', x: 10, y: 60, role: 'run', speed: 95, seed: 1109, look: look(1109, { top: '#e25a5a', bottom: 'shorts' }), route: [[1, 60], [16, 60], [31, 48], [46, 58], [56, 58], [46, 58], [31, 48], [16, 60]] });
      B.npc({ id: 'al-r2', x: 60, y: 69.4, role: 'run', speed: 85, seed: 1110, look: look(1110, { top: '#4f7fe0' }), route: [[36, 69.4], [92, 69.4]] });
      B.animal({ kind: 'pigeon', x: 30, y: 60.6, n: 6, spread: 60 }); B.animal({ kind: 'cat', x: 47, y: 55, col: '#e8a050' });
      B.animal({ kind: 'duck', x: 60.4, y: 62, n: 3, spread: 20 }); B.animal({ kind: 'duck', x: 59.8, y: 40, n: 2, spread: 20 });

      /* ============ LA SOURCE SALÉE (2) ============ */
      const fF = ART.saltFountain();
      const fount = B.sprite(22, 38.6, { frames: fF, w: 120, h: 104, ax: 60, ay: 99 }, { fps: 6, sw: 104, sh: 22 });
      slot(N.hydra, ['experience', 'concept'], fount, ['fontaine', 'source']);
      B.light(fount.x, fount.y - 40, 120, '#a8d8ff', 0.6, { night: true });
      B.decal(ART.saltPans(6, 4, 60, 40), 33.6 * T, 28.4 * T, 1);
      const salB = B.prop('scales', 33, 43, [-0.2, 1, ['#e8e8e0', '#e8e8e0']], { sw: 28, sh: 8 });
      slot(N.hydra, ['concept'], salB, ['balance de la saline', 'peser']);
      const cap = B.prop('capPost', 45.4, 43.8, [], { sw: 6, sh: 5 });
      slot(N.hydra, ['concept'], cap, ['casquette', 'sueur']);
      const blk = B.prop('saltBlock', 50.8, 43.6, [], { sw: 28, sh: 8 });
      slot(N.hydra, ['concept'], blk, ['bloc de sel', 'sodium']);
      B.prop('saltPile', 50.4, 30.8, [], { sw: 44, sh: 10 }); B.prop('saltPile', 54.4, 31.4, [], { sw: 44, sh: 10 }); B.prop('saltPile', 44.6, 37, [], { sw: 44, sh: 10 });
      B.decal(ART.saltPans(2, 2, 60, 40), 48.6 * T, 40 * T, 1);
      const caraf = anim(13.4, 38.8, ART.carafe(), { fps: 2, sw: 20, sh: 6 });
      slot(N.hydra, ['concept'], caraf, ['carafe', 'hyponatrémie']);
      B.blob(7, 40.6, 2.2, 1.3, M.WATER, 0.3);
      const cup = anim(7, 39, ART.springCup(), { fps: 3, sw: 30, sh: 10 });
      slot(N.hydra, ['concept'], cup, ['gobelet de source', 'soif']);
      const nuan = B.prop('colorChart', 28.6, 31, [], { sw: 6, sh: 5 });
      slot(N.hydra, ['concept'], nuan, ['nuancier', 'couleur']);
      const ombr = B.prop('parasol', 16.6, 31.2, ['#ff8fb0'], { sw: 6, sh: 5 });
      slot(N.hydra, ['concept'], ombr, ['ombrelle', 'chaleur']);
      const vcup = B.prop('oldCup', 4.6, 32.4, [], { sw: 14, sh: 6 });
      slot(N.hydra, ['secret'], vcup, ['vieux gobelet', 'paradoxe']);
      const saunier = B.building(48.4, 38.6, { w: 128, wallH: 56, roofD: 32, roof: 'tile', roofRamp: 'roofR', wall: 'stone', sign: 'SAUNIER', signStyle: 'wood', door: 'single', windows: 1, chimney: 1, seed: 93 });
      B.emitter({ kind: 'smoke', x: saunier.x + 28, y: saunier.y - 110, rate: 0.8 });
      slot(N.hydra, ['experience', 'ressource'], saunier, ['hydraté', 'électrolyte']);
      kiosk(N.hydra, 30, 39.6, '#52f2ff');
      chalk(N.hydra, 9.4, 44.6, 3);
      board(N.hydra, 19.6, 44.4, 71, ['hydratation', 'trail']);
      pupitre(N.hydra, 25.4, 44.4, 44, ['hyponatrémie', 'surhydratation']);
      pupitre(N.hydra, 13.8, 34, 45, ['ne buvez pas trop', 'entraînements']);
      pupitre(N.hydra, 42, 43.8, 46, ['podcast', 'électrolyte']);
      chest(N.hydra, 3.6, 43.6, '#52f2ff');
      for (const [x, y] of [[16.4, 33.4], [27.6, 33.4], [16.4, 41.6], [27.6, 41.6], [44, 41]]) B.lampAt(x, y);
      npcSlot(N.hydra, 24.6, 41.4, 'stand', { dir: 'left' });
      npcSlot(N.hydra, 47.8, 43.6, 'stand', { dir: 'up' });
      B.npc({ id: 'hy-1', x: 40, y: 33.4, role: 'stand', dir: 'down', seed: 1121, look: look(1121, { hat: 'bucket', top: '#f3ead6' }) });
      B.npc({ id: 'hy-2', x: 48, y: 36.6, role: 'stand', dir: 'left', seed: 1122, look: look(1122, { hat: 'bucket', top: '#c9b08a' }) });
      B.npc({ id: 'hy-3', x: 22, y: 41.6, role: 'wander', area: [12, 33, 18, 10], seed: 1123 });
      B.npc({ id: 'hy-r', x: 8, y: 33, role: 'run', speed: 80, seed: 1124, look: look(1124, { top: '#ff9a3a', bottom: 'shorts' }), route: [[30.6, 45], [28, 40], [22, 41.6], [17, 36], [8, 33], [20, 28.4], [8, 33], [17, 36], [22, 41.6], [28, 40]] });
      B.npc({ id: 'hy-s', x: 18, y: 40.8, role: 'sit', seed: 1125 });
      B.animal({ kind: 'pigeon', x: 22, y: 41.2, n: 3, spread: 40 });
      B.gates.push({ req: N.root, opens: N.hydra, x: 31.5, y: e2[31] + 2.7, kind: 'h', len: 96, label: 'La Source Salée' });

      /* ============ L'ÉPICERIE DE L'EFFORT (4) ============ */
      const epi = B.building(10.6, 16, { w: 192, wallH: 76, roof: 'tile', roofRamp: 'roofB', wall: 'plaster', wallColor: '#e8c8a0', sign: 'ÉPICERIE DE L\'EFFORT', signStyle: 'wood', shop: true, door: 'glass', awning: '#e25a5a', awning2: '#fff6e8', awningW: 80, seed: 94, chimney: 1, extras: ['plants', 'lights'] });
      slot(N.effort, ['experience', 'ressource'], epi, ['ravitaillement', 'stratégie']);
      const gel = B.prop('gelCounter', 22, 23.4, [], { sw: 124, sh: 12 });
      slot(N.effort, ['concept'], gel, ['comptoir', 'solide ou liquide']);
      const balG = B.prop('scales', 30.6, 22.6, [0.3, 1, ['#ff9a3a', '#ffd84f']], { sw: 28, sh: 8 });
      slot(N.effort, ['concept'], balG, ['balance à glucides', 'par heure']);
      const dd = B.prop('doubleDoor', 36.6, 16.2, [], { sw: 44, sh: 6 });
      slot(N.effort, ['concept'], dd, ['double porte', 'deux sucres']);
      const prz = B.prop('pretzelJar', 13.6, 22.2, [], { sw: 22, sh: 6 });
      slot(N.effort, ['concept'], prz, ['bretzels', 'salé']);
      const ventre = B.prop('plateSign', 44.6, 22.4, ['VENTRE EN TRAVAUX', 'rect', '#e8a020', '#2a1d1f'], { sw: 6, sh: 5 });
      slot(N.effort, ['concept'], ventre, ['ventre en travaux', 'intestin']);
      const tube = B.prop('giantGel', 8.6, 22.4, ['#ff9a3a'], { sw: 22, sh: 8 });
      slot(N.effort, ['concept'], tube, ['tube de gel', 'gel + eau']);
      const slate = B.prop('sandwichBoard', 33.8, 23.6, ['PLAN'], { sw: 16, sh: 6 });
      slot(N.effort, ['concept'], slate, ['ardoise', 'faire son plan']);
      const etal = B.sprite(50.6, 23.2, ART.stall('#7a5ad8'), { sw: 52, sh: 12 });
      slot(N.effort, ['concept'], etal, ['étal de barres', 'barres']);
      const vint = B.prop('bottle', 3.6, 17.6, ['vintage'], { sw: 10, sh: 5 });
      slot(N.effort, ['secret'], vint, ['bouteille vintage', 'floride']);
      B.building(42.6, 16, { w: 128, wallH: 60, roof: 'slate', wall: 'wood', sign: 'CAFÉ', signStyle: 'board', signColor: '#7a2a20', shop: true, door: 'glass', awning: '#3fa7a0', seed: 95 });
      kiosk(N.effort, 3.4, 24.2, '#ff8f3a');
      chalk(N.effort, 47.6, 19.8, 4);
      board(N.effort, 40.2, 23.4, 81, ['ecotrail', 'versailles']);
      board(N.effort, 26.6, 19.4, 82, ['lavoirs', 'trail']);
      pupitre(N.effort, 17.6, 19.4, 47, ['ravitaillement', 'stratégie']);
      pupitre(N.effort, 6.4, 19.6, 48, ['25 à 45', 'alimentation']);
      pupitre(N.effort, 54.6, 19.4, 49, ['gels énergétiques']);
      pupitre(N.effort, 52.8, 24.6, 50, ['podcast', 'glycémie']);
      chest(N.effort, 24.4, 19.6, '#ff8f3a');
      B.prop('cafeTable', 47.4, 23.6, ['#3fa7a0'], { sw: 24, sh: 8 });
      for (const [x, y] of [[6, 16.2], [16, 16.2], [28, 16.2], [40, 16.2], [52, 16.2]]) B.lampAt(x, y);
      B.string(6 * T, 16 * T - 50, 54 * T, 16 * T - 50, { sag: 20 });
      npcSlot(N.effort, 22, 24.8, 'stand', { dir: 'up' });
      npcSlot(N.effort, 36.4, 18.4, 'stand', { dir: 'down' });
      B.npc({ id: 'ef-1', x: 18, y: 24.6, role: 'browse', dir: 'up', seed: 1131 }); B.npc({ id: 'ef-2', x: 26, y: 24.6, role: 'browse', dir: 'up', seed: 1132, look: look(1132, { backpack: '#3f7a55' }) });
      B.npc({ id: 'ef-3', x: 47.4, y: 23.9, role: 'sit', seed: 1133 });
      B.npc({ id: 'ef-4', x: 30, y: 17.4, role: 'wander', area: [6, 16, 48, 3], seed: 1134 });
      B.npc({ id: 'ef-r', x: 40, y: 17.4, role: 'run', speed: 90, seed: 1135, look: look(1135, { top: '#a66bff', bottom: 'shorts' }), route: [[6, 17.4], [54, 17.4]] });
      B.animal({ kind: 'cat', x: 13, y: 16.8, col: '#2c2c3a' });
      B.gates.push({ req: N.hydra, opens: N.effort, x: 20.5, y: e4[20] + 2.7, kind: 'h', len: 96, label: 'L\'Épicerie de l\'Effort' });

      /* ============ LA GRANDE TABLE DU RAVITO (6) ============ */
      const cF = ART.cauldron('big');
      const caul = B.sprite(30.6, 9.2, { frames: cF.map(o => o.cv), glows: cF.map(o => o.glow), w: 96, h: 96, ax: 48, ay: 93 }, { fps: 6, sw: 70, sh: 14 });
      slot(N.ultra, ['concept'], caul, ['marmite fumante', 'manger chaud']);
      B.light(caul.x, caul.y - 20, 150, '#ff9a4a', 1, { flicker: 0.12 }); B.emitter({ kind: 'smoke', x: caul.x, y: caul.y - 70, rate: 2 }); B.emitter({ kind: 'fire', x: caul.x, y: caul.y - 10, rate: 3 });
      const buf = B.prop('buffet', 41.6, 6.6, [192], { sw: 186, sh: 10 });
      slot(N.ultra, ['concept'], buf, ['buffet', 'varier']);
      const aid = B.sprite(19.6, 6.4, ART.aidTent('#3f7a55', 'RAVITO'), { sw: 100, sh: 12 });
      slot(N.ultra, ['experience', 'ressource'], aid, ['saintélyon', 'nuit']);
      const seau = B.prop('bucket', 24.4, 10.4, [], { sw: 16, sh: 6 });
      slot(N.ultra, ['concept'], seau, ['seau', 'nausées']);
      const cof = B.sprite(37.4, 10.6, { frames: ART.coffeePot().map(o => o.cv), glows: ART.coffeePot().map(o => o.glow), w: 32, h: 46, ax: 16, ay: 39 }, { fps: 2, sw: 20, sh: 6 });
      slot(N.ultra, ['concept'], cof, ['cafetière', 'caféine']);
      const rv = B.prop('plateSign', 46.4, 10.8, ['RAVITO 3 · KM 42', 'rect', '#2f6f9a'], { sw: 6, sh: 5 });
      slot(N.ultra, ['concept'], rv, ['panneau de ravito', 'planifier']);
      const drop = B.prop('dropBags', 52.4, 8.8, [], { sw: 54, sh: 8 });
      slot(N.ultra, ['concept'], drop, ['sac étiqueté', 'allègement']);
      const pills = B.prop('pillBox', 14.6, 10.4, [], { sw: 8, sh: 5 });
      slot(N.ultra, ['concept'], pills, ['cachets', 'anti-inflammatoires']);
      const cola = B.prop('bottle', 11.2, 4.6, ['cola'], { sw: 10, sh: 5 });
      slot(N.ultra, ['secret'], cola, ['cola']);
      kiosk(N.ultra, 54.6, 4.2, '#a66bff');
      chalk(N.ultra, 27.4, 3.6, 3);
      board(N.ultra, 34.4, 3.4, 91, ['ecotrail', '80 km']);
      pupitre(N.ultra, 40.4, 3.6, 51, ['vidéo', 'ultra-trail']);
      pupitre(N.ultra, 16.8, 3.6, 52, ['spécificités', 'alimentation']);
      pupitre(N.ultra, 49.8, 3.4, 53, ['ravitaillement en ultra']);
      pupitre(N.ultra, 8.8, 9.2, 54, ['montagne', 'longue distance']);
      chest(N.ultra, 21.6, 3.4, '#a66bff'); chest(N.ultra, 55.4, 10.4, '#e6c06a');
      B.string(14 * T, 3 * T - 30, 54 * T, 3 * T - 30, { bibs: true, sag: 16, cols: ['#e8402e', '#ffd84f', '#4f9aff', '#7cc46a'] });
      B.string(24 * T, 6 * T - 70, 50 * T, 6 * T - 60, { tape: true, sag: 10 });
      for (const [x, y] of [[44, 11], [50, 11]]) B.prop('picnic', x, y, [], { sw: 40, sh: 10 });
      B.npc({ id: 'ul-p1', x: 44, y: 11.3, role: 'sit', seed: 1147 }); B.npc({ id: 'ul-p2', x: 50, y: 11.3, role: 'sit', seed: 1148, bubble: 'talk' });
      for (const [x, y] of [[13.6, 6.6], [48, 6.6], [26, 11], [56, 6]]) B.lampAt(x, y);
      B.npc({ id: 'ul-y', x: 33, y: 9.6, role: 'stand', dir: 'left', seed: 1141, look: look(1141, { top: '#ff8fb0', topStyle: 'jacket' }) });
      for (let k = 0; k < 4; k++) B.npc({ id: 'ul-b' + k, x: 34 + k * 4, y: 7.4, role: 'stand', dir: 'up', seed: 1142 + k, look: look(1142 + k, { backpack: ['#e25a5a', '#3f7a55', '#2c2c3a', '#4f7fe0'][k] }) });
      B.npc({ id: 'ul-v', x: 20.6, y: 7.4, role: 'stand', dir: 'down', seed: 1146, look: look(1146, { top: '#ff9a4a', topStyle: 'jacket', hat: 'cap' }) });
      npcSlot(N.ultra, 28.4, 10.6, 'stand', { dir: 'right' });
      npcSlot(N.ultra, 23, 10.8, 'stand', { dir: 'up' });
      B.gates.push({ req: N.effort, opens: N.ultra, x: 41.5, y: e6[41] + 2.7, kind: 'h', len: 96, label: 'La Grande Table du Ravito' });

      /* ============ LES THERMES DU REPOS (rive est) ============ */
      const therm = B.building(67, 40, { w: 288, wallH: 76, roof: 'slate', roofRamp: 'roofB', wall: 'stone', sign: 'THERMES DU REPOS', signStyle: 'wood', door: 'double', doorW: 28, windows: 4, chimney: 1, seed: 96, extras: ['plants', 'lights'] });
      slot(N.recup, ['experience', 'ressource'], therm, ['récupérer', 'thermes']);
      for (const [x, y] of [[71, 45], [79.4, 45], [73.4, 51]]) { B.emitter({ kind: 'smoke', x: x * T, y: y * T, rate: 2.2 }); B.light(x * T, y * T, 90, '#a8e0ff', 0.4, { night: true }); }
      const pA = B.pine(80.4, 61, { h: 130, kind: 'leafB' }), pB = B.pine(86, 61.2, { h: 124, kind: 'leafB' });
      const ham = B.sprite(83.2, 61.4, ART.hammock(), { sw: 50, sh: 6 });
      slot(N.recup, ['concept'], ham, ['hamac', 'sommeil']);
      B.prop('lanternPost', 88.4, 61.6, ['#ffcf7a'], { sw: 6, sh: 5 }); B.light(88.4 * T + 10, 61.6 * T - 44, 80, '#ffcf7a', 1, { night: true, flicker: 0.1 });
      const deck = B.prop('deckChair', 70.4, 59.6, ['#3fa7a0'], { sw: 44, sh: 8 });
      slot(N.recup, ['concept'], deck, ['chaise longue', 'reprendre']);
      B.prop('deckChair', 74.6, 59.8, ['#e25a5a'], { sw: 44, sh: 8 });
      const cab = B.building(82.6, 52.8, { w: 128, wallH: 56, roof: 'tile', roofRamp: 'roofR', wall: 'plaster', wallColor: '#e8e0d0', sign: 'CABINET', signStyle: 'board', signColor: '#3fa7a0', door: 'single', windows: 2, seed: 97 });
      const crutch = B.prop('crutchWall', 90.2, 47.2, [], { sw: 50, sh: 8 });
      slot(N.recup, ['concept'], crutch, ['béquille', 'surcharge']);
      const skel = B.prop('skeleton', 79.6, 54.4, [], { sw: 12, sh: 6 });
      slot(N.recup, ['concept'], skel, ['squelette', 'blessures classiques']);
      const xr = B.prop('xrayBoard', 87, 55.2, [], { sw: 40, sh: 6 });
      slot(N.recup, ['concept'], xr, ['radiographie', 'fracture']);
      const soup = B.prop('foodBowl', 75.6, 55.6, ['soup'], { sw: 28, sh: 8 });
      slot(N.recup, ['concept'], soup, ['bol fumant', 'réparer']);
      const plaq = B.prop('doctorPlate', 81.2, 55.6, [], { sw: 6, sh: 5 });
      slot(N.recup, ['concept'], plaq, ['plaque de cabinet', 'consulter']);
      const bone = B.prop('boneFossil', 90.4, 30.6, [], { sw: 44, sh: 8 });
      slot(N.recup, ['secret'], bone, ['fossile', 'os']);
      kiosk(N.recup, 64.8, 46.6, '#7cc46a');
      chalk(N.recup, 66.6, 62.2, 3);
      pupitre(N.recup, 64.6, 52.6, 55, ['récupérer', 'comment']);
      pupitre(N.recup, 90.4, 43.6, 56, ['sentier', 'après une course']);
      pupitre(N.recup, 86.6, 39.4, 57, ['2 heures', 'ligne d\'arrivée']);
      pupitre(N.recup, 78.6, 62.6, 58, ['top 10', 'blessures']);
      pupitre(N.recup, 91, 58, 59, ['prévenir', 'blessures']);
      board(N.recup, 68.2, 37.6, 72, ['récupération', 'thermes']);
      chest(N.recup, 90.6, 63.4, '#7cc46a');
      for (const [x, y] of [[66.4, 40.4], [88, 40.4], [66.4, 56.6], [77.4, 57], [91, 51]]) B.lampAt(x, y);
      // vergers de la rive est
      for (let y = 26; y < 36; y += 4) for (let x = 66; x < 90; x += 4.4) { if ((Math.abs(x - 78) < 2 && y > 26) || (x < 78 && y < 32)) continue; fruitTree(x + (y % 8 ? 2 : 0), y, rng.pick(['#e25a5a', '#ffd84f', '#ff8fb0'])); }
      B.npc({ id: 'th-1', x: 70.4, y: 59.9, role: 'sit', seed: 1151, look: look(1151, { top: '#f3ead6' }) });
      B.npc({ id: 'th-2', x: 74.6, y: 60.1, role: 'sit', seed: 1152 });
      B.npc({ id: 'th-3', x: 83.2, y: 61.2, role: 'sit', seed: 1153, bubble: 'heart' });
      B.npc({ id: 'th-4', x: 76, y: 47, role: 'wander', area: [66, 46, 20, 7], seed: 1154, look: look(1154, { top: '#f3ead6', bottom: 'shorts' }) });
      B.npc({ id: 'th-5', x: 80, y: 30, role: 'wander', area: [66, 22, 24, 12], seed: 1155, look: look(1155, { hat: 'bucket' }) });
      npcSlot(N.recup, 77.4, 55.4, 'stand', { dir: 'right' });
      npcSlot(N.recup, 69.6, 57, 'stand', { dir: 'down' });
      B.animal({ kind: 'cat', x: 72.6, y: 57.6, col: '#efe6d6' });
      for (const [x, y] of [[84, 26], [88, 28.6]]) B.animal({ kind: 'cow', x, y });
      const farm = B.building(66.6, 20.6, { w: 160, wallH: 60, roof: 'tile', roofRamp: 'roofR', wall: 'wood', sign: 'FERME DES VERGERS', signStyle: 'board', signColor: '#3f7a55', door: 'double', doorW: 26, windows: 2, chimney: 1, seed: 98, flowerbox: 1 });
      B.emitter({ kind: 'smoke', x: farm.x + 36, y: farm.y - 128, rate: 0.8 });
      for (const [x, y, sd] of [[73.6, 21.4, 11], [74.8, 22.2, 12], [72.4, 22.6, 13]]) B.prop('crate', x, y, [sd], { sw: 22, sh: 6 });
      B.prop('basket', 76.6, 30.6, [true], { sw: 30, sh: 8 }); B.prop('stepladder', 70.2, 26.4, [], { sw: 22, sh: 6 });
      B.decal(ART.vegPatch(160, 64, 4), 80 * T, 19 * T, 1);
      B.npc({ id: 'th-6', x: 70.8, y: 27, role: 'stand', dir: 'up', seed: 1156, look: look(1156, { hat: 'bucket', top: '#7cc46a' }) });
      B.npc({ id: 'th-7', x: 75, y: 23.4, role: 'wander', area: [68, 22, 14, 3], seed: 1157 });
      // haie des thermes : la route de l'est passe au sud, l'accès est le pont gardé
      for (let x = 63.4; x < 93; x += 1.4) B.bush(x, 67.4 + rng() * 0.3, { r: rng.int(10, 12), wide: 1.1, kind: rng() < 0.3 ? 'leafB' : 'leaf' });
      B.gates.push({ req: N.root, opens: N.recup, x: 64.4, y: 59.6, kind: 'v', len: 96, label: 'Les Thermes du Repos' });

      /* ================= SORTIES, QUARTIERS, ARRIVÉE ================= */
      HIKE(3, 58.4, [['CAMP DE LA PROGRESSION', '0H50']]);
      HIKE(90.4, 67.6, [['ATELIERS', '0H35']]);
      R.exits.push({ x: 0, y: 58, w: 2, h: 4, to: 'trail-preparer', label: 'Camp de la Progression' });
      R.exits.push({ x: 92, y: 68, w: 2, h: 3, to: 'trail-materiel', label: 'Les Ateliers de l\'Équipement' });
      R.exits.push({ x: 28, y: 70, w: 6, h: 2, to: 'planete', label: 'Reprendre la navette' });
      B.zone({ x: 0, y: 46, w: 60, h: 26, name: 'Le Marché du Carburant', node: N.root });
      B.zone({ x: 60, y: 66, w: 34, h: 6, name: 'Le Marché du Carburant', node: N.root });
      B.zone({ x: 62, y: 0, w: 32, h: 66, name: 'Les Thermes du Repos', node: N.recup });
      B.zone({ x: 0, y: 26, w: 60, h: 20, name: 'La Source Salée', node: N.hydra });
      B.zone({ x: 0, y: 12, w: 60, h: 14, name: 'L\'Épicerie de l\'Effort', node: N.effort });
      B.zone({ x: 0, y: 0, w: 60, h: 12, name: 'La Grande Table du Ravito', node: N.ultra });
      R.spawn = { x: 31 * T, y: 69 * T };

      /* ================= VÉGÉTATION ================= */
      // aucun arbre ne pousse juste devant un objet à découvrir
      const _tree = B.tree, _pine = B.pine;
      const hides = (tx, ty) => S.some(s => Math.abs(tx * T - s.ent.x) < 40 && ty * T - s.ent.y > 0 && ty * T - s.ent.y < 84);
      B.tree = (x, y, o) => hides(x, y) ? null : _tree(x, y, o);
      B.pine = (x, y, o) => hides(x, y) ? null : _pine(x, y, o);
      for (let x = 1; x < 57; x++) {
        if (rng() < 0.28 && !(x >= 29 && x <= 33)) B.bush(x + rng() * 0.6, e2[x] + 2.5, { r: rng.int(8, 11), wide: 1.2 });
        if (rng() < 0.28 && !(x >= 18 && x <= 22)) B.bush(x + rng() * 0.6, e4[x] + 2.5, { r: rng.int(8, 10), wide: 1.2, kind: 'leafB' });
        if (x >= 8 && rng() < 0.28 && !(x >= 39 && x <= 43)) B.bush(x + rng() * 0.6, e6[x] + 2.5, { r: rng.int(8, 10), wide: 1.2, kind: 'leafB' });
      }
      // roseaux des berges
      for (let y = 2; y < 70; y += 1.6) { const k = Math.min(river.length - 2, river.findIndex((p, i) => river[i + 1] && river[i + 1][1] > y)); const [x0, y0] = river[k], [x1, y1] = river[k + 1]; const x = x0 + (x1 - x0) * (y - y0) / (y1 - y0); if (Math.abs(y - 58) < 2 || Math.abs(y - 69.4) < 2) continue; if (rng() < 0.5) B.bush(x + 2.4, y, { r: 7, wide: 1.2, kind: 'leafB', walk: true }); }
      B.forestFill(0.68, ['leaf', 'leaf', 'leafB'], 0.3);
      const keep = [[15, 49, 33, 20], [2, 27, 54, 18], [2, 13, 54, 12], [10, 1, 48, 11], [64, 36, 28, 30]];
      B.scatter(2, 2, 90, 68, 120, 2.8, (x, y) => {
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3]) && rng() < 0.85) return;
        const r = rng();
        if (r < 0.45) B.tree(x, y, { kind: rng() < 0.2 ? 'leafB' : 'leaf', r: rng.int(30, 46) });
        else if (r < 0.6) B.pine(x, y, { h: rng.int(76, 106) });
        else if (r < 0.92) B.bush(x, y, { r: rng.int(9, 13), flowers: rng() < 0.3 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 10)), { sw: 14, sh: 6, shadow: false });
      });
      for (let i = 0; i < 1100; i++) {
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
