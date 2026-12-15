/* Écrans : Carnet (arbre des sujets), Carte (planète qui tourne, univers, téléportation), Village (placement libre, personnage). */
(function () {
  'use strict';
  const h = (...a) => UI.h(...a);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PLANETS = {
    musique: { name: 'Planète Musique', sub: 'Musique électronique', col: '#a66bff', hue: ['#2a1d4f', '#4a2f7a', '#7a4fb0', '#b07ad8', '#e0b0f0'] },
    trail: { name: 'Planète Trail', sub: 'Trail running', col: '#7cc46a', hue: ['#1d2f2a', '#2f5a3f', '#4f8a4f', '#8ab86a', '#d8e0a0'] }
  };
  const BRANCH_ORDER = { musique: ['ecouter', 'sortir', 'culture', 'mixer', 'produire', 'son', 'scene'], trail: ['courir', 'terrain', 'preparer', 'aliment', 'materiel', 'securite', 'courses', 'communaute'] };
  const BRANCH_ICON = { ecouter: 'casque', sortir: 'lune', culture: 'livre', mixer: 'platine', produire: 'clavier', son: 'onde', scene: 'micro', courir: 'chaussure', terrain: 'montagne', preparer: 'plan', aliment: 'gourde', materiel: 'sac', securite: 'boussole', courses: 'dossard', communaute: 'groupe' };
  window.PLANETS = PLANETS;
  const regionId = (planet, branch) => `${planet}-${branch}`;
  const regionName = (planet, branch) => { const C = CONTENT.region(planet, branch); return C ? C.name : branch; };
  const built = id => !!(window.REGIONS && REGIONS[id]);
  /* planète de référence : celle de la région courante, sinon la dernière visitée (le village n'en a pas) */
  const curPlanet = () => (GAME.R && PLANETS[GAME.R.planet]) ? GAME.R.planet : (PLANETS[SAVE.data.lastPlanet] ? SAVE.data.lastPlanet : 'musique');

  /* ======================= CARNET ======================= */
  const CARNET = window.CARNET = {};
  let carnetPlanet = null, carnetBranch = null;
  CARNET.open = function (focus) {
    carnetPlanet = carnetPlanet || curPlanet();
    carnetBranch = carnetBranch || (PLANETS[GAME.R.planet] ? GAME.R.branch : BRANCH_ORDER[carnetPlanet][0]);
    if (focus) { const nd = findNode(focus); if (nd) { carnetPlanet = nd.planet; carnetBranch = nd.node.branch; } }
    render(focus);
  };
  function findNode(id) { for (const p in UDATA) { const n = UDATA[p].nodes.find(x => x.id === id); if (n) return { planet: p, node: n }; } return null; }
  function render(focus) {
    const body = h('div');
    // jauges de la planète
    const nodes = UDATA[carnetPlanet].nodes;
    const cnt = k => nodes.filter(n => SAVE.node(n.id)[k]).length;
    body.append(h('div', { class: 'legend' },
      h('b', { style: 'color:var(--ink);font-family:var(--f-px)' }, PLANETS[carnetPlanet].name),
      `${nodes.length} sujets · ${cnt('vu')} vus · ${cnt('compris')} compris · ${cnt('vecu')} vécus`));
    // onglets planète et région
    const tabsP = h('div', { class: 'tabs' }, Object.keys(PLANETS).map(p => h('button', { class: 'tab' + (p === carnetPlanet ? ' on' : ''), onclick: () => { carnetPlanet = p; carnetBranch = BRANCH_ORDER[p][0]; render(); } }, PLANETS[p].name)));
    const tabsB = h('div', { class: 'tabs', style: 'margin-top:6px' }, BRANCH_ORDER[carnetPlanet].map(b => h('button', { class: 'tab' + (b === carnetBranch ? ' on' : ''), onclick: () => { carnetBranch = b; render(); } }, regionName(carnetPlanet, b))));
    body.append(tabsP, tabsB);
    const C = CONTENT.region(carnetPlanet, carnetBranch);
    if (C) body.append(h('p', { style: 'margin:10px 0 4px;font-size:13.5px;color:var(--mute)' }, C.tagline || ''));
    body.append(h('div', { class: 'legend' }, '■ palier (profondeur de maîtrise) · un sujet s\'ouvre quand son parent est « Compris »'));
    body.append(treeView(carnetPlanet, carnetBranch, focus));
    const det = h('div', { id: 'tdet' }); body.append(det);
    UI.full('Carnet', body);
    if (focus) showNode(focus);
  }
  function treeView(planet, branch, focus) {
    const nodes = UDATA[planet].nodes.filter(n => n.branch === branch);
    // disposition : profondeur en lignes, feuilles réparties
    const kids = id => nodes.filter(n => n.parent === id);
    const root = nodes.find(n => !nodes.some(m => m.id === n.parent));
    const pos = new Map(); let leaf = 0;
    const place = (n, d) => { const k = kids(n.id); if (!k.length) { pos.set(n.id, { x: leaf++, d }); return; } k.forEach(c => place(c, d + 1)); const xs = k.map(c => pos.get(c.id).x); pos.set(n.id, { x: (Math.min(...xs) + Math.max(...xs)) / 2, d }); };
    place(root, 0);
    const CW = 170, RH = 104;
    const maxD = Math.max(...[...pos.values()].map(p => p.d));
    const wrap = h('div', { class: 'tree', style: `height:${(maxD + 1) * RH + 10}px;width:${Math.max(leaf, 1) * CW + 20}px;margin:12px auto 0` });
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('width', Math.max(leaf, 1) * CW + 20); svg.setAttribute('height', (maxD + 1) * RH + 10);
    let lines = '';
    for (const n of nodes) { const p = pos.get(n.id); if (!p) continue; const pp = n.parent && pos.get(n.parent); if (!pp) continue; const x0 = pp.x * CW + 85, y0 = pp.d * RH + 70, x1 = p.x * CW + 85, y1 = p.d * RH + 6; lines += `<path d="M${x0} ${y0} C ${x0} ${y0 + 20}, ${x1} ${y1 - 20}, ${x1} ${y1}" stroke="#1a1426" stroke-width="3" fill="none" stroke-dasharray="${SAVE.unlocked(n) ? '0' : '5 5'}"/>`; }
    svg.innerHTML = lines; wrap.append(svg);
    const here = GAME.lastZone && GAME.lastZone.node;
    for (const n of nodes) {
      const p = pos.get(n.id); if (!p) continue;
      const st = SAVE.node(n.id), lock = !SAVE.unlocked(n);
      const its = GAME.R && GAME.R.planet === planet && GAME.R.branch === branch ? GAME.R.items.filter(i => i.node === n.id && i.kind !== 'gate') : [];
      const seen = its.filter(i => SAVE.seen(i.id)).length;
      const card = h('div', { class: 'tn' + (lock ? ' lock' : '') + (n.id === here ? ' here' : '') + (n.id === focus ? ' here' : ''), style: `left:${p.x * CW + 10}px;top:${p.d * RH + 6}px`, onclick: () => showNode(n.id) },
        h('span', { class: 'tier' }, 'P' + n.tier), h('b', {}, (lock ? '🔒 ' : '') + n.name), h('span', { html: UI.stateChips(n.id) }),
        its.length ? h('div', { class: 'pc' }, h('i', {}, h('u', { style: `width:${100 * seen / its.length}%` })), `${seen}/${its.length}`) : null);
      wrap.append(card);
    }
    const sc = h('div', { style: 'overflow:auto;touch-action:pan-x pan-y' }, wrap);
    return sc;
  }
  function showNode(id) {
    const f = findNode(id); if (!f) return; const n = f.node;
    const det = document.getElementById('tdet'); if (!det) return;
    const lock = !SAVE.unlocked(n), par = n.parent && UDATA[f.planet].nodes.find(x => x.id === n.parent);
    const rid = regionId(f.planet, n.branch);
    const C = CONTENT.region(f.planet, n.branch); const dz = C && C.districts && C.districts[n.id];
    det.innerHTML = '';
    det.append(h('div', { class: 'frame', style: 'margin-top:14px;padding:12px 14px;box-shadow:none' },
      h('div', { class: 'sh-t' }, n.name), h('div', { html: UI.stateChips(n.id) }),
      dz ? h('p', { class: 'kick', style: 'margin:8px 0 4px' }, `${dz.name} · ${dz.landmark}`) : null,
      h('p', {}, n.desc),
      h('ul', { class: 'facts' }, (n.skills || []).map(s => h('li', {}, s))),
      lock ? h('p', { class: 'note' }, `Fermé : comprends d'abord « ${par ? par.name : ''} ».`) : null,
      h('div', { class: 'acts', style: 'padding-left:0' },
        built(rid) ? h('button', { class: 'btn', onclick: () => { UI.closeFull(); MAP.travel(rid, n.id); } }, 'Y aller') : h('span', { class: 'note' }, 'Région en construction'))));
    det.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ======================= CARTE : univers et planètes ======================= */
  const MAP = window.MAP = {};
  let mapPlanet = null, raf = 0;
  MAP.open = function (planet) {
    mapPlanet = PLANETS[planet] ? planet : curPlanet();
    const cv = document.createElement('canvas'); cv.width = 240; cv.height = 240; cv.className = 'gcv'; cv.style.maxWidth = '520px'; cv.style.margin = '0 auto'; cv.style.background = '#0b0912';
    const list = h('div', { class: 'choices' });
    const tools = h('div', { class: 'tabs' }, h('button', { class: 'tab', onclick: () => MAP.universe() }, 'Univers'));
    const body = h('div', {}, h('p', { class: 'note', style: 'margin:0 0 8px' }, 'Touche une région pour t\'y rendre. Fais glisser pour tourner la planète.'), cv, list);
    UI.full(PLANETS[mapPlanet].name, body, { tools });
    const order = BRANCH_ORDER[mapPlanet];
    order.forEach((b, i) => {
      const id = regionId(mapPlanet, b), ok = built(id), here = GAME.R && GAME.R.id === id;
      list.append(h('button', { class: 'choice', style: here ? 'background:#ffe6f1' : '', onclick: () => { if (ok) { UI.closeFull(); MAP.travel(id); } else UI.toast('Cette région se construit encore'); } },
        h('b', { class: 'px' }, `${regionName(mapPlanet, b)}`), here ? ' · tu es ici' : ok ? '' : ' · bientôt'));
    });
    spin(cv, mapPlanet);
  };
  function spin(cv, planet) {
    cancelAnimationFrame(raf);
    const ctx = cv.getContext('2d'); const N = 240, R0 = 92;
    const P = PLANETS[planet]; const pal = P.hue.map(PX.hex);
    const order = BRANCH_ORDER[planet];
    const regs = order.map((b, i) => ({ b, lon: i / order.length * Math.PI * 2, lat: (i % 2 ? 0.35 : -0.25) + (i % 3 - 1) * 0.15 }));
    const RCOL = ['#ff4f6a', '#ffb03a', '#c6ec4a', '#45d6a0', '#4f9aff', '#b05aff', '#ff4fc8', '#ff7a45'];
    let rot = GAME.R ? -regs.findIndex(r => regionId(planet, r.b) === GAME.R.id) / order.length * Math.PI * 2 : 0, drag = null, vis = [];
    const img = ctx.createImageData(N, N); const d32 = new Uint32Array(img.data.buffer);
    const stars = Array.from({ length: 70 }, () => [Math.random() * N | 0, Math.random() * N | 0, Math.random()]);
    cv.onpointerdown = e => { drag = { x: e.clientX, r: rot, moved: false }; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { if (drag) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true; rot = drag.r + dx / 120; } };
    cv.onpointerup = e => {
      const wasDrag = drag && drag.moved; drag = null; if (wasDrag) return;
      const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * N, y = (e.clientY - r.top) / r.height * N;
      const hit = vis.find(v => Math.hypot(v.x - x, v.y - y) < 14);
      if (hit) { const id = regionId(planet, hit.b); if (built(id)) { UI.closeFull(); MAP.travel(id); } else UI.toast(`${regionName(planet, hit.b)} : bientôt`); }
    };
    const frame = t => {
      raf = requestAnimationFrame(frame);
      if (!document.getElementById('full').classList.contains('on')) { cancelAnimationFrame(raf); return; }
      if (!drag) rot += 0.0025;
      d32.fill(0xff120b0e);
      for (const [x, y, k] of stars) d32[y * N + x] = Math.sin(t / 400 + k * 9) > 0.2 ? 0xffe8f0ff : 0xff6a5a5a;
      const cx = N / 2, cy = N / 2;
      for (let y = -R0; y <= R0; y++) for (let x = -R0; x <= R0; x++) {
        const rr = (x * x + y * y) / (R0 * R0); if (rr > 1) continue;
        const z = Math.sqrt(1 - rr);
        const lat = Math.asin(y / R0), lon = Math.atan2(x / R0, z) + rot;
        // continent par région : la plus proche en longitude teinte le terrain
        const n = PX.fbm(Math.cos(lon) * 2 + 5, Math.sin(lon) * 2 + lat * 3, planet === 'musique' ? 3 : 9, 3);
        let ri = 0, best = 9; regs.forEach((g, i) => { let dl = Math.abs(((lon - g.lon) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI); const dd = dl + Math.abs(lat - g.lat) * 0.8; if (dd < best) { best = dd; ri = i; } });
        let c;
        if (n < 0.42) c = PX.mix(PX.hex('#132a4a'), PX.hex('#2a5a8a'), n / 0.42);
        else { const base = PX.hex(RCOL[ri % RCOL.length]); c = PX.mix(pal[2], base, 0.45); if (n > 0.62) c = PX.mix(c, pal[4], 0.4); }
        const light = Math.max(0, x / R0 * -0.5 + y / R0 * -0.4 + z * 0.8);
        c = PX.mix(PX.hex('#0e0a1a'), c, Math.min(1, 0.25 + light));
        if (rr > 0.9) c = PX.mix(c, PX.hex(P.col), (rr - 0.9) * 6);
        const q = PX.bayer(x + 99, y + 99) * 0.08; // tramage léger
        d32[(cy + y) * N + cx + x] = (PX.mix(c, 0xff000000, q) | 0xff000000) >>> 0;
      }
      ctx.putImageData(img, 0, 0);
      // halo d'atmosphère
      ctx.strokeStyle = P.col + '66'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R0 + 3, 0, 7); ctx.stroke();
      // marqueurs des régions
      vis = [];
      regs.forEach((g, i) => {
        const lon = g.lon - rot; const x = Math.sin(lon) * Math.cos(g.lat), z = Math.cos(lon) * Math.cos(g.lat), y = Math.sin(g.lat);
        if (z < 0.05) return;
        const sx = cx + x * R0, sy = cy + y * R0; vis.push({ b: g.b, x: sx, y: sy });
        const id = regionId(planet, g.b), here = GAME.R && GAME.R.id === id, ok = built(id);
        ctx.fillStyle = '#1a1426'; ctx.fillRect(sx - 5, sy - 5, 10, 10);
        ctx.fillStyle = here ? '#ff4fa0' : ok ? '#fff6e8' : '#8a7a9a'; ctx.fillRect(sx - 4, sy - 4, 8, 8);
        if (here && Math.sin(t / 150) > 0) { ctx.strokeStyle = '#ff4fa0'; ctx.strokeRect(sx - 8, sy - 8, 16, 16); }
        const lab = GAME.labelSprite(regionName(planet, g.b));
        const lx = Math.round(sx - lab.width / 2), ly = Math.round(sy + 8);
        ctx.fillStyle = 'rgba(26,20,38,.85)'; ctx.fillRect(lx - 2, ly - 1, lab.width + 4, 11);
        ctx.filter = 'invert(1)'; ctx.drawImage(lab, lx, ly + 1); ctx.filter = 'none';
      });
    };
    raf = requestAnimationFrame(frame);
  }
  MAP.universe = function () {
    const body = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px' });
    for (const p of Object.keys(PLANETS)) {
      const nodes = UDATA[p].nodes, c = nodes.filter(n => SAVE.node(n.id).compris).length;
      body.append(h('button', { class: 'choice', onclick: () => MAP.open(p) }, h('div', { class: 'px', style: `font-size:18px;color:${PLANETS[p].col};text-shadow:1px 1px 0 #1a1426` }, PLANETS[p].name), h('div', {}, `${PLANETS[p].sub} · ${BRANCH_ORDER[p].length} régions · ${c}/${nodes.length} compris`)));
    }
    body.append(h('button', { class: 'choice', onclick: () => { UI.closeFull(); VILLAGE.go(); } }, h('div', { class: 'px', style: 'font-size:18px;color:#ff8f3a;text-shadow:1px 1px 0 #1a1426' }, 'Mon village'), h('div', {}, `${SAVE.data.collected.length} objets rapportés`)));
    UI.full('Univers des possibles', body);
  };
  /* voyage : fondu, construction de la région, arrivée au quartier demandé */
  const cache = new Map();
  MAP.travel = function (id, nodeId) {
    UI.clearNotes();
    const veil = h('div', { class: 'loader' }, h('div', {}, 'En route…'));
    document.body.append(veil);
    setTimeout(() => {
      SAVE.data.pos[GAME.R.id] = { x: GAME.player.x, y: GAME.player.y };
      let R = cache.get(id); if (!R) { R = id === 'village' ? VILLAGE.build() : CONTENT.buildRegion(id); cache.set(id, R); }
      let at = SAVE.data.pos[id] || null;
      if (nodeId) { const z = R.zones.find(z => z.node === nodeId); if (z) { const spot = WORLD.findFree(R, z); if (spot) at = spot; } }
      GAME.load(R, at); CONTENT.refreshGates(R);
      SAVE.data.region = id; if (PLANETS[R.planet]) SAVE.data.lastPlanet = R.planet; SAVE.save();
      UI.refresh(); UI.title(R);
      veil.classList.add('off'); setTimeout(() => veil.remove(), 600);
    }, 60);
  };

  /* ======================= VILLAGE ======================= */
  const VILLAGE = window.VILLAGE = {};
  VILLAGE.open = function () {
    const body = h('div');
    body.append(h('div', { class: 'tabs' }, h('button', { class: 'tab on' }, 'Mon personnage'), h('button', { class: 'tab', onclick: () => { UI.closeFull(); VILLAGE.go(); } }, 'Aller au village')));
    body.append(avatarEditor());
    body.append(h('h3', { class: 'px', style: 'font-weight:400;margin:16px 0 6px' }, `Objets rapportés · ${SAVE.data.collected.length}`));
    body.append(inventory(false));
    UI.full('Mon village', body);
  };
  function allCollectibles() {
    const out = [];
    for (const p of ['musique', 'trail']) { const C = window.UCONTENT && UCONTENT[p]; if (!C) continue; for (const b in C.regions) for (const o of C.regions[b].collectibles || []) out.push(Object.assign({ planet: p }, o)); }
    return out;
  }
  function inventory(placing) {
    const all = allCollectibles();
    const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px' });
    const have = new Set(SAVE.data.collected);
    if (!have.size) grid.append(h('p', { class: 'note' }, 'Rien encore : ouvre les coffres et objets brillants des régions.'));
    for (const o of all.filter(o => have.has(o.id))) {
      const placed = SAVE.data.village.some(v => v.id === o.id);
      const c = trophy(o).cv; const cc = document.createElement('canvas'); cc.width = c.width * 2; cc.height = c.height * 2; const x = cc.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, cc.width, cc.height); cc.style.imageRendering = 'pixelated'; cc.style.maxWidth = '64px';
      grid.append(h('button', { class: 'choice', style: 'text-align:center;padding:8px', onclick: () => { if (placing) { UI.closeFull(); VILLAGE.place(o); } else UI.toast(esc(o.desc)); } }, cc, h('div', { style: 'font-size:12px;margin-top:4px' }, o.name), placed ? h('div', { class: 'note', style: 'margin:0' }, 'posé') : null));
    }
    return grid;
  }
  /* trophée : socle + objet dessiné d'après son nom */
  function trophy(o) {
    return PX.cached('trophy:' + o.id, () => {
      const b = PX.buf(32, 40); const n = (o.name + ' ' + (o.desc || '')).toLowerCase();
      const I = PX.INK, M = PX.RAMPS.metal, W = PX.RAMPS.wood;
      ART.box(b, 4, 28, 24, 8, 4, PX.RAMPS.stoneW);
      const col = PX.rampFrom(o.kind === 'rare' ? '#e6c06a' : ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a', '#7cc46a'][PX.strSeed(o.id) % 6], 5);
      const k = s => n.includes(s);
      if (k('vinyle') || k('disque') || k('platine') || k('galette')) { b.ellipse(16, 17, 11, 9, (x, y, dx, dy) => Math.hypot(dx, dy) < 0.3 ? col[3] : (Math.round(Math.hypot(dx, dy) * 6) & 1 ? PX.hex('#1a1622') : PX.hex('#2a2433'))); }
      else if (k('casque')) { for (let a = 0; a <= 20; a++) { const an = Math.PI + a / 20 * Math.PI; b.set(16 + Math.cos(an) * 10, 20 + Math.sin(an) * 12, M[4]); b.set(16 + Math.cos(an) * 9, 20 + Math.sin(an) * 11, M[5]); } b.rect(4, 17, 6, 10, col[2]); b.rect(22, 17, 6, 10, col[2]); }
      else if (k('enceinte') || k('ampli') || k('sono')) { b.rect(8, 6, 16, 22, M[2]); b.ellipse(16, 21, 6, 6, M[4]); b.ellipse(16, 11, 3, 3, M[4]); }
      else if (k('chaussure') || k('basket')) { b.poly([[5, 26], [7, 16], [16, 16], [18, 21], [28, 23], [28, 27]], col[3]); b.hline(5, 28, 26, PX.hex('#efe8dc')); b.hline(8, 15, 18, col[4]); }
      else if (k('dossard')) { b.rect(6, 8, 20, 18, PX.hex('#f3ead6')); b.rect(6, 8, 20, 4, col[3]); PX.text3(b, String(PX.strSeed(o.id) % 900 + 100), 10, 15, I); for (const x of [7, 24]) { b.set(x, 9, M[5]); b.set(x, 24, M[5]); } }
      else if (k('frontale') || k('lampe')) { b.rect(8, 16, 16, 4, col[2]); b.ellipse(16, 18, 5, 5, PX.hex('#fff6c8')); }
      else if (k('bâton')) { b.line(9, 26, 14, 5, M[5]); b.line(22, 26, 17, 5, M[5]); b.rect(13, 4, 3, 5, col[3]); b.rect(16, 4, 3, 5, col[3]); }
      else if (k('synth') || k('clavier') || k('boîte à rythmes') || k('machine')) { b.rect(4, 14, 24, 13, M[3]); for (let x = 6; x < 26; x += 3) b.rect(x, 21, 2, 5, PX.hex('#f3ead6')); for (let x = 7; x < 26; x += 5) b.set(x, 16, col[4]); }
      else if (k('cassette')) { b.rect(5, 12, 22, 14, col[3]); b.rect(9, 15, 14, 6, PX.hex('#f3ead6')); b.ellipse(12, 18, 2, 2, I); b.ellipse(20, 18, 2, 2, I); }
      else if (k('médaille') || k('trophée') || k('coupe')) { b.ellipse(16, 18, 7, 7, PX.hex('#e6c06a')); b.rect(13, 4, 6, 8, col[3]); }
      else if (k('carte') || k('affiche') || k('flyer') || k('poster') || k('plan')) { b.rect(6, 6, 20, 22, PX.hex('#f3ead6')); b.rect(8, 8, 16, 8, col[3]); for (let y = 18; y < 26; y += 3) b.hline(8, 22, y, PX.hex('#8a7a8a')); }
      else if (k('gourde') || k('flasque') || k('bouteille')) { b.rect(11, 8, 10, 19, col[3]); b.rect(13, 5, 6, 3, M[4]); b.vline(12, 9, 25, col[4]); }
      else { b.ellipse(16, 18, 9, 9, (x, y, dx, dy) => col[dx < -0.3 || dy < -0.3 ? 4 : 2]); b.set(13, 15, PX.hex('#ffffff')); }
      b.outline(I);
      return { cv: b.canvas(), w: 32, h: 40, ax: 16, ay: 38 };
    });
  }
  VILLAGE.trophy = trophy;

  function avatarEditor() {
    const L = SAVE.data.look;
    const prev = document.createElement('canvas'); const CW = (ART.CHAR && ART.CHAR.w) || 28, CHH = (ART.CHAR && ART.CHAR.h) || 48; prev.width = CW * 4; prev.height = CHH * 4; prev.style.imageRendering = 'pixelated'; prev.style.background = '#2a2238'; prev.style.border = '3px solid #1a1426';
    let dir = 0;
    const draw = () => { const spr = ART.character(L); const x = prev.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, prev.width, prev.height); x.drawImage(spr[['down', 'right', 'up', 'left'][dir]].idle[0], 0, 0, prev.width, prev.height); };
    const compris = Object.values(SAVE.data.nodes).filter(n => n.compris).length, vecu = Object.values(SAVE.data.nodes).filter(n => n.vecu).length;
    const row = (label, key, opts, fmt, lockFn) => h('div', { class: 'row', style: 'flex-wrap:wrap;justify-content:flex-start;gap:6px' }, h('div', { style: 'width:90px;font-size:13px' }, label),
      ...opts.map(v => { const lk = lockFn && lockFn(v); const b = h('button', { class: 'tab' + (L[key] === v ? ' on' : ''), title: lk || '', style: (fmt === 'col' ? `background:${v};width:28px;height:28px;padding:0;` : '') + (lk ? 'opacity:.35' : ''), onclick: () => { if (lk) { UI.toast(lk); return; } L[key] = v; SAVE.save(); draw(); b.parentNode.querySelectorAll('.tab').forEach(x => x.classList.remove('on')); b.classList.add('on'); GAME.player.spr = ART.character(L); } }, fmt === 'col' ? '' : (NAMES[v] || v)); return b; }));
    const NAMES = { short: 'court', bob: 'carré', long: 'long', bun: 'chignon', afro: 'afro', buzz: 'ras', ponytail: 'queue', curly: 'bouclé', mohawk: 'crête', none: 'aucun', cap: 'casquette', beanie: 'bonnet', headphones: 'casque', bucket: 'bob', tee: 't-shirt', hoodie: 'sweat', jacket: 'veste', tank: 'débardeur', stripe: 'rayé', pants: 'pantalon', shorts: 'short', skirt: 'jupe', cargo: 'cargo' };
    const hatLock = v => v === 'headphones' && compris < 1 ? 'Casque : obtiens un premier « Compris »' : v === 'bucket' && vecu < 1 ? 'Bob : vis une première expérience réelle' : null;
    const box = h('div', { style: 'display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start' },
      h('div', { style: 'text-align:center' }, prev, h('div', {}, h('button', { class: 'btn ghost', style: 'margin-top:6px;font-size:13px;padding:5px 10px', onclick: () => { dir = (dir + 1) % 4; draw(); } }, '↻ Tourner'))),
      h('div', { style: 'flex:1;min-width:260px' },
        row('Peau', 'skin', ART.SKINS, 'col'), row('Coiffure', 'hair', ART.HAIRS), row('Cheveux', 'hairC', ART.HAIRC, 'col'),
        row('Haut', 'topStyle', ART.TOPS), row('Couleur', 'top', ART.CLOTH, 'col'), row('Bas', 'bottom', ART.BOTS), row('Couleur', 'bot', ['#2c2c3a', '#2f4f6f', '#5a6a7a', '#8a5a3a', '#c9b08a', '#4a3a5a', '#e25a5a'], 'col'),
        row('Chaussures', 'shoe', ['#f3ead6', '#2c2c3a', '#e25a5a', '#4f7fe0', '#ffd84f'], 'col'), row('Chapeau', 'hat', ART.HATS, null, hatLock), row('Couleur', 'hatC', ART.CLOTH, 'col')));
    draw();
    return box;
  }

  /* la carte du village : une clairière avec ta maison, un étang, des emplacements libres */
  VILLAGE.build = function () {
    const B = WORLD.builder({ id: 'village', planet: 'village', branch: 'village', name: 'Mon village', W: 44, H: 34, seed: 777 });
    const { M } = TER, T = TER.T, rng = B.rng;
    B.fill(M.GRASS);
    for (let y = 0; y < 34; y++) for (let x = 0; x < 44; x++) { const e = Math.min(x, y, 43 - x, 33 - y); if (e < 2 + PX.fbm(x / 5, y / 5, 3, 2) * 3) B.set(x, y, M.FOREST); }
    B.blob(32, 22, 5, 3.4, M.WATER, 0.25);
    B.path([[22, 15], [22, 28]], 2, M.DIRT); B.path([[10, 20], [34, 20]], 2, M.DIRT);
    B.disc(22, 20, 3.2, M.PLAZA);
    const name = SAVE.data.name || 'toi';
    B.house(18.6, 14.4, { seed: 5, w: 160, wallH: 84, b: { sign: 'CHEZ ' + name.toUpperCase().slice(0, 10), signStyle: 'wood', flowerbox: true }, garden: false });
    B.sprite(22, 20.4, ART.fountain(), { fps: 6, sw: 64, sh: 22 });
    B.forestFill(0.6, ['leaf', 'leafB', 'leafP']);
    B.scatter(3, 3, 38, 28, 26, 3, (x, y) => { if (Math.hypot(x - 22, y - 20) < 9) return; rng() < 0.5 ? B.tree(x, y, { r: rng.int(28, 40), kind: rng() < 0.2 ? 'leafP' : 'leaf' }) : B.bush(x, y, { r: 10 }); });
    for (const [x, y] of [[17, 19.6], [27, 19.6], [22, 25.6]]) B.lampAt(x, y);
    B.animal({ kind: 'cat', x: 24, y: 16, col: '#e8a050' }); B.animal({ kind: 'duck', x: 32, y: 22, n: 2, spread: 30 });
    for (let i = 0; i < 300; i++) { const x = rng() * 44, y = rng() * 34; if (B.get(x | 0, y | 0) !== M.GRASS) continue; const tf = ART.tuft(rng.int(1, 30), rng() < 0.3); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.8, ax: 5, ay: tf.h - 1, z: -6 }); }
    B.R.spawn = { x: 22 * T, y: 23 * T };
    B.zone({ x: 0, y: 0, w: 44, h: 34, name: 'Mon village', node: null });
    const R = B.finish();
    R.gateObjs = [];
    R.village = true;
    VILLAGE.R = R;
    VILLAGE.sync(R);
    return R;
  };
  /* totem d'une planète : un étage par tranche de sujets compris, des fanions pour les expériences vécues */
  function totem(planet, comp, vec) {
    return PX.cached(`totem:${planet}:${comp}:${vec}`, () => {
      const lv = Math.min(8, Math.ceil(comp / 3)), col = PX.rampFrom(PLANETS[planet].col, 6), H = 40 + lv * 14 + 20;
      const b = PX.buf(48, H);
      ART.box(b, 6, H - 18, 36, 10, 6, PX.RAMPS.stoneW);
      for (let k = 0; k < lv; k++) { const y = H - 20 - (k + 1) * 14, w = 30 - k * 2; ART.box(b, 24 - w / 2, y, w, 10, 4, col); b.hline(24 - w / 2 + 2, 24 + w / 2 - 3, y + 8, col[5]); }
      const topY = H - 20 - lv * 14;
      b.ellipse(24, topY - 6, 6, 6, (x, y, dx, dy) => col[dx < -0.3 || dy < -0.3 ? 5 : 3]);
      for (let k = 0; k < Math.min(6, vec); k++) { const x = 8 + k * 6; b.vline(x, H - 34, H - 18, PX.RAMPS.wood[3]); b.rect(x + 1, H - 34, 4, 3, PX.hex(['#e8402e', '#ffd84f', '#52f2ff', '#7cc46a', '#ff8fb0', '#a66bff'][k])); }
      b.outline(PX.INK, { sides: 'lrb' });
      return { cv: b.canvas(), w: 48, h: H, ax: 24, ay: H - 3 };
    });
  }
  /* objets posés : entités du village, déplaçables */
  VILLAGE.sync = function (R) {
    R.ents = R.ents.filter(e => !e.trophy);
    R.items = R.items.filter(i => !i.trophy);
    [['musique', 15.6], ['trail', 28.4]].forEach(([p, tx]) => {
      const nodes = UDATA[p].nodes, comp = nodes.filter(n => SAVE.node(n.id).compris).length, vec = nodes.filter(n => SAVE.node(n.id).vecu).length, vu = nodes.filter(n => SAVE.node(n.id).vu).length;
      const t = totem(p, comp, vec), x = tx * TER.T, y = 17.4 * TER.T;
      const e = { type: 'sprite', x, y, cv: t.cv, ax: t.ax, ay: t.ay, trophy: true };
      R.ents.push(e);
      R.items.push({ id: 'totem-' + p, kind: 'concept', title: PLANETS[p].name, label: 'Totem · ' + PLANETS[p].name, x, y, h: t.h, ent: e, trophy: true, data: { title: PLANETS[p].name, kicker: `Ton totem grandit d'un étage tous les 3 sujets compris, et porte un fanion par expérience vécue.`, facts: [`${nodes.length} sujets sur la planète`], visual: { type: 'bars', items: [{ label: 'Vus', v: Math.round(100 * vu / nodes.length) }, { label: 'Compris', v: Math.round(100 * comp / nodes.length) }, { label: 'Vécus', v: Math.round(100 * vec / nodes.length) }] } } });
    });
    const all = allCollectibles();
    for (const v of SAVE.data.village) {
      const o = all.find(x => x.id === v.id); if (!o) continue;
      const t = trophy(o);
      const e = { type: 'sprite', x: v.x, y: v.y, cv: t.cv, ax: t.ax, ay: t.ay, trophy: true };
      R.ents.push(e);
      R.items.push({ id: 'v-' + o.id, kind: 'objet', title: o.name, label: o.name, data: o, x: v.x, y: v.y, h: 40, ent: e, trophy: true, village: true });
    }
  };
  VILLAGE.go = function () { if (GAME.R && GAME.R.id === 'village') { VILLAGE.open(); return; } MAP.travel('village'); };
  VILLAGE.place = function (o) {
    // pose devant le personnage, là où il regarde
    const P = GAME.player; const d = { down: [0, 40], up: [0, -40], left: [-40, 0], right: [40, 0] }[P.dir];
    const x = Math.round(P.x + d[0]), y = Math.round(P.y + d[1]);
    SAVE.data.village = SAVE.data.village.filter(v => v.id !== o.id);
    SAVE.data.village.push({ id: o.id, x, y }); SAVE.save();
    VILLAGE.sync(GAME.R);
    AUDIO.blip('good'); UI.toast(`<b>${esc(o.name)}</b> posé`, 'objet');
  };
  VILLAGE.pickup = function (o) { SAVE.data.village = SAVE.data.village.filter(v => v.id !== o.id); SAVE.save(); VILLAGE.sync(GAME.R); UI.toast(`<b>${esc(o.name)}</b> rangé`, 'objet'); };
  VILLAGE.inventory = function () { UI.full('Poser un objet', h('div', {}, h('p', { class: 'note' }, 'Choisis un objet : il sera posé devant toi. Touche-le ensuite pour le déplacer ou le ranger.'), inventory(true))); };
})();
