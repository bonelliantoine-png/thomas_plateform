/* Intérieurs : petites cartes où l'on entre par une porte (studio, disquaire, refuge, cafés, chez soi).
   La porte d'un bâtiment existant devient un élément interactif quand sa région se construit ; la toucher
   (ou la franchir en montant) ouvre la pièce par un volet court ; le paillasson du bas ramène devant la porte.
   Les éléments à découvrir reprennent des concepts existants de la région parente (mêmes ids, même état « vu »).
   Tout passe par des enveloppes : CONTENT.buildRegion, VILLAGE.build, MAP.travel, UI.exit, GAME.interact, UI.openItem. */
(function () {
  'use strict';
  const T = TER.T;
  const INT = window.INTERIORS = {};

  // peintres des pièces et meubles : js/art/props-interieurs.js (chargé ici s'il n'est pas dans la page)
  if (!(window.ART && ART.inRoom)) {
    const me = document.currentScript && document.currentScript.src;
    const s = document.createElement('script');
    s.src = me ? me.replace(/game\/interiors\.js(\?.*)?$/, 'art/props-interieurs.js') : 'js/art/props-interieurs.js';
    document.head.append(s);
  }

  /* ======================= DÉCLARATIONS ======================= */
  /* door : position approximative de la porte (tuiles, pied du bâtiment) ; elle est recalée sur la porte du bâtiment le plus proche */
  const DEFS = {
    'int-studio': {
      parent: 'musique-produire', door: { x: 72, y: 27.4 }, node: 'musique-mixage',
      name: 'Studio Basse Fréquence', W: 13, H: 10, music: true,
      room: { wall: 'acoustic', wallCol: '#3e4258', wall2Col: '#6a3a5a', wainscot: 'panel', wainsCol: '#4a3430', wainsH: 0.24, floor: 'parquet', floorCol: '#7a5040', floorCol2: '#6a4436', capCol: '#2e2838', plinthCol: '#2a2230', matCol: '#5a4a6a', rugs: [{ x: 4 * 32 + 8, y: 5 * 32 + 6, w: 5 * 32 - 16, h: 2 * 32 + 6, col: '#4a3a6a', col2: '#c08a50' }] },
      build(I) {
        I.wall('booth', 2.4, 16); I.wall('onair', 2.4, 4);
        I.wall('clock', 11.2, 18, 1, {}, 'c-produire-volume-studio');
        I.wall('records', 11.2, 40);
        I.wall('poster', 4.4, 24, 3, { col: '#a66bff', txt: 'SUB' });
        const desk = I.put('inStudioDesk', 6.5, 4.05, [], { sh: 12 }); I.concept(desk, 'c-produire-mao');
        I.put('inMonitor', 4.3, 4.15, [], { sw: 14, sh: 6 });
        const mon = I.put('inMonitor', 8.7, 4.15, [], { sw: 14, sh: 6 }); I.concept(mon, 'c-produire-verifier');
        const rack = I.put('inRack', 10.4, 4.0, [], { sw: 24, sh: 8 }); I.concept(rack, 'c-produire-compresseur');
        I.put('inFloorLamp', 12.1, 4.0, [], { sw: 8, sh: 5 });
        const cons = I.put('inConsole', 6.5, 6.55, [96], { sh: 10 }); I.concept(cons, 'c-produire-niveaux');
        const drum = I.put('inDrumTable', 2.6, 6.6, [], { sw: 34, sh: 8 }); I.concept(drum, 'c-produire-808');
        I.put('inMicStand', 1.3, 4.6, [], { sw: 8, sh: 5 });
        I.put('inSynth', 10.6, 7.05, ['#c0405a'], { sw: 54, sh: 8 });
        I.put('inSofa', 2.6, 9.15, ['#5a4a7a', 64], { sh: 10 });
        I.put('inPlant', 11.9, 9.2, ['monstera', 3], { sw: 16, sh: 6 });
        I.npc('int-studio-margaux', 6.5, 7.05, 'up', 'Margaux', 'Ingénieure du son', 'casque fermé, gilet bordeaux, chignon', [
          'Bienvenue au studio ! Ici on mixe à volume modéré : des oreilles fatiguées mentent.',
          'Je vérifie toujours sur les petites enceintes, puis au casque, puis dans la voiture.',
          'Une pause toutes les heures : l\'horloge au mur est là pour ça.'], 'c-produire-volume-studio');
        I.npc('int-studio-djibril', 3.5, 7.2, 'left', 'Djibril', 'Beatmaker', 'casquette noire, sweat orange', [
          'Ma boîte à rythmes ne quitte jamais cette table.',
          'Seize pas, un kick, une caisse claire : tout part de là.'], 'c-produire-808');
        I.light(6.5, 3.0, 110, '#a68bff', 0.8); I.light(12.1, 2.2, 100, '#ffcf8a', 1.1); I.light(6.5, 6.0, 90, '#ffd98a', 0.6); I.light(2.4, 1.6, 70, '#ff6a6a', 0.7); I.light(10.4, 3.2, 60, '#ffcf7a', 0.6);
      }
    },
    'int-disquaire': {
      parent: 'musique-mixer', door: { x: 59.5, y: 12 }, node: 'musique-dj-vinyle',
      name: 'Diggers, le disquaire', W: 13, H: 10, music: true,
      room: { wall: 'paper', wallCol: '#c79a5a', wall2Col: '#8a2a3a', wainscot: 'panel', wainsCol: '#5a3a2e', wainsH: 0.32, floor: 'parquet', floorCol: '#9a6a44', floorCol2: '#7a5034', matCol: '#8a2a3a', rugs: [{ x: 5 * 32, y: 8 * 32 + 4, w: 3 * 32, h: 30, col: '#8a2a3a', col2: '#e8c890', kind: 'stripes' }] },
      build(I) {
        const sh1 = I.put('inShelf', 2.9, 3.35, [96, 74, 'vinyl', 11], { sh: 10 }); I.concept(sh1, 'c-mixer-maxi');
        const sh2 = I.put('inShelf', 10.1, 3.35, [96, 74, 'vinyl', 12], { sh: 10 }); I.concept(sh2, 'c-mixer-vitesses');
        I.wall('neon', 6.5, 8, 1, { txt: 'DIGGERS', col: '#ffd84f' });
        I.wall('poster', 5.5, 30, 1, { col: '#3fa7a0', txt: 'HOUSE' }); I.wall('poster', 7.5, 30, 2, { col: '#c0405a', txt: 'DISCO' });
        I.put('speaker', 6.5, 3.55, [1], { sw: 26, sh: 6 });
        const bin1 = I.put('inCrateBin', 3.2, 6.1, [72, 21, 'HOUSE'], { sw: 66, sh: 10 }); I.concept(bin1, 'c-mixer-digging');
        I.put('inCrateBin', 6.2, 6.1, [72, 22, 'TECHNO'], { sw: 66, sh: 10 });
        I.put('inCrateBin', 3.2, 8.5, [72, 23, 'DISCO'], { sw: 66, sh: 10 });
        const cnt = I.put('inCounter', 10.3, 6.4, [96, 'wood', '#c9a878'], { sh: 12 });
        const tt = I.onTop('inTurntable', 9.9, cnt, [true]); I.concept(tt, 'c-mixer-platine');
        I.onTop('inRegister', 11.4, cnt, []);
        const br = I.onTop('inBrush', 8.9, cnt, []); I.concept(br, 'c-mixer-soin-vinyle');
        I.put('inPlant', 12.2, 9.1, ['ficus', 5], { sw: 14, sh: 6 });
        I.put('inStool', 9.5, 7.5, ['#3fa7a0'], { sw: 10, sh: 5 });
        I.npc('int-disq-gilles', 10.4, 5.75, 'down', 'Gilles', 'Disquaire depuis trente ans', 'cheveux gris, lunettes, gilet marron', [
          'Bienvenue chez Diggers ! Ici on fouille sans se presser.',
          'Une pochette te plaît ? Passe le disque sur la platine d\'écoute du comptoir.',
          'Et remets-le à sa place, merci pour le suivant.'], 'c-mixer-platine');
        I.npc('int-disq-nadia', 6.75, 6.55, 'up', 'Nadia', 'Diggeuse du samedi', 'bonnet jaune, veste verte', [
          'Je viens chaque samedi : il y a toujours une pépite au fond du bac.',
          'Regarde le label et l\'année au dos, ça aide à trier.'], 'c-mixer-digging', 'browse');
        I.light(6.5, 1.0, 110, '#ffd84f', 0.7); I.light(10.3, 4.2, 110, '#ffcf8a', 1.0); I.light(3.2, 5.0, 120, '#ffd9a0', 0.9); I.light(4.5, 8.0, 100, '#ffd9a0', 0.7);
      }
    },
    'int-refuge': {
      parent: 'trail-terrain', door: { x: 58.5, y: 19.6 }, node: 'trail-terrain-montagne',
      name: 'Refuge des Alpages', W: 14, H: 10,
      room: { wall: 'stone', wallCol: '#a09482', wall2Col: '#8a7a68', floor: 'planks', floorCol: '#8a603e', capCol: '#3a3238', plinthCol: '#4a3428', matCol: '#6a5a3a', windows: [{ x: 4.6 * 32, w: 30, h: 30, y: 18, view: 'peaks', curtain: '#c0405a' }, { x: 9.4 * 32, w: 30, h: 30, y: 18, view: 'peaks', curtain: '#c0405a' }], rugs: [{ x: 5 * 32, y: 7 * 32 + 20, w: 4 * 32, h: 28, col: '#2f6a49', col2: '#e8c890', kind: 'stripes' }] },
      build(I) {
        I.wall('baro', 6.0, 26, 1, {}, 'c-terrain-altitude');
        I.wall('thermo', 8.0, 30, 1, {}, 'c-terrain-froid-sommet');
        I.wall('hooks', 11.0, 30, 1, {}, 'c-terrain-faisceau');
        I.wall('map', 12.75, 14, 7, {}, 'c-terrain-km-effort');
        I.put('inStove', 7.0, 3.6, [78], { sw: 30, sh: 10 });
        I.put('inWoodPile', 8.55, 3.75, [], { sw: 28, sh: 8 });
        const bunk = I.put('inBunk', 1.95, 3.6, ['#c0405a', '#2f6a49'], { sh: 10 }); I.concept(bunk, 'c-terrain-acclimatation');
        I.put('inBunk', 1.95, 7.0, ['#4f7fe0', '#e8a050'], { sh: 10 });
        const tab = I.put('inTable', 7.0, 6.7, [128, 'long', null, 'bowls cups candle map'], { sh: 12 }); I.concept(tab, 'c-terrain-temps-marche');
        I.put('inBench', 7.0, 5.55, [112], { sh: 6 }); I.put('inBench', 7.0, 7.55, [112], { sh: 6 });
        I.put('inBootRack', 12.4, 9.1, [], { sw: 44, sh: 8 });
        I.put('inShelf', 12.55, 3.55, [48, 46, 'jars', 3], { sh: 8 });
        I.npc('int-refuge-mado', 5.7, 4.5, 'down', 'Mado', 'Gardienne du refuge', 'cheveux gris, foulard rouge, gilet de laine', [
          'Entre, viens te réchauffer près du poêle !',
          'Le baromètre baisse : demain, départ à l\'aube et retour avant l\'orage.',
          'Extinction des feux à 21 h : la montagne se lève tôt.'], 'c-terrain-altitude');
        I.npc('int-refuge-theo', 9.6, 7.95, 'up', 'Théo', 'Traileur de passage', 'bonnet bleu, veste orange, sac', [
          'Je prépare mon étape de demain sur la carte.',
          'Mille mètres de montée, ça compte comme dix kilomètres de plat : c\'est le km-effort.'], 'c-terrain-km-effort');
        I.light(7.0, 4.4, 150, '#ffb05a', 1.25, { flicker: 0.18 }); I.light(7.0, 6.0, 90, '#ffd98a', 0.7); I.light(4.6, 3.2, 70, '#d8e8ff', 0.5); I.light(9.4, 3.2, 70, '#d8e8ff', 0.5);
      }
    },
    'int-cafe-musique': {
      parent: 'musique-sortir', door: { x: 50.6, y: 10.6 }, node: 'musique-clubs',
      name: 'Café Le Petit Matin', W: 14, H: 10, music: true,
      room: { wall: 'paper', wallCol: '#3f6a6a', wall2Col: '#e6c06a', wainscot: 'metro', wainsCol: '#efe8dc', wainsH: 0.42, floor: 'tiles', floorCol: '#e8dcc0', floorCol2: '#a8443a', capCol: '#2e2a3a', plinthCol: '#2f3a3a', matCol: '#8a2a3a', windows: [{ x: 2.0 * 32, w: 36, h: 34, y: 14, view: 'city', curtain: '#c0405a' }] },
      build(I) {
        I.wall('cork', 3.9, 18, 4, { w: 50, h: 36, n: 6 }, 'c-sortir-programmation');
        I.wall('chalk', 5.75, 14, 2, { w: 58, title: true, lines: ['PETIT MATIN', 'CAFE 1.5', 'CROISSANT 1', 'EAU OFFERTE'] });
        I.wall('metro', 7.55, 20, 5, {}, 'c-sortir-retour');
        I.wall('neon', 12.85, 10, 1, { txt: 'CAFE', col: '#ff8f3a' });
        I.put('inShelf', 10.6, 3.35, [80, 62, 'cups', 7], { sh: 8 });
        const cnt = I.put('inCounter', 10.6, 5.05, [128, 'tiles', '#d8c0a0', '#3f6a6a'], { sh: 12 });
        I.onTop('inEspresso', 11.4, cnt, []);
        const pa = I.onTop('inPastry', 9.3, cnt, []); I.concept(pa, 'c-sortir-afters');
        const ear = I.onTop('inEarplugs', 12.3, cnt, []); I.concept(ear, 'c-sortir-bouchons');
        for (const x of [10.6, 11.9]) I.put('inStool', x, 5.85, ['#c0405a'], { sw: 10, sh: 5 });
        const sofa = I.put('inSofa', 2.6, 4.3, ['#8a2a3a', 72], { sh: 10 }); I.concept(sofa, 'c-sortir-groupe');
        I.put('inTable', 2.6, 5.75, [0, 'round', '#d8c0a0', 'cups'], { sw: 22, sh: 6 });
        const t2 = I.put('inTable', 6.0, 6.9, [0, 'round', '#d8c0a0', ''], { sw: 22, sh: 6 });
        const car = I.onTop('inCarafe', 6.0, t2, [], 22); I.concept(car, 'c-sortir-hydrate');
        I.put('inChair', 5.1, 7.0, ['#3a3a52'], { sw: 10, sh: 5 }); I.put('inChair', 6.9, 7.0, ['#3a3a52'], { sw: 10, sh: 5 });
        I.put('inTable', 3.0, 8.4, [0, 'round', '#d8c0a0', 'cups'], { sw: 22, sh: 6 });
        I.put('inChair', 2.1, 8.5, ['#3a3a52'], { sw: 10, sh: 5 });
        I.put('inPlant', 13.1, 9.1, ['monstera', 8], { sw: 16, sh: 6 });
        I.put('inPlant', 8.4, 3.6, ['fern', 4], { sw: 14, sh: 6 });
        I.npc('int-cafe-rosa', 10.35, 4.45, 'down', 'Rosa', 'Barista du petit matin', 'tablier, foulard rouge, chignon', [
          'Les premiers clients arrivent vers 6 h, tout droit des clubs.',
          'Un croissant, un grand verre d\'eau, et au lit !',
          'Le plan du métro est au mur : le premier train passe à 5 h 30.'], 'c-sortir-afters');
        I.npc('int-cafe-yanis', 3.55, 5.85, 'left', 'Yanis', 'De retour de soirée', 'veste noire, lunettes', [
          'On s\'est donné rendez-vous ici après la soirée, toute la bande.',
          'On est arrivés ensemble, on repart ensemble : c\'est la règle.'], 'c-sortir-groupe');
        I.light(10.6, 3.6, 130, '#ffcf8a', 1.1); I.light(2.6, 4.6, 110, '#ffd9a0', 0.9); I.light(3.0, 7.8, 110, '#ffd9a0', 0.8); I.light(9.0, 7.6, 120, '#ffcf8a', 0.6); I.light(6.0, 6.0, 90, '#ffd9a0', 0.8); I.light(12.85, 1.0, 70, '#ff8f3a', 0.7); I.light(2.0, 2.0, 70, '#9fb8ff', 0.4);
      }
    },
    'int-cafe-trail': {
      parent: 'trail-communaute', door: { x: 8.5, y: 51.6 }, node: 'trail-communaute-runclub',
      name: 'Café des Run Clubs', W: 14, H: 10,
      room: { wall: 'plaster', wallCol: '#e6d4b0', wall2Col: '#e6d4b0', wainscot: 'panel', wainsCol: '#a0703e', wainsH: 0.45, floor: 'planks', floorCol: '#b08050', capCol: '#3a3040', plinthCol: '#5a3a2a', matCol: '#c0303a', windows: [{ x: 11.4 * 32, w: 36, h: 34, y: 14, view: 'hills', curtain: '#2f6a49' }], rugs: [{ x: 6 * 32, y: 8 * 32, w: 3 * 32, h: 30, col: '#c0303a', col2: '#f3ead6', kind: 'stripes' }] },
      build(I) {
        I.wall('chalk', 4.8, 12, 3, { w: 54, title: true, lines: ['SORTIES', 'JEUDI 19H', 'DIM 9H TRAIL', 'MAR PISTE'] }, 'c-communaute-formats');
        I.wall('cork', 7.0, 16, 9, { w: 50, h: 38, n: 7, photos: true }, 'c-communaute-trouver');
        I.wall('chalk', 9.15, 16, 5, { w: 48, title: true, lines: ['ALLURES', 'A 5:00', 'B 5:45', 'C 6:30'] }, 'c-communaute-niveau');
        I.wall('hooks', 13.0, 30, 1, {}, 'c-communaute-securite-groupe');
        I.put('inShelf', 2.6, 3.35, [72, 60, 'cups', 9], { sh: 8 });
        const cnt = I.put('inCounter', 2.95, 5.2, [112, 'wood', '#d8c0a0', '#8a5a3a'], { sh: 12 }); I.concept(cnt, 'c-communaute-club-crew');
        I.onTop('inEspresso', 2.0, cnt, []); I.onTop('inRegister', 3.9, cnt, []); I.onTop('inShoes', 4.7, cnt, ['#ff8f3a']);
        I.put('inTable', 7.2, 6.3, [0, 'round', '#c9a878', 'cups'], { sw: 22, sh: 6 });
        I.put('inChair', 6.3, 6.4, ['#2f6a49'], { sw: 10, sh: 5 }); I.put('inChair', 8.1, 6.4, ['#2f6a49'], { sw: 10, sh: 5 });
        I.put('inTable', 10.6, 6.9, [0, 'round', '#c9a878', 'cups'], { sw: 22, sh: 6 });
        I.put('inChair', 9.7, 7.0, ['#2f6a49'], { sw: 10, sh: 5 }); I.put('inChair', 11.5, 7.0, ['#2f6a49'], { sw: 10, sh: 5 });
        I.put('inShoes', 9.0, 9.0, ['#4f7fe0'], { solid: false, shadow: false });
        I.put('inCoatRack', 1.2, 8.9, [], { sw: 12, sh: 5 });
        I.put('inPlant', 12.9, 9.1, ['ficus', 2], { sw: 14, sh: 6 });
        I.put('inPlant', 5.9, 3.5, ['fern', 6], { sw: 14, sh: 6 });
        I.npc('int-cafe-bastien', 3.3, 4.6, 'down', 'Bastien', 'Barista et capitaine du run club', 'casquette rouge, t-shirt blanc', [
          'Départ du run club tous les jeudis à 19 h, juste devant la porte.',
          'Trois groupes d\'allure : personne ne court seul, personne ne reste derrière.',
          'Et au retour, café pour tout le monde !'], 'c-communaute-niveau');
        I.npc('int-cafe-ines', 7.0, 4.25, 'up', 'Inès', 'Nouvelle au club', 'queue de cheval, veste turquoise, short', [
          'C\'est ma première sortie de groupe, j\'ai un peu le trac.',
          'Le panneau dit que le groupe C attend tout le monde aux carrefours. Ouf !'], 'c-communaute-trouver');
        I.light(3.0, 3.8, 130, '#ffcf8a', 1.1); I.light(7.2, 5.6, 100, '#ffd9a0', 0.8); I.light(10.6, 6.0, 100, '#ffd9a0', 0.8); I.light(11.4, 2.2, 80, '#d8ffe0', 0.4);
      }
    },
    'int-chez': {
      parent: 'village', door: { x: 21, y: 14.4 }, node: null, noCache: true,
      name: 'Chez toi', W: 12, H: 10,
      room: { wall: 'paper', wallCol: '#d9bfae', wall2Col: '#c05a6a', wainscot: 'panel', wainsCol: '#e6dcc8', wainsH: 0.36, floor: 'parquet', floorCol: '#b8844a', floorCol2: '#a0703e', plinthCol: '#8a6a5a', matCol: '#4f7fe0', windows: [{ x: 7.0 * 32, w: 36, h: 36, y: 14, view: 'hills', curtain: '#4f7fe0' }], rugs: [{ x: 3 * 32 + 16, y: 5 * 32 + 8, w: 5 * 32, h: 3 * 32 - 8, col: '#4f6fa0', col2: '#e8c890' }] },
      build(I) {
        const n = vecus().length + SAVE.data.collected.length;
        const sv = I.wall('souvenirs', 4.4, 6, 1 + n, { n });
        I.custom(sv, { id: 'chez-souvenirs', kind: 'concept', title: 'Le mur des souvenirs', label: 'Mur des souvenirs', fresh: souvenirs });
        const bed = I.put('inBed', 1.95, 4.75, ['#4f7fe0'], { sh: 12 });
        I.custom(bed, { id: 'chez-lit', kind: 'secret', title: 'Faire une sieste', label: 'Faire une sieste', act: () => { const h = GAME.hour; if (!GAME.Q.get('hour')) GAME.hour = h >= 6 && h < 18 ? 19 : 8; UI.toast(GAME.hour < 12 ? '<b>Bonjour !</b> Une nouvelle journée commence' : '<b>Bonne sieste</b> Le soir tombe sur le village', 'secret'); AUDIO.blip && AUDIO.blip('good'); } });
        I.put('inHifi', 4.4, 3.65, [], { sw: 46, sh: 8 });
        const desk = I.put('inHomeDesk', 8.8, 3.85, [], { sh: 10 });
        I.custom(desk, { id: 'chez-carnet', kind: 'ressource', title: 'Ton carnet', label: 'Ton carnet', act: () => UI.carnet() });
        I.put('inChair', 8.4, 4.6, ['#a4704a', 'up'], { sw: 10, sh: 5 });
        const ward = I.put('inWardrobe', 10.9, 3.6, [], { sh: 10 });
        I.custom(ward, { id: 'chez-miroir', kind: 'objet', title: 'Le miroir', label: 'Miroir : ta tenue', act: () => VILLAGE.open() });
        I.put('inPlant', 1.0, 9.0, ['monstera', 9], { sw: 16, sh: 6 });
        I.put('inPlant', 11.1, 9.0, ['cactus', 2], { sw: 12, sh: 6 });
        I.put('inFloorLamp', 3.3, 3.9, ['#e8c890'], { sw: 8, sh: 5 });
        I.put('inShoes', 7.6, 9.05, ['#e25a5a'], { solid: false, shadow: false });
        I.put('inCoatRack', 4.6, 9.0, [], { sw: 12, sh: 5 });
        I.animal({ kind: 'cat', x: 6.8, y: 6.6, col: '#e8a050' });
        I.npc('int-chez-sam', 6.0, 7.6, 'down', 'Sam', 'Ton coloc', 'sweat vert, cheveux bouclés', [
          'Te revoilà ! Tes souvenirs t\'attendent au mur.',
          'Chaque expérience vécue et chaque objet rapporté y ajoutent une photo, un billet ou une médaille.',
          'Ton carnet est sur le bureau, et le miroir de l\'armoire sert à changer de tenue.'], null);
        I.light(3.3, 2.2, 110, '#ffcf8a', 1.1); I.light(8.8, 2.8, 90, '#ffd98a', 0.9); I.light(6.0, 6.5, 120, '#ffd9a0', 0.6); I.light(7.0, 2.4, 80, '#d8e8ff', 0.4);
      }
    }
  };
  INT.DEFS = DEFS;
  for (const id in DEFS) DEFS[id].id = id;
  const isInt = id => !!DEFS[id];
  INT.is = isInt;

  function vecus() {
    const out = [];
    for (const p of ['musique', 'trail']) for (const n of (window.UDATA && UDATA[p] && UDATA[p].nodes) || []) if (SAVE.node(n.id).vecu) out.push({ p, n });
    return out;
  }
  /* fiche du mur des souvenirs, recalculée à chaque ouverture */
  function souvenirs() {
    const v = vecus(), col = SAVE.data.collected.length, sim = SAVE.data.similar || {};
    const facts = v.slice(0, 6).map(({ p, n }) => `${p === 'musique' ? 'Musique' : 'Trail'} · ${n.name}`);
    if (Object.keys(sim).length) facts.push(`${Object.keys(sim).length} expérience(s) similaire(s) racontée(s)`);
    if (col) facts.push(`${col} objet(s) rapporté(s) des régions`);
    if (!facts.length) facts.push('Rien encore : vis une expérience réelle (bouton « Je l\'ai vécu ») ou rapporte un objet.');
    const pc = p => { const ns = (UDATA[p] && UDATA[p].nodes) || []; return Math.round(100 * ns.filter(n => SAVE.node(n.id).vecu).length / Math.max(1, ns.length)); };
    return { title: 'Le mur des souvenirs', kicker: v.length ? `${v.length} expérience(s) vécue(s) pour de vrai, épinglées ici.` : 'Ton mur attend ses premières photos.', facts, visual: { type: 'bars', items: [{ label: 'Musique vécue', v: pc('musique') }, { label: 'Trail vécu', v: pc('trail') }] } };
  }

  /* ======================= CONSTRUCTION D'UNE PIÈCE ======================= */
  function parentInfo(def) {
    if (def.parent === 'village') return { planet: 'village', branch: 'village', regionName: 'Mon village', district: 'Mon village' };
    const [planet, ...rest] = def.parent.split('-'); const branch = rest.join('-');
    const C = CONTENT.region(planet, branch) || {};
    const district = (C.districts && def.node && C.districts[def.node] && C.districts[def.node].name) || C.name || def.parent;
    return { planet, branch, regionName: C.name || def.parent, district, C };
  }
  function buildInterior(def) {
    const info = parentInfo(def);
    const B = WORLD.builder({ id: def.id, planet: info.planet, branch: info.branch, name: def.name, W: def.W, H: def.H, seed: PX.strSeed(def.id) % 9000 + 11 });
    const R = B.R, W = def.W, H = def.H;
    B.fill(TER.M.PLAZA);
    const doorX = (Math.floor(W / 2) + 0.5) * T, doorW = 44;
    const room = ART.inRoom(Object.assign({ W, H, seed: R.seed, door: { x: doorX, w: doorW } }, def.room));
    // le sol est peint par morceaux de 256 px : hors de la pièce, le même fond sombre que le moteur
    const pw = Math.ceil(W * T / TER.CH) * TER.CH, ph = Math.ceil(H * T / TER.CH) * TER.CH;
    if (pw > W * T || ph > H * T) {
      const pad = document.createElement('canvas'); pad.width = pw; pad.height = ph;
      const x = pad.getContext('2d'); x.fillStyle = '#17293a'; x.fillRect(0, 0, pw, ph); x.clearRect(0, 0, W * T, H * T);
      B.decal(pad, 0, 0, 1);
    }
    B.decal(room.cv, 0, 0, 1);
    const fy = room.fy;
    // murs : fond, côtés, façade avec l'ouverture de la porte
    B.solid(0, 0, W * T, fy + 3);
    B.solid(0, 0, room.sw + 3, H * T); B.solid(W * T - room.sw - 3, 0, room.sw + 3, H * T);
    B.solid(0, H * T - room.bot + 1, doorX - doorW / 2, room.bot); B.solid(doorX + doorW / 2, H * T - room.bot + 1, W * T - doorX - doorW / 2, room.bot);
    R.exits.push({ x: (doorX - doorW / 2) / T, y: H - 0.42, w: doorW / T, h: 0.42, to: def.parent, label: 'Sortir', interior: true });
    R.spawn = { x: doorX, y: H * T - 34 };
    R.interior = def.id; R.parent = def.parent; R.def = def; R.regionName = info.regionName;
    if (def.parent === 'village') R.villageHome = true;
    B.zone({ x: 0, y: 0, w: W, h: H, name: info.district, node: def.node });
    if (def.music) R.music = { x: W * T / 2, y: fy + 40, r: W * T * 0.9 };
    // petit langage pour les définitions
    const items = [];
    const I = {
      B, R, fy,
      put(name, tx, ty, args = [], o = {}) { return B.sprite(tx, ty, ART[name](...args), o); },
      /* objet accroché au mur : x en tuiles, haut du dessin à « top » px sous la corniche */
      wall(kind, tx, top, seed = 1, opts = {}, conceptId) {
        const s = ART.inWall(kind, seed, opts), y = fy + 2;
        const e = B.ent({ type: 'sprite', x: Math.round(tx * T), y, cv: s.cv, glow: s.glow, ax: Math.round(s.w / 2), ay: y - (room.cap + top) });
        if (conceptId) I.concept(e, conceptId);
        return e;
      },
      /* objet posé sur le plateau d'un comptoir ou d'une table */
      onTop(name, tx, base, args = [], elev) {
        const s = ART[name](...args);
        const up = elev != null ? elev : 28;
        const e = B.ent({ type: 'sprite', x: Math.round(tx * T), y: base.y + 1, cv: s.cv, glow: s.glow, ax: s.ax, ay: s.ay + up });
        return e;
      },
      concept(ent, id) {
        const C = info.C, c = C && (C.concepts || []).concat(C.secrets || []).find(x => x.id === id);
        if (!c) return null;
        const it = { id: c.id, kind: C.secrets && C.secrets.includes(c) ? 'secret' : 'concept', node: c.node, title: c.title, label: c.title, data: c, planet: info.planet, region: def.parent, text: (c.title + ' ' + (c.prop || '')).toLowerCase() };
        B.item(ent, it); it.h = Math.max(it.h, ent.ay || 0); items.push(it);
        return it;
      },
      custom(ent, it) { it.planet = info.planet; it.region = def.parent; B.item(ent, it); it.h = Math.max(it.h, ent.ay || 0); items.push(it); return it; },
      npc(id, tx, ty, dir, name, role, look, lines, concept, kind = 'stand') {
        const data = { id, node: def.node, name, role, look, lines, concept: concept || undefined };
        return B.npc({ id, x: tx, y: ty, role: kind, dir, look: CONTENT.lookFrom(look + ' ' + role, PX.strSeed(id)), seed: PX.strSeed(id) % 97, bubble: 'talk', item: { id, kind: 'pnj', node: def.node || undefined, title: name, label: name, data, planet: info.planet, region: def.parent } });
      },
      animal(a) { return B.animal(a); },
      light(tx, ty, r, col, i = 1, o = {}) { return B.light(tx * T, ty * T, r, col, i, o); }
    };
    def.build(I);
    const out = B.finish();
    out.gateObjs = [];
    return out;
  }
  INT.build = id => buildInterior(DEFS[id]);

  /* ======================= PORTES DANS LES RÉGIONS ======================= */
  function addDoors(R) {
    if (!R || R.interior) return R;
    R.doors = R.doors || [];
    for (const id in DEFS) {
      const def = DEFS[id]; if (def.parent !== R.id || R.doors.some(d => d.id === id)) continue;
      const want = { x: def.door.x * T, y: def.door.y * T };
      let best = null, bd = 90;
      for (const e of R.ents) if (e.door && e.building) { const d = Math.hypot(e.door.x - want.x, e.door.y - want.y); if (d < bd) { bd = d; best = e; } }
      const door = best ? { x: best.door.x, y: best.door.y } : want;
      // l'élément porté par la façade s'écarte de la porte (fenêtre, enseigne)
      if (best) for (const it of R.items) if (it.ent === best && Math.abs(it.x - door.x) < 26) { const half = best.cv.width / 2; it.x = door.x > best.x + half * 0.4 ? best.x - half * 0.45 : door.x + Math.min(half * 0.55, 56); }
      let front = { x: door.x, y: door.y + 22 };
      if (R.sgrid && !WORLD.free(R, front.x, front.y)) {
        outer: for (let dy = 22; dy < 90; dy += 8) for (const dx of [0, -14, 14, -28, 28, -44, 44]) if (WORLD.free(R, door.x + dx, door.y + dy)) { front = { x: door.x + dx, y: door.y + dy }; break outer; }
      }
      const it = { id: 'porte-' + id, kind: 'gate', door: id, title: def.name, label: 'Entrer · ' + def.name, x: door.x, y: door.y + 4, h: 46, hidden: false };
      R.items.push(it);
      R.doors.push({ id, x: door.x, y: door.y, front, item: it, building: best });
    }
    return R;
  }
  INT.addDoors = addDoors;
  const buildRegion0 = CONTENT.buildRegion;
  CONTENT.buildRegion = function (id) { return addDoors(buildRegion0.apply(this, arguments)); };
  if (window.VILLAGE && VILLAGE.build) {
    const vb0 = VILLAGE.build;
    VILLAGE.build = function () { return addDoors(vb0.apply(this, arguments)); };
  }

  /* ======================= TRANSITION : VOLET ======================= */
  let busy = false, calm = 0;
  function volet(title, mid) {
    busy = true; GAME.paused = true; GAME.keys.clear(); GAME.path = null; GAME.joy = null;
    UI.clearNotes(); if (UI.sheetOpen) UI.closeSheet();
    const ov = document.createElement('div');
    ov.className = 'int-volet';
    ov.style.cssText = 'position:fixed;inset:0;z-index:38;pointer-events:none;overflow:hidden';
    const mk = side => { const p = document.createElement('div'); p.style.cssText = `position:absolute;top:0;bottom:0;${side}:0;width:50.5%;background:#120f1c;transform:translateX(${side === 'left' ? '-101%' : '101%'});transition:transform .2s cubic-bezier(.5,0,.6,1);box-shadow:${side === 'left' ? '6px' : '-6px'} 0 0 #2a2238`; ov.append(p); return p; };
    const a = mk('left'), b = mk('right');
    const nm = document.createElement('div');
    nm.textContent = title;
    nm.style.cssText = 'position:absolute;left:0;right:0;top:46%;text-align:center;color:#fff6e8;font-family:var(--f-px,monospace);font-size:22px;letter-spacing:1px;opacity:0;transition:opacity .15s;text-shadow:2px 2px 0 #1a1426';
    ov.append(nm);
    document.body.append(ov);
    AUDIO.blip && AUDIO.blip('open');
    requestAnimationFrame(() => requestAnimationFrame(() => { a.style.transform = b.style.transform = 'translateX(0)'; nm.style.opacity = 1; }));
    setTimeout(() => {
      try { mid(); } catch (e) { console.error(e); }
      setTimeout(() => {
        nm.style.opacity = 0; a.style.transition = b.style.transition = 'transform .26s cubic-bezier(.3,0,.4,1)';
        a.style.transform = 'translateX(-101%)'; b.style.transform = 'translateX(101%)';
        GAME.paused = false;
        setTimeout(() => { ov.remove(); busy = false; calm = performance.now() + 500; }, 300);
      }, 140);
    }, 230);
  }

  /* ======================= ENTRER, SORTIR ======================= */
  const cache = () => (window.MAP && MAP.cache) || (INT._cache = INT._cache || new Map());
  INT.enter = function (id) {
    const def = DEFS[id]; if (!def || busy) return false;
    const from = GAME.R;
    if (from && from.interior === id) return false;
    let back = null;
    if (from && !from.interior) {
      const d = (from.doors || []).find(x => x.id === id);
      back = { R: from, x: d ? d.front.x : GAME.player.x, y: d ? d.front.y : GAME.player.y };
      SAVE.data.pos[from.id] = { x: back.x, y: back.y };
      SAVE.data.region = from.id; SAVE.save();
      if (d) SAVE.markSeen(d.item.id);
      if (!cache().has(from.id)) cache().set(from.id, from);
    }
    volet(def.name, () => {
      let R = def.noCache ? null : cache().get(id);
      if (!R) { R = buildInterior(def); if (!def.noCache) cache().set(id, R); }
      if (back) R.back = back;
      GAME.load(R, { x: R.spawn.x, y: R.spawn.y });
      GAME.player.dir = 'up';
      UI.refresh();
      UI.title({ planet: R.planet, branch: '__int', name: R.name });
    });
    return true;
  };
  INT.leave = function () {
    const R = GAME.R; if (!R || !R.interior || busy) return false;
    const def = DEFS[R.interior];
    volet(R.regionName || '', () => {
      let P = R.back && R.back.R && R.back.R.id === def.parent ? R.back.R : cache().get(def.parent);
      if (!P) { P = def.parent === 'village' ? VILLAGE.build() : CONTENT.buildRegion(def.parent); cache().set(def.parent, P); }
      const d = (P.doors || []).find(x => x.id === def.id);
      const at = d ? d.front : (R.back ? { x: R.back.x, y: R.back.y } : null);
      GAME.load(P, at ? { x: at.x, y: at.y } : null);
      GAME.player.dir = 'down';
      CONTENT.refreshGates(P);
      if (P.village && window.VILLAGE && VILLAGE.sync) VILLAGE.sync(P);
      SAVE.data.region = P.id; if (at) SAVE.data.pos[P.id] = { x: at.x, y: at.y }; if (window.PLANETS && PLANETS[P.planet]) SAVE.data.lastPlanet = P.planet; SAVE.save();
      UI.refresh();
    });
    return true;
  };
  INT.busy = () => busy;

  /* ======================= ENVELOPPES ======================= */
  // voyage : les intérieurs ont leur volet ; quitter un intérieur pour une autre région repasse par la cinématique
  if (window.MAP && MAP.travel) {
    const travel0 = MAP.travel;
    MAP.travel = function (id, nodeId) {
      if (isInt(id)) return INT.enter(id);
      const R = GAME.R;
      if (R && R.interior) {
        const def = DEFS[R.interior];
        if (id === def.parent && !nodeId) return INT.leave();
        // ailleurs : on ressortira devant la porte si l'on revient dans la région parente
        const P = R.back && R.back.R, d = P && (P.doors || []).find(x => x.id === def.id);
        if (d) SAVE.data.pos[def.parent] = { x: d.front.x, y: d.front.y };
      }
      return travel0.apply(this, arguments);
    };
  }
  if (UI.exit) {
    const exit0 = UI.exit;
    UI.exit = function (ex) {
      if (ex && ex.interior) { GAME.keys.clear(); GAME.path = null; INT.leave(); return; }
      if (ex && isInt(ex.to)) { GAME.keys.clear(); GAME.path = null; INT.enter(ex.to); return; }
      return exit0.apply(this, arguments);
    };
  }
  // toucher une porte : on entre ; objets de la maison : une action
  const interact0 = GAME.interact;
  GAME.interact = function (it) {
    if (it && it.door) { INT.enter(it.door); return; }
    if (it && it.act && !busy) { if (SAVE.markSeen(it.id)) { UI.toast(`<b>Découverte</b> ${it.title}`, it.kind); } UI.refresh(); it.act(it); return; }
    return interact0.apply(this, arguments);
  };
  const openItem0 = UI.openItem;
  UI.openItem = function (it) {
    if (it && it.door) { INT.enter(it.door); return; }
    if (it && it.act) { GAME.interact(it); return; }
    if (it && it.fresh) it.data = it.fresh();
    return openItem0.apply(this, arguments);
  };
  // étiquette et bouton d'action : icône de porte
  if (ART.icon) {
    const icon0 = ART.icon;
    ART.icon = function (kind) {
      if (kind !== 'porte') return icon0.apply(this, arguments);
      return PX.cached('icon:porte', () => {
        const b = PX.buf(11, 11), c = PX.hex('#ff8f3a'), k = PX.hex('#1a1426');
        ['01111110', '01000010', '01000010', '01000010', '01000110', '01000010', '01000010', '11111111'].forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '1') b.set(x + 1, y + 1, c); }));
        b.set(6, 5, PX.hex('#ffd84f'));
        b.outline(k, { diag: true });
        return b.canvas();
      });
    };
  }
  const face = it => it && it.door ? (it._face || (it._face = Object.assign({}, it, { kind: 'porte' }))) : it;
  if (UI.nearLabel) { const nl0 = UI.nearLabel; UI.nearLabel = function (it, x, y) { return nl0.call(this, face(it), x, y); }; }
  if (UI.onNear) { const on0 = UI.onNear; UI.onNear = function (it) { return on0.call(this, face(it)); }; }
  if (UI.KCOL) { UI.KCOL.porte = '#ff8f3a'; UI.KLAB.porte = 'Porte'; }
  // pas de feuilles, papillons ni lucioles sous un toit
  const emit0 = GAME.emit;
  GAME.emit = function (p) {
    if (GAME.R && GAME.R.interior && p && (p.kind === 'leaf' || p.kind === 'bfly' || p.kind === 'fly')) return;
    return emit0.apply(this, arguments);
  };

  /* franchir une porte : monter contre elle suffit */
  function watch() {
    requestAnimationFrame(watch);
    const R = GAME.R, P = GAME.player;
    if (!R || !P || busy || GAME.paused || !R.doors || !R.doors.length || performance.now() < calm) return;
    if (P.dir !== 'up' || !P.moving) return;
    for (const d of R.doors) if (Math.abs(P.x - d.x) < 13 && P.y >= d.y - 2 && P.y < d.y + 13) { INT.enter(d.id); return; }
  }
  requestAnimationFrame(watch);
})();
