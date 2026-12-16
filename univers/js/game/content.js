/* Liaison contenu ↔ décor : chaque sujet de l'arbre devient des éléments posés sur des objets du monde
   (concepts, ressources, défis, expériences réelles, mini-jeux, habitants, objets, secrets),
   puis les passages gardés (cordons) selon la maîtrise des sujets parents. */
(function () {
  'use strict';
  const CONTENT = window.CONTENT = {};
  const T = TER.T;

  CONTENT.node = function (planet, id) { return (UDATA[planet].nodes || []).find(n => n.id === id); };
  CONTENT.region = function (planet, branch) { return (window.UCONTENT && UCONTENT[planet] && UCONTENT[planet].regions[branch]) || null; };

  const GAMES = {
    phrase: { title: 'Coup de crossfader', label: 'Borne : crossfader' },
    beatmatch: { title: 'Caler les beats', label: 'Borne : caler les beats' },
    camelot: { title: 'La roue de Camelot', label: 'Borne : roue de Camelot' },
    digging: { title: 'La bourse aux disques', label: 'Stand : digging' },
    setcurve: { title: 'Lire la piste', label: 'Borne : lire la piste' },
    'tap-tempo': { title: 'Taper le tempo' }, 'step-sequencer': { title: 'Boîte à rythmes' }, 'genre-match': { title: 'Qui joue quoi ?' },
    waveform: { title: 'Formes d\'onde' }, 'filter-sweep': { title: 'Ouvrir le filtre' }, 'pace-estimate': { title: 'Estimer son temps' },
    'pack-bag': { title: 'Préparer son sac' }, 'fuel-plan': { title: 'Plan de ravito' }, 'contour-read': { title: 'Lire les courbes' }, 'plan-builder': { title: 'Bâtir son plan' }
  };
  const gtitle = g => (GAMES[g] && GAMES[g].title) || g;
  CONTENT.GAMES = GAMES;

  function words(s) { return (s || '').toLowerCase(); }
  /* apparence d'un habitant d'après sa description */
  CONTENT.lookFrom = function (txt, seed) {
    const L = ART.randomLook(seed);
    const t = words(txt);
    const COL = { rouge: '#e25a5a', bleu: '#4f7fe0', vert: '#7cc46a', jaune: '#ffd84f', noir: '#2c2c3a', blanc: '#f3ead6', rose: '#ff8fb0', violet: '#7a5ad8', orange: '#ff9a4a', gris: '#8a8f9a', kaki: '#6a7a4a', marine: '#2f4f6f', beige: '#c9b08a', bordeaux: '#8a2a3a', turquoise: '#3fa7a0' };
    for (const k in COL) if (t.includes(k)) { L.top = COL[k]; break; }
    if (t.includes('casquette')) L.hat = 'cap';
    else if (t.includes('bonnet')) L.hat = 'beanie';
    else if (t.includes('bob')) L.hat = 'bucket';
    else if (t.includes('casque')) L.hat = 'headphones';
    if (t.includes('lunettes')) L.glasses = true;
    if (t.includes('sac')) L.backpack = L.backpack || '#c9b08a';
    if (t.includes('écharpe') || t.includes('foulard')) L.scarf = '#e25a5a';
    if (t.includes('sweat') || t.includes('capuche')) L.topStyle = 'hoodie';
    if (t.includes('veste') || t.includes('blouson')) L.topStyle = 'jacket';
    if (t.includes('marinière') || t.includes('rayé')) L.topStyle = 'stripe';
    if (t.includes('short')) L.bottom = 'shorts';
    if (t.includes('jupe') || t.includes('robe')) L.bottom = 'skirt';
    if (t.includes('cheveux gris') || t.includes('cheveux blancs') || t.includes('âgé')) L.hairC = '#c8c8c8';
    if (t.includes('dread') || t.includes('afro')) L.hair = 'afro';
    if (t.includes('chignon')) L.hair = 'bun';
    if (t.includes('queue')) L.hair = 'ponytail';
    if (t.includes('rasé')) L.hair = 'buzz';
    return L;
  };

  /* éléments d'un sujet, par ordre de priorité de placement */
  function itemsFor(def, planet, nodeId) {
    const node = CONTENT.node(planet, nodeId); if (!node) return [];
    const C = CONTENT.region(planet, def.branch);
    const out = [];
    const g = def.games && def.games[nodeId];
    if (g) out.push({ id: `g-${nodeId}`, kind: 'jeu', node: nodeId, title: gtitle(g), label: gtitle(g), game: g });
    const ch = node.deepen && node.deepen.challenge;
    if (ch) out.push({ id: `d-${nodeId}`, kind: 'defi', node: nodeId, title: ch.type === 'quiz' ? 'Défi : ' + node.name : gtitle(ch.game), label: 'Défi', data: ch });
    (node.live && node.live.quests || []).forEach(q => out.push({ id: `q-${q.id}`, kind: 'experience', node: nodeId, title: q.title, label: q.title, data: q }));
    if (node.discover) out.push({ id: `r-${nodeId}-0`, kind: 'ressource', node: nodeId, title: node.discover.title, label: node.discover.type === 'video' ? 'Vidéo' : 'Article', data: node.discover, intro: true });
    (node.deepen && node.deepen.resources || []).forEach((r, i) => out.push({ id: `r-${nodeId}-${i + 1}`, kind: 'ressource', node: nodeId, title: r.title, label: r.type === 'video' ? 'Vidéo' : r.type === 'podcast' ? 'Podcast' : 'Article', data: r }));
    if (C) {
      (C.concepts || []).filter(c => c.node === nodeId).forEach(c => out.push({ id: c.id, kind: 'concept', node: nodeId, title: c.title, label: c.title, data: c, text: words(c.title + ' ' + c.prop + ' ' + c.kicker) }));
      (C.secrets || []).filter(c => c.node === nodeId).forEach(c => out.push({ id: c.id, kind: 'secret', node: nodeId, title: c.title, label: 'Secret', data: c, secret: true, text: words(c.title + ' ' + c.prop) }));
      (C.collectibles || []).filter(c => c.node === nodeId).forEach(c => out.push({ id: c.id, kind: 'objet', node: nodeId, title: c.name, label: c.kind === 'rare' ? 'Objet rare' : 'Objet', data: c, secret: c.kind === 'rare' }));
    } else {
      // sans contenu rédigé : un concept par compétence du sujet
      (node.skills || []).forEach((s, i) => out.push({ id: `k-${nodeId}-${i}`, kind: 'concept', node: nodeId, title: s, label: s, data: { title: s, kicker: node.desc, facts: [], visual: { type: 'none' } } }));
      out.push({ id: `o-${nodeId}`, kind: 'objet', node: nodeId, title: 'Souvenir : ' + node.name, label: 'Objet', data: { name: 'Souvenir : ' + node.name, desc: node.hint || node.desc, kind: 'village' } });
    }
    for (const it of out) { it.text = it.text || words(it.title + ' ' + (it.data && (it.data.kind || it.data.type) || '')); it.planet = planet; it.region = def.id; }
    return out;
  }

  const FALLBACK = { concept: ['plaque', ['#3f7a55']], ressource: ['interpBoard', [3]], experience: ['noticeBoard', [9]], defi: ['chalkboard', [6]], jeu: ['arcade', ['#a66bff']], objet: ['chest', ['#e6c06a']], secret: ['plaque', ['#6a5a3a']] };

  CONTENT.bind = function (B, def) {
    const R = B.R, rng = PX.rng(R.seed + 5);
    const planet = def.planet;
    const used = new Set();
    for (const nodeId of Object.values(def.nodes)) {
      const items = itemsFor(def, planet, nodeId);
      const zones = R.zones.filter(z => z.node === nodeId);
      for (const it of items) {
        const cands = B.slots.filter(s => s.node === nodeId && !used.has(s) && s.kinds.includes(it.kind));
        let best = null, bs = -1;
        for (const s of cands) {
          let sc = 0; for (const t of s.tags) if (it.text.includes(t)) sc += 2;
          if (s.kinds[0] === it.kind) sc += 1;
          if (sc > bs) { bs = sc; best = s; }
        }
        let ent;
        if (best && (bs > 0 || it.kind !== 'concept' || cands.length > 2)) { used.add(best); ent = best.ent; }
        else {
          // objet de repli posé sur une case libre du quartier
          const z = zones.length ? zones[Math.floor(rng() * zones.length)] : { x: 4, y: 4, w: R.W - 8, h: R.H - 8 };
          const spot = freeSpot(B, z, rng);
          if (!spot) continue;
          const [name, args] = FALLBACK[it.kind] || FALLBACK.concept;
          ent = B.prop(name, spot[0], spot[1], args, { sw: 12, sh: 6 }); ent.fallback = true;
        }
        B.item(ent, it);
      }
      // habitants rédigés → emplacements d'habitants du sujet
      const C = CONTENT.region(planet, def.branch);
      const npcs = C ? (C.npcs || []).filter(n => n.node === nodeId) : [];
      const slots = B.npcSlots.filter(s => s.node === nodeId);
      slots.forEach((s, i) => {
        const n = npcs[i];
        const look = s.look || (n ? CONTENT.lookFrom(n.look + ' ' + n.role, PX.strSeed(n.id)) : null);
        B.npc({ id: n ? n.id : `npc-${nodeId}-${i}`, x: s.x, y: s.y, role: s.role, dir: s.dir, area: s.area, look, seed: 500 + i, item: n ? { id: n.id, kind: 'pnj', node: nodeId, title: n.name, label: n.name, data: n, planet, region: def.id } : null });
      });
      // habitants en surplus : promeneurs dans le quartier
      npcs.slice(slots.length).forEach((n, i) => {
        const z = zones[0]; if (!z) return; const spot = freeSpot(B, z, rng); if (!spot) return;
        B.npc({ id: n.id, x: spot[0], y: spot[1], role: 'wander', area: [z.x + 1, z.y + 1, z.w - 2, z.h - 2], look: CONTENT.lookFrom(n.look + ' ' + n.role, PX.strSeed(n.id)), item: { id: n.id, kind: 'pnj', node: nodeId, title: n.name, label: n.name, data: n, planet, region: def.id } });
      });
    }
  };
  const PATHS = new Set([TER.M.DIRT, TER.M.COBBLE, TER.M.PLAZA, TER.M.GRAVEL, TER.M.ASPHALT, TER.M.WOOD, TER.M.SAND, TER.M.TRACK]);
  function freeSpot(B, z, rng) {
    const R = B.R;
    for (let k = 0; k < 400; k++) {
      let x, y;
      if (k < 250) {
        // d'abord au bord d'un chemin, là où on passe
        const tx = Math.floor(z.x + 1 + rng() * (z.w - 2)), ty = Math.floor(z.y + 1 + rng() * (z.h - 2));
        if (PATHS.has(R.mat[ty * R.W + tx])) continue;
        let near = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (PATHS.has(R.mat[(ty + dy) * R.W + tx + dx])) near = true;
        if (!near) continue;
        x = tx + 0.5; y = ty + 0.8;
      } else { x = z.x + 1 + rng() * (z.w - 2); y = z.y + 1 + rng() * (z.h - 2); }
      const m = R.mat[Math.floor(y) * R.W + Math.floor(x)];
      if (m === TER.M.WATER || m === TER.M.CLIFF || m === TER.M.STAIRS || m === TER.M.FOREST) continue;
      const X = x * T, Y = y * T;
      if (R.solids.some(s => X > s.x - 18 && X < s.x + s.w + 18 && Y > s.y - 14 && Y < s.y + s.h + 22)) continue;
      if (R.items.some(i => Math.hypot(i.x - X, i.y - Y) < 40)) continue;
      return [x, y];
    }
    return null;
  }

  /* ---------- passages gardés ---------- */
  CONTENT.gates = function (R, gates) {
    R.gateObjs = [];
    for (const g of gates) {
      const X = g.x * T, Y = g.y * T;
      const spr = g.kind === 'v' ? ART.ropeV(g.len) : ART.rope(g.len);
      const ent = { type: 'sprite', x: X, y: Y, cv: spr.cv, ax: spr.ax, ay: spr.ay };
      const solid = g.kind === 'v' ? { x: X - 6, y: Y - g.len - 8, w: 12, h: g.len + 10 } : { x: X - g.len / 2 - 4, y: Y - 8, w: g.len + 8, h: 10 };
      const item = { id: 'gate-' + g.opens, kind: 'gate', title: g.label, label: g.label, gate: g, x: X + (g.kind === 'v' ? 18 : 0), y: Y + (g.kind === 'v' ? -g.len / 2 + 10 : 14), h: 30, hidden: false };
      const obj = { g, ent, solid, item, open: false };
      R.ents.push(ent);
      R.items.push(item); item.ent = ent;
      R.gateObjs.push(obj);
      // videur à côté du cordon
      const bx = g.kind === 'v' ? X + 18 : X + g.len / 2 + 16, by = g.kind === 'v' ? Y + 14 : Y + 4;
      obj.bouncer = { id: 'bouncer-' + g.opens, x: bx / T, y: by / T, role: 'stand', dir: 'down', look: { skin: '#7a4a2b', hair: 'buzz', hairC: '#2a1d1f', top: '#2c2c3a', topStyle: 'jacket', inner: '#2c2c3a', bot: '#2c2c3a', bottom: 'pants', shoe: '#2c2c3a', hat: 'none', glasses: true, mouth: 'flat' } };
      R.npcs.push(obj.bouncer);
    }
    CONTENT.refreshGates(R);
  };
  CONTENT.refreshGates = function (R) {
    for (const o of R.gateObjs || []) {
      const open = SAVE.data.settings.admin || !!SAVE.node(o.g.req).compris;
      if (open === o.open && o.init) continue;
      o.init = true; o.open = open;
      o.ent.hidden = open;
      o.item.hidden = open;
      if (open) { WORLD.removeSolid(R, o.solid); }
      else if (!R.solids.includes(o.solid)) WORLD.addSolid(R, o.solid);
      // bloquer ou libérer la navigation sous le cordon
      o.solid.pass = false; gateNav(R, o, open);
      // le videur s'écarte
      const a = window.NPC && NPC.actors.find(x => x.id === o.bouncer.id);
      if (a) { if (open) { a.x = a.home.x + (o.g.kind === 'v' ? 0 : 20); a.y = a.home.y + (o.g.kind === 'v' ? 40 : 0); a.dir = 'down'; } else { a.x = a.home.x; a.y = a.home.y; } }
    }
  };

  function gateNav(R, o, free) {
    const s = o.solid;
    for (let ty = Math.floor(s.y / T); ty <= Math.floor((s.y + s.h) / T); ty++) for (let tx = Math.floor(s.x / T); tx <= Math.floor((s.x + s.w) / T); tx++) {
      const cx = tx * T + 16, cy = ty * T + 16;
      if (cx > s.x - 4 && cx < s.x + s.w + 4 && cy > s.y - 4 && cy < s.y + s.h + 4) R.nav[ty * R.W + tx] = free ? (WORLD.tileBlocked(R, tx, ty) ? 1 : 0) : 1;
    }
  }
  /* cordons à sens unique : on ressort toujours d'un quartier fermé (arrivé par le carnet, la carte ou une sauvegarde).
     Un cordon fermé laisse passer le joueur qui se trouve dans le quartier qu'il garde, ou qui vient d'en sortir (il est encore dessus). */
  CONTENT.gatePass = function (R, P, zoneNode) {
    for (const o of R.gateObjs || []) {
      const s = o.solid;
      if (o.open) { s.pass = false; continue; }
      // côté intérieur du cordon : celui du centre du quartier gardé
      if (o.inner == null) { const z = R.zones.find(z => z.node === o.g.opens); const gx = s.x + s.w / 2, gy = s.y + s.h / 2; o.inner = !z ? 0 : o.g.kind === 'v' ? Math.sign((z.x + z.w / 2) * TER.T - gx) : Math.sign((z.y + z.h / 2) * TER.T - gy); o.gc = o.g.kind === 'v' ? gx : gy; }
      const side = o.g.kind === 'v' ? Math.sign(P.x - o.gc) : Math.sign(P.y - o.gc);
      const inside = zoneNode === o.g.opens && (!o.inner || side === o.inner);
      const near = P.x + 6 > s.x && P.x - 6 < s.x + s.w && P.y + 1 > s.y && P.y - 5 < s.y + s.h;   // pieds encore sur le cordon
      const pass = inside || (near && o.wasInside);
      if (!near) o.wasInside = inside; else if (inside) o.wasInside = true;
      if (pass !== !!s.pass) { s.pass = pass; gateNav(R, o, pass); }
    }
  };

  /* chemin du joueur (toucher pour marcher) : les cordons fermés qui bordent la zone où il se trouve et la protègent
     sont franchissables vers l'extérieur, de proche en proche */
  CONTENT.withExits = function (R, P, fn) {
    const closed = (R.gateObjs || []).filter(o => !o.open && !o.solid.pass);
    if (!closed.length) return fn();
    const { W, H, nav } = R, T2 = TER.T, freed = [];
    const zoneAt = (x, y) => { const z = R.zones.find(z => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h); return z && z.node; };
    for (let round = 0; round < 6; round++) {
      const seen = new Uint8Array(W * H), q = [Math.floor(P.y / T2) * W + Math.floor(P.x / T2)], nodes = new Set();
      seen[q[0]] = 1;
      while (q.length) { const k = q.pop(), x = k % W, y = (k / W) | 0; const zn = zoneAt(x, y); if (zn) nodes.add(zn);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (!nav[j] && !seen[j]) { seen[j] = 1; q.push(j); } } }
      const add = closed.filter(o => !freed.includes(o) && nodes.has(o.g.opens));
      if (!add.length) break;
      for (const o of add) { gateNav(R, o, true); freed.push(o); }
    }
    try { return fn(); } finally { for (const o of freed) gateNav(R, o, false); }
  };

  /* construit une région prête à jouer */
  CONTENT.buildRegion = function (id) {
    const def = REGIONS[id];
    const B = def.build();
    CONTENT.bind(B, def);
    const R = B.finish();
    CONTENT.gates(R, B.gates);
    R.def = def;
    return R;
  };
})();
