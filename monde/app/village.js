/* Monde des possibles · proto v2 · village.js
 * Écran Village : l'île natale raconte son histoire. Grande scène (quartiers par domaine tournés vers leur île,
 * stade de chaque quartier, éléments touchables, monuments mis en valeur, l'avatar devant la maison), puis la
 * « Chronique de ton île » : frise des expériences vécues et des productions (plaisir, utilité, restitution, confiance).
 * Expose A.vg (petits rendus partagés avec Moi : plaisir et utilité, jauge de stade, restitution). */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc, f = A.f;
  var head = A.ui.head;
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var PL = (A.flows && A.flows.PL) || ['bof', 'mitigé', 'bien', 'très bien', 'génial'];
  var UT = (A.flows && A.flows.UT) || ['inutile', 'un peu', 'utile', 'très utile', 'décisif'];
  var CHRON_FIRST = 6;          // entrées visibles avant « Voir toute la chronique »
  var chronAll = false;

  /* ───── petits rendus partagés (A.vg) ───── */
  // Plaisir (pastilles rondes) et utilité (briques carrées) : forme + mot, jamais la couleur seule, pas de chiffre en gros
  function meter(kind, n) {
    n = Math.max(0, Math.min(5, Math.round(n || 0)));
    var words = kind === 'pl' ? PL : UT, label = kind === 'pl' ? 'Plaisir' : 'Utilité', s = '';
    for (var i = 0; i < 5; i++) {
      var on = i < n, x = 1 + i * 11;
      s += kind === 'pl' ? '<circle cx="' + (x + 4) + '" cy="5" r="4" class="' + (on ? 'on' : '') + '"/>' : '<rect x="' + x + '" y="1" width="8" height="8" rx="1.6" class="' + (on ? 'on' : '') + '"/>';
    }
    return '<span class="vg-meter vg-' + kind + '" role="img" aria-label="' + label + ' : ' + (words[n - 1] || 'non dit') + ', ' + n + ' sur 5"><svg viewBox="0 0 55 10" aria-hidden="true">' + s + '</svg><small aria-hidden="true">' + (kind === 'pl' ? 'plaisir ' : 'utilité ') + (words[n - 1] || '') + '</small></span>';
  }
  function pu(pl, ut) { return '<span class="vg-pu">' + meter('pl', pl) + meter('ut', ut) + '</span>'; }
  // Jauge de stade 1 à 5 (HTML)
  function stageGauge(stage, label) {
    var s = '<span class="vg-stage" role="img" aria-label="' + esc(label || 'Stade') + ' ' + stage + ' sur 5">';
    for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= stage ? 'on' : '') + '"></i>';
    return s + '</span>';
  }
  // Restitution d'une expérience longue (lieux, appris, à transmettre)
  function restit(k) {
    var r = k.restitution || {}, rows = [];
    if (r.appris) rows.push('<p class="vg-q"><span class="sr">Ce que tu as appris : </span>« ' + esc(r.appris) + ' »</p>');
    if (r.lieux) rows.push('<p class="vg-r"><span class="vg-ri" aria-hidden="true">' + PIN + '</span><span><span class="sr">Lieux recommandés : </span>' + esc(r.lieux) + '</span></p>');
    if (r.transmettre) rows.push('<p class="vg-r"><span class="vg-ri" aria-hidden="true">' + A.ICO.heart + '</span><span><span class="sr">Ce que tu pourrais transmettre : </span>' + esc(r.transmettre) + '</span></p>');
    return rows.length ? '<div class="vg-resti">' + rows.join('') + '</div>' : '';
  }
  var PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>';
  A.vg = { meter: meter, pu: pu, stage: stageGauge, restit: restit, PL: PL, UT: UT };

  /* ───── données ───── */
  function allElements(v) { var all = []; A.domains().forEach(function (d) { v.village[d].elements.forEach(function (e) { all.push(e); }); }); return all; }
  function elementOf(v, node) { var d = A.world.nodes[node] && A.world.nodes[node].domain; return d && v.village[d] ? v.village[d].elements.filter(function (e) { return e.node === node; })[0] : null; }
  function storyKeys() {
    return A.state.keys.map(function (k, i) { return { k: k, i: i }; }).filter(function (x) { return M.core.counts(x.k) && (x.k.type === 'vivre' || x.k.type === 'faire') && A.world.nodes[x.k.node]; })
      .sort(function (a, b) { return (b.k.at || 0) - (a.k.at || 0) || b.i - a.i; }).map(function (x) { return x.k; });
  }
  // Quartiers montrés : îles abordées, plus celles qui ont déjà des éléments
  function quarters(v) {
    var isl = A.prog().islands;
    return A.domains().filter(function (d) { return isl.indexOf(d) >= 0 || v.village[d].elements.length; });
  }

  /* ───── scène de l'île ───── */
  function islandFrame() {
    var g = A.map.homeGeo(), xs = [], ys = [];
    g.rings[0].forEach(function (q) { xs.push(q[0]); ys.push(q[1]); });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    return { g: g, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, rx: (x1 - x0) / 2, ry: (y1 - y0) / 2 };
  }
  // Angle du quartier d'un domaine (tourné vers son île) : direction moyenne de ses emplacements
  function quarterAngle(fr, d) {
    var s = A.map.villageSlots(d), mx = 0, my = 0;
    s.forEach(function (p) { mx += p[0]; my += p[1]; });
    mx /= s.length; my /= s.length;
    return Math.atan2((my - fr.cy - 14) / fr.ry, (mx - fr.cx) / fr.rx);
  }
  function local(fr, a, r) { return [fr.cx + Math.cos(a) * r * fr.rx, fr.cy + 14 + Math.sin(a) * r * fr.ry]; }
  // Éléments plus espacés que sur la carte (rayon .36→.88 ramené à .5→.9) : la scène est vue de près
  function spread(fr, q) {
    var dx = (q.x - fr.cx) / fr.rx, dy = (q.y - fr.cy - 14) / fr.ry, r = Math.hypot(dx, dy) || 0.001, a = Math.atan2(dy, dx);
    var r2 = Math.min(0.9, 0.5 + (r - 0.36) * 0.77);
    return local(fr, a, r2);
  }
  function sceneSvg(v, qs) {
    var fr = islandFrame(), S = 1.45, mob = window.innerWidth < 600, items = [], over = [], under = [];
    var bx = [], by = [];
    function grow(x, y) { bx.push(x); by.push(y); }
    var hb = A.map.homeBox().map(Number); grow(hb[0], hb[1]); grow(hb[0] + hb[2], hb[1] + hb[3]);
    var placed = A.map.villagePlaced().map(function (q) { var l = spread(fr, q), p = A.map.vpos(l[0], l[1]); return { e: q.e, p: p }; });
    // sols des quartiers : un secteur teinté par domaine
    qs.forEach(function (d) {
      var a0 = quarterAngle(fr, d), pts = [], step = 8 * Math.PI / 180, half = 34 * Math.PI / 180;
      for (var a = a0 - half; a <= a0 + half + 1e-6; a += step) pts.push(A.map.vpos.apply(null, local(fr, a, 0.97)));
      for (var b = a0 + half; b >= a0 - half - 1e-6; b -= step) pts.push(A.map.vpos.apply(null, local(fr, b, 0.34)));
      under.push('<path class="vg-plot" d="M' + pts.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join('L') + 'Z" style="--c:' + A.ink(d) + '"/>');
    });
    placed.forEach(function (q) {
      var e = q.e, mon = e.monument, sc = mon ? S * 1.12 : S;
      grow(q.p[0] - 40, q.p[1] - 110 * sc / S); grow(q.p[0] + 40, q.p[1] + 14);
      items.push({ y: q.p[1], s: '<g class="vg-el' + (mon ? ' vg-mon' : '') + '" data-v="' + esc(e.id) + '" tabindex="0" role="button" aria-label="' + esc(e.name) + (mon ? ', monument' : '') + ', quartier ' + esc(A.short(e.domain)) + '" transform="translate(' + f(q.p[0]) + ' ' + f(q.p[1]) + ')">' +
        (mon ? '<ellipse class="vg-halo" rx="46" ry="15" cy="2"/>' : '') +
        '<rect class="vg-hit" x="-34" y="-96" width="68" height="104" rx="14"/><g class="vg-in" transform="scale(' + f(sc) + ')">' + A.map.elementSvg(e) + '</g>' +
        (mon ? '<g class="vg-star" transform="translate(0 ' + f(-104 * sc / S) + ')"><circle r="10"/><path d="M0 -6.5l1.9 4.2 4.6.5-3.4 3.1 1 4.5L0 3.5l-4.1 2.3 1-4.5-3.4-3.1 4.6-.5z"/></g>' : '') + '</g>' });
    });
    var hp = A.map.vpos(-8, 18), ap = A.map.vpos(30, 44);
    items.push({ y: hp[1], s: '<g class="vg-home" transform="translate(' + f(hp[0]) + ' ' + f(hp[1]) + ') scale(1.55)">' + K.village({ kind: 'utilite', level: 2, domain: 'home' }) + '</g>' });
    items.push({ y: ap[1] + 0.1, s: '<g class="vg-av" transform="translate(' + f(ap[0] - 30) + ' ' + f(ap[1] - 70) + ') scale(.3)">' + K.avatar({ animal: A.state.profile.animal, stages: v.levels, slots: A.avatarSlots(), bare: true }) + '</g>' });
    // étiquettes des quartiers : nom + jauge de stade, posées au bord de l'île du côté de l'île du domaine
    qs.forEach(function (d) {
      var a0 = quarterAngle(fr, d), rim = A.map.vpos.apply(null, local(fr, a0, 1.0)), lab = A.short(d), st = v.village[d].stage, n = v.village[d].elements.length;
      var mine = placed.filter(function (q) { return q.e.domain === d; }), back = Math.sin(a0) < -0.5;
      var fs = mob ? 23 : 17, w = Math.max(mob ? 120 : 96, lab.length * fs * 0.6 + 26), h = mob ? 62 : 50;
      // quartier du fond : étiquette au-dessus des toits ; quartiers des côtés : sur la plage, devant leurs éléments
      var y = back ? (mine.length ? Math.min(rim[1], Math.min.apply(null, mine.map(function (q) { return q.p[1] - 100; })) - h / 2 - 4) : rim[1])
        : Math.max(rim[1], mine.length ? Math.max.apply(null, mine.map(function (q) { return q.p[1]; })) : rim[1]) + h / 2 + 12;
      var x = Math.max(hb[0] + w / 2 + 4, Math.min(hb[0] + hb[2] - w / 2 - 4, back ? rim[0] : rim[0] * 0.86));
      grow(x - w / 2 - 6, y - h / 2 - 6); grow(x + w / 2 + 6, y + h / 2 + 6);
      var pr = mob ? 6 : 4.6, pg = mob ? 16 : 13, pips = ''; for (var i = 1; i <= 5; i++) pips += '<circle cx="' + f((i - 3) * pg) + '" cy="' + (mob ? 15 : 12) + '" r="' + pr + '" class="' + (i <= st ? 'on' : '') + '"/>';
      over.push('<g class="vg-qlab' + (n ? '' : ' vg-qempty') + '" style="--c:' + A.ink(d) + '" transform="translate(' + f(x) + ' ' + f(y) + ')" aria-hidden="true"><rect x="' + f(-w / 2) + '" y="' + f(-h / 2) + '" width="' + f(w) + '" height="' + h + '" rx="16"/>' +
        '<text y="' + (mob ? -4 : -3) + '" text-anchor="middle" font-size="' + fs + '">' + esc(lab) + '</text><g class="vg-pips">' + pips + '</g></g>');
    });
    var x0 = Math.min.apply(null, bx) - 8, y0 = Math.min.apply(null, by) - 8, x1 = Math.max.apply(null, bx) + 8, y1 = Math.max.apply(null, by) + 8;
    var all = allElements(v);
    return '<svg viewBox="' + [f(x0), f(y0), f(x1 - x0), f(y1 - y0)].join(' ') + '" role="group" aria-label="Ton île natale : ' + A.plural(all.length, 'élément') + (qs.length ? ', quartiers ' + qs.map(function (d) { return A.short(d) + ' au stade ' + v.village[d].stage; }).join(', ') : '') + '">' +
      K.island(fr.g, { domain: 'home' }) + under.join('') + items.sort(function (a, c) { return a.y - c.y; }).map(function (x) { return x.s; }).join('') + over.join('') + '</svg>';
  }

  // Légende visuelle : le plaisir fait pousser, l'utilité construit, l'expérience longue érige un monument
  function legend() {
    var pic = function (svg, vb) { return '<svg viewBox="' + vb + '" aria-hidden="true">' + svg + '</svg>'; };
    return '<ul class="vg-leg">' +
      '<li>' + pic(K.village({ kind: 'plaisir', level: 3, domain: 'plantes', pleasure: 5 }), '-30 -62 60 68') + '<span>Le plaisir fait pousser</span></li>' +
      '<li>' + pic(K.village({ kind: 'utilite', level: 3, domain: 'musique' }), '-30 -78 60 84') + '<span>L’utilité construit</span></li>' +
      '<li>' + pic(K.monument({ domain: 'trail' }), '-30 -70 60 76') + '<span>Une expérience longue érige un monument</span></li></ul>';
  }

  function quarterStrip(v, qs) {
    if (!qs.length) return '';
    return '<ul class="vg-quarters" aria-label="Quartiers de ton village">' + qs.map(function (d) {
      var q = v.village[d], n = q.elements.length;
      return '<li><button class="vg-qb" data-q="' + d + '" style="--c:' + A.ink(d) + '"><span class="vg-qn"><i class="vg-qsw" aria-hidden="true"></i>' + esc(A.short(d)) + '</span>' +
        stageGauge(q.stage, 'Quartier ' + A.short(d) + ', stade') + '<small>stade ' + q.stage + ' · ' + (n ? A.plural(n, 'élément') + (q.monuments ? ' · ' + A.plural(q.monuments, 'monument') : '') : 'à bâtir') + '</small></button></li>';
    }).join('') + '</ul>';
  }

  /* ───── chronique ───── */
  function monthOf(ms) { var d = new Date(ms || 0); return MOIS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function entry(k, v) {
    var n = A.world.nodes[k.node], d = n.domain, e = elementOf(v, k.node), viv = k.type === 'vivre', long = viv && M.levels.isLong(k);
    var title = viv ? (k.title || n.name) : 'Production : ' + ((A.sheets.MAKE_L || {})[k.source] || k.source || 'production');
    var restDone = long && M.levels.restitutionComplete(k.restitution);
    var canProof = viv && k.trust === 'declare' && A.has('proofs');
    return '<li class="vg-e' + (long ? ' vg-long' : '') + '" style="--c:' + A.ink(d) + '"><span class="vg-dot" aria-hidden="true">' + K.keyIcon(k.type, { got: true }) + '</span>' +
      '<article class="vg-card">' +
      (e ? '<button class="vg-pic" data-el="' + esc(e.id) + '" aria-label="Voir l’élément « ' + esc(e.name) + ' »"><svg viewBox="-40 -100 80 108" aria-hidden="true">' + A.map.elementSvg(e) + '</svg></button>' : '') +
      '<div class="vg-body"><div class="vg-meta"><span>' + A.fmtDate(k.at) + '</span><span class="vg-dom">' + esc(A.short(d)) + '</span><span>' + (viv ? 'expérience vécue' : 'production') + '</span></div>' +
      '<h3>' + esc(title) + '</h3>' +
      (viv ? pu(k.pleasure, k.utility) : '<p class="vg-sub">' + esc(n.name) + '</p>') +
      (long ? '<p class="vg-badge"><svg viewBox="-30 -70 60 76" aria-hidden="true">' + K.monument({ domain: d }) + '</svg>Expérience longue · ' + A.plural(k.months || 1, 'mois', 'mois') + (restDone ? ' · compte double' : '') + '</p>' + restit(k) +
        (restDone ? '' : '<button class="link vg-tell" data-tell="' + esc(k.id) + '">La raconter en trois réponses</button>') : '') +
      (k.trust ? '<p class="vg-trust">' + K.trustChip(k.trust) + '</p>' : '') + '</div>' +
      '<div class="vg-foot"><button class="link" data-node="' + esc(k.node) + '">Voir le territoire</button>' +
      (canProof ? '<button class="link" data-up="' + esc(k.id) + '">Ajouter une preuve</button>' : '') + '</div></article></li>';
  }
  function chronicle(v) {
    var ks = storyKeys(); if (!ks.length) return '';
    var shown = chronAll ? ks : ks.slice(0, CHRON_FIRST), out = [], cur = null;
    shown.forEach(function (k) { var m = monthOf(k.at); if (m !== cur) { cur = m; out.push('<li class="vg-month"><span>' + esc(m) + '</span></li>'); } out.push(entry(k, v)); });
    return '<section class="vg-chron" aria-labelledby="vg-chron-t"><h2 id="vg-chron-t">Chronique de ton île</h2><ol class="vg-tl">' + out.join('') + '</ol>' +
      (ks.length > shown.length ? '<button class="btn btn-s vg-more" id="vg-more">Voir toute la chronique (' + ks.length + ')</button>' : '') + '</section>';
  }

  // Raconter une expérience longue après coup (action « restitution » du moteur)
  function tell(keyId) {
    var k = M.keys.findKey(A.state, keyId); if (!k) return;
    var r = k.restitution || {};
    A.dlg.open({
      kicker: esc(A.short(k.domain)) + ' · expérience longue', title: esc(k.title || A.world.nodes[k.node].name),
      body: A.flows.restitution('vt'), foot: '<button class="btn" id="vt-no">Plus tard</button><button class="btn btn-p" id="vt-ok">Enregistrer</button>',
      mount: function (b, foot) {
        $('#vt-l', b).value = r.lieux || ''; $('#vt-a', b).value = r.appris || ''; $('#vt-t', b).value = r.transmettre || '';
        $('#vt-no', foot).onclick = function () { A.dlg.close(); };
        $('#vt-ok', foot).onclick = function () {
          A.dlg.close(true);
          A.commit({ type: 'restitution', key: keyId, answers: { lieux: $('#vt-l', b).value.trim(), appris: $('#vt-a', b).value.trim(), transmettre: $('#vt-t', b).value.trim() } }, { node: k.node });
        };
      }
    });
  }

  /* ═════ Village ═════ */
  A.screens.village = {
    render: function () {
      var el = $('#sc-village'), v = A.view(), qs = quarters(v), all = allElements(v), empty = !storyKeys().length;
      el.innerHTML = '<div class="scr vg">' + head('Ton île natale', 'Ton village', empty ? '' : 'Chaque expérience vécue y pose un élément. Touche-les : ils racontent.') +
        (empty ? '' : A.tip('village', 'Touche un élément de ton île : il te rappelle l’expérience qui l’a fait naître.')) +
        '<div class="vg-scene">' + sceneSvg(v, qs) + '</div>' +
        (empty ? '<div class="vg-empty"><p>Ton île attend sa première expérience.</p><button class="btn btn-p btn-l" id="vg-go">' + A.ICO.map + 'Choisir un territoire sur la carte</button></div>'
          : '<div class="vg-cols"><div class="vg-side">' + quarterStrip(v, qs) + legend() + '</div>' + chronicle(v) + '</div>') + '</div>';
      function open(id) { var e = all.filter(function (x) { return x.id === id; })[0]; if (e) A.sheets.element(e); }
      $$('.vg-el', el).forEach(function (g) {
        g.addEventListener('click', function () { A.Snd.tick(); open(g.getAttribute('data-v')); });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(g.getAttribute('data-v')); } });
      });
      $$('[data-el]', el).forEach(function (b) { b.onclick = function () { open(b.getAttribute('data-el')); }; });
      $$('[data-q]', el).forEach(function (b) { b.onclick = function () { A.sheets.level(b.getAttribute('data-q')); }; });
      $$('[data-node]', el).forEach(function (b) { b.onclick = function () { A.show('map'); A.map.goto(b.getAttribute('data-node')); }; });
      $$('[data-up]', el).forEach(function (b) { b.onclick = function () { A.flows.upgrade(b.getAttribute('data-up')); }; });
      $$('[data-tell]', el).forEach(function (b) { b.onclick = function () { tell(b.getAttribute('data-tell')); }; });
      var more = $('#vg-more', el); if (more) more.onclick = function () { chronAll = true; A.screens.village.render(); var t = $('.vg-tl li:nth-child(' + (CHRON_FIRST + 2) + ') button', el); if (t) t.focus(); };
      var go = $('#vg-go', el); if (go) go.onclick = function () { A.show('map'); };
      A.bindTips(el);
      lastMob = window.innerWidth < 600;
    }
  };
  // Étiquettes de la scène dimensionnées pour le mobile ou l'ordinateur : redessiner au franchissement du seuil
  var lastMob = null, rT = null;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { if (A.current === 'village' && lastMob !== null && lastMob !== (window.innerWidth < 600)) A.screens.village.render({ keepScroll: true }); }, 200); });
})();
