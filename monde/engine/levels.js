/* Monde des possibles · moteur · levels.js
 * Niveau par domaine selon les seuils du § 3 et « ce qu'il te manque pour le prochain niveau ».
 *
 * Règles codées :
 * - pour le niveau k, on ne compte que les clés posées sur des nœuds de palier ≥ k-1 ;
 * - Savoir et Faire : une clé par nœud ; Vivre : une par expérience, une expérience longue (≥ 1 mois)
 *   compte double si sa restitution en trois questions est remplie, plafonné à VIVRE_MAX_PER_NODE par nœud ;
 *   Transmettre : seules les clés certifiées par la personne aidée comptent ;
 * - contraintes de confiance (Vivre étayé, Vivre certifié) comptées sur les mêmes nœuds éligibles ;
 * - plafond : sans preuve (aucune Vivre au moins étayée dans le domaine), niveau 2 au plus ;
 * - niveaux cumulatifs : on monte palier par palier, le premier seuil manqué arrête.
 */
(function (root) {
  'use strict';
  var M = root.Monde = root.Monde || {};
  var U = M.util, C = M.core;

  // Seuils ajustables (index = niveau visé)
  var THRESHOLDS = [
    null,
    { name: 'Je découvre', savoir: 1, faire: 0, vivre: 0, transmettre: 0, known: 3, vivreEtaye: 0, vivreCertifie: 0 },
    { name: 'Bases acquises', savoir: 2, faire: 1, vivre: 1, transmettre: 0, known: 0, vivreEtaye: 0, vivreCertifie: 0 },
    { name: 'Je consolide', savoir: 3, faire: 2, vivre: 2, transmettre: 0, known: 0, vivreEtaye: 1, vivreCertifie: 0 },
    { name: 'Je maîtrise', savoir: 4, faire: 3, vivre: 3, transmettre: 0, known: 0, vivreEtaye: 0, vivreCertifie: 1 },
    { name: 'Référent', savoir: 5, faire: 4, vivre: 4, transmettre: 1, known: 0, vivreEtaye: 0, vivreCertifie: 2 }
  ];
  var CONST = {
    CAP_WITHOUT_PROOF: 2,        // plafond sans aucune Vivre étayée ou certifiée
    LONG_MONTHS: 1,              // expérience longue : au moins un mois
    LONG_WEIGHT: 2,              // poids d'une expérience longue restituée
    VIVRE_MAX_PER_NODE: 2,       // anti-farm : poids Vivre maximal par nœud
    TIER_OFFSET: 1               // clés comptées sur les nœuds de palier ≥ k - TIER_OFFSET
  };
  var LEVEL_NAMES = ['Pas encore', 'Je découvre', 'Bases acquises', 'Je consolide', 'Je maîtrise', 'Référent'];

  function restitutionComplete(r) {
    if (!r) return false;
    var v = Array.isArray(r) ? r : [r.lieux, r.appris, r.transmettre];
    return v.length >= 3 && v.slice(0, 3).every(function (x) { return x && String(x).trim().length >= 2; });
  }
  function isLong(k) { return !!k.long || (k.months || 0) >= CONST.LONG_MONTHS; }
  function vivreWeight(k) { return isLong(k) && restitutionComplete(k.restitution) ? CONST.LONG_WEIGHT : 1; }

  // Comptes pour un domaine, restreints aux nœuds de palier ≥ minTier
  function tally(world, state, did, minTier) {
    var t = { savoir: 0, faire: 0, vivre: 0, transmettre: 0, vivreEtaye: 0, vivreCertifie: 0, known: 0 };
    var seen = { savoir: {}, faire: {} }, vivreByNode = {}, knownNodes = {};
    C.keysOf(state, { domain: did }).forEach(function (k) {
      if (!C.counts(k)) return;
      var n = world.nodes[k.node]; if (!n) return;
      knownNodes[k.node] = true;
      if (n.tier < minTier) return;
      if (k.type === 'savoir' || k.type === 'faire') { if (!seen[k.type][k.node]) { seen[k.type][k.node] = true; t[k.type]++; } }
      else if (k.type === 'vivre') {
        vivreByNode[k.node] = (vivreByNode[k.node] || 0) + vivreWeight(k);
        if (U.trustRank(k.trust) >= 1) t.vivreEtaye++;
        if (k.trust === 'certifie') t.vivreCertifie++;
      } else if (k.type === 'transmettre') t.transmettre++;
    });
    Object.keys(vivreByNode).forEach(function (id) { t.vivre += Math.min(CONST.VIVRE_MAX_PER_NODE, vivreByNode[id]); });
    t.known = Object.keys(knownNodes).length;   // nœuds connus du domaine, tous paliers
    return t;
  }

  function hasProof(state, did) {
    return C.keysOf(state, { domain: did, type: 'vivre' }).some(function (k) { return U.trustRank(k.trust) >= 1; });
  }

  // Vérifie le seuil du niveau k ; renvoie { ok, have, need, gaps: [{field, need, have}] }
  function checkLevel(world, state, did, k) {
    var need = THRESHOLDS[k], have = tally(world, state, did, Math.max(0, k - CONST.TIER_OFFSET)), gaps = [];
    ['savoir', 'faire', 'vivre', 'transmettre', 'known', 'vivreEtaye', 'vivreCertifie'].forEach(function (f) {
      if ((have[f] || 0) < (need[f] || 0)) gaps.push({ field: f, need: need[f], have: have[f] || 0, missing: need[f] - (have[f] || 0) });
    });
    return { level: k, ok: !gaps.length, have: have, need: need, gaps: gaps };
  }

  function level(world, state, did) {
    var lv = 0, checks = [];
    for (var k = 1; k < THRESHOLDS.length; k++) {
      var c = checkLevel(world, state, did, k); checks.push(c);
      if (!c.ok) break;
      lv = k;
    }
    var proof = hasProof(state, did), capped = false;
    if (!proof && lv > CONST.CAP_WITHOUT_PROOF) { lv = CONST.CAP_WITHOUT_PROOF; capped = true; }
    return { domain: did, level: lv, name: LEVEL_NAMES[lv], proof: proof, capped: capped, checks: checks };
  }
  function levels(world, state) {
    var out = {};
    C.domainIds(world).forEach(function (d) { out[d] = level(world, state, d).level; });
    return out;
  }

  /* Ce qu'il te manque pour le prochain niveau.
   * Pour chaque manque : nœuds conseillés (palier ≥ k-1, palier ≤ niveau + 2, visibles d'abord, proches du connu). */
  var LABEL = { savoir: 'Savoir', faire: 'Faire', vivre: 'Vivre', transmettre: 'Transmettre' };
  function missing(world, state, did, opts) {
    opts = opts || {};
    var perNeed = opts.perNeed || 3;
    var cur = level(world, state, did), k = cur.level + 1;
    if (k >= THRESHOLDS.length) return { domain: did, level: cur.level, next: null, complete: true, items: [], text: ['Tu as atteint le plus haut niveau de ce domaine.'] };
    var chk = checkLevel(world, state, did, k);
    var z = M.knowledge.zones(world, state);
    var minTier = Math.max(1, k - CONST.TIER_OFFSET), maxTier = cur.level + 2;
    var mine = {};
    C.keysOf(state, { domain: did }).forEach(function (kk) { (mine[kk.node] = mine[kk.node] || {})[kk.type] = kk; });
    function candidates(type) {
      return world.domains[did].nodes.filter(function (id) {
        var n = world.nodes[id];
        if (n.tier < minTier || n.tier > Math.max(maxTier, minTier)) return false;
        var has = mine[id] && mine[id][type];
        if (type === 'savoir') return !has && n.deepen && n.deepen.challenge;
        if (type === 'faire') return !has && !!n.make;
        if (type === 'vivre') return C.quests(world, id).length > 0;
        if (type === 'transmettre') return z.zone[id] === 'known';
        return false;
      }).map(function (id) {
        var n = world.nodes[id], zone = z.zone[id];
        var score = (zone === 'known' ? 3 : zone === 'conscious' ? 2 : 0) - Math.abs(n.tier - minTier) * 0.5 + (z.glimmer[id] ? 0.5 : 0);
        return { id: id, score: score, zone: zone };
      }).sort(function (a, b) { return b.score - a.score || (a.id < b.id ? -1 : 1); }).slice(0, perNeed).map(function (c) {
        var n = world.nodes[c.id];
        return { id: c.id, name: c.zone === 'unconscious' ? null : n.name, zone: c.zone, tier: n.tier, why: why(type, n, c.zone) };
      });
    }
    function why(type, n, zone) {
      var nm = zone === 'unconscious' ? 'un territoire encore dans le brouillard' : zone === 'conscious' ? 'un territoire dans la brume' : '« ' + n.name + ' »';
      if (type === 'savoir') return 'Réussis le défi de ' + nm + '.';
      if (type === 'faire') return 'Produis ' + ((n.make && n.make.label) ? n.make.label.charAt(0).toLowerCase() + n.make.label.slice(1) : 'un artefact') + ' sur ' + nm + '.';
      if (type === 'vivre') return 'Vis une quête réelle sur ' + nm + '.';
      return 'Aide une personne du niveau juste en dessous sur ' + nm + '.';
    }
    var items = [], text = [];
    chk.gaps.forEach(function (g) {
      if (LABEL[g.field]) {
        var it = { type: g.field, need: g.need, have: g.have, missing: g.missing, nodes: candidates(g.field) };
        items.push(it);
        text.push(U.plural(g.missing, 'clé') + ' ' + LABEL[g.field] + ' sur des territoires de palier ' + minTier + ' ou plus.');
      } else if (g.field === 'known') {
        items.push({ type: 'known', need: g.need, have: g.have, missing: g.missing, nodes: [] });
        text.push(U.plural(g.missing, 'territoire') + ' à connaître en plus.');
      } else {
        var lvl = g.field === 'vivreEtaye' ? 'etaye' : 'certifie';
        var up = C.keysOf(state, { domain: did, type: 'vivre' }).filter(function (kk) {
          var n = world.nodes[kk.node]; return n && n.tier >= minTier && U.trustRank(kk.trust) < U.trustRank(lvl);
        }).map(function (kk) { return { key: kk.id, node: kk.node, name: world.nodes[kk.node].name, trust: kk.trust }; });
        items.push({ type: g.field, need: g.need, have: g.have, missing: g.missing, upgrade: up });
        text.push(g.field === 'vivreEtaye'
          ? 'Une expérience Vivre étayée (photo, billet, dossard, lien de résultats)' + (up.length ? ' : ajoute une preuve à « ' + up[0].name + ' ».' : '.')
          : U.plural(g.missing, 'expérience') + ' Vivre certifiée' + (g.missing > 1 ? 's' : '') + ' (QR de l\'hôte ou attestation d\'un joueur de niveau supérieur).');
      }
    });
    if (cur.capped) text.unshift('Sans preuve, ton niveau reste plafonné à ' + CONST.CAP_WITHOUT_PROOF + '.');
    return { domain: did, level: cur.level, next: k, nextName: LEVEL_NAMES[k], complete: false, items: items, text: text };
  }

  M.levels = {
    THRESHOLDS: THRESHOLDS, CONST: CONST, LEVEL_NAMES: LEVEL_NAMES,
    tally: tally, checkLevel: checkLevel, level: level, levels: levels, missing: missing,
    hasProof: hasProof, vivreWeight: vivreWeight, restitutionComplete: restitutionComplete, isLong: isLong
  };
})(typeof window !== 'undefined' ? window : globalThis);
