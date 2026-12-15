/* Région « Collines des Archives » : branche Culture de la planète Musique.
   Arbre : Culture (Musée du Temps, en bas, près du tram) → Studio des Pionniers (première colline) ;
   Studio → Boulevard French Touch (même colline, de l'autre côté du ruisseau) et Quai des Deux Berceaux
   (le sommet, de part et d'autre de la rivière : Chicago à l'ouest, Detroit à l'est). */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  if (window.CONTENT && CONTENT.GAMES) {
    const G = CONTENT.GAMES;
    if (!G.waveform) G.waveform = { title: 'Lire la forme d\'onde' };
    if (!G['filter-sweep']) G['filter-sweep'] = { title: 'Balayage du filtre' };
    if (!G['genre-match']) G['genre-match'] = { title: 'À chacun son genre' };
  }
  const N = { root: 'musique-culture', orig: 'musique-histoire-origines', ft: 'musique-french-touch', dc: 'musique-detroit-chicago' };
  const NAME = 'Collines des Archives';

  REG['musique-culture'] = {
    id: 'musique-culture', planet: 'musique', branch: 'culture', name: NAME, nodes: N,
    games: { 'musique-culture': 'genre-match', 'musique-histoire-origines': 'waveform', 'musique-french-touch': 'filter-sweep', 'musique-detroit-chicago': 'step-sequencer' },
    build() {
      const W = 84, H = 62;
      const B = WORLD.builder({ id: 'musique-culture', planet: 'musique', branch: 'culture', name: NAME, W, H, seed: 6262 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = [];
      const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const C = (node, ent, tags, kinds = ['concept']) => slot(node, kinds, ent, tags);
      const npcSlots = B.npcSlots = [];
      const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const D = UCONTENT.musique.regions.culture.districts;
      const zn = id => D[id].name;
      const arcade = (node, x, y, col, kinds = ['jeu'], tags = ['jeu']) => { const a = B.prop('arcade', x, y, [col], { sw: 22, sh: 8 }); B.light(a.x, a.y - 30, 44, col, 0.5, { night: true }); return slot(node, kinds, a, tags); };
      const chalk = (node, x, y, seed, tags = ['tableau', 'quiz']) => slot(node, ['defi', 'concept'], B.prop('chalkboard', x, y, [seed], { sw: 50, sh: 8 }), tags);
      const board = (node, x, y, seed, tags) => slot(node, ['experience', 'ressource'], B.prop('noticeBoard', x, y, [seed], { sw: 40, sh: 8 }), tags || ['affiche', 'annonce']);
      const sandw = (node, x, y, txt, tags) => slot(node, ['ressource'], B.prop('sandwichBoard', x, y, [txt], { sw: 16, sh: 6 }), tags || ['article', 'vidéo', 'podcast']);
      const chest = (node, x, y, col = '#e6c06a') => slot(node, ['objet'], B.prop('chest', x, y, [col], { sw: 22, sh: 8 }), ['objet']);

      /* ================= SOLS ================= */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const n = PX.fbm(x / 7, y / 7, 53, 2);
        const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
        if (edge < 1.3 + n * 3.4) B.set(x, y, M.FOREST);
      }
      /* collines : sommet (4) pour le quai, première colline (2) pour le studio et le boulevard */
      const e1 = [], e2 = [];
      for (let x = 0; x < W; x++) {
        let a = 14, b = 34;
        if (!(x >= 16 && x <= 22) && !(x >= 39 && x <= 45)) a += Math.round(PX.fbm(x / 4, 7, 11, 2) * 1.6 - 0.5);
        if (!(x >= 22 && x <= 28) && !(x >= 39 && x <= 45)) b += Math.round(PX.fbm(x / 4, 9, 13, 2) * 1.6 - 0.5);
        e1.push(a); e2.push(b);
        B.heightRect(x, 0, 1, b, 2); B.heightRect(x, 0, 1, a, 4);
      }
      // sommet : Chicago (briques) à l'ouest, Detroit (goudron) à l'est, la rivière au milieu
      B.rect(0, 0, 41, 14, M.COBBLE); B.rect(0, 8, 40, 2, M.BRICKP); B.rect(44, 0, 40, 14, M.GRAVEL); B.rect(44, 8, 40, 3, M.ASPHALT);
      B.blob(6, 12, 4, 1.6, M.GRASS, 0.4); B.blob(30, 12, 4, 1.6, M.GRASS, 0.4); B.blob(58, 12.4, 5, 1.4, M.GRASS, 0.4); B.blob(78, 12.4, 4, 1.4, M.MOSS, 0.4); B.blob(70, 2, 5, 1.6, M.GRASS, 0.4);
      B.rect(40, 0, 4, 14, M.WATER);
      B.rect(40, 6, 4, 3, M.WOOD); // le pont
      // première colline : jardin du studio, boulevard
      B.blob(16, 26, 10, 6, M.MEADOW, 0.3); B.blob(32, 30, 6, 3, M.MEADOW, 0.3);
      B.path([[19, 16], [19, 21], [24, 28], [25, 33]], 2.2, M.GRAVEL);
      B.path([[12, 23], [24, 27.5], [33, 23], [40, 25]], 2, M.GRAVEL);
      B.disc(41.5, 18, 2.8, M.WATER);
      B.path([[42, 19], [42.4, 26], [41.6, 33.5]], 2.4, M.WATER);
      B.rect(40, 24, 4, 3, M.WOOD); // pont du ruisseau
      B.rect(44, 25, 40, 3, M.COBBLE); B.rect(44, 24, 40, 1, M.PLAZA); B.rect(44, 28, 40, 2, M.PLAZA);
      B.rect(46, 30, 36, 3, M.PLAZA);
      // bas : musée, rue rétro, tram
      B.rect(0, 54, W, 3, M.COBBLE);
      B.rect(0, 57, W, 1, M.PLAZA);
      B.rect(28, 47, 28, 7, M.PLAZA);
      B.path([[29, 47], [26, 40], [25.5, 36]], 2.2, M.PLAZA);
      B.disc(42, 38.6, 2.6, M.WATER); B.blob(42, 38.6, 5, 3, M.MEADOW, 0.3, [M.GRASS]); B.disc(42, 38.6, 2.6, M.WATER);
      B.path([[42, 35], [42, 37]], 2, M.WATER);
      B.rect(0, 58, W, 4, M.GRAVEL);
      B.stairs(24, 34, 3, 2);
      B.stairs(18, 14, 3, 2);

      /* ================= DÉCOR ================= */
      B.decal(ART.rails(W * T), 0, 59 * T - 6, 1);
      const tram = B.sprite(49.6, 60.2, ART.cuTram(), { sw: 170, sh: 26, shadow: false });
      B.light(tram.x, tram.y - 40, 120, '#ffcf8a', 0.5, { night: true });
      B.sprite(0, 61.8, ART.fence(40, 'metal'), { sw: 40 * 32, sh: 6, sx: 40 * 16, shadow: false }); B.sprite(56, 61.8, ART.fence(28, 'metal'), { sw: 28 * 32, sh: 6, sx: 28 * 16, shadow: false });
      for (const x of [6, 14, 22, 30, 62, 70, 78]) B.bush(x + 0.5, 61.4, { r: 10, wide: 1.4, kind: 'leafO' });

      // ----- MUSÉE DU TEMPS -----
      const mo = { w: 288, wallH: 72, roof: 'slate', roofRamp: 'roofB', wall: 'plaster', wallColor: '#e0d4bc', door: 'double', doorW: 30, windows: 0, seed: 1101, clutter: false, title: 'MUSÉE DU TEMPS' };
      const musee = B.building(37.4, 47.4, mo); const mf = ART.cuMuseumFacade(mo); musee.cv = mf.cv;
      slot(N.root, ['experience', 'ressource'], musee, ['présences', 'festival', 'musée', 'histoire']);
      B.light(musee.door.x, 47 * T - 30, 120, '#ffcf8a', 0.6, { night: true });
      const t0 = B.prop('cuTimeline', 32.8, 52.2, [0], { sw: 156, sh: 10 }); C(N.root, t0, ['frise', 'chronologique', 'étapes']);
      const t1 = B.prop('cuTimeline', 42, 52.2, [1], { sw: 156, sh: 10 }); slot(N.root, ['objet'], t1, ['frise']);
      B.prop('cuTimeline', 51.2, 52.2, [2], { sw: 156, sh: 10 });
      const vit = B.prop('cuVitrine', 32.2, 48.6, ['theremin'], { sw: 36, sh: 8 }); C(N.root, vit, ['vitrine', 'antennes', 'thérémine', 'martenot']);
      const bell = B.prop('cuBellJar', 52.8, 48.6, [], { sw: 60, sh: 8 }); C(N.root, bell, ['machines sous cloche', 'cloche', 'une machine, un style']);
      const midi = B.prop('cuMidiPlug', 56.4, 50.2, [], { sw: 36, sh: 8 }); C(N.root, midi, ['câble', 'cinq broches', 'midi']);
      const gal = B.prop('uxEasel', 28.6, 49.8, ['portraits', { w: 40, h: 22, legs: 'post', frame: '#c8a040', seed: 9 }], { sw: 36, sh: 6 }); C(N.root, gal, ['galerie de portraits', 'pionnières']);
      const seq = B.sprite(47.8, 48.8, ART.cuSequins(), { fps: 3, sw: 16, sh: 6 }); C(N.root, seq, ['costume', 'paillettes', 'disco']);
      const sepia = B.prop('uxEasel', 36.4, 48.8, ['photo', { w: 22, h: 16, legs: 'stand', frame: '#6a4a32', seed: 3 }], { sw: 14, sh: 6 }); slot(N.root, ['secret'], sepia, ['photo sépia', 'élève']);
      arcade(N.root, 27.6, 52.2, '#c8a040');
      chalk(N.root, 55.8, 53.2, 3);
      const tramStop = B.prop('busStop', 42.4, 57.8, [], { sw: 66, sh: 8 }); slot(N.root, ['experience', 'concept'], tramStop, ['tram', 'présences', 'sortie']);
      B.light(tramStop.x + 10, tramStop.y - 30, 50, '#ffe7a8', 0.6, { night: true });
      board(N.root, 46.6, 57.6, 47, ['histoire', 'article', 'podcast']);
      sandw(N.root, 36.2, 57.6, 'EXPO', ['podcast', 'histoire', 'brève']);
      slot(N.root, ['ressource'], B.prop('jukebox', 50.4, 57.6, [], { sw: 26, sh: 8 }), ['vidéo', 'playlist', 'évolution']);
      for (const [x, y] of [[29, 47.4], [36, 47.4], [48, 47.4], [55.4, 47.4], [32, 57.6], [40, 57.6], [54, 57.6], [60, 57.6]]) B.lampAt(x, y);
      B.prop('bench', 38.6, 50.2, [], { sw: 32, sh: 6 }); B.prop('bench', 45.6, 50.2, [], { sw: 32, sh: 6 });
      for (const [x, y, s] of [[30.6, 50.6, 2], [53.6, 50.6, 4], [35.6, 47.8, 5], [48.6, 47.6, 7]]) B.prop('pot', x, y, [s], { sw: 12, sh: 6 });
      npcSlot(N.root, 41.6, 49.6, 'stand', { dir: 'down' });
      npcSlot(N.root, 34.4, 50.2, 'stand', { dir: 'right' });
      npcSlot(N.root, 44, 55.4, 'wander', { area: [28, 54, 30, 2.5] });
      B.npc({ id: 'ms1', x: 38.6, y: 50.5, role: 'sit', seed: 1201 }); B.npc({ id: 'ms2', x: 45.6, y: 50.5, role: 'sit', seed: 1202 });
      for (let k = 0; k < 4; k++) B.npc({ id: 'mw' + k, x: 32 + k * 6, y: 50.6, role: 'wander', area: [29, 49, 26, 4], seed: 1203 + k, bubble: k === 1 ? 'talk' : null });
      B.npc({ id: 'mt1', x: 41.4, y: 58, role: 'stand', dir: 'down', seed: 1208 }); B.npc({ id: 'mt2', x: 43.2, y: 58.1, role: 'stand', dir: 'left', seed: 1209 });
      for (let k = 0; k < 4; k++) B.npc({ id: 'mr' + k, x: 8 + k * 20, y: 55.4, role: 'wander', area: [2, 54, 80, 2.4], seed: 1210 + k });
      B.animal({ kind: 'pigeon', x: 42, y: 51, n: 5, spread: 70 });
      // rue rétro : boutiques côté nord, voitures anciennes
      const shops = [
        [2, 128, 'ANTIQUAIRE', 'wood', '#8a5a32', 'tile'], [6.6, 160, 'PHOTO', 'board', '#2f4f6f', 'slate'], [11.8, 128, null, null, null, 'tile'], [16.4, 192, 'CINÉ 1950', 'neon', '#ff4fa0', 'slate'], [22.6, 128, 'BAL', 'neon', '#ffd84f', 'tile'],
        [58.6, 160, 'DISQUAIRE', 'wood', '#c0405a', 'tile'], [63.8, 128, 'RADIO TSF', 'board', '#3f6a4a', 'slate'], [68.4, 160, null, null, null, 'tile'], [73.6, 192, 'LIBRAIRIE', 'wood', '#2f6f9a', 'slate']
      ];
      const shopEnts = shops.map(([x, w, sign, st, col, roof], k) => B.building(x, 53.6, { w, wallH: k % 2 ? 84 : 70, roof, roofRamp: k % 3 ? 'roofR' : 'roofS', wall: k % 3 === 1 ? 'brick' : 'plaster', wallColor: ['#d9c0a0', '#c8b8a0', '#b8c8c0', '#e0c8b0'][k % 4], sign, signStyle: st, signColor: col, shop: !!sign, door: sign ? 'glass' : 'single', awning: sign ? ['#c0405a', '#3f7a55', '#2f6f9a', '#e6a040'][k % 4] : null, awningW: 48, windows: 2, flowerbox: !sign, extras: k % 2 ? ['plants'] : ['lights'], seed: 1110 + k, chimney: k % 3 === 0 }));
      slot(N.root, ['experience', 'ressource'], shopEnts[3], ['cinéma', 'festival', 'soirée']);
      slot(N.root, ['concept', 'ressource'], shopEnts[5], ['disque', 'histoire', 'playlist']);
      for (const [x, y] of [[18.4, 49.4], [24.6, 49.8], [60.6, 49.4], [77, 49.2]]) B.emitter({ kind: 'smoke', x: x * T, y: y * T - 8, rate: 0.5 });
      B.emitter({ kind: 'note', x: 19.6 * T, y: 53.6 * T - 50, rate: 0.5 }); B.emitter({ kind: 'note', x: 24.6 * T, y: 53.6 * T - 50, rate: 0.5 });
      B.prop('car', 10, 56, ['#c8a040', 7], { sw: 56, sh: 12 }); B.prop('car', 70, 55.4, ['#3f6a4a', 8], { sw: 56, sh: 12 }); B.prop('car', 24.6, 55.6, ['#a03a3a', 9], { sw: 56, sh: 12 });
      B.prop('morris', 27.6, 57.6, [31], { sw: 24, sh: 10 }); B.prop('morris', 57, 57.4, [33], { sw: 24, sh: 10 });
      for (const [x, y] of [[4, 57.6], [12, 57.6], [20, 57.6], [66, 57.6], [74, 57.6], [80, 57.6]]) B.lampAt(x, y);
      B.prop('bike', 15, 57.4, ['#c8a040'], { sw: 26, sh: 6 }); B.prop('scooter', 77, 57.4, ['#e25a5a'], { sw: 24, sh: 6 });
      B.poles([[1.4, 57.2], [26, 57.2]]); B.poles([[58, 57.2], [82.4, 57.2]]);
      B.animal({ kind: 'cat', x: 17.4, y: 53.9, col: '#e8a050' }); B.animal({ kind: 'cat', x: 66, y: 54, col: '#2c2c3a' });
      // jardins derrière la rue, maisons de la colline basse
      B.house(3, 46.4, { seed: 51, w: 128 }); B.house(9.4, 46.6, { seed: 52, w: 96 }); B.house(15, 46.4, { seed: 53, w: 128 });
      B.house(60, 46.4, { seed: 54, w: 128 }); B.house(66.4, 46.6, { seed: 55, w: 96 }); B.house(72, 46.4, { seed: 56, w: 128 }); B.house(78.6, 46.6, { seed: 57, w: 96, garden: false });
      B.decal(ART.vegPatch(96, 64, 4), 20 * T, 44.6 * T, 1); B.decal(ART.vegPatch(96, 64, 6), 76 * T, 42.4 * T, 1);
      B.animal({ kind: 'duck', x: 42, y: 38.6, n: 2, spread: 30 });
      for (const [x, y] of [[38.6, 39.6], [45.4, 39.6]]) B.prop('bench', x, y, [], { sw: 32, sh: 6 });
      B.npc({ id: 'gp1', x: 38.6, y: 39.9, role: 'sit', seed: 1220 });

      // ----- STUDIO DES PIONNIERS -----
      const studio = B.building(3.4, 22.4, { w: 224, wallH: 70, roof: 'tile', roofRamp: 'roofS', wall: 'plaster', wallColor: '#c8c0b0', sign: 'CLUB D\'ESSAI', signStyle: 'board', signColor: '#3a3448', door: 'double', windows: 3, extras: ['pipes', 'banner'], seed: 1130, antenna: 1, bannerColor: '#3f6a4a' });
      slot(N.orig, ['experience', 'ressource'], studio, ['présences', 'festival', 'grm', 'studio']);
      const tape = B.sprite(22, 26.2, ART.cuTapeMachine(), { fps: 3, sw: 110, sh: 18 });
      slot(N.orig, ['objet', 'concept'], tape, ['magnétophone', 'bandes']);
      B.light(tape.x, tape.y - 30, 90, '#ffd890', 0.6, { night: true });
      const loco = B.prop('cuLocomotive', 32.4, 21.4, [], { sw: 104, sh: 12 }); C(N.orig, loco, ['locomotive', 'micro', 'concrète']);
      B.emitter({ kind: 'smoke', x: loco.x - 24, y: loco.y - 56, rate: 0.8 });
      const plq = B.prop('cuPlaque', 12.6, 23.4, ['#c8a040', 'GRM'], { sw: 32, sh: 8 }); C(N.orig, plq, ['plaque de laboratoire', 'grm', 'laboratoire']);
      const doors = B.prop('cuTwoDoors', 7.6, 29.8, [], { sw: 60, sh: 8 }); C(N.orig, doors, ['deux portes', 'concrète ou électronique']);
      const arm = B.prop('uxArmchair', 14.2, 30.4, ['#5a3a2a'], { sw: 20, sh: 8 }); C(N.orig, arm, ['fauteuil de compositeur', 'pierre henry']);
      const reels = B.sprite(34.6, 29.6, ART.cuHangingReels(), { fps: 1.5, sw: 56, sh: 6 }); C(N.orig, reels, ['bobines', 'suspendues', 'bande magnétique']);
      const loupe = B.prop('uxPedestal', 28.6, 32, ['loupe', '#8a6a4a'], { sw: 18, sh: 6 }); C(N.orig, loupe, ['loupe', 'objet sonore']);
      const whistle = B.prop('uxPedestal', 37.8, 22.4, ['whistle', '#c8c8d0', { plinth: 'wood' }], { sw: 18, sh: 6 }); slot(N.orig, ['secret'], whistle, ['sifflet', 'chef de gare', 'trains']);
      const tv = B.prop('uxPedestal', 2.4, 26.6, ['tv', '#8a5a32', { plinth: 'wood' }], { sw: 18, sh: 6 }); slot(N.orig, ['secret'], tv, ['téléviseur', 'psyché rock', 'télé']);
      arcade(N.orig, 17.2, 22.6, '#3fa7a0');
      chalk(N.orig, 30.4, 25.2, 4);
      board(N.orig, 10.6, 32.4, 49, ['présences', 'article', 'schaeffer']);
      sandw(N.orig, 20.6, 32.6, 'GRM', ['schaeffer', 'vidéo', 'musique concrète']);
      slot(N.orig, ['ressource'], B.prop('uxEasel', 36.6, 33, ['text', { w: 24, h: 18, legs: 'stand', seed: 11 }], { sw: 14, sh: 6 }), ['birth', 'article', 'schaeffer']);
      for (const [x, y] of [[12, 25.6], [26.6, 23.4], [17, 33], [33.4, 33], [5, 33]]) B.lampAt(x, y);
      B.prop('bench', 25.4, 31.6, [], { sw: 32, sh: 6 });
      B.decal(ART.rails(10 * T), 27 * T, 21.6 * T, 1);
      B.building(4.2, 33.2, { w: 128, wallH: 56, roofD: 30, roof: 'tile', wall: 'brick', sign: 'KÖLN', signStyle: 'board', signColor: '#3a3448', door: 'single', windows: 2, seed: 1134 });
      B.prop('flightCase', 27.6, 24, [2], { sw: 26, sh: 8 }); B.prop('cableReel', 15.6, 24.6, [], { sw: 14, sh: 6 });
      npcSlot(N.orig, 18.6, 27.6, 'stand', { dir: 'right' });
      npcSlot(N.orig, 29.6, 22.6, 'stand', { dir: 'down' });
      B.npc({ id: 'ss1', x: 25.4, y: 31.9, role: 'sit', seed: 1230 }); B.npc({ id: 'sw1', x: 16, y: 28, role: 'wander', area: [6, 24, 30, 8], seed: 1231, bubble: 'note' });
      B.npc({ id: 'sw2', x: 8, y: 25, role: 'wander', area: [4, 23, 16, 5], seed: 1232 });
      B.animal({ kind: 'cat', x: 9.6, y: 23.4, col: '#efe6d6' });
      B.gates.push({ req: N.root, opens: N.orig, x: 25.5, y: 33.7, kind: 'h', len: 104, label: zn(N.orig) });

      // ----- BOULEVARD FRENCH TOUCH -----
      const hauss = (x, w, o = {}) => B.building(x, 24.2, Object.assign({ w, wallH: 84, roof: 'slate', roofRamp: 'roofS', wall: 'plaster', wallColor: '#e6dcc4', windows: 3, flowerbox: 1, frame: '#3a3448', seed: 1140 + Math.round(x), chimney: 1 }, o));
      hauss(45, 160, { sign: 'DISQUES', signStyle: 'wood', signColor: '#2c2c3a', shop: true, door: 'glass', awning: '#2c2c3a', awningW: 56 });
      const rexFT = hauss(50.6, 192, { sign: 'REX', signStyle: 'neon', signColor: '#52f2ff', door: 'double', extras: ['lights'] });
      slot(N.ft, ['experience'], rexFT, ['rex', 'nuit', 'club']);
      hauss(57.2, 160, { sign: 'CAFÉ', signStyle: 'wood', signColor: '#c0405a', shop: true, door: 'glass', awning: '#c0405a', awningW: 56 });
      hauss(62.6, 192, {});
      const labelB = hauss(69.2, 160, { sign: 'ROULÉ', signStyle: 'neon', signColor: '#ff8fb0', door: 'glass', extras: ['posters'] }); C(N.ft, labelB, ['labels maison', 'label', 'roulé']);
      hauss(74.8, 128, { sign: 'CRYDAMOURE', signStyle: 'board', signColor: '#7a5ad8', door: 'glass' });
      hauss(79.2, 128, {});
      const kiosk = B.prop('cuDiscKiosk', 62.4, 32.6, [], { sw: 64, sh: 16 }); slot(N.ft, ['concept', 'ressource'], kiosk, ['kiosque', 'disques', 'french house']);
      B.light(kiosk.x, kiosk.y - 50, 80, '#ffcf8a', 0.7, { night: true });
      B.emitter({ kind: 'note', x: kiosk.x, y: kiosk.y - 90, rate: 0.5 }); B.emitter({ kind: 'note', x: 53.8 * T, y: 24.2 * T - 50, rate: 0.6 });
      const vitS = B.prop('cuVitrine', 54.4, 32.4, ['sleeves'], { sw: 36, sh: 8 }); C(N.ft, vitS, ['pochettes', 'vitrine', 'visages']);
      const swing = B.sprite(47.8, 32.4, ART.cuSwingDoor(), { fps: 1.5, sw: 40, sh: 6 }); C(N.ft, swing, ['porte battante', 'filtre']);
      const juke = B.prop('jukebox', 69, 32.4, [], { sw: 26, sh: 8 }); C(N.ft, juke, ['juke-box', 'better with you']); B.light(juke.x, juke.y - 24, 40, '#ffd84f', 0.5, { night: true });
      const paris = B.prop('uxEasel', 73.2, 32.6, ['map', { w: 32, h: 22, legs: 'post', frame: '#3a3448', seed: 12 }], { sw: 28, sh: 6 }); C(N.ft, paris, ['plan de paris', 'années 1990']);
      const press = B.prop('press', 58.4, 32.4, [], { sw: 40, sh: 8 }); C(N.ft, press, ['presse', 'disques', 'labels']);
      const globe = B.prop('uxPedestal', 77.6, 32.8, ['globe', '#8a6a4a'], { sw: 18, sh: 6 }); C(N.ft, globe, ['globe', 'terrestre', 's\'exporte']);
      const coupure = B.prop('uxEasel', 81.4, 32.4, ['press', { w: 22, h: 20, legs: 'wall', frame: '#8a8a8a', seed: 13 }], { sw: 28, sh: 8 }); slot(N.ft, ['secret'], coupure, ['coupure', 'presse', 'critique']);
      const rev = B.prop('lamp', 65.8, 29.8, ['classic'], { sw: 6, sh: 5 }); B.light(rev.x, rev.y - 40, 96, '#ffd9a0', 1.35, { night: true, flicker: 0.04 }); slot(N.ft, ['objet'], rev, ['réverbère', 'parisien']);
      chest(N.ft, 82.4, 29.4, '#ff8fb0');
      arcade(N.ft, 50.8, 32.6, '#ff8fb0');
      chalk(N.ft, 45.8, 29.6, 5);
      board(N.ft, 79.6, 29.4, 51, ['french touch', 'article', 'daft punk']);
      sandw(N.ft, 56.4, 29.4, 'TOUCH', ['histoire secrète', 'radio france', 'french house']);
      slot(N.ft, ['ressource'], B.prop('vinylRack', 47.2, 25.2, [71, 40], { sw: 36, sh: 6 }), ['french house', 'article']);
      for (let x = 46.4; x < 84; x += 4.6) B.lampAt(x, 24.6);
      B.string(45 * T, 24 * T - 70, 83 * T, 24 * T - 70, { sag: 24 });
      B.prop('cafeTable', 59.6, 25.6, ['#c0405a'], { sw: 24, sh: 8 }); B.prop('cafeTable', 61.6, 25.4, ['#2c2c3a'], { sw: 24, sh: 8 });
      B.prop('scooter', 67.4, 25.6, ['#ffd84f'], { sw: 24, sh: 6 }); B.prop('car', 75, 27, ['#e8e0d0', 4], { sw: 56, sh: 12 });
      B.prop('morris', 66.8, 32.6, [35], { sw: 24, sh: 10 });
      npcSlot(N.ft, 60.4, 30.2, 'stand', { dir: 'down' });
      npcSlot(N.ft, 52, 27, 'stand', { dir: 'up' });
      for (let k = 0; k < 4; k++) B.npc({ id: 'fw' + k, x: 48 + k * 8, y: 26.4, role: 'wander', area: [45, 25, 38, 2.6], seed: 1240 + k });
      B.npc({ id: 'fc1', x: 59.6, y: 25.9, role: 'sit', seed: 1245 }); B.npc({ id: 'fc2', x: 61.6, y: 25.7, role: 'sit', seed: 1246 });
      B.npc({ id: 'fq1', x: 53.2, y: 25, role: 'stand', dir: 'up', seed: 1247 }); B.npc({ id: 'fq2', x: 54.2, y: 25.2, role: 'stand', dir: 'up', seed: 1248 });
      B.npc({ id: 'fd1', x: 63.4, y: 31, role: 'dancer', seed: 1249, bubble: 'note' });
      B.animal({ kind: 'pigeon', x: 64, y: 27, n: 4, spread: 60 });
      B.gates.push({ req: N.orig, opens: N.ft, x: 44.4, y: 27.1, kind: 'v', len: 100, label: zn(N.ft) });

      // ----- QUAI DES DEUX BERCEAUX -----
      const rail2 = B.prop('cuBridgeRail', 42, 6.05, [136, false], { sw: 136, sh: 6 });
      const rail1 = B.prop('cuBridgeRail', 42, 9.2, [136, true], { sw: 136, sh: 6 }); C(N.dc, rail1, ['pont', 'chicago', 'detroit', 'deux villes']);
      B.light(42 * T, 8.6 * T, 100, '#ffcf8a', 0.7, { night: true });
      const wh = B.building(4, 7.4, { w: 224, wallH: 84, roof: 'flat', wall: 'brick', sign: 'THE WAREHOUSE', signStyle: 'board', signColor: '#2c2c3a', door: 'double', windows: 3, extras: ['ac', 'pipes'], seed: 1150 });
      C(N.dc, wh, ['entrepôt', 'briques', 'warehouse']);
      B.emitter({ kind: 'note', x: wh.door.x, y: 7.4 * T - 40, rate: 0.7 });
      const mbox = B.sprite(16.6, 11.4, ART.cuMusicBox(), { fps: 3, sw: 46, sh: 10 }); C(N.dc, mbox, ['boîte à musique', 'music box', 'ron hardy']);
      const ant = B.sprite(25.6, 7.8, ART.antenna(), { sw: 30, sh: 10 }); C(N.dc, ant, ['antenne', 'wbmx', 'hot mix']);
      B.light(ant.x, ant.y - 127, 30, '#ff4a4a', 0.9, { flicker: 0.5 });
      const brk = B.prop('cuBrokenDisc', 31.2, 11.6, [], { sw: 30, sh: 6 }); C(N.dc, brk, ['disque brisé', 'demolition']);
      const flags = B.sprite(37.2, 9.8, ART.cuTwoFlags(), { fps: 2, sw: 30, sh: 6 }); C(N.dc, flags, ['drapeaux', 'deux villes', 'deux sons']);
      const fo = { w: 256, wallH: 84, roof: 'metal', roofRamp: 'rust', wall: 'brick', sign: 'MOTOR CITY', signStyle: 'board', signColor: '#3a3448', door: 'shutter', doorW: 34, windows: 4, extras: ['vents', 'graffiti'], seed: 1152, chimney: 1 };
      const fact = B.building(56, 7.4, fo); const fb = ART.uxBldOverlay(fo, 'brokenWindows'); fact.cv = fb.cv;
      C(N.dc, fact, ['usine', 'vitres brisées', 'crise']);
      const mi = B.prop('cuPlaque', 49.4, 10.8, ['#c8a040', 'M.I.'], { sw: 32, sh: 8 }); C(N.dc, mi, ['plaque commémorative', 'music institute']);
      const comp = B.prop('uxEasel', 66.6, 11.4, ['cover', { w: 24, h: 24, legs: 'easel', frame: '#2c2c3a', seed: 14 }], { sw: 22, sh: 6 }); C(N.dc, comp, ['pochette', 'compilation', 'un nom']);
      const gold = B.prop('uxPedestal', 78.4, 11.6, ['goldDisc', '#c8a040'], { sw: 18, sh: 6 }); slot(N.dc, ['secret'], gold, ['disque d', 'or', 'n°1']);
      const rk7 = B.prop('cuRadioCassette', 72.2, 12, [], { sw: 30, sh: 6 }); slot(N.dc, ['objet'], rk7, ['radio-cassette']);
      chest(N.dc, 81.4, 4.4, '#52a8ff');
      // Chicago : rangée de briques ; Detroit : usines, terrains vagues
      B.building(11.6, 6.6, { w: 160, wallH: 70, roof: 'flat', wall: 'brick', sign: 'MUSIC BOX', signStyle: 'neon', signColor: '#ff8f3a', door: 'double', windows: 2, extras: ['lights'], seed: 1154 });
      B.building(17.2, 6.6, { w: 128, wallH: 84, roof: 'flat', wall: 'brick', windows: 2, extras: ['ac'], seed: 1156 });
      B.building(28.6, 6.6, { w: 160, wallH: 70, roof: 'flat', wall: 'concrete', wallColor: '#8a7a6a', sign: 'WBMX', signStyle: 'neon', signColor: '#52a8ff', door: 'glass', windows: 2, dish: 1, seed: 1158 });
      B.building(34.4, 6.6, { w: 128, wallH: 56, roofD: 30, roof: 'tile', wall: 'brick', sign: 'DISCO', signStyle: 'board', signColor: '#a03a3a', shop: true, door: 'glass', seed: 1160 });
      B.building(44.6, 6.6, { w: 160, wallH: 70, roof: 'slate', wall: 'plaster', wallColor: '#a8a8b0', sign: 'TRANSMAT', signStyle: 'board', signColor: '#2c2c3a', door: 'glass', windows: 2, seed: 1162 });
      B.building(65, 6.6, { w: 192, wallH: 84, roof: 'flat', wall: 'concrete', wallColor: '#6a6f7a', windows: 4, extras: ['graffiti', 'vents'], seed: 1164 });
      B.building(71.6, 6.6, { w: 160, wallH: 70, roof: 'metal', roofRamp: 'rust', wall: 'brick', sign: 'SUBMERGE', signStyle: 'neon', signColor: '#ff4a4a', door: 'shutter', doorW: 30, windows: 2, seed: 1166 });
      for (const [x, y] of [[49.6, 12.6], [56.4, 12.8], [76.6, 13], [60.6, 1.8]]) B.sprite(x, y, ART.rock(90 + Math.round(x), 7), { sw: 12, sh: 5, shadow: false });
      B.prop('car', 60, 10, ['#8a3a3a', 5], { sw: 56, sh: 12 }); B.prop('car', 6.4, 9.6, ['#3a5a8a', 6], { sw: 56, sh: 12 });
      B.prop('ecContainer', 81.6, 12.6, ['#5a5f6a', 3], { sw: 66, sh: 14 });
      B.prop('barrel', 53.4, 13, [], { sw: 14, sh: 6 }); B.emitter({ kind: 'fire', x: 53.4 * T, y: 13 * T - 20, rate: 3 }); B.light(53.4 * T, 13 * T - 20, 70, '#ff9a4a', 0.8, { flicker: 0.15 });
      B.emitter({ kind: 'smoke', x: (56 + 256 / 32 * 0.72) * T, y: 7.4 * T - 140, rate: 0.9 });
      for (const [x, y] of [[4, 12.6], [27.6, 12.6], [38, 12.8]]) B.tree(x, y, { kind: 'leafO', r: 30, trunkH: 18 });
      arcade(N.dc, 50.8, 12.4, '#ff8f3a');
      chalk(N.dc, 21.6, 12.6, 6);
      board(N.dc, 73.2, 12.8, 53, ['underground', 'submerge', 'article']);
      sandw(N.dc, 9.6, 12.4, '808', ['house took over', 'documentaire']);
      slot(N.dc, ['ressource'], B.sprite(25.4, 12.8, ART.posterWall(57, 64), { sw: 64, sh: 8 }), ['somewhere in detroit', 'vidéo', 'underground']);
      for (const [x, y] of [[13, 7.8], [22, 7.8], [35, 7.6], [48.6, 6.4], [62, 12.4], [70, 7.8], [80, 7.8]]) B.lampAt(x, y);
      B.poles([[45.6, 12.8], [58, 12.8], [70.6, 12.8], [82.6, 12.8]]);
      B.sprite(52.6, 4.2, ART.van('#5a5f6a'), { sw: 70, sh: 14 }); B.prop('car', 84 - 4.4, 2.2, ['#3a3448', 3], { sw: 56, sh: 12 });
      B.prop('barrel', 63.6, 12.2, [], { sw: 14, sh: 6 }); B.prop('trash', 46.2, 12.6, [], { sw: 12, sh: 6 });
      npcSlot(N.dc, 19.4, 9.6, 'stand', { dir: 'down' });
      npcSlot(N.dc, 69.4, 10.4, 'stand', { dir: 'left' });
      for (let k = 0; k < 5; k++) B.npc({ id: 'qd' + k, x: 9 + k * 1.6, y: 8.8 + (k & 1) * 0.7, role: 'dancer', phase: k * 2, seed: 1260 + k, bubble: k === 2 ? 'heart' : null });
      B.npc({ id: 'qw1', x: 30, y: 7, role: 'wander', area: [12, 7, 26, 2], seed: 1266 }); B.npc({ id: 'qw2', x: 60, y: 10, role: 'wander', area: [46, 9, 34, 3], seed: 1267 });
      B.animal({ kind: 'duck', x: 41.6, y: 3, n: 2, spread: 30 });
      for (const [k, col] of [[0, '#52a8ff'], [1, '#ff8f3a']]) B.light(12 * T, 9 * T, 60, col, 1, { night: true, move: t => ({ x: 12 * T + Math.sin(t * 1.4 + k * 3) * 80, y: 9.2 * T + Math.cos(t * 1.9 + k) * 20 }) });
      B.gates.push({ req: N.orig, opens: N.dc, x: 19.5, y: 13.7, kind: 'h', len: 104, label: zn(N.dc) });

      /* ---- sorties ---- */
      R.exits.push({ x: 0, y: 54, w: 2, h: 3, to: 'musique-mixer', label: 'Plateau des Platines' });
      R.exits.push({ x: 82, y: 54, w: 2, h: 3, to: 'musique-ecouter', label: 'Vallée des Échos' });
      B.sprite(2.6, 53.8, ART.signpost(['PLATINES ←']), { sw: 6, sh: 5 });
      B.sprite(81.2, 53.8, ART.signpost(['VALLÉE →']), { sw: 6, sh: 5 });

      /* ---- quartiers ---- */
      B.zone({ x: 0, y: 0, w: W, h: 15, name: zn(N.dc), node: N.dc });
      B.zone({ x: 0, y: 15, w: 43, h: 20, name: zn(N.orig), node: N.orig });
      B.zone({ x: 43, y: 15, w: 41, h: 20, name: zn(N.ft), node: N.ft });
      B.zone({ x: 0, y: 35, w: W, h: 27, name: zn(N.root), node: N.root });
      R.spawn = { x: 44.6 * T, y: 57.4 * T };

      /* cascades */
      for (const [x, top] of [[42, 14], [42, 34]]) {
        const wf = ART.waterfall(64, 3 * T);
        B.ent({ type: 'sprite', x: x * T, y: (top + 2) * T + 10, frames: wf, fps: 8, ax: 1.5 * T, ay: 64 + 10, z: 40 });
        B.emitter({ kind: 'smoke', x: x * T, y: (top + 2) * T + 6, rate: 3 });
      }
      /* pied des falaises */
      for (let x = 1; x < W - 1; x++) {
        if ((x >= 17 && x <= 21) || (x >= 23 && x <= 27) || (x >= 39 && x <= 45)) continue;
        if (rng() < 0.28) B.sprite(x + rng() * 0.6, e1[x] + 2.4, ART.rock(rng.int(1, 30), rng.int(5, 8)), { sw: 12, sh: 5, shadow: false });
        if (rng() < 0.28 && x < 44) B.bush(x + rng() * 0.6, e2[x] + 2.5, { r: rng.int(8, 11), wide: 1.2, kind: 'leafO' });
      }

      /* ================= VÉGÉTATION ================= */
      for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (R.height[i] < R.height[i - W]) for (let k = 0; k < R.height[i - W] - R.height[i] && y + k < H; k++) if (B.get(x, y + k) !== M.WATER && B.get(x, y + k) !== M.STAIRS) B.set(x, y + k, M.ROCK); }
      const nearWater = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (B.get(Math.floor(x + i * 0.8), Math.floor(y + j * 0.6)) === M.WATER) return true; return false; };
      const pts = S.map(s => [s.ent.x / T, s.ent.y / T, (s.ent.cv ? s.ent.cv.width : s.ent.frames ? s.ent.frames[0].width : 40) / T]).concat(npcSlots.map(n => [n.x, n.y, 1]));
      const hides = (x, y) => pts.some(([px, py, w]) => Math.abs(x - px) < w / 2 + 1.4 && y - py > -1.2 && y - py < 3.6);
      B.forestFill(0.6, ['leafO', 'leaf', 'leafO', 'leafB'], 0.2);
      B.scatter(1, 1, 82, 60, 150, 2.4, (x, y) => {
        if (hides(x, y) || nearWater(x, y)) return;
        const r = rng();
        if (r < 0.55) B.tree(x, y, { kind: rng() < 0.45 ? 'leafO' : rng() < 0.2 ? 'leafP' : 'leaf', r: rng.int(28, 44) });
        else if (r < 0.9) B.bush(x, y, { r: rng.int(9, 13), kind: rng() < 0.4 ? 'leafO' : 'leaf', flowers: rng() < 0.3 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 20), rng.int(6, 9)), { sw: 14, sh: 6, shadow: false });
      });
      for (let i = 0; i < 800; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST) continue;
        if (rng() < 0.75) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.3); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.7 + rng() * 0.6, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#ffb35c', '#e8a050'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
