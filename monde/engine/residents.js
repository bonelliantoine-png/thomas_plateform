/* Monde des possibles · moteur · residents.js
 * Habitants fictifs (toujours signalés comme tels), présence dans les salles, profils proches,
 * visite en lecture seule du monde d'un voisin, candidats pour l'attestation et la transmission.
 *
 * Forme normalisée d'un habitant :
 * { id, fictional: true, name, animal, age, quartier, mood, levels: { domaine: n },
 *   keys: [ { node, type, trust } ], experiences: [ { node, title, long, months, pleasure, utility, trust } ],
 *   wishes: [ id de nœud ou étiquette ], canTeach: [ id de nœud ] }
 */
(function (root) {
  'use strict';
  var M = root.Monde = root.Monde || {};
  var U = M.util, C = M.core;

  function arr(x) { return Array.isArray(x) ? x : x ? [x] : []; }
  function normalize(world, r, i) {
    r = r || {};
    var levels = r.levels || r.niveaux || {}, lv = {};
    Object.keys(levels).forEach(function (d) { lv[d] = U.clamp(Math.round(Number(levels[d]) || 0), 0, 5); });
    var keys = Array.isArray(r.keys) ? r.keys : [];
    if (!Array.isArray(r.keys) && r.keys && typeof r.keys === 'object') {
      // forme tolérée : { 'noeud': ['savoir', 'vivre'] }
      Object.keys(r.keys).forEach(function (nid) { arr(r.keys[nid]).forEach(function (t) { keys.push({ node: nid, type: t.type || t, trust: t.trust || 'declare' }); }); });
    }
    var out = {
      id: r.id || 'r-' + (i || 0), fictional: r.fictional !== false, name: r.name || r.prenom || r.firstName || 'Habitant',
      animal: r.animal || 'renard', age: r.age || null, quartier: r.district || r.quartier || r.arrondissement || '',
      mood: r.mood || r.humeur || '', levels: lv,
      keys: keys.filter(function (k) { return k && world.nodes[k.node] && M.KEY_TYPES.indexOf(k.type) >= 0; })
        .map(function (k) { return { node: k.node, type: k.type, trust: M.TRUST.indexOf(k.trust) >= 0 ? k.trust : 'declare' }; }),
      experiences: arr(r.experiences || r.exps).filter(function (e) { return e && (!e.node || world.nodes[e.node]); }),
      wishes: arr(r.wishes || r.envies), canTeach: arr(r.canTeach).filter(function (id) { return world.nodes[id]; }),
      lines: arr(r.lines || r.repliques).filter(function (l) { return typeof l === 'string' && l; })
    };
    if (r.fictional === undefined) world.issues.push(out.id + ' : habitant sans drapeau fictional, signalé fictif par défaut');
    return out;
  }
  function byId(world, id) { for (var i = 0; i < world.residents.length; i++) if (world.residents[i].id === id) return world.residents[i]; return null; }

  /* État de jeu reconstitué d'un habitant (pour calculer son monde avec les mêmes règles) */
  function stateOf(world, r) {
    var s = C.newState({ id: r.id, seed: U.hash(r.id), profile: { name: r.name, animal: r.animal, quartier: r.quartier } });
    s.createdAt = s.updatedAt = 0;
    var exps = r.experiences.filter(function (e) { return e.node; }).map(function (e) { return Object.assign({ used: false }, e); });
    r.keys.forEach(function (k) {
      var key = { id: C.nextId(s, 'k'), type: k.type, node: k.node, domain: world.nodes[k.node].domain, trust: k.trust, at: 0, source: 'habitant' };
      if (k.type === 'vivre') {
        var e = exps.filter(function (x) { return !x.used && x.node === k.node; })[0];
        if (e) { e.used = true; Object.assign(key, { title: e.title, pleasure: e.pleasure || 3, utility: e.utility || 3, long: !!e.long, months: e.months || 0 }); }
        else key.title = world.nodes[k.node].name;
      }
      if (k.type === 'transmettre' && k.trust === 'certifie') key.helped = { id: 'inconnu', level: 0 };
      s.keys.push(key);
    });
    // expériences sans clé Vivre correspondante : clés Vivre (confiance de l'expérience ou déclarée)
    exps.filter(function (e) { return !e.used; }).forEach(function (e) {
      s.keys.push({ id: C.nextId(s, 'k'), type: 'vivre', node: e.node, domain: world.nodes[e.node].domain, trust: M.TRUST.indexOf(e.trust) >= 0 ? e.trust : 'declare', at: 0, source: 'habitant',
        title: e.title || world.nodes[e.node].name, pleasure: e.pleasure || 3, utility: e.utility || 3, long: !!e.long, months: e.months || 0 });
    });
    if (M.knowledge) M.knowledge.refreshGlimmers(world, s);
    return s;
  }

  /* Salles : les habitants du palier (niveau égal au palier de la salle) */
  function inRoom(world, did, tier, opts) {
    opts = opts || {};
    return world.residents.filter(function (r) { var l = r.levels[did] || 0; return opts.includeHigher ? l >= tier : l === tier; });
  }

  /* Profils proches : niveaux (cosinus), territoires et envies en commun (Jaccard), même quartier */
  var SIM_WEIGHTS = { levels: 0.4, nodes: 0.3, wishes: 0.2, quartier: 0.1 };
  function jaccard(a, b) {
    var A = {}, n = 0, inter = 0; a.forEach(function (x) { A[x] = true; });
    var B = {}; b.forEach(function (x) { if (!B[x]) { B[x] = true; if (A[x]) inter++; } });
    n = Object.keys(A).length + Object.keys(B).length - inter;
    return n ? inter / n : 0;
  }
  function interests(world, nodes, wishes) {
    var tags = [];
    nodes.concat(wishes.filter(function (w) { return world.nodes[w]; })).forEach(function (id) { tags = tags.concat(world.nodes[id].tags || []); });
    return tags.concat(wishes.filter(function (w) { return !world.nodes[w]; }).map(U.slug));
  }
  function similarity(world, state, r) {
    var mine = M.levels.levels(world, state), dom = C.domainIds(world);
    var a = dom.map(function (d) { return mine[d] || 0; }), b = dom.map(function (d) { return r.levels[d] || 0; });
    var dot = 0, na = 0, nb = 0; a.forEach(function (x, i) { dot += x * b[i]; na += x * x; nb += b[i] * b[i]; });
    var cos = na && nb ? dot / Math.sqrt(na * nb) : (!na && !nb ? 1 : 0);
    // proximité de niveau : on pénalise les grands écarts même si les profils sont colinéaires
    var gap = dom.reduce(function (s, d, i) { return s + Math.abs(a[i] - b[i]); }, 0) / (5 * Math.max(1, dom.length));
    var lvl = cos * (1 - gap);
    var myNodes = Object.keys(M.knowledge.knownSet(state));
    var rNodes = r.keys.map(function (k) { return k.node; }).concat(r.experiences.map(function (e) { return e.node; }).filter(Boolean));
    var common = rNodes.filter(function (id, i) { return rNodes.indexOf(id) === i && myNodes.indexOf(id) >= 0; });
    var nodes = jaccard(myNodes, rNodes);
    var wish = jaccard(interests(world, myNodes, state.profile.wishes || []), interests(world, rNodes, r.wishes));
    var q = state.profile.quartier && r.quartier && U.slug(state.profile.quartier) === U.slug(r.quartier) ? 1 : 0;
    var score = SIM_WEIGHTS.levels * lvl + SIM_WEIGHTS.nodes * nodes + SIM_WEIGHTS.wishes * wish + SIM_WEIGHTS.quartier * q;
    var why = [];
    if (q) why.push('même quartier');
    dom.forEach(function (d, i) { if (a[i] && b[i] && Math.abs(a[i] - b[i]) <= 1) why.push('niveaux proches ' + C.domainLabel(world, d).replace(/^(de la |du |de l')/, 'en ') + ' (' + b[i] + ' contre ' + a[i] + ')'); });
    if (common.length) why.push(U.plural(common.length, 'territoire') + ' en commun');
    if (!why.length) why.push(wish > 0 ? 'des envies proches' : 'un autre horizon');
    return { resident: r, score: Math.round(score * 1000) / 1000, parts: { levels: lvl, nodes: nodes, wishes: wish, quartier: q }, common: common, why: why.join(', ') + '.' };
  }
  function closest(world, state, n) {
    return world.residents.map(function (r) { return similarity(world, state, r); })
      .sort(function (x, y) { return y.score - x.score || (x.resident.id < y.resident.id ? -1 : 1); }).slice(0, n || 5);
  }

  /* Visite d'un monde voisin : vue complète, en lecture seule, toujours marquée fictive */
  function visit(world, rOrId) {
    var r = typeof rOrId === 'string' ? byId(world, rOrId) : rOrId;
    if (!r) return null;
    var s = stateOf(world, r), view = M.world ? M.world.view(world, s) : null;
    return Object.freeze({
      readOnly: true, fictional: r.fictional, notice: r.fictional ? 'Habitant fictif, créé pour le prototype.' : '',
      resident: { id: r.id, name: r.name, animal: r.animal, quartier: r.quartier, mood: r.mood, wishes: r.wishes, canTeach: r.canTeach, age: r.age },
      levels: r.levels, computedLevels: M.levels.levels(world, s), view: view,
      // pastilles de confiance visibles sur le profil (§ 3)
      trust: s.keys.filter(function (k) { return k.type === 'vivre'; }).map(function (k) { return { node: k.node, title: k.title, trust: k.trust }; })
    });
  }

  /* Candidats (simulés) : qui peut m'attester (niveau supérieur), qui puis-je aider (n → n-1) */
  function attesters(world, state, did) {
    var me = M.levels.level(world, state, did).level;
    return world.residents.filter(function (r) { return M.keys.canAttest(r.levels[did] || 0, me); });
  }
  function helpable(world, state, did) {
    var me = M.levels.level(world, state, did).level;
    return world.residents.filter(function (r) { return M.keys.canTransmit(me, r.levels[did] || 0); });
  }

  M.residents = { SIM_WEIGHTS: SIM_WEIGHTS, normalize: normalize, byId: byId, stateOf: stateOf, inRoom: inRoom, similarity: similarity, closest: closest, visit: visit, attesters: attesters, helpable: helpable };
})(typeof window !== 'undefined' ? window : globalThis);
