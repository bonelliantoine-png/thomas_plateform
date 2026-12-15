/* Région « Vallée des Échos » : branche Écouter de la planète Musique.
   Arbre : Écouter (village au fond de la vallée, près de la halte) → Carrefour des Familles (au centre)
   et Observatoire du Son (colline au sud-ouest) ; Carrefour → Quartier House (est, rue de briques),
   Lac Ambient (ouest), Jungle des Breaks (plateau nord-ouest), Fonderie Techno (plateau nord-est) ;
   Fonderie → Souterrains Techno (le plus haut, au fond du plateau). */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  // mini-jeux en cours d'écriture ailleurs : un titre de repli si le registre ne les connaît pas encore
  if (window.CONTENT && CONTENT.GAMES) {
    const G = CONTENT.GAMES;
    if (!G.waveform) G.waveform = { title: 'Lire la forme d\'onde' };
    if (!G['filter-sweep']) G['filter-sweep'] = { title: 'Balayage du filtre' };
    if (!G['genre-match']) G['genre-match'] = { title: 'À chacun son genre' };
  }
  const N = {
    root: 'musique-ecouter', genres: 'musique-genres', critique: 'musique-ecoute-critique', house: 'musique-house',
    techno: 'musique-techno', ambient: 'musique-ambient', jungle: 'musique-dnb-jungle', sous: 'musique-techno-sous'
  };
  const NAME = 'Vallée des Échos';

  REG['musique-ecouter'] = {
    id: 'musique-ecouter', planet: 'musique', branch: 'ecouter', name: NAME, nodes: N,
    games: { 'musique-ecouter': 'waveform', 'musique-genres': 'genre-match', 'musique-ecoute-critique': 'filter-sweep', 'musique-house': 'step-sequencer', 'musique-techno': 'tap-tempo', 'musique-ambient': 'filter-sweep', 'musique-dnb-jungle': 'tap-tempo', 'musique-techno-sous': 'step-sequencer' },
    build() {
      const W = 94, H = 68;
      const B = WORLD.builder({ id: 'musique-ecouter', planet: 'musique', branch: 'ecouter', name: NAME, W, H, seed: 5151 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = [];
      const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const C = (node, ent, tags, kinds = ['concept']) => slot(node, kinds, ent, tags);
      const npcSlots = B.npcSlots = [];
      const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const D = UCONTENT.musique.regions.ecouter.districts;
      const zn = id => D[id].name;
      const arcade = (node, x, y, col, kinds = ['jeu'], tags = ['jeu']) => { const a = B.prop('arcade', x, y, [col], { sw: 22, sh: 8 }); B.light(a.x, a.y - 30, 44, col, 0.5, { night: true }); return slot(node, kinds, a, tags); };
      const chalk = (node, x, y, seed, tags = ['tableau', 'quiz']) => slot(node, ['defi', 'concept'], B.prop('chalkboard', x, y, [seed], { sw: 50, sh: 8 }), tags);
      const board = (node, x, y, seed, tags) => slot(node, ['experience', 'ressource'], B.prop('noticeBoard', x, y, [seed], { sw: 40, sh: 8 }), tags || ['affiche', 'annonce']);
      const sandw = (node, x, y, txt, tags) => slot(node, ['ressource'], B.prop('sandwichBoard', x, y, [txt], { sw: 16, sh: 6 }), tags || ['article', 'vidéo', 'podcast']);
      const chest = (node, x, y, col = '#e6c06a') => slot(node, ['objet'], B.prop('chest', x, y, [col], { sw: 22, sh: 8 }), ['objet']);

      /* ================= SOLS ================= */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const n = PX.fbm(x / 7, y / 7, 91, 2);
        const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
        if (edge < 1.5 + n * 3.5) B.set(x, y, M.FOREST);
      }
      /* relief : plateau nord (2), puits de mine (4), colline de l'observatoire (2) */
      const edgeY = [];
      for (let x = 0; x < W; x++) {
        let e = x < 47 ? 18 : x < 52 ? 20 : 22;
        if (!(x >= 38 && x <= 44) && !(x >= 54 && x <= 60) && !(x >= 46 && x <= 52) && !(x >= 65 && x <= 71)) e += Math.round(PX.fbm(x / 4, 3, 17, 2) * 1.6 - 0.5);
        edgeY.push(e); B.heightRect(x, 0, 1, e, 2);
      }
      B.heightRect(70, 0, 24, 10, 4);
      B.heightRect(0, 46, 28, 10, 2);
      // jungle : sol de forêt, mousse et boue
      B.rect(0, 0, 47, 18, M.MOSS);
      for (const [x, y, rx, ry] of [[44, 11, 2.6, 5], [1.5, 11, 2, 3], [13, 1, 4, 1.6], [31, 1, 3, 1.2], [44, 1, 3, 2], [20, 16.5, 3, 1.2], [38, 16.4, 2, 1], [2, 2, 2, 1.5]]) B.blob(x, y, rx, ry, M.FOREST, 0.3);
      B.blob(22, 9, 9, 5.5, M.GRASS, 0.3, [M.MOSS]);
      // fonderie : graviers et goudron
      B.rect(50, 0, 44, 22, M.GRAVEL);
      B.blob(58, 3, 6, 3, M.GRASS, 0.3); B.blob(92, 18, 3, 4, M.GRASS, 0.3);
      B.rect(52, 12, 14, 8, M.ASPHALT);
      B.rect(70, 18, 24, 3, M.ASPHALT); B.rect(84, 15, 10, 3, M.ASPHALT);
      B.rect(70, 0, 24, 10, M.GRAVEL);
      B.blob(80, 5, 6, 3, M.ROCK, 0.3, [M.GRAVEL]); B.blob(92, 1, 3, 2, M.ROCK, 0.3);
      // colline de l'observatoire
      B.rect(0, 46, 28, 10, M.GRASS);
      B.blob(15, 51, 9, 3.4, M.MEADOW, 0.3, [M.GRASS]);
      // eau : ruisseau du plateau, cascade, lac, canal de la rue House, mare du village
      B.path([[49, 0], [48.4, 6], [49.6, 12], [49, 20]], 2.6, M.WATER);
      B.path([[49, 21], [46.5, 24.5], [41, 26.5], [35, 28.5], [29, 30.5]], 2.4, M.WATER);
      B.blob(17, 32, 12.5, 9, M.WATER, 0.22);
      B.blob(14, 41.5, 14, 4, M.WATER, 0.2);
      B.rect(0, 44, 28, 2, M.WATER); B.rect(4, 38, 4, 7, M.WATER);
      B.blob(11.6, 31.6, 2.6, 1.8, M.GRASS, 0.2); // îlot
      B.rect(0, 21, 5, 21, M.GRASS); // aérodrome lointain
      B.path([[68, 3], [68.4, 10], [68, 21]], 2, M.WATER);
      B.path([[68, 22], [68, 46.5]], 2.2, M.WATER);
      B.blob(69.4, 48.6, 3.6, 2.4, M.WATER, 0.2);
      // ponts
      B.rect(41, 25, 3, 3, M.WOOD);     // ruisseau, chemin de la jungle
      B.rect(31, 28, 3, 4, M.WOOD);     // ruisseau, chemin du lac
      B.rect(66, 16, 4, 2, M.WOOD);     // canal de la fonderie
      B.rect(66, 34, 4, 3, M.BRICKP);   // pont de briques
      B.rect(66, 51, 6, 3, M.COBBLE);   // route du plateau, au-dessus de la mare
      /* village et halte */
      B.rect(0, 62, W, 2, M.GRAVEL); B.rect(0, 64, W, 4, M.GRASS);
      B.rect(40, 60, 28, 2, M.PLAZA);
      B.rect(42, 48, 21, 8, M.PLAZA);
      B.path([[52.5, 55], [52.5, 60]], 3, M.PLAZA);
      B.path([[52.5, 48], [51, 42], [48.5, 34]], 3, M.COBBLE);
      B.path([[62, 52.5], [76, 52.5], [94, 52.5]], 3, M.COBBLE);
      B.path([[42, 59.5], [28, 59.5], [14, 59], [0, 59.5]], 2.4, M.DIRT);
      B.path([[15.5, 58], [15.5, 59.5]], 2, M.DIRT);
      /* carrefour */
      B.disc(48.5, 32.5, 4.8, M.PLAZA);
      B.path([[48.5, 32.5], [44, 28.5], [42.5, 24], [42, 20]], 2.4, M.DIRT);
      B.path([[50, 30], [57.5, 29.5], [57.5, 24]], 2.4, M.DIRT);
      B.path([[48.5, 32.5], [38, 33.5], [31, 33.5]], 2.4, M.DIRT);
      B.path([[53, 33.5], [62, 35]], 3, M.COBBLE);
      B.rect(41, 25, 3, 3, M.WOOD); B.rect(31, 28, 3, 4, M.WOOD);
      /* lac : ponton */
      B.rect(20, 33, 11, 2, M.WOOD);
      B.disc(33.5, 27, 2.2, M.SAND); B.disc(31.5, 38, 2.6, M.SAND);
      B.path([[31, 21.5], [6, 21.5]], 1.6, M.SAND);
      /* rue House */
      B.rect(62, 34, 32, 3, M.BRICKP);
      B.rect(66, 34, 4, 3, M.BRICKP);
      B.rect(71, 38, 9, 5, M.DANCE);
      B.rect(70, 37, 22, 1, M.BRICKP);
      B.path([[86, 37], [86, 44]], 2, M.BRICKP);
      /* fonderie et puits */
      B.path([[57.5, 22], [57.5, 19]], 2.4, M.ASPHALT);
      B.path([[78, 12], [78, 10]], 3, M.GRAVEL);
      /* jungle */
      B.path([[42, 18], [41, 13], [34, 11], [26, 12.5], [16, 11], [7, 12.5], [5, 8]], 2.2, M.DIRT);
      B.disc(22, 11.4, 3.4, M.DIRT); B.blob(26, 15.6, 2.4, 1.2, M.MUD, 0.3); B.blob(7, 15.4, 2, 1, M.MUD, 0.3);
      /* observatoire */
      B.path([[15.5, 56], [15.5, 50], [9, 52.5]], 2, M.GRAVEL);
      B.disc(15.5, 51, 2.6, M.GRAVEL);

      /* escaliers */
      B.stairs(41, 18, 3, 2);       // jungle
      B.stairs(56, 22, 3, 2);       // fonderie
      B.stairs(77, 10, 3, 2);       // puits
      B.stairs(14, 56, 3, 2);       // observatoire

      /* ================= DÉCOR ================= */
      // rails, train, halte
      B.decal(ART.rails(W * T), 0, 63 * T - 6, 1);
      B.sprite(24, 64.9, ART.train('#3f6a8a'), { sw: 200, sh: 30, shadow: false });
      B.sprite(0, 66.9, ART.fence(W, 'wood'), { sw: W * 32, sh: 6, sx: W * 16, shadow: false });
      for (let x = 2; x < W - 2; x += 3.4) if (x < 16 || x > 33) B.bush(x, 67.6, { r: rng.int(9, 12), wide: 1.4 });
      const halte = B.building(57, 60.2, { w: 192, wallH: 70, roof: 'tile', roofRamp: 'roofB', wall: 'plaster', wallColor: '#c9b8a0', sign: 'HALTE DES ÉCHOS', signStyle: 'board', signColor: '#2f4f6f', door: 'double', doorW: 26, windows: 3, extras: ['plants', 'lights'], seed: 501, chimney: 1 });
      slot(N.root, ['experience', 'ressource'], halte, ['gare', 'station', 'mines', 'trajet']);
      for (const x of [41, 47, 63, 67]) B.lampAt(x, 61.6);
      B.prop('bench', 44, 61.2, [], { sw: 32, sh: 6 }); B.prop('bench', 64.6, 61.2, [], { sw: 32, sh: 6 });
      const vendH = B.prop('vending', 49.4, 60.4, ['#3fa7a0'], { sw: 22 }); B.light(vendH.x, vendH.y - 20, 50, '#bfe0ff', 0.5, { night: true });
      const postH = B.prop('signpost', 53.8, 59.6, [['VILLAGE', 'CARREFOUR', 'COLLINE']], { sw: 6, sh: 5 });
      C(N.root, postH, ['chemin', 'carte', 'fil']);
      B.animal({ kind: 'pigeon', x: 58, y: 61.4, n: 4, spread: 60 });
      B.animal({ kind: 'cat', x: 43, y: 61.6, col: '#e8a050' });

      // ----- VILLAGE DE L'ÉCOUTE -----
      const kiosk = B.sprite(52.5, 54.6, ART.ecKiosk(), { sw: 112, sh: 22 });
      R.music = { x: kiosk.x, y: kiosk.y - 20, r: 620 };
      slot(N.root, ['concept', 'experience'], kiosk, ['écouter', 'kiosque', 'fauteuil', 'entier', 'casque']);
      B.emitter({ kind: 'note', x: kiosk.x, y: kiosk.y - 60, rate: 0.6, spread: 50 });
      B.light(kiosk.x, kiosk.y - 40, 130, '#ffcf8a', 0.8, { night: true, flicker: 0.05 });
      const med = B.building(41, 47.4, { w: 160, wallH: 84, roof: 'slate', wall: 'brick', sign: 'MÉDIATHÈQUE', signStyle: 'wood', door: 'glass', windows: 3, extras: ['plants', 'banner'], seed: 503, bannerColor: '#2f6f9a' });
      slot(N.root, ['ressource'], med, ['histoire', 'article', 'podcast', 'livre']);
      const station = B.building(55.4, 47.4, { w: 160, wallH: 70, roof: 'tile', wall: 'plaster', wallColor: '#d9b8a0', sign: 'LA STATION', signStyle: 'neon', signColor: '#ff8f3a', shop: true, door: 'glass', awning: '#3f7a55', awningW: 60, extras: ['lights', 'ac', 'posters'], seed: 505 });
      slot(N.root, ['experience'], station, ['station', 'soirée', 'apéro', 'gare des mines']);
      const hour = B.sprite(44.6, 50.4, ART.ecHourglass(), { fps: 1.2, sw: 22, sh: 8 }); C(N.root, hour, ['sablier', 'entier', 'temps']);
      const drum = B.prop('ecBigDrum', 60.4, 50.6, [], { sw: 34, sh: 10 }); C(N.root, drum, ['tambour', 'kick', 'grosse caisse']);
      const sbass = B.prop('ecStoneBass', 43.8, 54.8, [], { sw: 24, sh: 8 }); C(N.root, sbass, ['contrebasse', 'basse', 'pierre']);
      const carpet = B.sprite(58.4, 53.9, ART.ecCarpet(), { fps: 2.5, solid: false, shadow: false }); C(N.root, carpet, ['tapis', 'nappe', 'nappes']);
      const lect = B.prop('ecLectern', 47.2, 52.2, [], { sw: 18, sh: 6 }); C(N.root, lect, ['carnet', 'pupitre', 'noter']);
      for (const [x, s] of [[48.8, 0], [56.2, 1]]) { const sp = B.sprite(x, 54.8, ART.speaker(1), { fps: 2, sw: 26, sh: 8 }); if (!s) C(N.root, sp, ['enceintes', 'casque ou enceintes', 'paire']); B.emitter({ kind: 'note', x: sp.x, y: sp.y - 40, rate: 0.4 }); }
      const yarn = B.prop('ecYarn', 61.2, 54.8, [], { sw: 22, sh: 6 }); C(N.root, yarn, ['pelote', 'fil', 'découvertes']);
      arcade(N.root, 62.4, 49.2, '#ff8fb0');
      chalk(N.root, 41.8, 57.8, 2);
      const morrisV = B.prop('morris', 64.2, 55.2, [21], { sw: 24, sh: 10 }); slot(N.root, ['experience', 'ressource'], morrisV, ['festival', 'présences', 'concert', 'affiche']);
      sandw(N.root, 49.6, 57.6, 'LIRE');
      chest(N.root, 37.4, 58.2);
      // porte capitonnée (secret) au fond d'un jardin
      const pad = B.prop('ecPaddedDoor', 33.6, 57.4, [], { sw: 28, sh: 8 }); slot(N.root, ['secret'], pad, ['porte', 'capitonnée', 'silence']);
      for (const [x, y] of [[42, 48.2], [62.6, 48.2], [42, 55.6], [62.8, 55.6], [50.6, 47.6], [55.8, 59.2]]) B.lampAt(x, y);
      B.string(42 * T, 48 * T - 50, 52 * T, 52 * T - 60, { sag: 16 });
      B.string(62.6 * T, 48 * T - 50, 52.8 * T, 52 * T - 60, { sag: 16 });
      B.prop('bench', 46, 57.8, [], { sw: 32, sh: 6 }); B.prop('bench', 53.6, 57.2, [], { sw: 32, sh: 6 });
      B.prop('cafeTable', 59.4, 48.8, ['#3f7a55'], { sw: 24, sh: 8 }); B.prop('cafeTable', 56.2, 48.9, ['#ff8f3a'], { sw: 24, sh: 8 });
      B.prop('bike', 39.6, 48.6, ['#4f7fe0'], { sw: 26, sh: 6 });
      // marché du dimanche sur la place
      B.sprite(45.6, 54.8, ART.stall('#c0405a'), { sw: 52, sh: 12 }); B.sprite(59.6, 52.2, ART.stall('#2f6f9a'), { sw: 52, sh: 12 });
      B.decal(ART.flowerBed('#ff8fb0', 30), 47.6 * T, 49.2 * T, 1); B.decal(ART.flowerBed('#ffd75e', 30), 55.4 * T, 49.2 * T, 1);
      B.npc({ id: 'vm1', x: 45.6, y: 55.5, role: 'stand', dir: 'up', seed: 616 }); B.npc({ id: 'vm2', x: 59.6, y: 52.9, role: 'browse', dir: 'up', seed: 617 });
      for (const [x, y, s] of [[42.4, 52.8, 2], [62.4, 52.8, 5], [49.6, 48.6, 7], [55.4, 48.6, 4]]) B.prop('pot', x, y, [s], { sw: 12, sh: 6 });
      npcSlot(N.root, 45.2, 48.6, 'stand', { dir: 'down' });
      npcSlot(N.root, 57.8, 52.4, 'stand', { dir: 'left' });
      npcSlot(N.root, 50.4, 58.6, 'wander', { area: [41, 56, 14, 3] });
      // auditeurs dans le kiosque, promeneurs
      B.npc({ id: 'vs1', x: 50.1, y: 53.4, role: 'sit', seed: 601 }); B.npc({ id: 'vs2', x: 54.6, y: 53.4, role: 'sit', seed: 602 });
      B.npc({ id: 'vs3', x: 46.2, y: 57.9, role: 'sit', seed: 603 }); B.npc({ id: 'vs4', x: 59.4, y: 49.2, role: 'sit', seed: 604 });
      for (let k = 0; k < 4; k++) B.npc({ id: 'vw' + k, x: 44 + k * 4, y: 50, role: 'wander', area: [42, 49, 20, 6], seed: 610 + k, bubble: k === 1 ? 'note' : null });
      B.npc({ id: 'vq', x: 47.8, y: 61.6, role: 'stand', dir: 'down', seed: 615 });
      B.animal({ kind: 'pigeon', x: 52, y: 50.5, n: 5, spread: 70 });
      // maisons du village
      B.house(30.6, 51.4, { seed: 21, w: 128 }); B.house(36, 51.4, { seed: 22, w: 96 });
      B.house(65.2, 60.4, { seed: 23, w: 96, garden: false });
      B.house(29.8, 58.2, { seed: 24, w: 96, garden: false, b: { wallH: 56, sign: 'LUTHIER', signStyle: 'wood', shop: true, door: 'glass', awning: '#c0405a' } });
      B.sprite(39.8, 56.2, ART.laundry(3), { sw: 4, sh: 4, shadow: false });
      B.decal(ART.vegPatch(96, 48, 5), 36.2 * T, 54.2 * T, 1);
      B.prop('mailbox', 41, 52.4, ['#e25a5a'], { sw: 6, sh: 4 });
      B.decal(ART.puddle(3), 49 * T, 59 * T, 0.8); B.decal(ART.manhole(), 53.6 * T, 52.4 * T, 1);
      B.poles([[38.6, 47.8], [38.6, 58.4]]); B.poles([[64.4, 47.8], [64.4, 58.6], [73.6, 58.6]]);
      // mare et canards
      B.animal({ kind: 'duck', x: 69.4, y: 48.6, n: 3, spread: 40 });
      B.bush(65.4, 50.6, { r: 10, flowers: { p: 0.3, cols: [PX.hex('#ff8fb0')] } }); B.bush(72.6, 50.2, { r: 10 });

      // ----- ROUTE DU PLATEAU (est) -----
      B.house(77, 51, { seed: 31, w: 128 }); B.house(83, 51, { seed: 32, w: 96 }); B.house(88, 50.8, { seed: 33, w: 96, garden: false });
      B.decal(ART.vegPatch(128, 64, 7), 77 * T, 55.4 * T, 1); B.decal(ART.vegPatch(96, 64, 9), 82.6 * T, 55.4 * T, 1);
      B.sprite(76.6, 58.4, ART.fence(6, 'wood'), { sw: 6 * 32, sh: 6, sx: 6 * 16, shadow: false });
      const busR = B.prop('busStop', 72.6, 51.4, [], { sw: 66, sh: 8 }); slot(N.root, ['experience', 'concept'], busR, ['trajet', 'sortir', 'soirée']); B.light(busR.x + 10, busR.y - 30, 50, '#ffe7a8', 0.6, { night: true });
      B.prop('car', 87.6, 55.4, ['#e25a5a', 5], { sw: 56, sh: 12 });
      B.sprite(91.2, 50.6, ART.signpost(['PLATINES →']), { sw: 6, sh: 5 });
      B.poles([[75, 54.6], [84, 54.6], [92.6, 54.6]]);
      B.npc({ id: 'rw1', x: 80, y: 53, role: 'wander', area: [74, 52, 18, 2], seed: 620 });
      B.npc({ id: 'rs1', x: 72.6, y: 51.8, role: 'stand', dir: 'down', seed: 621 });
      B.animal({ kind: 'cat', x: 84.4, y: 57, col: '#2c2c3a' });
      for (let k = 0; k < 3; k++) B.sprite(79 + k * 4, 61, ART.rock(40 + k, 7), { sw: 12, sh: 5, shadow: false });

      // ----- CARREFOUR DES FAMILLES -----
      const gp = B.sprite(48.5, 33.4, ART.ecGenrePost(), { sw: 14, sh: 8 });
      slot(N.genres, ['concept', 'objet'], gp, ['familles', 'sept', 'poteau', 'genres']);
      const cross = B.prop('signpost', 53.2, 30.6, [['HOUSE', 'TECHNO']], { sw: 6, sh: 5 }); C(N.genres, cross, ['panneaux croisés', 'house ou techno']);
      const speedo = B.sprite(44.2, 30.6, ART.ecSpeedometer(), { fps: 2.1, sw: 14, sh: 6 }); C(N.genres, speedo, ['compteur', 'vitesse', 'tempos']);
      const kick = B.prop('ecKickPedal', 53.8, 36.2, [], { sw: 26, sh: 8 }); C(N.genres, kick, ['pédale', 'batterie', 'bpm']);
      const boomG = B.prop('boombox', 42.8, 36.2, [], { sw: 24, sh: 6 }); C(N.genres, boomG, ['boombox', 'épaule', 'breakbeat', 'electro']);
      const echo = B.sprite(57.4, 38.6, ART.ecTapeEcho(), { fps: 3, sw: 34, sh: 8 }); C(N.genres, echo, ['chambre d', 'écho', 'bande', 'dub', 'trance']);
      const gtree = B.prop('uxEasel', 39.6, 38.6, ['tree', { w: 30, h: 24, seed: 3 }], { sw: 28, sh: 6 }); C(N.genres, gtree, ['arbre généalogique', 'histoire', 'situer']);
      const graf = B.prop('ecGraffitiWall', 37.2, 42.4, [2], { sw: 72, sh: 8 }); slot(N.genres, ['secret'], graf, ['graffiti', 'mur', 'kraftwerk', 'bronx']);
      const shopTI = B.building(52.6, 27.6, { w: 128, wallH: 70, roof: 'tile', roofRamp: 'roofS', wall: 'brick', sign: 'IMPORT', signStyle: 'neon', signColor: '#52f2ff', shop: true, door: 'glass', awning: '#2c2c3a', awningW: 50, extras: ['posters'], seed: 511 });
      slot(N.genres, ['experience'], shopTI, ['techno import', 'vinyl', 'boutique', 'soirée']);
      const antG = B.sprite(35.6, 25.8, ART.antenna(), { sw: 30, sh: 10 }); B.light(antG.x, antG.y - 127, 30, '#ff4a4a', 0.9, { flicker: 0.5 });
      slot(N.genres, ['experience', 'ressource'], antG, ['radio', 'campus', 'écouter']);
      arcade(N.genres, 60.6, 31.2, '#a66bff');
      chalk(N.genres, 38.8, 30.6, 5);
      board(N.genres, 45.2, 41.2, 13, ['article', 'sous-genres', 'histoire']);
      sandw(N.genres, 60.8, 41.8, 'GENRE');
      const rackG = B.prop('vinylRack', 56.8, 41.6, [91, 44], { sw: 42, sh: 8 }); slot(N.genres, ['ressource', 'concept'], rackG, ['disque', 'article', 'genres']);
      chest(N.genres, 34.6, 36.6, '#7cc46a');
      for (const [x, y] of [[44, 28.4], [53, 28.6], [44, 36.8], [53, 37], [40.4, 33.8], [60.2, 35.6]]) B.lampAt(x, y);
      B.string(44 * T, 28.4 * T - 40, 53 * T, 37 * T - 40, { sag: 24 });
      B.string(53 * T, 28.6 * T - 40, 44 * T, 36.8 * T - 40, { sag: 24 });
      B.prop('bench', 46.6, 38.8, [], { sw: 32, sh: 6 }); B.prop('bench', 50.8, 26.6, [], { sw: 32, sh: 6 });
      B.prop('picnic', 38.6, 24.2, [], { sw: 40, sh: 10 });
      npcSlot(N.genres, 46.2, 30.6, 'stand', { dir: 'right' });
      npcSlot(N.genres, 55.6, 41.4, 'browse', { dir: 'up' });
      npcSlot(N.genres, 50.4, 35.6, 'wander', { area: [42, 30, 14, 8] });
      B.npc({ id: 'gb', x: 42.8, y: 37.2, role: 'dancer', seed: 640, bubble: 'note' });
      B.npc({ id: 'gs1', x: 46.6, y: 39.1, role: 'sit', seed: 641 }); B.npc({ id: 'gs2', x: 38.6, y: 24.6, role: 'sit', seed: 642 });
      for (let k = 0; k < 3; k++) B.npc({ id: 'gw' + k, x: 46 + k * 2, y: 34, role: 'wander', area: [36, 29, 24, 12], seed: 645 + k });
      B.animal({ kind: 'pigeon', x: 49, y: 35, n: 4, spread: 50 });
      B.poles([[61.2, 38.4], [61.2, 28.6]]);

      // ----- LAC AMBIENT -----
      const fog = B.prop('ecFoghorn', 21.4, 34.6, [], { sw: 26, sh: 8 }); C(N.ambient, fog, ['corne', 'brume', 'drone']);
      const dep = B.sprite(33.6, 31.2, ART.uxEasel('departures', { w: 48, h: 26, legs: 'post', frame: '#3a3a44', seed: 4 }), { sw: 46, sh: 6 }); C(N.ambient, dep, ['panneau de départs', 'airports', 'aéroport']);
      const peb = B.prop('ecPebbles', 31, 38.8, [], { sw: 18, sh: 6 }); C(N.ambient, peb, ['galets', 'texture']);
      for (const x of [31.8, 35.2]) B.tree(x, 41.6, { kind: 'leafB', r: 34, trunkH: 22 });
      const ham = B.prop('ecHammock', 33.5, 42.4, [], { sw: 70, sh: 6, shadowW: 30 }); C(N.ambient, ham, ['hamac', 'saules', 'sans attendre']);
      const piano = B.prop('ecSheetPiano', 34.2, 23.8, [], { sw: 40, sh: 8 }); C(N.ambient, piano, ['piano', 'draps', 'ameublement']);
      const cush = B.prop('ecCushions', 33.8, 27.4, [], { sw: 30, sh: 6 }); C(N.ambient, cush, ['poufs', 'coussins', 'chill-out']);
      const gramo = B.prop('ecGramophone', 9, 21.8, [], { sw: 22, sh: 8 }); slot(N.ambient, ['secret'], gramo, ['tourne-disque', 'vieux', 'trop bas']);
      const chime = B.sprite(26.8, 34.6, ART.ecWindChime(), { fps: 1.5, sw: 8, sh: 5 }); slot(N.ambient, ['objet', 'concept'], chime, ['carillon', 'vent']);
      const tower = B.prop('ecControlTower', 3.6, 27.6, [], { sw: 32, sh: 10 }); C(N.ambient, tower, ['aéroport', 'airports', 'music for airports']);
      B.light(tower.x, tower.y - 108, 30, '#ff4a4a', 0.9, { flicker: 0.5 }); B.light(tower.x, tower.y - 90, 60, '#9fd8ff', 0.6, { night: true });
      B.sprite(2.2, 37.4, ART.ecPlane(), { sw: 70, sh: 8 });
      arcade(N.ambient, 35.4, 36.6, '#3fa7a0');
      chalk(N.ambient, 30.2, 24.6, 4);
      board(N.ambient, 35.6, 44.4, 9, ['acousmonium', 'écoute immersive', 'présences', 'album']);
      sandw(N.ambient, 33, 45.2, 'ÉCOUTE', ['airports', 'album', 'vidéo']);
      const jukeA = B.prop('jukebox', 28.2, 22, [], { sw: 26, sh: 8 }); slot(N.ambient, ['ressource'], jukeA, ['airports', 'album', 'eno']); B.light(jukeA.x, jukeA.y - 24, 40, '#ffd84f', 0.5, { night: true });
      B.prop('bench', 29.6, 36, [], { sw: 32, sh: 6 });
      B.prop('lamp', 29.8, 33.2, [], { sw: 6, sh: 5 }); B.light(29.8 * T, 33.2 * T - 40, 90, '#ffd9a0', 1.2, { night: true });
      B.lampAt(33.2, 32.8); B.lampAt(32.2, 21.8); B.lampAt(19.2, 21.8);
      npcSlot(N.ambient, 32.4, 28.2, 'sit', {});
      npcSlot(N.ambient, 20.8, 33.6, 'stand', { dir: 'left' });
      B.npc({ id: 'am1', x: 33.5, y: 42.2, role: 'sit', seed: 660 });
      B.npc({ id: 'am2', x: 25, y: 21.6, role: 'wander', area: [8, 21, 24, 1], seed: 661 });
      B.npc({ id: 'am3', x: 29.9, y: 36.3, role: 'sit', seed: 662 });
      B.animal({ kind: 'duck', x: 15, y: 30, n: 4, spread: 90 }); B.animal({ kind: 'duck', x: 12, y: 40, n: 2, spread: 40 });
      B.tree(11.6, 32.2, { kind: 'leafB', r: 30, trunkH: 20 });
      for (const [x, y, sd] of [[18, 27, 1], [8, 36, 2], [22, 40, 3], [14, 26, 4], [25, 37, 5], [6, 29, 6]]) B.decal(ART.ecLily(sd), x * T, y * T, 1);
      B.sprite(19.6, 38.6, ART.ecBoat(), { fps: 1.5, solid: false, shadow: false });
      B.decal(ART.ecRunway(18 * T), 0.4 * T, 23 * T, 1);
      // brume du matin sur le lac
      for (const [x, y] of [[10, 28], [17, 33], [24, 29], [12, 38], [20, 40], [7, 33]]) B.emitter({ kind: 'smoke', x: x * T, y: y * T, rate: 0.35 });
      for (const [x, y] of [[29.6, 30], [29.2, 40], [6.4, 37], [6.2, 26]]) for (let k = 0; k < 3; k++) { const tf = ART.tuft(70 + k, true); B.ent({ type: 'sprite', x: (x + k * 0.4) * T, y: (y + (k & 1) * 0.5) * T, frames: tf.frames, fps: 0.8, ax: 5, ay: tf.h - 1, z: -6 }); }

      // ----- JUNGLE DES BREAKS -----
      const stree = B.sprite(22, 9.6, ART.ecSpeakerTree(), { sw: 40, sh: 14 });
      slot(N.jungle, ['concept', 'experience'], stree, ['arbre', 'enceinte', 'lianes', 'jungle']);
      B.emitter({ kind: 'note', x: stree.x, y: stree.y - 40, rate: 1.1, spread: 30 });
      R.music2 = { x: stree.x, y: stree.y };
      const vdr = B.prop('ecVineDrums', 14.2, 12.8, [], { sw: 44, sh: 10 }); C(N.jungle, vdr, ['batterie', 'lianes', 'amen']);
      const monk = B.sprite(29.6, 8.6, ART.ecMonkey(), { fps: 2.8, sw: 22, sh: 6 }); C(N.jungle, monk, ['singe', 'métronome', '170']);
      const two = B.prop('signpost', 36.2, 13.6, [['JUNGLE', 'DNB']], { sw: 6, sh: 5 }); C(N.jungle, two, ['deux flèches', 'jungle ou drum']);
      const hutR = B.building(3, 7.2, { w: 112, wallH: 56, roofD: 30, roof: 'metal', wall: 'wood', sign: 'RADIO', signStyle: 'neon', signColor: '#7cc46a', door: 'single', windows: 1, antenna: 1, extras: ['wires', 'posters'], seed: 521 });
      C(N.jungle, hutR, ['antenne', 'toit', 'pirate', 'radios']);
      B.light(3 * T + 20, 7.2 * T - 110, 30, '#ff4a4a', 0.9, { flicker: 0.5 });
      const vib = B.sprite(28.6, 14.4, ART.ecVibroRock(), { fps: 6, sw: 30, sh: 8 }); C(N.jungle, vib, ['rocher', 'vibre', 'reese']);
      const sub = B.prop('ecMossySub', 9.4, 16.2, [], { sw: 32, sh: 8 }); C(N.jungle, sub, ['caisson', 'moussu', 'sub']);
      B.emitter({ kind: 'note', x: sub.x, y: sub.y - 30, rate: 0.5 });
      const troph = B.prop('uxPedestal', 34, 4.8, ['trophy', '#d8a640', { plinth: 'stump' }], { sw: 18, sh: 6 }); C(N.jungle, troph, ['trophée', 'souche', 'dates']);
      const piggy = B.prop('uxPedestal', 5.2, 14, ['piggy', '#8a5a32', { plinth: 'stump' }], { sw: 18, sh: 6 }); slot(N.jungle, ['secret'], piggy, ['tirelire', 'bois', 'rien rapporté']);
      const stallJ = B.sprite(17.4, 6.6, ART.stall('#2f6a49'), { sw: 52, sh: 12 }); slot(N.jungle, ['experience', 'ressource'], stallJ, ['rinse', 'direct', 'radio']);
      arcade(N.jungle, 25.6, 13.4, '#7cc46a');
      chalk(N.jungle, 38.6, 8.4, 6);
      board(N.jungle, 31.6, 16.2, 17, ['amen', 'article', 'flyers', 'histoire']);
      sandw(N.jungle, 11, 9.2, 'AMEN', ['amen', 'analysis', 'vidéo']);
      slot(N.jungle, ['ressource'], B.sprite(27.4, 4, ART.posterWall(17, 64), { sw: 64, sh: 8 }), ['amen', 'explained', 'article']);
      chest(N.jungle, 40.6, 3.6, '#7cc46a');
      chest(N.jungle, 2.4, 16.2, '#c0405a');
      const fireJ = B.sprite(22.6, 13.6, { frames: ART.campfire().map(o => o.cv), glows: ART.campfire().map(o => o.glow), w: 24, h: 26, ax: 12, ay: 24 }, { fps: 8, sw: 18, sh: 8 });
      B.light(fireJ.x, fireJ.y - 10, 110, '#ff9a4a', 0.85, { flicker: 0.12 }); B.emitter({ kind: 'fire', x: fireJ.x, y: fireJ.y - 12, rate: 4 });
      for (const [k, col] of [[0, '#7cc46a'], [1, '#ff4fa0'], [2, '#ffd84f']]) B.light(22 * T, 11 * T, 60, col, 1.1, { night: true, move: t => ({ x: 22 * T + Math.sin(t * 1.4 + k * 2.1) * 90, y: 11 * T + Math.cos(t * 1.1 + k * 1.3) * 34 }) });
      B.string(14 * T, 8 * T, 22 * T, 5 * T, { sag: 14 }); B.string(22 * T, 5 * T, 30 * T, 7 * T, { sag: 14 });
      npcSlot(N.jungle, 20.4, 12.4, 'stand', { dir: 'right' });
      npcSlot(N.jungle, 12.6, 9.6, 'stand', { dir: 'down' });
      for (let k = 0; k < 4; k++) B.npc({ id: 'jd' + k, x: 18.6 + k * 1.6, y: 11.6 + (k & 1) * 0.8, role: 'dancer', phase: k * 3, seed: 670 + k, bubble: k === 2 ? 'note' : null });
      B.npc({ id: 'jf1', x: 21.2, y: 14.2, role: 'sit', seed: 675 }); B.npc({ id: 'jf2', x: 24, y: 14.4, role: 'sit', seed: 676 });

      // ----- FONDERIE TECHNO -----
      const fond = B.building(51.6, 10, { w: 192, wallH: 84, roof: 'metal', wall: 'concrete', wallColor: '#7a7f8a', sign: 'FONDERIE', signStyle: 'neon', signColor: '#ff4a4a', door: 'shutter', doorW: 30, windows: 3, chimney: 1, extras: ['vents', 'pipes'], seed: 531 });
      C(N.techno, fond, ['usine', 'machines', 'fonderie', 'répétition']);
      B.emitter({ kind: 'smoke', x: 51.6 * T + 4 + 192 * 0.72 + 5, y: 10 * T - 150, rate: 1.4 });
      const usine = B.building(59.2, 10, { w: 192, wallH: 70, roof: 'metal', roofRamp: 'rust', wall: 'brick', sign: 'USINE 909', signStyle: 'board', signColor: '#3a3448', door: 'shutter', doorW: 34, windows: 4, chimney: 1, extras: ['graffiti', 'ac'], seed: 533 });
      slot(N.techno, ['experience'], usine, ['tech noire', 'soirées', 'replicant']);
      B.emitter({ kind: 'smoke', x: 59.2 * T + 4 + 192 * 0.72 + 5, y: 10 * T - 136, rate: 1.2 });
      const asm = B.sprite(60.4, 17.4, ART.ecAssembly(), { fps: 4.33, sw: 168, sh: 14 });
      C(N.techno, asm, ['chaîne', 'assemblage', 'rythme']);
      B.emitter({ kind: 'note', x: asm.x, y: asm.y - 70, rate: 0.6, spread: 60 });
      const pist = B.sprite(53.2, 15.4, ART.ecPiston(), { fps: 4.33, sw: 24, sh: 8 }); C(N.techno, pist, ['piston', 'bat la mesure', 'rythme techno']);
      B.sprite(55.4, 15.4, ART.ecPiston(), { fps: 4.33, sw: 24, sh: 8 });
      const robot = B.sprite(81.4, 16.4, ART.ecRobotArm(), { fps: 2.2, sw: 30, sh: 8 }); C(N.techno, robot, ['robot', 'machines', 'son des machines']);
      const manne = B.prop('ecMannequins', 75.4, 20.4, [], { sw: 66, sh: 8 }); C(N.techno, manne, ['mannequins', 'kraftwerk', 'quatre']);
      const wallC = B.prop('ecWallChunk', 90.4, 20.2, [], { sw: 34, sh: 8 }); C(N.techno, wallC, ['mur', 'berlin', 'detroit-berlin']);
      const radio = B.prop('ecTubeRadio', 64.8, 12.2, [], { sw: 26, sh: 6 }); C(N.techno, radio, ['radio', 'lampes', 'mojo']);
      const photo = B.prop('uxEasel', 86.2, 20.2, ['photo', { w: 30, h: 20, seed: 5 }], { sw: 28, sh: 6 }); C(N.techno, photo, ['photo de classe', 'belleville', 'three']);
      const gear = B.prop('uxPedestal', 71, 14.2, ['gear', '#8a8f9a'], { sw: 18, sh: 6 }); slot(N.techno, ['objet', 'concept'], gear, ['rouage', 'fonderie']);
      const book = B.prop('uxPedestal', 92, 14.6, ['book', '#3a3448', { plinth: 'wood' }], { sw: 18, sh: 6 }); slot(N.techno, ['secret'], book, ['livre', 'corné', 'mot']);
      const halle = B.building(83.6, 14.6, { w: 160, wallH: 56, roofD: 30, roof: 'metal', wall: 'concrete', wallColor: '#6a6f7a', sign: 'HALLE B', signStyle: 'neon', signColor: '#52f2ff', door: 'shutter', doorW: 30, windows: 2, extras: ['vents', 'pipes'], seed: 535, antenna: 1 });
      slot(N.techno, ['experience', 'ressource'], halle, ['peacock', 'festival', 'cultures']);
      arcade(N.techno, 53.6, 20.6, '#ff4a4a');
      chalk(N.techno, 64.4, 20.8, 3);
      board(N.techno, 73.6, 14.6, 23, ['article', 'atkins', 'records']);
      sandw(N.techno, 71, 20.8, 'UR', ['vidéo', 'detroit', 'underground']);
      slot(N.techno, ['ressource', 'experience'], B.sprite(84.4, 17.8, ART.posterWall(13, 64), { sw: 64, sh: 8 }), ['detroit', 'vidéo', 'soirées']);
      for (const [x, y] of [[52, 11], [58.8, 11], [70.6, 12.6], [52.4, 20.8], [62.4, 20.8], [75.6, 12.6], [86.4, 12.6], [92.4, 17]]) B.lampAt(x, y);
      for (const [x, y] of [[57.5, 11.4], [69.6, 18]]) B.prop('barrel', x, y, [], { sw: 14, sh: 6 });
      B.prop('flightCase', 64.2, 14.6, [3], { sw: 26, sh: 8 }); B.prop('cableReel', 79, 20.6, [], { sw: 14, sh: 6 });
      B.sprite(91.2, 12.8, ART.van('#5a6a8a'), { sw: 70, sh: 14 });
      B.prop('ecContainer', 62, 13, ['#b0503a', 1], { sw: 66, sh: 14 });
      B.prop('ecForklift', 56.6, 13.4, [], { sw: 30, sh: 8 });
      B.prop('ecPallet', 65, 17.8, [2], { sw: 30, sh: 8 });
      B.prop('ecContainer', 73.4, 17.4, ['#3a6a8a', 2], { sw: 66, sh: 14 });
      B.prop('ecContainer', 92, 17, ['#5a8a4a', 3], { sw: 66, sh: 14 });
      B.prop('ecPallet', 88.4, 17.6, [5], { sw: 30, sh: 8 }); B.prop('ecPallet', 79.4, 14.6, [7], { sw: 30, sh: 8 });
      B.sprite(71.8, 21.2, ART.waterTower(), { sw: 50, sh: 14 });
      B.prop('barrel', 70.6, 16.6, [], { sw: 14, sh: 6 }); B.prop('barrel', 77, 20.8, [], { sw: 14, sh: 6 });
      B.poles([[52.6, 21], [61, 21.2], [72, 21.2], [82.6, 21.2], [93, 21]]);
      B.light(asm.x, asm.y - 30, 140, '#ff6a4a', 0.5, { night: true, flicker: 0.2 });
      for (const [k, col] of [[0, '#ff4a4a'], [1, '#52f2ff']]) B.light(60.4 * T, 18 * T, 50, col, 1.0, { night: true, move: t => ({ x: 60.4 * T + Math.sin(t * 2.2 + k * 3) * 80, y: 18.2 * T + Math.cos(t * 1.7 + k) * 10 }) });
      npcSlot(N.techno, 58.4, 19.6, 'stand', { dir: 'up' });
      npcSlot(N.techno, 78.8, 17.4, 'stand', { dir: 'left' });
      for (let k = 0; k < 3; k++) B.npc({ id: 'tw' + k, x: 60 + k * 3, y: 20, role: 'wander', area: [52, 19, 40, 2], seed: 680 + k });
      B.npc({ id: 'tdj', x: 62, y: 19.6, role: 'dancer', seed: 684, bubble: 'note' });
      B.npc({ id: 'tst', x: 88.6, y: 17.8, role: 'stand', dir: 'down', seed: 685 });

      // ----- SOUTERRAINS TECHNO (puits) -----
      const lift = B.sprite(88.6, 8.6, ART.ecMineLift(), { fps: 1.2, sw: 84, sh: 18 });
      C(N.sous, lift, ['ascenseur', 'mine', 'souterrains', 'galeries']);
      const tun = B.prop('ecTunnel', 73.6, 5.6, [], { sw: 58, sh: 12 }); C(N.sous, tun, ['galerie', 'embrumée', 'dub techno']);
      B.emitter({ kind: 'smoke', x: tun.x - 6, y: tun.y - 18, rate: 1.6 }); B.emitter({ kind: 'smoke', x: tun.x + 8, y: tun.y - 24, rate: 1 });
      const bare = B.prop('ecBareRoom', 81.4, 4.2, [], { sw: 52, sh: 10 }); C(N.sous, bare, ['pièce', 'vide', 'minimale']);
      const jack = B.sprite(77.2, 7.6, ART.ecJackhammer(), { fps: 10, sw: 14, sh: 6 }); C(N.sous, jack, ['marteau-piqueur', 'hard', 'groove']);
      const pipes = B.prop('ecRustyPipes', 92, 3.8, [], { sw: 52, sh: 8 }); C(N.sous, pipes, ['tuyaux', 'rouillés', 'industrielle']);
      B.emitter({ kind: 'smoke', x: 92 * T + 10, y: 3.8 * T - 50, rate: 0.8 });
      const jars = B.prop('ecSoundJars', 85.2, 3.6, [], { sw: 36, sh: 8 }); C(N.sous, jars, ['bocaux', 'timbres', 'comparer']);
      const box3 = B.prop('uxPedestal', 80.6, 8.6, ['box303', '#c8c8d0', { plinth: 'metal' }], { sw: 18, sh: 6 }); C(N.sous, box3, ['boîtier', 'argenté', 'acid']);
      const hook = B.prop('ecCoatHook', 76.6, 3.2, [], { sw: 12, sh: 5 }); slot(N.sous, ['secret'], hook, ['brassard', 'noir', 'résistance']);
      arcade(N.sous, 72.4, 8.8, '#ff4a4a');
      chalk(N.sous, 84.6, 8.8, 7);
      board(N.sous, 89.4, 1.6, 27, ['sous-genres', 'festival', 'programmation']);
      sandw(N.sous, 92.8, 8.8, 'ACID', ['article', 'subgenres']);
      slot(N.sous, ['ressource'], B.prop('crate', 79.2, 6.4, [88], { sw: 22, sh: 6 }), ['subgenres', 'techno', 'disque']);
      chest(N.sous, 70.8, 2.4, '#8a8f9a');
      for (const [x, y] of [[71, 8.8], [79.6, 5.6], [86.6, 8.6], [93, 6.4]]) { B.prop('lamp', x, y, ['classic'], { sw: 6, sh: 5 }); B.light(x * T, y * T - 40, 80, '#ff5a4a', 1.1, { night: true, flicker: 0.15 }); }
      B.light(lift.x, lift.y - 60, 160, '#ff3a3a', 0.45, { flicker: 0.25 });
      npcSlot(N.sous, 74.2, 8.4, 'stand', { dir: 'right' });
      npcSlot(N.sous, 83.4, 6.6, 'stand', { dir: 'down' });
      B.npc({ id: 'sd1', x: 82.6, y: 7.4, role: 'dancer', seed: 690 }); B.npc({ id: 'sd2', x: 84.4, y: 7.8, role: 'dancer', seed: 691, phase: 2 });

      // ----- OBSERVATOIRE DU SON (colline) -----
      const obs = B.prop('ecObservatory', 7.4, 52.4, [], { sw: 80, sh: 26 });
      C(N.critique, obs, ['observatoire', 'couches', 'démonter', 'écoute analytique']);
      B.light(obs.x, obs.y - 30, 100, '#ffcf8a', 0.6, { night: true });
      const spectro = B.prop('ecSpectroscope', 21.4, 50.8, [], { sw: 30, sh: 10 }); C(N.critique, spectro, ['spectroscope', 'graves, médiums', 'spectre']);
      const mapT = B.prop('uxTable', 12.6, 54.2, ['map', '#6a4a32'], { sw: 28, sh: 8 }); C(N.critique, mapT, ['carte', 'dépliée', 'sections']);
      const net = B.prop('ecBassNet', 25.6, 54.4, [], { sw: 44, sh: 6 }); C(N.critique, net, ['filet', 'basses', 'isoler']);
      const sw = B.prop('ecSwatches', 2.8, 55, [], { sw: 30, sh: 6 }); C(N.critique, sw, ['échantillons', 'tissu', 'grain']);
      const comp = B.prop('uxPedestal', 18.4, 47.8, ['compass', '#d8a640'], { sw: 18, sh: 6 }); C(N.critique, comp, ['boussole', 'stéréo', 'spatialisation']);
      const mille = B.prop('ecMillefeuille', 12.6, 48.6, [], { sw: 28, sh: 6 }); C(N.critique, mille, ['mille-feuille', 'couches', 'compter']);
      const shelf = B.prop('ecThreeShelf', 25.4, 48.8, [], { sw: 30, sh: 8 }); C(N.critique, shelf, ['étagère', 'trois niveaux', 'graves']);
      const glass = B.prop('uxPedestal', 2.8, 49.4, ['glass', '#d8a640', { plinth: 'wood' }], { sw: 18, sh: 6 }); slot(N.critique, ['secret'], glass, ['verre', 'cocktail']);
      const arm = B.prop('uxArmchair', 17.6, 54.6, ['#7a2a4a'], { sw: 20, sh: 8 }); slot(N.critique, ['objet', 'concept'], arm, ['fauteuil']);
      arcade(N.critique, 22.4, 47.6, '#52f2ff');
      chalk(N.critique, 8.6, 55, 4);
      board(N.critique, 4.6, 47.6, 19, ['écoute collective', 'discussion', 'station']);
      sandw(N.critique, 19.6, 55.2, 'COURS', ['learning', 'cours', 'beats']);
      slot(N.critique, ['ressource'], B.prop('uxEasel', 10.6, 47.8, ['chart', { w: 26, h: 18, legs: 'stand', seed: 7 }], { sw: 14, sh: 6 }), ['cours', 'playground', 'beats']);
      for (const [x, y] of [[10.4, 50.6], [20.4, 53], [14, 47], [26.6, 51.6]]) B.lampAt(x, y);
      B.prop('telescope', 15.4, 47.2, [], { sw: 14, sh: 6 }); B.prop('bench', 5.6, 53.2, [], { sw: 32, sh: 6 });
      B.gates.push({ req: N.root, opens: N.critique, x: 15.5, y: 55.7, kind: 'h', len: 104, label: zn(N.critique) });
      npcSlot(N.critique, 15, 52.4, 'stand', { dir: 'down' });
      npcSlot(N.critique, 23.2, 52.6, 'stand', { dir: 'left' });
      B.npc({ id: 'os1', x: 5.6, y: 53.5, role: 'sit', seed: 700 });
      B.npc({ id: 'ow1', x: 12, y: 51, role: 'wander', area: [10, 49, 14, 5], seed: 701 });
      // rochers et buissons au bord du lac (rebord de la colline)
      for (let x = 0.6; x < 27.6; x += 1.4) { if (rng() < 0.5) B.sprite(x, 46.6 + rng() * 0.3, ART.rock(rng.int(1, 30), rng.int(5, 8)), { sw: 12, sh: 5, shadow: false }); else B.bush(x, 46.8, { r: rng.int(8, 11), wide: 1.2 }); }
      for (let y = 46.8; y < 56; y += 1.3) B.bush(27.6, y, { r: 9, wide: 1 });

      // ----- QUARTIER HOUSE -----
      const wo = { w: 224, wallH: 84, roof: 'flat', wall: 'brick', sign: 'LA MAISON', signStyle: 'neon', signColor: '#ff4fa0', door: 'shutter', doorW: 56, windows: 0, extras: ['ac', 'lights'], seed: 541, clutter: false };
      const ware = B.building(75, 33.6, wo);
      const ov = ART.uxBldOverlay(wo, 'openDoors', { dw: 56, dh: 40, inside: '#4a1f4a' }); ware.cv = ov.cv; ware.glow = ov.glow;
      C(N.house, ware, ['entrepôt', 'portes', 'house', 'warehouse']);
      B.emitter({ kind: 'note', x: ware.door.x, y: 33.6 * T - 50, rate: 1.2, spread: 40 });
      B.light(ware.door.x, 33.6 * T - 10, 120, '#ffb86a', 0.9, { night: true, flicker: 0.1 });
      for (const [k, col] of [[0, '#ff4fa0'], [1, '#ffd84f'], [2, '#52f2ff']]) B.light(75.5 * T, 40.5 * T, 60, col, 1.1, { night: true, move: t => ({ x: 75.5 * T + Math.sin(t * 1.3 + k * 2.1) * 110, y: 40.4 * T + Math.cos(t * 1.7 + k) * 40 }) });
      const disq = B.building(70.4, 33.6, { w: 128, wallH: 70, roof: 'tile', wall: 'plaster', wallColor: '#e0b8a0', sign: 'DISQUES', signStyle: 'wood', shop: true, door: 'glass', awning: '#c0405a', awningW: 50, extras: ['posters', 'plants'], seed: 543 });
      slot(N.house, ['experience', 'ressource'], disq, ['disquaire', 'chercher', 'house']);
      const rex = B.building(82.6, 33.6, { w: 160, wallH: 84, roof: 'flat', wall: 'concrete', wallColor: '#3a3448', sign: 'REX', signStyle: 'neon', signColor: '#52f2ff', door: 'double', windows: 2, extras: ['lights', 'graffiti'], seed: 545 });
      slot(N.house, ['experience'], rex, ['rex', 'nuit', 'club']);
      B.building(88.4, 33.6, { w: 160, wallH: 84, roof: 'tile', roofRamp: 'roofR', wall: 'brick', windows: 3, flowerbox: 1, seed: 547, chimney: 1 });
      B.house(62, 33.4, { seed: 41, w: 128, garden: false, b: { wall: 'brick' } });
      // pont de briques sur le canal
      const par1 = B.prop('ecParapet', 68, 33.9, [80], { sw: 80, sh: 6 }); C(N.house, par1, ['pont', 'briques', 'tech house']);
      B.prop('ecParapet', 68, 37.6, [80], { sw: 80, sh: 6 });
      // cour : piste carrelée, fauteuils, micro doré
      const fl = B.sprite(75.5, 41, ART.ecFloorLight(), { fps: 2.06, sw: 16, sh: 6 }); C(N.house, fl, ['piste', 'carrelée', '4/4']);
      const sm = B.prop('uxEasel', 82.4, 39.6, ['smiley', { w: 28, h: 24, legs: 'wall', seed: 2 }], { sw: 34, sh: 8 }); C(N.house, sm, ['smiley', 'acid']);
      const vel = B.prop('uxArmchair', 70.8, 39.4, ['#7a2a4a'], { sw: 20, sh: 8 }); C(N.house, vel, ['fauteuil', 'velours', 'deep']);
      B.prop('uxArmchair', 70.8, 41.8, ['#2f4f7a'], { sw: 20, sh: 8 });
      const mic = B.prop('ecGoldMic', 78.4, 38.6, [], { sw: 10, sh: 5 }); C(N.house, mic, ['micro', 'doré', 'voix']);
      const portr = B.prop('uxEasel', 88.8, 39.4, ['portraits', { w: 34, h: 20, legs: 'post', seed: 6 }], { sw: 30, sh: 6 }); C(N.house, portr, ['portraits', 'encadrés', 'pionniers']);
      const sleeve = B.prop('uxEasel', 84.4, 43.4, ['sleeve', { w: 22, h: 22, legs: 'easel', frame: '#d8a640', seed: 3 }], { sw: 20, sh: 6 }); slot(N.house, ['secret'], sleeve, ['pochette', 'encadrée', 'hymne']);
      const disco = B.sprite(80.6, 42.6, ART.ecDiscoBall(), { fps: 4, sw: 14, sh: 6 }); slot(N.house, ['objet', 'concept'], disco, ['boule', 'facettes']);
      B.light(disco.x, disco.y - 40, 60, '#e0f0ff', 0.8, { night: true, flicker: 0.3 });
      arcade(N.house, 91.6, 41.2, '#ff8fb0');
      chalk(N.house, 64.2, 40.4, 6);
      board(N.house, 88.6, 44.8, 29, ['documentaire', 'french house', 'article']);
      sandw(N.house, 63.4, 37.8, 'HOUSE', ['vidéo', 'origins', 'knuckles']);
      const jukeH = B.prop('jukebox', 65.4, 43.4, [], { sw: 26, sh: 8 }); slot(N.house, ['ressource'], jukeH, ['french house', 'article']); B.light(jukeH.x, jukeH.y - 24, 40, '#ffd84f', 0.5, { night: true });
      for (const [x, y] of [[62.6, 37.2], [65.2, 33.6], [72.2, 37.4], [80, 37.4], [86, 37.4], [92.6, 37.4]]) B.lampAt(x, y);
      B.string(62 * T, 34 * T - 30, 93 * T, 34 * T - 30, { sag: 20 });
      B.string(71 * T, 38 * T - 40, 80 * T, 38 * T - 40, { sag: 16, cols: ['#ff4fa0', '#ffd84f'] });
      B.prop('scooter', 73.2, 36.2, ['#ff8fb0'], { sw: 24, sh: 6 }); B.prop('car', 90.4, 36.6, ['#3fa7a0', 6], { sw: 56, sh: 12 });
      B.house(61.8, 45.6, { seed: 42, w: 96, garden: false });
      npcSlot(N.house, 74, 39.6, 'dancer', {});
      npcSlot(N.house, 86.2, 41.2, 'stand', { dir: 'left' });
      for (let k = 0; k < 5; k++) B.npc({ id: 'hd' + k, x: 72.2 + (k % 3) * 1.8, y: 39.4 + Math.floor(k / 3) * 1.8, role: 'dancer', phase: k * 2, seed: 720 + k, bubble: k === 3 ? 'heart' : null });
      B.npc({ id: 'hq1', x: 84.6, y: 34.8, role: 'stand', dir: 'up', seed: 726 }); B.npc({ id: 'hq2', x: 85.6, y: 35.1, role: 'stand', dir: 'up', seed: 727 }); B.npc({ id: 'hq3', x: 86.6, y: 34.9, role: 'stand', dir: 'up', seed: 728 });
      B.npc({ id: 'hw1', x: 78, y: 35, role: 'wander', area: [62, 34, 30, 2], seed: 729 });
      B.npc({ id: 'hs1', x: 70.8, y: 39.6, role: 'sit', seed: 730 });
      B.animal({ kind: 'cat', x: 66, y: 38.2, col: '#7a4a2a' });
      B.poles([[61.6, 33.6], [61.6, 44.4]]);

      /* ---- passages gardés ---- */
      B.gates.push({ req: N.genres, opens: N.jungle, x: 42.5, y: 17.7, kind: 'h', len: 104, label: zn(N.jungle) });
      B.gates.push({ req: N.genres, opens: N.techno, x: 57.5, y: 21.7, kind: 'h', len: 104, label: zn(N.techno) });
      B.gates.push({ req: N.techno, opens: N.sous, x: 78.5, y: 9.7, kind: 'h', len: 104, label: zn(N.sous) });

      /* ---- sorties ---- */
      R.exits.push({ x: 92, y: 50, w: 2, h: 5, to: 'musique-mixer', label: 'Plateau des Platines' });
      R.exits.push({ x: 92, y: 33, w: 2, h: 4, to: 'musique-sortir', label: 'Cité de la Nuit' });
      R.exits.push({ x: 0, y: 58, w: 2, h: 4, to: 'musique-culture', label: 'Collines des Archives' });
      B.sprite(90.6, 32.4, ART.signpost(['CITÉ DE LA NUIT']), { sw: 6, sh: 5 });
      B.sprite(3.4, 58.6, ART.signpost(['ARCHIVES ←']), { sw: 6, sh: 5 });

      /* ---- quartiers ---- */
      B.zone({ x: 70, y: 0, w: 24, h: 11, name: zn(N.sous), node: N.sous });
      B.zone({ x: 50, y: 0, w: 44, h: 23, name: zn(N.techno), node: N.techno });
      B.zone({ x: 0, y: 0, w: 48, h: 20, name: zn(N.jungle), node: N.jungle });
      B.zone({ x: 0, y: 20, w: 36, h: 26, name: zn(N.ambient), node: N.ambient });
      B.zone({ x: 36, y: 20, w: 26, h: 26, name: zn(N.genres), node: N.genres });
      B.zone({ x: 62, y: 23, w: 32, h: 23, name: zn(N.house), node: N.house });
      B.zone({ x: 0, y: 46, w: 28, h: 12, name: zn(N.critique), node: N.critique });
      B.zone({ x: 28, y: 46, w: 66, h: 22, name: zn(N.root), node: N.root });
      B.zone({ x: 0, y: 58, w: 28, h: 10, name: zn(N.root), node: N.root });
      R.spawn = { x: 52.5 * T, y: 61.2 * T };

      /* cascades */
      for (const [x, top] of [[49, 20], [68, 22]]) {
        const wf = ART.waterfall(64, 3 * T);
        B.ent({ type: 'sprite', x: x * T, y: (top + 2) * T + 10, frames: wf, fps: 8, ax: 1.5 * T, ay: 64 + 10, z: 40 });
        B.emitter({ kind: 'smoke', x: x * T, y: (top + 2) * T + 6, rate: 3 });
      }
      /* pied et haut des falaises */
      for (let x = 1; x < W - 1; x++) {
        if ((x >= 40 && x <= 44) || (x >= 46 && x <= 60) || (x >= 66 && x <= 70)) continue;
        const e = edgeY[x];
        if (x < 30) continue; // le lac et la rive nord
        if (rng() < 0.3) B.sprite(x + rng() * 0.6, e + 2.4 + rng() * 0.3, ART.rock(rng.int(1, 30), rng.int(5, 9)), { sw: 12, sh: 5, shadow: false });
        else if (rng() < 0.3) B.bush(x + rng() * 0.6, e + 2.5, { r: rng.int(8, 11), wide: 1.2 });
      }
      for (let x = 71; x < 93; x += 1.2) { if (x > 76 && x < 81) continue; if (rng() < 0.5) B.bush(x, 9.6, { r: 8, wide: 1.1 }); else B.sprite(x, 9.6, ART.rock(rng.int(1, 30), 6), { sw: 12, sh: 5, shadow: false }); }

      /* ================= VÉGÉTATION ================= */
      // les rangées de falaise ne portent pas d'arbres
      for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (R.height[i] < R.height[i - W]) for (let k = 0; k < R.height[i - W] - R.height[i] && y + k < H; k++) if (B.get(x, y + k) !== M.WATER && B.get(x, y + k) !== M.STAIRS) B.set(x, y + k, M.ROCK); }
      const nearWater = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (B.get(Math.floor(x + i * 0.8), Math.floor(y + j * 0.6)) === M.WATER) return true; return false; };
      // jungle : sous-bois dense, troncs serrés, fougères
      // un arbre ne doit pas masquer un objet à découvrir ni un habitant : on dégage devant eux
      const pts = S.map(s => [s.ent.x / T, s.ent.y / T, (s.ent.cv ? s.ent.cv.width : s.ent.frames ? s.ent.frames[0].width : 40) / T]).concat(npcSlots.map(n => [n.x, n.y, 1]));
      const hides = (x, y) => pts.some(([px, py, w]) => Math.abs(x - px) < w / 2 + 1.6 && y - py > -1.2 && y - py < 3.8);
      B.scatter(1, 1, 46, 16, 260, 1.7, (x, y) => {
        if (hides(x, y)) return;
        if (B.get(Math.floor(x), Math.floor(y)) === M.MUD || nearWater(x, y)) return;
        const r = rng();
        if (r < 0.6) B.tree(x, y, { kind: rng() < 0.5 ? 'leaf' : 'leafB', r: rng.int(30, 48) });
        else B.bush(x, y, { r: rng.int(10, 14), kind: rng() < 0.5 ? 'leaf' : 'leafB' });
      }, [M.FOREST, M.MOSS]);
      // sous-bois : buissons et fougères, seulement là où ils ne cachent rien
      const near = (x, y) => pts.some(([px, py, w]) => Math.abs(x - px) < w / 2 + 0.6 && y - py > -0.6 && y - py < 1.4);
      B.scatter(1, 1, 46, 16, 140, 1.3, (x, y) => {
        if (near(x, y) || nearWater(x, y)) return;
        if (rng() < 0.7) B.bush(x, y, { r: rng.int(9, 14), kind: rng() < 0.6 ? 'leafB' : 'leaf', wide: 1.2 + rng() * 0.4, flowers: rng() < 0.15 ? { p: 0.2, cols: [PX.hex('#ff8fb0')] } : null });
        else B.sprite(x, y, ART.stump(rng.int(1, 20)), { sw: 14, sh: 6, shadow: false });
      }, [M.FOREST, M.MOSS]);
      B.forestFill(0.6, ['leaf', 'leafB', 'leaf'], 0.25);
      const keep = [[40, 46, 26, 16], [28, 30, 34, 14], [60, 23, 34, 23], [0, 20, 36, 26], [0, 46, 28, 12], [50, 0, 44, 23]];
      B.scatter(1, 18, 92, 48, 110, 2.6, (x, y) => {
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3]) && rng() < 0.8) return;
        if (nearWater(x, y)) return;
        const r = rng();
        if (r < 0.5) B.tree(x, y, { kind: rng() < 0.12 ? 'leafP' : rng() < 0.3 ? 'leafB' : 'leaf', r: rng.int(30, 44) });
        else if (r < 0.88) B.bush(x, y, { r: rng.int(9, 13), flowers: rng() < 0.3 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 20), rng.int(6, 10)), { sw: 14, sh: 6, shadow: false });
      });
      for (let i = 0; i < 1000; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST && m !== M.MOSS) continue;
        if (rng() < 0.8) { const tf = ART.tuft(rng.int(1, 30), m === M.MOSS || m === M.FOREST || rng() < 0.3); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.7 + rng() * 0.6, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff', '#ffb35c'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
