/* Monde des possibles · proto jouable · companion.js
 * Guides intégrés (v2) :
 *  - le compagnon : l'animal du joueur, une bulle d'une phrase au-dessus de la barre, la prochaine petite chose à faire
 *    (Monde.progress.compute → next), repliable en pastille, jamais en même temps qu'une fiche, une notification ou une animation ;
 *  - les premiers pas (tutoriel jouable) : les quatre premiers conseils, avec repère sur la carte, sautables et rejouables ;
 *  - les micro-présentations : quand une fonction s'ouvre, une carte d'une phrase (Voir, Plus tard), une à la fois ;
 *  - la visite guidée (rejouer le tutoriel) : repères successifs sur les vrais éléments de l'interface. */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc;
  var CP = A.companion = {}, ui = { collapsed: false, lastId: null, later: {} };
  var TUTO = ['island', 'first-sheet', 'first-savoir', 'first-vivre'];

  function guide() { return (A.state && A.state.profile && A.state.profile.guide) || {}; }
  function tutoActive() { return !guide().tutorial && A.state.profile.onboarded && !A.seen('all'); }
  function setGuide(patch) { return A.commit({ type: 'profile', patch: { guide: Object.assign({}, guide(), patch) } }, { silent: true, quiet: true }); }
  function blocked() {
    return !A.state || !A.state.profile.onboarded || A.current !== 'map' || A.sheetOpen() || A.toastOn() || (A.dlg && A.dlg.isOpen) ||
      (A.anim && A.anim.busy) || !!$('#onb:not([hidden])') || !!$('#search.on') || !!$('.stagecard') || !!$('.tour');
  }

  /* ───── la bulle ───── */
  CP.update = function () {
    var el = $('#companion'); if (!el || !A.world) return;
    var nx = A.prog().next;
    if (blocked() || !nx || ui.later[nx.id]) { el.hidden = true; document.body.classList.remove('cp-on'); return; }
    var tuto = tutoActive() && TUTO.indexOf(nx.id) >= 0;
    if (nx.id !== ui.lastId) { ui.collapsed = false; ui.lastId = nx.id; if (tuto) setTimeout(function () { CP.cue(nx); }, 400); }
    var an = A.state.profile.animal, ms = A.prog().milestones, sheetSeen = A.seen('act:sheet');
    var dots = tuto ? '<span class="cp-dots" aria-hidden="true">' + [ms[1].done, sheetSeen || ms[2].done, ms[2].done, ms[3].done].map(function (d) { return '<i class="' + (d ? 'on' : '') + '"></i>'; }).join('') + '</span>' : '';
    var act = nx.act || {}, label = act.kind === 'node' && !act.open ? 'Me montrer' : act.kind === 'islands' ? 'Me montrer' : act.kind === 'screen' ? 'Y aller' : act.kind === 'upgrade' ? 'Ajouter une preuve' : act.kind === 'level' ? 'Voir ce qu’il manque' : 'Y aller';
    var text = CP.walkText(nx);
    el.className = 'companion' + (ui.collapsed ? ' min' : '') + (tuto ? ' tuto' : '');
    el.innerHTML = '<button class="cp-face" id="cp-face" aria-expanded="' + !ui.collapsed + '" aria-controls="cp-b" aria-label="' + (ui.collapsed ? 'Afficher le conseil de ton compagnon' : 'Replier le conseil') + '">' + K.animalIcon(an) + '</button>' +
      '<div class="cp-b" id="cp-b"' + (ui.collapsed ? ' hidden' : '') + '><div class="cp-k">' + (tuto ? 'Premiers pas' + dots : 'Ton compagnon') + '</div><p class="cp-t">' + esc(text) + '</p>' +
      '<div class="cp-a"><button class="btn btn-s btn-p" id="cp-go">' + label + '</button>' +
      (tuto ? '<button class="link" id="cp-skip">Passer les premiers pas</button>' : '<button class="link" id="cp-later">Plus tard</button>') + '</div></div>';
    el.hidden = false; document.body.classList.add('cp-on');
    $('#cp-face', el).onclick = function () { ui.collapsed = !ui.collapsed; A.Snd.tick(); CP.update(); if (!ui.collapsed) { var g = $('#cp-go'); if (g) g.focus(); } };
    $('#cp-go', el).onclick = function () { CP.run(nx); };
    var sk = $('#cp-skip', el); if (sk) sk.onclick = function () { setGuide({ tutorial: 'skipped' }).then(function () { A.map.clearCue(); A.toast('Premiers pas passés. Le guide reste à portée, bouton <b>?</b> en haut.'); CP.update(); }); };
    var lt = $('#cp-later', el); if (lt) lt.onclick = function () { ui.later[nx.id] = 1; ui.collapsed = true; ui.later = {}; CP.update(); };
  };

  // Carte jouable : les repères guident la marche (« prends le ponton », « marche jusqu'au « ? » du quartier… »)
  CP.walkText = function (nx) {
    var act = nx.act || {}, MP = A.map;
    if (act.kind === 'islands') return 'Le brouillard cache plusieurs îles. Touche-en une : ton personnage prend le ponton pour l’aborder.';
    if (act.kind !== 'node' || !act.node || !A.world.nodes[act.node] || !MP.level) return nx.text;
    var n = A.world.nodes[act.node], here = MP.island() === n.domain, sec = A.islandMap.sector(n.domain, n.branch), z = A.view().zones[act.node];
    var what = z === 'known' ? '« ' + n.name + ' »' : 'au « ? »';
    if (!act.open) {
      if (!here) return 'Prends le ponton vers ' + A.lower(A.island(n.domain)) + ' : un « ? » t’attend dans le quartier ' + sec.short + '.';
      return 'Marche jusqu’' + (z === 'known' ? 'à ' : '') + what + ' du quartier ' + sec.short + ' : touche-le, ton personnage s’y rend.';
    }
    return nx.text;
  };
  // Repère visuel sur la carte pour le conseil (sans rien ouvrir) : c'est la personne qui touche
  CP.cue = function (nx) {
    var act = nx && nx.act; if (!act || A.current !== 'map') return;
    if (act.kind === 'islands') A.map.cueIslands();
    else if (act.kind === 'node' && act.node) A.map.cue(act.node, { fly: false });   // la balise suffit ; « Me montrer » fait glisser la caméra
  };
  CP.run = function (nx) {
    var act = nx.act || {};
    A.Snd.tick();
    if (act.kind === 'islands') { A.map.fit(true, true); A.map.cueIslands(); return; }
    if (act.kind === 'node') {
      if (!act.open && tutoActive()) {
        var nd = A.world.nodes[act.node];
        if (A.map.island && A.map.island() !== nd.domain) { A.map.cue(act.node, { fly: true }); A.say('L’île à rejoindre est entourée. Touche-la : ton personnage prend le ponton.'); return; }
        A.map.cue(act.node, { fly: true }); A.say('Le lieu à rejoindre est entouré sur la carte. Touche-le : ton personnage y marche.'); return;
      }
      if (A.map.travel) return A.map.travel(act.node, function () { A.sheets.node(act.node, { focus: act.open, noFly: true }); });
      return A.sheets.node(act.node, { focus: act.open });
    }
    if (act.kind === 'screen') { if (act.screen === 'rooms' && act.domain) return A.openRoom(act.domain, Math.max(1, A.levelOf(act.domain))); return A.show(act.screen); }
    if (act.kind === 'upgrade') return A.flows.upgrade(act.key);
    if (act.kind === 'level') return A.sheets.level(act.domain);
  };

  // Fin des premiers pas : la première expérience vécue est là
  CP.check = function () {
    if (!tutoActive()) return;
    var ms = A.prog().milestones;
    if (ms[2].done && ms[3].done) setGuide({ tutorial: 'done' }).then(function () {
      A.toast('<div class="toast-k">Premiers pas terminés</div><div class="toast-t">Ton monde est à toi</div><p class="note">Ton compagnon te soufflera encore une idée de temps en temps. Le guide est derrière le bouton <b>?</b>.</p>', { ms: 6500 });
    });
  };

  /* ───── micro-présentations ───── */
  var GO = {
    village: function () { A.show('village'); }, rooms: function () { A.show('rooms'); }, reco: function () { A.show('reco'); },
    search: function () { A.show('map'); A.map.openSearch(); }, gauge: function () { A.sheets.gauges(); }, journal: function () { A.show('me'); },
    glimmers: function () { var g = A.view().glimmers[0]; if (g) { A.show('map'); A.map.cue(g, { fly: true }); } },
    bridges: function () { A.show('map'); A.map.fit(true, true); }
  };
  function guideFor(id) {
    var ch = A.guide && A.guide.chapters ? A.guide.chapters.filter(function (c) { return c.feature === id; })[0] : null;
    return ch ? function () { A.guide.open(ch.id); } : null;
  }
  var lastPresent = 0;
  A.present = function (o) {
    o = o || {};
    if (!A.state || !A.state.profile.onboarded || A.sheetOpen() || (A.anim && A.anim.busy) || (A.dlg && A.dlg.isOpen) || $('#onb:not([hidden])') || $('.stagecard') || A.toastOn() || $('.tour')) return false;
    if (!o.force && Date.now() - lastPresent < 15000) return false;
    var fr = A.prog().fresh; if (!fr.length) return false;
    var id = fr[0], F = M.progress.feature(id); if (!F) return false;
    lastPresent = Date.now();
    var go = GO[id] || guideFor(id), done = false;
    var mark = function () { if (done) return; done = true; A.markSeen('f:' + id).then(function () { A.updateNav(); setTimeout(CP.update, 50); }); };
    A.toast('<div class="feat"><span class="feat-i" aria-hidden="true">' + A.ICO.spark + '</span><div><div class="toast-k">Nouveau</div><div class="toast-t">' + esc(F.title) + '</div><p>' + esc(F.intro) + '</p>' +
      '<div class="row">' + (go ? '<button class="btn btn-s btn-p" data-act="go">Voir</button>' : '') + '<button class="btn btn-s" data-act="ok">' + (go ? 'Plus tard' : 'Compris') + '</button></div></div></div>',
      { sticky: true, cls: 'feat-t', onClose: mark, actions: { go: function () { mark(); if (go) go(); }, ok: mark } });
    return true;
  };

  /* ───── visite guidée (rejouer le tutoriel) : repères sur les vrais éléments ───── */
  var TOUR = [
    { sel: '#map', text: 'Ta carte. Touche un lieu ou un sentier, ton personnage y marche ; appuie et glisse pour le diriger. Le brouillard se lève là où tu passes. Le clair, tu le connais ; les « ? », tu les devines.', screen: 'map' },
    { sel: '#gauge', text: 'La mesure de ton ignorance. Touche-la pour voir ce que tu connais, ce que tu devines, et ce qui reste dans le brouillard.' },
    { sel: '#companion .cp-face, #companion', text: 'Ton compagnon. Il te souffle une seule petite chose à faire. Touche-le pour le replier.', optional: true },
    { sel: '#tabs:not([hidden]) .tab:not([hidden]):not(#tab-map)', text: 'Tes écrans s’ouvrent au fil du jeu : le village quand tu vis, les salles quand tu montes de niveau, Pour toi quand on te connaît mieux.', optional: true },
    { sel: '#b-me', text: 'Ton personnage, tes niveaux, ton chemin et ton journal.' },
    { sel: '#b-guide', text: 'Le guide du jeu, à tout moment. Tu peux y rejouer cette visite.' }
  ];
  A.tutorial = {
    restart: function () {
      if (A.dlg && A.dlg.isOpen) A.dlg.close(true);
      A.closeSheet(); A.show('map');
      var g = guide(), seen = Object.assign({}, g.seen || {});
      Object.keys(seen).forEach(function (k) { if (k.indexOf('tip:') === 0) delete seen[k]; });
      var patch = { guide: Object.assign({}, g, { seen: seen, tutorial: A.prog().milestones[3].done && A.prog().milestones[2].done ? g.tutorial : null }) };
      A.commit({ type: 'profile', patch: patch }, { silent: true, quiet: true }).then(function () { setTimeout(function () { tour(0); }, 350); });
    },
    active: tutoActive
  };
  function tour(i) {
    var old = $('.tour'); if (old) old.parentNode.removeChild(old);
    while (i < TOUR.length) {
      var st = TOUR[i], el = $(st.sel);
      if (el && el.getBoundingClientRect().width > 0) break;
      i++;
    }
    if (i >= TOUR.length) { CP.update(); return; }
    var s = TOUR[i], t = $(s.sel), r = t.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, pad = 6;
    var box = { l: Math.max(4, r.left - pad), t: Math.max(4, r.top - pad), w: Math.min(W - 8, r.width + pad * 2), h: Math.min(H - 8, r.height + pad * 2) };
    var big = box.w * box.h > W * H * 0.4;
    var below = big ? true : box.t + box.h / 2 < H / 2;
    var ov = document.createElement('div');
    ov.className = 'tour'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'tour-t');
    ov.innerHTML = '<div class="tour-hole' + (big ? ' big' : '') + '" style="left:' + box.l + 'px;top:' + box.t + 'px;width:' + box.w + 'px;height:' + box.h + 'px"></div>' +
      '<div class="tour-card" style="' + (big ? 'top:50%;transform:translate(-50%,-50%)' : below ? 'top:' + Math.min(H - 190, box.t + box.h + 12) + 'px' : 'top:' + Math.max(12, box.t - 180) + 'px') + '">' +
      '<div class="cp-k">Visite · ' + (i + 1) + ' sur ' + TOUR.length + '</div><p id="tour-t">' + esc(s.text) + '</p>' +
      '<div class="row"><button class="btn btn-s btn-p" id="tour-n">' + (i === TOUR.length - 1 ? 'Terminer' : 'Suivant') + '</button><button class="link" id="tour-x">Quitter la visite</button></div></div>';
    document.body.appendChild(ov);
    var end = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); CP.update(); };
    $('#tour-n', ov).onclick = function () { tour(i + 1); };
    $('#tour-x', ov).onclick = end;
    ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); end(); } });
    setTimeout(function () { var b = $('#tour-n', ov); if (b) b.focus(); }, 30);
  }
})();
