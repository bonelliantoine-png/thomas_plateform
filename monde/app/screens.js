/* Monde des possibles · proto jouable · screens.js
 * Écrans Pour toi (55 / 35 / 10), Village, Moi (avatar et niveaux), Salles ; profil et visite d'un habitant ;
 * réglages (son, mouvement, profil, export, réinitialisation). */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc, f = A.f;

  function seg(name, opts, cur) {
    return '<div class="seg" role="group" aria-label="' + esc(name) + '">' + opts.map(function (o) { return '<button data-v="' + esc(o[0]) + '" aria-pressed="' + (String(cur) === String(o[0])) + '">' + o[1] + '</button>'; }).join('') + '</div>';
  }
  function bindSeg(root, sel, fn) { $$(sel + ' button', root).forEach(function (b) { b.onclick = function () { fn(b.getAttribute('data-v')); }; }); }
  function head(k, t, p) { return '<header class="scr-h"><div class="kicker">' + k + '</div><h1>' + t + '</h1>' + (p ? '<p class="lead">' + p + '</p>' : '') + '</header>'; }

  /* ═════ Pour toi ═════ */
  var CAT = { coherent: ['Dans ta lignée', 'c-co'], voisin: ['Branche voisine', 'c-vo'], surprise: ['Surprise', 'c-su'] };
  var recoSeed = 0;
  A.screens.reco = {
    render: function () {
      var pf = A.state.profile, el = $('#sc-reco');
      var recs = M.reco.recommend(A.world, A.state, { count: 10, kind: 'mixed', seed: M.util.mix(A.state.seed, 'pour-toi', recoSeed, A.state.keys.length) });
      var budget = pf.budgetMax == null ? 'x' : pf.budgetMax;
      el.innerHTML = '<div class="scr">' + head('Pour toi', 'Ce que tu pourrais vivre ensuite', 'Un peu plus de la moitié dans ta lignée, un tiers dans des branches voisines, et une surprise sur dix, souvent un pont entre deux îles.') +
        '<div class="filters"><div><span class="lab">Budget</span>' + seg('Budget', [[0, 'Gratuit'], [20, '20 € au plus'], [50, '50 € au plus'], ['x', 'Sans limite']], budget) + '</div>' +
        '<div><span class="lab">Avec qui</span>' + seg('Avec qui', [['solo', 'Seul'], ['groupe', 'À plusieurs'], ['any', 'Peu importe']], pf.mode || 'any') + '</div>' +
        '<div><span class="lab">Où</span>' + seg('Où', [['paris', 'Paris'], ['idf', 'Île-de-France'], ['france', 'France'], ['any', 'Partout']], pf.where || 'any') + '</div></div>' +
        '<div class="mix" aria-hidden="true"><i class="c-co" style="flex:55"></i><i class="c-vo" style="flex:35"></i><i class="c-su" style="flex:10"></i></div>' +
        '<ul class="recos">' + recs.map(function (r) {
          var n = A.world.nodes[r.node], q = r.quest ? (M.core.findQuest(A.world, r.quest) || {}).quest : null, c = CAT[r.category];
          var title = q ? esc(q.title) : r.zone === 'known' ? esc(n.name) : '« ? » ' + esc(n.hint);
          return '<li class="reco ' + c[1] + '"><div class="reco-h"><span class="cat ' + c[1] + '"><i aria-hidden="true"></i>' + c[0] + '</span><span class="dom" style="--c:' + A.ink(n.domain) + '">' + esc(A.short(n.domain)) + ' · palier ' + n.tier + '</span></div>' +
            '<h3>' + title + '</h3>' + (q ? '<p class="note">' + esc([q.where, q.org, q.price, q.mode].filter(Boolean).join(' · ')) + '</p>' : '') + (q && q.note ? '<p class="note">' + esc(q.note) + '</p>' : '') +
            '<p>' + esc(r.why) + '</p><div class="row"><button class="btn btn-s" data-node="' + n.id + '">' + (r.zone === 'known' ? 'Voir le territoire' : 'Explorer') + '</button>' +
            (q ? (q.url ? '<a class="btn btn-s" href="' + esc(q.url) + '" target="_blank" rel="noopener noreferrer">Voir le site</a>' : '') + '<button class="btn btn-s btn-p" data-live="' + esc(q.id) + '" data-n="' + n.id + '">Je l’ai vécu</button>' : '') + '</div></li>';
        }).join('') + '</ul><button class="btn" id="r-more">' + A.ICO.refresh + 'Autres propositions</button></div>';
      function set(patch) { A.commit({ type: 'profile', patch: patch }, { silent: true }).then(function () { A.screens.reco.render(); }); }
      var fl = $$('.filters .seg', el);
      bindSeg(fl[0].parentNode, '.seg', function (v) { set({ budgetMax: v === 'x' ? null : +v }); });
      bindSeg(fl[1].parentNode, '.seg', function (v) { set({ mode: v }); });
      bindSeg(fl[2].parentNode, '.seg', function (v) { set({ where: v }); });
      $$('[data-node]', el).forEach(function (b) { b.onclick = function () { A.show('map'); A.map.goto(b.getAttribute('data-node')); }; });
      $$('[data-live]', el).forEach(function (b) { b.onclick = function () { A.flows.vivre(b.getAttribute('data-n'), b.getAttribute('data-live')); }; });
      $('#r-more', el).onclick = function () { recoSeed++; A.screens.reco.render(); };
    }
  };

  /* ═════ Village ═════ */
  A.screens.village = {
    render: function () {
      var el = $('#sc-village'), v = A.view(), L = A.map.layout && A.mapL ? A.mapL() : null;
      var geo = A.map.homeGeo(), placed = A.map.villagePlaced(), hp = A.map.vpos(-8, 18), ap = A.map.vpos(30, 44);
      var items = placed.map(function (q) { return { y: q.p[1], s: '<g class="vil" data-v="' + q.e.id + '" tabindex="0" role="button" aria-label="' + esc(q.e.name) + '" transform="translate(' + f(q.p[0]) + ' ' + f(q.p[1]) + ') scale(1.45)">' + A.map.elementSvg(q.e) + '</g>' }; });
      items.push({ y: hp[1], s: '<g transform="translate(' + f(hp[0]) + ' ' + f(hp[1]) + ') scale(1.45)">' + K.village({ kind: 'utilite', level: 2, domain: 'home' }) + '</g>' });
      items.push({ y: ap[1] + 0.1, s: '<g transform="translate(' + f(ap[0] - 30) + ' ' + f(ap[1] - 70) + ') scale(.3)">' + K.avatar({ animal: A.state.profile.animal, stages: v.levels, slots: A.avatarSlots(), bare: true }) + '</g>' });
      var b = A.map.homeBox();
      var all = []; A.domains().forEach(function (d) { v.village[d].elements.forEach(function (e) { all.push(e); }); });
      el.innerHTML = '<div class="scr">' + head('Ton île natale', 'Ton village', 'Chaque élément vient d’une expérience vécue ou d’une production : le plaisir colore et fait pousser, l’utilité construit, une expérience longue érige un monument.') +
        '<div class="vscene"><svg viewBox="' + b.join(' ') + '" role="img" aria-label="Ton village : ' + A.plural(all.length, 'élément') + '">' + K.island(geo, { domain: 'home' }) + items.sort(function (a, c) { return a.y - c.y; }).map(function (x) { return x.s; }).join('') + '</svg></div>' +
        (all.length ? '' : '<p class="empty">Ton village attend sa première expérience. Déclare un atelier, une sortie ou une course, ou produis quelque chose : un élément poussera ici.</p>') +
        A.domains().map(function (d) {
          var els = v.village[d].elements; if (!els.length) return '';
          return '<h2 class="dh" style="--c:' + A.ink(d) + '">' + esc(A.short(d)) + ' <small>' + A.plural(els.length, 'élément') + ' · stade ' + v.village[d].stage + '</small></h2><ul class="els">' + els.map(function (e) {
            return '<li><button class="el" data-e="' + e.id + '"><svg viewBox="-34 -78 80 84" aria-hidden="true">' + A.map.elementSvg(e) + '</svg><span><b>' + esc(e.name) + '</b><small>' + esc(A.world.nodes[e.node].name) + (e.monument ? ' · monument' : '') + '</small>' +
              '<span class="pu">' + A.sheets.stars(Math.round(e.pleasure), 'Plaisir') + A.sheets.stars(Math.round(e.utility), 'Utilité') + '</span></span></button></li>';
          }).join('') + '</ul>';
        }).join('') + '<p class="note">Plaisir et utilité ne s’affichent pas en chiffres aux autres : ils se lisent dans ton village.</p></div>';
      function open(id) { var e = all.filter(function (x) { return x.id === id; })[0]; if (e) A.sheets.element(e); }
      $$('[data-e]', el).forEach(function (x) { x.onclick = function () { open(x.getAttribute('data-e')); }; });
      $$('.vscene .vil', el).forEach(function (g) { g.addEventListener('click', function () { open(g.getAttribute('data-v')); }); g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(g.getAttribute('data-v')); } }); });
    }
  };

  /* ═════ Moi : avatar et niveaux ═════ */
  A.screens.me = {
    render: function () {
      var el = $('#sc-me'), v = A.view(), pf = A.state.profile, an = K.ANIMALS[pf.animal] || K.ANIMALS.renard;
      var slots = A.avatarSlots(), eq = K.equipment(v.levels, slots), opts = K.slotOptions(v.levels), acc = v.avatar.items;
      acc.forEach(function (it) { var id = A.itemFor(it); if (id && opts[it.slot].indexOf(id) < 0) opts[it.slot].push(id); });
      el.innerHTML = '<div class="scr me">' + head('Ton personnage', esc(pf.name || an.name), 'Ses objets signatures suivent ton niveau dans chaque domaine.') +
        '<div class="me-grid"><div class="av-stage">' + (A.DA.pedestal ? A.DA.pedestal() : '') + K.avatar({ animal: pf.animal, stages: v.levels, slots: slots, title: an.name + ' avec ses objets' }) + '</div><div>' +
        '<h2>Animal</h2><div class="animals">' + Object.keys(K.ANIMALS).map(function (id) { return '<button class="animal" data-a="' + id + '" aria-pressed="' + (id === pf.animal) + '">' + K.animalIcon(id) + '<span>' + K.ANIMALS[id].name + '</span></button>'; }).join('') + '</div>' +
        '<h2>Six emplacements</h2><div class="slots">' + K.SLOTS.map(function (s) {
          var it = eq[s], n = (opts[s] || []).length;
          return '<button class="slot' + (it ? '' : ' empty') + '" data-s="' + s + '" aria-label="' + K.SLOT_LABELS[s] + ' : ' + (it ? esc(K.ITEMS[it].name) : 'libre') + (n > 1 ? '. Toucher pour changer' : '') + '"><span class="ico">' + (it ? K.itemIcon(it) : '') + '</span><b>' + K.SLOT_LABELS[s] + '</b><span>' + (it ? esc(K.ITEMS[it].name) : 'libre') + '<small>' + (n > 1 ? n + ' objets · toucher pour changer' : n === 1 ? '1 objet' : 'à débloquer') + '</small></span></button>';
        }).join('') + '</div></div></div>' +
        '<h2>Niveaux et objets signatures</h2><div class="doms">' + A.domains().map(function (d) {
          var lv = v.levels[d] || 0, sig = A.world.domains[d].signature, icons = K.SIGNATURE_ICONS[d] || [], ms = M.levels.missing(A.world, A.state, d), det = v.levelDetail[d];
          return '<section class="domc" style="--c:' + A.ink(d) + '"><h3>' + esc(A.island(d)) + '</h3><div class="lvl"><b>Niveau ' + lv + '</b> · ' + M.levels.LEVEL_NAMES[lv] + (det.capped ? ' <span class="pill ko">plafonné sans preuve</span>' : '') + '</div>' +
            '<ol class="stages">' + [1, 2, 3, 4, 5].map(function (k) { var s = sig[k - 1] || {}; return '<li class="' + (k <= lv ? 'on' : '') + (k === lv ? ' cur' : '') + '">' + (icons[k - 1] ? K.itemIcon(icons[k - 1]) : '') + '<small>' + k + ' · ' + esc(s.name || '') + '</small></li>'; }).join('') + '</ol>' +
            (ms.complete ? '<p>Tu as atteint le plus haut niveau.</p>' : '<p class="note">Pour le niveau ' + ms.next + ' : ' + esc(ms.text.join(' ')) + '</p>') + '<button class="btn btn-s" data-lv="' + d + '">' + A.ICO.level + 'Ce qu’il te manque</button></section>';
        }).join('') + '</div>' +
        '<h2>Accessoires débloqués</h2>' + (acc.length ? '<ul class="acc">' + acc.map(function (it) { return '<li>' + A.itemIco(it) + '<span><b>' + esc(it.name) + '</b><small>' + esc(K.SLOT_LABELS[it.slot]) + ' · ' + esc(A.world.nodes[it.node].name) + '</small></span></li>'; }).join('') + '</ul>' : '<p class="empty">Une clé Vivre ou Faire sur certains territoires ajoute un accessoire : une frontale après une course de nuit, un brumisateur après un atelier de bouturage.</p>') + '</div>';
      $$('.animal', el).forEach(function (b) { b.onclick = function () { A.commit({ type: 'profile', patch: { animal: b.getAttribute('data-a') } }, { silent: true }).then(function () { A.Snd.tick(); A.screens.me.render(); $('.animal[data-a="' + b.getAttribute('data-a') + '"]').focus(); }); }; });
      $$('.slot', el).forEach(function (b) {
        b.onclick = function () {
          var s = b.getAttribute('data-s'), list = (opts[s] || []).concat([null]), cur = eq[s], i = list.indexOf(cur), nx = list[(i + 1) % list.length];
          var sl = Object.assign({}, slots); sl[s] = nx;
          var node = acc.filter(function (it) { return it.slot === s && A.itemFor(it) === nx; })[0];
          A.commit({ type: 'profile', patch: { slots: sl } }, { silent: true }).then(function () { if (node) return A.commit({ type: 'equip', slot: s, node: node.node }, { silent: true }); }).then(function () { A.Snd.tick(); A.screens.me.render(); $('.slot[data-s="' + s + '"]').focus(); });
        };
      });
      $$('[data-lv]', el).forEach(function (b) { b.onclick = function () { A.sheets.level(b.getAttribute('data-lv')); }; });
    }
  };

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

  /* ═════ réglages ═════ */
  A.openSettings = function () {
    var pf = A.state.profile, mode = A.store ? A.store.mode : 'local';
    A.dlg.open({
      kicker: 'Monde des possibles', title: 'Réglages',
      body: '<label class="lab" for="s-n">Ton prénom (facultatif)</label><input class="inp" id="s-n" value="' + esc(pf.name || '') + '">' +
        '<label class="lab" for="s-q">Ton quartier (facultatif)</label><input class="inp" id="s-q" value="' + esc(pf.quartier || '') + '" placeholder="Paris 11e">' +
        '<div class="opt"><b>Son discret</b><small>Une nappe douce et quelques notes quand le monde grandit. Coupé par défaut.</small><button class="btn btn-s" id="s-snd" aria-pressed="' + A.Snd.on + '">' + (A.Snd.on ? 'Couper le son' : 'Activer le son') + '</button></div>' +
        '<div class="opt"><b>Animations</b><small>Le monde suit aussi le réglage « réduire les animations » de ton appareil.</small><button class="btn btn-s" id="s-fast" aria-pressed="' + !!A.prefs.fast + '">' + (A.prefs.fast ? 'Réactiver les animations' : 'Réduire les animations') + '</button></div>' +
        '<div class="opt"><b>Ta sauvegarde</b><small>' + (mode === 'db' ? 'Enregistrée sur ton compte claude.ai et dans ce navigateur.' : 'Enregistrée dans ce navigateur.') + '</small><div class="row"><button class="btn btn-s" id="s-exp">' + A.ICO.download + 'Exporter ma sauvegarde</button><button class="btn btn-s" id="s-copy">Copier</button></div></div>' +
        '<div class="opt"><b>Recommencer</b><small>Rejouer l’arrivée, charger le profil de démonstration, ou repartir d’un monde vierge.</small><div class="row"><button class="btn btn-s" id="s-onb">Rejouer l’arrivée</button><button class="btn btn-s" id="s-demo">Profil de démonstration</button><button class="btn btn-s btn-danger" id="s-reset">Réinitialiser mon monde</button></div><div id="s-conf"></div></div>' +
        '<p class="note">Prototype de test. Les habitants sont fictifs ; les ressources et les quêtes sont réelles et vérifiées. Le QR d’hôte et les attestations sont simulés.</p>',
      foot: '<button class="btn btn-p" id="s-ok">Enregistrer</button>',
      mount: function (b, foot) {
        $('#s-snd', b).onclick = function () { $('#b-snd').click(); this.textContent = A.Snd.on ? 'Couper le son' : 'Activer le son'; this.setAttribute('aria-pressed', A.Snd.on); };
        $('#s-fast', b).onclick = function () { A.prefs.fast = !A.prefs.fast; A.fast = A.prefs.fast; A.savePrefs(); document.documentElement.classList.toggle('reduce', A.fast); this.textContent = A.fast ? 'Réactiver les animations' : 'Réduire les animations'; this.setAttribute('aria-pressed', A.fast); };
        var dump = function () { return JSON.stringify(JSON.parse(M.core.serialize(A.state)), null, 1); };
        $('#s-exp', b).onclick = function () { A.download('monde-des-possibles-' + A.today() + '.json', dump()).then(function (ok) { A.toast(ok ? 'Sauvegarde exportée.' : 'Export refusé par le navigateur : utilise « Copier ».'); }); };
        $('#s-copy', b).onclick = function () { try { navigator.clipboard.writeText(dump()).then(function () { A.toast('Sauvegarde copiée dans le presse-papiers.'); }, function () { A.toast('Copie refusée par le navigateur.'); }); } catch (e) { A.toast('Copie indisponible.'); } };
        $('#s-onb', b).onclick = function () { A.dlg.close(true); A.onboard.start(); };
        $('#s-demo', b).onclick = function () { A.dlg.close(true); A.onboard.demo(); };
        $('#s-reset', b).onclick = function () {
          $('#s-conf', b).innerHTML = '<p class="cap">Tout ton monde sera effacé de ce navigateur' + (mode === 'db' ? ' et de ton compte' : '') + '.</p><div class="row"><button class="btn btn-s" id="s-no">Garder mon monde</button><button class="btn btn-s btn-danger" id="s-yes">Effacer et recommencer</button></div>';
          $('#s-no', b).onclick = function () { $('#s-conf', b).innerHTML = ''; };
          $('#s-yes', b).onclick = function () { A.dlg.close(true); A.onboard.reset(); };
        };
        $('#s-ok', foot).onclick = function () { A.commit({ type: 'profile', patch: { name: $('#s-n', b).value.trim(), quartier: $('#s-q', b).value.trim() } }, { silent: true }).then(function () { A.dlg.close(); A.toast('Réglages enregistrés.'); }); };
      }
    });
  };
})();
