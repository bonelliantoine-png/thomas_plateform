/* Monde des possibles · moteur · core.js
 * Chargement et indexation des domaines, utilitaires déterministes, état du joueur,
 * sérialisation et migrations. Script classique : expose window.Monde (sous Node, voir node.js).
 *
 * ── Forme de l'état du joueur (version 1) ─────────────────────────────────────────────
 * {
 *   version: 1,
 *   id: 'local',                    // identifiant (id claude.ai si disponible)
 *   seed: 12345,                    // graine : lueurs, recommandations, habitants
 *   createdAt: 0, updatedAt: 0,     // horodatages en ms (horloge injectable, voir setClock)
 *   seq: 0, evseq: 0,               // compteurs d'identifiants (clés) et d'événements
 *   profile: {
 *     name: '', animal: 'renard', quartier: 'Paris 11e',
 *     where: 'any',                 // 'paris' | 'idf' | 'france' | 'any' : rayon des quêtes
 *     budgetMax: null,              // en euros, null = sans limite
 *     mode: 'any',                  // 'solo' | 'groupe' | 'any'
 *     wishes: ['nature'],           // envies du moment (étiquettes libres, comparées aux tags)
 *     domains: ['trail']            // domaines d'intérêt déclarés
 *   },
 *   keys: [ {                       // une entrée par clé obtenue
 *     id: 'k1', type: 'savoir'|'faire'|'vivre'|'transmettre', node: 'trail-foret', domain: 'trail',
 *     trust: 'declare'|'etaye'|'certifie', at: 0,
 *     source: 'quiz'|'minigame'|'gpx'|'audio'|'sequencer'|'mix'|'plan'|'photo'|'onboarding'|'quete'|'qr'|'pair',
 *     score: 0.8,                   // savoir : score du défi
 *     weak: false,                  // faire : photo = étayé faible
 *     analysis: {...},              // faire : résumé de l'analyse (distance, dénivelé, tempo…)
 *     // vivre uniquement :
 *     quest: 'q-…', title: '…', pleasure: 1..5, utility: 1..5, long: false, months: 0,
 *     restitution: { lieux: '', appris: '', transmettre: '' }, proofs: [ {type, value, at} ],
 *     certifiedBy: { kind: 'qr'|'pair', id: '…', at: 0 },
 *     // transmettre uniquement :
 *     helped: { id, level }, how: 'attester'|'animer'|'fiche'
 *   } ],
 *   explored: { 'trail-foret': { discover: ts, deepen: ts } },   // marches 1 et 2, sur l'honneur
 *   glimmers: { trail: { gen: 0, ids: ['trail-ultra'] } },       // lueurs choisies (stables)
 *   usedTokens: { nonce: ts },      // jetons QR déjà utilisés (anti-rejeu)
 *   equip: { tete: 'trail-nuit' },  // accessoire choisi par emplacement (sinon le plus récent)
 *   gaugeHistory: [ { at, domain, known, conscious, unconscious, perceived, ignorance } ],
 *   journal: [ { seq, at, type, domain, ... } ]                  // derniers événements (borné)
 * }
 */
(function (root) {
  'use strict';
  var M = root.Monde = root.Monde || {};

  var STATE_VERSION = 1;
  var KEY_TYPES = ['savoir', 'faire', 'vivre', 'transmettre'];
  var TRUST = ['declare', 'etaye', 'certifie'];
  var SLOTS = ['tete', 'mains', 'dos', 'pieds', 'compagnon', 'aura'];
  // Fichiers de domaines tentés par fetchData (http) ; le bundle file:// contient tous ceux de monde/data
  var DOMAIN_FILES = ['musique', 'trail', 'plantes'];

  /* ───── utilitaires déterministes ───── */
  // Hachage FNV-1a 32 bits d'une chaîne
  function hash(str) {
    str = String(str);
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  // Générateur pseudo-aléatoire mulberry32 : rng() rend un réel dans [0, 1)
  function rng(seed) {
    var a = (typeof seed === 'number' ? seed : hash(seed)) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mix() { return hash(Array.prototype.join.call(arguments, '|')); }
  // Tirage pondéré : items [{w, ...}] ou fonction de poids
  function weightedPick(r, items, wf) {
    var tot = 0, i, w = [];
    for (i = 0; i < items.length; i++) { w[i] = Math.max(0, wf ? wf(items[i]) : items[i].w); tot += w[i]; }
    if (!items.length) return -1;
    if (tot <= 0) return Math.floor(r() * items.length);
    var x = r() * tot;
    for (i = 0; i < items.length; i++) { x -= w[i]; if (x < 0) return i; }
    return items.length - 1;
  }
  function shuffle(r, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
  function clone(o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); }
  function slug(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  // Arrondi « environ » : exact sous 20, au 5 sous 100, à la dizaine au-delà
  function about(n) { return n < 20 ? Math.round(n) : n < 100 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10; }
  function plural(n, one, many) { return n + ' ' + (n > 1 ? (many || one + 's') : one); }
  function trustRank(t) { var i = TRUST.indexOf(t); return i < 0 ? 0 : i; }

  /* ───── horloge injectable (tests déterministes) ───── */
  var clock = function () { return Date.now(); };
  function now() { return clock(); }
  function setClock(fn) { clock = typeof fn === 'function' ? fn : function () { return Date.now(); }; }

  /* ───── chargement et indexation ─────
   * load({ domains: [json, …], bridges, residents }) → world
   * world = { domains: {id: dom}, nodes: {id: node}, order: [ids], bridges: [...], bridgesByNode: {id: [...]},
   *           residents: [...] (normalisés par residents.js), issues: [messages] }
   * Chaque nœud indexé reçoit : domain, children, depth (recalculée), tier, size, ancestors. */
  function load(input) {
    input = input || {};
    var world = { domains: {}, nodes: {}, order: [], bridges: [], bridgesByNode: {}, residents: [], issues: [] };
    var issue = function (m) { world.issues.push(m); };
    var list = input.domains || [];
    if (!Array.isArray(list)) list = Object.keys(list).map(function (k) { return list[k]; });
    list.forEach(function (J) {
      if (!J || !J.domain || !J.domain.id) { issue('domaine sans domain.id ignoré'); return; }
      var d = J.domain, id = d.id;
      var dom = {
        id: id, name: d.name || id, island: d.island || '', article: d.article || null,
        signature: (d.signature || []).slice().sort(function (a, b) { return (a.stage || 0) - (b.stage || 0); }),
        rooms: (d.rooms || []).slice().sort(function (a, b) { return (a.tier || 0) - (b.tier || 0); }),
        nodes: [], roots: [], branches: {}, maxDepth: 0, totalSize: 0
      };
      world.domains[id] = dom;
      (J.nodes || []).forEach(function (raw) {
        if (!raw || !raw.id) { issue(id + ' : nœud sans id ignoré'); return; }
        if (world.nodes[raw.id]) { issue(raw.id + ' : identifiant en double ignoré'); return; }
        var n = clone(raw);
        n.domain = id;
        n.children = [];
        n.size = Number.isFinite(n.size) && n.size >= 1 ? Math.round(n.size) : 1;
        n.branch = n.branch || 'tronc';
        n.tags = Array.isArray(n.tags) ? n.tags : [];
        n.bridges = Array.isArray(n.bridges) ? n.bridges : [];
        world.nodes[n.id] = n;
        world.order.push(n.id);
        dom.nodes.push(n.id);
      });
    });
    // liens parent → enfants, profondeur recalculée, ancêtres
    world.order.forEach(function (id) {
      var n = world.nodes[id];
      if (n.parent && !world.nodes[n.parent]) { issue(id + ' : parent inconnu ' + n.parent + ', traité comme racine'); n.parent = null; }
      if (n.parent && world.nodes[n.parent].domain !== n.domain) { issue(id + ' : parent hors domaine, traité comme racine'); n.parent = null; }
      if (n.parent) world.nodes[n.parent].children.push(id);
    });
    world.order.forEach(function (id) {
      var n = world.nodes[id], anc = [], p = n.parent, guard = 0;
      while (p && guard++ < 50) { anc.push(p); p = world.nodes[p].parent; }
      if (guard >= 50) { issue(id + ' : cycle de parents'); anc = []; n.parent = null; }
      n.ancestors = anc;
      var depth = anc.length + 1;
      if (n.depth && n.depth !== depth) issue(id + ' : depth déclarée ' + n.depth + ', recalculée ' + depth);
      n.depth = depth;
      n.tier = Number.isFinite(n.tier) ? clamp(Math.round(n.tier), 1, 5) : clamp(depth, 1, 5);
      var dom = world.domains[n.domain];
      if (!n.parent) dom.roots.push(id);
      (dom.branches[n.branch] = dom.branches[n.branch] || []).push(id);
      dom.maxDepth = Math.max(dom.maxDepth, depth);
      dom.totalSize += n.size;
    });
    // ponts : bridges.json (formes tolérées) + champ nodes[].bridges
    var seen = {};
    function addBridge(a, b, text, bid, title) {
      if (!a || !b || a === b) return;
      if (!world.nodes[a] || !world.nodes[b]) { issue('pont ignoré ' + a + ' ↔ ' + b + ' (nœud inconnu)'); return; }
      var k = [a, b].sort().join('~');
      if (seen[k]) { if (text && !seen[k].text) seen[k].text = text; return; }
      var br = { id: bid || 'pont-' + slug(k), a: a, b: b, title: title || '', text: text || '' };
      seen[k] = br; world.bridges.push(br);
      (world.bridgesByNode[a] = world.bridgesByNode[a] || []).push(br);
      (world.bridgesByNode[b] = world.bridgesByNode[b] || []).push(br);
    }
    var B = input.bridges;
    if (B && !Array.isArray(B)) B = B.bridges || B.ponts || [];
    (B || []).forEach(function (x) {
      if (!x) return;
      var pair = x.nodes || x.pair || x.pairs;
      var a = x.from || x.a || x.source || (pair && pair[0]);
      var b = x.to || x.b || x.target || (pair && pair[1]);
      addBridge(a, b, x.text || x.desc || x.phrase || x.why || x.sentence || x.label || '', x.id, x.title || '');
    });
    // nodes[].bridges : identifiants de ponts (résolus par bridges.json) ou identifiants de nœuds
    var byId = {}; world.bridges.forEach(function (br) { byId[br.id] = br; });
    world.order.forEach(function (id) {
      world.nodes[id].bridges.forEach(function (o) {
        if (byId[o]) { if (byId[o].a !== id && byId[o].b !== id) issue(id + ' : pont ' + o + ' qui ne le concerne pas'); return; }
        if (world.nodes[o]) addBridge(id, o, '', null);
        else issue(id + ' : pont inconnu ' + o);
      });
    });
    // habitants (normalisés si residents.js est chargé)
    var R = input.residents;
    if (R && !Array.isArray(R)) R = R.residents || R.habitants || [];
    world.residents = (R || []).map(function (r, i) { return M.residents && M.residents.normalize ? M.residents.normalize(world, r, i) : r; });
    // salles v2 (data/rooms.json, facultatif) : ambiance, objets à toucher, aperçu depuis la brume, fusionnés dans domain.rooms
    var RX = input.rooms; if (RX && !Array.isArray(RX)) RX = RX.rooms || [];
    (RX || []).forEach(function (x) {
      var dm = x && world.domains[x.domain]; if (!dm) { if (x) issue('salle ' + x.domain + '-' + x.tier + ' : domaine inconnu'); return; }
      var rm = dm.rooms.filter(function (r) { return r.tier === x.tier; })[0];
      if (!rm) { rm = { tier: x.tier, name: x.name || 'Salle', desc: '' }; dm.rooms.push(rm); dm.rooms.sort(function (a, b) { return a.tier - b.tier; }); }
      Object.keys(x).forEach(function (k) { if (k !== 'domain' && k !== 'tier' && !(k === 'name' && rm.name)) rm[k] = x[k]; });
      (rm.objects || []).forEach(function (o) { if (o.node && !world.nodes[o.node]) issue('salle ' + x.domain + '-' + x.tier + ' : objet ' + (o.id || o.name) + ' vers un nœud inconnu ' + o.node); });
    });
    return world;
  }

  /* Accès pratiques */
  function node(world, id) { return world.nodes[id] || null; }
  function domainOf(world, id) { var n = world.nodes[id]; return n ? world.domains[n.domain] : null; }
  function domainIds(world) { return Object.keys(world.domains); }
  function quests(world, id) { var n = world.nodes[id]; return (n && n.live && Array.isArray(n.live.quests)) ? n.live.quests : []; }
  function findQuest(world, qid) {
    for (var i = 0; i < world.order.length; i++) {
      var qs = quests(world, world.order[i]);
      for (var j = 0; j < qs.length; j++) if (qs[j].id === qid) return { quest: qs[j], node: world.nodes[world.order[i]] };
    }
    return null;
  }
  // Article pour les phrases : « de la musique électronique », « du trail »
  function domainLabel(world, did) {
    var d = world.domains[did]; if (!d) return did;
    var nm = d.name.charAt(0).toLowerCase() + d.name.slice(1);
    if (d.article) return d.article + nm;
    if (/^[aeiouyéèh]/i.test(nm)) return "de l'" + nm;
    var w0 = nm.split(' ')[0];
    if (/s$/.test(w0)) return 'des ' + nm;
    return (/e$/.test(w0) ? 'de la ' : 'du ') + nm;
  }

  /* Chargement réseau (http) avec repli sur window.MondeData (bundle généré par bundle.js pour file://) */
  function fetchData(base, names) {
    base = base || '../data/';
    // N domaines : les domaines connus sont tentés, les absents sont ignorés (au moins un requis)
    names = names || DOMAIN_FILES;
    if (root.MondeData) return Promise.resolve(root.MondeData);
    var get = function (f) { return fetch(base + f + '.json').then(function (r) { if (!r.ok) throw new Error(f); return r.json(); }); };
    var opt = function (f) { return get(f).catch(function () { return null; }); };
    return Promise.all([Promise.all(names.map(opt)), opt('bridges'), opt('residents'), opt('rooms')]).then(function (r) {
      var doms = r[0].filter(function (d) { return d && d.domain; });
      if (!doms.length) throw new Error('Aucun domaine dans ' + base);
      return { domains: doms, bridges: r[1], residents: r[2], rooms: r[3] };
    });
  }

  /* ───── état du joueur ───── */
  function newState(opts) {
    opts = opts || {};
    var t = now();
    return {
      version: STATE_VERSION,
      id: opts.id || 'local',
      seed: Number.isFinite(opts.seed) ? opts.seed >>> 0 : hash(String(t)),
      createdAt: t, updatedAt: t, seq: 0, evseq: 0,
      profile: Object.assign({ name: '', animal: 'renard', quartier: '', where: 'any', budgetMax: null, mode: 'any', wishes: [], domains: [] }, opts.profile || {}),
      keys: [], explored: {}, glimmers: {}, usedTokens: {}, equip: {}, gaugeHistory: [], journal: []
    };
  }

  /* Migrations : chaque entrée transforme la version n en n+1.
   * v0 (pré-proto) : pas de champ version, clés rangées par nœud { 'trail-x': ['savoir', 'vivre'] }. */
  var MIGRATIONS = {
    0: function (s) {
      var keys = [], seq = 0;
      var old = s.keys && !Array.isArray(s.keys) ? s.keys : {};
      Object.keys(old).forEach(function (nid) {
        (old[nid] || []).forEach(function (t) {
          keys.push({ id: 'k' + (++seq), type: t, node: nid, domain: nid.split('-')[0], trust: t === 'vivre' ? 'declare' : t === 'faire' ? 'etaye' : 'certifie', at: s.updatedAt || 0, source: 'migration' });
        });
      });
      var base = newState({ id: s.id, seed: s.seed, profile: s.profile });
      base.keys = Array.isArray(s.keys) ? s.keys : keys;
      base.seq = Math.max(seq, s.seq || 0);
      base.createdAt = s.createdAt || base.createdAt;
      base.version = 1;
      return base;
    }
  };
  function migrate(s) {
    if (!s || typeof s !== 'object') return newState();
    var v = Number.isFinite(s.version) ? s.version : 0, guard = 0;
    while (v < STATE_VERSION && MIGRATIONS[v] && guard++ < 20) { s = MIGRATIONS[v](s); v = s.version; }
    // compléter les champs manquants (tolérance aux états partiels)
    var d = newState({ id: s.id, seed: s.seed });
    Object.keys(d).forEach(function (k) { if (s[k] === undefined) s[k] = d[k]; });
    s.profile = Object.assign(d.profile, s.profile || {});
    return s;
  }

  var JOURNAL_MAX = 300, HISTORY_MAX = 400;
  function serialize(state) {
    var s = clone(state);
    if (s.journal && s.journal.length > JOURNAL_MAX) s.journal = s.journal.slice(-JOURNAL_MAX);
    if (s.gaugeHistory && s.gaugeHistory.length > HISTORY_MAX) s.gaugeHistory = s.gaugeHistory.slice(-HISTORY_MAX);
    return JSON.stringify(s);
  }
  function deserialize(str) {
    var o = typeof str === 'string' ? JSON.parse(str) : clone(str);
    return migrate(o);
  }

  /* Clés : requêtes de base sur l'état */
  function keysOf(state, filter) {
    filter = filter || {};
    return (state.keys || []).filter(function (k) {
      if (k.revoked) return false;
      if (filter.node && k.node !== filter.node) return false;
      if (filter.domain && k.domain !== filter.domain) return false;
      if (filter.type && k.type !== filter.type) return false;
      return true;
    });
  }
  // Une clé « compte » si elle est valide : Transmettre n'existe qu'une fois certifiée par la personne aidée
  function counts(k) { return !k.revoked && (k.type !== 'transmettre' || k.trust === 'certifie'); }
  function nextId(state, prefix) { state.seq = (state.seq || 0) + 1; return (prefix || 'k') + state.seq; }

  M.VERSION = '0.1.0';
  M.STATE_VERSION = STATE_VERSION;
  M.DOMAIN_FILES = DOMAIN_FILES;
  M.KEY_TYPES = KEY_TYPES;
  M.TRUST = TRUST;
  M.SLOTS = SLOTS;
  M.util = { hash: hash, rng: rng, mix: mix, weightedPick: weightedPick, shuffle: shuffle, clamp: clamp, clone: clone, slug: slug, about: about, plural: plural, trustRank: trustRank };
  M.core = {
    load: load, fetchData: fetchData, node: node, domainOf: domainOf, domainIds: domainIds, quests: quests, findQuest: findQuest, domainLabel: domainLabel,
    newState: newState, migrate: migrate, MIGRATIONS: MIGRATIONS, serialize: serialize, deserialize: deserialize,
    keysOf: keysOf, counts: counts, nextId: nextId, now: now, setClock: setClock
  };
  M.load = load;
  M.newState = newState;
})(typeof window !== 'undefined' ? window : globalThis);
