/* Région « Vallée des Échos » : branche Écouter de la planète Musique.
   Arbre : Écouter (village au fond de la vallée, près de la halte) → Carrefour des Familles (au centre)
   et Observatoire du Son (colline au sud-ouest) ; Carrefour → Quartier House (est, rue de briques),
   Lac Ambient (ouest), Jungle des Breaks (plateau nord-ouest), Fonderie Techno (plateau nord-est) ;
   Fonderie → Souterrains Techno (le plus haut, au fond du plateau).
   Version agrandie (v3) : la vallée d'origine (94 × 68) est construite à part puis posée en (OX, OY) dans
   une carte de 158 × 108, entourée de 16 quartiers de sous-genres :
   - famille UK bass (Jungle) : Clairière du Break (ouest, même plateau), Ruelle du 2-Step et Caves de
     Croydon (bande nord, plus haut, escaliers gardés depuis la jungle) ;
   - famille techno : Galerie Minimale et Bassin des Échos (bande nord, depuis le carreau de la mine au-dessus
     des Souterrains), Forge Hardcore (plateau est, au bout de la route de la Fonderie) ;
   - famille house : Salon Deep, Atelier Acide, Cour des Tambours, Terrasse Amapiano (de part et d'autre de la
     rue House prolongée vers l'est), Cercle Footwork (parking au sud de la route des Platines) ;
   - IDM : serre au bord du lac (ouest, derrière l'aérodrome) ;
   - Faubourg des Nuits (de l'autre côté des voies, passage à niveau de la halte) : Terrain Vague Electro,
     Boulevard Néon (synthwave), Avenue Disco, Mont des Montées (trance). */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const T = TER.T;
  // mini-jeux en cours d'écriture ailleurs : un titre de repli si le registre ne les connaît pas encore
  if (window.CONTENT && CONTENT.GAMES) {
    const G = CONTENT.GAMES;
    if (!G.waveform) G.waveform = { title: 'Lire la forme d\'onde' };
    if (!G['filter-sweep']) G['filter-sweep'] = { title: 'Balayage du filtre' };
    if (!G['genre-match']) G['genre-match'] = { title: 'À chacun son genre' };
  }
  const N = {
    root: 'musique-ecouter', genres: 'musique-genres', critique: 'musique-ecoute-critique', house: 'musique-house',
    techno: 'musique-techno', ambient: 'musique-ambient', jungle: 'musique-dnb-jungle', sous: 'musique-techno-sous',
    deep: 'musique-deep-house', acid: 'musique-acid-house', afro: 'musique-afro-house', ama: 'musique-amapiano', foot: 'musique-footwork',
    mini: 'musique-minimal', dubt: 'musique-dub-techno', hard: 'musique-hardcore', idm: 'musique-idm',
    brk: 'musique-breakbeat', ukg: 'musique-uk-garage', dstep: 'musique-dubstep',
    disco: 'musique-disco', synth: 'musique-synthwave', trance: 'musique-trance', electro: 'musique-electro'
  };
  const NAME = 'Vallée des Échos';
  /* la vallée d'origine (W0 × H0) est décalée de (OX, OY) dans la grande carte */
  const OX = 22, OY = 22, W0 = 94, H0 = 68, W = 158, H = 108;
  /* points de repère des nouveaux quartiers (tuiles) : une source sonore du genre y joue */
  const SPOT = {
    [N.deep]: [128.4, 50.4], [N.acid]: [147.2, 51.6], [N.afro]: [126.5, 70.2], [N.ama]: [147.2, 66.4], [N.foot]: [137, 80.6],
    [N.mini]: [80.5, 14.2], [N.dubt]: [103.5, 11.6], [N.hard]: [134.5, 35.4], [N.idm]: [17.4, 50.6],
    [N.brk]: [11, 32.2], [N.ukg]: [27, 12.4], [N.dstep]: [57.8, 17.6],
    [N.disco]: [105, 104.8], [N.synth]: [74.5, 106.2], [N.trance]: [139.5, 94.2], [N.electro]: [37, 103.4]
  };

  /* ---- vallée d'origine, construite dans son propre repère ---- */
  function oldValley(B) {
    const W = W0, H = H0;
    const R = B.R, rng = B.rng;
    const S = B.slots;
    const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
    const C = (node, ent, tags, kinds = ['concept']) => slot(node, kinds, ent, tags);
    const npcSlots = B.npcSlots;
    const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
    const D = UCONTENT.musique.regions.ecouter.districts;
    const zn = id => (D[id] && D[id].name) || id;
    const arcade = (node, x, y, col, kinds = ['jeu'], tags = ['jeu']) => { const a = B.prop('arcade', x, y, [col], { sw: 22, sh: 8 }); B.light(a.x, a.y - 30, 44, col, 0.5, { night: true }); return slot(node, kinds, a, tags); };
    const chalk = (node, x, y, seed, tags = ['tableau', 'quiz']) => slot(node, ['defi', 'concept'], B.prop('chalkboard', x, y, [seed], { sw: 50, sh: 8 }), tags);
    const board = (node, x, y, seed, tags) => slot(node, ['experience', 'ressource'], B.prop('noticeBoard', x, y, [seed], { sw: 40, sh: 8 }), tags || ['affiche', 'annonce']);
    const sandw = (node, x, y, txt, tags) => slot(node, ['ressource'], B.prop('sandwichBoard', x, y, [txt], { sw: 16, sh: 6 }), tags || ['article', 'vidéo', 'podcast']);
    const chest = (node, x, y, col = '#e6c06a') => slot(node, ['objet'], B.prop('chest', x, y, [col], { sw: 22, sh: 8 }), ['objet']);

    /* ================= SOLS ================= */
    B.fill(M.GRASS);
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
    B.sprite(24, 64.9, ART.train('#3f6a8a'), { sw: 200, sh: 30, shadow: false });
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
    chest(N.jungle, 40.6, 5.6, '#7cc46a');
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
    // sorties : posées sur la grande carte (voir plus bas)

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
    for (let x = 71; x < 93; x += 1.2) { if (x > 76 && x < 81) continue; if (rng() < 0.5) B.bush(x, 9.6, { r: 8, wide: 1.1 }); else B.sprite(x, 9.6, ART.rock(rng.int(1, 30), 6), { sw: 12, sh: 5, shadow: false }); }  }

  /* ---- pose la vallée d'origine dans la grande carte, décalée de (ox, oy) tuiles ---- */
  function merge(B, L, ox, oy) {
    const R = B.R, Q = L.R, dx = ox * T, dy = oy * T;
    for (let y = 0; y < Q.H; y++) for (let x = 0; x < Q.W; x++) { const i = (y + oy) * R.W + x + ox, j = y * Q.W + x; R.mat[i] = Q.mat[j]; R.height[i] = Q.height[j]; }
    for (const e of Q.ents) { e.x += dx; e.y += dy; if (e.door) { e.door.x += dx; e.door.y += dy; } R.ents.push(e); }
    for (const s of Q.solids) R.solids.push({ x: s.x + dx, y: s.y + dy, w: s.w, h: s.h });
    for (const d of Q.decals) R.decals.push(Object.assign({}, d, { x: d.x + dx, y: d.y + dy }));
    for (const l of Q.lights) {
      const n = Object.assign({}, l, { x: l.x + dx, y: l.y + dy });
      if (l.move) { const mv = l.move; n.move = t => { const p = mv(t); return Object.assign({}, p, { x: p.x + dx, y: p.y + dy }); }; }
      R.lights.push(n);
    }
    for (const s of Q.strings) R.strings.push(Object.assign({}, s, { x0: s.x0 + dx, y0: s.y0 + dy, x1: s.x1 + dx, y1: s.y1 + dy }));
    for (const e of Q.emitters) R.emitters.push(Object.assign({}, e, { x: e.x + dx, y: e.y + dy }));
    const sh = o => { const n = Object.assign({}, o, { x: o.x + ox, y: o.y + oy }); if (o.area) n.area = [o.area[0] + ox, o.area[1] + oy, o.area[2], o.area[3]]; if (o.route) n.route = o.route.map(([a, b]) => [a + ox, b + oy]); return n; };
    Q.npcs.forEach(n => R.npcs.push(sh(n)));
    Q.animals.forEach(a => R.animals.push(sh(a)));
    Q.zones.forEach(z => R.zones.push(sh(z)));
    L.gates.forEach(g => B.gates.push(sh(g)));
    L.slots.forEach(s => B.slots.push(s));
    L.npcSlots.forEach(s => B.npcSlots.push(sh(s)));
    for (const k of ['music', 'music2']) if (Q[k]) R[k] = Object.assign({}, Q[k], { x: Q[k].x + dx, y: Q[k].y + dy });
  }

  /* ---- petits outils de pose pour les nouveaux quartiers ---- */
  function kit(B) {
    const rng = B.rng;
    const slot = (node, kinds, ent, tags = []) => { B.slots.push({ node, kinds, ent, tags }); return ent; };
    const P = (name, x, y, args = [], o = {}) => B.prop(name, x, y, args, o);
    const O = (kind, x, y, col, txt, o = {}) => B.prop('ecObj', x, y, [kind, col || '#c03a3a', txt || ''], o);
    const K = {
      slot, P, O,
      C: (node, ent, tags) => slot(node, ['concept'], ent, tags),
      XP: (node, ent, tags) => slot(node, ['experience', 'ressource'], ent, tags),
      RS: (node, ent, tags) => slot(node, ['ressource', 'experience'], ent, tags),
      SEC: (node, ent, tags) => slot(node, ['secret'], ent, tags || ['secret']),
      arcade: (node, x, y, col) => { const a = P('arcade', x, y, [col], { sw: 22, sh: 8 }); B.light(a.x, a.y - 30, 44, col, 0.5, { night: true }); return slot(node, ['jeu'], a, ['jeu']); },
      defi: (node, x, y, seed) => slot(node, ['defi'], P('chalkboard', x, y, [seed], { sw: 50, sh: 8 }), ['tableau', 'quiz']),
      chest: (node, x, y, col = '#e6c06a') => slot(node, ['objet'], P('chest', x, y, [col], { sw: 22, sh: 8 }), ['objet']),
      board: (node, x, y, seed, tags) => slot(node, ['experience', 'ressource'], P('noticeBoard', x, y, [seed], { sw: 40, sh: 8 }), tags || ['affiche']),
      sandw: (node, x, y, txt, tags) => slot(node, ['ressource', 'experience'], P('sandwichBoard', x, y, [txt], { sw: 16, sh: 6 }), tags || ['article', 'vidéo']),
      poster: (node, x, y, seed, w, tags) => slot(node, ['ressource', 'experience'], B.sprite(x, y, ART.posterWall(seed, w), { sw: w, sh: 8 }), tags || ['article']),
      juke: (node, x, y, tags) => { const j = P('jukebox', x, y, [], { sw: 26, sh: 8 }); B.light(j.x, j.y - 24, 40, '#ffd84f', 0.5, { night: true }); return slot(node, ['ressource', 'experience'], j, tags || ['écoute']); },
      morris: (node, x, y, seed, tags) => slot(node, ['experience', 'ressource'], P('morris', x, y, [seed], { sw: 24, sh: 10 }), tags || ['soirée']),
      npc: (node, x, y, role = 'stand', o = {}) => B.npcSlots.push(Object.assign({ node, x, y, role }, o)),
      /* danseurs autour d'un point (ellipse) */
      ring: (id, cx, cy, rx, ry, n, seed, o = {}) => { for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + (o.a0 || 0); B.npc({ id: id + k, x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, role: 'dancer', phase: k * 2, seed: seed + k, bubble: k % 4 === 1 ? (o.bubble || 'note') : null }); } },
      crowd: (id, x0, y0, cols, rows, sp, seed, bubble = 'note') => { let k = 0; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++, k++) B.npc({ id: id + k, x: x0 + i * sp + rng() * 0.5, y: y0 + j * sp * 0.8 + rng() * 0.4, role: 'dancer', phase: k * 2, seed: seed + k, bubble: k % 5 === 2 ? bubble : null }); },
      /* haies et clôtures qui ferment un quartier */
      hedgeV: (x, y0, y1, o = {}) => { for (let y = y0 + 0.7; y < y1 + 0.2; y += 1.25) B.bush(x, y, { r: o.r || 10, wide: 1.05, kind: o.kind || 'leaf', walk: true }); B.solid(x * T - 8, y0 * T, 16, (y1 - y0) * T); },
      hedgeH: (x0, x1, y, o = {}) => { for (let x = x0 + 0.6; x < x1; x += 1.3) B.bush(x, y, { r: o.r || 10, wide: 1.3, kind: o.kind || 'leaf', walk: true, flowers: o.flowers || null }); B.solid(x0 * T, y * T - 8, (x1 - x0) * T, 10); },
      fenceH: (x0, x1, y, kind = 'metal') => { const n = Math.max(1, Math.round(x1 - x0)); B.sprite(x0, y, ART.fence(n, kind), { sw: n * 32, sh: 6, sx: n * 16, shadow: false, solid: false }); B.solid(x0 * T, y * T - 8, n * T, 10); },
      rocksV: (x, y0, y1) => { for (let y = y0 + 0.5; y < y1; y += 0.9) B.sprite(x + (rng() - 0.5) * 0.3, y, ART.rock(rng.int(1, 30), rng.int(7, 10)), { solid: false, shadow: false }); B.solid(x * T - 10, y0 * T, 20, (y1 - y0) * T); },
      rocksH: (x0, x1, y) => { for (let x = x0 + 0.4; x < x1; x += 0.9) B.sprite(x, y + (rng() - 0.5) * 0.2, ART.rock(rng.int(1, 30), rng.int(7, 10)), { solid: false, shadow: false }); B.solid(x0 * T, y * T - 10, (x1 - x0) * T, 12); },
      lamps: (pts, kind) => pts.forEach(([x, y]) => B.lampAt(x, y, kind)),
      /* projecteurs de piste mobiles (nuit) */
      spots: (cx, cy, cols, ax, ay, sp = 1) => cols.forEach((col, k) => B.light(cx * T, cy * T, 60, col, 1.05, { night: true, move: t => ({ x: cx * T + Math.sin(t * 1.2 * sp + k * 2.1) * ax * T, y: cy * T + Math.cos(t * 1.6 * sp + k * 1.3) * ay * T }) })),
      stripe: (w, h, col) => PX.cached('ecStripe:' + w + 'x' + h + col, () => PX.buf(w, h).rect(0, 0, w, h, PX.hex(col)).canvas())
    };
    return K;
  }

  REG['musique-ecouter'] = {
    id: 'musique-ecouter', planet: 'musique', branch: 'ecouter', name: NAME, nodes: N,
    games: {
      'musique-ecouter': 'waveform', 'musique-genres': 'genre-match', 'musique-ecoute-critique': 'filter-sweep', 'musique-house': 'step-sequencer', 'musique-techno': 'tap-tempo', 'musique-ambient': 'filter-sweep', 'musique-dnb-jungle': 'tap-tempo', 'musique-techno-sous': 'step-sequencer',
      'musique-deep-house': 'step-sequencer', 'musique-acid-house': 'filter-sweep', 'musique-afro-house': 'rythme', 'musique-amapiano': 'tap-tempo', 'musique-footwork': 'tap-tempo',
      'musique-minimal': 'step-sequencer', 'musique-dub-techno': 'filter-sweep', 'musique-hardcore': 'tap-tempo', 'musique-idm': 'waveform',
      'musique-breakbeat': 'beatmatch', 'musique-uk-garage': 'step-sequencer', 'musique-dubstep': 'waveform',
      'musique-disco': 'digging', 'musique-synthwave': 'waveform', 'musique-trance': 'setcurve', 'musique-electro': 'step-sequencer'
    },
    /* une source sonore par nouveau quartier (pixels) : DJ, enceinte, juke-box */
    soundSpots: Object.keys(SPOT).map(node => ({ node, x: Math.round(SPOT[node][0] * T), y: Math.round(SPOT[node][1] * T) })),
    build() {
      const B = WORLD.builder({ id: 'musique-ecouter', planet: 'musique', branch: 'ecouter', name: NAME, W, H, seed: 5152 });
      const R = B.R, rng = B.rng;
      B.slots = []; B.npcSlots = [];
      const D = UCONTENT.musique.regions.ecouter.districts;
      const zn = id => (D[id] && D[id].name) || ((CONTENT.node('musique', id) || {}).name) || id;
      const K = kit(B);
      const { C, XP, RS, SEC, P, O } = K;
      R.soundSpots = this.soundSpots || REG['musique-ecouter'].soundSpots;

      /* ================= GRANDE CARTE : SOLS ET RELIEF ================= */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const n = PX.fbm(x / 7, y / 7, 91, 2);
        const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
        if (edge < 1.5 + n * 3.5) B.set(x, y, M.FOREST);
      }
      B.heightRect(0, 0, OX, 40, 2);          // coin nord-ouest et Clairière du Break (plateau de la jungle)
      B.heightRect(OX, 0, W0, OY, 4);         // bande nord : galeries (au-dessus de la jungle et de la fonderie)
      B.heightRect(OX + W0, 0, W - OX - W0, 44, 2); // plateau est : Forge Hardcore
      B.rect(0, 0, OX, 23, M.FOREST); B.rect(OX, 0, W0, 4, M.FOREST); B.rect(OX + W0, 0, W - OX - W0, 22, M.FOREST);
      B.rect(0, 67, OX, 17, M.FOREST);

      /* ================= VALLÉE D'ORIGINE ================= */
      const L = WORLD.builder({ id: 'musique-ecouter', planet: 'musique', branch: 'ecouter', name: NAME, W: W0, H: H0, seed: 5151 });
      L.slots = []; L.npcSlots = [];
      oldValley(L);
      merge(B, L, OX, OY);

      /* voies ferrées sur toute la largeur, clôture du faubourg avec un passage à niveau */
      B.rect(0, 84, OX, 2, M.GRAVEL); B.rect(OX + W0, 84, W - OX - W0, 2, M.GRAVEL);
      B.rect(0, 86, OX, 3, M.GRASS); B.rect(OX + W0, 86, W - OX - W0, 3, M.GRASS);
      B.decal(ART.rails(W * T), 0, 85 * T - 6, 1);
      B.rect(72, 84, 5, 11, M.ASPHALT);
      for (let k = 0; k < 4; k++) B.decal(K.stripe(28, 6, '#e8e2d0'), 72.6 * T + k * 34, 87.4 * T, 0.85);
      K.fenceH(0, 72, 88.9, 'wood'); K.fenceH(77, W, 88.9, 'wood');
      for (let x = 2; x < W - 2; x += 3.1) if (x < 70.5 || x > 78.5) B.bush(x, 89.5, { r: rng.int(9, 12), wide: 1.3, walk: true });
      for (const x of [71.4, 77.6]) { B.prop('bollard', x, 88.6, [], { sw: 8, sh: 5 }); B.light(x * T, 88.6 * T - 20, 26, '#ff4a4a', 0.8, { flicker: 0.5 }); }
      B.sprite(78.4, 84.2, ART.signpost(['FAUBOURG DES NUITS']), { sw: 6, sh: 5 });
      // zones de la vallée hors quartiers
      B.zone({ x: 0, y: 67, w: OX, h: 20, name: zn(N.root), node: N.root });

      /* ================= BANDE NORD (niveau 4) : RUELLE DU 2-STEP ================= */
      {
        const n = N.ukg;
        B.rect(23, 5, 23, 17, M.COBBLE); B.rect(23, 11, 23, 3, M.ASPHALT);
        B.path([[32.5, 24], [32.5, 14]], 3, M.BRICKP);
        B.stairs(31, 22, 3, 2);
        B.blob(41, 18.5, 3, 1.6, M.BRICKP, 0.3, [M.COBBLE]);
        const bA = B.building(23.3, 11, { w: 224, wallH: 84, roof: 'flat', wall: 'brick', sign: 'RINSE', signStyle: 'neon', signColor: '#ff4fa0', door: 'single', windows: 3, extras: ['graffiti', 'ac', 'pipes'], seed: 801 });
        const mast = B.sprite(27.2, 6.4, ART.ecPirateMast(), { fps: 1.5, solid: false, shadow: false });
        XP(n, bA, ['rinse fm', 'pirate', 'émission']);
        B.light(mast.x, mast.y - 130, 30, '#ff4a4a', 0.9, { flicker: 0.5 });
        const bB = B.building(31.2, 11, { w: 160, wallH: 84, roof: 'tile', roofRamp: 'roofS', wall: 'brick', sign: '2-STEP', signStyle: 'neon', signColor: '#52f2ff', shop: true, door: 'glass', awning: '#2c2c3a', awningW: 50, extras: ['posters'], seed: 803 });
        XP(n, bB, ['rinse france', '2-step', 'repérer']);
        const bC = B.building(37, 11, { w: 224, wallH: 70, roof: 'slate', wall: 'plaster', wallColor: '#c8a890', sign: 'RECORDS', signStyle: 'board', signColor: '#3a3448', door: 'double', windows: 2, extras: ['plants', 'ac'], seed: 805 });
        RS(n, bC, ['uk garage', 'article']);
        const radio = B.prop('ecTubeRadio', 29.2, 11.4, [], { sw: 22, sh: 5 }); C(n, radio, ['poste de radio', 'rebord', 'ondes du garage']);
        C(n, O('streetsign', 24.4, 15.8, '#2f6f3f', 'NEW YORK', { sw: 8, sh: 5 }), ['new-yorkaise', 'new york à londres']);
        B.decal(ART.ecHopscotch(), 35.4 * T, 14.6 * T, 0.95);
        C(n, O('chalkbucket', 38.2, 17.4, '', '', { sw: 14, sh: 5 }), ['marelle', 'deux cases', 'le 2-step']);
        C(n, O('scissormic', 42.0, 15.6, '', '', { sw: 12, sh: 5 }), ['ciseaux', 'voix découpées']);
        C(n, P('uxPedestal', 44.4, 19.6, ['goldDisc', '#d8a640'], { sw: 18, sh: 6 }), ['disque d', 'tête des ventes']);
        C(n, P('uxEasel', 26.8, 19.8, ['tree', { w: 30, h: 24, seed: 9 }], { sw: 28, sh: 6 }), ['arbre généalogique', 'enfants du garage']);
        C(n, P('uxEasel', 30.4, 16.8, ['sleeve', { w: 22, h: 22, frame: '#c8c8d0', seed: 11 }], { sw: 20, sh: 6 }), ['pochette argentée', 'daft punk']);
        K.morris(n, 23.8, 13.8, 31, ['soirée', 'pirate']);
        K.sandw(n, 35.0, 13.9, 'UKG', ['uk garage', 'article', '2-step']);
        K.poster(n, 40.4, 20.8, 25, 64, ['2-step garage', 'article']);
        K.arcade(n, 23.8, 18.6, '#52f2ff');
        K.defi(n, 28.8, 21.0, 8);
        SEC(n, O('stopwatch', 44.6, 14.6, '', '', { sw: 12, sh: 5 }), ['chronomètre', '21 seconds']);
        K.chest(n, 44.6, 17.4, '#52f2ff');
        K.npc(n, 33.8, 13.0, 'stand', { dir: 'down' }); K.npc(n, 29.8, 14.6, 'stand', { dir: 'right' }); K.npc(n, 39.6, 12.6, 'wander', { area: [33, 11.5, 11, 2] });
        K.crowd('ukd', 37.4, 18.6, 3, 1, 1.4, 900);
        K.lamps([[30.8, 14.3], [36.6, 14.3], [45.0, 11.8]]);
        { const ns = B.prop('ecNeon', 42.4, 12.8, ['PIRATE', '#ff4fa0'], { sw: 8, sh: 5 }); B.light(ns.x, ns.y - 30, 60, '#ff4fa0', 0.7, { night: true, flicker: 0.06 }); }
        B.string(23.6 * T, 11 * T - 76, 44.6 * T, 11 * T - 76, { sag: 22, cols: ['#ff4fa0', '#52f2ff', '#ffd84f'] });
        K.spots(37, 17.5, ['#ff4fa0', '#52f2ff'], 4, 1.6);
        B.decal(ART.puddle(4), 27 * T, 12.6 * T, 0.8); B.decal(ART.manhole(), 41 * T, 12.2 * T, 1);
        B.animal({ kind: 'pigeon', x: 34, y: 18.5, n: 3, spread: 40 }); B.animal({ kind: 'cat', x: 43.6, y: 12.4, col: '#2c2c3a' });
        B.zone({ x: 22, y: 0, w: 24, h: 22, name: zn(n), node: n });
        B.gates.push({ req: N.jungle, opens: n, x: 32.5, y: 21.7, kind: 'h', len: 104, label: zn(n) });
        // chemin depuis la jungle (vallée d'origine)
        B.path([[29.5, 33], [31, 28], [32.5, 24]], 2, M.DIRT);
      }
      /* ================= CAVES DE CROYDON ================= */
      {
        const n = N.dstep;
        B.rect(46, 5, 24, 17, M.ASPHALT); B.blob(57.5, 17.5, 6, 3, M.GRAVEL, 0.35, [M.ASPHALT]);
        B.path([[59.5, 24], [59.5, 19]], 3, M.BRICKP);
        B.stairs(58, 22, 3, 2);
        const shop = B.building(47, 10.2, { w: 192, wallH: 84, roof: 'flat', wall: 'brick', sign: 'BIG APPLE', signStyle: 'neon', signColor: '#7cc46a', shop: true, door: 'glass', awning: '#2c2c3a', awningW: 54, extras: ['posters', 'ac'], seed: 811 });
        C(n, shop, ['devanture', 'né à croydon']);
        C(n, O('lowdoor', 55.4, 10.6, '', '', { sw: 36, sh: 8 }), ['porte de club', 'fwd', 'dmz']);
        const club = B.building(57.4, 10.2, { w: 256, wallH: 84, roof: 'flat', wall: 'concrete', wallColor: '#34343f', sign: 'DMZ', signStyle: 'neon', signColor: '#a66bff', door: 'shutter', doorW: 30, windows: 0, extras: ['graffiti', 'vents'], seed: 813 });
        XP(n, club, ['bass music', 'glazart', 'soirée']);
        B.building(66.2, 10.2, { w: 96, wallH: 70, roof: 'tile', roofRamp: 'roofS', wall: 'brick', windows: 1, seed: 815, extras: ['pipes'] });
        const sub = B.sprite(57.8, 17.6, ART.ecGiantSub(), { fps: 4.67, sw: 88, sh: 18 });
        C(n, sub, ['caisson qui tremble', 'wobble']);
        B.light(sub.x, sub.y - 40, 130, '#a66bff', 0.7, { night: true, flicker: 0.2 });
        B.emitter({ kind: 'note', x: sub.x, y: sub.y - 90, rate: 0.7, spread: 30 });
        C(n, P('ecBigDrum', 51.4, 15.8, [], { sw: 34, sh: 10 }), ['tambour au ralenti', 'demi-tempo']);
        const rl = B.sprite(64.4, 15.4, ART.ecRainLamp(), { fps: 7, sw: 10, sh: 6, shadow: false }); C(n, rl, ['réverbère', 'burial', 'pluie']);
        B.light(rl.x, rl.y - 50, 80, '#ffd9a0', 1.2, { night: true, flicker: 0.05 });
        C(n, P('ecTubeRadio', 48.6, 18.8, [], { sw: 26, sh: 6 }), ['vieux poste', 'sur les ondes']);
        C(n, O('crackedspk', 67.6, 18.8, '', '', { sw: 26, sh: 8 }), ['enceinte fissurée', 'brostep']);
        K.board(n, 53.4, 13.6, 33, ['hyperdub', 'catalogue', 'burial et kode9']);
        RS(n, P('vinylRack', 50.0, 12.8, [44, 44], { sw: 42, sh: 8 }), ['dubstep', 'disque']);
        K.sandw(n, 62.6, 20.6, 'BASS', ['dubstep', 'article']);
        K.poster(n, 67.2, 13.2, 27, 64, ['hyperdub', 'label', 'article']);
        K.arcade(n, 68.8, 15.6, '#a66bff');
        K.defi(n, 47.6, 21.0, 9);
        SEC(n, O('hoodie', 62.4, 17.6, '', '', { sw: 24, sh: 6 }), ['capuche']);
        K.chest(n, 53.8, 20.8, '#a66bff');
        K.npc(n, 55.0, 17.4, 'stand', { dir: 'right' }); K.npc(n, 61.6, 13.4, 'stand', { dir: 'down' });
        K.crowd('dsd', 53.6, 19.2, 2, 1, 1.4, 910); K.crowd('dse', 60.2, 19.4, 2, 1, 1.4, 915);
        for (const [x, y] of [[49.4, 14.6], [60.6, 16.4], [52.4, 19.8], [65.6, 19.4]]) B.decal(ART.puddle(x | 0), x * T, y * T, 0.85);
        for (const [x, y] of [[50, 16], [65, 17]]) B.emitter({ kind: 'smoke', x: x * T, y: y * T, rate: 0.4 });
        K.spots(57.8, 18.2, ['#a66bff', '#3a6aff'], 3.5, 1.2, 0.5);
        B.lampAt(46.8, 13.4);
        B.zone({ x: 46, y: 0, w: 24, h: 22, name: zn(n), node: n });
        B.gates.push({ req: N.jungle, opens: n, x: 59.5, y: 21.7, kind: 'h', len: 104, label: zn(n) });
        B.path([[56.4, 33], [58.5, 28], [59.5, 24]], 2, M.DIRT);
      }
      // murs entre les quartiers de la bande nord
      K.hedgeV(45.9, 0, 22, { kind: 'leafB' }); K.hedgeV(69.9, 0, 22, { kind: 'leafB' });

      /* ================= GALERIE MINIMALE ================= */
      {
        const n = N.mini;
        B.rect(70, 5, 22, 17, M.PLAZA);
        const gal = B.building(75.4, 7.6, { w: 320, wallH: 70, roof: 'flat', wall: 'plaster', wallColor: '#ece8e0', sign: 'GALERIE', signStyle: 'board', signColor: '#2a2630', door: 'glass', doorW: 24, windows: 2, seed: 821 });
        XP(n, gal, ['set long', 'rex club', 'noter']);
        const pl = B.sprite(80.5, 14.2, ART.ecHatPlinth(), { sw: 32, sh: 10 });
        XP(n, pl, ['minimal nation', 'mesures', 'écoute guidée']);
        B.light(pl.x, pl.y - 80, 90, '#fff2c8', 0.9, { night: true });
        const ped = (x, y, ent, tags) => { C(n, ent, tags); B.light(x * T, y * T - 36, 46, '#fff6e8', 0.7, { night: true }); };
        ped(72.6, 11.4, P('uxPedestal', 72.6, 11.4, ['disc', '#f3ead6'], { sw: 18, sh: 6 }), ['étiquette blanche', 'minimal nation']);
        ped(88.4, 11.4, O('eraser', 88.4, 11.4, '', '', { sw: 30, sh: 8 }), ['gomme', 'enlever']);
        ped(84.6, 15.6, O('threebtn', 84.6, 15.6, '', '', { sw: 30, sh: 8 }), ['trois boutons', 'presque nu']);
        ped(76.2, 15.6, P('uxPedestal', 76.2, 15.6, ['loupe', '#8a8f9a'], { sw: 18, sh: 6 }), ['loupe', 'micro-variations']);
        ped(73.6, 19.0, O('figurine', 73.6, 19.0, '', '', { sw: 16, sh: 6 }), ['figurine', 'plastikman']);
        ped(76.6, 19.6, P('uxEasel', 76.6, 19.6, ['map', { w: 30, h: 20, legs: 'post', seed: 9 }], { sw: 28, sh: 6 }), ['carte d', 'europe punaisée', 'cologne']);
        ped(86.8, 19.4, O('score', 86.8, 19.4, '', 'rep', { sw: 20, sh: 6 }), ['partition aux motifs', 'cousins répétitifs']);
        RS(n, P('crate', 89.8, 16.6, [61], { sw: 22, sh: 6 }), ['bacs', 'fouiller', 'disquaire']);
        K.sandw(n, 83.0, 9.8, 'MIN', ['techno minimale', 'article']);
        RS(n, P('uxEasel', 71.4, 15.2, ['text', { w: 22, h: 26, legs: 'stand', seed: 4 }], { sw: 14, sh: 6 }), ['minimal techno', 'robert hood', 'article']);
        K.board(n, 88.8, 20.8, 41, ['robert hood', 'article']);
        K.arcade(n, 90.6, 9.6, '#d8d2c8');
        K.defi(n, 71.8, 21.0, 10);
        SEC(n, P('telescope', 90.2, 13.0, [], { sw: 14, sh: 6 }), ['jumelles', 'horizon']);
        K.chest(n, 86.8, 8.6, '#e8e4dc');
        K.npc(n, 79.4, 16.6, 'stand', { dir: 'up' }); K.npc(n, 83.2, 13.0, 'stand', { dir: 'left' });
        B.npc({ id: 'mnw', x: 78, y: 18, role: 'wander', area: [72, 16, 16, 4], seed: 930 });
        // second passage : escalier vers la Fonderie (cordon en haut, dans la galerie)
        B.rect(79, 21, 3, 1, M.PLAZA); B.stairs(79, 22, 3, 2); B.rect(79, 24, 3, 2, M.DIRT);
        B.gates.push({ req: N.techno, opens: n, x: 80.5, y: 21.6, kind: 'h', len: 104, label: zn(n) });
        B.zone({ x: 70, y: 0, w: 22, h: 22, name: zn(n), node: n });
      }
      /* ================= CARREAU DE LA MINE (Souterrains) et BASSIN DES ÉCHOS ================= */
      {
        const n = N.dubt;
        B.rect(92, 3, 24, 13, M.GRAVEL); B.rect(92, 16, 24, 6, M.GRAVEL);
        B.blob(103.5, 6.8, 8, 3.1, M.WATER, 0.25);
        B.rect(101, 9, 5, 4, M.WOOD);
        B.blob(95, 4, 3, 2, M.ROCK, 0.3, [M.GRAVEL]); B.blob(113, 4, 3, 2, M.ROCK, 0.3, [M.GRAVEL]);
        B.rect(104, 21, 3, 3, M.GRAVEL);
        // carreau : rails de wagonnets, lampes rouges, palettes
        B.decal(ART.rails(22 * T), 92.5 * T, 19.6 * T - 6, 0.9);
        for (const x of [95.6, 111.4]) B.prop('ecPallet', x, 18.4, [x | 0], { sw: 30, sh: 8 });
        B.prop('barrel', 98.2, 21.0, [], { sw: 14, sh: 6 }); B.prop('cableReel', 110.0, 21.2, [], { sw: 14, sh: 6 });
        for (const [x, y] of [[93.4, 17.2], [101.2, 17.2], [109.4, 17.2], [114.6, 17.2]]) { B.prop('lamp', x, y, ['classic'], { sw: 6, sh: 5 }); B.light(x * T, y * T - 40, 80, '#ff5a4a', 1.1, { night: true, flicker: 0.15 }); }
        B.sprite(106.4, 19.2, ART.signpost(['GALERIE', 'BASSIN']), { sw: 6, sh: 5 });
        B.zone({ x: 92, y: 16, w: 24, h: 6, name: zn(N.sous), node: N.sous });
        // séparations rocheuses
        K.rocksV(91.6, 0, 17.3); K.rocksV(91.6, 20.7, 22);
        K.rocksH(92, 103.7, 15.6); K.rocksH(107.1, 116, 15.6);
        B.gates.push({ req: N.techno, opens: N.mini, x: 91.6, y: 20.6, kind: 'v', len: 104, label: zn(N.mini) });
        B.gates.push({ req: N.techno, opens: n, x: 105.4, y: 15.8, kind: 'h', len: 104, label: zn(n) });
        // bassin
        const loop = B.sprite(103.5, 11.6, ART.ecTapeLoop(), { fps: 4, sw: 100, sh: 24, shadow: false });
        XP(n, loop, ['king tubby', 'basic channel', 'écoute guidée']);
        B.emitter({ kind: 'note', x: loop.x, y: loop.y - 110, rate: 0.6, spread: 40 });
        for (const [x, y] of [[99, 6], [104, 5], [108, 7], [101, 8], [106, 8.5]]) B.emitter({ kind: 'smoke', x: x * T, y: y * T, rate: 0.5 });
        C(n, O('streetsign', 93.8, 9.4, '#e8e4dc', 'BERLIN', { sw: 8, sh: 5 }), ['berlinoise', 'basic channel, à berlin']);
        C(n, P('vinylRack', 94.4, 13.8, [71, 44], { sw: 42, sh: 8 }), ['bac à disques', 'hard wax']);
        C(n, O('mixdesk', 112.4, 13.8, '', '', { sw: 44, sh: 8 }), ['table de mixage', 'héritage du dub']);
        C(n, O('well', 94.4, 5.8, '', '', { sw: 36, sh: 10 }), ['puits à écho', 'mille échos']);
        C(n, O('gong', 112.8, 8.4, '', '', { sw: 40, sh: 6 }), ['gong', 'motif dub techno']);
        C(n, O('reel', 108.6, 13.8, '', '', { sw: 34, sh: 8 }), ['magnétophone à bande', 'écho à bande']);
        const fog = O('fogmachine', 98.6, 13.8, '', '', { sw: 30, sh: 8 }); C(n, fog, ['machine à brouillard', 'souffle']);
        B.emitter({ kind: 'smoke', x: fog.x + 14, y: fog.y - 14, rate: 1.4 });
        K.board(n, 112.6, 4.0, 43, ['disquaire berlinois', 'catalogue']);
        K.sandw(n, 107.0, 14.8, 'DUB', ['dub techno', 'article']);
        RS(n, P('uxEasel', 99.8, 3.8, ['text', { w: 22, h: 26, legs: 'stand', seed: 6 }], { sw: 14, sh: 6 }), ['basic channel', 'king tubby', 'article']);
        RS(n, P('crate', 106.6, 3.6, [97], { sw: 22, sh: 6 }), ['dub techno', 'disque']);
        K.arcade(n, 114.6, 10.6, '#52f2ff');
        K.defi(n, 109.4, 3.6, 11);
        SEC(n, O('sticks', 96.6, 13.6, '', '', { sw: 22, sh: 6 }), ['baguettes']);
        K.chest(n, 114.6, 13.8, '#52a8ff');
        K.npc(n, 100.6, 12.8, 'stand', { dir: 'right' }); K.npc(n, 106.4, 12.0, 'stand', { dir: 'left' });
        for (const [k, col] of [[0, '#52a8ff'], [1, '#3fa7a0']]) B.light(103.5 * T, 7 * T, 70, col, 1, { night: true, move: t => ({ x: 103.5 * T + Math.sin(t * 0.5 + k * 3) * 160, y: 7 * T + Math.cos(t * 0.7 + k) * 40 }) });
        B.light(loop.x, loop.y - 60, 120, '#52a8ff', 0.5, { night: true, flicker: 0.1 });
        B.animal({ kind: 'duck', x: 98.5, y: 6.5, n: 2, spread: 30 });
        B.zone({ x: 92, y: 0, w: 24, h: 16, name: zn(n), node: n });
      }

      /* ================= OUEST : CLAIRIÈRE DU BREAK (plateau, à côté de la jungle) ================= */
      {
        const n = N.brk;
        B.rect(2, 24, 19, 15, M.GRASS);
        B.blob(11, 31, 8.5, 5.5, M.MEADOW, 0.3, [M.GRASS]);
        B.disc(11, 31.6, 3.4, M.DIRT, 0.7);
        B.path([[27, 30.8], [21, 31], [14.5, 31.4]], 2, M.DIRT);
        K.hedgeV(21.6, 22, 29.4); K.hedgeV(21.6, 32.8, 40);
        B.gates.push({ req: N.jungle, opens: n, x: 21.6, y: 32.6, kind: 'v', len: 104, label: zn(n) });
        const decks = B.sprite(11, 32.2, ART.ecTwinDecks(), { fps: 4.2, sw: 112, sh: 26 });
        C(n, decks, ['deux platines', 'deux disques pour un break']);
        B.emitter({ kind: 'note', x: decks.x, y: decks.y - 70, rate: 0.9, spread: 50 });
        const kit_ = O('drumkit', 4.6, 29.4, '', '', { sw: 50, sh: 10 }); C(n, kit_, ['batterie sous', 'qu’est-ce qu’un break', 'break ?']);
        B.light(kit_.x, kit_.y - 40, 70, '#fff2c8', 1.1, { night: true }); B.prop('lamp', 2.6, 27.6, ['arm'], { sw: 6, sh: 5 });
        C(n, P('uxEasel', 17.6, 26.8, ['sleeve', { w: 22, h: 22, legs: 'post', frame: '#d8a640', seed: 5 }], { sw: 20, sh: 6 }), ['disque funk', 'funky drummer']);
        C(n, O('splitdrum', 4.6, 34.8, '', '', { sw: 40, sh: 8 }), ['tambour fendu', 'rythme cassé']);
        C(n, P('uxPedestal', 16.6, 34.8, ['clock', '#d8a640'], { sw: 18, sh: 6 }), ['horloge à deux', 'plus lent que la jungle']);
        C(n, O('megaphone', 7.8, 37.4, '', '', { sw: 30, sh: 8 }), ['mégaphone', 'big beat']);
        C(n, O('carvedlog', 12.6, 37.6, '', '', { sw: 50, sh: 8 }), ['frise', 'du bronx à brighton']);
        K.board(n, 13.4, 25.6, 47, ['whosampled', 'reprennent']);
        XP(n, P('crate', 5.6, 25.8, [52], { sw: 22, sh: 6 }), ['bacs funk', 'disquaire', 'break']);
        P('crate', 6.8, 26.2, [53], { sw: 22, sh: 6 });
        K.poster(n, 9.0, 25.2, 37, 64, ['breakbeat', 'article']);
        K.sandw(n, 19.6, 37.2, 'BREAK', ['big beat', 'funky drummer', 'article']);
        K.juke(n, 2.8, 37.6, ['breakbeat', 'écoute']);
        K.arcade(n, 19.6, 34.4, '#7cc46a');
        K.defi(n, 17.6, 29.6, 12);
        SEC(n, O('bongos', 8.4, 33.8, '', '', { sw: 24, sh: 6 }), ['bongos']);
        K.chest(n, 16.0, 38.2, '#7cc46a');
        K.npc(n, 9.4, 30.0, 'stand', { dir: 'down' }); K.npc(n, 14.2, 35.0, 'stand', { dir: 'up' });
        K.ring('bkd', 11, 33.6, 4.2, 1.6, 3, 940, { a0: 0.5 });
        K.lamps([[3.2, 31.8], [19.4, 31.4]]);
        B.string(3 * T, 25 * T, 11 * T, 27 * T, { sag: 12 }); B.string(11 * T, 27 * T, 20 * T, 25 * T, { sag: 12 });
        B.zone({ x: 0, y: 22, w: 22, h: 19, name: zn(n), node: n });
      }
      /* ================= OUEST : SERRE IDM (au bord du lac) ================= */
      {
        const n = N.idm;
        B.rect(1, 42, 21, 25, M.GRASS);
        B.blob(14, 58, 6, 3, M.MEADOW, 0.3, [M.GRASS]); B.blob(4, 46, 3, 2, M.MEADOW, 0.3, [M.GRASS]);
        B.blob(6.4, 64.2, 5, 2.1, M.WATER, 0.25); B.rect(10, 65, 13, 3, M.WATER);
        B.path([[23, 43.6], [15, 44.2], [10.5, 46.4], [10.5, 53.2]], 1.8, M.GRAVEL);
        B.rect(5, 53, 12, 2, M.PLAZA);
        K.hedgeV(21.6, 45.2, 65.2);
        K.hedgeH(0, 10.4, 67.4, { flowers: { p: 0.2, cols: [PX.hex('#9fb8ff')] } });
        B.gates.push({ req: N.ambient, opens: n, x: 21.6, y: 45.0, kind: 'v', len: 104, label: zn(n) });
        const gh = B.sprite(10.6, 52.4, ART.ecGreenhouse(192), { sw: 190, sh: 92 });
        XP(n, gh, ['gaîté lyrique', 'expérimentale', 'concert']);
        B.light(gh.x, gh.y - 60, 160, '#9ae0c0', 0.5, { night: true, flicker: 0.1 });
        const clk = B.sprite(17.6, 50.8, ART.ecWonkyClock(), { fps: 3.3, sw: 24, sh: 8 });
        XP(n, clk, ['warp', 'trois artistes', 'catalogue']);
        C(n, O('label', 2.8, 56.4, '', '', { sw: 12, sh: 5 }), ['étiquette arrachée', 'nom qui fâche']);
        C(n, O('vinylpile', 6.2, 57.8, '', '', { sw: 28, sh: 8 }), ['pile de vinyles', 'warp, le label']);
        C(n, O('mask', 14.2, 55.6, '', '', { sw: 14, sh: 5 }), ['masque', 'aphex']);
        C(n, O('brokenbox', 18.6, 57.6, '', '', { sw: 32, sh: 8 }), ['démontée', 'rythme en morceaux']);
        C(n, O('cables', 10.6, 59.6, '', '', { sw: 36, sh: 8 }), ['câbles emmêlés', 'autechre']);
        C(n, O('tapedeck', 3.4, 60.6, '#3a3a44', '', { sw: 28, sh: 8 }), ['magnétophone à cassettes', 'boards of canada']);
        const arm = P('uxArmchair', 16.6, 61.4, ['#2f5f7a'], { sw: 20, sh: 8 }); C(n, arm, ['fauteuil et casque', 'électronique d’écoute']);
        B.prop('uxPedestal', 18.6, 61.6, ['lamp', '#8a8f9a', { ph: 8 }], { sw: 14, sh: 5 });
        K.board(n, 19.2, 46.6, 51, ['warp', 'label', 'article']);
        K.sandw(n, 13.2, 46.2, 'IDM', ['intelligent dance music', 'article']);
        RS(n, P('uxEasel', 4.4, 48.4, ['chart', { w: 26, h: 18, legs: 'stand', seed: 13 }], { sw: 14, sh: 6 }), ['aphex twin', 'article']);
        K.juke(n, 20.2, 63.8, ['warp', 'écoute']);
        K.arcade(n, 2.6, 52.2, '#7cc46a');
        K.defi(n, 19.0, 54.0, 13);
        SEC(n, P('uxPedestal', 13.6, 63.6, ['tv', '#6a6070'], { sw: 18, sh: 6 }), ['écran', 'spectrogramme']);
        K.chest(n, 8.4, 55.2, '#7cc46a');
        K.npc(n, 8.4, 54.4, 'stand', { dir: 'down' }); K.npc(n, 15.8, 52.8, 'stand', { dir: 'right' }); K.npc(n, 11.4, 57.4, 'wander', { area: [3, 55, 17, 6] });
        B.decal(ART.ecLily(7), 4 * T, 63.2 * T, 1);
        B.animal({ kind: 'duck', x: 6, y: 64.4, n: 2, spread: 30 });
        K.lamps([[5.2, 52.8], [16.2, 52.8], [12.2, 61.6]]);
        B.zone({ x: 0, y: 42, w: 22, h: 25, name: zn(n), node: n });
      }
      /* chemin de l'ouest vers les Collines des Archives */
      B.path([[OX + 1, 81.5], [10, 81.2], [0, 81.5]], 2.4, M.DIRT);
      B.sprite(3.4, 80.2, ART.signpost(['ARCHIVES ←']), { sw: 6, sh: 5 });
      R.exits.push({ x: 0, y: 79.5, w: 2, h: 4, to: 'musique-culture', label: 'Collines des Archives' });
      K.rocksV(OX - 0.4, 67.4, 79.6);

      /* ================= PLATEAU EST : FORGE HARDCORE ================= */
      {
        const n = N.hard;
        B.rect(117, 23, 40, 21, M.GRAVEL); B.rect(116, 40, 41, 3, M.ASPHALT); B.rect(124, 31, 22, 9, M.ASPHALT);
        B.blob(150, 34, 4, 3, M.ROCK, 0.3, [M.GRAVEL]);
        // mur côté Fonderie : fûts et palissade, passage gardé sur la route
        for (let y = 32.8; y < 40; y += 1.1) B.prop('barrel', 116.6, y, [], { solid: false, shadow: false });
        B.solid(116.6 * T - 9, 32 * T, 18, 7.95 * T);
        B.gates.push({ req: N.techno, opens: n, x: 116.6, y: 43.9, kind: 'v', len: 128, label: zn(n) });
        B.solid(116.6 * T - 9, 43.9 * T, 18, 20);
        const forge = B.building(118.4, 28.6, { w: 256, wallH: 84, roof: 'metal', roofRamp: 'rust', wall: 'brick', sign: 'FORGE', signStyle: 'neon', signColor: '#ff4a4a', door: 'shutter', doorW: 34, windows: 3, chimney: 1, extras: ['vents', 'pipes'], seed: 831 });
        XP(n, forge, ['préparer ses oreilles', 'rapide et forte']);
        B.emitter({ kind: 'smoke', x: 118.4 * T + 4 + 256 * 0.72 + 5, y: 28.6 * T - 150, rate: 1.4 });
        const thd = B.building(138.4, 28.6, { w: 288, wallH: 84, roof: 'flat', wall: 'concrete', wallColor: '#4a4a56', sign: 'THUNDERDOME', signStyle: 'neon', signColor: '#ff4fa0', door: 'double', windows: 2, extras: ['graffiti', 'vents', 'lights'], seed: 833 });
        XP(n, thd, ['gabber au frenchcore', 'compter les bpm', 'écoute guidée']);
        const ham = B.sprite(134.5, 35.4, ART.ecPowerHammer(), { fps: 6.67, sw: 76, sh: 20 });
        C(n, ham, ['pilon qui frappe', 'motif hardcore']);
        B.light(ham.x, ham.y - 40, 110, '#ff6a2a', 0.8, { night: true, flicker: 0.3 });
        B.emitter({ kind: 'fire', x: ham.x, y: ham.y - 40, rate: 3 });
        C(n, O('flag', 120.6, 33.0, '', '', { sw: 8, sh: 5 }), ['drapeau de rotterdam', 'gabber de rotterdam']);
        const anv = O('anvil', 128.6, 38.8, '', '', { sw: 36, sh: 8 }); C(n, anv, ['enclume', 'kick saturé']);
        B.emitter({ kind: 'smoke', x: anv.x - 4, y: anv.y - 30, rate: 1 });
        C(n, B.sprite(124.6, 34.6, ART.ecSpeedometer(), { fps: 3, sw: 14, sh: 6 }), ['compte-tours', 'course au tempo']);
        C(n, O('vacuum', 140.6, 38.8, '', '', { sw: 24, sh: 8 }), ['aspirateur', 'hoover']);
        C(n, O('tracksuit', 146.2, 33.6, '#3a4aa0', '', { sw: 20, sh: 6 }), ['survêtement', 'hakken']);
        C(n, O('twistedtree', 152.6, 38.8, '', '', { sw: 14, sh: 6 }), ['branches tordues', 'familles du hardcore']);
        K.board(n, 149.4, 30.4, 53, ['gabber', 'article']);
        K.sandw(n, 122.4, 39.2, 'BPM', ['hardcore', 'happy hardcore', 'article']);
        K.poster(n, 154.0, 33.0, 39, 64, ['hardcore', 'article']);
        K.arcade(n, 127.4, 31.6, '#ff4a4a');
        K.defi(n, 138.6, 39.4, 14);
        SEC(n, P('uxPedestal', 155.2, 38.8, ['stamp', '#d8a640'], { sw: 18, sh: 6 }), ['carte postale']);
        K.chest(n, 119.2, 37.2, '#ff4a4a');
        K.npc(n, 131.0, 38.2, 'stand', { dir: 'right' }); K.npc(n, 143.6, 35.2, 'stand', { dir: 'left' });
        K.crowd('hkd', 137.6, 35.0, 3, 2, 1.5, 950);
        B.prop('ecContainer', 152.6, 26.6, ['#3a6a8a', 3], { sw: 66, sh: 14 });
        B.prop('ecContainer', 129.8, 26.8, ['#b0503a', 2], { sw: 66, sh: 14 }); B.prop('ecContainer', 133.4, 27.6, ['#5a8a4a', 1], { sw: 66, sh: 14 });
        // mur d'enceintes autour du pilon
        for (const [x, y] of [[128.6, 33.2], [140.2, 33.2]]) { const sp = B.sprite(x, y, ART.speakerStack(), { fps: 6.67, sw: 36, sh: 12, shadow: false }); B.emitter({ kind: 'note', x: sp.x, y: sp.y - 70, rate: 1.2, spread: 14 }); B.light(sp.x, sp.y - 40, 70, '#ff4a4a', 0.6, { night: true, flicker: 0.3 }); }
        for (const [x, y] of [[126.2, 36.0], [142.6, 36.0]]) B.sprite(x, y, ART.speaker(1), { fps: 6.67, sw: 26, sh: 8 });
        B.prop('ecForklift', 149.6, 41.2, [], { sw: 30, sh: 8 }); B.prop('ecPallet', 145.4, 41.4, [3], { sw: 30, sh: 8 }); B.prop('ecPallet', 120.4, 41.6, [6], { sw: 30, sh: 8 });
        for (const [x, y] of [[119.4, 24.6], [136.2, 24.4], [155.4, 24.8], [146.8, 27.0], [148.6, 27.2], [121.6, 30.0], [137.2, 30.6]]) B.prop('barrel', x, y, [], { sw: 14, sh: 6 });
        for (const [x, y] of [[125.0, 41.8], [143.0, 41.8]]) { const f = B.sprite(x, y, { frames: ART.campfire().map(o => o.cv), glows: ART.campfire().map(o => o.glow), w: 24, h: 26, ax: 12, ay: 24 }, { fps: 8, sw: 18, sh: 8 }); B.light(f.x, f.y - 10, 90, '#ff9a4a', 0.8, { flicker: 0.12 }); B.emitter({ kind: 'fire', x: f.x, y: f.y - 12, rate: 3 }); }
        B.prop('cableReel', 131.0, 41.6, [], { sw: 14, sh: 6 }); B.prop('flightCase', 136.8, 41.6, [5], { sw: 26, sh: 8 });
        B.prop('ecWallChunk', 156.2, 29.2, [], { sw: 34, sh: 8 });
        B.string(118.4 * T, 28.6 * T - 60, 147.4 * T, 28.6 * T - 60, { sag: 30, cols: ['#ff4a4a', '#ffd84f', '#ffffff'] });
        for (const [k, col] of [[0, '#ff4a4a'], [1, '#ffffff'], [2, '#ff4a4a']]) B.light(134 * T, 36 * T, 60, col, 1.2, { night: true, flicker: 0.4, move: t => ({ x: 134 * T + Math.sin(t * 3.1 + k * 2) * 140, y: 36 * T + Math.cos(t * 2.3 + k) * 50 }) });
        K.lamps([[123, 39.6], [131.6, 39.6], [145, 39.6], [152, 39.6]]);
        B.poles([[117.6, 43.4], [128, 43.4], [140, 43.4], [154, 43.4]]);
        B.zone({ x: 116, y: 22, w: 42, h: 22, name: zn(n), node: n });
      }

      /* ================= RUE HOUSE PROLONGÉE ET FAMILLE HOUSE ================= */
      B.rect(OX + W0, 56, W - OX - W0, 3, M.BRICKP);
      B.rect(OX + W0, 59, 42, 1, M.GRASS);
      R.exits.push({ x: W - 2, y: 55.5, w: 2, h: 4, to: 'musique-sortir', label: 'Cité de la Nuit' });
      B.sprite(154.6, 55.4, ART.signpost(['CITÉ DE LA NUIT']), { sw: 6, sh: 5 });
      B.string(116 * T, 56 * T - 30, 157 * T, 56 * T - 30, { sag: 20 });
      K.lamps([[117.2, 59.6], [136.8, 59.6], [156.4, 59.6]]);
      // clôtures : façade sur rue (haies), murs latéraux, fond sur la route
      K.hedgeV(116.6, 45, 55.6); K.hedgeV(116.6, 59.6, 72.6); K.hedgeV(137, 45, 55.6); K.hedgeV(137, 59.6, 72.6);
      K.hedgeH(117, 124.8, 55.4); K.hedgeH(128.2, 137, 55.4); K.hedgeH(137, 145.4, 55.4); K.hedgeH(148.8, W, 55.4);
      K.hedgeH(117, 124.8, 60.1, { flowers: { p: 0.3, cols: [PX.hex('#ff8f3a')] } }); K.hedgeH(128.2, 137, 60.1, { flowers: { p: 0.3, cols: [PX.hex('#ff8f3a')] } });
      K.hedgeH(137, 145.4, 60.1, { flowers: { p: 0.3, cols: [PX.hex('#ffd84f')] } }); K.hedgeH(148.8, W, 60.1, { flowers: { p: 0.3, cols: [PX.hex('#ffd84f')] } });
      K.hedgeH(117, W, 72.6);
      // bord est de la carte : seules la rue House et la route des Platines y mènent
      B.solid((W - 1) * T, 44 * T, T, 11.5 * T); B.solid((W - 1) * T, 59.5 * T, T, 13.3 * T); B.solid((W - 1) * T, 76.8 * T, T, 7.5 * T);

      /* ---- SALON DEEP ---- */
      {
        const n = N.deep;
        B.rect(117, 46, 20, 9, M.WOOD);
        const club = B.building(117.4, 49.6, { w: 192, wallH: 84, roof: 'flat', wall: 'plaster', wallColor: '#5a2a3a', sign: 'DJOON', signStyle: 'neon', signColor: '#ffb86a', door: 'double', windows: 1, extras: ['lights', 'plants'], seed: 841 });
        XP(n, club, ['djoon', 'soirée house']);
        const rh = B.sprite(128.4, 50.4, ART.ecRhodes(), { sw: 64, sh: 12 });
        C(n, rh, ['piano électrique', 'accords venus du jazz']);
        B.light(rh.x - 2, rh.y - 86, 90, '#ffcf7a', 1.0, { night: true, flicker: 0.04 }); B.light(rh.x, rh.y - 40, 140, '#ff9a6a', 0.35, { flicker: 0.05 });
        B.emitter({ kind: 'note', x: rh.x, y: rh.y - 50, rate: 0.5, spread: 30 });
        C(n, O('grandclock', 124.6, 49.2, '', '', { sw: 20, sh: 6 }), ['horloge à balancier', 'tempo posé']);
        C(n, P('uxEasel', 133.2, 49.0, ['sleeve', { w: 22, h: 22, frame: '#d8a640', seed: 8 }], { sw: 20, sh: 6 }), ['mr. fingers', 'né à chicago']);
        C(n, B.sprite(126.6, 53.6, ART.ecCarpet(), { fps: 2, solid: false, shadow: false }), ['tapis de danse en velours', 'motif deep']);
        C(n, O('ribbonmic', 121.0, 52.6, '', '', { sw: 12, sh: 5 }), ['micro à ruban', 'voix soul']);
        C(n, P('uxEasel', 134.4, 52.8, ['map', { w: 30, h: 20, legs: 'post', seed: 12 }], { sw: 28, sh: 6 }), ['carte des états', 'héritiers']);
        C(n, P('bench', 121.6, 54.8, [], { sw: 32, sh: 6 }), ['banc de boulevard', 'touche française']);
        P('uxArmchair', 123.8, 52.2, ['#7a2a4a'], { sw: 20, sh: 8 }); P('uxArmchair', 130.2, 52.6, ['#2f4f7a'], { sw: 20, sh: 8 });
        K.juke(n, 131.6, 54.8, ['larry heard', 'écoute guidée', 'carnet']);
        K.board(n, 135.4, 54.6, 57, ['deep house', 'article']);
        K.sandw(n, 118.4, 54.6, 'DEEP', ['deep house', 'larry heard', 'article']);
        RS(n, P('vinylRack', 118.8, 52.0, [81, 40], { sw: 38, sh: 8 }), ['larry heard', 'disque']);
        K.arcade(n, 136.0, 50.0, '#ffb86a');
        K.defi(n, 131.0, 47.4, 15);
        SEC(n, P('uxPedestal', 125.6, 54.6, ['disc', '#2a2630', { plinth: 'wood' }], { sw: 18, sh: 6 }), ['disque sous verre']);
        K.chest(n, 120.8, 49.8, '#8a2a4a');
        K.npc(n, 128.4, 51.4, 'stand', { dir: 'up' }); K.npc(n, 133.0, 51.0, 'stand', { dir: 'left' });
        B.npc({ id: 'dps1', x: 123.8, y: 52.5, role: 'sit', seed: 960 }); B.npc({ id: 'dps2', x: 130.2, y: 52.9, role: 'sit', seed: 961 });
        K.crowd('dpd', 125.6, 53.4, 2, 1, 1.4, 962, 'heart');
        B.gates.push({ req: N.house, opens: n, x: 126.5, y: 55.8, kind: 'h', len: 104, label: zn(n) });
        B.zone({ x: 116, y: 44, w: 21, h: 12, name: zn(n), node: n });
      }
      /* ---- ATELIER ACIDE ---- */
      {
        const n = N.acid;
        B.rect(137, 46, 20, 9, M.ASPHALT); B.rect(137, 53, 20, 2, M.BRICKP);
        const bA = B.building(137.6, 49.6, { w: 192, wallH: 84, roof: 'flat', wall: 'brick', sign: 'ACID', signStyle: 'neon', signColor: '#ffd84f', door: 'single', windows: 2, extras: ['graffiti', 'posters'], seed: 851 });
        XP(n, bA, ['rex club', 'soirée acid', 'guetter']);
        const b303 = B.sprite(147.2, 51.6, ART.ecGiant303(), { fps: 4.13, sw: 96, sh: 16 });
        XP(n, b303, ['acid tracks', 'suivre le filtre', 'écoute guidée']);
        B.light(b303.x, b303.y - 30, 90, '#ffd84f', 0.6, { night: true, flicker: 0.1 });
        B.emitter({ kind: 'note', x: b303.x, y: b303.y - 60, rate: 0.8, spread: 40 });
        for (const [x, s] of [[152.8, 2], [155.6, 5]]) B.prop('uxEasel', x, 49.6, ['smiley', { w: 28, h: 24, legs: 'wall', seed: s }], { sw: 34, sh: 8 });
        C(n, O('vitrine', 144.0, 49.8, '', '', { sw: 36, sh: 8 }), ['vitrine de brocante', 'échec devenu culte']);
        C(n, O('switch2', 152.4, 52.6, '', '', { sw: 14, sh: 5 }), ['sélecteur', 'dent de scie']);
        C(n, O('knobs', 155.2, 53.0, '', '', { sw: 44, sh: 8 }), ['gros boutons', 'boutons qui font crier']);
        C(n, O('score', 139.0, 52.8, '', '', { sw: 20, sh: 6 }), ['partition gribouillée', 'liées et glissées']);
        C(n, P('uxPedestal', 141.6, 54.6, ['disc', '#c03a3a', { plinth: 'wood' }], { sw: 18, sh: 6 }), ['étiquette trax', 'phuture']);
        C(n, O('tshirt', 144.6, 54.4, '', '', { sw: 18, sh: 6 }), ['t-shirt au smiley', 'été de l’amour']);
        C(n, O('bighand', 150.4, 54.8, '', '', { sw: 30, sh: 8 }), ['main géante', 'geste acid']);
        RS(n, P('crate', 152.6, 55.0, [77], { sw: 22, sh: 6 }), ['disque acid', 'disquaire', 'chercher']);
        K.sandw(n, 138.8, 54.8, 'ACID', ['acid house', 'article']);
        K.poster(n, 141.6, 49.9, 29, 64, ['roland tb-303', 'second summer', 'article']);
        K.board(n, 155.6, 50.4, 59, ['second summer of love', 'article']);
        K.arcade(n, 147.8, 54.8, '#ffd84f');
        K.defi(n, 145.4, 47.2, 16);
        SEC(n, O('sax', 156.4, 47.8, '', '', { sw: 14, sh: 5 }), ['sitar']);
        K.chest(n, 156.4, 55.0, '#ffd84f');
        K.npc(n, 147.4, 53.2, 'dancer', {}); K.npc(n, 142.2, 52.4, 'stand', { dir: 'right' });
        K.crowd('acd', 146.0, 53.4, 2, 1, 1.4, 970);
        K.spots(147, 53, ['#ffd84f', '#7cc46a'], 4, 1.2, 1.4);
        B.gates.push({ req: N.house, opens: n, x: 147.1, y: 55.8, kind: 'h', len: 104, label: zn(n) });
        B.zone({ x: 137, y: 44, w: 21, h: 12, name: zn(n), node: n });
      }
      /* ---- COUR DES TAMBOURS ---- */
      {
        const n = N.afro;
        B.rect(117, 61, 20, 11, M.SAND); B.disc(126.5, 67.2, 5, M.DIRT, 0.6);
        const bb = B.sprite(126.5, 70.2, ART.ecBaobab(), { sw: 56, sh: 18 });
        XP(n, bb, ['radio nova', 'percussions africaines']);
        B.emitter({ kind: 'note', x: bb.x, y: bb.y - 90, rate: 1, spread: 60 });
        B.light(bb.x, bb.y - 60, 140, '#ffb86a', 0.6, { night: true, flicker: 0.08 });
        C(n, O('congas', 120.0, 64.8, '', '', { sw: 34, sh: 8 }), ['congas peintes', 'motif afro']);
        C(n, O('drumrug', 121.2, 69.0, '', '', { sw: 30, sh: 6 }), ['tambour sur un tapis', 'rythmes africains']);
        C(n, O('stools', 131.6, 69.2, '', '', { sw: 50, sh: 8 }), ['tabourets', 'polyrythmie']);
        C(n, B.sprite(134.4, 71.2, ART.van('#e8c040'), { sw: 70, sh: 14 }), ['minibus', 'kwaito']);
        C(n, O('cup', 121.8, 62.6, '', '', { sw: 30, sh: 6 }), ['tasse de café', 'black coffee']);
        C(n, O('choir', 133.4, 64.6, '', '', { sw: 56, sh: 10 }), ['estrade de chorale', 'appel et réponse']);
        const met = B.sprite(130.4, 62.4, ART.metronome(), { fps: 0, sw: 30, sh: 10 });
        met.frameFn = t => ART.metronome().frames[Math.round((Math.sin(t * 122 / 60 * Math.PI) + 1) * 4)];
        C(n, met, ['tambour-métronome', 'tempo qui roule']);
        K.poster(n, 118.6, 61.4, 41, 64, ['afro house', 'article']);
        K.juke(n, 136.0, 62.6, ['black coffee', 'écoute guidée', 'percussion']);
        K.board(n, 118.6, 71.4, 61, ['kwaito', 'article']);
        K.sandw(n, 123.8, 71.6, 'AFRO', ['afro house', 'black coffee', 'article']);
        K.arcade(n, 135.8, 67.6, '#ff8f3a');
        K.defi(n, 117.9, 67.0, 17);
        SEC(n, O('sax', 129.6, 71.2, '', '', { sw: 14, sh: 5 }), ['saxophone']);
        K.chest(n, 125.2, 63.0, '#ff8f3a');
        K.npc(n, 126.6, 64.4, 'stand', { dir: 'down' }); K.npc(n, 123.4, 66.6, 'dancer', {}); K.npc(n, 129.8, 66.4, 'dancer', {});
        K.crowd('afd', 123.8, 68.0, 3, 1, 2.6, 980);
        for (const [x0, y0, x1, y1] of [[117.4, 61.2, 126.5, 64.2], [126.5, 64.2, 136.4, 61.2]]) B.string(x0 * T, y0 * T - 40, x1 * T, y1 * T - 80, { sag: 14, cols: ['#e8c040', '#c8503a', '#2a7a4a', '#ff8f3a'] });
        B.animal({ kind: 'pigeon', x: 120, y: 66.5, n: 3, spread: 40 });
        B.gates.push({ req: N.house, opens: n, x: 126.5, y: 60.3, kind: 'h', len: 104, label: zn(n) });
        B.zone({ x: 116, y: 60, w: 21, h: 13, name: zn(n), node: n });
      }
      /* ---- TERRASSE AMAPIANO ---- */
      {
        const n = N.ama;
        B.rect(137, 61, 20, 11, M.WOOD);
        const ld = B.sprite(147.2, 66.4, ART.ecLogDrum(), { sw: 96, sh: 12 });
        C(n, ld, ['tronc creusé', 'la log drum']);
        B.emitter({ kind: 'note', x: ld.x, y: ld.y - 50, rate: 0.9, spread: 40 });
        B.light(ld.x, ld.y - 20, 120, '#ff9a4a', 0.7, { night: true, flicker: 0.06 });
        C(n, O('upright', 139.8, 63.6, '', '', { sw: 46, sh: 10 }), ['piano droit', 'les pianos']);
        C(n, O('shaker', 143.4, 63.0, '', '', { sw: 14, sh: 5 }), ['shaker', 'motif amapiano']);
        C(n, O('deckchair', 151.8, 70.0, '', '', { sw: 36, sh: 6 }), ['chaise longue', 'plus lent que le house']);
        C(n, O('roottree', 155.2, 64.0, '', '', { sw: 12, sh: 6 }), ['trois racines', 'mélange de racines']);
        C(n, O('crown', 150.8, 63.2, '', '', { sw: 18, sh: 6 }), ['couronne', 'scorpion kings']);
        C(n, P('ecGramophone', 142.6, 70.2, [], { sw: 22, sh: 8 }), ['trophée en forme de gramophone', 'grammy']);
        P('ecObj', 154.4, 70.2, ['deckchair', '#ff8f3a', ''], { sw: 36, sh: 6 });
        P('cafeTable', 146.8, 69.6, ['#ff8f3a'], { sw: 24, sh: 8 }); P('cafeTable', 139.4, 67.8, ['#3fa7a0'], { sw: 24, sh: 8 });
        K.juke(n, 138.6, 70.6, ['water', 'log drum', 'écoute guidée']);
        K.morris(n, 156.4, 67.6, 63, ['set amapiano filmé', 'danseurs']);
        K.sandw(n, 153.4, 62.0, 'PIANO', ['amapiano', 'kabza', 'article']);
        K.poster(n, 145.2, 61.4, 43, 64, ['kwaito', 'amapiano', 'article']);
        RS(n, P('vinylRack', 141.0, 61.8, [93, 40], { sw: 38, sh: 8 }), ['kabza de small', 'disque']);
        K.arcade(n, 156.4, 62.6, '#ff8f3a');
        K.defi(n, 149.6, 71.6, 18);
        SEC(n, P('ecLectern', 141.6, 66.2, [], { sw: 18, sh: 6 }), ['pupitre', 'dictionnaire']);
        K.chest(n, 145.0, 71.4, '#ff8f3a');
        K.npc(n, 147.2, 67.6, 'stand', { dir: 'down' }); K.npc(n, 150.6, 68.6, 'dancer', {});
        K.crowd('amd', 149.0, 67.2, 3, 2, 1.5, 990, 'heart');
        B.string(137.4 * T, 61.4 * T - 50, 157 * T, 61.4 * T - 50, { sag: 26, cols: ['#ffb86a', '#ff8f3a', '#ffd84f'] });
        B.light(147 * T, 64 * T, 220, '#ff8f3a', 0.35, {});
        B.gates.push({ req: N.house, opens: n, x: 147.1, y: 60.3, kind: 'h', len: 104, label: zn(n) });
        B.zone({ x: 137, y: 60, w: 21, h: 13, name: zn(n), node: n });
      }
      /* ---- ROUTE DES PLATINES ET CERCLE FOOTWORK ---- */
      B.path([[OX + W0 - 1, 74.5], [W, 74.5]], 3, M.COBBLE);
      R.exits.push({ x: W - 2, y: 72.5, w: 2, h: 5, to: 'musique-mixer', label: 'Plateau des Platines' });
      B.sprite(154.8, 72.6, ART.signpost(['PLATINES →']), { sw: 6, sh: 5 });
      B.poles([[118, 76.4], [130, 76.4], [142, 76.4], [154, 76.4]]);
      {
        const n = N.foot;
        B.rect(117, 77, 40, 7, M.ASPHALT);
        for (let x = 118; x < 156; x += 2.6) if (x < 131 || x > 143) B.decal(K.stripe(3, 40, '#e8e2d0'), x * T, 77.6 * T, 0.7);
        const cc = ART.ecChalkCircle(70); B.decal(cc, 137 * T - cc.width / 2, 80.6 * T - cc.height / 2, 1);
        K.fenceH(117, 134.8, 76.9); K.fenceH(138.2, W, 76.9); K.fenceH(117, W, 83.7);
        K.hedgeV(116.6, 77, 83.7);
        B.gates.push({ req: N.house, opens: n, x: 136.5, y: 77.0, kind: 'h', len: 104, label: zn(n) });
        C(n, O('streetsign', 118.6, 80.2, '#2f4f8f', 'CHICAGO', { sw: 8, sh: 5 }), ['plaque de rue de chicago', 'ghetto house']);
        C(n, O('stopwatch', 123.2, 83.0, '', '', { sw: 12, sh: 5 }), ['chronomètre de course', '160 bpm']);
        C(n, O('sneaker', 132.0, 83.0, '#e25a5a', '', { sw: 24, sh: 5 }), ['basket usée', 'kicks qui trébuchent']);
        C(n, O('chalkbucket', 141.6, 82.6, '', '', { sw: 14, sh: 5 }), ['cercle de craie', 'pour danseurs']);
        C(n, O('tapedeck', 126.6, 79.2, '', '', { sw: 28, sh: 8 }), ['magnétophone à cassette', 'voix en boucle']);
        C(n, O('parcel', 147.6, 80.0, '', '', { sw: 24, sh: 8 }), ['caisse de disques expédiée', 'bangs & works']);
        C(n, O('cap', 151.2, 83.0, '#2c2c3a', '', { sw: 16, sh: 5 }), ['casquette', 'teklife']);
        const bx = P('boombox', 134.0, 83.0, [], { sw: 24, sh: 6 }); XP(n, bx, ['double cup', 'écoute guidée', 'dj rashad']);
        B.emitter({ kind: 'note', x: bx.x, y: bx.y - 24, rate: 0.9 });
        K.morris(n, 129.6, 78.2, 65, ['bangs & works', 'compilation', 'compter']);
        K.sandw(n, 151.6, 78.0, 'BPM', ['footwork', 'ghetto house', 'article']);
        K.poster(n, 155.6, 81.2, 45, 64, ['dj rashad', 'article']);
        RS(n, P('crate', 140.6, 78.0, [95], { sw: 22, sh: 6 }), ['ghetto house', 'disque']);
        K.arcade(n, 118.2, 83.0, '#ff4a4a');
        K.defi(n, 145.0, 82.8, 19);
        SEC(n, O('parcel', 121.0, 78.4, '#c03a3a', 'timbre', { sw: 24, sh: 8 }), ['carton', 'timbré']);
        K.chest(n, 156.0, 78.2, '#e25a5a');
        B.prop('car', 122.4, 81.6, ['#4f7fe0', 7], { sw: 56, sh: 12 }); B.prop('car', 152.4, 80.8, ['#ffd84f', 8], { sw: 56, sh: 12 });
        K.npc(n, 135.6, 80.8, 'dancer', {}); K.npc(n, 138.8, 80.2, 'dancer', {});
        K.ring('fwd', 137, 80.8, 3.4, 1.7, 6, 1000, { a0: 0.4, bubble: 'note' });
        K.lamps([[124.6, 77.6], [149.0, 77.6]]);
        { const ns = B.prop('ecNeon', 131.6, 80.6, ['TEKLIFE', '#ff4a4a'], { sw: 8, sh: 5 }); B.light(ns.x, ns.y - 30, 60, '#ff4a4a', 0.7, { night: true, flicker: 0.06 }); }
        B.zone({ x: 116, y: 76, w: 42, h: 8, name: zn(n), node: n });
      }

      /* ================= FAUBOURG DES NUITS (au sud des voies) ================= */
      B.rect(OX, 90, W - OX, 18, M.GRASS);
      for (let x = OX + 0.6; x < W - 1; x += 1.4) B.bush(x, 107.7, { r: rng.int(8, 10), wide: 1.3, walk: true });
      B.solid(OX * T, 107 * T, (W - OX) * T, T);
      B.rect(23, 94, 99, 4, M.ASPHALT); B.rect(23, 93, 99, 1, M.PLAZA); B.rect(23, 98, 99, 1, M.PLAZA);
      for (let x = 25; x < 120; x += 3) B.decal(K.stripe(40, 3, '#e8d880'), x * T, 95.9 * T, 0.6);
      B.rect(72, 89, 5, 5, M.ASPHALT);
      B.rect(0, 90, OX, 18, M.FOREST);
      K.rocksV(OX - 0.4, 89.5, 107);
      /* ---- TERRAIN VAGUE ELECTRO ---- */
      {
        const n = N.electro;
        B.rect(23, 90, 30, 3, M.GRAVEL); B.rect(23, 99, 30, 8, M.GRAVEL);
        B.blob(37, 103, 8, 3, M.ASPHALT, 0.4, [M.GRAVEL]); B.blob(27, 105, 3, 1.4, M.DIRT, 0.4, [M.GRAVEL]); B.blob(47, 101, 3, 1.6, M.DIRT, 0.4, [M.GRAVEL]);
        const g808 = B.sprite(37, 103.4, ART.ecGiant808(), { fps: 4.2, sw: 124, sh: 16 });
        C(n, g808, ['boîte à rythmes géante', 'tr-808']);
        B.emitter({ kind: 'note', x: g808.x, y: g808.y - 60, rate: 0.9, spread: 60 });
        B.light(g808.x, g808.y - 30, 120, '#ff8f3a', 0.6, { night: true, flicker: 0.15 });
        C(n, O('badsign', 24.8, 92.6, '', '', { sw: 30, sh: 6 }), ['panneau mal traduit', 'electro ou électro']);
        B.prop('ecGraffitiWall', 29.6, 92.6, [4], { sw: 72, sh: 8 });
        C(n, P('boombox', 32.4, 92.9, [], { sw: 24, sh: 6 }), ['boombox sur un muret', 'planet rock']);
        C(n, O('cardboard', 30.6, 105.6, '', '', { sw: 44, sh: 8 }), ['cartons de breakdance', 'rythme electro']);
        C(n, O('tinrobot', 43.2, 101.8, '', '', { sw: 20, sh: 6 }), ['robot en tôle', 'voix de robots']);
        C(n, O('factorymodel', 48.0, 105.2, '', '', { sw: 44, sh: 8 }), ['maquette', 'usine de detroit']);
        C(n, O('diving', 26.6, 101.6, '', '', { sw: 26, sh: 8 }), ['scaphandre', 'drexciya']);
        K.morris(n, 49.4, 92.4, 67, ['planet rock', 'écoute guidée', 'kraftwerk']);
        K.board(n, 40.8, 92.4, 69, ['juste debout', 'battle', 'popping']);
        K.sandw(n, 24.4, 99.8, '808', ['electro', 'article']);
        K.poster(n, 51.2, 100.8, 47, 64, ['planet rock', 'roland tr-808', 'article']);
        K.juke(n, 23.8, 105.2, ['electro', 'écoute']);
        K.arcade(n, 36.0, 92.8, '#ffd84f');
        K.defi(n, 44.6, 106.2, 20);
        SEC(n, O('belljar', 51.6, 104.2, '', '', { sw: 18, sh: 6 }), ['transistor', 'cloche']);
        K.chest(n, 28.8, 99.6, '#e8c84a');
        K.npc(n, 33.6, 101.6, 'dancer', {}); K.npc(n, 40.4, 105.4, 'stand', { dir: 'left' });
        K.crowd('eld', 32.6, 105.0, 3, 1, 1.6, 1010);
        B.prop('ecPallet', 46.6, 99.8, [9], { sw: 30, sh: 8 }); B.prop('barrel', 24.6, 103.2, [], { sw: 14, sh: 6 });
        B.sprite(43.0, 92.8, ART.fence(4, 'metal'), { sw: 4 * 32, sh: 6, sx: 64, shadow: false });
        B.prop('ecContainer', 50.6, 105.6, ['#8a6a3a', 1], { sw: 66, sh: 14 });
        B.prop('car', 27.8, 92.8, ['#6a6a7a', 9], { sw: 56, sh: 12 });
        for (const [x, y] of [[33.4, 100.2], [44.4, 103.4], [29.6, 103.4]]) B.sprite(x, y, ART.rock(x | 0, 9), { sw: 20, sh: 6 });
        for (let k = 0; k < 40; k++) { const x = 23.5 + rng() * 29, y = 99.4 + rng() * 7.2; const tf = ART.tuft(rng.int(1, 30), true); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.8, ax: 5, ay: tf.h - 1, z: -6 }); }
        B.string(23 * T, 99 * T - 30, 52 * T, 99 * T - 30, { sag: 30, cols: ['#ffd84f', '#ff8f3a', '#52f2ff'] });
        K.lamps([[27.6, 99.2], [46.2, 99.2]]);
        { const ns = B.prop('ecNeon', 38.6, 99.6, ['ROBOTS', '#ffd84f'], { sw: 8, sh: 5 }); B.light(ns.x, ns.y - 30, 60, '#ffd84f', 0.7, { night: true, flicker: 0.06 }); }
        K.spots(37, 104.6, ['#ff8f3a', '#ffd84f', '#52f2ff'], 4, 1.2);
        B.zone({ x: 22, y: 89, w: 31, h: 19, name: zn(n), node: n });
      }
      /* ---- BOULEVARD NÉON (synthwave) ---- */
      {
        const n = N.synth;
        B.rect(53, 99, 38, 8, M.PLAZA); B.rect(53, 90, 19, 3, M.PLAZA); B.rect(77, 90, 14, 3, M.PLAZA);
        const sun = B.sprite(74.5, 106.2, ART.ecStripeSun(), { sw: 150, sh: 6, shadow: false });
        XP(n, sun, ['drive', 'bande originale', 'écoute guidée']);
        B.light(sun.x, sun.y - 70, 160, '#ff5a9a', 0.7, { night: true, flicker: 0.05 });
        const vc = B.building(54.6, 93.2, { w: 224, wallH: 70, roof: 'flat', wall: 'concrete', wallColor: '#2a2a44', sign: 'VIDEO CLUB', signStyle: 'neon', signColor: '#ff4fa0', shop: true, door: 'glass', awning: '#52f2ff', awningW: 60, extras: ['lights'], seed: 861 });
        XP(n, vc, ['film des années 1980', 'synthé']);
        const motel = B.building(80.2, 93.2, { w: 256, wallH: 70, roof: 'flat', wall: 'plaster', wallColor: '#d890b8', sign: 'NEON MOTEL', signStyle: 'neon', signColor: '#52f2ff', door: 'glass', windows: 3, extras: ['lights', 'ac'], seed: 863 });
        RS(n, motel, ['kavinsky', 'synthwave', 'article']);
        const pcols = ['#ff4fa0', '#52f2ff', '#a66bff'];
        [[63.2, 93.2], [68.6, 93.2], [78.6, 93.2], [55.4, 99.6], [61.6, 99.6], [67.8, 99.6], [81.2, 99.6], [87.4, 99.6]].forEach(([x, y], k) => { const p = B.sprite(x, y, ART.ecNeonPalm(pcols[k % 3]), { sw: 12, sh: 6 }); B.light(p.x, p.y - 80, 70, pcols[k % 3], 0.6, { night: true }); });
        C(n, O('vcr', 58.6, 102.0, '', '', { sw: 34, sh: 8 }), ['magnétoscope', 'nostalgie rêvée']);
        const arcC = P('arcade', 65.8, 92.8, ['#52f2ff'], { sw: 22, sh: 8 }); C(n, arcC, ['borne d', 'outrun']); B.light(arcC.x, arcC.y - 30, 44, '#52f2ff', 0.5, { night: true });
        C(n, P('car', 62.4, 104.0, ['#e8303a', 2], { sw: 56, sh: 12 }), ['moteur de voiture de sport', 'basse arpégée']);
        C(n, O('snare', 84.6, 102.0, '', '', { sw: 24, sh: 6 }), ['caisse claire chromée', 'années 1980']);
        C(n, O('jacket', 88.2, 104.4, '', '', { sw: 18, sh: 6 }), ['veste blanche', 'scorpion', 'kavinsky']);
        C(n, P('uxEasel', 70.2, 102.0, ['flyer', { w: 24, h: 30, legs: 'post', seed: 3, lit: true }], { sw: 22, sh: 6 }), ['affiche de concert', 'scène très française']);
        const pr = O('projector', 79.4, 102.4, '', '', { sw: 24, sh: 8 }); C(n, pr, ['projecteur de cinéma', 'racines au cinéma']);
        B.light(pr.x + 20, pr.y - 30, 50, '#fff2c8', 0.8, { night: true, flicker: 0.2 });
        K.sandw(n, 66.4, 99.8, 'RETRO', ['synthwave', 'gated reverb', 'article']);
        K.poster(n, 89.0, 92.6, 49, 64, ['gated reverb', 'kavinsky', 'article']);
        K.arcade(n, 68.0, 92.8, '#ff4fa0');
        K.defi(n, 84.8, 105.8, 21);
        SEC(n, P('car', 55.8, 105.8, ['#7a2a2a', 5], { sw: 56, sh: 12 }), ['épave']);
        K.chest(n, 90.2, 106.0, '#ff4fa0');
        K.npc(n, 73.0, 101.4, 'stand', { dir: 'down' }); K.npc(n, 65.4, 104.6, 'wander', { area: [55, 99.5, 32, 5] });
        K.crowd('swd', 71.6, 104.0, 3, 1, 1.4, 1020, 'heart');
        K.lamps([[57.6, 98.8], [76.8, 98.8], [90.4, 98.8]], 'arm');
        { const ns = B.prop('ecNeon', 53.8, 100.2, ['OUTRUN', '#52f2ff'], { sw: 8, sh: 5 }); B.light(ns.x, ns.y - 30, 60, '#52f2ff', 0.7, { night: true, flicker: 0.06 }); } { const ns = B.prop('ecNeon', 70.6, 92.9, ['SUNSET', '#ff4fa0'], { sw: 8, sh: 5 }); B.light(ns.x, ns.y - 30, 60, '#ff4fa0', 0.7, { night: true, flicker: 0.06 }); }
        B.zone({ x: 53, y: 89, w: 38, h: 19, name: zn(n), node: n });
      }
      /* ---- AVENUE DISCO ---- */
      {
        const n = N.disco;
        B.rect(91, 90, 31, 3, M.PLAZA); B.rect(91, 99, 31, 8, M.PLAZA); B.rect(97, 99, 17, 6, M.DANCE);
        const gar = B.building(91.6, 93.2, { w: 224, wallH: 84, roof: 'flat', wall: 'brick', sign: 'GARAGE', signStyle: 'neon', signColor: '#ffd84f', door: 'double', doorW: 26, windows: 2, extras: ['lights'], seed: 871 });
        C(n, gar, ['enseigne de club', 'clubs de new york']);
        const st = B.building(106.0, 93.2, { w: 256, wallH: 84, roof: 'flat', wall: 'concrete', wallColor: '#4a2a4a', sign: 'STUDIO', signStyle: 'neon', signColor: '#ff4fa0', door: 'double', doorW: 26, windows: 2, extras: ['lights', 'banner'], seed: 873, bannerColor: '#ffd84f' });
        XP(n, st, ['maxi 45 tours', 'disquaire', 'chercher']);
        const mb = B.sprite(105.0, 104.8, ART.ecMirrorBall(), { fps: 5, sw: 104, sh: 6, shadow: false });
        XP(n, mb, ['i feel love', 'annonce la house', 'écoute guidée']);
        B.solid((105 - 1.4) * T - 6, 104.6 * T - 8, 10, 8); B.solid((105 + 1.4) * T - 6, 104.6 * T - 8, 10, 8);
        B.light(mb.x, mb.y - 100, 90, '#fff6e8', 0.9, { night: true, flicker: 0.2 });
        K.spots(105, 102.6, ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff'], 6, 1.8);
        C(n, O('sparklebass', 94.6, 101.8, '', '', { sw: 14, sh: 5 }), ['basse électrique', 'paillettes']);
        C(n, O('cymbal', 116.2, 101.4, '', '', { sw: 20, sh: 5 }), ['cymbale dorée', 'charley ouvert']);
        C(n, O('modular', 118.4, 105.4, '', '', { sw: 48, sh: 8 }), ['synthé modulaire', 'moroder']);
        C(n, O('giantdisc', 93.6, 105.6, '', '', { sw: 40, sh: 6 }), ['disque géant', 'maxi 45']);
        C(n, O('brokencrate', 116.4, 92.8, '', '', { sw: 34, sh: 8 }), ['disques brisés', 'fin du disco']);
        const db = B.sprite(119.6, 93.0, ART.ecDiscoBall(), { fps: 4, sw: 14, sh: 6 }); C(n, db, ['boule à facettes neuve', 'nu-disco']);
        B.light(db.x, db.y - 40, 60, '#e0f0ff', 0.8, { night: true, flicker: 0.3 });
        K.sandw(n, 99.4, 99.6, 'DISCO', ['disco', 'nu-disco', 'article']);
        K.juke(n, 114.8, 99.8, ['i feel love', 'disco']);
        K.board(n, 121.0, 100.4, 71, ['nu-disco', 'article']);
        K.arcade(n, 99.8, 92.8, '#ffd84f');
        K.defi(n, 96.4, 106.4, 22);
        SEC(n, O('velvetrope', 102.8, 93.4, '', '', { sw: 48, sh: 6 }), ['cordon', 'velours']);
        K.chest(n, 120.6, 106.2, '#ffd84f');
        K.npc(n, 101.6, 101.8, 'dancer', {}); K.npc(n, 110.6, 99.6, 'stand', { dir: 'down' });
        K.crowd('dcd', 98.6, 100.4, 6, 2, 2.6, 1030, 'heart');
        B.string(91.8 * T, 93 * T - 90, 121 * T, 93 * T - 90, { sag: 16, cols: ['#ffd84f', '#fff6e8'] });
        K.lamps([[92.4, 98.8], [121.4, 98.8]], 'arm');
        { const ns = B.prop('ecNeon', 110.8, 106.0, ['DISCO', '#ffd84f'], { sw: 8, sh: 5 }); B.light(ns.x, ns.y - 30, 60, '#ffd84f', 0.7, { night: true, flicker: 0.06 }); }
        B.zone({ x: 91, y: 89, w: 31, h: 19, name: zn(n), node: n });
      }
      /* ---- MONT DES MONTÉES (trance) ---- */
      {
        const n = N.trance;
        B.rect(122, 90, W - 123, 17, M.MEADOW);
        B.heightRect(124, 89, 32, 13, 2); B.heightRect(131, 89, 18, 7, 4);
        B.rect(131, 89, 18, 7, M.SCREE); B.disc(139.5, 92.6, 2.8, M.PLAZA, 0.6);
        B.rect(122, 102, W - 123, 6, M.GRASS);
        B.path([[121, 96], [122.6, 104.6], [W - 2, 104.6]], 2.4, M.DIRT);
        B.path([[129.5, 101], [131, 98.6], [139, 98.4], [145.5, 97.4]], 2, M.DIRT);
        B.stairs(128, 102, 3, 2); B.stairs(144, 96, 3, 2);
        const lh = B.sprite(139.5, 94.2, ART.ecLighthouse(), { fps: 4, sw: 36, sh: 12 });
        XP(n, lh, ['a state of trance', 'chaque montée']);
        for (const [k, col] of [[0, '#a66bff'], [1, '#52f2ff'], [2, '#78ff8a']]) B.light(139.5 * T, 98 * T, 70, col, 1.1, { night: true, move: t => ({ x: 139.5 * T + Math.sin(t * 0.9 + k * 2.1) * 360, y: 98 * T + Math.cos(t * 0.7 + k) * 90 }) });
        B.light(lh.x, lh.y - 150, 120, '#fff2c8', 0.8, { night: true, flicker: 0.05 });
        C(n, O('spiral', 125.6, 106.4, '', '', { sw: 24, sh: 8 }), ['escalier en spirale', 'la montée']);
        C(n, O('crystalmetro', 134.4, 93.6, '', '', { sw: 20, sh: 6 }), ['métronome de cristal', 'tempo trance']);
        C(n, P('uxEasel', 146.2, 93.0, ['map', { w: 30, h: 20, legs: 'post', seed: 15 }], { sw: 28, sh: 6 }), ['carte de l', 'europe épinglée', 'débuts européens']);
        C(n, O('tapestry', 127.6, 99.8, '', '', { sw: 44, sh: 6 }), ['tenture fluorescente', 'goa']);
        C(n, O('glassorgan', 152.6, 100.2, '', '', { sw: 46, sh: 10 }), ['orgue de verre', 'supersaw']);
        C(n, O('harp', 135.6, 100.6, '', '', { sw: 30, sh: 6 }), ['harpe électrique', 'arpège']);
        C(n, O('tribune', 152.2, 94.6, '', '', { sw: 60, sh: 10 }), ['tribune illuminée', 'trance des stades']);
        K.board(n, 132.6, 106.0, 73, ['fête de la musique', 'psytrance']);
        K.sandw(n, 138.6, 106.2, 'TRANCE', ['trance music', 'goa trance', 'article']);
        K.poster(n, 146.8, 106.2, 51, 64, ['a state of trance', 'article']);
        K.juke(n, 153.6, 106.0, ['trance', 'écoute']);
        K.arcade(n, 141.4, 100.4, '#a66bff');
        K.defi(n, 131.4, 101.0, 23);
        SEC(n, O('wheel', 154.8, 90.8, '', '', { sw: 18, sh: 6 }), ['volant']);
        K.chest(n, 126.4, 91.0, '#a66bff');
        K.npc(n, 138.8, 99.0, 'stand', { dir: 'down' }); K.npc(n, 136.8, 92.6, 'stand', { dir: 'right' });
        K.crowd('trd', 125.6, 92.6, 3, 2, 1.6, 1040);
        K.rocksH(124, W - 1, 89.4); K.rocksV(123.6, 89.4, 101.6);
        K.lamps([[124.0, 104.2], [150.0, 104.2]]);
        { const ns = B.prop('ecNeon', 146.0, 98.8, ['GOA', '#78ff8a'], { sw: 8, sh: 5 }); B.light(ns.x, ns.y - 30, 60, '#78ff8a', 0.7, { night: true, flicker: 0.06 }); }
        for (const [x, c] of [[126, '#a66bff'], [132, '#52f2ff'], [148, '#78ff8a'], [154, '#ff4fa0']]) B.light(x * T, 99 * T, 50, c, 0.9, { night: true, flicker: 0.3 });
        B.zone({ x: 122, y: 89, w: W - 122, h: 19, name: zn(n), node: n });
      }

      /* ================= DÉPART, VÉGÉTATION ================= */
      R.spawn = { x: 74.5 * T, y: 83.2 * T };
      // les rangées de falaise ne portent pas d'arbres
      for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (R.height[i] < R.height[i - W]) for (let k = 0; k < R.height[i - W] - R.height[i] && y + k < H; k++) if (B.get(x, y + k) !== M.WATER && B.get(x, y + k) !== M.STAIRS) B.set(x, y + k, M.ROCK); }
      const nearWater = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (B.get(Math.floor(x + i * 0.8), Math.floor(y + j * 0.6)) === M.WATER) return true; return false; };
      // un arbre ne doit pas masquer un objet à découvrir ni un habitant
      const pts = B.slots.map(s => [s.ent.x / T, s.ent.y / T, (s.ent.cv ? s.ent.cv.width : s.ent.frames ? s.ent.frames[0].width : 40) / T]).concat(B.npcSlots.map(n => [n.x, n.y, 1]));
      const hides = (x, y) => pts.some(([px, py, w]) => Math.abs(x - px) < w / 2 + 1.6 && y - py > -1.2 && y - py < 3.8);
      // jungle d'origine : sous-bois dense
      B.scatter(OX + 1, OY + 1, 46, 16, 260, 1.7, (x, y) => {
        if (hides(x, y)) return;
        if (B.get(Math.floor(x), Math.floor(y)) === M.MUD || nearWater(x, y)) return;
        if (rng() < 0.6) B.tree(x, y, { kind: rng() < 0.5 ? 'leaf' : 'leafB', r: rng.int(30, 48) });
        else B.bush(x, y, { r: rng.int(10, 14), kind: rng() < 0.5 ? 'leaf' : 'leafB' });
      }, [M.FOREST, M.MOSS]);
      const near = (x, y) => pts.some(([px, py, w]) => Math.abs(x - px) < w / 2 + 0.6 && y - py > -0.6 && y - py < 1.4);
      B.scatter(OX + 1, OY + 1, 46, 16, 140, 1.3, (x, y) => {
        if (near(x, y) || nearWater(x, y)) return;
        if (rng() < 0.7) B.bush(x, y, { r: rng.int(9, 14), kind: rng() < 0.6 ? 'leafB' : 'leaf', wide: 1.2 + rng() * 0.4, flowers: rng() < 0.15 ? { p: 0.2, cols: [PX.hex('#ff8fb0')] } : null });
        else B.sprite(x, y, ART.stump(rng.int(1, 20)), { sw: 14, sh: 6, shadow: false });
      }, [M.FOREST, M.MOSS]);
      B.forestFill(0.6, ['leaf', 'leafB', 'leaf'], 0.25);
      // arbres épars : jamais dans les quartiers bâtis
      const keep = [[40, 46, 26, 16], [28, 30, 34, 14], [60, 23, 34, 23], [0, 20, 36, 26], [0, 46, 28, 12], [50, 0, 44, 23]].map(([x, y, w, h]) => [x + OX, y + OY, w, h]);
      const noTree = [[0, 22, 22, 45], [22, 0, 94, 22], [116, 22, 42, 62], [22, 89, W - 22, 19]];
      B.scatter(1, 1, W - 2, H - 2, 220, 2.6, (x, y) => {
        if (noTree.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3])) return;
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3]) && rng() < 0.8) return;
        if (nearWater(x, y) || hides(x, y)) return;
        const r = rng();
        if (r < 0.5) B.tree(x, y, { kind: rng() < 0.12 ? 'leafP' : rng() < 0.3 ? 'leafB' : 'leaf', r: rng.int(30, 44) });
        else if (r < 0.88) B.bush(x, y, { r: rng.int(9, 13), flowers: rng() < 0.3 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 20), rng.int(6, 10)), { sw: 14, sh: 6, shadow: false });
      });
      for (let i = 0; i < 2400; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST && m !== M.MOSS) continue;
        if (rng() < 0.8) { const tf = ART.tuft(rng.int(1, 30), m === M.MOSS || m === M.FOREST || rng() < 0.3); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.7 + rng() * 0.6, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff', '#ffb35c'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
