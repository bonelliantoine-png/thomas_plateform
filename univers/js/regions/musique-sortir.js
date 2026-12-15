/* Région « Cité de la Nuit » : branche Sortir de la planète Musique.
   Arbre : Sortir (Gare de Minuit, au sud, à l'arrivée) → Boulevard des Clubs (au centre) et Prairie des
   Festivals (à l'est, derrière l'arche) ; Boulevard → Refuge des Oreilles (cour au sud-ouest, par une ruelle)
   et Friches et Sound Systems (plateau au nord-ouest, le long du fleuve, le plus loin). */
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
  const N = { root: 'musique-sortir', clubs: 'musique-clubs', risques: 'musique-soirees-risques', free: 'musique-free-party', fest: 'musique-festivals' };
  const NAME = 'Cité de la Nuit';

  REG['musique-sortir'] = {
    id: 'musique-sortir', planet: 'musique', branch: 'sortir', name: NAME, nodes: N,
    games: { 'musique-sortir': 'tap-tempo', 'musique-clubs': 'genre-match', 'musique-soirees-risques': 'filter-sweep', 'musique-free-party': 'step-sequencer', 'musique-festivals': 'setcurve' },
    build() {
      const W = 90, H = 64;
      const B = WORLD.builder({ id: 'musique-sortir', planet: 'musique', branch: 'sortir', name: NAME, W, H, seed: 7373 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = [];
      const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const C = (node, ent, tags, kinds = ['concept']) => slot(node, kinds, ent, tags);
      const npcSlots = B.npcSlots = [];
      const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const D = UCONTENT.musique.regions.sortir.districts;
      const zn = id => D[id].name;
      const arcade = (node, x, y, col, kinds = ['jeu'], tags = ['jeu']) => { const a = B.prop('arcade', x, y, [col], { sw: 22, sh: 8 }); B.light(a.x, a.y - 30, 44, col, 0.5, { night: true }); return slot(node, kinds, a, tags); };
      const chalk = (node, x, y, seed, tags = ['tableau', 'quiz']) => slot(node, ['defi', 'concept'], B.prop('chalkboard', x, y, [seed], { sw: 50, sh: 8 }), tags);
      const board = (node, x, y, seed, tags) => slot(node, ['experience', 'ressource'], B.prop('noticeBoard', x, y, [seed], { sw: 40, sh: 8 }), tags || ['affiche', 'annonce']);
      const sandw = (node, x, y, txt, tags) => slot(node, ['ressource'], B.prop('sandwichBoard', x, y, [txt], { sw: 16, sh: 6 }), tags || ['article', 'vidéo', 'podcast']);
      const chest = (node, x, y, col = '#e6c06a') => slot(node, ['objet'], B.prop('chest', x, y, [col], { sw: 22, sh: 8 }), ['objet']);
      const neonL = (x, y, col, r = 60, i = 0.7) => B.light(x * T, y * T, r, col, i, { night: true, flicker: 0.08 });

      /* ================= SOLS ================= */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const n = PX.fbm(x / 7, y / 7, 31, 2);
        const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
        if (edge < 1.2 + n * 3) B.set(x, y, M.FOREST);
      }
      // plateau des friches (nord-ouest) et fleuve
      B.heightRect(0, 0, 44, 18, 2);
      B.rect(0, 0, 44, 18, M.GRAVEL);
      B.blob(12, 13, 8, 3, M.DIRT, 0.35); B.blob(34, 14, 7, 3, M.DIRT, 0.35); B.blob(6, 9, 4, 3, M.GRASS, 0.4); B.blob(40, 9, 3, 4, M.GRASS, 0.4);
      B.rect(0, 0, 44, 3, M.WATER);
      B.rect(2, 3, 30, 2, M.WOOD); // quai
      B.rect(27, 9, 10, 6, M.ASPHALT); // dalle du hangar
      // la ville : ruelles, boulevard, trottoirs
      B.rect(0, 20, 63, 20, M.COBBLE);
      for (const [x, y, rx] of [[9, 22.6, 4], [27, 23, 3.4], [35, 22, 2.6], [17, 21, 2.4]]) B.blob(x, y, rx, 1.6, M.GRASS, 0.35);
      B.rect(0, 33, 63, 4, M.ASPHALT);
      B.rect(0, 31, 63, 2, M.PLAZA); B.rect(0, 37, 63, 2, M.PLAZA);
      // îlot nord-est (au pied du plateau)
      B.rect(44, 0, 19, 20, M.COBBLE);
      B.rect(44, 0, 3, 31, M.ASPHALT);
      B.disc(55, 14, 3.4, M.PLAZA);
      B.rect(48, 11, 6, 2, M.WOOD); // terrasse du café
      B.blob(59, 4, 3, 3, M.GRASS, 0.3); B.blob(50, 4, 2.5, 2, M.GRASS, 0.3);
      // parvis de la gare et quais
      B.rect(25, 40, 38, 18, M.PLAZA);
      B.rect(25, 58, 38, 2, M.PLAZA);
      B.rect(0, 60, W, 2, M.GRAVEL);
      B.rect(59, 39, 4, 19, M.ASPHALT);
      B.path([[61, 50], [66, 50], [66, 40]], 3, M.DIRT);
      B.rect(63, 49, 27, 9, M.ASPHALT); // parking des taxis et dépôt
      // refuge (cour-jardin)
      B.rect(0, 40, 25, 20, M.GRASS);
      B.rect(13, 39, 3, 7, M.COBBLE);
      B.path([[14.5, 45], [12.5, 51], [6, 54], [3, 57]], 2, M.PLAZA);
      B.path([[12.5, 51], [20, 54], [23, 57]], 2, M.PLAZA);
      B.disc(12.5, 51.6, 3.4, M.PLAZA);
      B.blob(5, 47, 3, 2, M.MEADOW, 0.3, [M.GRASS]); B.blob(20, 50, 3, 2, M.MEADOW, 0.3, [M.GRASS]);
      // prairie des festivals
      B.rect(63, 0, 27, 48, M.GRASS);
      B.blob(77, 26, 9, 5, M.DIRT, 0.3); B.blob(70, 8, 5, 4, M.MEADOW, 0.3); B.blob(86, 44, 4, 3, M.MEADOW, 0.3); B.blob(68, 44, 4, 3, M.MEADOW, 0.3);
      B.blob(82, 40, 6, 5, M.MEADOW, 0.25, [M.GRASS]);
      B.path([[66, 47], [66, 38], [72, 32], [77, 28]], 2.6, M.DIRT);
      B.path([[72, 32], [80, 34], [84, 40]], 2, M.DIRT);
      B.path([[77, 26], [84, 14], [84.5, 10]], 2, M.DIRT);
      B.blob(66.5, 4, 2.6, 1.8, M.WATER, 0.25); // mare
      for (let x = 0; x < 63; x++) B.set(x, 0, M.WATER);
      B.rect(44, 0, 3, 1, M.ASPHALT);
      B.stairs(30, 18, 3, 2);

      /* ================= DÉCOR ================= */
      // marquages : axe du boulevard, rue nord-sud, parking
      for (let x = 1; x < 62; x += 2.2) B.decal(ART.soDash(22, 3), x * T, 35 * T - 2, 0.75);
      for (let y = 1; y < 30; y += 2.2) B.decal(ART.soDash(3, 22), 45.5 * T, y * T, 0.75);
      for (let x = 64; x < 88; x += 2.6) B.decal(ART.soDash(3, 40), x * T, 49.4 * T, 0.7);
      for (let x = 29; x < 33; x += 0.8) B.decal(ART.soDash(10, 118), x * T, 33.15 * T, 0.75);
      for (let x = 44.4; x < 47; x += 0.8) B.decal(ART.soDash(10, 56), x * T, 29.3 * T, 0.75);
      // rails et train
      B.decal(ART.rails(W * T), 0, 61 * T - 6, 1);
      B.sprite(70, 63.4, ART.train('#2f3f6a'), { sw: 200, sh: 30, shadow: false });

      // ----- GARE DE MINUIT -----
      const gare = B.building(33.4, 57.6, { w: 288, wallH: 84, roof: 'slate', roofRamp: 'roofB', wall: 'plaster', wallColor: '#c9b8a8', sign: 'GARE DE MINUIT', signStyle: 'board', signColor: '#2a2440', door: 'double', doorW: 30, windows: 4, extras: ['lights', 'plants'], seed: 801 });
      slot(N.root, ['experience', 'ressource'], gare, ['gare', 'trajet', 'retour', 'nuit']);
      const clock = B.prop('soClockTower', 44.6, 57.6, [], { sw: 46, sh: 14 });
      slot(N.root, ['objet', 'concept'], clock, ['horloge', 'minuit']);
      B.light(clock.x, clock.y - 112, 70, '#fff0c0', 0.8, { night: true });
      const metro = B.prop('soMetro', 29.4, 52.4, [], { sw: 60, sh: 26 }); C(N.root, metro, ['plan du métro', 'métro', 'retour', 'dernier']);
      B.light(metro.x, metro.y - 44, 70, '#ffe6a0', 0.7, { night: true });
      const lock = B.prop('soLockers', 52.2, 52.6, [], { sw: 48, sh: 10 }); C(N.root, lock, ['consigne', 'bagages', 'sac']);
      const affi = B.prop('uxEasel', 38.6, 46.4, ['posters', { w: 52, h: 26, legs: 'post', frame: '#2c2c3a', seed: 8 }], { sw: 48, sh: 6 }); C(N.root, affi, ['panneau d', 'affichage', 'choisir une soirée']);
      const pmetro = B.prop('uxEasel', 33, 47.4, ['metro', { w: 30, h: 22, legs: 'post', frame: '#3f6a4a', seed: 2 }], { sw: 28, sh: 6 }); C(N.root, pmetro, ['plan du métro', 'prévoir le retour']);
      const psalle = B.prop('uxEasel', 48.2, 46.6, ['plan', { w: 30, h: 22, legs: 'easel', seed: 6 }], { sw: 28, sh: 6 }); C(N.root, psalle, ['plan de la salle', 'qui fait quoi']);
      const benchR = B.prop('bench', 40.6, 50.2, [], { sw: 32, sh: 6 }); C(N.root, benchR, ['banc', 'retrouvailles', 'plusieurs']);
      const foot = B.sprite(37.4, 52.8, ART.soFootprints(), { solid: false, shadow: false }); C(N.root, foot, ['empreintes', 'pas au sol', 'danser librement']);
      const shelf = B.prop('vinylRack', 35.6, 45.6, [33, 48], { sw: 42, sh: 8 }); slot(N.root, ['secret'], shelf, ['étagère', 'disques', 'discothèque']);
      arcade(N.root, 26.6, 46.6, '#ff4fa0');
      chalk(N.root, 57.8, 55.6, 3);
      const bus = B.prop('busStop', 55.4, 45.4, [], { sw: 66, sh: 8 }); slot(N.root, ['experience', 'concept'], bus, ['noctilien', 'retour', 'rex', 'nuit']); B.light(bus.x + 10, bus.y - 30, 50, '#ffe7a8', 0.6, { night: true });
      const morrisG = B.prop('morris', 27.4, 56.4, [5], { sw: 24, sh: 10 }); slot(N.root, ['experience', 'ressource'], morrisG, ['station', 'soirée', 'apéro']);
      board(N.root, 47.6, 56.2, 31, ['risques', 'article', 'technopol']);
      sandw(N.root, 30.2, 46.2, 'INFO', ['risques auditifs', 'article']);
      const vend = B.prop('vending', 56.8, 57.2, ['#e25a5a'], { sw: 22 }); B.light(vend.x, vend.y - 20, 50, '#ffd0d0', 0.5, { night: true });
      for (const [x, y] of [[26, 44.6], [36, 44.6], [42, 44.6], [50, 44.6], [57.6, 44.6], [26, 52], [58.4, 51], [27, 59.4], [36, 59.4], [50, 59.4], [60, 59.4]]) B.lampAt(x, y);
      B.prop('bench', 40.6, 59.2, [], { sw: 32, sh: 6 }); B.prop('bench', 53.4, 59.2, [], { sw: 32, sh: 6 });
      B.prop('bench', 28.6, 49.6, [], { sw: 32, sh: 6 });
      for (const [x, y, s] of [[31.6, 44.6, 2], [46.4, 44.6, 5], [54.6, 49.6, 7], [37.2, 49.4, 3]]) B.prop('pot', x, y, [s], { sw: 12, sh: 6 });
      B.decal(ART.manhole(), 44 * T, 47 * T, 1); B.decal(ART.puddle(4), 50 * T, 49.6 * T, 0.8);
      const fnt = B.sprite(44.6, 48.2, ART.fountain(), { fps: 6, sw: 64, sh: 22 });
      for (const [x, y] of [[26.6, 50.6], [26.6, 55.2], [58.2, 48], [52.2, 55.6], [32.4, 56.6]]) B.tree(x, y, { kind: 'leaf', r: 30, trunkH: 18 });
      for (const [x, y, c] of [[30, 50.4, '#ff8fb0'], [50.6, 50.2, '#ffd75e'], [55.8, 53.6, '#9fb8ff']]) B.decal(ART.flowerBed(c, 24), x * T - 26, y * T - 15, 1);
      B.sprite(49.6, 53.6, ART.stall('#2f4f6f'), { sw: 52, sh: 12 });
      B.npc({ id: 'gn', x: 49.6, y: 54.3, role: 'browse', dir: 'up', seed: 913 });
      B.animal({ kind: 'pigeon', x: 44.6, y: 49.8, n: 4, spread: 50 });
      npcSlot(N.root, 47.4, 50.6, 'stand', { dir: 'left' });
      npcSlot(N.root, 31, 53.6, 'stand', { dir: 'right' });
      npcSlot(N.root, 41, 48, 'wander', { area: [30, 45, 26, 6] });
      B.npc({ id: 'gs1', x: 40, y: 50.5, role: 'sit', seed: 901 }); B.npc({ id: 'gs2', x: 28.6, y: 49.9, role: 'sit', seed: 902 });
      B.npc({ id: 'gs3', x: 40.6, y: 59.5, role: 'sit', seed: 903 }); B.npc({ id: 'gs4', x: 53.4, y: 59.5, role: 'sit', seed: 904 });
      for (let k = 0; k < 4; k++) B.npc({ id: 'gw' + k, x: 32 + k * 6, y: 48, role: 'wander', area: [27, 45, 32, 9], seed: 905 + k, bubble: k === 2 ? 'talk' : null });
      B.npc({ id: 'gd', x: 37.4, y: 53, role: 'dancer', seed: 910, bubble: 'note' });
      B.npc({ id: 'gq1', x: 54.6, y: 46, role: 'stand', dir: 'left', seed: 911 }); B.npc({ id: 'gq2', x: 56.2, y: 46.2, role: 'stand', dir: 'left', seed: 912 });
      for (let k = 0; k < 3; k++) B.npc({ id: 'gp' + k, x: 30 + k * 9, y: 58.8, role: 'wander', area: [26, 58, 34, 1.5], seed: 915 + k });
      B.animal({ kind: 'pigeon', x: 40, y: 48.4, n: 5, spread: 70 }); B.animal({ kind: 'cat', x: 57.6, y: 58.6, col: '#2c2c3a' });
      // taxis, dépôt de bus, parking
      B.prop('soTaxi', 60.8, 45.6, [], { sw: 56, sh: 12 }); B.prop('soTaxi', 60.8, 48.6, [], { sw: 56, sh: 12 });
      B.sprite(70.4, 52.4, ART.van('#2f4f6f'), { sw: 70, sh: 14 }); B.prop('car', 76.6, 52.6, ['#e25a5a', 4], { sw: 56, sh: 12 }); B.prop('car', 83.4, 53.4, ['#4f7fe0', 6], { sw: 56, sh: 12 });
      B.building(64.4, 59.6, { w: 192, wallH: 56, roofD: 30, roof: 'metal', wall: 'concrete', wallColor: '#5a5f6a', sign: 'DÉPÔT', signStyle: 'board', signColor: '#2a2440', door: 'shutter', doorW: 34, windows: 2, seed: 803 });
      B.building(71.8, 59.6, { w: 160, wallH: 84, roof: 'flat', wall: 'brick', windows: 3, seed: 805, extras: ['ac', 'lights'] });
      B.building(78, 59.6, { w: 192, wallH: 70, roof: 'slate', wall: 'plaster', wallColor: '#a8a0b8', sign: 'HÔTEL', signStyle: 'neon', signColor: '#ffd84f', door: 'glass', windows: 3, seed: 807 });
      for (const [x, y] of [[64.6, 51], [72, 54.6], [79, 54.6], [86, 54.6]]) B.lampAt(x, y);
      B.npc({ id: 'tx1', x: 62.4, y: 47, role: 'stand', dir: 'left', seed: 920 });
      B.npc({ id: 'tx2', x: 75, y: 55, role: 'wander', area: [64, 54, 24, 3], seed: 921 });

      // ----- BOULEVARD DES CLUBS -----
      // rangée nord (portes sur le boulevard)
      const cluboA = { w: 160, wallH: 84, roof: 'flat', wall: 'concrete', wallColor: '#3a3448', door: 'double', windows: 2, extras: ['ac', 'graffiti'], seed: 811, sign: 'TECH NOIRE', signStyle: 'neon', signColor: '#a66bff' };
      const tn = B.building(7, 30.6, cluboA); slot(N.clubs, ['experience'], tn, ['tech noire', 'replicant', 'soirées']);
      const rexO = { w: 192, wallH: 84, roof: 'flat', wall: 'brick', door: 'double', windows: 2, extras: ['vents', 'lights'], seed: 813, marquee: 'REX', marqueeColor: '#52f2ff', clutter: false };
      const rex = B.building(17.4, 30.6, rexO); const rexF = ART.soClubFacade(rexO); rex.cv = rexF.cv; rex.glow = rexF.glow;
      slot(N.clubs, ['experience', 'concept'], rex, ['rex', 'porte', 'physio', 'nuit au rex']);
      neonL(20.4, 28.6, '#52f2ff', 90, 0.9);
      B.emitter({ kind: 'note', x: rex.door.x, y: 30.6 * T - 40, rate: 0.7, spread: 20 });
      B.emitter({ kind: 'note', x: 10 * T, y: 30.6 * T - 50, rate: 0.4 });
      B.emitter({ kind: 'note', x: 50.6 * T, y: 30.6 * T - 50, rate: 0.5 });
      B.emitter({ kind: 'smoke', x: 56.4 * T, y: 30.6 * T - 90, rate: 0.9 });
      const rope = B.prop('soVelvetRope', 22.4, 31.9, [52], { sw: 52, sh: 6 }); C(N.clubs, rope, ['corde', 'velours', 'physio']);
      const qp = B.prop('soQueuePosts', 26.2, 32.8, [96], { sw: 4, sh: 4, solid: false });
      B.building(2, 30.6, { w: 160, wallH: 70, roof: 'tile', roofRamp: 'roofS', wall: 'plaster', wallColor: '#8a7a9a', sign: 'BAR', signStyle: 'neon', signColor: '#ff8f3a', shop: true, door: 'glass', awning: '#c0405a', awningW: 50, seed: 815 });
      B.building(24.2, 30.6, { w: 160, wallH: 84, roof: 'slate', wall: 'brick', windows: 3, flowerbox: 1, seed: 817, chimney: 1 });
      const theatre = B.prop('soTheatre', 36.4, 30.6, [], { sw: 104, sh: 30 }); slot(N.clubs, ['secret'], theatre, ['rideau', 'théâtre', 'scène rouge']);
      neonL(36.4, 27.6, '#ffd84f', 70, 0.6);
      const lbn = B.building(40, 30.6, { w: 128, wallH: 84, roof: 'flat', wall: 'concrete', wallColor: '#4a4058', sign: 'NUIT BLANCHE', signStyle: 'neon', signColor: '#ff4fa0', door: 'double', windows: 1, extras: ['lights'], seed: 819 });
      slot(N.clubs, ['experience', 'concept'], lbn, ['enseigne', 'adresses', 'mythiques', 'station']);
      B.building(47.6, 30.6, { w: 192, wallH: 84, roof: 'flat', wall: 'brick', sign: 'NOUVELLE VAGUE', signStyle: 'neon', signColor: '#52f2ff', door: 'double', windows: 2, extras: ['ac', 'posters'], seed: 821 });
      B.building(54.2, 30.6, { w: 128, wallH: 70, roof: 'tile', wall: 'plaster', wallColor: '#b8a8c8', sign: 'KEBAB', signStyle: 'neon', signColor: '#ffd84f', shop: true, door: 'glass', awning: '#e25a5a', awningW: 46, seed: 823 });
      B.building(58.6, 30.6, { w: 128, wallH: 84, roof: 'slate', wall: 'plaster', wallColor: '#9a8a7a', windows: 2, seed: 825 });
      // rangée sud (dos au boulevard, portes vers la gare et le refuge)
      B.building(0.6, 44.4, { w: 160, wallH: 84, roof: 'tile', roofRamp: 'roofS', wall: 'brick', windows: 3, seed: 831, chimney: 1 });
      B.building(6.2, 44.4, { w: 192, wallH: 70, roof: 'slate', wall: 'plaster', wallColor: '#a8b8c8', windows: 3, seed: 833 });
      B.building(16, 44.4, { w: 160, wallH: 84, roof: 'tile', wall: 'plaster', wallColor: '#c8b0a0', windows: 3, flowerbox: 1, seed: 835 });
      B.building(21.2, 44.4, { w: 112, wallH: 70, roof: 'slate', wall: 'brick', windows: 2, seed: 837 });
      const station = B.building(25.6, 44.4, { w: 192, wallH: 70, roof: 'tile', wall: 'brick', sign: 'LA STATION', signStyle: 'neon', signColor: '#ff8f3a', shop: true, door: 'glass', awning: '#3f7a55', awningW: 60, extras: ['lights'], seed: 839 });
      slot(N.clubs, ['experience'], station, ['station', 'gare des mines', 'apéro']);
      B.building(32.6, 44.4, { w: 192, wallH: 84, roof: 'slate', wall: 'plaster', wallColor: '#9aa0b0', sign: 'HÔTEL DU QUAI', signStyle: 'board', signColor: '#2a2440', door: 'glass', windows: 3, seed: 841 });
      B.building(39, 44.4, { w: 160, wallH: 70, roof: 'tile', wall: 'plaster', wallColor: '#d8c0a0', sign: 'PHARMACIE', signStyle: 'neon', signColor: '#7cc46a', shop: true, door: 'glass', seed: 843 });
      B.building(47.6, 44.4, { w: 128, wallH: 84, roof: 'slate', wall: 'brick', windows: 2, seed: 845, chimney: 1 });
      // mobilier du boulevard
      const flyers = B.sprite(9.6, 39.6, ART.posterWall(21, 96), { sw: 96, sh: 8 }); C(N.clubs, flyers, ['flyer', 'programmation', 'collé']);
      const neon = B.prop('soNeonSign', 45.8, 38.8, ['24H', '#52f2ff'], { sw: 14, sh: 6 }); C(N.clubs, neon, ['enseigne lumineuse', 'adresses']);
      neonL(45.8, 38, '#52f2ff', 50, 0.7);
      arcade(N.clubs, 30.4, 32.2, '#a66bff');
      chalk(N.clubs, 52.2, 38.8, 5);
      board(N.clubs, 15, 32.4, 35, ['risques', 'technopol', 'article']);
      sandw(N.clubs, 34.4, 38.8, 'CLUB', ['article', 'risques auditifs']);
      for (let x = 3; x < 62; x += 6.5) { B.lampAt(x, 32.2); B.lampAt(x + 3, 38.6); }
      B.string(4 * T, 31 * T - 60, 60 * T, 31 * T - 60, { sag: 30 });
      B.string(4 * T, 37 * T - 10, 60 * T, 37 * T - 10, { sag: 26, cols: ['#ff4fa0', '#52f2ff', '#a66bff'] });
      B.poles([[1.4, 38.4], [16.6, 38.4], [28.8, 38.4], [41.4, 38.4], [57, 38.4]]);
      B.prop('car', 12, 35.6, ['#e25a5a', 2], { sw: 56, sh: 12 }); B.prop('soTaxi', 38, 34.6, [], { sw: 56, sh: 12 }); B.prop('car', 55, 35.8, ['#7a5ad8', 5], { sw: 56, sh: 12 });
      B.prop('scooter', 33.6, 32.4, ['#ffd84f'], { sw: 24, sh: 6 }); B.prop('bike', 5.6, 38.6, ['#52f2ff'], { sw: 26, sh: 6 });
      for (const [x, y] of [[13.2, 38.8], [50, 32.4], [61.2, 38.8]]) B.prop('trash', x, y, [], { sw: 12, sh: 6 });
      B.decal(ART.manhole(), 24 * T, 35.4 * T, 1); B.decal(ART.manhole(), 50 * T, 34.6 * T, 1); B.decal(ART.puddle(8), 30 * T, 36 * T, 0.7);
      // file d'attente au Rex, physio
      for (let k = 0; k < 7; k++) B.npc({ id: 'rq' + k, x: 23.6 + k * 0.9, y: 32.5 + (k % 2) * 0.25, role: 'stand', dir: 'left', seed: 930 + k, bubble: k === 3 ? 'talk' : null });
      npcSlot(N.clubs, 19.2, 31.6, 'stand', { dir: 'right' });
      npcSlot(N.clubs, 43.2, 32.6, 'stand', { dir: 'down' });
      npcSlot(N.clubs, 28, 36.6, 'wander', { area: [4, 37, 56, 1.6] });
      for (let k = 0; k < 5; k++) B.npc({ id: 'bw' + k, x: 8 + k * 10, y: 31.8, role: 'wander', area: [2, 31, 58, 1.4], seed: 940 + k });
      for (let k = 0; k < 3; k++) B.npc({ id: 'bs' + k, x: 12 + k * 18, y: 38, role: 'wander', area: [2, 37, 58, 1.4], seed: 946 + k });
      B.npc({ id: 'bt1', x: 41.2, y: 32.4, role: 'stand', dir: 'down', seed: 950 }); B.npc({ id: 'bt2', x: 42, y: 32.6, role: 'stand', dir: 'left', seed: 951 });
      B.animal({ kind: 'cat', x: 6, y: 38.9, col: '#e8a050' }); B.animal({ kind: 'pigeon', x: 32, y: 38.2, n: 4, spread: 60 });
      for (const [k, col] of [[0, '#52f2ff'], [1, '#ff4fa0'], [2, '#a66bff']]) B.light(20 * T, 33 * T, 60, col, 1, { night: true, move: t => ({ x: (20 + k * 14) * T + Math.sin(t * 0.8 + k * 2) * 120, y: 34.6 * T + Math.cos(t * 1.2 + k) * 30 }) });
      // ruelles derrière les clubs (rangée nord : arrières-cours)
      for (const [x, y] of [[4, 22], [14, 22.4], [26, 22], [38, 22.4]]) B.lampAt(x, y);
      for (const [x, y] of [[8, 25.6], [21, 25.2], [35.6, 25.6]]) { B.prop('trash', x, y, [], { sw: 12, sh: 6 }); B.prop('barrel', x + 1.2, y, [], { sw: 14, sh: 6 }); }
      B.sprite(17, 24.6, ART.laundry(7), { sw: 4, sh: 4, shadow: false });
      const afterR = B.building(3, 24.8, { w: 128, wallH: 56, roofD: 30, roof: 'tile', wall: 'plaster', wallColor: '#c8a890', sign: 'AFTER', signStyle: 'neon', signColor: '#ff8f3a', shop: true, door: 'glass', seed: 851 });
      B.building(40, 24.8, { w: 112, wallH: 56, roofD: 30, roof: 'slate', wall: 'brick', windows: 2, seed: 853 });
      B.animal({ kind: 'cat', x: 23, y: 25.4, col: '#2c2c3a' }); B.animal({ kind: 'cat', x: 31, y: 21.4, col: '#efe6d6' });
      B.npc({ id: 'ra1', x: 20, y: 22.6, role: 'wander', area: [2, 20.5, 40, 3], seed: 955 });
      B.poles([[1.2, 21], [12, 21], [24, 21], [35, 21], [43, 21]]);
      // îlot nord-est : café des afters, rose des vents, autocollants
      const cafe = B.building(47.6, 10.6, { w: 192, wallH: 70, roof: 'tile', wall: 'plaster', wallColor: '#e0c8a8', sign: 'LE PETIT MATIN', signStyle: 'wood', shop: true, door: 'glass', awning: '#c0405a', awningW: 70, extras: ['plants', 'lights'], seed: 855 });
      slot(N.clubs, ['experience', 'ressource'], cafe, ['station', 'soirée', 'afters']);
      const croiss = B.prop('uxTable', 50.6, 12.6, ['croissants', '#e8e0d0'], { sw: 28, sh: 8 }); C(N.clubs, croiss, ['croissants', 'comptoir', 'afters']);
      B.prop('cafeTable', 53.4, 12.4, ['#c0405a'], { sw: 24, sh: 8 }); B.prop('cafeTable', 48, 12.8, ['#3f7a55'], { sw: 24, sh: 8 });
      const rose = B.prop('soWindRose', 55, 15.4, [], { sw: 22, sh: 8 }); C(N.clubs, rose, ['rose des vents', 'choisir un lieu']);
      const stick = B.prop('uxTable', 59.4, 15.4, ['stickers', '#3a3448'], { sw: 28, sh: 8 }); C(N.clubs, stick, ['autocollants', 'rouleau', 'photos']);
      B.building(54.8, 10.4, { w: 224, wallH: 84, roof: 'slate', wall: 'brick', windows: 4, flowerbox: 1, seed: 857, chimney: 1 });
      B.building(48, 24.6, { w: 128, wallH: 70, roof: 'tile', roofRamp: 'roofB', wall: 'plaster', wallColor: '#a0b0c0', sign: 'DISQUAIRE', signStyle: 'wood', shop: true, door: 'glass', seed: 859 });
      B.building(56.6, 24.6, { w: 192, wallH: 70, roof: 'slate', wall: 'brick', windows: 3, seed: 861 });
      chest(N.clubs, 61.4, 18.6, '#ff4fa0');
      B.emitter({ kind: 'smoke', x: 52 * T, y: 10.6 * T - 120, rate: 0.6 }); B.emitter({ kind: 'note', x: 50.6 * T, y: 12 * T - 40, rate: 0.3 });
      for (const [x, y] of [[48.4, 16], [61.6, 12], [61.6, 20], [48.4, 20.4], [55, 18.6]]) B.lampAt(x, y);
      npcSlot(N.clubs, 52, 13.4, 'sit', {});
      B.npc({ id: 'nc1', x: 48, y: 13.2, role: 'sit', seed: 960 }); B.npc({ id: 'nc2', x: 55.6, y: 17, role: 'wander', area: [49, 14, 12, 6], seed: 961 });
      B.animal({ kind: 'pigeon', x: 55, y: 16.6, n: 4, spread: 50 });
      B.sprite(46, 2.4, ART.signpost(['PLATINES ↑']), { sw: 6, sh: 5 });

      // ----- REFUGE DES OREILLES -----
      const stand = B.prop('soLanternStand', 12.5, 49.6, [], { sw: 92, sh: 16 }); C(N.risques, stand, ['lanterne', 'stand', 'prévention', 'refuge']);
      B.light(stand.x, stand.y - 44, 110, '#ffb86a', 0.9, { night: true, flicker: 0.06 });
      const meter = B.sprite(4.6, 48.6, ART.soSoundMeter(), { fps: 2, sw: 16, sh: 6 }); C(N.risques, meter, ['sonomètre', 'décibels', 'temps']);
      const plugs = B.prop('soEarplugStand', 19.4, 47.6, [], { sw: 24, sh: 6 }); C(N.risques, plugs, ['présentoir', 'bouchons', 'filtrants']);
      const law = B.prop('uxEasel', 22.4, 52.6, ['law', { w: 26, h: 22, legs: 'post', frame: '#2f4f9f', seed: 4 }], { sw: 24, sh: 6 }); C(N.risques, law, ['panneau officiel', 'loi', 'son en france']);
      const shell = B.prop('uxPedestal', 3, 54.4, ['shell', '#e8b0a0'], { sw: 18, sh: 6 }); C(N.risques, shell, ['coquillage', 'siffle', 'acouphène']);
      const charte = B.prop('uxEasel', 8.6, 56.6, ['rules', { w: 26, h: 22, legs: 'easel', seed: 5 }], { sw: 24, sh: 6 }); C(N.risques, charte, ['charte', 'consentement']);
      const fount = B.sprite(17.6, 54.4, ART.soWaterFountain(), { fps: 3, sw: 16, sh: 6 }); C(N.risques, fount, ['fontaine', 'eau', 'pauses', 'chaleur']);
      const ear = B.prop('uxPedestal', 23, 57, ['ear', '#e6a088'], { sw: 18, sh: 6 }); slot(N.risques, ['secret'], ear, ['maquette', 'oreille', 'cellules']);
      const disp = B.prop('vending', 2.4, 46.4, ['#3f7a55'], { sw: 22 }); slot(N.risques, ['objet'], disp, ['distributeur', 'bouchons']); B.light(disp.x, disp.y - 20, 50, '#c8ffd8', 0.5, { night: true });
      chest(N.risques, 23.4, 46.4, '#52f2ff');
      arcade(N.risques, 7.4, 46.6, '#52f2ff');
      chalk(N.risques, 15.6, 57.4, 6);
      const tentP = B.sprite(4.6, 52, ART.tent('#3fa7a0'), { sw: 56, sh: 14 }); slot(N.risques, ['experience', 'concept'], tentP, ['ear we are', 'habitudes', 'écoute']);
      board(N.risques, 20.6, 49.8, 37, ['techno parade', 'défiler', 'safer', 'article']);
      sandw(N.risques, 10.4, 45.6, 'ORL', ['prévention auditive', 'article', 'oreilles']);
      sandw(N.risques, 22.4, 49.6, 'SAFER', ['safer', 'application', 'harcèlement']);
      slot(N.risques, ['ressource'], B.prop('uxEasel', 16.4, 45.6, ['text', { w: 24, h: 18, legs: 'stand', seed: 9 }], { sw: 14, sh: 6 }), ['safer', 'application', 'harcèlement']);
      for (const [x, y] of [[9, 47.6], [16, 47.6], [9, 55.4], [21, 55.4], [1.6, 50.6]]) B.lampAt(x, y);
      for (const [x0, x1, y] of [[1.6, 9, 47.6], [16, 23.6, 47.6], [1.6, 9, 55.4], [9, 21, 55.4]]) B.string(x0 * T, y * T - 46, x1 * T, y * T - 46, { sag: 16, cols: ['#ffb86a', '#ffd84f', '#ff8f3a'] });
      B.prop('bench', 6.2, 51.2, [], { sw: 32, sh: 6 }); B.prop('bench', 19.6, 51.2, [], { sw: 32, sh: 6 });
      B.decal(ART.flowerBed('#ff8fb0', 26), 2 * T, 57 * T, 1);
      npcSlot(N.risques, 12.5, 50.8, 'stand', { dir: 'down' });
      npcSlot(N.risques, 6, 49.4, 'stand', { dir: 'right' });
      npcSlot(N.risques, 18.6, 52.2, 'stand', { dir: 'left' });
      B.npc({ id: 'ro1', x: 6.2, y: 51.5, role: 'sit', seed: 970 }); B.npc({ id: 'ro2', x: 19.6, y: 51.5, role: 'sit', seed: 971 }); B.npc({ id: 'ro3', x: 14, y: 54.4, role: 'wander', area: [4, 52, 18, 5], seed: 972 });
      // clôture : haie à l'est, grille au sud
      for (let y = 44.8; y < 59.4; y += 1.25) B.bush(24.6, y, { r: 10, wide: 1 });
      B.solid(24.6 * T - 8, 44.3 * T, 16, 15.4 * T); // la haie est continue
      B.sprite(0, 59.4, ART.fence(24, 'metal'), { sw: 24 * 32, sh: 6, sx: 24 * 16, shadow: false });
      B.gates.push({ req: N.clubs, opens: N.risques, x: 14.2, y: 44.6, kind: 'h', len: 128, label: zn(N.risques) });

      // ----- FRICHES ET SOUND SYSTEMS -----
      const ferry = B.sprite(14, 3.4, ART.soFerry(), { solid: false, shadow: false }); C(N.free, ferry, ['ferry', 'rouillé', 'raves anglaises']);
      B.light(ferry.x, ferry.y - 40, 80, '#ffcf7a', 0.4, { night: true });
      const hangar = B.sprite(32, 13.6, ART.soHangar(), { fps: 2.1, sw: 210, sh: 20 });
      slot(N.free, ['objet', 'concept'], hangar, ['mur d', 'enceintes', 'hangar', 'sound system']);
      R.music = { x: hangar.x, y: hangar.y - 30, r: 700 };
      B.emitter({ kind: 'note', x: hangar.x, y: hangar.y - 60, rate: 1.4, spread: 90 });
      for (const [k, col] of [[0, '#ff4fa0'], [1, '#52f2ff'], [2, '#a66bff'], [3, '#78ff8a']]) B.light(32 * T, 12 * T, 70, col, 1.1, { night: true, move: t => ({ x: 32 * T + Math.sin(t * 1.6 + k * 1.6) * 100, y: 12.2 * T + Math.cos(t * 2.1 + k) * 30 }) });
      const truck = B.prop('soPaintedTruck', 9, 10, [1], { sw: 100, sh: 14 }); C(N.free, truck, ['camion bariolé', 'sound system', 'culture']);
      const conv = B.prop('soPaintedTruck', 13.4, 15.6, [2], { sw: 100, sh: 14 }); C(N.free, conv, ['convoi', 'camions', 'teknival']);
      B.prop('soPaintedTruck', 4.6, 15.8, [3], { sw: 100, sh: 14 });
      const lawW = B.prop('uxEasel', 22.4, 9, ['law', { w: 30, h: 24, legs: 'wall', frame: '#6a6f7a', seed: 7 }], { sw: 36, sh: 8 }); C(N.free, lawW, ['texte de loi', 'placardé', 'beats répétitifs']);
      const stampP = B.prop('uxPedestal', 41.4, 16, ['stamp', '#8a8f9a', { plinth: 'wood' }], { sw: 18, sh: 6 }); C(N.free, stampP, ['dossier', 'tamponné', 'cadre légal']);
      const barrier = B.prop('soBarrier', 22, 16.6, [], { sw: 30, sh: 6 }); C(N.free, barrier, ['barrière', 'entrouverte', 'déclarée', 'clandestine']);
      const bags = B.prop('soTrashBags', 38.6, 8.6, [], { sw: 56, sh: 8 }); C(N.free, bags, ['sacs poubelle', 'aucune trace']);
      const white = B.prop('uxPedestal', 2.6, 6.4, ['disc', '#f3ead6', { plinth: 'wood' }], { sw: 18, sh: 6 }); slot(N.free, ['secret'], white, ['disque', 'pochette blanche', 'contre la loi']);
      arcade(N.free, 26.4, 16.6, '#78ff8a');
      chalk(N.free, 42, 12, 4);
      board(N.free, 18.6, 6.4, 41, ['techno parade', 'défiler', 'spiral']);
      sandw(N.free, 36.4, 16.4, 'TEKNO', ['spiral tribe', 'article', 'technopol']);
      slot(N.free, ['ressource'], B.prop('crate', 20.6, 12.6, [61], { sw: 22, sh: 6 }), ['technopol', 'stigmatisation', 'article']);
      slot(N.free, ['ressource'], B.sprite(29.6, 4.6, ART.posterWall(25, 64), { sw: 64, sh: 8 }), ['spiral tribe', 'liberté', 'technopol']);
      for (const [x, y] of [[17.6, 12.4], [36.6, 5]]) { const br = B.prop('barrel', x, y, [], { sw: 14, sh: 6 }); B.emitter({ kind: 'fire', x: br.x, y: br.y - 20, rate: 3 }); B.light(br.x, br.y - 20, 70, '#ff9a4a', 0.8, { flicker: 0.15 }); }
      B.building(37.4, 6.6, { w: 192, wallH: 70, roof: 'metal', roofRamp: 'rust', wall: 'concrete', wallColor: '#6a6f7a', door: 'shutter', doorW: 34, windows: 2, extras: ['graffiti', 'vents'], seed: 871 });
      for (let k = 0; k < 4; k++) B.sprite(3 + k * 7.6, 4.8, ART.rock(80 + k, 6), { sw: 12, sh: 5, shadow: false });
      B.prop('ecContainer', 4.4, 8.2, ['#8a3a3a', 1], { sw: 66, sh: 14 }); B.prop('ecContainer', 41, 13.2, ['#3a5a7a', 2], { sw: 66, sh: 14 });
      B.prop('ecPallet', 26.6, 7.2, [3], { sw: 30, sh: 8 }); B.prop('ecPallet', 15.4, 7.4, [5], { sw: 30, sh: 8 });
      for (const [x, y] of [[19, 10], [33.6, 6.4], [6.6, 12.6], [24.4, 13]]) B.prop('soTire', x, y, [], { sw: 18, sh: 6 });
      B.prop('soWreck', 9.6, 4.4 + 2, [], { sw: 56, sh: 12 });
      B.sprite(17.4, 17, ART.ecGraffitiWall(5), { sw: 72, sh: 8 });
      for (const [x, y] of [[13.6, 9.4], [37.6, 16.6], [3, 17]]) B.prop('lamp', x, y, [], { sw: 6, sh: 5 });
      B.light(13.6 * T, 9.4 * T - 40, 80, '#ffd9a0', 1, { night: true, flicker: 0.2 }); B.light(37.6 * T, 16.6 * T - 40, 80, '#ffd9a0', 1, { night: true, flicker: 0.2 });
      npcSlot(N.free, 25.4, 12.8, 'stand', { dir: 'down' });
      npcSlot(N.free, 12.4, 12.4, 'stand', { dir: 'left' });
      for (let k = 0; k < 8; k++) B.npc({ id: 'fd' + k, x: 27 + (k % 4) * 2.4, y: 14.4 + Math.floor(k / 4) * 1.4, role: 'dancer', phase: k, seed: 980 + k, bubble: k === 5 ? 'note' : null });
      B.npc({ id: 'fs1', x: 17, y: 13, role: 'sit', seed: 990 }); B.npc({ id: 'fw1', x: 8, y: 6, role: 'wander', area: [3, 5, 24, 3], seed: 991 });
      B.animal({ kind: 'duck', x: 30, y: 1.4, n: 3, spread: 120 });
      B.gates.push({ req: N.clubs, opens: N.free, x: 31.5, y: 17.7, kind: 'h', len: 104, label: zn(N.free) });

      // ----- PRAIRIE DES FESTIVALS -----
      const top = B.sprite(77, 21, ART.soBigTop(), { fps: 2, sw: 220, sh: 26 });
      slot(N.fest, ['concept', 'experience'], top, ['chapiteau', 'grande scène', 'festival']);
      B.emitter({ kind: 'note', x: top.x, y: top.y - 60, rate: 1.2, spread: 100 });
      for (const [k, col] of [[0, '#ff4fa0'], [1, '#ffd84f'], [2, '#52f2ff'], [3, '#a66bff']]) B.light(77 * T, 25 * T, 80, col, 1.1, { night: true, move: t => ({ x: 77 * T + Math.sin(t * 1.1 + k * 1.6) * 150, y: 25.6 * T + Math.cos(t * 1.5 + k) * 40 }) });
      B.light(top.x, top.y - 40, 160, '#ffcf8a', 0.6, { night: true });
      const ferris = B.sprite(84.6, 10.4, ART.soFerris(), { fps: 1.2, sw: 60, sh: 14 }); C(N.fest, ferris, ['grande roue', 'festival', 'repères']);
      const posters = B.sprite(68.6, 41.6, ART.posterWall(29, 96), { sw: 96, sh: 8 }); C(N.fest, posters, ['mur d', 'affiches', 'festivals repères']);
      const scale = B.prop('soScale', 73.4, 37, [], { sw: 22, sh: 6 }); C(N.fest, scale, ['balance', 'plateaux', 'comparer']);
      const prog = B.prop('uxTable', 70.2, 31.6, ['program', '#8a5a32'], { sw: 28, sh: 8 }); C(N.fest, prog, ['programme', 'plié', 'planifier']);
      const piggy = B.prop('uxPedestal', 65.8, 36.4, ['piggy', '#ff8fb0', { plinth: 'wood' }], { sw: 18, sh: 6 }); C(N.fest, piggy, ['tirelire', 'cochon', 'budget']);
      const tentF = B.prop('soTentFlag', 80.4, 40.4, ['#3fa7a0', '#ffd84f'], { sw: 50, sh: 12 }); C(N.fest, tentF, ['fanion', 'tente', 'camping']);
      const vane = B.sprite(88, 31.6, ART.soWeatherVane(), { fps: 1.3, sw: 12, sh: 6 }); C(N.fest, vane, ['girouette', 'soleil', 'pluie', 'plein air']);
      const cups = B.prop('uxTable', 75.6, 45, ['cups', '#3a6a8a'], { sw: 28, sh: 8 }); C(N.fest, cups, ['gobelets', 'pile', 'plus léger']);
      const flt = B.prop('soMiniFloat', 86.4, 45.4, [], { sw: 30, sh: 8 }); slot(N.fest, ['secret'], flt, ['char', 'décoré', 'parade']);
      const tentO = B.sprite(84.6, 36.8, ART.tent('#e25a5a'), { sw: 56, sh: 14 }); slot(N.fest, ['objet'], tentO, ['tente']);
      chest(N.fest, 88.2, 2.6, '#a66bff');
      const truckF = B.sprite(67.6, 27, ART.foodTruck('#7cc46a', 'BIO'), { sw: 88, sh: 14 }); slot(N.fest, ['experience'], truckF, ['we love green', 'vincennes', 'bois']);
      B.emitter({ kind: 'smoke', x: truckF.x - 30, y: truckF.y - 62, rate: 1.2 }); B.light(truckF.x - 5, truckF.y - 24, 70, '#ffcf7a', 0.6, { night: true });
      const stallF = B.sprite(71.4, 15.4, ART.stall('#a66bff'), { sw: 52, sh: 12 }); slot(N.fest, ['experience', 'ressource'], stallF, ['peacock', 'cultures électroniques', 'infos']);
      board(N.fest, 65.4, 44.6, 43, ['positiv', 'théâtre antique', 'orange']);
      sandw(N.fest, 72.2, 44.8, 'FEST', ['we love green', 'article']);
      slot(N.fest, ['ressource'], B.sprite(66.4, 20.8, ART.foodTruck('#ff8f3a', 'CRÊPES'), { sw: 88, sh: 14 }), ['technopol', 'article', 'stigmatisation']);
      arcade(N.fest, 87.6, 24.6, '#ffd84f');
      chalk(N.fest, 65.6, 12.4, 2);
      B.prop('soToilets', 87.4, 17.6, [3], { sw: 60, sh: 10 });
      B.sprite(66, 47.6, ART.soArch('PRAIRIE'), { solid: false, shadow: false });
      B.solid(64 * T, 47.6 * T - 8, 10, 8); B.solid(68 * T - 10, 47.6 * T - 8, 10, 8);
      for (const [x, y, c] of [[78.6, 44.6, '#ff8f3a'], [83.4, 43.2, '#a66bff'], [88, 40.2, '#3fa7a0'], [76.4, 39.8, '#e25a5a']]) B.sprite(x, y, ART.tent(c), { sw: 56, sh: 14 });
      for (const [x, y] of [[69, 6], [74, 5], [80, 2.6], [64.8, 29.6]]) B.prop('soHayBale', x, y, [], { sw: 26, sh: 8 });
      B.prop('picnic', 74.8, 33.8, [], { sw: 40, sh: 10 }); B.prop('picnic', 81.2, 31.4, [], { sw: 40, sh: 10 });
      for (const [x, y] of [[66.6, 40.4], [70.2, 34], [83, 34.4], [86.4, 27.6], [68, 18.2], [80.4, 13.4]]) B.lampAt(x, y);
      B.string(64 * T, 30 * T, 72 * T, 26 * T, { sag: 14 }); B.string(82 * T, 26 * T, 89 * T, 30 * T, { sag: 14 }); B.string(70 * T, 36 * T, 86 * T, 36 * T, { sag: 22 });
      npcSlot(N.fest, 71.2, 37.4, 'stand', { dir: 'right' });
      npcSlot(N.fest, 79.2, 34.4, 'stand', { dir: 'down' });
      for (let k = 0; k < 12; k++) B.npc({ id: 'pd' + k, x: 72.4 + (k % 6) * 1.8 + rng() * 0.5, y: 24.6 + Math.floor(k / 6) * 1.8, role: 'dancer', phase: k, seed: 1000 + k, bubble: k % 5 === 0 ? 'note' : null });
      B.npc({ id: 'pc1', x: 74.8, y: 34.2, role: 'sit', seed: 1020 }); B.npc({ id: 'pc2', x: 81.2, y: 31.8, role: 'sit', seed: 1021 });
      for (let k = 0; k < 3; k++) B.npc({ id: 'pw' + k, x: 70 + k * 6, y: 32, role: 'wander', area: [65, 28, 22, 16], seed: 1022 + k });
      B.npc({ id: 'pq1', x: 67.6, y: 28.2, role: 'stand', dir: 'up', seed: 1026 }); B.npc({ id: 'pq2', x: 68.4, y: 28.6, role: 'stand', dir: 'up', seed: 1027 });
      B.animal({ kind: 'duck', x: 66.5, y: 4, n: 2, spread: 30 });
      // clôture du festival : haie, arche au sud
      for (let y = 1; y < 47; y += 1.3) B.bush(63.5, y, { r: 10, wide: 1 });
      for (let x = 68.2; x < 89; x += 1.3) B.bush(x, 47.8, { r: 10, wide: 1 });
      B.solid(63.2 * T, 0, 24, 2 * T); B.solid(63.5 * T - 8, 0, 16, 47.4 * T); B.solid(68 * T, 47.8 * T - 8, 22 * T, 10);
      B.gates.push({ req: N.root, opens: N.fest, x: 66, y: 48.6, kind: 'h', len: 124, label: zn(N.fest) });

      /* ---- sorties ---- */
      R.exits.push({ x: 0, y: 33, w: 2, h: 4, to: 'musique-ecouter', label: 'Vallée des Échos' });
      R.exits.push({ x: 44, y: 0, w: 3, h: 2, to: 'musique-mixer', label: 'Plateau des Platines' });
      R.exits.push({ x: 88, y: 49, w: 2, h: 9, to: 'musique-scene', label: 'Scène' });
      B.sprite(2.4, 32.2, ART.signpost(['VALLÉE ←']), { sw: 6, sh: 5 });
      B.sprite(86.4, 49.4, ART.signpost(['SCÈNE →']), { sw: 6, sh: 5 });

      /* ---- quartiers ---- */
      B.zone({ x: 0, y: 0, w: 44, h: 20, name: zn(N.free), node: N.free });
      B.zone({ x: 63, y: 0, w: 27, h: 48, name: zn(N.fest), node: N.fest });
      B.zone({ x: 0, y: 40, w: 25, h: 20, name: zn(N.risques), node: N.risques });
      B.zone({ x: 0, y: 20, w: 63, h: 20, name: zn(N.clubs), node: N.clubs });
      B.zone({ x: 44, y: 0, w: 19, h: 20, name: zn(N.clubs), node: N.clubs });
      B.zone({ x: 25, y: 40, w: 65, h: 24, name: zn(N.root), node: N.root });
      B.zone({ x: 0, y: 60, w: 25, h: 4, name: zn(N.root), node: N.root });
      R.spawn = { x: 40.4 * T, y: 58.9 * T };

      /* falaise du plateau : rochers et tags */
      for (let x = 1; x < 44; x++) { if (x >= 29 && x <= 33) continue; if (rng() < 0.3) B.sprite(x + rng() * 0.5, 20.4, ART.rock(rng.int(1, 30), rng.int(5, 8)), { sw: 12, sh: 5, shadow: false }); }

      /* ================= VÉGÉTATION ================= */
      for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (R.height[i] < R.height[i - W]) for (let k = 0; k < R.height[i - W] - R.height[i] && y + k < H; k++) if (B.get(x, y + k) !== M.WATER && B.get(x, y + k) !== M.STAIRS) B.set(x, y + k, M.ROCK); }
      const nearWater = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (B.get(Math.floor(x + i * 0.8), Math.floor(y + j * 0.6)) === M.WATER) return true; return false; };
      const pts = S.map(s => [s.ent.x / T, s.ent.y / T, (s.ent.cv ? s.ent.cv.width : s.ent.frames ? s.ent.frames[0].width : 40) / T]).concat(npcSlots.map(n => [n.x, n.y, 1]));
      const hides = (x, y) => pts.some(([px, py, w]) => Math.abs(x - px) < w / 2 + 1.4 && y - py > -1.2 && y - py < 3.6);
      B.forestFill(0.55, ['leaf', 'leafB', 'leaf'], 0.3);
      B.scatter(1, 1, 88, 62, 120, 2.4, (x, y) => {
        if (hides(x, y) || nearWater(x, y)) return;
        const r = rng();
        if (r < 0.45) B.tree(x, y, { kind: rng() < 0.15 ? 'leafP' : rng() < 0.4 ? 'leafB' : 'leaf', r: rng.int(28, 42) });
        else if (r < 0.9) B.bush(x, y, { r: rng.int(9, 13), flowers: rng() < 0.35 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 20), rng.int(6, 9)), { sw: 14, sh: 6, shadow: false });
      });
      for (let i = 0; i < 700; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST) continue;
        if (rng() < 0.8) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.3); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.7 + rng() * 0.6, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff', '#ffb35c'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
