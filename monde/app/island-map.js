/* Monde des possibles · proto jouable · island-map.js
 * Vue d'île explorable (voir CARTE-JOUABLE.md) : chaque genre (branche) est un quartier, une part de l'île avec
 * sa couleur, son pictogramme, son type de bâtiment et un panneau à l'entrée ; chaque nœud est un lieu du quartier ;
 * plus on monte, plus le palier est élevé. Au centre, le grand escalier porte les salles (P1 à P5).
 * Graphe de marche : chemin du rivage, portes, sentiers parent → enfant, grand escalier, sentier de crête.
 * Rendu : terrasses teintées par quartier, sentiers, lieux selon leur zone (connu, brume, brouillard),
 * panneaux, salles, arbres ; brouillard de marche sur une toile (cases vues effacées en douceur). */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, f = A.f, esc = A.esc, WK = A.walk, U = K.util, mix = U.mix;
  var IM = A.islandMap = {};
  var SC = 5, ZS = 3.5;
  function Z(t) { return t <= 0 ? 0 : K.tierZ(t) * ZS; }
  IM.Z = Z;
  function P(x, y, z) { return K.project(x, y, z || 0); }
  function pp(p) { return f(p[0]) + ' ' + f(p[1]); }
  function polyD(pts) { return 'M' + pts.map(pp).join('L') + 'Z'; }

  // Altitude : sable, prairie, roche, neige (peintre A)
  var TOP = {
    musique: ['#f6dccb', '#ead2f5', '#dcc4f2', '#cdb3ec', '#f6f1ff'],
    trail: ['#f2e2b6', '#c6e7a3', '#a8d793', '#c9c3b0', '#fafaf5'],
    plantes: ['#efe3bd', '#cdeab0', '#b2dd98', '#98d08c', '#eaf6dc'],
    inconnu: ['#e8e4f0', '#dcd8ea', '#d0cbe3', '#e9e6f2', '#f6f5fa']
  };
  // Quartiers : 8 couleurs bien distinctes (et leur encre lisible), 8 types de bâtiments
  var PAL = ['#e0705a', '#e3a032', '#86b23a', '#33a28a', '#4a8ad6', '#7d68d6', '#c75aa6', '#9a7b52'];
  var STY = ['maison', 'tour', 'pavillon', 'chapiteau', 'serre', 'moulin', 'dome', 'refuge'];
  IM.STYLE_L = { maison: 'maisons', tour: 'tours', pavillon: 'pavillons', chapiteau: 'chapiteaux', serre: 'serres', moulin: 'moulins', dome: 'dômes', refuge: 'refuges' };
  var SHORTB = {
    ecouter: 'Écouter', sortir: 'Sortir', culture: 'Culture', mixer: 'Mixer', produire: 'Produire', son: 'Le son', scene: 'La scène',
    courir: 'Courir', terrain: 'Terrain', preparer: 'Préparer', aliment: 'Alimentation', materiel: 'Matériel', securite: 'Sécurité', courses: 'Courses', communaute: 'Communauté',
    soigner: 'Soigner', substrat: 'Substrats', multiplier: 'Boutures', diagnostic: 'Diagnostic', composer: 'Composer', collection: 'Collection', autrement: 'Autrement', botanique: 'Botanique'
  };
  // Pictogrammes 24 × 24, trait blanc
  var PICT = {
    ecouter: '<path d="M5 14v-2a7 7 0 0 1 14 0v2"/><rect x="3.5" y="13" width="4" height="6" rx="1.5"/><rect x="16.5" y="13" width="4" height="6" rx="1.5"/>',
    sortir: '<circle cx="12" cy="11" r="6"/><path d="M6 11h12M12 5v12M8 7.5l8 7M16 7.5l-8 7"/><path d="M12 2v3"/>',
    culture: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v13"/>',
    mixer: '<circle cx="10" cy="13" r="6"/><circle cx="10" cy="13" r="1.4"/><path d="M17 4l2 2-4 7"/>',
    produire: '<path d="M6 4v16M12 4v16M18 4v16"/><rect x="4" y="7" width="4" height="3" rx="1"/><rect x="10" y="13" width="4" height="3" rx="1"/><rect x="16" y="9" width="4" height="3" rx="1"/>',
    son: '<path d="M2 12h3l2-6 3 12 3-9 2 6 2-3h5"/>',
    scene: '<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M8 21h8"/>',
    courir: '<path d="M4 16h9l3-4 4 1v4H4z"/><path d="M8 16l2-6h3"/><path d="M4 19h16"/>',
    terrain: '<path d="M2 19l6-9 4 5 3-4 7 8z"/><path d="M8 10l1.5 2.5"/>',
    preparer: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M8 14h2M14 14h2M8 17h2"/>',
    aliment: '<path d="M12 7c-4-2-8 1-7 6s3 8 5 8c1 0 1-.5 2-.5s1 .5 2 .5c2 0 4-3 5-8s-3-8-7-6z"/><path d="M12 7c0-2 1-4 3-4"/>',
    materiel: '<path d="M7 8a5 5 0 0 1 10 0v11H7z"/><path d="M10 4h4M7 13h10M10 13v3h4v-3"/>',
    securite: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    courses: '<path d="M6 21V4"/><path d="M6 4h11l-2 4 2 4H6"/>',
    communaute: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2.5 19c.5-3 3-5 5.5-5s5 2 5.5 5M10.5 19c.5-3 3-5 5.5-5s5 2 5.5 5"/>',
    soigner: '<path d="M4 11h11v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M15 13l5-4M6 11V8a3 3 0 0 1 6 0"/>',
    substrat: '<path d="M5 10h14l-2 10H7z"/><path d="M4 10h16M12 10V5M12 7c-2-2-4-2-5-1M12 6c2-2 4-2 5-1"/>',
    multiplier: '<path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 15c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
    diagnostic: '<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L20 20M8 10h4M10 8v4"/>',
    composer: '<path d="M7 4h10M8 4v3c-2 1-3 3-3 6a7 7 0 0 0 14 0c0-3-1-5-3-6V4"/><path d="M8 15c2-3 5-3 8 0"/>',
    collection: '<path d="M12 3l2.6 5.5 6 .7-4.5 4 1.3 6-5.4-3-5.4 3 1.3-6-4.5-4 6-.7z"/>',
    autrement: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    botanique: '<path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15z"/><path d="M5 19l9-9"/>'
  };
  IM.pictSvg = function (b, size, color) {
    var p = PICT[b] || '<circle cx="12" cy="12" r="5"/>';
    return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="' + (color || 'currentColor') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  };
  IM.branchShort = function (d, b) { return SHORTB[b] || (M.reco.branchName(A.world, d, b) || b).split(/[ ,]/)[0]; };

  /* ───── quartiers (secteurs de l'arc avant de l'île) ───── */
  var secCache = {};
  // Les premiers genres (les plus abordables) sont au port, de part et d'autre du grand escalier ; les suivants vers les côtés.
  IM.sectors = function (d) {
    if (secCache[d]) return secCache[d];
    var dom = A.world.domains[d], bs = Object.keys(dom.branches), cnt = bs.map(function (b) { return dom.branches[b].length; });
    var left = [], right = [], out = [];
    bs.forEach(function (_, k) { (k % 2 ? right : left).push(k); });
    function side(list, a0, a1, rev) {
      var sum = list.reduce(function (s, x) { return s + cnt[x]; }, 0), at = a0, seq = rev ? list.slice().reverse() : list;
      seq.forEach(function (x) { var w = (a0 - a1) * cnt[x] / sum; out.push({ b: bs[x], i: x, a0: at, a1: at - w, mid: at - w / 2 }); at -= w; });
    }
    if (!right.length) side(left, 200, -20, false);
    else { side(left, 200, 99, true); side(right, 81, -20, false); }
    out.forEach(function (s) {
      s.color = PAL[s.i % PAL.length]; s.ink = mix(s.color, '#2f2540', 0.42); s.style = STY[s.i % STY.length];
      s.short = IM.branchShort(d, s.b); s.name = M.reco.branchName(A.world, d, s.b);
    });
    secCache[d] = out; return out;
  };
  IM.sector = function (d, b) { return IM.sectors(d).filter(function (s) { return s.b === b; })[0]; };

  /* ───── disposition d'une île ───── */
  var cache = {};
  IM.reset = function () { cache = {}; secCache = {}; };
  IM.layout = function (d) {
    if (cache[d]) return cache[d];
    var wl = A.worldMap.L().byId[d], dom = A.world.domains[d];
    var geo = K.islandGeo({ id: d, cx: 0, cy: 0, rx: wl.rx * SC, ry: wl.ry * SC, tiers: 5, seed: wl.seed, n: 48 });
    var g = WK.graph(), secs = IM.sectors(d), L = { d: d, geo: geo, g: g, sectors: secs, places: {}, rooms: [], gates: {}, deco: [] };
    function at(t, deg, fr) { var q = geo.band(t, deg, fr); return { x: q[0], y: q[1], z: Z(t) }; }
    function tierOf(x, y) { var k = 0; for (var r = 0; r < 5; r++) if (geo.inside(r, x, y)) k = r + 1; return k; }
    // Un sentier suit le relief : à plat sur une terrasse, des marches là où il franchit un mur
    var wn = 0;
    function link(a, b, kind) {
      var va = g.v[a], vb = g.v[b], N = Math.max(8, Math.ceil(Math.hypot(vb.x - va.x, vb.y - va.y) / 18)), prev = a, pt = tierOf(va.x, va.y) || 1;
      for (var i = 1; i < N; i++) {
        var t = i / N, x = va.x + (vb.x - va.x) * t, y = va.y + (vb.y - va.y) * t, tt = tierOf(x, y) || 1;
        if (tt !== pt) {
          var t0 = (i - 0.5) / N, x0 = va.x + (vb.x - va.x) * (t0 - 0.35 / N), y0 = va.y + (vb.y - va.y) * (t0 - 0.35 / N), x1 = va.x + (vb.x - va.x) * (t0 + 0.35 / N), y1 = va.y + (vb.y - va.y) * (t0 + 0.35 / N);
          var w0 = 'w' + (wn++), w1 = 'w' + (wn++);
          WK.addV(g, w0, x0, y0, Z(pt), 'way'); WK.addV(g, w1, x1, y1, Z(tt), 'way');
          WK.addE(g, prev, w0, kind); WK.addE(g, w0, w1, kind + '-up'); prev = w1; pt = tt;
        }
      }
      WK.addE(g, prev, b, kind);
    }
    // chemin du rivage
    var degs = []; for (var a = 200; a >= -20; a -= 5) degs.push(a);
    secs.forEach(function (s) { degs.push(s.mid); }); degs.push(90);
    degs.sort(function (p, q) { return q - p; });
    degs = degs.filter(function (x, i) { return !i || Math.abs(degs[i - 1] - x) > 1.2 || secs.some(function (s) { return s.mid === x; }) || x === 90; });
    var road = [];
    degs.forEach(function (dg) {
      var s = secs.filter(function (x) { return x.mid === dg; })[0], q = at(1, dg, 0.1);
      var id = s ? 'g:' + s.b : dg === 90 ? 'r:base' : 'r:' + dg.toFixed(1);
      if (g.v[id]) return;
      WK.addV(g, id, q.x, q.y, q.z, s ? 'gate' : 'way', s ? s.b : null);
      if (s) L.gates[s.b] = id;
      road.push(id);
    });
    WK.chain(g, road, 'road');
    // ponton d'accostage et grand escalier (salles P1 à P5)
    var dk = at(1, 90, -0.42); WK.addV(g, 'dock', dk.x, dk.y, 4, 'dock', d);
    var pier = at(1, 90, -0.2); WK.addV(g, 'pier', pier.x, pier.y, 6, 'way');
    WK.chain(g, ['dock', 'pier', 'r:base'], 'pier');
    var stair = ['r:base'];
    for (var t = 1; t <= 5; t++) {
      var lq = at(t, 90, t === 5 ? 0.34 : 0.5); WK.addV(g, 'L' + t, lq.x, lq.y, lq.z, 'room', t); stair.push('L' + t);
      var side = t % 2 ? -1 : 1, off = (geo.rx * (0.16 - t * 0.018)) * side;
      L.rooms.push({ tier: t, vid: 'L' + t, x: lq.x + off, y: lq.y - 6, z: lq.z, side: side });
    }
    for (var si = 1; si < stair.length; si++) link(stair[si - 1], stair[si], 'stair');
    // sentier de crête (palier 5)
    var crest = [];
    for (var c = 200; c >= -20; c -= 8) {
      if (Math.abs(c - 90) < 4) { crest.push('L5'); continue; }
      if (c < 90 && crest.indexOf('L5') < 0) crest.push('L5');
      var cq = at(5, c, 0.34), cid = 'c:' + c; WK.addV(g, cid, cq.x, cq.y, cq.z, 'way'); crest.push(cid);
    }
    WK.chain(g, crest, 'crest');
    // lieux : rayon selon le palier, angle selon le rang dans l'ordre d'un parcours en profondeur
    var order = {}; A.world.order.forEach(function (id, i) { order[id] = i; });
    secs.forEach(function (s) {
      var ids = dom.branches[s.b].slice(), inB = {}; ids.forEach(function (id) { inB[id] = 1; });
      var roots = ids.filter(function (id) { var p = A.world.nodes[id].parent; return !p || !inB[p]; }).sort(function (a, b) { return order[a] - order[b]; });
      var dfs = [];
      (function walk(list) { list.forEach(function (id) { dfs.push(id); walk(A.world.nodes[id].children.filter(function (c) { return inB[c]; }).sort(function (a, b) { return order[a] - order[b]; })); }); })(roots);
      ids.forEach(function (id) { if (dfs.indexOf(id) < 0) dfs.push(id); });
      var w = s.a0 - s.a1;
      for (var tt = 1; tt <= 5; tt++) {
        var row = dfs.filter(function (id) { return A.world.nodes[id].tier === tt; }), n = row.length;
        row.forEach(function (id, k) {
          var ang = s.a0 - w * (0.16 + 0.68 * (n === 1 ? 0.5 : k / (n - 1))), fr = tt === 5 ? 0.1 : tt === 1 ? 0.56 : 0.5;
          if (n >= 3 && tt < 5) fr += (k % 2 ? 0.13 : -0.11);
          var q = at(tt, ang, fr), vid = 'n:' + id;
          WK.addV(g, vid, q.x, q.y, q.z, 'place', id);
          L.places[id] = { id: id, vid: vid, x: q.x, y: q.y, z: q.z, t: tt, b: s.b, s: s, ang: ang };
        });
      }
      roots.forEach(function (r) { link('g:' + s.b, 'n:' + r, 'path'); });
      ids.forEach(function (id) { var p = A.world.nodes[id].parent; if (p && inB[p]) link('n:' + p, 'n:' + id, 'path'); });
      // le plus haut lieu du quartier rejoint la crête
      var top = ids.slice().sort(function (a, b) { var na = A.world.nodes[a], nb = A.world.nodes[b]; return nb.tier - na.tier || nb.depth - na.depth; })[0];
      if (top && A.world.nodes[top].tier >= 4) {
        var tp = L.places[top], best = null, bd = 1e9;
        crest.forEach(function (cid) { var v = g.v[cid], dd = Math.hypot(v.x - tp.x, v.y - tp.y); if (dd < bd) { bd = dd; best = cid; } });
        if (best) link(tp.vid, best, 'path');
      }
    });
    // cadre projeté
    var xs = [], ys = [];
    geo.rings[0].forEach(function (q) { var p = P(q[0], q[1], 0); xs.push(p[0]); ys.push(p[1]); });
    var pk = P(geo.peak[0], geo.peak[1], Z(5) + 170); ys.push(pk[1]);
    L.bounds = [Math.min.apply(null, xs) - 40, Math.min.apply(null, ys) - 60, Math.max.apply(null, xs) + 40, Math.max.apply(null, ys) + 120];
    var bx0 = L.bounds[0] - 700, by0 = L.bounds[1] - 600, bx1 = L.bounds[2] + 700, by1 = L.bounds[3] + 600;
    L.box = [bx0, by0, bx1 - bx0, by1 - by0];
    L.deco = decoSpots(L);
    cache[d] = L;
    return L;
  };
  // Altitude au sol (terrasse sous un point) : pour projeter les cases du brouillard
  IM.zAt = function (L, x, y) { var k = 0; for (var r = 0; r < 5; r++) if (L.geo.inside(r, x, y)) k = r + 1; return Z(k); };
  IM.tierAt = function (L, x, y) { var k = 0; for (var r = 0; r < 5; r++) if (L.geo.inside(r, x, y)) k = r + 1; return k; };
  // Quartier sous un point : secteur dont l'angle contient le point (vu depuis le centre de l'île)
  IM.sectorAt = function (L, x, y) {
    var g = L.geo, deg = Math.atan2((y - g.cy) / g.ry, (x - g.cx) / g.rx) * 180 / Math.PI;
    if (deg < -90) deg += 360;
    return L.sectors.filter(function (s) { return deg <= s.a0 + 0.5 && deg >= s.a1 - 0.5; })[0] || null;
  };

  // Arbres et rochers : à l'écart des sentiers et des lieux
  function decoSpots(L) {
    var R = M.util.rng(M.util.hash(L.d) % 997 + 5), out = [], g = L.g, vs = Object.keys(g.v).map(function (k) { return g.v[k]; });
    function segD(px, py, a, b) { var dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2)); return Math.hypot(a.x + dx * t - px, a.y + dy * t - py); }
    for (var i = 0; i < 260 && out.length < 70; i++) {
      var t = 1 + Math.floor(R() * 4.3), deg = -30 + R() * 240, fr = 0.15 + R() * 0.7;
      if (Math.abs(deg - 90) < 14) continue;
      var q = L.geo.band(Math.min(5, t), deg, fr), x = q[0], y = q[1];
      if (vs.some(function (v) { return Math.hypot(v.x - x, v.y - y) < (v.kind === 'place' ? 95 : 60); })) continue;
      if (g.edges.some(function (e) { return segD(x, y, g.v[e.a], g.v[e.b]) < 48; })) continue;
      if (L.rooms.some(function (r) { return Math.hypot(r.x - x, r.y - y) < 120; })) continue;
      out.push({ x: x, y: y, z: Z(Math.min(5, t)), t: Math.min(5, t), k: R() < 0.72 ? 'tree' : 'rock', s: 0.8 + R() * 0.5 });
    }
    return out;
  }

  /* ───── bâtiments (8 archétypes, couleur du quartier) ───── */
  function palFor(zone, c) {
    if (zone === 'known') return { wall: '#fff6ea', side: '#ecdcc8', roof: mix(c, '#ffffff', 0.12), roofD: mix(c, '#4a3d6b', 0.22), acc: c, win: '#ffd27a', door: '#4a3d6b', glass: '#d9f1f4' };
    if (zone === 'conscious') return { wall: '#f8f6fe', side: '#e9e4f7', roof: '#ddd5f4', roofD: '#c8bdea', acc: '#b4a8de', win: '#efeafc', door: '#b8addb', glass: '#eef0fb' };
    return { wall: '#dde2ec', side: '#cbd1de', roof: '#bfc6d6', roofD: '#adb5c8', acc: '#a7aec0', win: '#c7cdd9', door: '#959cae', glass: '#d3d8e2' };
  }
  function shadow(w) { return '<ellipse cx="3" cy="2" rx="' + f(w) + '" ry="' + f(w * 0.3) + '" fill="#3b2f55" fill-opacity=".16"/>'; }
  function box(w, h, d, p) {
    return '<path d="M' + f(-w / 2) + ' 0V' + f(-h) + 'H' + f(w / 2) + 'V0Z" fill="' + p.wall + '"/>' +
      '<path d="M' + f(w / 2) + ' 0V' + f(-h) + 'L' + f(w / 2 + d) + ' ' + f(-h - d * 0.5) + 'V' + f(-d * 0.5) + 'Z" fill="' + p.side + '"/>';
  }
  function door(p, w, h) { return '<path d="M' + f(-w / 2) + ' 0V' + f(-h + w / 2) + 'a' + f(w / 2) + ' ' + f(w / 2) + ' 0 0 1 ' + f(w) + ' 0V0Z" fill="' + p.door + '" fill-opacity=".8"/>'; }
  var BUILD = {
    maison: function (p) {
      var w = 30, h = 20, d = 12, rh = 15;
      return shadow(24) + box(w, h, d, p) + '<path d="M' + (-w / 2 - 3) + ' ' + (-h) + 'L0 ' + (-h - rh) + 'L' + (w / 2 + 3) + ' ' + (-h) + 'Z" fill="' + p.roof + '"/>' +
        '<path d="M0 ' + (-h - rh) + 'L' + d + ' ' + (-h - rh - d / 2) + 'L' + (w / 2 + d + 3) + ' ' + (-h - d / 2) + 'L' + (w / 2 + 3) + ' ' + (-h) + 'Z" fill="' + p.roofD + '"/>' +
        door(p, 7, 11) + '<rect x="-12" y="-16" width="6" height="6" rx="1" fill="' + p.win + '"/><rect x="6" y="-16" width="6" height="6" rx="1" fill="' + p.win + '"/>';
    },
    tour: function (p) {
      return shadow(18) + '<path d="M-11 0V-38H11V0Z" fill="' + p.wall + '"/><path d="M3 0V-38H11V0Z" fill="' + p.side + '"/><ellipse cx="0" cy="0" rx="11" ry="3.5" fill="' + p.side + '"/>' +
        '<path d="M-14 -38L0 -64L14 -38Z" fill="' + p.roof + '"/><path d="M0 -64L14 -38H4Z" fill="' + p.roofD + '"/><ellipse cx="0" cy="-38" rx="14" ry="4" fill="' + p.roofD + '"/>' +
        '<path d="M0 -64V-74" stroke="#4a3d6b" stroke-width="1.4"/><path d="M0 -74L9 -71L0 -68Z" fill="' + p.acc + '"/>' + door(p, 7, 12) + '<rect x="-3" y="-30" width="6" height="7" rx="3" fill="' + p.win + '"/>';
    },
    pavillon: function (p) {
      var cols = [-13, -4.5, 4.5, 13].map(function (x) { return '<rect x="' + (x - 1.6) + '" y="-22" width="3.2" height="22" fill="' + p.wall + '"/>'; }).join('');
      return shadow(22) + '<ellipse cx="0" cy="0" rx="20" ry="6" fill="' + p.side + '"/>' + cols +
        '<path d="M-19 -22a19 13 0 0 1 38 0Z" fill="' + p.roof + '"/><path d="M0 -35a19 13 0 0 1 19 13H6Z" fill="' + p.roofD + '"/><rect x="-20" y="-24" width="40" height="4" rx="2" fill="' + p.acc + '"/><circle cx="0" cy="-37" r="2.6" fill="' + p.acc + '"/>';
    },
    chapiteau: function (p) {
      var st = '';
      for (var i = 0; i < 6; i++) { var x0 = -20 + i * 6.66, x1 = x0 + 6.66; if (i % 2 === 0) st += '<path d="M0 -40L' + f(x0) + ' 0H' + f(x1) + 'Z" fill="' + p.roof + '"/>'; }
      return shadow(22) + '<path d="M0 -40L-20 0H20Z" fill="' + p.wall + '"/>' + st + '<path d="M0 -40L20 0H10Z" fill="' + p.roofD + '" fill-opacity=".55"/>' +
        '<path d="M0 -40V-50" stroke="#4a3d6b" stroke-width="1.4"/><path d="M0 -50L9 -47L0 -44Z" fill="' + p.acc + '"/><path d="M-4 0L0 -12L4 0Z" fill="' + p.door + '" fill-opacity=".75"/>';
    },
    serre: function (p) {
      return shadow(24) + '<path d="M-15 0V-18H15V0Z" fill="' + p.glass + '"/><path d="M15 0V-18L25 -23V-5Z" fill="' + mix(p.glass, '#4a3d6b', 0.08) + '"/>' +
        '<path d="M-17 -18L0 -32L17 -18Z" fill="' + mix(p.glass, '#ffffff', 0.3) + '"/><path d="M0 -32L10 -37L27 -23L17 -18Z" fill="' + p.glass + '"/>' +
        '<path d="M-15 0V-18H15V0M-5 0V-18M5 0V-18M-15 -9H15M-17 -18L0 -32L17 -18M0 -32L10 -37L27 -23" fill="none" stroke="' + p.acc + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M-10 0c-1-5 2-8 5-9-1 4 0 6 1 9Z" fill="#6cc46a"/>';
    },
    moulin: function (p) {
      var bl = [0, 90, 180, 270].map(function (a) { return '<rect x="-2" y="-22" width="4" height="20" rx="1" fill="' + p.roof + '" stroke="' + p.roofD + '" stroke-width="1" transform="translate(0 -40) rotate(' + (a + 20) + ')"/>'; }).join('');
      return shadow(18) + '<path d="M-12 0L-8 -36H8L12 0Z" fill="' + p.wall + '"/><path d="M3 0L5 -36H8L12 0Z" fill="' + p.side + '"/><path d="M-10 -36L0 -46L10 -36Z" fill="' + p.roofD + '"/>' + bl +
        '<circle cx="0" cy="-40" r="2.6" fill="#4a3d6b"/>' + door(p, 7, 11);
    },
    dome: function (p) {
      return shadow(22) + box(32, 14, 10, p) + '<path d="M-16 -14a16 15 0 0 1 32 0Z" fill="' + p.roof + '"/><path d="M0 -29a16 15 0 0 1 16 15H5Z" fill="' + p.roofD + '"/>' +
        '<path d="M-3 -28L-2 -15H2L3 -28Z" fill="#4a3d6b" fill-opacity=".5"/>' + door(p, 7, 10);
    },
    refuge: function (p) {
      return shadow(22) + '<path d="M-20 0L0 -38L20 0Z" fill="' + p.roof + '"/><path d="M0 -38L12 -44L30 -6L20 0Z" fill="' + p.roofD + '"/>' +
        '<path d="M-10 0L0 -19L10 0Z" fill="' + p.wall + '"/>' + door(p, 6, 10) + '<path d="M-2 -38V-48" stroke="#4a3d6b" stroke-width="1.3"/><rect x="-5" y="-47" width="6" height="5" fill="' + p.side + '"/>';
    }
  };
  function sizeK(n, zone) { var s = n.size || 1; return zone === 'unconscious' ? (s <= 8 ? 0.72 : s <= 20 ? 1 : 1.32) : (s <= 8 ? 0.86 : s <= 20 ? 1 : 1.16); }
  IM.building = function (style, zone, color, k) { return '<g transform="scale(' + f(k || 1) + ')">' + (BUILD[style] || BUILD.maison)(palFor(zone, color)) + '</g>'; };

  /* ───── un lieu : bâtiment (dans la scène) et étiquette (au-dessus) ───── */
  function zoneOf(id) { return A.view().zones[id]; }
  function keysOf(id) {
    var keys = {}; M.core.keysOf(A.state, { node: id }).filter(M.core.counts).forEach(function (k) { if (!keys[k.type] || M.util.trustRank(k.trust) > M.util.trustRank(keys[k.type])) keys[k.type] = k.trust; });
    return keys;
  }
  IM.ariaOf = function (L, id) {
    var n = A.world.nodes[id], pl = L.places[id], z = zoneOf(id), q = pl.s.short;
    if (z === 'known') return n.name + ', lieu connu, quartier ' + q + ', palier ' + n.tier;
    if (z === 'conscious') return (A.view().glimmers.indexOf(id) >= 0 && A.has('glimmers') ? 'Lueur, ' : '') + 'Lieu dans la brume, quartier ' + q + ', palier ' + n.tier + ', environ ' + n.size + ' sous-territoires';
    return 'Lieu fermé sous le brouillard, quartier ' + q + ', palier ' + n.tier + ', on n’en voit que la taille';
  };
  IM.placeSvg = function (L, id, cls) {
    var pl = L.places[id], n = A.world.nodes[id], z = zoneOf(id), q = P(pl.x, pl.y, pl.z), k = sizeK(n, z);
    var body = IM.building(pl.s.style, z, pl.s.color, k);
    if (z === 'unconscious') body += '<g opacity=".92">' + K.fog('brouillard', { x: 0, y: 2, r: 26 * k, seed: (M.util.hash(id) % 97) + 3 }) + '</g>';
    var gl = z === 'conscious' && A.has('glimmers') && A.view().glimmers.indexOf(id) >= 0;
    return '<g class="pl' + (cls ? ' ' + cls : '') + '" data-id="' + esc(id) + '" data-zone="' + (z === 'unconscious' ? 'fog' : z) + '" transform="translate(' + f(q[0]) + ' ' + f(q[1]) + ')" tabindex="0" role="button" aria-label="' + esc(IM.ariaOf(L, id)) + '">' +
      (gl ? '<circle class="pl-glow" cy="-24" r="46" fill="url(#mkA-glow)"/>' : '') + '<ellipse class="pl-hit" cx="0" cy="-20" rx="30" ry="34" fill="transparent"/>' + body + '</g>';
  };
  IM.labelSvg = function (L, id, cls) {
    var pl = L.places[id], n = A.world.nodes[id], z = zoneOf(id), q = P(pl.x, pl.y, pl.z), k = sizeK(n, z), top = -50 * k - 8, inner = '';
    if (z === 'known') {
      var keys = keysOf(id), ks = K.KEYS.filter(function (kk) { return keys[kk.id]; });
      inner += K.label(n.name, { x: 0, y: 22, size: 19, cls: 'mk-label pl-name' });
      inner += ks.map(function (kk, i) { return '<g transform="translate(' + f((i - (ks.length - 1) / 2) * 15 - 6) + ' 28) scale(.5)"><rect x="-2" y="-2" width="28" height="28" rx="14" fill="#ffffff"/>' + K.keyIcon(kk.id, { got: true }).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>'; }).join('');
    } else if (z === 'conscious') {
      var gl = A.has('glimmers') && A.view().glimmers.indexOf(id) >= 0;
      inner += '<g transform="translate(0 ' + f(top) + ')"><circle r="14" fill="#ffffff" fill-opacity=".95" stroke="' + (gl ? '#e5a400' : '#a99bd0') + '" stroke-width="2.4" stroke-dasharray="4 3"/><text class="mk-label-q" y="6" text-anchor="middle" font-size="18">?</text></g>';
      inner += K.label('≈ ' + n.size, { x: 0, y: 20, size: 14, cls: 'mk-label pl-size' });
    }
    return '<g class="pll' + (cls ? ' ' + cls : '') + '" data-id="' + esc(id) + '" data-zone="' + (z === 'unconscious' ? 'fog' : z) + '" transform="translate(' + f(q[0]) + ' ' + f(q[1]) + ')"><g class="ls">' + inner + '</g></g>';
  };

  /* ───── panneaux, salles, décor ───── */
  IM.signSvg = function (L, s) {
    var v = L.g.v[L.gates[s.b]]; if (!v) return '';
    var q = P(v.x, v.y, v.z), w = 40 + s.short.length * 9, side = q[0] < 0 ? -1 : 1, bx = side < 0 ? -w + 8 : -8;
    return '<g class="sign" data-sign="' + esc(s.b) + '" transform="translate(' + f(q[0] + side * 26) + ' ' + f(q[1] + 4) + ')"><g class="ls">' + shadow(10) +
      '<rect x="-2.2" y="-46" width="4.4" height="46" rx="1.5" fill="#a07a5a"/>' +
      '<g transform="translate(' + f(bx) + ' -62)"><rect width="' + f(w) + '" height="28" rx="8" fill="#f6e4c4" stroke="#b98e6a" stroke-width="2"/>' +
      '<rect x="3" y="3" width="22" height="22" rx="11" fill="' + s.color + '"/><g transform="translate(6 6)">' + IM.pictSvg(s.b, 16, '#ffffff').replace('<svg ', '<svg x="0" y="0" ') + '</g>' +
      '<text x="31" y="19.5" font-size="15" class="sign-t" fill="' + s.ink + '">' + esc(s.short) + '</text></g></g></g>';
  };
  IM.roomSvg = function (L, r, open, name) {
    var q = P(r.x, r.y, r.z);
    return '<g class="roomb' + (open ? '' : ' closed') + '" data-room="' + L.d + '-' + r.tier + '" transform="translate(' + f(q[0]) + ' ' + f(q[1]) + ') scale(1.9)" tabindex="0" role="button" aria-label="' + esc((open ? 'Salle ouverte : ' : 'Salle encore fermée : ') + (name || 'salle') + ', palier ' + r.tier) + '">' +
      K.roomBuilding({ domain: L.d, tier: r.tier, open: open }) + (open ? '' : '<g transform="translate(16 -36)"><circle r="7" fill="#ffffff" stroke="#8d86a6" stroke-width="1.4"/><path d="M-2.6 -.5v-1.6a2.6 2.6 0 0 1 5.2 0v1.6M-3.6 -.5h7.2v4.6h-7.2z" fill="none" stroke="#6f6584" stroke-width="1.2"/></g>') + '</g>';
  };
  function decoSvg(L, o) {
    var q = P(o.x, o.y, o.z), tops = TOP[L.d] || TOP.inconnu, s = o.s;
    if (o.k === 'rock') return '<g transform="translate(' + f(q[0]) + ' ' + f(q[1]) + ') scale(' + f(s) + ')"><path d="M-9 0L-6 -7L2 -9L9 -3L8 0Z" fill="#d9d2e2"/><path d="M2 -9L9 -3L8 0L1 0Z" fill="#c4bbd2"/></g>';
    var leaf = o.t >= 4 ? '#b9cfb4' : L.d === 'musique' ? '#c7a6ee' : L.d === 'plantes' ? '#6cc46a' : '#8fd07a';
    if (o.t === 5) leaf = mix(tops[4], '#9fb7a8', 0.5);
    return '<g transform="translate(' + f(q[0]) + ' ' + f(q[1]) + ') scale(' + f(s) + ')"><ellipse cx="1" cy="1" rx="8" ry="2.6" fill="#3b2f55" fill-opacity=".14"/><path d="M-1.5 0V-8H1.5V0Z" fill="#b98e6a"/>' +
      '<path d="M0 -30L-10 -8H10Z" fill="' + mix(leaf, '#ffffff', 0.2) + '"/><path d="M0 -30L10 -8H2Z" fill="' + mix(leaf, '#4a3d6b', 0.16) + '"/></g>';
  }

  /* ───── terrain : terrasses teintées par quartier, sommet ───── */
  function shadeOf(c, v) { return v >= 0 ? mix(c, '#ffffff', v) : mix(c, '#4a3d6b', -v); }
  function terrain(L) {
    var geo = L.geo, tops = TOP[L.d] || TOP.inconnu, out = '', R = M.util.rng(geo.seed * 7 + 1);
    var shelf = U.scalePts(geo.rings[0], 1.05, geo.cx, geo.cy).map(function (q) { return P(q[0], q[1], -40); });
    out += '<path d="' + polyD(shelf) + '" fill="#5aa9b9" fill-opacity=".26"/>';
    out += '<path d="' + polyD(geo.rings[0].map(function (q) { return P(q[0], q[1], 0); })) + '" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="16" stroke-linejoin="round"/>';
    for (var k = 0; k < 5; k++) {
      var pts = geo.rings[k], zb = k === 0 ? -20 : Z(k), zt = Z(k + 1), top = tops[Math.min(k, tops.length - 1)], side = mix(top, '#7a6596', 0.3);
      var bk = ['', '', '', ''];
      for (var i = 0; i < pts.length; i++) {
        var p1 = pts[i], p2 = pts[(i + 1) % pts.length], ex = p2[0] - p1[0], ey = p2[1] - p1[1], Ln = Math.hypot(ex, ey) || 1, nx = ey / Ln, ny = -ex / Ln;
        if (ny < -0.15) continue;
        var v = nx * -0.45 + ny * 0.9, b = v > 0.75 ? 0 : v > 0.35 ? 1 : v > 0 ? 2 : 3;
        bk[b] += 'M' + pp(P(p1[0], p1[1], zb)) + 'L' + pp(P(p2[0], p2[1], zb)) + 'L' + pp(P(p2[0], p2[1], zt)) + 'L' + pp(P(p1[0], p1[1], zt)) + 'Z';
      }
      var sc = [mix(side, '#ffffff', 0.18), side, mix(side, '#4a3d6b', 0.12), mix(side, '#4a3d6b', 0.24)];
      bk.forEach(function (dd, bi) { if (dd) out += '<path d="' + dd + '" fill="' + sc[bi] + '" stroke="' + sc[bi] + '" stroke-width="1" stroke-linejoin="round"/>'; });
      var tp = pts.map(function (q) { return P(q[0], q[1], zt); }), c = U.centroid(tp), tb = ['', '', '', ''];
      for (var j = 0; j < tp.length; j++) {
        var q1 = tp[j], q2 = tp[(j + 1) % tp.length], ang = Math.atan2((q1[1] + q2[1]) / 2 - c[1], (q1[0] + q2[0]) / 2 - c[0]), vv = Math.cos(ang + Math.PI * 0.75) + (R() - 0.5) * 0.6;
        tb[vv > 0.5 ? 0 : vv > 0 ? 1 : vv > -0.5 ? 2 : 3] += 'M' + pp(c) + 'L' + pp(q1) + 'L' + pp(q2) + 'Z';
      }
      [0.06, 0.025, -0.012, -0.045].forEach(function (v, bi) { var col = shadeOf(top, v); if (tb[bi]) out += '<path d="' + tb[bi] + '" fill="' + col + '" stroke="' + col + '" stroke-width="1" stroke-linejoin="round"/>'; });
      // teinte des quartiers sur la bande visible de cette terrasse
      L.sectors.forEach(function (s) {
        var fw = [], bw = [], st = Math.max(1.5, (s.a0 - s.a1) / 8);
        for (var a = s.a0; a >= s.a1 - 0.01; a -= st) {
          var o = geo.ringAt(k, a), inn = k < 4 ? geo.ringAt(k + 1, a) : [geo.peak[0] + (o[0] - geo.peak[0]) * 0.42, geo.peak[1] + (o[1] - geo.peak[1]) * 0.42];
          fw.push(P(o[0], o[1], zt)); bw.unshift(P(inn[0], inn[1], zt));
        }
        out += '<path class="qt" d="' + polyD(fw.concat(bw)) + '" fill="' + s.color + '" fill-opacity="' + (k === 4 ? 0.16 : 0.22) + '"/>';
      });
      // limites de quartier : un liseré clair
      L.sectors.forEach(function (s) {
        var o = geo.ringAt(k, s.a1), inn = k < 4 ? geo.ringAt(k + 1, s.a1) : geo.peak;
        out += '<path d="M' + pp(P(o[0], o[1], zt)) + 'L' + pp(P(inn[0], inn[1], zt)) + '" stroke="#ffffff" stroke-opacity=".55" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>';
      });
    }
    // sommet : un petit cône enneigé et son fanion
    var base = U.scalePts(geo.rings[4], 0.42, geo.peak[0], geo.peak[1]), apex = P(geo.peak[0], geo.peak[1], Z(5) + 150), cb = ['', '', ''];
    for (var m = 0; m < base.length; m++) {
      var a1 = P(base[m][0], base[m][1], Z(5)), a2 = P(base[(m + 1) % base.length][0], base[(m + 1) % base.length][1], Z(5)), an = Math.atan2((a1[1] + a2[1]) / 2 - apex[1], (a1[0] + a2[0]) / 2 - apex[0]), vv2 = Math.cos(an + Math.PI * 0.8);
      cb[vv2 > 0.3 ? 0 : vv2 > -0.3 ? 1 : 2] += 'M' + pp(apex) + 'L' + pp(a1) + 'L' + pp(a2) + 'Z';
    }
    [0.08, -0.02, -0.1].forEach(function (v, i) { var c2 = shadeOf(tops[4], v); if (cb[i]) out += '<path d="' + cb[i] + '" fill="' + c2 + '" stroke="' + c2 + '" stroke-width=".8" stroke-linejoin="round"/>'; });
    out += '<path d="M' + pp(apex) + 'v-34" stroke="#4a3d6b" stroke-width="2.4"/><path d="M' + f(apex[0]) + ' ' + f(apex[1] - 34) + 'l22 7l-22 7Z" fill="#e5a400"/>';
    return '<g class="terrain">' + out + '</g>';
  }

  /* ───── sentiers ───── */
  function pathsSvg(L) {
    var g = L.g, by = { road: '', path: '', stair: '', crest: '', pier: '', rung: '', srung: '' };
    g.edges.forEach(function (e) {
      var a = g.v[e.a], b = g.v[e.b], p = P(a.x, a.y, a.z), q = P(b.x, b.y, b.z), seg = 'M' + pp(p) + 'L' + pp(q);
      var k = e.kind === 'road' || e.kind === 'crest' ? 'road' : e.kind === 'path-up' ? 'path' : e.kind === 'stair-up' ? 'stair' : e.kind;
      by[k] = (by[k] || '') + seg;
      if (e.kind === 'path-up' || e.kind === 'stair-up') by[e.kind === 'stair-up' ? 'srung' : 'rung'] += seg;
    });
    var out = '';
    out += '<path d="' + by.pier + '" stroke="#b08a63" stroke-width="30" stroke-linecap="round" fill="none"/><path d="' + by.pier + '" stroke="#ecd2a8" stroke-width="24" fill="none"/><path d="' + by.pier + '" stroke="#d2b088" stroke-width="24" stroke-dasharray="2.4 7" fill="none"/>';
    out += '<path d="' + by.road + by.path + '" stroke="#3b2f55" stroke-opacity=".1" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" fill="none" transform="translate(0 4)"/>';
    out += '<path d="' + by.road + '" stroke="#b9996c" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="' + by.path + '" stroke="#bf9f72" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
    out += '<path d="' + by.road + '" stroke="#fbf1dc" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
    out += '<path d="' + by.path + '" stroke="#fbf1dc" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
    out += '<path d="' + by.rung + '" stroke="#cdb48a" stroke-width="12" stroke-dasharray="2.2 4.4" fill="none"/>';
    out += '<path d="' + by.stair + '" stroke="#b5aacd" stroke-width="28" stroke-linecap="round" fill="none"/><path d="' + by.stair + '" stroke="#f3effa" stroke-width="22" stroke-linecap="round" fill="none"/>';
    out += '<path d="' + by.srung + '" stroke="#c9bde2" stroke-width="22" stroke-dasharray="3 5" fill="none"/>';
    return '<g class="paths">' + out + '</g>';
  }

  /* ───── rendu complet de l'île ───── */
  IM.render = function (L) {
    var v = A.view(), out = [], b = L.box;
    out.push(K.sea({ x: b[0], y: b[1] / 0.62, w: b[2], h: b[3] / 0.62, seed: 5 }));
    out.push(terrain(L));
    out.push(pathsSvg(L));
    var objs = [];
    Object.keys(L.places).forEach(function (id) { var pl = L.places[id]; objs.push({ y: P(pl.x, pl.y, pl.z)[1], s: IM.placeSvg(L, id) }); });
    L.sectors.forEach(function (s) { var gv = L.g.v[L.gates[s.b]]; if (gv) objs.push({ y: P(gv.x, gv.y, gv.z)[1] + 4, s: IM.signSvg(L, s) }); });
    if (A.has('rooms')) {
      var rooms = v.rooms[L.d] || [];
      L.rooms.forEach(function (r) { var rm = rooms.filter(function (x) { return x.tier === r.tier; })[0]; objs.push({ y: P(r.x, r.y, r.z)[1], s: IM.roomSvg(L, r, rm && rm.open, rm && rm.name) }); });
    }
    L.deco.forEach(function (o) { objs.push({ y: P(o.x, o.y, o.z)[1], s: decoSvg(L, o) }); });
    out.push('<g id="objs">' + objs.sort(function (p, q) { return p.y - q.y; }).map(function (o) { return o.s; }).join('') + '</g>');
    out.push('<g id="plabels">' + Object.keys(L.places).map(function (id) { return IM.labelSvg(L, id); }).join('') + '</g>');
    out.push('<g id="fx"></g>');
    return out.join('');
  };

  // Noms des quartiers peints sur le relief, au-dessus du brouillard (vue d'ensemble : on se repère d'un coup d'œil)
  IM.qnamesSvg = function (L) {
    return '<g id="qnames" aria-hidden="true">' + L.sectors.map(function (s) {
      var q = L.geo.band(2, s.mid, 0.6), p = P(q[0], q[1], Z(2));
      return '<g transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ')"><g class="qn"><circle cy="-58" r="26" fill="' + s.color + '" stroke="#ffffff" stroke-width="4"/><g transform="translate(-17 -75)">' + IM.pictSvg(s.b, 34, '#ffffff').replace('<svg ', '<svg x="0" y="0" ') + '</g>' +
        '<text class="qname" y="12" text-anchor="middle" font-size="40" fill="' + s.ink + '">' + esc(s.short) + '</text></g></g>';
    }).join('') + '</g>';
  };

  /* ───── balises au-dessus du brouillard, halo du lieu proche ───── */
  IM.beaconSvg = function (L, id, kind) {
    var pl = L.places[id]; if (!pl) return '';
    var q = P(pl.x, pl.y, pl.z), y = q[1] - 70;
    var ring = kind === 'cue' ? '<circle r="22" fill="none" stroke="#5b46c9" stroke-width="3.5"/><circle class="cue-p" r="22" fill="none" stroke="#5b46c9" stroke-width="2"/>' : '';
    var glow = kind === 'glimmer' ? '<circle r="34" fill="url(#mkA-glow)"/>' : '';
    var col = kind === 'cue' ? '#5b46c9' : kind === 'glimmer' ? '#e5a400' : kind === 'known' ? pl.s.color : '#a99bd0';
    return '<g class="beacon b-' + kind + '" data-id="' + esc(id) + '" transform="translate(' + f(q[0]) + ' ' + f(y) + ')"><g class="ls">' + glow + ring +
      '<path d="M0 18V40" stroke="' + col + '" stroke-width="2" stroke-dasharray="3 3"/>' +
      (kind === 'known' ? '<circle r="12" fill="#ffffff" stroke="' + col + '" stroke-width="3.4"/><circle r="5" fill="' + col + '"/>' :
        '<circle r="14" fill="#ffffff" stroke="' + col + '" stroke-width="2.4"' + (kind === 'edge' ? ' stroke-dasharray="4 3"' : '') + '/><text class="mk-label-q" y="6" text-anchor="middle" font-size="18"' + (kind === 'glimmer' ? ' style="fill:#b07a00"' : '') + '>?</text>') + '</g></g>';
  };

  /* ───── brouillard de marche (toile) ───── */
  IM.fog = function (L, canvas) {
    var b = L.box, res = 0.22, W = Math.ceil(b[2] * res), H = Math.ceil(b[3] * res), ctx = canvas.getContext('2d');
    canvas.width = W; canvas.height = H; canvas.style.width = b[2] + 'px'; canvas.style.height = b[3] + 'px';
    var R = M.util.rng(41);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(243,240,250,0.97)'; ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < 260; i++) {
      var x = R() * W, y = R() * H, r = (40 + R() * 110) * res * 2.2, gr = ctx.createRadialGradient(x, y, 0, x, y, r), c = R() < 0.5 ? '255,255,255' : '226,220,242';
      gr.addColorStop(0, 'rgba(' + c + ',0.75)'); gr.addColorStop(1, 'rgba(' + c + ',0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    }
    // bords fondus dans la mer de nuages
    ctx.globalCompositeOperation = 'destination-out';
    var e = 260 * res;
    [[0, 0, e, 0, 0, 0, e, H], [W, 0, W - e, 0, W - e, 0, e, H], [0, 0, 0, e, 0, 0, W, e], [0, H, 0, H - e, 0, H - e, W, e]].forEach(function (q) {
      var gr = ctx.createLinearGradient(q[0], q[1], q[2], q[3]); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.fillRect(q[4], q[5], q[6], q[7]);
    });
    var api = {
      clear: function (keys, rk) {
        ctx.globalCompositeOperation = 'destination-out';
        keys.forEach(function (k) {
          var c = WK.cellCenter(k), z = IM.zAt(L, c[0], c[1]), p = P(c[0], c[1], z), x = (p[0] - b[0]) * res, y = (p[1] - b[1]) * res, r = WK.CELL * (rk || 1.45) * res;
          var gr = ctx.createRadialGradient(x, y - 30 * res, r * 0.35, x, y - 30 * res, r);
          gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gr; ctx.save(); ctx.translate(x, y - 30 * res); ctx.scale(1, 0.8); ctx.translate(-x, -(y - 30 * res)); ctx.beginPath(); ctx.arc(x, y - 30 * res, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        });
      }
    };
    return api;
  };
})();
