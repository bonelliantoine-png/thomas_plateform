/* Monde des possibles · moteur · knowledge.js
 * Les trois zones de connaissance (§ 2), les lueurs, les jauges d'ignorance et leurs phrases.
 *
 * Règles :
 * - connu : au moins une clé valide sur le nœud (une Vivre déclarée suffit) ;
 * - inconnu conscient : racines du domaine (le rivage de l'île), enfants d'un nœud connu,
 *   ancêtres d'un nœud connu, autre extrémité d'un pont partant d'un nœud connu, lueurs ;
 * - inconnu inconscient : le reste. Pour un nœud connu, le nombre de ses petits-enfants opaques s'affiche.
 * Mesure de l'ignorance :
 * - jauge du § 2 : connu / (connu + conscient + inconscient), en nœuds et pondérée par size ;
 * - ignorance mesurée (perçue) : ce que le joueur peut estimer de ce qu'il ignore. Un nœud connu ou
 *   conscient montre sa taille réelle (size), la masse opaque ne compte que pour un territoire par nœud
 *   (on ne voit que son contour). Révéler un nœud fait donc souvent grandir l'ignorance mesurée :
 *   « plus j'en sais, plus je mesure ce que j'ignore ».
 */
(function (root) {
  'use strict';
  var M = root.Monde = root.Monde || {};
  var U = M.util, C = M.core;

  var GLIMMER_MIN_DEPTH = 3;   // lueurs choisies de préférence à partir de cette profondeur

  // Nœuds connus : au moins une clé qui compte
  function knownSet(state) {
    var s = {};
    (state.keys || []).forEach(function (k) { if (C.counts(k)) s[k.node] = true; });
    return s;
  }

  // Zones sans les lueurs
  function baseZones(world, state, known) {
    known = known || knownSet(state);
    var z = {};
    world.order.forEach(function (id) { z[id] = 'unconscious'; });
    world.order.forEach(function (id) {
      var n = world.nodes[id];
      if (!n.parent) z[id] = 'conscious';
    });
    Object.keys(known).forEach(function (id) {
      var n = world.nodes[id]; if (!n) return;
      n.children.forEach(function (c) { if (z[c] !== 'known') z[c] = 'conscious'; });
      n.ancestors.forEach(function (a) { if (z[a] !== 'known') z[a] = 'conscious'; });
      // un pont part d'un territoire connu : l'autre rive se devine dans la brume
      (world.bridgesByNode[id] || []).forEach(function (b) { var o = b.a === id ? b.b : b.a; if (z[o] !== 'known') z[o] = 'conscious'; });
    });
    Object.keys(known).forEach(function (id) { if (z[id]) z[id] = 'known'; });
    return z;
  }

  /* Lueurs : 1 à 2 nœuds opaques par domaine, choix déterministe (graine du joueur, domaine, génération).
   * Une nouvelle génération est tirée quand toutes les lueurs courantes sont devenues visibles d'elles-mêmes. */
  function refreshGlimmers(world, state) {
    var base = baseZones(world, state), fresh = [];
    state.glimmers = state.glimmers || {};
    C.domainIds(world).forEach(function (d) {
      var cur = state.glimmers[d];
      var stillHidden = cur && cur.ids.some(function (id) { return base[id] === 'unconscious'; });
      if (cur && (stillHidden || cur.exhausted)) return;
      var gen = cur ? cur.gen + 1 : 0;
      var pool = world.domains[d].nodes.filter(function (id) { return base[id] === 'unconscious'; });
      var deep = pool.filter(function (id) { return world.nodes[id].depth >= GLIMMER_MIN_DEPTH; });
      if (deep.length) pool = deep;
      var r = U.rng(U.mix(state.seed, 'lueur', d, gen));
      var want = 1 + (U.mix(state.seed, 'nb-lueurs', d, gen) % 2), ids = [];
      while (ids.length < want && pool.length) {
        var i = U.weightedPick(r, pool, function (id) {
          var n = world.nodes[id];
          return n.size * ((world.bridgesByNode[id] || []).length ? 2 : 1) * (n.tier >= 4 ? 1.5 : 1);
        });
        ids.push(pool[i]); pool.splice(i, 1);
      }
      state.glimmers[d] = { gen: gen, ids: ids, exhausted: !ids.length };
      fresh = fresh.concat(ids);
    });
    return fresh;
  }

  // Zones complètes : { zone: {id: 'known'|'conscious'|'unconscious'}, glimmer: {id: true}, known: {id: true} }
  function zones(world, state) {
    var known = knownSet(state), z = baseZones(world, state, known), gl = {};
    Object.keys(state.glimmers || {}).forEach(function (d) {
      (state.glimmers[d].ids || []).forEach(function (id) {
        if (z[id] === 'unconscious') { z[id] = 'conscious'; gl[id] = true; }
      });
    });
    return { zone: z, glimmer: gl, known: known };
  }

  // Petits-enfants opaques d'un nœud connu (leur nombre s'affiche, rien d'autre)
  function opaqueGrandchildren(world, z, id) {
    var n = world.nodes[id], c = 0;
    n.children.forEach(function (ch) { world.nodes[ch].children.forEach(function (g) { if (z.zone[g] === 'unconscious') c++; }); });
    return c;
  }

  /* Jauge d'un domaine (ou globale si did est null) */
  function gauge(world, state, did, z) {
    z = z || zones(world, state);
    var ids = did ? world.domains[did].nodes : world.order;
    var g = { domain: did || '*', nodes: ids.length, known: 0, conscious: 0, unconscious: 0,
      weighted: { known: 0, conscious: 0, unconscious: 0, total: 0 }, perceived: 0, ignorance: 0, glimmers: 0 };
    ids.forEach(function (id) {
      var n = world.nodes[id], zz = z.zone[id];
      g[zz]++; g.weighted[zz] += n.size; g.weighted.total += n.size;
      g.perceived += zz === 'unconscious' ? 1 : n.size;
      if (z.glimmer[id]) g.glimmers++;
    });
    g.ratio = g.nodes ? g.known / g.nodes : 0;                         // jauge du § 2 en nœuds
    g.weighted.ratio = g.weighted.total ? g.weighted.known / g.weighted.total : 0;   // pondérée par size
    g.ignorance = g.perceived - g.known;                                // territoires inconnus que l'on mesure
    g.display = display(g.weighted);
    g.text = sentence(world, g);
    return g;
  }
  /* Chiffres affichés, une seule définition partout (jauge, titre, masses par île, phrases) :
   * des niches (sous-territoires pondérés par size), avec connu + brume + brouillard = total, arrondis compris.
   * Le total et la brume sont arrondis (« environ »), le connu est exact, le brouillard est la différence. */
  function display(w) {
    var t = U.about(w.total), k = w.known, c = Math.min(U.about(w.conscious), Math.max(0, t - k));
    return { total: t, known: k, conscious: c, unconscious: Math.max(0, t - k - c) };
  }
  function gauges(world, state, z) {
    z = z || zones(world, state);
    var out = { domains: {}, global: gauge(world, state, null, z) };
    C.domainIds(world).forEach(function (d) { out.domains[d] = gauge(world, state, d, z); });
    // le global est la somme exacte des domaines affichés : les chiffres des îles s'additionnent
    var gd = { total: 0, known: 0, conscious: 0, unconscious: 0 };
    C.domainIds(world).forEach(function (d) { Object.keys(gd).forEach(function (f) { gd[f] += out.domains[d].display[f]; }); });
    out.global.display = gd; out.global.text = sentence(world, out.global);
    return out;
  }

  // « Tu connais 12 territoires de la musique électronique, environ 60 niches sur 1310. 300 se devinent dans la brume, 950 dorment sous le brouillard. »
  function sentence(world, g) {
    var where = g.domain === '*' ? 'de ton monde' : C.domainLabel(world, g.domain), D = g.display || display(g.weighted), n = function (x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); };
    var t = g.known === 0
      ? 'Tu ne connais encore aucun territoire ' + where + ', sur environ ' + n(D.total) + ' niches.'
      : 'Tu connais ' + U.plural(g.known, 'territoire') + ' ' + where + ', soit ' + n(D.known) + ' niches sur environ ' + n(D.total) + '.';
    if (D.conscious) t += ' ' + n(D.conscious) + ' se devinent dans la brume';
    if (D.unconscious) t += (D.conscious ? ', ' : ' ') + n(D.unconscious) + ' dorment sous le brouillard';
    return t + (D.conscious || D.unconscious ? '.' : '');
  }

  /* Historique : une entrée par domaine (et '*') quand un des nombres change */
  var HISTORY_FIELDS = ['known', 'conscious', 'unconscious', 'perceived', 'ignorance'];
  function lastEntry(state, d) {
    for (var i = (state.gaugeHistory || []).length - 1; i >= 0; i--) if (state.gaugeHistory[i].domain === d) return state.gaugeHistory[i];
    return null;
  }
  function recordGauges(world, state, gs) {
    gs = gs || gauges(world, state);
    state.gaugeHistory = state.gaugeHistory || [];
    var added = [], at = C.now();
    var all = [gs.global].concat(C.domainIds(world).map(function (d) { return gs.domains[d]; }));
    all.forEach(function (g) {
      var last = lastEntry(state, g.domain);
      var changed = !last || HISTORY_FIELDS.some(function (f) { return last[f] !== g[f]; });
      if (!changed) return;
      var e = { at: at, domain: g.domain };
      HISTORY_FIELDS.forEach(function (f) { e[f] = g[f]; });
      state.gaugeHistory.push(e); added.push({ before: last, after: e });
    });
    return added;
  }

  // Évolution depuis la première mesure : montre que l'ignorance mesurée grandit avec le savoir
  function evolution(world, state, did) {
    did = did || '*';
    var h = (state.gaugeHistory || []).filter(function (e) { return e.domain === did; });
    if (!h.length) return null;
    var a = h[0], b = h[h.length - 1];
    var ev = { domain: did, from: a, to: b, points: h, deltaKnown: b.known - a.known, deltaIgnorance: b.ignorance - a.ignorance };
    var t = 'Depuis ton arrivée, tu connais ' + U.plural(ev.deltaKnown, 'territoire') + ' de plus';
    if (ev.deltaIgnorance > 0) t += ', et ton ignorance mesurée est passée de ' + a.ignorance + ' à ' + b.ignorance + ' territoires : plus tu en sais, plus tu vois ce que tu ignores.';
    else if (ev.deltaIgnorance < 0) t += ', et ton ignorance mesurée a reculé de ' + a.ignorance + ' à ' + b.ignorance + ' territoires.';
    else t += '.';
    ev.text = t;
    return ev;
  }

  /* Vue d'un nœud selon sa zone (ce que la personne a le droit de voir) */
  function fuzzy(name) {
    return String(name).split(' ').map(function (w) { return w.charAt(0) + w.slice(1).replace(/[^\s'’-]/g, '·'); }).join(' ');
  }
  function nodeView(world, state, id, z) {
    z = z || zones(world, state);
    var n = world.nodes[id], zone = z.zone[id];
    var v = { id: id, domain: n.domain, zone: zone, depth: n.depth, tier: n.tier, branch: n.branch, parent: n.parent, glimmer: !!z.glimmer[id] };
    if (zone === 'known') {
      v.name = n.name; v.desc = n.desc; v.size = n.size; v.children = n.children.length;
      v.opaqueGrandchildren = opaqueGrandchildren(world, z, id);
      v.keys = C.keysOf(state, { node: id }).filter(C.counts).map(function (k) { return { id: k.id, type: k.type, trust: k.trust }; });
    } else if (zone === 'conscious') {
      v.name = '?'; v.blur = fuzzy(n.name); v.hint = n.hint || ''; v.size = n.size; v.children = n.children.length;
    } else {
      v.mass = 1;   // l'opaque ne livre que sa masse
    }
    return v;
  }

  M.knowledge = {
    knownSet: knownSet, baseZones: baseZones, zones: zones, refreshGlimmers: refreshGlimmers,
    opaqueGrandchildren: opaqueGrandchildren, gauge: gauge, gauges: gauges, sentence: sentence,
    recordGauges: recordGauges, evolution: evolution, nodeView: nodeView, fuzzy: fuzzy, display: display,
    GLIMMER_MIN_DEPTH: GLIMMER_MIN_DEPTH
  };
})(typeof window !== 'undefined' ? window : globalThis);
