/* Région « Plateau des Platines » : branche Mixer (DJing) de la planète Musique.
   Arbre : Mixer (place centrale) → Beatmatching (quartier du Tempo) → Mixage harmonique (jardin, plateau)
   et Vinyle (rue des disquaires, plateau) ; Mixage harmonique → Construire un set (le Sommet). */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = {
    root: 'musique-mixer', bases: 'musique-dj-bases', harmo: 'musique-dj-harmonique', vinyle: 'musique-dj-vinyle', set: 'musique-dj-set'
  };

  REG['musique-mixer'] = {
    id: 'musique-mixer', planet: 'musique', branch: 'mixer', name: 'Plateau des Platines', nodes: N,
    games: { 'musique-mixer': 'phrase', 'musique-dj-bases': 'beatmatch', 'musique-dj-harmonique': 'camelot', 'musique-dj-vinyle': 'digging', 'musique-dj-set': 'setcurve' },
    build() {
      const B = WORLD.builder({ id: 'musique-mixer', planet: 'musique', branch: 'mixer', name: 'Plateau des Platines', W: 88, H: 66, seed: 4242 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = [];
      /* emplacement d'élément à découvrir : un objet du décor prêt à porter un concept, une ressource… */
      const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const npcSlots = B.npcSlots = [];
      const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));

      /* ================= SOLS ================= */
      B.fill(M.GRASS);
      // forêts de bordure, irrégulières
      for (let y = 0; y < 66; y++) for (let x = 0; x < 88; x++) {
        const n = PX.fbm(x / 7, y / 7, 77, 2);
        const edge = Math.min(x, y, 87 - x, y > 55 ? 99 : 65 - y);
        if (edge < 2 + n * 4) B.set(x, y, M.FOREST);
      }
      B.rect(0, 63, 88, 3, M.FOREST);
      // bosquets intérieurs
      B.blob(6, 56, 6, 5, M.FOREST, 0.3); B.blob(24, 58, 5, 4, M.FOREST, 0.3); B.blob(64, 58, 6, 4, M.FOREST, 0.3); B.blob(82, 52, 4, 8, M.FOREST, 0.3);
      B.blob(4, 4, 6, 6, M.FOREST, 0.3); B.blob(84, 4, 5, 6, M.FOREST, 0.3); B.blob(31, 3, 4, 3, M.FOREST, 0.3); B.blob(57, 3, 4, 3, M.FOREST, 0.3);
      // prairies fleuries
      B.blob(66, 34, 8, 6, M.MEADOW, 0.3, [M.GRASS]); B.blob(76, 48, 6, 5, M.MEADOW, 0.3, [M.GRASS]); B.blob(20, 8, 5, 4, M.MEADOW, 0.3, [M.GRASS]); B.blob(10, 15, 4, 3, M.MEADOW, 0.3, [M.GRASS]);

      /* hauteurs : plateau nord (2), sommet (4) */
      const edgeY = [];
      for (let x = 0; x < 88; x++) {
        let e = (x >= 31 && x <= 57) ? 22 : 21 + Math.round(PX.fbm(x / 5, 1, 9, 2) * 3.4);
        if (x >= 70 && x <= 75) e = 22;
        edgeY.push(e); B.heightRect(x, 0, 1, e, 2);
      }
      B.edgeY = edgeY;
      B.heightRect(36, 0, 18, 11, 4);

      /* --- gare (sud) --- */
      B.rect(30, 57, 30, 3, M.PLAZA);
      B.rect(0, 60, 88, 2, M.GRAVEL);
      B.path([[44.5, 57], [44.5, 48]], 3, M.DIRT);
      /* --- place du Mixer --- */
      B.rect(31, 31, 26, 16, M.PLAZA);
      B.rect(30, 33, 1, 12, M.PLAZA); B.rect(57, 33, 1, 12, M.PLAZA);
      B.rect(37, 30, 15, 5, M.WOOD);
      B.rect(38, 35, 13, 5, M.DANCE);
      B.path([[44.5, 47], [44.5, 50]], 4, M.PLAZA);
      // allées
      B.path([[31, 39], [0, 39]], 3, M.COBBLE);
      B.path([[57, 39], [62, 40], [88, 40]], 3, M.DIRT);
      B.path([[44, 30], [44, 24]], 4, M.PLAZA);
      /* --- quartier du Tempo (ouest) --- */
      B.path([[14.5, 25], [14.5, 52]], 3, M.COBBLE);
      B.disc(14.5, 31.5, 3.6, M.PLAZA);
      B.blob(10, 50, 5.5, 3.2, M.WATER, 0.25);
      B.blob(10, 50, 7.5, 5, M.MEADOW, 0.2, [M.GRASS]);
      B.blob(10, 50, 5.5, 3.2, M.WATER, 0.25);
      /* --- plateau : belvédère, jardin, rue des disquaires --- */
      B.rect(33, 13, 22, 8, M.GRAVEL);
      B.rect(36, 13, 16, 1, M.GRAVEL);
      B.path([[33, 16], [23, 15.4]], 2, M.DIRT);
      B.path([[55, 13], [86, 13]], 3, M.COBBLE);
      B.disc(16, 11.4, 2.6, M.PLAZA);
      B.path([[24, 16], [23.4, 16]], 2, M.DIRT);
      B.path([[16, 18.2], [16, 20]], 2, M.DIRT);
      /* --- sommet --- */
      B.rect(37, 5, 16, 5, M.WOOD);
      B.rect(41, 6, 8, 3, M.DANCE);
      /* --- pré des collectifs (est) et ruisseau --- */
      B.path([[72, 24], [71, 32], [74, 40], [73, 50], [77, 58], [78, 66]], 2.6, M.WATER);
      B.rect(72, 39, 4, 3, M.WOOD); // pont
      B.path([[73, 0], [72, 7], [73.5, 12], [72.5, 18], [72.5, 22]], 2.4, M.WATER);
      B.rect(71, 12, 4, 3, M.WOOD); // pont de la rue
      B.disc(68, 47, 2.2, M.SAND);

      /* escaliers : plateau central, sommet */
      B.stairs(42, 22, 4, 2);
      B.stairs(43, 11, 3, 2);

      /* ================= DÉCOR ================= */
      // rails et train (sud)
      B.decal(ART.rails(88 * T), 0, 60 * T - 6, 1);
      const train = B.sprite(10, 62.2, ART.train('#3f7a55'), { sw: 200, sh: 30, shadow: false });
      // gare
      const gare = B.building(38, 57, { w: 224, wallH: 70, roof: 'tile', wall: 'plaster', wallColor: '#b9a487', sign: 'GARE DU PLATEAU', signStyle: 'board', signColor: '#2f4f6f', door: 'double', doorW: 26, windows: 4, extras: ['plants', 'lights'], seed: 11, chimney: 1, flowerbox: 1 });
      B.prop('bench', 33, 58.8, [], { sw: 32, sh: 6 });
      B.prop('bench', 55, 58.8, [], { sw: 32, sh: 6 });
      B.lampAt(31, 59.6); B.lampAt(58, 59.6); B.lampAt(37, 59.6); B.lampAt(52, 59.6);
      const vendG = B.prop('vending', 50.5, 57.6, ['#4f7fe0'], { sw: 22 });
      B.light(vendG.x, vendG.y - 20, 50, '#bfe0ff', 0.5, { night: true });
      const postG = B.prop('signpost', 47.5, 56.4, [['PLACE DU MIXER', 'LE PRÉ', 'TEMPO']], { sw: 6, sh: 5 });
      slot(N.root, ['concept', 'ressource'], postG, ['panneau', 'carte', 'plan']);
      B.animal({ kind: 'cat', x: 35, y: 58.5, col: '#e8a050' });
      B.animal({ kind: 'pigeon', x: 41, y: 59, n: 4, spread: 50 });
      npcSlot(N.root, 47, 58.6, 'stand', { dir: 'down' });

      // ----- PLACE DU MIXER -----
      const ecole = B.building(28, 30, { w: 160, roof: 'metal', wall: 'concrete', wallColor: '#6f8aa0', sign: 'ÉCOLE DE DJ', signStyle: 'neon', signColor: '#ff4fa0', door: 'glass', doorW: 22, extras: ['banner', 'skylight', 'posters'], seed: 9, dish: 1, windows: 2 });
      const cafe = B.building(52, 30, { w: 160, wallH: 84, roof: 'tile', roofRamp: 'roofB', wall: 'brick', sign: 'CAFÉ CROSSFADE', signStyle: 'wood', awning: '#3fa7a0', awningW: 60, shop: true, door: 'glass', extras: ['plants', 'ac', 'lights'], seed: 21, windows: 2 });
      slot(N.root, ['experience', 'ressource'], ecole, ['école', 'cours', 'stage']);
      slot(N.root, ['concept', 'experience'], cafe, ['café', 'rencontre']);
      // scène
      B.sprite(44.5, 31.4, ART.stage(17 * 32 - 24), { solid: false, shadow: false });
      const booth = B.sprite(44.5, 33.9, ART.djBooth({ w: 96, label: 'PLATINES' }), { fps: 4.13, sw: 96, sh: 12, shadow: false });
      R.music = { x: booth.x, y: booth.y, r: 760 };
      slot(N.root, ['concept'], booth, ['table de mixage', 'mixeur', 'mixer', 'platine', 'crossfader', 'cue', 'casque', 'gain', 'eq', 'égaliseur']);
      for (const [x, s] of [[38.3, 0], [50.7, 1]]) {
        const sp = B.sprite(x, 34.8, ART.speakerStack(), { fps: 4.13, sw: 36, sh: 12, shadow: false });
        slot(N.root, ['concept'], sp, ['enceinte', 'retour', 'son', 'monitor', 'volume', 'oreille', 'audition']);
        B.emitter({ kind: 'note', x: sp.x, y: sp.y - 70, rate: 0.8, spread: 14 });
        B.light(sp.x, sp.y - 40, 80, s ? '#52f2ff' : '#ff4fa0', 0.55, { night: true, flicker: 0.15 });
      }
      B.light(booth.x, booth.y - 30, 120, '#a66bff', 0.6, { night: true, flicker: 0.1 });
      npcSlot(N.root, 44.5, 33.25, 'dj', { dir: 'down', fixed: true, look: { skin: '#a8693f', hair: 'afro', hairC: '#2a1d1f', top: '#2c2c3a', topStyle: 'tee', bot: '#2c2c3a', bottom: 'pants', shoe: '#f3ead6', hat: 'headphones', hatC: '#e25a5a', acc: '#ffd84f', mouth: 'smile' } });
      // danseurs
      for (let k = 0; k < 11; k++) B.npc({ id: 'dancer' + k, x: 38.8 + (k % 6) * 2.1 + rng() * 0.6, y: 36 + Math.floor(k / 6) * 2.1 + rng() * 0.8, role: 'dancer', phase: k, seed: 300 + k, bubble: k % 4 === 0 ? 'note' : null });
      // guirlandes
      B.string(37 * T + 6, 31 * T - 80, 30.5 * T, 31 * T - 50, { sag: 14 });
      B.string(52 * T - 6, 31 * T - 80, 57.5 * T, 31 * T - 50, { sag: 14 });
      B.string(31 * T, 33 * T, 57 * T, 33 * T, { sag: 26 });
      B.string(31 * T, 42 * T, 57 * T, 42 * T, { sag: 22, cols: ['#ffd84f', '#fff6e8'] });
      // mobilier
      const statue = B.sprite(44.5, 44.6, ART.headphoneStatue(), { sw: 40, sh: 14 });
      slot(N.root, ['concept', 'secret'], statue, ['casque', 'histoire', 'monument']);
      const truck = B.sprite(54.2, 46.2, ART.foodTruck('#ffd84f', 'FRITES'), { sw: 88, sh: 14 });
      B.emitter({ kind: 'smoke', x: truck.x - 30, y: truck.y - 62, rate: 1.2 });
      B.light(truck.x - 5, truck.y - 24, 70, '#ffcf7a', 0.6, { night: true });
      slot(N.root, ['experience'], truck, ['soirée', 'manger']);
      B.prop('cafeTable', 33.5, 45.2, ['#e25a5a'], { sw: 24, sh: 8 });
      B.prop('cafeTable', 36.8, 46.4, ['#3fa7a0'], { sw: 24, sh: 8 });
      B.prop('picnic', 49, 46.2, [], { sw: 40, sh: 10 });
      const arcade1 = B.prop('arcade', 32.2, 37.4, ['#ff4fa0'], { sw: 22, sh: 8 });
      B.light(arcade1.x, arcade1.y - 30, 44, '#ff4fa0', 0.5, { night: true });
      slot(N.root, ['jeu'], arcade1, ['jeu']);
      const notice = B.prop('noticeBoard', 34.4, 33.6, [3], { sw: 40, sh: 8 });
      slot(N.root, ['ressource', 'experience'], notice, ['affiche', 'tuto', 'cours', 'annonce']);
      const chalk = B.prop('chalkboard', 54.6, 37.2, [], { sw: 50, sh: 8 });
      slot(N.root, ['defi', 'concept'], chalk, ['tableau', 'quiz']);
      const juke = B.prop('jukebox', 33, 41.8, [], { sw: 26, sh: 8 });
      B.light(juke.x, juke.y - 24, 40, '#ffd84f', 0.5, { night: true });
      slot(N.root, ['concept', 'ressource'], juke, ['morceau', 'disque', 'playlist', 'sélection']);
      const boom = B.prop('boombox', 55.6, 41.6, [], { sw: 24, sh: 6 });
      slot(N.root, ['concept'], boom, ['transition', 'phrase', 'mesure', 'enchaîner']);
      const cases = B.prop('flightCase', 52.6, 34.4, [1], { sw: 26, sh: 8 });
      slot(N.root, ['concept'], cases, ['matériel', 'contrôleur', 'câble', 'transport', 'logiciel']);
      B.prop('cableReel', 36.2, 34.5, [], { sw: 14, sh: 6 });
      B.prop('flightCase', 34.4, 31.9, [2], { sw: 26, sh: 8 });
      const phone = B.prop('phoneBooth', 30.3, 47.6, [], { sw: 22, sh: 8 });
      slot(N.root, ['experience'], phone, ['réserver', 'téléphone', 'inscription']);
      B.light(phone.x, phone.y - 28, 40, '#ffcf7a', 0.45, { night: true });
      for (const [x, y] of [[31, 31.6], [57, 31.6], [31, 47.4], [57.6, 47.4], [40.5, 48], [48.5, 48]]) B.lampAt(x, y);
      B.prop('trash', 41.2, 47.6, [], { sw: 12, sh: 6 }); B.prop('hydrant', 58.2, 44, [], { sw: 8, sh: 5 });
      B.prop('bike', 58.6, 37.2, ['#e25a5a'], { sw: 26, sh: 6 }); B.prop('bike', 58.4, 38.6, ['#52f2ff'], { sw: 26, sh: 6 });
      for (const [x, y, s] of [[29.4, 34, 1], [29.4, 44, 3], [59, 33, 6], [40.2, 44.2, 2], [48.8, 44.2, 4]]) B.prop('pot', x, y, [s], { sw: 12, sh: 6 });
      B.animal({ kind: 'pigeon', x: 46, y: 43.5, n: 5, spread: 60 });
      B.animal({ kind: 'pigeon', x: 37, y: 45, n: 3, spread: 30 });
      npcSlot(N.root, 47.5, 45.5, 'stand', { dir: 'left' });
      npcSlot(N.root, 34.5, 39.5, 'wander', { area: [31, 40, 8, 6] });
      npcSlot(N.root, 52, 38.5, 'stand', { dir: 'down' });
      B.npc({ id: 'sit1', x: 33.5, y: 45.6, role: 'sit', seed: 41 });
      B.npc({ id: 'sit2', x: 49.6, y: 46.6, role: 'sit', seed: 42 });
      B.npc({ id: 'q1', x: 53.2, y: 47.3, role: 'stand', dir: 'up', seed: 43 });
      B.npc({ id: 'q2', x: 54.2, y: 47.6, role: 'stand', dir: 'up', seed: 44 });
      for (let k = 0; k < 4; k++) B.npc({ id: 'walkp' + k, x: 40 + k * 3, y: 42.5, role: 'wander', area: [31, 40, 26, 7], seed: 60 + k });
      B.npc({ id: 'walks0', x: 44, y: 52, role: 'wander', area: [40, 48, 10, 10], seed: 70 });

      // ----- QUARTIER DU TEMPO -----
      const repet = B.building(4, 37.6, { w: 192, wallH: 84, roof: 'tile', wall: 'brick', sign: 'SALLE DE RÉPÉT', signStyle: 'neon', signColor: '#52f2ff', door: 'double', windows: 3, extras: ['posters', 'graffiti', 'ac'], seed: 31, chimney: 1 });
      const matos = B.building(17.6, 37.6, { w: 160, wallH: 84, roof: 'slate', wall: 'plaster', wallColor: '#d9c9a8', sign: 'MATOS DJ', signStyle: 'wood', shop: true, door: 'glass', awning: '#e25a5a', awningW: 56, extras: ['plants'], seed: 33 });
      slot(N.bases, ['experience', 'ressource'], repet, ['cours', 'studio', 'répétition', 'salle']);
      slot(N.bases, ['concept'], matos, ['pitch', 'matériel', 'platine', 'contrôleur', 'fader']);
      B.building(4, 30.6, { w: 128, wallH: 84, roof: 'tile', wall: 'plaster', wallColor: '#c9b8d8', windows: 2, flowerbox: 1, seed: 35, extras: ['plants'] });
      B.building(19.4, 30.6, { w: 128, roof: 'slate', wall: 'wood', windows: 2, seed: 37, chimney: 1, extras: ['pipes'] });
      const metro = B.sprite(14.5, 32.2, ART.metronome(), { fps: 0, sw: 30, sh: 10, ent: { frameFn: null } });
      metro.frameFn = t => { const ph = (t * 124 / 60) * Math.PI; return ART.metronome().frames[Math.round((Math.sin(ph) + 1) * 4)]; };
      slot(N.bases, ['concept'], metro, ['tempo', 'bpm', 'métronome', 'battement', 'temps']);
      const arcade2 = B.prop('arcade', 18.2, 34.6, ['#52f2ff'], { sw: 22, sh: 8 });
      B.light(arcade2.x, arcade2.y - 30, 44, '#52f2ff', 0.5, { night: true });
      slot(N.bases, ['jeu'], arcade2, ['jeu']);
      const arcade2b = B.prop('arcade', 10.8, 34.6, ['#ffd84f'], { sw: 22, sh: 8 });
      B.light(arcade2b.x, arcade2b.y - 30, 44, '#ffd84f', 0.5, { night: true });
      slot(N.bases, ['defi'], arcade2b, ['jeu', 'tempo', 'défi']);
      const rackT = B.prop('vinylRack', 21.6, 41.6, [5, 40], { sw: 38, sh: 8 });
      slot(N.bases, ['concept', 'ressource'], rackT, ['disque', 'morceau', 'intro', 'outro']);
      const cratesT = B.prop('crate', 24.4, 41.4, [6], { sw: 22, sh: 6 });
      slot(N.bases, ['concept'], cratesT, ['bac', 'disque']);
      const boardT = B.prop('noticeBoard', 8.4, 41.5, [7], { sw: 40, sh: 8 });
      slot(N.bases, ['ressource', 'experience'], boardT, ['tuto', 'cours', 'annonce']);
      const sandT = B.prop('sandwichBoard', 12.4, 41.8, ['TUTO'], { sw: 16, sh: 6 });
      slot(N.bases, ['ressource'], sandT, ['tuto', 'vidéo', 'guide']);
      const chalkT = B.prop('chalkboard', 6.4, 45.4, [4], { sw: 50, sh: 8 });
      slot(N.bases, ['concept', 'defi'], chalkT, ['tableau', 'calcul', 'compter']);
      const benchT = B.prop('bench', 15.6, 46, [], { sw: 32, sh: 6 });
      slot(N.bases, ['concept'], benchT, ['casque', 'écoute', 'oreille']);
      B.prop('bench', 5.6, 48.6, [], { sw: 32, sh: 6 });
      const boomT = B.prop('boombox', 21.4, 46.6, [], { sw: 24, sh: 6 });
      slot(N.bases, ['concept'], boomT, ['phrase', 'mesure', 'premier temps', 'kick']);
      const telT = B.prop('phoneBooth', 25, 34.4, [], { sw: 22, sh: 8 });
      slot(N.bases, ['experience'], telT, ['réserver', 'inscription']);
      for (const [x, y] of [[11, 37.8], [18, 37.8], [11, 42], [18, 42], [6, 52], [14, 52]]) B.lampAt(x, y);
      B.string(4 * T + 8, 38 * T - 66, 10.5 * T, 31.5 * T, { sag: 12 });
      B.string(18.5 * T, 31.5 * T, 24 * T, 38 * T - 60, { sag: 12 });
      B.animal({ kind: 'duck', x: 9, y: 50, n: 3, spread: 50 });
      B.animal({ kind: 'cat', x: 22.5, y: 44.5, col: '#2c2c3a' });
      B.animal({ kind: 'pigeon', x: 14, y: 36, n: 4, spread: 40 });
      npcSlot(N.bases, 13, 33, 'stand', { dir: 'right' });
      npcSlot(N.bases, 20.5, 42.6, 'browse', { dir: 'up' });
      npcSlot(N.bases, 9, 46.5, 'wander', { area: [4, 43, 10, 6] });
      B.npc({ id: 'tdance', x: 22.3, y: 47.4, role: 'dancer', seed: 91, bubble: 'note' });
      B.npc({ id: 'tsit', x: 5.6, y: 48.9, role: 'sit', seed: 92 });
      for (let k = 0; k < 3; k++) B.npc({ id: 'tw' + k, x: 14.5, y: 40 + k, role: 'wander', area: [4, 38, 22, 4], seed: 95 + k });
      // haie et barrière entre la place et le Tempo, passage gardé
      for (let y = 24.5; y < 37; y += 1.3) B.bush(27.3, y, { r: 11, wide: 1.1 });
      for (let y = 42.5; y < 54; y += 1.3) B.bush(27.3, y, { r: 11, wide: 1.1 });
      B.solid(27.3 * T - 8, 24 * T, 16, 13.4 * T); B.solid(27.3 * T - 8, 40.6 * T, 16, 14 * T);
      B.gates.push({ req: N.root, opens: N.bases, x: 27.3, y: 37.6, kind: 'v', len: 96, label: 'Quartier du Tempo' });

      // ----- PLATEAU : BELVÉDÈRE -----
      for (const x of [35, 39, 49, 53]) { const te = B.prop('telescope', x, 20.6, [], { sw: 14, sh: 6 }); slot(x < 45 ? N.harmo : N.vinyle, ['concept', 'secret'], te, ['regarder', 'vue', 'horizon']); }
      B.prop('bench', 37, 17.8, [], { sw: 32, sh: 6 }); B.prop('bench', 51, 17.8, [], { sw: 32, sh: 6 });
      // belvédère : kiosque à boissons, jardinières, pergola de guirlandes
      const kiosk = B.building(38.6, 15.2, { w: 96, roofD: 26, wallH: 40, roof: 'tile', roofRamp: 'roofG', wall: 'wood', sign: 'KIOSQUE', signStyle: 'board', signColor: '#2f6a49', shop: true, shopW: 26, door: 'glass', doorW: 16, windows: 1, seed: 61, extras: ['lights'] });
      slot(N.harmo, ['experience', 'concept'], kiosk, ['rencontre', 'café', 'pause']);
      B.prop('cafeTable', 42.4, 17.4, ['#ff8f3a'], { sw: 24, sh: 8 });
      B.prop('cafeTable', 35.4, 15.6, ['#3fa7a0'], { sw: 24, sh: 8 });
      for (const [x, y, sd] of [[34.4, 19.8, 2], [53.6, 19.8, 5], [48.4, 13.8, 7], [33.8, 13.6, 9]]) B.prop('pot', x, y, [sd], { sw: 12, sh: 6 });
      B.decal(ART.vegPatch(96, 40, 11), 49 * T, 16.6 * T, 1);
      const statueB = B.sprite(53.4, 16.2, ART.headphoneStatue(), { sw: 40, sh: 14 });
      slot(N.vinyle, ['secret', 'concept'], statueB, ['histoire', 'monument']);
      B.string(33.6 * T, 13.6 * T - 50, 54.4 * T, 13.6 * T - 50, { sag: 30 });
      const postB = B.prop('signpost', 46.8, 15.6, [['JARDIN', 'DISQUAIRES', 'SOMMET']], { sw: 6, sh: 5 });
      slot(N.harmo, ['concept'], postB, ['carte', 'chemin']);
      for (const [x, y] of [[33.6, 13.6], [54.4, 13.6], [41, 20.6], [47, 20.6]]) B.lampAt(x, y);
      B.gates.push({ req: N.bases, opens: N.harmo, x: 43.9, y: 21.6, kind: 'h', len: 120, label: 'Belvédère' });
      B.npc({ id: 'bel1', x: 44, y: 18, role: 'wander', area: [34, 14, 20, 6], seed: 120 });
      B.animal({ kind: 'pigeon', x: 45, y: 19.5, n: 3, spread: 40 });

      // ----- JARDIN HARMONIQUE (roue de Camelot) -----
      const HUES = ['#ff4f6a', '#ff7a45', '#ffb03a', '#ffe14a', '#c6ec4a', '#6fdc5a', '#45d6a0', '#3fc8e0', '#4f9aff', '#7a6bff', '#b05aff', '#ff4fc8'];
      const wheel = ART.camelotWheel(218);
      B.disc(16, 11.4, 8.2, M.GRAVEL);
      B.decal(wheel, 16 * T - wheel.width / 2, 11.4 * T - wheel.height / 2, 1);
      for (let k = 0; k < 12; k++) {
        const a = -Math.PI / 2 + k / 12 * Math.PI * 2;
        const cx = 16 + Math.cos(a) * 7.6, cy = 11.4 + Math.sin(a) * 7.6;
        if (k % 2 === 0) { const pl = B.prop('plaque', cx, cy + 0.4, [HUES[k]], { sw: 4, sh: 4, shadowW: 4 }); slot(N.harmo, ['concept', 'ressource'], pl, ['clé', 'camelot', 'tonalité', 'gamme', 'accord', 'note', 'mineur', 'majeur']); }
        else B.bush(cx, cy + 0.3, { r: 8, wide: 1, flowers: { p: 0.35, cols: [PX.hex(HUES[k])] } });
      }
      const fontaine = B.sprite(16, 12, ART.fountain(), { fps: 6, sw: 64, sh: 22 });
      slot(N.harmo, ['concept'], fontaine, ['harmonie', 'dissonance', 'compatibilité', 'énergie']);
      const arcade3 = B.prop('arcade', 27.4, 14.6, ['#7cc46a'], { sw: 22, sh: 8 });
      slot(N.harmo, ['jeu'], arcade3, ['jeu']);
      B.light(arcade3.x, arcade3.y - 30, 44, '#7cc46a', 0.5, { night: true });
      const chalkH = B.prop('chalkboard', 4.6, 9, [2], { sw: 50, sh: 8 });
      slot(N.harmo, ['defi', 'concept'], chalkH, ['tableau', 'quiz']);
      const boardH = B.prop('noticeBoard', 27.6, 8.4, [11], { sw: 40, sh: 8 });
      slot(N.harmo, ['ressource', 'experience'], boardH, ['tuto', 'cours', 'atelier']);
      const benchH = B.prop('bench', 10, 19.6, [], { sw: 32, sh: 6 });
      slot(N.harmo, ['concept'], benchH, ['oreille', 'écoute']);
      B.prop('bench', 22, 19.6, [], { sw: 32, sh: 6 });
      for (const [x, y] of [[7, 4.6], [25, 4.6], [7.2, 18.6], [25, 18.6]]) B.lampAt(x, y);
      
      npcSlot(N.harmo, 19, 13.4, 'stand', { dir: 'left' });
      npcSlot(N.harmo, 4.6, 12.6, 'stand', { dir: 'right' });
      npcSlot(N.harmo, 12, 15, 'wander', { area: [6, 6, 20, 11] });
      B.npc({ id: 'hs', x: 22, y: 19.9, role: 'sit', seed: 130 });
      B.npc({ id: 'hw', x: 16, y: 7, role: 'wander', area: [6, 5, 20, 12], seed: 131 });
      B.animal({ kind: 'cat', x: 10.4, y: 20, col: '#efe6d6' });

      // ----- RUE DES DISQUAIRES -----
      const d1 = B.building(57, 12, { w: 160, wallH: 84, roof: 'tile', wall: 'plaster', wallColor: '#e0c8a0', sign: 'DIGGERS', signStyle: 'neon', signColor: '#ffd84f', shop: true, door: 'glass', awning: '#7a5ad8', awningW: 60, extras: ['posters', 'plants'], seed: 41 });
      const d2 = B.building(63, 12, { w: 160, wallH: 84, roof: 'slate', wall: 'brick', sign: 'VINYL BAR', signStyle: 'neon', signColor: '#ff4fa0', door: 'double', windows: 2, extras: ['lights', 'ac'], seed: 43, chimney: 1 });
      const d3 = B.building(69, 12, { w: 128, roof: 'tile', roofRamp: 'roofG', wall: 'wood', sign: 'RÉPARATION', signStyle: 'board', signColor: '#c0405a', shop: true, door: 'glass', windows: 1, seed: 45, extras: ['pipes'] });
      const d4 = B.building(74, 12, { w: 256, roof: 'metal', wall: 'concrete', wallColor: '#8a7f9a', sign: 'PRESSAGE', signStyle: 'neon', signColor: '#52f2ff', door: 'shutter', doorW: 30, windows: 3, extras: ['vents', 'pipes', 'graffiti', 'skylight'], seed: 47, antenna: 1 });
      slot(N.vinyle, ['experience', 'ressource'], d1, ['disquaire', 'acheter', 'diguer', 'chercher']);
      slot(N.vinyle, ['experience'], d2, ['soirée', 'vinyl only', 'écoute']);
      slot(N.vinyle, ['concept'], d3, ['cellule', 'diamant', 'bras', 'réglage', 'entretien', 'antiskating']);
      slot(N.vinyle, ['concept'], d4, ['pressage', 'sillon', 'galette', 'fabrication', '33', '45']);
      const press = B.sprite(79, 16.2, ART.press(), { sw: 48, sh: 10 });
      slot(N.vinyle, ['concept'], press, ['pressage', 'vinyle', 'fabrication']);
      for (let k = 0; k < 4; k++) { const c = B.prop('crate', 58.4 + k * 1.1, 16.4, [70 + k], { sw: 22, sh: 6 }); if (k % 2 === 0) slot(N.vinyle, ['concept', 'objet'], c, ['bac', 'diguer', 'pochette', 'chercher']); }
      const rackV = B.prop('vinylRack', 63.6, 16.6, [77, 56], { sw: 52, sh: 8 });
      slot(N.vinyle, ['concept', 'ressource'], rackV, ['timecode', 'numérique', 'vinyle', 'format']);
      const stall = B.sprite(68.6, 19.4, ART.stall('#c0405a'), { sw: 52, sh: 12 });
      slot(N.vinyle, ['jeu'], stall, ['jeu', 'bourse']);
      const pwall = B.sprite(82.6, 19.2, ART.posterWall(5, 96), { sw: 96, sh: 8 });
      slot(N.vinyle, ['experience', 'ressource'], pwall, ['affiche', 'soirée']);
      B.prop('cafeTable', 72.4, 17.6, ['#7a5ad8'], { sw: 24, sh: 8 });
      B.prop('cafeTable', 75.4, 18.2, ['#ffd84f'], { sw: 24, sh: 8 });
      const chalkV = B.prop('chalkboard', 61, 19.6, [3], { sw: 50, sh: 8 });
      slot(N.vinyle, ['defi', 'concept'], chalkV, ['tableau', 'quiz']);
      const juke2 = B.prop('jukebox', 66.2, 17, [], { sw: 26, sh: 8 });
      slot(N.vinyle, ['concept'], juke2, ['platine', 'moteur', 'direct', 'courroie', 'vitesse']);
      B.light(juke2.x, juke2.y - 24, 40, '#ffd84f', 0.5, { night: true });
      for (const [x, y] of [[56.5, 15.6], [62.4, 15.6], [68.4, 15.6], [73.4, 15.6], [80.6, 15.6], [85, 15.6]]) B.lampAt(x, y);
      B.string(57 * T, 12 * T - 64, 86 * T, 12 * T - 64, { sag: 18 });
      B.prop('bike', 77.6, 18.8, ['#ffd84f'], { sw: 26, sh: 6 });
      B.animal({ kind: 'cat', x: 70.2, y: 16.4, col: '#7a4a2a' });
      npcSlot(N.vinyle, 59.6, 17.4, 'browse', { dir: 'up' });
      npcSlot(N.vinyle, 70.6, 20.2, 'stand', { dir: 'up' });
      npcSlot(N.vinyle, 78, 17.6, 'stand', { dir: 'down' });
      B.npc({ id: 'vw0', x: 66, y: 14, role: 'wander', area: [56, 13, 30, 2], seed: 140 });
      B.npc({ id: 'vw1', x: 74, y: 14, role: 'wander', area: [56, 13, 30, 2], seed: 141 });
      B.npc({ id: 'vb', x: 63.4, y: 17.8, role: 'browse', dir: 'up', seed: 142 });
      B.npc({ id: 'vs', x: 72.4, y: 18, role: 'sit', seed: 143 });

      // ----- LE SOMMET -----
      const tower = B.sprite(45.2, 5.2, ART.waterTower(), { sw: 70, sh: 20 });
      B.light(tower.x, tower.y - 90, 110, '#ff4fa0', 0.6, { night: true, flicker: 0.1 });
      slot(N.set, ['experience', 'concept'], tower, ['club', 'soirée', 'résidence', 'warm-up', 'closing']);
      const booth2 = B.sprite(45, 8.7, ART.djBooth({ w: 70, color: '#3a2a4a', laptop: false }), { fps: 4.13, sw: 70, sh: 10, shadow: false });
      slot(N.set, ['concept'], booth2, ['énergie', 'courbe', 'set', 'peak', 'sélection']);
      npcSlot(N.set, 45, 8.15, 'dj', { dir: 'down', fixed: true, look: { skin: '#f3d2b6', hair: 'long', hairC: '#e0507a', top: '#2c2c3a', topStyle: 'jacket', inner: '#ff4fa0', bot: '#2c2c3a', bottom: 'pants', shoe: '#2c2c3a', hat: 'none', mouth: 'smile', phones: true, hatC: '#f3ead6' } });
      for (const x of [39.8, 50.2]) { const sp = B.sprite(x, 9.4, ART.speaker(1), { fps: 4.13, sw: 26, sh: 8, shadow: false }); slot(N.set, ['concept'], sp, ['volume', 'son', 'salle']); B.emitter({ kind: 'note', x: sp.x, y: sp.y - 40, rate: 0.6 }); }
      for (let k = 0; k < 6; k++) B.npc({ id: 'sd' + k, x: 41.2 + k * 1.3, y: 9.8 + (k % 2) * 0.6, role: 'dancer', phase: k * 2, seed: 160 + k, bubble: k === 2 ? 'heart' : null });
      const arcade4 = B.prop('arcade', 52.6, 6.6, ['#ff8f3a'], { sw: 22, sh: 8 });
      slot(N.set, ['jeu'], arcade4, ['jeu']);
      B.light(arcade4.x, arcade4.y - 30, 44, '#ff8f3a', 0.5, { night: true });
      const chalkS = B.prop('chalkboard', 38.4, 4.4, [5], { sw: 50, sh: 8 });
      slot(N.set, ['defi', 'concept'], chalkS, ['tableau', 'quiz', 'playlist']);
      const caseS = B.prop('flightCase', 50.6, 4.6, [3], { sw: 26, sh: 8 });
      slot(N.set, ['concept', 'ressource'], caseS, ['préparer', 'clé usb', 'tags', 'playlist', 'rekordbox']);
      const teleS = B.prop('telescope', 37.4, 9.6, [], { sw: 14, sh: 6 });
      slot(N.set, ['concept', 'secret'], teleS, ['regarder', 'lire', 'salle', 'dancefloor']);
      B.string(37 * T, 5 * T, 53 * T, 5 * T, { sag: 20 });
      B.string(37 * T, 5 * T, 45 * T, 1.4 * T, { sag: 8 });
      B.string(53 * T, 5 * T, 45 * T, 1.4 * T, { sag: 8 });
      B.gates.push({ req: N.harmo, opens: N.set, x: 44.4, y: 10.6, kind: 'h', len: 96, label: 'Le Sommet' });
      npcSlot(N.set, 52.2, 9.4, 'stand', { dir: 'left' });
      npcSlot(N.set, 38.8, 7.2, 'stand', { dir: 'right' });

      // ----- PRÉ DES COLLECTIFS (est) -----
      for (const [x, y, c] of [[64, 31.6, '#ff8f3a'], [69, 30.4, '#3fa7a0'], [79.6, 33, '#a66bff']]) { const te = B.sprite(x, y, ART.tent(c), { sw: 56, sh: 14 }); slot(N.root, ['concept', 'experience'], te, ['festival', 'collectif', 'camping', 'free party']); }
      const van = B.sprite(80.4, 45.6, ART.van('#3fa7a0'), { sw: 70, sh: 14 });
      slot(N.root, ['concept'], van, ['voyage', 'tournée', 'transport', 'matériel']);
      B.sprite(64.4, 52.6, ART.van('#e25a5a'), { sw: 70, sh: 14 });
      const fire = B.sprite(68, 47.4, { frames: ART.campfire().map(o => o.cv), glows: ART.campfire().map(o => o.glow), w: 24, h: 26, ax: 12, ay: 24 }, { fps: 8, sw: 18, sh: 8 });
      B.light(fire.x, fire.y - 10, 110, '#ff9a4a', 0.85, { flicker: 0.12 });
      B.emitter({ kind: 'fire', x: fire.x, y: fire.y - 12, rate: 4 });
      slot(N.root, ['concept', 'secret'], fire, ['histoire', 'récit', 'culture']);
      B.npc({ id: 'f1', x: 66.4, y: 47.6, role: 'sit', seed: 180 });
      B.npc({ id: 'f2', x: 69.6, y: 47.8, role: 'sit', seed: 181 });
      B.npc({ id: 'f3', x: 68, y: 49.4, role: 'sit', seed: 182 });
      const ant = B.sprite(80.4, 28.6, ART.antenna(), { sw: 30, sh: 10 });
      B.light(ant.x, ant.y - 127, 30, '#ff4a4a', 0.9, { flicker: 0.5 });
      slot(N.root, ['concept', 'experience'], ant, ['radio', 'émission', 'podcast', 'diffusion']);
      const picnicE = B.prop('picnic', 75.4, 36.4, [], { sw: 40, sh: 10 });
      slot(N.root, ['concept'], picnicE, ['rencontre', 'b2b', 'communauté']);
      const boomE = B.prop('boombox', 65.6, 37.4, [], { sw: 24, sh: 6 });
      slot(N.root, ['concept'], boomE, ['son', 'transition', 'mix']);
      const postE = B.prop('signpost', 84.4, 38.8, [['SCÈNE', 'GARE']], { sw: 6, sh: 5 });
      slot(N.root, ['concept'], postE, ['chemin', 'carte']);
      B.string(64 * T, 31.6 * T - 40, 69 * T, 30.4 * T - 40, { sag: 10 });
      B.string(69 * T, 30.4 * T - 40, 79.6 * T, 33 * T - 40, { sag: 16 });
      B.npc({ id: 'pd1', x: 66.2, y: 38.2, role: 'dancer', seed: 190, bubble: 'note' });
      B.npc({ id: 'pd2', x: 64.8, y: 38.6, role: 'dancer', seed: 191, phase: 2 });
      B.npc({ id: 'pw1', x: 74, y: 44, role: 'wander', area: [62, 34, 22, 20], seed: 192 });
      npcSlot(N.root, 76.8, 37.8, 'stand', { dir: 'left' });
      npcSlot(N.root, 79.6, 47.4, 'stand', { dir: 'left' });
      B.animal({ kind: 'duck', x: 73.6, y: 47, n: 2, spread: 20 });

      // sorties
      R.exits.push({ x: 0, y: 37, w: 2, h: 5, to: 'musique-ecouter', label: 'Vallée de l\'Écoute' });
      R.exits.push({ x: 86, y: 38, w: 2, h: 5, to: 'musique-scene', label: 'Scène' });
      R.exits.push({ x: 4, y: 59, w: 20, h: 2, to: 'planete', label: 'Prendre le train' });

      // quartiers (pour la bannière d'entrée)
      B.zone({ x: 28, y: 50, w: 32, h: 12, name: 'Gare du Plateau', node: N.root });
      B.zone({ x: 28, y: 24, w: 32, h: 26, name: 'Place du Mixer', node: N.root });
      B.zone({ x: 2, y: 24, w: 26, h: 34, name: 'Quartier du Tempo', node: N.bases });
      B.zone({ x: 32, y: 11, w: 24, h: 11, name: 'Belvédère', node: N.bases });
      B.zone({ x: 2, y: 2, w: 30, h: 20, name: 'Jardin Harmonique', node: N.harmo });
      B.zone({ x: 56, y: 2, w: 30, h: 20, name: 'Rue des Disquaires', node: N.vinyle });
      B.zone({ x: 36, y: 0, w: 18, h: 11, name: 'Le Sommet', node: N.set });
      B.zone({ x: 60, y: 24, w: 28, h: 38, name: 'Pré des Collectifs', node: N.root });
      R.spawn = { x: 44.5 * T, y: 58.6 * T };

      // cascade : le ruisseau du plateau tombe de la falaise
      const wfF = ART.waterfall(64, 3 * T);
      B.ent({ type: 'sprite', x: 72.5 * T, y: 24 * T + 10, frames: wfF, fps: 8, ax: 1.5 * T, ay: 64 + 10, z: 40 });
      B.emitter({ kind: 'smoke', x: 72.5 * T, y: 24 * T + 6, rate: 3 });

      // pied et haut de falaise : rochers, buissons, lierre
      for (let x = 1; x < 87; x += 1) {
        if (x >= 41 && x <= 46) continue;
        const e = B.edgeY[x];
        if (rng() < 0.22) B.sprite(x + rng() * 0.6, e + 2.4 + rng() * 0.4, ART.rock(rng.int(1, 30), rng.int(5, 9)), { sw: 12, sh: 5, shadow: false });
        else if (rng() < 0.25) B.bush(x + rng() * 0.6, e + 2.5, { r: rng.int(8, 11), wide: 1.2 });
        if (rng() < 0.18 && !(x > 31 && x < 57)) B.bush(x + 0.5, e - 0.3, { r: rng.int(8, 11), wide: 1.2, kind: rng() < 0.3 ? 'leafB' : 'leaf' });
      }

      // ---- quartier : maisons, jardins, vie ----
      // Tempo : deuxième rang de maisons au sud, jardins et linge
      B.house(4, 45.4, { seed: 3, w: 128 }); B.house(18.4, 46, { seed: 4, w: 128 });
      B.house(20.6, 53.6, { seed: 5, w: 96 });
      B.sprite(11.8, 55.4, ART.laundry(2), { sw: 4, sh: 4, shadow: false });
      B.decal(ART.vegPatch(96, 64, 3), 15 * T, 55.2 * T, 1);
      B.prop('car', 24.6, 50.4, ['#4f7fe0', 2], { sw: 56, sh: 12 });
      B.prop('scooter', 16.8, 43.6, ['#ff8fb0'], { sw: 24, sh: 6 });
      const morrisT = B.prop('morris', 11.2, 44, [3], { sw: 24, sh: 10 });
      slot(N.bases, ['experience', 'ressource'], morrisT, ['affiche', 'soirée', 'cours']);
      B.prop('barrel', 3.6, 42.6, [], { sw: 14, sh: 6 });
      B.prop('flightCase', 9.6, 37.4, [4], { sw: 26, sh: 8 });
      B.prop('cableReel', 7.4, 37.6, [], { sw: 14, sh: 6 });
      B.decal(ART.puddle(2), 13.6 * T, 40.2 * T, 0.85);
      B.decal(ART.manhole(), 15 * T, 38.6 * T, 1);
      // Place : colonne Morris, voitures, arrêt de bus, maisons à l'est
      const morrisP = B.prop('morris', 58.6, 46.6, [7], { sw: 24, sh: 10 });
      slot(N.root, ['experience', 'ressource'], morrisP, ['affiche', 'soirée', 'festival', 'concert']);
      const bus = B.prop('busStop', 51.4, 51, [], { sw: 66, sh: 8 });
      slot(N.root, ['experience', 'concept'], bus, ['sortir', 'trajet', 'nuit', 'transport']);
      B.light(bus.x + 10, bus.y - 30, 50, '#ffe7a8', 0.6, { night: true });
      B.prop('car', 39, 51.4, ['#ffd84f', 3], { sw: 56, sh: 12 });
      B.house(30.4, 55.6, { seed: 7, w: 96, garden: false }); B.house(57.8, 55.6, { seed: 8, w: 96, garden: false });
      B.house(60, 30.8, { seed: 9, w: 128 }); B.house(60.6, 52.6, { seed: 10, w: 128, b: { sign: 'LIBRAIRIE', signStyle: 'wood', shop: true, door: 'glass', awning: '#2f6f9a' } });
      B.decal(ART.puddle(5), 47 * T, 49.4 * T, 0.8);
      B.decal(ART.manhole(), 42 * T, 49.6 * T, 1);
      // poteaux et câbles le long des rues
      B.poles([[3.2, 42.2], [12.4, 42.4], [25.6, 42.2]]);
      B.poles([[16.8, 26], [16.8, 36.8]]);
      B.poles([[59.6, 43.6], [68, 43], [78, 43.2]]);
      B.poles([[57.4, 16], [66.6, 16.2], [75.4, 16.2], [86.2, 16]]);
      B.poles([[29.8, 52.6], [42.6, 52.8]]);
      // projecteurs de piste (nuit)
      const dfx = 44.5 * T, dfy = 37.5 * T;
      for (const [k, col] of [[0, '#ff4fa0'], [1, '#52f2ff'], [2, '#a66bff'], [3, '#ffd84f']]) B.light(dfx, dfy, 70, col, 1.1, { night: true, move: t => ({ x: dfx + Math.sin(t * 0.9 + k * 1.7) * 160, y: dfy + Math.cos(t * 1.3 + k * 2.1) * 56 }) });
      for (const [k, col] of [[0, '#ff4fa0'], [1, '#52f2ff']]) B.light(45 * T, 8 * T, 50, col, 1.1, { night: true, move: t => ({ x: 45 * T + Math.sin(t * 1.1 + k * 3) * 110, y: 8.4 * T + Math.cos(t * 1.6 + k) * 30 }) });
      // Disquaires : marché aux puces sous les lampions, voitures, colonne
      B.sprite(76.6, 19.6, ART.stall('#2f6f9a'), { sw: 52, sh: 12 });
      B.sprite(62.8, 20.4, ART.stall('#7a5ad8'), { sw: 52, sh: 12 });
      const morrisV = B.prop('morris', 85, 17.2, [11], { sw: 24, sh: 10 });
      slot(N.vinyle, ['experience'], morrisV, ['soirée', 'affiche']);
      B.prop('car', 81.4, 10.6, ['#7cc46a', 4], { sw: 56, sh: 12 });
      B.prop('scooter', 61.6, 15.8, ['#ffd84f'], { sw: 24, sh: 6 });
      B.decal(ART.puddle(7), 66 * T, 13.4 * T, 0.8);
      B.house(57, 6.4, { seed: 13, w: 128, garden: false, b: { lit: true } });
      B.house(63, 6.6, { seed: 14, w: 96, garden: false });
      B.house(77.6, 6.4, { seed: 15, w: 128, garden: false });
      // Pré : bus de tournée, linge, potager du collectif
      B.sprite(64.2, 44.4, ART.laundry(5), { sw: 4, sh: 4, shadow: false });
      B.decal(ART.vegPatch(128, 64, 8), 76 * T, 54 * T, 1);
      B.prop('picnic', 67, 55.6, [], { sw: 40, sh: 10 });
      // Sommet : pots et caisses
      B.prop('pot', 37.4, 6.2, [3], { sw: 12, sh: 6 }); B.prop('pot', 52.8, 9.8, [6], { sw: 12, sh: 6 });

      /* ================= VÉGÉTATION ================= */
      const keep = [[28, 24, 32, 28], [2, 24, 26, 30], [30, 50, 30, 12]];
      B.forestFill(0.62, ['leaf', 'leaf', 'leafB', 'leaf']);
      // arbres épars : plus denses en lisière, quelques arbres à fleurs
      B.scatter(2, 2, 84, 60, 140, 2.6, (x, y) => {
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3]) && rng() < 0.75) return;
        const r = rng();
        if (r < 0.55) B.tree(x, y, { kind: rng() < 0.12 ? 'leafP' : rng() < 0.2 ? 'leafB' : 'leaf', r: rng.int(30, 46) });
        else if (r < 0.9) B.bush(x, y, { r: rng.int(9, 13), flowers: rng() < 0.3 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 20), rng.int(6, 10)), { sw: 14, sh: 6, shadow: false });
      });
      // touffes et fleurs (décor sans collision)
      for (let i = 0; i < 900; i++) {
        const x = rng() * 88, y = rng() * 64; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST) continue;
        if (rng() < 0.8) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.3); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.7 + rng() * 0.6, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff', '#ffb35c'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
