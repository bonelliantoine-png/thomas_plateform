/* Monde des possibles · proto jouable · map.js
 * Carte jouable (voir CARTE-JOUABLE.md) : façade A.map, écran, caméra qui suit l'avatar, gestes (toucher pour marcher,
 * appuyer-glisser pour le joystick, pincer ou molette pour le zoom), clavier (flèches, ZQSD, Entrée, + et -),
 * deux niveaux (archipel et vue d'île) et leurs transitions, lieu proche (halo, nom, « Entrer »), liste des lieux,
 * brouillard de marche mémorisé, recherche, jauge d'ignorance. Les règles restent dans le moteur : tout geste de jeu
 * passe par A.commit. Disposition et rendu : world-map.js (archipel) et island-map.js (île). */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, f = A.f, $ = A.$, $$ = A.$$, esc = A.esc, WK = A.walk, WM = A.worldMap, IM = A.islandMap;
  var MP = A.map = {};
  var S = { lv: 'world', d: null, cam: { s: 0.5, tx: 0, ty: 0 }, box: [0, 0, 1, 1], built: false, over: false, peek: null, zoom: 1, seen: {}, near: null, cue: null, sel: null, zones: {}, sig: '', lastCell: null, held: {}, running: false };
  var E = {};             // éléments du DOM
  var G = null, WKR = null, L = null, FOG = null;
  var VIS = 250, NEAR = { isl: 78, world: 46 };
  function quick() { return A.fast || A.RM.matches; }
  function onIsl(d) { return A.prog().islands.indexOf(d) >= 0; }
  MP.onIsland = onIsl;
  MP.tease = function (d) { return WM.tease(d); };
  MP.level = function () { return S.lv; };
  MP.island = function () { return S.lv === 'isl' ? S.d : null; };
  MP.state = S;

  /* ───── village, salles, monde d'un voisin : délégués à l'archipel (API gardée) ───── */
  MP.layout = function () { return WM.layout(); };
  MP.vpos = WM.vpos; MP.homeGeo = WM.homeGeo; MP.homeBox = WM.homeBox; MP.villageSlots = WM.villageSlots; MP.villagePlaced = WM.villagePlaced;
  MP.elementSvg = WM.elementSvg; MP.miniWorld = WM.miniWorld; MP.villagePos = WM.villagePos;

  /* ───── projection et caméra ───── */
  function proj(v) { return K.project(v.x, v.y, v.z); }
  MP.toScreen = function (p) { return [p[0] * S.cam.s + S.cam.tx, p[1] * S.cam.s + S.cam.ty]; };
  function W() { return E.map ? E.map.clientWidth : 375; }
  function H() { return E.map ? E.map.clientHeight : 700; }
  function baseS() { return S.lv === 'isl' ? Math.max(0.5, Math.min(1.1, W() / 640)) : Math.max(0.45, Math.min(0.78, W() / 840)); }
  function topInset() { var g = $('#gauge'), w = $('#where'); var t = g ? g.offsetTop + g.offsetHeight : 56; if (w && !w.hidden) t = Math.max(t, w.offsetTop + w.offsetHeight); return t + 8; }
  function camTarget() {
    var w = W(), h = H(), sheet = A.sheetOpen && A.sheetOpen(), desk = w >= 900;
    if (S.over) return S.overCam;
    var s = baseS() * S.zoom, p = S.peek ? S.peek.p : walkerScreenPos();
    var cp = !desk && document.body.classList.contains('cp-on') ? 150 : 0;
    var cx = desk && sheet ? (w - 440) / 2 : w / 2, cy = !desk && sheet ? h * 0.2 : topInset() + (h - topInset() - cp) * 0.52;
    return { s: s, tx: cx - p[0] * s, ty: cy - p[1] * s };
  }
  function walkerScreenPos() { if (!WKR) return [0, 0]; var q = WKR.pos(); return K.project(q.x, q.y, q.z); }
  var lastApplied = '';
  function applyCam() {
    var bx = S.box, c = S.cam;
    var tr = 'translate(' + f(c.tx + bx[0] * c.s) + 'px,' + f(c.ty + bx[1] * c.s) + 'px) scale(' + c.s.toFixed(4) + ')';
    if (tr !== lastApplied) { E.camw.style.transform = tr; lastApplied = tr; }
    var ls = Math.max(1, Math.min(1.9, 0.72 / c.s)), is = 1 / c.s;
    if (Math.abs(ls - (S.ls || 0)) > 0.02) { S.ls = ls; E.camw.style.setProperty('--ls', ls.toFixed(3)); }
    if (Math.abs(is - (S.is || 0)) / is > 0.01) { S.is = is; E.camw.style.setProperty('--is', is.toFixed(4)); }
    if (Math.abs(c.s - (S.rasterS || 0)) / c.s > 0.15) { clearTimeout(S.rT); S.rT = setTimeout(function () { S.rasterS = S.cam.s; E.camw.style.willChange = 'auto'; requestAnimationFrame(function () { E.camw.style.willChange = 'transform'; }); }, 260); }
    var zf = c.s < baseS() * 0.62 ? 'far' : 'near'; if (zf !== S.zf) { S.zf = zf; E.map.setAttribute('data-zoom', zf); }
    var m3 = Math.max(1, Math.min(1.35, 0.6 / c.s)); if (Math.abs(m3 - (S.m3 || 0)) > 0.02) { S.m3 = m3; E.camw.style.setProperty('--ms3', m3.toFixed(3)); }
  }
  function snapCam() { var t = camTarget(); S.cam = { s: t.s, tx: t.tx, ty: t.ty }; applyCam(); }
  // la caméra rejoint sa cible en douceur ; renvoie vrai tant qu'elle bouge
  function stepCam(dt) {
    var t = camTarget(), c = S.cam;
    if (quick()) { S.cam = { s: t.s, tx: t.tx, ty: t.ty }; applyCam(); return false; }
    var k = 1 - Math.exp(-dt * (S.over ? 5 : 7)), ds = t.s - c.s, dx = t.tx - c.tx, dy = t.ty - c.ty;
    if (Math.abs(ds) < 0.0008 && Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) { if (ds || dx || dy) { S.cam = { s: t.s, tx: t.tx, ty: t.ty }; applyCam(); } return false; }
    S.cam = { s: c.s + ds * k, tx: c.tx + dx * k, ty: c.ty + dy * k }; applyCam(); return true;
  }

  /* ───── boucle : marche, caméra, brouillard, lieu proche ───── */
  var lastT = 0;
  function kick() { if (S.running) return; S.running = true; lastT = 0; requestAnimationFrame(frame); }
  function frame(t) {
    if (!E.map || !S.built) { S.running = false; return; }
    var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016; lastT = t;
    var moved = false;
    if (WKR && WKR.moving) {
      var before = WKR.pos();
      moved = WKR.tick(dt, onVertex);
      if (moved) { var now = WKR.pos(), dx = K.project(now.x, now.y, now.z)[0] - K.project(before.x, before.y, before.z)[0]; if (Math.abs(dx) > 0.3) setFacing(dx < 0); afterMove(); }
      if (!WKR.moving) onStop();
    }
    if (S.peek && S.peek.until && t > S.peek.until) S.peek = null;
    var npcMoving = tickNpc(dt);
    var camMoving = stepCam(dt);
    if (S.camWas && !camMoving) MP.scheduleDeclutter(40);
    S.camWas = camMoving;
    E.walker.classList.toggle('walking', !!(WKR && WKR.moving && moved));
    if ((WKR && WKR.moving) || camMoving || joy.on || npcMoving) requestAnimationFrame(frame); else S.running = false;
  }
  function setFacing(left) { if (S.left !== left) { S.left = left; E.walker.classList.toggle('left', left); } }
  function placeWalker() {
    if (!WKR) return;
    var p = walkerScreenPos();
    E.walker.style.transform = 'translate(' + f(p[0] - S.box[0]) + 'px,' + f(p[1] - S.box[1]) + 'px)';
  }
  function afterMove() {
    placeWalker();
    if (S.over) { S.over = false; }
    if (S.peek && !S.peek.keep) S.peek = null;
    if (S.lv === 'isl') revealAround();
    if (E.near && !E.near.hidden) hideNear();
  }
  function onVertex(id) {
    var v = G.v[id];
    if (S.lv === 'isl' && v && v.kind === 'gate') updateWhere();
    if (S.lv === 'isl' && v && (v.kind === 'place' || v.kind === 'room')) updateWhere();
  }
  function onStop() {
    E.walker.classList.remove('walking');
    updateWhere(); computeNear(); saveWalkSoon();
  }

  /* ───── brouillard de marche ───── */
  function seenOf(d) { return S.seen[d] || (S.seen[d] = WK.decode(((A.state.profile.walk || {}).seen || {})[d])); }
  function placeCell(pl) { return WK.key(pl.x, pl.y); }
  function revealed(id) {
    if (A.admin || S.lv !== 'isl') return true;
    var pl = L.places[id]; if (!pl) return false;
    return !!seenOf(S.d)[placeCell(pl)] || A.view().zones[id] === 'known';
  }
  MP.revealed = function (id) { return S.lv === 'isl' && L && L.places[id] ? revealed(id) : false; };
  function revealAround(force) {
    if (!WKR || A.admin) return;
    var q = WKR.pos(), ck = WK.key(q.x, q.y);
    if (ck === S.lastCell && !force) return;
    S.lastCell = ck;
    var seen = seenOf(S.d), fresh = WK.around(q.x, q.y, VIS).filter(function (k) { return !seen[k]; });
    if (!fresh.length) return;
    fresh.forEach(function (k) { seen[k] = 1; });
    if (FOG) FOG.clear(fresh);
    var got = {}; fresh.forEach(function (k) { got[k] = 1; });
    var surprise = false;
    Object.keys(L.places).forEach(function (id) {
      if (!got[placeCell(L.places[id])]) return;
      $$('[data-id="' + id + '"].unseen', E.cam).forEach(function (el) { el.classList.remove('unseen'); el.classList.add('appear'); });
      if (A.view().zones[id] !== 'unconscious') surprise = true;
    });
    if (surprise) A.Snd.tick();
    S.walkDirty = true;
    renderBeacons();
  }
  function clearKnown() {
    if (!FOG || S.lv !== 'isl') return;
    var v = A.view(), seen = seenOf(S.d), keys = [];
    Object.keys(L.places).forEach(function (id) { if (v.zones[id] !== 'known') return; var pl = L.places[id]; WK.around(pl.x, pl.y, 110).forEach(function (k) { if (!seen[k]) { seen[k] = 1; keys.push(k); } }); });
    if (keys.length) { FOG.clear(keys, 1.2); S.walkDirty = true; }
  }
  var saveT = 0;
  function saveWalkSoon() { clearTimeout(saveT); saveT = setTimeout(saveWalk, 500); }
  function saveWalk() {
    if (!A.state || !WKR || !S.built || !A.state.profile.onboarded) return;
    var walk = { at: { lv: S.lv, d: S.d, v: WKR.nearestV() }, seen: Object.assign({}, (A.state.profile.walk || {}).seen || {}) };
    Object.keys(S.seen).forEach(function (d) { walk.seen[d] = WK.encode(S.seen[d]); });
    var old = A.state.profile.walk;
    if (old && JSON.stringify(old) === JSON.stringify(walk)) return;
    S.walkDirty = false;
    A.commit({ type: 'profile', patch: { walk: walk } }, { silent: true, quiet: true });
  }
  MP.saveWalk = saveWalk;

  /* ───── un habitant qui passe (fictif) : quelques allées et venues entre des lieux déjà vus, puis il s'en va ───── */
  var NPC = null;
  function dropNpc() { clearTimeout(S.npcT); if (NPC) { if (NPC.el.parentNode) NPC.el.parentNode.removeChild(NPC.el); NPC = null; } }
  function npcSpots() {
    var w = WKR.pos();
    return Object.keys(L.places).filter(function (id) { var pl = L.places[id]; return revealed(id) && Math.hypot(pl.x - w.x, pl.y - w.y) < 900; }).map(function (id) { return L.places[id].vid; });
  }
  function spawnNpc() {
    if (S.lv !== 'isl' || quick() || NPC || A.current !== 'map' || !WKR) return;
    var spots = npcSpots(); if (spots.length < 3) { S.npcT = setTimeout(spawnNpc, 8000); return; }
    var d = S.d, pool = A.world.residents.filter(function (r) { return r.fictional && (r.levels || {})[d] >= 1 && K.ANIMALS[r.animal]; });
    if (!pool.length) return;
    var r = pool[Math.floor(Math.random() * pool.length)], start = spots[Math.floor(Math.random() * spots.length)];
    var el = document.createElement('div'); el.className = 'walker npc'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="wk-sc"><div class="wk-body" title="' + esc(r.name) + ', habitant fictif"><div class="wk-flip">' + K.avatar({ animal: r.animal, stages: r.levels, title: r.name + ', habitant fictif' }) + '</div></div></div>';
    E.camw.insertBefore(el, E.walker);
    NPC = { r: r, d: d, el: el, wk: WK.walker(G, { at: start, speed: 120, scr: proj }), trips: 0 };
    placeNpc(); npcNext();
  }
  function placeNpc() { var q = NPC.wk.pos(), p = K.project(q.x, q.y, q.z); NPC.el.style.transform = 'translate(' + f(p[0] - S.box[0]) + 'px,' + f(p[1] - S.box[1]) + 'px)'; }
  function npcNext() {
    if (!NPC) return;
    if (NPC.trips >= 3) { NPC.el.classList.add('gone'); var n = NPC; setTimeout(function () { if (NPC === n) dropNpc(); }, 700); S.npcT = setTimeout(spawnNpc, 45000); return; }
    var spots = npcSpots().filter(function (v) { return v !== NPC.wk.at(); });
    if (!spots.length) { dropNpc(); return; }
    NPC.wk.goTo(spots[Math.floor(Math.random() * spots.length)], function () { if (!NPC) return; NPC.trips++; NPC.el.classList.remove('walking'); S.npcT = setTimeout(npcNext, 2500 + Math.random() * 3500); });
    NPC.el.classList.add('walking'); kick();
  }
  function tickNpc(dt) {
    if (!NPC || !NPC.wk.moving) return false;
    var b = NPC.wk.pos(); NPC.wk.tick(dt); var a = NPC.wk.pos();
    var dx = K.project(a.x, a.y, a.z)[0] - K.project(b.x, b.y, b.z)[0]; if (Math.abs(dx) > 0.2) NPC.el.classList.toggle('left', dx < 0);
    placeNpc(); return NPC.wk.moving;
  }

  /* ───── construction d'un niveau ───── */
  function avatarHtml() { var v = A.view(); return K.avatar({ animal: A.state.profile.animal, stages: v.levels, slots: A.avatarSlots ? A.avatarSlots() : {}, title: 'Toi' }); }
  function sig() { return [S.lv, S.d, A.prog().islands.join(','), A.has('glimmers'), A.has('bridges'), A.has('rooms'), A.admin, roomSig()].join('|'); }
  function roomSig() { var v = A.view(); return S.lv === 'isl' && S.d ? (v.rooms[S.d] || []).map(function (r) { return r.open ? 1 : 0; }).join('') : A.domains().map(function (d) { return (v.rooms[d] || []).filter(function (r) { return r.open; }).length; }).join(''); }
  function build(at) {
    var keepV = at || (WKR ? WKR.nearestV() : null);
    dropNpc();
    if (S.lv === 'isl' && (!S.d || !onIsl(S.d))) { S.lv = 'world'; keepV = S.d ? 'dock:' + S.d : 'home'; }
    var v = A.view();
    if (S.lv === 'world') {
      L = null; FOG = null;
      G = WM.graph();
      var res = WM.render(G);
      E.cam.innerHTML = res.svg; S.box = res.box;
      E.fogc.hidden = true;
    } else {
      L = IM.layout(S.d); G = L.g;
      E.cam.innerHTML = IM.render(L); S.box = L.box;
      if (!A.admin) { E.fogc.hidden = false; FOG = IM.fog(L, E.fogc); var seen = seenOf(S.d); FOG.clear(Object.keys(seen)); } else { E.fogc.hidden = true; FOG = null; }
    }
    [E.world, E.over].forEach(function (s) { s.setAttribute('viewBox', S.box.map(f).join(' ')); s.setAttribute('width', f(S.box[2])); s.setAttribute('height', f(S.box[3])); });
    if (!keepV || !G.v[keepV]) keepV = S.lv === 'world' ? 'home' : 'dock';
    WKR = WK.walker(G, { at: keepV, speed: S.lv === 'isl' ? 290 : 330, scr: proj });
    E.wkav.innerHTML = avatarHtml(); S.avSig = JSON.stringify(v.levels) + A.state.profile.animal;
    S.zones = Object.assign({}, v.zones); S.sig = sig(); S.lastCell = null; S.built = true;
    if (S.lv === 'isl') { clearKnown(); revealAround(true); markPlaces(); S.npcT = setTimeout(spawnNpc, 7000); }
    placeWalker(); renderBeacons(); updateWhere(); hideNear();
    E.map.setAttribute('data-level', S.lv);
    MP.scheduleDeclutter(60);
  }
  function markPlaces() {
    if (S.lv !== 'isl') return;
    Object.keys(L.places).forEach(function (id) { var on = revealed(id); $$('[data-id="' + id + '"]', E.cam).forEach(function (el) { el.classList.toggle('unseen', !on); }); });
  }
  // Balises au-dessus du brouillard : repère du compagnon, lisière, lueurs ; halo du lieu proche
  function renderBeacons() {
    if (!E.ovg) return;
    var out = '';
    if (S.lv === 'isl' && L) {
      var v = A.view();
      Object.keys(L.places).forEach(function (id) {
        var z = v.zones[id], kind = null, n = A.world.nodes[id];
        if (S.cue === id) kind = 'cue';
        else if (revealed(id)) return;
        else if (z === 'conscious' && A.has('glimmers') && v.glimmers.indexOf(id) >= 0) kind = 'glimmer';
        else if (z === 'conscious' && ((n.parent && v.zones[n.parent] === 'known') || n.children.some(function (c) { return v.zones[c] === 'known'; }))) kind = 'edge';
        if (kind) out += IM.beaconSvg(L, id, kind);
      });
      if (S.near && S.near.kind === 'place') { var pl = L.places[S.near.ref]; if (pl) { var q = K.project(pl.x, pl.y, pl.z); out = '<ellipse class="halo" cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" rx="54" ry="20" fill="' + pl.s.color + '" fill-opacity=".28"/>' + out; } }
      if (S.sel && L.places[S.sel]) { var sp = L.places[S.sel], sq = K.project(sp.x, sp.y, sp.z); out = '<ellipse class="selring" cx="' + f(sq[0]) + '" cy="' + f(sq[1]) + '" rx="46" ry="16" fill="none" stroke="#5b46c9" stroke-width="3.5"/>' + out; }
    } else if (S.lv === 'world' && S.cueIsl) {
      var ip = WM.islandAt(S.cueIsl); if (ip) out += '<g class="beacon b-cue" transform="translate(' + f(ip[0]) + ' ' + f(ip[1] - 150) + ')"><g class="ls"><circle r="22" fill="none" stroke="#5b46c9" stroke-width="3.5"/><circle class="cue-p" r="22" fill="none" stroke="#5b46c9" stroke-width="2"/><circle r="8" fill="#5b46c9"/></g></g>';
    }
    if (S.lv === 'isl' && L) out = (FOG ? ghostSvg() : '') + (S.qn && S.qn.d === S.d ? S.qn.s : (S.qn = { d: S.d, s: IM.qnamesSvg(L) }).s) + out;
    E.ovg.innerHTML = out;
  }
  // Relief deviné au-dessus du brouillard de marche : on sent la taille de l'île sans la voir
  function ghostSvg() {
    if (S.ghost && S.ghost.d === S.d) return S.ghost.s;
    var g = L.geo, s = '<g class="ghost">';
    for (var k = 0; k < 5; k++) s += '<path d="M' + g.rings[k].filter(function (_, i) { return i % 2 === 0; }).map(function (q) { var p = K.project(q[0], q[1], IM.Z(k + 1)); return f(p[0]) + ' ' + f(p[1]); }).join('L') + 'Z" fill="none" stroke="#a598d2" stroke-width="3" stroke-dasharray="3 16" stroke-linecap="round" stroke-opacity="' + f(0.4 - k * 0.05) + '"/>';
    s += '</g>'; S.ghost = { d: S.d, s: s }; return s;
  }

  /* ───── lieu proche : halo, nom, bouton ───── */
  function nearInfo(v) {
    if (!v) return null;
    var d = S.d, z, n;
    switch (v.kind) {
      case 'place':
        n = A.world.nodes[v.ref]; z = A.view().zones[v.ref];
        if (!revealed(v.ref)) return null;
        var sec = L.places[v.ref].s;
        return { kind: 'place', ref: v.ref, vid: v.id, color: sec.color, pict: sec.b, t: z === 'known' ? n.name : z === 'conscious' ? '? · ' + n.hint : 'Lieu fermé · sous le brouillard', sub: 'Quartier ' + sec.short + ' · palier ' + n.tier, go: z === 'unconscious' ? 'Regarder' : 'Entrer' };
      case 'room':
        if (!A.has('rooms')) return null;
        var rm = (A.view().rooms[d] || []).filter(function (r) { return r.tier === v.ref; })[0];
        return { kind: 'room', ref: v.ref, vid: v.id, t: rm && rm.open ? rm.name : 'Salle fermée', sub: 'Salle · palier ' + v.ref, go: rm && rm.open ? 'Entrer' : 'Regarder' };
      case 'gate':
        var s = IM.sector(d, v.ref), all = A.world.domains[d].branches[v.ref], seen = all.filter(function (id) { return revealed(id); }).length;
        return { kind: 'gate', ref: v.ref, vid: v.id, color: s.color, pict: s.b, t: 'Quartier ' + s.short, sub: A.plural(all.length, 'lieu', 'lieux') + ' · ' + seen + ' vu' + (seen > 1 ? 's' : ''), go: 'Lire le panneau' };
      case 'dock':
        if (S.lv === 'isl') return { kind: 'dock', vid: v.id, t: 'Le ponton', sub: 'Retour vers l’archipel', go: 'Reprendre la route' };
        return { kind: 'wdock', ref: v.ref, vid: v.id, t: onIsl(v.ref) ? A.island(v.ref) : 'Une île sans nom', sub: onIsl(v.ref) ? 'niveau ' + (A.view().levels[v.ref] || 0) : 'sous le brouillard', go: onIsl(v.ref) ? 'Accoster' : 'Aborder' };
      case 'home': return { kind: 'home', vid: v.id, t: 'Ton village', sub: 'île natale', go: 'Entrer' };
    }
    return null;
  }
  function computeNear() {
    if (!WKR || WKR.moving) { hideNear(); return; }
    var q = WKR.pos(), best = null, bd = NEAR[S.lv];
    Object.keys(G.v).forEach(function (id) {
      var v = G.v[id]; if (v.kind === 'way' || v.kind === 'pontoon') return;
      var dd = Math.hypot(v.x - q.x, v.y - q.y, (v.z - q.z) * 0.5);
      if (dd < bd) { var inf = nearInfo(v); if (inf) { bd = dd; best = inf; } }
    });
    var was = S.near && S.near.vid; S.near = best;
    renderBeacons();
    if (best && best.vid !== was) A.say('Près de toi : ' + best.t + '. ' + best.go + ' avec Entrée.');
    if (!best) { hideNear(); return; }
    var v = G.v[best.vid], p = K.project(v.x, v.y, v.z), lift = best.kind === 'place' ? 96 : best.kind === 'room' ? 120 : 70;
    E.near.innerHTML = '<div class="near-in" style="--c:' + (best.color || '#5b46c9') + '">' + (best.pict ? '<span class="near-p" aria-hidden="true">' + IM.pictSvg(best.pict, 18, '#fff') + '</span>' : '') +
      '<span class="near-t"><b>' + esc(best.t) + '</b><small>' + esc(best.sub) + '</small></span><button class="btn btn-s btn-p" id="near-go">' + esc(best.go) + '</button></div>';
    E.near.style.transform = 'translate(' + f(p[0] - S.box[0]) + 'px,' + f(p[1] - S.box[1] - lift) + 'px)';
    E.near.hidden = false;
    $('#near-go', E.near).onclick = function (e) { e.stopPropagation(); MP.openNear(); };
  }
  function hideNear() { if (E.near) { E.near.hidden = true; } }
  MP.near = function () { return S.near; };
  MP.openNear = function () { if (S.near) openAt(S.near.vid); };
  // Ce qui s'ouvre en arrivant sur un sommet
  function openAt(vid) {
    var v = G && G.v[vid]; if (!v) return;
    A.Snd.tick();
    switch (v.kind) {
      case 'place': return A.sheets.node(v.ref, { noFly: true });
      case 'room': if (A.has('rooms')) return A.openRoom(S.d, v.ref); return;
      case 'gate':
        var s = IM.sector(S.d, v.ref), all = A.world.domains[S.d].branches[v.ref];
        return A.toast('<div class="toast-k">Quartier · ' + esc(A.island(S.d)) + '</div><div class="toast-t">' + esc(s.name) + '</div><p class="note">' + A.plural(all.length, 'lieu', 'lieux') + ', des ' + esc(IM.STYLE_L[s.style]) + ' aux toits ' + colorName(s.color) + '. Plus tu montes, plus le palier est élevé.</p>', { ms: 5200 });
      case 'dock': if (S.lv === 'isl') return MP.leaveIsland(); return onIsl(v.ref) ? MP.enterIsland(v.ref) : A.sheets.island(v.ref);
      case 'home': return A.show('village');
    }
  }
  var CN = { '#e0705a': 'corail', '#e3a032': 'ambre', '#86b23a': 'vert pomme', '#33a28a': 'vert d’eau', '#4a8ad6': 'bleus', '#7d68d6': 'violets', '#c75aa6': 'framboise', '#9a7b52': 'brun' };
  function colorName(c) { return CN[c] || 'colorés'; }

  /* ───── marcher ───── */
  // Marche jusqu'à un sommet (ou un point d'arête) ; o.open : ouvrir le lieu à l'arrivée ; o.teleport : sans marcher
  MP.walkTo = function (target, o) {
    o = o || {};
    if (!WKR || !S.built) return false;
    var vid = typeof target === 'string' ? target : null;
    S.over = false; S.peek = null; hideNear();
    var done = function () { onStop(); if (o.open && vid) openAt(vid); if (o.then) o.then(); };
    if (vid && WKR.at() === vid) { done(); return true; }
    var cost = WKR.goTo(target, done);
    if (cost < 0) return false;
    if (o.teleport || quick()) { WKR.finish(function (id) { placeWalker(); if (S.lv === 'isl') revealAround(); onVertex(id); }); placeWalker(); if (S.lv === 'isl') revealAround(); snapCam(); }
    else kick();
    return true;
  };
  MP.walker = function () { return WKR; };

  /* ───── transitions archipel ↔ île ───── */
  function banner(k, t) {
    var b = $('#banner'); if (!b) return;
    b.innerHTML = '<div class="kicker">' + esc(k) + '</div><b>' + esc(t) + '</b>'; b.classList.add('on');
    clearTimeout(S.bT); S.bT = setTimeout(function () { b.classList.remove('on'); }, quick() ? 1600 : 2600);
  }
  function fade(fn) {
    if (quick()) { fn(); return Promise.resolve(); }
    E.camw.classList.add('fading');
    return A.sleep(320).then(function () { fn(); return A.sleep(30); }).then(function () { E.camw.classList.remove('fading'); });
  }
  MP.enterIsland = function (d, o) {
    o = o || {};
    if (!onIsl(d)) { A.sheets.island(d); return Promise.resolve(); }
    saveWalk();
    return fade(function () {
      S.lv = 'isl'; S.d = d; S.over = false; S.peek = null; S.zoom = 1;
      build(o.at || 'dock'); snapCam();
      if (!o.silent) { banner('Tu accostes', A.island(d)); A.say('Tu accostes sur ' + A.island(d) + '. Touche un lieu ou un sentier pour y marcher.'); }
      saveWalkSoon();
      if (S.cue && A.world.nodes[S.cue] && A.world.nodes[S.cue].domain === d) MP.cue(S.cue, { fly: false });
      if (!quick()) { E.walker.classList.add('land'); setTimeout(function () { E.walker.classList.remove('land'); }, 700); }
      if (A.companion) setTimeout(A.companion.update, 60);
    }).then(function () { if (o.then) o.then(); });
  };
  MP.leaveIsland = function () {
    if (S.lv !== 'isl') return Promise.resolve();
    var d = S.d; saveWalk();
    return fade(function () {
      S.lv = 'world'; S.over = false; S.peek = null; S.zoom = 1;
      build('dock:' + d); snapCam();
      banner('L’archipel', 'Reprendre la route'); A.say('Retour sur l’archipel, au ponton de ' + A.island(d) + '.');
      saveWalkSoon();
      if (A.companion) setTimeout(A.companion.update, 60);
    });
  };

  /* ───── API gardée pour les autres modules ───── */
  MP.pos = function (id) {
    if (S.lv !== 'isl' || !L || !L.places[id]) return null;
    var pl = L.places[id], q = K.project(pl.x, pl.y, pl.z);
    return { p: [q[0], q[1] - 22], d: S.d };
  };
  MP.burst = function (p, color) {
    var fx = $('#fx', E.cam); if (!fx || A.RM.matches) return;
    fx.insertAdjacentHTML('beforeend', '<g transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ')"><g class="ls"><circle class="mk-burst" r="26" fill="none" stroke="' + color + '" stroke-width="3.4"/><circle class="mk-burst" style="animation-delay:.25s" r="26" fill="none" stroke="' + color + '" stroke-width="1.8"/></g></g>');
    var g = fx.lastChild; setTimeout(function () { if (g && g.parentNode) g.parentNode.removeChild(g); }, 1800);
  };
  // Regard de la caméra vers un point (ms : durée, puis retour sur l'avatar ; 0 : jusqu'au prochain pas)
  function peekAt(p, ms) { if (ms < 0) return; S.peek = { p: p, until: ms ? performance.now() + ms : 0 }; S.over = false; kick(); }
  MP.flyTo = function (p) { peekAt(p, 0); };
  MP.flyToNode = function (id) {
    var p = MP.pos(id); if (!p) return;
    var w = WKR && WKR.pos(), pl = L.places[id];
    if (w && Math.hypot(w.x - pl.x, w.y - pl.y) < 160) { S.peek = null; kick(); return; }
    peekAt(p.p, 0);
  };
  MP.flyToIsland = function (d) {
    if (S.lv === 'isl' && S.d === d) return;
    if (S.lv === 'isl') { MP.enterIsland(d); return; }
    if (WKR && WKR.at() === 'dock:' + d) { MP.enterIsland(d); return; }
    MP.walkTo('dock:' + d, { open: true });
  };
  MP.flyToVillage = function () { if (S.lv !== 'world') return; var p = WM.vpos(0, 10); peekAt([p[0], p[1] - 20], quick() ? -1 : 2600); };
  MP.select = function (id) { S.sel = id; renderBeacons(); };
  MP.unselect = function () { if (S.sel) { S.sel = null; renderBeacons(); } S.peek = null; if (S.built) kick(); };
  MP.cue = function (id, o) {
    o = o || {}; var n = A.world.nodes[id]; if (!n) return;
    S.cue = id; S.cueIsl = null;
    if (S.lv === 'isl' && S.d === n.domain) { renderBeacons(); if (o.fly) { var p = MP.pos(id); if (p) peekAt(p.p, 1800); } }
    else if (S.lv === 'world') { S.cueIsl = n.domain; $$('.isl-lab[data-isl="' + n.domain + '"]', E.cam).forEach(function (g) { g.classList.add('cued'); }); renderBeacons(); if (o.fly) { var ip = WM.islandAt(n.domain); if (ip) peekAt(ip, 1800); } }
  };
  MP.cueIslands = function () { if (S.lv !== 'world') return; MP.clearCue(); $$('.isl-lab.anon', E.cam).forEach(function (g) { g.classList.add('cued'); }); };
  MP.clearCue = function () { S.cue = null; S.cueIsl = null; if (E.cam) $$('.isl-lab.cued', E.cam).forEach(function (g) { g.classList.remove('cued'); }); renderBeacons(); };
  // Vue d'ensemble : toute l'île ou tout l'archipel ; la caméra revient sur l'avatar au premier pas
  function overCam(all) {
    var b;
    if (S.lv === 'isl') b = L.bounds;
    else { var pr = A.prog(), ids = all || !pr.islands.length || W() >= 900 ? null : ['home'].concat(pr.islands); b = WM.islandBounds(ids); }
    var w = W(), h = H(), cpe = $('#companion'), cph = cpe && !cpe.hidden && w < 900 ? cpe.offsetHeight + 16 : 0;
    var top = topInset(), bot = (w < 700 ? 20 : 30) + cph;
    var s = Math.min(w / (b[2] - b[0]), (h - top - bot) / (b[3] - b[1]));
    return { s: s, tx: (w - (b[2] - b[0]) * s) / 2 - b[0] * s, ty: top + ((h - top - bot) - (b[3] - b[1]) * s) / 2 - b[1] * s };
  }
  MP.fit = function (fly, all) {
    if (!E.map || !S.built) return;
    hideNear();
    S.over = true; S.overCam = overCam(all); S.peek = null;
    if (fly && !quick()) kick(); else snapCam();
    E.map.classList.add('overview');
  };
  MP.overview = function (on) { if (on === undefined) on = !S.over; if (on) MP.fit(true, true); else { S.over = false; E.map.classList.remove('overview'); kick(); } };
  MP.zoomTo = function (k) { S.over = false; S.zoom = Math.max(0.35, Math.min(2.4, k)); snapCam(); MP.scheduleDeclutter(20); };
  function zoomBy(k) { if (S.over) { S.over = false; E.map.classList.remove('overview'); } S.zoom = Math.max(0.35, Math.min(2.4, S.zoom * k)); kick(); MP.scheduleDeclutter(200); }

  /* ───── synchronisation avec l'état ───── */
  MP.setZone = function (id, z, o) {
    o = o || {};
    S.zones[id] = z;
    if (S.lv !== 'isl' || !L || !L.places[id]) return;
    var rep = function (sel, html) { var el = $(sel + '[data-id="' + id + '"]', E.cam); if (!el) return; el.outerHTML = html; };
    rep('.pl', IM.placeSvg(L, id, o.instant ? '' : 'pop'));
    rep('.pll', IM.labelSvg(L, id, o.instant ? '' : 'pop'));
    if (z === 'known') clearKnown();
    markPlaces(); renderBeacons();
    MP.scheduleDeclutter(o.instant ? 30 : 900);
  };
  MP.refreshKnownMarker = function (id) { if (A.view().zones[id] === 'known') MP.setZone(id, 'known', { instant: true }); };
  MP.renderVillage = function (growIds) {
    if (S.lv === 'world') { var g = $('#village', E.cam); if (g) g.innerHTML = WM.villageSvg(growIds); }
    refreshAvatar();
  };
  function refreshAvatar() { if (!E.wkav || !A.state) return; var s = JSON.stringify(A.view().levels) + A.state.profile.animal + JSON.stringify(A.avatarSlots ? A.avatarSlots() : {}); if (s !== S.avSig) { S.avSig = s; E.wkav.innerHTML = avatarHtml(); } }
  MP.renderRooms = function () { if (S.lv === 'world') { var g = $('#roomsb', E.cam); if (g) g.innerHTML = WM.roomsSvg(); } else if (S.built && sig() !== S.sig) rebuildKeep(); };
  MP.renderLabels = function () { if (S.lv === 'world') { var g = $('#labels', E.cam); if (g) g.innerHTML = WM.islandLabels(); var fl = $('#foglabels', E.cam); if (fl) fl.innerHTML = WM.fogLabels(); } MP.scheduleDeclutter(30); };
  MP.renderBridges = function () { if (S.lv === 'world') { var g = $('#bridges', E.cam); if (g) g.innerHTML = WM.bridgesSvg(); } };
  function rebuildKeep() { var c = Object.assign({}, S.cam); build(); S.cam = c; applyCam(); kick(); }
  MP.sync = function () {
    if (!S.built) return;
    if (sig() !== S.sig) { rebuildKeep(); MP.gauge(); return; }
    var v = A.view();
    Object.keys(v.zones).forEach(function (id) { if (S.zones[id] !== v.zones[id]) MP.setZone(id, v.zones[id], { instant: true }); });
    if (S.lv === 'isl') Object.keys(L.places).forEach(function (id) { if (v.zones[id] === 'known') MP.setZone(id, 'known', { instant: true }); });
    MP.renderVillage(); MP.renderRooms(); MP.renderLabels(); MP.renderBridges();
    markPlaces(); renderBeacons(); updateWhere();
    MP.gauge();
    MP.scheduleDeclutter(60);
  };
  // Nouveau monde (arrivée, réinitialisation, mode admin) : on repart de la sauvegarde de la marche
  MP.rebuild = function () {
    WM.reset(); IM.reset(); S.seen = {}; S.qn = null; S.ghost = null; S.cue = null; S.cueIsl = null; S.sel = null;
    var w = (A.state && A.state.profile.walk) || {}, at = w.at || {};
    S.lv = at.lv === 'isl' && at.d && A.world.domains[at.d] ? 'isl' : 'world'; S.d = at.d || null; S.zoom = 1;
    if (E.map) { build(at.v || null); MP.gauge(); snapCam(); }
  };

  /* ───── en-tête de la vue d'île : où suis-je ───── */
  function updateWhere() {
    var el = $('#where'); if (!el) return;
    if (S.lv !== 'isl' || !WKR) { el.hidden = true; return; }
    var q = WKR.pos(), t = IM.tierAt(L, q.x, q.y), s = IM.sectorAt(L, q.x, q.y), at = WKR.at() || WKR.nearestV(), v = G.v[at];
    if (v && v.kind === 'place') { s = L.places[v.ref].s; t = A.world.nodes[v.ref].tier; }
    if (v && (v.kind === 'room')) s = null;
    var txt = s && t >= 1 ? s.short : v && v.kind === 'room' ? 'Grand escalier' : t < 1 ? 'Le ponton' : 'Le rivage';
    el.hidden = false;
    $('#w-txt').innerHTML = (s && t >= 1 ? '<span class="w-p" style="--c:' + s.color + '">' + IM.pictSvg(s.b, 15, '#fff') + '</span>' : '') + '<span><span class="sr">' + esc(A.island(S.d)) + ', ' + (s && t >= 1 ? 'quartier ' : '') + '</span><b>' + esc(txt) + '</b></span>';
    $('#w-alt').innerHTML = [1, 2, 3, 4, 5].map(function (k) { return '<i class="' + (k <= t ? 'on' : '') + (k === t ? ' cur' : '') + '"></i>'; }).join('');
    $('#w-alt').setAttribute('aria-label', t >= 1 ? 'Palier ' + t + ' sur 5' : 'Au bord de l’eau');
    $('#w-alt-n').textContent = t >= 1 ? 'palier ' + t : '';
  }

  /* ───── liste des lieux (accessible) ───── */
  MP.places = function () {
    if (S.lv !== 'isl') return [];
    var v = A.view();
    return L.sectors.map(function (s) {
      var ids = A.world.domains[S.d].branches[s.b].slice().sort(function (a, b) { return A.world.nodes[a].tier - A.world.nodes[b].tier; });
      return { s: s, seen: ids.filter(revealed).map(function (id) { return { id: id, zone: v.zones[id] }; }), hidden: ids.filter(function (id) { return !revealed(id); }).length };
    });
  };
  MP.openPlaces = function () {
    if (S.lv !== 'isl') {
      var ds = A.prog().islands;
      var hw = A.sheetHead('Archipel', 'Les îles', '') + '<p class="note">Touche une île : ton personnage prend le ponton.</p>' + ds.map(function (d) { return '<button class="row-b" data-isl="' + d + '"><span class="pl-sw" style="--c:' + A.ink(d) + '"></span><span><b>' + esc(A.island(d)) + '</b><small>niveau ' + (A.view().levels[d] || 0) + '</small></span></button>'; }).join('') +
        '<button class="row-b" data-home="1"><span class="pl-sw" style="--c:#b4503f"></span><span><b>Ton village</b><small>île natale</small></span></button>';
      var shw = A.openSheet(hw, { cls: 'places-sheet' });
      $$('[data-isl]', shw).forEach(function (b) { b.onclick = function () { A.closeSheet(); MP.walkTo('dock:' + b.getAttribute('data-isl'), { open: true }); }; });
      $$('[data-home]', shw).forEach(function (b) { b.onclick = function () { A.closeSheet(); MP.walkTo('home'); }; });
      return;
    }
    var list = MP.places();
    var h = A.sheetHead(esc(A.island(S.d)), 'Les lieux que tu as vus', '') + '<p class="note">Un lieu choisi : ton personnage s’y rend. Les autres dorment encore dans le brouillard de marche.</p>' +
      list.map(function (q) {
        return '<section class="pls"><h3 style="--c:' + q.s.color + '"><span class="w-p" style="--c:' + q.s.color + '">' + IM.pictSvg(q.s.b, 15, '#fff') + '</span>' + esc(q.s.name) + '</h3>' +
          (q.seen.length ? q.seen.map(function (x) {
            var n = A.world.nodes[x.id];
            return '<button class="row-b" data-place="' + x.id + '">' + A.zsw(x.zone === 'known' ? 'known' : x.zone === 'conscious' ? 'brume' : 'fog') + '<span><b>' + (x.zone === 'known' ? esc(n.name) : x.zone === 'conscious' ? '? · ' + esc(n.hint) : 'Lieu fermé') + '</b><small>palier ' + n.tier + (x.zone === 'unconscious' ? ' · on n’en voit que la taille' : '') + '</small></span></button>';
          }).join('') : '<p class="note">Pas encore exploré.</p>') + (q.hidden ? '<p class="note">' + A.plural(q.hidden, 'lieu', 'lieux') + ' dans le brouillard de marche</p>' : '') + '</section>';
      }).join('');
    var sh = A.openSheet(h, { cls: 'places-sheet' });
    $$('[data-place]', sh).forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-place'); A.closeSheet(); MP.walkTo('n:' + id, { open: true }); }; });
  };

  /* ───── lisibilité des étiquettes ───── */
  var dcT = 0;
  MP.scheduleDeclutter = function (ms) { clearTimeout(dcT); dcT = setTimeout(MP.declutter, ms || 0); };
  function rectOf(el) { var r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }
  function hit(a, b, pad) { return a.l < b.r - pad && b.l < a.r - pad && a.t < b.b - pad && b.t < a.b - pad; }
  MP.lod = function () { return S.cam.s < baseS() * 0.62 ? 0 : 1; };
  MP.declutter = function () {
    if (!E.cam || !S.built || A.current !== 'map') return;
    var c = [];
    if (S.lv === 'world') {
      $$('.isl-lab text', E.cam).forEach(function (t, i) { c.push({ el: t, pr: 100 }); });
      $$('.fogl', E.cam).forEach(function (g) { c.push({ el: g, pr: g.classList.contains('fogl-g') ? 90 : 85 }); });
    } else {
      $$('.sign', E.cam).forEach(function (g) { c.push({ el: g, pr: 95, fixed: true }); });
      $$('#qnames .qname', E.ovg).forEach(function (t) { c.push({ el: t, pr: 96 }); });
      $$('.pll:not(.unseen) text', E.cam).forEach(function (t) { var z = t.closest('.pll').getAttribute('data-zone'); c.push({ el: t, pr: z === 'known' ? 60 : 30 }); });
    }
    var placed = [], box = E.map.getBoundingClientRect();
    c.sort(function (a, b) { return b.pr - a.pr; }).forEach(function (x) {
      x.el.classList.remove('lbl-off');
      var r = rectOf(x.el);
      if (r.r < box.left || r.l > box.right || r.b < box.top || r.t > box.bottom || r.r - r.l < 1) return;
      if (placed.some(function (q) { return hit(r, q, 1); }) && !x.fixed && x.pr < 100) { x.el.classList.add('lbl-off'); return; }
      placed.push(r);
    });
  };
  MP.labelReport = function () {
    var box = E.map.getBoundingClientRect(), vis = [];
    $$('#cam .mk-label, #cam .mk-label-island, #cam .mk-label-fog, #cam .sign-t, #ovg .qname', document).forEach(function (t) {
      if (t.closest('.lbl-off') || t.classList.contains('lbl-off') || t.closest('.unseen')) return;
      for (var e = t; e && e !== E.cam && e !== E.ovg; e = e.parentNode) { var cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) < 0.05) return; }
      var host = t.closest('.fogl') || t.closest('.sign') || t, r = rectOf(host);
      if (r.r - r.l < 1 || r.r < box.left || r.l > box.right || r.b < box.top || r.t > box.bottom) return;
      if (vis.some(function (v) { return v.el === host; })) return;
      vis.push({ el: host, r: r, txt: t.textContent });
    });
    var over = [];
    for (var i = 0; i < vis.length; i++) for (var j = i + 1; j < vis.length; j++) if (hit(vis[i].r, vis[j].r, 1)) over.push(vis[i].txt + ' / ' + vis[j].txt);
    return { lod: MP.lod(), visible: vis.length, overlaps: over };
  };

  /* ───── gestes : toucher pour marcher, appuyer-glisser pour le joystick, pincer pour zoomer ───── */
  var joy = { on: false };
  function showJoy(x, y) { E.joy.style.left = x + 'px'; E.joy.style.top = y + 'px'; E.joy.hidden = false; }
  function moveJoy(dx, dy) { var L2 = Math.hypot(dx, dy), m = Math.min(1, 44 / (L2 || 1)); E.joyk.style.transform = 'translate(' + f(dx * m) + 'px,' + f(dy * m) + 'px)'; }
  function bindGestures() {
    var ptrs = {}, gest = null;
    function pt(e) { var r = E.map.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    E.map.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      if (e.target.closest && e.target.closest('#near')) return;
      try { E.map.setPointerCapture(e.pointerId); } catch (er) { /* rien */ }
      ptrs[e.pointerId] = pt(e);
      var ids = Object.keys(ptrs);
      if (ids.length === 1) gest = { type: 'tap', x: ptrs[ids[0]].x, y: ptrs[ids[0]].y, target: e.target, t0: Date.now() };
      else if (ids.length === 2) {
        if (joy.on) { joy.on = false; E.joy.hidden = true; if (WKR) WKR.drive(null); }
        var a = ptrs[ids[0]], b = ptrs[ids[1]]; gest = { type: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: S.zoom };
      }
    });
    E.map.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId] || !gest) return;
      ptrs[e.pointerId] = pt(e);
      var ids = Object.keys(ptrs);
      if (gest.type === 'tap' || gest.type === 'joy') {
        var p = ptrs[ids[0]], dx = p.x - gest.x, dy = p.y - gest.y;
        if (gest.type === 'tap' && Math.hypot(dx, dy) > 12) { gest.type = 'joy'; joy.on = true; showJoy(gest.x, gest.y); E.map.classList.add('joying'); if (A.anim && A.anim.busy) { joy.on = false; E.joy.hidden = true; return; } }
        if (gest.type === 'joy' && joy.on) { moveJoy(dx, dy); if (Math.hypot(dx, dy) > 14 && WKR) { if (A.sheetOpen()) A.closeSheet(); WKR.drive(dx, dy); kick(); } else if (WKR) WKR.drive(null); }
      } else if (gest.type === 'pinch' && ids.length >= 2) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
        S.over = false; S.zoom = Math.max(0.35, Math.min(2.4, gest.z * d / gest.d)); kick();
      }
    });
    function endPtr(e) {
      if (!ptrs[e.pointerId]) return;
      var p = ptrs[e.pointerId]; delete ptrs[e.pointerId];
      if (!gest) return;
      if (gest.type === 'joy') { joy.on = false; E.joy.hidden = true; E.joyk.style.transform = ''; E.map.classList.remove('joying'); if (WKR) { WKR.drive(null); onStop(); } }
      else if (gest.type === 'tap' && e.type === 'pointerup' && !Object.keys(ptrs).length) tapAt(p, gest.target);
      if (!Object.keys(ptrs).length) { gest = null; MP.scheduleDeclutter(200); }
    }
    E.map.addEventListener('pointerup', endPtr); E.map.addEventListener('pointercancel', endPtr);
    E.map.addEventListener('wheel', function (e) { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0016)); }, { passive: false });
    // clavier : flèches ou ZQSD (position des touches), Entrée pour entrer, + et - pour le zoom, 0 pour la vue d'ensemble
    var DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
    function heldDir() { var x = 0, y = 0; Object.keys(S.held).forEach(function (k) { x += DIRS[k][0]; y += DIRS[k][1]; }); return [x, y]; }
    E.map.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var dk = DIRS[e.code] ? e.code : DIRS[e.key] ? e.key : null;
      if (dk) {
        e.preventDefault();
        if (!S.held[dk]) { S.held[dk] = 1; var hd = heldDir(); if (WKR && !(A.anim && A.anim.busy)) { if (A.sheetOpen()) A.closeSheet(); WKR.drive(hd[0], hd[1]); kick(); } }
        return;
      }
      var plc = e.target.closest && e.target.closest('.pl, .roomb');
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (plc && plc.classList.contains('pl')) { MP.walkTo('n:' + plc.getAttribute('data-id'), { open: true }); return; }
        if (plc && plc.classList.contains('roomb')) { MP.walkTo('L' + plc.getAttribute('data-room').split('-').pop(), { open: true }); return; }
        MP.openNear(); return;
      }
      if (e.key === '+' || e.key === '=') { zoomBy(1.25); e.preventDefault(); }
      if (e.key === '-' || e.key === '_') { zoomBy(1 / 1.25); e.preventDefault(); }
      if (e.key === '0') { MP.overview(); e.preventDefault(); }
    });
    E.map.addEventListener('keyup', function (e) {
      var dk = DIRS[e.code] ? e.code : DIRS[e.key] ? e.key : null;
      if (!dk || !S.held[dk]) return;
      delete S.held[dk];
      var hd = heldDir();
      if (WKR) { if (hd[0] || hd[1]) WKR.drive(hd[0], hd[1]); else { WKR.drive(null); onStop(); } }
    });
    E.map.addEventListener('blur', function () { if (Object.keys(S.held).length) { S.held = {}; if (WKR) { WKR.drive(null); onStop(); } } }, true);
    // un lieu qui reçoit le focus (Tab) : la caméra va le montrer
    E.map.addEventListener('focusin', function (e) {
      var plc = e.target.closest && e.target.closest('.pl');
      if (plc && S.lv === 'isl') { var p = MP.pos(plc.getAttribute('data-id')); if (p) peekAt(p.p, 0); }
    });
    E.map.addEventListener('focusout', function () { if (S.peek && !S.peek.until) { S.peek = null; kick(); } });
  }
  // Toucher : un lieu, une salle, un panneau, une île ; sinon le point de sentier le plus proche
  function tapAt(p, target) {
    if (A.anim && A.anim.busy) return;
    var cl = function (s) { return target && target.closest && target.closest(s); };
    E.map.focus({ preventScroll: true });
    if (cl('#walker')) { if (S.near) MP.openNear(); return; }
    if (cl('.npc') && NPC) { A.Snd.tick(); A.openResident(NPC.r.id, NPC.d); return; }
    A.Snd.tick();
    if (S.lv === 'isl') {
      var best = null, bd = 34;
      // balises (repère, lisière, lueurs) et lieux révélés
      Object.keys(L.places).forEach(function (id) {
        var pl = L.places[id], rev = revealed(id), bea = !rev && $('.beacon[data-id="' + id + '"]', E.ovg);
        if (!rev && !bea) return;
        var q = MP.toScreen(K.project(pl.x, pl.y, pl.z)), dd = Math.min(Math.hypot(q[0] - p.x, q[1] - 20 * S.cam.s - p.y), bea ? Math.hypot(q[0] - p.x, q[1] - 70 * S.cam.s - p.y) : 1e9);
        if (dd < bd) { bd = dd; best = 'n:' + id; }
      });
      var plc = cl('.pl'), rmb = cl('.roomb'), sgn = cl('.sign');
      if (plc && !plc.classList.contains('unseen')) best = 'n:' + plc.getAttribute('data-id');
      else if (rmb) best = 'L' + rmb.getAttribute('data-room').split('-').pop();
      else if (sgn && !best) best = L.gates[sgn.getAttribute('data-sign')];
      if (best) { if (A.sheetOpen()) A.closeSheet(); MP.walkTo(best, { open: true }); return; }
    } else {
      var vil = cl('.vil'), rb = cl('.roomb'), br = cl('.bridge'), isl = cl('.isl-lab') || cl('.isl');
      if (vil) { var vid = vil.getAttribute('data-v'); if (vid === 'home') return A.show('village'); var q2 = WM.villagePlaced().filter(function (x) { return x.e.id === vid; })[0]; if (q2) return A.sheets.element(q2.e); }
      if (rb) { var rr = rb.getAttribute('data-room').split('-'); return A.openRoom(rr[0], +rr[1]); }
      if (br) return A.sheets.bridge(br.getAttribute('data-bridge'));
      if (isl) { var di = isl.getAttribute('data-isl'); if (di === 'home') { MP.walkTo('home'); return; } if (A.sheetOpen()) A.closeSheet(); MP.walkTo('dock:' + di, { open: true }); return; }
      if (cl('.fogl')) { var fd = cl('.fogl').getAttribute('data-d'); if (fd && !onIsl(fd)) return A.sheets.island(fd); return A.sheets.fog(fd); }
    }
    var np = WK.nearest(G, p.x, p.y, function (v) { return MP.toScreen(proj(v)); }, 80);
    if (np) { if (A.sheetOpen()) A.closeSheet(); MP.walkTo(np.b ? np : np.a, {}); return; }
    if (S.lv === 'world' && (cl('.mk-bank') || cl('.mk-ghost'))) return A.sheets.fog();
    A.closeSheet();
  }

  /* ───── jauges ───── */
  function zsw(z) {
    return '<svg class="sw" viewBox="0 0 12 12" aria-hidden="true">' + (z === 'known' ? '<circle cx="6" cy="6" r="5" fill="var(--z-known)"/>' : z === 'brume' ? '<circle cx="6" cy="6" r="4.6" fill="none" stroke="var(--z-brume-ink)" stroke-width="1.4" stroke-dasharray="2 1.6"/>' : '<rect x="1" y="1" width="10" height="10" rx="3" fill="var(--z-fog)" stroke="var(--z-fog-ink)"/>') + '</svg>';
  }
  A.zsw = zsw;
  MP.gaugeBar = function (g) { var D = g.display; return '<div class="gauge-bar" aria-hidden="true"><i class="g-known" style="flex-grow:' + Math.max(D.known, 0.0001) + '"></i><i class="g-brume" style="flex-grow:' + D.conscious + '"></i><i class="g-fog" style="flex-grow:' + D.unconscious + '"></i></div>'; };
  MP.gaugeKey = function (g) { var D = g.display; return '<div class="gauge-k"><span>' + zsw('known') + 'connu ' + A.num(D.known) + '</span><span>' + zsw('brume') + 'brume ' + A.num(D.conscious) + '</span><span>' + zsw('fog') + 'brouillard ' + A.num(D.unconscious) + '</span></div>'; };
  MP.gauge = function (delta) {
    var el = $('#gauge'); if (!el) return;
    var v = A.view(), g = v.gauges.global, D = g.display;
    ['total', 'known', 'conscious', 'unconscious'].forEach(function (k) { el.setAttribute('data-' + k, D[k]); });
    el.innerHTML = '<button class="gauge-in" id="gauge-btn" aria-label="Mesure de ton ignorance : ' + A.num(g.known) + ' territoires connus, environ ' + A.num(D.unconscious) + ' niches sous le brouillard. Toucher pour le détail.">' +
      '<span class="gauge-l"><b>' + A.num(g.known) + '</b> connu' + (g.known > 1 ? 's' : '') + ' <span class="gauge-sep" aria-hidden="true">·</span> <span class="gauge-u">≈ <b>' + A.num(D.unconscious) + '</b> niches sous le brouillard</span></span>' +
      MP.gaugeBar(g) + '</button><div class="gauge-d' + (delta ? ' on' : '') + '" aria-live="polite">' + (delta || '') + '</div>';
    $('#gauge-btn').onclick = function () { A.sheets.gauges(); };
    if (delta) { clearTimeout(MP._gd); MP._gd = setTimeout(function () { var d = $('.gauge-d', el); if (d) d.classList.remove('on'); }, 7000); }
  };

  /* ───── recherche : aller au lieu trouvé ───── */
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
      var n = A.world.nodes[r.id], anon = !onIsl(n.domain), sec = !anon && r.zone !== 'unconscious' ? IM.sector(n.domain, n.branch) : null;
      var label = r.zone === 'known' ? esc(n.name) : r.zone === 'conscious' ? '? · ' + esc(n.hint || 'un territoire dans la brume') : (r.count > 1 ? r.count + ' territoires répondent' : 'Quelque chose répond') + ' sous le brouillard';
      return '<li><button class="sres" data-id="' + r.id + '">' + zsw(r.zone === 'known' ? 'known' : r.zone === 'conscious' ? 'brume' : 'fog') + '<span><b>' + label + '</b><small>' + (anon ? 'une île encore sans nom' : esc(A.island(n.domain)) + (sec ? ' · quartier ' + esc(sec.short) : '') + ' · palier ' + n.tier) + '</small></span></button></li>';
    }).join('');
    $$('.sres', ul).forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-id'); MP.closeSearch(); MP.goto(id); }; });
  }
  // Aller à un lieu : sur l'île courante l'avatar y marche, ailleurs il s'y rend d'un coup (fondu) ; la fiche s'ouvre à l'arrivée
  MP.goto = function (id) {
    var n = A.world.nodes[id]; if (!n) return;
    var z = A.view().zones[id], d = n.domain;
    if (A.current !== 'map') A.show('map');
    if (!onIsl(d) && z !== 'known') { A.sheets.island(d); return; }
    if (z === 'unconscious' && !A.admin) { A.sheets.fog(d, id); return; }
    if (S.lv === 'isl' && S.d === d) {
      var w = WKR.pos(), pl = L.places[id], far = Math.hypot(w.x - pl.x, w.y - pl.y) > 1500;
      MP.walkTo('n:' + id, { open: true, teleport: far });
      return;
    }
    MP.enterIsland(d, { at: 'n:' + id, silent: true }).then(function () { banner('Tu te rends', A.island(d)); A.sheets.node(id, { noFly: true }); });
  };

  // Rejoindre un lieu puis faire quelque chose (compagnon, « ce qu'il te manque ») : marche sur l'île courante, sinon on s'y rend
  MP.travel = function (id, cb) {
    var n = A.world.nodes[id]; if (!n) return;
    if (A.current !== 'map') A.show('map');
    if (!onIsl(n.domain) || (A.view().zones[id] === 'unconscious' && !A.admin)) { if (cb) cb(); return; }
    if (S.lv === 'isl' && S.d === n.domain) {
      var w = WKR.pos(), pl = L.places[id];
      if (!MP.walkTo('n:' + id, { teleport: Math.hypot(w.x - pl.x, w.y - pl.y) > 1500, then: cb }) && cb) cb();
      return;
    }
    MP.enterIsland(n.domain, { at: 'n:' + id, silent: true }).then(function () { banner('Tu te rends', A.island(n.domain)); if (cb) cb(); });
  };

  /* ───── écran ───── */
  A.screens.map = {
    render: function () {
      var sc = $('#sc-map');
      if (!sc.firstChild) {
        sc.innerHTML = '<div class="map-wrap"><div id="map" role="application" aria-roledescription="carte jouable" tabindex="0" aria-label="Carte de ton monde. Touche un lieu ou un sentier : ton personnage y marche. Appuie et glisse pour le diriger. Au clavier : flèches ou Z Q S D pour marcher, Entrée pour entrer dans le lieu proche, Tab pour parcourir les lieux visibles, plus et moins pour le zoom, 0 pour la vue d’ensemble.">' +
          '<div id="camw"><svg id="world" xmlns="http://www.w3.org/2000/svg"><g id="cam"></g></svg><canvas id="fogc" aria-hidden="true" hidden></canvas><svg id="over" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g id="ovg"></g></svg>' +
          '<div id="walker" class="walker" aria-hidden="true"><div class="wk-sc"><div class="wk-ring"></div><div class="wk-body"><div class="wk-flip" id="wkav"></div></div></div></div>' +
          '<div id="near" class="near" hidden></div></div>' +
          '<div id="joy" class="joy" hidden aria-hidden="true"><i></i></div></div></div>' +
          '<div class="map-over"><div class="gauge" id="gauge"></div>' +
          '<div class="where" id="where" hidden><button class="ibtn w-back" id="w-back" aria-label="Revenir à l’archipel">' + A.ICO.back + '<span>Archipel</span></button><span class="w-txt" id="w-txt"></span><span class="w-alt" role="img" id="w-alt"></span><span class="w-alt-n" id="w-alt-n"></span></div>' +
          '<div class="banner" id="banner" aria-hidden="true"></div>' +
          '<div class="search" id="search" hidden><div class="search-row">' + A.ICO.search + '<label class="sr" for="search-in">Chercher un territoire</label><input id="search-in" type="search" autocomplete="off" placeholder="Chercher : synthé, bouture, alimentation…"><button class="ibtn" id="search-x" aria-label="Fermer la recherche">' + A.ICO.close + '</button></div><ul class="search-res" id="search-res"></ul></div>' +
          '<div class="zoom"><button class="ibtn" id="b-places" aria-label="Liste des lieux vus" title="Lieux">' + A.ICO.path + '</button><button class="ibtn" id="zfit" aria-label="Vue d’ensemble" title="Vue d’ensemble">' + A.ICO.fit + '</button><button class="ibtn zbtn" id="zin" aria-label="Zoomer">' + A.ICO.plus + '</button><button class="ibtn zbtn" id="zout" aria-label="Dézoomer">' + A.ICO.minus + '</button></div></div>';
        E.map = $('#map'); E.camw = $('#camw'); E.world = $('#world'); E.cam = $('#cam'); E.over = $('#over'); E.ovg = $('#ovg'); E.fogc = $('#fogc');
        E.walker = $('#walker'); E.wkav = $('#wkav'); E.near = $('#near'); E.joy = $('#joy'); E.joyk = $('#joy i');
        bindGestures();
        $('#zin').onclick = function () { zoomBy(1.3); };
        $('#zout').onclick = function () { zoomBy(1 / 1.3); };
        $('#zfit').onclick = function () { MP.overview(); };
        $('#b-places').onclick = function () { MP.openPlaces(); };
        $('#w-back').onclick = function () {
          var dk = G && G.v.dock, w = WKR && WKR.pos();
          if (!dk || !w || WKR.at() === 'dock' || Math.hypot(w.x - dk.x, w.y - dk.y) > 700) MP.leaveIsland();
          else MP.walkTo('dock', { then: function () { MP.leaveIsland(); } });
        };
        var inp = $('#search-in');
        inp.addEventListener('input', function () { renderResults(MP.search(inp.value), inp.value); });
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var r = MP.search(inp.value); if (r.length) { MP.closeSearch(); MP.goto(r[0].id); } } if (e.key === 'Escape') { e.stopPropagation(); MP.closeSearch(); } });
        $('#search-x').onclick = MP.closeSearch;
        MP.rebuild();
        requestAnimationFrame(function () { snapCam(); });
      } else if (S.built) { requestAnimationFrame(function () { applyCam(); kick(); MP.scheduleDeclutter(80); }); }
    }
  };
  var rT = null;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { if (E.map && S.built) { if (S.over) S.overCam = overCam(); snapCam(); } }, 150); });
  // la feuille s'ouvre ou se ferme : la caméra garde l'avatar visible
  document.addEventListener('transitionend', function (e) { if (e.target && e.target.id === 'sheet' && S.built && A.current === 'map') kick(); });
})();
