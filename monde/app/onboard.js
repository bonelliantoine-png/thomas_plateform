/* Monde des possibles · proto jouable · onboard.js
 * Arrivée en moins de deux minutes : promesse, animal, 3 à 6 expériences passées (dont une longue, restituée
 * en trois questions), puis révélation animée du monde. Modes « commencer vierge » et « profil de démonstration ». */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc;
  var O = A.onboard = {};
  var SUGG = {
    musique: [['musique-ecouter', 'Écouter un album électronique en entier'], ['musique-clubs', 'Des soirées en club'], ['musique-festivals', 'Un festival électronique'], ['musique-mixer', 'Essayer de mixer'], ['musique-produire', 'Produire un premier morceau'], ['musique-culture', 'Un documentaire sur l’histoire de la techno']],
    trail: [['trail-courir-30min', 'Courir 30 minutes sans m’arrêter'], ['trail-terrain-marche', 'Une randonnée à la journée'], ['trail-terrain-foret', 'Un trail en forêt'], ['trail-courses-10km', 'Une course officielle de 10 km'], ['trail-communaute-runclub', 'Courir avec un run club'], ['trail-materiel-chaussures', 'Choisir mes chaussures en magasin']],
    plantes: [['plantes-soigner-arrosage', 'Garder une plante en forme toute une année'], ['plantes-multiplier-boutures', 'Faire une bouture'], ['plantes-substrat-rempoter', 'Rempoter une plante'], ['plantes-composer-terrarium', 'Monter un terrarium'], ['plantes-botanique-communautes', 'Une bourse aux plantes'], ['plantes-botanique-identifier', 'Identifier une plante inconnue']]
  };
  function sugg(d) {
    var list = (SUGG[d] || []).filter(function (x) { return A.world.nodes[x[0]]; });
    if (list.length < 4) A.world.domains[d].nodes.filter(function (id) { var n = A.world.nodes[id]; return n.tier <= 2 && M.core.quests(A.world, id).length; }).slice(0, 6 - list.length).forEach(function (id) { list.push([id, A.world.nodes[id].name]); });
    return list;
  }
  var D = null;   // brouillon de l'arrivée
  function el() {
    var o = $('#onb');
    if (!o) { o = document.createElement('div'); o.id = 'onb'; o.className = 'onb'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'onb-t'); document.body.appendChild(o); }
    o.hidden = false; return o;
  }
  function close() { var o = $('#onb'); if (o) { o.classList.add('out'); setTimeout(function () { o.hidden = true; o.classList.remove('out'); o.innerHTML = ''; }, 450); } }
  function screen(html, cls) { var o = el(); o.className = 'onb ' + (cls || ''); o.innerHTML = '<div class="onb-in">' + html + '</div>'; var t = $('#onb-t', o); if (t) { t.setAttribute('tabindex', '-1'); setTimeout(function () { t.focus({ preventScroll: true }); }, 30); } o.scrollTop = 0; return o; }
  function dots(i) { return '<div class="onb-dots" aria-label="Étape ' + i + ' sur 2">' + [1, 2].map(function (k) { return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('') + '</div>'; }

  O.start = function () {
    D = { animal: A.state && A.state.profile.animal || 'renard', name: '', exps: [] };
    var o = screen('<div class="onb-hero">' + (A.DA.pedestal ? A.DA.pedestal() : '') + K.avatar({ animal: 'renard', stages: { musique: 1, trail: 2, plantes: 1 } }) + '</div>' +
      '<div class="onb-copy"><div class="kicker">Monde des possibles · prototype</div><h1 id="onb-t">Ton monde grandit avec ce que tu vis pour de vrai.</h1>' +
      '<p class="lead">Il te montre aussi tout ce que tu ne connais pas encore, caché dans la brume. Une minute pour le faire apparaître.</p>' +
      '<div class="col-b"><button class="btn btn-p btn-l" id="o-go">Commencer</button><button class="btn btn-l" id="o-demo">Voir un profil de démonstration</button><button class="link" id="o-blank">Commencer avec un monde vierge</button></div></div>', 'o-welcome');
    $('#o-go', o).onclick = animal;
    $('#o-demo', o).onclick = function () { O.demo(); };
    $('#o-blank', o).onclick = function () { finishOnboard([], true); };
  };
  function animal() {
    var o = screen(dots(1) + '<div class="kicker">Étape 1 sur 2</div><h1 id="onb-t">Qui t’accompagne ?</h1><p class="lead">Ton animal porte les objets de ce que tu vis.</p>' +
      '<div class="onb-animals">' + Object.keys(K.ANIMALS).map(function (id) { return '<button class="o-an" data-a="' + id + '" aria-pressed="' + (id === D.animal) + '">' + K.avatar({ animal: id, stages: {}, idle: false, title: K.ANIMALS[id].name }) + '<span>' + K.ANIMALS[id].name + '</span></button>'; }).join('') + '</div>' +
      '<label class="lab" for="o-n">Ton prénom (facultatif)</label><input class="inp" id="o-n" autocomplete="given-name" value="' + esc(D.name) + '">' +
      '<div class="onb-f"><button class="btn" id="o-back">' + A.ICO.back + 'Retour</button><button class="btn btn-p" id="o-next">Continuer</button></div>', 'o-animal');
    $$('.o-an', o).forEach(function (b) { b.onclick = function () { D.animal = b.getAttribute('data-a'); $$('.o-an', o).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); A.Snd.tick(); }; });
    $('#o-back', o).onclick = O.start;
    $('#o-next', o).onclick = function () { D.name = $('#o-n', o).value.trim(); exps(); };
  }
  // Étape 2 (v2) : ce qui t'attire (les îles à aborder), puis, facultatif, ce que tu y as déjà vécu
  var LURE = { musique: 'Écouter, danser, mixer, produire.', trail: 'Courir dehors, des parcs aux sommets.', plantes: 'Soigner, bouturer, composer avec le vivant.' };
  function exps() {
    var ds = A.domains();
    D.doms = D.doms || [];
    var o = screen(dots(2) + '<div class="kicker">Étape 2 sur 2</div><h1 id="onb-t">Qu’est-ce qui t’attire ?</h1><p class="lead">Choisis une ou plusieurs îles. Si tu y as déjà vécu quelque chose, dis-le : ton village commencera avec.</p>' +
      '<div id="o-doms" class="o-isl"></div><div id="o-edit"></div>' +
      '<div class="onb-f"><button class="btn" id="o-back">' + A.ICO.back + 'Retour</button><button class="btn btn-p" id="o-next">Faire apparaître mon monde</button></div>', 'o-exps');
    function draw() {
      $('#o-doms', o).innerHTML = ds.map(function (d) {
        var on = D.doms.indexOf(d) >= 0, mine = D.exps.filter(function (e) { return A.world.nodes[e.node].domain === d; });
        return '<section class="o-dom' + (on ? ' on' : '') + '" style="--c:' + A.ink(d) + '">' +
          '<button class="o-isl-b" data-d="' + d + '" aria-pressed="' + on + '"><span class="o-isl-n"><b>' + esc(A.domName(d)) + '</b><small>' + esc(LURE[d] || A.island(d)) + '</small></span><span class="o-isl-c" aria-hidden="true">' + (on ? A.ICO.check : A.ICO.plus) + '</span></button>' +
          (on ? '<div class="o-sub"><p class="note">Déjà vécu ? (facultatif)</p><div class="o-chips">' + sugg(d).map(function (x) {
            var has = D.exps.some(function (e) { return e.node === x[0]; });
            return '<button class="o-chip" data-n="' + x[0] + '" data-l="' + esc(x[1]) + '" aria-pressed="' + has + '">' + (has ? A.ICO.check : A.ICO.plus) + esc(x[1]) + '</button>';
          }).join('') + '</div>' + (mine.length ? '<p class="note o-count">' + A.plural(mine.length, 'expérience') + ' pour ton village</p>' : '') + '</div>' : '') + '</section>';
      }).join('');
      $$('.o-isl-b', o).forEach(function (b) {
        b.onclick = function () {
          var d = b.getAttribute('data-d'), i = D.doms.indexOf(d);
          if (i >= 0) { D.doms.splice(i, 1); D.exps = D.exps.filter(function (e) { return A.world.nodes[e.node].domain !== d; }); } else D.doms.push(d);
          A.Snd.tick(); draw(); var nb = $('.o-isl-b[data-d="' + d + '"]', o); if (nb) nb.focus();
        };
      });
      $$('.o-chip', o).forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-n'), i = D.exps.map(function (e) { return e.node; }).indexOf(id);
          if (i >= 0) { D.exps.splice(i, 1); draw(); return; }
          if (D.exps.length >= 6) { A.toast('Six expériences au plus pour démarrer : tu en ajouteras ensuite.'); return; }
          edit(id, b.getAttribute('data-l'));
        };
      });
      var nx = $('#o-next', o);
      nx.disabled = !D.doms.length;
      nx.textContent = D.doms.length ? 'Faire apparaître mon monde' : 'Choisis au moins une île';
    }
    function edit(id, label) {
      var box = $('#o-edit', o);
      box.innerHTML = '<div class="o-card" role="group" aria-labelledby="o-et"><h3 id="o-et">' + esc(label) + '</h3>' + A.flows.scale('o-p', 'Plaisir', 4, A.flows.PL) + A.flows.scale('o-u', 'Utilité', 3, A.flows.UT) +
        '<button class="check" id="o-long" aria-pressed="false"><span class="box" aria-hidden="true">' + A.ICO.check + '</span>C’était long : un mois ou plus</button><div id="o-lg" hidden><label class="lab" for="o-m">Combien de mois</label><input class="inp" id="o-m" type="number" min="1" max="120" value="3">' +
        '<p class="note">Trois réponses courtes, et cette expérience comptera double.</p><label class="lab" for="o-r-l">Où ?</label><input class="inp" id="o-r-l"><label class="lab" for="o-r-a">Qu’as-tu appris ?</label><input class="inp" id="o-r-a"><label class="lab" for="o-r-t">Que pourrais-tu transmettre ?</label><input class="inp" id="o-r-t"></div>' +
        '<div class="row"><button class="btn" id="o-cancel">Annuler</button><button class="btn btn-p" id="o-add">Ajouter</button></div></div>';
      box.classList.add('on');
      var lg = $('#o-long', box);
      lg.onclick = function () { var v = lg.getAttribute('aria-pressed') !== 'true'; lg.setAttribute('aria-pressed', v); $('#o-lg', box).hidden = !v; };
      var closeEd = function () { box.innerHTML = ''; box.classList.remove('on'); var nb = $('.o-chip[data-n="' + id + '"]', o); if (nb) nb.focus(); };
      $('#o-cancel', box).onclick = closeEd;
      $('#o-add', box).onclick = function () {
        var long = lg.getAttribute('aria-pressed') === 'true';
        var e = { node: id, title: label, pleasure: +$('input[name=o-p]:checked', box).value, utility: +$('input[name=o-u]:checked', box).value, long: long, months: long ? (+$('#o-m', box).value || 1) : 0, source: 'onboarding' };
        if (long) e.restitution = { lieux: $('#o-r-l', box).value, appris: $('#o-r-a', box).value, transmettre: $('#o-r-t', box).value };
        D.exps.push(e); A.Snd.tick(); draw(); closeEd();
      };
      setTimeout(function () { var r = $('input[name=o-p]:checked', box); if (r) r.focus({ preventScroll: true }); }, 50);
    }
    draw();
    $('#o-back', o).onclick = animal;
    $('#o-next', o).onclick = function () { finishOnboard(D.exps, false); };
  }

  function involved(list) { var d = {}; list.forEach(function (e) { if (A.world.nodes[e.node]) d[A.world.nodes[e.node].domain] = 1; }); return Object.keys(d); }
  function finishOnboard(list, blank) {
    var doms = (D && D.doms && D.doms.length ? D.doms : []).concat(involved(list)).filter(function (d, i, a) { return a.indexOf(d) === i; });
    var prof = { animal: D ? D.animal : 'renard', name: D ? D.name : '', onboarded: true, domains: doms, islands: doms };
    A.state = M.start(A.world, { seed: (Date.now() >>> 0) ^ 0x5bd1, profile: A.state ? { where: A.state.profile.where, mode: A.state.profile.mode, budgetMax: A.state.profile.budgetMax } : {} });
    var r = M.act(A.world, A.state, { type: 'onboard', profile: prof, experiences: list });
    if (r.ok) A.state = r.state; else { A.state = M.act(A.world, A.state, { type: 'profile', patch: prof }).state; }
    A.invalidate(); A.save();
    reveal(blank);
  }
  // Révélation : l'île natale, puis les îles des domaines émergent de la brume, puis les silhouettes et la jauge
  function reveal(blank) {
    var o = $('#onb');
    A.updateBrand();
    A.show('map');
    A.map.rebuild();
    var cam = $('#cam'), quick = A.RM.matches || A.fast;
    cam.classList.add('revealing'); var cw = $('#camw'); if (cw) cw.classList.add('revealing');
    var g = A.view().gauges.global;
    if (o) { o.classList.add('out'); setTimeout(function () { o.hidden = true; o.classList.remove('out'); o.innerHTML = ''; }, quick ? 10 : 600); }
    A.map.fit(false);
    var isl = $$('.isl', cam), seq = Promise.resolve(), MP = A.map;
    seq = seq.then(function () { return A.sleep(500); }).then(function () { var h = $('.isl[data-isl=home]', cam); if (h) h.classList.add('show'); $('#village', cam).classList.add('show'); A.Snd.grow(); return A.sleep(1100); });
    A.domains().forEach(function (d) { seq = seq.then(function () { var e = $('.isl[data-isl="' + d + '"]', cam); if (e) e.classList.add('show'); A.Snd.chime(2); return A.sleep(700); }); });
    seq.then(function () { cam.classList.add('marks'); return A.sleep(1000); }).then(function () {
      cam.classList.remove('revealing', 'marks'); if (cw) cw.classList.remove('revealing'); $$('.isl.show', cam).forEach(function (e) { e.classList.remove('show'); }); var v = $('#village', cam); if (v) v.classList.remove('show');
      MP.gauge(blank ? 'Ton monde est vierge : tout reste à découvrir.' : 'Ton monde vient d’apparaître.');
      setTimeout(function () { if (MP.overview) MP.overview(false); }, quick ? 0 : 900);   // la caméra rejoint ton personnage, au village
      A.booted = true;
      A.refresh();
      if (blank) A.map.cueIslands();
      setTimeout(function () { if (A.companion) A.companion.update(); A.present(); }, 700);
      A.updateBrand();
    });
  }

  /* Profil de démonstration : un monde déjà habité, pour faire le tour en dix minutes */
  O.demoActions = function () {
    var W = A.world, acts = [], has = function (id) { return !!W.nodes[id]; };
    var ex = [
      { node: 'trail-courir-30min', title: 'Courir 30 minutes sans m’arrêter', pleasure: 4, utility: 5 },
      { node: 'trail-communaute-runclub', title: 'Une saison avec le run club du canal', pleasure: 5, utility: 4, long: true, months: 8, restitution: { lieux: 'Le canal Saint-Martin, le bois de Vincennes, les buttes Chaumont', appris: 'Courir lentement pour courir longtemps', transmettre: 'Les premières sorties à allure de conversation' } },
      { node: 'trail-terrain-foret', title: 'Un trail de 15 km en forêt de Fontainebleau', pleasure: 5, utility: 3, proof: { type: 'dossard', value: '512' } },
      { node: 'musique-clubs', title: 'Deux ans de soirées en club', pleasure: 5, utility: 2, long: true, months: 24, restitution: { lieux: 'Le Rex, Concrete, La Station', appris: 'Écouter un set en entier', transmettre: 'Comment choisir une soirée' } },
      { node: 'musique-ecouter', title: 'Écouter un album en entier, au casque', pleasure: 4, utility: 3 },
      { node: 'musique-festivals', title: 'Un festival électronique en plein air', pleasure: 5, utility: 2 },
      { node: 'plantes-multiplier-boutures', title: 'Une bouture de pothos dans un verre', pleasure: 4, utility: 3 }
    ].filter(function (e) { return has(e.node); });
    acts.push({ type: 'onboard', profile: { animal: 'loutre', name: 'Alex', quartier: 'Paris 11e', onboarded: true, demo: true, domains: A.domains(), where: 'idf' }, experiences: ex });
    ['trail-courir', 'trail-courir-30min', 'musique-ecouter', 'trail-terrain'].forEach(function (id) {
      var n = W.nodes[id], ch = n && n.deepen && n.deepen.challenge; if (ch && ch.type === 'quiz') acts.push({ type: 'quiz', node: id, answers: ch.questions.map(function (q) { return q.answer; }) });
    });
    if (has('trail-courir') && W.nodes['trail-courir'].make) acts.push({ type: 'make', node: 'trail-courir', artifact: { gpx: A.flows.demoGPX(W.nodes['trail-courir'].make) } });
    return acts;
  };
  O.demo = function () {
    D = { animal: 'loutre', name: 'Alex', exps: [] };
    A.state = M.start(A.world, { seed: 20261208 });
    O.demoActions().forEach(function (a) { var r = M.act(A.world, A.state, a); if (r.ok) A.state = r.state; });
    A.state = M.act(A.world, A.state, { type: 'profile', patch: M.progress.markPatch(A.state, ['all']) }).state;
    A.invalidate(); A.save();
    A.toast('<b>Profil de démonstration</b> · Alex, une loutre du 11e qui court, sort en club et bouture.');
    reveal(false);
  };
  O.reset = function () {
    if (A.store) A.store.clear();
    A.state = M.start(A.world, { seed: Date.now() >>> 0 }); A.invalidate(); A.save();
    A.map.rebuild(); A.refresh();
    O.start();
  };
})();
