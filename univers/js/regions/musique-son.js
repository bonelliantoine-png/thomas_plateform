/* Région « Rivage des Ondes » : branche Son de la planète Musique.
   Littoral scientifique en terrasses : la mer et le port au sud, puis trois gradins de falaises.
   Arbre → géographie (plus le sujet est profond, plus on monte) :
     niveau 0 (rivage) : Son (Port des Ingrédients, arrivée) → Ondes et harmoniques (Plage des Ondes)
                         → Field recording (Sentier des Enregistreurs, côte est, jusqu'au cap)
     niveau 2 (premier gradin) : Lutherie DIY (ouest, ouverte par les Machines du Faubourg),
                         Synthèse soustractive, Sound design, Sampling (au-dessus de la plage)
     niveau 4 : Synthèse FM (au-dessus du Sculpteur), Programmation sonore (au-dessus de la Fabrique),
                         Synthèse granulaire (dunes du nord-est, au-dessus du Marché)
     niveau 6 (crête) : Synthèse modulaire, Composition générative, Performance audiovisuelle */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = {
    root: 'musique-son', bases: 'musique-son-bases', sous: 'musique-synthese-sous', sd: 'musique-sound-design', samp: 'musique-sampling',
    field: 'musique-field-recording', fm: 'musique-synthese-fm', gran: 'musique-synthese-granulaire', prog: 'musique-prog-sonore',
    mod: 'musique-modulaire', diy: 'musique-lutherie-diy', gen: 'musique-generative', av: 'musique-perf-av'
  };
  const W = 104, H = 78;

  REG['musique-son'] = {
    id: 'musique-son', planet: 'musique', branch: 'son', name: 'Rivage des Ondes', nodes: N,
    games: {
      'musique-son': 'waveform', 'musique-son-bases': 'waveform', 'musique-synthese-sous': 'filter-sweep', 'musique-sound-design': 'filter-sweep',
      'musique-sampling': 'step-sequencer', 'musique-field-recording': 'genre-match', 'musique-synthese-fm': 'waveform', 'musique-synthese-granulaire': 'tap-tempo',
      'musique-prog-sonore': 'step-sequencer', 'musique-modulaire': 'filter-sweep', 'musique-lutherie-diy': 'waveform', 'musique-generative': 'step-sequencer', 'musique-perf-av': 'tap-tempo'
    },
    build() {
      const B = WORLD.builder({ id: 'musique-son', planet: 'musique', branch: 'son', name: 'Rivage des Ondes', W, H, seed: 9091 });
      const R = B.R, rng = B.rng, T = TER.T;
      const DIS = (window.UCONTENT && UCONTENT.musique && UCONTENT.musique.regions.son.districts) || {};
      const dname = (id, d) => (DIS[id] && DIS[id].name) || d;
      const S = B.slots = [];
      const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const npcSlots = B.npcSlots = [];
      const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const con = (node, ent, ...tags) => slot(node, ['concept'], ent, tags);
      const sec = (node, ent, ...tags) => slot(node, ['secret'], ent, tags);
      const obj = (node, ent, ...tags) => slot(node, ['objet'], ent, tags);
      const exp = (node, ent, ...tags) => slot(node, ['experience', 'ressource'], ent, tags);
      const res = (node, ent, ...tags) => slot(node, ['ressource', 'experience'], ent, tags);
      const P = (name, x, y, args = [], sw = 20, sh = 6, o = {}) => B.prop(name, x, y, args, Object.assign({ sw, sh }, o));
      const SP = (x, y, spr, sw, sh, o = {}) => B.sprite(x, y, spr, Object.assign({ sw, sh }, o));
      const FLAT = (x, y, spr, o = {}) => B.sprite(x, y, spr, Object.assign({ solid: false, shadow: false, ent: { z: -3000 } }, o));
      const arcade = (node, x, y, col, kind = 'jeu') => { const a = P('arcade', x, y, [col], 22, 8); B.light(a.x, a.y - 30, 44, col, 0.5, { night: true }); slot(node, [kind], a, ['jeu']); return a; };
      const defi = (node, x, y, n = 3) => slot(node, ['defi'], P('chalkboard', x, y, [n], 50, 8), ['tableau', 'quiz']);
      const wall = (x0, y0, x1, y1) => B.solid(Math.min(x0, x1) * T, Math.min(y0, y1) * T, Math.max(8, Math.abs(x1 - x0) * T), Math.max(8, Math.abs(y1 - y0) * T));
      const glowAt = (e, col, r = 80, i = 0.55) => B.light(e.x, e.y - 30, r, col, i, { night: true, flicker: 0.04 });

      /* ================= SOLS ET RELIEF ================= */
      B.fill(M.GRASS);
      // bordure de forêt (nord, ouest, est au-dessus de la mer)
      for (let y = 0; y < 62; y++) for (let x = 0; x < W; x++) {
        const n = PX.fbm(x / 7, y / 7, 31, 2);
        const edge = Math.min(x, y, W - 1 - x);
        if (edge < 2 + n * 3) B.set(x, y, M.FOREST);
      }
      // terrasses : 6 (crête), 4, 2, 0 (rivage)
      const e2 = [];
      for (let x = 0; x < W; x++) {
        let e = 49 + Math.round(PX.fbm(x / 6, 7, 5, 2) * 1.6 - 0.5);
        if ((x >= 8 && x <= 13) || (x >= 27 && x <= 33) || (x >= 47 && x <= 53) || (x >= 66 && x <= 72) || (x >= 75 && x <= 82) || (x >= 90 && x <= 96)) e = 49;
        e2.push(e); B.heightRect(x, 0, 1, e, 2);
      }
      B.heightRect(0, 0, W, 25, 4);
      B.heightRect(0, 0, 64, 13, 6);
      B.heightRect(76, 49, 5, 14, 2); // éperon rocheux entre la plage et la côte est
      // mer
      for (let x = 0; x < W; x++) { const s = 70 + Math.round(PX.fbm(x / 9, 2, 44, 2) * 2 - 1); B.rect(x, s, 1, H - s, M.WATER); }
      // plage et dunes
      B.rect(24, 60, 57, 10, M.SAND);
      for (let x = 24; x < 81; x++) { const t = 58 + Math.round(PX.fbm(x / 5, 9, 12, 2) * 3); B.rect(x, t, 1, 62 - t, M.SAND); }
      B.blob(38, 55, 5, 2.4, M.MEADOW, 0.3, [M.GRASS]); B.blob(62, 54, 6, 2.6, M.MEADOW, 0.3, [M.GRASS]);
      B.path([[24, 56.5], [76, 56.5]], 2, M.WOOD); // promenade en planches
      // côte est : rochers, sable, sentier
      B.rect(81, 51, 23, 19, M.SAND);
      B.blob(90, 56, 8, 4, M.GRASS, 0.3); B.blob(99, 60, 4, 3, M.MOSS, 0.3);
      B.path([[76, 67], [84, 65], [90, 60], [93, 52], [93, 49]], 2.2, M.DIRT);
      // port
      B.rect(0, 52, 26, 3, M.COBBLE); // route côtière → Faubourg
      B.rect(1, 56, 25, 12, M.PLAZA);
      B.rect(7, 66, 13, 4, M.WATER); // bassin
      B.rect(0, 66, 7, 10, M.PLAZA); // jetée du phare
      B.rect(20, 64, 4, 14, M.WOOD); // ponton du bac
      B.rect(9, 51, 3, 5, M.COBBLE);
      // premier gradin (niveau 2)
      B.rect(27, 27, 6, 22, M.COBBLE); B.rect(22, 34, 16, 13, M.PLAZA);           // atelier du sculpteur
      B.rect(48, 27, 4, 22, M.COBBLE); B.rect(41, 41, 18, 7, M.PLAZA); B.rect(41, 28, 7, 5, M.GRAVEL); // fabrique de timbres
      B.rect(61, 34, 18, 14, M.COBBLE); B.rect(68, 27, 4, 7, M.COBBLE);             // marché aux samples
      B.rect(2, 30, 16, 17, M.GRAVEL); B.rect(9, 46, 3, 3, M.GRAVEL);              // atelier du fer à souder
      B.blob(92, 36, 9, 6, M.MEADOW, 0.3); B.path([[93, 48], [92, 40]], 2, M.DIRT); // cap des enregistreurs
      // séparations de quartiers sur le gradin (bois)
      for (const x of [19, 39, 59, 79]) B.rect(x, 27, 2, 22, M.FOREST);
      B.rect(79, 49, 2, 14, M.FOREST);
      // niveau 4
      B.path([[30, 24], [30, 19], [20, 16]], 2.6, M.GRAVEL); B.disc(9, 21.4, 5, M.GRAVEL);    // observatoire FM
      B.rect(38, 15, 25, 10, M.PLAZA);                                              // labo du code
      B.rect(64, 0, 40, 25, M.SAND);                                                // dunes granulaires
      B.blob(70, 6, 4, 3, M.MEADOW, 0.4); B.blob(101, 4, 3, 4, M.MEADOW, 0.4); B.blob(96, 21, 4, 2.4, M.MEADOW, 0.4); B.blob(67, 21, 3, 2.2, M.GRASS, 0.4);
      B.heightRect(78, 0, 13, 9, 6); B.stairs(83, 9, 3, 2);
      B.rect(37, 13, 1, 12, M.FOREST); B.rect(63, 0, 1, 25, M.FOREST);
      // niveau 6
      B.rect(33, 0, 1, 13, M.FOREST); B.rect(48, 0, 1, 13, M.FOREST);
      B.rect(35, 3, 12, 10, M.GRAVEL);                                              // jardin génératif
      B.rect(50, 3, 13, 10, M.DANCE);                                               // dôme
      B.rect(3, 9, 28, 3, M.MOSS);
      // escaliers
      B.stairs(9, 49, 3, 2); B.stairs(29, 49, 3, 2); B.stairs(49, 49, 3, 2); B.stairs(69, 49, 3, 2); B.stairs(92, 49, 3, 2);
      B.stairs(29, 25, 3, 2); B.stairs(49, 25, 3, 2); B.stairs(70, 25, 3, 2);
      B.stairs(19, 13, 3, 2); B.stairs(39, 13, 3, 2); B.stairs(55, 13, 3, 2);

      /* ================= PORT DES INGRÉDIENTS (racine) ================= */
      const lh = SP(3.6, 74.6, ART.snForkLighthouse(), 60, 20, { fps: 3 });
      con(N.root, lh, 'phare', 'diapason');
      for (const dx of [-0.6, 0.6]) B.light(lh.x + dx * T, lh.y - 150, 70, '#fff2b0', 1.2, { night: true, flicker: 0.05 });
      B.light(lh.x, lh.y - 150, 90, '#fff2b0', 1.2, { night: true, move: t => ({ x: lh.x + Math.cos(t * 0.8) * 220, y: lh.y - 120 + Math.sin(t * 0.8) * 70 }) });
      R.music = { x: 14 * T, y: 60 * T, r: 420 };
      const capi = B.building(2, 58.8, { w: 160, wallH: 76, roof: 'slate', roofRamp: 'roofB', wall: 'plaster', wallColor: '#e0d8c8', sign: 'CAPITAINERIE', signStyle: 'board', signColor: '#2f4f6f', door: 'double', windows: 2, extras: ['banner', 'ac'], seed: 301, antenna: 1 });
      exp(N.root, capi, 'acousmonium', 'spatialisé');
      const halle = B.building(12.6, 58.8, { w: 192, wallH: 64, roof: 'tile', roofRamp: 'roofR', wall: 'wood', sign: 'HALLE AUX SONS', signStyle: 'wood', shop: true, door: 'glass', awning: '#3f7a9a', awningW: 70, windows: 2, extras: ['lights', 'plants'], seed: 303, chimney: 1 });
      res(N.root, halle, 'synthétiseur', 'cours');
      glowAt(capi, '#ffcf8a'); glowAt(halle, '#ffcf8a');
      con(N.root, SP(9.9, 60.2, ART.snHarborScreen(), 40, 8, { fps: 3 }), 'capitainerie', 'spectre');
      con(N.root, SP(15.4, 62.6, ART.snWaves('amp'), 56, 10, { fps: 3 }), 'vague haute', 'amplitude');
      con(N.root, SP(5.6, 63, ART.snInstrStall(), 60, 12), 'étal', 'instruments');
      con(N.root, SP(19.6, 60.4, ART.snCandle(), 10, 5, { fps: 4 }), 'bougie');
      con(N.root, SP(22.4, 76.4, ART.snBellBuoy('#e25a5a'), 24, 8, { fps: 2 }), 'bouée à cloche', 'cloche');
      con(N.root, P('jukebox', 24.4, 63.4, [], 26, 8), 'fréquence', 'hertz');
      sec(N.root, SP(24, 57.8, ART.snPorchBox(), 34, 8), 'porche', 'boîtier');
      obj(N.root, SP(2.4, 66.4, ART.snBellBuoy('#ffd84f'), 24, 8, { fps: 2 }), 'bouée sonore', 'bouée');
      arcade(N.root, 24.4, 60.2, '#52f2ff');
      defi(N.root, 12.6, 65.4, 4);
      exp(N.root, P('noticeBoard', 17.2, 65.2, [3], 40, 8), 'acousmonium');
      res(N.root, P('sandwichBoard', 8.2, 65.4, ['SYNTH'], 16, 6), 'learning', 'synths');
      res(N.root, P('morris', 1.6, 61, [4], 24, 10), 'apprendre', 'cours');
      B.rect(2, 51, 8, 1, M.GRASS);
      const postP = P('signpost', 5, 51.7, [['FAUBOURG DES STUDIOS', 'PLAGE DES ONDES']], 6, 5);
      res(N.root, postP, 'leçons');
      const postF = P('signpost', 24.6, 66.4, [['BAC : PLATEAU DES PLATINES']], 6, 5);
      // barques au mouillage
      for (const [x, y, c, m] of [[10.6, 69, '#e8e2d6', true], [16.4, 71.6, '#3f7a9a', false], [11.4, 74.4, '#c0403a', false]]) { const bt = SP(x, y, ART.snBoat(c, m), 1, 1, { solid: false, shadow: false, fps: 2 }); bt.onWater = true; }
      for (let y = 64.6; y < 77; y += 1.6) { P('bollard', 20.25, y, [], 6, 4, { shadow: false }); P('bollard', 23.75, y, [], 6, 4, { shadow: false }); }
      for (const [x, y] of [[1.6, 57.6], [8.2, 57.6], [19, 57.6], [25.2, 57.6], [6.6, 65.6], [19.4, 65.6], [6.4, 72], [21.4, 70.4]]) B.lampAt(x, y);
      B.string(1.6 * T, 57.6 * T - 50, 8.2 * T, 57.6 * T - 50, { sag: 10 });
      B.string(19 * T, 57.6 * T - 50, 25.2 * T, 57.6 * T - 50, { sag: 10 });
      P('barrel', 3.4, 65.2, [], 14, 6); P('barrel', 4.4, 65.6, [], 14, 6); P('crate', 22.6, 62.4, [12], 22, 6); P('crate', 23.4, 61.6, [14], 22, 6); P('flightCase', 8.6, 61.6, [5], 26, 8);
      P('bench', 13, 61.4, [], 32, 6); P('cableReel', 2.6, 69, [], 14, 6);
      npcSlot(N.root, 14.6, 60.4, 'stand', { dir: 'down' });
      npcSlot(N.root, 6, 64.2, 'browse', { dir: 'up' });
      npcSlot(N.root, 18, 63.6, 'wander', { area: [2, 60, 22, 6] });
      B.npc({ id: 'pf1', x: 21.6, y: 72, role: 'stand', dir: 'down', seed: 801 });
      B.npc({ id: 'pf2', x: 22.4, y: 68.6, role: 'wander', area: [20, 64, 3, 10], seed: 802 });
      B.npc({ id: 'pq', x: 10, y: 63, role: 'wander', area: [2, 59, 22, 7], seed: 803 });
      B.npc({ id: 'ps', x: 13, y: 61.6, role: 'sit', seed: 804 });
      B.npc({ id: 'pr', x: 12, y: 53.6, role: 'wander', area: [0, 52, 26, 2], seed: 805 });
      B.animal({ kind: 'duck', x: 13, y: 68, n: 3, spread: 40 });
      B.animal({ kind: 'cat', x: 4, y: 65.8, col: '#e8a050' });
      B.animal({ kind: 'pigeon', x: 14, y: 57.4, n: 5, spread: 60 });

      /* ================= PLAGE DES ONDES ================= */
      const osc = SP(50, 61.4, ART.snOscilloscope(), 100, 18, { fps: 2 });
      con(N.bases, osc, 'écran vert', 'oscilloscope');
      B.light(osc.x, osc.y - 50, 130, '#78ff8a', 0.7, { night: true, flicker: 0.05 });
      con(N.bases, SP(36.4, 65.6, ART.snWaves('sine'), 56, 10, { fps: 3 }), 'vague parfaite', 'sinusoïdale');
      con(N.bases, SP(42.6, 66.4, ART.snSandcastle(), 44, 8), 'créneau', 'château');
      con(N.bases, SP(57, 66.6, ART.snSaw(), 36, 6), 'scie');
      con(N.bases, P('tent', 62.6, 63.4, ['#ff8f3a'], 56, 14), 'tente');
      con(N.bases, SP(47, 68, ART.snShells(), 40, 5), 'coquillages');
      con(N.bases, SP(70.4, 63.4, ART.snLifeguard(), 40, 12), 'échelle de corde', 'échelle');
      sec(N.bases, P('chalkboard', 31.6, 60, [6], 50, 8), 'calculs', 'tableau noir');
      obj(N.bases, SP(54, 64.2, ART.snRetroScope(), 30, 6, { fps: 2 }), 'oscilloscope rétro');
      arcade(N.bases, 33.4, 58.4, '#78ff8a');
      defi(N.bases, 66.2, 58.6, 5);
      res(N.bases, P('noticeBoard', 44.4, 58.4, [11], 40, 8), 'formes', 'ondes');
      res(N.bases, P('sandwichBoard', 58.4, 58.8, ['ONDES'], 16, 6), 'signaux', 'synthèse');
      res(N.bases, P('morris', 26.6, 59.2, [6], 24, 10), 'carrée', 'triangle');
      exp(N.bases, P('busStop', 40, 54.6, [], 66, 8), 'plage');
      // vie de plage : parasols, serviettes, baigneurs
      for (const [x, y, c] of [[29, 64.4, '#e25a5a'], [39.6, 62.4, '#3fa7a0'], [60.4, 67.4, '#ffd84f'], [66.4, 65.6, '#7a5ad8'], [33.4, 67.6, '#ff8fb0']]) { P('cafeTable', x, y, [c], 20, 6); const tw = PX.buf(26, 14); const K = PX.rampFrom(c, 5); for (let j = 0; j < 14; j++) for (let i = 0; i < 26; i++) tw.set(i, j, ((i >> 2) & 1) ? K[3] : PX.hex('#f3ead6')); B.decal(tw.canvas(), x * T + 10, y * T - 4, 0.9); B.npc({ id: 'bt' + x, x: x + 0.9, y: y + 0.1, role: 'sit', seed: Math.round(x * 7) }); }
      for (let k = 0; k < 4; k++) B.npc({ id: 'bw' + k, x: 30 + k * 11, y: 62, role: 'wander', area: [26, 59, 48, 9], seed: 820 + k, bubble: k === 1 ? 'talk' : null });
      B.npc({ id: 'bsurf', x: 52, y: 69, role: 'stand', dir: 'down', seed: 826 });
      npcSlot(N.bases, 51.6, 63.8, 'stand', { dir: 'up' });
      npcSlot(N.bases, 37.6, 64.2, 'stand', { dir: 'down' });
      npcSlot(N.bases, 69, 65, 'wander', { area: [62, 60, 12, 7] });
      for (const [x, y] of [[26, 55.6], [35, 55.6], [44.6, 55.6], [55.4, 55.6], [65, 55.6], [74.6, 55.6]]) B.lampAt(x, y);
      B.string(26 * T, 55.6 * T - 50, 74.6 * T, 55.6 * T - 50, { sag: 40, cols: ['#52f2ff', '#78ff8a', '#ffd84f'] });
      B.animal({ kind: 'pigeon', x: 46, y: 64, n: 6, spread: 80 });
      B.animal({ kind: 'pigeon', x: 64, y: 61, n: 4, spread: 50 });
      // feu de camp sur la plage
      const fire = B.sprite(45.4, 63.4, { frames: ART.campfire().map(o => o.cv), glows: ART.campfire().map(o => o.glow), w: 24, h: 26, ax: 12, ay: 24 }, { fps: 8, sw: 18, sh: 8 });
      B.light(fire.x, fire.y - 10, 110, '#ff9a4a', 0.85, { flicker: 0.12 }); B.emitter({ kind: 'fire', x: fire.x, y: fire.y - 12, rate: 3 });
      B.npc({ id: 'bf1', x: 44.2, y: 63.6, role: 'sit', seed: 830 }); B.npc({ id: 'bf2', x: 46.6, y: 63.8, role: 'sit', seed: 831 });

      /* ================= ATELIER DU FER À SOUDER (ouest, gradin 2) ================= */
      const iron = SP(9.6, 37, ART.snSolderIron(), 110, 16, { fps: 3 });
      B.emitter({ kind: 'smoke', x: iron.x - 64, y: iron.y - 22, rate: 1.4 });
      B.light(iron.x - 64, iron.y - 18, 60, '#ff8a3a', 0.9, { flicker: 0.2 });
      const fab = B.building(3, 33.4, { w: 224, wallH: 64, roof: 'metal', wall: 'brick', sign: 'FAB LAB', signStyle: 'neon', signColor: '#52f2ff', door: 'glass', windows: 3, extras: ['vents', 'ac', 'posters'], seed: 311 });
      exp(N.diy, fab, 'fab lab', 'électronique');
      glowAt(fab, '#52f2ff');
      con(N.diy, SP(4.4, 40.8, ART.snSpool(), 24, 6), 'bobine', 'étain');
      con(N.diy, SP(16.4, 35.6, ART.snSafetySign(), 12, 5), 'sécurité');
      con(N.diy, SP(15.4, 41, ART.snArduino(), 40, 8, { fps: 2 }), 'broches', 'carte bleue');
      con(N.diy, SP(3.6, 44.4, ART.snKitBox(), 38, 8), 'kit');
      con(N.diy, SP(8.4, 44.6, ART.snToy('open'), 36, 8, { fps: 2 }), 'éventré', 'jouet');
      con(N.diy, SP(17.2, 44.6, ART.snDrawers('labels'), 28, 8), 'tiroirs étiquetés', 'tiroirs');
      con(N.diy, SP(12.6, 45.6, ART.snMultimeter(), 22, 6, { fps: 2 }), 'multimètre');
      sec(N.diy, SP(2.4, 37.6, ART.snDrawers('open'), 28, 8), 'entrouvert', 'tiroir');
      obj(N.diy, SP(13.4, 31.2, ART.snWorkbench(), 64, 10, { fps: 2 }), 'établi');
      obj(N.diy, SP(6.4, 47.2, ART.snToy('bent'), 36, 8, { fps: 2 }), 'tordu', 'jouet');
      arcade(N.diy, 17.6, 38.6, '#ffd84f');
      defi(N.diy, 6.4, 41.2, 3);
      res(N.diy, P('noticeBoard', 14.4, 48.6, [13], 40, 8), 'arduino', 'auduino');
      res(N.diy, P('sandwichBoard', 7, 48.8, ['DIY'], 16, 6), 'carrefour', 'cité');
      exp(N.diy, P('phoneBooth', 2.6, 48.4, [], 22, 8), 'fab lab');
      for (const [x, y] of [[2, 30], [18, 30], [2, 46], [18, 46]]) B.lampAt(x, y);
      B.gates.push({ req: 'musique-machines', opens: N.diy, x: 10.5, y: 51.2, kind: 'h', len: 96, label: dname(N.diy, 'Atelier du Fer à Souder') });
      npcSlot(N.diy, 11, 42.6, 'stand', { dir: 'up' });
      npcSlot(N.diy, 13.6, 33, 'stand', { dir: 'up' });
      B.npc({ id: 'dw', x: 9, y: 40, role: 'wander', area: [3, 39, 14, 6], seed: 840 });

      /* ================= ATELIER DU SCULPTEUR (gradin 2) ================= */
      const fun = SP(24.6, 39.6, ART.snFunnel(), 64, 16, { fps: 3 });
      con(N.sous, fun, 'entonnoir', 'filtre');
      B.light(fun.x, fun.y - 60, 90, '#ffb04a', 0.5, { night: true });
      const scul = B.building(33.2, 35.2, { w: 160, wallH: 76, roof: 'tile', roofRamp: 'roofG', wall: 'plaster', wallColor: '#d8d0c0', sign: 'SCULPTEUR', signStyle: 'board', signColor: '#5a3a2a', door: 'double', windows: 2, extras: ['skylight', 'plants'], seed: 321 });
      exp(N.sous, scul, 'formation', 'filtres');
      glowAt(scul, '#ffcf8a');
      con(N.sous, SP(22.4, 45.4, ART.snMarble(), 36, 8), 'marbre');
      con(N.sous, SP(35.8, 45, ART.snGlass(), 20, 6, { fps: 4 }), 'verre');
      con(N.sous, SP(24.6, 31.6, ART.snADSR(), 60, 8), 'pentes', 'colline');
      con(N.sous, SP(35.2, 31.6, ART.snPendulum(), 22, 6, { fps: 4 }), 'balancier');
      con(N.sous, SP(38, 40.2, ART.snShutter(), 36, 6, { fps: 3 }), 'volet');
      con(N.sous, SP(32.4, 43.6, ART.snSynth('#c8a070'), 44, 6, { fps: 2 }), 'soustractif', 'oscillateur');
      sec(N.sous, SP(21.4, 36, ART.snLadderWall(), 32, 6), 'échelle appuyée', 'échelle');
      obj(N.sous, SP(36.8, 47.4, ART.snSynth('#3a3a4a'), 44, 6, { fps: 2 }), 'synthé analogique', 'synthé');
      arcade(N.sous, 26, 46.6, '#ff8f3a');
      defi(N.sous, 31.2, 38.4, 2);
      res(N.sous, P('noticeBoard', 22.4, 42.4, [8], 40, 8), 'syntorial', 'oreille');
      res(N.sous, P('sandwichBoard', 33.4, 28.4, ['LPF'], 16, 6), 'expliquée', 'soustractive');
      res(N.sous, P('morris', 21.6, 28.8, [8], 24, 10), 'learning', 'interactive');
      exp(N.sous, P('phoneBooth', 37.6, 28.4, [], 22, 8), 'formation');
      for (const [x, y] of [[26.4, 33.8], [21, 47.6], [38.6, 47.6]]) B.lampAt(x, y);
      B.gates.push({ req: N.bases, opens: N.sous, x: 30.5, y: 51.2, kind: 'h', len: 96, label: dname(N.sous, 'Atelier du Sculpteur') });
      npcSlot(N.sous, 27.4, 42, 'stand', { dir: 'left' });
      npcSlot(N.sous, 34, 38, 'stand', { dir: 'down' });
      B.npc({ id: 'sw', x: 30, y: 44, role: 'wander', area: [22, 40, 16, 6], seed: 850 });

      /* ================= FABRIQUE DE TIMBRES (gradin 2) ================= */
      const ch1 = SP(42.4, 35.2, ART.snPadChimney(), 24, 10);
      const ch2 = SP(45.6, 35, ART.snPadChimney(), 24, 10);
      for (const c of [ch1, ch2]) B.emitter({ kind: 'smoke', x: c.x, y: c.y - 108, rate: 2.2 });
      obj(N.sd, ch1, 'cheminée', 'nappes');
      const fact = B.building(40.6, 40.4, { w: 224, wallH: 84, roof: 'metal', wall: 'brick', sign: 'FABRIQUE DE TIMBRES', signStyle: 'neon', signColor: '#ff8fb0', door: 'shutter', doorW: 30, windows: 3, extras: ['pipes', 'vents', 'lights'], seed: 331 });
      exp(N.sd, fact, 'créations sonores', 'ableton');
      glowAt(fact, '#ff8fb0', 110);
      con(N.sd, SP(54, 45, ART.snAnvil(), 36, 8), 'enclume');
      con(N.sd, SP(56.4, 31.8, ART.snCloud(), 12, 6, { fps: 2 }), 'nuage', 'coton');
      con(N.sd, SP(53.6, 37.2, ART.snGong(), 50, 8, { fps: 2 }), 'gong');
      con(N.sd, SP(43.6, 46.4, ART.snTrumpet(), 26, 8), 'trompette', 'cuivre');
      con(N.sd, SP(57.4, 41.6, ART.snSawFan(), 50, 6), 'sept scies', 'éventail');
      con(N.sd, SP(41.8, 31.8, ART.snCake(), 36, 8), 'gâteau', 'étages');
      sec(N.sd, SP(46.4, 31.4, ART.snCinemaSeat(), 24, 8), 'fauteuil', 'cinéma');
      arcade(N.sd, 57.2, 46.4, '#ff8fb0');
      defi(N.sd, 53.6, 29.6, 4);
      res(N.sd, P('noticeBoard', 47.4, 47.6, [14], 40, 8), 'vital', 'premiers sons');
      res(N.sd, P('sandwichBoard', 52.4, 47.4, ['VITAL'], 16, 6), 'sound design', 'propres sons');
      res(N.sd, P('morris', 56.6, 35.4, [10], 24, 10), 'guide complet', 'débutant');
      exp(N.sd, P('jukebox', 44.2, 28.6, [], 26, 8), 'ableton', 'créations');
      for (const [x, y] of [[46.4, 33.6], [53.6, 33.6], [46.6, 47.8], [53.4, 47.8]]) B.lampAt(x, y);
      B.gates.push({ req: N.bases, opens: N.sd, x: 50.5, y: 51.2, kind: 'h', len: 96, label: dname(N.sd, 'Fabrique de Timbres') });
      npcSlot(N.sd, 55, 43.4, 'stand', { dir: 'left' });
      npcSlot(N.sd, 45, 43, 'stand', { dir: 'down' });
      B.npc({ id: 'fw', x: 50, y: 44, role: 'wander', area: [41, 42, 17, 5], seed: 860 });

      /* ================= MARCHÉ AUX SAMPLES (gradin 2) ================= */
      const ls = SP(65, 38.6, ART.snLoopStall('#3fa7a0', 96), 92, 12, { fps: 3 });
      con(N.samp, ls, 'boucles', 'découper un sample');
      B.light(ls.x, ls.y - 40, 90, '#52f2ff', 0.5, { night: true });
      obj(N.samp, SP(75.4, 38.6, ART.snLoopStall('#c0405a', 64), 60, 12, { fps: 3 }), 'étal de samples', 'étal');
      con(N.samp, SP(62.6, 44, ART.snCuttingBoard(), 40, 8), 'planche');
      con(N.samp, SP(67.4, 46.8, ART.snElastic(), 58, 6, { fps: 2 }), 'élastique');
      con(N.samp, SP(77.4, 44.4, ART.snScales(), 24, 8), 'balance', 'justice');
      con(N.samp, SP(63.4, 31.6, ART.snCleaver(), 30, 8), 'hachoir');
      con(N.samp, SP(76.6, 31.8, ART.snShelfMachines(), 52, 8), 'machines en rayon', 'rayon');
      con(N.samp, SP(73, 46.4, ART.snCauldron(), 32, 8, { fps: 3 }), 'chaudron');
      con(N.samp, SP(61.6, 47.4, ART.snBasket(), 30, 6), 'panier', 'libre-service');
      sec(N.samp, SP(66.4, 31.6, ART.snWoodKeys(), 46, 8), 'clavier en bois', 'bois');
      arcade(N.samp, 78, 36.2, '#ffd84f');
      defi(N.samp, 73.6, 31.6, 5);
      res(N.samp, P('noticeBoard', 61.6, 36, [15], 40, 8), 'mpc', 'chop');
      res(N.samp, P('sandwichBoard', 70.8, 44.6, ['SACEM'], 16, 6), 'sacem', 'déposer');
      res(N.samp, P('morris', 66.8, 43, [12], 24, 10), 'copyright', 'avoid');
      exp(N.samp, P('vending', 78.2, 41.4, ['#3fa7a0'], 22), 'ableton', 'groove');
      for (const [x, y] of [[61.4, 33.8], [78.4, 33.8], [61, 41.2], [70, 41.2]]) B.lampAt(x, y);
      B.string(61.4 * T, 33.8 * T - 50, 78.4 * T, 33.8 * T - 50, { sag: 24 });
      B.gates.push({ req: N.bases, opens: N.samp, x: 70.5, y: 51.2, kind: 'h', len: 96, label: dname(N.samp, 'Marché aux Samples') });
      npcSlot(N.samp, 65, 40.2, 'browse', { dir: 'up' });
      npcSlot(N.samp, 75.4, 40.2, 'browse', { dir: 'up' });
      for (let k = 0; k < 3; k++) B.npc({ id: 'mw' + k, x: 63 + k * 5, y: 42, role: 'wander', area: [61, 40, 17, 7], seed: 870 + k, bubble: k === 0 ? 'talk' : null });

      /* ================= SENTIER DES ENREGISTREURS (côte est, puis cap) ================= */
      const gm = SP(92, 36.8, ART.snGiantMic(), 40, 14, { fps: 2 });
      con(N.field, gm, 'bonnette', 'vent');
      B.light(gm.x, gm.y - 60, 40, '#ff4a4a', 0.8, { night: true, flicker: 0.3 });
      con(N.field, SP(86.6, 42.6, ART.snMicStand(), 44, 8), 'présentoir', 'micros');
      con(N.field, SP(98.4, 44.4, ART.snRecorder(), 10, 5, { fps: 2 }), 'enregistreur');
      con(N.field, SP(84.6, 31.8, ART.snDrawers('closed'), 28, 8), 'fichier', 'tiroirs');
      con(N.field, P('bench', 88.6, 64.6, [], 32, 6), 'banc', 'mer');
      con(N.field, SP(99.6, 31.8, ART.snPostcards(), 12, 5), 'carte postale', 'aube');
      con(N.field, SP(85, 47, ART.snSilenceSign(), 12, 5), 'silence');
      sec(N.field, SP(100.4, 39.6, ART.snBirdBook(), 14, 5), 'carnet', 'oiseaux');
      obj(N.field, SP(88.4, 47.2, ART.snFurMic(), 12, 5), 'micro à bonnette', 'micro');
      const hyd = SP(101.4, 68.4, ART.snHydrophone(), 12, 5, { fps: 2 }); obj(N.field, hyd, 'hydrophone');
      arcade(N.field, 96.4, 46.8, '#52f2ff');
      defi(N.field, 95.6, 31.8, 6);
      res(N.field, P('noticeBoard', 87.4, 56.6, [16], 40, 8), 'prise de son', 'extérieur');
      res(N.field, P('sandwichBoard', 97.4, 57.6, ['SONS'], 16, 6), 'freesound', 'taggés');
      res(N.field, P('morris', 83.6, 62.6, [14], 24, 10), 'beginners', 'gear');
      exp(N.field, P('phoneBooth', 101.6, 53.6, [], 22, 8), 'atelier', 'approches');
      for (const [x, y] of [[90.6, 49.6], [95.6, 49.6], [84, 66], [96.4, 63]]) B.lampAt(x, y);
      B.gates.push({ req: N.bases, opens: N.field, x: 78.5, y: 70, kind: 'v', len: 160, label: dname(N.field, 'Sentier des Enregistreurs') });
      wall(79.4, 25, 79.9, 63.2);
      npcSlot(N.field, 91, 41, 'stand', { dir: 'up' });
      npcSlot(N.field, 90, 62.4, 'wander', { area: [83, 58, 16, 8] });
      B.npc({ id: 'ew', x: 96, y: 40, role: 'wander', area: [82, 30, 20, 16], seed: 880 });
      B.npc({ id: 'es', x: 88.8, y: 64.9, role: 'sit', seed: 881 });
      B.animal({ kind: 'pigeon', x: 95, y: 34, n: 5, spread: 60 });
      for (const [x, y, r] of [[83, 68, 9], [86.4, 68.6, 7], [99, 66.4, 10], [102, 61, 8], [81.6, 53, 8]]) B.sprite(x, y, ART.rock(rng.int(1, 30), r), { sw: r * 2, sh: 6, shadow: false });

      /* ================= OBSERVATOIRE FM (niveau 4) ================= */
      const dome = SP(9, 22.8, ART.snDome(), 120, 20, { fps: 2 });
      con(N.fm, dome, 'constellations', 'opérateurs');
      B.light(dome.x, dome.y - 40, 120, '#ffd84f', 0.5, { night: true });
      obj(N.fm, SP(33.4, 17.6, ART.snBigTelescope(), 30, 8), 'télescope à ondes', 'télescope');
      con(N.fm, SP(17.4, 19.6, ART.snOrrery(), 30, 8, { fps: 3 }), 'planètes', 'orbite');
      con(N.fm, SP(24.6, 19.8, ART.snBell(), 40, 8, { fps: 2 }), 'cloche', 'bronze');
      con(N.fm, P('telescope', 21, 23.6, [], 14, 6), 'molette', 'télescope');
      con(N.fm, SP(35.2, 22.2, ART.snDX7(), 50, 8, { fps: 2 }), 'beige', 'dx7');
      con(N.fm, SP(16.6, 24, ART.snStarMap(), 40, 8, { fps: 2 }), 'carte des constellations');
      con(N.fm, SP(2.8, 18, ART.snRecipeBook(), 14, 5), 'recettes', 'cahier');
      sec(N.fm, SP(3.6, 23.8, ART.snScroll(), 24, 8), 'parchemin', 'scellé');
      arcade(N.fm, 26.6, 23.6, '#ffd84f');
      defi(N.fm, 13.6, 17.2, 3);
      res(N.fm, P('noticeBoard', 33.6, 24, [17], 40, 8), 'dx7', 'fm');
      res(N.fm, P('sandwichBoard', 23.6, 16.4, ['FM'], 16, 6), 'intro', 'clés');
      exp(N.fm, P('phoneBooth', 36.2, 18.6, [], 22, 8), 'observatoire');
      for (const [x, y] of [[15.4, 16], [26.4, 16], [33.6, 16.2]]) B.lampAt(x, y);
      B.gates.push({ req: N.sous, opens: N.fm, x: 30.5, y: 27.2, kind: 'h', len: 96, label: dname(N.fm, 'Observatoire FM') });
      npcSlot(N.fm, 21, 21.8, 'stand', { dir: 'down' });
      npcSlot(N.fm, 30.4, 20.4, 'stand', { dir: 'left' });

      /* ================= LABO DU CODE (niveau 4) ================= */
      const term = SP(50.6, 21.2, ART.snTerminal(), 104, 16, { fps: 2 });
      con(N.prog, term, 'œil', 'terminal');
      B.light(term.x, term.y - 50, 110, '#78ff8a', 0.7, { night: true, flicker: 0.05 });
      con(N.prog, P('chalkboard', 39.6, 17.8, [5], 50, 8), 'tableaux noirs', 'deux tableaux');
      res(N.prog, P('chalkboard', 41.4, 18.2, [3], 50, 8), 'tutorials', 'creative');
      con(N.prog, SP(60.6, 18.4, ART.snPatchBoxes(), 44, 8, { fps: 2 }), 'trois boîtes', 'boîtes reliées');
      con(N.prog, SP(40.6, 23.8, ART.snNumberRoll(), 36, 8, { fps: 2 }), 'rouleau de nombres', 'nombres');
      con(N.prog, SP(58.4, 24, ART.snTapeComputer(), 60, 10, { fps: 3 }), 'ordinateur à bandes', 'bandes');
      con(N.prog, SP(45.6, 17.2, ART.snWeatherStation(), 14, 6, { fps: 3 }), 'météo');
      con(N.prog, SP(55.2, 17.8, ART.snProjScreen(), 40, 6, { fps: 2 }), 'écran projeté', 'projeté');
      con(N.prog, SP(62.2, 21.6, ART.snStopButton(), 22, 8, { fps: 2 }), 'bouton d’arrêt', 'arrêt');
      sec(N.prog, SP(38.8, 21.2, ART.snHAL(), 24, 8, { fps: 2 }), 'œil rouge', 'rouge');
      obj(N.prog, SP(45.4, 24, ART.snMiniTerminal(), 30, 8, { fps: 2 }), 'terminal rétro', 'terminal');
      arcade(N.prog, 53.8, 24, '#78ff8a');
      defi(N.prog, 47.2, 21, 4);
      res(N.prog, P('noticeBoard', 61.6, 24, [18], 40, 8), 'pure data', 'tutorial');
      res(N.prog, P('sandwichBoard', 43.4, 21.6, ['PD'], 16, 6), 'seven', 'programs');
      res(N.prog, P('morris', 56.6, 21.8, [16], 24, 10), 'playlist', 'creative');
      exp(N.prog, P('jukebox', 52.6, 17.2, [], 26, 8), 'ircam', 'forum');
      for (const [x, y] of [[38.6, 16], [49, 16.2], [62.4, 16.2]]) B.lampAt(x, y);
      B.gates.push({ req: N.sd, opens: N.prog, x: 50.5, y: 27.2, kind: 'h', len: 96, label: dname(N.prog, 'Labo du Code') });
      npcSlot(N.prog, 49.2, 23.2, 'stand', { dir: 'up' });
      npcSlot(N.prog, 57, 19.8, 'stand', { dir: 'down' });
      B.npc({ id: 'cw', x: 44, y: 23, role: 'wander', area: [39, 22, 22, 2], seed: 890 });

      /* ================= DUNES GRANULAIRES (niveau 4, nord-est) ================= */
      const hg = SP(77.4, 15.4, ART.snHourglass(), 56, 12, { fps: 2 });
      obj(N.gran, hg, 'sablier');
      B.light(hg.x, hg.y - 60, 100, '#ffe08a', 0.6, { night: true });
      B.emitter({ kind: 'note', x: hg.x, y: hg.y - 110, rate: 0.5 });
      con(N.gran, SP(74.4, 18.6, ART.snSandHand(), 22, 8, { fps: 2 }), 'poignée', 'grain sonore');
      con(N.gran, SP(91, 20.6, ART.snSandSieve(), 34, 6), 'tamis');
      con(N.gran, SP(97, 15.6, ART.snAccordion(), 50, 8, { fps: 2 }), 'accordéon');
      con(N.gran, SP(73.4, 10.2, ART.snRippleDune(), 1, 1, { solid: false }), 'dune ondulée', 'ondulée');
      con(N.gran, SP(86.6, 6.4, ART.snBusts(), 58, 8), 'bustes');
      con(N.gran, SP(99.6, 10, ART.snCursor(), 10, 5, { fps: 2 }), 'curseur');
      sec(N.gran, SP(69, 13.6, ART.snMedal(), 20, 5, { fps: 2 }), 'médaille');
      arcade(N.gran, 80.6, 20.6, '#ffe08a');
      defi(N.gran, 67.6, 17.6, 4);
      res(N.gran, P('noticeBoard', 87.4, 22.6, [19], 40, 8), 'curtis roads', 'secrets');
      res(N.gran, P('sandwichBoard', 72.2, 22.8, ['GRAIN'], 16, 6), 'clouds', 'grains');
      res(N.gran, P('morris', 99, 22, [18], 24, 10), 'glitchy', 'modulation');
      exp(N.gran, P('stall', 66.6, 6.4, ['#d8a040'], 52, 12), 'ircam', 'ateliers');
      for (const [x, y] of [[69.6, 23], [77.6, 15.4], [94.4, 11.4], [101.4, 19]]) B.lampAt(x, y);
      B.gates.push({ req: N.samp, opens: N.gran, x: 71.5, y: 27.2, kind: 'h', len: 96, label: dname(N.gran, 'Dunes Granulaires') });
      npcSlot(N.gran, 82.6, 15.6, 'stand', { dir: 'down' });
      npcSlot(N.gran, 92, 17, 'wander', { area: [66, 12, 34, 10] });
      B.npc({ id: 'gw', x: 76, y: 14, role: 'wander', area: [66, 5, 34, 17], seed: 900 });
      B.npc({ id: 'gs', x: 88, y: 9.4, role: 'sit', seed: 901 });
      for (let k = 0; k < 7; k++) { const x = 66 + rng() * 34, y = 4 + rng() * 18; if (Math.hypot(x - 84, y - 12) > 4) B.decal(ART.snRippleDune().cv, x * T, y * T, 0.35); }

      /* ================= FORÊT MODULAIRE (crête, niveau 6) ================= */
      const rt = SP(10, 10.2, ART.snRackTree(true), 30, 12, { fps: 2 });
      con(N.mod, rt, 'modules sur un tronc', 'vco');
      B.light(rt.x, rt.y - 70, 110, '#a66bff', 0.6, { night: true, flicker: 0.1 });
      obj(N.mod, SP(26.4, 7.6, ART.snRackTree(false), 14, 8, { fps: 2 }), 'rack modulaire', 'rack');
      con(N.mod, SP(18.2, 6.6, ART.snCableVine(), 58, 6, { fps: 2 }), 'liane');
      con(N.mod, SP(31.4, 10.8, ART.snTrafficLight(), 10, 5, { fps: 2 }), 'feu tricolore');
      con(N.mod, SP(22.6, 11.6, ART.snRuler(), 60, 6), 'règle', 'hp');
      con(N.mod, SP(4, 7, ART.snHoloTree(), 20, 8, { fps: 3 }), 'holographique', 'arbre');
      con(N.mod, SP(14.6, 11.8, ART.snCuckoo(), 12, 6, { fps: 2 }), 'coucou');
      con(N.mod, SP(29.6, 5, ART.snCompass(), 28, 8, { fps: 2 }), 'boussole');
      sec(N.mod, SP(5.2, 11.6, ART.snSwitchboard(), 44, 8), 'standard');
      obj(N.mod, SP(23.4, 4.6, ART.snGoldCable(), 26, 6, { fps: 2 }), 'câble doré', 'doré');
      arcade(N.mod, 31.6, 7.6, '#a66bff');
      defi(N.mod, 9.6, 4, 2);
      res(N.mod, P('noticeBoard', 17, 11.4, [20], 40, 8), 'vcv', 'krell');
      res(N.mod, P('sandwichBoard', 27.6, 11.8, ['VCV'], 16, 6), 'tutoriaux', 'démarrer');
      res(N.mod, P('morris', 2.4, 4.2, [20], 24, 10), 'learning', 'synths');
      exp(N.mod, P('phoneBooth', 21, 3.2, [], 22, 8), 'cours', 'modulaire');
      res(N.mod, P('sandwichBoard', 7.8, 12, ['CV'], 16, 6), 'playlist', 'démarrer');
      B.gates.push({ req: N.fm, opens: N.mod, x: 20.5, y: 15.2, kind: 'h', len: 96, label: dname(N.mod, 'Forêt Modulaire') });
      npcSlot(N.mod, 12.6, 8, 'stand', { dir: 'down' });
      npcSlot(N.mod, 25, 9.4, 'stand', { dir: 'left' });
      B.npc({ id: 'ow', x: 18, y: 9, role: 'wander', area: [3, 8, 28, 4], seed: 910 });
      // câbles colorés tendus entre les arbres et les modules
      for (const [x0, y0, x1, y1, c] of [[10, 7, 18, 5, '#ff4fa0'], [18, 5, 26.4, 6, '#ffd84f'], [4, 6, 10, 7.4, '#52f2ff'], [26.4, 6, 31.4, 9.6, '#78ff8a'], [10, 8, 14.6, 10, '#ff8f3a']]) B.string(x0 * T, y0 * T - 20, x1 * T, y1 * T - 20, { sag: 16, cols: [c] });

      /* ================= JARDIN GÉNÉRATIF (crête) ================= */
      const pf = SP(41, 8.4, ART.snPhaseFountain(), 100, 16, { fps: 4 });
      obj(N.gen, pf, 'fontaine à boucles', 'fontaine');
      con(N.gen, SP(35.6, 5, ART.snRuleBoard(), 40, 8), 'panneau de règles', 'règles');
      con(N.gen, SP(46.4, 4.8, ART.snFortune(), 20, 6, { fps: 3 }), 'roue de la fortune', 'fortune');
      con(N.gen, SP(37.6, 12.2, ART.snMillWheels(), 66, 8, { fps: 4 }), 'roues de moulin', 'moulin');
      con(N.gen, FLAT(41.4, 4.6, ART.snSpiralScore()), 'spirale', 'partition');
      con(N.gen, SP(46.6, 11.6, ART.snSundial(), 36, 8), 'cadran solaire', 'solaire');
      con(N.gen, SP(34.8, 9.2, ART.snVinePlant(), 28, 8), 'plante grimpante', 'grimpante');
      con(N.gen, SP(44.6, 2.8, ART.snGameTable(), 44, 8), 'table de jeu', 'dés musical');
      sec(N.gen, SP(38.6, 2.8, ART.snFloppy(), 14, 5), 'disquette');
      obj(N.gen, SP(47, 8.2, ART.snDice(), 26, 6, { fps: 2 }), 'dés de compositeur', 'dés');
      arcade(N.gen, 36.2, 7, '#78ff8a');
      defi(N.gen, 42.4, 11.6, 3);
      res(N.gen, P('sandwichBoard', 39.2, 6.2, ['ENO'], 16, 6), 'eno', 'talk');
      res(N.gen, P('noticeBoard', 47, 11.4, [21], 40, 8), 'airports', 'pure data');
      exp(N.gen, P('jukebox', 35, 11.8, [], 26, 8), 'ircam', 'conférences');
      res(N.gen, P('sandwichBoard', 44.4, 9.8, ['GEN'], 16, 6), 'making', 'seeing');
      B.gates.push({ req: N.prog, opens: N.gen, x: 40.5, y: 15.2, kind: 'h', len: 96, label: dname(N.gen, 'Jardin Génératif') });
      npcSlot(N.gen, 40.4, 10.6, 'stand', { dir: 'up' });
      npcSlot(N.gen, 44, 6.4, 'stand', { dir: 'left' });

      /* ================= DÔME AUDIOVISUEL (crête) ================= */
      const av = SP(56.6, 8, ART.snAVDome(), 132, 18, { fps: 3 });
      con(N.av, av, 'façade', 'mapping');
      B.light(av.x, av.y - 50, 160, '#ff4fa0', 0.9, { night: true, flicker: 0.1 });
      for (const [k, col] of [[0, '#ff4fa0'], [1, '#52f2ff'], [2, '#ffd84f']]) B.light(av.x, av.y - 40, 60, col, 1.2, { night: true, move: t => ({ x: av.x + Math.sin(t * 1.3 + k * 2.1) * 130, y: av.y + 30 + Math.cos(t * 1.7 + k) * 40 }) });
      con(N.av, SP(60.8, 11.4, ART.snPulse(), 30, 8, { fps: 4 }), 'forme qui pulse', 'pulse');
      con(N.av, SP(62.4, 9.2, ART.snLightMetronome(), 20, 6, { fps: 4 }), 'métronome lumineux', 'métronome');
      con(N.av, SP(52.4, 11.2, ART.snVJDesk(), 64, 8, { fps: 3 }), 'régie vidéo', 'régie');
      con(N.av, SP(50.6, 5.4, ART.snStrobe(), 22, 6, { fps: 4 }), 'stroboscope', 'cloche');
      con(N.av, SP(62.4, 5, ART.snCableCase(), 34, 8), 'valise de câbles', 'valise');
      con(N.av, SP(50.4, 9, ART.snFilmStrip(), 40, 6, { fps: 3 }), 'pellicule');
      sec(N.av, SP(62.6, 12.3, ART.snFilmReel(), 14, 5), 'bobine de film', 'bobine');
      obj(N.av, SP(60.6, 8.4, ART.snProjector(), 16, 6, { fps: 2 }), 'projecteur');
      arcade(N.av, 53, 7.4, '#ff4fa0');
      defi(N.av, 59.4, 3.4, 4);
      res(N.av, P('sandwichBoard', 53.2, 3.4, ['VJ'], 16, 6), 'touchdesigner', 'audio reactive');
      res(N.av, P('noticeBoard', 49.8, 12.4, [22], 40, 8), 'visualizing', 'beginner');
      res(N.av, P('sandwichBoard', 58.8, 12.2, ['AV'], 16, 6), 'tutorial', 'visuals');
      exp(N.av, P('jukebox', 61.2, 6.6, [], 26, 8), 'gaîté', 'maison de la radio');
      exp(N.av, P('morris', 49.8, 7, [22], 24, 10), 'performance', 'spatialisée');
      B.gates.push({ req: N.prog, opens: N.av, x: 56.5, y: 15.2, kind: 'h', len: 96, label: dname(N.av, 'Dôme Audiovisuel') });
      npcSlot(N.av, 56.6, 9.2, 'stand', { dir: 'down' });
      npcSlot(N.av, 54.4, 9.6, 'dancer');
      npcSlot(N.av, 58.8, 9.6, 'dancer');
      for (let k = 0; k < 3; k++) B.npc({ id: 'avd' + k, x: 54 + k * 2.2, y: 10.4, role: 'dancer', phase: k * 3, seed: 920 + k, bubble: k === 1 ? 'note' : null });
      B.emitter({ kind: 'note', x: av.x, y: av.y - 100, rate: 0.8, spread: 40 });

      // murs invisibles entre quartiers (doublés de bois visibles)
      for (const x of [19.5, 39.5, 59.5]) wall(x, 25, x + 0.6, 49.2);
      wall(37.4, 13, 38, 25.2); wall(63.4, 0, 64, 25.2); wall(33.3, 0, 33.9, 13.2); wall(48.3, 0, 48.9, 13.2);

      /* ================= SORTIES, QUARTIERS ================= */
      R.exits.push({ x: 0, y: 51, w: 2, h: 5, to: 'musique-produire', label: 'Faubourg des Studios' });
      R.exits.push({ x: 20, y: 76, w: 4, h: 2, to: 'musique-mixer', label: 'Bac vers le Plateau des Platines' });
      R.spawn = { x: 14 * T, y: 63.4 * T };
      B.zone({ x: 0, y: 51, w: 26, h: 27, name: dname(N.root, 'Port des Ingrédients'), node: N.root });
      B.zone({ x: 26, y: 51, w: 50, h: 27, name: dname(N.bases, 'Plage des Ondes'), node: N.bases });
      B.zone({ x: 79, y: 51, w: 25, h: 27, name: dname(N.field, 'Sentier des Enregistreurs'), node: N.field });
      B.zone({ x: 80, y: 25, w: 24, h: 26, name: dname(N.field, 'Sentier des Enregistreurs'), node: N.field });
      B.zone({ x: 0, y: 25, w: 20, h: 26, name: dname(N.diy, 'Atelier du Fer à Souder'), node: N.diy });
      B.zone({ x: 20, y: 25, w: 20, h: 26, name: dname(N.sous, 'Atelier du Sculpteur'), node: N.sous });
      B.zone({ x: 40, y: 25, w: 20, h: 26, name: dname(N.sd, 'Fabrique de Timbres'), node: N.sd });
      B.zone({ x: 60, y: 25, w: 20, h: 26, name: dname(N.samp, 'Marché aux Samples'), node: N.samp });
      B.zone({ x: 0, y: 13, w: 38, h: 12, name: dname(N.fm, 'Observatoire FM'), node: N.fm });
      B.zone({ x: 38, y: 13, w: 26, h: 12, name: dname(N.prog, 'Labo du Code'), node: N.prog });
      B.zone({ x: 64, y: 0, w: 40, h: 25, name: dname(N.gran, 'Dunes Granulaires'), node: N.gran });
      B.zone({ x: 0, y: 0, w: 34, h: 13, name: dname(N.mod, 'Forêt Modulaire'), node: N.mod });
      B.zone({ x: 34, y: 0, w: 15, h: 13, name: dname(N.gen, 'Jardin Génératif'), node: N.gen });
      B.zone({ x: 49, y: 0, w: 15, h: 13, name: dname(N.av, 'Dôme Audiovisuel'), node: N.av });

      // goélands qui tournent au-dessus du rivage
      const gull = ART.snGull();
      for (let k = 0; k < 6; k++) {
        const cx = (8 + k * 17) * T, cy = (58 + (k % 3) * 4) * T, rx = 90 + k * 14, ry = 40 + k * 6, sp = 0.25 + k * 0.04, ph = k * 1.7;
        B.ent({ type: 'sprite', get x() { return cx + Math.cos(performance.now() / 1000 * sp + ph) * rx; }, get y() { return cy + Math.sin(performance.now() / 1000 * sp + ph) * ry; }, frameFn: t => gull[Math.floor(t * 3 + k) % 2], ax: 8, ay: 60, z: 3000 });
      }
      // poteaux et câbles le long de la côte
      B.poles([[1.2, 51.2], [8, 51.2], [16, 51.2], [24.6, 51.2]]);
      B.poles([[26, 53.6], [38, 53.6], [52, 53.8], [64, 53.6], [75.6, 53.6]]);
      B.poles([[83, 51.4], [90.4, 51.6]]);
      for (const [x, y] of [[13.4, 52], [34, 30.6], [48, 30.6]]) B.emitter({ kind: 'smoke', x: x * T, y: y * T, rate: 0.4 });

      // pied et haut des falaises
      for (let x = 1; x < W - 1; x++) {
        const skip = [[8, 13], [27, 33], [47, 53], [66, 73], [75, 82], [90, 96]].some(([a, b]) => x >= a && x <= b);
        if (!skip && rng() < 0.3) B.sprite(x + rng() * 0.6, e2[x] + 2.4, ART.rock(rng.int(1, 30), rng.int(5, 8)), { sw: 12, sh: 5, shadow: false });
        if (!skip && rng() < 0.2) B.bush(x + 0.5, e2[x] - 0.3, { r: rng.int(8, 11), wide: 1.2, kind: 'leafB' });
      }

      // dunes : bourrelets de sable, herbes folles et bois flotté
      for (let k = 0; k < 160; k++) { const x = 65 + rng() * 38, y = 1 + rng() * 23; if (B.get(Math.floor(x), Math.floor(y)) !== M.SAND) continue; const tf = ART.tuft(rng.int(1, 30), true); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.9, ax: 5, ay: tf.h - 1, z: -6 }); }
      B.scatter(65, 1, 38, 23, 30, 2.4, (x, y) => rng() < 0.5 ? B.bush(x, y, { r: rng.int(8, 11), kind: 'leafO' }) : B.sprite(x, y, ART.rock(rng.int(1, 30), rng.int(5, 9)), { sw: 12, sh: 5, shadow: false }), [M.SAND, M.MEADOW]);
      // voiliers au large, bouées
      for (const [x, y, c, m] of [[34, 73.4, '#f3ead6', true], [58, 75, '#e25a5a', true], [72, 72.6, '#3f7a9a', false], [92, 74.4, '#ffd84f', true]]) { const bt = SP(x, y, ART.snBoat(c, m), 1, 1, { solid: false, shadow: false, fps: 2 }); bt.onWater = true; }
      for (const [x, y] of [[44, 71.6], [66, 72], [86, 71.4]]) { const bu = SP(x, y, ART.snBellBuoy(rng() < 0.5 ? '#e25a5a' : '#ffd84f'), 1, 1, { solid: false, shadow: false, fps: 2 }); bu.onWater = true; }
      // marché du port
      SP(8.4, 57.8, ART.stall('#3f7a9a'), 52, 12); P('foodTruck', 21.4, 55.6, ['#52c0e0', 'FRITES'], 88, 14);
      B.npc({ id: 'pm1', x: 8.4, y: 58.8, role: 'browse', dir: 'up', seed: 806 }); B.npc({ id: 'pm2', x: 22.6, y: 56.6, role: 'stand', dir: 'up', seed: 807 });
      for (let k = 0; k < 8; k++) { const x = 28 + k * 6 + rng() * 3, y = 68.4 + rng() * 0.8; if (B.get(Math.floor(x), Math.floor(y)) === M.SAND) B.sprite(x, y, ART.stump(rng.int(1, 20)), { sw: 16, sh: 5, shadow: false }); }
      /* ================= MOBILIER D'APPOINT ================= */
      const lanes = [[0, 52, 26, 3], [9, 46, 3, 10], [24, 56, 52, 2], [27, 15, 6, 34], [47, 15, 6, 34], [68, 22, 5, 30], [90, 40, 6, 12], [76, 64, 10, 6], [19, 12, 3, 5], [39, 12, 3, 5], [55, 12, 3, 5], [20, 64, 4, 14], [1, 66, 6, 10]];
      const big = R.ents.filter(e => e.type === 'sprite' && !e.building && (e.cv || (e.frames && e.frames[0])) && ((e.cv || e.frames[0]).width > 34 || (e.z || 0) < -100));
      const nearBig = (x, y) => big.some(e => { const c = e.cv || e.frames[0]; const X = x * T, Y = y * T, x0 = e.x - e.ax - 18, x1 = e.x - e.ax + c.width + 18; return X > x0 && X < x1 && Y > e.y - Math.max(30, (e.z || 0) < -100 ? c.height : c.height * 0.5) - 6 && Y < e.y + 44; });
      const busy = (x, y) => nearBig(x, y) || S.some(s => Math.hypot(s.ent.x / T - x, s.ent.y / T - y) < 1.6) || npcSlots.some(n => Math.hypot(n.x - x, n.y - y) < 1.4);
      const KIT = [
        (x, y) => P('pot', x, y, [rng.int(1, 12)], 12, 6),
        (x, y) => P('bench', x, y, [], 32, 6),
        (x, y) => P('crate', x, y, [rng.int(1, 90)], 22, 6),
        (x, y) => P('barrel', x, y, [], 14, 6),
        (x, y) => P('flightCase', x, y, [rng.int(1, 9)], 26, 8),
        (x, y) => B.bush(x, y, { r: rng.int(9, 12), kind: rng() < 0.5 ? 'leafB' : 'leaf', flowers: rng() < 0.4 ? { p: 0.3, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8']))] } : null }),
        (x, y) => B.tree(x, y, { r: rng.int(26, 34), kind: rng() < 0.3 ? 'leafB' : 'leaf' }),
        (x, y) => P('cableReel', x, y, [], 14, 6),
        (x, y) => B.sprite(x, y, ART.rock(rng.int(1, 30), rng.int(6, 10)), { sw: 14, sh: 6, shadow: false }),
        (x, y) => B.pine(x, y, { h: rng.int(70, 100) }),
        (x, y) => P('bike', x, y, [rng.pick(['#e25a5a', '#52f2ff', '#ffd84f'])], 26, 6)
      ];
      const furnish = (x, y, w, h, n, picks, minD = 2.3, mats = [M.PLAZA, M.COBBLE, M.BRICKP, M.GRAVEL, M.GRASS, M.SAND, M.MEADOW, M.MOSS]) => B.scatter(x, y, w, h, n, minD, (tx, ty) => {
        if (lanes.some(l => tx > l[0] - 0.6 && tx < l[0] + l[2] + 0.6 && ty > l[1] - 0.4 && ty < l[1] + l[3] + 1)) return;
        if (busy(tx, ty)) return;
        KIT[rng.pick(picks)](tx, ty);
      }, mats);
      furnish(1, 55, 25, 13, 26, [0, 1, 2, 3, 4, 7], 2);
      furnish(26, 58, 50, 11, 34, [8, 8, 5, 3, 2], 2.2, [M.SAND]);
      furnish(26, 51, 50, 5, 14, [5, 6, 9, 0, 1]);
      furnish(80, 51, 23, 18, 18, [8, 8, 5, 9]);
      furnish(81, 27, 22, 21, 20, [5, 6, 9, 8, 1]);
      furnish(2, 27, 17, 21, 24, [2, 3, 4, 7, 10, 5], 2);
      furnish(21, 27, 18, 21, 22, [0, 5, 6, 8, 1, 6], 2);
      furnish(41, 27, 18, 21, 22, [2, 3, 4, 7, 5, 6], 2);
      furnish(61, 27, 18, 21, 22, [2, 3, 0, 1, 5, 6], 2);
      furnish(1, 14, 36, 10, 24, [5, 6, 8, 0, 9], 2);
      furnish(38, 14, 25, 10, 10, [0, 4, 7, 5]);
      furnish(65, 1, 38, 23, 46, [8, 8, 5, 9, 6, 5], 2.1);
      furnish(1, 1, 32, 11, 14, [6, 9, 5, 8]);

      /* ================= VÉGÉTATION ================= */
      B.forestFill(0.62, ['leaf', 'leafB', 'leafB', 'leaf'], 0.45);
      B.scatter(2, 2, W - 4, 66, 70, 2.6, (x, y) => {
        const r = rng();
        if (r < 0.35) B.tree(x, y, { kind: rng() < 0.4 ? 'leafB' : 'leaf', r: rng.int(30, 42) });
        else if (r < 0.55) B.pine(x, y);
        else if (r < 0.9) B.bush(x, y, { r: rng.int(9, 13), kind: 'leafB' });
        else B.sprite(x, y, ART.rock(rng.int(1, 20), rng.int(6, 9)), { sw: 14, sh: 6, shadow: false });
      });
      for (let i = 0; i < 1000; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m === M.SAND && rng() < 0.15) { const tf = ART.tuft(rng.int(1, 30), true); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.9, ax: 5, ay: tf.h - 1, z: -6 }); continue; }
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST && m !== M.MOSS) continue;
        if (rng() < 0.8) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.3); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.7 + rng() * 0.6, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
