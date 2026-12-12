/* Monde des possibles · proto jouable · map.js
 * Carte de l'univers : île natale au centre, une île par domaine disposée autour (N domaines),
 * îles sans nom sous la mer de nuages ; nœuds placés par palier (monter = profondeur) et par branche ;
 * trois zones (connu, brume, brouillard), lueurs, ponts, village, salles ; caméra au doigt, à la molette
 * et au clavier ; recherche par mot-clé ; jauges d'ignorance. */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, DA = A.DA, f = A.f, $ = A.$, $$ = A.$$, esc = A.esc;
  var MP = A.map = {};
  var L = null;          // disposition (dépend du monde chargé)
  var svg, cam, camw, world, S = { cam: { s: 1, tx: 0, ty: 0 }, fit: 1, ms: 0, built: false, sel: null };

  /* ───────────────────────── disposition ───────────────────────── */
  function zoneKit(z) { return z === 'unconscious' ? 'unknown' : z; }
  function angDist(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
  MP.layout = function () {
    var ds = A.domains(), N = ds.length, isl = [], np = {}, geo = {}, nPts = K.painter().islandPoints || 48;
    isl.push({ id: 'home', domain: 'home', cx: 0, cy: 0, rx: 210, ry: 160, tiers: 2, seed: 4, wobble: 0.1, ang: 90 });
    var spread = N > 1 ? Math.min(70, 220 / (N - 1)) : 0, R = 640 + Math.max(0, N - 3) * 80;
    ds.forEach(function (d, i) {
      var deg = -90 + (i - (N - 1) / 2) * spread, a = deg * Math.PI / 180;
      isl.push({ id: d, domain: d, cx: Math.round(Math.cos(a) * R), cy: Math.round(Math.sin(a) * R * 0.95), rx: 240, ry: 220, tiers: 5, seed: (M.util.hash(d) % 89) + 7, ang: deg });
    });
    isl.forEach(function (i) { geo[i.id] = K.islandGeo(Object.assign({ n: nPts }, i)); });
    // îles sans nom : un anneau irrégulier tout autour, sous la mer de nuages (l'étendue du reste du monde)
    var far = [], r = M.util.rng(77);
    for (var k = 0; k < 13; k++) {
      var aa = (k / 13) * Math.PI * 2 + r() * 0.3, rr = 1250 + r() * 420;
      far.push(K.islandGeo({ id: 'far' + k, cx: Math.round(Math.cos(aa) * rr * 1.25), cy: Math.round(Math.sin(aa) * rr), rx: 200 + r() * 120, ry: 150 + r() * 70, tiers: 3 + Math.floor(r() * 3), seed: 31 + k * 10, n: nPts }));
    }
    // nœuds : un secteur par branche (proportionnel), un anneau par palier, espacement relaxé
    ds.forEach(function (d) {
      var dom = A.world.domains[d], g = geo[d], branches = Object.keys(dom.branches), total = dom.nodes.length, acc = 0, center = {};
      var w0 = dom.branches[branches[0]].length / total * 360, start = 90 - w0 / 2;
      branches.forEach(function (b) { var w = dom.branches[b].length / total * 360; center[b] = start + acc + w / 2; acc += w; });
      for (var t = 1; t <= 5; t++) {
        var ids = dom.nodes.filter(function (id) { return A.world.nodes[id].tier === t; });
        if (!ids.length) continue;
        var byB = {};
        var des = ids.map(function (id) {
          var n = A.world.nodes[id], arr = byB[n.branch] = byB[n.branch] || [];
          arr.push(id); return { id: id, a: center[n.branch], b: n.branch };
        });
        des.forEach(function (x) { var arr = byB[x.b], k = arr.indexOf(x.id); x.a = x.a + (k - (arr.length - 1) / 2) * 9; });
        des.sort(function (p, q) { return p.a - q.a; });
        var n = des.length, minSep = Math.min(360 / n, t >= 4 ? 50 : 26) * 0.92;
        for (var it = 0; it < 60; it++) {
          for (var j = 0; j < n; j++) {
            var p = des[j], q = des[(j + 1) % n], gap = (q.a - p.a + (j === n - 1 ? 360 : 0));
            if (n > 1 && gap < minSep) { var push = (minSep - gap) / 2; p.a -= push; q.a += push; }
          }
        }
        des.forEach(function (x, j) {
          var tt = t === 5 ? 0.45 : n > 9 ? (j % 2 ? 0.28 : 0.72) : 0.5;
          var pt = g.band(t, x.a, tt), z = K.tierZ(t);
          np[x.id] = { id: x.id, d: d, x: pt[0], y: pt[1], z: z, p: K.project(pt[0], pt[1], z), ang: x.a, tier: t, seed: (M.util.hash(x.id) % 997) + 3 };
        });
      }
    });
    L = { isl: isl, geo: geo, far: far, np: np, byId: {} };
    isl.forEach(function (i) { L.byId[i.id] = i; });
    return L;
  };
  MP.pos = function (id) { return L && L.np[id]; };

  /* ───────────────────────── rendu ───────────────────────── */
  function cellAttrs(id) { var z = A.view().zones[id]; return z; }
  // v2 : îles abordées (Monde.progress) ; une île sans nom ne montre ni « ? » ni nom, seulement sa masse
  function onIsl(d) { return A.prog().islands.indexOf(d) >= 0; }
  MP.onIsland = onIsl;
  // Un marqueur est-il montré ? (zone visible, île abordée, lueurs et ponts selon la progression)
  function shown(id, v) {
    v = v || A.view(); var z = v.zones[id], n = A.world.nodes[id];
    if (z === 'unconscious' || !onIsl(n.domain)) return false;
    if (z === 'conscious' && v.glimmers.indexOf(id) >= 0 && !A.has('glimmers')) return false;
    return true;
  }
  MP.shown = shown;
  var TEASE = { musique: 'On y entend des basses au loin, sous la brume.', trail: 'Des sentiers montent dans la brume, vers des crêtes.', plantes: 'Une odeur de terre humide et de feuilles mouillées.' };
  MP.tease = function (d) { return TEASE[d] || 'Quelque chose attend sous le brouillard.'; };
  function markerSvg(id) {
    var v = A.view(), z = v.zones[id], n = A.world.nodes[id], p = L.np[id], kz = zoneKit(z), keys = null;
    if (z === 'known') { keys = {}; M.core.keysOf(A.state, { node: id }).filter(M.core.counts).forEach(function (k) { if (!keys[k.type] || M.util.trustRank(k.trust) > M.util.trustRank(keys[k.type])) keys[k.type] = k.trust; }); }
    return K.cell({ id: id, x: p.p[0], y: p.p[1], zone: kz, domain: p.d, label: z === 'known' ? n.name : '', size: z === 'unconscious' ? 0 : n.size, keys: keys, lueur: v.glimmers.indexOf(id) >= 0, part: 'marker' });
  }
  function fogSvg(id) {
    var z = A.view().zones[id], p = L.np[id];
    return K.cell({ id: id, x: p.p[0], y: p.p[1], zone: zoneKit(z), domain: p.d, fogR: 40 + p.tier * 6, seed: p.seed, part: 'fog' });
  }
  // Au zoom large, seuls les « ? » de la lisière restent (voisins d'un connu, lueurs, deux par île encore vierge) ; les autres reviennent en s'approchant
  var nearC = null;
  function nearSet() {
    if (nearC) return nearC;
    var v = A.view(), out = {}, per = {};
    Object.keys(v.zones).forEach(function (id) {
      if (v.zones[id] !== 'conscious') return;
      var n = A.world.nodes[id];
      if ((n.parent && v.zones[n.parent] === 'known') || n.children.some(function (c) { return v.zones[c] === 'known'; }) || v.glimmers.indexOf(id) >= 0 ||
        (A.world.bridgesByNode[id] || []).some(function (b) { return v.zones[b.a === id ? b.b : b.a] === 'known'; })) out[id] = 1;
      (per[n.domain] = per[n.domain] || []).push(id);
    });
    Object.keys(per).forEach(function (d) {
      if (per[d].some(function (id) { return out[id]; })) return;
      per[d].sort(function (a, b) { return A.world.nodes[a].tier - A.world.nodes[b].tier || A.world.nodes[a].depth - A.world.nodes[b].depth; }).slice(0, 3).forEach(function (id) { out[id] = 1; });
    });
    nearC = out; return out;
  }
  MP.isFar = function (id) { return A.view().zones[id] === 'conscious' && !nearSet()[id]; };
  function decorate(el) {
    var id = el.getAttribute('data-id'), z = A.view().zones[id], n = A.world.nodes[id];
    el.classList.toggle('far', MP.isFar(id));
    if (z === 'unconscious') { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); return; }
    el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button');
    var gl = A.view().glimmers.indexOf(id) >= 0;
    el.setAttribute('aria-label', z === 'known' ? n.name + ', territoire connu, ' + A.island(n.domain) : (gl ? 'Lueur : ' : '') + 'Territoire inconnu dans la brume, environ ' + n.size + ' sous-territoires, palier ' + n.tier);
  }
  function vpos(x, y) {
    var g = L.geo.home, k = 0; for (var r = 0; r < g.rings.length; r++) if (g.inside(r, x, y)) k = r + 1;
    return K.project(x, y, K.tierZ(k));
  }
  // Emplacements du village : un quartier par domaine, tourné vers son île ; stables (ordre d'acquisition)
  MP.villageSlots = function (d) {
    var isl = L.byId[d], home = L.byId.home, out = [], rings = [[0.36, [-24, 0, 24]], [0.56, [-36, -12, 12, 36]], [0.74, [-40, -20, 0, 20, 40]], [0.88, [-30, -10, 10, 30]]];
    rings.forEach(function (rg) { rg[1].forEach(function (da) { var a = (isl.ang + da) * Math.PI / 180; out.push([home.cx + Math.cos(a) * rg[0] * home.rx, home.cy + 14 + Math.sin(a) * rg[0] * home.ry]); }); });
    return out;
  };
  MP.villagePlaced = function (view, state) {
    view = view || A.view(); state = state || A.state;
    var order = {}; state.keys.forEach(function (k, i) { if (order[k.node] === undefined && (k.type === 'vivre' || k.type === 'faire')) order[k.node] = i; });
    var out = [];
    Object.keys(view.village).forEach(function (d) {
      var slots = MP.villageSlots(d), els = view.village[d].elements.slice().sort(function (a, b) { return (order[a.node] || 0) - (order[b.node] || 0); });
      els.forEach(function (e, i) {
        var s = slots[i % slots.length], j = Math.floor(i / slots.length);
        var x = s[0] + j * 16, y = s[1] - j * 10;
        out.push({ e: e, x: x, y: y, p: vpos(x, y) });
      });
    });
    return out.sort(function (a, b) { return a.p[1] - b.p[1]; });
  };
  MP.elementSvg = function (e, grow) {
    var inner = '', sc = 0.86 + (e.stage || 1) * 0.05;
    inner += K.village({ kind: 'utilite', level: Math.max(1, Math.min(3, e.floors)), domain: e.domain });
    if (e.growth > 0) inner += '<g transform="translate(17 5)">' + K.village({ kind: 'plaisir', level: Math.min(3, e.growth), domain: e.domain, pleasure: e.pleasure }) + '</g>';
    if (e.monument) inner += '<g transform="translate(-26 8) scale(.85)">' + K.monument({ domain: e.domain }) + '</g>';
    return '<g transform="scale(' + f(sc) + ')"><g' + (grow ? ' class="mk-grow"' : '') + '>' + inner + '</g></g>';
  };
  function villageSvg(growIds) {
    var placed = MP.villagePlaced(), hp = vpos(-8, 18), ap = vpos(30, 44);
    var items = placed.map(function (q) { return { y: q.p[1], s: '<g class="vil" data-v="' + q.e.id + '" transform="translate(' + f(q.p[0]) + ' ' + f(q.p[1]) + ')"><g class="vsc">' + MP.elementSvg(q.e, growIds && growIds.indexOf(q.e.id) >= 0) + '</g></g>' }; });
    items.push({ y: hp[1], s: '<g class="vil" data-v="home" transform="translate(' + f(hp[0]) + ' ' + f(hp[1]) + ')"><g class="vsc">' + K.village({ kind: 'utilite', level: 2, domain: 'home' }) + '</g></g>' });
    items.push({ y: ap[1] + 0.1, s: avatarSvg(ap) });
    return items.sort(function (a, b) { return a.y - b.y; }).map(function (x) { return x.s; }).join('');
  };
  function avatarSvg(ap) {
    var v = A.view();
    return '<g id="mapav" transform="translate(' + f(ap[0]) + ' ' + f(ap[1]) + ')"><g class="vsc"><g transform="translate(-18 -42) scale(.18)">' +
      K.avatar({ animal: A.state.profile.animal, stages: v.levels, slots: A.avatarSlots ? A.avatarSlots() : {}, bare: true }) + '</g></g></g>';
  }
  MP.roomSpots = function () {
    var v = A.view(), out = [];
    A.domains().forEach(function (d) {
      (v.rooms[d] || []).forEach(function (r) {
        if (!r.open) return;
        var g = L.geo[d], a = 168 + r.tier * 9, pt = g.band(r.tier, a, 0.5);
        out.push({ d: d, tier: r.tier, name: r.name, p: K.project(pt[0], pt[1], K.tierZ(r.tier)) });
      });
    });
    return out;
  };
  function roomsSvg() {
    return MP.roomSpots().map(function (r) { return '<g class="roomb" data-room="' + r.d + '-' + r.tier + '" transform="translate(' + f(r.p[0]) + ' ' + f(r.p[1]) + ')"><g class="vsc">' + K.roomBuilding({ domain: r.d, tier: r.tier, open: true }) + '</g></g>'; }).join('');
  }
  function bridgesSvg() {
    var v = A.view(), seen = {}, out = '';
    if (!A.has('bridges')) return '';
    A.domains().forEach(function (d) {
      (v.map[d].bridges || []).forEach(function (b) {
        if (seen[b.id]) return; seen[b.id] = 1;
        var a = L.np[b.a], c = L.np[b.b]; if (!a || !c || !shown(b.a, v) || !shown(b.b, v)) return;
        var mx = (a.p[0] + c.p[0]) / 2, my = (a.p[1] + c.p[1]) / 2 - Math.hypot(a.p[0] - c.p[0], a.p[1] - c.p[1]) * 0.22, dd = 'M' + f(a.p[0]) + ' ' + f(a.p[1] - 22) + 'Q' + f(mx) + ' ' + f(my) + ' ' + f(c.p[0]) + ' ' + f(c.p[1] - 22);
        var midx = 0.25 * a.p[0] + 0.5 * mx + 0.25 * c.p[0], midy = 0.25 * (a.p[1] - 22) + 0.5 * my + 0.25 * (c.p[1] - 22);
        out += '<g class="bridge" data-bridge="' + esc(b.id) + '"><path d="' + dd + '" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>' +
          '<path class="bridge-dash" d="' + dd + '" fill="none" stroke="#d49a00" stroke-opacity=".75" stroke-width="2" stroke-dasharray="1.5 8" stroke-linecap="round"/>' +
          '<g transform="translate(' + f(midx) + ' ' + f(midy) + ')"><g class="mk-ms"><circle r="9" fill="#fff8e0" stroke="#e5a400" stroke-width="2"/><path d="M-4 1Q0 -5 4 1" fill="none" stroke="#b07a00" stroke-width="1.6" stroke-linecap="round"/></g></g></g>';
      });
    });
    return out;
  }
  function depthPaths() {
    var out = '';
    A.domains().filter(onIsl).forEach(function (d) {
      var pts = [], g = L.geo[d], s0 = g.band(1, 90, 0.02);
      pts.push(K.project(s0[0], s0[1], K.tierZ(1)));
      for (var t = 1; t <= 5; t++) {
        var best = null, bd = 999;
        A.world.domains[d].nodes.forEach(function (id) { var p = L.np[id]; if (p.tier === t && angDist(p.ang, 95) < bd) { bd = angDist(p.ang, 95); best = p; } });
        if (best) pts.push(best.p);
      }
      if (pts.length > 2) out += K.depthPath(pts, { domain: d });
    });
    return out;
  }
  function fogLabels() {
    var v = A.view(), out = '', tot = v.gauges.global.display.unconscious;
    A.domains().forEach(function (d) {
      var w = v.gauges.domains[d].display.unconscious;
      var isl = L.byId[d], p = K.project(isl.cx, isl.cy - isl.ry * 0.55, K.tierZ(5) + 118);
      if (w > 0) out += '<g class="fogl" data-d="' + d + '" data-u="' + w + '">' + K.fogLabel({ x: p[0], y: p[1], text: '≈ ' + A.num(w), sub: onIsl(d) ? 'niches sous le brouillard' : 'niches sur une île sans nom', size: 30 }) + '</g>';
    });
    var top = Math.min.apply(null, A.domains().map(function (d) { return L.byId[d].cy - L.byId[d].ry; }));
    var gp = K.project(0, top - 330, 60);
    out += '<g class="fogl fogl-g" data-u="' + tot + '">' + K.fogLabel({ x: gp[0], y: gp[1], text: '≈ ' + A.num(tot) + ' niches dans le brouillard', sub: 'et d’autres îles, encore sans nom', size: DA.fogLabelSize || 40 }) + '</g>';
    return out;
  }
  function islandLabels() {
    var v = A.view();
    return L.isl.map(function (i) {
      var p = K.project(i.cx + (i.cx < -100 ? -40 : i.cx > 100 ? 40 : 0), i.cy + i.ry + (i.id === 'home' ? 58 : 46), 0);
      var anon = i.id !== 'home' && !onIsl(i.id);
      var name = i.id === 'home' ? 'Ton village' : anon ? 'Une île sans nom' : A.island(i.id), lv = i.id === 'home' || anon ? (anon ? 'toucher pour l’aborder' : '') : 'niveau ' + (v.levels[i.id] || 0) + ' · ' + M.levels.LEVEL_NAMES[v.levels[i.id] || 0];
      return '<g class="isl-lab' + (anon ? ' anon' : '') + '" data-isl="' + i.id + '" transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ')"><g class="isl-l">' + K.label(name, { x: 0, y: 0, size: i.id === 'home' ? 24 : 27, cls: 'mk-label-island' }) +
        (lv ? K.label(lv, { x: 0, y: 24, size: 15, cls: 'mk-label isl-lv' }) : '') + '</g></g>';
    }).join('');
  }
  MP.build = function () {
    nearC = null;
    if (!L) MP.layout();
    var v = A.view(), out = [], b = worldBox();
    out.push(K.sea({ x: b.x0 - 400, y: b.y0 - 600, w: b.x1 - b.x0 + 800, h: b.y1 - b.y0 + 1200, seed: 3 }));
    L.far.forEach(function (g) { out.push(K.island(g, { domain: 'inconnu', far: true })); });
    L.isl.forEach(function (i) { var anon = i.id !== 'home' && !onIsl(i.id); out.push('<g class="isl' + (anon ? ' anon' : '') + '" data-isl="' + i.id + '">' + K.island(L.geo[i.id], { domain: anon ? 'inconnu' : i.domain }) + '</g>'); });
    out.push('<g id="depth">' + depthPaths() + '</g>');
    out.push('<g id="roomsb">' + roomsSvg() + '</g>');
    out.push('<g id="village">' + villageSvg() + '</g>');
    var ids = Object.keys(L.np).sort(function (a, c) { return L.np[a].p[1] - L.np[c].p[1]; });
    out.push('<g id="cells-fog">' + ids.filter(function (id) { return v.zones[id] !== 'known'; }).map(fogSvg).join('') + '</g>');
    var clear = L.isl.map(function (i) { return { x: i.cx, y: i.cy + (i.id === 'home' ? 0 : 30), r: i.id === 'home' ? 300 : 210 }; });
    var CLR = L.isl.map(function (i) { return [i.cx, i.cy + (i.id === 'home' ? -10 : 40), i.rx * (i.id === 'home' ? 2 : 1.45), i.ry * (i.id === 'home' ? 1.8 : 1.15)]; });
    var puffs = K.fogField({
      x0: b.x0 - 300, y0: b.y0 - 500, x1: b.x1 + 300, y1: b.y1 + 500, step: DA.fogStep || 130, seed: 12, clear: clear,
      dense: function (x, y) { var c = 0; CLR.forEach(function (q) { var dx = (x - q[0]) / q[2], dy = (y - q[1]) / q[3]; c = Math.max(c, Math.min(1, (1 - Math.sqrt(dx * dx + dy * dy)) * 3)); }); return 1 - c; }
    }).map(function (q) { var pp = K.project(q[0], q[1], DA.fogZ || 0); return [f(pp[0]), f(pp[1]), q[2]]; });
    out.push(K.fogBank(puffs, { layer: 'back' }));
    L.far.forEach(function (g) { out.push(K.ghost(g, { opacity: 0.13, far: true })); });
    A.domains().forEach(function (d) { out.push(K.ghost(L.geo[d], { opacity: 0.16, domain: d, rings: false })); });
    out.push(K.fogBank(puffs, { layer: 'front' }));
    out.push('<g id="foglabels">' + fogLabels() + '</g>');
    out.push('<g id="bridges">' + bridgesSvg() + '</g>');
    out.push('<g id="cells-mark">' + ids.filter(function (id) { return shown(id, v); }).map(markerSvg).join('') + '</g>');
    out.push('<g id="labels">' + islandLabels() + '</g>');
    out.push('<g id="fx"></g>');
    cam.innerHTML = out.join('');
    // le monde est dessiné une fois dans un <svg> de taille fixe ; la caméra déplace un calque composité (fluide au doigt)
    var c0 = K.project(b.x0 - 500, b.y0 - 700, 0), c1 = K.project(b.x1 + 500, b.y1 + 700, 0);
    S.box = [c0[0], c0[1] - 120, c1[0] - c0[0], c1[1] - c0[1] + 120];
    world.setAttribute('viewBox', S.box.map(f).join(' ')); world.setAttribute('width', f(S.box[2])); world.setAttribute('height', f(S.box[3]));
    $$('.mk-cell-marker', cam).forEach(decorate);
    S.zones = Object.assign({}, v.zones);
    S.isl = A.prog().islands.join(',');
    S.feat = [A.has('glimmers'), A.has('bridges')].join(',');
    S.built = true;
    MP.scheduleDeclutter(80);
  };
  function worldBox() {
    var xs = [], ys = [];
    L.isl.forEach(function (i) { xs.push(i.cx - i.rx, i.cx + i.rx); ys.push(i.cy - i.ry, i.cy + i.ry); });
    return { x0: Math.min.apply(null, xs) - 900, x1: Math.max.apply(null, xs) + 900, y0: Math.min.apply(null, ys) - 900, y1: Math.max.apply(null, ys) + 900 };
  }

  /* Synchronisation incrémentale avec l'état (sans animation : la chorégraphie est dans anim.js) */
  MP.setZone = function (id, z, o) {
    o = o || {}; nearC = null;
    var kz = zoneKit(z), mk = $('.mk-cell-marker[data-id="' + id + '"]', cam), fg = $('.mk-cell-fog[data-id="' + id + '"]', cam);
    if (z !== 'unconscious' && shown(id)) {
      // le marqueur est (re)créé dans son ancienne zone puis bascule : les transitions CSS font éclore le nouveau
      var html = markerSvg(id), old = S.zones[id] || 'unconscious';
      if (mk) mk.outerHTML = html.replace('data-zone="' + kz + '"', 'data-zone="' + zoneKit(old) + '"');
      else $('#cells-mark', cam).insertAdjacentHTML('beforeend', html.replace('data-zone="' + kz + '"', 'data-zone="' + zoneKit(old) + '"'));
      mk = $('.mk-cell-marker[data-id="' + id + '"]', cam);
      if (!mk) { S.zones[id] = z; return; }
      mk.getBoundingClientRect();
      if (o.instant) mk.setAttribute('data-zone', kz); else requestAnimationFrame(function () { if (mk.isConnected) mk.setAttribute('data-zone', kz); });
      decorate(mk);
    } else if (mk) mk.parentNode.removeChild(mk);
    if (fg) { if (o.instant) fg.setAttribute('data-zone', kz); else requestAnimationFrame(function () { if (fg.isConnected) fg.setAttribute('data-zone', kz); }); }
    S.zones[id] = z;
    MP.scheduleDeclutter(o.instant ? 30 : 1700);
  };
  MP.refreshKnownMarker = function (id) { if (A.view().zones[id] === 'known') MP.setZone(id, 'known', { instant: true }); };
  MP.renderVillage = function (growIds) { var g = $('#village', cam); if (g) g.innerHTML = villageSvg(growIds); };
  MP.renderRooms = function () { var g = $('#roomsb', cam); if (g) g.innerHTML = roomsSvg(); };
  MP.renderLabels = function () { var g = $('#labels', cam); if (g) g.innerHTML = islandLabels(); var fl = $('#foglabels', cam); if (fl) fl.innerHTML = fogLabels(); MP.scheduleDeclutter(30); };
  MP.renderBridges = function () { var g = $('#bridges', cam); if (g) g.innerHTML = bridgesSvg(); };
  MP.sync = function () {
    if (!S.built) return;
    if (S.isl !== A.prog().islands.join(',') || S.feat !== [A.has('glimmers'), A.has('bridges')].join(',')) { var cam0 = Object.assign({}, S.cam); MP.layout(); MP.build(); MP.gauge(); S.cam = cam0; applyCam(false); return; }
    var v = A.view(); nearC = null;
    Object.keys(v.zones).forEach(function (id) { if (S.zones[id] !== v.zones[id]) MP.setZone(id, v.zones[id], { instant: true }); });
    $$('.mk-cell-marker', cam).forEach(function (el) { var id = el.getAttribute('data-id'); if (v.zones[id] === 'known') { el.outerHTML = markerSvg(id); } });
    $$('.mk-cell-marker', cam).forEach(decorate);
    MP.renderVillage(); MP.renderRooms(); MP.renderLabels(); MP.renderBridges();
    MP.gauge();
    MP.scheduleDeclutter(60);
  };
  MP.rebuild = function () { L = null; S.built = false; if (svg) { MP.layout(); MP.build(); MP.gauge(); MP.fit(false); } };

  /* ───────────────────────── caméra ───────────────────────── */
  var rasterT = 0;
  function applyCam(fly) {
    camw.classList.toggle('fly', !!fly && !A.RM.matches && !A.fast);
    var bx = S.box || [0, 0];
    camw.style.transform = 'translate(' + f(S.cam.tx + bx[0] * S.cam.s) + 'px,' + f(S.cam.ty + bx[1] * S.cam.s) + 'px) scale(' + S.cam.s.toFixed(4) + ')';
    // après un zoom, le calque est redessiné à la nouvelle échelle (net), sans coût pendant le geste
    if (Math.abs(S.cam.s - (S.rasterS || 0)) / S.cam.s > 0.12) {
      clearTimeout(rasterT);
      rasterT = setTimeout(function () { S.rasterS = S.cam.s; camw.style.willChange = 'auto'; requestAnimationFrame(function () { camw.style.willChange = 'transform'; }); }, fly ? 1000 : 220);
    }
    // marqueurs et étiquettes à taille écran presque constante, à tous les zooms ; le village grandit quand on s'approche
    var ms = Math.max(0.5, Math.min(svg.clientWidth < 600 ? 1.9 : 2.6, 1.05 / S.cam.s));
    if (Math.abs(ms - S.ms) > 0.015) { S.ms = ms; cam.style.setProperty('--ms', ms.toFixed(3)); cam.style.setProperty('--ms2', Math.max(0.55, Math.min(ms, 1.5)).toFixed(3)); cam.style.setProperty('--ms3', Math.max(1, Math.min(ms, 1.35)).toFixed(3)); }
    MP.scheduleDeclutter(fly ? 1050 : 160);
  }
  function bounds(all) {
    var xs = [], ys = [], pr = A.prog(), focus = pr.islands;
    // téléphone en portrait : l'île natale et l'île principale seulement (les autres se rejoignent en glissant)
    if (svg && svg.clientWidth < 600 && svg.clientHeight > svg.clientWidth && focus.length > 1 && pr.stats.main) focus = [pr.stats.main];
    L.isl.forEach(function (i) {
      if (!all && focus.length && i.id !== 'home' && focus.indexOf(i.id) < 0) return;
      L.geo[i.id].rings[0].forEach(function (q) { var p = K.project(q[0], q[1], 0); xs.push(p[0]); ys.push(p[1]); });
      var pk = K.project(L.geo[i.id].peak[0], L.geo[i.id].peak[1], K.tierZ(i.tiers) + 50); ys.push(pk[1]);
    });
    return [Math.min.apply(null, xs) - 20, Math.min.apply(null, ys) - 40, Math.max.apply(null, xs) + 20, Math.max.apply(null, ys) + 60];
  }
  MP.fit = function (fly, o) {
    if (!svg) return;
    var W = svg.clientWidth, H = svg.clientHeight, b = bounds(!!o || !A.prog().islands.length || svg.clientWidth >= 900), g = $('#gauge'), top = (g ? g.offsetHeight + g.offsetTop : 60) + 10, bot = (W < 700 ? 20 : 30) + (document.body.classList.contains('cp-on') && W < 900 ? 90 : 0);
    var s = Math.min(W / (b[2] - b[0]), (H - top - bot) / (b[3] - b[1]));
    S.fit = s; S.cam.s = s;
    S.cam.tx = (W - (b[2] - b[0]) * s) / 2 - b[0] * s;
    S.cam.ty = top + ((H - top - bot) - (b[3] - b[1]) * s) / 2 - b[1] * s;
    // (v2) plus de cadrage serré imposé : on cadre l'île natale et les îles abordées, ou tout le monde au départ
    if (false) {
      var mid = K.project(0, L.byId.home.cy - 330, 30); S.cam.s = s * 1.75;
      S.cam.tx = W / 2 - mid[0] * S.cam.s; S.cam.ty = top + (H - top - bot) * 0.5 - mid[1] * S.cam.s;
    }
    applyCam(fly);
  };
  function clampS(s) { return Math.max(S.fit * 0.8, Math.min(S.fit * 7, s)); }
  function zoomAt(k, cx, cy, fly) {
    var s = clampS(S.cam.s * k), r = s / S.cam.s;
    S.cam.tx = cx - (cx - S.cam.tx) * r; S.cam.ty = cy - (cy - S.cam.ty) * r; S.cam.s = s; applyCam(fly);
  }
  MP.flyTo = function (p, zoom, fly) {
    var W = svg.clientWidth, H = svg.clientHeight, desk = W >= 900 && A.sheetOpen();
    S.cam.s = clampS(S.fit * (zoom || 2.4));
    S.cam.tx = (desk ? (W - 440) / 2 : W / 2) - p[0] * S.cam.s;
    S.cam.ty = (W < 900 && A.sheetOpen() ? H * 0.28 : H * 0.55) - p[1] * S.cam.s;
    applyCam(fly !== false);
  };
  MP.flyToNode = function (id, zoom) { var p = L.np[id]; if (p) MP.flyTo(p.p, (zoom || 2.6) * (svg && svg.clientWidth >= 900 ? 0.7 : 1)); };
  MP.flyToIsland = function (d) { var i = L && L.byId[d]; if (!i) return; var p = K.project(i.cx, i.cy - i.ry * 0.1, K.tierZ(2)); MP.flyTo(p, 1.25); };
  MP.flyToVillage = function () { var p = vpos(0, 10); MP.flyTo([p[0], p[1] - 20], 3); };
  MP.toScreen = function (p) { return [p[0] * S.cam.s + S.cam.tx, p[1] * S.cam.s + S.cam.ty]; };
  MP.select = function (id) { MP.unselect(); var el = $('.mk-cell-marker[data-id="' + id + '"]', cam); if (el) el.classList.add('sel'); S.sel = id; };
  MP.unselect = function () { $$('.mk-cell.sel', cam).forEach(function (e) { e.classList.remove('sel'); }); S.sel = null; };
  MP.burst = function (p, color) {
    var fx = $('#fx', cam); if (!fx || A.RM.matches) return;
    fx.insertAdjacentHTML('beforeend', '<g transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ')"><g class="mk-ms"><circle class="mk-burst" r="22" fill="none" stroke="' + color + '" stroke-width="3"/><circle class="mk-burst" style="animation-delay:.25s" r="22" fill="none" stroke="' + color + '" stroke-width="1.6"/></g></g>');
    var g = fx.lastChild; setTimeout(function () { if (g && g.parentNode) g.parentNode.removeChild(g); }, 1800);
  };
  MP.cue = function (id, o) {
    o = o || {}; MP.clearCue();
    var p = L && L.np[id], fx = $('#fx', cam); if (!p || !fx) return;
    if (o.fly) MP.flyToNode(id, 2.1);
    fx.insertAdjacentHTML('beforeend', '<g class="cue" data-cue="' + id + '" transform="translate(' + f(p.p[0]) + ' ' + f(p.p[1] - 20) + ')"><g class="mk-ms"><circle r="26" fill="none" stroke="#5b46c9" stroke-width="3.5"/><circle class="cue-p" r="26" fill="none" stroke="#5b46c9" stroke-width="2"/></g></g>');
  };
  MP.cueIslands = function () { MP.clearCue(); $$('.isl-lab.anon', cam).forEach(function (g) { g.classList.add('cued'); }); };
  MP.clearCue = function () { $$('.cue', cam).forEach(function (g) { g.parentNode.removeChild(g); }); $$('.isl-lab.cued', cam).forEach(function (g) { g.classList.remove('cued'); }); };
  MP.villagePos = function (eid) { var q = MP.villagePlaced().filter(function (x) { return x.e.id === eid; })[0]; return q ? q.p : vpos(0, 10); };

  /* ───────────────────────── lisibilité des étiquettes ─────────────────────────
   * Niveaux de détail : zoom large → noms d'îles, niveaux et masses ; zoom moyen → + noms des territoires connus ;
   * zoom rapproché → + tailles des « ? ». Puis évitement : par priorité décroissante, une étiquette qui recouvre
   * une étiquette déjà placée ou l'épingle d'un autre territoire est masquée (le halo clair reste pour les autres). */
  MP.lod = function () { var s = S.cam.s; return s < 0.35 ? 0 : s < 0.8 ? 1 : 2; };
  var dcT = 0;
  MP.scheduleDeclutter = function (ms) { clearTimeout(dcT); dcT = setTimeout(MP.declutter, ms || 0); };
  function rectOf(el) { var r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }
  function hit(a, b, pad) { return a.l < b.r - pad && b.l < a.r - pad && a.t < b.b - pad && b.t < a.b - pad; }
  function labelCands() {
    var lv = MP.lod(), out = [], pins = [];
    $$('.isl-lab', cam).forEach(function (g) { $$('text', g).forEach(function (t, i) { out.push({ el: t, pr: i ? 95 : 100, ok: true, fixed: true }); }); });
    $$('.fogl', cam).forEach(function (g) { out.push({ el: g, pr: g.classList.contains('fogl-g') ? 90 : 85, ok: true, fixed: true }); });
    $$('.mk-cell-marker', cam).forEach(function (cell) {
      var z = cell.getAttribute('data-zone'), act = z === 'known' ? '.mk-c-known' : z === 'conscious' ? '.mk-c-q' : null;
      ['.mk-c-known', '.mk-c-q'].forEach(function (sel) { if (sel !== act) $$('text.mk-label', $(sel, cell) || cell).forEach(function (t) { if (t.closest(sel)) out.push({ el: t, pr: 0, ok: false }); }); });
      if (!act) return;
      var part = $(act, cell); if (!part) return;
      var pin = $('circle[r="13"]', part); if (pin) pins.push({ el: pin, cell: cell });
      $$('text.mk-label', part).forEach(function (t) { out.push({ el: t, cell: cell, pr: z === 'known' ? 50 + Number(A.world.nodes[cell.getAttribute('data-id')].tier) : 20, ok: z === 'known' ? lv >= 1 : lv >= 2 }); });
    });
    return { c: out, pins: pins };
  }
  MP.declutter = function () {
    if (!cam || !S.built || A.current !== 'map') return;
    svg.setAttribute('data-lod', MP.lod());
    var X = labelCands(), placed = [], W = svg.clientWidth, H = svg.clientHeight, box = svg.getBoundingClientRect();
    var pins = X.pins.map(function (p) { return { r: rectOf(p.el), cell: p.cell }; });
    X.c.sort(function (a, b) { return b.pr - a.pr; }).forEach(function (c) {
      if (!c.ok) { c.el.classList.add('lbl-off'); return; }
      c.el.classList.remove('lbl-off');
      var r = rectOf(c.el);
      if (r.r < box.left || r.l > box.left + W || r.b < box.top || r.t > box.top + H || r.r - r.l < 1) return;   // hors écran : sans gêne
      var clash = placed.some(function (q) { return hit(r, q, 1); }) || (!c.fixed && pins.some(function (p) { return p.cell !== c.cell && hit(r, p.r, 2); }));
      if (clash && c.pr < 95) { c.el.classList.add('lbl-off'); return; }
      placed.push(r);
    });
  };
  // Mesure (tests) : boîtes de texte visibles à l'écran qui se recouvrent
  MP.labelReport = function () {
    var box = svg.getBoundingClientRect(), vis = [];
    $$('#cam .mk-label, #cam .mk-label-island, #cam .mk-label-fog', document).forEach(function (t) {
      if (t.closest('.lbl-off') || t.classList.contains('lbl-off')) return;
      for (var e = t; e && e !== cam; e = e.parentNode) { var cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) < 0.05) return; }
      var r = rectOf(t.closest('.fogl') || t);
      if (r.r - r.l < 1 || r.r < box.left || r.l > box.right || r.b < box.top || r.t > box.bottom) return;
      if (vis.some(function (v) { return v.el === (t.closest('.fogl') || t); })) return;
      vis.push({ el: t.closest('.fogl') || t, r: r, txt: t.textContent });
    });
    var over = [];
    for (var i = 0; i < vis.length; i++) for (var j = i + 1; j < vis.length; j++) if (hit(vis[i].r, vis[j].r, 1)) over.push(vis[i].txt + ' / ' + vis[j].txt);
    return { lod: MP.lod(), visible: vis.length, overlaps: over };
  };
  MP.zoomTo = function (k) { var W = svg.clientWidth, H = svg.clientHeight; zoomAt(S.fit * k / S.cam.s, W / 2, H / 2, false); };

  /* ───────────────────────── gestes ───────────────────────── */
  function bindGestures() {
    var ptrs = {}, gest = null;
    function pt(e) { var r = svg.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    svg.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      try { svg.setPointerCapture(e.pointerId); } catch (er) { /* rien */ }
      ptrs[e.pointerId] = pt(e);
      var ids = Object.keys(ptrs);
      if (ids.length === 1) gest = { type: 'pan', x: ptrs[ids[0]].x, y: ptrs[ids[0]].y, tx: S.cam.tx, ty: S.cam.ty, moved: false, target: e.target };
      else if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; gest = { type: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: S.cam.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, tx: S.cam.tx, ty: S.cam.ty, moved: true }; }
      applyCam(false);
    });
    svg.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId] || !gest) return;
      ptrs[e.pointerId] = pt(e);
      var ids = Object.keys(ptrs);
      if (gest.type === 'pan') {
        var p = ptrs[ids[0]], dx = p.x - gest.x, dy = p.y - gest.y;
        if (Math.abs(dx) + Math.abs(dy) > 6) { gest.moved = true; svg.classList.add('dragging'); }
        if (gest.moved) { S.cam.tx = gest.tx + dx; S.cam.ty = gest.ty + dy; schedule(); }
      } else if (ids.length >= 2) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        var s = clampS(gest.s * d / gest.d), wx = (gest.mx - gest.tx) / gest.s, wy = (gest.my - gest.ty) / gest.s;
        S.cam.s = s; S.cam.tx = mx - wx * s; S.cam.ty = my - wy * s; schedule();
      }
    });
    var raf = 0;
    function schedule() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; applyCam(false); }); }
    function endPtr(e) {
      if (!ptrs[e.pointerId]) return;
      var wasTap = gest && gest.type === 'pan' && !gest.moved && Object.keys(ptrs).length === 1;
      var p = ptrs[e.pointerId]; delete ptrs[e.pointerId]; svg.classList.remove('dragging');
      var ids = Object.keys(ptrs);
      if (ids.length === 1) gest = { type: 'pan', x: ptrs[ids[0]].x, y: ptrs[ids[0]].y, tx: S.cam.tx, ty: S.cam.ty, moved: true };
      else if (!ids.length) { if (wasTap && e.type === 'pointerup') tapAt(p, gest.target); gest = null; }
    }
    svg.addEventListener('pointerup', endPtr); svg.addEventListener('pointercancel', endPtr);
    svg.addEventListener('wheel', function (e) { e.preventDefault(); var p = pt(e); zoomAt(Math.exp(-e.deltaY * 0.0016), p.x, p.y, false); }, { passive: false });
    svg.addEventListener('keydown', function (e) {
      var cell = e.target.closest && e.target.closest('.mk-cell');
      if (cell && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); A.sheets.node(cell.getAttribute('data-id')); return; }
      var st = 70, m = { ArrowLeft: [st, 0], ArrowRight: [-st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] }[e.key];
      if (m) { S.cam.tx += m[0]; S.cam.ty += m[1]; applyCam(true); e.preventDefault(); }
      if (e.key === '+' || e.key === '=') { zoomAt(1.3, svg.clientWidth / 2, svg.clientHeight / 2, true); e.preventDefault(); }
      if (e.key === '-' || e.key === '_') { zoomAt(1 / 1.3, svg.clientWidth / 2, svg.clientHeight / 2, true); e.preventDefault(); }
      if (e.key === '0') { MP.fit(true, true); e.preventDefault(); }
    });
  }
  function tapAt(p, target) {
    if (A.anim && A.anim.busy) return;
    var best = null, bd = 30, v = A.view();
    Object.keys(L.np).forEach(function (id) {
      if (!shown(id, v) || (MP.lod() === 0 && MP.isFar(id))) return;
      var n = L.np[id], q = MP.toScreen([n.p[0], n.p[1] - 22 * S.ms]), d = Math.hypot(q[0] - p.x, q[1] - p.y);
      if (d < bd) { bd = d; best = { t: 'node', id: id }; }
    });
    MP.roomSpots().forEach(function (r) { var q = MP.toScreen([r.p[0], r.p[1] - 20]), d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < bd) { bd = d; best = { t: 'room', r: r }; } });
    MP.villagePlaced().forEach(function (x) { var q = MP.toScreen([x.p[0], x.p[1] - 14]), d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < bd) { bd = d; best = { t: 'vil', e: x.e }; } });
    var br = target && target.closest && target.closest('.bridge');
    A.Snd.tick();
    if (best && best.t === 'node') return A.sheets.node(best.id);
    if (best && best.t === 'room') return A.openRoom(best.r.d, best.r.tier);
    if (best && best.t === 'vil') return A.sheets.element(best.e);
    if (br) return A.sheets.bridge(br.getAttribute('data-bridge'));
    if (target && target.closest && (target.closest('#mapav') || target.closest('[data-v="home"]'))) return A.show('village');
    var isl = target && target.closest && target.closest('.isl-lab');
    if (isl && isl.getAttribute('data-isl') !== 'home') { var di = isl.getAttribute('data-isl'); return onIsl(di) ? A.sheets.level(di) : A.sheets.island(di); }
    var ig = target && target.closest && target.closest('.isl.anon');
    if (ig) return A.sheets.island(ig.getAttribute('data-isl'));
    if (target && target.closest && (target.closest('.mk-bank') || target.closest('.mk-cell[data-zone=unknown]') || target.closest('.mk-foglabel') || target.closest('.mk-ghost'))) {
      var fl = target.closest('.fogl'), fd = fl && fl.getAttribute('data-d');
      if (fd && !onIsl(fd)) return A.sheets.island(fd);
      return A.sheets.fog(fd);
    }
    A.closeSheet();
  }

  /* ───────────────────────── jauges ───────────────────────── */
  function zsw(z) {
    return '<svg class="sw" viewBox="0 0 12 12" aria-hidden="true">' + (z === 'known' ? '<circle cx="6" cy="6" r="5" fill="var(--z-known)"/>' : z === 'brume' ? '<circle cx="6" cy="6" r="4.6" fill="none" stroke="var(--z-brume-ink)" stroke-width="1.4" stroke-dasharray="2 1.6"/>' : '<rect x="1" y="1" width="10" height="10" rx="3" fill="var(--z-fog)" stroke="var(--z-fog-ink)"/>') + '</svg>';
  }
  A.zsw = zsw;
  MP.gaugeBar = function (g) {
    var D = g.display;
    return '<div class="gauge-bar" aria-hidden="true"><i class="g-known" style="flex-grow:' + Math.max(D.known, 0.0001) + '"></i><i class="g-brume" style="flex-grow:' + D.conscious + '"></i><i class="g-fog" style="flex-grow:' + D.unconscious + '"></i></div>';
  };
  MP.gaugeKey = function (g) {
    var D = g.display;
    return '<div class="gauge-k"><span>' + zsw('known') + 'connu ' + A.num(D.known) + '</span><span>' + zsw('brume') + 'brume ' + A.num(D.conscious) + '</span><span>' + zsw('fog') + 'brouillard ' + A.num(D.unconscious) + '</span></div>';
  };
  MP.gauge = function (delta) {
    var el = $('#gauge'); if (!el) return;
    var v = A.view(), g = v.gauges.global;
    var D = g.display;
    ['total', 'known', 'conscious', 'unconscious'].forEach(function (k) { el.setAttribute('data-' + k, D[k]); });
    el.innerHTML = '<button class="gauge-in" id="gauge-btn" aria-label="Mesure de ton ignorance : ' + A.num(g.known) + ' territoires connus, environ ' + A.num(D.unconscious) + ' niches sous le brouillard. Toucher pour le détail.">' +
      '<span class="gauge-l"><b>' + A.num(g.known) + '</b> connu' + (g.known > 1 ? 's' : '') + ' <span class="gauge-sep" aria-hidden="true">·</span> <span class="gauge-u">≈ <b>' + A.num(D.unconscious) + '</b> niches sous le brouillard</span></span>' +
      MP.gaugeBar(g) + '</button><div class="gauge-d' + (delta ? ' on' : '') + '" aria-live="polite">' + (delta || '') + '</div>';
    $('#gauge-btn').onclick = function () { A.sheets.gauges(); };
    if (delta) { clearTimeout(MP._gd); MP._gd = setTimeout(function () { var d = $('.gauge-d', el); if (d) d.classList.remove('on'); }, 7000); }
  };

  /* ───────────────────────── recherche ───────────────────────── */
  MP.search = function (q) {
    var s = A.slug(q); if (s.length < 2) return [];
    var toks = s.split('-').filter(Boolean), v = A.view(), out = [];
    A.world.order.forEach(function (id) {
      var n = A.world.nodes[id], name = A.slug(n.name), sc = 0;
      var hay = [A.slug((n.tags || []).join(' ')), A.slug((n.skills || []).join(' ')), A.slug(n.desc || ''), A.slug(n.branch), A.slug(n.hint || '')];
      toks.forEach(function (t) {
        var stem = t.length > 5 ? t.slice(0, t.length - 1) : t;
        if (name.indexOf(t) === 0) sc += 10; else if (name.indexOf(stem) >= 0) sc += 6;
        else if (hay[0].indexOf(stem) >= 0) sc += 4; else if (hay[1].indexOf(stem) >= 0) sc += 3; else if (hay[2].indexOf(stem) >= 0 || hay[4].indexOf(stem) >= 0) sc += 2; else if (hay[3].indexOf(stem) >= 0) sc += 1;
      });
      if (sc > 0) out.push({ id: id, sc: sc + (v.zones[id] === 'known' ? 1 : v.zones[id] === 'conscious' ? 0.5 : 0), zone: v.zones[id] });
    });
    // sous le brouillard, une seule réponse par île : on mesure, on ne dévoile pas
    out.sort(function (a, b) { return b.sc - a.sc; });
    var fogBy = {}, res = [];
    out.forEach(function (r) {
      var d = A.world.nodes[r.id].domain;
      if (!onIsl(d) && r.zone !== 'known') r.zone = 'unconscious';
      if (r.zone !== 'unconscious') { res.push(r); return; }
      if (fogBy[d]) { fogBy[d].count++; return; }
      fogBy[d] = r; r.count = 1; res.push(r);
    });
    return res.slice(0, 8);
  };
  MP.openSearch = function () {
    var box = $('#search'); if (!box) return;
    box.hidden = false; box.classList.add('on');
    var inp = $('#search-in'); inp.value = ''; renderResults([]);
    setTimeout(function () { inp.focus(); }, 30);
  };
  MP.closeSearch = function () { var box = $('#search'); if (box) { box.classList.remove('on'); box.hidden = true; } };
  function renderResults(res, q) {
    var ul = $('#search-res');
    if (!q || A.slug(q).length < 2) { ul.innerHTML = '<p class="search-hint">Un mot suffit : « alimentation », « synthé », « bouture ».</p>'; return; }
    if (!res.length) { ul.innerHTML = '<p class="search-hint">Rien ne répond à « ' + esc(q) + ' » pour l’instant. Le brouillard garde d’autres mots.</p>'; return; }
    ul.innerHTML = res.map(function (r) {
      var n = A.world.nodes[r.id], anon = !onIsl(n.domain), label = r.zone === 'known' ? esc(n.name) : r.zone === 'conscious' ? '? · ' + esc(n.hint || 'un territoire dans la brume') : (r.count > 1 ? r.count + ' territoires répondent' : 'Quelque chose répond') + ' sous le brouillard';
      return '<li><button class="sres" data-id="' + r.id + '">' + zsw(r.zone === 'known' ? 'known' : r.zone === 'conscious' ? 'brume' : 'fog') + '<span><b>' + label + '</b><small>' + (anon ? 'une île encore sans nom' : esc(A.island(n.domain)) + ' · palier ' + n.tier) + '</small></span></button></li>';
    }).join('');
    $$('.sres', ul).forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-id'); MP.closeSearch(); MP.goto(id); }; });
  }
  MP.goto = function (id) {
    var z = A.view().zones[id];
    if (A.current !== 'map') A.show('map');
    if (!onIsl(A.world.nodes[id].domain) && z !== 'known') { A.sheets.island(A.world.nodes[id].domain); return; }
    if (z === 'unconscious') { A.sheets.fog(A.world.nodes[id].domain, id); MP.flyToNode(id, 2.2); return; }
    A.sheets.node(id);
  };


  /* Village rapproché et monde d'un voisin (rendus hors carte, mêmes pièces) */
  MP.vpos = function (x, y) { if (!L) MP.layout(); return vpos(x, y); };
  MP.homeGeo = function () { if (!L) MP.layout(); return L.geo.home; };
  MP.homeBox = function () {
    if (!L) MP.layout();
    var xs = [], ys = []; L.geo.home.rings[0].forEach(function (q) { var p = K.project(q[0], q[1], 0); xs.push(p[0]); ys.push(p[1]); });
    var x0 = Math.min.apply(null, xs) - 16, y0 = Math.min.apply(null, ys) - 70, x1 = Math.max.apply(null, xs) + 16, y1 = Math.max.apply(null, ys) + 24;
    return [f(x0), f(y0), f(x1 - x0), f(y1 - y0)];
  };
  MP.miniWorld = function (view, state, animal) {
    if (!L) MP.layout();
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
    var placed = MP.villagePlaced(view, state), ap = vpos(30, 44);
    placed.forEach(function (q) { marks.push({ y: q.p[1], s: '<g transform="translate(' + f(q.p[0]) + ' ' + f(q.p[1]) + ') scale(1.3)">' + MP.elementSvg(q.e) + '</g>' }); });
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

  /* ───────────────────────── écran ───────────────────────── */
  A.screens.map = {
    render: function () {
      var sc = $('#sc-map');
      if (!sc.firstChild) {
        sc.innerHTML = '<div class="map-wrap"><div id="map" role="application" aria-roledescription="carte" aria-label="Carte de ton monde. Glisser pour se déplacer, pincer ou molette pour zoomer, flèches et touches plus et moins au clavier, Tab pour parcourir les territoires visibles."><div id="camw"><svg id="world" xmlns="http://www.w3.org/2000/svg"><g id="cam"></g></svg></div></div></div>' +
          '<div class="map-over"><div class="gauge" id="gauge"></div>' +
          '<div class="search" id="search" hidden><div class="search-row">' + A.ICO.search + '<label class="sr" for="search-in">Chercher un territoire</label><input id="search-in" type="search" autocomplete="off" placeholder="Chercher : synthé, bouture, alimentation…"><button class="ibtn" id="search-x" aria-label="Fermer la recherche">' + A.ICO.close + '</button></div><ul class="search-res" id="search-res"></ul></div>' +
          '<div class="zoom"><button class="ibtn zbtn" id="zin" aria-label="Zoomer">' + A.ICO.plus + '</button><button class="ibtn zbtn" id="zout" aria-label="Dézoomer">' + A.ICO.minus + '</button><button class="ibtn" id="zfit" aria-label="Voir tout le monde">' + A.ICO.fit + '</button></div></div>';
        svg = $('#map'); cam = $('#cam'); camw = $('#camw'); world = $('#world'); svg.setAttribute('tabindex', '0');
        bindGestures();
        $('#zin').onclick = function () { zoomAt(1.35, svg.clientWidth / 2, svg.clientHeight / 2, true); };
        $('#zout').onclick = function () { zoomAt(1 / 1.35, svg.clientWidth / 2, svg.clientHeight / 2, true); };
        $('#zfit').onclick = function () { MP.fit(true, true); };
        var inp = $('#search-in');
        inp.addEventListener('input', function () { renderResults(MP.search(inp.value), inp.value); });
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var r = MP.search(inp.value); if (r.length) { MP.closeSearch(); MP.goto(r[0].id); } } if (e.key === 'Escape') { e.stopPropagation(); MP.closeSearch(); } });
        $('#search-x').onclick = MP.closeSearch;
        MP.layout(); MP.build(); MP.gauge();
        requestAnimationFrame(function () { MP.fit(false); });
      } else if (!S.fitted) { requestAnimationFrame(function () { MP.fit(false); }); }
      S.fitted = true;
    }
  };
  var rT = null;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { if (svg && A.current === 'map') MP.fit(false); else S.fitted = false; }, 150); });
  MP.state = S;
})();
