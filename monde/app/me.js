/* Monde des possibles · proto jouable · me.js
 * Écran Moi : personnage, emplacements, niveaux et objets signatures, accessoires. */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc, f = A.f;
  var seg = A.ui.seg, bindSeg = A.ui.bindSeg, head = A.ui.head;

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

})();
