/* Monde des possibles · proto jouable · world-map.js
 * Carte du monde (l'archipel) : île natale au centre avec le village, une île par domaine disposée autour (N domaines),
 * îles sans nom sous la mer de nuages, pontons flottants entre le village et chaque île (graphe de marche),
 * salles ouvertes, arches des ponts entre îles. Les territoires ne s'affichent plus ici : on les découvre en marchant
 * dans l'île (island-map.js). Garde aussi le village rapproché et le monde d'un voisin (miniWorld). */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, DA = A.DA, f = A.f, esc = A.esc, WK = A.walk;
  var WM = A.worldMap = {};
  var L = null;

  /* ───── disposition (inchangée : le village, les salles et le monde d'un voisin en dépendent) ───── */
  WM.layout = function () {
    var ds = A.domains(), N = ds.length, isl = [], np = {}, geo = {}, nPts = K.painter().islandPoints || 48;
    isl.push({ id: 'home', domain: 'home', cx: 0, cy: 0, rx: 210, ry: 160, tiers: 2, seed: 4, wobble: 0.1, ang: 90 });
    var spread = N > 1 ? Math.min(70, 220 / (N - 1)) : 0, R = 640 + Math.max(0, N - 3) * 80;
    ds.forEach(function (d, i) {
      var deg = -90 + (i - (N - 1) / 2) * spread, a = deg * Math.PI / 180;
      isl.push({ id: d, domain: d, cx: Math.round(Math.cos(a) * R), cy: Math.round(Math.sin(a) * R * 0.95), rx: 240, ry: 220, tiers: 5, seed: (M.util.hash(d) % 89) + 7, ang: deg });
    });
    isl.forEach(function (i) { geo[i.id] = K.islandGeo(Object.assign({ n: nPts }, i)); });
    var far = [], r = M.util.rng(77);
    for (var k = 0; k < 13; k++) {
      var aa = (k / 13) * Math.PI * 2 + r() * 0.3, rr = 1250 + r() * 420;
      far.push(K.islandGeo({ id: 'far' + k, cx: Math.round(Math.cos(aa) * rr * 1.25), cy: Math.round(Math.sin(aa) * rr), rx: 200 + r() * 120, ry: 150 + r() * 70, tiers: 3 + Math.floor(r() * 3), seed: 31 + k * 10, n: nPts }));
    }
    // positions des territoires sur les petites îles : seulement pour le monde d'un voisin (miniWorld)
    ds.forEach(function (d) {
      var dom = A.world.domains[d], g = geo[d], branches = Object.keys(dom.branches), total = dom.nodes.length, acc = 0, center = {};
      var w0 = dom.branches[branches[0]].length / total * 360, start = 90 - w0 / 2;
      branches.forEach(function (b) { var w = dom.branches[b].length / total * 360; center[b] = start + acc + w / 2; acc += w; });
      for (var t = 1; t <= 5; t++) {
        var ids = dom.nodes.filter(function (id) { return A.world.nodes[id].tier === t; });
        if (!ids.length) continue;
        var byB = {};
        var des = ids.map(function (id) { var n = A.world.nodes[id], arr = byB[n.branch] = byB[n.branch] || []; arr.push(id); return { id: id, a: center[n.branch], b: n.branch }; });
        des.forEach(function (x) { var arr = byB[x.b], kk = arr.indexOf(x.id); x.a = x.a + (kk - (arr.length - 1) / 2) * 9; });
        des.sort(function (p, q) { return p.a - q.a; });
        var n = des.length, minSep = Math.min(360 / n, t >= 4 ? 50 : 26) * 0.92;
        for (var it = 0; it < 60; it++) for (var j = 0; j < n; j++) {
          var p = des[j], q = des[(j + 1) % n], gap = (q.a - p.a + (j === n - 1 ? 360 : 0));
          if (n > 1 && gap < minSep) { var push = (minSep - gap) / 2; p.a -= push; q.a += push; }
        }
        des.forEach(function (x, jj) {
          var tt = t === 5 ? 0.45 : n > 9 ? (jj % 2 ? 0.28 : 0.72) : 0.5, pt = g.band(t, x.a, tt);
          np[x.id] = { id: x.id, d: d, x: pt[0], y: pt[1], p: K.project(pt[0], pt[1], K.tierZ(t)), ang: x.a, tier: t };
        });
      }
    });
    L = { isl: isl, geo: geo, far: far, np: np, byId: {} };
    isl.forEach(function (i) { L.byId[i.id] = i; });
    return L;
  };
  WM.L = function () { if (!L) WM.layout(); return L; };
  WM.reset = function () { L = null; };

  function onIsl(d) { return A.prog().islands.indexOf(d) >= 0; }
  WM.onIsland = onIsl;
  var TEASE = { musique: 'On y entend des basses au loin, sous la brume.', trail: 'Des sentiers montent dans la brume, vers des crêtes.', plantes: 'Une odeur de terre humide et de feuilles mouillées.' };
  WM.tease = function (d) { return TEASE[d] || 'Quelque chose attend sous le brouillard.'; };

  /* ───── village (île natale) ───── */
  function homeZ(x, y) { var g = L.geo.home, k = 0; for (var r = 0; r < g.rings.length; r++) if (g.inside(r, x, y)) k = r + 1; return K.tierZ(k); }
  function vpos(x, y) { return K.project(x, y, homeZ(x, y)); }
  WM.vpos = function (x, y) { WM.L(); return vpos(x, y); };
  WM.homeGeo = function () { return WM.L().geo.home; };
  WM.homeBox = function () {
    WM.L();
    var xs = [], ys = []; L.geo.home.rings[0].forEach(function (q) { var p = K.project(q[0], q[1], 0); xs.push(p[0]); ys.push(p[1]); });
    var x0 = Math.min.apply(null, xs) - 16, y0 = Math.min.apply(null, ys) - 70, x1 = Math.max.apply(null, xs) + 16, y1 = Math.max.apply(null, ys) + 24;
    return [f(x0), f(y0), f(x1 - x0), f(y1 - y0)];
  };
  WM.villageSlots = function (d) {
    WM.L();
    var isl = L.byId[d], home = L.byId.home, out = [], rings = [[0.36, [-24, 0, 24]], [0.56, [-36, -12, 12, 36]], [0.74, [-40, -20, 0, 20, 40]], [0.88, [-30, -10, 10, 30]]];
    rings.forEach(function (rg) { rg[1].forEach(function (da) { var a = (isl.ang + da) * Math.PI / 180; out.push([home.cx + Math.cos(a) * rg[0] * home.rx, home.cy + 14 + Math.sin(a) * rg[0] * home.ry]); }); });
    return out;
  };
  WM.villagePlaced = function (view, state) {
    WM.L();
    view = view || A.view(); state = state || A.state;
    var order = {}; state.keys.forEach(function (k, i) { if (order[k.node] === undefined && (k.type === 'vivre' || k.type === 'faire')) order[k.node] = i; });
    var out = [];
    Object.keys(view.village).forEach(function (d) {
      var slots = WM.villageSlots(d), els = view.village[d].elements.slice().sort(function (a, b) { return (order[a.node] || 0) - (order[b.node] || 0); });
      els.forEach(function (e, i) {
        var s = slots[i % slots.length], j = Math.floor(i / slots.length), x = s[0] + j * 16, y = s[1] - j * 10;
        out.push({ e: e, x: x, y: y, p: vpos(x, y) });
      });
    });
    return out.sort(function (a, b) { return a.p[1] - b.p[1]; });
  };
  WM.elementSvg = function (e, grow) {
    var inner = '', sc = 0.86 + (e.stage || 1) * 0.05;
    inner += K.village({ kind: 'utilite', level: Math.max(1, Math.min(3, e.floors)), domain: e.domain });
    if (e.growth > 0) inner += '<g transform="translate(17 5)">' + K.village({ kind: 'plaisir', level: Math.min(3, e.growth), domain: e.domain, pleasure: e.pleasure }) + '</g>';
    if (e.monument) inner += '<g transform="translate(-26 8) scale(.85)">' + K.monument({ domain: e.domain }) + '</g>';
    return '<g transform="scale(' + f(sc) + ')"><g' + (grow ? ' class="mk-grow"' : '') + '>' + inner + '</g></g>';
  };
  WM.villagePos = function (eid) { var q = WM.villagePlaced().filter(function (x) { return x.e.id === eid; })[0]; return q ? q.p : vpos(0, 10); };
  WM.villageSvg = function (growIds) {
    var placed = WM.villagePlaced(), hp = vpos(-8, 18);
    var items = placed.map(function (q) { return { y: q.p[1], s: '<g class="vil" data-v="' + q.e.id + '" transform="translate(' + f(q.p[0]) + ' ' + f(q.p[1]) + ')"><g class="vsc">' + WM.elementSvg(q.e, growIds && growIds.indexOf(q.e.id) >= 0) + '</g></g>' }; });
    items.push({ y: hp[1], s: '<g class="vil" data-v="home" transform="translate(' + f(hp[0]) + ' ' + f(hp[1]) + ')"><g class="vsc">' + K.village({ kind: 'utilite', level: 2, domain: 'home' }) + '</g></g>' });
    return items.sort(function (a, b) { return a.y - b.y; }).map(function (x) { return x.s; }).join('');
  };

  /* ───── salles ouvertes (repères vus depuis l'archipel) ───── */
  WM.roomSpots = function () {
    WM.L();
    var v = A.view(), out = [];
    if (!A.has('rooms')) return out;
    A.domains().filter(onIsl).forEach(function (d) {
      (v.rooms[d] || []).forEach(function (r) {
        if (!r.open) return;
        var g = L.geo[d], a = 100 + r.tier * 4, pt = g.band(r.tier, a, 0.5);
        out.push({ d: d, tier: r.tier, name: r.name, p: K.project(pt[0], pt[1], K.tierZ(r.tier)) });
      });
    });
    return out;
  };
  WM.roomsSvg = function () {
    return WM.roomSpots().map(function (r) { return '<g class="roomb" data-room="' + r.d + '-' + r.tier + '" transform="translate(' + f(r.p[0]) + ' ' + f(r.p[1]) + ')"><g class="vsc">' + K.roomBuilding({ domain: r.d, tier: r.tier, open: true }) + '</g></g>'; }).join('');
  };

  /* ───── graphe de marche : place du village, pontons ───── */
  WM.graph = function () {
    WM.L();
    var g = WK.graph(), home = L.byId.home, hp = [30, 44];
    WK.addV(g, 'home', hp[0], hp[1], homeZ(hp[0], hp[1]), 'home', 'home');
    A.domains().forEach(function (d) {
      var isl = L.byId[d], ang = Math.atan2(isl.cy - home.cy, isl.cx - home.cx) * 180 / Math.PI;
      var hs = L.geo.home.ringAt(0, ang), is = L.geo[d].ringAt(0, ang + 180);
      var mid = L.geo.home.ringAt(1, ang);
      // sur l'île natale : de la place au bord, puis le ponton
      WK.addV(g, 'hw:' + d, mid[0] * 0.55 + hp[0] * 0.45, mid[1] * 0.55 + hp[1] * 0.45, homeZ(mid[0] * 0.55 + hp[0] * 0.45, mid[1] * 0.55 + hp[1] * 0.45), 'way');
      WK.addV(g, 'hd:' + d, hs[0], hs[1], K.tierZ(1), 'way');
      var a0 = [hs[0] + (is[0] - hs[0]) * 0.04, hs[1] + (is[1] - hs[1]) * 0.04], a1 = [is[0] - (is[0] - hs[0]) * 0.04, is[1] - (is[1] - hs[1]) * 0.04];
      var nx = -(a1[1] - a0[1]), ny = a1[0] - a0[0], nl = Math.hypot(nx, ny) || 1, bend = (isl.cx < -60 ? -1 : isl.cx > 60 ? 1 : 0.4) * 46;
      var ids = ['home', 'hw:' + d, 'hd:' + d], N = 7;
      for (var i = 0; i <= N; i++) {
        var t = i / N, x = a0[0] + (a1[0] - a0[0]) * t + nx / nl * bend * Math.sin(Math.PI * t), y = a0[1] + (a1[1] - a0[1]) * t + ny / nl * bend * Math.sin(Math.PI * t);
        var id = 'pt:' + d + ':' + i; WK.addV(g, id, x, y, 3, 'pontoon', d); ids.push(id);
      }
      WK.addV(g, 'dock:' + d, is[0], is[1], K.tierZ(1), 'dock', d); ids.push('dock:' + d);
      WK.chain(g, ids, 'pontoon');
    });
    return g;
  };

  // Ponton : planches sur pilotis le long du chemin (pastel bois), brumeux vers une île sans nom
  function pontoonSvg(g, d) {
    var pts = [], i = 0; while (g.v['pt:' + d + ':' + i]) { var v = g.v['pt:' + d + ':' + i]; pts.push(K.project(v.x, v.y, v.z)); i++; }
    var dk = g.v['dock:' + d], hd = g.v['hd:' + d];
    pts.unshift(K.project(hd.x, hd.y, hd.z)); pts.push(K.project(dk.x, dk.y, dk.z));
    var dd = K.util.smooth(pts, false), posts = '';
    for (var k = 1; k < pts.length - 1; k++) {
      var p = pts[k], q = pts[k + 1] || pts[k], ax = q[0] - p[0], ay = q[1] - p[1], al = Math.hypot(ax, ay) || 1, ox = -ay / al * 13, oy = ax / al * 13;
      posts += '<path d="M' + f(p[0] + ox) + ' ' + f(p[1] + oy) + 'v7M' + f(p[0] - ox) + ' ' + f(p[1] - oy) + 'v7" stroke="#8c6e57" stroke-width="2.6" stroke-linecap="round"/>';
    }
    var anon = !onIsl(d);
    return '<g class="pontoon' + (anon ? ' anon' : '') + '" data-pontoon="' + d + '">' + posts +
      '<path d="' + dd + '" fill="none" stroke="#3b2f55" stroke-opacity=".12" stroke-width="27" stroke-linecap="round" transform="translate(2 6)"/>' +
      '<path d="' + dd + '" fill="none" stroke="#b78f66" stroke-width="25" stroke-linecap="round"/>' +
      '<path d="' + dd + '" fill="none" stroke="#efd6b0" stroke-width="19" stroke-linecap="round"/>' +
      '<path d="' + dd + '" fill="none" stroke="#d3b088" stroke-width="19" stroke-dasharray="2 6"/></g>';
  }

  /* ───── arches des ponts entre îles (fonction « ponts ») ───── */
  WM.bridgesSvg = function () {
    if (!A.has('bridges')) return '';
    var v = A.view(), pairs = {}, out = '';
    A.domains().forEach(function (d) {
      (v.map[d].bridges || []).forEach(function (b) {
        var na = A.world.nodes[b.a], nb = A.world.nodes[b.b]; if (!na || !nb) return;
        if (v.zones[b.a] === 'unconscious' || v.zones[b.b] === 'unconscious' || !onIsl(na.domain) || !onIsl(nb.domain)) return;
        var key = [na.domain, nb.domain].sort().join('|'); if (!pairs[key]) pairs[key] = b;
      });
    });
    Object.keys(pairs).forEach(function (key) {
      var ds = key.split('|'), a = L.byId[ds[0]], c = L.byId[ds[1]], b = pairs[key];
      var p = K.project(a.cx, a.cy - a.ry * 0.25, K.tierZ(4)), q = K.project(c.cx, c.cy - c.ry * 0.25, K.tierZ(4));
      var mx = (p[0] + q[0]) / 2, my = Math.min(p[1], q[1]) - Math.hypot(p[0] - q[0], p[1] - q[1]) * 0.28, dd = 'M' + f(p[0]) + ' ' + f(p[1]) + 'Q' + f(mx) + ' ' + f(my) + ' ' + f(q[0]) + ' ' + f(q[1]);
      var midx = 0.25 * p[0] + 0.5 * mx + 0.25 * q[0], midy = 0.25 * p[1] + 0.5 * my + 0.25 * q[1];
      out += '<g class="bridge" data-bridge="' + esc(b.id) + '"><path d="' + dd + '" fill="none" stroke="#ffffff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="' + dd + '" fill="none" stroke="#d49a00" stroke-opacity=".8" stroke-width="2.4" stroke-dasharray="1.5 9" stroke-linecap="round"/>' +
        '<g transform="translate(' + f(midx) + ' ' + f(midy) + ')"><g class="vsc"><circle r="11" fill="#fff8e0" stroke="#e5a400" stroke-width="2.2"/><path d="M-5 2Q0 -6 5 2" fill="none" stroke="#b07a00" stroke-width="1.8" stroke-linecap="round"/></g></g></g>';
    });
    return out;
  };

  function fogLabels() {
    var v = A.view(), out = '', tot = v.gauges.global.display.unconscious;
    A.domains().forEach(function (d) {
      var w = v.gauges.domains[d].display.unconscious, isl = L.byId[d], p = K.project(isl.cx, isl.cy - isl.ry * 0.55, K.tierZ(5) + 118);
      if (w > 0) out += '<g class="fogl" data-d="' + d + '" data-u="' + w + '">' + K.fogLabel({ x: p[0], y: p[1], text: '≈ ' + A.num(w), sub: onIsl(d) ? 'niches sous le brouillard' : 'niches sur une île sans nom', size: 30 }) + '</g>';
    });
    var top = Math.min.apply(null, A.domains().map(function (d) { return L.byId[d].cy - L.byId[d].ry; }));
    var gp = K.project(0, top - 330, 60);
    out += '<g class="fogl fogl-g" data-u="' + tot + '">' + K.fogLabel({ x: gp[0], y: gp[1], text: '≈ ' + A.num(tot) + ' niches dans le brouillard', sub: 'et d’autres îles, encore sans nom', size: DA.fogLabelSize || 40 }) + '</g>';
    return out;
  }
  WM.fogLabels = fogLabels;
  function islandLabels() {
    var v = A.view();
    return L.isl.map(function (i) {
      var p = K.project(i.cx + (i.cx < -100 ? -40 : i.cx > 100 ? 40 : 0), i.cy + i.ry + (i.id === 'home' ? 58 : 46), 0);
      var anon = i.id !== 'home' && !onIsl(i.id);
      var name = i.id === 'home' ? 'Ton village' : anon ? 'Une île sans nom' : A.island(i.id), lv = i.id === 'home' || anon ? (anon ? 'toucher pour y aller' : '') : 'niveau ' + (v.levels[i.id] || 0) + ' · ' + M.levels.LEVEL_NAMES[v.levels[i.id] || 0];
      return '<g class="isl-lab' + (anon ? ' anon' : '') + '" data-isl="' + i.id + '" transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ')"><g class="isl-l">' + K.label(name, { x: 0, y: 0, size: i.id === 'home' ? 24 : 27, cls: 'mk-label-island' }) +
        (lv ? K.label(lv, { x: 0, y: 24, size: 15, cls: 'mk-label isl-lv' }) : '') + '</g></g>';
    }).join('');
  }
  WM.islandLabels = islandLabels;
  function worldBox() {
    var xs = [], ys = [];
    L.isl.forEach(function (i) { xs.push(i.cx - i.rx, i.cx + i.rx); ys.push(i.cy - i.ry, i.cy + i.ry); });
    return { x0: Math.min.apply(null, xs) - 900, x1: Math.max.apply(null, xs) + 900, y0: Math.min.apply(null, ys) - 900, y1: Math.max.apply(null, ys) + 900 };
  }
  // Teinte des quartiers sur le relief des îles abordées (lecture d'un coup d'œil depuis l'archipel)
  function quarterTint(d) {
    var IM = A.islandMap; if (!IM || !IM.sectors) return '';
    var g = L.geo[d], out = '';
    IM.sectors(d).forEach(function (s) {
      for (var k = 0; k < 4; k++) {
        var z = K.tierZ(k + 1), fw = [], bw = [], st = Math.max(2, (s.a0 - s.a1) / 4);
        for (var a = s.a0; a >= s.a1 - 0.01; a -= st) { var q = g.ringAt(k, a), r = g.ringAt(k + 1, a); fw.push(K.project(q[0], q[1], z)); bw.unshift(K.project(r[0], r[1], z)); }
        out += '<path d="M' + fw.concat(bw).map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join('L') + 'Z" fill="' + s.color + '" fill-opacity=".28"/>';
      }
    });
    return '<g class="qtint">' + out + '</g>';
  }

  /* ───── rendu de l'archipel ───── */
  WM.render = function (g) {
    WM.L();
    var out = [], b = worldBox();
    out.push(K.sea({ x: b.x0 - 400, y: b.y0 - 600, w: b.x1 - b.x0 + 800, h: b.y1 - b.y0 + 1200, seed: 3 }));
    L.far.forEach(function (gg) { out.push(K.island(gg, { domain: 'inconnu', far: true })); });
    out.push('<g id="pontoons">' + A.domains().map(function (d) { return pontoonSvg(g, d); }).join('') + '</g>');
    L.isl.forEach(function (i) {
      var anon = i.id !== 'home' && !onIsl(i.id);
      out.push('<g class="isl' + (anon ? ' anon' : '') + '" data-isl="' + i.id + '">' + K.island(L.geo[i.id], { domain: anon ? 'inconnu' : i.domain }) + (i.id !== 'home' && !anon ? quarterTint(i.id) : '') + '</g>');
    });
    out.push('<g id="roomsb">' + WM.roomsSvg() + '</g>');
    out.push('<g id="village">' + WM.villageSvg() + '</g>');
    var clear = L.isl.map(function (i) { return { x: i.cx, y: i.cy + (i.id === 'home' ? 0 : 30), r: i.id === 'home' ? 300 : 210 }; });
    var CLR = L.isl.map(function (i) { return [i.cx, i.cy + (i.id === 'home' ? -10 : 40), i.rx * (i.id === 'home' ? 2 : 1.45), i.ry * (i.id === 'home' ? 1.8 : 1.15)]; });
    // les nuages s'écartent le long des pontons
    Object.keys(g.v).forEach(function (id) { var v = g.v[id]; if (v.kind !== 'pontoon') return; clear.push({ x: v.x, y: v.y, r: 80 }); CLR.push([v.x, v.y, 120, 95]); });
    var puffs = K.fogField({
      x0: b.x0 - 300, y0: b.y0 - 500, x1: b.x1 + 300, y1: b.y1 + 500, step: DA.fogStep || 130, seed: 12, clear: clear,
      dense: function (x, y) { var c = 0; CLR.forEach(function (q) { var dx = (x - q[0]) / q[2], dy = (y - q[1]) / q[3]; c = Math.max(c, Math.min(1, (1 - Math.sqrt(dx * dx + dy * dy)) * 3)); }); return 1 - c; }
    }).map(function (q) { var pp = K.project(q[0], q[1], DA.fogZ || 0); return [f(pp[0]), f(pp[1]), q[2]]; });
    out.push(K.fogBank(puffs, { layer: 'back' }));
    L.far.forEach(function (gg) { out.push(K.ghost(gg, { opacity: 0.13, far: true })); });
    out.push(K.fogBank(puffs, { layer: 'front' }));
    out.push('<g id="foglabels">' + fogLabels() + '</g>');
    out.push('<g id="bridges">' + WM.bridgesSvg() + '</g>');
    out.push('<g id="labels">' + islandLabels() + '</g>');
    out.push('<g id="fx"></g>');
    var c0 = K.project(b.x0 - 500, b.y0 - 700, 0), c1 = K.project(b.x1 + 500, b.y1 + 700, 0);
    return { svg: out.join(''), box: [c0[0], c0[1] - 120, c1[0] - c0[0], c1[1] - c0[1] + 120] };
  };
  // Cadre d'une île (projeté) : pour la vue d'ensemble et le cadrage
  WM.islandBounds = function (ids) {
    WM.L();
    var xs = [], ys = [];
    L.isl.forEach(function (i) {
      if (ids && ids.indexOf(i.id) < 0) return;
      L.geo[i.id].rings[0].forEach(function (q) { var p = K.project(q[0], q[1], 0); xs.push(p[0]); ys.push(p[1]); });
      var pk = K.project(L.geo[i.id].peak[0], L.geo[i.id].peak[1], K.tierZ(i.tiers) + 50); ys.push(pk[1]);
    });
    return [Math.min.apply(null, xs) - 20, Math.min.apply(null, ys) - 40, Math.max.apply(null, xs) + 20, Math.max.apply(null, ys) + 60];
  };
  WM.islandAt = function (d) { WM.L(); var i = L.byId[d]; return i ? K.project(i.cx, i.cy - i.ry * 0.1, K.tierZ(2)) : null; };

  /* ───── monde d'un voisin (visite en lecture seule, mêmes pièces) ───── */
  WM.miniWorld = function (view, state, animal) {
    WM.L();
    var out = [], xs = [], ys = [];
    L.isl.forEach(function (i) {
      out.push(K.island(L.geo[i.id], { domain: i.domain }));
      L.geo[i.id].rings[0].forEach(function (q) { var p = K.project(q[0], q[1], 0); xs.push(p[0]); ys.push(p[1]); });
      var pk = K.project(L.geo[i.id].peak[0], L.geo[i.id].peak[1], K.tierZ(i.tiers) + 50); ys.push(pk[1]);
    });
    var marks = [];
    Object.keys(L.np).forEach(function (id) {
      var z = view.zones[id], p = L.np[id]; if (z === 'unconscious') return;
      var keys = null; if (z === 'known') { keys = {}; (state.keys || []).forEach(function (k) { if (k.node === id) keys[k.type] = k.trust; }); }
      marks.push({ y: p.p[1], s: '<g transform="translate(' + f(p.p[0]) + ' ' + f(p.p[1]) + ') scale(1.5)">' + K.node({ zone: z === 'known' ? 'known' : 'conscious', domain: p.d, keys: keys, size: z === 'known' ? 0 : A.world.nodes[id].size }) + '</g>' });
    });
    var placed = WM.villagePlaced(view, state), ap = vpos(30, 44);
    placed.forEach(function (q) { marks.push({ y: q.p[1], s: '<g transform="translate(' + f(q.p[0]) + ' ' + f(q.p[1]) + ') scale(1.3)">' + WM.elementSvg(q.e) + '</g>' }); });
    var hp = vpos(-8, 18); marks.push({ y: hp[1], s: '<g transform="translate(' + f(hp[0]) + ' ' + f(hp[1]) + ') scale(1.3)">' + K.village({ kind: 'utilite', level: 2, domain: 'home' }) + '</g>' });
    marks.push({ y: ap[1] + 0.1, s: '<g transform="translate(' + f(ap[0] - 26) + ' ' + f(ap[1] - 62) + ') scale(.27)">' + K.avatar({ animal: animal, stages: view.levels, bare: true }) + '</g>' });
    out.push(marks.sort(function (a, b) { return a.y - b.y; }).map(function (m) { return m.s; }).join(''));
    L.isl.forEach(function (i) {
      var p = K.project(i.cx, i.cy + i.ry + 46, 0);
      out.push(K.label(i.id === 'home' ? 'Son village' : A.island(i.id) + (view.levels[i.id] ? ' · niveau ' + view.levels[i.id] : ''), { x: p[0], y: p[1], size: 30, cls: 'mk-label-island' }));
    });
    var x0 = Math.min.apply(null, xs) - 30, y0 = Math.min.apply(null, ys) - 30, x1 = Math.max.apply(null, xs) + 30, y1 = Math.max.apply(null, ys) + 90;
    return '<svg class="mini-world" viewBox="' + [f(x0), f(y0), f(x1 - x0), f(y1 - y0)].join(' ') + '" role="img" aria-label="Le monde de cet habitant : ses îles, ses territoires connus et son village">' + out.join('') + '</svg>';
  };
})();
