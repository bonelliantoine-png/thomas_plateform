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
      (q.verified ? '<small class="ok-t">quête réelle vérifiée</small>' : '') + (q.note ? '<small>' + esc(q.note) + '</small>' : '') + '</div>' +
      '<div class="quest-a">' + (q.url ? '<a class="btn btn-s" href="' + esc(q.url) + '" target="_blank" rel="noopener noreferrer">Voir le site</a>' : '') +
      (done ? '<span class="pill ok">' + A.ICO.check + 'vécue</span>' : '<button class="btn btn-s btn-p" data-live="' + esc(q.id) + '">Je l’ai vécu</button>') + '</div></div>';
  }

  /* ───── fiche d'un territoire (v2) ─────
   * En haut : nom, zone, une phrase. Puis UNE prochaine marche mise en avant (une action principale).
   * Le reste est replié : les trois marches, tes clés ici, ce que la clé débloquera, les ponts.
   * Les clés Faire et Transmettre et les preuves n'apparaissent qu'une fois ouvertes par la progression. */
  function nextStep(n, keys, ex, known) {
    var sav = best(keys, 'savoir'), viv = keys.filter(function (k) { return k.type === 'vivre'; }), fai = best(keys, 'faire');
    var ch = n.deepen && n.deepen.challenge;
    if (!sav && ch) return 'savoir';
    if (!viv.length && M.core.quests(A.world, n.id).length) return 'vivre';
    if (A.has('proofs') && viv.some(function (k) { return k.trust === 'declare'; })) return 'proof';
    if (A.has('faire') && n.make && !fai) return 'faire';
    if (!viv.length) return 'vivre';
    return 'done';
  }
  function fold(id, title, body, open) {
    return '<details class="fold" data-fold="' + id + '"' + (open ? ' open' : '') + '><summary><span>' + title + '</span>' + A.ICO.next + '</summary><div class="fold-b">' + body + '</div></details>';
  }
  SH.node = function (id, o) {
    o = o || {};
    var n = A.world.nodes[id], v = A.view(), z = v.zones[id];
    if (!n) return;
    var d = n.domain;
    if (z === 'unconscious') return SH.fog(d, id);
    if (A.map.onIsland && !A.map.onIsland(d) && z !== 'known') return SH.island(d);
    var keys = myKeys(id), gl = v.glimmers.indexOf(id) >= 0, known = z === 'known';
    var branch = M.reco.branchName(A.world, d, n.branch);
    var kicker = esc(A.island(d)) + ' · palier ' + n.tier + (known ? ' · ' + esc(branch) : '') + (gl ? ' · lueur' : '');
    var title = known ? esc(n.name) : '? <span class="blur" aria-hidden="true">' + esc(M.knowledge.fuzzy(n.name)) + '</span><span class="sr">nom encore flou</span>';
    var wished = A.wish && A.wish.has ? A.wish.has(id) : false;
    var h = A.sheetHead(kicker, title, '<span class="zpill">' + A.zsw(known ? 'known' : 'brume') + (known ? 'Connu' : 'Dans la brume') + '</span>');
    h += known ? '<p class="lead">' + esc(n.desc) + '</p>' : '<p class="hint">' + esc(n.hint) + '</p><p class="note">≈ ' + n.size + ' sous-territoires derrière ce nom.</p>';

    var ex = A.state.explored[id] || {}, ch = n.deepen && n.deepen.challenge, sav = best(keys, 'savoir'), fai = best(keys, 'faire');
    var viv = keys.filter(function (k) { return k.type === 'vivre'; });
    var qs = M.core.quests(A.world, id), lvl = A.levelOf(d), pf = A.state.profile, filt = { budgetMax: pf.budgetMax, where: pf.where, mode: pf.mode };
    var okQs = qs.filter(function (q) { return !M.reco.questPasses(q, filt, lvl); });
    var step = o.focus === 'vivre' ? 'vivre' : o.focus === 'faire' && A.has('faire') && n.make ? 'faire' : o.focus === 'challenge' && ch ? 'savoir' : nextStep(n, keys, ex, known);
    var chLab = ch ? (ch.type === 'quiz' ? 'Quiz · ' + ch.questions.length + ' questions' : 'Mini-jeu · ' + (GAME_L[ch.game] || ch.game)) : '';

    // la prochaine marche
    var nx = '<section class="next" data-step="' + step + '">';
    if (step === 'savoir') {
      nx += '<div class="next-k">' + K.keyIcon('savoir', { got: false }) + '<span>Prochaine marche · Savoir</span></div><h3 class="next-t">' + (known ? 'Approfondir avec un défi' : 'Éclairer ce territoire') + '</h3>' +
        '<p class="note">' + esc(chLab) + (ch.type === 'quiz' ? ' · 3 bonnes réponses sur 4 suffisent' : '') + '</p>' +
        '<button class="btn btn-p btn-l" id="b-chal">Relever le défi</button>' +
        (n.discover && !ex.discover ? '<p class="note prep">Pour te préparer, si tu veux :</p>' + resCard(n.discover) : '');
    } else if (step === 'vivre') {
      var q0 = okQs[0] || qs[0];
      nx += '<div class="next-k">' + K.keyIcon('vivre', { got: false }) + '<span>Prochaine marche · Vivre</span></div><h3 class="next-t">Le vivre pour de vrai</h3>' +
        (q0 ? questCard(q0, n) : '<p class="note">Pas de quête réelle recensée ici : raconte ta propre expérience.</p>') +
        '<button class="btn ' + (q0 ? 'btn-s' : 'btn-p btn-l') + '" id="b-own">' + (q0 ? 'J’ai vécu autre chose ici' : 'Raconter mon expérience') + '</button>';
    } else if (step === 'proof') {
      var kd = viv.filter(function (k) { return k.trust === 'declare'; })[0];
      nx += '<div class="next-k">' + K.trustChip('etaye') + '<span>Prochaine marche · Preuve</span></div><h3 class="next-t">Étayer « ' + esc(kd.title) + ' »</h3>' +
        '<p class="note">Une photo, un billet, un dossard ou un lien de résultats. Sans preuve, un domaine plafonne au niveau 2.</p><button class="btn btn-p btn-l" data-up="' + kd.id + '">Ajouter une preuve</button>';
    } else if (step === 'faire') {
      nx += '<div class="next-k">' + K.keyIcon('faire', { got: false }) + '<span>Prochaine marche · Faire</span></div><h3 class="next-t">' + esc(n.make.label || 'Produire') + '</h3>' +
        '<p class="note">' + esc(MAKE_L[n.make.type] || n.make.type) + ' · analysé dans ton navigateur, rien n’est envoyé.</p><button class="btn btn-p btn-l" data-go="faire">Produire</button>';
    } else {
      var kid = n.children.filter(function (c) { return v.zones[c] === 'conscious'; })[0];
      nx += '<div class="next-k">' + A.ICO.check + '<span>Ce territoire est à toi</span></div><p class="note">Tu y as déjà ce qu’il y a à prendre pour l’instant.</p>' +
        (kid ? '<button class="btn btn-p" data-goto="' + kid + '">Aller au « ? » suivant</button>' : '<button class="btn btn-p" id="b-near">Revenir à la carte</button>');
    }
    nx += '</section>';
    h += nx;
    h += known ? A.tip('connu', 'Territoire <b>connu</b> : tu y as au moins une clé. Ses voisins sortent de la brume.') : A.tip('brume', 'Un « ? » est un territoire que tu devines sans le connaître. <b>Une seule clé</b> suffit pour l’éclairer.');
    if (A.wish) h += '<button class="link wish" id="b-wish" aria-pressed="' + wished + '">' + A.ICO.heart + (wished ? 'Dans tes envies' : 'Garder dans mes envies') + '</button>';

    // les trois marches (repliées)
    var steps = '<h4 class="step-h"><span class="step-n">1</span>Découvrir' + (ex.discover ? '<span class="pill ok">' + A.ICO.check + 'fait</span>' : '') + '</h4>' + resCard(n.discover) + (ex.discover ? '' : '<button class="btn btn-s" id="b-disc">J’ai découvert cette ressource</button>');
    steps += '<h4 class="step-h"><span class="step-n">2</span>Approfondir' + (sav ? '<span class="pill ok">' + A.ICO.check + 'défi réussi</span>' : '') + '</h4>';
    ((n.deepen && n.deepen.resources) || []).forEach(function (r) { steps += resCard(r); });
    if (ch && step !== 'savoir') steps += '<div class="chal"><div><b>Défi Savoir</b><small>' + esc(chLab) + (sav ? ' · score ' + Math.round((sav.score || 1) * 100) + ' %' : '') + '</small></div><button class="btn btn-s" id="b-chal">' + (sav ? 'Rejouer' : 'Relever le défi') + '</button></div>';
    steps += '<h4 class="step-h"><span class="step-n">3</span>Vivre</h4>';
    var shownQ = o.allQuests ? qs : okQs;
    if (!qs.length) steps += '<p class="note">Pas de quête réelle recensée ici pour l’instant.</p>';
    shownQ.forEach(function (q) { if (!(step === 'vivre' && q === (okQs[0] || qs[0]))) steps += questCard(q, n); });
    if (shownQ.length < qs.length) steps += '<button class="link" id="b-allq">Voir ' + A.plural(qs.length - shownQ.length, 'autre quête', 'autres quêtes') + ' hors de tes filtres</button>';
    if (step !== 'vivre') steps += '<button class="btn btn-s" id="b-own">Déclarer une expérience ici</button>';
    h += fold('steps', 'Les trois marches', steps, o.allQuests);

    // tes clés ici (seulement les clés ouvertes par la progression)
    var kr = SH.keyRow('savoir', sav, sav && sav.trust, sav ? '<small>' + (sav.source === 'quiz' ? 'quiz' : 'mini-jeu') + ' réussi</small>' : ch ? '<small>un défi dans l’app</small>' : '');
    if (n.make && (A.has('faire') || fai)) kr += SH.keyRow('faire', fai, fai && fai.trust, '<small>' + esc(MAKE_L[n.make.type] || n.make.type) + (fai && fai.weak ? ' · preuve faible' : '') + '</small>' + (fai ? '' : '<button class="link" data-go="faire">Produire</button>'));
    kr += SH.keyRow('vivre', viv.length, viv.length ? viv.reduce(function (t, k) { return M.util.trustRank(k.trust) > M.util.trustRank(t) ? k.trust : t; }, 'declare') : null,
      viv.length ? '<small>' + A.plural(viv.length, 'expérience') + '</small>' : '<small>une expérience réelle</small>');
    viv.forEach(function (k) {
      kr += '<div class="exp"><div><b>' + esc(k.title) + '</b><small>' + A.fmtDate(k.at) + ' · plaisir ' + k.pleasure + ' sur 5 · utilité ' + k.utility + ' sur 5' + (k.long ? ' · longue (' + (k.months || 1) + ' mois)' : '') + '</small></div>' + K.trustChip(k.trust) +
        (k.trust !== 'certifie' && A.has('proofs') && !(step === 'proof' && viv.filter(function (x) { return x.trust === 'declare'; })[0] === k) ? '<button class="btn btn-s" data-up="' + k.id + '">' + (k.trust === 'declare' ? 'Étayer ou faire certifier' : 'Faire certifier') + '</button>' :
          k.trust === 'certifie' ? '<small class="ok-t">' + (k.certifiedBy && k.certifiedBy.kind === 'pair' ? 'attestée par ' + esc(k.certifiedBy.name || 'un pair') + (k.certifiedBy.fictional ? ' (habitant fictif)' : '') : 'certifiée par l’hôte') + '</small>' : '') + '</div>';
    });
    var tra = keys.filter(function (k) { return k.type === 'transmettre'; });
    if (A.has('transmit') || tra.length) kr += SH.keyRow('transmettre', tra.some(M.core.counts), 'certifie', tra.length ? '<small>' + tra.map(function (k) { return 'aide à ' + esc(k.helped.name) + (k.trust === 'certifie' ? ' (confirmée)' : ' (en attente)'); }).join(', ') + '</small>' :
      known && lvl >= 2 ? '<button class="link" data-go="transmettre">Aider un habitant du niveau ' + (lvl - 1) + '</button>' : '<small>' + (known ? 'à partir du niveau 2 dans ce domaine' : 'quand ce territoire sera connu') + '</small>');
    h += fold('keys', 'Tes clés ici' + (keys.filter(M.core.counts).length ? ' · ' + keys.filter(M.core.counts).length : ''), '<div class="keys">' + kr + '</div>', false);

    // ce que la clé débloquera
    var un = [];
    if (n.item) un.push('<li>' + A.itemIco(n.item) + '<span><b>Accessoire · ' + esc(K.SLOT_LABELS[n.item.slot] || n.item.slot) + '</b>' + esc(n.item.name) + '<small>avec une clé Vivre' + (A.has('faire') ? ' ou Faire' : '') + '</small></span></li>');
    if (n.building) un.push('<li><svg class="mini-v" viewBox="-30 -50 60 56" aria-hidden="true">' + K.village({ kind: 'utilite', level: 2, domain: d }) + '</svg><span><b>Élément de village</b>' + esc(n.building.name) + '<small>coloré par ton plaisir, construit par ton utilité</small></span></li>');
    var reveal = n.children.filter(function (c) { return v.zones[c] === 'unconscious'; }).length;
    if (!known && reveal) un.push('<li><span class="mini-fog">' + A.zsw('fog') + '</span><span><b>Le brouillard recule</b>' + A.plural(reveal, 'territoire voisin sort', 'territoires voisins sortent') + ' de la brume.</span></li>');
    if (un.length) h += fold('unlocks', 'Ce que ça débloque', '<ul class="unlocks">' + un.join('') + '</ul>', false);
    var brs = A.has('bridges') ? (A.world.bridgesByNode[id] || []) : [];
    if (brs.length) {
      h += fold('bridges', 'Ponts vers d’autres îles', brs.map(function (b) {
        var oth = A.world.nodes[b.a === id ? b.b : b.a], oz = v.zones[oth.id], oi = !A.map.onIsland || A.map.onIsland(oth.domain);
        return '<div class="bridge-c"><b>' + esc(b.title || 'Un pont') + '</b><small>' + esc(b.text) + '</small><small>vers ' + (oi ? esc(A.island(oth.domain)) + ' · ' + (oz === 'known' ? esc(oth.name) : oz === 'conscious' ? 'un territoire dans la brume' : 'un territoire sous le brouillard') : 'une île encore sans nom') + '</small>' +
          (oz !== 'unconscious' && oi ? '<button class="link" data-goto="' + oth.id + '">Voir l’autre rive</button>' : '') + '</div>';
      }).join(''), false);
    }
    var sh = A.openSheet(h, { cls: 'node-sheet' });
    A.bindTips(sh);
    A.map.select(id); if (A.map.clearCue) A.map.clearCue();
    if (A.current === 'map' && !o.noFly) A.map.flyToNode(id, 2.4);
    if (!A.seen('act:sheet')) A.markSeen('act:sheet');
    if (o.focus) setTimeout(function () { var nb = $('.next .btn-p', sh); if (nb) { nb.focus({ preventScroll: true }); nb.classList.add('glow'); } }, 120);
    // gestes
    var b;
    if ((b = $('#b-disc', sh))) b.onclick = function () { A.commit({ type: 'explore', node: id, step: 'discover' }, { silent: true }).then(function () { A.toast('<b>Marche 1 franchie</b> · sur l’honneur.'); SH.node(id, { noFly: true }); }); };
    $$('.res', sh).forEach(function (a) { a.addEventListener('click', function () { if (!ex.discover && a.href === (n.discover && n.discover.url)) setTimeout(function () { A.commit({ type: 'explore', node: id, step: 'discover' }, { silent: true, quiet: true }); }, 50); }); });
    $$('#b-chal', sh).forEach(function (x) { x.onclick = function () { A.games.open(id); }; });
    if ((b = $('#b-allq', sh))) b.onclick = function () { SH.node(id, { allQuests: true, noFly: true, focus: o.focus }); };
    if ((b = $('#b-own', sh))) b.onclick = function () { A.flows.vivre(id, null); };
    if ((b = $('#b-near', sh))) b.onclick = function () { A.closeSheet(); };
    if ((b = $('#b-wish', sh))) b.onclick = function () { A.wish.toggle(id); var on = A.wish.has(id); b.setAttribute('aria-pressed', on); b.innerHTML = A.ICO.heart + (on ? 'Dans tes envies' : 'Garder dans mes envies'); };
    $$('[data-live]', sh).forEach(function (x) { x.onclick = function () { A.flows.vivre(id, x.getAttribute('data-live')); }; });
    $$('[data-up]', sh).forEach(function (x) { x.onclick = function () { A.flows.upgrade(x.getAttribute('data-up')); }; });
    $$('[data-go]', sh).forEach(function (x) { x.onclick = function () { var g = x.getAttribute('data-go'); if (g === 'chal') A.games.open(id); else if (g === 'faire') A.flows.faire(id); else A.flows.transmettre(id); }; });
    $$('[data-goto]', sh).forEach(function (x) { x.onclick = function () { A.map.goto(x.getAttribute('data-goto')); }; });   // l'avatar s'y rend
  };

  /* ───── une île sans nom : on l'aborde ───── */
  SH.island = function (d) {
    var v = A.view(), g = v.gauges.domains[d];
    var h = A.sheetHead('Sous le brouillard', 'Une île sans nom', '<span class="zpill">' + A.zsw('fog') + 'Pas encore abordée</span>') +
      '<p class="hint">' + esc(A.map.tease(d)) + '</p>' +
      '<p class="note">Environ <b>' + A.num(g.display.total) + '</b> niches dorment ici. En l’abordant, tu débarqueras sur son ponton : à toi d’en explorer les quartiers.</p>' +
      '<button class="btn btn-p btn-l" id="b-land">Aborder cette île</button>';
    var sh = A.openSheet(h);
    $('#b-land', sh).onclick = function () {
      var isl = (A.state.profile.islands || []).slice(); if (isl.indexOf(d) < 0) isl.push(d);
      var doms = (A.state.profile.domains || []).slice(); if (doms.indexOf(d) < 0) doms.push(d);
      A.closeSheet();
      A.commit({ type: 'profile', patch: { islands: isl, domains: doms } }, { silent: true }).then(function () {
        A.Snd.chime(4);
        A.map.flyToIsland(d);   // l'avatar accoste (bandeau « Tu accostes »)
      });
    };
  };

  /* ───── le brouillard ───── */
  SH.fog = function (d, nodeId) {
    var v = A.view(), g = d ? v.gauges.domains[d] : v.gauges.global, where = d ? esc(A.lower(A.island(d))) : 'ton monde';
    var h = A.sheetHead('Inconnu inconscient', 'Le brouillard', '<span class="zpill">' + A.zsw('fog') + 'Brouillard opaque</span>');
    if (nodeId) {
      var n = A.world.nodes[nodeId], q = A.$('#search-in') ? A.$('#search-in').value : '';
      var fromSearch = q && q.trim() && A.$('#search.on');
      h += '<p class="hint">' + (fromSearch ? 'Ta recherche touche un territoire encore invisible.' : 'Ce lieu dort encore sous le brouillard : porte close, nom effacé.') + '</p><p>Il se trouve sous la brume de ' + esc(A.lower(A.island(n.domain))) + ', au palier ' + n.tier + ', avec environ ' + n.size + ' niches derrière sa porte. Tu n’en verras le nom qu’en éclairant un territoire voisin.</p>';
    } else h += '<p class="hint">Ce que tu ne sais pas encore que tu ignores.</p>';
    h += '<p>Sous le brouillard de ' + where + ' : environ <b>' + A.num(g.display.unconscious) + '</b> niches réparties sur ' + A.plural(g.unconscious, 'territoire') + ' dont tu ne vois que la masse, le contour des îles et le relief deviné.</p>' +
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
    $('#b-el-node', sh).onclick = function () { A.map.goto(e.node); };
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
          A.map.gaugeKey(gd) +
          (e && e.deltaKnown ? '<p class="note">' + esc(e.text) + '</p>' : '') + '<button class="link" data-lv="' + d + '">Ce qu’il te manque pour le niveau ' + Math.min(5, (v.levels[d] || 0) + 1) + '</button></div>';
      }).join('') +
      '<p class="note">Tous les chiffres comptent des niches réelles (les sous-territoires de chaque territoire) : connu + brume + brouillard = total. Connu : au moins une clé. Brume : tu sais que ça existe, tu en vois la taille et un indice. Brouillard : tu n’en vois que la masse.</p>';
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
