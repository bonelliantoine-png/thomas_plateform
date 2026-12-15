/* Région « Plaine des Premières Foulées » : branche Courir de la planète Trail.
   On part du Pré du Départ (au sud du canal, arche de départ en bois), on traverse le canal pour la boucle du
   Sentier des 30 Minutes (bornes minute, parc, moulin), on monte sur la première terrasse pour le Cirque des
   Allures (piste ovale en cendrée, métronome géant), puis sur la seconde pour la Piste du Chrono. */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = { root: 'trail-courir', min30: 'trail-courir-30min', allures: 'trail-courir-allures', fract: 'trail-courir-fractionne' };
  REG['trail-courir'] = {
    id: 'trail-courir', planet: 'trail', branch: 'courir', name: 'Plaine des Premières Foulées', nodes: N,
    games: { 'trail-courir': 'pace-estimate', 'trail-courir-30min': 'plan-builder', 'trail-courir-allures': 'tap-tempo', 'trail-courir-fractionne': 'tap-tempo' },
    build() {
      const W = 92, H = 70;
      const B = WORLD.builder({ id: 'trail-courir', planet: 'trail', branch: 'courir', name: 'Plaine des Premières Foulées', W, H, seed: 7311 });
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
      const fire = (x, y, r = 100) => { const f = B.sprite(x, y, { frames: ART.campfire().map(o => o.cv), glows: ART.campfire().map(o => o.glow), w: 24, h: 26, ax: 12, ay: 24 }, { fps: 8, sw: 18, sh: 8 }); B.light(f.x, f.y - 10, r, '#ff9a4a', 1, { flicker: 0.12 }); B.emitter({ kind: 'fire', x: f.x, y: f.y - 12, rate: 4 }); return f; };
      const hidden = (x, y) => { const e = B.sprite(x, y, { cv: ART.icon('concept'), w: 11, h: 11, ax: 5, ay: 11 }, { solid: false, shadow: false }); e.hidden = true; return e; };

      /* ================= SOLS ET RELIEF ================= */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const e = Math.min(x, W - 1 - x, y, H - 1 - y);
        if (e < 2 + PX.fbm(x / 6, y / 6, 41, 2) * 3.5) B.set(x, y, M.FOREST);
      }
      // terrasse des allures (2) et terrasse du chrono (4), bords ondulés
      const e2 = [], e4 = [];
      for (let x = 0; x < W; x++) {
        let a = 29 + Math.round((PX.fbm(x / 5, 2, 13, 2) - 0.5) * 3);
        let b = 19 + Math.round((PX.fbm(x / 5, 6, 13, 2) - 0.5) * 3);
        if (x >= 41 && x <= 49) a = 29;
        if (x >= 74 && x <= 81) b = 19;
        e2.push(a); e4.push(b);
        if (x >= 30) B.heightRect(x, 0, 1, a, 2);
        if (x >= 64) B.heightRect(x, 0, 1, b, 4);
      }
      // prés et bosquets
      B.blob(46, 56, 15, 6, M.MEADOW, 0.3);
      B.blob(14, 20, 7, 6, M.MEADOW, 0.3); B.blob(46, 14, 10, 6, M.MEADOW, 0.25);
      B.blob(84, 34, 6, 3, M.MEADOW, 0.3);
      B.blob(8, 61, 6, 5, M.FOREST, 0.3); B.blob(86, 59, 5, 6, M.FOREST, 0.3); B.blob(72, 64, 6, 3, M.FOREST, 0.3);
      B.blob(14, 29, 4, 3, M.FOREST, 0.3); B.blob(23, 16, 3, 3, M.FOREST, 0.3);
      B.blob(36, 6, 4, 3, M.FOREST, 0.3); B.blob(88, 6, 3, 4, M.FOREST, 0.3);
      // canal et chemins de halage
      B.path([[0, 44.2], [30, 44], [60, 44.4], [92, 44.2]], 3, M.WATER);
      B.path([[0, 47.4], [92, 47.4]], 2, M.GRAVEL);
      B.path([[6, 41.4], [88, 41.4]], 1.6, M.GRAVEL);
      B.rect(14, 42, 3, 5, M.WOOD); B.rect(78, 42, 3, 5, M.WOOD);
      // route, parking, halte de la navette (lisière dégagée)
      B.rect(28, 58, 38, 12, M.GRASS);
      B.path([[47, 70], [47, 62]], 3, M.ASPHALT);
      B.rect(33, 62, 26, 4, M.ASPHALT);
      B.rect(44, 60, 10, 2, M.PLAZA);
      // allée du départ, pré, club
      B.path([[47, 60], [47, 48]], 2.4, M.DIRT);
      B.path([[47, 55], [36, 55], [27, 57.4]], 1.6, M.DIRT);
      B.path([[47, 55], [58, 55], [66, 57.4]], 1.6, M.DIRT);
      B.rect(18.6, 57, 6, 1, M.WOOD);
      B.blob(30.5, 50.5, 2.4, 1.3, M.MUD, 0.3);
      // boucle des 30 minutes
      const loop = [[15.5, 41], [12, 36], [6.5, 30], [5.5, 20], [8, 12], [14, 7.5], [22, 6.5], [27, 10], [27.5, 18], [24.5, 24], [26.5, 30], [32, 34.4], [44, 35.2], [56, 35.4], [66, 35], [74, 36.6], [79.5, 40]];
      B.path(loop, 1.5, M.DIRT);
      B.disc(16, 18.5, 3.2, M.PLAZA);
      B.path([[8, 12], [13, 16]], 1.4, M.DIRT); B.path([[27.5, 18], [19.2, 18.5]], 1.4, M.DIRT);
      // allures : accès, ovale
      B.path([[45.5, 34.6], [45.5, 26], [46, 22]], 2, M.DIRT);
      // cendrée de l'ovale (sous le décalque, sol de terre)
      const OX = 47, OY = 13.4, OW = 704, OH = 320;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const px = (x + 0.5) * T - OX * T, py = (y + 0.5) * T - OY * T; const d = Math.hypot(Math.max(0, Math.abs(px) - (OW - OH) / 2), py); if (d < OH / 2 + 4 && d > OH / 2 - 64 - 4) B.set(x, y, M.DIRT); }
      // chrono : piste droite, abords
      B.rect(65, 8, 26, 5, M.TRACK);
      B.rect(65, 13, 26, 1, M.GRAVEL);
      B.path([[77.5, 20.6], [77.5, 13.5]], 2, M.GRAVEL);
      B.path([[45.6, 24], [56, 23.6], [64, 24.6], [72, 23.8], [77.5, 22.4]], 1.4, M.DIRT);
      B.path([[77.5, 22.4], [86, 23.4], [91, 23.4]], 1.4, M.DIRT);
      // escaliers
      B.stairs(44, e2[44], 3, 2);
      B.stairs(76, e4[76], 3, 2);

      /* ================= DÉCOR COMMUN ================= */
      B.decal(ART.ovalTrack(OW, OH, 64), OX * T - OW / 2, OY * T - OH / 2, 1);
      // canal : péniche, écluse, canards, roseaux
      const barge = B.sprite(58, 45.3, ART.barge('#2f6f9a', 'LA FOULÉE'), { sw: 190, sh: 12, shadow: false });
      B.emitter({ kind: 'smoke', x: barge.x + 70, y: barge.y - 58, rate: 0.8 });
      B.light(barge.x + 50, barge.y - 30, 90, '#ffcf7a', 0.6, { night: true });
      B.sprite(34, 46.2, ART.lockGate(128), { sw: 120, sh: 10, shadow: false });
      for (const [x, n] of [[8, 3], [24, 2], [44, 2], [72, 3], [87, 2]]) B.animal({ kind: 'duck', x, y: 44.3, n, spread: 50 });
      for (let x = 2; x < 90; x += 2.2) { if ((x > 12 && x < 19) || (x > 76 && x < 83) || (x > 27 && x < 41) || (x > 50 && x < 66)) continue; if (rng() < 0.55) B.bush(x + rng(), 46.1, { r: 7, wide: 1.3, kind: 'leafB', walk: true }); }
      for (const x of [6, 22, 30, 62, 70, 88]) B.lampAt(x, 48.4);
      for (const x of [10, 26, 40, 54, 68, 84]) B.lampAt(x, 40.6);

      /* ============ LE PRÉ DU DÉPART (racine) ============ */
      // halte de la navette, parking
      const bus = B.prop('busStop', 51.4, 61.6, [], { sw: 66, sh: 8 });
      B.light(bus.x + 10, bus.y - 30, 50, '#ffe7a8', 0.6, { night: true });
      slot(N.root, ['experience', 'ressource'], bus, ['navette', 'sortie', 'samedi']);
      B.prop('car', 36, 64.6, ['#4f7fe0', 3], { sw: 56, sh: 12 }); B.prop('car', 39.4, 64.6, ['#e8a040', 8], { sw: 56, sh: 12 });
      B.sprite(56.4, 65.2, ART.van('#3f7a55'), { sw: 70, sh: 14 });
      B.sprite(52.4, 65.2, ART.van('#e8a040'), { sw: 70, sh: 14 });
      B.prop('bike', 43, 61.4, ['#e25a5a'], { sw: 26, sh: 6 }); B.prop('bike', 43.2, 62.6, ['#52f2ff'], { sw: 26, sh: 6 });
      B.animal({ kind: 'pigeon', x: 48, y: 61, n: 5, spread: 50 });
      B.lampAt(32.6, 62); B.lampAt(59.6, 62); B.lampAt(45, 67); B.lampAt(49.2, 67);
      HIKE(44.6, 59.8, [['PRÉ DU DÉPART', '0H02'], ['BOUCLE 30 MIN', '0H30'], ['CIRQUE', '0H15']]);
      // arche de départ en bois (repère)
      const arch = B.sprite(47, 53.6, ART.startArch('DÉPART', 'wood', '#e25a5a', 150), { solid: false, shadow: false });
      B.solid(arch.x - 73, arch.y - 7, 12, 8); B.solid(arch.x + 61, arch.y - 7, 12, 8);
      B.shadowAt(arch.x - 66, arch.y, 10, 4); B.shadowAt(arch.x + 68, arch.y, 10, 4);
      slot(N.root, ['concept', 'experience'], arch, ['arche', 'départ', 'premier']);
      B.string(arch.x - 70, arch.y - 66, arch.x + 70, arch.y - 66, { bibs: true, sag: 14, cols: ['#e25a5a', '#ffd84f', '#4f7fe0', '#7cc46a'] });
      B.string(arch.x - 70, arch.y - 2, arch.x - 200, arch.y + 30, { tape: true, sag: 6 });
      B.string(arch.x + 70, arch.y - 2, arch.x + 200, arch.y + 30, { tape: true, sag: 6 });
      B.light(arch.x, arch.y - 70, 120, '#ffd9a0', 0.8, { night: true });
      // les objets du pré
      const parle = B.prop('plateSign', 43, 52.2, ['PARLE !', 'bubble', '#3f7a55'], { sw: 6, sh: 5 });
      slot(N.root, ['concept'], parle, ['parle', 'endurance', 'phrase']);
      const wr = B.prop('walkRunPost', 51.2, 52, [], { sw: 6, sh: 5 });
      slot(N.root, ['concept'], wr, ['marche-course', 'marche', 'alternées']);
      const cal = B.prop('calendarBoard', 38.4, 51.4, [], { sw: 64, sh: 8 });
      slot(N.root, ['concept'], cal, ['calendrier', 'semaine', 'sorties']);
      const bal = B.prop('scales', 55.6, 51.6, [0.3, 1.2, ['#7cc46a', '#e25a5a']], { sw: 30, sh: 8 });
      slot(N.root, ['concept'], bal, ['balance', 'plateaux', '80/20']);
      const stop = B.prop('plateSign', 61.6, 52.2, ['STOP', 'octagon', '#d8402e'], { sw: 6, sh: 5 });
      slot(N.root, ['concept'], stop, ['stop', 'douleur', 'pancarte']);
      B.decal(ART.footprints(7, 2), 27.6 * T, 49.6 * T, 0.9);
      slot(N.root, ['concept'], hidden(30.6, 51), ['empreintes', 'foulée', 'terre']);
      // club, buvette, vestiaires
      const club = B.building(18.4, 57, { w: 160, wallH: 64, roof: 'tile', roofRamp: 'roofR', wall: 'wood', sign: 'CLUB DES FOULÉES', signStyle: 'board', signColor: '#2f4f6f', door: 'double', windows: 2, flowerbox: 1, chimney: 1, seed: 71, extras: ['banner', 'plants'], bannerColor: '#e25a5a' });
      B.emitter({ kind: 'smoke', x: club.x + 40, y: club.y - 132, rate: 0.9 });
      slot(N.root, ['experience', 'ressource'], club, ['club', 'mercredi', 'social']);
      const fos = B.prop('fossilCase', 25.6, 59.6, [], { sw: 48, sh: 8 });
      slot(N.root, ['secret'], fos, ['fossiles', 'vitrine']);
      const bar = B.sprite(31.6, 59.8, ART.clubBar('#2f6f9a', 'BUVETTE'), { sw: 80, sh: 12 });
      B.light(bar.x, bar.y - 30, 90, '#ffcf7a', 0.7, { night: true });
      B.prop('picnic', 33.4, 62.6, [], { sw: 40, sh: 10 }); B.prop('picnic', 28.6, 63, [], { sw: 40, sh: 10 });
      B.prop('barrel', 36.4, 59.4, [], { sw: 14, sh: 6 }); B.prop('trash', 37.6, 60, [], { sw: 12, sh: 6 });
      const vest = B.building(59.4, 58.6, { w: 128, wallH: 56, roof: 'slate', wall: 'plaster', wallColor: '#d9c9a8', sign: 'VESTIAIRES', signStyle: 'wood', door: 'single', windows: 2, seed: 73, extras: ['pipes'] });
      B.house(66.6, 58.6, { seed: 21, w: 128, garden: false, b: { sign: 'KINÉ', signStyle: 'board', signColor: '#3fa7a0' } });
      B.house(74, 59, { seed: 22, w: 96 });
      B.house(80.4, 60.6, { seed: 23, w: 128 });
      B.decal(ART.vegPatch(128, 64, 5), 74 * T, 62.6 * T, 1);
      B.sprite(71.4, 62.8, ART.laundry(4), { sw: 4, sh: 4, shadow: false });
      B.house(9.6, 56.2, { seed: 24, w: 128, b: { sign: 'GÎTE', signStyle: 'wood' } });
      B.prop('mailbox', 6.2, 57.6, ['#ffd84f'], { sw: 6, sh: 4 });
      const k0 = kiosk(N.root, 40.6, 57.2, '#7cc46a');
      chalk(N.root, 54.8, 57.6, 4);
      board(N.root, 22.6, 51.6, 12, ['social', 'mercredi', 'run']);
      board(N.root, 67.6, 49.6, 13, ['5 km', 'chronométrés', 'samedi']);
      pupitre(N.root, 34.6, 52.2, 2, ['programme', 'débutant']);
      pupitre(N.root, 58.8, 55.8, 4, ['plan', 'semaines']);
      pupitre(N.root, 26, 54.6, 5, ['fédération', 'athlé']);
      chest(N.root, 15.8, 59.4, '#e6c06a');
      for (const [x, y] of [[41, 50], [53, 50], [38.6, 56], [55.4, 56]]) B.lampAt(x, y);
      B.string(26.4 * T, 57.6 * T - 60, 38 * T, 59 * T - 46, { sag: 12 });
      // vie du pré
      npcSlot(N.root, 44.6, 51.2, 'stand', { dir: 'down' });
      npcSlot(N.root, 52.8, 56.6, 'stand', { dir: 'left' });
      B.npc({ id: 'cr-b1', x: 31.2, y: 61.2, role: 'stand', dir: 'up', seed: 901, look: look(901, { top: '#ff9a4a', topStyle: 'jacket' }) });
      B.npc({ id: 'cr-s1', x: 33.4, y: 62.9, role: 'sit', seed: 902 }); B.npc({ id: 'cr-s2', x: 28.6, y: 63.3, role: 'sit', seed: 903 });
      B.npc({ id: 'cr-bv', x: 45.4, y: 55.8, role: 'stand', dir: 'down', seed: 904, look: look(904, { top: '#ff9a4a', topStyle: 'jacket', hat: 'cap' }), bubble: 'talk' });
      B.npc({ id: 'cr-w1', x: 40, y: 54, role: 'wander', area: [34, 49, 26, 8], seed: 905 });
      B.npc({ id: 'cr-w2', x: 60, y: 54, role: 'wander', area: [34, 49, 30, 8], seed: 906 });
      B.npc({ id: 'cr-w3', x: 40, y: 64, role: 'wander', area: [33, 61, 24, 4], seed: 907 });
      B.npc({ id: 'cr-r1', x: 47, y: 52, role: 'run', speed: 85, seed: 908, look: look(908, { top: '#e25a5a', bottom: 'shorts' }), route: [[47, 58], [47, 49], [30, 47.6], [10, 47.4], [30, 47.6], [47, 49]] });
      B.npc({ id: 'cr-r2', x: 60, y: 47.5, role: 'run', speed: 100, seed: 909, look: look(909, { top: '#4f7fe0', bottom: 'shorts', hat: 'cap' }), route: [[50, 47.6], [88, 47.4], [50, 47.6], [20, 47.4]] });
      B.npc({ id: 'cr-r3', x: 36, y: 55, role: 'run', speed: 70, seed: 910, look: look(910, { top: '#ff8fb0', hairC: '#c8c8c8' }), route: [[47, 55], [36, 55], [27.5, 57.2], [36, 55], [58, 55], [65, 57.2], [58, 55]] });
      B.animal({ kind: 'cat', x: 21.6, y: 57.8, col: '#e8a050' }); B.animal({ kind: 'cat', x: 76, y: 59.4, col: '#2c2c3a' });

      /* ============ LE SENTIER DES 30 MINUTES ============ */
      // bornes minute le long de la boucle (repère du quartier)
      const segs = []; let tot = 0;
      for (let k = 0; k + 1 < loop.length; k++) { const l = Math.hypot(loop[k + 1][0] - loop[k][0], loop[k + 1][1] - loop[k][1]); segs.push(l); tot += l; }
      const at = d => { let k = 0; while (k < segs.length - 1 && d > segs[k]) { d -= segs[k]; k++; } const [x0, y0] = loop[k], [x1, y1] = loop[k + 1]; const u = Math.min(1, d / segs[k]); const dx = (x1 - x0) / segs[k], dy = (y1 - y0) / segs[k]; return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, dx, dy]; };
      const stones = [];
      for (let n = 1; n <= 30; n++) {
        const [x, y, dx, dy] = at(tot * (n - 0.5) / 30);
        const sx = x - dy * 1.5, sy = y + dx * 1.5 + 0.3;
        if (B.get(Math.floor(sx), Math.floor(sy)) === M.WATER || B.get(Math.floor(sx), Math.floor(sy)) === M.GRAVEL) continue;
        stones[n] = B.prop('minuteStone', sx, sy, [n], { sw: 12, sh: 6 });
      }
      const b30 = B.prop('minuteStone', 80.2, 38.2, [30], { sw: 12, sh: 6 });
      B.prop('flag', 81.2, 38.4, ['#ffd84f', '30'], { sw: 4, sh: 4, fps: 3 });
      slot(N.min30, ['concept'], b30, ['borne minute n° 30', 'n° 30', 'plan vers 30']);
      // trois bornes alignées
      const tri = [21.4, 22.6, 23.8].map((x, i) => B.prop('minuteStone', x, 28.2, [[10, 20, 30][i]], { sw: 12, sh: 6 }));
      slot(N.min30, ['concept'], tri[1], ['trois bornes', 'alignées', 'tête']);
      // parc et fontaine
      const fnt = B.sprite(16, 18.8, ART.fountain(), { fps: 6, sw: 64, sh: 22 });
      slot(N.min30, ['concept'], fnt, ['fontaine', 'parc', 'après la séance']);
      for (const [x, y] of [[12.6, 16.4], [19.4, 16.4]]) B.lampAt(x, y);
      B.prop('bench', 13.4, 21.8, [], { sw: 32, sh: 6 }); B.prop('bench', 18.6, 21.8, [], { sw: 32, sh: 6 });
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.5; B.bush(16 + Math.cos(a) * 4.6, 18.8 + Math.sin(a) * 3.6, { r: 8, wide: 1.1, flowers: { p: 0.35, cols: [PX.hex(['#ff8fb0', '#ffd75e', '#fff6e8'][k % 3])] } }); }
      const bench30 = B.prop('bench', 8.8, 24.6, [], { sw: 32, sh: 6 });
      slot(N.min30, ['concept'], bench30, ['banc au bord', 'point de côté', 'banc']);
      const gate30 = B.sprite(19.6, 11.4, ART.pastureGate(), { sw: 4, sh: 4, shadow: false });
      slot(N.min30, ['concept'], gate30, ['barrière', 'échauffement', 'articulations']);
      const mill = B.sprite(64.4, 39.2, ART.windmill(), { fps: 3, sw: 40, sh: 12 });
      slot(N.min30, ['concept'], mill, ['moulin', 'souffle', 'vent']);
      const sofa = B.prop('oldSofa', 9.4, 33.2, ['#8a5a7a'], { sw: 56, sh: 10 });
      slot(N.min30, ['secret'], sofa, ['canapé', 'abandonné']);
      kiosk(N.min30, 24.8, 33, '#ffd84f');
      chalk(N.min30, 30, 37.6, 3);
      board(N.min30, 11.2, 38.8, 21, ['mercredi', 'social']);
      board(N.min30, 50, 38.6, 22, ['5 km', 'samedi']);
      pupitre(N.min30, 21.6, 22, 6, ['vidéo', 'débuter']);
      pupitre(N.min30, 4.4, 15, 7, ['30 minutes', 'sans s\'arrêter']);
      pupitre(N.min30, 38, 38.6, 8, ['plan', '6 semaines']);
      slot(N.min30, ['ressource', 'experience'], HIKE(17.4, 40.2, [['BOUCLE', '0H30'], ['MOULIN', '0H20'], ['CIRQUE', '0H18']]), ['boucle', 'temps']);
      chest(N.min30, 29.4, 24.6, '#7cc46a');
      // pâturage : vaches derrière la clôture
      B.sprite(84, 38.8, ART.fence(5, 'wood'), { sw: 160, sh: 6, sx: 80, shadow: false });
      for (const [x, y, c] of [[84, 33.6, '#f3ead6'], [87.6, 35, null], [82, 36.2, '#c9905a'], [88.4, 32.6, null]]) B.animal({ kind: 'cow', x, y, col: c || undefined });
      B.prop('logPile', 75.8, 33.6, [3], { sw: 40, sh: 8 });
      const barn = B.building(64.2, 33.6, { w: 128, wallH: 56, roofD: 36, roof: 'tile', roofRamp: 'roofR', wall: 'wood', sign: 'FERME', signStyle: 'wood', door: 'double', doorW: 26, windows: 1, seed: 77, chimney: 1 });
      B.emitter({ kind: 'smoke', x: barn.x + 30, y: barn.y - 118, rate: 0.7 });
      for (const [x, y] of [[57, 32.6], [59.4, 33], [61.4, 32.4]]) B.tree(x, y, { kind: 'leaf', r: 30, flowers: { p: 0.35, cols: [PX.hex('#e25a5a')] } });
      B.prop('barrel', 70.4, 33.8, [], { sw: 14, sh: 6 });
      npcSlot(N.min30, 18.4, 9.6, 'stand', { dir: 'down' });
      npcSlot(N.min30, 10.4, 25.4, 'stand', { dir: 'right' });
      B.npc({ id: 'm3-s1', x: 13.4, y: 22.1, role: 'sit', seed: 921 }); B.npc({ id: 'm3-s2', x: 18.6, y: 22.1, role: 'sit', seed: 922, bubble: 'talk' });
      B.npc({ id: 'm3-r1', x: 12, y: 36, role: 'run', speed: 72, seed: 923, look: look(923, { top: '#7cc46a', hat: 'cap' }), route: loop.slice() });
      B.npc({ id: 'm3-r2', x: 44, y: 35.2, role: 'run', speed: 88, seed: 924, look: look(924, { top: '#ffd84f', bottom: 'shorts' }), route: loop.slice(9).concat(loop.slice(0, 9)) });
      B.npc({ id: 'm3-r3', x: 22, y: 6.5, role: 'run', speed: 60, seed: 925, look: look(925, { top: '#a66bff', hairC: '#c8c8c8' }), route: loop.slice(6).concat(loop.slice(0, 6)) });
      B.npc({ id: 'm3-w1', x: 70, y: 37, role: 'wander', area: [56, 36, 20, 4], seed: 926 });
      B.npc({ id: 'm3-w2', x: 16, y: 14, role: 'wander', area: [8, 10, 18, 14], seed: 927, look: look(927, { hat: 'bucket' }) });
      B.npc({ id: 'm3-wu', x: 21, y: 12.6, role: 'stand', dir: 'left', seed: 928, look: look(928, { top: '#3fa7a0' }) });
      B.animal({ kind: 'pigeon', x: 16, y: 21, n: 4, spread: 40 });

      /* ============ LE CIRQUE DES ALLURES (2) ============ */
      const mf = ART.giantMetronome().frames;
      const metro = B.sprite(OX, OY + 2.4, { frames: mf, w: 84, h: 150, ax: 42, ay: 146 }, { sw: 56, sh: 14 });
      metro.frameFn = t => mf[Math.round((Math.sin(t * Math.PI * 90 / 60) + 1) * 4)];
      slot(N.allures, ['concept'], metro, ['métronome', 'cadence']);
      B.light(metro.x, metro.y - 60, 130, '#ffd9a0', 0.7, { night: true });
      const bav = B.prop('bench', 38.4, 20.6, [], { sw: 32, sh: 6 });
      slot(N.allures, ['concept'], bav, ['bavards', 'parole', 'banc']);
      B.prop('bench', 55.6, 20.6, [], { sw: 32, sh: 6 });
      const fl = [['#7cc46a', 'F'], ['#ffd84f', 'T'], ['#e8402e', 'S']].map(([c, t], i) => B.prop('flag', 58.4 + i * 1.1, 6.4, [c, t], { sw: 4, sh: 4, fps: 3 }));
      slot(N.allures, ['concept'], fl[1], ['trois fanions', 'fanions', 'couleur']);
      const heart = B.prop('woodHeart', 34.2, 9.2, [], { sw: 18, sh: 8 });
      slot(N.allures, ['concept'], heart, ['cœur', 'sculpté', '220']);
      const fk = B.prop('flag', 61.2, 13.6, ['#a66bff', 'FK'], { sw: 4, sh: 4, fps: 3 });
      slot(N.allures, ['concept'], fk, ['fartlek', 'drapeau', 'varier']);
      const watchT = B.prop('hangWatch', 33.4, 15.4, [], { sw: 12, sh: 6 });
      slot(N.allures, ['concept'], watchT, ['montre', 'arbre', 'sensations']);
      const poster = B.prop('easel', 61, 18.6, ['poster'], { sw: 20, sh: 6 });
      slot(N.allures, ['secret'], poster, ['programme olympique', 'jauni', '1984']);
      kiosk(N.allures, 36.4, 4.6, '#52f2ff');
      chalk(N.allures, 53.6, 4.6, 3);
      board(N.allures, 42.8, 4.4, 31, ['social', 'mercredi']);
      board(N.allures, 31.8, 21.4, 32, ['run club', 'carte']);
      pupitre(N.allures, 57.4, 21.6, 9, ['cadence', 'vidéo']);
      pupitre(N.allures, 48.6, 4.6, 10, ['augmenter', 'cadence']);
      pupitre(N.allures, 62.4, 9.6, 11, ['bases', 'entraînement']);
      chest(N.allures, 31.2, 12, '#52f2ff');
      for (const [x, y] of [[32, 7], [62, 7], [32, 19.6], [62.6, 19.6], [47, 22.4], [40, 4], [54, 4]]) B.lampAt(x, y);
      B.string(32 * T, 7 * T - 50, 62 * T, 7 * T - 50, { sag: 40, cols: ['#ffd84f', '#fff6e8'] });
      B.light(OX * T, OY * T, 260, '#fff2c8', 0.5, { night: true });
      // aire d'échauffement (est de la terrasse)
      const aid = B.sprite(70.6, 26.4, ART.aidTent('#3f7a55', 'EAU'), { sw: 100, sh: 12 });
      slot(N.allures, ['experience', 'ressource'], aid, ['club', 'run']);
      B.prop('cones', 84, 25.2, [4], { sw: 50, sh: 6 });
      B.prop('bench', 86.6, 27.6, [], { sw: 32, sh: 6 });
      B.building(82.2, 22.4, { w: 128, wallH: 52, roofD: 30, roof: 'tile', roofRamp: 'roofG', wall: 'wood', sign: 'ALLURES', signStyle: 'board', signColor: '#3f7a55', door: 'single', windows: 2, seed: 75 });
      HIKE(74.2, 22.6, [['PISTE DU CHRONO', '0H03'], ['CIRQUE', '0H05']]);
      for (const [x, y, c] of [[38, 25.4, '#ff8fb0'], [54, 25.2, '#ffd75e']]) B.decal(ART.flowerBed(c, 44), x * T - 44, y * T - 22, 1);
      B.prop('picnic', 58.6, 26.4, [], { sw: 40, sh: 10 }); B.prop('picnic', 34.2, 27, [], { sw: 40, sh: 10 });
      B.npc({ id: 'al-p1', x: 58.6, y: 26.7, role: 'sit', seed: 946 }); B.npc({ id: 'al-p2', x: 34.2, y: 27.3, role: 'sit', seed: 947, bubble: 'talk' });
      for (let k = 0; k < 4; k++) B.npc({ id: 'al-st' + k, x: 49 + (k % 2) * 1.4, y: 26 + Math.floor(k / 2) * 1.2, role: 'stand', dir: k % 2 ? 'left' : 'right', seed: 960 + k, look: look(960 + k, { bottom: 'shorts' }) });
      // coureurs sur l'ovale, à des allures différentes
      const ovalRoute = (lane) => { const ry = OH / 2 / T - 0.45 - lane * 0.5, half = (OW - OH) / 2 / T; const pts = []; for (let k = 0; k <= 8; k++) { const a = -Math.PI / 2 + k / 8 * Math.PI; pts.push([OX + half + Math.cos(a) * ry, OY + Math.sin(a) * ry]); } for (let k = 0; k <= 8; k++) { const a = Math.PI / 2 + k / 8 * Math.PI; pts.push([OX - half + Math.cos(a) * ry, OY + Math.sin(a) * ry]); } return pts; };
      [[0, 140, '#e8402e', 'shorts'], [1, 110, '#ffd84f', 'shorts'], [2, 80, '#7cc46a', 'pants'], [3, 60, '#ff8fb0', 'pants'], [1, 95, '#4f7fe0', 'shorts']].forEach(([lane, sp, c, bot], i) => {
        const rt = ovalRoute(lane); const off = i * 3; B.npc({ id: 'al-r' + i, x: rt[off][0], y: rt[off][1], role: 'run', speed: sp, seed: 930 + i, look: look(930 + i, { top: c, bottom: bot }), route: rt.slice(off).concat(rt.slice(0, off)) });
      });
      npcSlot(N.allures, 46, 19.4, 'stand', { dir: 'down' });
      npcSlot(N.allures, 40.4, 17.4, 'stand', { dir: 'right' });
      B.npc({ id: 'al-s1', x: 38.2, y: 20.9, role: 'sit', seed: 940, bubble: 'talk' }); B.npc({ id: 'al-s2', x: 39.2, y: 20.9, role: 'sit', seed: 941 });
      B.npc({ id: 'al-s3', x: 55.6, y: 20.9, role: 'sit', seed: 942 });
      B.npc({ id: 'al-v1', x: 72.6, y: 27.4, role: 'stand', dir: 'down', seed: 943, look: look(943, { top: '#ff9a4a', topStyle: 'jacket' }) });
      B.npc({ id: 'al-w1', x: 80, y: 25, role: 'wander', area: [66, 23, 22, 4], seed: 944 });
      B.npc({ id: 'al-c1', x: 52.2, y: 17.6, role: 'stand', dir: 'left', seed: 945, look: look(945, { top: '#2c2c3a', topStyle: 'jacket', hat: 'cap' }), bubble: 'talk' });
      B.gates.push({ req: N.min30, opens: N.allures, x: 45.5, y: e2[45] + 2.7, kind: 'h', len: 96, label: 'Le Cirque des Allures' });

      /* ============ LA PISTE DU CHRONO (4) ============ */
      const ctF = ART.chronoTower('CHRONO');
      const ctower = B.sprite(87.6, 7.6, { frames: ctF.map(o => o.cv), glows: ctF.map(o => o.glow), w: 112, h: 150, ax: 56, ay: 147 }, { fps: 2, sw: 96, sh: 8, solid: false });
      B.solid(ctower.x - 42, ctower.y - 6, 10, 8); B.solid(ctower.x + 34, ctower.y - 6, 10, 8);
      B.light(ctower.x, ctower.y - 90, 140, '#ff6a5a', 0.5, { night: true });
      slot(N.fract, ['concept', 'experience'], ctower, ['grand chronomètre', 'chrono', 'récupérer']);
      const trib = B.sprite(74.6, 7.6, ART.tribune(192), { sw: 192, sh: 14 });
      slot(N.fract, ['experience', 'ressource'], trib, ['club', 'séances', 'mercredi']);
      B.prop('startBlocks', 66.4, 9.6, [], { solid: false, shadow: false }); B.prop('startBlocks', 66.4, 10.9, [], { solid: false, shadow: false }); B.prop('startBlocks', 66.4, 12.2, [], { solid: false, shadow: false });
      const cones = B.prop('cones', 70.2, 15.2, [3], { sw: 40, sh: 6 });
      slot(N.fract, ['concept'], cones, ['plot', 'vma', 'piste']);
      const chalkC = B.prop('chalkboard', 82.4, 15.6, [4], { sw: 50, sh: 8 });
      slot(N.fract, ['concept'], chalkC, ['tableau noir', 'séances', 'construire']);
      const hg = B.sprite(86.8, 15.4, ART.hourglass('ok', 1), { fps: 2, sw: 26, sh: 8 });
      slot(N.fract, ['concept'], hg, ['sablier', '30 secondes', '30/30']);
      const seuil = B.prop('plateSign', 89.4, 17.4, ['SEUIL', 'rect', '#2f6f9a'], { sw: 6, sh: 5 });
      slot(N.fract, ['concept'], seuil, ['seuil', 'panneau']);
      const talus = B.prop('mound', 68.4, 18.2, [128, 3], { sw: 110, sh: 12 });
      slot(N.fract, ['concept'], talus, ['talus', 'côtes', 'pentu']);
      const horl = B.prop('clockPost', 74.6, 15.4, [], { sw: 6, sh: 5 });
      slot(N.fract, ['concept'], horl, ['horloge', 'deux aiguilles', '48 heures']);
      const swp = B.prop('stopwatchPost', 78.8, 4.4, [], { sw: 8, sh: 5 });
      slot(N.fract, ['concept'], swp, ['chronomètre suspendu', 'suspendu', 'récupérer']);
      const photo = B.prop('easel', 65.6, 4.4, ['photo'], { sw: 20, sh: 6 });
      slot(N.fract, ['secret'], photo, ['photo', 'locomotive']);
      kiosk(N.fract, 84.4, 4.6, '#ff8f3a');
      chalk(N.fract, 71, 4.4, 4);
      board(N.fract, 81.2, 18.4, 41, ['club', 'séances']);
      board(N.fract, 88.4, 15.2, 42, ['montmartre', 'mercredi']);
      pupitre(N.fract, 66.2, 15.6, 12, ['fractionné', 'utile']);
      pupitre(N.fract, 79, 15.8, 13, ['séances types', 'allures']);
      pupitre(N.fract, 72.4, 18.2, 14, ['fractionné en trail']);
      pupitre(N.fract, 85, 18.4, 15, ['vma']);
      chest(N.fract, 90, 4.2, '#e25a5a');
      chest(N.fract, 67.6, 5, '#ffd84f');
      for (const [x, y] of [[65, 7], [90.4, 7], [65, 14], [90.4, 14.4]]) B.lampAt(x, y);
      B.string(65 * T, 7 * T - 48, 90.4 * T, 7 * T - 48, { bibs: true, sag: 18, cols: ['#f3ead6', '#ffd84f', '#e25a5a'] });
      // séance de fractionné sur la ligne droite
      [[9.2, 170, '#e8402e'], [10.4, 150, '#ffd84f'], [11.6, 130, '#52f2ff']].forEach(([y, sp, c], i) => B.npc({ id: 'fr-r' + i, x: 70 + i * 5, y, role: 'run', speed: sp, seed: 950 + i, look: look(950 + i, { top: c, bottom: 'shorts' }), route: [[67, y], [89, y], [88, y + 0.1], [67, y + 0.1]] }));
      B.npc({ id: 'fr-ramp', x: 66, y: 17, role: 'run', speed: 55, seed: 954, look: look(954, { top: '#a66bff', bottom: 'pants' }), route: [[64.8, 17.8], [68.4, 16.6], [72, 17.8], [68.4, 16.6]] });
      npcSlot(N.fract, 76.6, 13.8, 'stand', { dir: 'up' });
      npcSlot(N.fract, 71, 16.6, 'stand', { dir: 'up' });
      npcSlot(N.fract, 83.6, 13.8, 'stand', { dir: 'left' });
      B.npc({ id: 'fr-t1', x: 72.4, y: 6.8, role: 'sit', seed: 956 }); B.npc({ id: 'fr-t2', x: 76.6, y: 6.4, role: 'sit', seed: 957 }); B.npc({ id: 'fr-t3', x: 74, y: 7, role: 'sit', seed: 958, bubble: 'heart' });
      B.gates.push({ req: N.allures, opens: N.fract, x: 77.5, y: e4[77] + 2.7, kind: 'h', len: 96, label: 'La Piste du Chrono' });

      /* ================= SORTIES, QUARTIERS, ARRIVÉE ================= */
      B.path([[86, 47.4], [92, 47.4]], 2.4, M.GRAVEL); B.path([[0, 47.4], [6, 47.4]], 2.4, M.GRAVEL);
      HIKE(88.6, 49.6, [['MILLE SENTIERS', '1H10']]);
      HIKE(3.4, 49.6, [['HAMEAU', '0H45']]);
      R.exits.push({ x: 90, y: 46, w: 2, h: 3, to: 'trail-terrain', label: 'Massif des Mille Sentiers' });
      R.exits.push({ x: 0, y: 46, w: 2, h: 3, to: 'trail-communaute', label: 'Le Hameau des Coureurs' });
      R.exits.push({ x: 44, y: 68, w: 6, h: 2, to: 'planete', label: 'Reprendre la navette' });
      B.zone({ x: 0, y: 46, w: 92, h: 24, name: 'Le Pré du Départ', node: N.root });
      B.zone({ x: 0, y: 0, w: 30, h: 46, name: 'Le Sentier des 30 Minutes', node: N.min30 });
      B.zone({ x: 30, y: 30, w: 62, h: 16, name: 'Le Sentier des 30 Minutes', node: N.min30 });
      B.zone({ x: 30, y: 0, w: 34, h: 30, name: 'Le Cirque des Allures', node: N.allures });
      B.zone({ x: 64, y: 20, w: 28, h: 10, name: 'Le Cirque des Allures', node: N.allures });
      B.zone({ x: 64, y: 0, w: 28, h: 20, name: 'La Piste du Chrono', node: N.fract });
      R.spawn = { x: 47 * T, y: 62.6 * T };

      /* ================= VÉGÉTATION ================= */
      // aucun arbre ne pousse juste devant un objet à découvrir
      const _tree = B.tree, _pine = B.pine;
      const hides = (tx, ty) => S.some(s => Math.abs(tx * T - s.ent.x) < 40 && ty * T - s.ent.y > 0 && ty * T - s.ent.y < 84);
      B.tree = (x, y, o) => hides(x, y) ? null : _tree(x, y, o);
      B.pine = (x, y, o) => hides(x, y) ? null : _pine(x, y, o);
      // pied et haut des terrasses
      for (let x = 30; x < W - 1; x++) {
        if ((x >= 43 && x <= 48) || (x >= 75 && x <= 80)) continue;
        if (rng() < 0.3) B.bush(x + rng() * 0.6, e2[x] + 2.5, { r: rng.int(8, 11), wide: 1.2 });
        else if (rng() < 0.25) B.sprite(x + rng() * 0.6, e2[x] + 2.4, ART.rock(rng.int(1, 30), rng.int(5, 9)), { sw: 12, sh: 5, shadow: false });
        if (x >= 64 && rng() < 0.3) B.bush(x + 0.5, e4[x] + 2.5, { r: rng.int(8, 10), wide: 1.2, kind: 'leafB' });
      }
      for (let y = 2; y < 29; y += 1.6) B.bush(29.2, y + rng() * 0.5, { r: rng.int(9, 12), wide: 1.1, kind: rng() < 0.3 ? 'leafB' : 'leaf' });
      for (let y = 3; y < 19; y += 1.8) B.bush(63.4, y + rng() * 0.5, { r: rng.int(8, 10), wide: 1.1, kind: 'leafB' });
      B.forestFill(0.66, ['leaf', 'leaf', 'leafB'], 0.25);
      const keep = [[30, 3, 34, 20], [64, 3, 28, 16], [28, 48, 40, 19], [12, 14, 9, 9], [64, 21, 28, 8], [30, 31, 60, 10]];
      // haie basse au sud du parking
      for (let x = 28.5; x < 66; x += 1.4) { if (x > 44 && x < 50) continue; B.bush(x, 67.4 + rng() * 0.4, { r: rng.int(9, 11), wide: 1.2, kind: rng() < 0.3 ? 'leafB' : 'leaf' }); }
      B.scatter(2, 2, 88, 66, 150, 2.8, (x, y) => {
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3]) && rng() < 0.85) return;
        if (Math.abs(y - 44.2) < 3) return;
        const r = rng();
        if (r < 0.5) B.tree(x, y, { kind: rng() < 0.12 ? 'leafP' : rng() < 0.25 ? 'leafB' : 'leaf', r: rng.int(30, 48), flowers: rng() < 0.15 ? { p: 0.3, cols: [PX.hex('#fff6e8')] } : null });
        else if (r < 0.62) B.pine(x, y, { h: rng.int(70, 100) });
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
