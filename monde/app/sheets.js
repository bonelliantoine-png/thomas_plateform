/* Monde des possibles · proto jouable · sheets.js
 * Fiches : territoire (trois marches, quatre clés, ce que la clé débloquera), brouillard, élément de village,
 * pont, jauges détaillées, niveau d'un domaine (« ce qu'il te manque »). */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc;
  var SH = A.sheets = {};

  var RES_ICO = { video: A.ICO.video, article: A.ICO.book, podcast: A.ICO.soundOn, site: A.ICO.link, livre: A.ICO.book, outil: A.ICO.gear, cours: A.ICO.book };
  var KIND = { atelier: 'Atelier', cours: 'Cours', sortie: 'Sortie', course: 'Course', club: 'Club', evenement: 'Événement', stage: 'Stage', enligne: 'En ligne' };
  var GAME_L = { 'tap-tempo': 'Taper le tempo', waveform: 'Reconnaître une forme d’onde', 'filter-sweep': 'Régler un filtre à l’oreille', 'genre-match': 'Associer genres et descriptions',
    'step-sequencer': 'Programmer un motif', 'pace-estimate': 'Estimer un temps de course', 'pack-bag': 'Préparer son sac', 'fuel-plan': 'Plan de nutrition d’effort', 'contour-read': 'Lire les courbes de niveau',
    'plan-builder': 'Construire un plan d’entraînement', 'light-match': 'Associer plantes et lumière', 'plant-diagnose': 'Diagnostiquer une plante' };
  SH.GAME_L = GAME_L;
  var MAKE_L = { gpx: 'Trace GPX', audio: 'Fichier audio', mix: 'Mix enregistré', sequencer: 'Motif au séquenceur', plan: 'Plan rempli', photo: 'Photo', 'photo-series': 'Série de photos datées' };
  SH.MAKE_L = MAKE_L;

  function resCard(r) {
    if (!r || !r.url) return '';
    var meta = [r.source, r.minutes ? r.minutes + ' min' : '', r.lang === 'en' ? 'en anglais' : ''].filter(Boolean).join(' · ');
    return '<a class="res" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + '<span class="res-i">' + (RES_ICO[r.type] || A.ICO.link) + '</span>' +
      '<span class="res-t"><b>' + esc(r.title) + '</b><small>' + esc(meta) + (r.verified ? ' · <span class="ok-t">lien vérifié</span>' : '') + '</small></span><span class="res-x">' + A.ICO.ext + '</span></a>';
  }
  SH.resCard = resCard;
  function myKeys(id) { return M.core.keysOf(A.state, { node: id }); }
  function best(keys, type) { var b = null; keys.forEach(function (k) { if (k.type === type && M.core.counts(k) && (!b || M.util.trustRank(k.trust) > M.util.trustRank(b.trust))) b = k; }); return b; }
  SH.keyRow = function (type, got, trust, extra) {
    return '<div class="krow" data-k="' + type + '">' + K.keyChip(type, { got: !!got, trust: got ? trust : null }) + (extra || '') + '</div>';
  };
  function stars(n, label) {
    var s = '<span class="dots" role="img" aria-label="' + label + ' ' + n + ' sur 5">';
    for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
    return s + '</span>';
  }
  SH.stars = stars;
  function questCard(q, n, o) {
    o = o || {};
    var lvl = A.levelOf(n.domain), price = M.reco.priceOf(q), meta = [KIND[q.kind] || q.kind, q.where, q.org, q.price, q.mode].filter(Boolean).map(esc).join(' · ');
    var done = M.core.keysOf(A.state, { node: n.id, type: 'vivre' }).some(function (k) { return k.quest === q.id; });
    return '<div class="quest' + (done ? ' done' : '') + '"><div class="quest-t"><b>' + esc(q.title) + '</b><small>' + meta + '</small>' +
      (q.minLevel > 1 ? '<small>À partir du niveau ' + q.minLevel + (q.minLevel > lvl + 1 ? ' · un peu tôt pour toi' : '') + '</small>' : '') +
      (q.verified ? '<small class="ok-t">quête réelle vérifiée</small>' : q.note ? '<small>' + esc(q.note) + '</small>' : '') + '</div>' +
      '<div class="quest-a">' + (q.url ? '<a class="btn btn-s" href="' + esc(q.url) + '" target="_blank" rel="noopener noreferrer">Voir le site</a>' : '') +
      (done ? '<span class="pill ok">' + A.ICO.check + 'vécue</span>' : '<button class="btn btn-s btn-p" data-live="' + esc(q.id) + '">Je l’ai vécu</button>') + '</div></div>';
  }

  /* ───── fiche d'un territoire ───── */
  SH.node = function (id, o) {
    o = o || {};
    var n = A.world.nodes[id], v = A.view(), z = v.zones[id], d = n.domain, dom = A.world.domains[d];
    if (!n) return;
    if (z === 'unconscious') return SH.fog(d, id);
    var keys = myKeys(id), gl = v.glimmers.indexOf(id) >= 0, known = z === 'known';
    var branch = M.reco.branchName(A.world, d, n.branch);
    var kicker = esc(A.island(d)) + ' · palier ' + n.tier + (known ? ' · ' + esc(branch) : '') + (gl ? ' · lueur' : '');
    var title = known ? esc(n.name) : '? <span class="blur" aria-hidden="true">' + esc(M.knowledge.fuzzy(n.name)) + '</span><span class="sr">nom encore flou</span>';
    var h = A.sheetHead(kicker, title, '<span class="zpill">' + A.zsw(known ? 'known' : 'brume') + (known ? 'Connu' : 'Inconnu conscient · dans la brume') + '</span>');
    if (known) {
      h += '<p class="lead">' + esc(n.desc) + '</p>';
      var nv = M.knowledge.nodeView(A.world, A.state, id);
      if (n.children.length) h += '<p class="note">' + A.plural(n.children.length, 'sous-territoire') + ' plus loin' + (nv.opaqueGrandchildren ? ', et ' + nv.opaqueGrandchildren + ' encore dans le brouillard au-delà.' : '.') + ' Environ ' + n.size + ' niches réelles derrière ce nom.</p>';
    } else {
      h += '<p class="hint">' + esc(n.hint) + '</p><p class="note">≈ ' + n.size + ' sous-territoires se cachent derrière ce nom. Une seule clé suffit pour l’éclairer.</p>';
    }
    if (n.skills && n.skills.length && known) h += '<div class="tags">' + n.skills.map(function (s) { return '<span class="tag">' + esc(s) + '</span>'; }).join('') + '</div>';

    // les trois marches
    var ex = A.state.explored[id] || {};
    h += '<h3 class="step-h"><span class="step-n">1</span>Découvrir' + (ex.discover ? '<span class="pill ok">' + A.ICO.check + 'fait</span>' : '') + '</h3>';
    h += resCard(n.discover) + (ex.discover ? '' : '<button class="btn btn-s" id="b-disc">J’ai découvert cette ressource</button>');
    var ch = n.deepen && n.deepen.challenge, sav = best(keys, 'savoir');
    h += '<h3 class="step-h"><span class="step-n">2</span>Approfondir' + (sav ? '<span class="pill ok">' + A.ICO.check + 'défi réussi</span>' : '') + '</h3>';
    ((n.deepen && n.deepen.resources) || []).forEach(function (r) { h += resCard(r); });
    if (ch) {
      var lab = ch.type === 'quiz' ? 'Quiz · ' + ch.questions.length + ' questions · 75 % pour réussir' : 'Mini-jeu · ' + (GAME_L[ch.game] || ch.game);
      h += '<div class="chal"><div><b>Défi Savoir</b><small>' + esc(lab) + (sav ? ' · score ' + Math.round((sav.score || 1) * 100) + ' %' : '') + '</small>' + (ch.intro ? '<small>' + esc(ch.intro) + '</small>' : '') + '</div>' +
        '<button class="btn btn-p" id="b-chal">' + (sav ? 'Rejouer' : 'Relever le défi') + '</button></div>';
    }
    h += '<h3 class="step-h"><span class="step-n">3</span>Vivre</h3>';
    var qs = M.core.quests(A.world, id), lvl = A.levelOf(d), pf = A.state.profile, filt = { budgetMax: pf.budgetMax, where: pf.where, mode: pf.mode };
    var shown = o.allQuests ? qs : qs.filter(function (q) { return !M.reco.questPasses(q, filt, lvl); });
    if (!qs.length) h += '<p class="note">Pas de quête réelle recensée ici pour l’instant : tu peux déclarer ta propre expérience.</p>';
    shown.forEach(function (q) { h += questCard(q, n); });
    if (shown.length < qs.length) h += '<button class="link" id="b-allq">Voir ' + A.plural(qs.length - shown.length, 'autre quête', 'autres quêtes') + ' hors de tes filtres (budget, lieu, seul ou à plusieurs)</button>';
    h += '<button class="btn btn-s" id="b-own">Déclarer une autre expérience ici</button>';

    // les quatre clés
    h += '<h3>Tes clés sur ce territoire</h3><div class="keys">';
    h += SH.keyRow('savoir', sav, sav && sav.trust, sav ? '<small>' + (sav.source === 'quiz' ? 'quiz' : 'mini-jeu') + ' réussi</small>' : ch ? '<button class="link" data-go="chal">Relever le défi</button>' : '');
    var fai = best(keys, 'faire');
    if (n.make) h += SH.keyRow('faire', fai, fai && fai.trust, '<small>' + esc(MAKE_L[n.make.type] || n.make.type) + ' · ' + esc(n.make.label || '') + (fai && fai.weak ? ' · preuve faible' : '') + '</small>' + (fai ? '' : '<button class="link" data-go="faire">Produire</button>'));
    var viv = keys.filter(function (k) { return k.type === 'vivre'; });
    h += SH.keyRow('vivre', viv.length, viv.length ? viv.reduce(function (t, k) { return M.util.trustRank(k.trust) > M.util.trustRank(t) ? k.trust : t; }, 'declare') : null,
      viv.length ? '<small>' + A.plural(viv.length, 'expérience') + '</small>' : '<small>une expérience réelle, déclarée, étayée ou certifiée</small>');
    viv.forEach(function (k) {
      h += '<div class="exp"><div><b>' + esc(k.title) + '</b><small>' + A.fmtDate(k.at) + ' · plaisir ' + k.pleasure + ' sur 5 · utilité ' + k.utility + ' sur 5' + (k.long ? ' · longue (' + (k.months || 1) + ' mois)' : '') + '</small></div>' + K.trustChip(k.trust) +
        (k.trust !== 'certifie' ? '<button class="btn btn-s" data-up="' + k.id + '">' + (k.trust === 'declare' ? 'Étayer ou faire certifier' : 'Faire certifier') + '</button>' : '<small class="ok-t">' + (k.certifiedBy && k.certifiedBy.kind === 'pair' ? 'attestée par ' + esc(k.certifiedBy.name || 'un pair') + (k.certifiedBy.fictional ? ' (habitant fictif)' : '') : 'certifiée par l’hôte') + '</small>') + '</div>';
    });
    var tra = keys.filter(function (k) { return k.type === 'transmettre'; });
    h += SH.keyRow('transmettre', tra.some(M.core.counts), 'certifie', tra.length ? '<small>' + tra.map(function (k) { return 'aide à ' + esc(k.helped.name) + (k.trust === 'certifie' ? ' (confirmée)' : ' (en attente de confirmation)'); }).join(', ') + '</small>' :
      known && lvl >= 2 ? '<button class="link" data-go="transmettre">Aider un habitant du niveau ' + (lvl - 1) + '</button>' : '<small>' + (known ? 'possible à partir du niveau 2 dans ce domaine' : 'quand ce territoire sera connu') + '</small>');
    h += '</div>';

    // ce que la clé débloquera
    var un = [];
    if (n.item) un.push('<li>' + K.itemIcon(A.itemFor(n.item)) + '<span><b>Accessoire · ' + esc(K.SLOT_LABELS[n.item.slot] || n.item.slot) + '</b>' + esc(n.item.name) + (n.item.desc ? '<small>' + esc(n.item.desc) + '</small>' : '') + '<small>avec une clé Vivre ou Faire</small></span></li>');
    if (n.building) un.push('<li><svg class="mini-v" viewBox="-30 -50 60 56" aria-hidden="true">' + K.village({ kind: 'utilite', level: 2, domain: d }) + '</svg><span><b>Élément de village</b>' + esc(n.building.name) + (n.building.desc ? '<small>' + esc(n.building.desc) + '</small>' : '') + '<small>coloré par ton plaisir, construit par ton utilité</small></span></li>');
    var reveal = n.children.filter(function (c) { return v.zones[c] === 'unconscious'; }).length + (A.world.bridgesByNode[id] || []).filter(function (b) { var oth = b.a === id ? b.b : b.a; return v.zones[oth] === 'unconscious'; }).length;
    if (!known && reveal) un.push('<li><span class="mini-fog">' + A.zsw('fog') + '</span><span><b>Le brouillard recule</b>' + A.plural(reveal, 'territoire voisin sort', 'territoires voisins sortent') + ' de la brume.</span></li>');
    if (un.length) h += '<h3>Ce que la clé débloquera</h3><ul class="unlocks">' + un.join('') + '</ul>';
    var brs = (A.world.bridgesByNode[id] || []);
    if (brs.length) {
      h += '<h3>Ponts depuis ce territoire</h3>' + brs.map(function (b) {
        var oth = A.world.nodes[b.a === id ? b.b : b.a], oz = v.zones[oth.id];
        return '<div class="bridge-c"><b>' + esc(b.title || 'Un pont') + '</b><small>' + esc(b.text) + '</small><small>vers ' + esc(A.island(oth.domain)) + ' · ' + (oz === 'known' ? esc(oth.name) : oz === 'conscious' ? 'un territoire dans la brume' : 'un territoire encore sous le brouillard') + '</small>' +
          (oz !== 'unconscious' ? '<button class="link" data-goto="' + oth.id + '">Voir l’autre rive</button>' : '') + '</div>';
      }).join('');
    }
    var sh = A.openSheet(h, { cls: 'node-sheet' });
    A.map.select(id);
    if (A.current === 'map' && !o.noFly) A.map.flyToNode(id, 2.4);
    // gestes
    var b;
    if ((b = $('#b-disc', sh))) b.onclick = function () { A.commit({ type: 'explore', node: id, step: 'discover' }, { silent: true }).then(function () { A.toast('<b>Marche 1 franchie</b> · sur l’honneur. Le défi t’attend dans « Approfondir ».'); SH.node(id, { noFly: true }); }); };
    $$('.res', sh).forEach(function (a) { a.addEventListener('click', function () { if (!ex.discover && a === $('.res', sh)) setTimeout(function () { A.commit({ type: 'explore', node: id, step: 'discover' }, { silent: true }); }, 50); }); });
    if ((b = $('#b-chal', sh))) b.onclick = function () { A.games.open(id); };
    if ((b = $('#b-allq', sh))) b.onclick = function () { SH.node(id, { allQuests: true, noFly: true }); };
    if ((b = $('#b-own', sh))) b.onclick = function () { A.flows.vivre(id, null); };
    $$('[data-live]', sh).forEach(function (x) { x.onclick = function () { A.flows.vivre(id, x.getAttribute('data-live')); }; });
    $$('[data-up]', sh).forEach(function (x) { x.onclick = function () { A.flows.upgrade(x.getAttribute('data-up')); }; });
    $$('[data-go]', sh).forEach(function (x) { x.onclick = function () { var g = x.getAttribute('data-go'); if (g === 'chal') A.games.open(id); else if (g === 'faire') A.flows.faire(id); else A.flows.transmettre(id); }; });
    $$('[data-goto]', sh).forEach(function (x) { x.onclick = function () { SH.node(x.getAttribute('data-goto')); }; });
  };

  /* ───── le brouillard ───── */
  SH.fog = function (d, nodeId) {
    var v = A.view(), g = d ? v.gauges.domains[d] : v.gauges.global, where = d ? esc(A.island(d)) : 'ton monde';
    var h = A.sheetHead('Inconnu inconscient', 'Le brouillard', '<span class="zpill">' + A.zsw('fog') + 'Brouillard opaque</span>');
    if (nodeId) {
      var n = A.world.nodes[nodeId], q = A.$('#search-in') ? A.$('#search-in').value : '';
      h += '<p class="hint">Ta recherche touche un territoire encore invisible.</p><p>Il se trouve quelque part sous la brume de ' + esc(A.island(n.domain)) + ', au palier ' + n.tier + '. Tu n’en verras le nom qu’en éclairant un territoire voisin.</p>';
    } else h += '<p class="hint">Ce que tu ne sais pas encore que tu ignores.</p>';
    h += '<p>Sous la brume de ' + where + ' : environ <b>' + A.num(A.about(g.weighted.unconscious)) + '</b> sous-territoires répartis sur ' + A.plural(g.unconscious, 'territoire') + ' dont tu ne vois que la masse, le contour des îles et le relief deviné.</p>' +
      '<p>Il recule quand une clé éclaire un territoire voisin. Plus tu en sais, plus il paraît grand : chaque territoire éclairé révèle ses propres profondeurs.</p>';
    var lu = v.glimmers.filter(function (id) { return !d || A.world.nodes[id].domain === d; });
    if (lu.length) h += '<h3>Des lueurs percent la brume</h3>' + lu.map(function (id) { var n = A.world.nodes[id]; return '<button class="row-b" data-id="' + id + '">' + A.zsw('brume') + '<span><b>? · ' + esc(n.hint) + '</b><small>' + esc(A.island(n.domain)) + ' · palier ' + n.tier + ' · ≈ ' + n.size + '</small></span></button>'; }).join('');
    var sh = A.openSheet(h);
    $$('.row-b', sh).forEach(function (b) { b.onclick = function () { SH.node(b.getAttribute('data-id')); }; });
  };

  /* ───── élément de village ───── */
  SH.element = function (e) {
    var n = A.world.nodes[e.node], viv = M.core.keysOf(A.state, { node: e.node }).filter(function (k) { return k.type === 'vivre' || k.type === 'faire'; });
    var kind = e.monument ? 'Monument · expérience longue' : e.floors >= 2 ? 'Bâtiment · né de l’utilité' : 'Élément · né du plaisir';
    var h = A.sheetHead(esc(A.short(e.domain)) + ' · ' + kind, esc(e.name), '') +
      '<div class="el-pic"><svg viewBox="-60 -110 120 120" aria-hidden="true">' + A.map.elementSvg(e) + '</svg></div>' +
      (e.desc ? '<p>' + esc(e.desc) + '</p>' : '') +
      '<p class="note">Posé par « ' + esc(n.name) + ' ». La végétation pousse avec le plaisir, le bâtiment monte avec l’utilité, et tout grandit avec ton niveau dans le domaine (stade ' + e.stage + ').</p>' +
      '<div class="pu"><span>Plaisir ' + stars(Math.round(e.pleasure), 'Plaisir') + '</span><span>Utilité ' + stars(Math.round(e.utility), 'Utilité') + '</span></div>' +
      '<h3>Ce qu’il raconte</h3><ul class="story">' + viv.map(function (k) {
        return '<li>' + K.keyIcon(k.type, { got: true }) + '<span><b>' + esc(k.type === 'vivre' ? k.title : 'Production : ' + (MAKE_L[k.source] || k.source)) + '</b><small>' + A.fmtDate(k.at) + (k.type === 'vivre' ? ' · plaisir ' + k.pleasure + ' · utilité ' + k.utility + (k.long ? ' · ' + (k.months || 1) + ' mois' : '') : '') + '</small>' +
          (k.restitution && k.restitution.appris ? '<small>« ' + esc(k.restitution.appris) + ' »</small>' : '') + '</span>' + K.trustChip(k.trust) + '</li>';
      }).join('') + '</ul><button class="btn btn-s" id="b-el-node">Voir le territoire</button>';
    var sh = A.openSheet(h);
    $('#b-el-node', sh).onclick = function () { A.show('map'); SH.node(e.node); };
  };

  /* ───── pont ───── */
  SH.bridge = function (bid) {
    var b = A.world.bridges.filter(function (x) { return x.id === bid; })[0]; if (!b) return;
    var v = A.view(), ends = [b.a, b.b].map(function (id) { var n = A.world.nodes[id]; return { id: id, n: n, z: v.zones[id] }; });
    var h = A.sheetHead('Pont surprise entre deux îles', esc(b.title || 'Un pont'), '') + '<p class="lead">' + esc(b.text) + '</p>' +
      ends.map(function (x) { return '<button class="row-b" data-id="' + x.id + '">' + A.zsw(x.z === 'known' ? 'known' : 'brume') + '<span><b>' + (x.z === 'known' ? esc(x.n.name) : '? · ' + esc(x.n.hint)) + '</b><small>' + esc(A.island(x.n.domain)) + '</small></span></button>'; }).join('');
    var sh = A.openSheet(h);
    $$('.row-b', sh).forEach(function (x) { x.onclick = function () { SH.node(x.getAttribute('data-id')); }; });
  };

  /* ───── jauges détaillées ───── */
  function spark(domain) {
    var h = (A.state.gaugeHistory || []).filter(function (e) { return e.domain === domain; });
    if (h.length < 2) return '';
    var W = 260, H = 54, mk = Math.max.apply(null, h.map(function (e) { return e.ignorance; })) || 1, mn = Math.max.apply(null, h.map(function (e) { return e.known; })) || 1;
    var px = function (i) { return (i / (h.length - 1) * (W - 8) + 4).toFixed(1); };
    var line = function (fn, mx) { return h.map(function (e, i) { return (i ? 'L' : 'M') + px(i) + ' ' + (H - 4 - fn(e) / mx * (H - 10)).toFixed(1); }).join(''); };
    return '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Évolution : connus de ' + h[0].known + ' à ' + h[h.length - 1].known + ', ignorance mesurée de ' + h[0].ignorance + ' à ' + h[h.length - 1].ignorance + '">' +
      '<path d="' + line(function (e) { return e.ignorance; }, mk) + '" fill="none" stroke="var(--z-brume-ink)" stroke-width="2" stroke-dasharray="4 3"/><path d="' + line(function (e) { return e.known; }, mn) + '" fill="none" stroke="var(--z-known)" stroke-width="2.4"/></svg>' +
      '<div class="spark-k"><span><i class="sk-k"></i>connus</span><span><i class="sk-i"></i>ignorance mesurée</span></div>';
  }
  SH.gauges = function () {
    var v = A.view(), g = v.gauges.global, ev = M.knowledge.evolution(A.world, A.state, '*');
    var h = A.sheetHead('Mesurer son ignorance', 'Ce que tu connais, ce que tu devines', '') +
      '<p class="lead">' + esc(g.text) + '</p>' + A.map.gaugeBar(g) + (ev ? '<p class="note">' + esc(ev.text) + '</p>' + spark('*') : '') +
      A.domains().map(function (d) {
        var gd = v.gauges.domains[d], e = M.knowledge.evolution(A.world, A.state, d);
        return '<div class="gdom"><h3 style="--c:' + A.ink(d) + '">' + esc(A.island(d)) + ' <small>niveau ' + (v.levels[d] || 0) + '</small></h3><p>' + esc(gd.text) + '</p>' + A.map.gaugeBar(gd) +
          '<div class="gauge-k"><span>' + A.zsw('known') + gd.known + ' connus</span><span>' + A.zsw('brume') + gd.conscious + ' dans la brume</span><span>' + A.zsw('fog') + '≈ ' + A.num(A.about(gd.weighted.unconscious)) + ' sous le brouillard</span></div>' +
          (e && e.deltaKnown ? '<p class="note">' + esc(e.text) + '</p>' : '') + '<button class="link" data-lv="' + d + '">Ce qu’il te manque pour le niveau ' + Math.min(5, (v.levels[d] || 0) + 1) + '</button></div>';
      }).join('') +
      '<p class="note">Connu : au moins une clé. Dans la brume : tu sais que ça existe, tu en vois la taille et un indice. Brouillard : tu n’en vois que la masse.</p>';
    var sh = A.openSheet(h);
    $$('[data-lv]', sh).forEach(function (b) { b.onclick = function () { SH.level(b.getAttribute('data-lv')); }; });
  };

  /* ───── niveau d'un domaine ───── */
  SH.levelHtml = function (d) {
    var lv = M.levels.level(A.world, A.state, d), ms = M.levels.missing(A.world, A.state, d), T = M.levels.THRESHOLDS, h = '';
    h += '<div class="lvbar" role="img" aria-label="Niveau ' + lv.level + ' sur 5">' + [1, 2, 3, 4, 5].map(function (k) { return '<span class="' + (k <= lv.level ? 'on' : '') + '"><b>' + k + '</b><small>' + M.levels.LEVEL_NAMES[k] + '</small></span>'; }).join('') + '</div>';
    if (ms.complete) return h + '<p class="lead">Tu es référent : tu peux attester les expériences des autres et transmettre.</p>';
    h += '<h3>Pour le niveau ' + ms.next + ' · ' + esc(ms.nextName) + '</h3>';
    if (lv.capped) h += '<p class="cap">Sans preuve, ton niveau reste au niveau 2. Une expérience étayée (photo, billet, dossard, lien de résultats) ou certifiée suffit à lever ce plafond : les clés que tu as déjà comptent alors toutes.</p>';
    h += '<ul class="missing">' + ms.items.map(function (it) {
      var lab = it.type === 'known' ? 'Territoires connus' : it.type === 'vivreEtaye' ? 'Expérience étayée' : it.type === 'vivreCertifie' ? 'Expérience certifiée' : 'Clé ' + A.KEYL[it.type];
      var ico = A.KEYL[it.type] ? K.keyIcon(it.type) : it.type === 'known' ? A.zsw('known') : K.trustIcon(it.type === 'vivreEtaye' ? 'etaye' : 'certifie');
      var sub = (it.nodes || []).map(function (x) { return '<button class="chip-b" data-goto="' + x.id + '">' + (x.name ? esc(x.name) : x.zone === 'conscious' ? '« ? » dans la brume' : 'sous le brouillard') + '</button>'; }).join('') +
        (it.upgrade || []).slice(0, 3).map(function (x) { return '<button class="chip-b" data-up="' + x.key + '">' + esc(x.name) + ' · ' + A.TRUSTL[x.trust] + '</button>'; }).join('');
      return '<li>' + ico + '<span><b>' + lab + ' : ' + it.have + ' sur ' + it.need + '</b>' + (sub ? '<span class="chips">' + sub + '</span>' : '') + '</span></li>';
    }).join('') + '</ul>';
    var t = T[ms.next];
    h += '<details class="rules"><summary>Le panier de clés de chaque niveau</summary><table><thead><tr><th>Niveau</th><th>Savoir</th><th>Faire</th><th>Vivre</th><th>Transm.</th><th>Confiance</th></tr></thead><tbody>' +
      [1, 2, 3, 4, 5].map(function (k) { var x = T[k]; return '<tr' + (k === ms.next ? ' class="cur"' : '') + '><td>' + k + ' · ' + x.name + '</td><td>' + x.savoir + '</td><td>' + x.faire + '</td><td>' + x.vivre + '</td><td>' + x.transmettre + '</td><td>' + (x.known ? x.known + ' connus' : x.vivreCertifie ? x.vivreCertifie + ' certifiée' + (x.vivreCertifie > 1 ? 's' : '') : x.vivreEtaye ? '1 étayée' : 'déclaratif') + '</td></tr>'; }).join('') +
      '</tbody></table><p class="note">Les clés comptent sur les territoires du palier juste en dessous ou plus profonds. Une expérience longue restituée compte double.</p></details>';
    return h;
  };
  SH.bindLevel = function (root) {
    $$('[data-goto]', root).forEach(function (b) { b.onclick = function () { A.show('map'); A.map.goto(b.getAttribute('data-goto')); }; });
    $$('[data-up]', root).forEach(function (b) { b.onclick = function () { A.flows.upgrade(b.getAttribute('data-up')); }; });
  };
  SH.level = function (d) {
    var lv = A.levelOf(d);
    var sh = A.openSheet(A.sheetHead(esc(A.island(d)), 'Niveau ' + lv + ' · ' + M.levels.LEVEL_NAMES[lv], '') + SH.levelHtml(d));
    SH.bindLevel(sh);
  };
})();
