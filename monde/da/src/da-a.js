/* Direction A · Diorama. Peintre low-poly pastel en vue plongeante oblique.
   Même géométrie que kit.js, autre peinture : terrasses extrudées, facettes, nuages à facettes. */
(function () {
  var K = window.MondeKit, U = K.util, f = U.f, mix = U.mix, rng = U.rng, esc = U.esc;
  var INK = '#3b2f55';
  var TOP = {
    home: ['#f3dfb0', '#bfe39a', '#aedb8a'],
    musique: ['#f6dccb', '#ead2f5', '#dcc4f2', '#cdb3ec', '#f6f1ff'],
    trail: ['#f2e2b6', '#c6e7a3', '#a8d793', '#c9c3b0', '#fafaf5'],
    plantes: ['#efe3bd', '#cdeab0', '#b2dd98', '#98d08c', '#eaf6dc'],
    inconnu: ['#e8e4f0', '#dcd8ea', '#d0cbe3', '#e9e6f2', '#f6f5fa']
  };
  var DOMC = { home: '#f08c7a', musique: '#9a7ce0', trail: '#e58a56', plantes: '#4f9a52', inconnu: '#a9a3c4' };
  function pastel(c) { return mix(c, '#ffffff', 0.2); }
  function shadeOf(c, v) { return v >= 0 ? mix(c, '#ffffff', v) : mix(c, '#4a3d6b', -v); }
  function P(x, y, z) { return [x, y * 0.62 - (z || 0)]; }
  function tierZ(t) { return t <= 0 ? 0 : 12 + 17 * (t - 1); }
  function pp(p) { return f(p[0]) + ' ' + f(p[1]); }
  function polyD(pts) { return 'M' + pts.map(pp).join('L') + 'Z'; }

  function cloud(x, y, r, seed, dense, bk) {
    var R = rng(seed), n = 9, base = [], top = [];
    for (var i = 0; i < n; i++) {
      var a = Math.PI + i * Math.PI / (n - 1);
      var rr = r * (0.82 + R() * 0.2) * (1 + 0.12 * Math.sin(i * 1.7 + seed));
      top.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * (0.55 + R() * 0.15)]);
    }
    base = [[x + r * 0.95, y], [x + r * 0.6, y + r * 0.22], [x - r * 0.55, y + r * 0.24], [x - r * 0.98, y]];
    var all = top.concat(base.slice(0)), c = [x - r * 0.1, y - r * 0.15], acc = bk || { l: '', m: '', d: '' };
    for (var j = 0; j < all.length; j++) {
      var p1 = all[j], p2 = all[(j + 1) % all.length], ang = Math.atan2((p1[1] + p2[1]) / 2 - y, (p1[0] + p2[0]) / 2 - x);
      var v = Math.cos(ang - Math.PI * 1.25);
      acc[v > 0.2 ? 'l' : v > -0.45 ? 'm' : 'd'] += 'M' + pp(c) + 'L' + pp(p1) + 'L' + pp(p2) + 'Z';
    }
    return bk ? acc : flush(acc, dense);
  }
  function flush(acc, dense) {
    var cols = { l: '#ffffff', m: dense ? '#f7f5fc' : '#f9f8fd', d: dense ? '#ebe7f6' : '#f0edf8' }, out = '';
    ['d', 'm', 'l'].forEach(function (k) { if (acc[k]) out += '<path d="' + acc[k] + '" fill="' + cols[k] + '" stroke="' + cols[k] + '" stroke-width=".8" stroke-linejoin="round"/>'; });
    return out;
  }
  function cone(ring, peak, z0, h, col, front) {
    var apex = P(peak[0], peak[1], z0 + h), bk = ['', '', ''], out = '';
    for (var m = 0; m < ring.length; m++) {
      var a1 = P(ring[m][0], ring[m][1], z0), a2 = P(ring[(m + 1) % ring.length][0], ring[(m + 1) % ring.length][1], z0);
      var an = Math.atan2((a1[1] + a2[1]) / 2 - apex[1], (a1[0] + a2[0]) / 2 - apex[0]);
      if (front && Math.sin(an) < -0.1) continue;
      var v = Math.cos(an + Math.PI * 0.8);
      bk[v > 0.3 ? 0 : v > -0.3 ? 1 : 2] += 'M' + pp(apex) + 'L' + pp(a1) + 'L' + pp(a2) + 'Z';
    }
    [0.08, -0.02, -0.1].forEach(function (v, i) { var c = shadeOf(col, v); if (bk[i]) out += '<path d="' + bk[i] + '" fill="' + c + '" stroke="' + c + '" stroke-width=".6" stroke-linejoin="round"/>'; });
    return out;
  }
  function ellD(cx, cy, rx, ry) { return 'M' + f(cx - rx) + ' ' + f(cy) + 'a' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(2 * rx) + ' 0a' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(-2 * rx) + ' 0Z'; }

  var A = {
    id: 'A', name: 'Diorama', islandPoints: 22,
    keys: { savoir: '#3a78dc', faire: '#1e9c62', vivre: '#e5a400', transmettre: '#dc4f97' },
    theme: {
      '--ui-bg': '#f6f1ea', '--ui-panel': 'rgba(255,255,255,.9)', '--ui-panel-solid': '#ffffff', '--ui-line': '#e4dcef', '--ui-fg': '#2f2540', '--ui-fg2': '#544a68',
      '--ui-fg3': '#6f6584', '--ui-accent': '#5b46c9', '--ui-accent-ink': '#ffffff', '--ui-radius': '20px', '--font-display': '"Fredoka", "Nunito", sans-serif',
      '--font-ui': '"Nunito", system-ui, sans-serif', '--map-bg': 'linear-gradient(180deg,#bfe0f0 0%,#a9dce4 35%,#9fd6dc 70%,#b6e4df 100%)',
      '--ui-shadow': '0 12px 30px -14px rgba(70,50,120,.45)', '--ui-chip': '#f5f1fb', '--ui-focus': '#5b46c9', '--ui-top': '#fffdfa'
    },
    project: P, tierZ: tierZ,
    css: function () {
      return '.mk-label{font-family:var(--font-display);font-weight:600;fill:#3b2f55;paint-order:stroke;stroke:#ffffff;stroke-width:5px;stroke-linejoin:round}' +
        '.mk-label-island{font-family:var(--font-display);font-weight:600;fill:#3b2f55;paint-order:stroke;stroke:#ffffff;stroke-width:7px;stroke-linejoin:round;letter-spacing:.01em}' +
        '.mk-label-fog{font-family:var(--font-display);font-weight:500;fill:#6a5f8c}.mk-label-q{font-family:var(--font-display);font-weight:600;fill:#5b46c9}' +
        '@keyframes mk-swell{0%,100%{opacity:.55}50%{opacity:1}}.mk-swell{animation:mk-swell 9s ease-in-out infinite}' +
        '@media (prefers-reduced-motion:reduce){.mk-swell{animation:none}}';
    },
    defs: function () {
      return '<linearGradient id="mkA-crease" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".34"/><stop offset=".49" stop-color="#ffffff" stop-opacity=".05"/><stop offset=".51" stop-color="#3b2f55" stop-opacity=".05"/><stop offset="1" stop-color="#3b2f55" stop-opacity=".2"/></linearGradient>' +
        '<radialGradient id="mkA-glow"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>';
    },
    paint: function (prims, ctx) {
      var self = this;
      return prims.map(function (p) {
        var tag = p[0], a = p[1], role = p[2], c = p[3] || '#ffffff', sw = a.sw || 1.6, at = U.attrs(a), g = U.geomOnly(a);
        var wrap = function (inner) { return '<g' + (a.cls ? ' class="' + a.cls + '"' : '') + (a.style ? ' style="' + a.style + '"' : '') + '>' + inner + '</g>'; };
        switch (role) {
          case 'group': return '<g' + at + '>' + self.paint(p[4], ctx) + '</g>';
          case 'flat': return '<' + tag + at + ' fill="' + pastel(c) + '"/>';
          case 'solid': return wrap('<' + tag + ' ' + g + ' fill="' + pastel(c) + '"/><' + tag + ' ' + g + ' fill="url(#mkA-crease)"/>');
          case 'line': return '<' + tag + at + ' fill="none" stroke="' + mix(pastel(c), INK, 0.18) + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>';
          case 'cable': return wrap('<' + tag + ' ' + g + ' fill="none" stroke="' + c + '" stroke-width="' + (sw * 1.4) + '" stroke-linecap="round"/>');
          case 'emit': return wrap('<' + tag + ' ' + g + ' fill="' + mix(c, '#ffffff', 0.3) + '" stroke="' + c + '" stroke-opacity=".35" stroke-width="4"/>');
          case 'glow': return '<' + tag + at + ' fill="' + c + '" fill-opacity=".2"/>';
          case 'dark': return '<' + tag + at + ' fill="' + INK + '"/>';
          case 'shine': return '<' + tag + at + ' fill="#ffffff"/>';
          case 'cheek': return '<' + tag + at + ' fill="' + c + '" fill-opacity=".55"/>';
          case 'shadow': return '<' + tag + at + ' fill="' + INK + '" fill-opacity=".14"/>';
          case 'text': return '<text' + at + ' fill="' + mix(c, '#000000', 0.1) + '">' + esc(p[4]) + '</text>';
        }
        return '';
      }).join('');
    },
    sea: function (o) {
      var R = rng(o.seed || 5), out = '';
      for (var i = 0; i < 120; i++) {
        var x = o.x + R() * o.w, y = (o.y + R() * o.h) * 0.62, w = 10 + R() * 18;
        out += '<path d="M' + f(x) + ' ' + f(y) + 'q' + f(w / 2) + ' -5 ' + f(w) + ' 0" fill="none" stroke="#ffffff" stroke-opacity="' + f(0.35 + R() * 0.3) + '" stroke-width="2" stroke-linecap="round"/>';
      }
      return '<g class="mk-sea">' + out + '</g>';
    },
    island: function (geo, o) {
      var dom = o.domain || 'inconnu', tops = TOP[dom] || TOP.inconnu, out = '', n = geo.rings.length, R = rng(geo.seed * 7 + 1);
      var rings = o.far ? geo.rings.map(function (r) { return r.filter(function (_, i) { return i % 2 === 0; }); }) : geo.rings;
      var shelf = U.scalePts(rings[0], 1.06, geo.cx, geo.cy).map(function (q) { return P(q[0], q[1], -16); });
      out += '<path d="' + polyD(shelf) + '" fill="#5aa9b9" fill-opacity=".28"/>';
      out += '<path d="' + polyD(rings[0].map(function (q) { return P(q[0], q[1], 0); })) + '" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="8" stroke-linejoin="round"/>';
      for (var k = 0; k < n; k++) {
        var pts = rings[k], zb = k === 0 ? -8 : tierZ(k), zt = tierZ(k + 1), top = tops[Math.min(k, tops.length - 1)], side = mix(top, '#7a6596', 0.3);
        var buckets = ['', '', '', ''];
        for (var i = 0; i < pts.length; i++) {
          var p1 = pts[i], p2 = pts[(i + 1) % pts.length], ex = p2[0] - p1[0], ey = p2[1] - p1[1], L = Math.hypot(ex, ey) || 1;
          var nx = ey / L, ny = -ex / L;
          if (ny < -0.15) continue;
          var v = nx * -0.45 + ny * 0.9, b = v > 0.75 ? 0 : v > 0.35 ? 1 : v > 0 ? 2 : 3;
          buckets[b] += 'M' + pp(P(p1[0], p1[1], zb)) + 'L' + pp(P(p2[0], p2[1], zb)) + 'L' + pp(P(p2[0], p2[1], zt)) + 'L' + pp(P(p1[0], p1[1], zt)) + 'Z';
        }
        var sc = [mix(side, '#ffffff', 0.18), side, mix(side, '#4a3d6b', 0.12), mix(side, '#4a3d6b', 0.24)];
        buckets.forEach(function (d, bi) { if (d) out += '<path d="' + d + '" fill="' + sc[bi] + '" stroke="' + sc[bi] + '" stroke-width=".6" stroke-linejoin="round"/>'; });
        var tp = pts.map(function (q) { return P(q[0], q[1], zt); }), c = U.centroid(tp), tb = ['', '', '', ''];
        for (var j = 0; j < tp.length; j++) {
          var q1 = tp[j], q2 = tp[(j + 1) % tp.length], ang = Math.atan2((q1[1] + q2[1]) / 2 - c[1], (q1[0] + q2[0]) / 2 - c[0]);
          var vv = Math.cos(ang + Math.PI * 0.75) + (R() - 0.5) * 0.7;
          tb[vv > 0.5 ? 0 : vv > 0 ? 1 : vv > -0.5 ? 2 : 3] += 'M' + pp(c) + 'L' + pp(q1) + 'L' + pp(q2) + 'Z';
        }
        [0.075, 0.03, -0.015, -0.055].forEach(function (v, bi) { var col = shadeOf(top, v); if (tb[bi]) out += '<path d="' + tb[bi] + '" fill="' + col + '" stroke="' + col + '" stroke-width=".7" stroke-linejoin="round"/>'; });
      }
      if (n > 2) {
        out += cone(rings[n - 1], geo.peak, tierZ(n), 46, tops[tops.length - 1], false);
      }
      return '<g class="mk-island">' + out + '</g>';
    },
    ghost: function (geo, o) {
      if (!geo.rings || geo.rings.length < 3) return '';
      var n = geo.rings.length, last = geo.rings[n - 1].filter(function (_, i) { return i % 2 === 0; }), lift = o.far ? 20 : 0, rings = '';
      // relief deviné : chaque palier dessiné en pointillé au-dessus de la mer de nuages, comme un contour sous la brume
      for (var k = 0; k < n - 1; k++) {
        var pts = geo.rings[k].filter(function (_, i) { return i % 2 === 0; }).map(function (q) { return P(q[0], q[1], tierZ(k + 1) + lift); });
        rings += '<path d="' + polyD(pts) + '" fill="none" stroke="' + (o.far ? '#b7b0d4' : '#a598d2') + '" stroke-width="' + (o.far ? 1.6 : 2) + '" stroke-dasharray="3 7" stroke-linecap="round" stroke-opacity="' + f(0.55 - k * 0.07) + '"/>';
      }
      return '<g class="mk-ghost">' + (o.rings === false ? '' : '<g class="mk-swell">' + rings + '</g>') + cone(last, geo.peak, tierZ(n) + lift, o.far ? 70 : 46, o.far ? '#e6e2f2' : '#f3eefc', true) + '</g>';
    },
    depthPath: function (pts) {
      var d = U.smooth(pts, false);
      return '<g class="mk-depth"><path d="' + d + '" fill="none" stroke="#ffffff" stroke-opacity=".8" stroke-width="7" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#d9b98a" stroke-width="3.2" stroke-dasharray="1 8" stroke-linecap="round"/></g>';
    },
    fogPuff: function (zone, o) {
      var R = rng(o.seed || 3), dense = zone !== 'brume', n = dense ? 3 : 2, acc = { l: '', m: '', d: '' }, sh = '';
      for (var i = 0; i < n; i++) {
        var x = o.x + (R() - 0.5) * o.r * 0.9, y = o.y - (dense ? 18 : 10) + (R() - 0.5) * o.r * 0.25, r = o.r * (dense ? 0.62 + R() * 0.3 : 0.5 + R() * 0.25);
        if (dense) sh += ellD(x, y + r * 0.75, r * 0.95, r * 0.22);
        cloud(x, y, r, o.seed * 3 + i, dense, acc);
      }
      return (sh ? '<path d="' + sh + '" fill="#4e7f99" fill-opacity=".14"/>' : '') + '<g' + (dense ? '' : ' opacity=".62"') + '>' + flush(acc, dense) + '</g>';
    },
    fogBank: function (puffs, o) {
      var layer = (o && o.layer) || 'back', rows = {}, keys = [];
      puffs.slice().sort(function (a, b) { return a[1] - b[1]; }).forEach(function (p, i) {
        var row = Math.floor(p[1] / 90);
        if (!rows[row]) { rows[row] = { acc: { l: '', m: '', d: '' }, sh: '' }; keys.push(row); }
        var rw = rows[row];
        if (layer === 'back') { rw.sh += ellD(p[0], p[1] + p[2] * 0.3, p[2] * 1.1, p[2] * 0.3); cloud(p[0], p[1], p[2] * 1.05, Math.round(p[0] * 7 + p[1]), true, rw.acc); }
        else if (i % 3 === 0) cloud(p[0] + p[2] * 0.2, p[1] - p[2] * 0.35, p[2] * 0.6, Math.round(p[0] + p[1] * 3), true, rw.acc);
      });
      return '<g class="mk-bank mk-bank-' + layer + '">' + keys.map(function (k, i) {
        var rw = rows[k]; return '<g class="mk-drift-' + (i % 3 + 1) + '">' + (rw.sh ? '<path d="' + rw.sh + '" fill="#4e7f99" fill-opacity=".1"/>' : '') + flush(rw.acc, true) + '</g>';
      }).join('') + '</g>';
    },
    fogLabel: function (o) {
      return '<g class="mk-foglabel" transform="translate(' + f(o.x) + ' ' + f(o.y) + ')"><text class="mk-label-fog" text-anchor="middle" font-size="' + (o.size || 30) + '">' + esc(o.text) + '</text>' +
        (o.sub ? '<text class="mk-label-fog" text-anchor="middle" y="' + f((o.size || 30) * 1.05) + '" font-size="' + f((o.size || 30) * 0.55) + '" style="font-family:var(--font-ui);font-weight:600">' + esc(o.sub) + '</text>' : '') + '</g>';
    },
    nodeMarker: function (o) {
      var col = DOMC[o.domain] || DOMC.home, keys = o.keys || {}, self = this;
      if (o.zone === 'known') {
        var ks = K.KEYS.filter(function (kk) { return keys[kk.id]; });
        var kd = ks.map(function (kk, i) {
          return '<g transform="translate(' + f((i - (ks.length - 1) / 2) * 11 - 4.2) + ' 4) scale(.42)"><rect x="-2" y="-2" width="24" height="24" rx="12" fill="#ffffff"/>' + K.keyIcon(kk.id, { got: true }).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>';
        }).join('');
        return '<ellipse cx="0" cy="1" rx="11" ry="4" fill="' + INK + '" fill-opacity=".18"/><path d="M0 0V-14" stroke="#8c7aa8" stroke-width="2.4"/>' +
          '<circle cy="-24" r="13" fill="#ffffff" stroke="' + col + '" stroke-width="3.4"/><circle cy="-24" r="5.6" fill="' + col + '"/>' + kd +
          (o.label ? '<text class="mk-label" y="' + (ks.length ? 28 : 18) + '" text-anchor="middle" font-size="16">' + esc(o.label) + '</text>' : '');
      }
      var lu = o.lueur;
      return (lu ? '<circle class="mk-lueur" cy="-24" r="30" fill="url(#mkA-glow)"/>' : '') + '<path d="M0 -4V-12" stroke="#b9b0d6" stroke-width="2" stroke-dasharray="2 2"/>' +
        '<circle cy="-24" r="13" fill="#ffffff" fill-opacity=".92" stroke="' + (lu ? '#e5a400' : '#a99bd0') + '" stroke-width="2.2" stroke-dasharray="4 3"/>' +
        '<text class="mk-label-q" y="-18" text-anchor="middle" font-size="17">?</text>' +
        (o.size ? '<text class="mk-label" y="6" text-anchor="middle" font-size="12" style="fill:#6f6584">≈ ' + o.size + '</text>' : '');
    },
    village: function (o) {
      var lvl = o.level || 1, roof = DOMC[o.domain] || DOMC.home, out = '';
      var sh = function (rx) { return '<ellipse cx="2" cy="1" rx="' + rx + '" ry="' + f(rx * 0.32) + '" fill="' + INK + '" fill-opacity=".16"/>'; };
      if (o.kind === 'plaisir') {
        var leaf = o.domain === 'musique' ? '#c7a6ee' : o.domain === 'trail' ? '#8fd07a' : o.domain === 'plantes' ? '#6cc46a' : '#f2a7b8', bloom = o.domain === 'musique' ? '#ff9ec9' : o.domain === 'plantes' ? '#ff8fb0' : '#ffd36e';
        if (o.pleasure) { var pk = Math.max(0, Math.min(1, (o.pleasure - 1) / 4)); leaf = mix(mix(leaf, '#c9c3b0', 0.45), leaf, pk); bloom = mix('#e6e0d8', bloom, pk); }
        if (lvl === 1) {
          out += sh(14) + '<ellipse cx="0" cy="-1" rx="14" ry="5" fill="#a7d08a"/>';
          [[-8, -4], [-2, -6], [5, -3], [9, -6], [1, -1]].forEach(function (q, i) { out += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="2.6" fill="' + (i % 2 ? bloom : leaf) + '"/>'; });
          return out;
        }
        var tree = function (x, s) {
          var h = 16 * s, r = 12 * s, cy = -h - r * 0.7;
          return '<path d="M' + f(x - 2 * s) + ' 0L' + f(x - 1.4 * s) + ' ' + f(-h) + 'L' + f(x + 1.4 * s) + ' ' + f(-h) + 'L' + f(x + 2 * s) + ' 0Z" fill="#b98e6a"/>' +
            '<path d="M' + f(x) + ' ' + f(cy - r) + 'L' + f(x - r) + ' ' + f(cy - r * 0.2) + 'L' + f(x - r * 0.7) + ' ' + f(cy + r * 0.8) + 'L' + f(x) + ' ' + f(cy + r * 0.5) + 'Z" fill="' + mix(leaf, '#ffffff', 0.25) + '"/>' +
            '<path d="M' + f(x) + ' ' + f(cy - r) + 'L' + f(x + r) + ' ' + f(cy - r * 0.1) + 'L' + f(x + r * 0.65) + ' ' + f(cy + r * 0.8) + 'L' + f(x) + ' ' + f(cy + r * 0.5) + 'Z" fill="' + mix(leaf, '#4a3d6b', 0.12) + '"/>' +
            '<path d="M' + f(x - r * 0.7) + ' ' + f(cy + r * 0.8) + 'L' + f(x) + ' ' + f(cy + r * 0.5) + 'L' + f(x + r * 0.65) + ' ' + f(cy + r * 0.8) + 'L' + f(x) + ' ' + f(cy + r * 1.05) + 'Z" fill="' + mix(leaf, '#4a3d6b', 0.22) + '"/>' +
            '<circle cx="' + f(x - r * 0.3) + '" cy="' + f(cy - r * 0.2) + '" r="' + f(2 * s) + '" fill="' + bloom + '"/><circle cx="' + f(x + r * 0.35) + '" cy="' + f(cy + r * 0.2) + '" r="' + f(1.8 * s) + '" fill="' + bloom + '"/>';
        };
        out += sh(lvl === 2 ? 14 : 24);
        out += lvl === 2 ? tree(0, 1) : tree(-12, 0.95) + tree(12, 0.9) + tree(0, 1.35);
        return out;
      }
      var w = [22, 30, 26][lvl - 1], h = [14, 18, 44][lvl - 1], d = w * 0.45, wall = '#fff6ea', side = '#ead9c6';
      out += sh(w * 0.85);
      out += '<path d="M' + (-w / 2) + ' 0V' + (-h) + 'H' + (w / 2) + 'V0Z" fill="' + wall + '"/>';
      out += '<path d="M' + (w / 2) + ' 0V' + (-h) + 'L' + f(w / 2 + d) + ' ' + f(-h - d * 0.5) + 'V' + f(-d * 0.5) + 'Z" fill="' + side + '"/>';
      var rh = w * 0.5;
      out += '<path d="M' + (-w / 2 - 3) + ' ' + (-h) + 'L0 ' + f(-h - rh) + 'L' + (w / 2 + 3) + ' ' + (-h) + 'Z" fill="' + mix(roof, '#ffffff', 0.15) + '"/>';
      out += '<path d="M0 ' + f(-h - rh) + 'L' + f(d) + ' ' + f(-h - rh - d * 0.5) + 'L' + f(w / 2 + d + 3) + ' ' + f(-h - d * 0.5) + 'L' + (w / 2 + 3) + ' ' + (-h) + 'Z" fill="' + mix(roof, '#4a3d6b', 0.15) + '"/>';
      out += '<rect x="-3.5" y="-9" width="7" height="9" rx="3" fill="' + INK + '" fill-opacity=".75"/>';
      if (lvl >= 2) out += '<rect x="' + (-w / 2 + 3) + '" y="' + (-h + 4) + '" width="5" height="5" rx="1" fill="#ffd27a"/><rect x="' + (w / 2 - 8) + '" y="' + (-h + 4) + '" width="5" height="5" rx="1" fill="#ffd27a"/>';
      if (lvl === 3) {
        out += '<rect x="-3" y="' + (-h + 14) + '" width="6" height="6" rx="1" fill="#ffd27a"/><rect x="-3" y="' + (-h + 26) + '" width="6" height="6" rx="1" fill="#ffd27a"/>';
        var tp = -h - rh;
        if (o.domain === 'plantes') out += '<path d="M0 ' + f(tp) + 'C-10 ' + f(tp - 8) + ' -8 ' + f(tp - 20) + ' 0 ' + f(tp - 22) + 'C8 ' + f(tp - 20) + ' 10 ' + f(tp - 8) + ' 0 ' + f(tp) + 'Z" fill="#6cc46a"/>';
        else out += o.domain === 'musique' ? '<path d="M0 ' + f(tp) + 'V' + f(tp - 14) + '" stroke="' + INK + '" stroke-width="1.6"/><circle cx="0" cy="' + f(tp - 15) + '" r="2.4" fill="#ff9ec9"/>' +
          [7, 12].map(function (r, i) { return '<path class="mk-breathe" style="animation-delay:' + (i * 0.6) + 's" d="M' + (-r) + ' ' + f(tp - 12 - r * 0.2) + 'Q0 ' + f(tp - 14 - r) + ' ' + r + ' ' + f(tp - 12 - r * 0.2) + '" fill="none" stroke="#9a7ce0" stroke-width="1.6"/>'; }).join('')
          : '<path d="M0 ' + f(tp) + 'V' + f(tp - 18) + '" stroke="' + INK + '" stroke-width="1.6"/><path d="M0 ' + f(tp - 18) + 'L14 ' + f(tp - 14) + 'L0 ' + f(tp - 10) + 'Z" fill="#e58a56"/>';
      }
      return out;
    },
    monument: function (o) {
      var out = '<ellipse cx="2" cy="1" rx="22" ry="6" fill="' + INK + '" fill-opacity=".16"/>';
      if (o.domain === 'musique') {
        out += '<path d="M-16 0L-12 -8H12L16 0Z" fill="#d8cdea"/>';
        for (var i = 0; i < 5; i++) {
          var y0 = -8 - i * 12, y1 = y0 - 12, w0 = 11 - i * 1.1, w1 = 11 - (i + 1) * 1.1;
          out += '<path d="M' + f(-w0) + ' ' + y0 + 'L' + f(-w1) + ' ' + y1 + 'L' + f(w1) + ' ' + y1 + 'L' + f(w0) + ' ' + y0 + 'Z" fill="' + (i % 2 ? '#9a7ce0' : '#fff6ea') + '"/>';
          out += '<path d="M0 ' + y0 + 'L0 ' + y1 + 'L' + f(w1) + ' ' + y1 + 'L' + f(w0) + ' ' + y0 + 'Z" fill="#4a3d6b" fill-opacity=".12"/>';
        }
        out += '<rect x="-7" y="-82" width="14" height="14" rx="2" fill="#fff1b0"/><path d="M-9 -82L0 -92L9 -82Z" fill="#9a7ce0"/>';
        out += [16, 26].map(function (r, i) { return '<ellipse class="mk-pulse" style="animation-delay:' + (i * 1.2) + 's" cx="0" cy="-75" rx="' + r + '" ry="' + f(r * 0.6) + '" fill="none" stroke="#c7a6ee" stroke-width="2"/>'; }).join('');
      } else if (o.domain === 'plantes') {
        out += '<path d="M-22 0V-26L0 -46L22 -26V0Z" fill="#e9f6f2" fill-opacity=".9"/><path d="M22 0V-26L32 -31V-5Z" fill="#cfe7df"/><path d="M0 -46L10 -51L32 -31L22 -26Z" fill="#dff1ea"/>' +
          '<path d="M-22 -26L0 -46L22 -26M-11 0V-36M0 0V-46M11 0V-36M-22 -13H22" fill="none" stroke="#8fb9ad" stroke-width="1.3"/>' +
          '<path d="M-16 0C-18 -10 -12 -18 -6 -20C-8 -12 -8 -6 -6 0Z" fill="#6cc46a"/><path d="M4 0C2 -14 10 -26 18 -26C14 -16 12 -8 12 0Z" fill="#4f9a52"/><circle cx="-6" cy="-24" r="3" fill="#ff8fb0"/>' +
          [14, 24].map(function (r, i) { return '<ellipse class="mk-pulse" style="animation-delay:' + (i * 1.2) + 's" cx="0" cy="-30" rx="' + r + '" ry="' + f(r * 0.6) + '" fill="none" stroke="#9ad7a0" stroke-width="2"/>'; }).join('');
      } else {
        [[0, -5, 20, 7, '#cfc6b8'], [-1, -15, 16, 6, '#e1d9cb'], [2, -25, 13, 5.5, '#cfc6b8'], [0, -34, 9.5, 5, '#e9e3d8'], [1, -41, 6, 4, '#d6cdbf']].forEach(function (s) {
          out += '<path d="M' + f(s[0] - s[2]) + ' ' + s[1] + 'L' + f(s[0] - s[2] * 0.5) + ' ' + f(s[1] - s[3]) + 'L' + f(s[0] + s[2] * 0.6) + ' ' + f(s[1] - s[3]) + 'L' + f(s[0] + s[2]) + ' ' + s[1] + 'L' + f(s[0] + s[2] * 0.5) + ' ' + f(s[1] + s[3] * 0.8) + 'L' + f(s[0] - s[2] * 0.6) + ' ' + f(s[1] + s[3] * 0.8) + 'Z" fill="' + s[4] + '"/>';
          out += '<path d="M' + f(s[0]) + ' ' + f(s[1] - s[3]) + 'L' + f(s[0] + s[2] * 0.6) + ' ' + f(s[1] - s[3]) + 'L' + f(s[0] + s[2]) + ' ' + s[1] + 'L' + f(s[0] + s[2] * 0.5) + ' ' + f(s[1] + s[3] * 0.8) + 'Z" fill="#4a3d6b" fill-opacity=".12"/>';
        });
        out += '<path d="M1 -45V-66" stroke="' + INK + '" stroke-width="1.6"/><path d="M1 -66L17 -61L1 -56Z" fill="#e58a56"/>';
      }
      return '<g class="mk-monument">' + out + '</g>';
    },
    roomBuilding: function (o) {
      var roof = DOMC[o.domain] || DOMC.home;
      return '<g class="mk-roomb"><ellipse cx="2" cy="1" rx="26" ry="7" fill="' + INK + '" fill-opacity=".16"/>' +
        '<path d="M-20 0V-22H20V0Z" fill="#fff6ea"/><path d="M20 0V-22L30 -27V-5Z" fill="#ead9c6"/>' +
        '<path d="M-24 -22L0 -40L24 -22Z" fill="' + mix(roof, '#ffffff', 0.15) + '"/><path d="M0 -40L10 -45L34 -27L24 -22Z" fill="' + mix(roof, '#4a3d6b', 0.15) + '"/>' +
        '<path d="M-6 0V-10C-6 -14 6 -14 6 -10V0Z" fill="#ffd27a"/><rect x="-13" y="-34" width="26" height="11" rx="5" fill="#ffffff" stroke="' + roof + '" stroke-width="1.5"/>' +
        '<text x="0" y="-25.8" text-anchor="middle" font-size="8.5" font-weight="700" style="font-family:var(--font-display)" fill="#3b2f55">P' + o.tier + '</text></g>';
    },
    label: function (text, o) {
      return '<text class="' + (o.cls || 'mk-label') + '" x="' + f(o.x) + '" y="' + f(o.y) + '" text-anchor="middle" font-size="' + (o.size || 18) + '">' + esc(text) + '</text>';
    }
  };
  K.use(A);

  window.DA = {
    letter: 'A', name: 'Diorama', fogStep: 120, lodScale: 1.8, fogLabelSize: 40, fogZ: 70, fitTopExtra: 40,
    sound: { pad: [130.8, 196, 261.6], wave: 'triangle', scale: [523.3, 587.3, 659.3, 784, 880, 1046.5], cutoff: 1100, delay: 0.18, feedback: 0.2 },
    css: ':root{--z-known:#5b46c9;--z-brume:#b8aee0;--z-brume-ink:#7d6fb0;--z-fog:#e9e5f3;--z-fog-ink:#a79ec4;--ui-accent-text:#4a37b0;--ui-chip-on:#efeafd;--title-weight:600;--num-weight:600;' +
      '--stage-bg:linear-gradient(180deg,#cfe9f5 0%,#bfe3ec 60%,#a9dce4 100%);--btn-shadow:0 10px 24px -10px rgba(91,70,201,.7)}' +
      'body{font-size:15.5px}.g-fog{background:repeating-linear-gradient(135deg,#e9e5f3 0 6px,#ddd7ee 6px 12px);box-shadow:inset 0 0 0 1px #cfc7e6}.g-brume{background:repeating-linear-gradient(90deg,#b8aee0 0 4px,#a497d6 4px 6px)}' +
      '.mk-chip{font-family:var(--font-ui);font-weight:600}.tab{font-weight:700}.top{box-shadow:0 1px 0 #efe8f6}' +
      '.stage .ico,.slot .ico{background:#eef6f8}',
    mark: function () {
      return '<svg class="brand-mark" viewBox="0 0 30 30" aria-hidden="true"><path d="M4 18L15 12L26 18L15 24Z" fill="#c6e7a3"/><path d="M4 18V21L15 27V24Z" fill="#c9a98a"/><path d="M26 18V21L15 27V24Z" fill="#b08c70"/>' +
        '<path d="M15 4L20 15H10Z" fill="#dcc4f2"/><path d="M15 4L20 15H15Z" fill="#b8a0e0"/><circle cx="22" cy="7" r="3" fill="#ffd27a"/></svg>';
    },
    pedestal: function () {
      var top = [[200, 250], [282, 262], [300, 276], [250, 292], [150, 292], [100, 276], [118, 262]];
      var c = [200, 274], tri = '';
      for (var i = 0; i < top.length; i++) {
        var a = top[i], b = top[(i + 1) % top.length], col = ['#c6e7a3', '#b8df92', '#aed889', '#c1e49c', '#b5dc90', '#cbe9a8', '#bde197'][i];
        tri += '<path d="M' + c[0] + ' ' + c[1] + 'L' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1] + 'Z" fill="' + col + '" stroke="' + col + '"/>';
      }
      return '<svg class="pedestal" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
        cloud(70, 90, 34, 3, true) + cloud(330, 60, 26, 5, true) + cloud(300, 150, 20, 9, false) +
        '<path d="M100 276L150 292L170 320L120 300Z" fill="#c9a98a"/><path d="M150 292L250 292L230 330L170 320Z" fill="#b8967a"/><path d="M250 292L300 276L280 300L230 330Z" fill="#a8866b"/>' +
        '<path d="M170 320L230 330L205 360Z" fill="#9a7a62"/>' + tri + '<ellipse cx="200" cy="300" rx="120" ry="10" fill="#3b2f55" fill-opacity=".08"/></svg>';
    }
  };
})();
