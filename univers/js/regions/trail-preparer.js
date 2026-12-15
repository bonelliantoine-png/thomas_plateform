/* Région « Camp de la Progression » : branche Préparer de la planète Trail.
   Une clairière en terrasses : le Camp de Base (0) et ses chalets autour du grand tableau des semaines,
   la Cabane du Plan (2) et l'Atelier des Gainés (2, derrière la haie), le Moulin des Cycles (4) sur le bief,
   et tout en haut le Bivouac des Longs Jours (6). La rivière descend de terrasse en terrasse. */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = { root: 'trail-preparer', plan: 'trail-preparer-plan', renfo: 'trail-preparer-renfo', perio: 'trail-preparer-periodisation', ultra: 'trail-preparer-ultra' };
  REG['trail-preparer'] = {
    id: 'trail-preparer', planet: 'trail', branch: 'preparer', name: 'Camp de la Progression', nodes: N,
    games: { 'trail-preparer': 'plan-builder', 'trail-preparer-plan': 'plan-builder', 'trail-preparer-renfo': 'tap-tempo', 'trail-preparer-periodisation': 'plan-builder', 'trail-preparer-ultra': 'pace-estimate' },
    build() {
      const W = 90, H = 74;
      const B = WORLD.builder({ id: 'trail-preparer', planet: 'trail', branch: 'preparer', name: 'Camp de la Progression', W, H, seed: 5821 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = []; const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const npcSlots = B.npcSlots = []; const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const HIKE = (x, y, lines) => B.prop('hikeSign', x, y, [lines], { sw: 6, sh: 5 });
      const kiosk = (node, x, y, col) => { const e = B.prop('trailKiosk', x, y, [col], { sw: 22, sh: 8 }); B.light(e.x, e.y - 30, 44, col, 0.6, { night: true }); return slot(node, ['jeu'], e, ['jeu']); };
      const chalk = (node, x, y, l = 3) => slot(node, ['defi'], B.prop('chalkboard', x, y, [l], { sw: 50, sh: 8 }), ['quiz', 'défi']);
      const board = (node, x, y, seed, tags) => slot(node, ['experience', 'ressource'], B.prop('noticeBoard', x, y, [seed], { sw: 40, sh: 8 }), tags);
      const pupitre = (node, x, y, seed, tags = []) => slot(node, ['ressource'], B.prop('interpBoard', x, y, [seed], { sw: 26, sh: 6 }), tags);
      const chest = (node, x, y, col) => slot(node, ['objet'], B.prop('chest', x, y, [col], { sw: 18, sh: 6 }));
      const lect = (x, y, kind) => B.prop('lectern', x, y, [kind], { sw: 18, sh: 6 });
      const look = (seed, o) => Object.assign(ART.randomLook(seed), o);
      const fire = (x, y, r = 110) => { const f = B.sprite(x, y, { frames: ART.campfire().map(o => o.cv), glows: ART.campfire().map(o => o.glow), w: 24, h: 26, ax: 12, ay: 24 }, { fps: 8, sw: 18, sh: 8 }); B.light(f.x, f.y - 10, r, '#ff9a4a', 1, { flicker: 0.12 }); B.emitter({ kind: 'fire', x: f.x, y: f.y - 12, rate: 4 }); return f; };
      const chalet = (x, y, o) => { const e = B.building(x, y, Object.assign({ roof: 'tile', roofRamp: 'roofR', wall: 'wood', door: 'single', windows: 2, flowerbox: 1, chimney: 1 }, o)); if (o.chimney !== 0) B.emitter({ kind: 'smoke', x: e.x + (o.w || 128) * 0.22, y: e.y - (o.wallH || 56) - 70, rate: 0.8 }); return e; };

      /* ================= SOLS ET RELIEF ================= */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x, y, H - 1 - y); if (e < 2 + PX.fbm(x / 6, y / 6, 23, 2) * 3.5) B.set(x, y, M.FOREST); }
      const e2 = [], e4 = [], e6 = [];
      for (let x = 0; x < W; x++) {
        let a = 52 + Math.round((PX.fbm(x / 5, 1, 5, 2) - 0.5) * 3);
        let b = x < 26 ? 26 : x < 40 ? 22 : 30; b += Math.round((PX.fbm(x / 5, 4, 5, 2) - 0.5) * 2.4);
        let c = 12 + Math.round((PX.fbm(x / 5, 7, 5, 2) - 0.5) * 2.4);
        if (x >= 41 && x <= 48) a = 52;
        if (x >= 57 && x <= 66) b = 30;
        if (x >= 73 && x <= 79) c = 12;
        e2.push(a); e4.push(b); e6.push(c);
        B.heightRect(x, 0, 1, a, 2); B.heightRect(x, 0, 1, b, 4);
        if (x >= 52) B.heightRect(x, 0, 1, c, 6);
      }
      // la clairière : forêt dense au nord-ouest (4), prés au sud
      B.blob(16, 10, 16, 12, M.FOREST, 0.25); B.blob(34, 8, 8, 9, M.FOREST, 0.25);
      B.blob(45, 62, 18, 7, M.MEADOW, 0.3);
      B.blob(12, 44, 6, 4, M.MEADOW, 0.3); B.blob(76, 40, 9, 6, M.MEADOW, 0.3); B.blob(68, 4, 10, 4, M.MEADOW, 0.3);
      B.rect(8, 63, 70, 10, M.GRASS); B.blob(3, 66, 4, 5, M.FOREST, 0.3); B.blob(86, 70, 4, 3, M.FOREST, 0.3); B.blob(34, 34, 3, 3, M.FOREST, 0.3);
      // camp de base : place d'appel, allées, parking
      B.disc(45, 61, 6, M.GRAVEL);
      B.path([[45, 74], [45, 67]], 3, M.ASPHALT); B.rect(34, 68, 22, 4, M.ASPHALT);
      B.path([[45, 67], [45, 54]], 2.2, M.DIRT);
      B.path([[0, 61], [39, 61]], 2, M.DIRT); B.path([[51, 61], [70, 59], [74, 60.5], [90, 61]], 2, M.DIRT);
      B.path([[24, 61], [24, 66]], 1.4, M.DIRT); B.path([[62, 60], [62, 66]], 1.4, M.DIRT);
      // plan : allée, cour de la cabane, sentier de la sortie longue
      B.path([[45, 52], [45, 44], [40, 40]], 2, M.DIRT);
      B.disc(40, 41.5, 4, M.GRAVEL);
      B.path([[45, 44], [55, 42], [60, 41], [64, 38.6], [70, 36], [80, 38], [84, 44], [78, 48], [70, 47], [66, 42], [64, 38.6]], 1.6, M.DIRT);
      B.path([[36, 41], [28, 41]], 1.6, M.DIRT);
      B.path([[63.5, 38], [63.5, 32]], 2, M.DIRT);
      // renfo : sautoir de sable sous les agrès, aire de gainage
      B.rect(7, 34, 14, 6, M.SAND);
      B.path([[25, 41], [14, 41]], 1.6, M.DIRT);
      // périodisation : chemin du moulin
      B.path([[63.5, 29], [58, 25], [52, 22], [46, 20]], 1.6, M.DIRT);
      B.path([[58, 25], [66, 22], [76, 16], [76, 14]], 1.6, M.DIRT);
      B.disc(50, 21.5, 2.6, M.GRAVEL);
      // bivouac
      B.path([[76, 12], [74, 8], [66, 6]], 1.6, M.DIRT); B.disc(70, 7, 3.4, M.DIRT);
      // rivière : du haut des bivouacs au lac du camp (tracée après les chemins, ponts là où ils la croisent)
      B.path([[47, 0], [48, 8], [54, 16], [56.5, 22], [57.5, 29]], 2.2, M.WATER);
      B.blob(52.6, 16.4, 3.2, 2.2, M.WATER, 0.25);
      B.path([[57.5, 31], [59, 36], [64, 42], [68, 47], [70, 51]], 2.4, M.WATER);
      B.path([[70, 54], [72.6, 59], [77, 64]], 2.6, M.WATER);
      B.blob(79, 65.4, 6, 3, M.WATER, 0.25);
      B.path([[59.6, 41.2], [63.6, 39]], 2, M.WOOD, [M.WATER]);
      B.path([[70.4, 59.2], [75, 60.6]], 2.4, M.WOOD, [M.WATER]);
      B.path([[59.4, 26.2], [55, 23.6]], 2, M.WOOD, [M.WATER]);
      // escaliers
      B.stairs(43, e2[43], 3, 2); B.stairs(62, e4[62], 3, 2); B.stairs(75, e6[75], 3, 2);

      /* cascades */
      for (const [x, y, w, h] of [[57.6, e4[57], 64, 2], [70.2, e2[70], 80, 2]]) {
        const wf = ART.waterfall(h * T, w);
        B.ent({ type: 'sprite', x: x * T, y: (y + h) * T + 10, frames: wf, fps: 8, ax: w / 2, ay: h * T + 10, z: 40 });
        B.emitter({ kind: 'smoke', x: x * T, y: (y + h) * T + 6, rate: 3 });
      }

      /* ============ LE CAMP DE BASE (racine) ============ */
      const wb = B.prop('weekBoard', 45, 58.4, [168, 'SEMAINES'], { sw: 150, sh: 10 });
      slot(N.root, ['concept', 'experience'], wb, ['tableau', 'semaines', 'charge']);
      B.light(wb.x, wb.y - 60, 130, '#ffd9a0', 0.8, { night: true });
      const mast = B.prop('flag', 51.2, 62.6, ['#e8402e', 'CAMP'], { sw: 4, sh: 4, fps: 3 });
      const steps = B.prop('logStairs', 37.4, 63.6, [], { sw: 66, sh: 10 });
      slot(N.root, ['concept'], steps, ['escalier de rondins', 'paliers', 'rondins']);
      const spring = B.prop('giantSpring', 53.6, 64.6, [], { sw: 26, sh: 8 });
      slot(N.root, ['concept'], spring, ['ressort', 'surcompensation']);
      const target = B.prop('strawTarget', 30.4, 57.4, [], { sw: 30, sh: 8 });
      slot(N.root, ['concept'], target, ['cible', 'paille', 'objectif']);
      const hg = B.sprite(41, 64.8, ART.hourglass('ok', 1), { fps: 2, sw: 24, sh: 8 });
      slot(N.root, ['concept'], hg, ['sablier', 'régularité']);
      const carnet = lect(48.6, 64.8, 'notebook');
      slot(N.root, ['concept'], carnet, ['carnet', 'élastique']);
      const abac = B.prop('abacus', 58.4, 57.8, [], { sw: 50, sh: 8 });
      slot(N.root, ['concept'], abac, ['boulier', 'charge']);
      // chalets
      const coach = chalet(18.6, 59.2, { w: 160, wallH: 64, sign: 'CHALET DES COACHS', signStyle: 'board', signColor: '#2f4f6f', door: 'double', seed: 81 });
      slot(N.root, ['experience', 'ressource'], coach, ['séances', 'club', 'entraînement']);
      const velo = B.prop('bike', 24.8, 59.6, ['#4f7fe0'], { sw: 26, sh: 6 });
      slot(N.root, ['concept'], velo, ['vélo', 'chalet', 'complémentaires']);
      chalet(8.2, 59.4, { w: 128, wallH: 56, sign: 'DORTOIR', signStyle: 'wood', seed: 82 });
      const refect = B.building(60.4, 58.2, { w: 192, wallH: 64, roof: 'slate', wall: 'stone', sign: 'RÉFECTOIRE', signStyle: 'wood', door: 'double', windows: 3, chimney: 1, seed: 83, extras: ['plants', 'lights'] });
      B.emitter({ kind: 'smoke', x: refect.x + 50, y: refect.y - 140, rate: 1 });
      slot(N.root, ['experience', 'ressource'], refect, ['montmartre', 'mercredi', 'coach']);
      const infirm = chalet(18.4, 67.4, { w: 128, wallH: 56, sign: 'LABO', signStyle: 'board', signColor: '#3fa7a0', roofRamp: 'roofB', seed: 84, chimney: 0 });
      const micro = lect(23.6, 68.2, 'microscope');
      slot(N.root, ['secret'], micro, ['microscope', 'laboratoire']);
      chalet(62, 67.6, { w: 128, wallH: 56, sign: 'DORTOIR 2', signStyle: 'wood', seed: 85 });
      B.house(84, 70.4, { seed: 31, w: 96, garden: false, b: { wall: 'wood', roof: 'tile' } });
      // feu de camp et bancs de rondins
      const fireC = fire(32, 68.4, 120);
      for (const [x, y] of [[30.2, 67.2], [33.8, 67.2], [32, 70]]) B.prop('logPile', x, y, [x * 3 | 0], { sw: 30, sh: 6 });
      kiosk(N.root, 34.8, 59.2, '#7cc46a');
      chalk(N.root, 55.4, 66.6, 4);
      board(N.root, 28.2, 63.4, 51, ['club', 'séances']);
      board(N.root, 66.6, 63.4, 52, ['mercredi', 'trail']);
      pupitre(N.root, 38.4, 57.8, 21, ['bases', 'entraînement']);
      pupitre(N.root, 51.6, 57.8, 22, ['programme', 'gratuit']);
      pupitre(N.root, 26.2, 69.4, 23, ['programme d\'entraînement', 'prochain']);
      chest(N.root, 12.6, 63.4, '#e6c06a');
      // arrivée : parking et navette
      const bus = B.prop('busStop', 51.6, 68.2, [], { sw: 66, sh: 8 }); B.light(bus.x + 10, bus.y - 30, 50, '#ffe7a8', 0.6, { night: true });
      B.prop('car', 36, 69.8, ['#e25a5a', 4], { sw: 56, sh: 12 }); B.sprite(39.6, 70.2, ART.van('#2f6f9a'), { sw: 70, sh: 14 }); B.prop('car', 55.4, 70, ['#ffd84f', 7], { sw: 56, sh: 12 });
      HIKE(42.4, 67, [['CAMP DE BASE', '0H01'], ['CABANE DU PLAN', '0H10'], ['BIVOUAC', '1H05']]);
      for (const [x, y] of [[33, 66.6], [57.6, 66.6], [39, 56], [51, 56], [12, 62.4], [76, 62.4], [45, 52.6]]) B.lampAt(x, y);
      B.string(39 * T, 56 * T - 44, 51 * T, 56 * T - 44, { bibs: true, sag: 16, cols: ['#e25a5a', '#ffd84f', '#4f7fe0', '#7cc46a', '#f3ead6'] });
      B.string(18.6 * T, 59.2 * T - 74, 29 * T, 61 * T - 40, { sag: 12 });
      // lac et ponton
      B.rect(76, 63, 2, 1, M.WOOD);
      B.animal({ kind: 'duck', x: 79.6, y: 65.6, n: 4, spread: 70 });
      // vie du camp
      npcSlot(N.root, 45, 61.4, 'stand', { dir: 'down' });
      npcSlot(N.root, 26.6, 60.6, 'stand', { dir: 'down' });
      B.npc({ id: 'pr-f1', x: 30.2, y: 67.5, role: 'sit', seed: 1001 }); B.npc({ id: 'pr-f2', x: 33.8, y: 67.5, role: 'sit', seed: 1002, bubble: 'talk' }); B.npc({ id: 'pr-f3', x: 32, y: 70.3, role: 'sit', seed: 1003 });
      B.npc({ id: 'pr-w1', x: 40, y: 61, role: 'wander', area: [30, 56, 30, 9], seed: 1004 });
      B.npc({ id: 'pr-w2', x: 60, y: 62, role: 'wander', area: [50, 59, 24, 4], seed: 1005, look: look(1005, { top: '#ff9a4a', topStyle: 'jacket' }) });
      B.npc({ id: 'pr-w3', x: 44, y: 69, role: 'wander', area: [34, 67, 22, 4], seed: 1006, look: look(1006, { backpack: '#e25a5a' }) });
      B.npc({ id: 'pr-r1', x: 20, y: 61, role: 'run', speed: 95, seed: 1007, look: look(1007, { top: '#e25a5a', bottom: 'shorts' }), route: [[2, 61], [39, 61], [45, 55], [51, 61], [70, 59], [88, 61], [70, 59], [51, 61], [45, 55], [39, 61]] });
      B.npc({ id: 'pr-r2', x: 45, y: 66, role: 'run', speed: 70, seed: 1008, look: look(1008, { top: '#7cc46a' }), route: [[39.5, 61], [42, 56.4], [48, 56.4], [50.6, 61], [48, 65.6], [42, 65.6]] });
      B.npc({ id: 'pr-v1', x: 57.6, y: 69, role: 'stand', dir: 'left', seed: 1009, look: look(1009, { top: '#ff9a4a', topStyle: 'jacket', hat: 'cap' }) });
      B.animal({ kind: 'cat', x: 63.6, y: 59, col: '#e8a050' }); B.animal({ kind: 'pigeon', x: 46, y: 64, n: 4, spread: 40 });

      /* ============ LA CABANE DU PLAN (2) ============ */
      const cab = chalet(35.4, 39.6, { w: 128, wallH: 60, sign: 'CABANE DU PLAN', signStyle: 'board', signColor: '#7a2a20', door: 'single', windows: 2, seed: 86, roofRamp: 'roofG' });
      slot(N.plan, ['experience', 'ressource'], cab, ['club', 'séances', 'plan']);
      const gcal = B.prop('giantCalendar', 44, 45.2, [], { sw: 120, sh: 8 });
      slot(N.plan, ['concept'], gcal, ['calendrier épinglé', '8 à 12', 'semaines']);
      B.light(gcal.x, gcal.y - 50, 120, '#ffd9a0', 0.7, { night: true });
      const longue = B.prop('plateSign', 52.4, 41, ['SORTIE LONGUE', 'rect', '#3f7a55'], { sw: 6, sh: 5 });
      slot(N.plan, ['concept'], longue, ['sortie longue', 'panneau']);
      const dam = B.prop('checkerTable', 31.4, 44.6, [], { sw: 44, sh: 8 });
      slot(N.plan, ['concept'], dam, ['damier', 'dur, facile']);
      const p1 = B.pine(29, 35.4, { h: 100 }), p2 = B.pine(33.6, 35.6, { h: 96 });
      const ham = B.sprite(31.3, 35.8, ART.hammock(), { sw: 50, sh: 6 });
      slot(N.plan, ['concept'], ham, ['hamac', 'décharge']);
      const semai = B.prop('weekChest', 39.2, 37.6 + 6.2, [], { sw: 28, sh: 8 });
      slot(N.plan, ['concept'], semai, ['semainier', 'semaine type']);
      const maq = B.prop('reliefModel', 52.6, 46.6, [], { sw: 64, sh: 8 });
      slot(N.plan, ['concept'], maq, ['maquette', 'parcours', 'comme on court']);
      const pin = B.prop('bigPin', 48.2, 48.4, ['#e8402e'], { sw: 10, sh: 5 });
      slot(N.plan, ['concept'], pin, ['punaise', 'vie']);
      const remontoir = lect(27.6, 40.2, 'chrono');
      slot(N.plan, ['secret'], remontoir, ['remontoir', 'chronomètre']);
      kiosk(N.plan, 48.6, 38.4, '#ffd84f');
      chalk(N.plan, 34.6, 48.4, 3);
      board(N.plan, 56.4, 48.4, 61, ['club', 'séances']);
      board(N.plan, 74.6, 33.6, 62, ['cerfs', 'rambouillet', 'course']);
      pupitre(N.plan, 38.2, 48.6, 24, ['programme', 'premier trail']);
      pupitre(N.plan, 58.4, 44.2, 25, ['12 semaines', 'trail court']);
      pupitre(N.plan, 30.4, 48.8, 26, ['programmes']);
      pupitre(N.plan, 70.6, 41.4, 27, ['podcast', '20 km']);
      chest(N.plan, 27.8, 46.6, '#7cc46a');
      for (const [x, y] of [[36.4, 43.4], [46.4, 43.6], [55, 40], [44, 50.4], [65, 39.4], [80.4, 42]]) B.lampAt(x, y);
      HIKE(66, 34.2, [['MOULIN', '0H15'], ['BIVOUAC', '0H50']]);
      // sentier de la sortie longue (est du plan)
      B.prop('bench', 76.6, 34.6, [], { sw: 32, sh: 6 }); B.prop('bench', 72.4, 46.4, [], { sw: 32, sh: 6 });
      B.sprite(82.8, 47.2, ART.aidTent('#2f6f9a', 'EAU'), { sw: 100, sh: 12 });
      const longLoop = [[64, 38.6], [70, 36], [80, 38], [84, 44], [78, 48], [70, 47], [66, 42]];
      B.npc({ id: 'pl-r1', x: 70, y: 36, role: 'run', speed: 80, seed: 1011, look: look(1011, { top: '#4f7fe0', backpack: '#3f7a55' }), route: longLoop });
      B.npc({ id: 'pl-r2', x: 78, y: 48, role: 'run', speed: 65, seed: 1012, look: look(1012, { top: '#ff8fb0' }), route: longLoop.slice(4).concat(longLoop.slice(0, 4)) });
      B.npc({ id: 'pl-v1', x: 81.4, y: 48.4, role: 'stand', dir: 'left', seed: 1013, look: look(1013, { top: '#ff9a4a', topStyle: 'jacket' }) });
      B.npc({ id: 'pl-s1', x: 76.6, y: 34.9, role: 'sit', seed: 1014 });
      B.npc({ id: 'pl-h', x: 31.3, y: 35.4, role: 'sit', seed: 1015 });
      B.npc({ id: 'pl-w1', x: 42, y: 42, role: 'wander', area: [36, 40, 14, 8], seed: 1016 });
      npcSlot(N.plan, 42.4, 41.6, 'stand', { dir: 'down' });
      npcSlot(N.plan, 50.6, 44.4, 'stand', { dir: 'left' });
      B.animal({ kind: 'cat', x: 37.6, y: 40, col: '#2c2c3a' });
      B.gates.push({ req: N.root, opens: N.plan, x: 44.5, y: e2[44] + 2.7, kind: 'h', len: 96, label: 'La Cabane du Plan' });

      /* ============ L'ATELIER DES GAINÉS (2, derrière la haie) ============ */
      const gantry = B.prop('logGantry', 14, 38.6, [], { sw: 150, sh: 10, solid: false });
      for (const dx of [-75, -1, 73]) B.solid(gantry.x + dx - 5, gantry.y - 8, 12, 9);
      slot(N.renfo, ['experience', 'concept'], gantry, ['portique', 'rondins']);
      const plk = B.prop('plank', 9.8, 45, [], { sw: 60, sh: 8 });
      slot(N.renfo, ['concept'], plk, ['planche', 'gainage']);
      const wob = B.prop('wobbleBoard', 16.4, 44.4, ['#4f9aff'], { sw: 28, sh: 6 });
      slot(N.renfo, ['concept'], wob, ['plateau instable', 'proprioception']);
      const brace = B.prop('ankleBrace', 22.6, 34.6, [], { sw: 8, sh: 5 });
      slot(N.renfo, ['concept'], brace, ['chevillère', 'entorse']);
      const stp = B.prop('stepBox', 20.4, 46.6, [], { sw: 34, sh: 8 });
      slot(N.renfo, ['concept'], stp, ['marche d\'escalier', 'mollets']);
      const kb = B.prop('kettlebells', 5.8, 48.6, [3], { sw: 40, sh: 8 });
      slot(N.renfo, ['concept'], kb, ['kettlebell', 'chaîne postérieure']);
      const lad = B.prop('stepladder', 3.8, 36.8, [], { sw: 22, sh: 6 });
      slot(N.renfo, ['concept'], lad, ['escabeau', 'descentes']);
      const mat = B.prop('rolledMat', 14.6, 48.8, ['#a66bff'], { sw: 30, sh: 6 });
      slot(N.renfo, ['concept'], mat, ['tapis', 'quand faire']);
      B.prop('rolledMat', 17.2, 48.6, ['#3fa7a0'], { sw: 30, sh: 6 });
      const calf = B.prop('calfMonument', 4.6, 43.6, [], { sw: 28, sh: 10 });
      slot(N.renfo, ['secret'], calf, ['statue', 'mollet']);
      const atelier = chalet(4.6, 31, { w: 160, wallH: 56, sign: 'ATELIER DES GAINÉS', signStyle: 'board', signColor: '#7a2a20', door: 'double', seed: 87, roofRamp: 'roofS', roof: 'slate' });
      slot(N.renfo, ['experience', 'ressource'], atelier, ['club', 'séances']);
      kiosk(N.renfo, 22.8, 39.4, '#52f2ff');
      chalk(N.renfo, 18.4, 31.2, 3);
      board(N.renfo, 11.6, 50.6, 71, ['club alpin', 'rando', 'marche nordique']);
      pupitre(N.renfo, 22.6, 50.2, 28, ['renforcement', 'musculaire']);
      pupitre(N.renfo, 8.2, 50.4, 29, ['gainage', 'exercices']);
      pupitre(N.renfo, 2.8, 46.4, 30, ['proprioception', '5 exercices']);
      pupitre(N.renfo, 19.6, 29.6, 31, ['meilleurs', 'appuis']);
      chest(N.renfo, 24.2, 44.4, '#52f2ff');
      for (const [x, y] of [[3, 41], [24.6, 37], [24.6, 48], [12, 30.4]]) B.lampAt(x, y);
      B.npc({ id: 'rf-1', x: 9.8, y: 44.6, role: 'stand', dir: 'right', seed: 1021, look: look(1021, { top: '#e25a5a', bottom: 'shorts' }) });
      B.npc({ id: 'rf-2', x: 12.6, y: 39.4, role: 'stand', dir: 'down', seed: 1022, look: look(1022, { top: '#7cc46a' }) });
      B.npc({ id: 'rf-3', x: 19.8, y: 40.6, role: 'run', speed: 50, seed: 1023, route: [[19, 39.6], [21.6, 41.6], [19, 43.4], [16.4, 41.6]] });
      B.npc({ id: 'rf-4', x: 16.4, y: 44.8, role: 'stand', dir: 'down', seed: 1024, look: look(1024, { top: '#a66bff', hair: 'bun' }) });
      npcSlot(N.renfo, 8, 41.4, 'stand', { dir: 'right' });
      npcSlot(N.renfo, 18.4, 47.4, 'stand', { dir: 'up' });
      for (let y = 26.6; y < 52; y += 1.3) { if (y > 39 && y < 43.4) continue; B.bush(26.2, y, { r: 11, wide: 1.1, kind: rng() < 0.35 ? 'leafB' : 'leaf' }); }
      B.gates.push({ req: N.plan, opens: N.renfo, x: 26.2, y: 42.8, kind: 'v', len: 96, label: 'L\'Atelier des Gainés' });

      /* ============ LE MOULIN DES CYCLES (4) ============ */
      const mill = B.building(45.6, 21.4, { w: 160, wallH: 64, roof: 'slate', wall: 'stone', sign: 'MOULIN DES CYCLES', signStyle: 'wood', door: 'double', windows: 2, chimney: 1, seed: 88, flowerbox: 1 });
      B.emitter({ kind: 'smoke', x: mill.x + 40, y: mill.y - 140, rate: 0.9 });
      slot(N.perio, ['experience', 'ressource'], mill, ['stage', 'chamonix', 'trail-weekend']);
      const wheelF = ART.waterWheel();
      const wheel = B.sprite(54.6, 21.2, { frames: wheelF, w: 72, h: 76, ax: 36, ay: 72 }, { fps: 6, sw: 50, sh: 10 });
      slot(N.perio, ['concept'], wheel, ['roue à aubes', 'cycle']);
      const grind = B.sprite(47.6, 25.6, { frames: ART.grindstone(), w: 52, h: 50, ax: 26, ay: 48 }, { fps: 1.5, sw: 40, sh: 8 });
      slot(N.perio, ['concept'], grind, ['pierre à aiguiser', 'affûtage']);
      const leak = B.sprite(63.6, 24.6, ART.hourglass('leak', 1), { fps: 2, sw: 24, sh: 8 });
      slot(N.perio, ['concept'], leak, ['sablier qui fuit', 'fatigue']);
      const bw = B.prop('brokenWheel', 70.4, 20.6, [], { sw: 44, sh: 8 });
      slot(N.perio, ['concept'], bw, ['roue cassée', 'surentraînement']);
      const wb2 = B.prop('weekBoard', 82, 24.6, [120, 'CHARGE'], { sw: 100, sh: 10 });
      slot(N.perio, ['concept'], wb2, ['tableau des semaines', 'planifier']);
      const stetho = lect(68.6, 27.2, 'stetho');
      slot(N.perio, ['concept'], stetho, ['stéthoscope', 'récupération']);
      const bib = lect(74.4, 27.2, 'bib');
      slot(N.perio, ['concept'], bib, ['dossard', 'course de préparation']);
      const cccp = lect(41.4, 19.6, 'book');
      slot(N.perio, ['secret'], cccp, ['cyrillique', 'manuel']);
      kiosk(N.perio, 66.6, 17, '#ff8f3a');
      chalk(N.perio, 79, 19.4, 4);
      board(N.perio, 62, 27.6, 81, ['chamonix', 'stage']);
      board(N.perio, 86.2, 19, 82, ['mont-blanc', 'marathon']);
      pupitre(N.perio, 58.4, 26.4, 32, ['décharge', 'semaine']);
      pupitre(N.perio, 44.2, 27.4, 33, ['affûtage', '25 km']);
      pupitre(N.perio, 72.6, 15.4, 34, ['semaine avant']);
      pupitre(N.perio, 84.6, 27.6, 35, ['podcast', 'empiler']);
      chest(N.perio, 40.6, 24.6, '#ff8f3a');
      for (const [x, y] of [[44, 23], [59.4, 23.4], [66, 26.4], [78, 26.6], [72, 18.2]]) B.lampAt(x, y);
      HIKE(78.6, 15, [['BIVOUAC', '0H30'], ['MOULIN', '0H05']]);
      B.animal({ kind: 'duck', x: 52.6, y: 16.6, n: 2, spread: 30 });
      for (const [x, y, c] of [[30, 16, null], [34.6, 18.6, '#c9905a']]) B.animal({ kind: 'cow', x, y, col: c || undefined });
      B.npc({ id: 'pe-1', x: 50.4, y: 23.4, role: 'stand', dir: 'up', seed: 1031, look: look(1031, { top: '#f3ead6' }) });
      B.npc({ id: 'pe-2', x: 74, y: 22, role: 'wander', area: [62, 18, 22, 8], seed: 1032 });
      B.npc({ id: 'pe-r', x: 60, y: 27, role: 'run', speed: 85, seed: 1033, look: look(1033, { top: '#ffd84f', bottom: 'shorts' }), route: [[60, 28.6], [58, 25], [52, 22.4], [46, 20.4], [52, 22.4], [58, 25], [66, 22], [76, 16], [66, 22], [58, 25]] });
      npcSlot(N.perio, 56.4, 26.8, 'stand', { dir: 'left' });
      npcSlot(N.perio, 76.4, 23.4, 'stand', { dir: 'down' });
      B.gates.push({ req: N.plan, opens: N.perio, x: 63.5, y: e4[63] + 2.7, kind: 'h', len: 96, label: 'Le Moulin des Cycles' });

      /* ============ LE BIVOUAC DES LONGS JOURS (6) ============ */
      const ut = B.prop('ultraTent', 69, 7.6, [], { sw: 120, sh: 14 });
      slot(N.ultra, ['concept', 'experience'], ut, ['tente de l\'ultra', 'six mois']);
      B.light(ut.x, ut.y - 30, 120, '#ffcf7a', 0.7, { night: true });
      const bags = B.prop('twoBags', 59.6, 9.6, [], { sw: 40, sh: 8 });
      slot(N.ultra, ['concept'], bags, ['deux sacs', 'week-ends chocs']);
      const peb = B.prop('engravedPebble', 79.6, 9.6, ['AVANCE'], { sw: 36, sh: 8 });
      slot(N.ultra, ['concept'], peb, ['galet', 'avance', 'tête']);
      const lan = B.prop('lanternPost', 62.6, 5.2, ['#ffcf7a'], { sw: 6, sh: 5 });
      B.light(lan.x + 10, lan.y - 44, 80, '#ffcf7a', 1.1, { flicker: 0.12, night: true });
      slot(N.ultra, ['concept'], lan, ['lanterne', 'bivouac', 'six mois']);
      const pw = B.prop('pocketWatch', 75.6, 5.4, [], { sw: 8, sh: 5 });
      slot(N.ultra, ['concept'], pw, ['montre à gousset', 'temps']);
      const tower = B.prop('watchTower', 85.4, 10.4, [], { sw: 70, sh: 12 });
      slot(N.ultra, ['concept', 'experience'], tower, ['escalier de tour', 'dénivelé']);
      const letter = lect(56.6, 6.6, 'letter');
      slot(N.ultra, ['concept'], letter, ['lettre cachetée', 'pourquoi']);
      const oldglass = B.sprite(81.8, 5, ART.hourglass('old', 1), { fps: 1, sw: 24, sh: 8 });
      slot(N.ultra, ['secret'], oldglass, ['sablier ancien', 'âge']);
      const fireU = fire(70.4, 10.4, 120);
      kiosk(N.ultra, 54.6, 10.2, '#a66bff');
      chalk(N.ultra, 65, 3.4, 3);
      board(N.ultra, 59.4, 3.2, 91, ['ecotrail', 'paris']);
      board(N.ultra, 84.4, 3, 92, ['fontainebleau', 'ultra']);
      slot(N.ultra, ['experience', 'ressource'], B.prop('tent', 79, 3.4 + 0.2, ['#4f7fe0'], { sw: 56, sh: 14 }), ['utmb', 'stage', 'tour du mont-blanc']);
      pupitre(N.ultra, 73, 10.8, 36, ['préparation', 'ultra']);
      pupitre(N.ultra, 66.2, 10.8, 37, ['80 km', 'plan']);
      pupitre(N.ultra, 88.2, 6.2, 38, ['podcast', 'long']);
      pupitre(N.ultra, 53.4, 4.6, 39, ['mentalement', 'distance']);
      chest(N.ultra, 61.4, 10.6, '#a66bff');
      chest(N.ultra, 87.8, 3, '#e6c06a');
      B.string(60 * T, 5 * T - 50, 80 * T, 5 * T - 54, { bibs: true, sag: 20, cols: ['#e8402e', '#ffd84f', '#4f9aff', '#7cc46a'] });
      B.npc({ id: 'ul-1', x: 69, y: 11.6, role: 'sit', seed: 1041 }); B.npc({ id: 'ul-2', x: 72, y: 11, role: 'sit', seed: 1042, bubble: 'talk' });
      B.npc({ id: 'ul-r', x: 76, y: 12, role: 'run', speed: 60, seed: 1043, look: look(1043, { top: '#e8402e', backpack: '#2c2c3a', hat: 'cap' }), route: [[76.4, 14], [76, 11], [74, 8], [66, 6.2], [74, 8], [76, 11], [76.4, 14], [66, 22], [58, 25], [66, 22]] });
      npcSlot(N.ultra, 67, 4.6, 'stand', { dir: 'down' });
      npcSlot(N.ultra, 77.6, 8.4, 'stand', { dir: 'left' });
      npcSlot(N.ultra, 58, 8, 'stand', { dir: 'right' });
      B.gates.push({ req: N.perio, opens: N.ultra, x: 76.5, y: e6[76] + 2.7, kind: 'h', len: 96, label: 'Le Bivouac des Longs Jours' });

      /* ================= SORTIES, QUARTIERS, ARRIVÉE ================= */
      HIKE(3.6, 59.4, [['MILLE SENTIERS', '1H40']]);
      HIKE(86.6, 59.4, [['VALLÉE DES RAVITOS', '0H50']]);
      R.exits.push({ x: 0, y: 59, w: 2, h: 4, to: 'trail-terrain', label: 'Massif des Mille Sentiers' });
      R.exits.push({ x: 88, y: 59, w: 2, h: 4, to: 'trail-aliment', label: 'Vallée des Ravitos' });
      R.exits.push({ x: 42, y: 72, w: 6, h: 2, to: 'planete', label: 'Reprendre la navette' });
      B.zone({ x: 0, y: 26, w: 26, h: 27, name: 'L\'Atelier des Gainés', node: N.renfo });
      B.zone({ x: 0, y: 53, w: 90, h: 21, name: 'Le Camp de Base', node: N.root });
      B.zone({ x: 26, y: 30, w: 64, h: 23, name: 'La Cabane du Plan', node: N.plan });
      B.zone({ x: 52, y: 0, w: 38, h: 13, name: 'Le Bivouac des Longs Jours', node: N.ultra });
      B.zone({ x: 26, y: 13, w: 64, h: 17, name: 'Le Moulin des Cycles', node: N.perio });
      B.zone({ x: 0, y: 0, w: 52, h: 26, name: 'Le Moulin des Cycles', node: N.perio });
      R.spawn = { x: 45 * T, y: 69.4 * T };

      /* ================= VÉGÉTATION ================= */
      // aucun arbre ne pousse juste devant un objet à découvrir
      const _tree = B.tree, _pine = B.pine;
      const hides = (tx, ty) => S.some(s => Math.abs(tx * T - s.ent.x) < 40 && ty * T - s.ent.y > 0 && ty * T - s.ent.y < 84);
      B.tree = (x, y, o) => hides(x, y) ? null : _tree(x, y, o);
      B.pine = (x, y, o) => hides(x, y) ? null : _pine(x, y, o);
      for (let x = 1; x < W - 1; x++) {
        if ((x >= 42 && x <= 47) || (x >= 68 && x <= 72)) continue;
        if (rng() < 0.3) B.bush(x + rng() * 0.6, e2[x] + 2.5, { r: rng.int(8, 11), wide: 1.2 });
        else if (rng() < 0.2) B.sprite(x + rng() * 0.6, e2[x] + 2.4, ART.rock(rng.int(1, 30), rng.int(5, 9)), { sw: 12, sh: 5, shadow: false });
        if (x >= 40 && !(x >= 56 && x <= 66) && rng() < 0.3) B.bush(x + 0.5, e4[x] + 2.5, { r: rng.int(8, 10), wide: 1.2, kind: 'leafB' });
        if (x >= 52 && !(x >= 74 && x <= 79) && rng() < 0.3) B.bush(x + 0.5, e6[x] + 2.5, { r: rng.int(8, 10), wide: 1.2, kind: 'leafB' });
      }
      for (let x = 8.6; x < 78; x += 1.5) { if (x > 41 && x < 49) continue; B.bush(x, 72.6 + rng() * 0.3, { r: rng.int(9, 11), wide: 1.1, kind: rng() < 0.5 ? 'leafB' : 'leaf' }); }
      B.forestFill(0.7, ['leaf', 'leafB', 'leafB'], 0.45);
      const keep = [[8, 54, 70, 19], [3, 30, 22, 20], [28, 36, 30, 14], [38, 14, 50, 14], [52, 1, 37, 11]];
      B.scatter(2, 2, 86, 70, 150, 2.8, (x, y) => {
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3]) && rng() < 0.85) return;
        const h = WORLD.heightAt(R, x * T, y * T); const r = rng();
        if (h >= 4 && r < 0.5) B.pine(x, y, { kind: 'leafB', h: rng.int(76, 110) });
        else if (r < 0.4) B.tree(x, y, { kind: rng() < 0.3 ? 'leafB' : 'leaf', r: rng.int(30, 46) });
        else if (r < 0.62) B.pine(x, y, { h: rng.int(80, 116) });
        else if (r < 0.92) B.bush(x, y, { r: rng.int(9, 13), flowers: rng() < 0.25 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff']))] } : null });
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
