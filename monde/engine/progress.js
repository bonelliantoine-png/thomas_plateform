/* Monde des possibles · moteur · progress.js
 * Progression de l'interface (v2) : quelles fonctions sont ouvertes, quel jalon est atteint, quelle petite chose
 * faire ensuite. Tout est dérivé de l'état du joueur (pur, déterministe, testable sous Node). Seul ce qui a déjà
 * été présenté est mémorisé, dans state.profile.guide = { seen: { id: ts }, tutorial: 'done' | 'skipped' | null }.
 *
 *   Monde.progress.compute(world, state) → {
 *     stats,                      // compteurs utiles (connus, clés par type, niveaux, îles abordées…)
 *     features: { id: bool },     // fonctions ouvertes (voir FEATURES)
 *     tabs: ['map', …],           // onglets de la barre (Moi est toujours dans l'en-tête)
 *     islands: [domaine],         // îles abordées (les autres restent « sans nom »)
 *     milestones: [{ id, title, done }], chapter: { n, of, id, title },
 *     next: { id, text, act: { kind, … } } | null,   // conseil du compagnon
 *     fresh: [id]                 // fonctions ouvertes pas encore présentées (dans l'ordre de FEATURES)
 *   }
 *   Monde.progress.seen(state, id) → bool
 *   Monde.progress.markPatch(state, ids) → patch pour { type: 'profile', patch } (marque comme présenté)
 */
(function (root) {
  'use strict';
  var M = root.Monde = root.Monde || {};

  // Fonctions de l'interface, dans l'ordre où elles s'ouvrent en général. `intro` : la phrase de présentation.
  var FEATURES = [
    { id: 'map', title: 'La carte', intro: 'Ton monde : ce que tu connais est clair, ce que tu devines est dans la brume, le reste dort sous le brouillard.' },
    { id: 'search', title: 'La loupe', intro: 'Cherche un mot : un territoire s’éclaire, une silhouette répond, ou le brouillard dit seulement qu’il cache quelque chose.' },
    { id: 'gauge', title: 'La mesure de ton ignorance', intro: 'Touche la phrase en haut de la carte : elle compte ce que tu connais, ce que tu devines et ce qui reste dans le brouillard.' },
    { id: 'village', title: 'Ton village', intro: 'Chaque expérience vécue pose un élément sur ton île natale : le plaisir le fait pousser, l’utilité le construit.' },
    { id: 'faire', title: 'La clé Faire', intro: 'Produis quelque chose de réel, une trace, un son, une série de photos : l’app l’analyse et te donne la clé verte.' },
    { id: 'rooms', title: 'Les salles', intro: 'Chaque niveau ouvre une salle sur l’île du domaine, où passent celles et ceux qui en sont au même point.' },
    { id: 'reco', title: 'Pour toi', intro: 'Des territoires et des quêtes réelles choisis pour toi : la plupart dans ta lignée, certains à côté, quelques surprises.' },
    { id: 'glimmers', title: 'Les lueurs', intro: 'Une lueur dorée perce parfois le brouillard : un territoire lointain qui mérite ta curiosité.' },
    { id: 'bridges', title: 'Les ponts', intro: 'Des ponts relient des territoires de deux îles : ce que tu sais ici t’ouvre une porte là-bas.' },
    { id: 'proofs', title: 'Les preuves', intro: 'Sans preuve, un domaine plafonne au niveau 2 : étaye une expérience (photo, billet, dossard) ou fais-la certifier.' },
    { id: 'transmit', title: 'Transmettre', intro: 'Tu peux aider quelqu’un du niveau juste en dessous : c’est la clé rose, et c’est ainsi que le savoir circule.' },
    { id: 'journal', title: 'Ton journal', intro: 'Ce que tu as vécu, appris et ce que tu veux essayer, au même endroit, dans Moi.' }
  ];
  var MILESTONES = [
    { id: 'arrive', title: 'Arriver' },
    { id: 'island', title: 'Aborder une île' },
    { id: 'savoir', title: 'Réussir un premier défi' },
    { id: 'vivre', title: 'Vivre une expérience réelle' },
    { id: 'level1', title: 'Atteindre le niveau 1' },
    { id: 'faire', title: 'Produire quelque chose' },
    { id: 'level2', title: 'Atteindre le niveau 2' },
    { id: 'proof', title: 'Étayer ou certifier une expérience' },
    { id: 'level3', title: 'Atteindre le niveau 3' },
    { id: 'transmit', title: 'Transmettre' }
  ];

  function guideOf(state) { var p = state.profile || {}; return p.guide || {}; }
  function seen(state, id) { var g = guideOf(state); return !!(g.seen && g.seen[id]); }
  function markPatch(state, ids, at) {
    var g = guideOf(state), s = Object.assign({}, g.seen || {});
    (Array.isArray(ids) ? ids : [ids]).forEach(function (id) { if (!s[id]) s[id] = at || (M.core && M.core.now ? M.core.now() : Date.now()); });
    return { guide: Object.assign({}, g, { seen: s }) };
  }

  function stats(world, state) {
    var C = M.core, ds = C.domainIds(world), keys = (state.keys || []).filter(C.counts);
    var by = { savoir: 0, faire: 0, vivre: 0, transmettre: 0 }, trust = { etaye: 0, certifie: 0 }, perDom = {}, known = {};
    ds.forEach(function (d) { perDom[d] = 0; });
    keys.forEach(function (k) {
      by[k.type] = (by[k.type] || 0) + 1; known[k.node] = 1;
      if (perDom[k.domain] !== undefined) perDom[k.domain]++;
      if (k.type === 'vivre' && (k.trust === 'etaye' || k.trust === 'certifie')) trust[k.trust]++;
    });
    var levels = M.levels.levels(world, state), max = 0, main = null;
    ds.forEach(function (d) {
      var l = levels[d] || 0;
      if (main === null || l > (levels[main] || 0) || (l === (levels[main] || 0) && perDom[d] > perDom[main])) main = d;
      if (l > max) max = l;
    });
    var p = state.profile || {}, isl = {};
    (p.domains || []).forEach(function (d) { if (world.domains[d]) isl[d] = 1; });
    (p.islands || []).forEach(function (d) { if (world.domains[d]) isl[d] = 1; });
    Object.keys(perDom).forEach(function (d) { if (perDom[d]) isl[d] = 1; });
    Object.keys(state.explored || {}).forEach(function (id) { var n = world.nodes[id]; if (n) isl[n.domain] = 1; });
    if (!perDom[main] && !(levels[main] || 0)) { var firstIsl = ds.filter(function (d) { return isl[d]; })[0]; if (firstIsl) main = firstIsl; }
    return {
      known: Object.keys(known).length, keys: by, vivreProof: trust.etaye + trust.certifie, certified: trust.certifie,
      levels: levels, maxLevel: max, main: main, islands: ds.filter(function (d) { return isl[d]; }),
      explored: Object.keys(state.explored || {}).length, onboarded: !!p.onboarded,
      sheets: seen(state, 'act:sheet') ? 1 : 0
    };
  }

  function features(st, state) {
    var all = seen(state, 'all');   // profil de démonstration ou « tout montrer »
    var f = {
      map: true,
      search: all || st.keys.savoir >= 1,
      gauge: all || st.keys.savoir >= 1,
      village: all || st.keys.vivre + st.keys.faire >= 1,
      faire: all || st.maxLevel >= 1 || st.keys.faire >= 1,
      rooms: all || st.maxLevel >= 1,
      reco: all || (st.known >= 3 && st.keys.savoir >= 1),
      glimmers: all || st.known >= 2,
      bridges: all || st.known >= 4,
      proofs: all || st.maxLevel >= 2 || st.vivreProof >= 1,
      transmit: all || st.maxLevel >= 2 || st.keys.transmettre >= 1,
      journal: all || st.keys.vivre >= 2 || (st.keys.vivre >= 1 && st.keys.savoir >= 1)
    };
    return f;
  }

  function milestones(st) {
    var done = {
      arrive: st.onboarded, island: st.islands.length > 0, savoir: st.keys.savoir > 0, vivre: st.keys.vivre > 0,
      level1: st.maxLevel >= 1, faire: st.keys.faire > 0, level2: st.maxLevel >= 2, proof: st.vivreProof > 0,
      level3: st.maxLevel >= 3, transmit: st.keys.transmettre > 0
    };
    return MILESTONES.map(function (m) { return { id: m.id, title: m.title, done: !!done[m.id] }; });
  }

  // Premier « ? » conseillé : racine ou nœud de palier bas, dans la brume, sur l'île donnée (le plus petit palier d'abord)
  function firstConscious(world, state, d, z) {
    var best = null;
    world.domains[d].nodes.forEach(function (id) {
      var n = world.nodes[id]; if (z.zone[id] !== 'conscious') return;
      var sc = n.tier * 10 + (n.depth || 1) + (z.glimmer[id] ? 5 : 0);
      if (!best || sc < best.sc) best = { id: id, sc: sc };
    });
    return best && best.id;
  }
  function withChallenge(world, state, d, z, prefer) {
    var C = M.core, ok = function (id) {
      var n = world.nodes[id]; return n && n.domain === d && z.zone[id] !== 'unconscious' && n.deepen && n.deepen.challenge &&
        !C.keysOf(state, { node: id, type: 'savoir' }).some(C.counts);
    };
    if (prefer && ok(prefer)) return prefer;
    var ids = world.domains[d].nodes.filter(ok).sort(function (a, b) { return world.nodes[a].tier - world.nodes[b].tier || (z.zone[a] === 'known' ? -1 : 0); });
    return ids[0] || null;
  }
  function lastExplored(state) {
    var e = state.explored || {}, best = null, t = -1;
    Object.keys(e).forEach(function (id) { var x = Math.max(e[id].discover || 0, e[id].deepen || 0); if (x > t) { t = x; best = id; } });
    return best;
  }
  function islOf(world, d) { var t = world.domains[d].island || d; return t.charAt(0).toLowerCase() + t.slice(1); }
  function name(world, z, id) { var n = world.nodes[id]; return z.zone[id] === 'known' ? '« ' + n.name + ' »' : 'un « ? » de ' + islOf(world, n.domain); }

  // Le conseil du compagnon : une seule petite chose, la plus utile maintenant
  function next(world, state, st, f) {
    var z = M.knowledge.zones(world, state), d = st.main;
    if (!st.islands.length) return { id: 'island', text: 'Le brouillard cache plusieurs îles. Touche-en une pour l’aborder.', act: { kind: 'islands' } };
    if (!st.islands.length || !d) return null;
    if (st.keys.savoir === 0 && st.known === 0) {
      var q = lastExplored(state) || firstConscious(world, state, d, z);
      if (q && !seen(state, 'act:sheet')) return { id: 'first-sheet', text: 'Touche le « ? » qui t’attend sur le rivage de ' + islOf(world, d) + ' : tu verras ce qu’il cache.', act: { kind: 'node', node: q, pulse: true } };
    }
    if (st.keys.savoir === 0) {
      var c = withChallenge(world, state, d, z, lastExplored(state));
      if (c) return { id: 'first-savoir', text: 'Relève ton premier défi sur ' + name(world, z, c) + ' : réussis-le et le territoire s’éclaire.', act: { kind: 'node', node: c, open: 'challenge' } };
    }
    if (st.keys.vivre === 0) return { id: 'first-vivre', text: 'As-tu déjà vécu quelque chose de réel en ' + world.domains[d].name.toLowerCase() + ' ? Déclare-le sur un territoire, ton village le montrera.', act: { kind: 'node', node: withChallenge(world, state, d, z) || firstConscious(world, state, d, z) || world.domains[d].nodes[0], open: 'vivre' } };
    if (f.rooms && !seen(state, 'act:room')) return { id: 'room', text: 'Une salle vient de s’ouvrir sur ' + islOf(world, d) + '. Entre voir qui y passe.', act: { kind: 'screen', screen: 'rooms', domain: d } };
    if (f.faire && st.keys.faire === 0) {
      var mk = world.domains[d].nodes.filter(function (id) { return z.zone[id] === 'known' && world.nodes[id].make; })[0] || world.domains[d].nodes.filter(function (id) { return z.zone[id] !== 'unconscious' && world.nodes[id].make; })[0];
      if (mk) return { id: 'first-faire', text: 'Produis quelque chose sur ' + name(world, z, mk) + ' : ' + (world.nodes[mk].make.label || 'une production').toLowerCase() + '.', act: { kind: 'node', node: mk, open: 'faire' } };
    }
    if (f.proofs && st.vivreProof === 0) {
      var vk = M.core.keysOf(state, { type: 'vivre' }).filter(M.core.counts)[0];
      if (vk) return { id: 'first-proof', text: 'Ajoute une preuve à « ' + (vk.title || world.nodes[vk.node].name) + ' » : une photo, un billet ou un dossard suffit.', act: { kind: 'upgrade', key: vk.id, node: vk.node } };
    }
    var ms = M.levels.missing(world, state, d);
    if (ms && !ms.complete && ms.items.length) {
      var it = ms.items.filter(function (x) { return (x.nodes && x.nodes.length) || (x.upgrade && x.upgrade.length); })[0] || ms.items[0];
      if (it.type === 'known' || (ms.items[0].type === 'known')) {
        var kc = withChallenge(world, state, d, z);
        var miss = ms.items.filter(function (x) { return x.type === 'known'; })[0];
        if (kc && miss) return { id: 'level', text: 'Pour le niveau ' + ms.next + ' : éclaire encore ' + (miss.missing > 1 ? miss.missing + ' territoires' : 'un territoire') + '. Le défi de ' + name(world, z, kc) + ' t’attend.', act: { kind: 'node', node: kc, open: 'challenge' } };
      }
      var nd = it.nodes && it.nodes[0], up = it.upgrade && it.upgrade[0];
      var txt = 'Pour le niveau ' + ms.next + ' en ' + world.domains[d].name.toLowerCase() + ' : ' + (nd ? nd.why.charAt(0).toLowerCase() + nd.why.slice(1) : ms.text[0].charAt(0).toLowerCase() + ms.text[0].slice(1));
      if (up) return { id: 'level', text: txt, act: { kind: 'upgrade', key: up.key, node: up.node } };
      if (nd && nd.zone !== 'unconscious') return { id: 'level', text: txt, act: { kind: 'node', node: nd.id, open: it.type === 'savoir' ? 'challenge' : it.type } };
      return { id: 'level', text: txt, act: { kind: 'level', domain: d } };
    }
    if (f.reco) return { id: 'reco', text: 'Regarde ce qui t’attend dans Pour toi : des quêtes réelles près de chez toi.', act: { kind: 'screen', screen: 'reco' } };
    return null;
  }

  function compute(world, state) {
    var st = stats(world, state), f = features(st, state), ms = milestones(st);
    var tabs = ['map'];
    if (f.village) tabs.push('village');
    if (f.rooms) tabs.push('rooms');
    if (f.reco) tabs.push('reco');
    var doneN = ms.filter(function (m) { return m.done; }).length, cur = ms.filter(function (m) { return !m.done; })[0];
    var fresh = FEATURES.filter(function (x) { return f[x.id] && x.id !== 'map' && !seen(state, 'f:' + x.id) && !seen(state, 'all'); }).map(function (x) { return x.id; });
    return {
      stats: st, features: f, tabs: tabs, islands: st.islands, milestones: ms,
      chapter: { n: doneN, of: ms.length, id: cur ? cur.id : null, title: cur ? cur.title : 'Tout est ouvert' },
      next: next(world, state, st, f), fresh: fresh
    };
  }

  M.progress = {
    FEATURES: FEATURES, MILESTONES: MILESTONES,
    compute: compute, seen: seen, markPatch: markPatch, stats: stats,
    feature: function (id) { return FEATURES.filter(function (x) { return x.id === id; })[0] || null; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
