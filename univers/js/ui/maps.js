/* Vues Univers et Planète, zoom continu (Univers ⇄ Planète ⇄ Région) et cinématique de voyage.
   Remplace MAP.open, MAP.universe et MAP.travel de screens.js. */
(function () {
  'use strict';
  const h = (...a) => UI.h(...a);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ORDER = { musique: ['ecouter', 'sortir', 'culture', 'mixer', 'produire', 'son', 'scene'], trail: ['courir', 'terrain', 'preparer', 'aliment', 'materiel', 'securite', 'courses', 'communaute'] };
  const RCOL = ['#ff6a7a', '#ffb03a', '#c6ec4a', '#45d6a0', '#4fb0ff', '#b07aff', '#ff6ad0', '#ff8a55'];
  const LANDMARK = {
    ecouter: () => ART.headphoneStatue(), sortir: () => ART.jukebox(), culture: () => ART.vinylRack(3, 40), mixer: () => ART.djBooth({ w: 56 }),
    produire: () => ART.arcade('#a66bff'), son: () => ART.speaker(1), scene: () => ART.speakerStack(),
    courir: () => ART.startArch('DÉPART', 'wood', '#e25a5a', 70), terrain: () => ART.summitCross(), preparer: () => ART.calendarBoard(), aliment: () => ART.soupPot(),
    materiel: () => ART.bigBoot(), securite: () => ART.aidTent('#3f7a55', 'SECOURS'), courses: () => ART.flag('#e8402e', '42'), communaute: () => ART.campfire()
  };
  const rid = (p, b) => `${p}-${b}`;
  const built = id => id === 'village' || !!(window.REGIONS && REGIONS[id]);
  const rname = (p, b) => { const C = CONTENT.region(p, b); return C ? C.name : b; };
  const curPlanet = () => (GAME.R && PLANETS[GAME.R.planet]) ? GAME.R.planet : (PLANETS[SAVE.data.lastPlanet] ? SAVE.data.lastPlanet : 'musique');
  function frame0(r) { if (!r) return null; if (r.cv) return r.cv; if (r.frames) return r.frames[0]; if (Array.isArray(r)) return r[0] && (r[0].cv || r[0]); return r.width ? r : null; }
  function landmark(b) { try { return frame0(LANDMARK[b] && LANDMARK[b]()); } catch (e) { return null; } }
  function prog(p, b) {
    const ns = UDATA[p].nodes.filter(n => !b || n.branch === b);
    const c = k => ns.filter(n => SAVE.node(n.id)[k]).length;
    return { n: ns.length, vu: c('vu'), compris: c('compris'), vecu: c('vecu') };
  }
  const known = (p, b) => prog(p, b).vu > 0 || !!SAVE.data.pos[rid(p, b)] || (GAME.R && GAME.R.id === rid(p, b));
  /* positions des régions sur le disque de la planète (coordonnées de -1 à 1) */
  function seeds(p) {
    const o = ORDER[p], n = o.length;
    return o.map((b, i) => { const a = -Math.PI / 2 + i / n * Math.PI * 2 + (p === 'trail' ? 0.2 : 0); const r = 0.64; return { b, x: Math.cos(a) * r, y: Math.sin(a) * r * 0.9 + 0.02 }; });
  }

  /* ---------- rendu d'une planète posée : territoires des régions, brume sur l'inconnu ---------- */
  function planetImage(p, N) {
    const S = seeds(p), fog = S.map(s => known(p, s.b) ? 0 : 1).join('');
    return PX.cached(`plv3:${p}:${N}:${fog}`, () => {
      const c = document.createElement('canvas'); c.width = c.height = N;
      const x = c.getContext('2d'), img = x.createImageData(N, N), d = new Uint32Array(img.data.buffer);
      const pal = PLANETS[p].hue.map(PX.hex), R0 = N / 2 - 2;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = (i - N / 2) / R0, v = (j - N / 2) / R0, rr = u * u + v * v; if (rr > 1) continue;
        const z = Math.sqrt(1 - rr);
        let best = 9, k = 0, second = 9;
        const wu = u + (PX.fbm(u * 3 + 7, v * 3, 5, 3) - 0.5) * 0.35, wv = v + (PX.fbm(u * 3, v * 3 + 9, 6, 3) - 0.5) * 0.35;
        S.forEach((s, q) => { const dd = Math.hypot(wu - s.x, wv - s.y); if (dd < best) { second = best; best = dd; k = q; } else if (dd < second) second = dd; });
        const n = PX.fbm(u * 2.2 + 3, v * 2.2, p === 'musique' ? 3 : 9, 4);
        let col;
        const land = n + (0.5 - best) * 0.55 > 0.42;
        if (!land) col = PX.mix(PX.hex('#13294a'), PX.hex('#2f6a9a'), Math.min(1, n * 1.6));
        else {
          col = PX.mix(pal[2], PX.hex(RCOL[k % RCOL.length]), 0.5);
          if (n > 0.6) col = PX.mix(col, pal[4], 0.35);
          if (second - best < 0.035) col = PX.mix(col, PX.hex('#1a1426'), 0.45);            // frontière
          if (fog[k] === '1') col = PX.mix(col, PX.hex('#b8b0c8'), 0.55 + PX.fbm(u * 6, v * 6, 2, 3) * 0.35);
        }
        const light = Math.max(0, -u * 0.45 - v * 0.35 + z * 0.85);
        col = PX.mix(PX.hex('#0e0a1a'), col, Math.min(1, 0.3 + light));
        if (rr > 0.92) col = PX.mix(col, PX.hex(PLANETS[p].col), (rr - 0.92) * 9);
        col = PX.mix(col, 0xff000000, PX.bayer(i, j) * 0.07);
        d[j * N + i] = (col | 0xff000000) >>> 0;
      }
      x.putImageData(img, 0, 0);
      return c;
    });
  }
  function villageImage(N) {
    return PX.cached('vilv3:' + N, () => {
      const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), img = x.createImageData(N, N), d = new Uint32Array(img.data.buffer), R0 = N / 2 - 1;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = (i - N / 2) / R0, v = (j - N / 2) / R0, rr = u * u + v * v; if (rr > 1) continue;
        let col = v > 0.15 ? PX.mix(PX.hex('#8a5a3a'), PX.hex('#4a2f2a'), (v - 0.15) * 1.3) : PX.mix(PX.hex('#7cc46a'), PX.hex('#3f7a45'), PX.fbm(u * 4, v * 4, 1, 3));
        const light = Math.max(0, -u * 0.5 - v * 0.4 + Math.sqrt(1 - rr) * 0.8); col = PX.mix(PX.hex('#0e0a1a'), col, Math.min(1, 0.35 + light));
        d[j * N + i] = (col | 0xff000000) >>> 0;
      }
      x.putImageData(img, 0, 0);
      const s = N / 32; x.fillStyle = '#f1e4cc'; x.fillRect(12 * s, 6 * s, 9 * s, 6 * s); x.fillStyle = '#e25a5a'; x.beginPath(); x.moveTo(11 * s, 6 * s); x.lineTo(16.5 * s, 1.5 * s); x.lineTo(22 * s, 6 * s); x.fill(); x.fillStyle = '#52f2ff'; x.fillRect(14 * s, 8 * s, 2 * s, 2 * s);
      x.fillStyle = '#2f5a3f'; x.beginPath(); x.arc(7 * s, 9 * s, 3 * s, 0, 7); x.arc(25 * s, 10 * s, 2.5 * s, 0, 7); x.fill();
      return c;
    });
  }
  /* vaisseau en pixels */
  const SHIP = (() => {
    const rows = ['......##......', '.....#ww#.....', '....#wbbw#....', '....#wbbw#....', '...#wwwwww#...', '...#wrrrrw#...', '..#wwwwwwww#..', '.#rwwwwwwwwr#.', '#rr#wwwwww#rr#', '#r#.#wwww#.#r#', '##...#gg#...##', '......gg......'];
    const cols = { '#': '#1a1426', w: '#efe8dc', b: '#52f2ff', r: '#e25a5a', g: '#5a5a6a' };
    const c = document.createElement('canvas'); c.width = 14; c.height = 12; const x = c.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, i) => { if (cols[ch]) { x.fillStyle = cols[ch]; x.fillRect(i, y, 1, 1); } }));
    return c;
  })();
  const stars = Array.from({ length: 180 }, (_, i) => ({ x: PX.hash2(i, 1, 3), y: PX.hash2(i, 2, 3), k: PX.hash2(i, 3, 3), s: PX.hash2(i, 4, 3) < 0.1 ? 2 : 1 }));
  function nebula(W, H) {
    return PX.cached(`neb:${W}x${H}`, () => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), img = x.createImageData(W, H), d = img.data;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const n = PX.fbm(i / 60, j / 60, 11, 4), m = PX.fbm(i / 40 + 9, j / 40, 12, 3), o = (j * W + i) * 4;
        const a = Math.max(0, n - 0.45) * 1.6;
        d[o] = 120 * m + 60; d[o + 1] = 70 + 80 * (1 - m); d[o + 2] = 160; d[o + 3] = Math.min(255, a * 200);
      }
      x.putImageData(img, 0, 0); return c;
    });
  }

  /* ---------- gestes de zoom communs : molette et pincement ---------- */
  function zoomGestures(el, onIn, onOut) {
    el.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); if (el._wz) return; el._wz = setTimeout(() => el._wz = 0, 450); if (e.deltaY < 0) onIn(e.clientX, e.clientY); else onOut(); }, { passive: false });
    const pts = new Map(); let d0 = 0, done = false;
    el.addEventListener('pointerdown', e => { pts.set(e.pointerId, e); if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); done = false; } });
    el.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); if (pts.size !== 2 || done) return; const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (d > d0 * 1.35) { done = true; onIn((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); } else if (d < d0 * 0.72) { done = true; onOut(); } });
    const up = e => pts.delete(e.pointerId); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.style.touchAction = 'none';
  }
  const pinched = el => el._pinch;

  /* ======================= VUE UNIVERS ======================= */
  const MAP = window.MAP;
  let uRaf = 0;
  MAP.universe = function (fromPlanet) {
    cancelAnimationFrame(uRaf);
    const cv = h('canvas', { class: 'uni-cv' });
    const stage = h('div', { class: 'uni ' + (fromPlanet ? 'zoom-out' : 'zoom-in') }, cv);
    const legend = h('div', { class: 'uni-leg' });
    for (const p of Object.keys(PLANETS)) { const g = prog(p); legend.append(h('button', { class: 'uni-card', onclick: () => MAP.open(p, true) }, h('b', { style: `color:${PLANETS[p].col}` }, PLANETS[p].name), h('span', {}, `${g.vu} vus · ${g.compris} compris · ${g.vecu} vécus sur ${g.n}`), bar3(g))); }
    legend.append(h('button', { class: 'uni-card', onclick: () => { UI.closeFull(); VILLAGE.go(); } }, h('b', { style: 'color:#ff8f3a' }, 'Mon village'), h('span', {}, `${SAVE.data.collected.length} objets rapportés`)));
    const body = h('div', {}, stage, h('p', { class: 'note', style: 'text-align:center;margin:6px 0' }, 'Touche une planète pour l\'approcher · pince ou fais défiler pour zoomer'), legend);
    UI.full('Univers des possibles', body);
    const hits = [];
    const where = (cx, cy) => { const r = cv.getBoundingClientRect(); const x = (cx - r.left) / r.width * cv.width, y = (cy - r.top) / r.height * cv.height; let best = null, bd = 1e9; for (const o of hits) { const d = Math.hypot(o.x - x, o.y - y) - o.r; if (d < bd) { bd = d; best = o; } } return { best, bd }; };
    const act = o => { if (!o) return; if (o.p) MAP.open(o.p, true); else if (o.village) { UI.closeFull(); VILLAGE.go(); } else UI.toast('Une autre passion à découvrir, plus tard'); };
    cv.addEventListener('click', e => { const { best, bd } = where(e.clientX, e.clientY); if (best && bd < 14) act(best); });
    zoomGestures(cv, (x, y) => { const { best } = where(x, y); act(best && best.p ? best : hits.find(o => o.p === curPlanet())); }, () => { UI.closeFull(); });
    const t0 = performance.now();
    const draw = now => {
      uRaf = requestAnimationFrame(draw);
      if (!cv.isConnected) { cancelAnimationFrame(uRaf); return; }
      const W = Math.max(200, Math.round(cv.clientWidth / 2)), H = Math.round(W * (cv.clientHeight / Math.max(1, cv.clientWidth)));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
      const t = (now - t0) / 1000;
      x.fillStyle = '#0b0912'; x.fillRect(0, 0, W, H);
      const nb = nebula(W, H); x.globalAlpha = 0.55; x.drawImage(nb, Math.sin(t * 0.05) * 6, Math.cos(t * 0.04) * 4); x.globalAlpha = 1;
      for (const s of stars) { const a = 0.4 + 0.6 * Math.max(0, Math.sin(t * (1 + s.k * 2) + s.k * 20)); x.fillStyle = `rgba(232,240,255,${a})`; x.fillRect(Math.round(s.x * W), Math.round(s.y * H), s.s, s.s); }
      hits.length = 0;
      const cx = W / 2, cy = H * 0.5, ox = W * 0.25, oy = H * 0.19;
      // orbites
      x.strokeStyle = 'rgba(255,246,232,.18)'; x.setLineDash([3, 4]); x.beginPath(); x.ellipse(cx, cy, ox, oy, 0, 0, 7); x.stroke(); x.beginPath(); x.ellipse(cx, cy, ox * 1.45, oy * 1.5, 0, 0, 7); x.stroke(); x.setLineDash([]);
      // planètes lointaines, encore dans la brume
      [[0.13, 0.15, 9], [0.88, 0.86, 7]].forEach(([u, v, r], i) => { const X = u * W, Y = v * H; x.fillStyle = 'rgba(184,176,200,.35)'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.fillStyle = 'rgba(184,176,200,.18)'; x.beginPath(); x.arc(X + 3, Y - 2, r + 6, 0, 7); x.fill(); x.fillStyle = '#d8d0e8'; x.font = '600 9px Inter,system-ui'; x.textAlign = 'center'; x.fillText('?', X, Y + 3); hits.push({ x: X, y: Y, r, mystery: true }); });
      // village au centre, vaisseau à quai qui fait parfois un tour
      const vr = Math.round(Math.min(W, H) * 0.07); x.drawImage(villageImage(32), Math.round(cx - vr), Math.round(cy - vr), vr * 2, vr * 2);
      hits.push({ x: cx, y: cy, r: vr, village: true });
      label(x, 'Mon village', cx, cy + vr + 10, '#ff8f3a');
      const sp = (t % 14) / 14, fly = sp > 0.6 ? (sp - 0.6) / 0.4 : 0;
      const sx = cx + vr + 6 + Math.sin(fly * Math.PI * 2) * ox * 0.5, sy = cy - vr * 0.4 - Math.sin(fly * Math.PI) * oy * 0.6;
      x.drawImage(SHIP, Math.round(sx - 7), Math.round(sy - 6));
      // planètes en orbite, avec leur anneau de progression
      Object.keys(PLANETS).forEach((p, i) => {
        const a = t * 0.06 + i * Math.PI + (i ? 0.6 : 0), f = i ? 1.5 : 1;
        const X = cx + Math.cos(a) * ox * f, Y = cy + Math.sin(a) * oy * (i ? 1.5 : 1);
        const r = Math.round(Math.min(W, H) * 0.095 * (0.85 + 0.15 * (Math.sin(a) + 1) / 2));
        x.drawImage(planetImage(p, 64), Math.round(X - r), Math.round(Y - r), r * 2, r * 2);
        const g = prog(p), share = g.compris / g.n, seen = g.vu / g.n;
                x.lineWidth = 3; x.strokeStyle = 'rgba(255,246,232,.2)'; x.beginPath(); x.arc(X, Y, r + 5, 0, 7); x.stroke();
        x.strokeStyle = PLANETS[p].col; x.beginPath(); x.arc(X, Y, r + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, seen)); x.stroke();
        x.strokeStyle = '#ffd84f'; x.lineWidth = 2; x.beginPath(); x.arc(X, Y, r + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share); x.stroke();
        label(x, PLANETS[p].name, X, Y + r + 18, PLANETS[p].col);
        hits.push({ x: X, y: Y, r: r + 8, p });
      });
    };
    uRaf = requestAnimationFrame(draw);
  };
  function label(x, s, X, Y, col) { x.font = '700 10px Inter,system-ui'; x.textAlign = 'center'; const w = x.measureText(s).width + 8; X = Math.max(w / 2 + 2, Math.min(x.canvas.width - w / 2 - 2, X)); x.fillStyle = 'rgba(14,11,22,.8)'; x.fillRect(Math.round(X - w / 2), Math.round(Y - 9), Math.round(w), 13); x.fillStyle = col; x.fillText(s, Math.round(X), Math.round(Y + 1)); }
  function bar3(g) { return h('div', { class: 'b3' }, [['vu', '#52f2ff'], ['compris', '#ffd84f'], ['vecu', '#ff8f3a']].map(([k, c]) => h('i', {}, h('u', { style: `width:${100 * g[k] / Math.max(1, g.n)}%;background:${c}` })))); }

  /* ======================= VUE PLANÈTE ======================= */
  MAP.open = function (planet, zoomIn) {
    cancelAnimationFrame(uRaf);
    const p = PLANETS[planet] ? planet : curPlanet();
    const S = seeds(p);
    const cv = planetImage(p, 200); const img = h('canvas', { class: 'pl-cv' }); img.width = cv.width; img.height = cv.height; img.getContext('2d').drawImage(cv, 0, 0);
    const stage = h('div', { class: 'pl-stage ' + (zoomIn ? 'zoom-in' : 'zoom-out') }, img);
    const card = h('div', { class: 'rg-card' });
    S.forEach((s, i) => {
      const id = rid(p, s.b), here = GAME.R && GAME.R.id === id, fog = !known(p, s.b), g = prog(p, s.b);
      const lm = landmark(s.b); let ic = null;
      if (lm) { ic = h('canvas', { class: 'rg-ic' }); const k = lm.height > 44 || lm.width > 60 ? 0.5 : 1; ic.width = Math.round(lm.width * k); ic.height = Math.round(lm.height * k); const c = ic.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(lm, 0, 0, ic.width, ic.height); }
      const mk = h('button', { class: 'rg-mk' + (fog ? ' fog' : '') + (here ? ' here' : ''), style: `left:${50 + s.x * 48}%;top:${50 + s.y * 48}%;--c:${RCOL[i % RCOL.length]}`, onclick: () => show(s.b, mk) },
        ic, h('span', { class: 'nm' }, rname(p, s.b)), bar3(g));
      stage.append(mk);
    });
    const tools = h('div', { class: 'tabs' }, h('button', { class: 'tab', onclick: () => MAP.universe(p) }, '↑ Univers'), ...Object.keys(PLANETS).filter(q => q !== p).map(q => h('button', { class: 'tab', onclick: () => MAP.open(q, true) }, PLANETS[q].name)));
    const g = prog(p);
    const body = h('div', {}, h('div', { class: 'legend', style: 'margin-top:0' }, h('b', { style: `color:${PLANETS[p].col};font-weight:700` }, PLANETS[p].sub), `${g.vu} vus · ${g.compris} compris · ${g.vecu} vécus sur ${g.n} sujets`), stage, h('p', { class: 'note', style: 'text-align:center;margin:6px 0 0' }, 'Touche une région pour la découvrir · pince pour revenir à l\'univers'), card);
    UI.full(PLANETS[p].name, body, { tools });
    zoomGestures(stage, (cx, cy) => { let best = null, bd = 1e9; stage.querySelectorAll('.rg-mk').forEach((m, i) => { const r = m.getBoundingClientRect(); const d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy); if (d < bd) { bd = d; best = [S[i].b, m]; } }); if (best) show(best[0], best[1]); }, () => MAP.universe(p));
    function show(b, mk) {
      stage.querySelectorAll('.rg-mk').forEach(m => m.classList.toggle('sel', m === mk));
      const id = rid(p, b), C = CONTENT.region(p, b) || {}, gg = prog(p, b), here = GAME.R && GAME.R.id === id, fog = !known(p, b);
      const ds = C.districts ? Object.values(C.districts) : [];
      card.innerHTML = '';
      card.append(h('div', { class: 'frame rg-in' },
        h('div', { class: 'rg-h' }, h('div', {}, h('div', { class: 'sh-t' }, rname(p, b)), h('div', { class: 'note', style: 'margin:2px 0 0' }, C.tagline || '')), h('span', { class: 'chip' + (here ? ' k' : ''), style: here ? '--k:#ff4fa0' : '' }, here ? 'Tu es ici' : fog ? 'En brume' : 'Explorée')),
        h('div', { class: 'rg-p' }, [['Vus', 'vu', '#52f2ff'], ['Compris', 'compris', '#ffd84f'], ['Vécus', 'vecu', '#ff8f3a']].map(([l, k, c]) => h('div', {}, h('span', {}, l), h('i', {}, h('u', { style: `width:${100 * gg[k] / Math.max(1, gg.n)}%;background:${c}` })), h('b', {}, `${gg[k]}/${gg.n}`)))),
        ds.length ? h('div', { class: 'rg-d' }, ds.map(d => h('span', { class: 'chip' }, d.name))) : null,
        h('div', { class: 'acts', style: 'padding:12px 0 0' },
          built(id) ? h('button', { class: 'btn', onclick: () => { if (here) { UI.closeFull(); return; } UI.closeFull(); MAP.travel(id); } }, here ? 'Reprendre' : 'Y aller') : h('span', { class: 'note' }, 'Région en construction'),
          h('button', { class: 'btn ghost', onclick: () => { const root = UDATA[p].nodes.find(n => n.branch === b && !n.parent) || UDATA[p].nodes.find(n => n.branch === b); UI.closeFull(); UI.carnet(root && root.id); } }, 'Carnet'))));
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      AUDIO.blip('open');
    }
    if (GAME.R && GAME.R.planet === p) { const i = S.findIndex(s => rid(p, s.b) === GAME.R.id); if (i >= 0) setTimeout(() => show(S[i].b, stage.querySelectorAll('.rg-mk')[i]), 0); }
  };

  /* ======================= CINÉMATIQUE DE VOYAGE ======================= */
  const cache = new Map();
  MAP.cache = cache;
  MAP.travel = function (id, nodeId) {
    UI.clearNotes();
    const from = GAME.R, toPlanet = id === 'village' ? 'village' : id.split('-')[0];
    const short = from && from.planet === toPlanet && toPlanet !== 'village';
    const name = id === 'village' ? 'Mon village' : rname(toPlanet, id.split('-').slice(1).join('-'));
    const sub = id === 'village' ? 'Ton coin de l\'univers' : (PLANETS[toPlanet] ? PLANETS[toPlanet].name : '');
    let R = null;
    const build = () => {
      if (R) return;
      if (from) SAVE.data.pos[from.id] = { x: GAME.player.x, y: GAME.player.y };
      R = cache.get(id); if (!R) { R = id === 'village' ? VILLAGE.build() : CONTENT.buildRegion(id); cache.set(id, R); }
    };
    const arrive = skipped => {
      build();
      let at = SAVE.data.pos[id] || null;
      if (nodeId) {
        // quartier encore fermé : arriver dans le quartier ouvert le plus proche en remontant l'arbre (devant le cordon)
        let nid = nodeId, guard = 0; const find = id => { for (const q in UDATA) { const x = UDATA[q].nodes.find(n => n.id === id); if (x) return x; } return null; };
        while (nid && guard++ < 8) { const nd = find(nid); if (!nd || SAVE.unlocked(nd)) break; nid = nd.parent; }
        const z = R.zones.find(z => z.node === nid) || R.zones.find(z => z.node === nodeId); if (z) { const spot = WORLD.findFree(R, z); if (spot) at = spot; }
        if (nid !== nodeId) setTimeout(() => UI.toast('Ce quartier est encore fermé : te voici juste à côté, le videur t\'attend'), 1200);
      }
      GAME.load(R, at); CONTENT.refreshGates(R);
      SAVE.data.region = id; if (PLANETS[R.planet]) SAVE.data.lastPlanet = R.planet; SAVE.save();
      UI.refresh(); if (skipped) UI.title(R);
    };
    if (GAME.Q.get('nocine') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches) { const v = h('div', { class: 'loader' }, h('div', {}, 'En route…')); document.body.append(v); setTimeout(() => { arrive(true); v.classList.add('off'); setTimeout(() => v.remove(), 500); }, 60); return; }
    cine(short ? 'train' : 'space', toPlanet, name, sub, build, arrive);
  };

  function cine(kind, planet, name, sub, build, arrive) {
    const cv = h('canvas', { class: 'cine' });
    const skip = h('div', { class: 'cine-skip' }, 'Touche pour passer');
    const nm = h('div', { class: 'cine-name' }, h('small', {}, sub), h('b', {}, name));
    const ov = h('div', { class: 'cine-ov' }, cv, nm, skip);
    document.body.append(ov);
    GAME.paused = true;
    const dur = kind === 'space' ? 3.6 : 2.2, buildAt = kind === 'space' ? 1.25 : 0.7;
    let t0 = performance.now(), built = false, ended = false, raf = 0;
    const end = skipped => {
      if (ended) return; ended = true; cancelAnimationFrame(raf);
      if (!built) { build(); built = true; }
      arrive(skipped); GAME.paused = false;
      ov.classList.add('off'); setTimeout(() => ov.remove(), 450);
    };
    ov.addEventListener('pointerdown', e => { e.preventDefault(); end(true); });
    const target = planet === 'village' ? villageImage(64) : planetImage(planet, 128);
    const pcol = planet === 'village' ? '#7cc46a' : PLANETS[planet].col;
    const draw = now => {
      raf = requestAnimationFrame(draw);
      const W = Math.ceil(window.innerWidth / 3), H = Math.ceil(window.innerHeight / 3);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      let t = (now - t0) / 1000;
      if (!built && t >= buildAt) { const b0 = performance.now(); build(); built = true; t0 += performance.now() - b0; t = (performance.now() - t0) / 1000; }
      const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
      if (kind === 'space') space(x, W, H, t, target, pcol); else train(x, W, H, t, planet);
      // nom de la région (HTML, net et ajusté à la largeur)
      if (t > (kind === 'space' ? 2.7 : 1.3)) nm.classList.add('on');
      if (t >= dur) end(false);
    };
    raf = requestAnimationFrame(draw);
  }
  const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
  function space(x, W, H, t, target, pcol) {
    x.fillStyle = '#0b0912'; x.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    // étoiles : fixes, puis traînées de vitesse
    const warp = ease((t - 0.8) / 0.4) * (1 - ease((t - 1.9) / 0.4));
    for (const s of stars) {
      const X = s.x * W, Y = s.y * H; const dx = X - cx, dy = Y - cy;
      if (warp > 0.05) { const k = 1 + warp * 0.6 * (1 + s.k); x.strokeStyle = `rgba(232,240,255,${0.4 + s.k * 0.6})`; x.lineWidth = 1; x.beginPath(); x.moveTo(cx + dx * (1 + ((t * 2 + s.k) % 1) * 0.3), cy + dy * (1 + ((t * 2 + s.k) % 1) * 0.3)); x.lineTo(cx + dx * k * (1 + ((t * 2 + s.k) % 1) * 0.3), cy + dy * k * (1 + ((t * 2 + s.k) % 1) * 0.3)); x.stroke(); }
      else { x.fillStyle = `rgba(232,240,255,${Math.min(1, t * 2) * (0.4 + 0.6 * s.k)})`; x.fillRect(Math.round(X), Math.round(Y), s.s, s.s); }
    }
    // décollage : sol et vaisseau qui monte
    if (t < 1.0) {
      const g = ease(t / 0.9);
      x.fillStyle = '#2f5a3f'; x.fillRect(0, Math.round(H * (0.8 + g * 0.5)), W, H);
      x.fillStyle = '#1d2f2a'; for (let i = 0; i < W; i += 6) x.fillRect(i, Math.round(H * (0.8 + g * 0.5) - 3 - (i * 7 % 5)), 4, 6);
    }
    // planète qui grossit puis plongée
    const ap = ease((t - 1.6) / 1.0);
    if (ap > 0) {
      const r = Math.round(4 + ap * ap * Math.max(W, H) * 0.9);
      x.drawImage(target, Math.round(cx - r), Math.round(cy - r + (1 - ap) * 8), r * 2, r * 2);
      if (t > 2.35) { const k = ease((t - 2.35) / 0.5); x.fillStyle = pcol; x.globalAlpha = k * 0.55; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
        for (let i = 0; i < 9; i++) { const u = (i * 0.37 + t * 1.6) % 1, a = i * 2.4; const R = u * u * W * 0.9; x.fillStyle = `rgba(255,255,255,${0.5 * (1 - u)})`; x.beginPath(); x.ellipse(cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.7, 6 + u * 30, 3 + u * 14, 0, 0, 7); x.fill(); } }
    }
    // vaisseau
    const sy = t < 0.9 ? H * 0.78 - ease(t / 0.9) * H * 0.3 : cy + 8 + Math.sin(t * 40) * (warp * 0.8);
    const sc = t < 1.7 ? 2 : Math.max(0, 2 - ease((t - 1.7) / 0.8) * 2);
    if (sc > 0.1) {
      const w = Math.round(14 * sc), hh = Math.round(12 * sc);
      if (Math.floor(t * 20) % 2 || t > 0.9) { x.fillStyle = '#ffb03a'; x.fillRect(Math.round(cx - 2 * sc / 2), Math.round(sy + hh / 2), Math.max(1, Math.round(2 * sc)), Math.round((3 + Math.random() * 4) * sc)); }
      x.drawImage(SHIP, Math.round(cx - w / 2), Math.round(sy - hh / 2), w, hh);
    }
  }
  function train(x, W, H, t, planet) {
    const hour = GAME.hour || 12, night = GAME.night ? GAME.night() : 0;
    const pal = PLANETS[planet].hue;
    const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, night > 0.5 ? '#141a3a' : '#7ab8e8'); sky.addColorStop(1, night > 0.5 ? '#3a2a5a' : '#f3d8b0'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    const layer = (col, base, amp, sp, f) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 3) x.lineTo(i, H * base - Math.abs(Math.sin((i + t * sp) * f)) * amp - Math.sin((i + t * sp) * f * 2.3) * amp * 0.4); x.lineTo(W, H); x.fill(); };
    layer(pal[1], 0.55, H * 0.14, 20, 0.02); layer(pal[2], 0.68, H * 0.08, 60, 0.035); layer(pal[0], 0.8, H * 0.03, 160, 0.06);
    const ry = Math.round(H * 0.8);
    x.fillStyle = '#5a4a3a'; x.fillRect(0, ry, W, 3); x.fillStyle = '#2a2238'; for (let i = -((t * 160) % 8); i < W; i += 8) x.fillRect(Math.round(i), ry + 3, 4, 2);
    // navette : trois voitures qui traversent
    const tx = -60 + ease(t / 1.6) * (W + 30);
    ['#e25a5a', '#f1e4cc', '#f1e4cc'].forEach((c, i) => { const X = Math.round(tx - i * 26); x.fillStyle = '#1a1426'; x.fillRect(X - 1, ry - 15, 26, 14); x.fillStyle = c; x.fillRect(X, ry - 14, 24, 12); x.fillStyle = '#52f2ff'; for (let k = 0; k < 3; k++) x.fillRect(X + 3 + k * 7, ry - 11, 4, 4); x.fillStyle = '#1a1426'; x.fillRect(X + 3, ry - 2, 4, 3); x.fillRect(X + 17, ry - 2, 4, 3); });
  }
})();
