/* Monde des possibles · maquette DA partagée par les trois directions.
   Dépend de window.MondeKit (géométrie + peintre actif) et de window.DA (réglages de la direction). */
(function () {
  'use strict';
  var K = window.MondeKit, DA = window.DA || {};
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, RM.matches ? Math.min(ms, 150) : ms); }); }
  var esc = K.util.esc;

  /* ------------------------------------------------------------ données */
  var ISL = [
    { id: 'home', domain: 'home', cx: 600, cy: 1170, rx: 195, ry: 140, tiers: 2, seed: 4, wobble: 0.1 },
    { id: 'musique', domain: 'musique', cx: 850, cy: 790, rx: 215, ry: 200, tiers: 5, seed: 9 },
    { id: 'trail', domain: 'trail', cx: 385, cy: 515, rx: 215, ry: 200, tiers: 5, seed: 21 }
  ];
  var FAR = [
    { cx: -180, cy: 330, rx: 230, ry: 160, seed: 31, tiers: 4 }, { cx: 880, cy: 250, rx: 260, ry: 170, seed: 41, tiers: 5 },
    { cx: 1450, cy: 520, rx: 240, ry: 180, seed: 51, tiers: 4 }, { cx: -250, cy: 930, rx: 210, ry: 170, seed: 61, tiers: 4 },
    { cx: 1460, cy: 1150, rx: 210, ry: 170, seed: 71, tiers: 5 }, { cx: 1060, cy: 1560, rx: 200, ry: 140, seed: 81, tiers: 3 },
    { cx: 120, cy: 1500, rx: 200, ry: 140, seed: 91, tiers: 3 }, { cx: 330, cy: -170, rx: 300, ry: 170, seed: 101, tiers: 5 },
    { cx: 1250, cy: -230, rx: 260, ry: 160, seed: 111, tiers: 4 }
  ];
  var GEO = {};
  var nPts = K.painter().islandPoints || 48;
  ISL.forEach(function (i) { GEO[i.id] = K.islandGeo(Object.assign({ n: nPts }, i)); });
  var FARGEO = FAR.map(function (i, j) { return K.islandGeo(Object.assign({ id: 'far' + j, n: nPts }, i)); });

  var NODES = [
    { id: 'm-house', d: 'musique', tier: 1, ang: 100, name: 'House', desc: 'Née à Chicago au milieu des années 1980, la house tient sur un kick régulier et des boucles chaleureuses.', zone: 'known', keys: { savoir: 'certifie', vivre: 'declare' }, avail: ['savoir', 'vivre'] },
    { id: 'm-techno', d: 'musique', tier: 1, ang: 68, name: 'Techno', desc: 'Née à Detroit, la techno met la machine au premier plan et la répétition au service de la transe.', zone: 'known', keys: { savoir: 'certifie', vivre: 'etaye' }, avail: ['savoir', 'vivre'] },
    { id: 'm-club', d: 'musique', tier: 1, ang: 132, name: 'Sortir en club', desc: 'Écouter la musique là où elle est faite pour être entendue, sur un vrai système de son.', zone: 'known', keys: { vivre: 'etaye', savoir: 'certifie' }, avail: ['savoir', 'vivre', 'transmettre'] },
    { id: 'm-controleur', d: 'musique', tier: 2, ang: 96, t: 0.45, name: 'Contrôleur DJ', desc: 'Deux platines et une table de mixage réunies dans un seul boîtier, branché à un ordinateur.', zone: 'known', keys: { savoir: 'certifie', faire: 'etaye' }, avail: ['savoir', 'faire', 'vivre'] },
    { id: 'm-beat', d: 'musique', tier: 2, ang: 62, t: 0.45, name: 'Premier beat', desc: 'Une grosse caisse, un clap et un charleston suffisent pour un premier squelette de morceau.', zone: 'known', keys: { faire: 'etaye', savoir: 'certifie' }, avail: ['savoir', 'faire'] },
    { id: 'm-beatmatch', d: 'musique', tier: 2, ang: 128, t: 0.5, name: 'Beatmatching', hint: 'Deux disques, un seul battement. L’oreille apprend à les accorder.', size: 6, zone: 'conscious', avail: ['savoir', 'faire', 'vivre'] },
    { id: 'm-synthese', d: 'musique', tier: 3, ang: 84, name: 'Synthèse soustractive', hint: 'Partir d’un bruit et sculpter un son en retirant ce qui dépasse.', size: 12, zone: 'conscious', avail: ['savoir', 'faire', 'vivre'] },
    { id: 'm-field', d: 'musique', tier: 3, ang: 118, name: 'Field recording', hint: 'Le monde entier sonne. Il suffit de lui tendre un micro.', size: 8, zone: 'conscious', avail: ['savoir', 'faire', 'vivre'] },
    { id: 'm-radio', d: 'musique', tier: 3, ang: 50, name: 'Radio associative', hint: 'Des voix de nuit qui passent des disques pour quelques milliers d’oreilles.', size: 5, zone: 'conscious', avail: ['savoir', 'vivre', 'transmettre'] },
    { id: 'm-modulaire', d: 'musique', tier: 5, ang: 100, t: 0.55, name: 'Synthèse modulaire', hint: 'Là-haut, des gens branchent des câbles pour faire parler des machines.', size: 22, zone: 'conscious', lueur: true, avail: ['savoir', 'faire', 'vivre', 'transmettre'] },
    { id: 't-30min', d: 'trail', tier: 1, ang: 82, name: 'Courir 30 minutes', desc: 'Tenir une demi-heure sans s’arrêter, à une allure qui laisse parler.', zone: 'known', keys: { vivre: 'declare', savoir: 'certifie' }, avail: ['savoir', 'vivre'] },
    { id: 't-club', d: 'trail', tier: 1, ang: 112, name: 'Run club', desc: 'Courir à plusieurs, chaque semaine, avec un rendez-vous fixe et des allures pour tous.', zone: 'known', keys: { vivre: 'certifie' }, avail: ['savoir', 'vivre', 'transmettre'] },
    { id: 't-chaussures', d: 'trail', tier: 1, ang: 52, name: 'Choisir ses chaussures', desc: 'Amorti, drop, accroche. Trois mots pour ne plus courir au hasard.', zone: 'known', keys: { savoir: 'certifie' }, avail: ['savoir', 'vivre'] },
    { id: 't-foret', d: 'trail', tier: 2, ang: 88, t: 0.45, name: 'Trail en forêt, 15 km', desc: 'Les premiers sentiers d’Île-de-France, avec des racines, des côtes et de la boue.', zone: 'known', keys: { vivre: 'etaye', faire: 'etaye' }, avail: ['savoir', 'faire', 'vivre'] },
    { id: 't-plan', d: 'trail', tier: 2, ang: 124, t: 0.5, name: 'Plan d’entraînement', hint: 'Courir plus loin commence par courir moins vite, plus souvent.', size: 7, zone: 'conscious', avail: ['savoir', 'faire'] },
    { id: 't-nutrition', d: 'trail', tier: 3, ang: 96, name: 'Nutrition d’effort', hint: 'Au-delà de deux heures, on court aussi avec son estomac.', size: 6, zone: 'conscious', avail: ['savoir', 'faire', 'vivre'] },
    { id: 't-carte', d: 'trail', tier: 3, ang: 60, name: 'Lire une carte', hint: 'Les lignes serrées racontent la pente avant les jambes.', size: 5, zone: 'conscious', avail: ['savoir', 'faire'] },
    { id: 't-30km', d: 'trail', tier: 3, ang: 130, name: 'Trail de 30 km', hint: 'Le cap où la tête compte autant que les jambes.', size: 9, zone: 'conscious', avail: ['savoir', 'faire', 'vivre'] },
    { id: 't-nuit', d: 'trail', tier: 4, ang: 92, t: 0.6, name: 'Course de nuit', hint: 'Certains courent quand tout le monde dort, avec un cercle de lumière pour seul horizon.', size: 10, zone: 'conscious', lueur: true, avail: ['savoir', 'vivre', 'transmettre'] }
  ];
  var POOL = {
    musique: [['Premier set', 'Une heure à tenir une salle, sans filet.', 6], ['Synthèse FM', 'Deux ondes se modulent et le métal se met à chanter.', 9], ['Sound design', 'Fabriquer le bruit exact d’une porte qui n’existe pas.', 11],
      ['Granulaire', 'Découper un son en milliers de grains et les faire neiger.', 7], ['Boîtes à rythmes', 'Seize pas, et toute une histoire de la danse.', 8], ['Live set', 'Jouer sans disques, avec des machines qui peuvent dire non.', 9],
      ['Mastering', 'Le dernier geste, celui qu’on n’entend que s’il manque.', 6], ['Lutherie électronique', 'Souder soi-même l’instrument dont on rêve.', 12], ['Composition générative', 'Écrire des règles et laisser la musique se jouer seule.', 10]],
    trail: [['Fractionné', 'Courir vite pour apprendre à courir longtemps.', 5], ['Renforcement', 'Les jambes se construisent aussi hors des sentiers.', 6], ['Dénivelé', 'Mille mètres de montée changent ce qu’on croyait savoir.', 9],
      ['Descente technique', 'Le moment où l’on apprend à faire confiance à ses pieds.', 7], ['Bâtons', 'Quatre appuis plutôt que deux quand la pente se dresse.', 4], ['Premier ultra', 'Au-delà du marathon, la course devient un voyage.', 14],
      ['Météo et sécurité', 'Lire le ciel avant qu’il ne décide pour toi.', 6], ['Skyrunning', 'Courir là où les sentiers s’arrêtent.', 8], ['Traversée en autonomie', 'Plusieurs jours, un sac, et la montagne pour seul ravito.', 11]]
  };
  function angDist(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
  ['musique', 'trail'].forEach(function (dom) {
    var taken = NODES.filter(function (n) { return n.d === dom; });
    var spec = [[1, [205, 240, 275, 310, 345]], [2, [10, 175, 205, 240, 275, 310, 345]], [3, [0, 22, 150, 178, 210, 245, 280, 315]],
      [4, [0, 36, 66, 100, 132, 162, 198, 236, 272, 310]], [5, [20, 60, 140, 180, 230, 290, 340]]];
    spec.forEach(function (sp) {
      sp[1].forEach(function (a) {
        if (taken.some(function (n) { return n.tier === sp[0] && angDist(n.ang, a) < 20; })) return;
        NODES.push({ id: dom + '-u' + sp[0] + '-' + a, d: dom, tier: sp[0], ang: a, zone: 'unknown', gen: true, avail: ['savoir', 'faire', 'vivre'] });
      });
    });
  });
  NODES.forEach(function (n, i) {
    var g = GEO[n.d], p = g.band(n.tier, n.ang, n.t === undefined ? 0.5 : n.t);
    n.x = p[0]; n.y = p[1]; n.seed = 7 + i * 13;
    n.z = K.tierZ(n.tier); n.p = K.project(n.x, n.y, n.z);
  });
  var BYID = {}; NODES.forEach(function (n) { BYID[n.id] = n; });

  var SCRIPT = [
    { node: 'm-beatmatch', title: 'Atelier de beatmatching', meta: '2 h · plaisir 5 sur 5 · utilité 4 sur 5', keys: { vivre: 'etaye', savoir: 'certifie' }, v: { kind: 'utilite', level: 1, name: 'Une cabine de mix' } },
    { node: 't-plan', title: 'Huit semaines de plan d’entraînement', meta: 'plaisir 3 sur 5 · utilité 5 sur 5', keys: { faire: 'etaye', savoir: 'certifie' }, v: { kind: 'utilite', level: 2, name: 'Le vestiaire du quartier' } },
    { node: 'm-synthese', title: 'Initiation à la synthèse soustractive', meta: '3 h · plaisir 5 sur 5 · utilité 3 sur 5', keys: { vivre: 'certifie', faire: 'etaye' }, v: { kind: 'plaisir', level: 2, name: 'Un arbre à fréquences' } },
    { node: 't-30km', title: 'Un trail de 32 km en forêt de Fontainebleau', meta: '4 h 40 · plaisir 5 sur 5 · utilité 4 sur 5', keys: { vivre: 'etaye', faire: 'etaye' }, v: { kind: 'plaisir', level: 3, name: 'Le grand chêne des sentiers' } },
    { node: 'm-field', title: 'Une nuit de field recording en forêt', meta: 'plaisir 4 sur 5 · utilité 4 sur 5', keys: { faire: 'etaye', vivre: 'declare' }, v: { kind: 'utilite', level: 3, name: 'La tour d’écoute' } },
    { node: 't-nuit', title: 'Une saison avec un club de course de nuit', meta: 'expérience longue · 4 mois · restitution remplie', long: true, keys: { vivre: 'certifie', savoir: 'certifie' }, v: { monument: true, name: 'Le grand cairn' } }
  ];
  var SPOTS = { musique: [[652, 1182], [646, 1088], [690, 1262]], trail: [[530, 1216], [550, 1106], [492, 1250]], monument: { trail: [458, 1132], musique: [764, 1158] } };
  var VILLAGE0 = [
    { id: 'v-home', kind: 'utilite', level: 2, domain: 'home', x: 600, y: 1162, name: 'Ta maison', from: 'Ton arrivée dans le monde' },
    { id: 'v-m1', kind: 'plaisir', level: 1, domain: 'musique', x: 692, y: 1120, name: 'Un massif de fleurs sonores', from: 'Sortir en club', pl: 5, ut: 2 },
    { id: 'v-m2', kind: 'utilite', level: 1, domain: 'musique', x: 712, y: 1216, name: 'Un petit studio', from: 'Premier beat', pl: 3, ut: 4 },
    { id: 'v-mon', monument: true, domain: 'musique', x: 764, y: 1158, name: 'Le phare des nuits', from: 'Trois ans dans un collectif de soirées (expérience longue)' },
    { id: 'v-t1', kind: 'plaisir', level: 2, domain: 'trail', x: 508, y: 1132, name: 'Un bosquet des sentiers', from: 'Trail en forêt, 15 km', pl: 5, ut: 3 },
    { id: 'v-t2', kind: 'utilite', level: 1, domain: 'trail', x: 468, y: 1186, name: 'Une cabane de run club', from: 'Run club', pl: 4, ut: 4 },
    { id: 'v-t3', kind: 'plaisir', level: 1, domain: 'trail', x: 566, y: 1226, name: 'Des fleurs au bord du chemin', from: 'Courir 30 minutes', pl: 3, ut: 3 }
  ];
  var ROOMB = [
    { domain: 'musique', tier: 1, ang: 158, t: 0.5 }, { domain: 'trail', tier: 1, ang: 22, t: 0.5 },
    { domain: 'musique', tier: 2, ang: 160, t: 0.55, open: true }, { domain: 'trail', tier: 2, ang: 22, t: 0.55, open: true }
  ];
  ROOMB.forEach(function (r) { var p = GEO[r.domain].band(r.tier, r.ang, r.t); r.x = p[0]; r.y = p[1]; r.p = K.project(p[0], p[1], K.tierZ(r.tier)); });

  function R(id, name, animal, q, st, mood, envie, keys, exps) { return { id: id, name: name, animal: animal, quartier: q, stages: st, mood: mood, envie: envie, keys: keys, exps: exps }; }
  var RES = {
    'musique-1': [
      R('lea', 'Léa', 'loutre', 'Paris 11e', { musique: 1 }, 'J’écoute un album entier sans rien faire d’autre. C’est nouveau pour moi.', 'Comprendre ce qui sépare la house de la techno.', [['savoir', 'certifie', 1], ['vivre', 'declare', 1]], [['Première soirée en club', 'declare']]),
      R('malik', 'Malik', 'renard', 'Paris 18e', { musique: 1, trail: 1 }, 'Je note les morceaux qui passent au bar et je cherche les labels le soir.', 'Trouver un disquaire qui conseille.', [['savoir', 'certifie', 2], ['vivre', 'etaye', 1]], [['Écoute commentée chez un disquaire', 'etaye']]),
      R('ines', 'Inès', 'chouette', 'Paris 20e', { musique: 2 }, 'Je viens pour les sets du dimanche après-midi.', 'Oser toucher un contrôleur.', [['savoir', 'certifie', 2], ['faire', 'etaye', 1], ['vivre', 'etaye', 1]], [['Festival en plein air', 'certifie'], ['Deux mixes enregistrés', 'etaye']]),
      R('zoe', 'Zoé', 'manta', 'Paris 10e', { musique: 2, trail: 2 }, 'Je cours avec des playlists à 170 battements par minute.', 'Relier mes deux îles.', [['savoir', 'certifie', 2], ['faire', 'etaye', 1], ['vivre', 'certifie', 1]], [['Playlist au tempo de ma foulée', 'etaye'], ['Soirée dans un club', 'certifie']]),
      R('paul', 'Paul', 'ourse', 'Paris 13e', { musique: 1 }, 'Je découvre l’ambient. Ça m’aide à travailler.', 'Un concert assis, au calme.', [['savoir', 'certifie', 1], ['vivre', 'declare', 1]], [['Concert d’ambient', 'declare']])
    ],
    'musique-5': [
      R('odile', 'Odile', 'chouette', 'Paris 19e', { musique: 5 }, 'Je patche le même module depuis dix ans et il me surprend encore.', 'Initier des débutants à la synthèse.', [['savoir', 'certifie', 5], ['faire', 'etaye', 4], ['vivre', 'certifie', 4], ['transmettre', 'certifie', 2]], [['Dix ans de live modulaire', 'certifie'], ['Atelier donné en médiathèque', 'certifie']]),
      R('sacha', 'Sacha', 'manta', 'Montreuil', { musique: 5, trail: 1 }, 'Mon système tient dans une valise. Je joue dans des lieux étranges.', 'Une performance audiovisuelle en extérieur.', [['savoir', 'certifie', 5], ['faire', 'etaye', 5], ['vivre', 'certifie', 3], ['transmettre', 'certifie', 1]], [['Résidence dans un tiers-lieu', 'certifie'], ['Album autoproduit', 'etaye']]),
      R('bastien', 'Bastien', 'bouquetin', 'Paris 14e', { musique: 5, trail: 3 }, 'Je soude mes propres modules le dimanche.', 'Ouvrir un atelier de lutherie électronique.', [['savoir', 'certifie', 5], ['faire', 'etaye', 6], ['vivre', 'certifie', 4], ['transmettre', 'certifie', 1]], [['Kit de module monté et documenté', 'etaye'], ['Salon de synthés', 'certifie']]),
      R('nour', 'Nour', 'renard', 'Paris 11e', { musique: 5 }, 'Je compose des pièces génératives qui jouent toute la nuit.', 'Une résidence dans une radio associative.', [['savoir', 'certifie', 5], ['faire', 'etaye', 4], ['vivre', 'certifie', 4], ['transmettre', 'certifie', 1]], [['Émission mensuelle', 'certifie'], ['Installation sonore', 'etaye']])
    ],
    'trail-1': [
      R('camille', 'Camille', 'bouquetin', 'Paris 15e', { trail: 1 }, 'Trente minutes sans m’arrêter. Je n’y croyais pas.', 'Mon premier 10 km.', [['savoir', 'certifie', 1], ['vivre', 'declare', 1]], [['Trente minutes au parc', 'declare']]),
      R('yanis', 'Yanis', 'loutre', 'Paris 12e', { trail: 1, musique: 1 }, 'Le run club du jeudi, c’est mon rendez-vous de la semaine.', 'Courir hors du bitume.', [['savoir', 'certifie', 1], ['vivre', 'certifie', 1]], [['Six jeudis au run club', 'certifie']]),
      R('jeanne', 'Jeanne', 'ourse', 'Paris 17e', { trail: 2 }, 'J’ai changé de chaussures et tout a changé.', 'Un trail découverte en forêt.', [['savoir', 'certifie', 2], ['faire', 'etaye', 1], ['vivre', 'etaye', 1]], [['Course de 10 km', 'etaye'], ['Trace GPX de 12 km', 'etaye']]),
      R('theo', 'Théo', 'renard', 'Paris 20e', { trail: 1 }, 'Je cours au lever du jour, avant que le parc se remplisse.', 'Trouver un groupe pour le dimanche.', [['savoir', 'certifie', 1], ['vivre', 'declare', 1]], [['Sorties matinales', 'declare']]),
      R('aicha', 'Aïcha', 'chouette', 'Paris 9e', { trail: 2 }, 'Je marche vite et je cours un peu, à mon rythme.', 'Une randonnée à la journée.', [['savoir', 'certifie', 2], ['vivre', 'etaye', 1], ['faire', 'etaye', 1]], [['Randonnée en vallée de Chevreuse', 'etaye']])
    ],
    'trail-5': [
      R('mathis', 'Mathis', 'bouquetin', 'Paris 18e', { trail: 5 }, 'Deux nuits dehors sur un ultra, et l’envie d’y retourner.', 'Une traversée en autonomie.', [['savoir', 'certifie', 5], ['faire', 'etaye', 4], ['vivre', 'certifie', 5], ['transmettre', 'certifie', 1]], [['Ultra de 160 km', 'certifie'], ['Saison de skyrunning', 'etaye']]),
      R('rose', 'Rose', 'manta', 'Paris 5e', { trail: 5, musique: 2 }, 'Je cours avec une frontale et un podcast que j’ai monté moi-même.', 'Accompagner quelqu’un sur son premier ultra.', [['savoir', 'certifie', 5], ['faire', 'etaye', 4], ['vivre', 'certifie', 4], ['transmettre', 'certifie', 2]], [['Ultra de nuit en montagne', 'certifie'], ['Podcast sonore de course', 'etaye']]),
      R('hugo', 'Hugo', 'ourse', 'Paris 16e', { trail: 5 }, 'J’ai appris la montagne avec un guide. Maintenant je la lis seul.', 'Encadrer des sorties, une fois diplômé.', [['savoir', 'certifie', 6], ['faire', 'etaye', 4], ['vivre', 'certifie', 4], ['transmettre', 'certifie', 1]], [['Stage montagne avec un guide', 'certifie'], ['Traversée de trois jours', 'etaye']]),
      R('lina', 'Lina', 'renard', 'Paris 10e', { trail: 5, musique: 3 }, 'Un col de nuit, c’est le silence le plus fort que je connaisse.', 'Du skyrunning cet été.', [['savoir', 'certifie', 5], ['faire', 'etaye', 5], ['vivre', 'certifie', 4], ['transmettre', 'certifie', 1]], [['Course de nuit de 80 km', 'certifie'], ['Plan d’entraînement partagé', 'certifie']])
    ]
  };
  Object.keys(RES).forEach(function (k) { var t = +k.split('-')[1]; RES[k].forEach(function (r) { r.tier = t; r.domain = k.split('-')[0]; }); });

  /* ------------------------------------------------------------- état */
  var S = {
    animal: 'renard', stages: { musique: 2, trail: 2 }, slots: {}, step: 0, total: 180, busy: false,
    screen: 'map', room: { domain: 'musique', tier: 1 }, cam: { s: 1, tx: 0, ty: 0 }, fit: 1, poolIdx: { musique: 0, trail: 0 },
    village: VILLAGE0.slice(), spotIdx: { musique: 0, trail: 0 }, sound: false, extra: 0
  };
  function counts() {
    var k = 0, c = 0;
    NODES.forEach(function (n) { if (n.zone === 'known') k++; else if (n.zone === 'conscious') c++; });
    return { known: k, brume: c, fog: S.total - k - c, total: S.total };
  }

  /* ------------------------------------------------------------- son */
  var Snd = (function () {
    var ctx = null, master = null, pad = [];
    var cfg = DA.sound || { pad: [110, 164.8, 220], wave: 'sine', scale: [523.3, 587.3, 659.3, 784, 880, 1046.5], cutoff: 900 };
    function on() {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 1.2);
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cfg.cutoff; lp.Q.value = 0.6;
      var g = ctx.createGain(); g.gain.value = 0.045; lp.connect(g); g.connect(master);
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = cfg.cutoff * 0.45; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      pad = cfg.pad.map(function (fq, i) {
        var o = ctx.createOscillator(); o.type = i === 1 ? 'triangle' : 'sine'; o.frequency.value = fq; o.detune.value = (i - 1) * 6; o.connect(lp); o.start(); return o;
      }).concat([lfo]);
      return true;
    }
    function off() {
      if (!ctx) return; var c = ctx; master.gain.linearRampToValueAtTime(0, c.currentTime + 0.4);
      setTimeout(function () { try { c.close(); } catch (e) {} }, 500); ctx = null;
    }
    function note(fq, dur, vol, type) {
      if (!ctx) return;
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), d = ctx.createDelay(), fb = ctx.createGain();
      o.type = type || cfg.wave; o.frequency.value = fq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      d.delayTime.value = cfg.delay || 0.26; fb.gain.value = cfg.feedback || 0.32; o.connect(g); g.connect(master); g.connect(d); d.connect(fb); fb.connect(d); d.connect(master);
      o.start(t); o.stop(t + dur + 0.05);
    }
    return {
      toggle: function () { if (ctx) { off(); return false; } return on(); },
      chime: function (n) { if (!ctx) return; var sc = cfg.scale; for (var i = 0; i < (n || 3); i++) (function (i) { setTimeout(function () { note(sc[(i * 2 + S.step) % sc.length], 1.6, 0.07); }, i * 140); })(i); },
      grow: function () { note(cfg.scale[0] / 2, 1.2, 0.08); setTimeout(function () { note(cfg.scale[4], 1.4, 0.05); }, 180); },
      tick: function () { note(cfg.scale[3] * 2, 0.12, 0.025, 'sine'); }
    };
  })();

  /* ------------------------------------------------------------- icônes */
  var ICO = {
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18c2-1 3.5-1 5 0s3 1 5 0 3.5-1 5 0 2 .5 3 0"/><path d="M6 15c.5-3 2-6 4-6 1.6 0 2 2 3.5 2S16 8 17 8c1.6 0 2.4 3.2 2.7 7"/><circle cx="10" cy="5" r="1.4"/></svg>',
    avatar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4l2.5 4.5M18 4l-2.5 4.5"/><path d="M5 12c0-3 3-5 7-5s7 2 7 5-3 5-7 5-7-2-7-5z"/><path d="M8 20c1-2 2.5-3 4-3s3 1 4 3"/></svg>',
    rooms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18M5 20V10l7-5 7 5v10"/><path d="M10 20v-5h4v5"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>',
    soundOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
  };
  var ZSW = DA.zoneSwatch || function (z) {
    return '<svg class="sw" viewBox="0 0 12 12" aria-hidden="true">' + (z === 'known' ? '<circle cx="6" cy="6" r="5" fill="var(--z-known)"/>' : z === 'brume' ? '<circle cx="6" cy="6" r="4.6" fill="none" stroke="var(--z-brume-ink)" stroke-width="1.4" stroke-dasharray="2 1.6"/>' : '<rect x="1" y="1" width="10" height="10" rx="3" fill="var(--z-fog)" stroke="var(--z-fog-ink)"/>') + '</svg>';
  };

  /* ------------------------------------------------------------- squelette */
  var app = document.getElementById('app');
  app.innerHTML =
    '<header class="top"><div class="brand">' + (DA.mark ? DA.mark() : '') + '<div class="brand-t"><b>Monde des possibles</b><span>Direction ' + esc(DA.letter) + ' · ' + esc(DA.name) + '</span></div></div>' +
    '<div class="top-r"><button class="ibtn" id="snd" aria-pressed="false" aria-label="Activer le son" title="Son discret">' + ICO.soundOff + '</button></div></header>' +
    '<main>' +
    '<section class="screen" id="sc-map" aria-label="Carte de l’univers"><div class="map-wrap"><svg id="map" role="application" aria-label="Archipel. Glisser pour se déplacer, pincer ou molette pour zoomer."><g id="cam"></g></svg></div>' +
    '<div class="map-over"><div class="gauge" id="gauge" aria-live="polite"></div>' +
    '<div class="zoom"><button class="ibtn" id="zin" aria-label="Zoomer">' + ICO.plus + '</button><button class="ibtn" id="zout" aria-label="Dézoomer">' + ICO.minus + '</button><button class="ibtn" id="zfit" aria-label="Recentrer la carte">' + ICO.home + '</button></div>' +
    '<div class="toast" id="toast" role="status"></div><div class="sigcard" id="sig" role="status"></div>' +
    '<div class="live"><button class="btn btn-p" id="live">' + ICO.spark + '<span>Vivre une expérience</span></button><small id="livecap">démonstration · 1 sur 6</small></div></div></section>' +
    '<section class="screen" id="sc-avatar" aria-label="Avatar"><div class="av"><div class="av-stage" id="avstage"></div><div class="av-ctrl" id="avctrl"></div></div></section>' +
    '<section class="screen" id="sc-rooms" aria-label="Salles"><div class="rooms"><div class="rooms-in" id="rooms"></div></div></section>' +
    '<aside class="sheet" id="sheet" aria-modal="false" role="dialog" aria-labelledby="sheet-title" tabindex="-1"></aside>' +
    '</main>' +
    '<nav class="tabs" role="tablist" aria-label="Écrans">' +
    [['map', 'Carte', ICO.map], ['avatar', 'Avatar', ICO.avatar], ['rooms', 'Salles', ICO.rooms]].map(function (t) {
      return '<button class="tab" role="tab" id="tab-' + t[0] + '" data-screen="' + t[0] + '" aria-selected="false">' + t[2] + '<span>' + t[1] + '</span><i class="tab-dot"></i></button>';
    }).join('') + '</nav>';

  K.mount();

  /* ------------------------------------------------------------- carte */
  var svg = $('#map'), cam = $('#cam');
  function vpos(v) {
    var g = GEO.home, k = 0; for (var r = 0; r < g.rings.length; r++) if (g.inside(r, v.x, v.y)) k = r + 1;
    return K.project(v.x, v.y, K.tierZ(k));
  }
  function villageSvg(v, grow) {
    var p = vpos(v), inner = v.monument ? K.monument({ domain: v.domain }) : K.village({ kind: v.kind, level: v.level, domain: v.domain, pleasure: v.pl || 4 });
    return '<g class="vil" data-v="' + v.id + '" transform="translate(' + K.util.f(p[0]) + ' ' + K.util.f(p[1]) + ')"><g class="vsc"><g' + (grow ? ' class="mk-grow"' : '') + '>' + inner + '</g></g></g>';
  }
  function avatarOnMap() {
    var p = K.project(632, 1182, K.tierZ(2));
    return '<g id="mapav" transform="translate(' + K.util.f(p[0]) + ' ' + K.util.f(p[1]) + ')"><g class="vsc"><g transform="translate(-17 -40) scale(.17)">' + K.avatar({ animal: S.animal, stages: S.stages, slots: S.slots, bare: true }) + '</g></g></g>';
  }
  function buildMap() {
    var L = [];
    L.push(K.sea({ x: -1100, y: -900, w: 3300, h: 2800, seed: 3 }));
    FARGEO.forEach(function (g) { L.push(K.island(g, { domain: 'inconnu', far: true })); });
    ISL.forEach(function (i) { L.push(K.island(GEO[i.id], { domain: i.domain })); });
    ['musique', 'trail'].forEach(function (d) {
      var ids = d === 'musique' ? ['m-house', 'm-controleur', 'm-synthese', 'm-modulaire'] : ['t-30min', 't-foret', 't-nutrition', 't-nuit'];
      var start = GEO[d].band(1, BYID[ids[0]].ang, 0.02);
      var pts = [K.project(start[0], start[1], K.tierZ(1))].concat(ids.map(function (id) { return BYID[id].p; }));
      L.push(K.depthPath(pts, { domain: d }));
    });
    ROOMB.forEach(function (r) { L.push('<g class="roomb" transform="translate(' + K.util.f(r.p[0]) + ' ' + K.util.f(r.p[1]) + ')"><g class="vsc">' + K.roomBuilding({ domain: r.domain, tier: r.tier, open: true }) + '</g></g>'); });
    L.push('<g id="village">' + S.village.slice().sort(function (a, b) { return a.y - b.y; }).map(function (v) { return villageSvg(v); }).join('') + avatarOnMap() + '</g>');
    var sorted = NODES.slice().sort(function (a, b) { return a.p[1] - b.p[1]; });
    L.push('<g id="cells-fog">' + sorted.map(function (n) { return K.cell({ id: n.id, x: n.p[0], y: n.p[1], zone: n.zone, domain: n.d, fogR: 62 + n.tier * 7, seed: n.seed, part: 'fog' }); }).join('') + '</g>');
    var clear = [{ x: 600, y: 1150, r: 300 }, { x: 850, y: 900, r: 200 }, { x: 385, y: 640, r: 190 }, { x: 620, y: 900, r: 200 }];
    var CLR = [[600, 1130, 430, 300], [385, 640, 320, 225], [850, 900, 320, 225], [620, 880, 320, 270], [270, 990, 230, 170]];
    var puffs = K.fogField({
      x0: -1100, y0: -900, x1: 2200, y1: 1900, step: DA.fogStep || 130, seed: 12, clear: clear,
      dense: function (x, y) {
        var c = 0;
        CLR.forEach(function (q) { var dx = (x - q[0]) / q[2], dy = (y - q[1]) / q[3]; c = Math.max(c, Math.min(1, (1 - Math.sqrt(dx * dx + dy * dy)) * 3.2)); });
        return 1 - c;
      }
    }).map(function (q) { var pp = K.project(q[0], q[1], DA.fogZ || 0); return [K.util.f(pp[0]), K.util.f(pp[1]), q[2]]; });
    L.push(K.fogBank(puffs, { layer: 'back' }));
    ['musique', 'trail'].forEach(function (d) { L.push(K.ghost(GEO[d], { opacity: 0.16, domain: d })); });
    FARGEO.forEach(function (g) { L.push(K.ghost(g, { opacity: 0.13, far: true })); });
    L.push(K.fogBank(puffs, { layer: 'front' }));
    var fl = K.project(DA.fogLabelX || 640, DA.fogLabelY || 330, DA.fogZ || 0);
    L.push('<g id="foglabel">' + fogLabelSvg(fl) + '</g>');
    L.push('<g id="cells-mark">' + sorted.map(function (n) {
      return K.cell({ id: n.id, x: n.p[0], y: n.p[1], zone: n.zone, domain: n.d, label: n.name, size: n.size, keys: n.keys, lueur: n.lueur, part: 'marker' });
    }).join('') + '</g>');
    ISL.forEach(function (i) {
      var p = K.project(i.cx + (i.id === 'trail' ? -60 : i.id === 'musique' ? 40 : 0), i.cy + i.ry + (i.id === 'home' ? 60 : 50), 0);
      L.push('<g transform="translate(' + K.util.f(p[0]) + ' ' + K.util.f(p[1]) + ')"><g class="isl-l">' + K.label(i.id === 'home' ? 'Ton village' : K.DOMAINS[i.domain].name, { x: 0, y: 0, size: i.id === 'home' ? 24 : 26, cls: 'mk-label-island' }) + '</g></g>');
    });
    L.push('<g id="fx"></g>');
    cam.innerHTML = L.join('');
    $$('.mk-cell-marker', cam).forEach(function (el) { decorateCell(el); });
  }
  function fogLabelSvg(p) {
    var c = counts();
    return K.fogLabel({ x: p[0], y: p[1], text: '≈ ' + c.fog + ' territoires dans le brouillard', sub: 'et d’autres îles, encore sans nom', size: DA.fogLabelSize || 44 });
  }
  function decorateCell(el) {
    var n = BYID[el.getAttribute('data-id')];
    if (n.zone === 'unknown') { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); return; }
    el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button');
    el.setAttribute('aria-label', n.zone === 'known' ? n.name + ', territoire connu' : 'Territoire inconnu dans la brume, environ ' + n.size + ' sous-territoires');
  }
  function setZone(n, z) {
    n.zone = z;
    $$('.mk-cell[data-id="' + n.id + '"]', cam).forEach(function (el) { el.setAttribute('data-zone', z); if (el.classList.contains('mk-cell-marker')) decorateCell(el); });
  }

  /* caméra */
  function applyCam(fly) {
    cam.classList.toggle('fly', !!fly && !RM.matches);
    cam.style.transform = 'translate(' + S.cam.tx + 'px,' + S.cam.ty + 'px) scale(' + S.cam.s + ')';
    var ms = Math.max(1, Math.min(1.85, (DA.msBase || 0.6) / S.cam.s));
    if (Math.abs(ms - (S.ms || 0)) > 0.01) { S.ms = ms; cam.style.setProperty('--ms', ms.toFixed(3)); cam.style.setProperty('--ms2', Math.min(ms, 1.45).toFixed(3)); cam.style.setProperty('--ms3', Math.min(ms, 1.35).toFixed(3)); }
    svg.classList.toggle('lod-far', S.cam.s < (DA.lodScale || 1.75));
  }
  function bounds() {
    var pts = [[150, 270], [1085, 270], [150, 1320], [1085, 1320]].map(function (q) { return K.project(q[0], q[1], 0); });
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    return [Math.min.apply(0, xs), Math.min.apply(0, ys) - (DA.fitTopExtra || 0), Math.max.apply(0, xs), Math.max.apply(0, ys)];
  }
  function fit(fly) {
    var W = svg.clientWidth, H = svg.clientHeight, b = bounds(), top = ($('#gauge').offsetHeight || 100) + 18, bot = 86;
    var s = Math.min(W / (b[2] - b[0]), (H - top - bot) / (b[3] - b[1]));
    S.fit = s; S.cam.s = s;
    S.cam.tx = (W - (b[2] - b[0]) * s) / 2 - b[0] * s;
    S.cam.ty = top + ((H - top - bot) - (b[3] - b[1]) * s) / 2 - b[1] * s;
    applyCam(fly);
  }
  function clampS(s) { return Math.max(S.fit * 0.5, Math.min(S.fit * 5, s)); }
  function zoomAt(f, cx, cy, fly) {
    var s = clampS(S.cam.s * f), k = s / S.cam.s;
    S.cam.tx = cx - (cx - S.cam.tx) * k; S.cam.ty = cy - (cy - S.cam.ty) * k; S.cam.s = s; applyCam(fly);
  }
  function flyTo(p, s) {
    var W = svg.clientWidth, H = svg.clientHeight; S.cam.s = clampS(s);
    S.cam.tx = W / 2 - p[0] * S.cam.s; S.cam.ty = H * 0.55 - p[1] * S.cam.s; applyCam(true);
  }

  /* gestes */
  var ptrs = {}, gest = null;
  function pt(e) { var r = svg.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  svg.addEventListener('pointerdown', function (e) {
    if (e.button && e.button !== 0) return;
    svg.setPointerCapture(e.pointerId); ptrs[e.pointerId] = pt(e);
    var ids = Object.keys(ptrs);
    if (ids.length === 1) gest = { type: 'pan', x: ptrs[ids[0]].x, y: ptrs[ids[0]].y, tx: S.cam.tx, ty: S.cam.ty, moved: false, target: e.target };
    else if (ids.length === 2) {
      var a = ptrs[ids[0]], b = ptrs[ids[1]];
      gest = { type: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), s: S.cam.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, tx: S.cam.tx, ty: S.cam.ty, moved: true };
    }
    applyCam(false);
  });
  svg.addEventListener('pointermove', function (e) {
    if (!ptrs[e.pointerId] || !gest) return;
    ptrs[e.pointerId] = pt(e);
    var ids = Object.keys(ptrs);
    if (gest.type === 'pan') {
      var p = ptrs[ids[0]], dx = p.x - gest.x, dy = p.y - gest.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) { gest.moved = true; svg.classList.add('dragging'); }
      if (gest.moved) { S.cam.tx = gest.tx + dx; S.cam.ty = gest.ty + dy; applyCam(false); }
    } else if (ids.length >= 2) {
      var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      var s = clampS(gest.s * d / gest.d), wx = (gest.mx - gest.tx) / gest.s, wy = (gest.my - gest.ty) / gest.s;
      S.cam.s = s; S.cam.tx = mx - wx * s; S.cam.ty = my - wy * s; applyCam(false);
    }
  });
  function endPtr(e) {
    if (!ptrs[e.pointerId]) return;
    var wasTap = gest && gest.type === 'pan' && !gest.moved && Object.keys(ptrs).length === 1;
    var p = ptrs[e.pointerId]; delete ptrs[e.pointerId]; svg.classList.remove('dragging');
    var ids = Object.keys(ptrs);
    if (ids.length === 1) gest = { type: 'pan', x: ptrs[ids[0]].x, y: ptrs[ids[0]].y, tx: S.cam.tx, ty: S.cam.ty, moved: true };
    else if (!ids.length) { if (wasTap && e.type === 'pointerup') tapAt(p, gest.target); gest = null; }
  }
  svg.addEventListener('pointerup', endPtr); svg.addEventListener('pointercancel', endPtr);
  svg.addEventListener('wheel', function (e) { e.preventDefault(); var p = pt(e); zoomAt(Math.exp(-e.deltaY * 0.0016), p.x, p.y, false); }, { passive: false });
  svg.addEventListener('keydown', function (e) {
    var cell = e.target.closest && e.target.closest('.mk-cell');
    if (cell && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openNode(BYID[cell.getAttribute('data-id')]); return; }
    var st = 60, m = { ArrowLeft: [st, 0], ArrowRight: [-st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] }[e.key];
    if (m && !cell) { S.cam.tx += m[0]; S.cam.ty += m[1]; applyCam(true); e.preventDefault(); }
    if (e.key === '+' || e.key === '=') zoomAt(1.3, svg.clientWidth / 2, svg.clientHeight / 2, true);
    if (e.key === '-') zoomAt(1 / 1.3, svg.clientWidth / 2, svg.clientHeight / 2, true);
  });
  svg.setAttribute('tabindex', '0');
  $('#zin').onclick = function () { zoomAt(1.35, svg.clientWidth / 2, svg.clientHeight / 2, true); };
  $('#zout').onclick = function () { zoomAt(1 / 1.35, svg.clientWidth / 2, svg.clientHeight / 2, true); };
  $('#zfit').onclick = function () { fit(true); };

  function toScreen(p) { return [p[0] * S.cam.s + S.cam.tx, p[1] * S.cam.s + S.cam.ty]; }
  function tapAt(p, target) {
    if (S.busy) return;
    var best = null, bd = 30;
    NODES.forEach(function (n) {
      if (n.zone === 'unknown') return;
      var q = toScreen(n.p), d = Math.hypot(q[0] - p.x, q[1] - p.y);
      if (d < bd) { bd = d; best = { t: 'node', n: n }; }
    });
    ROOMB.forEach(function (r) { var q = toScreen([r.p[0], r.p[1] - 20]), d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < bd) { bd = d; best = { t: 'room', r: r }; } });
    S.village.forEach(function (v) { var vp = vpos(v), q = toScreen([vp[0], vp[1] - 14]), d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < bd) { bd = d; best = { t: 'vil', v: v }; } });
    Snd.tick();
    if (best && best.t === 'node') return openNode(best.n);
    if (best && best.t === 'room') return openRoomB(best.r);
    if (best && best.t === 'vil') return openVillage(best.v);
    if (target && target.closest && (target.closest('.mk-bank') || target.closest('.mk-cell[data-zone=unknown]') || target.closest('.mk-foglabel'))) return openFog();
    closeSheet();
  }

  /* jauge */
  var prevCounts = null;
  function renderGauge(delta) {
    var c = counts(), dom = DA.gaugeWord || 'territoires';
    $('#gauge').innerHTML = '<div class="gauge-l">Tu connais <b>' + c.known + '</b> ' + dom + ' sur ≈ <b>' + c.total + '</b></div>' +
      '<div class="gauge-bar" aria-hidden="true"><i class="g-known" style="flex-grow:' + c.known + '"></i><i class="g-brume" style="flex-grow:' + c.brume + '"></i><i class="g-fog" style="flex-grow:' + c.fog + '"></i></div>' +
      '<div class="gauge-k"><span>' + ZSW('known') + 'connu ' + c.known + '</span><span>' + ZSW('brume') + 'dans la brume ' + c.brume + '</span><span>' + ZSW('fog') + 'brouillard ≈ ' + c.fog + '</span></div>' +
      '<div class="gauge-d' + (delta ? ' on' : '') + '">' + (delta || '') + '</div>';
    prevCounts = c;
  }

  /* fiches */
  var sheet = $('#sheet'), lastFocus = null;
  function openSheet(html) {
    lastFocus = document.activeElement;
    sheet.innerHTML = '<div class="grip" aria-hidden="true"></div>' + html;
    sheet.classList.add('on');
    var cl = $('.close', sheet); if (cl) cl.onclick = closeSheet;
    setTimeout(function () { sheet.focus({ preventScroll: true }); }, 50);
  }
  function closeSheet() { if (!sheet.classList.contains('on')) return; sheet.classList.remove('on'); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  function head(kicker, title) {
    return '<div class="sheet-h"><div><div class="sheet-k">' + kicker + '</div><h2 id="sheet-title">' + title + '</h2></div><button class="ibtn close" aria-label="Fermer la fiche">' + ICO.close + '</button></div>';
  }
  function trustLegend() {
    return '<div class="trust-legend">' + K.TRUST.map(function (t) { return '<span>' + K.trustIcon(t.id) + '<b>' + t.label + '</b> ' + t.desc + '</span>'; }).join('') + '</div>';
  }
  function keyChips(n) {
    return '<div class="chips">' + K.KEYS.filter(function (k) { return n.avail.indexOf(k.id) >= 0 || (n.keys && n.keys[k.id]); }).map(function (k) {
      var tr = n.keys && n.keys[k.id]; return K.keyChip(k.id, { got: !!tr, trust: tr });
    }).join('') + '</div>';
  }
  function openNode(n) {
    var isl = K.DOMAINS[n.d].name + ' · palier ' + n.tier;
    if (n.zone === 'known') {
      openSheet(head(isl, esc(n.name)) + '<span class="zpill">' + ZSW('known') + 'Connu</span><p>' + esc(n.desc || 'Territoire éclairé par une expérience récente.') + '</p>' +
        '<h3>Tes clés sur ce territoire</h3>' + keyChips(n) + '<h3>Confiance</h3>' + trustLegend());
    } else {
      openSheet(head(isl + (n.lueur ? ' · lueur' : ''), '? <span class="blur" aria-hidden="true">' + esc(n.name) + '</span><span class="sr">nom encore flou</span>') +
        '<span class="zpill">' + ZSW('brume') + 'Inconnu conscient · dans la brume</span><p class="hint">' + esc(n.hint) + '</p>' +
        '<p>≈ ' + n.size + ' sous-territoires se cachent derrière ce nom. Une seule clé suffit pour l’éclairer.</p>' +
        '<h3>Clés possibles</h3>' + keyChips(n) +
        '<div class="row"><button class="btn btn-p" id="livehere">' + ICO.spark + 'Vivre ici (démo)</button></div>');
      $('#livehere').onclick = function () { closeSheet(); live(n.id); };
    }
  }
  function openFog() {
    var c = counts();
    openSheet(head('Inconnu inconscient', 'Le brouillard') + '<span class="zpill">' + ZSW('fog') + 'Brouillard opaque</span>' +
      '<p class="hint">Ce que tu ne sais pas que tu ignores.</p><p>≈ ' + c.fog + ' territoires dont tu ne soupçonnes pas encore l’existence. Tu n’en vois que la masse : le contour des îles et le relief sous la brume.</p>' +
      '<p>Il recule quand une expérience éclaire un territoire voisin. Plus tu en sais, plus il paraît grand.</p>');
  }
  function openRoomB(r) {
    var room = K.ROOMS[r.domain][r.tier] || { name: r.tier === 2 ? (r.domain === 'musique' ? 'La cabine' : 'Le sentier de forêt') : '', desc: 'Salle ouverte au palier ' + r.tier + '.' };
    var hasScene = !!K.ROOMS[r.domain][r.tier];
    openSheet(head(K.DOMAINS[r.domain].name + ' · salle du palier ' + r.tier, esc(room.name)) + '<p>' + esc(room.desc) + '</p>' +
      (hasScene ? '<p>' + RES[r.domain + '-' + r.tier].length + ' habitants de ce palier y passent en ce moment.</p><div class="row"><button class="btn btn-p" id="enter">Entrer</button></div>' : '<p>Ouverte, car tu as atteint le palier 2. La maquette montre seulement les paliers 1 et 5.</p>'));
    if (hasScene) $('#enter').onclick = function () { closeSheet(); S.room = { domain: r.domain, tier: r.tier }; show('rooms'); };
  }
  function openVillage(v) {
    var kind = v.monument ? 'Monument · expérience longue' : (v.kind === 'plaisir' ? 'Végétation · née du plaisir' : 'Bâtiment · né de l’utilité');
    openSheet(head('Ton village · ' + kind, esc(v.name)) + '<p>Posé par : ' + esc(v.from) + '.</p>' +
      (v.monument ? '<p>Une expérience d’au moins un mois, restituée en trois questions, érige un monument.</p>' :
        '<p>' + (v.pl ? 'Plaisir ' + v.pl + ' sur 5 · utilité ' + v.ut + ' sur 5. ' : '') + 'Niveau ' + (v.level || 1) + ' sur 3 : il grandit avec ton niveau dans le domaine.</p>' +
        '<p>Le plaisir colore et fait pousser la végétation, l’utilité construit les bâtiments.</p>'));
  }

  /* ------------------------------------------------------------- démo */
  var toastT = null;
  function toast(html, ms) { var t = $('#toast'); t.innerHTML = html; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, ms || 3800); }
  function burst(p, color) {
    var fx = $('#fx');
    fx.insertAdjacentHTML('beforeend', '<g transform="translate(' + K.util.f(p[0]) + ' ' + K.util.f(p[1]) + ')"><circle class="mk-burst" r="22" fill="none" stroke="' + color + '" stroke-width="3"/><circle class="mk-burst" style="animation-delay:.25s" r="22" fill="none" stroke="' + color + '" stroke-width="1.6"/></g>');
    var g = fx.lastChild; setTimeout(function () { if (g && g.parentNode) g.parentNode.removeChild(g); }, 1800);
  }
  function updateLiveBtn() {
    var b = $('#live'), cap = $('#livecap');
    if (S.step >= SCRIPT.length) { $('span', b).textContent = 'Rejouer la démonstration'; cap.textContent = 'six expériences vécues'; }
    else { $('span', b).textContent = 'Vivre une expérience'; cap.textContent = 'démonstration · ' + (S.step + 1) + ' sur ' + SCRIPT.length; }
  }
  function reset() {
    NODES.forEach(function (n) { n.zone = n.zone0; n.keys = n.keys0 ? Object.assign({}, n.keys0) : undefined; if (n.gen) { n.name = undefined; n.hint = undefined; n.size = undefined; } });
    S.step = 0; S.extra = 0; S.total = 180; S.stages = { musique: 2, trail: 2 }; S.village = VILLAGE0.slice(); S.spotIdx = { musique: 0, trail: 0 }; S.poolIdx = { musique: 0, trail: 0 }; S.slots = {};
    buildMap(); renderGauge(); updateLiveBtn(); fit(true); renderAvatar();
  }
  NODES.forEach(function (n) { n.zone0 = n.zone; n.keys0 = n.keys ? Object.assign({}, n.keys) : null; });

  async function live(nodeId) {
    if (S.busy) return;
    var sc;
    if (!nodeId) {
      while (S.step < SCRIPT.length && BYID[SCRIPT[S.step].node].zone === 'known') S.step++;
      if (S.step >= SCRIPT.length) { reset(); return; }
      sc = SCRIPT[S.step];
    } else sc = SCRIPT.filter(function (x) { return x.node === nodeId; })[0];
    var n = BYID[nodeId || sc.node];
    if (!n || n.zone === 'known') return;
    if (!sc) sc = { node: n.id, title: 'Une expérience autour de « ' + n.name + ' »', meta: 'plaisir 4 sur 5 · utilité 4 sur 5', keys: { vivre: 'declare' }, v: { kind: S.extra++ % 2 ? 'plaisir' : 'utilite', level: 1, name: 'Un nouvel élément' } };
    S.busy = true; $('#live').disabled = true; closeSheet();
    var dom = n.d, col = K.DOMAINS[dom].color, idx = SCRIPT.indexOf(sc);
    if (idx >= 0) { if (idx > S.step) { SCRIPT.splice(idx, 1); SCRIPT.splice(S.step, 0, sc); } S.step++; }
    toast('<div class="toast-k">' + (sc.long ? 'Expérience longue vécue' : 'Expérience vécue') + '</div><div class="toast-t">' + esc(sc.title) + '</div><div class="chips">' +
      Object.keys(sc.keys).map(function (k) { return K.keyChip(k, { got: true, trust: sc.keys[k] }); }).join('') + '</div>', 3400);
    flyTo(n.p, S.fit * 2.1);
    await sleep(1000);
    n.keys = Object.assign({}, sc.keys);
    var mk = $('.mk-cell-marker[data-id="' + n.id + '"]', cam);
    if (mk) mk.outerHTML = K.cell({ id: n.id, x: n.p[0], y: n.p[1], zone: 'conscious', domain: n.d, label: n.name, size: n.size, keys: n.keys, lueur: n.lueur, part: 'marker' });
    var mk2 = $('.mk-cell-marker[data-id="' + n.id + '"]', cam); mk2.getBoundingClientRect();
    setZone(n, 'known'); burst(n.p, col); Snd.chime(4);
    await sleep(1100);
    var cands = NODES.filter(function (m) { return m.d === dom && m.zone === 'unknown' && m.tier >= n.tier && m.tier <= n.tier + 1; })
      .sort(function (a, b) { return Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y); }).slice(0, 2);
    var grow = 0;
    cands.forEach(function (m, i) {
      var pool = POOL[dom][S.poolIdx[dom]++ % POOL[dom].length]; m.name = pool[0]; m.hint = pool[1]; m.size = pool[2]; grow += Math.ceil(pool[2] / 2);
      var el = $('.mk-cell-marker[data-id="' + m.id + '"]', cam);
      el.outerHTML = K.cell({ id: m.id, x: m.p[0], y: m.p[1], zone: 'unknown', domain: m.d, label: m.name, size: m.size, part: 'marker' });
      $('.mk-cell-marker[data-id="' + m.id + '"]', cam).getBoundingClientRect();
      setTimeout(function () { setZone(m, 'conscious'); }, 120 + i * 380);
    });
    var before = counts();
    S.total += grow + 1;
    await sleep(700);
    var after = counts();
    renderGauge('+' + (after.known - before.known + 1) + ' connu · ' + cands.length + ' silhouettes sortent de la brume · l’inconnu grandit de ' + (grow + 1));
    $('#foglabel').innerHTML = fogLabelSvg(K.project(DA.fogLabelX || 640, DA.fogLabelY || 330, DA.fogZ || 0));
    await sleep(1500);
    /* village */
    var v;
    if (sc.v.monument) { var mp = SPOTS.monument[dom]; v = { id: 'v-' + n.id, monument: true, domain: dom, x: mp[0], y: mp[1], name: sc.v.name, from: sc.title }; }
    else { var sp = SPOTS[dom][S.spotIdx[dom]++ % SPOTS[dom].length]; v = { id: 'v-' + n.id, kind: sc.v.kind, level: sc.v.level, domain: dom, x: sp[0], y: sp[1], name: sc.v.name, from: sc.title, pl: 4 + (sc.v.kind === 'plaisir' ? 1 : 0), ut: sc.v.kind === 'utilite' ? 5 : 3 }; }
    S.village.push(v);
    var vp = vpos(v);
    flyTo([vp[0], vp[1] - 30], S.fit * 2.6);
    await sleep(1050);
    var vg = $('#village');
    var others = $$('.vil', vg).filter(function (el) { var o = S.village.filter(function (x) { return x.id === el.getAttribute('data-v'); })[0]; return o && o.y > v.y; });
    var html = villageSvg(v, true);
    if (others.length) others[0].insertAdjacentHTML('beforebegin', html); else $('#mapav').insertAdjacentHTML('beforebegin', html);
    burst([vp[0], vp[1] - 16], col); Snd.grow();
    await sleep(1300);
    /* objet signature */
    var st0 = S.stages[dom], st1 = Math.min(5, st0 + 1);
    if (st1 !== st0) {
      var oldS = Object.assign({}, S.stages); S.stages[dom] = st1;
      var sig = $('#sig'), nm = K.SIGNATURES[dom][st1 - 1].name, nm0 = K.SIGNATURES[dom][st0 - 1].name;
      sig.innerHTML = '<div class="sig-av">' + K.avatar({ animal: S.animal, stages: oldS, slots: S.slots, idle: false }).replace('mk-avatar-svg', 'mk-avatar-svg old') +
        K.avatar({ animal: S.animal, stages: S.stages, slots: S.slots }).replace('mk-avatar-svg', 'mk-avatar-svg new') + '</div>' +
        '<div><div class="sig-k">Objet signature · ' + (dom === 'musique' ? 'fréquences' : 'sentiers') + '</div><div class="sig-t">' + esc(nm) + '</div>' +
        '<div class="sig-s">' + esc(nm0) + ' devient ' + esc(nm.charAt(0).toLowerCase() + nm.slice(1)) + '.</div>' +
        '<div class="stagebar" aria-label="Stade ' + st1 + ' sur 5">' + [1, 2, 3, 4, 5].map(function (i) { return '<i class="' + (i <= st0 ? 'on' : '') + '"></i>'; }).join('') + '</div></div>';
      sig.classList.remove('swap'); sig.classList.add('on');
      await sleep(700);
      sig.classList.add('swap'); $$('.stagebar i', sig)[st1 - 1].classList.add('on'); Snd.chime(3);
      var mav = $('#mapav'); if (mav) mav.outerHTML = avatarOnMap();
      renderAvatar();
      setTimeout(function () { sig.classList.remove('on'); }, 3600);
    }
    S.busy = false; $('#live').disabled = false; updateLiveBtn();
  }
  $('#live').onclick = function () { live(); };
  $('#sig').onclick = function () { this.classList.remove('on'); };

  /* ------------------------------------------------------------- avatar */
  var MAIN = { musique: ['ecouteurs', 'casque', 'synthe', 'rythmes', 'eurorack'], trail: ['running', 'crantees', 'gilet', 'frontale', 'cape'] };
  function renderAvatar() {
    var a = K.ANIMALS[S.animal];
    $('#avstage').innerHTML = (DA.pedestal ? DA.pedestal() : '') + K.avatar({ animal: S.animal, stages: S.stages, slots: S.slots, title: a.name + ' avec ses objets signatures' }) +
      '<div class="av-name"><div><b>' + esc(a.name) + '</b><br><span>fréquences stade ' + S.stages.musique + ' · sentiers stade ' + S.stages.trail + '</span></div></div>';
    var eq = K.equipment(S.stages, S.slots), opts = K.slotOptions(S.stages);
    var stageBlk = ['musique', 'trail'].map(function (d) {
      var st = S.stages[d], nm = st ? K.SIGNATURES[d][st - 1].name : 'Aucun objet';
      return '<div class="stage"><div class="ico">' + (st ? K.itemIcon(MAIN[d][st - 1]) : '') + '</div>' +
        '<div class="stage-top"><b>' + (d === 'musique' ? 'Musique électronique' : 'Trail') + '</b><span>stade ' + st + ' sur 5</span></div>' +
        '<div><label class="sr" for="rg-' + d + '">Stade ' + d + '</label><input type="range" id="rg-' + d + '" min="0" max="5" step="1" value="' + st + '" style="--p:' + (st * 20) + '%" aria-valuetext="Stade ' + st + ', ' + esc(nm) + '">' +
        '<div class="ticks" aria-hidden="true"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div><div style="font-size:13.5px">' + esc(nm) + '</div></div></div>';
    }).join('');
    var slots = K.SLOTS.map(function (s) {
      var it = eq[s], n = (opts[s] || []).length;
      return '<button class="slot' + (it ? '' : ' empty') + '" data-slot="' + s + '" aria-label="' + K.SLOT_LABELS[s] + ' : ' + (it ? esc(K.ITEMS[it].name) : 'libre') + '. ' + (n ? 'Changer' : 'Aucun objet disponible') + '">' +
        '<span class="ico">' + (it ? K.itemIcon(it) : '') + '</span><b>' + K.SLOT_LABELS[s] + '</b><span>' + (it ? esc(K.ITEMS[it].name) : 'libre') + '<small>' + (n > 1 ? n + ' objets · toucher pour changer' : n === 1 ? '1 objet' : 'à débloquer') + '</small></span></button>';
    }).join('');
    $('#avctrl').innerHTML = '<div class="blk"><h3>Animal</h3><div class="animals">' + Object.keys(K.ANIMALS).map(function (id) {
      return '<button class="animal" data-animal="' + id + '" aria-pressed="' + (id === S.animal) + '">' + K.animalIcon(id) + '<span>' + K.ANIMALS[id].name + '</span></button>';
    }).join('') + '</div></div>' +
      '<div class="blk"><h3>Objets signatures · 5 stades</h3>' + stageBlk + '</div>' +
      '<div class="blk"><h3>Emplacements</h3><div class="slots">' + slots + '</div></div>';
    $$('.animal').forEach(function (b) { b.onclick = function () { S.animal = b.getAttribute('data-animal'); Snd.tick(); renderAvatar(); refreshMapAvatar(); $('.animal[data-animal="' + S.animal + '"]').focus(); }; });
    ['musique', 'trail'].forEach(function (d) {
      var r = $('#rg-' + d);
      r.oninput = function () { S.stages[d] = +r.value; S.slots = {}; Snd.tick(); renderAvatar(); refreshMapAvatar(); $('#rg-' + d).focus(); };
    });
    $$('.slot').forEach(function (b) {
      b.onclick = function () {
        var s = b.getAttribute('data-slot'), list = (opts[s] || []).concat([null]), cur = eq[s], i = list.indexOf(cur);
        S.slots[s] = list[(i + 1) % list.length]; Snd.tick(); renderAvatar(); $('.slot[data-slot="' + s + '"]').focus();
      };
    });
  }
  function refreshMapAvatar() { var m = $('#mapav'); if (m) m.outerHTML = avatarOnMap(); }

  /* ------------------------------------------------------------- salles */
  function renderRooms() {
    var r = S.room, key = r.domain + '-' + r.tier, info = K.ROOMS[r.domain][r.tier], res = RES[key];
    var room = K.room({ domain: r.domain, tier: r.tier, residents: res });
    var lvl = S.stages[r.domain];
    $('#rooms').innerHTML =
      '<div class="rooms-bar"><div class="seg" role="group" aria-label="Domaine">' +
      [['musique', 'Fréquences'], ['trail', 'Sentiers']].map(function (d) { return '<button data-d="' + d[0] + '" aria-pressed="' + (r.domain === d[0]) + '">' + d[1] + '</button>'; }).join('') + '</div>' +
      '<div class="seg" role="group" aria-label="Palier">' + [1, 5].map(function (t) { return '<button data-t="' + t + '" aria-pressed="' + (r.tier === t) + '">Palier ' + t + '</button>'; }).join('') + '</div></div>' +
      '<div class="room-t"><div class="k">' + K.DOMAINS[r.domain].name + ' · salle du palier ' + r.tier + '</div><h2>' + esc(info.name) + '</h2><p>' + esc(info.desc) + '</p></div>' +
      '<div class="scene">' + room.svg + (r.tier > lvl ? '<span class="lock">' + ICO.lock + 'Aperçu · s’ouvre au palier ' + r.tier + '</span>' : '') + '</div>' +
      '<div><div class="blk"><h3 style="margin:0 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--ui-fg3)">Habitants du palier <span class="fict">fictifs</span></h3><div class="residents">' +
      res.map(function (p) { return '<button class="resident" data-r="' + p.id + '">' + K.animalIcon(p.animal) + '<span><b>' + esc(p.name) + '</b><span>' + esc(K.ANIMALS[p.animal].name) + ' · ' + esc(p.quartier) + '</span></span></button>'; }).join('') +
      '</div></div></div>';
    $$('.seg [data-d]').forEach(function (b) { b.onclick = function () { S.room.domain = b.getAttribute('data-d'); Snd.tick(); renderRooms(); }; });
    $$('.seg [data-t]').forEach(function (b) { b.onclick = function () { S.room.tier = +b.getAttribute('data-t'); Snd.tick(); renderRooms(); }; });
    function openR(id) { openResident(res.filter(function (p) { return p.id === id; })[0]); }
    $$('.resident').forEach(function (b) { b.onclick = function () { openR(b.getAttribute('data-r')); }; });
    $$('.mk-resident').forEach(function (g) {
      g.addEventListener('click', function () { openR(g.getAttribute('data-resident')); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openR(g.getAttribute('data-resident')); } });
    });
  }
  function openResident(p) {
    var dn = p.domain === 'musique' ? 'Fréquences' : 'Sentiers';
    openSheet('<div class="sheet-h"><div class="res-head">' + K.animalIcon(p.animal) + '<div><div class="sheet-k">' + dn + ' · palier ' + p.tier + ' · ' + esc(p.quartier) + '</div><h2 id="sheet-title">' + esc(p.name) + '<span class="fict">habitant fictif</span></h2></div></div><button class="ibtn close" aria-label="Fermer la fiche">' + ICO.close + '</button></div>' +
      '<p class="hint">« ' + esc(p.mood) + ' »</p><p><b style="color:var(--ui-fg)">Envie du moment</b> · ' + esc(p.envie) + '</p>' +
      '<h3>Clés obtenues</h3><div class="chips">' + p.keys.map(function (k) { return K.keyChip(k[0], { got: true, trust: k[1], count: k[2] }); }).join('') + '</div>' +
      '<h3>Expériences</h3><ul class="exp">' + p.exps.map(function (e) { return '<li><span>' + esc(e[0]) + '</span>' + K.trustChip(e[1]) + '</li>'; }).join('') + '</ul>' +
      '<h3>Confiance</h3>' + trustLegend());
  }

  /* ------------------------------------------------------------- écrans */
  function show(sc) {
    S.screen = sc;
    ['map', 'avatar', 'rooms'].forEach(function (s) {
      $('#sc-' + s).classList.toggle('on', s === sc);
      $('#tab-' + s).setAttribute('aria-selected', s === sc);
    });
    closeSheet();
    if (sc === 'rooms') renderRooms();
    if (sc === 'avatar') renderAvatar();
    if (sc === 'map') requestAnimationFrame(function () { if (!S.fitted) { fit(false); S.fitted = true; } });
  }
  $$('.tab').forEach(function (t) { t.onclick = function () { Snd.tick(); show(t.getAttribute('data-screen')); }; });
  $('#snd').onclick = function () {
    var on = Snd.toggle(); this.setAttribute('aria-pressed', on); this.innerHTML = on ? ICO.soundOn : ICO.soundOff;
    this.setAttribute('aria-label', on ? 'Couper le son' : 'Activer le son'); if (on) setTimeout(function () { Snd.chime(3); }, 300);
  };
  window.addEventListener('message', function (e) {
    var d = e.data || {}; if (d.monde === 'screen' && ['map', 'avatar', 'rooms'].indexOf(d.screen) >= 0) show(d.screen);
    if (d.monde === 'room') { S.room = { domain: d.domain, tier: d.tier }; show('rooms'); }
    if (d.monde === 'live') live();
  });
  var rT = null;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { if (S.screen === 'map') fit(false); else S.fitted = false; }, 120); });

  buildMap(); renderGauge(); updateLiveBtn();
  var q = new URLSearchParams(location.search);
  if (q.get('room')) { var rr = q.get('room').split('-'); S.room = { domain: rr[0], tier: +rr[1] }; }
  show(q.get('screen') || 'map');
  window.MondeDemo = { live: live, show: show, state: S, fit: fit, flyTo: flyTo, reset: reset, openNode: function (id) { openNode(BYID[id]); }, openFog: openFog, nodes: NODES };
})();
