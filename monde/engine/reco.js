/* Monde des possibles · moteur · reco.js
 * Recommandations de nœuds et de quêtes (§ 5) : 55 % cohérent, 35 % branches voisines, 10 % surprise
 * (ponts entre domaines, lueurs). Tirage déterministe avec graine, explication d'une ligne par proposition.
 *
 * Catégories :
 * - cohérent : domaine où l'on est engagé, territoire connu ou dans une branche déjà pratiquée ;
 * - voisin   : domaine engagé, branche où l'on n'a encore rien ;
 * - surprise : lueurs, et territoires reliés par un pont à un territoire connu (ou d'un domaine non engagé).
 * Filtres durs : palier ≤ niveau du domaine + 2, territoire visible (pas d'opaque), quêtes : niveau minimal
 * ≤ niveau + 1, budget, lieu, seul ou à plusieurs, quête pas déjà vécue.
 */
(function (root) {
  'use strict';
  var M = root.Monde = root.Monde || {};
  var U = M.util, C = M.core;

  var MIX = { coherent: 0.55, voisin: 0.35, surprise: 0.10 };
  var CONST = { MAX_TIER_GAP: 2, QUEST_LEVEL_GAP: 1 };
  var ORDER = ['coherent', 'voisin', 'surprise'];

  /* Lecture des quêtes réelles (textes libres) */
  function priceOf(q) {
    var p = String((q && q.price) || ''), s = U.slug(p);
    if (/^gratuit|prix-libre|^0-?(eur|€)?$/.test(s) || /^gratuit/.test(s)) return 0;
    // fourchette « 40 à 60 € » : borne basse ; sinon le premier montant suivi d'une devise
    var m = /(\d+(?:[.,]\d+)?)\s*(?:à|-|et)\s*\d+(?:[.,]\d+)?\s*(€|eur|euros?|chf)/i.exec(p) || /(\d+(?:[.,]\d+)?)\s*(€|eur|euros?|chf)/i.exec(p) || /^(\d+(?:[.,]\d+)?)$/.exec(p.trim());
    return m ? Number(m[1].replace(',', '.')) : null;   // null : prix inconnu (« selon le club »)
  }
  function modeOf(q) {
    var s = U.slug((q && q.mode) || ''), solo = /seul|individuel|solo/.test(s), grp = /groupe|plusieurs|pairs|collectif|equipe/.test(s);
    return solo && grp ? 'both' : solo ? 'solo' : grp ? 'groupe' : 'unknown';
  }
  var IDF = /ile-de-france|\((75|77|78|91|92|93|94|95)\)|yvelines|hauts-de-seine|essonne|val-de-marne|val-d-oise|seine-saint-denis|seine-et-marne|fontainebleau|rambouillet|meudon|chevreuse|vincennes|boulogne|pantin|montreuil|sevres|saint-germain/;
  function placeOf(q) {
    var s = U.slug((q && q.where) || '');
    if (!s || /voir/.test(s)) return 'unknown';
    if (/en-ligne|online/.test(s)) return 'online';
    if (/paris/.test(s) && !/hors-ile/.test(s)) return 'paris';
    if (IDF.test(s)) return 'idf';
    return 'loin';
  }
  var REACH = { paris: ['paris', 'online', 'unknown'], idf: ['paris', 'idf', 'online', 'unknown'], france: ['paris', 'idf', 'loin', 'online', 'unknown'], any: null };
  function questPasses(q, f, level) {
    if ((Number(q.minLevel) || 0) > level + CONST.QUEST_LEVEL_GAP) return 'niveau';
    var price = priceOf(q);
    if (f.budgetMax != null && price !== null && price > f.budgetMax) return 'budget';
    var reach = REACH[f.where || 'any'];
    if (reach && reach.indexOf(placeOf(q)) < 0) return 'lieu';
    var m = modeOf(q);
    if (f.mode === 'solo' && m === 'groupe') return 'mode';
    if (f.mode === 'groupe' && m === 'solo') return 'mode';
    return null;
  }

  /* Candidats classés par catégorie */
  function candidates(world, state, opts) {
    opts = opts || {};
    var z = M.knowledge.zones(world, state), lv = M.levels.levels(world, state), known = z.known;
    var engaged = {};
    Object.keys(known).forEach(function (id) { engaged[world.nodes[id].domain] = true; });
    (state.profile.domains || []).forEach(function (d) { if (world.domains[d]) engaged[d] = true; });
    if (!Object.keys(engaged).length) C.domainIds(world).forEach(function (d) { engaged[d] = true; });
    var branchKnown = {};
    Object.keys(known).forEach(function (id) { var n = world.nodes[id]; branchKnown[n.domain + ':' + n.branch] = true; });
    var wishes = (state.profile.wishes || []).map(U.slug);
    var mine = {};
    state.keys.forEach(function (k) { if (C.counts(k)) (mine[k.node] = mine[k.node] || {})[k.type] = true; });
    var next = {};
    C.domainIds(world).forEach(function (d) { var m = M.levels.missing(world, state, d); next[d] = m; });
    var pools = { coherent: [], voisin: [], surprise: [] };
    world.order.forEach(function (id) {
      var n = world.nodes[id], d = n.domain, zone = z.zone[id], lvl = lv[d] || 0;
      if (opts.domain && d !== opts.domain) return;
      if (zone === 'unconscious') return;
      if (n.tier > lvl + CONST.MAX_TIER_GAP) return;
      var has = mine[id] || {};
      var done = has.savoir && (!n.make || has.faire) && (!C.quests(world, id).length || has.vivre);
      if (done) return;
      var wish = wishes.some(function (w) { return w === U.slug(id) || (n.tags || []).map(U.slug).indexOf(w) >= 0 || U.slug(n.branch) === w; });
      var bridged = (world.bridgesByNode[id] || []).filter(function (b) { var o = b.a === id ? b.b : b.a; return known[o] && world.nodes[o].domain !== d; })[0];
      var c = { id: id, node: n, zone: zone, wish: wish, level: lvl };
      if (z.glimmer[id] || bridged || (!engaged[d] && (world.bridgesByNode[id] || []).length)) {
        c.cat = 'surprise'; c.bridge = bridged || (world.bridgesByNode[id] || [])[0] || null; c.glimmer = !!z.glimmer[id];
        c.score = 1 + (bridged ? 3 : 0) + (c.glimmer ? 2 : 0) + (wish ? 1 : 0);
      } else if (!engaged[d]) return;
      else if (zone === 'known' || branchKnown[d + ':' + n.branch]) {
        var nx = next[d], needed = nx && nx.items ? nx.items.filter(function (it) { return (it.nodes || []).some(function (x) { return x.id === id; }); }).map(function (it) { return it.type; }) : [];
        c.cat = 'coherent'; c.needed = needed; c.parentKnown = !!(n.parent && known[n.parent]);
        c.score = 1 + (needed.length ? 3 : 0) + (c.parentKnown ? 2 : 0) + (wish ? 1 : 0) + (n.tier === lvl + 1 ? 1 : 0);
      } else {
        c.cat = 'voisin';
        c.score = 1 + (n.parent ? 0 : 1) + (wish ? 1 : 0) + (n.tier <= lvl + 1 ? 1 : 0);
      }
      pools[c.cat].push(c);
    });
    return { pools: pools, levels: lv, zones: z };
  }

  // Nom lisible d'une branche : celui de son territoire racine, sinon l'identifiant
  function branchName(world, d, b) {
    var ids = (world.domains[d].branches[b] || []).filter(function (id) { return !world.nodes[id].parent; });
    return ids.length ? world.nodes[ids[0]].name : b;
  }
  function label(c) { return c.zone === 'known' ? c.node.name : '« ? » ' + (c.node.hint || 'un territoire dans la brume'); }
  var TYPE_LABEL = { savoir: 'Savoir', faire: 'Faire', vivre: 'Vivre', transmettre: 'Transmettre' };
  function why(world, c) {
    var n = c.node;
    if (c.cat === 'surprise') {
      if (c.bridge) return 'Pont surprise : ' + (c.bridge.title || c.bridge.text || ('un lien vers ' + world.domains[n.domain].name.toLowerCase())) + '.';
      return 'Une lueur dans le brouillard : ' + (n.hint || 'un territoire à deviner') + '';
    }
    if (c.cat === 'coherent') {
      if (c.needed && c.needed.length) return 'Te rapproche du niveau suivant : il te manque une clé ' + TYPE_LABEL[c.needed[0]] + ' ici.';
      if (c.parentKnown) return 'Dans le prolongement de « ' + world.nodes[n.parent].name + ' », que tu connais.';
      if (c.zone === 'known') return 'Tu connais déjà ce territoire : une autre clé t\'y attend.';
      return 'Dans ta branche « ' + branchName(world, n.domain, n.branch) + ' », un pas plus loin.';
    }
    return 'Une branche voisine de ta pratique : « ' + branchName(world, n.domain, n.branch) + ' »' + (c.wish ? ', qui rejoint tes envies.' : '.');
  }
  function questWhy(q) {
    var bits = [q.where, q.price, q.mode].filter(Boolean);
    return bits.length ? ' ' + bits.join(', ') + '.' : '';
  }

  /* Catégorie d'un tirage. La suite est à faible discrépance (nombre d'or, départ tiré avec la graine) :
   * déterministe, et les proportions 55/35/10 sont tenues même sur une courte liste. */
  var PHI = 0.6180339887498949;
  function categoryAt(x, mix) {
    mix = mix || MIX;
    return x < mix.coherent ? 'coherent' : x < mix.coherent + mix.voisin ? 'voisin' : 'surprise';
  }
  function categories(seed, n, mix) {
    var x0 = U.rng(U.mix('categories', seed))(), out = [];
    for (var i = 0; i < n; i++) out.push(categoryAt((x0 + i * PHI) % 1, mix));
    return out;
  }
  function drawCategory(r, mix) { return categoryAt(r(), mix); }

  /* recommend(world, state, { count, seed, kind: 'node'|'quest'|'mixed', domain, budgetMax, where, mode, mix })
   * → [ { kind, category, fallback, node, quest?, label, zone, score, why } ] */
  function recommend(world, state, opts) {
    opts = opts || {};
    var count = opts.count || 6, kind = opts.kind || 'node';
    var f = { budgetMax: opts.budgetMax !== undefined ? opts.budgetMax : state.profile.budgetMax, where: opts.where || state.profile.where || 'any', mode: opts.mode || state.profile.mode || 'any' };
    var seed = opts.seed != null ? opts.seed : U.mix(state.seed, 'reco', state.keys.length), r = U.rng(seed), cats = categories(seed, count, opts.mix);
    var cand = candidates(world, state, opts), pools = {};
    var done = {};
    state.keys.forEach(function (k) { if (k.type === 'vivre' && k.quest) done[k.quest] = true; });
    ORDER.forEach(function (cat) {
      var p = cand.pools[cat];
      if (kind === 'node') pools[cat] = p.map(function (c) { return { c: c }; });
      else {
        var qs = [];
        p.forEach(function (c) {
          C.quests(world, c.id).forEach(function (q) { if (!done[q.id] && !questPasses(q, f, c.level)) qs.push({ c: c, q: q }); });
          if (kind === 'mixed') qs.push({ c: c });
        });
        pools[cat] = qs;
      }
    });
    var out = [];
    for (var i = 0; i < count; i++) {
      var cat = cats[i], used = cat, fb = false;
      if (!pools[cat].length) { used = ORDER.filter(function (c) { return pools[c].length; })[0]; fb = true; }
      if (!used) break;
      var pool = pools[used], j = U.weightedPick(r, pool, function (x) { return x.c.score + (x.q && x.q.verified ? 0.5 : 0); });
      var it = pool.splice(j, 1)[0], c = it.c;
      var rec = { kind: it.q ? 'quest' : 'node', category: used, drawn: cat, fallback: fb, node: c.id, domain: c.node.domain, label: label(c), zone: c.zone, score: c.score, why: why(world, c) };
      if (it.q) {
        rec.quest = it.q.id; rec.title = it.q.title; rec.price = priceOf(it.q); rec.place = placeOf(it.q); rec.mode = modeOf(it.q);
        rec.why += questWhy(it.q);
      }
      out.push(rec);
    }
    return out;
  }

  M.reco = { MIX: MIX, CONST: CONST, priceOf: priceOf, modeOf: modeOf, placeOf: placeOf, questPasses: questPasses, candidates: candidates, drawCategory: drawCategory, categories: categories, categoryAt: categoryAt, recommend: recommend, branchName: branchName };
})(typeof window !== 'undefined' ? window : globalThis);
