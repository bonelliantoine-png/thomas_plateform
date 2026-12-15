/* Région « Massif des Mille Sentiers » : branche Terrain et technique de la planète Trail.
   On monte en altitude en même temps que dans l'arbre : carrefour (0) → bois et forêt (0) → raidillon et
   dégringolade (2) → pierrier, combe nocturne, alpages (4) → arêtes enneigées (8). */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = {
    root: 'trail-terrain', marche: 'trail-terrain-marche', foret: 'trail-terrain-foret', cotes: 'trail-terrain-cotes',
    descente: 'trail-terrain-descente', tech: 'trail-terrain-descente-technique', montagne: 'trail-terrain-montagne',
    nuit: 'trail-terrain-nuit', sky: 'trail-terrain-skyrunning'
  };
  REG['trail-terrain'] = {
    id: 'trail-terrain', planet: 'trail', branch: 'terrain', name: 'Massif des Mille Sentiers', nodes: N,
    games: { 'trail-terrain': 'pace-estimate', 'trail-terrain-marche': 'pack-bag', 'trail-terrain-foret': 'tap-tempo', 'trail-terrain-cotes': 'pace-estimate', 'trail-terrain-descente': 'contour-read', 'trail-terrain-descente-technique': 'contour-read', 'trail-terrain-montagne': 'pack-bag', 'trail-terrain-nuit': 'pack-bag', 'trail-terrain-skyrunning': 'contour-read' },
    build() {
      const W = 96, H = 80;
      const B = WORLD.builder({ id: 'trail-terrain', planet: 'trail', branch: 'terrain', name: 'Massif des Mille Sentiers', W, H, seed: 9191 });
      const R = B.R, rng = B.rng, T = TER.T;
      const S = B.slots = []; const slot = (node, kinds, ent, tags = []) => { S.push({ node, kinds, ent, tags }); return ent; };
      const npcSlots = B.npcSlots = []; const npcSlot = (node, x, y, role = 'stand', o = {}) => npcSlots.push(Object.assign({ node, x, y, role }, o));
      const HIKE = (x, y, lines) => B.prop('hikeSign', x, y, [lines], { sw: 6, sh: 5 });

      /* ============ SOLS ET RELIEF ============ */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x, H - 1 - y); if (e < 2 + PX.fbm(x / 6, y / 6, 31, 2) * 4) B.set(x, y, M.FOREST); }
      // niveaux : 2 (bande médiane), 4 (hauts), 6 (bosse du sommet, mur entre combe et alpages), 8 (arêtes)
      const e2 = [], e4 = [];
      for (let x = 0; x < W; x++) {
        const a = 40 + Math.round(PX.fbm(x / 6, 3, 7, 2) * 3) - (x > 64 ? 4 : 0);
        const b = 21 + Math.round(PX.fbm(x / 5, 8, 7, 2) * 3);
        e2.push(a); e4.push(b);
        B.heightRect(x, 0, 1, a, 2); B.heightRect(x, 0, 1, b, 4);
      }
      B.heightRect(46, 0, 5, 22, 6);
      B.heightRect(62, 6, 10, 8, 6);
      B.heightRect(80, 0, 16, 18, 8);
      // bois et forêt : sol de sous-bois
      B.blob(16, 60, 13, 11, M.FOREST, 0.3, [M.GRASS]);
      B.blob(46, 50, 18, 9, M.FOREST, 0.3, [M.GRASS]);
      B.blob(42, 54, 5, 3, M.SAND, 0.4); B.blob(54, 47, 4, 2.4, M.SAND, 0.4);
      // lac de séparation sur la bande médiane
      for (let x = 44; x < 67; x++) B.heightRect(x, 20, 1, e2[x] - 20, 4);
      B.blob(55.5, 30, 9.5, 6.5, M.WATER, 0.22);
      B.blob(55.5, 30, 12, 8.5, M.MEADOW, 0.25, [M.GRASS]);
      B.blob(55.5, 30, 9.5, 6.5, M.WATER, 0.22);
      // carrefour (sud)
      B.rect(30, 66, 30, 9, M.GRAVEL);
      B.path([[44, 80], [44, 71]], 3, M.ASPHALT);
      B.rect(38, 70, 12, 6, M.GRAVEL);
      B.blob(36, 69, 2, 1.2, M.MUD, 0.3);
      // sentiers
      B.path([[44, 66], [44, 58], [40, 52], [36, 46], [30, 42.5]], 2.4, M.DIRT);   // forêt → escalier de la Dégringolade
      B.path([[44, 58], [54, 56], [64, 55], [74, 56], [80, 54]], 2.4, M.DIRT);      // forêt → Raidillon
      B.path([[30, 70], [20, 66], [12, 62], [6, 60], [0, 60]], 2.2, M.DIRT);        // carrefour → bois → sortie ouest
      B.path([[20, 66], [22, 56], [16, 50], [10, 46]], 1.8, M.DIRT);
      B.path([[80, 54], [82, 47], [80, 41], [82, 37]], 2.2, M.DIRT);               // raidillon bas
      B.path([[82, 34], [84, 30], [82, 26], [83, 23]], 2.2, M.DIRT);               // raidillon haut
      // lacets de la Dégringolade (bande 2)
      B.path([[30, 38.5], [14, 37], [8, 33.5], [22, 31.5], [34, 29], [24, 26.5], [14, 25]], 1.5, M.DIRT);
      // hauts : pierrier, combe, alpages, arêtes
      B.blob(14, 11, 11, 8, M.SCREE, 0.3); B.blob(9, 6, 5, 3, M.ROCK, 0.4);
      B.blob(36, 12, 9, 8, M.FOREST, 0.2);
      B.path([[14, 20], [16, 14], [12, 8], [18, 4]], 1.8, M.DIRT);
      B.path([[34, 20], [36, 14], [40, 8]], 1.8, M.DIRT);
      B.blob(66, 22, 13, 8, M.MEADOW, 0.3); B.blob(58, 10, 6, 4, M.MEADOW, 0.3);
      B.path([[83, 21], [74, 18], [66, 16], [64, 14.5], [70, 12]], 2, M.DIRT);
      B.rect(80, 0, 16, 18, M.SNOW); B.blob(88, 8, 8, 9, M.ROCK, 0.35); B.path([[82, 17], [86, 12], [90, 6], [93, 2]], 1.6, M.SNOW);
      B.blob(74, 6, 4, 3, M.SNOW, 0.4);
      // sortie est (crêtes de la prudence)
      B.path([[76, 18], [90, 20], [96, 20]], 2, M.DIRT);

      /* escaliers */
      B.stairs(29, e2[29], 3, 2);           // forêt → Dégringolade (2)
      B.stairs(81, e2[81], 3, 2);           // Raidillon bas → haut (2)
      B.stairs(15, e4[15], 3, 2);           // Dégringolade → Pierrier (4)
      B.stairs(33, e4[33], 3, 2);           // Dégringolade → Combe (4)
      B.stairs(82, e4[82], 3, 2);           // Raidillon → Alpages (4)
      B.stairs(65, 14, 2, 2);               // Alpages → bosse du sommet (6)
      B.stairs(82, 18, 2, 4);               // Alpages → Arêtes (8)

      /* ============ CARREFOUR DES SENTIERS (racine) ============ */
      const bus = B.prop('busStop', 52, 71, [], { sw: 66, sh: 8 });
      slot(N.root, ['experience', 'concept'], bus, ['route', 'borne route-sentier', 'navette']);
      B.prop('car', 40, 72.2, ['#4f7fe0', 5], { sw: 56, sh: 12 }); B.prop('car', 46, 74.4, ['#e8a040', 6], { sw: 56, sh: 12 });
      B.sprite(35, 74.2, ART.van('#3f7a55'), { sw: 70, sh: 14 });
      const lastSign = B.prop('signpost', 48, 67.2, [['FIN DE ROUTE', 'SENTIERS']], { sw: 6, sh: 5 });
      slot(N.root, ['concept'], lastSign, ['borne route-sentier', 'route', 'panneau']);
      const hk = HIKE(40.4, 66.6, [['FORÊT', '0H20'], ['ALPAGES', '2H40'], ['ARÊTES', '4H10']]);
      slot(N.root, ['concept', 'ressource'], hk, ['panneau', 'temps']);
      const board = B.prop('noticeBoard', 33.6, 67.2, [21], { sw: 40, sh: 8 });
      slot(N.root, ['ressource', 'experience'], board, ['carte', 'tuto', 'sortie']);
      const loupe = B.prop('magnifier', 55.4, 66.6, [], { sw: 20, sh: 8 });
      slot(N.root, ['concept'], loupe, ['loupe géante', 'empreintes', 'lire']);
      B.decal(ART.puddle(9), 35 * T, 68.6 * T, 0.9);
      const mud = B.sprite(36.2, 69.6, { cv: ART.icon('concept'), w: 11, h: 11, ax: 5, ay: 11 }, { solid: false, shadow: false });
      mud.hidden = true; slot(N.root, ['concept'], mud, ['flaque de boue', 'boue']);
      const pg = B.sprite(22.4, 69.6, ART.pastureGate(), { sw: 4, sh: 4, shadow: false });
      slot(N.root, ['concept', 'secret'], pg, ['barrière de pâturage', 'barrière', 'troupeau']);
      const lacet = B.prop('logPile', 58.6, 69.4, [2], { sw: 40, sh: 8 });
      slot(N.root, ['concept'], lacet, ['lacet barré de branches', 'raccourci', 'branches']);
      const fnt = B.sprite(30.8, 72.6, { frames: ART.fountainStone(), w: 48, h: 44, ax: 24, ay: 41 }, { fps: 5, sw: 40, sh: 10 });
      slot(N.root, ['concept', 'experience'], fnt, ['eau', 'source', 'empreintes serrées']);
      const chest0 = B.prop('chest', 57.6, 73.8, ['#e6c06a'], { sw: 18, sh: 6 }); slot(N.root, ['objet'], chest0);
      const arc0 = B.prop('arcade', 50.4, 67, ['#7cc46a'], { sw: 22, sh: 8 }); slot(N.root, ['jeu'], arc0, ['jeu']);
      const chalk0 = B.prop('chalkboard', 38, 76.4, [7], { sw: 50, sh: 8 }); slot(N.root, ['defi'], chalk0, ['quiz']);
      for (const [x, y] of [[31, 66.6], [59.4, 66.6], [42, 76.4], [52, 76.6]]) B.lampAt(x, y);
      npcSlot(N.root, 45.6, 68.4, 'stand', { dir: 'down' }); npcSlot(N.root, 33, 70.4, 'stand', { dir: 'right' }); npcSlot(N.root, 54.4, 69.6, 'browse', { dir: 'up' });
      B.npc({ id: 'tc1', x: 41, y: 69, role: 'wander', area: [31, 67, 28, 7], seed: 801, look: Object.assign(ART.randomLook(801), { backpack: '#e25a5a' }) });
      B.npc({ id: 'tc2', x: 50, y: 73, role: 'stand', dir: 'up', seed: 802 });
      B.npc({ id: 'tcr', x: 44, y: 62, role: 'run', speed: 105, seed: 803, route: [[44, 64], [44, 58], [54, 56], [64, 55], [54, 56], [44, 58]] });
      B.animal({ kind: 'cow', x: 18, y: 72, col: '#f3ead6' }); B.animal({ kind: 'cow', x: 14, y: 70.6 });

      /* ============ BOIS DES MARCHEURS ============ */
      const post = B.prop('signpost', 18.6, 64.2, [['CARREFOUR', 'BOIS', 'FORÊT']], { sw: 6, sh: 5 });
      slot(N.marche, ['concept'], post, ['poteau', 'panneau des temps de marche', 'temps']);
      const hk2 = HIKE(10.6, 60.8, [['BOUCLE DU BOIS', '1H00']]);
      slot(N.marche, ['concept', 'ressource'], hk2, ['panneau des temps de marche', 'temps']);
      const tp1 = B.prop('trailPost', 14, 61.4, [['#e8402e', '#f3ead6']], { sw: 6, sh: 4, shadowW: 4 }); slot(N.marche, ['concept'], tp1, ['tronc peint blanc et rouge', 'balisage', 'peint']);
      const bb = B.prop('bench', 24.6, 58.8, [], { sw: 32, sh: 6 }); slot(N.marche, ['concept'], bb, ['banc moussu', 'pause', 'banc']);
      const bm = B.prop('minuteStone', 9.6, 52.4, [3], { sw: 12, sh: 6 }); slot(N.marche, ['concept'], bm, ['borne de parcelle', 'borne']);
      const stick = B.prop('flag', 6.4, 47.6, ['#7cc46a', ''], { sw: 4, sh: 4, fps: 3 }); slot(N.marche, ['concept'], stick, ['bâton de noisetier', 'bâton']);
      const shoes = B.prop('chest', 22.4, 52.2, ['#8a5a3a'], { sw: 18, sh: 6 }); slot(N.marche, ['objet', 'concept'], shoes, ['souliers de randonnée', 'chaussures']);
      const arc1 = B.prop('arcade', 26, 62.4, ['#ffd84f'], { sw: 22, sh: 8 }); slot(N.marche, ['jeu'], arc1, ['jeu']);
      const chalk1 = B.prop('chalkboard', 12.6, 55.4, [9], { sw: 50, sh: 8 }); slot(N.marche, ['defi'], chalk1, ['quiz']);
      const nb1 = B.prop('noticeBoard', 4.8, 56, [31], { sw: 40, sh: 8 }); slot(N.marche, ['experience', 'ressource'], nb1, ['sortie', 'rando']);
      const tent1 = B.sprite(17.4, 47.6, ART.tent('#e8a040'), { sw: 56, sh: 14 }); slot(N.marche, ['experience', 'secret'], tent1, ['bivouac', 'sortie', 'nature']);
      const lp1 = B.prop('logPile', 25.6, 66.2, [4], { sw: 40, sh: 8 }); slot(N.marche, ['ressource', 'concept'], lp1, ['bois', 'guide']);
      npcSlot(N.marche, 16.4, 63, 'stand', { dir: 'right' }); npcSlot(N.marche, 21, 57, 'wander', { area: [6, 48, 20, 16] }); npcSlot(N.marche, 8, 58.6, 'stand', { dir: 'right' });
      B.npc({ id: 'mw1', x: 14, y: 58, role: 'wander', area: [5, 47, 22, 18], seed: 811, look: Object.assign(ART.randomLook(811), { hat: 'bucket', backpack: '#3f7a55' }) });
      B.npc({ id: 'mw2', x: 22, y: 60, role: 'wander', area: [5, 47, 22, 18], seed: 812 });

      /* ============ FORÊT DES RACINES (gardée par la racine) ============ */
      const oak = B.tree(46, 48.8, { r: 64, kind: 'leaf', seed: 77, trunkH: 26 });
      slot(N.foret, ['concept'], oak, ['racine en arceau', 'racines', 'chêne']);
      const fan = B.prop('flag', 40.2, 53, ['#ffd84f', 'EG'], { sw: 4, sh: 4, fps: 3 });
      const lakeT = B.prop('telescope', 47.4, 24.6, [], { sw: 14, sh: 6 }); slot(N.montagne, ['concept', 'secret'], lakeT, ['lac', 'regarder']);
      B.animal({ kind: 'duck', x: 55, y: 30, n: 3, spread: 60 }); slot(N.foret, ['concept'], fan, ['fanion', 'effort égal']);
      const km = B.prop('minuteStone', 37.4, 49.8, [7], { sw: 12, sh: 6 }); slot(N.foret, ['concept'], km, ['borne kilométrique moussue', 'borne']);
      const gres = B.sprite(52.6, 51.4, ART.rock(41, 16), { sw: 28, sh: 10 }); slot(N.foret, ['concept'], gres, ['bosse de grès', 'grès', 'rocher']);
      const dune = B.sprite(42.6, 54.6, { cv: ART.icon('concept'), w: 11, h: 11, ax: 5, ay: 11 }, { solid: false, shadow: false }); dune.hidden = true; slot(N.foret, ['concept'], dune, ['dune de sable blond', 'sable']);
      const souche = B.prop('stump', 56.6, 48.4, [5], { sw: 14, sh: 6 }); slot(N.foret, ['concept', 'secret'], souche, ['souche renversée', 'souche']);
      const fall = B.sprite(34, 45.6, ART.fallenTree(), { sw: 84, sh: 8 }); slot(N.foret, ['concept', 'secret'], fall, ['tronc', 'arbre couché']);
      const arc2 = B.prop('arcade', 49.8, 56.2, ['#52f2ff'], { sw: 22, sh: 8 }); slot(N.foret, ['jeu'], arc2, ['jeu']);
      const chalk2 = B.prop('chalkboard', 60.2, 53.8, [11], { sw: 50, sh: 8 }); slot(N.foret, ['defi'], chalk2, ['quiz']);
      const nb2 = B.prop('noticeBoard', 38.6, 57.6, [41], { sw: 40, sh: 8 }); slot(N.foret, ['experience', 'ressource'], nb2, ['course', 'sortie']);
      const hk3 = HIKE(48.6, 57.2, [['RAIDILLON', '0H35'], ['DÉGRINGOLADE', '0H50']]); slot(N.foret, ['ressource', 'experience'], hk3, ['temps']);
      const ch2 = B.prop('chest', 30.4, 50.6, ['#7cc46a'], { sw: 18, sh: 6 });
      slot(N.foret, ['objet'], ch2);
      npcSlot(N.foret, 47.6, 53.4, 'stand', { dir: 'up' }); npcSlot(N.foret, 36.4, 52, 'wander', { area: [32, 44, 26, 12] });
      B.npc({ id: 'fr1', x: 40, y: 52, role: 'run', speed: 110, seed: 821, route: [[44, 58], [40, 52], [36, 46], [40, 52]] });
      B.npc({ id: 'fr2', x: 56, y: 56, role: 'run', speed: 95, seed: 822, route: [[44, 58], [54, 56], [64, 55], [54, 56]] });
      B.gates.push({ req: N.root, opens: N.foret, x: 44, y: 64.6, kind: 'h', len: 96, label: 'Forêt des Racines' });
      // la forêt n'est accessible que par le sentier : lisière dense
      for (let x = 30; x <= 60; x += 1.5) { if (Math.abs(x - 44) < 3) continue; B.bush(x, 63.4 + rng() * 0.5, { r: 11, wide: 1.1, kind: rng() < 0.4 ? 'leafB' : 'leaf' }); }

      /* ============ LE RAIDILLON ============ */
      for (let k = 0; k < 6; k++) { const s = B.prop('minuteStone', 79 + (k % 2) * 4.4, 52 - k * 2.6, [100 * (k + 1)], { sw: 12, sh: 6 }); if (k < 3) slot(N.cotes, ['concept'], s, ['poteau courir-marcher', 'panneau de pente', 'borne', 'pente']); }
      const rail1 = B.sprite(84.4, 44, ART.handrail(64), { sw: 64, sh: 4, sx: 32, shadow: false }); slot(N.cotes, ['concept'], rail1, ['rampe de bois', 'rampe']);
      const steps = B.prop('logPile', 76.2, 46, [6], { sw: 40, sh: 8 }); slot(N.cotes, ['concept'], steps, ['marches taillées', 'souche en escalier', 'marches']);
      const top = B.prop('flag', 85.6, 30.2, ['#e8402e', ''], { sw: 4, sh: 4, fps: 3 }); slot(N.cotes, ['concept'], top, ['sommet de la bosse', 'sommet']);
      const slope = B.prop('instrument', 78.6, 32, ['alti'], { sw: 6, sh: 5 }); slot(N.cotes, ['concept'], slope, ['panneau de pente', 'pente', 'dénivelé']);
      const arc3 = B.prop('arcade', 75.4, 51.6, ['#ff8f3a'], { sw: 22, sh: 8 }); slot(N.cotes, ['jeu'], arc3, ['jeu']);
      const chalk3 = B.prop('chalkboard', 87, 51.4, [13], { sw: 50, sh: 8 }); slot(N.cotes, ['defi'], chalk3, ['quiz']);
      const nb3 = B.prop('noticeBoard', 88.6, 28.2, [51], { sw: 40, sh: 8 }); slot(N.cotes, ['experience', 'ressource'], nb3, ['côte', 'séance']);
      const hk4 = HIKE(78, 26.2, [['ALPAGES', '0H25']]); slot(N.cotes, ['ressource', 'experience'], hk4, ['temps']);
      const ch3 = B.prop('chest', 90, 33.4, ['#e25a5a'], { sw: 18, sh: 6 }); slot(N.cotes, ['objet'], ch3);
      const owlC = B.prop('cairn', 76.4, 36.4, [5], { sw: 16, sh: 6 }); slot(N.cotes, ['secret', 'concept'], owlC, ['cairn']);
      npcSlot(N.cotes, 84, 49, 'stand', { dir: 'left' }); npcSlot(N.cotes, 80.4, 29.4, 'stand', { dir: 'down' });
      B.npc({ id: 'cr1', x: 81, y: 50, role: 'run', speed: 70, seed: 831, route: [[80, 54], [82, 47], [80, 41], [82, 47]] });
      B.npc({ id: 'cr2', x: 83, y: 30, role: 'run', speed: 65, seed: 832, route: [[82, 34], [84, 30], [82, 26], [84, 30]] });
      B.gates.push({ req: N.foret, opens: N.cotes, x: 68.4, y: 55.6, kind: 'v', len: 80, label: 'Le Raidillon' });
      for (let y = 42.5; y < 63; y += 1.8) { if (y > 53 && y < 58.5) continue; if (rng() < 0.5) B.pine(68.4 + rng() * 0.6, y, { h: rng.int(76, 104) }); else B.bush(68.6, y, { r: 12, wide: 1.2, kind: 'leafB' }); }

      /* ============ LA GRANDE DÉGRINGOLADE (2) ============ */
      const view = B.prop('telescope', 36.4, 36.6, [], { sw: 14, sh: 6 }); slot(N.descente, ['concept'], view, ['longue-vue', 'regarder']);
      const pen = B.prop('signpost', 26.6, 36.2, [['PENCHE-TOI', 'PAS COURTS']], { sw: 6, sh: 5 }); slot(N.descente, ['concept'], pen, ['panneau « penche-toi »', 'penche', 'pas']);
      const tob = B.sprite(18.4, 34, ART.fallenTree(), { sw: 80, sh: 8 }); slot(N.descente, ['concept'], tob, ['toboggan de terre', 'funambule de bois', 'équilibre']);
      const sab = B.prop('barrel', 12, 30.4, [], { sw: 14, sh: 6 }); slot(N.descente, ['concept'], sab, ['sabot de frein', 'frein']);
      const esc = B.prop('logPile', 30.2, 27.8, [8], { sw: 40, sh: 8 }); slot(N.descente, ['concept'], esc, ['escalier de la vallée', 'marches']);
      const arc4 = B.prop('arcade', 5.6, 36.8, ['#a66bff'], { sw: 22, sh: 8 }); slot(N.descente, ['jeu'], arc4, ['jeu']);
      const chalk4 = B.prop('chalkboard', 39, 32.2, [15], { sw: 50, sh: 8 }); slot(N.descente, ['defi'], chalk4, ['quiz']);
      const nb4 = B.prop('noticeBoard', 8.6, 26.8, [61], { sw: 40, sh: 8 }); slot(N.descente, ['experience', 'ressource'], nb4, ['descente', 'stage']);
      const hk5 = HIKE(18.6, 24.6, [['PIERRIER', '0H30'], ['COMBE', '0H40']]); slot(N.descente, ['ressource', 'experience'], hk5, ['temps']);
      const ch4 = B.prop('chest', 3.8, 31.4, ['#a66bff'], { sw: 18, sh: 6 }); slot(N.descente, ['objet'], ch4);
      const s4 = B.sprite(40.2, 26.6, ART.rock(45, 12), { sw: 22, sh: 8 }); slot(N.descente, ['secret'], s4);
      npcSlot(N.descente, 22, 30.6, 'stand', { dir: 'left' }); npcSlot(N.descente, 33, 33.6, 'stand', { dir: 'up' });
      B.npc({ id: 'dr1', x: 20, y: 31, role: 'run', speed: 120, seed: 841, route: [[14, 25], [24, 26.5], [34, 29], [22, 31.5], [8, 33.5], [14, 37], [30, 38.5], [14, 37], [8, 33.5], [22, 31.5], [34, 29], [24, 26.5]] });
      B.gates.push({ req: N.foret, opens: N.descente, x: 30.5, y: e2[30] + 2.7, kind: 'h', len: 96, label: 'La Grande Dégringolade' });

      /* ============ LE PIERRIER (4) ============ */
      for (let k = 0; k < 4; k++) { const r = B.prop('markRock', 8 + k * 4.2, 8 + (k % 2) * 5, [k + 3], { sw: 18, sh: 8 }); slot(N.tech, ['concept'], r, ['rocher fléché', 'pierre qui bascule', 'dalle couverte de mousse', 'rocher']); }
      const rail2 = B.sprite(17.6, 17, ART.handrail(96), { sw: 96, sh: 4, sx: 48, shadow: false }); slot(N.tech, ['concept'], rail2, ['main courante en bois', 'sentier en dévers', 'main courante']);
      const stop3 = B.prop('signpost', 22.4, 9.4, [['STOP EN 3 PAS']], { sw: 6, sh: 5 }); slot(N.tech, ['concept'], stop3, ['panneau « stop en 3 pas »', 'stop']);
      const arc5 = B.prop('arcade', 4.8, 15.4, ['#52f2ff'], { sw: 22, sh: 8 }); slot(N.tech, ['jeu'], arc5, ['jeu']);
      const chalk5 = B.prop('chalkboard', 25.6, 15.2, [17], { sw: 50, sh: 8 }); slot(N.tech, ['defi'], chalk5, ['quiz']);
      const nb5 = B.prop('noticeBoard', 5.6, 20.2, [71], { sw: 40, sh: 8 }); slot(N.tech, ['experience', 'ressource'], nb5, ['technique']);
      const ch5 = B.prop('chest', 20.8, 4.2, ['#8a8f9a'], { sw: 18, sh: 6 }); slot(N.tech, ['objet'], ch5);
      const c5 = B.prop('cairn', 12.4, 3.8, [8], { sw: 16, sh: 6 }); slot(N.tech, ['secret', 'ressource'], c5, ['cairn']);
      npcSlot(N.tech, 15.4, 13.6, 'stand', { dir: 'down' }); npcSlot(N.tech, 10, 18, 'stand', { dir: 'right' });
      B.gates.push({ req: N.descente, opens: N.tech, x: 16.5, y: e4[16] + 2.7, kind: 'h', len: 96, label: 'Le Pierrier' });

      /* ============ LA COMBE NOCTURNE (4) ============ */
      for (const [x, y, c] of [[32, 18, '#ffcf7a'], [38, 15, '#e8402e'], [34, 9.6, '#ffcf7a'], [41, 7, '#ffcf7a']]) { const l = B.prop('lanternPost', x, y, [c], { sw: 6, sh: 5 }); B.light(l.x + 10, l.y - 44, 70, c, 1.2, { flicker: 0.15 }); slot(N.nuit, ['concept'], l, ['lanterne suspendue', 'lanterne rouge', 'lampe']); }
      const owl = B.sprite(28.4, 12.4, { frames: ART.owlStump(), w: 26, h: 40, ax: 13, ay: 37 }, { fps: 0.6, sw: 14, sh: 6 }); slot(N.nuit, ['concept', 'secret'], owl, ['chouette sur une branche', 'chouette']);
      const clk = B.sprite(42.6, 18.4, { frames: ART.bigClock('NUIT').map(o => o.cv), glows: ART.bigClock('NUIT').map(o => o.glow), w: 70, h: 64, ax: 35, ay: 61 }, { fps: 1, sw: 50, sh: 8 }); slot(N.nuit, ['concept'], clk, ['horloge de clocher', 'horloge lunaire', 'horloge']);
      const vest = B.prop('vestPile', 30.4, 6.2, [], { sw: 30, sh: 6 }); slot(N.nuit, ['concept'], vest, ['gilet réfléchissant', 'lampe à la ceinture', 'gilet']);
      const arc6 = B.prop('arcade', 39.6, 3.4, ['#ff4fa0'], { sw: 22, sh: 8 }); slot(N.nuit, ['jeu'], arc6, ['jeu']);
      const chalk6 = B.prop('chalkboard', 36, 20.2, [19], { sw: 50, sh: 8 }); slot(N.nuit, ['defi'], chalk6, ['quiz']);
      const nb6 = B.prop('noticeBoard', 28, 20, [81], { sw: 40, sh: 8 }); slot(N.nuit, ['experience', 'ressource'], nb6, ['nuit', 'sortie']);
      const ch6 = B.prop('chest', 43, 11, ['#2c2c3a'], { sw: 18, sh: 6 }); slot(N.nuit, ['objet'], ch6);
      const fire = B.sprite(36.4, 11.6, { frames: ART.campfire().map(o => o.cv), glows: ART.campfire().map(o => o.glow), w: 24, h: 26, ax: 12, ay: 24 }, { fps: 8, sw: 18, sh: 8 });
      B.light(fire.x, fire.y - 10, 110, '#ff9a4a', 1, { flicker: 0.12 }); B.emitter({ kind: 'fire', x: fire.x, y: fire.y - 12, rate: 4 }); slot(N.nuit, ['ressource', 'secret'], fire, ['feu']);
      npcSlot(N.nuit, 34.6, 12.2, 'sit', {}); npcSlot(N.nuit, 38.2, 12.2, 'sit', {});
      B.npc({ id: 'nr1', x: 36, y: 16, role: 'run', speed: 80, seed: 851, look: Object.assign(ART.randomLook(851), { hat: 'beanie', top: '#d8ff4a' }), route: [[34, 20], [36, 14], [40, 8], [36, 14]] });
      B.gates.push({ req: N.descente, opens: N.nuit, x: 34.5, y: e4[34] + 2.7, kind: 'h', len: 96, label: 'La Combe Nocturne' });

      /* ============ LES HAUTS ALPAGES (4 et 6) ============ */
      const refuge = B.building(56, 19.6, { w: 160, wallH: 64, roof: 'slate', wall: 'stone', sign: 'REFUGE DES ALPAGES', signStyle: 'wood', door: 'double', windows: 2, chimney: 1, seed: 91, flowerbox: 1 });
      slot(N.montagne, ['experience', 'concept'], refuge, ['refuge', 'baromètre de refuge', 'tente d\'altitude']);
      B.emitter({ kind: 'smoke', x: refuge.x + 40, y: refuge.y - 150, rate: 1 });
      const cross = B.prop('summitCross', 67, 9.4, [], { sw: 14, sh: 6 }); slot(N.montagne, ['concept'], cross, ['croix', 'sommet', 'losange jaune']);
      const baro = B.prop('instrument', 63.4, 20.4, ['baro'], { sw: 6, sh: 5 }); slot(N.montagne, ['concept'], baro, ['baromètre de refuge', 'baromètre', 'météo']);
      const thermo = B.prop('instrument', 72.6, 15.6, ['thermo'], { sw: 6, sh: 5 }); slot(N.montagne, ['concept'], thermo, ['thermomètre de col', 'température']);
      const alti = B.prop('instrument', 70.4, 22.4, ['alti'], { sw: 6, sh: 5 }); slot(N.montagne, ['concept'], alti, ['panneau d\'altitude', 'altitude', 'panneau de calcul']);
      const cairnA = B.prop('cairn', 76.4, 12.4, [11], { sw: 16, sh: 6 }); slot(N.montagne, ['concept'], cairnA, ['cairn']);
      const tentA = B.sprite(59.4, 12.6, ART.tent('#e25a5a'), { sw: 56, sh: 14 }); slot(N.montagne, ['concept', 'secret'], tentA, ['tente d\'altitude', 'tente']);
      const hk6 = HIKE(74.6, 19.4, [['ARÊTES', '1H10'], ['REFUGE', '0H05']]); slot(N.montagne, ['concept', 'ressource'], hk6, ['losange jaune', 'panneau de calcul', 'temps']);
      const arc7 = B.prop('arcade', 54, 23.4, ['#7cc46a'], { sw: 22, sh: 8 }); slot(N.montagne, ['jeu'], arc7, ['jeu']);
      const chalk7 = B.prop('chalkboard', 78.4, 7, [21], { sw: 50, sh: 8 }); slot(N.montagne, ['defi'], chalk7, ['quiz']);
      const nb7 = B.prop('noticeBoard', 52.6, 9.4, [91], { sw: 40, sh: 8 }); slot(N.montagne, ['experience', 'ressource'], nb7, ['montagne', 'stage']);
      const ch7 = B.prop('chest', 69.4, 10.6, ['#e6c06a'], { sw: 18, sh: 6 }); slot(N.montagne, ['objet'], ch7);
      const sock = B.sprite(57.6, 6, { frames: ART.windsock(), w: 44, h: 60, ax: 7, ay: 57 }, { fps: 4, sw: 6, sh: 5 }); slot(N.montagne, ['secret', 'ressource'], sock, ['vent', 'météo']);
      for (let k = 0; k < 4; k++) B.animal({ kind: 'cow', x: 60 + k * 4, y: 15 + (k % 2) * 3 });
      npcSlot(N.montagne, 60.6, 21, 'stand', { dir: 'down' }); npcSlot(N.montagne, 67.4, 16.6, 'stand', { dir: 'left' }); npcSlot(N.montagne, 73, 10, 'stand', { dir: 'down' });
      B.npc({ id: 'ar1', x: 66, y: 18, role: 'run', speed: 90, seed: 861, route: [[83, 21], [74, 18], [66, 16], [74, 18]] });
      B.gates.push({ req: N.cotes, opens: N.montagne, x: 83.5, y: e4[83] - 0.5, kind: 'h', len: 96, label: 'Les Hauts Alpages' });

      /* ============ LES ARÊTES DU CIEL (8) ============ */
      const gl = ART.glacier(320); B.decal(gl, 82 * T, -0.4 * T, 1);
      for (const [x, y, c, t] of [[85, 13.6, '#e8402e', ''], [88.6, 9.8, '#ffd84f', '1000'], [91.4, 5.6, '#52a8ff', ''], [93.6, 3.4, '#e8402e', '']]) { const f = B.prop('flag', x, y, [c, t], { sw: 4, sh: 4, fps: 3 }); slot(N.sky, ['concept'], f, ['drapeau de crête', 'fanion « 1000 m »', 'trois fanions', 'fanion', 'drapeau']); }
      const arete = B.sprite(86.4, 7.4, ART.rock(66, 18), { sw: 30, sh: 10 }); slot(N.sky, ['concept'], arete, ['arête effilée', 'rocher à prises', 'arête']);
      const neve = B.sprite(90.2, 15.4, { cv: ART.icon('concept'), w: 11, h: 11, ax: 5, ay: 11 }, { solid: false, shadow: false }); neve.hidden = true; slot(N.sky, ['concept'], neve, ['plaque de névé', 'névé']);
      const prises = B.sprite(93, 13, ART.rock(67, 12), { sw: 22, sh: 8 }); slot(N.sky, ['concept', 'secret'], prises, ['rocher à prises', 'prises']);
      const arc8 = B.prop('arcade', 83.6, 3.4, ['#52f2ff'], { sw: 22, sh: 8 }); slot(N.sky, ['jeu'], arc8, ['jeu']);
      const chalk8 = B.prop('chalkboard', 88.2, 15.4, [23], { sw: 50, sh: 8 }); slot(N.sky, ['defi'], chalk8, ['quiz']);
      const nb8 = B.prop('noticeBoard', 92.6, 9.6, [101], { sw: 40, sh: 8 }); slot(N.sky, ['experience', 'ressource'], nb8, ['course', 'kilomètre vertical']);
      const hk8 = HIKE(84.6, 9.6, [['SOMMET', '0H40']]); slot(N.sky, ['ressource', 'experience'], hk8, ['temps']);
      const ch8 = B.prop('chest', 94, 6.8, ['#52f2ff'], { sw: 18, sh: 6 }); slot(N.sky, ['objet'], ch8);
      npcSlot(N.sky, 86.8, 11.4, 'stand', { dir: 'left' }); npcSlot(N.sky, 91.6, 3.6, 'stand', { dir: 'down' });
      B.npc({ id: 'sr1', x: 88, y: 10, role: 'run', speed: 75, seed: 871, look: Object.assign(ART.randomLook(871), { top: '#e8402e', hat: 'cap' }), route: [[82, 17], [86, 12], [90, 6], [93, 2.6], [90, 6], [86, 12]] });
      B.gates.push({ req: N.montagne, opens: N.sky, x: 83, y: 17.6, kind: 'h', len: 64, label: 'Les Arêtes du Ciel' });

      /* sorties, quartiers, arrivée */
      R.exits.push({ x: 0, y: 58, w: 2, h: 4, to: 'trail-courir', label: 'Plaine des Premières Foulées' });
      R.exits.push({ x: 94, y: 18, w: 2, h: 4, to: 'trail-securite', label: 'Crêtes de la Prudence' });
      R.exits.push({ x: 40, y: 78, w: 8, h: 2, to: 'planete', label: 'Reprendre la navette' });
      B.zone({ x: 28, y: 64, w: 34, h: 16, name: 'Le Carrefour des Sentiers', node: N.root });
      B.zone({ x: 2, y: 44, w: 26, h: 22, name: 'Le Bois des Marcheurs', node: N.marche });
      B.zone({ x: 28, y: 42, w: 40, h: 22, name: 'La Forêt des Racines', node: N.foret });
      B.zone({ x: 68, y: 22, w: 28, h: 42, name: 'Le Raidillon', node: N.cotes });
      B.zone({ x: 0, y: 22, w: 44, h: 20, name: 'La Grande Dégringolade', node: N.descente });
      B.zone({ x: 0, y: 0, w: 26, h: 22, name: 'Le Pierrier', node: N.tech });
      B.zone({ x: 26, y: 0, w: 20, h: 22, name: 'La Combe Nocturne', node: N.nuit });
      B.zone({ x: 51, y: 0, w: 29, h: 22, name: 'Les Hauts Alpages', node: N.montagne });
      B.zone({ x: 44, y: 20, w: 23, h: 20, name: 'Les Hauts Alpages', node: N.montagne });
      B.zone({ x: 80, y: 0, w: 16, h: 18, name: 'Les Arêtes du Ciel', node: N.sky });
      R.spawn = { x: 47 * T, y: 70 * T };

      /* ============ VÉGÉTATION ============ */
      B.forestFill(0.66, ['leaf', 'leafB'], 0.45);
      const keep = [[30, 64, 30, 14]];
      B.scatter(2, 2, 92, 76, 260, 2.4, (x, y) => {
        if (keep.some(k => x > k[0] && x < k[0] + k[2] && y > k[1] && y < k[1] + k[3])) return;
        const h = WORLD.heightAt(R, x * T, y * T); const r = rng();
        if (h >= 4) { if (r < 0.45) B.pine(x, y, { kind: 'leafB', h: rng.int(70, 100) }); else if (r < 0.7) B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 12)), { sw: 14, sh: 6, shadow: false }); else B.bush(x, y, { r: 9, kind: 'leafB' }); }
        else if (r < 0.5) B.tree(x, y, { kind: rng() < 0.25 ? 'leafB' : 'leaf', r: rng.int(30, 50) });
        else if (r < 0.7) B.pine(x, y);
        else if (r < 0.92) B.bush(x, y, { r: rng.int(9, 13), flowers: rng() < 0.25 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 60), rng.int(6, 11)), { sw: 14, sh: 6, shadow: false });
      }, [M.GRASS, M.FOREST, M.MEADOW, M.MOSS, M.SCREE]);
      for (let i = 0; i < 1100; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST) continue;
        if (rng() < 0.82) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.4); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.7 + rng() * 0.6, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff', '#c8a0ff'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
