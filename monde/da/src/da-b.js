/* Direction B · Portulan. Peintre gravure et aquarelle de carte ancienne.
   Même géométrie que kit.js : côtes à l'encre, lignes de rivage, collines hachurées,
   terra incognita en nuées gravées, côtes devinées en pointillé. */
(function () {
  var K = window.MondeKit, U = K.util, f = U.f, mix = U.mix, rng = U.rng, esc = U.esc;
  var INK = '#2e2216', PAPER = '#f1e4c6';
  var LAND = {
    home: ['#e6cf96', '#bfd58c', '#b3cf82'],
    musique: ['#e9c99c', '#e2b3a2', '#d6a0a4', '#c89bb0', '#e6dbe0'],
    trail: ['#e5cf96', '#bcd38b', '#a6c67f', '#c6ba92', '#e2dccb'],
    inconnu: ['#e6d9b8', '#e0d3b2', '#dacdab', '#d6c9a8', '#e3dbc6']
  };
  var DOMC = { home: '#b5573f', musique: '#8e3f5c', trail: '#4f6f2e', inconnu: '#7a6448' };
  function wash(c) { return mix(U.desat(c, 0.3), PAPER, 0.28); }
  function pp(p) { return f(p[0]) + ' ' + f(p[1]); }
  function scallop(cx, cy, rx, ry, seed, n) {
    var R = rng(seed), pts = [];
    n = n || 9;
    for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; pts.push([cx + Math.cos(a) * rx * (0.85 + R() * 0.25), cy + Math.sin(a) * ry * (0.85 + R() * 0.25)]); }
    var d = 'M' + pp(pts[0]);
    for (var j = 0; j < n; j++) {
      var p1 = pts[j], p2 = pts[(j + 1) % n], mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
      var ox = mx - cx, oy = my - cy, L = Math.hypot(ox, oy) || 1, bump = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 0.55;
      d += 'Q' + f(mx + ox / L * bump) + ' ' + f(my + oy / L * bump) + ' ' + pp(p2);
    }
    return d + 'Z';
  }
  function hill(x, y, s, col) {
    var w = s, h = s * 0.85;
    return '<path d="M' + f(x - w) + ' ' + f(y) + 'C' + f(x - w * 0.5) + ' ' + f(y - h * 0.4) + ' ' + f(x - w * 0.25) + ' ' + f(y - h) + ' ' + f(x) + ' ' + f(y - h) + 'C' + f(x + w * 0.3) + ' ' + f(y - h) + ' ' + f(x + w * 0.5) + ' ' + f(y - h * 0.4) + ' ' + f(x + w) + ' ' + f(y) + '" fill="' + col + '" stroke="' + INK + '" stroke-width="1.1" stroke-linecap="round"/>' +
      '<path d="M' + f(x + w * 0.15) + ' ' + f(y - h * 0.8) + 'L' + f(x + w * 0.05) + ' ' + f(y - h * 0.2) + 'M' + f(x + w * 0.38) + ' ' + f(y - h * 0.62) + 'L' + f(x + w * 0.28) + ' ' + f(y - h * 0.1) + 'M' + f(x + w * 0.6) + ' ' + f(y - h * 0.38) + 'L' + f(x + w * 0.52) + ' ' + f(y - h * 0.02) + '" stroke="' + INK + '" stroke-width=".8" stroke-opacity=".7"/>';
  }
  function tree(x, y, s, col) {
    return '<path d="M' + f(x) + ' ' + f(y) + 'V' + f(y - s * 0.6) + '" stroke="' + INK + '" stroke-width=".9"/><path d="' + scallop(x, y - s * 1.05, s * 0.55, s * 0.55, Math.round(x * 3 + y), 6) + '" fill="' + col + '" stroke="' + INK + '" stroke-width=".9"/>';
  }

  var B = {
    id: 'B', name: 'Portulan', islandPoints: 48,
    keys: { savoir: '#2c5d9e', faire: '#3f7d3a', vivre: '#c39013', transmettre: '#a8406e' },
    theme: {
      '--ui-bg': '#efe4c8', '--ui-panel': 'rgba(246,238,219,.94)', '--ui-panel-solid': '#f6eedb', '--ui-line': '#c4ae86', '--ui-fg': '#2e2216', '--ui-fg2': '#54412b',
      '--ui-fg3': '#6e5a40', '--ui-accent': '#8e2f1c', '--ui-accent-ink': '#fbf3e2', '--ui-radius': '6px', '--font-display': '"IM Fell French Canon", Georgia, serif',
      '--font-ui': '"EB Garamond", Georgia, serif', '--map-bg': 'radial-gradient(ellipse at 50% 45%, #f4e9cd 0%, #ecddb6 62%, #dcc594 100%)',
      '--ui-shadow': '0 8px 22px -12px rgba(60,40,15,.55)', '--ui-chip': 'rgba(255,250,236,.75)', '--ui-focus': '#8e2f1c', '--ui-top': '#f3e8cd'
    },
    project: function (x, y) { return [x, y]; }, tierZ: function () { return 0; },
    css: function () {
      return '.mk-label{font-family:var(--font-ui);font-style:italic;font-weight:500;fill:#2e2216;paint-order:stroke;stroke:#f1e4c6;stroke-width:5px;stroke-linejoin:round}' +
        '.mk-label-island{font-family:var(--font-display);fill:#2e2216;letter-spacing:.08em;paint-order:stroke;stroke:#f1e4c6;stroke-width:6px;stroke-linejoin:round}' +
        '.mk-label-fog{font-family:var(--font-display);fill:#4a3826}.mk-label-q{font-family:var(--font-display);fill:#2e2216}';
    },
    defs: function () {
      return '<pattern id="mkB-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="5" stroke="#4a3826" stroke-width=".7" stroke-opacity=".55"/></pattern>' +
        '<pattern id="mkB-hatch2" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="7" stroke="#4a3826" stroke-width=".6" stroke-opacity=".35"/></pattern>' +
        '<linearGradient id="mkB-shadeG" x1="0" y1="0" x2="1" y2="1"><stop offset=".45" stop-color="#000"/><stop offset=".75" stop-color="#fff"/></linearGradient>' +
        '<mask id="mkB-shade" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#mkB-shadeG)"/></mask>' +
        '<filter id="mkB-wc" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>' +
        '<radialGradient id="mkB-glow"><stop offset="0" stop-color="#f2c94c" stop-opacity=".55"/><stop offset="1" stop-color="#f2c94c" stop-opacity="0"/></radialGradient>';
    },
    paint: function (prims, ctx) {
      var self = this, room = ctx && ctx.depth === 'room';
      return prims.map(function (p) {
        var tag = p[0], a = p[1], role = p[2], c = p[3] || '#ffffff', sw = a.sw || 1.6, at = U.attrs(a), g = U.geomOnly(a);
        var wrap = function (inner) { return '<g' + (a.cls ? ' class="' + a.cls + '"' : '') + (a.style ? ' style="' + a.style + '"' : '') + '>' + inner + '</g>'; };
        switch (role) {
          case 'group': return '<g' + at + '>' + self.paint(p[4], ctx) + '</g>';
          case 'flat': return '<' + tag + at + ' fill="' + wash(c) + '"' + (room ? '' : ' stroke="' + INK + '" stroke-width=".7" stroke-opacity=".55"') + '/>';
          case 'solid': return wrap('<g transform="translate(1.3 1)"><' + tag + ' ' + g + ' fill="' + wash(c) + '" fill-opacity=".95" filter="url(#mkB-wc)"/></g>' +
            ((room || a.h) && tag !== 'circle' ? '<' + tag + ' ' + g + ' fill="url(#mkB-hatch)" mask="url(#mkB-shade)"/>' : '') +
            '<' + tag + ' ' + g + ' fill="none" stroke="' + INK + '" stroke-width="' + Math.min(sw, 1.4) + '" stroke-linejoin="round"/>');
          case 'line': return '<' + tag + at + ' fill="none" stroke="' + mix(c, INK, 0.55) + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>';
          case 'cable': return wrap('<' + tag + ' ' + g + ' fill="none" stroke="' + mix(c, INK, 0.15) + '" stroke-width="' + (sw * 1.3) + '" stroke-linecap="round"/>');
          case 'emit':
            var rays = '';
            if (tag === 'circle' && a.r >= 4) for (var i = 0; i < 8; i++) { var an = i * Math.PI / 4, r1 = a.r * 1.5, r2 = a.r * 2.1; rays += '<path d="M' + f(a.cx + Math.cos(an) * r1) + ' ' + f(a.cy + Math.sin(an) * r1) + 'L' + f(a.cx + Math.cos(an) * r2) + ' ' + f(a.cy + Math.sin(an) * r2) + '" stroke="' + INK + '" stroke-width=".8"/>'; }
            return wrap('<' + tag + ' ' + g + ' fill="' + mix(c, '#fff6d8', 0.2) + '" stroke="' + INK + '" stroke-width=".9"/>' + rays);
          case 'glow': return '<' + tag + at + ' fill="' + wash(c) + '" fill-opacity=".35"/>';
          case 'dark': return '<' + tag + at + ' fill="' + INK + '"/>';
          case 'shine': return '<' + tag + at + ' fill="' + PAPER + '"/>';
          case 'cheek': return '<' + tag + at + ' fill="' + c + '" fill-opacity=".45"/>';
          case 'shadow': return '<' + tag + at + ' fill="' + INK + '" fill-opacity=".12"/>';
          case 'text': return '<text' + at + ' fill="' + mix(c, INK, 0.3) + '">' + esc(p[4]) + '</text>';
        }
        return '';
      }).join('');
    },
    sea: function (o) {
      var R = rng(o.seed || 5), out = '', cx = 240, cy = 1010;
      for (var i = 0; i < 32; i++) {
        var a = i * Math.PI / 16, L = 2600;
        out += '<path d="M' + cx + ' ' + cy + 'L' + f(cx + Math.cos(a) * L) + ' ' + f(cy + Math.sin(a) * L) + '" stroke="' + (i % 4 === 0 ? '#8e2f1c' : INK) + '" stroke-opacity="' + (i % 4 === 0 ? 0.28 : 0.13) + '" stroke-width="' + (i % 4 === 0 ? 1.4 : 0.9) + '"/>';
      }
      for (var j = 0; j < 90; j++) {
        var x = o.x + R() * o.w, y = o.y + R() * o.h, w = 10 + R() * 14;
        out += '<path d="M' + f(x) + ' ' + f(y) + 'q' + f(w / 4) + ' -3 ' + f(w / 2) + ' 0t' + f(w / 2) + ' 0" fill="none" stroke="' + INK + '" stroke-opacity=".35" stroke-width="1"/>';
      }
      var rose = '<g transform="translate(' + cx + ' ' + cy + ')"><circle r="62" fill="' + PAPER + '" fill-opacity=".7" stroke="' + INK + '" stroke-width="1.2"/><circle r="56" fill="none" stroke="' + INK + '" stroke-width=".6"/>';
      for (var k = 0; k < 16; k++) {
        var an = k * Math.PI / 8 - Math.PI / 2, long = k % 4 === 0 ? 58 : k % 2 === 0 ? 40 : 26, wd = k % 4 === 0 ? 9 : 6;
        var tip = [Math.cos(an) * long, Math.sin(an) * long], l = [Math.cos(an - Math.PI / 2) * wd, Math.sin(an - Math.PI / 2) * wd], r = [Math.cos(an + Math.PI / 2) * wd, Math.sin(an + Math.PI / 2) * wd];
        rose += '<path d="M0 0L' + pp(l) + 'L' + pp(tip) + 'Z" fill="' + (k % 4 === 0 ? '#8e2f1c' : PAPER) + '" stroke="' + INK + '" stroke-width=".8"/><path d="M0 0L' + pp(r) + 'L' + pp(tip) + 'Z" fill="' + (k % 4 === 0 ? PAPER : INK) + '" fill-opacity="' + (k % 4 === 0 ? 1 : 0.75) + '" stroke="' + INK + '" stroke-width=".8"/>';
      }
      rose += '<circle r="5" fill="' + INK + '"/><text y="-68" text-anchor="middle" font-size="18" style="font-family:var(--font-display)" fill="' + INK + '">N</text></g>';
      var ship = '<g transform="translate(470 905) scale(1.15)"><path d="M-26 0Q0 12 26 0L20 8Q0 14 -20 8Z" fill="#c9a26a" stroke="' + INK + '" stroke-width="1.1"/><path d="M0 0V-44" stroke="' + INK + '" stroke-width="1.2"/>' +
        '<path d="M2 -42Q22 -30 4 -8Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1"/><path d="M-2 -38Q-18 -26 -3 -10Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1"/><path d="M0 -44L10 -48L0 -50Z" fill="#8e2f1c"/>' +
        '<path d="M-34 10q6 -3 12 0t12 0M14 12q6 -3 12 0t12 0" fill="none" stroke="' + INK + '" stroke-width=".9"/></g>';
      return '<g class="mk-sea">' + out + rose + ship + '</g>';
    },
    island: function (geo, o) {
      var dom = o.domain || 'inconnu', land = LAND[dom] || LAND.inconnu, out = '', n = geo.rings.length, R = rng(geo.seed * 5 + 2);
      [1.035, 1.075, 1.125, 1.19].forEach(function (s, i) {
        out += '<path d="' + U.smooth(U.scalePts(geo.rings[0], s, geo.cx, geo.cy)) + '" fill="none" stroke="' + INK + '" stroke-opacity="' + [0.5, 0.36, 0.24, 0.14][i] + '" stroke-width="' + (i ? 0.8 : 1) + '"/>';
      });
      if (o.far) return '<g class="mk-island">' + out + '<path d="' + U.smooth(geo.rings[0]) + '" fill="' + land[0] + '" stroke="' + INK + '" stroke-width="1.4"/></g>';
      geo.rings.forEach(function (r, k) {
        out += '<path d="' + U.smooth(r) + '" fill="' + land[Math.min(k, land.length - 1)] + '"' + (k ? ' stroke="' + INK + '" stroke-opacity=".22" stroke-width=".8" stroke-dasharray="1 4"' : '') + '/>';
      });
      out += '<path d="' + U.smooth(U.scalePts(geo.rings[0], 0.97, geo.cx, geo.cy)) + '" fill="none" stroke="' + INK + '" stroke-opacity=".25" stroke-width="5" stroke-dasharray="1 3"/>';
      out += '<path d="' + U.smooth(geo.rings[0]) + '" fill="none" stroke="' + INK + '" stroke-width="1.9" stroke-linejoin="round"/>';
      var glyphs = [];
      if (n > 2) {
        for (var t = 1; t <= n; t++) {
          var step = 46 - t * 4;
          for (var a = R() * step; a < 360; a += step + R() * 8) {
            var p = geo.band(t, a, 0.35 + R() * 0.3);
            if (dom === 'trail' && t <= 2 && R() < 0.75) glyphs.push([p[1], tree(p[0], p[1], 8 + R() * 3, wash('#7da35a'))]);
            else if (t >= 2 || R() < 0.4) glyphs.push([p[1], hill(p[0], p[1], 9 + t * 3.5 + R() * 4, wash(land[Math.min(t, land.length - 1)]))]);
          }
        }
        glyphs.push([geo.peak[1] + 10, hill(geo.peak[0], geo.peak[1] + 10, 34, '#e9e2d4')]);
      } else {
        for (var q = 0; q < 6; q++) { var hp = geo.band(1, q * 60 + R() * 30, 0.2 + R() * 0.2); glyphs.push([hp[1], tree(hp[0], hp[1], 7 + R() * 2, wash('#8bb26a'))]); }
      }
      glyphs.sort(function (x, y) { return x[0] - y[0]; });
      out += glyphs.map(function (g) { return g[1]; }).join('');
      return '<g class="mk-island">' + out + '</g>';
    },
    ghost: function (geo, o) {
      return '<g class="mk-ghost"><path d="' + U.smooth(geo.rings[0]) + '" fill="none" stroke="' + INK + '" stroke-opacity="' + (o.far ? 0.5 : 0.42) + '" stroke-width="1.5" stroke-dasharray="2 6" stroke-linecap="round"/></g>';
    },
    depthPath: function (pts) {
      return '<g class="mk-depth"><path d="' + U.smooth(pts, false) + '" fill="none" stroke="#8e2f1c" stroke-width="2" stroke-dasharray="6 5" stroke-linecap="round"/></g>';
    },
    fogPuff: function (zone, o) {
      var R = rng(o.seed || 3), out = '', dense = zone !== 'brume', n = dense ? 3 : 2;
      for (var i = 0; i < n; i++) {
        var x = o.x + (R() - 0.5) * o.r * 0.8, y = o.y + (R() - 0.5) * o.r * 0.4, rx = o.r * (0.6 + R() * 0.3), ry = rx * 0.62, d = scallop(x, y, rx, ry, o.seed * 7 + i, 8);
        if (dense) out += '<path d="' + d + '" fill="#efe2c1"/><path d="' + d + '" fill="url(#mkB-hatch)"/><path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="1.1"/>';
        else out += '<path d="' + d + '" fill="#d9d0bf" fill-opacity=".38"/><path d="' + d + '" fill="none" stroke="' + INK + '" stroke-opacity=".45" stroke-width=".9" stroke-dasharray="1.5 3.5"/>';
      }
      return out;
    },
    fogBank: function (puffs, o) {
      var layer = (o && o.layer) || 'back', groups = ['', '', ''];
      puffs.slice().sort(function (a, b) { return a[1] - b[1]; }).forEach(function (p, i) {
        var g = i % 3;
        if (layer === 'back') { var d = scallop(p[0], p[1], p[2] * 0.95, p[2] * 0.62, i * 13 + 5, 9); groups[g] += '<path d="' + d + '" fill="#eee0bd"/><path d="' + d + '" fill="url(#mkB-hatch' + (i % 2 ? '' : '2') + ')"/><path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="1.15" stroke-opacity=".85"/>'; }
        else if (i % 4 === 0) { var d2 = scallop(p[0] + p[2] * 0.15, p[1] - p[2] * 0.25, p[2] * 0.5, p[2] * 0.32, i * 7 + 1, 7); groups[g] += '<path d="' + d2 + '" fill="#f4e8c9"/><path d="' + d2 + '" fill="none" stroke="' + INK + '" stroke-width="1"/>'; }
      });
      return '<g class="mk-bank mk-bank-' + layer + '">' + groups.map(function (g, i) { return '<g class="mk-drift-' + (i + 1) + '">' + g + '</g>'; }).join('') + '</g>';
    },
    fogLabel: function (o) {
      var s = o.size || 30;
      return '<g class="mk-foglabel" transform="translate(' + f(o.x) + ' ' + f(o.y) + ')"><path d="' + scallop(0, -s * 0.05, s * 5.6, s * 1.75, 9, 12) + '" fill="#f4e8c9" stroke="' + INK + '" stroke-width="1.2"/>' +
        '<text class="mk-label-fog" text-anchor="middle" y="' + f(-s * 0.25) + '" font-size="' + f(s * 1.15) + '" style="font-style:italic;letter-spacing:.06em">Terra incognita</text>' +
        '<text class="mk-label-fog" text-anchor="middle" y="' + f(s * 0.78) + '" font-size="' + f(s * 0.62) + '" style="font-family:var(--font-ui);font-variant-numeric:lining-nums">' + esc(o.text) + '</text></g>';
    },
    nodeMarker: function (o) {
      var col = DOMC[o.domain] || DOMC.home, keys = o.keys || {};
      if (o.zone === 'known') {
        var ks = K.KEYS.filter(function (kk) { return keys[kk.id]; });
        var kd = ks.map(function (kk, i) { return '<g transform="translate(' + f((i - (ks.length - 1) / 2) * 11 - 4.2) + ' 13) scale(.42)">' + K.keyIcon(kk.id, { got: true }).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>'; }).join('');
        return '<circle r="11" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1.5"/><circle r="7" fill="' + wash(col) + '" stroke="' + INK + '" stroke-width=".8"/><circle r="2.4" fill="' + INK + '"/>' +
          '<path d="M0 -11V-24" stroke="' + INK + '" stroke-width="1.1"/><path d="M0 -24L11 -21L0 -18Z" fill="' + col + '" stroke="' + INK + '" stroke-width=".7"/>' + kd +
          (o.label ? '<text class="mk-label" y="' + (ks.length ? 38 : 28) + '" text-anchor="middle" font-size="17">' + esc(o.label) + '</text>' : '');
      }
      var lu = o.lueur, star = '';
      if (lu) { for (var i = 0; i < 8; i++) { var an = i * Math.PI / 4; star += 'L' + f(Math.cos(an) * (i % 2 ? 9 : 21)) + ' ' + f(Math.sin(an) * (i % 2 ? 9 : 21)); } star = '<path class="mk-lueur" d="M' + star.slice(1) + 'Z" fill="#e8b93a" fill-opacity=".55" stroke="' + INK + '" stroke-width=".8"/>'; }
      return star + '<circle r="12" fill="' + PAPER + '" fill-opacity=".75" stroke="' + INK + '" stroke-width="1.2" stroke-dasharray="1.6 3"/>' +
        '<text class="mk-label-q" y="6" text-anchor="middle" font-size="18" style="font-style:italic">?</text>' +
        (o.size ? '<text class="mk-label" y="29" text-anchor="middle" font-size="12.5">≈ ' + o.size + '</text>' : '');
    },
    village: function (o) {
      var lvl = o.level || 1, roof = DOMC[o.domain] || DOMC.home, out = '';
      if (o.kind === 'plaisir') {
        var leaf = o.domain === 'musique' ? '#b78aa8' : o.domain === 'trail' ? '#7da35a' : '#c98a8a';
        if (lvl === 1) { [[-8, 0], [0, -3], [8, 0], [-3, 3], [5, 3]].forEach(function (q, i) { out += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="2.6" fill="' + wash(i % 2 ? '#e0a33a' : leaf) + '" stroke="' + INK + '" stroke-width=".7"/>'; }); return out; }
        if (lvl === 2) return tree(0, 0, 14, wash(leaf));
        return tree(-11, 2, 12, wash(leaf)) + tree(11, 2, 12, wash(leaf)) + tree(0, 0, 18, wash(leaf));
      }
      var w = [20, 28, 22][lvl - 1], h = [12, 15, 40][lvl - 1];
      out += '<path d="M' + (-w / 2) + ' 0V' + (-h) + 'H' + (w / 2) + 'V0Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1.2"/>';
      out += '<path d="M' + (-w / 2 - 3) + ' ' + (-h) + 'L0 ' + f(-h - w * 0.55) + 'L' + (w / 2 + 3) + ' ' + (-h) + 'Z" fill="' + wash(roof) + '" stroke="' + INK + '" stroke-width="1.2"/>';
      out += '<path d="M0 ' + f(-h - w * 0.55) + 'L' + (w / 2 + 3) + ' ' + (-h) + 'L' + f(w * 0.1) + ' ' + (-h) + 'Z" fill="url(#mkB-hatch)"/>';
      out += '<path d="M-3 0V-7H3V0" fill="' + INK + '"/>';
      if (lvl >= 2) out += '<rect x="' + (-w / 2 + 3) + '" y="' + (-h + 3) + '" width="4" height="4" fill="' + INK + '"/><rect x="' + (w / 2 - 7) + '" y="' + (-h + 3) + '" width="4" height="4" fill="' + INK + '"/>';
      if (lvl === 3) {
        var tp = -h - w * 0.55;
        out += '<rect x="-2.5" y="' + (-h + 12) + '" width="5" height="6" fill="' + INK + '"/><rect x="-2.5" y="' + (-h + 24) + '" width="5" height="6" fill="' + INK + '"/>';
        out += '<path d="M0 ' + f(tp) + 'V' + f(tp - 16) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 ' + f(tp - 16) + 'L13 ' + f(tp - 12) + 'L0 ' + f(tp - 8) + 'Z" fill="' + wash(roof) + '" stroke="' + INK + '" stroke-width=".8"/>';
      }
      return out;
    },
    monument: function (o) {
      var out = '';
      if (o.domain === 'musique') {
        out += '<path d="M-12 0L-7 -62H7L12 0Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M2 -62L7 -62L12 0L5 0Z" fill="url(#mkB-hatch)"/>';
        out += '<path d="M-10 -20H10M-8.5 -40H8.5" stroke="' + INK + '" stroke-width=".9"/><rect x="-8" y="-74" width="16" height="12" fill="#f2d27a" stroke="' + INK + '" stroke-width="1.1"/><path d="M-11 -74L0 -86L11 -74Z" fill="' + wash('#8e3f5c') + '" stroke="' + INK + '" stroke-width="1.1"/>';
        for (var i = 0; i < 10; i++) { var an = i * Math.PI / 5; out += '<path d="M' + f(Math.cos(an) * 14) + ' ' + f(-68 + Math.sin(an) * 14) + 'L' + f(Math.cos(an) * 22) + ' ' + f(-68 + Math.sin(an) * 22) + '" stroke="' + INK + '" stroke-width=".9"/>'; }
      } else {
        [[0, -5, 20, 7], [-2, -16, 16, 6], [2, -26, 13, 5.5], [-1, -35, 9.5, 5], [1, -42, 6, 4]].forEach(function (s) {
          out += '<ellipse cx="' + s[0] + '" cy="' + s[1] + '" rx="' + s[2] + '" ry="' + s[3] + '" fill="#e2d8c2" stroke="' + INK + '" stroke-width="1.1"/><path d="M' + (s[0]) + ' ' + (s[1] - s[3]) + 'A' + s[2] + ' ' + s[3] + ' 0 0 1 ' + (s[0] + s[2]) + ' ' + s[1] + 'L' + s[0] + ' ' + s[1] + 'Z" fill="url(#mkB-hatch)"/>';
        });
        out += '<path d="M1 -46V-66" stroke="' + INK + '" stroke-width="1.2"/><path d="M1 -66L16 -62L1 -58Z" fill="' + wash('#4f6f2e') + '" stroke="' + INK + '" stroke-width=".8"/>';
      }
      return '<g class="mk-monument">' + out + '</g>';
    },
    roomBuilding: function (o) {
      var roof = DOMC[o.domain] || DOMC.home;
      return '<g class="mk-roomb"><path d="M-20 0V-22H20V0Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M-24 -22L0 -40L24 -22Z" fill="' + wash(roof) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
        '<path d="M0 -40L24 -22H4Z" fill="url(#mkB-hatch)"/><path d="M-5 0V-10C-5 -14 5 -14 5 -10V0Z" fill="' + INK + '"/>' +
        '<path d="M-14 -33H14V-24H-14Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width=".9"/><text x="0" y="-25.8" text-anchor="middle" font-size="9" style="font-family:var(--font-display)" fill="' + INK + '">P' + o.tier + '</text></g>';
    },
    label: function (text, o) {
      return '<text class="' + (o.cls || 'mk-label') + '" x="' + f(o.x) + '" y="' + f(o.y) + '" text-anchor="middle" font-size="' + (o.size || 18) + '">' + esc(text) + '</text>';
    }
  };
  K.use(B);

  window.DA = {
    letter: 'B', name: 'Portulan', fogStep: 125, fogLabelSize: 30, lodScale: 0.95,
    sound: { pad: [110, 164.8, 220], wave: 'triangle', scale: [880, 987.8, 1174.7, 1318.5, 1568, 1760], cutoff: 1300, delay: 0.22, feedback: 0.25 },
    css: ':root{--z-known:#8e2f1c;--z-brume:#cbbf9f;--z-brume-ink:#54412b;--z-fog:#e6d6ae;--z-fog-ink:#6e5a40;--ui-accent-text:#8e2f1c;--ui-chip-on:#f1e1c0;--num-weight:400;' +
      '--stage-bg:radial-gradient(ellipse at 50% 60%,#f4e9cd 0%,#ead9b0 70%,#d9c391 100%);--btn-shadow:0 6px 16px -8px rgba(60,30,10,.6);--mk-trust-ink:#f6eedb}' +
      'body{font-size:16.5px;font-variant-numeric:lining-nums}.gauge-l b{font-family:var(--font-ui);font-weight:600;font-size:20px}.brand-t span,.gauge-k,.sheet-k,.stage-top,.slot b,.ticks,.live small{font-size:13px}.brand-t b{font-size:19px}' +
      '.g-fog{background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%276%27 height=%276%27%3E%3Cpath d=%27M0 6L6 0%27 stroke=%27%236e5a40%27 stroke-width=%27.8%27/%3E%3C/svg%3E") #e6d6ae;box-shadow:inset 0 0 0 1px #6e5a40}' +
      '.g-brume{background:#cbbf9f;box-shadow:inset 0 0 0 1px #8a7656}.g-known{background:#8e2f1c}' +
      '.gauge,.sheet,.toast,.sigcard,.scene,.stage,.slot,.animal,.resident,.btn,.ibtn,.seg{box-shadow:none}' +
      '.gauge,.sheet,.toast,.sigcard{outline:1px solid #c4ae86;outline-offset:-5px}' +
      '.btn{border-radius:4px}.btn-p{letter-spacing:.02em}.mk-chip,.mk-trust{font-family:var(--font-ui);font-size:14px}' +
      '.sheet h2,.room-t h2,.av-name b{letter-spacing:.02em}.stage .ico,.slot .ico{background:#f6eedb;border:1px solid #c4ae86}' +
      '.map-wrap::after{content:"";position:absolute;inset:0;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.9%27 numOctaves=%272%27/%3E%3CfeColorMatrix values=%270 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .12 0 0 0 .09 0%27/%3E%3C/filter%3E%3Crect width=%27160%27 height=%27160%27 filter=%27url(%23n)%27/%3E%3C/svg%3E");box-shadow:inset 0 0 120px rgba(120,80,30,.35)}',
    mark: function () {
      return '<svg class="brand-mark" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13.5" fill="#f6eedb" stroke="#2e2216"/>' +
        '<path d="M15 3L17 15L15 27L13 15Z" fill="#8e2f1c" stroke="#2e2216" stroke-width=".6"/><path d="M3 15L15 13L27 15L15 17Z" fill="#f6eedb" stroke="#2e2216" stroke-width=".6"/><circle cx="15" cy="15" r="1.6" fill="#2e2216"/></svg>';
    },
    pedestal: function () {
      var g = K.islandGeo({ cx: 200, cy: 272, rx: 140, ry: 26, tiers: 2, seed: 8, n: 40 }), out = '';
      [1.06, 1.14, 1.24].forEach(function (s, i) { out += '<path d="' + U.smooth(U.scalePts(g.rings[0], s, 200, 272)) + '" fill="none" stroke="#2e2216" stroke-opacity="' + [0.45, 0.3, 0.18][i] + '" stroke-width=".9"/>'; });
      out += '<path d="' + U.smooth(g.rings[0]) + '" fill="#e6dbb0" stroke="#2e2216" stroke-width="1.6"/><path d="' + U.smooth(g.rings[1]) + '" fill="#d6dca6" stroke="#2e2216" stroke-opacity=".3" stroke-dasharray="1 4"/>';
      var rose = '';
      for (var k = 0; k < 16; k++) { var an = k * Math.PI / 8; rose += '<path d="M200 120L' + f(200 + Math.cos(an) * 400) + ' ' + f(120 + Math.sin(an) * 400) + '" stroke="#2e2216" stroke-opacity="' + (k % 4 ? 0.1 : 0.22) + '"/>'; }
      return '<svg class="pedestal" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + rose + out + '</svg>';
    }
  };
})();
