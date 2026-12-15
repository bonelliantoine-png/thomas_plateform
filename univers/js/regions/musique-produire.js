/* Région « Faubourg des Studios » : branche Produire de la planète Musique.
   Faubourg de briques, ateliers éclairés la nuit, câbles tendus entre les toits, un canal.
   Arbre → géographie :
     Produire (Place du Premier Morceau, près de l'arrêt du tram, sud)
       → Logiciel de MAO (Atelier du Logiciel, rue centrale)
           → Rythmes (Cour des Grooves, ouest) → Machines (Entrepôt, plateau nord-ouest)
           → Harmonie (Conservatoire, au-delà du canal, est)
           → Arrangement (Allée des Sections, plateau nord)
           → Mixage (Studio d'Équilibre, au-delà du canal, nord-est) → Mastering (Tour, sommet nord-est) */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = {
    root: 'musique-produire', daw: 'musique-daw', beat: 'musique-beat-rythme', harmo: 'musique-harmonie',
    arr: 'musique-arrangement', mix: 'musique-mixage', master: 'musique-mastering', mach: 'musique-machines'
  };
  const W = 92, H = 68;

  REG['musique-produire'] = {
    id: 'musique-produire', planet: 'musique', branch: 'produire', name: 'Faubourg des Studios', nodes: N,
    games: { 'musique-produire': 'step-sequencer', 'musique-daw': 'phrase', 'musique-beat-rythme': 'step-sequencer', 'musique-harmonie': 'camelot', 'musique-arrangement': 'setcurve', 'musique-mixage': 'filter-sweep', 'musique-mastering': 'waveform', 'musique-machines': 'tap-tempo' },
    build() {
      const B = WORLD.builder({ id: 'musique-produire', planet: 'musique', branch: 'produire', name: 'Faubourg des Studios', W, H, seed: 7177 });
      const R = B.R, rng = B.rng, T = TER.T;
      const DIS = (window.UCONTENT && UCONTENT.musique && UCONTENT.musique.regions.produire.districts) || {};
      const dname = (id, d) => (DIS[id] && DIS[id].name) || d;
      const S = B.slots = [];
      const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const npcSlots = B.npcSlots = [];
      const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      // raccourcis : concept (mot-clé du « prop » rédigé), secret, objet, expérience, ressource
      const con = (node, ent, ...tags) => slot(node, ['concept'], ent, tags);
      const sec = (node, ent, ...tags) => slot(node, ['secret'], ent, tags);
      const obj = (node, ent, ...tags) => slot(node, ['objet'], ent, tags);
      const exp = (node, ent, ...tags) => slot(node, ['experience', 'ressource'], ent, tags);
      const res = (node, ent, ...tags) => slot(node, ['ressource', 'experience'], ent, tags);
      const P = (name, x, y, args = [], sw = 20, sh = 6, o = {}) => B.prop(name, x, y, args, Object.assign({ sw, sh }, o));
      const SP = (x, y, spr, sw, sh, o = {}) => B.sprite(x, y, spr, Object.assign({ sw, sh }, o));
      const FLAT = (x, y, spr, o = {}) => B.sprite(x, y, spr, Object.assign({ solid: false, shadow: false, ent: { z: -3000 } }, o));
      const arcade = (node, x, y, col, kind = 'jeu') => { const a = P('arcade', x, y, [col], 22, 8); B.light(a.x, a.y - 30, 44, col, 0.5, { night: true }); slot(node, [kind], a, ['jeu']); return a; };
      const wall = (x0, y0, x1, y1) => B.solid(Math.min(x0, x1) * T, Math.min(y0, y1) * T, Math.max(8, Math.abs(x1 - x0) * T), Math.max(8, Math.abs(y1 - y0) * T));
      const hedge = (x0, x1, y, o = {}) => { for (let x = x0; x <= x1; x += 0.75) B.bush(x, y, Object.assign({ r: 10, wide: 1.1, walk: true }, o)); wall(x0 - 0.3, y - 0.35, x1 + 0.3, y + 0.05); };
      const cable = (x0, y0, x1, y1, sag = 14) => R.strings.push({ x0: x0 * T, y0: y0 * T, x1: x1 * T, y1: y1 * T, sag, cable: true, cols: [] });
      const studioLight = (e, col = '#ffcf8a') => B.light(e.x, e.y - 30, 90, col, 0.55, { night: true, flicker: 0.03 });

      /* ================= SOLS ================= */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const n = PX.fbm(x / 7, y / 7, 71, 2);
        const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
        if (edge < 2 + n * 3.5) B.set(x, y, M.FOREST);
      }
      B.rect(0, 66, W, 2, M.FOREST);
      for (let x = 0; x < W; x++) if (B.get(x, 64) === M.FOREST && x > 3 && x < W - 4) { B.set(x, 64, M.GRASS); B.set(x, 65, PX.hash2(x, 5, 1) < 0.5 ? M.FOREST : M.GRASS); }
      // plateau nord (niveau 2), falaise de 2 tuiles, sommet du mastering (niveau 4)
      const edgeY = [];
      for (let x = 0; x < W; x++) {
        let e = 22 + Math.round(PX.fbm(x / 6, 3, 19, 2) * 1.6 - 0.4);
        if ((x >= 11 && x <= 17) || (x >= 33 && x <= 39) || (x >= 84 && x <= 90) || (x >= 60 && x <= 68)) e = 22;
        edgeY.push(e); B.heightRect(x, 0, 1, e, 2);
      }
      B.heightRect(74, 0, 16, 11, 4);
      // bandes de forêt séparant les quartiers du plateau
      B.rect(27, 0, 4, 22, M.FOREST);
      // rue principale (ouest → canal), trottoirs de briques
      B.rect(0, 33, 63, 5, M.BRICKP);
      B.rect(0, 34, 63, 3, M.ASPHALT);
      // ruelles vers les escaliers et le pont du studio
      B.rect(12, 24, 4, 9, M.COBBLE);
      B.rect(59, 26, 4, 7, M.COBBLE);
      B.rect(30, 24, 10, 9, M.COBBLE);
      // canal : du pied de la cascade jusqu'au sud ; quais pavés
      B.rect(62, 24, 1, 44, M.PLAZA); B.rect(66, 24, 1, 44, M.PLAZA);
      B.rect(63, 24, 3, 44, M.WATER);
      B.path([[64, 0], [64, 22.6]], 3, M.WATER);
      B.rect(62, 28, 5, 2, M.WOOD); // pont du studio
      B.rect(62, 35, 5, 2, M.WOOD); // pont du conservatoire
      // place du Premier Morceau et quai du tram
      B.rect(30, 38, 32, 20, M.GRASS);
      B.rect(30, 37, 32, 2, M.BRICKP);
      B.rect(34, 40, 24, 16, M.PLAZA);
      B.rect(30, 56, 33, 2, M.BRICKP);
      B.rect(44, 39, 4, 19, M.PLAZA);
      B.rect(30, 46, 3, 3, M.PLAZA);
      B.rect(24, 58, 39, 4, M.PLAZA);
      B.rect(0, 62, W, 2, M.GRAVEL);
      B.rect(63, 62, 3, 2, M.WATER); // le canal passe sous le pont du tram
      B.rect(0, 58, 24, 3, M.COBBLE); // rue vers le Plateau des Platines
      B.path([[48.5, 58], [48.5, 68]], 3, M.COBBLE); // route du Rivage
      // cour des Grooves
      B.rect(4, 38, 23, 17, M.GRASS);
      B.rect(7, 40, 17, 14, M.COBBLE);
      B.rect(4, 37, 23, 1, M.BRICKP);
      B.path([[14, 38], [14, 41]], 3, M.COBBLE);
      B.blob(5, 56, 3, 2, M.MEADOW, 0.3, [M.GRASS]);
      // conservatoire (est)
      B.rect(67, 38, 24, 3, M.BRICKP);
      B.rect(70, 46, 18, 10, M.PLAZA);
      B.path([[67, 36], [78, 36], [78, 46]], 2.4, M.COBBLE);
      B.blob(86.4, 60, 3.4, 2.1, M.WATER, 0.25);
      B.blob(86.4, 60, 5, 3.4, M.MEADOW, 0.2, [M.GRASS]);
      B.blob(86.4, 60, 3.4, 2.1, M.WATER, 0.25);
      // studio d'équilibre (nord-est, en bas de la falaise)
      B.rect(67, 24, 24, 10, M.GRAVEL);
      B.rect(76, 28, 12, 5, M.PLAZA);
      // plateau : entrepôt des machines
      B.rect(2, 11, 25, 10, M.ASPHALT);
      B.rect(2, 11, 25, 1, M.BRICKP);
      B.rect(12, 20, 4, 2, M.ASPHALT);
      // plateau : allée des sections
      B.rect(33, 11, 29, 3, M.PLAZA);
      B.rect(35, 14, 3, 8, M.COBBLE);
      B.rect(46, 0, 3, 17, M.WATER);
      B.disc(47.5, 17.5, 2.4, M.WATER);
      B.rect(45, 11, 5, 3, M.WOOD);
      // plateau : tour du mastering
      B.rect(67, 13, 23, 8, M.GRAVEL);
      B.blob(70, 20, 3, 1.6, M.MEADOW, 0.3); B.blob(89, 14, 2, 2, M.MEADOW, 0.3);
      B.rect(76, 2, 13, 8, M.PLAZA);
      B.rect(84, 20, 4, 2, M.GRAVEL);
      B.stairs(12, 22, 4, 2); B.stairs(34, 22, 4, 2); B.stairs(85, 22, 3, 2); B.stairs(80, 11, 3, 2);

      /* ================= DÉCOR ================= */
      // ---- tram et quai ----
      B.decal(ART.rails(W * T), 0, 62 * T - 6, 1);
      SP(14, 64.2, ART.train('#c0603a'), 200, 30, { shadow: false });
      const gare = B.building(25, 58, { w: 192, wallH: 64, roof: 'tile', roofRamp: 'roofR', wall: 'brick', sign: 'ARRÊT DU FAUBOURG', signStyle: 'board', signColor: '#2f4f6f', door: 'double', windows: 3, extras: ['lights', 'plants'], seed: 211, chimney: 1 });
      res(N.root, gare, 'tram', 'atelier');
      for (const [x, y] of [[31, 61.6], [39, 61.6], [57, 61.6], [61.5, 58.4]]) B.lampAt(x, y);
      const bus = P('busStop', 42.5, 59.2, [], 66, 8);
      exp(N.root, bus, 'cours', 'atelier');
      B.light(bus.x + 10, bus.y - 30, 50, '#ffe7a8', 0.6, { night: true });
      P('bench', 35.5, 61.4, [], 32, 6); P('bench', 54, 61.4, [], 32, 6);
      const vend = P('vending', 52, 58.8, ['#4f7fe0'], 22); B.light(vend.x, vend.y - 20, 50, '#bfe0ff', 0.5, { night: true });
      P('trash', 45.6, 61.6, [], 12, 6);
      const postS = P('signpost', 51.2, 61.6, [['RIVAGE DES ONDES', 'PLACE', 'TRAM']], 6, 5);
      res(N.root, postS, 'gratuit', 'logiciel');
      B.animal({ kind: 'pigeon', x: 40, y: 60.6, n: 5, spread: 60 });
      B.animal({ kind: 'cat', x: 33.6, y: 61.5, col: '#e8a050' });

      // ---- PLACE DU PREMIER MORCEAU (racine) ----
      const gpc = SP(46, 50.4, ART.pdGiantComputer(), 100, 22, { fps: 2 });
      obj(N.root, gpc, 'ordinateur', 'studio');
      B.light(gpc.x, gpc.y - 70, 120, '#78ff8a', 0.55, { night: true, flicker: 0.05 });
      B.emitter({ kind: 'note', x: gpc.x, y: gpc.y - 120, rate: 0.6, spread: 30 });
      R.music = { x: gpc.x, y: gpc.y, r: 520 };
      con(N.root, P('pdDesk', 36.2, 45.2, [1], 40, 10), 'ordinateur');
      P('pdDesk', 39.6, 44.6, [2], 40, 10);
      con(N.root, FLAT(53.4, 47.6, ART.pdFloorGrid(), { fps: 2 }), 'quadrillage', 'grille');
      con(N.root, SP(37.4, 53.8, ART.pdCarousel(), 64, 16, { fps: 5 }), 'manège');
      const fin = SP(53.5, 55.8, ART.pdFinishLine(), 1, 1, { solid: false });
      wall(51.9, 55.6, 52.2, 55.85); wall(54.8, 55.6, 55.1, 55.85);
      con(N.root, fin, 'arrivée');
      con(N.root, SP(55.6, 49.6, ART.pdSafe(), 26, 8), 'coffre');
      con(N.root, SP(34.2, 49.6, ART.pdClock(), 10, 5, { fps: 1 }), 'horloge');
      con(N.root, P('mailbox', 55.6, 45.2, ['#ffd84f'], 8, 5), 'boîte aux lettres', 'lettres');
      sec(N.root, SP(41.2, 56.4, ART.pdPunchCard(), 22, 6), 'perforée', 'carte');
      SP(50.4, 44.2, ART.pdRetroPC(), 26, 8);
      arcade(N.root, 55.4, 42.2, '#ff8f3a');
      slot(N.root, ['defi'], P('chalkboard', 38.2, 42.2, [4], 50, 8), ['tableau', 'quiz']);
      exp(N.root, P('noticeBoard', 44, 42.1, [5], 40, 8), 'atelier', 'cours');
      res(N.root, P('sandwichBoard', 48.6, 42.4, ['TUTO'], 16, 6), 'tuto');
      res(N.root, P('morris', 33.8, 55.6, [5], 24, 10), 'playground');
      const ecole = B.building(57, 47.2, { w: 160, wallH: 84, roof: 'slate', wall: 'brick', sign: 'ÉCOLE MAO', signStyle: 'neon', signColor: '#52f2ff', door: 'glass', windows: 2, extras: ['posters', 'ac'], seed: 221 });
      exp(N.root, ecole, 'cours', 'ableton');
      const stud = B.building(57, 54.6, { w: 160, wallH: 76, roof: 'tile', roofRamp: 'roofB', wall: 'plaster', wallColor: '#c9a888', sign: 'STUDIO PARTAGÉ', signStyle: 'wood', shop: true, door: 'glass', awning: '#c0405a', awningW: 60, windows: 2, extras: ['plants', 'lights'], seed: 223 });
      res(N.root, stud, 'logiciel', 'daw');
      studioLight(ecole, '#52f2ff'); studioLight(stud);
      for (const [x, y] of [[33, 41.4], [59.2, 41.4], [33, 56.6], [44, 56.8], [49.6, 41.2]]) B.lampAt(x, y);
      for (const [x, y, s] of [[31, 44, 1], [31, 52, 3], [42.8, 47.6, 2], [49.4, 47.6, 4]]) P('pot', x, y, [s], 12, 6);
      P('bench', 42, 53.4, [], 32, 6); P('bench', 50, 53.4, [], 32, 6);
      P('cafeTable', 35.4, 47.4, ['#e25a5a'], 24, 8);
      B.string(33 * T, 41 * T - 40, 59 * T, 41 * T - 40, { sag: 22 });
      B.string(33 * T, 56.6 * T - 50, 44 * T, 56.8 * T - 50, { sag: 18, cols: ['#ffd84f', '#fff6e8'] });
      npcSlot(N.root, 45.6, 54.2, 'stand', { dir: 'up' });
      npcSlot(N.root, 37, 46.4, 'sit');
      npcSlot(N.root, 52, 51.6, 'wander', { area: [34, 42, 24, 12] });
      for (let k = 0; k < 4; k++) B.npc({ id: 'pw' + k, x: 40 + k * 4, y: 52, role: 'wander', area: [33, 42, 26, 13], seed: 700 + k, bubble: k === 1 ? 'note' : null });
      B.npc({ id: 'pcar', x: 37.4, y: 55.2, role: 'stand', dir: 'up', seed: 710 });
      B.npc({ id: 'pgr1', x: 53.4, y: 48.4, role: 'dancer', seed: 711, bubble: 'note' });
      B.npc({ id: 'ptr', x: 44, y: 60.6, role: 'wander', area: [28, 59, 30, 2], seed: 712 });
      B.npc({ id: 'ptr2', x: 49, y: 60.4, role: 'stand', dir: 'down', seed: 713 });
      B.animal({ kind: 'pigeon', x: 46, y: 53.6, n: 6, spread: 70 });

      // ---- ATELIER DU LOGICIEL ----
      const atel = B.building(40, 33, { w: 288, wallH: 84, roof: 'flat', wall: 'brick', sign: 'ATELIER DU LOGICIEL', signStyle: 'neon', signColor: '#ffd84f', signX: 60, signY: 4, door: 'glass', doorAt: 0.12, windows: 0, extras: ['vents', 'ac'], seed: 231, antenna: 1 });
      const scr = B.sprite(atel.x / T + 1.3, 33.08, ART.pdTrackScreen(180, 46, 14), { solid: false, shadow: false, fps: 3 });
      B.light(scr.x, scr.y - 40, 140, '#7a6bff', 0.6, { night: true });
      exp(N.daw, atel, 'ableton', 'formation');
      const bA = B.building(31, 31.6, { w: 128, wallH: 76, roof: 'tile', wall: 'brick', sign: 'FORMATION', signStyle: 'board', signColor: '#7a5ad8', door: 'single', windows: 2, extras: ['lights'], seed: 233, chimney: 1 });
      exp(N.daw, bA, 'formation', 'centre');
      const bB = B.building(50.6, 33, { w: 160, wallH: 84, roof: 'slate', wall: 'brick', sign: 'PLUG-INS', signStyle: 'neon', signColor: '#ff4fa0', shop: true, door: 'glass', awning: '#3fa7a0', awningW: 56, windows: 2, extras: ['posters'], seed: 235 });
      res(N.daw, bB, 'logiciel', 'daw');
      const bC = B.building(55.8, 33, { w: 96, wallH: 76, roof: 'tile', roofRamp: 'roofB', wall: 'wood', door: 'single', windows: 1, seed: 237, extras: ['pipes'] });
      studioLight(atel, '#a66bff'); studioLight(bB, '#ff4fa0');
      // cour de l'atelier (ouest des bâtiments)
      con(N.daw, SP(32.4, 27.4, ART.pdTapeMachine(), 34, 8, { fps: 3 }), 'partition', 'bande');
      con(N.daw, SP(36.6, 26.2, ART.pdPianola(), 44, 10), 'rouleau', 'piano mécanique');
      con(N.daw, SP(31.6, 32.8, ART.pdScreenSynth(), 18, 6, { fps: 3 }), 'synthé dans un écran', 'écran');
      con(N.daw, SP(38.8, 30.4, ART.pdBigKnob(), 26, 8, { fps: 4 }), 'bouton qui tourne', 'bouton');
      con(N.daw, SP(56.4, 26.8, ART.pdPipes(), 48, 10), 'tuyaux', 'robinets');
      con(N.daw, SP(35.2, 32.6, ART.pdGiantKeys(), 60, 10), 'touches');
      con(N.daw, SP(49.6, 26.4, ART.pdShowcase(), 44, 10), 'vitrine');
      obj(N.daw, SP(43.4, 26.2, ART.pdMidiKeys(), 40, 8), 'clavier');
      sec(N.daw, SP(53, 25.8, ART.posterWall(17, 64), 64, 8), 'affiche', 'concert');
      arcade(N.daw, 39, 27.2, '#52f2ff');
      slot(N.daw, ['defi'], P('chalkboard', 46.6, 26.6, [3], 50, 8), ['tableau']);
      res(N.daw, P('sandwichBoard', 37.4, 28.4, ['MIDI'], 16, 6), 'effets', 'midi');
      res(N.daw, P('noticeBoard', 58.8, 32.6, [8], 40, 8), 'tutorial', 'tuto');
      exp(N.daw, P('phoneBooth', 60.6, 26.4, [], 22, 8), 'formation');
      res(N.daw, P('morris', 29.2, 37.6, [9], 24, 10), 'logiciel');
      P('flightCase', 34.2, 25.2, [3], 26, 8); P('cableReel', 41.6, 29.4, [], 14, 6); P('flightCase', 44.8, 28.8, [2], 26, 8);
      B.lampAt(30.6, 25); B.lampAt(40.2, 25); B.lampAt(58.4, 29.4);
      B.string(30.4 * T, 24.8 * T, 40 * T, 24.8 * T, { sag: 16 });
      npcSlot(N.daw, 36.8, 28, 'stand', { dir: 'up' });
      npcSlot(N.daw, 33.4, 31, 'browse', { dir: 'down' });
      npcSlot(N.daw, 50.2, 28, 'stand', { dir: 'up' });
      B.npc({ id: 'dw1', x: 46, y: 35.4, role: 'wander', area: [2, 34, 58, 3], seed: 720 });
      B.npc({ id: 'dw2', x: 20, y: 35.4, role: 'wander', area: [2, 34, 58, 3], seed: 721 });
      B.npc({ id: 'dw3', x: 55, y: 37.4, role: 'wander', area: [30, 37, 30, 1], seed: 722 });
      B.npc({ id: 'dsit', x: 41, y: 29.8, role: 'sit', seed: 723 });
      B.animal({ kind: 'cat', x: 45.6, y: 25, col: '#2c2c3a' });
      // voitures garées le long de la rue
      P('car', 22, 37.2, ['#4f7fe0', 2], 56, 12); P('car', 52, 37.3, ['#e25a5a', 3], 56, 12); P('scooter', 27.4, 37.2, ['#ffd84f'], 24, 6);
      B.decal(ART.manhole(), 41 * T, 35.2 * T, 1); B.decal(ART.puddle(3), 18 * T, 34.4 * T, 0.8); B.decal(ART.puddle(6), 56 * T, 36 * T, 0.7);
      // marquage au sol
      for (let x = 2; x < 61; x += 3) B.decal(ART.shadowRect(36, 3, 0), x * T, 35.5 * T, 0.55);

      // ---- COUR DES GROOVES (ouest) ----
      const grid = FLAT(15, 48.6, ART.pdStepGrid(), { fps: 4 });
      B.light(grid.x, grid.y - 40, 150, '#a66bff', 0.5, { night: true });
      for (const [k, col] of [[0, '#ff6a5a'], [1, '#3fc8e0']]) B.light(grid.x, grid.y - 40, 60, col, 1, { night: true, move: t => ({ x: grid.x + Math.sin(t * 1.4 + k * 2) * 70, y: grid.y - 46 + Math.cos(t * 2 + k) * 22 }) });
      con(N.beat, grid, 'marelle', 'grille');
      con(N.beat, SP(22, 42.6, ART.pdSwing(), 44, 6, { fps: 3 }), 'balançoire');
      con(N.beat, SP(8.4, 43.6, ART.pdOffsetPaver('#ffb03a'), 36, 8, { fps: 2 }), 'pavé décalé', 'décalé');
      con(N.beat, SP(23.4, 51.2, ART.pdKaleido(), 18, 6, { fps: 4 }), 'kaléidoscope');
      con(N.beat, SP(8, 51, ART.pdSnare(true), 22, 6, { fps: 3 }), 'translucide', 'caisse claire');
      con(N.beat, SP(10.6, 51.4, ART.pdHihat(), 18, 6, { fps: 4 }), 'cymbales');
      con(N.beat, P('boombox', 19.6, 52.4, [], 24, 6), 'motif', 'boucle');
      sec(N.beat, FLAT(18, 55.6, ART.pdFloorDisc()), 'disque gravé', 'gravé');
      obj(N.beat, SP(11.6, 43.4, ART.pdOffsetPaver('#3fc8e0'), 36, 8, { fps: 2 }), 'pavés', 'lumineux');
      arcade(N.beat, 25.2, 46.6, '#ffd84f');
      slot(N.beat, ['defi'], P('arcade', 5.2, 46.8, ['#ff4fa0'], 22, 8), ['jeu', 'défi']);
      B.light(5.2 * T, 46.8 * T - 30, 44, '#ff4fa0', 0.5, { night: true });
      const studB = B.building(3, 32.4, { w: 160, wallH: 76, roof: 'tile', wall: 'brick', sign: 'BEATMAKERS', signStyle: 'neon', signColor: '#ffb03a', door: 'double', windows: 2, extras: ['graffiti', 'posters'], seed: 241, chimney: 1 });
      exp(N.beat, studB, 'beat', 'atelier');
      const studB2 = B.building(17, 32.4, { w: 192, wallH: 84, roof: 'slate', wall: 'brick', sign: 'SALLE DE BATTERIE', signStyle: 'board', signColor: '#c0405a', door: 'double', windows: 3, extras: ['ac', 'lights'], seed: 243 });
      exp(N.beat, studB2, 'cours', 'premier morceau');
      studioLight(studB, '#ffb03a'); studioLight(studB2);
      res(N.beat, P('noticeBoard', 13.2, 39.4, [2], 40, 8), 'playground');
      res(N.beat, P('sandwichBoard', 16.4, 39.6, ['808'], 16, 6), '808', 'learning');
      res(N.beat, P('morris', 4.6, 52.6, [2], 24, 10), 'tr-808');
      exp(N.beat, P('phoneBooth', 25.4, 40.6, [], 22, 8), 'atelier');
      for (const [x, y] of [[6, 40.6], [24.6, 40.6], [6, 53.6], [24.6, 53.6]]) B.lampAt(x, y);
      B.string(6 * T, 40.6 * T - 50, 24.6 * T, 40.6 * T - 50, { sag: 26 });
      B.string(6 * T, 53.6 * T - 50, 24.6 * T, 53.6 * T - 50, { sag: 22 });
      P('bench', 9.4, 54.4, [], 32, 6); P('bench', 21.4, 54.4, [], 32, 6);
      npcSlot(N.beat, 14, 45.6, 'dancer');
      npcSlot(N.beat, 20.6, 44.4, 'stand', { dir: 'left' });
      npcSlot(N.beat, 9.2, 48.6, 'wander', { area: [6, 42, 18, 10] });
      for (let k = 0; k < 5; k++) B.npc({ id: 'gd' + k, x: 12.6 + k * 1.2, y: 46.8 + (k % 2) * 0.8, role: 'dancer', phase: k * 2, seed: 730 + k, bubble: k === 2 ? 'note' : null });
      B.npc({ id: 'gs', x: 9.4, y: 54.7, role: 'sit', seed: 736 });
      B.npc({ id: 'gw', x: 14, y: 59.4, role: 'wander', area: [2, 58, 22, 2], seed: 737 });
      B.animal({ kind: 'cat', x: 21.4, y: 54.9, col: '#efe6d6' });
      B.animal({ kind: 'pigeon', x: 16, y: 41.4, n: 4, spread: 40 });
      B.emitter({ kind: 'note', x: 15 * T, y: 45 * T, rate: 0.7, spread: 60 });
      // maisons au sud de la cour, le long de la rue du Plateau
      B.house(2.4, 57.4, { seed: 31, w: 96, garden: false });
      B.house(19.6, 57.4, { seed: 32, w: 128, garden: false, b: { lit: true } });
      const postW = P('signpost', 3.4, 61.4, [['PLATEAU DES PLATINES', 'COUR DES GROOVES']], 6, 5);
      res(N.beat, postW, 'beats');

      // ---- ENTREPÔT DES MACHINES (plateau nord-ouest) ----
      const ware = B.building(3, 10.4, { w: 320, wallH: 76, roof: 'metal', wall: 'brick', sign: 'ENTREPÔT DES MACHINES', signStyle: 'neon', signColor: '#ff8f3a', door: 'shutter', doorW: 34, doorAt: 0.3, windows: 3, extras: ['vents', 'skylight', 'graffiti'], seed: 251, antenna: 1 });
      exp(N.mach, ware, 'modulaire', 'cours');
      studioLight(ware, '#ff8f3a');
      const gdm = SP(20.4, 10.2, ART.pdGiantDrumMachine(), 128, 18, { fps: 4 });
      B.light(gdm.x, gdm.y - 50, 120, '#ffcf7a', 0.6, { night: true });
      B.emitter({ kind: 'note', x: gdm.x, y: gdm.y - 90, rate: 0.5 });
      con(N.mach, SP(5, 14.2, ART.pdDrumMachine('808'), 46, 8, { fps: 3 }), 'boutons colorés', '808');
      con(N.mach, SP(9, 14.2, ART.pdDrumMachine('909'), 46, 8, { fps: 3 }), 'argentée', '909');
      con(N.mach, SP(13, 14.2, ART.pdDrumMachine('red'), 46, 8, { fps: 3 }), 'boutons rouges', 'rangée');
      con(N.mach, SP(17, 14.2, ART.pdDrumMachine('seq8'), 46, 8, { fps: 3 }), 'huit lumières', 'séquenceur');
      con(N.mach, SP(21, 14.2, ART.pdDrumMachine('mpc'), 46, 8, { fps: 3 }), 'seize pads', 'mpc');
      con(N.mach, SP(25, 15.2, ART.pdToolbox(), 30, 8), 'boîte à outils', 'outils');
      obj(N.mach, SP(6.4, 18.2, ART.pdDrumMachine('groove'), 46, 8, { fps: 3 }), 'boîte à rythmes', 'rythmes');
      obj(N.mach, SP(10.4, 18.6, ART.flightCase(7), 26, 8), 'pad', 'mpc');
      sec(N.mach, SP(24.6, 18.6, ART.pdSaleTag(), 18, 6), 'soldé');
      arcade(N.mach, 15.4, 18.4, '#ff8f3a');
      slot(N.mach, ['defi'], P('chalkboard', 20.4, 18.6, [5], 50, 8), ['tableau']);
      res(N.mach, P('noticeBoard', 2.8, 16.8, [12], 40, 8), 'tr-808', 'best');
      res(N.mach, P('sandwichBoard', 26.2, 12, ['MPC'], 16, 6), 'mpc', 'chop');
      res(N.mach, P('posterWall', 22.4, 5.6, [21, 64], 64, 8), 'morceaux');
      exp(N.mach, P('vending', 26, 8, ['#ff8f3a'], 22), 'cours');
      for (let k = 0; k < 4; k++) P('flightCase', 3 + k * 1.2, 20.2, [k + 1], 26, 8);
      P('cableReel', 8.2, 20.3, [], 14, 6);
      for (const [x, y] of [[2.6, 11.6], [12.2, 11.6], [27, 11.4], [12, 20.6], [17, 20.6]]) B.lampAt(x, y);
      B.string(3 * T, 11 * T - 6, 27 * T, 11 * T - 6, { sag: 20, cols: ['#ff8f3a', '#ffd84f'] });
      B.gates.push({ req: N.beat, opens: N.mach, x: 14, y: 24.2, kind: 'h', len: 128, label: dname(N.mach, 'Entrepôt des Machines') });
      npcSlot(N.mach, 11, 16, 'browse', { dir: 'up' });
      npcSlot(N.mach, 19, 16.2, 'browse', { dir: 'up' });
      npcSlot(N.mach, 23.6, 12.4, 'stand', { dir: 'left' });
      B.npc({ id: 'mw', x: 14, y: 17, role: 'wander', area: [3, 15, 22, 5], seed: 740 });
      B.npc({ id: 'mb', x: 7, y: 16, role: 'browse', dir: 'up', seed: 741 });
      B.animal({ kind: 'pigeon', x: 18, y: 6.4, n: 3, spread: 40 });
      wall(29, 0, 29.4, 22.5);

      // ---- ALLÉE DES SECTIONS (plateau nord) ----
      const bridgeF = SP(47.5, 14.04, ART.pdArchBridge(160), 1, 1, { solid: false, shadow: false });
      obj(N.arr, bridgeF, 'pont', 'arc');
      // balustrade arrière (simple ligne de bornes)
      for (let x = 45.3; x < 50; x += 1.1) P('bollard', x, 11.1, [], 6, 4, { shadow: false });
      const SEC = [['INTRO', 33, '#3fc8e0'], ['MONTÉE', 38, '#6fdc5a'], ['DROP', 51, '#ff6a5a'], ['BREAK', 55, '#7a6bff'], ['FIN', 59, '#ffb03a']];
      for (const [lbl, x, col] of SEC) {
        const w = 4 * T - 8, b = PX.buf(w, 3 * T - 10); const K = PX.rampFrom(col, 6);
        for (let j = 0; j < b.h; j++) for (let i = 0; i < w; i++) b.set(i, j, (i < 2 || j < 2 || i > w - 3 || j > b.h - 3) ? K[1] : PX.mix(K[3], K[4], ((i >> 3) + (j >> 3)) & 1 ? 0.3 : 0));
        PX.text(b, lbl, Math.round((w - PX.textWidth(lbl)) / 2), Math.round(b.h / 2) - 3, K[5]);
        B.decal(b.canvas(), x * T + 4, 11 * T + 5, 0.75);
      }
      con(N.arr, SP(41, 9.6, ART.pdStoneBlocks(), 66, 10), 'blocs');
      con(N.arr, SP(43.2, 16.8, ART.pdSpiralStair(), 30, 10), 'colimaçon');
      con(N.arr, SP(52.4, 9.4, ART.pdRevolvingDoor(), 44, 10, { fps: 4 }), 'porte tournante');
      con(N.arr, FLAT(34.6, 14.8, ART.pdWelcomeMat()), 'tapis');
      con(N.arr, P('bench', 56.4, 15.2, [], 32, 6), 'banc');
      con(N.arr, SP(58.6, 9.6, ART.pdTracingTable(), 44, 10), 'calque');
      con(N.arr, P('boombox', 39.6, 15.4, [], 24, 6), 'transition', 'montée');
      sec(N.arr, SP(51, 16.6, ART.pdCardBox(), 18, 6), 'cartes', 'boîte de cartes');
      arcade(N.arr, 33.2, 9.8, '#7cc46a');
      slot(N.arr, ['defi'], P('chalkboard', 37.8, 9.6, [2], 50, 8), ['tableau']);
      res(N.arr, P('noticeBoard', 54.6, 16.6, [6], 40, 8), 'structure', 'arrangement');
      res(N.arr, P('sandwichBoard', 60.6, 15.6, ['EDM'], 16, 6), 'edm', 'arrange');
      res(N.arr, P('morris', 32.6, 16.4, [13], 24, 10), 'song structure', 'house');
      exp(N.arr, P('posterWall', 56.4, 5.4, [29, 64], 64, 8), 'structure');
      exp(N.arr, P('phoneBooth', 60.4, 6.4, [], 22, 8), 'atelier');
      B.house(33, 6.6, { seed: 41, w: 128, garden: false, b: { lit: true, sign: 'ARRANGEURS', signStyle: 'wood' } });
      B.house(38.4, 6.4, { seed: 42, w: 96, garden: false });
      B.house(51, 6.2, { seed: 43, w: 96, garden: false });
      for (const [x, y] of [[33.2, 14.2], [44.4, 10.8], [50.6, 10.8], [61.4, 14.2], [36.6, 21], [44.8, 14.6]]) B.lampAt(x, y);
      B.string(33 * T, 11 * T, 44.4 * T, 10.8 * T - 40, { sag: 12 });
      B.string(50.6 * T, 10.8 * T - 40, 61.4 * T, 11 * T, { sag: 12 });
      B.gates.push({ req: N.daw, opens: N.arr, x: 36, y: 24.2, kind: 'h', len: 128, label: dname(N.arr, 'Allée des Sections') });
      npcSlot(N.arr, 47.6, 12.6, 'stand', { dir: 'down' });
      npcSlot(N.arr, 56, 12.8, 'wander', { area: [50, 11, 11, 3] });
      npcSlot(N.arr, 36, 12.6, 'stand', { dir: 'right' });
      B.npc({ id: 'aw', x: 40, y: 12.4, role: 'wander', area: [33, 11, 28, 3], seed: 750 });
      B.npc({ id: 'as', x: 56.4, y: 15.5, role: 'sit', seed: 751 });
      B.animal({ kind: 'duck', x: 47.4, y: 17.6, n: 2, spread: 20 });
      B.animal({ kind: 'duck', x: 47.4, y: 4, n: 2, spread: 10 });

      // ---- STUDIO D'ÉQUILIBRE (nord-est, au pied de la falaise) ----
      const studio = B.building(69, 27.4, { w: 192, wallH: 64, roofD: 30, roof: 'flat', wall: 'concrete', wallColor: '#5a5a72', sign: 'STUDIO', signStyle: 'neon', signColor: '#a66bff', door: 'double', windows: 2, extras: ['ac', 'vents', 'lights'], seed: 261 });
      exp(N.mix, studio, 'formation', 'mixage');
      studioLight(studio, '#a66bff');
      const cons = SP(81.4, 31.4, ART.pdBigConsole(), 168, 16, { fps: 3 });
      B.light(cons.x, cons.y - 40, 140, '#ffcf7a', 0.55, { night: true });
      obj(N.mix, cons, 'console', 'mixage');
      con(N.mix, SP(76, 26.2, ART.pdFaderRow(), 54, 8), 'faders');
      con(N.mix, SP(87.6, 26.2, ART.pdEqBank(), 44, 8, { fps: 3 }), 'égaliseur');
      con(N.mix, SP(68.8, 32.8, ART.pdHydraulicPress(), 46, 10, { fps: 3 }), 'presse');
      con(N.mix, SP(87.4, 32.6, ART.pdHandPump(), 22, 8, { fps: 2 }), 'pompe');
      con(N.mix, SP(72, 32.8, ART.pdSieve(), 40, 8), 'tamis');
      con(N.mix, SP(80.6, 26, ART.pdCorridor(), 58, 10), 'couloir', 'perspective');
      con(N.mix, SP(84, 26.2, ART.pdSpeakerShelf(), 50, 8), 'étagère', 'enceintes');
      sec(N.mix, SP(89.4, 29.4, ART.pdWhiteCone(), 20, 6), 'cône blanc');
      arcade(N.mix, 75.2, 32.8, '#a66bff');
      slot(N.mix, ['defi'], P('chalkboard', 67.8, 25.6, [3], 50, 8), ['tableau']);
      res(N.mix, P('noticeBoard', 88.6, 24.8, [14], 40, 8), 'guide', 'mixer');
      res(N.mix, P('sandwichBoard', 74.4, 28.6, ['MIX'], 16, 6), 'techniques', 'nuls');
      res(N.mix, P('pdDesk', 67.6, 30.4, [3], 40, 10), 'balance');
      exp(N.mix, P('phoneBooth', 90, 32.4, [], 22, 8), 'formation');
      for (const [x, y] of [[67.2, 27.8], [90.6, 27.8], [77.6, 33.4], [85.4, 33.4]]) B.lampAt(x, y);
      B.gates.push({ req: N.daw, opens: N.mix, x: 66.05, y: 30.1, kind: 'v', len: 72, label: dname(N.mix, 'Studio d\'Équilibre') });
      npcSlot(N.mix, 81.4, 32.8, 'stand', { dir: 'up' });
      npcSlot(N.mix, 70.6, 30.8, 'stand', { dir: 'right' });
      B.npc({ id: 'xw', x: 79, y: 32.8, role: 'wander', area: [67, 32, 22, 1.5], seed: 760 });
      // séparation avec le conservatoire : haie sur un muret
      hedge(66.6, 90.6, 34.2);

      // ---- TOUR DU MASTERING (sommet nord-est) ----
      const tower = B.building(76.6, 9, { w: 160, wallH: 124, roof: 'flat', wall: 'brick', door: 'double', windows: 2, seed: 271, antenna: 1, extras: ['lights'] });
      const vu = B.sprite(tower.x / T, 9.06, ART.pdVuMeter(64), { solid: false, shadow: false, fps: 3 });
      B.light(vu.x, vu.y - 100, 110, '#ffcf7a', 0.8, { night: true, flicker: 0.04 });
      B.light(tower.x, 9 * T - 180, 30, '#ff4a4a', 0.9, { flicker: 0.5 });
      obj(N.master, vu, 'vumètre', 'grand');
      exp(N.master, tower, 'stage', 'formation');
      con(N.master, SP(84.8, 6.4, ART.pdGauge(), 12, 6, { fps: 2 }), 'jauge');
      con(N.master, SP(71.4, 15.6, ART.pdSpiritLevel(), 56, 8), 'niveau à bulle', 'bulle');
      con(N.master, SP(77.2, 17.6, ART.pdLowCeiling(), 60, 8), 'plafond');
      con(N.master, SP(86.4, 15.2, ART.pdSuitcase(), 34, 8), 'valise');
      con(N.master, SP(68.8, 19.4, ART.pdCrackedSpeaker(), 26, 8), 'fissuré');
      con(N.master, SP(81.4, 19.4, ART.pdOpenWindow(), 40, 8), 'fenêtre');
      con(N.master, SP(88, 9.6, ART.pdGoldSand(), 26, 6, { fps: 3 }), 'sable doré', 'grain');
      sec(N.master, SP(75.2, 6.2, ART.pdCD(), 18, 6, { fps: 3 }), 'disque argenté', 'argenté');
      arcade(N.master, 74.4, 14.4, '#ffd84f');
      slot(N.master, ['defi'], P('chalkboard', 84.6, 18.6, [4], 50, 8), ['tableau']);
      res(N.master, P('noticeBoard', 67.6, 14.2, [16], 40, 8), 'lufs', 'guide');
      res(N.master, P('sandwichBoard', 90, 19.4, ['LUFS'], 16, 6), 'loud', 'lufs');
      res(N.master, P('morris', 80.6, 14.6, [15], 24, 10), 'mastering', 'débutants');
      exp(N.master, P('phoneBooth', 89.6, 13.6, [], 22, 8), 'stage');
      for (const [x, y] of [[76.2, 9.6], [83.6, 9.6], [67.2, 18.6], [74.4, 20.4], [90.4, 16.4]]) B.lampAt(x, y);
      B.gates.push({ req: N.mix, opens: N.master, x: 86.5, y: 24.2, kind: 'h', len: 96, label: dname(N.master, 'Tour du Mastering') });
      npcSlot(N.master, 79.6, 10.4, 'stand', { dir: 'down' });
      npcSlot(N.master, 72.4, 18, 'wander', { area: [67, 14, 20, 6] });
      B.npc({ id: 'tw', x: 82, y: 16, role: 'wander', area: [67, 14, 22, 6], seed: 770 });
      B.animal({ kind: 'pigeon', x: 80, y: 6, n: 4, spread: 50 });
      // projecteurs depuis le sommet
      for (const [k, col] of [[0, '#ffd84f'], [1, '#52f2ff']]) B.light(tower.x, 4 * T, 70, col, 1.1, { night: true, move: t => ({ x: tower.x + Math.sin(t * 0.7 + k * 3) * 200, y: 6 * T + Math.cos(t * 0.9 + k) * 90 }) });

      // ---- CONSERVATOIRE DES ACCORDS (est, au-delà du canal) ----
      const cons2 = B.building(69, 44.6, { w: 352, wallH: 84, roof: 'slate', roofRamp: 'roofS', wall: 'plaster', wallColor: '#d8c8a8', sign: 'CONSERVATOIRE', signStyle: 'board', signColor: '#5a2a3a', door: 'double', doorW: 28, windows: 5, flowerbox: 1, extras: ['banner', 'plants'], seed: 281, chimney: 1 });
      exp(N.harmo, cons2, 'cours', 'accords');
      studioLight(cons2);
      const piano = SP(79, 51.8, ART.pdGrandPiano(), 80, 14);
      obj(N.harmo, SP(73.4, 49, ART.pdUprightPiano(), 44, 10), 'piano droit', 'piano');
      B.light(piano.x, piano.y - 30, 90, '#ffcf7a', 0.5, { night: true });
      B.emitter({ kind: 'note', x: piano.x, y: piano.y - 60, rate: 0.8, spread: 20 });
      slot(N.harmo, ['ressource', 'experience'], piano, ['piano', 'accords']);
      con(N.harmo, SP(85.6, 49.6, ART.pdScaleSteps(), 76, 10), 'sept marches', 'escalier');
      con(N.harmo, SP(71.4, 54.4, ART.pdBricks3(), 30, 8), 'trois briques', 'briques');
      con(N.harmo, SP(86, 54.6, ART.pdWheel4(), 26, 8, { fps: 2 }), 'quatre rayons', 'roue');
      con(N.harmo, SP(69.2, 40.6, ART.pdOrgan(), 46, 10), 'orgue');
      con(N.harmo, SP(79.6, 56.6, ART.pdCello(), 50, 8), 'violoncelle');
      con(N.harmo, SP(75.4, 55.6, ART.pdBirdcage(), 12, 6, { fps: 2 }), 'oiseau');
      con(N.harmo, SP(88.4, 41.2, ART.pdLockedKeys(), 46, 8), 'cadenassées', 'clavier');
      sec(N.harmo, SP(90.2, 47.6, ART.pdTuningFork(), 16, 6), 'diapason');
      arcade(N.harmo, 68.6, 47.2, '#7cc46a');
      slot(N.harmo, ['defi'], P('chalkboard', 83.6, 40.6, [6], 50, 8), ['tableau']);
      res(N.harmo, P('noticeBoard', 74.2, 40.4, [10], 40, 8), 'chords', 'accords');
      res(N.harmo, P('sandwichBoard', 79.4, 40.8, ['DO MI'], 16, 6), 'learning');
      exp(N.harmo, P('morris', 68.8, 51.6, [17], 24, 10), 'cours');
      for (const [x, y] of [[69.8, 46], [88.6, 46], [70, 56.2], [88.6, 56.2], [78, 39.6]]) B.lampAt(x, y);
      B.string(70 * T, 46 * T - 50, 88.6 * T, 46 * T - 50, { sag: 24 });
      B.gates.push({ req: N.daw, opens: N.harmo, x: 66.05, y: 37.1, kind: 'v', len: 72, label: dname(N.harmo, 'Conservatoire des Accords') });
      npcSlot(N.harmo, 79, 49.4, 'stand', { dir: 'down' });
      npcSlot(N.harmo, 84, 52.4, 'stand', { dir: 'left' });
      npcSlot(N.harmo, 74, 52, 'wander', { area: [70, 47, 18, 8] });
      B.npc({ id: 'hs1', x: 76.6, y: 53.8, role: 'sit', seed: 780 });
      B.npc({ id: 'hd', x: 82.4, y: 53, role: 'dancer', seed: 781, bubble: 'heart' });
      B.npc({ id: 'hw2', x: 78, y: 42, role: 'wander', area: [67, 38, 23, 3], seed: 782 });
      B.animal({ kind: 'duck', x: 86.4, y: 60, n: 3, spread: 30 });
      B.animal({ kind: 'cat', x: 71.4, y: 56, col: '#7a4a2a' });
      // jardin du conservatoire : maisons au sud
      B.house(68, 61, { seed: 51, w: 128, garden: false }); B.house(75, 61.2, { seed: 52, w: 96, garden: false, b: { lit: true } });
      B.decal(ART.vegPatch(96, 48, 9), 78.6 * T, 58.2 * T, 1);
      P('bench', 82.6, 56.4, [], 32, 6);

      // ---- canal : cascade, rambardes, pont du tram ----
      const wfF = ART.waterfall(64, 3 * T);
      B.ent({ type: 'sprite', x: 64.5 * T, y: 24 * T + 10, frames: wfF, fps: 8, ax: 1.5 * T, ay: 64 + 10, z: 40 });
      B.emitter({ kind: 'smoke', x: 64.5 * T, y: 24 * T + 6, rate: 3 });
      { const b = PX.buf(5 * T, 22); for (let x = 0; x < b.w; x++) for (let y = 0; y < 22; y++) b.set(x, y, y < 4 || y > 17 ? RAMPS_STONE(x, y, 0.75) : RAMPS_STONE(x, y, 0.4 + ((x >> 3) & 1) * 0.06)); B.decal(b.canvas(), 62 * T, 62 * T - 2, 1); }
      for (const [y0, y1] of [[24.6, 27.6], [30.6, 34.4], [37.6, 61.4]]) for (let y = y0; y < y1; y += 1.3) { if (!(y > 42 && y < 47.6) && !(y > 50 && y < 55) && y > 26) P('bollard', 61.9, y, [], 6, 4, { shadow: false }); if (y > 37) P('bollard', 66.3, y, [], 6, 4, { shadow: false }); }
      B.animal({ kind: 'duck', x: 64.4, y: 46, n: 3, spread: 30 });
      B.animal({ kind: 'duck', x: 64.4, y: 55, n: 2, spread: 30 });

      // ---- sorties ----
      R.exits.push({ x: 0, y: 57, w: 2, h: 5, to: 'musique-mixer', label: 'Plateau des Platines' });
      R.exits.push({ x: 46, y: 66, w: 6, h: 2, to: 'musique-son', label: 'Rivage des Ondes' });
      R.spawn = { x: 46 * T, y: 60.6 * T };

      // ---- quartiers ----
      B.zone({ x: 22, y: 57, w: 40, h: 10, name: 'Arrêt du Faubourg', node: N.root });
      B.zone({ x: 30, y: 38, w: 32, h: 19, name: dname(N.root, 'Place du Premier Morceau'), node: N.root });
      B.zone({ x: 30, y: 24, w: 33, h: 14, name: dname(N.daw, 'Atelier du Logiciel'), node: N.daw });
      B.zone({ x: 0, y: 24, w: 30, h: 33, name: dname(N.beat, 'Cour des Grooves'), node: N.beat });
      B.zone({ x: 0, y: 0, w: 29, h: 24, name: dname(N.mach, 'Entrepôt des Machines'), node: N.mach });
      B.zone({ x: 30, y: 0, w: 33, h: 24, name: dname(N.arr, 'Allée des Sections'), node: N.arr });
      B.zone({ x: 66, y: 24, w: 26, h: 10, name: dname(N.mix, 'Studio d\'Équilibre'), node: N.mix });
      B.zone({ x: 66, y: 0, w: 26, h: 24, name: dname(N.master, 'Tour du Mastering'), node: N.master });
      B.zone({ x: 66, y: 35, w: 26, h: 33, name: dname(N.harmo, 'Conservatoire des Accords'), node: N.harmo });

      // ---- câbles tendus entre les toits, poteaux, linge ----
      cable(5, 28.6, 12, 28.6); cable(20, 28.2, 31.5, 28.8); cable(34.5, 28.8, 41, 28.4, 20); cable(49, 28.6, 51.5, 28.6, 8); cable(55, 28.6, 57, 29.4, 8);
      cable(58, 43.6, 58, 50.8, 10); cable(62, 47, 62, 28.6, 30);
      cable(10, 6.6, 22, 6.2, 18); cable(70, 24, 76, 24.6); cable(28, 54.2, 33, 41.4, 24);
      B.poles([[1.6, 57.8], [9, 57.6], [17.6, 57.8], [23.4, 57.6]]);
      B.poles([[27.6, 33.4], [27.6, 24.8]]);
      B.poles([[67, 37.6], [77, 37.6], [90.4, 37.6]]);
      B.sprite(13, 56.4, ART.laundry(4), { sw: 4, sh: 4, shadow: false });
      B.sprite(73, 59.4, ART.laundry(6), { sw: 4, sh: 4, shadow: false });
      // fumées de cheminées et braseros d'atelier
      for (const [x, y] of [[8.8, 26.4], [33.6, 28.2], [79.4, 39]]) B.emitter({ kind: 'smoke', x: x * T, y: y * T, rate: 0.6 });
      const fire = B.sprite(26.2, 26.6, { frames: ART.campfire().map(o => o.cv), glows: ART.campfire().map(o => o.glow), w: 24, h: 26, ax: 12, ay: 24 }, { fps: 8, sw: 18, sh: 8 });
      B.light(fire.x, fire.y - 10, 100, '#ff9a4a', 0.85, { flicker: 0.12 });
      B.emitter({ kind: 'fire', x: fire.x, y: fire.y - 12, rate: 3 });
      con(N.beat, fire, 'groove', 'feu');
      B.npc({ id: 'f1', x: 24.8, y: 26.9, role: 'sit', seed: 790 }); B.npc({ id: 'f2', x: 27.6, y: 27, role: 'sit', seed: 791 });
      B.house(2.4, 28.4, { seed: 61, w: 96, garden: false }); B.house(19.4, 28, { seed: 62, w: 96, garden: false });
      P('barrel', 24.4, 28.4, [], 14, 6); P('crate', 22.6, 25.6, [3], 22, 6);

      // pied et haut de falaise : rochers, buissons
      for (let x = 1; x < W - 1; x++) {
        if ((x >= 11 && x <= 17) || (x >= 33 && x <= 39) || (x >= 84 && x <= 89) || (x >= 61 && x <= 76)) continue;
        const e = edgeY[x];
        if (rng() < 0.2) B.sprite(x + rng() * 0.6, e + 2.4, ART.rock(rng.int(1, 30), rng.int(5, 8)), { sw: 12, sh: 5, shadow: false });
        if (rng() < 0.22) B.bush(x + 0.5, e - 0.3, { r: rng.int(8, 11), wide: 1.2, kind: rng() < 0.3 ? 'leafB' : 'leaf' });
      }



      // ---- compléments : marché, véhicules, fontaines ----
      for (const [x, c] of [[37.2, '#c0405a'], [41.2, '#2f6f9a']]) SP(x, 42.4, ART.stall(c), 52, 12);
      const ft = SP(40.6, 55.4, ART.foodTruck('#7cc46a', 'CAFÉ'), 88, 14);
      B.emitter({ kind: 'smoke', x: ft.x - 30, y: ft.y - 62, rate: 1 }); B.light(ft.x - 5, ft.y - 24, 70, '#ffcf7a', 0.6, { night: true });
      B.npc({ id: 'pq1', x: 41.6, y: 56.6, role: 'stand', dir: 'up', seed: 714 }); B.npc({ id: 'pq2', x: 42.6, y: 56.8, role: 'stand', dir: 'up', seed: 715 });
      const fnt = SP(51.4, 52, ART.fountain(), 60, 20, { fps: 6 }); B.light(fnt.x, fnt.y - 20, 60, '#9fe8ff', 0.4, { night: true });
      SP(19.6, 13.4, ART.van('#e25a5a'), 70, 14); SP(25.8, 19.6, ART.van('#3fa7a0'), 70, 14);
      P('car', 3.6, 20.2, ['#ffd84f', 5], 56, 12);
      SP(70.4, 21.2, ART.van('#7a5ad8'), 70, 14);
      SP(22.4, 52.4, ART.stall('#ffb03a'), 52, 12); B.npc({ id: 'gst', x: 22.4, y: 53.4, role: 'stand', dir: 'up', seed: 738 });
      SP(87.8, 44.2, ART.stall('#5a2a3a'), 52, 12);
      for (let x = 35; x < 58; x += 4.6) if (x < 43 || x > 49.5) B.tree(x, 39.6, { r: 28, kind: 'leaf' });
      for (let y = 41; y < 55; y += 3.4) if (y < 45 || y > 49.5) B.tree(31.4, y, { r: 30 });
      /* ================= MOBILIER D'APPOINT ================= */
      // petits objets semés sur les sols pavés, loin des allées principales et des objets porteurs
      const lanes = [[44, 37, 4, 31], [0, 33.6, 63, 3.4], [12, 20, 4, 18], [34, 20, 4, 18], [59, 25, 4, 9], [0, 57.6, 63, 3.2], [33, 11, 29, 3], [84, 20, 4, 6], [79, 9, 5, 5], [66, 35, 13, 2], [77, 35, 2, 12], [13, 37, 2, 5], [46.5, 58, 4, 10]];
      const big = R.ents.filter(e => e.type === 'sprite' && !e.building && (e.cv || (e.frames && e.frames[0])) && ((e.cv || e.frames[0]).width > 34 || (e.z || 0) < -100));
      const nearBig = (x, y) => big.some(e => { const c = e.cv || e.frames[0]; const X = x * T, Y = y * T, x0 = e.x - e.ax - 18, x1 = e.x - e.ax + c.width + 18; return X > x0 && X < x1 && Y > e.y - Math.max(30, (e.z || 0) < -100 ? c.height : c.height * 0.5) - 6 && Y < e.y + 44; });
      const busy = (x, y) => nearBig(x, y) || S.some(s => Math.hypot(s.ent.x / T - x, s.ent.y / T - y) < 1.6) || npcSlots.some(n => Math.hypot(n.x - x, n.y - y) < 1.4) || R.exits.some(e => x > e.x - 2 && x < e.x + e.w + 2 && y > e.y - 2 && y < e.y + e.h + 2);
      const KIT = [
        (x, y) => P('pot', x, y, [rng.int(1, 12)], 12, 6),
        (x, y) => P('bench', x, y, [], 32, 6),
        (x, y) => P('bike', x, y, [rng.pick(['#e25a5a', '#52f2ff', '#ffd84f', '#7cc46a'])], 26, 6),
        (x, y) => P('crate', x, y, [rng.int(1, 90)], 22, 6),
        (x, y) => P('barrel', x, y, [], 14, 6),
        (x, y) => P('trash', x, y, [], 12, 6),
        (x, y) => P('flightCase', x, y, [rng.int(1, 9)], 26, 8),
        (x, y) => P('cafeTable', x, y, [rng.pick(['#e25a5a', '#3fa7a0', '#ffd84f', '#7a5ad8'])], 24, 8),
        (x, y) => B.bush(x, y, { r: rng.int(9, 12), flowers: rng() < 0.5 ? { p: 0.3, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8']))] } : null }),
        (x, y) => B.tree(x, y, { r: rng.int(26, 34), kind: rng() < 0.25 ? 'leafP' : 'leaf' }),
        (x, y) => P('cableReel', x, y, [], 14, 6),
        (x, y) => P('scooter', x, y, [rng.pick(['#ff8fb0', '#52f2ff', '#ffd84f'])], 24, 6)
      ];
      const furnish = (x, y, w, h, n, picks, minD = 2.6) => B.scatter(x, y, w, h, n, minD, (tx, ty) => {
        if (lanes.some(l => tx > l[0] - 0.6 && tx < l[0] + l[2] + 0.6 && ty > l[1] - 0.4 && ty < l[1] + l[3] + 1)) return;
        if (busy(tx, ty)) return;
        KIT[rng.pick(picks)](tx, ty);
      }, [M.PLAZA, M.COBBLE, M.BRICKP, M.GRAVEL, M.ASPHALT, M.GRASS]);
      furnish(30, 38, 32, 18, 40, [0, 0, 1, 2, 5, 7, 8, 8, 9, 9, 11], 2.1);
      furnish(4, 38, 23, 16, 30, [0, 1, 2, 3, 8, 9, 9, 11], 2.1);
      furnish(2, 11, 25, 10, 26, [3, 3, 4, 6, 6, 10, 0], 2.1);
      furnish(67, 13, 23, 8, 20, [0, 1, 3, 6, 8, 9], 2.1);
      furnish(67, 24, 24, 10, 8, [0, 6, 10, 8]);
      furnish(67, 38, 24, 19, 14, [0, 1, 8, 9, 7]);
      furnish(30, 24, 33, 9, 10, [0, 3, 4, 6, 10, 8]);
      furnish(24, 58, 39, 4, 8, [0, 1, 2, 5]);
      furnish(33, 1, 29, 21, 12, [1, 8, 9, 0]);
      furnish(0, 24, 30, 9, 8, [0, 2, 4, 8, 9]);

      /* ================= VÉGÉTATION ================= */
      B.forestFill(0.62, ['leaf', 'leaf', 'leafB', 'leaf']);
      // arbres d'alignement et jardinets
      for (const [x, y] of [[3, 39.4], [3, 49], [27.6, 44], [27.6, 50], [66.8, 44], [90.4, 52], [31, 20.4], [61.6, 18.6], [2.4, 22.6], [41.4, 20.2], [56, 20.4], [67.4, 9], [70, 4], [63.2, 21.2]]) B.tree(x, y, { r: rng.int(30, 40), kind: rng() < 0.2 ? 'leafP' : 'leaf' });
      B.scatter(2, 2, W - 4, H - 6, 90, 2.4, (x, y) => {
        const r = rng();
        if (r < 0.5) B.tree(x, y, { kind: rng() < 0.12 ? 'leafP' : rng() < 0.25 ? 'leafB' : 'leaf', r: rng.int(30, 44) });
        else if (r < 0.88) B.bush(x, y, { r: rng.int(9, 13), flowers: rng() < 0.3 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 20), rng.int(6, 9)), { sw: 14, sh: 6, shadow: false });
      });
      for (let i = 0; i < 900; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST) continue;
        if (rng() < 0.8) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.3); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.7 + rng() * 0.6, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
  /* pierre de pont pour les décalques */
  function RAMPS_STONE(x, y, v) { return PX.rampPick(PX.RAMPS.stoneW, Math.max(0, Math.min(1, v + (PX.hash2(x >> 2, y >> 2, 3) - 0.5) * 0.1)), x, y); }
})();
