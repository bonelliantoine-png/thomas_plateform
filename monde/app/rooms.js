/* Monde des possibles · proto jouable · rooms.js
 * Salles de chaque palier, profil d'un habitant fictif, visite de son monde en lecture seule. */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc, f = A.f;
  var seg = A.ui.seg, bindSeg = A.ui.bindSeg, head = A.ui.head;

  /* ═════ Salles ═════ */
  var room = { domain: null, tier: 1 };
  A.openRoom = function (d, tier) { room.domain = d; room.tier = tier; A.show('rooms'); };
  function residentsIn(d, t) { return M.residents.inRoom(A.world, d, t); }
  A.screens.rooms = {
    render: function () {
      var el = $('#sc-rooms'), v = A.view();
      if (!room.domain) { room.domain = A.domains().slice().sort(function (a, b) { return (v.levels[b] || 0) - (v.levels[a] || 0); })[0]; room.tier = Math.max(1, v.levels[room.domain] || 1); }
      var d = room.domain, t = room.tier, lv = v.levels[d] || 0, info = (A.world.domains[d].rooms.filter(function (r) { return r.tier === t; })[0]) || { name: 'Salle', desc: '' }, open = lv >= t;
      var res = residentsIn(d, t);
      var scene = K.room({ domain: d, tier: t, name: info.name, residents: res.map(function (r) { return { id: r.id, animal: r.animal, stages: r.levels, name: r.name }; }) });
      el.innerHTML = '<div class="scr rooms">' + head('Salles', 'Les lieux de chaque palier', 'Chaque niveau atteint ouvre une salle sur l’île du domaine, peuplée de celles et ceux qui en sont au même point.') +
        '<div class="rooms-bar">' + seg('Domaine', A.domains().map(function (x) { return [x, esc(A.short(x))]; }), d) +
        '<div class="seg" role="group" aria-label="Palier">' + [1, 2, 3, 4, 5].map(function (k) { return '<button data-t="' + k + '" aria-pressed="' + (k === t) + '" aria-label="Palier ' + k + (lv >= k ? ', ouverte' : ', fermée') + '">' + (lv >= k ? '' : A.ICO.lock) + 'P' + k + '</button>'; }).join('') + '</div></div>' +
        '<div class="room-t"><div class="kicker">' + esc(A.island(d)) + ' · palier ' + t + '</div><h2>' + esc(info.name) + '</h2><p>' + esc(info.desc) + '</p>' + (info.props && info.props.length ? '<p class="note">On y trouve : ' + info.props.map(esc).join(', ') + '.</p>' : '') + '</div>' +
        '<div class="room-g"><div class="scene' + (open ? '' : ' locked') + '">' + scene.svg + (open ? '' : '<div class="lock-o"><span>' + A.ICO.lock + 'Aperçu · s’ouvre au niveau ' + t + ' en ' + esc(A.short(d)) + '</span><button class="btn btn-s" id="rm-miss">Ce qu’il te manque</button></div>') + '</div>' +
        '<div><h3 class="lab">Habitants du palier <span class="fict">fictifs</span></h3>' + (res.length ? '<div class="residents">' + res.map(function (r) {
          return '<button class="resident" data-r="' + esc(r.id) + '">' + K.animalIcon(r.animal) + '<span><b>' + esc(r.name) + '</b><small>' + esc(K.ANIMALS[r.animal] ? K.ANIMALS[r.animal].name : '') + ' · ' + esc(r.quartier) + '</small></span></button>';
        }).join('') + '</div>' : '<p class="empty">Personne pour l’instant à ce palier.</p>') + '</div></div></div>';
      bindSeg($('.rooms-bar', el), '.seg:first-child', function (x) { room.domain = x; room.tier = Math.max(1, A.levelOf(x) || 1); A.screens.rooms.render(); });
      $$('[data-t]', el).forEach(function (b) { b.onclick = function () { room.tier = +b.getAttribute('data-t'); A.screens.rooms.render(); }; });
      var mb = $('#rm-miss', el); if (mb) mb.onclick = function () { A.sheets.level(d); };
      $$('.resident', el).forEach(function (b) { b.onclick = function () { A.openResident(b.getAttribute('data-r'), d); }; });
      $$('.mk-resident', el).forEach(function (g) {
        g.addEventListener('click', function () { A.openResident(g.getAttribute('data-resident'), d); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); A.openResident(g.getAttribute('data-resident'), d); } });
      });
    }
  };

  /* ═════ habitant : profil et visite ═════ */
  function nodeLabel(id) { var z = A.view().zones[id], n = A.world.nodes[id]; if (!n) return esc(id); return z === 'known' ? esc(n.name) : z === 'conscious' ? '« ? » dans la brume de ' + esc(A.short(n.domain)) : 'un territoire encore sous ton brouillard'; }
  function keySummary(r) {
    var c = {}; r.keys.forEach(function (k) { var key = k.type + '|' + k.trust; c[key] = (c[key] || 0) + 1; });
    return Object.keys(c).sort().map(function (x) { var p = x.split('|'); return K.keyChip(p[0], { got: true, trust: p[1], count: c[x] }); }).join('');
  }
  A.openResident = function (id, d) {
    var r = M.residents.byId(A.world, id); if (!r) return;
    var sim = M.residents.similarity(A.world, A.state, r);
    var h = '<div class="sheet-h"><div class="res-head">' + K.animalIcon(r.animal) + '<div><div class="kicker">' + esc(r.quartier) + (r.age ? ' · ' + r.age + ' ans' : '') + '</div><h2 id="sheet-title">' + esc(r.name) + ' <span class="fict">habitant fictif</span></h2></div></div><button class="ibtn close" aria-label="Fermer">' + A.ICO.close + '</button></div>' +
      '<p class="hint">« ' + esc(r.mood) + ' »</p><div class="lvchips">' + Object.keys(r.levels).filter(function (x) { return r.levels[x]; }).map(function (x) { return '<span class="gd" style="--c:' + A.ink(x) + '"><b>' + esc(A.short(x)) + '</b> niveau ' + r.levels[x] + '</span>'; }).join('') + '</div>' +
      '<p class="note">Proche de toi : ' + esc(sim.why) + '</p>' +
      '<h3>Ses clés et leur confiance</h3><div class="chips">' + keySummary(r) + '</div>' +
      '<h3>Envies du moment</h3><ul class="plain">' + (r.wishes.length ? r.wishes.map(function (w) { return '<li>' + (A.world.nodes[w] ? nodeLabel(w) : esc(w)) + '</li>'; }).join('') : '<li>Rien de précis</li>') + '</ul>' +
      (r.canTeach.length ? '<h3>Ce qu’il peut transmettre</h3><ul class="plain">' + r.canTeach.map(function (w) { return '<li>' + nodeLabel(w) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="row"><button class="btn btn-p" id="rs-visit">' + A.ICO.eye + 'Visiter son monde</button></div>';
    var sh = A.openSheet(h);
    $('#rs-visit', sh).onclick = function () { A.visit(id); };
  };
  A.visit = function (id) {
    var vis = M.residents.visit(A.world, id); if (!vis) return;
    var r = vis.resident, view = vis.view, st = M.residents.stateOf(A.world, M.residents.byId(A.world, id));
    var svg = A.map.miniWorld(view, st, r.animal);
    var vivs = st.keys.filter(function (k) { return k.type === 'vivre'; });
    A.closeSheet();
    A.dlg.open({
      kicker: 'Visite en lecture seule · ' + esc(vis.notice), title: 'Le monde de ' + esc(r.name), wide: true, cls: 'visit-dlg',
      body: '<div class="visit"><div class="visit-map">' + svg + '</div><div class="visit-side"><div class="visit-av">' + K.avatar({ animal: r.animal, stages: vis.computedLevels, title: r.name }) + '<div><b>' + esc(r.name) + '</b> <span class="fict">habitant fictif</span><small>' + esc(r.quartier) + '</small><p class="hint">« ' + esc(r.mood) + ' »</p></div></div>' +
        A.domains().map(function (d) { var g = view.gauges.domains[d]; return (vis.computedLevels[d] ? '<div class="gd-row"><span class="gd" style="--c:' + A.ink(d) + '"><b>' + esc(A.short(d)) + '</b> niveau ' + vis.computedLevels[d] + ' · ' + M.levels.LEVEL_NAMES[vis.computedLevels[d]] + '</span><small>' + g.known + ' territoires connus</small></div>' : ''); }).join('') +
        '<h3>Ses expériences et leur confiance</h3><ul class="story">' + vivs.map(function (k) { return '<li>' + K.keyIcon('vivre', { got: true }) + '<span><b>' + esc(k.title) + '</b><small>' + nodeLabel(k.node) + (k.long ? ' · expérience longue' : '') + '</small></span>' + K.trustChip(k.trust) + '</li>'; }).join('') + '</ul>' +
        '<h3>Ses envies du moment</h3><ul class="plain">' + r.wishes.map(function (w) { return '<li>' + (A.world.nodes[w] ? nodeLabel(w) : esc(w)) + '</li>'; }).join('') + '</ul>' +
        (r.canTeach && r.canTeach.length ? '<h3>Ce qu’il peut transmettre</h3><ul class="plain">' + r.canTeach.map(function (w) { return '<li>' + nodeLabel(w) + '</li>'; }).join('') + '</ul>' : '') + '</div></div>',
      foot: '<button class="btn btn-p" id="v-close">Revenir à mon monde</button>',
      mount: function (b, foot) { $('#v-close', foot).onclick = function () { A.dlg.close(); }; }
    });
  };

})();
