/* Région « Port des Scènes » : branche Scène de la planète Musique.
   Un port fluvial animé le soir : une rivière coupe la carte d'est en ouest, un bassin s'ouvre au sud.
   Arbre → géographie :
     Jouer devant des gens (Quai du Premier Set, arrivée au débarcadère, scène flottante dans le bassin)
       → Collectifs (Maison des Collectifs, au-delà du pont nord-ouest)
           → Radio (Tour de la Radio, sur la colline, plus haut)
           → Live (Hangar du Live, grand quartier des hangars à l'est)
               → Label (Comptoir des Labels, docks au sud-est, au-delà d'un second pont) */
(function () {
  'use strict';
  const REG = window.REGIONS = window.REGIONS || {};
  const { M } = TER;
  const N = { root: 'musique-scene', coll: 'musique-collectifs', radio: 'musique-radio', live: 'musique-live', label: 'musique-label' };
  const W = 90, H = 64;

  REG['musique-scene'] = {
    id: 'musique-scene', planet: 'musique', branch: 'scene', name: 'Port des Scènes', nodes: N,
    games: { 'musique-scene': 'setcurve', 'musique-collectifs': 'genre-match', 'musique-radio': 'digging', 'musique-live': 'step-sequencer', 'musique-label': 'phrase' },
    build() {
      const B = WORLD.builder({ id: 'musique-scene', planet: 'musique', branch: 'scene', name: 'Port des Scènes', W, H, seed: 5151 });
      const R = B.R, rng = B.rng, T = TER.T;
      const DIS = (window.UCONTENT && UCONTENT.musique && UCONTENT.musique.regions.scene.districts) || {};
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
      const FLOAT = (x, y, spr, o = {}) => { const e = B.sprite(x, y, spr, Object.assign({ solid: false, shadow: false, fps: 2 }, o)); e.onWater = true; return e; };
      const arcade = (node, x, y, col) => { const a = P('arcade', x, y, [col], 22, 8); B.light(a.x, a.y - 30, 44, col, 0.5, { night: true }); slot(node, ['jeu'], a, ['jeu']); return a; };
      const defi = (node, x, y, n = 3) => slot(node, ['defi'], P('chalkboard', x, y, [n], 50, 8), ['tableau', 'quiz']);
      const wall = (x0, y0, x1, y1) => B.solid(Math.min(x0, x1) * T, Math.min(y0, y1) * T, Math.max(8, Math.abs(x1 - x0) * T), Math.max(8, Math.abs(y1 - y0) * T));
      const glowAt = (e, col, r = 90, i = 0.55) => B.light(e.x, e.y - 30, r, col, i, { night: true, flicker: 0.04 });
      const NEONS = ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a'];

      /* ================= SOLS ================= */
      B.fill(M.GRASS);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const n = PX.fbm(x / 7, y / 7, 23, 2);
        const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
        if (edge < 2 + n * 3) B.set(x, y, M.FOREST);
      }
      // colline de la radio (niveau 2)
      B.heightRect(0, 0, 31, 14, 2);
      for (let x = 24; x < 31; x++) B.heightRect(x, 0, 1, 14 - Math.max(0, x - 27) * 2, 2);
      // rivière et bassin
      B.rect(0, 36, W, 5, M.WATER);
      B.rect(34, 41, 22, 23, M.WATER);
      B.rect(20, 60, 14, 4, M.WATER);
      B.rect(57, 61, 33, 3, M.WATER);
      // quai du premier set
      B.rect(1, 41, 33, 19, M.PLAZA);
      B.rect(1, 60, 19, 4, M.GRASS); B.rect(1, 63, 19, 1, M.FOREST);
      B.rect(0, 49, 13, 3, M.COBBLE);
      B.rect(1, 41, 33, 1, M.BRICKP); B.rect(33, 42, 1, 18, M.BRICKP);
      B.rect(36, 45, 10, 8, M.WOOD);   // scène flottante
      B.rect(33, 48, 3, 2, M.WOOD);    // passerelle
      B.rect(24, 59, 4, 5, M.WOOD);    // ponton du bac
      B.rect(14, 36, 4, 5, M.WOOD);    // pont des collectifs
      // maison des collectifs
      B.rect(1, 27, 30, 9, M.COBBLE);
      B.rect(14, 15, 3, 21, M.COBBLE);
      B.rect(17, 17, 13, 9, M.GRAVEL);
      B.blob(24, 31, 4, 2, M.MEADOW, 0.3, [M.GRASS, M.COBBLE]);
      B.rect(27, 24, 8, 4, M.BRICKP);  // passage vers les hangars
      // colline de la radio
      B.rect(3, 9, 26, 4, M.GRAVEL); B.rect(13, 3, 3, 10, M.GRAVEL);
      // hangar du live
      B.rect(33, 21, 40, 13, M.ASPHALT);
      B.rect(33, 33, 57, 3, M.PLAZA);
      B.rect(72, 30, 4, 11, M.WOOD);   // pont des labels
      B.rect(62, 4, 26, 18, M.GRAVEL);
      B.rect(74, 22, 14, 10, M.DANCE); // piste en plein air
      // comptoir des labels
      B.rect(57, 41, 33, 20, M.PLAZA);
      B.rect(57, 41, 1, 20, M.BRICKP);
      B.stairs(13, 14, 3, 2);

      /* ================= QUAI DU PREMIER SET (racine) ================= */
      const fx = 40.9, fy = 46.6;
      SP(fx, fy - 0.1, ART.stage(10 * T - 24), 1, 1, { solid: false, shadow: false });
      const booth = SP(fx, fy + 2.3, ART.djBooth({ w: 86, color: '#3a2a4a', label: 'QUAI' }), 86, 12, { fps: 4.13, shadow: false });
      obj(N.root, booth, 'petite scène', 'scène');
      R.music = { x: booth.x, y: booth.y, r: 640 };
      for (const x of [37.2, 44.6]) { const sp = SP(x, fy + 3.2, ART.speakerStack(), 34, 10, { fps: 4.13, shadow: false }); B.emitter({ kind: 'note', x: sp.x, y: sp.y - 70, rate: 0.7, spread: 14 }); B.light(sp.x, sp.y - 40, 70, x < 40 ? '#ff4fa0' : '#52f2ff', 0.6, { night: true, flicker: 0.15 }); }
      npcSlot(N.root, fx, fy + 1.7, 'dj', { dir: 'down', fixed: true, look: { skin: '#c88a5a', hair: 'bun', hairC: '#2a1d1f', top: '#ff8fb0', topStyle: 'tee', bot: '#2c2c3a', bottom: 'pants', shoe: '#f3ead6', hat: 'none', mouth: 'smile', phones: true } });
      for (let k = 0; k < 8; k++) B.npc({ id: 'qd' + k, x: 37.6 + (k % 4) * 2.1, y: 50.6 + Math.floor(k / 4) * 1.4, role: 'dancer', phase: k, seed: 600 + k, bubble: k % 3 === 0 ? 'note' : null });
      for (const [k, col] of [[0, '#ff4fa0'], [1, '#52f2ff'], [2, '#ffd84f']]) B.light(booth.x, booth.y + 40, 70, col, 1.1, { night: true, move: t => ({ x: booth.x + Math.sin(t * 0.9 + k * 2) * 130, y: booth.y + 60 + Math.cos(t * 1.3 + k) * 40 }) });
      B.string(36 * T, 45 * T, 46 * T, 45 * T, { sag: 26 });
      B.string(33 * T, 41.2 * T, 36.2 * T, 44.6 * T, { sag: 10 }); B.string(46 * T, 44.6 * T, 52 * T, 41.2 * T, { sag: 10 });
      sec(N.root, SP(45.2, 52.2, ART.scWaterBottle(), 18, 6), 'bouteille');
      const bar = B.building(1.6, 48.4, { w: 160, wallH: 76, roof: 'tile', roofRamp: 'roofR', wall: 'brick', sign: 'LA STATION', signStyle: 'neon', signColor: '#ff4fa0', door: 'double', windows: 2, extras: ['lights', 'posters'], seed: 501, chimney: 1 });
      exp(N.root, bar, 'station', 'gare des mines');
      const salle = B.building(1.6, 57.6, { w: 192, wallH: 76, roof: 'flat', wall: 'concrete', wallColor: '#4a4458', sign: 'TECH NOIRE', signStyle: 'neon', signColor: '#52f2ff', door: 'shutter', windows: 2, extras: ['graffiti', 'vents', 'ac'], seed: 503 });
      exp(N.root, salle, 'tech noire', 'soirées');
      glowAt(bar, '#ff4fa0'); glowAt(salle, '#52f2ff');
      con(N.root, SP(12.2, 45, ART.scChecklist(), 34, 8), 'check-list');
      con(N.root, SP(19.6, 44.6, ART.scMirror(), 40, 8, { fps: 2 }), 'miroir', 'loge');
      con(N.root, SP(26.4, 44.8, ART.scOrgDesk(), 50, 10, { fps: 2 }), 'organisateur');
      con(N.root, SP(12.6, 54.6, ART.scPinnedSheet(), 30, 6), 'punaisée', 'fiche technique');
      con(N.root, SP(30.6, 46.6, ART.scWedge(), 34, 8, { fps: 4 }), 'enceinte inclinée', 'retour');
      con(N.root, SP(22.6, 56, ART.scEnvelope(), 14, 5), 'enveloppe', 'cachet');
      con(N.root, SP(29.6, 55.6, ART.scIdeaBox(), 10, 5, { fps: 1 }), 'boîte à idées');
      obj(N.root, SP(21.4, 58.2, ART.scMiniStage(), 58, 10, { fps: 2 }), 'scène');
      arcade(N.root, 31.6, 52.8, '#ff4fa0');
      defi(N.root, 24.6, 52, 4);
      res(N.root, P('noticeBoard', 16.6, 51.6, [3], 40, 8), 'live set', 'préparer');
      res(N.root, P('sandwichBoard', 28.6, 50.8, ['LIVE'], 16, 6), 'hands-on', 'foundations');
      exp(N.root, P('morris', 30.4, 49.2, [3], 24, 10), 'soirée', 'apéro');
      const postW = P('signpost', 11.2, 53, [['PLATEAU DES PLATINES', 'MAISON DES COLLECTIFS']], 6, 5); res(N.root, postW, 'jouer');
      P('signpost', 28.4, 59.8, [['NAVETTE : CITÉ DE LA NUIT']], 6, 5);
      P('busStop', 21.4, 48.4, [], 66, 8);
      for (const [x, y] of [[12.6, 42.4], [22.8, 42.4], [32.6, 42.4], [32.6, 52.6], [32.6, 58.6], [19.4, 59.2], [23.4, 59.2], [36.2, 52.6], [45.6, 52.6]]) B.lampAt(x, y);
      B.string(12.6 * T, 42.4 * T - 50, 32.6 * T, 42.4 * T - 50, { sag: 24 });
      B.string(32.6 * T, 42.4 * T - 50, 32.6 * T, 58.6 * T - 50, { sag: 18 });
      for (let y = 43; y < 59; y += 1.6) if (y < 47.6 || y > 50.4) P('bollard', 33.6, y, [], 6, 4, { shadow: false });
      FLOAT(51.4, 59, ART.scBarge('#2f5a7a', 'BAR'), { fps: 2 });
      FLOAT(50.6, 46.2, ART.scBarge('#7a3a3a', ''), { fps: 2 });
      npcSlot(N.root, 20, 47.2, 'stand', { dir: 'down' });
      npcSlot(N.root, 26.6, 46.8, 'stand', { dir: 'up' });
      npcSlot(N.root, 15, 54, 'wander', { area: [12, 52, 18, 6] });
      for (let k = 0; k < 4; k++) B.npc({ id: 'qw' + k, x: 15 + k * 4, y: 50, role: 'wander', area: [11, 43, 21, 15], seed: 610 + k, bubble: k === 2 ? 'talk' : null });
      B.npc({ id: 'qb1', x: 22.4, y: 49.4, role: 'stand', dir: 'down', seed: 615 }); B.npc({ id: 'qb2', x: 25.8, y: 60.6, role: 'stand', dir: 'down', seed: 616 });
      B.animal({ kind: 'duck', x: 52, y: 52, n: 3, spread: 40 });
      B.animal({ kind: 'pigeon', x: 20, y: 51, n: 5, spread: 60 });
      B.animal({ kind: 'cat', x: 9.6, y: 48.8, col: '#2c2c3a' });

      /* ================= MAISON DES COLLECTIFS ================= */
      const maison = B.building(1.6, 27, { w: 320, wallH: 84, roof: 'tile', roofRamp: 'roofG', wall: 'plaster', wallColor: '#e0c8a0', sign: 'MAISON DES COLLECTIFS', signStyle: 'wood', door: 'double', doorW: 34, windows: 4, flowerbox: 1, extras: ['lights', 'banner'], seed: 511, chimney: 1 });
      const doors = SP(maison.door.x / T, 27.06, ART.scOpenDoors(), 1, 1, { solid: false, shadow: false, fps: 2 });
      B.light(doors.x, doors.y - 20, 110, '#ffcf7a', 0.9, { night: true, flicker: 0.05 });
      obj(N.coll, maison, 'maison commune', 'maison');
      exp(N.coll, doors, 'collectifs', 'festival');
      con(N.coll, P('noticeBoard', 18.6, 31, [7], 40, 8), 'panneau d’affichage', 'affichage');
      con(N.coll, SP(22.6, 26.2, ART.scMeetingBoard(), 40, 8), 'réunion');
      con(N.coll, SP(27, 21.6, ART.scSharedShelf(), 46, 8), 'étagère');
      con(N.coll, SP(19.6, 21.4, ART.scLedger(), 14, 5), 'registre');
      con(N.coll, SP(12.4, 29.4, ART.scCharter(), 26, 6), 'parchemin', 'charte');
      con(N.coll, SP(27.4, 31, ART.scLineup(), 44, 6, { fps: 1 }), 'line-up');
      con(N.coll, SP(23, 33.8, ART.scPosterPile(), 30, 6), 'pile d’affiches', 'pile');
      sec(N.coll, SP(1.8, 31.4, ART.scScarf(), 12, 5), 'foulard');
      arcade(N.coll, 29.4, 21, '#ffd84f');
      defi(N.coll, 22.4, 18, 5);
      res(N.coll, P('sandwichBoard', 26.2, 18.4, ['SAFER'], 16, 6), 'safer', 'harcèlement');
      res(N.coll, P('morris', 5.2, 32.4, [9], 24, 10), 'techno+', 'stigmatisation');
      exp(N.coll, P('posterWall', 8.4, 34.8, [41, 64], 64, 8), 'queer', 'paris');
      exp(N.coll, P('phoneBooth', 19.6, 34.6, [], 22, 8), 'electronic week', 'gaîté');
      const fire = B.sprite(23.6, 29.4, { frames: ART.campfire().map(o => o.cv), glows: ART.campfire().map(o => o.glow), w: 24, h: 26, ax: 12, ay: 24 }, { fps: 8, sw: 18, sh: 8 });
      B.light(fire.x, fire.y - 10, 100, '#ff9a4a', 0.85, { flicker: 0.12 }); B.emitter({ kind: 'fire', x: fire.x, y: fire.y - 12, rate: 3 });
      P('picnic', 19.4, 24.6, [], 40, 10); P('picnic', 6, 30.4, [], 40, 10);
      for (const [x, y] of [[13, 27.6], [17.4, 27.6], [30, 27.8], [17.4, 17.2]]) B.lampAt(x, y);
      B.string(13 * T, 27.6 * T - 50, 30 * T, 27.8 * T - 50, { sag: 20 });
      B.string(1.6 * T, 22.4 * T, 12.4 * T, 22 * T, { sag: 16 });
      B.gates.push({ req: N.root, opens: N.coll, x: 16, y: 40.95, kind: 'h', len: 128, label: dname(N.coll, 'Maison des Collectifs') });
      npcSlot(N.coll, 21.4, 28.6, 'stand', { dir: 'left' });
      npcSlot(N.coll, 7.4, 28.8, 'stand', { dir: 'down' });
      npcSlot(N.coll, 25.6, 24, 'wander', { area: [18, 20, 11, 6] });
      B.npc({ id: 'cf1', x: 22.4, y: 29.6, role: 'sit', seed: 620 }); B.npc({ id: 'cf2', x: 24.8, y: 29.7, role: 'sit', seed: 621 });
      B.npc({ id: 'cp', x: 19.4, y: 24.9, role: 'sit', seed: 622 });
      B.npc({ id: 'cw', x: 8, y: 31, role: 'wander', area: [2, 28, 26, 6], seed: 623, bubble: 'heart' });
      B.animal({ kind: 'cat', x: 6.8, y: 28, col: '#e8a050' });

      /* ================= TOUR DE LA RADIO (colline) ================= */
      const radio = SP(7.6, 9.6, ART.scRadioStudio(), 120, 18, { fps: 2 });
      exp(N.radio, radio, 'radio campus', 'émission');
      B.light(radio.x, radio.y - 70, 90, '#ff4a4a', 0.6, { night: true, flicker: 0.2 });
      B.light(radio.x, radio.y - 140, 30, '#ff4a4a', 0.9, { flicker: 0.5 });
      const ant = SP(24.4, 7.6, ART.antenna(), 30, 10);
      B.light(ant.x, ant.y - 127, 30, '#ff4a4a', 0.9, { flicker: 0.5 });
      con(N.radio, SP(18.6, 11.6, ART.scSuitcase(), 30, 8), 'valise');
      con(N.radio, SP(3.2, 12.6, ART.scBoomMic(), 34, 8), 'bras articulé', 'micro');
      con(N.radio, SP(11, 12.4, ART.scRundown(), 12, 5), 'feuille de route');
      con(N.radio, SP(27.2, 9.4, ART.scDIYAntenna(), 20, 8, { fps: 2 }), 'antenne bricolée', 'bricolée');
      con(N.radio, SP(20.4, 5.6, ART.scStamp(), 34, 8), 'tampon');
      con(N.radio, P('mailbox', 17.2, 7.6, ['#4f7fe0'], 8, 5), 'boîte aux lettres');
      con(N.radio, SP(23.4, 12.4, ART.scArmchair(), 40, 8, { fps: 2 }), 'fauteuil');
      sec(N.radio, SP(2.6, 6.4, ART.scCrystalRadio(), 28, 8), 'galène', 'poste');
      obj(N.radio, SP(17.6, 3.6, ART.scOnAir(), 12, 5, { fps: 1 }), 'on air', 'lampe');
      arcade(N.radio, 28.4, 12.8, '#ff4a4a');
      defi(N.radio, 22.6, 3.4, 3);
      res(N.radio, P('noticeBoard', 12.6, 4, [10], 40, 8), 'radio campus', '93.9');
      res(N.radio, P('sandwichBoard', 16.4, 12.6, ['FM'], 16, 6), 'rinse', 'direct');
      exp(N.radio, P('phoneBooth', 26.8, 3.6, [], 22, 8), 'animer', 'émission');
      for (const [x, y] of [[12.4, 9], [16.6, 9], [4.6, 10]]) B.lampAt(x, y);
      B.poles([[16.6, 2.6], [24.4, 4.4]]);
      B.gates.push({ req: N.coll, opens: N.radio, x: 14.5, y: 16.3, kind: 'h', len: 96, label: dname(N.radio, 'Tour de la Radio') });
      npcSlot(N.radio, 14.6, 11.2, 'stand', { dir: 'down' });
      npcSlot(N.radio, 21, 9.6, 'stand', { dir: 'left' });
      B.npc({ id: 'rs', x: 23.4, y: 12.7, role: 'sit', seed: 630 });
      B.animal({ kind: 'pigeon', x: 20, y: 9, n: 3, spread: 30 });

      /* ================= HANGAR DU LIVE ================= */
      const hangar = B.building(41, 21, { w: 416, wallH: 84, roof: 'metal', wall: 'concrete', wallColor: '#5a5a6a', sign: 'HANGAR DU LIVE', signStyle: 'neon', signColor: '#52f2ff', door: 'shutter', doorW: 40, windows: 4, extras: ['vents', 'skylight', 'graffiti', 'lights'], seed: 521, antenna: 1 });
      exp(N.live, hangar, 'présences', 'ina grm');
      glowAt(hangar, '#52f2ff', 160, 0.6);
      const lt = SP(53.2, 27.8, ART.scLiveTable(), 160, 14, { fps: 3 });
      obj(N.live, lt, 'table de live', 'table');
      B.light(lt.x, lt.y - 30, 140, '#a66bff', 0.6, { night: true });
      B.emitter({ kind: 'note', x: lt.x, y: lt.y - 60, rate: 0.8, spread: 40 });
      npcSlot(N.live, 53.2, 26.6, 'dj', { dir: 'down', fixed: true, look: { skin: '#7a4a2b', hair: 'long', hairC: '#1a1418', top: '#2c2c3a', topStyle: 'jacket', inner: '#52f2ff', bot: '#2c2c3a', bottom: 'pants', shoe: '#2c2c3a', hat: 'none', mouth: 'smile' } });
      con(N.live, SP(37.2, 25.2, ART.scTwoDesks(), 60, 8, { fps: 2 }), 'pupitres');
      con(N.live, SP(61.4, 25.4, ART.scLockers(), 52, 8), 'casiers');
      con(N.live, SP(42.6, 31.4, ART.scBaton(), 30, 8, { fps: 3 }), 'baguette');
      con(N.live, SP(58, 31.6, ART.scLooper('green'), 40, 8, { fps: 3 }), 'pédale', 'looper');
      con(N.live, SP(66.4, 29.4, ART.scMixer8(), 44, 8, { fps: 3 }), 'huit voies', 'mixeur');
      con(N.live, SP(36.6, 31.8, ART.scToolbox(), 36, 8), 'caisse à outils', 'outils');
      con(N.live, SP(47.6, 32.2, ART.scOverheadCam(), 12, 5, { fps: 2 }), 'caméra', 'plongée');
      sec(N.live, SP(69.4, 25.6, ART.scLinkedKeys(), 60, 6), 'claviers reliés');
      obj(N.live, SP(70.4, 32.4, ART.scLooper('gold'), 40, 8, { fps: 3 }), 'looper doré', 'doré');
      arcade(N.live, 34.4, 22.4, '#52f2ff');
      defi(N.live, 64.4, 22.4, 4);
      res(N.live, P('noticeBoard', 39, 22.8, [11], 40, 8), 'liveset', 'techno');
      res(N.live, P('sandwichBoard', 46.4, 23.2, ['LIVE'], 16, 6), 'préparer', 'live set');
      res(N.live, P('morris', 34.4, 28.4, [11], 24, 10), 'foundations', 'hands-on');
      exp(N.live, P('posterWall', 37.6, 15.6, [51, 96], 96, 8), 'station', 'présences');
      for (const [x, y] of [[33.6, 21.6], [44, 33.6], [54, 33.6], [64, 33.6], [71.6, 21.6]]) B.lampAt(x, y);
      B.string(33.4 * T, 21.2 * T - 40, 71.6 * T, 21.2 * T - 40, { sag: 30 });
      B.gates.push({ req: N.coll, opens: N.live, x: 31.4, y: 27.6, kind: 'v', len: 112, label: dname(N.live, 'Hangar du Live') });
      wall(31.1, 13.6, 31.7, 24); wall(31.1, 27.8, 31.7, 36.2);
      npcSlot(N.live, 45.6, 29, 'stand', { dir: 'up' });
      npcSlot(N.live, 60, 29.2, 'stand', { dir: 'left' });
      for (let k = 0; k < 6; k++) B.npc({ id: 'ld' + k, x: 48 + k * 2, y: 30.4 + (k % 2) * 0.8, role: 'dancer', phase: k * 2, seed: 640 + k, bubble: k === 3 ? 'note' : null });
      // piste en plein air et parc des camions de tournée
      const st2 = SP(80.6, 23.2, ART.stage(12 * T), 1, 1, { solid: false, shadow: false });
      const booth2 = SP(80.6, 25.4, ART.djBooth({ w: 70, color: '#2c2c3a', label: 'OPEN AIR' }), 70, 10, { fps: 4.13, shadow: false });
      for (const x of [76.4, 84.8]) { const sp = SP(x, 25.8, ART.speakerStack(), 34, 10, { fps: 4.13, shadow: false }); B.emitter({ kind: 'note', x: sp.x, y: sp.y - 70, rate: 0.6 }); }
      B.npc({ id: 'oadj', x: 80.6, y: 24.8, role: 'dj', dir: 'down', seed: 650 });
      for (let k = 0; k < 10; k++) B.npc({ id: 'oad' + k, x: 75.6 + (k % 5) * 2.4, y: 27.6 + Math.floor(k / 5) * 1.6, role: 'dancer', phase: k, seed: 651 + k, bubble: k % 4 === 0 ? 'heart' : null });
      for (const [k, col] of [[0, '#ff4fa0'], [1, '#ffd84f'], [2, '#78ff8a']]) B.light(booth2.x, booth2.y + 60, 70, col, 1.1, { night: true, move: t => ({ x: booth2.x + Math.sin(t * 1.1 + k * 2.1) * 150, y: booth2.y + 70 + Math.cos(t * 1.4 + k) * 40 }) });
      B.string(74 * T, 22 * T, 88 * T, 22 * T, { sag: 18 }); B.string(74 * T, 31.6 * T, 88 * T, 31.6 * T, { sag: 18 });
      SP(68, 10.6, ART.scTourTruck('#2c2c3a', 'ON TOUR'), 160, 14);
      SP(80, 15.8, ART.scTourTruck('#c0403a', 'BACKLINE'), 160, 14);
      SP(80.4, 8.6, ART.scContainer('#7a9a4a', 'MERCH'), 124, 14);
      P('foodTruck', 66, 17.8, ['#ffd84f', 'FRITES'], 88, 14);
      P('van', 87, 11, ['#3fa7a0'], 70, 14);
      for (const [x, c] of [[40, '#ff8f3a'], [46, '#a66bff'], [52, '#3fa7a0']]) P('tent', x, 9.4, [c], 56, 14);
      B.npc({ id: 'lw1', x: 70, y: 19.4, role: 'wander', area: [62, 18, 24, 3], seed: 670 });
      B.npc({ id: 'lw2', x: 46, y: 12, role: 'wander', area: [36, 10, 22, 6], seed: 671 });
      B.npc({ id: 'lq', x: 64.4, y: 18.6, role: 'stand', dir: 'right', seed: 672 });

      /* ================= COMPTOIR DES LABELS ================= */
      const press = SP(73.2, 52.8, ART.scBigPress(), 100, 16, { fps: 3 });
      obj(N.label, press, 'presse à vinyles', 'presse');
      B.emitter({ kind: 'smoke', x: press.x - 10, y: press.y - 100, rate: 2 });
      B.light(press.x, press.y - 40, 100, '#ff8a3a', 0.6, { night: true, flicker: 0.1 });
      const comptoir = B.building(58.6, 47.6, { w: 288, wallH: 76, roof: 'slate', wall: 'brick', sign: 'COMPTOIR DES LABELS', signStyle: 'neon', signColor: '#ffd84f', door: 'double', windows: 3, extras: ['posters', 'lights', 'ac'], seed: 531, chimney: 1 });
      exp(N.label, comptoir, 'sacem', 'déposer');
      glowAt(comptoir, '#ffd84f');
      con(N.label, SP(64, 56, ART.scCounter(), 60, 10, { fps: 2 }), 'guichet', 'formulaires');
      con(N.label, P('signpost', 82.8, 50.6, [['QUAI LABEL', 'QUAI AUTOPROD']], 6, 5), 'carrefour', 'quais');
      con(N.label, SP(59.8, 59.6, ART.scBarcodes(), 36, 8), 'code-barres');
      con(N.label, SP(85.6, 56.8, ART.scTwoChests(), 56, 8), 'deux coffres');
      con(N.label, SP(78.6, 59.6, ART.scConveyor(), 90, 8, { fps: 3 }), 'tapis roulant');
      con(N.label, SP(68.4, 59.4, ART.scHotVinyl(), 30, 6, { fps: 3 }), 'galettes', 'vinyle chaud');
      con(N.label, SP(86, 46.4, ART.scMerch(), 66, 10), 'merch', 'stand');
      sec(N.label, SP(60.4, 51.6, ART.scBill(), 36, 8), 'addition');
      obj(N.label, SP(80.6, 53.6, ART.scTestPress(), 12, 5, { fps: 2 }), 'test pressing');
      arcade(N.label, 88.4, 51.4, '#ffd84f');
      defi(N.label, 69.6, 49.6, 4);
      res(N.label, P('noticeBoard', 77.6, 48, [12], 40, 8), 'autoproduction', 'aide');
      res(N.label, P('sandwichBoard', 63.6, 52.6, ['SACEM'], 16, 6), 'sacem', 'tuto');
      res(N.label, P('morris', 83.4, 60.2, [12], 24, 10), 'dépôt électronique', 'oeuvres');
      exp(N.label, P('phoneBooth', 88.6, 59.8, [], 22, 8), 'electronic week', 'gaîté');
      const crane = SP(87.6, 44.6, ART.scCrane(), 30, 10);
      B.light(crane.x - 44, crane.y - 150, 24, '#ff4a4a', 0.9, { flicker: 0.5 });
      for (const [x, y] of [[66, 44.4], [76.4, 44.4], [58.4, 57.4], [74, 57.4], [88.6, 54.8]]) B.lampAt(x, y);
      B.string(58 * T, 44 * T - 20, 89 * T, 44 * T - 20, { sag: 26 });
      B.gates.push({ req: N.live, opens: N.label, x: 74, y: 40.95, kind: 'h', len: 128, label: dname(N.label, 'Comptoir des Labels') });
      npcSlot(N.label, 66.2, 57.4, 'stand', { dir: 'up' });
      npcSlot(N.label, 80.4, 49.6, 'wander', { area: [62, 48, 26, 10] });
      B.npc({ id: 'kw', x: 72, y: 47, role: 'wander', area: [62, 45, 26, 4], seed: 680 });
      B.npc({ id: 'km', x: 86, y: 47.6, role: 'browse', dir: 'up', seed: 681 });
      B.animal({ kind: 'pigeon', x: 76, y: 47, n: 4, spread: 50 });


      // ---- compléments : bâtiments des quais, terrasses, coulisses ----
      const orga = B.building(8.6, 60.4, { w: 160, wallH: 64, roof: 'tile', roofRamp: 'roofB', wall: 'plaster', wallColor: '#c8b8d8', sign: 'BUREAU DES ORGAS', signStyle: 'board', signColor: '#5a2a5a', door: 'glass', windows: 2, extras: ['plants', 'ac'], seed: 541 });
      const loges = B.building(13.8, 60.4, { w: 128, wallH: 64, roof: 'slate', wall: 'wood', sign: 'LOGES', signStyle: 'wood', door: 'single', windows: 2, extras: ['lights'], seed: 543 });
      glowAt(orga, '#ffcf8a'); glowAt(loges, '#ffcf8a');
      for (const [x, c] of [[13.6, '#c0405a'], [17.6, '#2f6f9a'], [26, '#7a5ad8']]) SP(x, 42.6, ART.stall(c), 52, 12);
      for (let k = 0; k < 6; k++) P('cafeTable', 24.4 + (k % 3) * 2.6, 53.8 + Math.floor(k / 3) * 2.2, [NEONS[k % 5]], 24, 8);
      for (let k = 0; k < 3; k++) B.npc({ id: 'qt' + k, x: 24.9 + k * 2.6, y: 54.1, role: 'sit', seed: 690 + k });
      const ware2 = B.building(76.4, 47.4, { w: 192, wallH: 76, roof: 'metal', wall: 'brick', sign: 'EXPÉDITION', signStyle: 'board', signColor: '#2f4f6f', door: 'shutter', doorW: 34, windows: 2, extras: ['vents', 'pipes'], seed: 545 });
      glowAt(ware2, '#ffcf8a');
      for (let k = 0; k < 5; k++) P('flightCase', 70.6 + k * 1.1, 60.4 - (k % 2) * 0.4, [k + 2], 26, 8);
      const bstage = B.building(33.6, 19.8, { w: 160, wallH: 64, roof: 'flat', wall: 'concrete', wallColor: '#6a5a6a', sign: 'BACKSTAGE', signStyle: 'neon', signColor: '#ff4fa0', door: 'single', windows: 1, extras: ['ac', 'posters'], seed: 547 });
      glowAt(bstage, '#ff4fa0');
      SP(62.2, 13.2, ART.scContainer('#c0603a', ''), 124, 14);
      for (let k = 0; k < 4; k++) P('flightCase', 54.6 + k * 1.1, 24.4, [k + 4], 26, 8);
      P('van', 70, 32.4, ['#e25a5a'], 70, 14);
      /* ================= RIVIÈRE : péniches, bouées ================= */
      FLOAT(5.6, 40.6, ART.scBarge('#7a3a3a', ''));
      FLOAT(28.6, 40.6, ART.scBarge('#2f5a7a', 'BAR'));
      FLOAT(84.6, 40.6, ART.scBarge('#3f6a4a', 'CLUB'));
      for (const [x, y] of [[32.8, 42.8], [32.6, 56.4], [57.6, 57.2]]) P('scLifebuoy', x, y, [], 8, 5);
      B.animal({ kind: 'duck', x: 50, y: 38.6, n: 4, spread: 60 });
      B.animal({ kind: 'duck', x: 66, y: 38.4, n: 2, spread: 30 });
      for (let x = 2; x < W - 2; x += 1.7) { if (x > 13 && x < 18.5) continue; if (x > 71 && x < 76.5) continue; if (x > 33 && x < 56) continue; P('bollard', x, 41.4, [], 6, 4, { shadow: false }); }

      /* ================= SORTIES, QUARTIERS ================= */
      R.exits.push({ x: 0, y: 49, w: 2, h: 3, to: 'musique-mixer', label: 'Plateau des Platines' });
      R.exits.push({ x: 24, y: 62, w: 4, h: 2, to: 'musique-sortir', label: 'Navette vers la Cité de la Nuit' });
      R.spawn = { x: 21 * T, y: 51.6 * T };
      B.zone({ x: 0, y: 41, w: 56, h: 23, name: dname(N.root, 'Quai du Premier Set'), node: N.root });
      B.zone({ x: 0, y: 14, w: 31, h: 22, name: dname(N.coll, 'Maison des Collectifs'), node: N.coll });
      B.zone({ x: 0, y: 0, w: 31, h: 14, name: dname(N.radio, 'Tour de la Radio'), node: N.radio });
      B.zone({ x: 31, y: 0, w: 59, h: 36, name: dname(N.live, 'Hangar du Live'), node: N.live });
      B.zone({ x: 56, y: 41, w: 34, h: 23, name: dname(N.label, 'Comptoir des Labels'), node: N.label });

      // poteaux et câbles
      B.poles([[13.2, 34.2], [29.6, 34.2]]);
      B.poles([[33.4, 34.6], [45, 34.6], [57, 34.6], [70, 34.6]]);
      B.poles([[1.2, 42.6], [8, 42.6]]);
      for (const [x, y] of [[10.6, 21.6], [6, 43.2], [65, 43]]) B.emitter({ kind: 'smoke', x: x * T, y: y * T, rate: 0.5 });
      // falaise de la colline : rochers, buissons
      for (let x = 1; x < 30; x++) { if (x >= 12 && x <= 16) continue; if (rng() < 0.3) B.sprite(x + rng() * 0.6, 16.4, ART.rock(rng.int(1, 30), rng.int(5, 8)), { sw: 12, sh: 5, shadow: false }); if (rng() < 0.3) B.bush(x + 0.5, 13.6, { r: rng.int(8, 11), wide: 1.2 }); }

      /* ================= MOBILIER D'APPOINT ================= */
      const lanes = [[0, 49, 13, 3], [14, 14, 3, 28], [27, 23.5, 8, 5], [33, 47.5, 4, 3], [24, 58, 4, 6], [72, 29, 4, 14], [33, 33, 57, 3], [12, 2, 5, 13], [55, 21, 6, 4]];
      const big = R.ents.filter(e => e.type === 'sprite' && !e.building && (e.cv || (e.frames && e.frames[0])) && ((e.cv || e.frames[0]).width > 34 || (e.z || 0) < -100));
      const nearBig = (x, y) => big.some(e => { const c = e.cv || e.frames[0]; const X = x * T, Y = y * T, x0 = e.x - e.ax - 18, x1 = e.x - e.ax + c.width + 18; return X > x0 && X < x1 && Y > e.y - Math.max(30, c.height * 0.5) - 6 && Y < e.y + 44; });
      const busy = (x, y) => nearBig(x, y) || S.some(s => Math.hypot(s.ent.x / T - x, s.ent.y / T - y) < 1.6) || npcSlots.some(n => Math.hypot(n.x - x, n.y - y) < 1.4) || R.npcs.some(n => Math.hypot(n.x - x, n.y - y) < 1.2);
      const KIT = [
        (x, y) => P('pot', x, y, [rng.int(1, 12)], 12, 6),
        (x, y) => P('bench', x, y, [], 32, 6),
        (x, y) => P('crate', x, y, [rng.int(1, 90)], 22, 6),
        (x, y) => P('barrel', x, y, [], 14, 6),
        (x, y) => P('flightCase', x, y, [rng.int(1, 9)], 26, 8),
        (x, y) => B.bush(x, y, { r: rng.int(9, 12), flowers: rng() < 0.4 ? { p: 0.3, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8']))] } : null }),
        (x, y) => B.tree(x, y, { r: rng.int(26, 34), kind: rng() < 0.25 ? 'leafP' : 'leaf' }),
        (x, y) => P('cableReel', x, y, [], 14, 6),
        (x, y) => P('cafeTable', x, y, [rng.pick(NEONS)], 24, 8),
        (x, y) => P('bike', x, y, [rng.pick(['#e25a5a', '#52f2ff', '#ffd84f'])], 26, 6),
        (x, y) => P('scooter', x, y, [rng.pick(['#ff8fb0', '#52f2ff', '#ffd84f'])], 24, 6),
        (x, y) => P('trash', x, y, [], 12, 6)
      ];
      const furnish = (x, y, w, h, n, picks, minD = 2.1) => B.scatter(x, y, w, h, n, minD, (tx, ty) => {
        if (lanes.some(l => tx > l[0] - 0.6 && tx < l[0] + l[2] + 0.6 && ty > l[1] - 0.4 && ty < l[1] + l[3] + 1)) return;
        if (busy(tx, ty)) return;
        KIT[rng.pick(picks)](tx, ty);
      }, [M.PLAZA, M.COBBLE, M.BRICKP, M.GRAVEL, M.ASPHALT, M.GRASS, M.MEADOW, M.WOOD]);
      furnish(10, 42, 23, 17, 50, [0, 1, 3, 8, 8, 9, 10, 11, 2, 6], 1.9);
      furnish(1, 15, 29, 20, 24, [0, 1, 5, 6, 8, 9, 2]);
      furnish(1, 1, 29, 12, 14, [5, 6, 0, 1]);
      furnish(32, 2, 57, 31, 80, [2, 3, 4, 4, 7, 6, 5, 11, 1], 1.9);
      furnish(58, 42, 31, 18, 14, [6, 6, 5], 3);
      furnish(58, 42, 31, 18, 50, [2, 2, 3, 4, 4, 0, 11, 6], 1.9);

      /* ================= VÉGÉTATION ================= */
      B.forestFill(0.62, ['leaf', 'leaf', 'leafB', 'leafP'], 0.25);
      B.scatter(2, 2, W - 4, H - 4, 60, 2.6, (x, y) => {
        const r = rng();
        if (r < 0.5) B.tree(x, y, { kind: rng() < 0.15 ? 'leafP' : rng() < 0.25 ? 'leafB' : 'leaf', r: rng.int(30, 42) });
        else if (r < 0.9) B.bush(x, y, { r: rng.int(9, 13), flowers: rng() < 0.3 ? { p: 0.25, cols: [PX.hex(rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8']))] } : null });
        else B.sprite(x, y, ART.rock(rng.int(1, 20), rng.int(6, 9)), { sw: 14, sh: 6, shadow: false });
      });
      for (let i = 0; i < 700; i++) {
        const x = rng() * W, y = rng() * H; const m = B.get(Math.floor(x), Math.floor(y));
        if (m !== M.GRASS && m !== M.MEADOW && m !== M.FOREST) continue;
        if (rng() < 0.8) { const tf = ART.tuft(rng.int(1, 30), rng() < 0.3); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.7 + rng() * 0.6, ax: 5, ay: tf.h - 1, z: -6 }); }
        else { const fp = ART.flowerPatch(rng.int(1, 30), rng.pick(['#ff8fb0', '#ffd75e', '#fff6e8', '#9fb8ff'])); B.decal(fp.cv, x * T, y * T, 1); }
      }
      return B;
    }
  };
})();
