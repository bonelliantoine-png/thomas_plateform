/* Monde des possibles · moteur · world.js
 * Les trois sorties (§ 4) : avatar, village, carte et salles ; la vue complète d'un état ;
 * et Monde.act, le point d'entrée unique des actions du joueur, qui produit un journal d'événements
 * ordonné pour les animations du rendu.
 *
 * Événements (dans cet ordre au sein d'une action) :
 *   node-explored  { node, step }                         marche découvrir ou approfondir (sur l'honneur)
 *   key-gain       { key: { id, type, node, trust } }     nouvelle clé
 *   trust-upgrade  { key, from, to }                      déclaré → étayé → certifié
 *   unlock-node    { node, name }                         le territoire devient connu (clair)
 *   fog-recede     { nodes: [{ id, glimmer }] }           des territoires sortent du brouillard (brume)
 *   ignorance-update { before, after, text }              jauge du domaine modifiée
 *   village-grow   { element }                            nouvel élément dans le quartier
 *   village-upgrade { element, from }                     l'élément pousse, se construit ou monte de stade
 *   monument-raise { element }                            une expérience longue érige un monument
 *   item-unlock    { item }                               accessoire d'avatar
 *   level-up | level-down { from, to, name }
 *   avatar-stage   { from, to, object }                   l'objet signature change de stade
 *   room-open      { tier, room, residents }              une salle s'ouvre sur l'île du domaine
 * Chaque événement porte aussi { seq, at, type, domain }.
 */
(function (root) {
  'use strict';
  var M = root.Monde = root.Monde || {};
  var U = M.util, C = M.core, K = function () { return M.knowledge; };

  var PALETTE = ['terne', 'doux', 'vif', 'eclatant'];

  /* ───── avatar ───── */
  function unlockedItems(world, state) {
    var items = {}, order = [];
    state.keys.forEach(function (k) {
      if (!C.counts(k) || (k.type !== 'vivre' && k.type !== 'faire')) return;
      var n = world.nodes[k.node];
      if (!n || !n.item || items[n.id]) return;
      items[n.id] = { slot: M.SLOTS.indexOf(n.item.slot) >= 0 ? n.item.slot : 'mains', name: n.item.name, desc: n.item.desc || '', node: n.id, domain: n.domain, at: k.at, key: k.id };
      order.push(n.id);
    });
    return order.map(function (id) { return items[id]; });
  }
  function avatar(world, state, lv) {
    lv = lv || M.levels.levels(world, state);
    var sig = {}, items = unlockedItems(world, state), equipped = {};
    C.domainIds(world).forEach(function (d) {
      var st = lv[d] || 0, s = world.domains[d].signature;
      var o = st ? (s.filter(function (x) { return x.stage === st; })[0] || s[st - 1]) : null;
      sig[d] = st && o ? { stage: st, name: o.name, desc: o.desc || '' } : null;
    });
    M.SLOTS.forEach(function (slot) {
      var mine = items.filter(function (i) { return i.slot === slot; });
      var chosen = state.equip && state.equip[slot] ? mine.filter(function (i) { return i.node === state.equip[slot]; })[0] : null;
      equipped[slot] = chosen || mine[mine.length - 1] || null;
    });
    return { animal: state.profile.animal, signature: sig, items: items, equipped: equipped };
  }

  /* ───── village ───── */
  function village(world, state, lv) {
    lv = lv || M.levels.levels(world, state);
    var out = {};
    C.domainIds(world).forEach(function (d) {
      var by = {};
      C.keysOf(state, { domain: d }).forEach(function (k) {
        if (!C.counts(k) || (k.type !== 'vivre' && k.type !== 'faire')) return;
        (by[k.node] = by[k.node] || []).push(k);
      });
      var stage = U.clamp(lv[d] || 1, 1, 5);
      var els = Object.keys(by).sort(function (a, b) { return world.order.indexOf(a) - world.order.indexOf(b); }).map(function (id) {
        var n = world.nodes[id], ks = by[id], viv = ks.filter(function (k) { return k.type === 'vivre'; });
        var avg = function (f) { return viv.length ? viv.reduce(function (a, k) { return a + (k[f] || 3); }, 0) / viv.length : 3; };
        var pl = avg('pleasure'), ut = avg('utility');
        var best = viv.reduce(function (t, k) { return U.trustRank(k.trust) > U.trustRank(t) ? k.trust : t; }, viv.length ? 'declare' : null);
        return {
          id: 'v-' + id, node: id, domain: d, name: (n.building && n.building.name) || n.name, desc: (n.building && n.building.desc) || n.desc || '',
          keys: ks.map(function (k) { return k.type; }).filter(function (t, i, a) { return a.indexOf(t) === i; }),
          pleasure: Math.round(pl * 10) / 10, utility: Math.round(ut * 10) / 10,
          growth: Math.round((pl - 1) / 4 * 3),          // végétation 0 à 3 (plaisir)
          floors: 1 + Math.round((ut - 1) / 4 * 2),      // bâtiment 1 à 3 niveaux (utilité)
          color: PALETTE[Math.round((pl - 1) / 4 * 3)],
          monument: viv.some(M.levels.isLong), stage: stage, trust: best, tier: n.tier, branch: n.branch
        };
      });
      var g = els.length ? els.reduce(function (a, e) { return a + e.growth; }, 0) / els.length : 0;
      out[d] = { domain: d, island: world.domains[d].island, level: lv[d] || 0, stage: stage, elements: els,
        vegetation: Math.round(g / 3 * 100) / 100, palette: PALETTE[Math.round(g)], buildings: els.filter(function (e) { return e.floors >= 2; }).length,
        monuments: els.filter(function (e) { return e.monument; }).length };
    });
    return out;
  }

  /* ───── carte ───── */
  function map(world, state, z) {
    z = z || K().zones(world, state);
    var out = {};
    C.domainIds(world).forEach(function (d) {
      var nodes = world.domains[d].nodes.map(function (id) { return K().nodeView(world, state, id, z); });
      var fog = { count: 0, byDepth: {}, byBranch: {} };
      nodes.forEach(function (v) { if (v.zone === 'unconscious') { fog.count++; fog.byDepth[v.depth] = (fog.byDepth[v.depth] || 0) + 1; fog.byBranch[v.branch] = (fog.byBranch[v.branch] || 0) + 1; } });
      out[d] = { domain: d, name: world.domains[d].name, island: world.domains[d].island, maxDepth: world.domains[d].maxDepth, nodes: nodes, fog: fog,
        glimmers: nodes.filter(function (v) { return v.glimmer; }).map(function (v) { return v.id; }),
        bridges: world.bridges.filter(function (b) { return world.nodes[b.a].domain === d || world.nodes[b.b].domain === d; })
          .filter(function (b) { return z.zone[b.a] !== 'unconscious' && z.zone[b.b] !== 'unconscious'; }) };
    });
    return out;
  }

  /* ───── salles ───── */
  function rooms(world, state, lv) {
    lv = lv || M.levels.levels(world, state);
    var out = {};
    C.domainIds(world).forEach(function (d) {
      out[d] = world.domains[d].rooms.map(function (r, i) {
        var tier = r.tier || i + 1, open = (lv[d] || 0) >= tier;
        return { domain: d, tier: tier, name: r.name, desc: r.desc || '', props: r.props || [], open: open,
          residents: open && M.residents ? M.residents.inRoom(world, d, tier).map(function (x) { return x.id; }) : [] };
      });
    });
    return out;
  }

  /* Vue complète (ce que le rendu affiche) */
  function view(world, state) {
    var z = K().zones(world, state), lv = {}, lvl = {};
    C.domainIds(world).forEach(function (d) { lvl[d] = M.levels.level(world, state, d); lv[d] = lvl[d].level; });
    return { levels: lv, levelDetail: lvl, gauges: K().gauges(world, state, z), avatar: avatar(world, state, lv), village: village(world, state, lv),
      map: map(world, state, z), rooms: rooms(world, state, lv), zones: z.zone, glimmers: Object.keys(z.glimmer) };
  }

  /* ───── instantané et différence → événements ───── */
  function snapshot(world, state) {
    var z = K().zones(world, state), lv = M.levels.levels(world, state), gs = K().gauges(world, state, z), v = village(world, state, lv), s = {
      zone: z.zone, glimmer: z.glimmer, levels: lv, gauges: {}, items: {}, village: {}, rooms: {}, keys: {}, stage: {}
    };
    C.domainIds(world).forEach(function (d) {
      var g = gs.domains[d]; s.gauges[d] = { known: g.known, conscious: g.conscious, unconscious: g.unconscious, perceived: g.perceived, ignorance: g.ignorance, ratio: g.ratio, text: g.text };
      s.stage[d] = lv[d];
      v[d].elements.forEach(function (e) { s.village[e.id] = e; });
      world.domains[d].rooms.forEach(function (r, i) { var t = r.tier || i + 1; if (lv[d] >= t) s.rooms[d + ':' + t] = { domain: d, tier: t, room: r }; });
    });
    unlockedItems(world, state).forEach(function (i) { s.items[i.node] = i; });
    state.keys.forEach(function (k) { s.keys[k.id] = { id: k.id, type: k.type, node: k.node, domain: k.domain, trust: k.trust, counts: C.counts(k) }; });
    return s;
  }
  function diff(world, a, b) {
    var ev = [], push = function (type, domain, data) { ev.push(Object.assign({ type: type, domain: domain }, data)); };
    Object.keys(b.keys).forEach(function (id) {
      var k = b.keys[id], o = a.keys[id];
      if (!o) push('key-gain', k.domain, { key: k });
      else if (o.trust !== k.trust) push('trust-upgrade', k.domain, { key: k, from: o.trust, to: k.trust });
    });
    world.order.forEach(function (id) { if (b.zone[id] === 'known' && a.zone[id] !== 'known') push('unlock-node', world.nodes[id].domain, { node: id, name: world.nodes[id].name }); });
    C.domainIds(world).forEach(function (d) {
      var rec = world.domains[d].nodes.filter(function (id) { return a.zone[id] === 'unconscious' && b.zone[id] === 'conscious'; });
      if (rec.length) push('fog-recede', d, { nodes: rec.map(function (id) { return { id: id, glimmer: !!b.glimmer[id], depth: world.nodes[id].depth }; }) });
    });
    C.domainIds(world).forEach(function (d) {
      var x = a.gauges[d], y = b.gauges[d];
      if (['known', 'conscious', 'unconscious', 'perceived', 'ignorance'].some(function (f) { return x[f] !== y[f]; })) push('ignorance-update', d, { before: x, after: y, text: y.text });
    });
    Object.keys(b.village).forEach(function (id) {
      var e = b.village[id], o = a.village[id];
      if (!o) push('village-grow', e.domain, { element: e });
      else if (o.growth !== e.growth || o.floors !== e.floors || o.stage !== e.stage) push('village-upgrade', e.domain, { element: e, from: { growth: o.growth, floors: o.floors, stage: o.stage } });
      if (e.monument && !(o && o.monument)) push('monument-raise', e.domain, { element: e });
    });
    Object.keys(b.items).forEach(function (id) { if (!a.items[id]) push('item-unlock', b.items[id].domain, { item: b.items[id] }); });
    C.domainIds(world).forEach(function (d) {
      var x = a.levels[d] || 0, y = b.levels[d] || 0;
      if (y !== x) push(y > x ? 'level-up' : 'level-down', d, { from: x, to: y, name: M.levels.LEVEL_NAMES[y] });
      if (a.stage[d] !== b.stage[d]) {
        var s = world.domains[d].signature, o = y ? (s.filter(function (q) { return q.stage === y; })[0] || s[y - 1]) : null;
        push('avatar-stage', d, { from: a.stage[d] || 0, to: y, object: o ? { stage: y, name: o.name, desc: o.desc || '' } : null });
      }
    });
    Object.keys(b.rooms).forEach(function (k) {
      if (a.rooms[k]) return;
      var r = b.rooms[k];
      push('room-open', r.domain, { tier: r.tier, room: { name: r.room.name, desc: r.room.desc || '', props: r.room.props || [] }, residents: M.residents ? M.residents.inRoom(world, r.domain, r.tier).map(function (x) { return x.id; }) : [] });
    });
    return ev;
  }

  /* ───── démarrage et actions ───── */
  var JOURNAL_MAX = 300;
  function start(world, opts) {
    var s = C.newState(opts);
    K().refreshGlimmers(world, s);
    K().recordGauges(world, s);
    return s;
  }
  // Monde.act(world, state, action, opts) → { ok, state, events, result, reason }
  // L'état d'entrée n'est pas modifié (copie), sauf opts.mutate. En cas d'échec, state est l'état d'entrée.
  function act(world, state, action, opts) {
    opts = opts || {};
    action = action || {};
    var s = opts.mutate ? state : U.clone(state), before = snapshot(world, s), r, pre = [];
    var a = action, KK = M.keys;
    switch (a.type) {
      case 'onboard':
        if (a.profile) Object.assign(s.profile, a.profile);
        var made = (a.experiences || []).map(function (e) { return KK.vivre(world, s, Object.assign({ source: 'onboarding' }, e)); });
        var bad = made.filter(function (x) { return !x.ok; });
        r = { ok: !bad.length || made.length > bad.length, keys: made.filter(function (x) { return x.ok; }).map(function (x) { return x.key; }), errors: bad.map(function (x) { return x.reason; }) };
        if (!r.ok) r.reason = r.errors.join(' · ');
        break;
      case 'profile': Object.assign(s.profile, a.patch || a.profile || {}); r = { ok: true }; break;
      case 'explore':
        if (!world.nodes[a.node]) { r = { ok: false, reason: 'Nœud inconnu' }; break; }
        s.explored[a.node] = s.explored[a.node] || {};
        s.explored[a.node][a.step || 'discover'] = C.now();
        pre.push({ type: 'node-explored', domain: world.nodes[a.node].domain, node: a.node, step: a.step || 'discover' });
        r = { ok: true };
        break;
      case 'quiz': case 'minigame': case 'savoir': r = KK.savoir(world, s, a.node, a.answers ? { answers: a.answers } : { result: a.result || a }); break;
      case 'make': case 'faire': r = KK.faire(world, s, a.node, a.artifact || a, { now: opts.now, tzOffsetMin: opts.tzOffsetMin }); break;
      case 'live': case 'vivre': r = KK.vivre(world, s, a); break;
      case 'proof': r = KK.addProof(world, s, a.key, a.proof); break;
      case 'restitution': r = KK.setRestitution(world, s, a.key, a.answers); break;
      case 'qr': r = KK.certifyQR(world, s, a.url || a.token, { now: opts.now }); break;
      case 'attest': r = KK.attest(world, s, a.key, a.attester); break;
      case 'transmit': r = KK.transmettre(world, s, a); break;
      case 'confirm-transmit': r = KK.confirmTransmit(world, s, a.key, a.by); break;
      case 'equip':
        r = unlockedItems(world, s).some(function (i) { return i.node === a.node && i.slot === a.slot; }) ? { ok: true } : { ok: false, reason: 'Accessoire non débloqué' };
        if (r.ok) s.equip[a.slot] = a.node;
        break;
      default: r = { ok: false, reason: 'Action inconnue : ' + a.type };
    }
    if (!r || !r.ok) return { ok: false, state: state, events: [], result: r, reason: r && r.reason };
    K().refreshGlimmers(world, s);
    K().recordGauges(world, s);
    var events = pre.concat(diff(world, before, snapshot(world, s))), at = C.now();
    s.evseq = s.evseq || 0;
    events.forEach(function (e) { e.seq = ++s.evseq; e.at = at; e.action = a.type; });
    s.journal = (s.journal || []).concat(events).slice(-JOURNAL_MAX);
    s.updatedAt = at;
    return { ok: true, state: s, events: events, result: r };
  }

  M.world = { PALETTE: PALETTE, avatar: avatar, village: village, map: map, rooms: rooms, view: view, unlockedItems: unlockedItems, snapshot: snapshot, diff: diff, start: start, act: act };
  M.act = act;
  M.start = start;
  M.view = view;
})(typeof window !== 'undefined' ? window : globalThis);
