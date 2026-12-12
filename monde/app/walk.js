/* Monde des possibles · proto jouable · walk.js
 * Marche sur des sentiers (voir CARTE-JOUABLE.md) : graphe de sommets dans le plan du sol { x, y, z },
 * arêtes droites, plus court chemin (Dijkstra), point de sentier le plus proche d'un point de l'écran,
 * marcheur qui suit un chemin ou une direction (aux carrefours, la branche la plus proche de la direction),
 * cases du brouillard de marche. Aucun rendu ici, aucune règle de jeu. */
(function () {
  'use strict';
  var A = window.App;
  var W = A.walk = {};

  /* ───── graphe ───── */
  W.graph = function () { return { v: {}, adj: {}, edges: [] }; };
  W.addV = function (g, id, x, y, z, kind, ref, extra) {
    var v = { id: id, x: x, y: y, z: z || 0, kind: kind || 'way', ref: ref == null ? null : ref };
    if (extra) Object.keys(extra).forEach(function (k) { v[k] = extra[k]; });
    g.v[id] = v; g.adj[id] = g.adj[id] || []; return v;
  };
  function len3(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) + (a.z - b.z) * (a.z - b.z)); }
  W.addE = function (g, a, b, kind) {
    if (a === b || !g.v[a] || !g.v[b]) return;
    if (g.adj[a].some(function (e) { return e.to === b; })) return;
    var L = Math.max(1, len3(g.v[a], g.v[b])), e = { a: a, b: b, len: L, kind: kind || 'path' };
    g.adj[a].push({ to: b, len: L, e: e }); g.adj[b].push({ to: a, len: L, e: e }); g.edges.push(e);
  };
  // Chemin découpé en petits segments (arcs, sentiers courbes) : renvoie la liste des sommets créés
  W.chain = function (g, ids, kind) { for (var i = 1; i < ids.length; i++) W.addE(g, ids[i - 1], ids[i], kind); };
  W.edgeLen = function (g, a, b) { var x = (g.adj[a] || []).filter(function (e) { return e.to === b; })[0]; return x ? x.len : len3(g.v[a], g.v[b]); };

  // Dijkstra depuis un sommet (graphes de quelques centaines de sommets : tableau simple)
  W.dijkstra = function (g, from) {
    var dist = {}, prev = {}, done = {}, open = [from];
    dist[from] = 0;
    while (open.length) {
      var bi = 0; for (var i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
      var u = open.splice(bi, 1)[0]; if (done[u]) continue; done[u] = 1;
      (g.adj[u] || []).forEach(function (e) {
        var nd = dist[u] + e.len;
        if (dist[e.to] === undefined || nd < dist[e.to]) { dist[e.to] = nd; prev[e.to] = u; open.push(e.to); }
      });
    }
    return { dist: dist, prev: prev };
  };
  function unwind(prev, from, to) { var p = [to]; while (p[0] !== from) { var q = prev[p[0]]; if (q === undefined) return null; p.unshift(q); } return p; }
  W.path = function (g, from, to) { var r = W.dijkstra(g, from); return r.dist[to] === undefined ? null : unwind(r.prev, from, to); };

  // Position d'un point du marcheur { a, b, t } (b nul : sur le sommet a)
  W.posOf = function (g, c) {
    var a = g.v[c.a]; if (!c.b) return { x: a.x, y: a.y, z: a.z };
    var b = g.v[c.b], t = c.t; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
  };

  // Point de sentier le plus proche d'un point de l'écran ; scr(v) → [sx, sy]
  W.nearest = function (g, sx, sy, scr, maxPx) {
    var best = null, bd = maxPx || 1e9, cache = {};
    function S(id) { return cache[id] || (cache[id] = scr(g.v[id])); }
    g.edges.forEach(function (e) {
      var p = S(e.a), q = S(e.b), dx = q[0] - p[0], dy = q[1] - p[1], L2 = dx * dx + dy * dy || 1;
      var t = Math.max(0, Math.min(1, ((sx - p[0]) * dx + (sy - p[1]) * dy) / L2));
      var d = Math.hypot(p[0] + dx * t - sx, p[1] + dy * t - sy);
      if (d < bd) { bd = d; best = { a: e.a, b: e.b, t: t, d: d }; }
    });
    if (best) { if (best.t < 0.04) best = { a: best.a, b: null, t: 0, d: best.d }; else if (best.t > 0.96) best = { a: best.b, b: null, t: 0, d: best.d }; }
    return best;
  };

  /* ───── marcheur ─────
   * cur = { a, b, t } : sur l'arête a → b à la fraction t (on avance toujours vers b), ou sur le sommet a (b nul).
   * goTo(cible) : suit le plus court chemin ; drive(dx, dy) : suit la direction de l'écran tant qu'elle est tenue. */
  W.walker = function (g, o) {
    o = o || {};
    var me = { g: g, cur: { a: o.at, b: null, t: 0 }, plan: [], fin: null, stopT: 1, speed: o.speed || 260, dir: null, moving: false, came: null, onArrive: null, scr: o.scr };
    me.pos = function () { return W.posOf(g, me.cur); };
    me.at = function () { return me.cur.b ? null : me.cur.a; };
    // Sommet le plus proche (pour la sauvegarde)
    me.nearestV = function () { var c = me.cur; if (!c.b) return c.a; return c.t < 0.5 ? c.a : c.b; };
    me.place = function (id) { if (!g.v[id]) return; me.cur = { a: id, b: null, t: 0 }; me.plan = []; me.fin = null; me.moving = false; me.dir = null; me.came = null; };
    me.stop = function () { me.plan = []; me.fin = null; me.dir = null; me.onArrive = null; me.moving = false; if (me.cur.b && me.cur.t >= 0.999) me.cur = { a: me.cur.b, b: null, t: 0 }; };
    // Cible : un sommet (id) ou un point d'arête { a, b, t }. Renvoie la longueur du trajet (ou -1)
    me.goTo = function (target, cb) {
      var tgt = typeof target === 'string' ? { a: target, b: null, t: 0 } : target;
      if (!tgt || !g.v[tgt.a]) return -1;
      var c = me.cur, starts = c.b ? [{ v: c.a, cost: c.t * W.edgeLen(g, c.a, c.b) }, { v: c.b, cost: (1 - c.t) * W.edgeLen(g, c.a, c.b) }] : [{ v: c.a, cost: 0 }];
      var ends = tgt.b ? [{ v: tgt.a, cost: tgt.t * W.edgeLen(g, tgt.a, tgt.b), fin: { to: tgt.b, t: tgt.t } }, { v: tgt.b, cost: (1 - tgt.t) * W.edgeLen(g, tgt.a, tgt.b), fin: { to: tgt.a, t: 1 - tgt.t } }] : [{ v: tgt.a, cost: 0, fin: null }];
      var best = null;
      // même arête : on glisse directement
      if (c.b && tgt.b && ((c.a === tgt.a && c.b === tgt.b) || (c.a === tgt.b && c.b === tgt.a))) {
        var tt = c.a === tgt.a ? tgt.t : 1 - tgt.t;
        best = { cost: Math.abs(tt - c.t) * W.edgeLen(g, c.a, c.b), direct: tt };
      }
      starts.forEach(function (s) {
        var r = W.dijkstra(g, s.v);
        ends.forEach(function (e) {
          if (r.dist[e.v] === undefined) return;
          var cost = s.cost + r.dist[e.v] + e.cost;
          if (!best || cost < best.cost - 0.01) best = { cost: cost, path: unwind(r.prev, s.v, e.v), fin: e.fin };
        });
      });
      if (!best) return -1;
      me.dir = null; me.onArrive = cb || null; me.came = null;
      if (best.direct !== undefined) {
        if (best.direct < c.t) me.cur = { a: c.b, b: c.a, t: 1 - c.t }, best.direct = 1 - best.direct;
        me.plan = []; me.fin = null; me.stopT = best.direct;
      } else {
        var p = best.path.slice();
        if (c.b) {
          if (p[0] === c.a) me.cur = { a: c.b, b: c.a, t: 1 - c.t };   // demi-tour sur l'arête
          p.shift(); me.stopT = 1;
        } else if (p[0] === c.a) p.shift();
        me.plan = p; me.fin = best.fin;
      }
      me.moving = true;
      return best.cost;
    };
    // Direction de l'écran (normalisée) ; null pour lâcher
    me.drive = function (dx, dy) {
      if (dx === null || (Math.abs(dx) + Math.abs(dy) < 0.05)) { if (me.dir) { me.dir = null; me.moving = false; me.came = null; if (me.cur.b && me.cur.t >= 0.999) me.cur = { a: me.cur.b, b: null, t: 0 }; } return; }
      var L = Math.hypot(dx, dy); me.dir = [dx / L, dy / L]; me.plan = []; me.fin = null; me.onArrive = null; me.moving = true; me.stopT = 1;
    };
    function sdir(a, b) { var p = me.scr(g.v[a]), q = me.scr(g.v[b]), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; }
    function dot(u, v) { return u[0] * v[0] + u[1] * v[1]; }
    // Au sommet a, avec une direction : la branche la plus proche (on ne revient pas en arrière sans le vouloir)
    function chooseFrom(a) {
      var adj = g.adj[a] || [], best = null, bd = -2;
      adj.forEach(function (e) {
        var d = dot(sdir(a, e.to), me.dir);
        if (e.to === me.came) d -= adj.length === 2 ? 1.2 : 0.35;
        else if (adj.length === 2 && me.came) d += 0.45;   // sur un sentier courbe, on suit la courbe
        if (d > bd) { bd = d; best = e.to; }
      });
      return bd > 0.2 ? best : null;
    }
    // Avance de dt secondes ; renvoie vrai si la position a changé. onVertex(id) à chaque sommet atteint.
    me.tick = function (dt, onVertex) {
      if (!me.moving) return false;
      var dist = me.speed * dt, moved = false, guard = 0;
      while (dist > 1e-6 && guard++ < 60) {
        var c = me.cur;
        if (!c.b) {
          if (me.dir) { var n = chooseFrom(c.a); if (!n) { break; } me.cur = { a: c.a, b: n, t: 0 }; me.stopT = 1; continue; }
          if (me.plan.length) { me.cur = { a: c.a, b: me.plan.shift(), t: 0 }; me.stopT = 1; continue; }
          if (me.fin) { me.cur = { a: c.a, b: me.fin.to, t: 0 }; me.stopT = me.fin.t; me.fin = null; continue; }
          me.moving = false; break;
        }
        if (me.dir) {
          var d = dot(sdir(c.a, c.b), me.dir);
          if (d < -0.25) { me.cur = { a: c.b, b: c.a, t: 1 - c.t }; me.came = null; continue; }
          if (d < 0.25 && !(g.adj[c.a].length === 2 || g.adj[c.b].length === 2)) break;   // direction de travers : on attend
        }
        var L = W.edgeLen(g, c.a, c.b), rem = (me.stopT - c.t) * L;
        if (dist >= rem - 1e-6) {
          dist -= Math.max(0, rem); moved = true;
          if (me.stopT >= 1) { me.came = c.a; me.cur = { a: c.b, b: null, t: 0 }; if (onVertex) onVertex(c.b); }
          else { me.cur = { a: c.a, b: c.b, t: me.stopT }; me.moving = false; break; }
        } else { me.cur = { a: c.a, b: c.b, t: c.t + dist / L }; dist = 0; moved = true; }
      }
      if (!me.moving && !me.dir) { var cb = me.onArrive; me.onArrive = null; if (cb) setTimeout(cb, 0); }
      return moved;
    };
    // Trajet instantané (mouvement réduit) : on passe par chaque sommet du chemin
    me.finish = function (onVertex) {
      var guard = 0; me.dir = null;
      while (me.moving && guard++ < 2000) me.tick(1e5, onVertex);
    };
    return me;
  };

  /* ───── cases du brouillard de marche ───── */
  W.CELL = 90;
  W.key = function (x, y) { return Math.floor(x / W.CELL) + '.' + Math.floor(y / W.CELL); };
  W.cellCenter = function (k) { var p = k.split('.'); return [(+p[0] + 0.5) * W.CELL, (+p[1] + 0.5) * W.CELL]; };
  W.around = function (x, y, r) {
    var out = [], c = W.CELL, i0 = Math.floor((x - r) / c), i1 = Math.floor((x + r) / c), j0 = Math.floor((y - r) / c), j1 = Math.floor((y + r) / c);
    for (var i = i0; i <= i1; i++) for (var j = j0; j <= j1; j++) { var cx = (i + 0.5) * c, cy = (j + 0.5) * c; if ((cx - x) * (cx - x) + (cy - y) * (cy - y) <= r * r) out.push(i + '.' + j); }
    return out;
  };
  W.decode = function (s) { var o = {}; String(s || '').split(',').forEach(function (k) { if (k) o[k] = 1; }); return o; };
  W.encode = function (o) { return Object.keys(o).sort().join(','); };
})();
