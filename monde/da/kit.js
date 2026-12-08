/*!
 * MondeKit 0.1 · bibliothèque de pièces SVG de « Monde des possibles »
 * Direction retenue : C « Luminescence » (archipel de nuit bioluminescent).
 * Script classique, aucun module, aucune dépendance. Namespace : window.MondeKit.
 *
 * PRINCIPE
 *   La géométrie (îles, animaux, objets, salles) est séparée de la peinture.
 *   Un « peintre » transforme des primitives en SVG. Le peintre par défaut est
 *   celui de la direction C. Les maquettes A et B réutilisent la même géométrie
 *   avec leur propre peintre (MondeKit.use(peintre)), ce qui prouve qu'un
 *   changement de DA ne touche pas au moteur ni au rendu applicatif.
 *   Toutes les fonctions de dessin renvoient des CHAÎNES SVG (pas de DOM).
 *
 * MISE EN PLACE (une fois par page)
 *   MondeKit.mount()            injecte la feuille CSS et un <svg> de <defs>
 *                               partagés (dégradés, filtres). Idempotent.
 *   MondeKit.css()              la feuille CSS seule (animations, pastilles).
 *   MondeKit.defs()             le contenu <defs> seul.
 *
 * CONSTANTES
 *   KEYS     [{id:'savoir'|'faire'|'vivre'|'transmettre', label, shape, color}]
 *   TRUST    [{id:'declare'|'etaye'|'certifie', label, desc}]
 *   ANIMALS  {renard, ourse, loutre, chouette, bouquetin, manta} : {name, fur, fur2, …}
 *   SLOTS    ['tete','mains','dos','pieds','compagnon','aura'] (+ SLOT_LABELS)
 *   SIGNATURES {musique:[5 stades], trail:[5 stades]} : {stage, name, slots:{slot:itemId}}
 *   ITEMS    catalogue des objets : {id:{slot, domain, name}}
 *   DOMAINS  {home, musique, trail, inconnu} : couleurs et noms d'île
 *   ROOMS    {musique:{1:{name,desc},5:{…}}, trail:{…}}
 *
 * GÉOMÉTRIE (coordonnées « monde », sans style)
 *   islandGeo({id, cx, cy, rx, ry, tiers=5, seed, n=48, peak:[dx,dy]?})
 *       → {rings:[[x,y]…]…, peak:[x,y], ringAt(k,deg), band(tier,deg,t)}
 *       ring 0 = rivage, ring k = courbe du palier k ; band(tier,deg,t) donne un
 *       point au palier `tier` (1 = rivage, tiers = sommet). Monter = profondeur.
 *   fogField({x0,y0,x1,y1, step, seed, clear:[{x,y,r}], dense:(x,y)=>0..1})
 *       → [[x,y,r]…] puffs à passer à fogBank().
 *   project(x,y,z) → [sx,sy]   projection du peintre actif (identité ici).
 *   tierZ(tier) → hauteur de dessin d'un palier (0 ici, terrasses en A).
 *
 * CARTE DE L'UNIVERS
 *   sea({x,y,w,h,seed})                    fond marin et plancton
 *   island(geo, {domain})                  rivage, courbes de niveau, sommet
 *   ghost(geo, {opacity})                  relief deviné AU-DESSUS du brouillard
 *   depthPath(points, {domain})            sentier qui monte vers la profondeur
 *   fogBank(puffs, {layer:'back'|'front'}) masse opaque (inconnu inconscient)
 *   fogLabel({x,y,count,text})             mesure de la masse (« ≈ 160 »)
 *   cell({id, x, y, zone, domain, label, size, keys, lueur, fogR, seed, part})
 *       nœud complet : brouillard + brume + marqueur connu + marqueur « ? ».
 *       part : 'fog' (brume et brouillard seuls), 'marker' (marqueurs seuls) ou
 *       'all'. Rendre tous les 'fog' sous le brouillard de fond et tous les
 *       'marker' au-dessus, pour que les lueurs percent la nuit.
 *       keys : {savoir:'certifie', vivre:'etaye', …} (clés obtenues et confiance).
 *       Les marqueurs gardent une taille écran constante si l'on règle la
 *       variable CSS --ms (≥ 1) sur le groupe caméra : --ms = clamp(0,6 / échelle) entre 1 et 1,85.
 *       Changer de zone = changer l'attribut data-zone du <g> rendu
 *       ('known' | 'conscious' | 'unknown') : les transitions CSS font le reste
 *       (la brume dérive et se dissout, le marqueur éclot).
 *   node({zone, domain, label, size, keys, lueur})  marqueur seul
 *   fog(zone, {x,y,r,seed})                zone : 'brume' | 'brouillard'
 *   village({kind:'plaisir'|'utilite', level:1..3, domain, pleasure:1..5})
 *   monument({domain, label})              expérience longue (≥ 1 mois)
 *   roomBuilding({domain, tier, open})     bâtiment de salle posé sur l'île
 *   label(text, {x,y,size,cls})            étiquette lisible sur la carte
 *
 * SALLES
 *   room({domain:'musique'|'trail', tier:1|5, residents:[{id, animal, stages, name}]})
 *       → {svg, spots}  scène 400 × 260 ; chaque habitant est un <g data-resident>.
 *
 * AVATAR
 *   avatar({animal, stages:{musique:0..5, trail:0..5}, slots?, companion?, aura?,
 *           bare?, idle?, title?})  → <svg viewBox="0 0 200 240"> (ou <g> si bare)
 *   equipment(stages, slots?) → {tete, mains, dos, pieds, compagnon, aura}
 *   slotOptions(stages) → {slot:[itemId…]} objets disponibles par emplacement
 *   animalIcon(animal) → petite tête pour les sélecteurs
 *   itemIcon(itemId) → vignette d'un objet (cadrée sur l'objet)
 *
 * CLÉS ET CONFIANCE
 *   keyIcon(id, {got}) · trustIcon(state)          SVG 20 × 20
 *   keyChip(id, {got, trust}) · trustChip(state)   HTML (classes .mk-chip)
 *   Couleur jamais seule : chaque clé a une forme (losange, carré, cercle, cœur)
 *   et un libellé ; chaque état de confiance a une forme (pointillé, demi, sceau).
 *
 * OUTILS
 *   util : rng(seed), mix(a,b,t), desat, esc, smooth(points), poly, scalePts,
 *          centroid, glowId(couleur) (dégradé de halo partagé, créé à la demande)
 *   prim : constructeurs de primitives [tag, attrs, rôle, couleur] pour dessiner
 *          de nouvelles pièces peintes par le peintre actif (rôles : flat, solid,
 *          line, cable, emit, glow, dark, shine, cheek, shadow, text, group).
 *
 * PEINTRES
 *   use(peintre) remplace le peintre actif ; painter() le renvoie ; painters.C
 *   est celui de ce fichier. Un peintre implémente : id, theme, keys, css(),
 *   defs(), project(), tierZ(), paint(prims, ctx), sea, island, ghost, depthPath,
 *   fogPuff, fogBank, fogLabel, nodeMarker, village, monument, roomBuilding, label.
 *
 * ANIMATIONS (classes CSS, toutes coupées sous prefers-reduced-motion)
 *   mk-twinkle, mk-breathe, mk-drift-1..3, mk-bob, mk-hop, mk-step, mk-pulse,
 *   mk-cable, mk-grow (pousse d'un élément de village), mk-burst (anneau de
 *   déblocage), mk-idle (respiration de l'avatar), mk-lueur.
 *   Les transitions de zone durent 1,4 à 1,8 s ; tout passe par transform/opacity.
 */
(function (global) {
  'use strict';
  var K = {};
  K.version = '0.1.0';

  /* ------------------------------------------------------------------ outils */
  function rng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function f(n) { return Math.round(n * 10) / 10; }
  function hex2rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgb2hex(r, g, b) {
    return '#' + [r, g, b].map(function (v) {
      v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16);
    }).join('');
  }
  function mix(a, b, t) {
    var A = hex2rgb(a), B = hex2rgb(b);
    return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }
  function desat(c, t) {
    var A = hex2rgb(c), g = (A[0] * 0.3 + A[1] * 0.59 + A[2] * 0.11);
    return rgb2hex(A[0] + (g - A[0]) * t, A[1] + (g - A[1]) * t, A[2] + (g - A[2]) * t);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function smooth(p, closed) {
    if (closed === undefined) closed = true;
    var n = p.length, d = 'M' + f(p[0][0]) + ' ' + f(p[0][1]);
    var last = closed ? n : n - 1;
    for (var i = 0; i < last; i++) {
      var p0 = p[closed ? (i - 1 + n) % n : Math.max(i - 1, 0)], p1 = p[i],
        p2 = p[closed ? (i + 1) % n : Math.min(i + 1, n - 1)], p3 = p[closed ? (i + 2) % n : Math.min(i + 2, n - 1)];
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d + (closed ? 'Z' : '');
  }
  function poly(p, closed) {
    return p.map(function (q, i) { return (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1]); }).join('') + (closed === false ? '' : 'Z');
  }
  function scalePts(p, s, cx, cy) {
    return p.map(function (q) { return [cx + (q[0] - cx) * s, cy + (q[1] - cy) * s]; });
  }
  function centroid(p) {
    var x = 0, y = 0; p.forEach(function (q) { x += q[0]; y += q[1]; });
    return [x / p.length, y / p.length];
  }
  K.util = { rng: rng, mix: mix, desat: desat, esc: esc, smooth: smooth, poly: poly, f: f, scalePts: scalePts, centroid: centroid, hex2rgb: hex2rgb };

  /* -------------------------------------------------------------- constantes */
  K.KEYS = [
    { id: 'savoir', label: 'Savoir', shape: 'losange', color: '#6ea8ff', how: 'Défi réussi dans l’app' },
    { id: 'faire', label: 'Faire', shape: 'carré', color: '#55e39b', how: 'Artefact produit et analysé' },
    { id: 'vivre', label: 'Vivre', shape: 'cercle', color: '#ffd45c', how: 'Expérience réelle' },
    { id: 'transmettre', label: 'Transmettre', shape: 'cœur', color: '#ff86c2', how: 'Aide au palier du dessous' }
  ];
  K.TRUST = [
    { id: 'declare', label: 'déclaré', desc: 'sur l’honneur' },
    { id: 'etaye', label: 'étayé', desc: 'photo, billet, trace' },
    { id: 'certifie', label: 'certifié', desc: 'hôte, organisateur ou pair' }
  ];
  K.DOMAINS = {
    home: { name: 'L’île natale', color: '#ffc978', color2: '#ff9f6b' },
    musique: { name: 'L’île des fréquences', color: '#b29bff', color2: '#5ee7ff' },
    trail: { name: 'L’île des sentiers', color: '#5ff0b8', color2: '#c6f06a' },
    plantes: { name: 'L’île des feuillages', color: '#8fe07a', color2: '#ffd1e0' },
    inconnu: { name: 'Île sans nom', color: '#7b8fbf', color2: '#7b8fbf' }
  };
  K.ANIMALS = {
    renard: { name: 'Renard', fur: '#e57a35', fur2: '#f8e6cc', dark: '#2d2220', dark2: '#3b2a26', feet: '#3b2a26', cheek: '#f39a8c' },
    ourse: { name: 'Ourse', fur: '#9b6b4b', fur2: '#e3c39c', dark: '#2b1e17', dark2: '#6e4a33', feet: '#7f573c', cheek: '#ee9a8a' },
    loutre: { name: 'Loutre', fur: '#8d6a52', fur2: '#ead8bc', dark: '#2a1d16', dark2: '#5e4334', feet: '#6e523f', cheek: '#ee9a8a' },
    chouette: { name: 'Chouette', fur: '#a7835c', fur2: '#f1e2c6', dark: '#2a2018', dark2: '#7a5e40', feet: '#e6a23c', cheek: '#f0a08a', beak: '#e6a23c', iris: '#f5c242' },
    bouquetin: { name: 'Bouquetin', fur: '#a8916f', fur2: '#efe4cf', dark: '#2a2219', dark2: '#6f5d46', feet: '#5c4c3a', cheek: '#eea08e', horn: '#dccaa2' },
    manta: { name: 'Raie manta', fur: '#3e6292', fur2: '#eef3f7', dark: '#14202e', dark2: '#2a4468', feet: '#3e6292', cheek: '#f3a6b6' }
  };
  K.SLOTS = ['tete', 'mains', 'dos', 'pieds', 'compagnon', 'aura'];
  K.SLOT_LABELS = { tete: 'Tête', mains: 'Mains', dos: 'Dos', pieds: 'Pieds', compagnon: 'Compagnon', aura: 'Aura' };
  K.ITEMS = {
    ecouteurs: { slot: 'tete', domain: 'musique', name: 'Écouteurs filaires' },
    casque: { slot: 'tete', domain: 'musique', name: 'Casque de DJ autour du cou' },
    synthe: { slot: 'mains', domain: 'musique', name: 'Petit synthé' },
    rythmes: { slot: 'mains', domain: 'musique', name: 'Boîte à rythmes qui clignote' },
    eurorack: { slot: 'dos', domain: 'musique', name: 'Module Eurorack dorsal' },
    running: { slot: 'pieds', domain: 'trail', name: 'Chaussures de running' },
    crantees: { slot: 'pieds', domain: 'trail', name: 'Chaussures crantées' },
    flasque: { slot: 'mains', domain: 'trail', name: 'Flasque souple' },
    gilet: { slot: 'dos', domain: 'trail', name: 'Gilet de course et dossard' },
    frontale: { slot: 'tete', domain: 'trail', name: 'Frontale' },
    batons: { slot: 'mains', domain: 'trail', name: 'Bâtons' },
    cape: { slot: 'dos', domain: 'trail', name: 'Cape de nuit et dossard de finisher' },
    enceinte: { slot: 'compagnon', domain: 'musique', name: 'Petite enceinte qui sautille' },
    mesange: { slot: 'compagnon', domain: 'trail', name: 'Mésange des sentiers' },
    ondes: { slot: 'aura', domain: 'musique', name: 'Aura d’ondes' },
    lucioles: { slot: 'aura', domain: 'trail', name: 'Aura de lucioles' },
    bouture: { slot: 'mains', domain: 'plantes', name: 'Petit pothos en pot' },
    arrosoir: { slot: 'mains', domain: 'plantes', name: 'Arrosoir à long bec' },
    tablier: { slot: 'dos', domain: 'plantes', name: 'Tablier et sécateur' },
    chapeau: { slot: 'tete', domain: 'plantes', name: 'Chapeau de paille' },
    terrarium: { slot: 'mains', domain: 'plantes', name: 'Terrarium portatif' },
    hotte: { slot: 'dos', domain: 'plantes', name: 'Serre dorsale miniature' },
    coccinelle: { slot: 'compagnon', domain: 'plantes', name: 'Coccinelle' },
    pollen: { slot: 'aura', domain: 'plantes', name: 'Aura de feuilles' }
  };
  K.SIGNATURES = {
    musique: [
      { stage: 1, name: 'Écouteurs filaires', slots: { tete: 'ecouteurs' } },
      { stage: 2, name: 'Casque de DJ autour du cou', slots: { tete: 'casque' } },
      { stage: 3, name: 'Petit synthé', slots: { tete: 'casque', mains: 'synthe' } },
      { stage: 4, name: 'Boîte à rythmes qui clignote', slots: { tete: 'casque', mains: 'rythmes' } },
      { stage: 5, name: 'Module Eurorack dorsal', slots: { tete: 'casque', mains: 'rythmes', dos: 'eurorack' } }
    ],
    trail: [
      { stage: 1, name: 'Chaussures de running', slots: { pieds: 'running' } },
      { stage: 2, name: 'Chaussures crantées et flasque', slots: { pieds: 'crantees', mains: 'flasque' } },
      { stage: 3, name: 'Gilet de course et dossard', slots: { pieds: 'crantees', mains: 'flasque', dos: 'gilet' } },
      { stage: 4, name: 'Frontale et bâtons', slots: { pieds: 'crantees', tete: 'frontale', mains: 'batons', dos: 'gilet' } },
      { stage: 5, name: 'Cape de nuit et dossard de finisher', slots: { pieds: 'crantees', tete: 'frontale', mains: 'batons', dos: 'cape' } }
    ],
    plantes: [
      { stage: 1, name: 'Petit pothos en pot', slots: { mains: 'bouture' } },
      { stage: 2, name: 'Brumisateur et arrosoir à long bec', slots: { mains: 'arrosoir' } },
      { stage: 3, name: 'Sécateur et boutures', slots: { mains: 'arrosoir', dos: 'tablier' } },
      { stage: 4, name: 'Terrarium portatif', slots: { mains: 'terrarium', dos: 'tablier' } },
      { stage: 5, name: 'Serre dorsale miniature', slots: { tete: 'chapeau', mains: 'terrarium', dos: 'hotte' } }
    ]
  };
  // Objet principal de chaque stade (vignettes) et objets annexes (compagnon, aura) débloqués par stade
  K.SIGNATURE_ICONS = { musique: ['ecouteurs', 'casque', 'synthe', 'rythmes', 'eurorack'], trail: ['running', 'crantees', 'gilet', 'frontale', 'cape'], plantes: ['bouture', 'arrosoir', 'tablier', 'terrarium', 'hotte'] };
  K.EXTRAS = {
    musique: [{ stage: 3, slot: 'compagnon', item: 'enceinte' }, { stage: 4, slot: 'aura', item: 'ondes' }],
    trail: [{ stage: 2, slot: 'compagnon', item: 'mesange' }, { stage: 4, slot: 'aura', item: 'lucioles' }],
    plantes: [{ stage: 2, slot: 'compagnon', item: 'coccinelle' }, { stage: 4, slot: 'aura', item: 'pollen' }]
  };
  K.ROOMS = {
    musique: {
      1: { name: 'Le bar d’écoute', desc: 'Des bacs de vinyles, une platine, trois notes de piano et une guitare au mur. On y apprend à écouter.' },
      5: { name: 'Le vaisseau modulaire', desc: 'Des murs de modules et de câbles lumineux. Les quinze passionnés de France y patchent jusqu’à l’aube.' }
    },
    trail: {
      1: { name: 'Le parc', desc: 'Une boucle de gravier, un banc, le fanion du run club. On y court ses trente premières minutes.' },
      5: { name: 'Le col de nuit', desc: 'Un col sous les étoiles, un cairn, un refuge allumé. Les frontales montent en file dans la nuit.' }
    }
  };

  /* ------------------------------------------------------------- géométrie */
  K.islandGeo = function (o) {
    var R = rng(o.seed || 1), n = o.n || 48, tiers = o.tiers || 5;
    var rings = Math.max(tiers, 1), step = 0.8 / rings, i, k;
    var harm = [];
    for (i = 2; i <= 6; i++) harm.push([i, (o.wobble || 0.13) * (0.45 + R() * 0.7) / (i * 0.55), R() * Math.PI * 2]);
    var ringH = [];
    for (k = 0; k < rings; k++) ringH.push([[3, 0.03 * R(), R() * 6.28], [5, 0.02 * R(), R() * 6.28]]);
    var pk = o.peak || [o.rx * 0.08, -o.ry * 0.7 * step * (rings - 1)];
    function ringCenter(k) { var t = rings > 1 ? k / (rings - 1) : 0; return [o.cx + pk[0] * t, o.cy + pk[1] * t]; }
    function rad(k, th) {
      var r = 1; harm.forEach(function (h) { r += h[1] * Math.sin(h[0] * th + h[2]); });
      ringH[k].forEach(function (h) { r += h[1] * Math.sin(h[0] * th + h[2]); });
      return r * (1 - k * step);
    }
    function ringAt(k, deg) {
      var th = deg * Math.PI / 180, c = ringCenter(k), r = rad(k, th);
      return [c[0] + Math.cos(th) * o.rx * r, c[1] + Math.sin(th) * o.ry * r];
    }
    var out = [];
    for (k = 0; k < rings; k++) {
      var pts = [];
      for (i = 0; i < n; i++) pts.push(ringAt(k, i * 360 / n));
      out.push(pts);
    }
    var peak = ringCenter(rings - 1);
    return {
      id: o.id, cx: o.cx, cy: o.cy, rx: o.rx, ry: o.ry, tiers: rings, rings: out, peak: peak, seed: o.seed || 1,
      ringAt: ringAt,
      inside: function (k, x, y) {
        var p = out[Math.min(k, out.length - 1)], c = false;
        for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
          if (((p[i][1] > y) !== (p[j][1] > y)) && (x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0])) c = !c;
        }
        return c;
      },
      band: function (tier, deg, t) {
        if (t === undefined) t = 0.5;
        var a = ringAt(tier - 1, deg), b = tier < rings ? ringAt(tier, deg) : peak;
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      }
    };
  };

  K.fogField = function (o) {
    var R = rng(o.seed || 7), out = [], step = o.step || 120;
    for (var y = o.y0; y <= o.y1; y += step * 0.8) {
      for (var x = o.x0; x <= o.x1; x += step) {
        var px = x + (R() - 0.5) * step * 0.7, py = y + (R() - 0.5) * step * 0.6;
        var d = o.dense ? o.dense(px, py) : 1;
        if (d <= 0.05) continue;
        var blocked = (o.clear || []).some(function (c) { var dx = px - c.x, dy = py - c.y; return dx * dx + dy * dy < c.r * c.r; });
        if (blocked) continue;
        out.push([f(px), f(py), f(step * (0.7 + R() * 0.55) * Math.min(1, 0.55 + d))]);
      }
    }
    return out;
  };

  /* primitives : [tag, attrs, role, couleur, contenu] */
  function P(tag, a, role, c, x) { return [tag, a, role, c, x]; }
  function pth(d, role, c, x) { return P('path', Object.assign({ d: d }, x || {}), role, c); }
  function cir(cx, cy, r, role, c, x) { return P('circle', Object.assign({ cx: cx, cy: cy, r: r }, x || {}), role, c); }
  function ell(cx, cy, rx, ry, role, c, x) { return P('ellipse', Object.assign({ cx: cx, cy: cy, rx: rx, ry: ry }, x || {}), role, c); }
  function rct(x, y, w, h, role, c, e) { return P('rect', Object.assign({ x: x, y: y, width: w, height: h }, e || {}), role, c); }
  function txt(x, y, s, c, content, e) { return P('text', Object.assign({ x: x, y: y, 'font-size': s, 'text-anchor': 'middle' }, e || {}), 'text', c, content); }
  function grp(a, children) { return P('g', a || {}, 'group', null, children); }
  K.prim = { P: P, path: pth, circle: cir, ellipse: ell, rect: rct, text: txt, group: grp };

  /* miroir horizontal autour de x = 100 (avatar) */
  function mx(d, W) {
    W = W || 200;
    var out = [], cmd = '', idx = 0;
    var re = /([MLCQSTHVZmlcqsthvz])|(-?\d*\.?\d+(?:e-?\d+)?)/g, m;
    while ((m = re.exec(d))) {
      if (m[1]) { cmd = m[1]; idx = 0; out.push(cmd); continue; }
      var v = parseFloat(m[2]), abs = cmd === cmd.toUpperCase(), C = cmd.toUpperCase();
      var isX = (C === 'H') || ((C === 'M' || C === 'L' || C === 'C' || C === 'Q' || C === 'S' || C === 'T') && idx % 2 === 0);
      if (isX) v = abs ? W - v : -v;
      out.push(f(v)); idx++;
    }
    return out.join(' ').replace(/ ([MLCQSTHVZmlcqsthvz]) /g, '$1').replace(/^([A-Za-z]) /, '$1');
  }
  function mirror(p, W) {
    W = W || 200;
    var a = Object.assign({}, p[1]);
    if (p[0] === 'path') a.d = mx(a.d, W);
    else if (p[0] === 'circle' || p[0] === 'ellipse') a.cx = W - a.cx;
    else if (p[0] === 'rect') a.x = W - a.x - a.width;
    else if (p[0] === 'text') a.x = W - a.x;
    else if (p[0] === 'g') return P('g', a, 'group', null, p[4].map(function (q) { return mirror(q, W); }));
    return P(p[0], a, p[2], p[3], p[4]);
  }
  function both() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) { out.push(arguments[i]); out.push(mirror(arguments[i])); }
    return out;
  }
  K.util.mirror = mirror; K.util.mx = mx;

  /* --------------------------------------------------------------- animaux */
  var BODY = {
    torso: 'M70 142C62 170 66 200 84 208L116 208C134 200 138 170 130 142C118 130 82 130 70 142Z',
    arm: 'M76 146C62 150 54 164 56 180C57 188 66 189 68 181C69 170 74 162 82 156Z'
  };
  function animalParts(id) {
    var A = K.ANIMALS[id] || K.ANIMALS.renard, back = [], head = [], arms = [], body = [], feet = [];
    feet = [ell(86, 222, 13, 8, 'solid', A.feet), ell(114, 222, 13, 8, 'solid', A.feet)];
    body = [pth(BODY.torso, 'solid', A.fur, { cls: 'mk-torso' }), ell(100, 178, 21, 23, 'flat', A.fur2)];
    arms = both(pth(BODY.arm, 'solid', A.fur));
    var eyes = function (x, y, r) {
      return both(ell(x, y, r, r * 1.15, 'dark', A.dark), cir(x + r * 0.35, y - r * 0.45, r * 0.38, 'shine', '#ffffff'));
    };
    var cheeks = function (x, y) { return both(ell(x, y, 7, 4, 'cheek', A.cheek)); };
    switch (id) {
      case 'ourse':
        head = [].concat(
          both(cir(62, 56, 17, 'solid', A.fur), cir(62, 58, 9, 'flat', A.fur2)),
          [ell(100, 96, 52, 46, 'solid', A.fur), ell(100, 116, 23, 17, 'flat', A.fur2),
            pth('M92 108C92 103 108 103 108 108C108 113 103 116 100 116C97 116 92 113 92 108Z', 'dark', A.dark),
            pth('M100 116L100 121C97 125 93 124 92 121M100 121C103 125 107 124 108 121', 'line', A.dark, { sw: 1.6 })],
          eyes(80, 92, 5.2), cheeks(70, 110));
        back = [cir(130, 200, 8, 'solid', A.fur)];
        break;
      case 'loutre':
        back = [pth('M120 200C150 216 178 208 192 186C176 198 150 198 126 186Z', 'solid', A.fur)];
        head = [].concat(
          both(cir(56, 78, 9.5, 'solid', A.fur), cir(56, 78, 4.5, 'flat', A.dark2)),
          [pth('M50 100C50 72 72 56 100 56C128 56 150 72 150 100C150 124 128 138 100 138C72 138 50 124 50 100Z', 'solid', A.fur),
            pth('M64 112C64 98 82 96 100 102C118 96 136 98 136 112C136 128 120 136 100 136C80 136 64 128 64 112Z', 'flat', A.fur2),
            ell(100, 104, 8, 5.5, 'dark', A.dark),
            pth('M100 110L100 116C97 120 93 119 92 116M100 116C103 120 107 119 108 116', 'line', A.dark, { sw: 1.5 }),
            pth('M84 113L62 108M84 118L62 121M116 113L138 108M116 118L138 121', 'line', A.dark2, { sw: 1 })],
          eyes(80, 88, 5.2), cheeks(72, 114));
        break;
      case 'chouette':
        head = [].concat(
          both(pth('M58 66L44 24L84 50Z', 'solid', A.fur)),
          [ell(100, 92, 56, 48, 'solid', A.fur)],
          both(cir(78, 94, 23, 'flat', A.fur2), cir(78, 94, 11, 'solid', A.iris), cir(78, 94, 6.5, 'dark', A.dark), cir(80.5, 91, 2.4, 'shine', '#ffffff')),
          [pth('M100 104L92 112L100 128L108 112Z', 'solid', A.beak),
            pth('M72 60C84 66 92 70 100 80C108 70 116 66 128 60', 'line', A.dark2, { sw: 1.4 })],
          cheeks(66, 120));
        arms = both(pth('M72 144C54 152 46 172 52 196C58 194 63 188 66 182C70 170 76 160 82 154Z', 'solid', A.fur),
          pth('M60 168L54 184M66 166L60 186', 'line', A.dark2, { sw: 1 }));
        body = body.concat([pth('M88 166l6 5l6 -5M100 166l6 5l6 -5M92 180l6 5l6 -5M104 180l6 5l6 -5', 'line', A.dark2, { sw: 1.3 })]);
        break;
      case 'bouquetin':
        back = both(pth('M84 62C80 40 70 20 48 8C42 5 37 10 42 14C58 26 66 44 70 66Z', 'solid', A.horn),
          pth('M78 50L67 55M74 38L63 43M66 26L56 31', 'line', A.dark2, { sw: 1.4 }));
        head = [].concat(
          both(pth('M64 86C50 80 36 82 30 90C40 96 54 96 66 94Z', 'solid', A.fur), pth('M58 88C48 86 42 87 38 90C46 92 52 92 60 91Z', 'flat', A.fur2)),
          [pth('M64 78C64 58 80 50 100 50C120 50 136 58 136 78C136 100 130 120 118 132C112 138 106 140 100 140C94 140 88 138 82 132C70 120 64 100 64 78Z', 'solid', A.fur),
            pth('M96 54L104 54L102 96L98 96Z', 'flat', A.fur2),
            ell(100, 124, 18, 14, 'flat', A.fur2),
            ell(94, 121, 2.4, 2, 'dark', A.dark), ell(106, 121, 2.4, 2, 'dark', A.dark),
            pth('M94 130C97 133 103 133 106 130', 'line', A.dark, { sw: 1.4 }),
            pth('M92 137C94 148 98 156 100 160C102 156 106 148 108 137Z', 'solid', A.dark2)],
          eyes(83, 90, 4.8), cheeks(76, 112));
        break;
      case 'manta':
        back = [pth('M118 204C150 222 174 226 196 220C174 230 146 228 116 210Z', 'solid', A.fur)];
        head = [].concat(
          both(pth('M66 72C54 60 46 44 50 28C58 38 68 46 82 58Z', 'solid', A.fur)),
          [pth('M44 104C44 74 70 58 100 58C130 58 156 74 156 104C156 120 140 134 100 136C60 134 44 120 44 104Z', 'solid', A.fur),
            pth('M58 110C74 122 88 127 100 127C112 127 126 122 142 110C140 126 122 136 100 136C78 136 60 126 58 110Z', 'flat', A.fur2),
            pth('M76 112C88 119 112 119 124 112', 'line', A.dark, { sw: 2.2 }),
            pth('M74 80C80 76 86 76 90 80M110 80C114 76 120 76 126 80', 'line', A.dark2, { sw: 1.2 })],
          eyes(64, 94, 5), cheeks(80, 104));
        arms = both(pth('M74 146C50 146 24 160 12 182C30 180 50 182 62 186C66 172 72 160 82 154Z', 'solid', A.fur));
        body = body.concat([pth('M90 166L110 166M88 174L112 174M90 182L110 182', 'line', A.dark2, { sw: 1 })]);
        break;
      default: /* renard */
        back = [pth('M122 196C160 208 188 188 186 150C185 132 174 120 163 116C171 140 162 170 124 178Z', 'solid', A.fur),
          pth('M163 116C174 120 185 132 186 150C179 140 171 134 158 132C160 126 161 121 163 116Z', 'flat', A.fur2)];
        head = [].concat(
          both(pth('M56 78L50 22L94 58Z', 'solid', A.fur), pth('M61 70L57 36L84 58Z', 'flat', A.dark2)),
          [pth('M46 98C44 70 66 52 100 52C134 52 156 70 154 98C153 112 146 122 136 128C124 136 112 140 100 140C88 140 76 136 64 128C54 122 47 112 46 98Z', 'solid', A.fur)],
          both(pth('M52 108C44 116 40 122 35 125C46 127 56 127 64 128Z', 'solid', A.fur2)),
          [pth('M100 140C88 140 76 136 66 128C58 120 58 108 64 102C76 108 88 106 100 98C112 106 124 108 136 102C142 108 142 120 134 128C124 136 112 140 100 140Z', 'flat', A.fur2),
            pth('M94 108C94 104 106 104 106 108C106 112 102 114 100 114C98 114 94 112 94 108Z', 'dark', A.dark),
            pth('M100 114L100 118C97 122 92 121 91 118M100 118C103 122 108 121 109 118', 'line', A.dark, { sw: 1.5 })],
          eyes(80, 90, 5.4), cheeks(70, 110));
    }
    return { back: back, body: body, head: head, arms: arms, feet: feet, A: A };
  }

  /* ---------------------------------------------------------------- objets */
  function itemParts(id) {
    var L = { back: [], torso: [], neck: [], headFront: [], held: [], afterArms: [], feet: [], front: [] };
    switch (id) {
      case 'ecouteurs':
        L.headFront = [pth('M52 104C58 132 80 150 100 160M148 104C142 132 120 150 100 160M100 160L100 186', 'line', '#efece5', { sw: 2 }),
          cir(52, 102, 6, 'solid', '#f6f3ee'), cir(148, 102, 6, 'solid', '#f6f3ee'), rct(97, 185, 6, 10, 'solid', '#cfc9bd', { rx: 1.5 })];
        break;
      case 'casque':
        L.neck = [pth('M66 140C72 168 128 168 134 140', 'line', '#2f3240', { sw: 6 })].concat(
          both(ell(66, 144, 12, 15, 'solid', '#2f3240'), ell(66, 144, 7, 9.5, 'solid', '#454a5c', { sw: 1 }), ell(66, 144, 3, 4, 'emit', '#ff5d6c')));
        break;
      case 'synthe':
        L.held = [rct(56, 158, 88, 30, 'solid', '#efe8da', { rx: 5 }), rct(56, 158, 88, 11, 'solid', '#e2683c', { rx: 5 }),
          cir(66, 163.5, 3, 'dark', '#2b2b30'), cir(76, 163.5, 3, 'dark', '#2b2b30'), cir(86, 163.5, 3, 'dark', '#2b2b30'),
          rct(108, 161, 28, 6, 'emit', '#7df0c8', { rx: 1.5 }),
          rct(60, 172, 80, 13, 'solid', '#fbfaf6', { rx: 1.5, sw: 1 }),
          pth('M68 172V185M76 172V185M84 172V185M92 172V185M100 172V185M108 172V185M116 172V185M124 172V185M132 172V185', 'line', '#9a948a', { sw: 0.8 })]
          .concat([66, 74, 90, 98, 106, 122, 130].map(function (x) { return rct(x - 1.8, 172, 3.6, 7.5, 'dark', '#2b2b30', { rx: 0.8 }); }));
        break;
      case 'rythmes':
        L.held = [rct(54, 154, 92, 38, 'solid', '#3a3d48', { rx: 5 }), rct(60, 158, 30, 8, 'emit', '#ff9b4a', { rx: 1.5 })]
          .concat([102, 113, 124, 135].map(function (x) { return cir(x, 162, 3.2, 'solid', '#d9d6cf'); }))
          .concat([0, 1, 2, 3, 4, 5, 6, 7].map(function (i) {
            return rct(59 + i * 10.5, 171, 8, 7, 'emit', i % 4 === 0 ? '#ff6b6b' : '#ffb347', { rx: 1.5, cls: 'mk-step', style: 'animation-delay:' + (i * 0.25) + 's' });
          }))
          .concat([0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return rct(59 + i * 10.5, 181, 8, 7, 'solid', '#c9c5bb', { rx: 1.5, sw: 0.8 }); }));
        break;
      case 'eurorack':
        var mods = function (x0) {
          var out = [rct(x0, 116, 40, 76, 'solid', '#2a2d36', { rx: 4 })];
          var cols = ['#c9ccd4', '#e2c15a', '#9aa3b5', '#d1495b'];
          for (var j = 0; j < 3; j++) {
            out.push(rct(x0 + 3 + j * 12.3, 120, 11, 68, 'solid', cols[(j + (x0 > 100 ? 2 : 0)) % 4], { rx: 1, sw: 0.8 }));
            out.push(cir(x0 + 8.5 + j * 12.3, 130, 3.2, 'dark', '#22242c'));
            out.push(cir(x0 + 8.5 + j * 12.3, 146, 2.4, 'dark', '#22242c'));
            out.push(cir(x0 + 8.5 + j * 12.3, 172, 2, 'emit', ['#ff5fa2', '#5ee7ff', '#ffd84d'][j], { cls: 'mk-twinkle', style: 'animation-delay:' + (j * 0.6 + (x0 > 100 ? 0.3 : 0)) + 's' }));
          }
          return out;
        };
        L.back = [rct(38, 108, 124, 14, 'solid', '#3a3f4c', { rx: 4 })].concat(mods(28), mods(132));
        L.torso = [pth('M80 140L86 204', 'line', '#2a2d36', { sw: 5 }), pth('M120 140L114 204', 'line', '#2a2d36', { sw: 5 })];
        L.front = [pth('M40 160C46 214 154 214 160 160', 'cable', '#ff5fa2', { sw: 2.4, cls: 'mk-cable' }),
          pth('M52 172C62 226 138 226 148 172', 'cable', '#5ee7ff', { sw: 2.4, cls: 'mk-cable', style: 'animation-delay:.7s' }),
          pth('M38 136C26 170 50 196 66 186', 'cable', '#ffd84d', { sw: 2.2, cls: 'mk-cable', style: 'animation-delay:1.4s' })];
        break;
      case 'running':
        L.feet = both(pth('M70 222C70 213 78 210 86 211C94 212 99 216 100 222C100 228 96 231 86 231L74 231C71 231 70 227 70 222Z', 'solid', '#4c8fe0'),
          pth('M71 227L99 227', 'line', '#ffffff', { sw: 2.2 }), pth('M80 214L86 218M84 213L90 217', 'line', '#ffffff', { sw: 1.2 }));
        break;
      case 'crantees':
        L.feet = both(pth('M69 222C69 212 78 209 86 210C95 211 100 216 101 222L101 228L69 228Z', 'solid', '#ee6a3a'),
          pth('M68 227L102 227L100 233L70 233Z', 'solid', '#2c2a2a'),
          pth('M72 233V236M78 233V236M84 233V236M90 233V236M96 233V236', 'line', '#2c2a2a', { sw: 2.4 }),
          pth('M80 213L87 217M84 212L91 216', 'line', '#ffffff', { sw: 1.2 }));
        break;
      case 'flasque':
        L.held = [pth('M50 162C50 155 62 155 62 162L65 188C65 195 47 195 47 188Z', 'solid', '#8fd3f4'),
          rct(52.5, 150, 7, 7, 'solid', '#2e7d6b', { rx: 1.5 }), pth('M56 150L56 143', 'line', '#2e7d6b', { sw: 1.6 }),
          pth('M53 172C55 168 58 168 60 172', 'line', '#ffffff', { sw: 1.2 })];
        break;
      case 'gilet':
        L.torso = both(pth('M71 144C68 162 68 188 75 202L88 202L90 148C84 144 77 142 71 144Z', 'solid', '#2aa198'),
          rct(76, 148, 9, 17, 'solid', '#a7e3f7', { rx: 3 }))
          .concat([pth('M86 160L114 160', 'line', '#1f6f69', { sw: 3 }),
            rct(86, 170, 28, 22, 'solid', '#fbfaf5', { rx: 2 }), txt(100, 186, 12, '#c2412f', '27', { 'font-weight': 700, 'font-family': 'Arial, sans-serif' }),
            cir(89, 173, 1.2, 'dark', '#8a8a8a'), cir(111, 173, 1.2, 'dark', '#8a8a8a')]);
        break;
      case 'frontale':
        L.headFront = [cir(100, 71, 22, 'glow', '#fff3b0', { cls: 'mk-breathe' }), pth('M50 82C70 70 130 70 150 82', 'line', '#30343e', { sw: 5 }),
          rct(89, 63, 22, 15, 'solid', '#30343e', { rx: 4 }), cir(100, 70.5, 5, 'emit', '#fff3b0')];
        break;
      case 'batons':
        L.held = both(pth('M60 170L40 236', 'line', '#c8ccd4', { sw: 3 }), pth('M38 230L46 232', 'line', '#30343e', { sw: 2 }));
        L.afterArms = both(pth('M56 166L64 168L60 184L52 182Z', 'solid', '#30343e'));
        break;
      case 'cape':
        L.back = [pth('M68 138C44 170 34 204 28 234C62 222 138 222 172 234C166 204 156 170 132 138C112 146 88 146 68 138Z', 'solid', '#2b3366')]
          .concat([[46, 200], [53, 176], [40, 222], [150, 196], [160, 220], [147, 174], [61, 214], [140, 214]].map(function (p, i) {
            return cir(p[0], p[1], i % 3 ? 1.4 : 2, 'emit', '#ffe9a8', { cls: 'mk-twinkle', style: 'animation-delay:' + (i * 0.4) + 's' });
          }));
        L.torso = [pth('M90 146L100 162L110 146', 'line', '#3b6fd8', { sw: 3 }), cir(100, 164, 5, 'solid', '#e9b949'),
          rct(83, 172, 34, 24, 'solid', '#fff8e7', { rx: 2 }), rct(85, 174, 30, 20, 'line', '#d9a520', { rx: 1.5, sw: 1.2 }),
          txt(100, 182, 5.2, '#7a5a10', 'FINISHER', { 'font-weight': 700, 'font-family': 'Arial, sans-serif', 'letter-spacing': '.3' }),
          txt(100, 191, 8, '#c2412f', '108', { 'font-weight': 700, 'font-family': 'Arial, sans-serif' }),
          cir(100, 146, 3.5, 'solid', '#e9c46a')];
        break;
      case 'enceinte':
        L.front = [grp({ transform: 'translate(170 196)' }, [grp({ cls: 'mk-bob' }, [
          rct(-13, -6, 26, 32, 'solid', '#4b4f5e', { rx: 6 }), cir(0, 15, 7.5, 'solid', '#2a2d36'), cir(0, 15, 3, 'emit', '#5ee7ff'),
          cir(-5, 2, 2.4, 'dark', '#111'), cir(5, 2, 2.4, 'dark', '#111'), cir(-4.2, 1.2, 0.9, 'shine', '#fff'), cir(5.8, 1.2, 0.9, 'shine', '#fff'),
          ell(-7, 27, 4, 2.2, 'solid', '#2a2d36'), ell(7, 27, 4, 2.2, 'solid', '#2a2d36')])])];
        break;
      case 'mesange':
        L.front = [grp({ transform: 'translate(172 212)' }, [grp({ cls: 'mk-hop' }, [
          pth('M-9 1L-19 -4L-18 3Z', 'solid', '#4a8fd8'), ell(0, 0, 11, 9.5, 'solid', '#f5d04a'),
          pth('M-10 -2C-8 -11 6 -13 10 -5C4 -3 -2 2 -10 -2Z', 'solid', '#4a8fd8'), ell(2, -8, 6, 3.2, 'solid', '#2f6fc0'),
          pth('M2 -4L9 -4', 'line', '#1d2a3a', { sw: 1.2 }), cir(5, -4.5, 1.6, 'dark', '#111'), pth('M10.5 -3.5L14.5 -2.2L10.5 -1Z', 'dark', '#333'),
          pth('M-2 9L-3 14M3 9L3 14', 'line', '#6b5a4a', { sw: 1.2 })])])];
        break;
      case 'ondes':
        L.back = [0, 1, 2].map(function (i) { return ell(100, 226, 78, 16, 'line', '#b29bff', { sw: 2, cls: 'mk-pulse', style: 'animation-delay:' + (i * 0.9) + 's' }); })
          .concat([cir(100, 140, 96, 'glow', '#b29bff')]);
        break;
      case 'lucioles':
        L.front = [[30, 120], [170, 100], [22, 180], [180, 160], [60, 40], [150, 44], [176, 222], [24, 226]].map(function (p, i) {
          return cir(p[0], p[1], 2.4, 'emit', '#d8ff7a', { cls: 'mk-twinkle', style: 'animation-delay:' + (i * 0.35) + 's' });
        });
        break;
      case 'bouture':
        L.held = [pth('M86 170L114 170L110 192C110 195 90 195 90 192Z', 'solid', '#d9824f'), rct(84, 165, 32, 7, 'solid', '#e8956a', { rx: 2 }),
          ell(100, 168, 13, 2.6, 'dark', '#5a3a26'), pth('M100 167C100 158 99 152 100 146', 'line', '#4f8a3a', { sw: 2 }),
          pth('M100 152C92 148 86 150 84 156C92 158 97 156 100 152Z', 'solid', '#7cc35a'), pth('M100 147C107 141 114 142 117 147C110 151 104 151 100 147Z', 'solid', '#93d26b')];
        break;
      case 'arrosoir':
        L.held = [pth('M34 186L50 166L56 170L42 190Z', 'solid', '#c98a4e'), ell(36, 188, 5, 3, 'solid', '#b07440'),
          pth('M52 160C52 154 78 154 78 160L80 190C80 196 50 196 50 190Z', 'solid', '#d99a5b'), pth('M56 158C58 140 74 140 76 158', 'line', '#a86c38', { sw: 3 }),
          rct(50, 170, 30, 4, 'flat', '#b97a42'), cir(26, 194, 1.6, 'emit', '#9ad7ff', { cls: 'mk-twinkle' }), cir(30, 200, 1.3, 'emit', '#9ad7ff', { cls: 'mk-twinkle', style: 'animation-delay:.6s' })];
        break;
      case 'tablier':
        L.torso = [pth('M78 150L122 150L126 206L74 206Z', 'solid', '#5f8f5a'), pth('M78 150C84 140 116 140 122 150', 'line', '#3f6a3c', { sw: 2.4 }),
          rct(86, 172, 28, 18, 'solid', '#4d7a49', { rx: 3 }), pth('M106 168L112 158M110 170L118 162', 'line', '#c9ccd4', { sw: 2 }),
          cir(112, 160, 2.4, 'solid', '#e2683c'), cir(118, 162, 2.4, 'solid', '#e2683c')];
        break;
      case 'chapeau':
        L.headFront = [ell(100, 58, 64, 14, 'solid', '#efd38a'), pth('M70 58C70 30 130 30 130 58Z', 'solid', '#f3dc9c'), pth('M70 52C86 56 114 56 130 52L130 58C114 62 86 62 70 58Z', 'solid', '#6fae5c'),
          pth('M124 50C134 42 144 44 146 50C138 54 130 54 124 50Z', 'solid', '#8fd06b')];
        break;
      case 'terrarium':
        L.held = [cir(100, 170, 30, 'glow', '#d8ffb0', { cls: 'mk-breathe' }), cir(100, 172, 20, 'solid', '#e8f6f2'), ell(100, 184, 16, 5, 'flat', '#8a6a4a'),
          pth('M92 182C90 172 92 166 96 162C98 170 98 176 96 182Z', 'solid', '#6fbf5a'), pth('M104 182C104 172 108 166 112 166C112 174 110 180 106 183Z', 'solid', '#93d26b'),
          ell(100, 153, 7, 3, 'solid', '#c9d7d3'), cir(108, 166, 2.2, 'emit', '#fff3b0', { cls: 'mk-twinkle' })];
        break;
      case 'hotte':
        L.back = [pth('M52 202V118L100 84L148 118V202Z', 'solid', '#e3f4ef'), pth('M52 118L100 84L148 118M76 202V101M100 202V84M124 202V101M52 160H148', 'line', '#c7a24a', { sw: 2.2 }),
          pth('M60 200C56 176 66 160 80 156C76 172 76 186 80 200Z', 'solid', '#6cc46a'), pth('M84 200C80 170 92 146 106 140C100 160 98 180 102 200Z', 'solid', '#4f9a52'),
          pth('M110 200C112 176 126 162 140 162C132 176 128 188 128 200Z', 'solid', '#93d26b'), pth('M96 132C88 120 92 106 100 102C104 112 104 122 100 132Z', 'solid', '#6cc46a'),
          cir(92, 150, 3.4, 'solid', '#ff8fb0'), cir(126, 176, 3, 'solid', '#ffd36e'), cir(100, 96, 3, 'emit', '#fff3b0', { cls: 'mk-twinkle' })];
        L.torso = [pth('M80 140L86 204', 'line', '#8a6a3a', { sw: 5 }), pth('M120 140L114 204', 'line', '#8a6a3a', { sw: 5 })];
        break;
      case 'coccinelle':
        L.front = [grp({ transform: 'translate(172 214)' }, [grp({ cls: 'mk-hop' }, [
          ell(0, 0, 11, 9, 'solid', '#e2483c'), pth('M0 -9V9', 'line', '#2b2b30', { sw: 1.4 }), cir(9, -3, 5, 'solid', '#2b2b30'),
          cir(-5, -3, 2, 'dark', '#111'), cir(-4, 4, 1.8, 'dark', '#111'), cir(4, 3, 1.8, 'dark', '#111'), cir(10.5, -4.5, 1.2, 'shine', '#fff'),
          pth('M-6 8L-8 12M0 9V13M6 8L8 12', 'line', '#2b2b30', { sw: 1.1 })])])];
        break;
      case 'pollen':
        L.front = [[28, 118, 20], [172, 98, -30], [20, 178, 60], [182, 156, -60], [58, 38, 10], [148, 42, -20]].map(function (p, i) {
          return grp({ transform: 'translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')', cls: 'mk-twinkle', style: 'animation-delay:' + (i * 0.5) + 's' }, [pth('M0 -6C5 -3 5 3 0 6C-5 3 -5 -3 0 -6Z', 'solid', i % 2 ? '#8fd06b' : '#c7e88a')]);
        });
        break;
    }
    return L;
  }

  /* Équipement : pour chaque emplacement, l'objet du domaine au stade le plus haut (à égalité, l'ordre des domaines). */
  K.equipment = function (stages, slots) {
    stages = stages || {}; slots = slots || {};
    var eq = { tete: null, mains: null, dos: null, pieds: null, compagnon: null, aura: null }, best = {};
    Object.keys(K.SIGNATURES).forEach(function (d) {
      var st = Math.min(5, stages[d] || 0); if (!st) return;
      var sl = K.SIGNATURES[d][st - 1].slots;
      Object.keys(sl).forEach(function (s) { if (!best[s] || st > best[s]) { best[s] = st; eq[s] = sl[s]; } });
      (K.EXTRAS[d] || []).forEach(function (x) { if (st >= x.stage && (!best[x.slot] || st > best[x.slot])) { best[x.slot] = st; eq[x.slot] = x.item; } });
    });
    Object.keys(slots).forEach(function (s) { if (slots[s] !== undefined) eq[s] = slots[s]; });
    return eq;
  };
  K.slotOptions = function (stages) {
    var o = {};
    K.SLOTS.forEach(function (s) { o[s] = []; });
    function add(s, it) { if (o[s].indexOf(it) < 0) o[s].push(it); }
    Object.keys(K.SIGNATURES).forEach(function (d) {
      var st = Math.min(5, (stages && stages[d]) || 0); if (!st) return;
      var sl = K.SIGNATURES[d][st - 1].slots; Object.keys(sl).forEach(function (s) { add(s, sl[s]); });
      (K.EXTRAS[d] || []).forEach(function (x) { if (st >= x.stage) add(x.slot, x.item); });
    });
    return o;
  };

  function avatarPrims(o) {
    var a = animalParts(o.animal || 'renard');
    var eq = K.equipment(o.stages, o.slots);
    var L = { back: [], torso: [], neck: [], headFront: [], held: [], afterArms: [], feet: [], front: [] };
    ['aura', 'dos', 'tete', 'mains', 'pieds', 'compagnon'].forEach(function (s) {
      if (!eq[s]) return;
      var p = itemParts(eq[s]);
      Object.keys(L).forEach(function (k) { L[k] = L[k].concat(p[k]); });
    });
    var shadow = [ell(100, 231, 46, 6, 'shadow', '#000000')];
    return [].concat(shadow, L.back, a.back, a.feet, a.body, L.torso, a.head, L.neck, L.headFront, L.held, a.arms, L.afterArms, L.feet, L.front);
  }

  /* ---------------------------------------------------------------- salles */
  function roomPrims(domain, tier) {
    var R = rng(domain === 'musique' ? 31 + tier : 71 + tier), out = [], i, x;
    if (domain === 'musique' && tier === 1) {
      out.push(rct(0, 0, 400, 200, 'flat', '#7a4632'), rct(0, 140, 400, 60, 'flat', '#5a3226'),
        pth('M0 140L400 140', 'line', '#3d2118', { sw: 2 }), rct(0, 200, 400, 60, 'flat', '#9a6440'));
      [214, 230, 248].forEach(function (y) { out.push(pth('M0 ' + y + 'L400 ' + y, 'line', '#6a3f26', { sw: 1 })); });
      /* fenêtre sur la ville */
      out.push(rct(150, 28, 92, 84, 'solid', '#1d2a4a', { rx: 3 }), cir(222, 48, 9, 'emit', '#f4f1de'),
        pth('M152 110L152 80L164 80L164 70L178 70L178 86L190 86L190 62L204 62L204 90L216 90L216 76L228 76L228 110Z', 'flat', '#33416b'));
      [[158, 86], [168, 76], [182, 92], [194, 70], [196, 80], [208, 96], [220, 84], [160, 98], [184, 100]].forEach(function (p) {
        out.push(rct(p[0], p[1], 3, 4, 'emit', '#ffd27a'));
      });
      out.push(pth('M196 28V112M150 70H242', 'line', '#4b2a1e', { sw: 3 }));
      /* étagère à vinyles */
      out.push(rct(14, 38, 116, 136, 'solid', '#5a3524', { rx: 2 }));
      [70, 104, 138].forEach(function (y) { out.push(rct(18, y, 108, 4, 'solid', '#3d2218')); });
      var cols = ['#e07a5f', '#f2cc8f', '#81b29a', '#3d405b', '#f4f1de', '#e9c46a', '#2a9d8f', '#c46b8a'];
      [44, 78, 112, 146].forEach(function (y, row) {
        x = 22;
        while (x < 120) {
          var w = 3 + Math.floor(R() * 3), h = (row === 3 ? 22 : 24) + Math.floor(R() * 4);
          if (R() < 0.08) { x += 6; continue; }
          out.push(rct(x, y + (row === 3 ? 26 : 26) - h, w, h, 'flat', cols[Math.floor(R() * cols.length)]));
          x += w + 0.6;
        }
      });
      /* guitare et cadre aux trois notes */
      out.push(rct(268, 14, 6, 52, 'solid', '#5a3524', { rx: 1 }), rct(266, 6, 10, 12, 'solid', '#3d2218', { rx: 2 }),
        ell(271, 76, 13, 14, 'solid', '#d08c4a'), ell(271, 98, 17, 18, 'solid', '#d08c4a'), cir(271, 86, 5, 'dark', '#2b1a12'),
        pth('M269.5 18V104M272.5 18V104', 'line', '#f1e2c0', { sw: 0.6 }));
      out.push(rct(316, 36, 62, 50, 'solid', '#e9d8b4', { rx: 2 }), rct(322, 42, 50, 38, 'flat', '#f8f0dc'),
        pth('M326 50H368M326 56H368M326 62H368M326 68H368M326 74H368', 'line', '#8a7a5a', { sw: 0.7 }),
        cir(336, 68, 3.4, 'dark', '#2b1a12'), cir(348, 62, 3.4, 'dark', '#2b1a12'), cir(360, 56, 3.4, 'dark', '#2b1a12'),
        pth('M339.4 68V52M351.4 62V46M363.4 56V40', 'line', '#2b1a12', { sw: 1.2 }));
      /* lampes */
      [70, 205, 330].forEach(function (lx) {
        out.push(cir(lx, 52, 46, 'glow', '#ffcf70', { cls: 'mk-breathe' }), pth('M' + lx + ' 0V28', 'line', '#2b1a12', { sw: 1.4 }),
          pth('M' + (lx - 15) + ' 44L' + (lx - 6) + ' 28L' + (lx + 6) + ' 28L' + (lx + 15) + ' 44Z', 'solid', '#e9b949'),
          cir(lx, 46, 4.5, 'emit', '#fff1c4'));
      });
      /* enceintes */
      out.push(rct(124, 134, 24, 64, 'solid', '#2b2b30', { rx: 3 }), cir(136, 150, 6, 'solid', '#4a4a52'), cir(136, 176, 9, 'solid', '#4a4a52'), cir(136, 176, 3, 'dark', '#18181c'));
      /* comptoir et platine */
      out.push(rct(236, 150, 164, 10, 'solid', '#b0703f'), rct(244, 160, 156, 46, 'solid', '#6e3f26'),
        pth('M270 166V202M310 166V202M350 166V202', 'line', '#4f2c1a', { sw: 1.2 }),
        rct(296, 136, 64, 14, 'solid', '#2b2b30', { rx: 2 }), ell(318, 136, 19, 4.5, 'dark', '#111114'), ell(318, 136, 6, 1.6, 'emit', '#e07a5f'),
        pth('M352 134L338 129', 'line', '#c9c9cf', { sw: 1.6 }), cir(352, 134, 2.4, 'solid', '#c9c9cf'));
      out.push(rct(250, 128, 14, 22, 'solid', '#3f6b5a', { rx: 2 }), rct(268, 132, 12, 18, 'solid', '#a0453a', { rx: 2 }));
      [270, 350].forEach(function (sx) {
        out.push(pth('M' + sx + ' 200V232M' + (sx - 9) + ' 232L' + sx + ' 214L' + (sx + 9) + ' 232', 'line', '#3d2218', { sw: 2 }),
          ell(sx, 199, 15, 4.5, 'solid', '#c9773c'));
      });
      out.push(ell(112, 236, 92, 15, 'flat', '#a63d40'), ell(112, 236, 80, 11, 'line', '#e9c46a', { sw: 1 }));
      return { prims: out, spots: [[56, 244, 0.32], [118, 250, 0.34], [190, 246, 0.33], [262, 236, 0.3], [346, 238, 0.3]] };
    }
    if (domain === 'musique' && tier === 5) {
      out.push(rct(0, 0, 400, 260, 'flat', '#1b2238'));
      out.push(pth('M0 46C120 4 280 4 400 46', 'line', '#3c4a72', { sw: 7 }), pth('M0 18C120 -18 280 -18 400 18', 'line', '#33406a', { sw: 5 }));
      out.push(pth('M8 46C100 20 300 20 392 46', 'cable', '#5ee7ff', { sw: 1.2, cls: 'mk-breathe' }));
      out.push(cir(200, 84, 54, 'solid', '#2b3554'), cir(200, 84, 45, 'flat', '#070b1d'));
      for (i = 0; i < 22; i++) {
        var a = R() * Math.PI * 2, rr = Math.sqrt(R()) * 40;
        out.push(cir(f(200 + Math.cos(a) * rr), f(84 + Math.sin(a) * rr), f(0.6 + R() * 1.1), 'emit', '#fff6d6', i % 4 ? {} : { cls: 'mk-twinkle', style: 'animation-delay:' + f(R() * 3) + 's' }));
      }
      out.push(cir(218, 98, 14, 'solid', '#c98bdb'), ell(218, 98, 24, 5, 'line', '#f0c4ff', { sw: 1.6 }));
      for (i = 0; i < 12; i++) { var ang = i * Math.PI / 6; out.push(cir(f(200 + Math.cos(ang) * 50), f(84 + Math.sin(ang) * 50), 1.8, 'solid', '#8a96b8')); }
      var rack = function (x0) {
        var o2 = [rct(x0, 34, 120, 156, 'solid', '#252a3a', { rx: 3 })];
        var mc = ['#c8ccd6', '#e9c46a', '#7f8aa3', '#d1495b', '#edae49', '#00a0b0', '#b8bfd0', '#8f6fd1'];
        for (var r = 0; r < 3; r++) {
          var y = 40 + r * 50, xx = x0 + 4;
          o2.push(rct(x0 + 2, y - 3, 116, 3, 'flat', '#7b839a'));
          while (xx < x0 + 112) {
            var w = 8 + Math.floor(R() * 4) * 4; if (xx + w > x0 + 116) w = x0 + 116 - xx;
            var c = mc[Math.floor(R() * mc.length)];
            o2.push(rct(xx, y, w - 1, 44, 'solid', c, { rx: 1, sw: 0.8 }));
            o2.push(cir(xx + w / 2 - 0.5, y + 9, Math.min(4, w / 3), 'dark', '#1d2130'));
            o2.push(cir(xx + w / 2 - 0.5, y + 24, 1.8, 'dark', '#1d2130'), cir(xx + w / 2 - 0.5, y + 34, 1.8, 'dark', '#1d2130'));
            if (R() < 0.6) o2.push(cir(xx + w / 2 - 0.5, y + 41, 1.3, 'emit', ['#ff5fa2', '#5ee7ff', '#ffd84d', '#7dff9b'][Math.floor(R() * 4)], { cls: 'mk-twinkle', style: 'animation-delay:' + f(R() * 3) + 's' }));
            xx += w;
          }
        }
        return o2;
      };
      out = out.concat(rack(8), rack(272));
      var cc = ['#ff5fa2', '#5ee7ff', '#ffd84d', '#7dff9b', '#b29bff'];
      [[20, 64, 92, 114, 40], [40, 114, 110, 64, 30], [30, 164, 104, 114, 36], [70, 64, 118, 164, 26],
        [284, 64, 360, 114, 36], [300, 114, 380, 64, 28], [292, 164, 356, 64, 46], [330, 114, 388, 164, 30], [110, 90, 290, 90, 90]].forEach(function (c, j) {
        var mxp = (c[0] + c[2]) / 2, my = Math.max(c[1], c[3]) + c[4];
        out.push(pth('M' + c[0] + ' ' + c[1] + 'Q' + mxp + ' ' + my + ' ' + c[2] + ' ' + c[3], 'cable', cc[j % cc.length], { sw: 2, cls: 'mk-cable', style: 'animation-delay:' + f(j * 0.37) + 's' }));
      });
      out.push(rct(0, 232, 400, 28, 'flat', '#121829'));
      for (i = 0; i < 20; i++) out.push(pth('M' + (i * 20) + ' 232L' + (i * 20 - 10) + ' 260', 'line', '#232b44', { sw: 1 }));
      out.push(pth('M128 202L272 202L292 240L108 240Z', 'solid', '#2f3650'), rct(158, 208, 84, 18, 'emit', '#5ee7ff', { rx: 2 }),
        pth('M162 217C170 209 176 225 184 217C192 209 198 225 206 217C214 209 220 225 228 217C232 213 236 217 238 217', 'line', '#0d2a3a', { sw: 1.4 }));
      [140, 150, 250, 260].forEach(function (kx) { out.push(cir(kx, 222, 3, 'solid', '#c8ccd6')); });
      return { prims: out, spots: [[52, 252, 0.33], [126, 256, 0.34], [278, 256, 0.34], [350, 252, 0.33]] };
    }
    if (domain === 'trail' && tier === 1) {
      out.push(rct(0, 0, 400, 170, 'flat', '#a6d8ea'), cir(328, 46, 22, 'glow', '#fff1b8', { cls: 'mk-breathe' }), cir(328, 46, 14, 'emit', '#fff1b8'));
      out.push(pth('M0 114C70 88 140 108 200 98C270 86 330 108 400 92L400 170L0 170Z', 'flat', '#8cc47a'));
      [[30, 112, 22], [64, 106, 16], [250, 98, 20], [372, 96, 24], [150, 108, 14], [300, 102, 15]].forEach(function (t) {
        out.push(rct(t[0] - 2.5, t[1], 5, t[2] * 0.8, 'solid', '#7a5536'), cir(t[0], t[1] - t[2] * 0.3, t[2], 'solid', '#5fa55a'));
      });
      out.push(rct(0, 150, 400, 110, 'flat', '#a8d88a'));
      out.push(ell(200, 214, 172, 32, 'line', '#efe2bf', { sw: 15 }), ell(200, 214, 172, 32, 'line', '#d8c89e', { sw: 1, dash: '3 6' }));
      out.push(ell(200, 206, 42, 11, 'solid', '#7cc6e0'), ell(200, 204, 30, 7, 'flat', '#a9dcef'));
      out.push(pth('M200 204C198 190 196 184 192 180M200 204C200 188 200 180 200 174M200 204C202 190 204 184 208 180', 'line', '#dff4fd', { sw: 1.6, cls: 'mk-breathe' }));
      out.push(rct(44, 170, 52, 5, 'solid', '#b07a4a', { rx: 1 }), rct(44, 160, 52, 4, 'solid', '#b07a4a', { rx: 1 }),
        pth('M50 175V186M90 175V186M50 164V170M90 164V170', 'line', '#5a4030', { sw: 2 }));
      out.push(pth('M340 120V200', 'line', '#3d4a52', { sw: 3 }), cir(340, 118, 26, 'glow', '#ffe08a', { cls: 'mk-breathe' }), rct(333, 108, 14, 12, 'emit', '#ffe7a0', { rx: 3 }), pth('M330 108L340 100L350 108Z', 'solid', '#3d4a52'));
      out.push(pth('M122 112V198', 'line', '#5a4030', { sw: 2.4 }), pth('M122 114L164 122L122 132Z', 'solid', '#e76f51'),
        txt(138, 125.5, 6, '#ffffff', 'RUN CLUB', { 'font-weight': 700, 'font-family': 'Arial, sans-serif' }));
      out.push(rct(232, 168, 34, 14, 'solid', '#f4f1de', { rx: 2 }), pth('M236 182V196M262 182V196', 'line', '#5a4030', { sw: 2 }),
        rct(238, 160, 6, 9, 'solid', '#8fd3f4', { rx: 1.5 }), rct(248, 160, 6, 9, 'solid', '#f4a261', { rx: 1.5 }), rct(258, 162, 5, 7, 'solid', '#e9c46a', { rx: 1.5 }));
      [[16, 248, 14], [390, 244, 16], [300, 254, 9]].forEach(function (b) { out.push(cir(b[0], b[1], b[2], 'solid', '#6bb36a')); });
      return { prims: out, spots: [[60, 238, 0.31], [128, 246, 0.33], [214, 252, 0.34], [292, 244, 0.32], [356, 232, 0.29]] };
    }
    /* trail, palier 5 : le col de nuit */
    out.push(rct(0, 0, 400, 260, 'flat', '#1c2550'), ell(170, 60, 240, 40, 'glow', '#7f8fd6'));
    for (i = 0; i < 46; i++) {
      out.push(cir(f(R() * 400), f(R() * 130), f(0.5 + R() * 1.2), 'emit', '#fff6d6', i % 3 ? {} : { cls: 'mk-twinkle', style: 'animation-delay:' + f(R() * 4) + 's' }));
    }
    out.push(pth('M330 30C318 34 312 46 316 58C320 68 332 72 342 68C332 66 324 58 324 48C324 40 326 34 330 30Z', 'emit', '#fff1c4'));
    out.push(pth('M0 160L60 92L100 124L168 58L230 118L292 72L350 116L400 88L400 260L0 260Z', 'flat', '#2c3768'));
    out.push(pth('M168 58L154 76L162 74L168 80L176 72L184 76Z', 'solid', '#dfe6f5'), pth('M292 72L282 84L290 82L296 88L302 82Z', 'solid', '#dfe6f5'), pth('M60 92L50 104L58 102L64 108Z', 'solid', '#dfe6f5'));
    out.push(pth('M0 160L60 92L100 124L168 58L230 118L292 72L350 116L400 88', 'line', '#8fa0d8', { sw: 1.2 }));
    out.push(pth('M0 204L90 152L160 176L200 154L240 174L320 140L400 182L400 260L0 260Z', 'flat', '#283160'));
    out.push(pth('M0 204L90 152L160 176L200 154L240 174L320 140L400 182', 'line', '#a9b6e6', { sw: 1.4 }));
    out.push(pth('M14 260C70 234 120 222 156 204C178 192 190 176 200 160', 'line', '#cfd8f0', { sw: 1.6, dash: '2 6' }));
    [[60, 238], [104, 220], [142, 206], [176, 188]].forEach(function (p, j) {
      out.push(cir(p[0], p[1], 7, 'glow', '#fff3b0'), cir(p[0], p[1], 1.6, 'emit', '#fff3b0', { cls: 'mk-twinkle', style: 'animation-delay:' + (j * 0.5) + 's' }));
    });
    out.push(ell(200, 156, 12, 4, 'solid', '#8a93a8'), ell(200, 150, 9, 3.5, 'solid', '#9aa3b8'), ell(201, 145, 6.5, 3, 'solid', '#8a93a8'), ell(200, 141, 4, 2.2, 'solid', '#a8b0c4'));
    out.push(pth('M244 172V146', 'line', '#9aa3b8', { sw: 2 }), pth('M244 148L266 151L244 156Z', 'solid', '#e9c46a'), rct(240, 159, 8, 3, 'flat', '#e05a4f'), rct(240, 162, 8, 3, 'flat', '#f4f1de'));
    out.push(pth('M318 150L318 132L334 120L350 132L350 150Z', 'solid', '#3a3f5c'), rct(328, 134, 9, 8, 'emit', '#ffcf70'), cir(332, 138, 22, 'glow', '#ffcf70', { cls: 'mk-breathe' }));
    out.push(pth('M0 236C100 216 300 216 400 236L400 260L0 260Z', 'flat', '#161c3c'));
    return { prims: out, spots: [[66, 250, 0.32], [146, 248, 0.33], [254, 250, 0.33], [334, 254, 0.32]] };
  }

  /* ---------------------------------------------------------- rendu commun */
  var SKIP = { sw: 1, cls: 1, dash: 1, o: 1, h: 1 };
  function attrs(a) {
    var s = '';
    for (var k in a) {
      if (!a.hasOwnProperty(k) || SKIP[k]) continue;
      var v = a[k]; s += ' ' + k + '="' + (typeof v === 'number' ? f(v) : esc(v)) + '"';
    }
    if (a.cls) s += ' class="' + a.cls + '"';
    if (a.dash) s += ' stroke-dasharray="' + a.dash + '"';
    return s;
  }
  function geomOnly(a) {
    var g = {}; ['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'points'].forEach(function (k) { if (a[k] !== undefined) g[k] = a[k]; });
    return attrs(g);
  }
  K.util.attrs = attrs; K.util.geomOnly = geomOnly;

  /* --------------------------------------------------- peintre C · lumière */
  var NIGHT = '#050b18';
  var glowReg = {}, defsEl = null, pendingDefs = [];
  function glowId(c) {
    var id = 'mk-g-' + c.replace('#', '');
    if (!glowReg[id]) {
      glowReg[id] = 1;
      var d = '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + c + '" stop-opacity=".55"/><stop offset=".45" stop-color="' + c + '" stop-opacity=".18"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>';
      if (defsEl) defsEl.insertAdjacentHTML('beforeend', d); else pendingDefs.push(d);
    }
    return id;
  }
  K.util.glowId = glowId;

  var C = {
    id: 'C', name: 'Luminescence',
    keys: { savoir: '#6ea8ff', faire: '#55e39b', vivre: '#ffd45c', transmettre: '#ff86c2' },
    fonts: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Sora:wght@400;500;600&display=swap',
    theme: {
      '--ui-bg': '#040914', '--ui-panel': 'rgba(10,20,40,.86)', '--ui-panel-solid': '#0b1730', '--ui-line': '#253a63', '--ui-fg': '#eef4ff', '--ui-fg2': '#b4c3de',
      '--ui-fg3': '#8395b8', '--ui-accent': '#7df3ff', '--ui-accent-ink': '#03141a', '--ui-radius': '16px', '--font-display': '"Fraunces", Georgia, serif',
      '--font-ui': '"Sora", system-ui, sans-serif', '--map-bg': 'radial-gradient(120% 90% at 50% 70%, #0b2445 0%, #061529 55%, #020814 100%)',
      '--ui-shadow': '0 10px 40px -10px rgba(0,0,0,.7)', '--ui-chip': 'rgba(255,255,255,.06)', '--ui-focus': '#7df3ff'
    },
    project: function (x, y) { return [x, y]; },
    tierZ: function () { return 0; },
    css: function () {
      return '.mk-label{font-family:var(--font-ui,sans-serif);font-weight:500;fill:#eef4ff;paint-order:stroke;stroke:#04101f;stroke-width:5px;stroke-linejoin:round}' +
        '.mk-label-island{font-family:var(--font-display,serif);font-style:italic;font-weight:400;fill:#eef4ff;letter-spacing:.02em;paint-order:stroke;stroke:#04101f;stroke-width:6px}' +
        '.mk-label-fog{font-family:var(--font-display,serif);font-style:italic;fill:#c7d4f2;opacity:.82}' +
        '.mk-label-q{font-family:var(--font-ui,sans-serif);font-weight:600;fill:#e6eeff}';
    },
    defs: function () {
      return '<radialGradient id="mk-fogd" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#1c2946"/><stop offset=".5" stop-color="#18233e" stop-opacity=".97"/><stop offset=".78" stop-color="#151f37" stop-opacity=".7"/><stop offset="1" stop-color="#121a30" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="mk-fogl" cx="45%" cy="38%" r="55%"><stop offset="0" stop-color="#31426a" stop-opacity=".55"/><stop offset=".6" stop-color="#25335a" stop-opacity=".2"/><stop offset="1" stop-color="#25335a" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="mk-brume" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#a9bdf0" stop-opacity=".24"/><stop offset=".55" stop-color="#8ea6dc" stop-opacity=".1"/><stop offset="1" stop-color="#8ea6dc" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="mk-landC" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#0f2b3b"/><stop offset="1" stop-color="#081a28"/></radialGradient>' +
        '<filter id="mk-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>';
    },
    paint: function (prims, ctx) {
      ctx = ctx || {};
      var k = ctx.depth === 'avatar' ? 0.5 : 0.63, self = this;
      return prims.map(function (p) {
        var tag = p[0], a = p[1], role = p[2], c = p[3] || '#ffffff', sw = a.sw || 1.6;
        var at = attrs(a);
        switch (role) {
          case 'group': return '<g' + at + '>' + self.paint(p[4], ctx) + '</g>';
          case 'flat': return '<' + tag + at + ' fill="' + mix(c, NIGHT, k + 0.08) + '"/>';
          case 'solid': return '<' + tag + at + ' fill="' + mix(c, NIGHT, k) + '" stroke="' + mix(c, '#ffffff', 0.3) + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
          case 'line': return '<' + tag + at + ' fill="none" stroke="' + mix(c, '#ffffff', 0.22) + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".92"/>';
          case 'cable': return '<g' + (a.cls ? ' class="' + a.cls + '"' : '') + (a.style ? ' style="' + a.style + '"' : '') + '><' + tag + ' ' + geomOnly(a) + ' fill="none" stroke="' + c + '" stroke-opacity=".28" stroke-width="' + (sw * 3.6) + '" stroke-linecap="round"/><' + tag + ' ' + geomOnly(a) + ' fill="none" stroke="' + mix(c, '#ffffff', 0.35) + '" stroke-width="' + sw + '" stroke-linecap="round"/></g>';
          case 'emit': return '<g' + (a.cls ? ' class="' + a.cls + '"' : '') + (a.style ? ' style="' + a.style + '"' : '') + '><' + tag + ' ' + geomOnly(a) + ' fill="' + c + '" stroke="' + c + '" stroke-opacity=".3" stroke-width="5"/><' + tag + ' ' + geomOnly(a) + ' fill="' + mix(c, '#ffffff', 0.45) + '"/></g>';
          case 'glow': return '<' + tag + at + ' fill="url(#' + glowId(c) + ')"/>';
          case 'dark': return '<' + tag + at + ' fill="#04070f" stroke="' + (ctx.depth === 'avatar' ? '#ffffff' : '#000000') + '" stroke-opacity=".35" stroke-width="1"/>';
          case 'shine': return '<' + tag + at + ' fill="#ffffff"/>';
          case 'cheek': return '<' + tag + at + ' fill="' + c + '" fill-opacity=".38"/>';
          case 'shadow': return '<' + tag + at + ' fill="#7df3ff" fill-opacity=".10"/>';
          case 'text': return '<text' + at + ' fill="' + mix(c, '#ffffff', 0.1) + '">' + esc(p[4]) + '</text>';
        }
        return '';
      }).join('');
    },
    sea: function (o) {
      var R = rng(o.seed || 5), s = '<rect x="' + o.x + '" y="' + o.y + '" width="' + o.w + '" height="' + o.h + '" fill="none"/>';
      var dots = '', tw = '';
      for (var i = 0; i < (o.count || 170); i++) {
        var x = f(o.x + R() * o.w), y = f(o.y + R() * o.h), r = f(0.8 + R() * 1.8), op = f(0.15 + R() * 0.4);
        if (i % 9 === 0) tw += '<circle class="mk-twinkle" style="animation-delay:' + f(R() * 5) + 's" cx="' + x + '" cy="' + y + '" r="' + (r + 0.6) + '" fill="#9ff6ff"/>';
        else dots += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#7fd8ff" fill-opacity="' + op + '"/>';
      }
      var cur = '';
      for (var j = 0; j < 14; j++) {
        var cx = o.x + R() * o.w, cy = o.y + R() * o.h, w = 80 + R() * 160;
        cur += '<path d="M' + f(cx) + ' ' + f(cy) + 'q' + f(w / 4) + ' -8 ' + f(w / 2) + ' 0t' + f(w / 2) + ' 0" fill="none" stroke="#3f7fbf" stroke-opacity=".22" stroke-width="1.6" stroke-linecap="round"/>';
      }
      return '<g class="mk-sea">' + s + cur + dots + tw + '</g>';
    },
    island: function (geo, o) {
      o = o || {};
      var D = K.DOMAINS[o.domain] || K.DOMAINS.inconnu, col = D.color, out = '', n = geo.rings.length;
      var shore = smooth(geo.rings[0]);
      out += '<path d="' + smooth(scalePts(geo.rings[0], 1.07, geo.cx, geo.cy)) + '" fill="' + col + '" fill-opacity=".05"/>';
      out += '<path d="' + shore + '" fill="none" stroke="' + col + '" stroke-opacity=".10" stroke-width="44" stroke-linejoin="round"/>';
      out += '<path d="' + shore + '" fill="none" stroke="' + D.color2 + '" stroke-opacity=".16" stroke-width="14" stroke-linejoin="round"/>';
      for (var k = 0; k < n; k++) {
        var ring = geo.rings[k], fill = mix(col, '#061321', 0.9 - k * 0.045);
        out += '<path d="' + smooth(ring) + '" fill="' + fill + '"' + (k ? ' stroke="' + mix(col, '#ffffff', k / n * 0.5) + '" stroke-opacity="' + f(0.75 - k * 0.04) + '" stroke-width="1.7"' : '') + '/>';
        if (k < n - 1) {
          var nxt = geo.rings[k + 1];
          [0.33, 0.66].forEach(function (t) {
            var mid = ring.map(function (p, i) { return [p[0] + (nxt[i][0] - p[0]) * t, p[1] + (nxt[i][1] - p[1]) * t]; });
            out += '<path d="' + smooth(mid) + '" fill="none" stroke="' + col + '" stroke-opacity=".26" stroke-width=".9"/>';
          });
        } else {
          var pk = geo.peak;
          [0.4, 0.75].forEach(function (t) {
            var mid = ring.map(function (p) { return [p[0] + (pk[0] - p[0]) * t, p[1] + (pk[1] - p[1]) * t]; });
            out += '<path d="' + smooth(mid) + '" fill="none" stroke="' + col + '" stroke-opacity=".3" stroke-width=".9"/>';
          });
        }
      }
      out += '<path d="' + shore + '" fill="none" stroke="#d9f7ff" stroke-opacity=".9" stroke-width="2.2" stroke-linejoin="round"/>';
      if (n > 2) out += '<path d="M' + f(geo.peak[0] - 9) + ' ' + f(geo.peak[1] + 6) + 'L' + f(geo.peak[0]) + ' ' + f(geo.peak[1] - 9) + 'L' + f(geo.peak[0] + 9) + ' ' + f(geo.peak[1] + 6) + 'Z" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.6"/>';
      return '<g class="mk-island" data-domain="' + (o.domain || '') + '">' + out + '</g>';
    },
    ghost: function (geo, o) {
      var op = (o && o.opacity) || 0.12, out = '';
      geo.rings.forEach(function (r, k) {
        out += '<path d="' + smooth(r) + '" fill="none" stroke="#a9bdf0" stroke-opacity="' + f(op * (1 - k * 0.12)) + '" stroke-width="' + (k ? 1.2 : 1.8) + '" stroke-dasharray="' + (k ? '3 7' : 'none') + '"/>';
      });
      return '<g class="mk-ghost">' + out + '</g>';
    },
    depthPath: function (pts, o) {
      var col = (K.DOMAINS[o && o.domain] || K.DOMAINS.home).color, d = smooth(pts, false);
      return '<g class="mk-depth"><path d="' + d + '" fill="none" stroke="' + col + '" stroke-opacity=".16" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="' + mix(col, '#ffffff', 0.3) + '" stroke-opacity=".75" stroke-width="2.2" stroke-dasharray="1 9" stroke-linecap="round"/></g>';
    },
    fogPuff: function (zone, o) {
      var R = rng(o.seed || 3), out = '', n = zone === 'brume' ? 4 : 5;
      for (var i = 0; i < n; i++) {
        var a = R() * 6.28, d = o.r * 0.45 * R(), r = o.r * (0.55 + R() * 0.45);
        var x = f(o.x + Math.cos(a) * d), y = f(o.y + Math.sin(a) * d * 0.7);
        if (zone === 'brume') out += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + f(r * 1.25) + '" ry="' + f(r * 0.85) + '" fill="url(#mk-brume)"/>';
        else out += '<circle cx="' + x + '" cy="' + y + '" r="' + f(r * 1.15) + '" fill="url(#mk-fogd)"/>' + (i % 2 ? '<circle cx="' + f(x - r * 0.2) + '" cy="' + f(y - r * 0.25) + '" r="' + f(r * 0.6) + '" fill="url(#mk-fogl)"/>' : '');
      }
      return out;
    },
    fogBank: function (puffs, o) {
      var layer = (o && o.layer) || 'back', groups = ['', '', ''];
      puffs.forEach(function (p, i) {
        var g = i % 3;
        if (layer === 'back') groups[g] += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + f(p[2] * 1.25) + '" fill="url(#mk-fogd)"/>';
        else if (i % 2) groups[g] += '<ellipse cx="' + f(p[0] - p[2] * 0.1) + '" cy="' + f(p[1] - p[2] * 0.22) + '" rx="' + f(p[2] * 1.05) + '" ry="' + f(p[2] * 0.7) + '" fill="url(#mk-fogl)"/>';
      });
      return '<g class="mk-bank mk-bank-' + layer + '">' + groups.map(function (g, i) { return '<g class="mk-drift-' + (i + 1) + '">' + g + '</g>'; }).join('') + '</g>';
    },
    fogLabel: function (o) {
      return '<g class="mk-foglabel" transform="translate(' + f(o.x) + ' ' + f(o.y) + ')"><g><text class="mk-label-fog" text-anchor="middle" font-size="' + (o.size || 30) + '">' + esc(o.text) + '</text>' +
        (o.sub ? '<text class="mk-label-fog" text-anchor="middle" y="' + f((o.size || 30) * 1.05) + '" font-size="' + f((o.size || 30) * 0.55) + '" style="font-style:normal;font-family:var(--font-ui)">' + esc(o.sub) + '</text>' : '') + '</g></g>';
    },
    nodeMarker: function (o) {
      var col = (K.DOMAINS[o.domain] || K.DOMAINS.home).color, keys = o.keys || {}, self = this;
      if (o.zone === 'known') {
        var ks = K.KEYS.filter(function (kk) { return keys[kk.id]; });
        var kd = ks.map(function (kk, i) {
          var x = (i - (ks.length - 1) / 2) * 11;
          return '<g transform="translate(' + f(x) + ' 24) scale(.42)">' + keyShape(kk.id, self.keys[kk.id], true, -10) + '</g>';
        }).join('');
        return '<circle r="34" fill="url(#' + glowId(col) + ')"/><circle r="15" fill="#07172a" stroke="' + col + '" stroke-width="2.6"/><circle r="6.5" fill="' + mix(col, '#ffffff', 0.4) + '"/>' + kd +
          (o.label ? '<text class="mk-label" y="' + (ks.length ? 50 : 38) + '" text-anchor="middle" font-size="17">' + esc(o.label) + '</text>' : '');
      }
      var lu = o.lueur;
      return (lu ? '<circle class="mk-lueur" r="40" fill="url(#' + glowId('#ffd58a') + ')"/>' : '<circle r="22" fill="#a9bdf0" fill-opacity=".08"/>') +
        '<circle r="15" fill="#0b1426" fill-opacity=".7" stroke="' + (lu ? '#ffd58a' : '#c3d2f5') + '" stroke-width="1.8" stroke-dasharray="3.5 3.5"/>' +
        '<text class="mk-label-q" y="6.5" text-anchor="middle" font-size="18">?</text>' +
        (o.size ? '<text class="mk-label" y="36" text-anchor="middle" font-size="12.5" style="fill:#b9c8ea">≈ ' + o.size + '</text>' : '');
    },
    village: function (o) {
      var lvl = o.level || 1, D = K.DOMAINS[o.domain] || K.DOMAINS.home, col = D.color, pl = (o.pleasure || 4) / 5, out = '';
      var warm = '#ffcf7a', wall = '#0b1a2b', line = mix(col, '#ffffff', 0.35);
      if (o.kind === 'plaisir') {
        if (lvl === 1) {
          [[-10, 0, 9], [4, -2, 12], [14, 1, 7]].forEach(function (m, i) {
            out += '<path d="M' + m[0] + ' 0V' + (-m[2]) + '" stroke="' + line + '" stroke-width="1.4"/><ellipse cx="' + m[0] + '" cy="' + (-m[2]) + '" rx="' + (4 + i) + '" ry="' + (3 + i * 0.6) + '" fill="' + mix(col, '#ffffff', 0.3 * pl) + '" fill-opacity="' + f(0.5 + pl * 0.5) + '"/>';
          });
          return '<circle cy="-8" r="22" fill="url(#' + glowId(col) + ')"/>' + out;
        }
        var R2 = lvl === 2 ? 15 : 22, H = lvl === 2 ? 14 : 22;
        out += '<circle cy="' + (-H - R2 * 0.6) + '" r="' + (R2 * 2.2) + '" fill="url(#' + glowId(col) + ')"/>';
        out += '<path d="M-2 0L-1.5 ' + (-H) + 'L1.5 ' + (-H) + 'L2 0Z" fill="' + line + '"/>';
        out += '<circle cy="' + (-H - R2 * 0.6) + '" r="' + R2 + '" fill="' + mix(col, NIGHT, 0.55 - pl * 0.2) + '" stroke="' + line + '" stroke-width="1.6"/>';
        if (lvl === 3) out += '<circle cx="-12" cy="' + (-H - 10) + '" r="12" fill="' + mix(col, NIGHT, 0.45) + '" stroke="' + line + '" stroke-width="1.3"/><circle cx="13" cy="' + (-H - 6) + '" r="10" fill="' + mix(col, NIGHT, 0.45) + '" stroke="' + line + '" stroke-width="1.3"/>' +
          [[-20, -50], [22, -44], [4, -66], [-8, -30]].map(function (p, i) { return '<circle class="mk-twinkle" style="animation-delay:' + (i * 0.5) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="1.8" fill="#eaff9a"/>'; }).join('');
        return out;
      }
      var w = [22, 34, 30][lvl - 1], h = [16, 22, 50][lvl - 1];
      out += '<ellipse cy="1" rx="' + (w * 0.8) + '" ry="4" fill="' + col + '" fill-opacity=".18"/>';
      out += '<rect x="' + (-w / 2) + '" y="' + (-h) + '" width="' + w + '" height="' + h + '" fill="' + wall + '" stroke="' + line + '" stroke-width="1.5"/>';
      out += '<path d="M' + (-w / 2 - 4) + ' ' + (-h) + 'L0 ' + (-h - w * 0.45) + 'L' + (w / 2 + 4) + ' ' + (-h) + 'Z" fill="' + mix(col, NIGHT, 0.6) + '" stroke="' + line + '" stroke-width="1.5" stroke-linejoin="round"/>';
      out += '<rect x="-3.5" y="-9" width="7" height="9" fill="' + warm + '"/>';
      if (lvl >= 2) out += '<rect x="' + (-w / 2 + 4) + '" y="' + (-h + 5) + '" width="6" height="6" fill="' + warm + '"/><rect x="' + (w / 2 - 10) + '" y="' + (-h + 5) + '" width="6" height="6" fill="' + warm + '"/>';
      if (lvl === 3) {
        out += '<rect x="-4" y="' + (-h + 14) + '" width="8" height="7" fill="' + warm + '"/><rect x="-4" y="' + (-h + 28) + '" width="8" height="7" fill="' + warm + '"/>';
        var top = -h - w * 0.45;
        if (o.domain === 'musique') out += '<path d="M0 ' + top + 'V' + (top - 14) + '" stroke="' + line + '" stroke-width="1.5"/>' + [8, 14].map(function (r, i) { return '<path class="mk-breathe" style="animation-delay:' + (i * 0.6) + 's" d="M' + (-r) + ' ' + (top - 12 - r * 0.3) + 'Q0 ' + (top - 14 - r) + ' ' + r + ' ' + (top - 12 - r * 0.3) + '" fill="none" stroke="' + D.color2 + '" stroke-width="1.4"/>'; }).join('');
        else out += '<path d="M0 ' + top + 'V' + (top - 16) + '" stroke="' + line + '" stroke-width="1.5"/><path d="M0 ' + (top - 16) + 'L14 ' + (top - 12) + 'L0 ' + (top - 8) + 'Z" fill="' + D.color2 + '"/>';
      }
      return '<g>' + out + '</g>';
    },
    monument: function (o) {
      var D = K.DOMAINS[o.domain] || K.DOMAINS.home, col = D.color, line = mix(col, '#ffffff', 0.4), out = '';
      if (o.domain === 'musique') {
        out += '<circle cy="-70" r="60" fill="url(#' + glowId(D.color2) + ')"/>';
        out += '<path d="M-14 0L-8 -62L8 -62L14 0Z" fill="#0b1a2b" stroke="' + line + '" stroke-width="1.6"/>';
        out += '<path d="M-11 -20H11M-9.5 -40H9.5" stroke="' + line + '" stroke-opacity=".6"/>';
        out += '<rect x="-10" y="-76" width="20" height="14" fill="' + mix(D.color2, '#ffffff', 0.5) + '"/><path d="M-13 -76L0 -88L13 -76Z" fill="#0b1a2b" stroke="' + line + '" stroke-width="1.6"/>';
        out += [18, 30, 44].map(function (r, i) { return '<path class="mk-breathe" style="animation-delay:' + (i * 0.5) + 's" d="M' + (r * 0.5) + ' ' + (-69 - r * 0.8) + 'Q' + (r * 1.1) + ' -69 ' + (r * 0.5) + ' ' + (-69 + r * 0.8) + 'M' + (-r * 0.5) + ' ' + (-69 - r * 0.8) + 'Q' + (-r * 1.1) + ' -69 ' + (-r * 0.5) + ' ' + (-69 + r * 0.8) + '" fill="none" stroke="' + D.color2 + '" stroke-width="1.6"/>'; }).join('');
      } else {
        out += '<circle cy="-34" r="46" fill="url(#' + glowId(col) + ')"/>';
        [[0, -6, 22, 8], [-2, -19, 18, 7], [2, -31, 15, 6.5], [-1, -42, 11, 5.5], [1, -51, 7, 4.5]].forEach(function (s) {
          out += '<ellipse cx="' + s[0] + '" cy="' + s[1] + '" rx="' + s[2] + '" ry="' + s[3] + '" fill="#0d2230" stroke="' + line + '" stroke-width="1.5"/>';
        });
        out += '<path d="M1 -55V-78" stroke="' + line + '" stroke-width="1.5"/><path d="M1 -78L18 -73L1 -68Z" fill="' + D.color2 + '"/>';
      }
      return '<g class="mk-monument">' + out + (o.label ? '<text class="mk-label" y="20" text-anchor="middle" font-size="13">' + esc(o.label) + '</text>' : '') + '</g>';
    },
    roomBuilding: function (o) {
      var D = K.DOMAINS[o.domain] || K.DOMAINS.home, col = D.color, line = mix(col, '#ffffff', 0.35);
      var lit = o.open !== false;
      return '<g class="mk-roomb">' + (lit ? '<circle cy="-20" r="40" fill="url(#' + glowId(col) + ')"/>' : '') +
        '<path d="M-24 0V-26L0 -44L24 -26V0Z" fill="#0a1828" stroke="' + line + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M-7 0V-14C-7 -19 7 -19 7 -14V0Z" fill="' + (lit ? '#ffcf7a' : '#1b2a40') + '"/>' +
        '<rect x="-14" y="-32" width="28" height="11" rx="2" fill="' + (lit ? col : '#1b2a40') + '" fill-opacity=".9"/>' +
        '<text x="0" y="-23.6" text-anchor="middle" font-size="8.5" font-weight="600" style="font-family:var(--font-ui)" fill="#05101e">P' + o.tier + '</text></g>';
    },
    label: function (text, o) {
      return '<text class="' + (o.cls || 'mk-label') + '" x="' + f(o.x) + '" y="' + f(o.y) + '" text-anchor="middle" font-size="' + (o.size || 18) + '">' + esc(text) + '</text>';
    }
  };

  /* --------------------------------------------------- clés et confiance */
  function keyShape(id, col, got, off) {
    off = off || 0;
    var t = 'translate(' + (off + 10) + ' ' + (off + 10) + ')', fill = got ? col : 'none', sw = got ? 1.4 : 2;
    var stroke = got ? mix(col, '#000000', 0.35) : col, dash = got ? '' : ' stroke-dasharray="2.6 2"';
    var g = '';
    switch (id) {
      case 'savoir': g = '<path d="M0 -8.5L8.5 0L0 8.5L-8.5 0Z"'; break;
      case 'faire': g = '<rect x="-7" y="-7" width="14" height="14" rx="2"'; break;
      case 'vivre': g = '<circle r="8"'; break;
      default: g = '<path d="M0 7.5C-5.5 3.4 -8 0.6 -8 -2.6C-8 -5.4 -6 -7.2 -3.8 -7.2C-2.1 -7.2 -0.8 -6.2 0 -4.8C0.8 -6.2 2.1 -7.2 3.8 -7.2C6 -7.2 8 -5.4 8 -2.6C8 0.6 5.5 3.4 0 7.5Z"';
    }
    return '<g transform="' + t + '">' + g + ' fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"' + dash + '/></g>';
  }
  function trustShape(state) {
    if (state === 'declare') return '<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="2.2 2.2"/>';
    if (state === 'etaye') return '<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 3A7 7 0 0 0 10 17Z" fill="currentColor"/>';
    return '<path d="M10 1.5L12.3 3.6L15.4 3.2L16 6.3L18.7 7.9L17.3 10.7L18.7 13.5L16 15.1L15.4 18.2L12.3 17.8L10 19.9L7.7 17.8L4.6 18.2L4 15.1L1.3 13.5L2.7 10.7L1.3 7.9L4 6.3L4.6 3.2L7.7 3.6Z" fill="currentColor"/><path d="M6.4 10.6L9 13.1L13.8 7.9" fill="none" stroke="var(--mk-trust-ink,#04101f)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  K.keyIcon = function (id, o) {
    var col = (Painter.keys || C.keys)[id];
    return '<svg class="mk-ico" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">' + keyShape(id, col, !!(o && o.got)) + '</svg>';
  };
  K.trustIcon = function (state) {
    return '<svg class="mk-ico" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">' + trustShape(state) + '</svg>';
  };
  K.keyChip = function (id, o) {
    o = o || {};
    var k = K.KEYS.filter(function (x) { return x.id === id; })[0], tr = o.trust ? K.TRUST.filter(function (x) { return x.id === o.trust; })[0] : null;
    return '<span class="mk-chip mk-chip-key' + (o.got ? ' is-got' : '') + '" data-key="' + id + '">' + K.keyIcon(id, { got: o.got }) +
      '<span class="mk-chip-l">' + k.label + '</span>' + (o.count > 1 ? '<span class="mk-chip-n">× ' + o.count + '</span>' : '') +
      (tr ? '<span class="mk-trust" data-trust="' + tr.id + '">' + K.trustIcon(tr.id) + tr.label + '</span>' : (o.got ? '' : '<span class="mk-chip-s">à gagner</span>')) + '</span>';
  };
  K.trustChip = function (state) {
    var tr = K.TRUST.filter(function (x) { return x.id === state; })[0];
    return '<span class="mk-trust mk-trust-solo" data-trust="' + state + '">' + K.trustIcon(state) + tr.label + '</span>';
  };

  /* ------------------------------------------------------------- API haut */
  var Painter = C;
  K.painters = { C: C };
  K.use = function (p) { Painter = p; K.painters[p.id] = p; return K; };
  K.painter = function () { return Painter; };
  K.project = function (x, y, z) { return Painter.project(x, y, z || 0); };
  K.tierZ = function (t) { return Painter.tierZ(t); };

  K.css = function () {
    var kc = Painter.keys;
    return ':root{--mk-savoir:' + kc.savoir + ';--mk-faire:' + kc.faire + ';--mk-vivre:' + kc.vivre + ';--mk-transmettre:' + kc.transmettre + '}' +
      '@keyframes mk-twinkle{0%,100%{opacity:.25}50%{opacity:1}}' +
      '@keyframes mk-breathe{0%,100%{opacity:.6}50%{opacity:1}}' +
      '@keyframes mk-drift{0%{transform:translate(-14px,3px)}100%{transform:translate(14px,-3px)}}' +
      '@keyframes mk-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}' +
      '@keyframes mk-hop{0%,70%,100%{transform:translateY(0)}80%{transform:translateY(-7px)}90%{transform:translateY(0)}}' +
      '@keyframes mk-step{0%,10%{opacity:1}12%,100%{opacity:.22}}' +
      '@keyframes mk-pulse{0%{transform:scale(.55);opacity:0}25%{opacity:.85}100%{transform:scale(1.25);opacity:0}}' +
      '@keyframes mk-cable{0%,100%{opacity:.7}50%{opacity:1}}' +
      '@keyframes mk-grow{0%{transform:scale(0);opacity:0}55%{transform:scale(1.18);opacity:1}75%{transform:scale(.94)}100%{transform:scale(1);opacity:1}}' +
      '@keyframes mk-burst{0%{transform:scale(.3);opacity:.95}100%{transform:scale(3.2);opacity:0}}' +
      '@keyframes mk-idle{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-1.5px) scaleY(1.012)}}' +
      '@keyframes mk-lueur{0%,100%{opacity:.45;transform:scale(.9)}50%{opacity:1;transform:scale(1.08)}}' +
      '.mk-twinkle{animation:mk-twinkle 3.2s ease-in-out infinite}.mk-breathe{animation:mk-breathe 4s ease-in-out infinite}' +
      '.mk-drift-1{animation:mk-drift 23s ease-in-out infinite alternate}.mk-drift-2{animation:mk-drift 31s ease-in-out -9s infinite alternate-reverse}.mk-drift-3{animation:mk-drift 41s ease-in-out -17s infinite alternate}' +
      '.mk-bob,.mk-hop,.mk-pulse,.mk-grow,.mk-burst,.mk-idle,.mk-lueur{transform-box:fill-box;transform-origin:center}' +
      '.mk-ms{transform:scale(var(--ms,1))}.isl-l{transform:scale(var(--ms2,1))}' +
      '.mk-bob{animation:mk-bob 1.1s ease-in-out infinite}.mk-hop{animation:mk-hop 2.6s ease-in-out infinite;transform-origin:center bottom}' +
      '.mk-step{animation:mk-step 2s steps(1) infinite}.mk-pulse{animation:mk-pulse 2.7s ease-out infinite}.mk-cable{animation:mk-cable 2.4s ease-in-out infinite}' +
      '.mk-lueur{animation:mk-lueur 3.6s ease-in-out infinite}.mk-idle{animation:mk-idle 3.4s ease-in-out infinite;transform-origin:center bottom}' +
      '.mk-grow{animation:mk-grow 1.1s cubic-bezier(.2,.8,.3,1.2) both;transform-origin:center bottom}.mk-burst{animation:mk-burst 1.3s ease-out both}' +
      '.mk-cell .mk-c-brume,.mk-cell .mk-c-fog,.mk-cell .mk-c-known,.mk-cell .mk-c-q{transition:opacity 1.5s ease,transform 1.9s cubic-bezier(.2,.7,.2,1);transform-box:fill-box;transform-origin:center}' +
      '.mk-cell[data-zone=known] .mk-c-brume{opacity:0;transform:translate(46px,-34px) scale(1.35)}' +
      '.mk-cell[data-zone=known] .mk-c-fog,.mk-cell[data-zone=conscious] .mk-c-fog{opacity:0;transform:translate(0,-26px) scale(1.4)}' +
      '.mk-cell[data-zone=unknown] .mk-c-known,.mk-cell[data-zone=unknown] .mk-c-q,.mk-cell[data-zone=conscious] .mk-c-known,.mk-cell[data-zone=known] .mk-c-q{opacity:0;transform:scale(.4)}' +
      '.mk-cell[data-zone=unknown] .mk-c-brume{opacity:0}' +
      '.mk-cell[data-zone=known] .mk-c-brume,.mk-cell:not([data-zone=unknown]) .mk-c-fog,.mk-cell:not([data-zone=known]) .mk-c-known,.mk-cell:not([data-zone=conscious]) .mk-c-q{pointer-events:none}' +
      '.mk-focus{stroke:var(--ui-focus,#7df3ff);stroke-width:3;opacity:0}.mk-cell:focus{outline:none}.mk-cell:focus-visible .mk-focus{opacity:1}' +
      '.mk-chip{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:4px 10px 4px 7px;border-radius:999px;border:1px solid var(--ui-line,#253a63);background:var(--ui-chip,rgba(255,255,255,.05));color:var(--ui-fg,#eef4ff);font:500 13px/1.2 var(--font-ui,sans-serif)}' +
      '.mk-chip .mk-ico{flex:none}.mk-chip-n{color:var(--ui-fg2)}.mk-chip-s{color:var(--ui-fg3,#8395b8);font-weight:400;font-size:12px}' +
      '.mk-chip:not(.is-got){opacity:.88}.mk-chip:not(.is-got) .mk-chip-l{color:var(--ui-fg2)}' +
      '.mk-trust{display:inline-flex;align-items:center;gap:4px;margin-left:2px;padding:2px 8px 2px 4px;border-radius:999px;background:var(--ui-chip,rgba(255,255,255,.06));color:var(--ui-fg,#eef4ff);font:500 12px/1.2 var(--font-ui,sans-serif)}' +
      '.mk-trust[data-trust=certifie]{color:var(--ui-accent,#7df3ff)}.mk-trust .mk-ico{flex:none}.mk-trust-solo{border:1px solid var(--ui-line)}' +
      '@media (prefers-reduced-motion:reduce){[class*="mk-"]{animation:none!important}.mk-cell *{transition-duration:.01s!important}}' +
      (Painter.css ? Painter.css() : '');
  };
  K.defs = function () { return Painter.defs() + pendingDefs.join(''); };
  K.mount = function () {
    if (typeof document === 'undefined') return;
    var st = document.getElementById('mk-style');
    if (!st) { st = document.createElement('style'); st.id = 'mk-style'; document.head.appendChild(st); }
    st.textContent = K.css();
    var holder = document.getElementById('mk-defs');
    if (!holder) {
      holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      holder.id = 'mk-defs'; holder.setAttribute('aria-hidden', 'true'); holder.setAttribute('focusable', 'false');
      holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      document.body.insertBefore(holder, document.body.firstChild);
    }
    holder.innerHTML = '<defs>' + K.defs() + '</defs>';
    defsEl = holder.firstChild; pendingDefs = [];
  };

  K.sea = function (o) { return Painter.sea(o); };
  K.island = function (geo, o) { return Painter.island(geo, o || {}); };
  K.ghost = function (geo, o) { return Painter.ghost(geo, o || {}); };
  K.depthPath = function (pts, o) { return Painter.depthPath(pts, o || {}); };
  K.fog = function (zone, o) { return Painter.fogPuff(zone, o); };
  K.fogBank = function (puffs, o) { return Painter.fogBank(puffs, o || {}); };
  K.fogLabel = function (o) { return Painter.fogLabel(o); };
  K.node = function (o) { return '<g class="mk-node">' + Painter.nodeMarker(o) + '</g>'; };
  K.label = function (t, o) { return Painter.label(t, o || {}); };
  K.cell = function (o) {
    var r = o.fogR || 70, seed = o.seed || 1, part = o.part || 'all';
    var fogKnown = Object.assign({}, o, { zone: 'known' }), fogQ = Object.assign({}, o, { zone: 'conscious' });
    var fogs = '<g class="mk-c-brume">' + Painter.fogPuff('brume', { x: 0, y: -6, r: r * 0.85, seed: seed }) + '</g>' +
      '<g class="mk-c-fog">' + Painter.fogPuff('brouillard', { x: 0, y: -10, r: r, seed: seed + 11 }) + '</g>';
    var marks = '<g class="mk-ms"><circle class="mk-focus" r="30" fill="none"/></g>' + '<g class="mk-c-known"><g class="mk-ms">' + Painter.nodeMarker(fogKnown) + '</g></g>' +
      '<g class="mk-c-q"><g class="mk-ms">' + Painter.nodeMarker(fogQ) + '</g></g>';
    var body = part === 'fog' ? fogs : part === 'marker' ? marks : fogs + marks;
    return '<g class="mk-cell mk-cell-' + part + '" data-id="' + esc(o.id) + '" data-zone="' + (o.zone || 'unknown') + '" transform="translate(' + f(o.x) + ' ' + f(o.y) + ')">' + body + '</g>';
  };
  K.village = function (o) { return '<g class="mk-village" data-kind="' + o.kind + '" data-level="' + (o.level || 1) + '">' + Painter.village(o) + '</g>'; };
  K.monument = function (o) { return Painter.monument(o || {}); };
  K.roomBuilding = function (o) { return Painter.roomBuilding(o || {}); };

  K.avatar = function (o) {
    o = o || {};
    var inner = Painter.paint(avatarPrims(o), { depth: 'avatar' });
    var g = '<g class="mk-avatar' + (o.idle === false ? '' : ' mk-idle') + '" data-animal="' + (o.animal || 'renard') + '">' + inner + '</g>';
    if (o.bare) return g;
    return '<svg class="mk-avatar-svg" viewBox="0 0 200 240" role="img" aria-label="' + esc(o.title || ('Avatar ' + (K.ANIMALS[o.animal] || K.ANIMALS.renard).name)) + '">' + g + '</svg>';
  };
  K.animalIcon = function (animal) {
    var a = animalParts(animal);
    var inner = Painter.paint([].concat(a.back.filter(function () { return animal === 'bouquetin'; }), a.head), { depth: 'avatar' });
    return '<svg class="mk-animal-ico" viewBox="22 2 156 148" role="img" aria-label="' + esc(a.A.name) + '">' + inner + '</svg>';
  };
  K.itemIcon = function (id) {
    var p = itemParts(id), prims = [].concat(p.back, p.torso, p.neck, p.headFront, p.held, p.afterArms, p.feet, p.front);
    var vb = { ecouteurs: '40 92 120 104', casque: '48 112 104 60', synthe: '50 132 100 64', rythmes: '48 134 104 66', eurorack: '20 96 160 132', running: '60 196 80 40',
      crantees: '60 196 80 42', flasque: '24 140 64 58', gilet: '60 134 80 72', frontale: '46 40 108 50', batons: '30 156 140 84', cape: '22 128 156 110',
      enceinte: '150 182 40 48', mesange: '148 190 44 40', ondes: '16 120 168 124', lucioles: '10 30 180 210',
      bouture: '80 140 40 56', arrosoir: '22 136 62 66', tablier: '70 136 60 72', chapeau: '34 30 132 46', terrarium: '70 140 60 52', hotte: '46 78 108 128', coccinelle: '156 200 32 30', pollen: '10 26 182 166' }[id] || '0 0 200 240';
    return '<svg class="mk-item-ico" viewBox="' + vb + '" aria-hidden="true">' + Painter.paint(prims, { depth: 'avatar' }) + '</svg>';
  };
  // Scènes de salles supplémentaires : K.ROOM_SCENES['domaine-palier'] = function (prim, rng) → { prims, spots } (voir rooms.js)
  K.ROOM_SCENES = {};
  K.room = function (o) {
    var sc = K.ROOM_SCENES[o.domain + '-' + o.tier], r = sc ? sc(K.prim, rng(o.tier * 97 + o.domain.length * 13)) : roomPrims(o.domain, o.tier), res = o.residents || [];
    var body = Painter.paint(r.prims, { depth: 'room', domain: o.domain, tier: o.tier });
    var people = res.slice(0, r.spots.length).map(function (p, i) {
      var s = r.spots[i];
      return '<g class="mk-resident" data-resident="' + esc(p.id || i) + '" tabindex="0" role="button" aria-label="' + esc(p.name + ', ' + (K.ANIMALS[p.animal] || {}).name) + '" transform="translate(' + f(s[0] - 100 * s[2]) + ' ' + f(s[1] - 232 * s[2]) + ') scale(' + s[2] + ')">' +
        '<rect x="20" y="10" width="160" height="230" fill="transparent"/>' + K.avatar({ animal: p.animal, stages: p.stages, slots: p.slots, bare: true }) + '</g>';
    }).join('');
    var svg = '<svg class="mk-room" viewBox="0 0 400 260" role="img" aria-label="' + esc(o.name || ((K.ROOMS[o.domain] || {})[o.tier] || {}).name || 'Salle') + '">' +
      (Painter.roomFrame ? Painter.roomFrame(body + people, o) : body + people) + '</svg>';
    return { svg: svg, spots: r.spots };
  };

  global.MondeKit = K;
})(typeof window !== 'undefined' ? window : globalThis);
