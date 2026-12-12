/* Monde des possibles · proto jouable · village.js
 * Écran Village : l'île natale, ses quartiers et ses éléments racontés. */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc, f = A.f;
  var seg = A.ui.seg, bindSeg = A.ui.bindSeg, head = A.ui.head;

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

})();
