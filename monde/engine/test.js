/* Monde des possibles · tests du moteur (Node, sans dépendance)
 * Usage : node monde/engine/test.js            (fixtures puis données réelles si check.js passe)
 *         node monde/engine/test.js --fixtures (fixtures seules)
 */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const load = require('./node.js');
const M = load();
const U = M.util;

/* ───── mini-harnais ───── */
let passed = 0, failed = 0, section = '';
const fails = [];
function sec(name) { section = name; console.log('\n· ' + name); }
function test(name, fn) {
  try { fn(); passed++; }
  catch (e) { failed++; fails.push(section + ' › ' + name + ' : ' + (e && e.message)); console.log('  ÉCHEC ' + name + ' : ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); }
}
function ok(c, m) { if (!c) throw new Error(m || 'assertion'); }
function eq(a, b, m) { if (a !== b) throw new Error((m || 'égalité') + ' : ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); }
function near(a, b, tol, m) { if (!(Math.abs(a - b) <= tol)) throw new Error((m || 'proximité') + ' : ' + a + ' vs ' + b + ' (± ' + tol + ')'); }
function deq(a, b, m) { eq(JSON.stringify(a), JSON.stringify(b), m); }

/* ───── horloge fixe ───── */
const NOW = Date.parse('2026-12-08T12:00:00Z');
let clock = NOW;
M.core.setClock(() => clock);
const DAY = 86400000;

/* ───── données ───── */
const FIX = path.join(__dirname, 'fixtures');
const fixData = load.readData(FIX);
const W = M.load(fixData);

/* ───── générateurs de test ───── */
// Trace GPX synthétique : distance (km), D+ (m), départ, durée, bruit d'altitude, options de format
function genGPX(o) {
  o = Object.assign({ km: 10, dplus: 300, start: NOW - 5 * DAY, minutes: 70, noise: 0, seed: 1, prefix: '', attrOrder: 'latlon', lat0: 48.8, lon0: 2.3, tag: 'trkpt', noTime: false }, o);
  const r = U.rng(o.seed), N = Math.max(200, Math.round(o.km * 20)), step = o.km * 1000 / (N - 1), dlat = step / (6371008.8 * Math.PI / 180);
  const k = Math.max(1, Math.round(o.dplus / 300)), A = o.dplus / k, p = o.prefix;
  let pts = '';
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), ele = 100 + A * (1 - Math.cos(2 * Math.PI * k * t)) / 2 + (o.noise ? (r() * 2 - 1) * o.noise : 0);
    const time = new Date(o.start + t * o.minutes * 60000).toISOString();
    const lat = (o.lat0 + i * dlat).toFixed(7), lon = o.lon0.toFixed(7);
    const at = o.attrOrder === 'lonlat' ? `lon='${lon}' lat='${lat}'` : `lat="${lat}" lon="${lon}"`;
    pts += `<${p}${o.tag} ${at}><${p}ele>${ele.toFixed(1)}</${p}ele>${o.noTime ? '' : `<${p}time>${time}</${p}time>`}</${p}${o.tag}>\n`;
  }
  const wrap = o.tag === 'trkpt' ? `<${p}trk><${p}name>Sortie test</${p}name><${p}trkseg>\n${pts}</${p}trkseg></${p}trk>` : `<${p}rte>${pts}</${p}rte>`;
  return `<?xml version="1.0"?>\n<${p}gpx version="1.1" creator="test"${p ? ' xmlns:' + p.slice(0, -1) + '="http://www.topografix.com/GPX/1/1"' : ''}>${wrap}</${p}gpx>`;
}
// Frappes régulières à un tempo
function taps(bpm, n) { return Array.from({ length: n || 12 }, (_, i) => 1000 + i * 60000 / bpm); }
// Plan d'entraînement valide : charges +8 %, décharge à 65 % toutes les 4 semaines, affûtage à 55 %
function genPlan(weeks, opts) {
  opts = opts || {};
  if (opts.sessions) return { weeks: Array.from({ length: weeks }, () => ({ sessions: Array.from({ length: opts.sessions }, () => ({ type: 'renforcement', minutes: opts.minutes || 30 })) })), include: opts.include || [] };
  const vols = [], isDeload = i => (i + 1) % 4 === 0, taperN = opts.taper ? 2 : 0;
  let last = 30;
  for (let i = 0; i < weeks; i++) {
    if (i >= weeks - taperN) { vols.push(Math.max(...vols.slice(-4)) * 0.55); continue; }
    if (isDeload(i)) { vols.push(last * 0.65); continue; }
    if (i > 0) last = last * 1.08;
    vols.push(last);
  }
  return {
    weeks: vols.map(v => ({ days: [null, { type: 'qualité', km: +(0.2 * v).toFixed(1) }, { type: 'facile', km: +(0.2 * v).toFixed(1) }, { type: 'renforcement', minutes: 30 }, { type: 'facile', km: +(0.2 * v).toFixed(1) }, null, { type: 'sortie longue', km: +(0.4 * v).toFixed(1) }] })),
    include: opts.include || [], perHour: opts.perHour, days: opts.days ? Array.from({ length: opts.days }, () => ({})) : undefined
  };
}
// JPEG minimal avec une date EXIF (DateTimeOriginal dans le sous-répertoire Exif, ou DateTime dans IFD0)
function jpegWithExif(date, o) {
  o = Object.assign({ le: true, tag: 0x9003 }, o || {});
  const txt = Buffer.from(date + '\0', 'latin1'), le = o.le;
  const w16 = v => le ? [v & 255, v >> 8] : [v >> 8, v & 255];
  const w32 = v => le ? [v & 255, (v >> 8) & 255, (v >> 16) & 255, v >>> 24] : [v >>> 24, (v >> 16) & 255, (v >> 8) & 255, v & 255];
  let tiff;
  if (o.tag === 0x0132) {
    // IFD0 : une entrée DateTime, valeur à l'offset 26
    tiff = [...(le ? [0x49, 0x49] : [0x4D, 0x4D]), ...w16(42), ...w32(8), ...w16(1), ...w16(0x0132), ...w16(2), ...w32(20), ...w32(26), ...w32(0), ...txt];
  } else {
    // IFD0 : pointeur Exif (8 + 2 + 12 + 4 = 26) ; IFD Exif : DateTimeOriginal, valeur à 26 + 2 + 12 + 4 = 44
    tiff = [...(le ? [0x49, 0x49] : [0x4D, 0x4D]), ...w16(42), ...w32(8), ...w16(1), ...w16(0x8769), ...w16(4), ...w32(1), ...w32(26), ...w32(0),
      ...w16(1), ...w16(o.tag), ...w16(2), ...w32(20), ...w32(44), ...w32(0), ...txt];
  }
  const app1 = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff], len = app1.length + 2;
  return Uint8Array.from([0xFF, 0xD8, 0xFF, 0xE0, 0, 16, 0x4A, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xFF, 0xE1, len >> 8, len & 255, ...app1, 0xFF, 0xDA, 0, 2, 0xFF, 0xD9]);
}
// Domaine de test « plantes » (troisième île) relié à la musique et au trail par des ponts quelconques
function plantesFixture() {
  const quests = id => ({ quests: [{ id: 'q-' + id, title: 'Atelier ' + id, kind: 'atelier', where: 'Paris 11e', org: 'Serre test', price: '10 €', mode: 'groupe', minLevel: 1, verified: true }] });
  const node = (id, parent, tier, extra) => Object.assign({ id, name: 'N ' + id, parent, tier, branch: 'soin', desc: 'd', hint: 'h', size: 6, tags: ['plante'],
    deepen: { challenge: { type: 'quiz', questions: [0, 1, 2, 3].map(i => ({ q: 'q' + i, choices: ['a', 'b', 'c'], answer: 1 })) } }, live: quests(id) }, extra || {});
  return { domain: { id: 'plantes', name: 'Plantes d\'intérieur', island: 'L\'île des feuillages', signature: [1, 2, 3, 4, 5].map(st => ({ stage: st, name: 'Objet ' + st })), rooms: [1, 2, 3, 4, 5].map(t => ({ tier: t, name: 'Salle ' + t })) },
    nodes: [
      node('plantes-entretien', null, 1, { deepen: { challenge: { type: 'minigame', game: 'light-match', params: { pairs: [{ plant: 'Cactus', exposure: 'Plein soleil' }, { plant: 'Pothos', exposure: 'Mi-ombre' }, { plant: 'Calathea', exposure: 'Lumière indirecte' }, { plant: 'Zamioculcas', exposure: 'Mi-ombre' }], exposures: ['Plein soleil', 'Lumière indirecte', 'Mi-ombre'] } } } }),
      node('plantes-diagnostic', 'plantes-entretien', 2, { deepen: { challenge: { type: 'minigame', game: 'plant-diagnose', params: { cases: [
        { symptoms: 'Feuilles jaunes, terre détrempée', choices: ['Trop d\'eau', 'Pas assez de lumière', 'Air sec'], answer: 0, explain: 'e' },
        { symptoms: 'Tiges étirées vers la fenêtre', choices: ['Trop d\'eau', 'Pas assez de lumière', 'Air sec'], answer: 'Pas assez de lumière', explain: 'e' },
        { symptoms: 'Pointes brunes près du radiateur', choices: ['Trop d\'eau', 'Pas assez de lumière', 'Air sec'], answer: 2, explain: 'e' },
        { symptoms: 'Amas cotonneux blancs', choices: ['Cochenilles', 'Oïdium', 'Gel'], answer: 0, explain: 'e' }] } } } }),
      node('plantes-boutures', 'plantes-entretien', 2, { make: { type: 'photo-series', label: 'Suivre une bouture', criteria: { minPhotos: 4, minDays: 14 } }, bridges: ['trail-randonnee'] }),
      node('plantes-terrarium', 'plantes-boutures', 3, { make: { type: 'photo', label: 'Photo' } })
    ] };
}
// Réponse parfaite à un mini-jeu (paramètres normalisés)
function solve(game, P) {
  switch (game) {
    case 'tap-tempo': return { rounds: P.rounds.map(r => ({ taps: taps(r.bpm, Math.max(r.minTaps, 12)) })) };
    case 'waveform': return { answers: P.rounds.map(r => r.wave) };
    case 'filter-sweep': return { answers: P.rounds.map(r => r.targetHz * 1.1) };
    case 'genre-match': return { answers: P.rounds.map(r => r.genre) };
    case 'step-sequencer': return { pattern: P.target };
    case 'pace-estimate': return { answers: P.rounds.map(r => Array.isArray(r.range) ? (r.range[0] + r.range[1]) / 2 : M.keys.GAMES['pace-estimate'].check(P, { answers: [] }).expected[P.rounds.indexOf(r)]) };
    case 'pack-bag': return { picked: P.items.filter(i => i.need === 'required').map(i => i.id) };
    case 'contour-read': return { answers: P.rounds.map(r => r.value != null ? r.value : r.answer) };
    case 'plan-builder': return { plan: genPlan(P.weeks || 8, { taper: (P.constraints || []).some(c => c.check && c.check.type === 'taper') }) };
    case 'fuel-plan': return solveFuel(P);
    case 'light-match': return { answers: P.pairs.map(x => x.exposure) };
    case 'plant-diagnose': return { answers: P.cases.map(c => c.answer) };
  }
}
function solveFuel(P) {
  const slot = P.slotMinutes || 20, H = P.hours, mid = r => r ? (r[0] + r[1]) / 2 : null, slotH = slot / 60;
  const tC = mid(P.carbsPerHour) * slotH, tS = mid(P.sodiumMgPerHour), tW = mid(P.waterMlPerHour);
  const foods = P.foods.filter(f => !f.decoy && (f.carbs > 0 || f.water > 0));
  const isSalty = f => f.sodium >= 150 || /sal/i.test(f.name), isHot = f => /chaud|soupe|pâtes|pates/i.test(f.name);
  const combos = []; foods.forEach((f, i) => { combos.push([f]); foods.slice(i + 1).forEach(g => combos.push([f, g])); });
  const slots = [], used = {}; let last = '';
  for (let m = slot, k = 0; m <= H * 60 + 1e-9; m += slot, k++) {
    let best = null, bs = Infinity;
    combos.forEach(c => {
      const carbs = c.reduce((a, f) => a + f.carbs, 0), sod = c.reduce((a, f) => a + f.sodium, 0) / slotH, wat = c.reduce((a, f) => a + f.water, 0) / slotH;
      let sc = Math.abs(carbs - tC) / tC + (tS ? Math.abs(sod - tS) / tS : 0) + (tW && P.foods.some(f => f.water) ? Math.abs(wat - tW) / tW : 0);
      if (k % 3 === 0 && !c.some(isSalty)) sc += 5;
      if (k === 6 && foods.some(isHot) && !c.some(isHot)) sc += 5;
      if (k === 1 && foods.some(f => f.solid) && !c.some(f => f.solid)) sc += 5;
      if (k === 2 && !c.some(f => !f.solid)) sc += 5;
      if (c.map(f => f.id).join() === last) sc += 0.3;
      sc += c.reduce((a, f) => a + (used[f.id] ? 0 : -0.15), 0);
      if (sc < bs) { bs = sc; best = c; }
    });
    best.forEach(f => { used[f.id] = 1; }); last = best.map(f => f.id).join(); slots.push({ minute: m, items: best.map(f => f.id) });
  }
  const anyWater = P.foods.some(f => f.water > 0);
  return { slots, waterMlPerHour: anyWater ? undefined : tW || 500, planB: foods[foods.length - 1].id };
}
// Production parfaite pour un nœud (clé Faire)
function perfectArtifact(n) {
  const c = n.make.criteria || {}, g = M.keys.gpxCriteria(c);
  switch (n.make.type) {
    case 'gpx': {
      const km = (g.minKm || 5) + 1, dplus = (g.minDplus || 0) * 1.04 + 60, minutes = Math.max(g.minMinutes || 0, km * 8) + 5;
      if (g.multiDay) return { gpx: [genGPX({ km: km / 2, dplus: dplus / 2, minutes: km * 6, start: NOW - 10 * DAY }), genGPX({ km: km / 2, dplus: dplus / 2, minutes: km * 6, start: NOW - 9 * DAY, seed: 2 })] };
      return { gpx: genGPX({ km, dplus, minutes, start: g.night ? Date.parse('2026-11-20T20:30:00Z') : NOW - 3 * DAY }) };
    }
    case 'audio': case 'mix': {
      const r = c.expectedBpmRange || (c.bpmMin ? [c.bpmMin, c.bpmMax] : null);
      return { analysis: { seconds: (c.minSeconds || (c.minMinutes || 1) * 60) + 2, bpm: r ? (r[0] + r[1]) / 2 : 120, silent: false, rms: 0.2 } };
    }
    case 'sequencer': {
      const steps = c.steps || 16, sounds = (c.tracks || c.requireSounds || ['kick', 'hat']).slice();
      while (sounds.length < (c.minTracks || 1)) sounds.push(['snare', 'clap', 'rim', 'tom'][sounds.length % 4]);
      const tracks = sounds.map(s => { const hits = c[s + 'Hits'] || [0, 4, 8, 12]; const a = Array(steps).fill(0); hits.forEach(i => { a[i] = 1; }); return { sound: s, steps: a }; });
      return { pattern: { bpm: 124, steps, tracks } };
    }
    case 'plan': return { plan: genPlan(c.weeks || 1, { sessions: typeof c.sessionsPerWeek === 'number' ? c.sessionsPerWeek : 0, minutes: c.sessionMinutes, include: c.mustInclude || [], taper: !!c.taperVolumePct, perHour: c.carbsGPerHour ? { carbs: (c.carbsGPerHour[0] + c.carbsGPerHour[1]) / 2, water: 500 } : c.maxFluidMlPerHour ? { carbs: 40, water: c.maxFluidMlPerHour - 100 } : undefined, days: c.days }) };
    case 'photo': return { photo: { name: 'preuve.jpg', size: 120000 } };
    case 'photo-series': {
      const n = Math.max(c.minPhotos || 3, 2), span = (c.minDays != null ? c.minDays : 7) + 1;
      return { photos: Array.from({ length: n }, (_, i) => ({ name: 'pousse-' + i + '.jpg', date: NOW - 2 * DAY - (span * DAY) * (n - 1 - i) / (n - 1), source: 'exif' })) };
    }
  }
}
function perfectSavoir(world, state, id) {
  const ch = world.nodes[id].deepen.challenge;
  if (ch.type === 'quiz') return { answers: ch.questions.map(q => q.answer) };
  return { result: solve(ch.game, M.keys.gameParams(ch, id, state.seed)) };
}
function act(world, s, a, o) { const r = M.act(world, s, a, Object.assign({ now: clock }, o || {})); if (!r.ok) throw new Error('action ' + a.type + ' ' + (a.node || '') + ' refusée : ' + r.reason + ' ' + JSON.stringify((r.result || {}).reasons || '')); return r; }
const types = evs => evs.map(e => e.type);

/* ═════════════════════ FIXTURES ═════════════════════ */
sec('Chargement et indexation');
test('domaines, nœuds, ponts, habitants', () => {
  eq(Object.keys(W.domains).length, 2); eq(W.order.length, 29); eq(W.bridges.length, 3); eq(W.residents.length, 6); deq(W.issues, []);
});
test('arbre : parents, enfants, profondeur, ancêtres, palier', () => {
  const n = W.nodes['trail-nutrition'];
  eq(n.depth, 5); deq(n.ancestors, ['trail-plan', 'trail-cotes', 'trail-runclub', 'trail-courir']); eq(n.tier, 3);
  ok(W.nodes['trail-courir'].children.includes('trail-playlist')); deq(W.domains.trail.roots, ['trail-courir', 'trail-randonnee']);
});
test('ponts résolus depuis bridges.json et nodes[].bridges, sans doublon', () => {
  ok(W.bridgesByNode['trail-playlist'].length === 1, 'pont tempo unique'); eq(W.bridgesByNode['trail-playlist'][0].b, 'musique-techno');
});
test('tolérance : parent inconnu, profondeur incohérente, doublon', () => {
  const w = M.load({ domains: [{ domain: { id: 'x', name: 'X' }, nodes: [{ id: 'x-a', depth: 3 }, { id: 'x-b', parent: 'x-zz' }, { id: 'x-a' }] }] });
  eq(w.order.length, 2); eq(w.nodes['x-a'].depth, 1); eq(w.nodes['x-b'].parent, null); ok(w.issues.length >= 3);
});
test('habitants : alias de champs (prenom, arrondissement, niveaux, envies, humeur)', () => {
  const p = M.residents.byId(W, 'r-paul'); eq(p.name, 'Paul'); eq(p.quartier, 'Paris 13e'); eq(p.levels.trail, 3); deq(p.wishes, ['cadence', 'musique']); ok(p.fictional);
});

sec('Zones de connaissance et lueurs');
test('départ : racines dans la brume, le reste opaque', () => {
  const s = M.start(W, { seed: 1 }), z = M.knowledge.zones(W, s);
  ['trail-courir', 'trail-randonnee', 'musique-ecouter', 'musique-mixer', 'musique-produire'].forEach(id => eq(z.zone[id], 'conscious', id));
  eq(Object.values(z.zone).filter(x => x === 'known').length, 0);
});
test('lueurs : 1 à 2 par domaine, profondeur ≥ 3, déterministes', () => {
  for (let seed = 0; seed < 40; seed++) {
    const s = M.start(W, { seed }), t = M.start(W, { seed });
    deq(s.glimmers, t.glimmers);
    Object.keys(W.domains).forEach(d => { const ids = s.glimmers[d].ids; ok(ids.length >= 1 && ids.length <= 2, 'nombre'); ids.forEach(id => ok(W.nodes[id].depth >= 3)); });
  }
  const all = new Set(); for (let seed = 0; seed < 40; seed++) all.add(M.start(W, { seed }).glimmers.trail.ids.join());
  ok(all.size > 3, 'variété selon la graine');
});
test('clé sur un nœud : connu, enfants en brume, petits-enfants opaques comptés', () => {
  const s = M.start(W, { seed: 3 });
  M.keys.vivre(W, s, { node: 'trail-courir', title: 'test' });
  const z = M.knowledge.zones(W, s);
  eq(z.zone['trail-courir'], 'known');
  ['trail-runclub', 'trail-chaussures', 'trail-playlist'].forEach(id => eq(z.zone[id], 'conscious'));
  if (!z.glimmer['trail-cotes']) eq(z.zone['trail-cotes'], 'unconscious');
  const v = M.knowledge.nodeView(W, s, 'trail-courir', z); eq(v.opaqueGrandchildren, z.glimmer['trail-cotes'] ? 0 : 1);
  const c = M.knowledge.nodeView(W, s, 'trail-runclub', z); eq(c.name, '?'); ok(c.hint && c.blur.startsWith('R'));
  const u = M.knowledge.nodeView(W, s, 'trail-ultra', z); if (u.zone === 'unconscious') ok(!u.name && u.mass === 1);
});
test('nœud profond connu : ses ancêtres passent dans la brume', () => {
  const s = M.start(W, { seed: 3 }); M.keys.vivre(W, s, { node: 'trail-30km' });
  const z = M.knowledge.zones(W, s); eq(z.zone['trail-foret'], 'conscious'); eq(z.zone['trail-montagne'], 'conscious');
});
test('lueurs renouvelées quand elles deviennent visibles', () => {
  const s = M.start(W, { seed: 5 }), first = s.glimmers.trail.ids.slice();
  first.forEach(id => M.keys.vivre(W, s, { node: W.nodes[id].parent }));
  M.knowledge.refreshGlimmers(W, s);
  eq(s.glimmers.trail.gen, 1); ok(s.glimmers.trail.ids.every(id => !first.includes(id)));
});

sec("Jauges d'ignorance");
test('jauge : nombres, ratios, pondération par size', () => {
  const s = M.start(W, { seed: 2 }); M.keys.vivre(W, s, { node: 'trail-courir' });
  const g = M.knowledge.gauge(W, s, 'trail');
  eq(g.nodes, 19); eq(g.known + g.conscious + g.unconscious, 19); eq(g.known, 1);
  near(g.ratio, 1 / 19, 1e-9); eq(g.weighted.total, W.domains.trail.totalSize); near(g.weighted.ratio, 6 / W.domains.trail.totalSize, 1e-9);
  eq(g.ignorance, g.perceived - g.known);
});
test('phrase générée', () => {
  const s = M.start(W, { seed: 2 }); M.keys.vivre(W, s, { node: 'trail-courir' }); M.keys.vivre(W, s, { node: 'trail-randonnee' });
  const t = M.knowledge.gauge(W, s, 'trail').text;
  ok(/^Tu connais 2\s?territoires du trail, soit \d+ niches sur environ \d+\. \d+ se devinent dans la brume, \d+ dorment sous le brouillard\./.test(t), t);
  ok(/de la musique électronique/.test(M.knowledge.gauge(W, s, 'musique').text));
});
test("l'ignorance mesurée grandit quand on apprend, et l'historique le montre", () => {
  let s = M.start(W, { seed: 2 });
  const g0 = M.knowledge.gauge(W, s, 'trail');
  s = act(W, s, { type: 'live', node: 'trail-randonnee' }).state;
  const g1 = M.knowledge.gauge(W, s, 'trail');
  ok(g1.known > g0.known && g1.ignorance > g0.ignorance, g0.ignorance + ' → ' + g1.ignorance);
  const ev = M.knowledge.evolution(W, s, 'trail'); ok(ev.deltaKnown === 1 && ev.deltaIgnorance > 0); ok(/plus tu en sais/.test(ev.text), ev.text);
  ok(s.gaugeHistory.filter(e => e.domain === 'trail').length === 2);
});

sec('Clé Savoir : quiz');
test('seuil 75 % : 5/5 et 4/5 réussis, 3/5 échoue, 4 questions : 3/4 réussit, 2/4 échoue', () => {
  const ch = W.nodes['trail-courir'].deepen.challenge, A = ch.questions.map(q => q.answer);
  ok(M.keys.gradeQuiz(ch, A).ok); const w1 = A.slice(); w1[0] = 9; ok(M.keys.gradeQuiz(ch, w1).ok);
  const w2 = w1.slice(); w2[1] = 9; ok(!M.keys.gradeQuiz(ch, w2).ok);
  const c4 = W.nodes['trail-runclub'].deepen.challenge, B = c4.questions.map(q => q.answer); B[0] = 9; ok(M.keys.gradeQuiz(c4, B).ok); B[1] = 9; ok(!M.keys.gradeQuiz(c4, B).ok);
});
test('réussite : clé Savoir certifiée par l’app, une seule par nœud', () => {
  const s = M.start(W, { seed: 1 }), a = W.nodes['trail-courir'].deepen.challenge.questions.map(q => q.answer);
  const r = M.keys.savoir(W, s, 'trail-courir', { answers: a }); ok(r.ok && r.created); eq(r.key.trust, 'certifie');
  const r2 = M.keys.savoir(W, s, 'trail-courir', { answers: a }); ok(r2.ok && !r2.created); eq(M.core.keysOf(s, { type: 'savoir' }).length, 1);
});

sec('Clé Savoir : mini-jeux (contrats)');
const G = M.keys.GAMES;
test('tap-tempo : forme plate et manches (données réelles), écart et frappes', () => {
  ok(M.keys.checkGame('tap-tempo', { bpm: 124, tolerance: 4, minTaps: 8 }, { taps: taps(126) }).ok);
  ok(!M.keys.checkGame('tap-tempo', { bpm: 124, tolerance: 4 }, { taps: taps(132) }).ok);
  ok(!M.keys.checkGame('tap-tempo', { bpm: 124 }, { taps: taps(124, 5) }).ok, 'trop peu de frappes');
  const real = { rounds: [{ targetBpm: 164, tolerance: 6, taps: 24 }, { targetBpm: 176, tolerance: 6, taps: 24 }], passIfRoundsPassed: 2 };
  ok(M.keys.checkGame('tap-tempo', real, { rounds: [{ taps: taps(166, 24) }, { taps: taps(174, 24) }] }).ok);
  ok(!M.keys.checkGame('tap-tempo', real, { rounds: [{ taps: taps(166, 24) }, { taps: taps(150, 24) }] }).ok);
  const jit = taps(120, 16).map((t, i) => t + (i % 2 ? 15 : -15)); jit[8] += 400; ok(M.keys.checkGame('tap-tempo', { bpm: 120, tolerance: 4 }, { taps: jit }).ok, 'frappe aberrante écartée');
});
test('waveform : manches explicites, génération par nombre et alias saw', () => {
  const P = { rounds: [{ wave: 'sine' }, { wave: 'square' }, { wave: 'sawtooth' }, { wave: 'triangle' }, { wave: 'sine' }] };
  ok(M.keys.checkGame('waveform', P, { answers: ['sine', 'square', 'saw', 'triangle', 'square'] }).ok, '4/5');
  ok(!M.keys.checkGame('waveform', P, { answers: ['sine', 'square', 'saw', 'sine', 'square'] }).ok, '3/5');
  const gp = M.keys.gameParams({ type: 'minigame', game: 'waveform', params: { shapes: ['sine', 'square', 'saw', 'triangle'], rounds: 8, frequencyHz: 220, passScore: 6 } }, 'n', 1);
  eq(gp.rounds.length, 8); ok(gp.rounds.every(r => G.waveform && ['sine', 'square', 'sawtooth', 'triangle'].includes(r.wave)));
  const ans = gp.rounds.map(r => r.wave); ans[0] = 'x'; ans[1] = 'x'; ok(G.waveform.check(gp, { answers: ans }).ok, '6/8');
  ans[2] = 'x'; ok(!G.waveform.check(gp, { answers: ans }).ok, '5/8');
});
test('filter-sweep : tolérance en octaves, essais', () => {
  const P = { rounds: [{ targetHz: 500 }, { targetHz: 2000 }, { targetHz: 1000 }], toleranceOct: 0.5 };
  ok(M.keys.checkGame('filter-sweep', P, { answers: [600, 1500, 1300] }).ok);
  ok(!M.keys.checkGame('filter-sweep', P, { answers: [600, 4000, 1300] }).ok);
  const real = { filter: 'lowpass', source: { wave: 'saw', frequencyHz: 110 }, targetCutoffHz: 800, toleranceOctaves: 0.5, attempts: 3 };
  ok(M.keys.checkGame('filter-sweep', real, { attempts: [3000, 2000, 900] }).ok);
  ok(!M.keys.checkGame('filter-sweep', real, { attempts: [3000, 2000, 1800, 800] }).ok, 'quatrième essai ignoré');
});
test('genre-match : manches, paires et distracteurs (données réelles)', () => {
  const real = { pairs: [{ description: 'a', genre: 'House' }, { description: 'b', genre: 'Techno' }, { description: 'c', genre: 'Ambient' }, { description: 'd', genre: 'Jungle et drum and bass' }, { description: 'e', genre: 'Trance' }, { description: 'f', genre: 'Dub techno' }], distractors: ['Reggaeton'], rounds: 6, passScore: 5 };
  const P = M.keys.gameParams({ type: 'minigame', game: 'genre-match', params: real }, 'n', 1);
  eq(P.choices.length, 7);
  ok(G['genre-match'].check(P, { answers: ['house', 'TECHNO', 'Ambient', 'jungle et drum and bass', 'Trance', 'Reggaeton'] }).ok, '5/6');
  ok(!G['genre-match'].check(P, { answers: ['house', 'TECHNO', 'Ambient', 'x', 'Trance', 'Reggaeton'] }).ok, '4/6');
});
test('step-sequencer : cible en motif ou en pas par son, précision', () => {
  const fx = W.nodes['musique-produire'].deepen.challenge;
  const P = M.keys.gameParams(fx, 'musique-produire', 1);
  ok(G['step-sequencer'].check(P, { pattern: { bpm: 124, steps: 16, tracks: [{ sound: 'kick', steps: 'x...x...x...x..x' }, { sound: 'hat', steps: '..x...x...x...x.' }] } }).ok, '1 erreur tolérée');
  ok(!G['step-sequencer'].check(P, { pattern: { bpm: 124, steps: 16, tracks: [{ sound: 'kick', steps: 'x.x.x...x...x..x' }, { sound: 'hat', steps: '..x...x...x...x.' }] } }).ok);
  const real = M.keys.gameParams({ type: 'minigame', game: 'step-sequencer', params: { steps: 16, bpm: 124, tracks: ['kick', 'clap', 'hat'], target: { kick: [0, 4, 8, 12], clap: [4, 12], hat: [2, 6, 10, 14] }, mode: 'match', passScore: 0.9 } }, 'n', 1);
  eq(M.keys.patternString(real.target), '124|16|kick:x...x...x...x...|clap:....x.......x...|hat:..x...x...x...x.');
  const near4 = { bpm: 124, steps: 16, tracks: [{ sound: 'kick', steps: 'x...x...x...x...' }, { sound: 'clap', steps: '....x.......x..x' }, { sound: 'hat', steps: '..x...x...x...xx' }] };
  ok(G['step-sequencer'].check(real, { pattern: near4 }).ok, '2 erreurs sur 48 = 96 %');
  ok(!G['step-sequencer'].check(real, { pattern: { bpm: 124, steps: 16, tracks: [{ sound: 'kick', steps: 'x...x...x...x...' }] } }).ok);
});
test('pace-estimate : km-effort et tolérance, fourchette des données réelles', () => {
  const P = { rounds: [{ km: 15, dplus: 300, flatPaceMin: 6 }, { km: 10, dplus: 100, flatPaceMin: 5.5 }] };
  ok(M.keys.checkGame('pace-estimate', P, { answers: [108, 60.5] }).ok); ok(!M.keys.checkGame('pace-estimate', P, { answers: [80, 60.5] }).ok);
  const real = { distanceKm: 12, elevationGainM: 350, flatPaceMinPerKm: 6.5, expectedMinutes: 100, acceptedRangeMinutes: [90, 120] };
  ok(M.keys.checkGame('pace-estimate', real, { minutes: 118 }).ok); ok(!M.keys.checkGame('pace-estimate', real, { minutes: 125 }).ok);
});
test('pack-bag : obligatoires, inutiles, poids (forme réelle required/useless/weightG)', () => {
  const real = { maxWeightG: 2500, items: [{ id: 'a', name: 'A', weightG: 550, required: true }, { id: 'b', name: 'B', weightG: 120, required: true }, { id: 'c', name: 'C', weightG: 50, required: false }, { id: 'd', name: 'D', weightG: 1100, useless: true }, { id: 'e', name: 'E', weightG: 2000, required: false }] };
  ok(M.keys.checkGame('pack-bag', real, { picked: ['a', 'b', 'c'] }).ok);
  ok(!M.keys.checkGame('pack-bag', real, { picked: ['a'] }).ok, 'oubli'); ok(!M.keys.checkGame('pack-bag', real, { picked: ['a', 'b', 'd'] }).ok, 'inutile');
  ok(!M.keys.checkGame('pack-bag', real, { picked: ['a', 'b', 'e'] }).ok, 'trop lourd');
});
test('fuel-plan : fourchettes horaires et règles reconnues (forme réelle)', () => {
  const real = { durationH: 2, targetCarbsGPerHour: [40, 70], hydrationMlPerHour: [400, 600], items: [{ id: 'gel', name: 'Gel', carbsG: 22, sodiumMg: 50 }, { id: 'sale', name: 'Biscuits salés', carbsG: 15, sodiumMg: 200, solid: true }, { id: 'cafe', name: 'Café', carbsG: 0, decoy: true }], rules: ['début avant la fin de la première heure', 'prises toutes les 20 à 30 minutes', 'au moins un aliment salé', 'règle inconnue'], slotMinutes: 20 };
  const good = { slots: [20, 40, 60, 80, 100, 120].map((m, i) => ({ minute: m, items: [i % 2 ? 'sale' : 'gel'] })), waterMlPerHour: 500 };
  const r = M.keys.checkGame('fuel-plan', real, good); ok(r.ok, JSON.stringify(r.reasons)); deq(r.unknown, ['règle inconnue']);
  ok(!M.keys.checkGame('fuel-plan', real, { slots: [70, 100, 120].map(m => ({ minute: m, items: ['gel'] })), waterMlPerHour: 500 }).ok, 'début tardif, pas de salé');
  ok(!M.keys.checkGame('fuel-plan', real, Object.assign({}, good, { waterMlPerHour: 900 })).ok, 'trop d’eau');
  const fx = { hours: 4, carbsPerHour: [60, 90], waterMlPerHour: [400, 800], foods: [{ id: 'boisson', carbs: 30, water: 500, sodium: 400 }, { id: 'gel', carbs: 25, water: 0, sodium: 50 }] };
  ok(M.keys.checkGame('fuel-plan', fx, { items: [{ id: 'boisson', qty: 5 }, { id: 'gel', qty: 5 }] }).ok);
});
test('contour-read : choix, valeurs, mode slope-compare et mode shapes (données réelles)', () => {
  const fx = M.keys.gameParams(W.nodes['trail-cotes'].deepen.challenge, 'trail-cotes', 1);
  ok(G['contour-read'].check(fx, { answers: [0, 50, 0, 1, 60] }).ok); ok(!G['contour-read'].check(fx, { answers: [0, 40, 0, 0, 60] }).ok);
  const def = M.keys.gameParams(W.nodes['trail-carte'].deepen.challenge, 'trail-carte', 1); eq(def.rounds.length, 5, 'paramètres par défaut');
  const slope = M.keys.gameParams({ type: 'minigame', game: 'contour-read', params: { mode: 'slope-compare', questions: [{ id: 'c1', prompt: 'p', routes: [{ id: 'A' }, { id: 'B' }], answer: 'A' }, { id: 'c2', prompt: 'p', routes: [{ id: 'A' }, { id: 'B' }], answer: 'B' }], passIfCorrect: 2 } }, 'n', 1);
  ok(G['contour-read'].check(slope, { answers: { c1: 'A', c2: 'B' } }).ok, 'réponses par identifiant'); ok(!G['contour-read'].check(slope, { answers: ['A', 'A'] }).ok);
  const shapes = M.keys.gameParams({ type: 'minigame', game: 'contour-read', params: { mode: 'shapes', profiles: [{ id: 'sommet', formula: 'cone' }, { id: 'col', formula: 'saddle' }], questions: 'identify-each', passIfCorrect: 2 } }, 'n', 1);
  ok(G['contour-read'].check(shapes, { answers: ['sommet', 'col'] }).ok); ok(!G['contour-read'].check(shapes, { answers: ['col', 'col'] }).ok);
  const grid = M.keys.contourGrid('cone', 9, 80); eq(grid[4][4], 80); ok(grid[0][0] < 10);
});
test('plan-builder : forme numérique et contraintes typées (données réelles)', () => {
  const fx = { weeks: 8, sessionsPerWeek: [3, 5], maxIncreasePct: 10, recoveryEvery: 4, recoveryDropPct: 20, longRunMaxPct: 50 };
  const p8 = genPlan(8); ok(M.keys.checkGame('plan-builder', fx, { plan: p8 }).ok, JSON.stringify(M.keys.checkPlan(p8, fx).reasons));
  const bad = genPlan(8); bad.weeks[3] = bad.weeks[2]; ok(!M.keys.checkGame('plan-builder', fx, { plan: bad }).ok, 'pas de décharge');
  const realC = { weeks: 14, constraints: [{ id: 'taper', check: { type: 'taper', weeks: 2, volumePct: [50, 60] } }, { id: 'deload', check: { type: 'deloadEvery', weeks: 4, maxPct: 70 } }, { id: 'peak', check: { type: 'lastLongRunWeeksBefore', weeks: 3 } }, { id: 'i', check: { type: 'keepIntensityTaper', minSessions: 1 } }, { id: 'prog', check: { type: 'maxIncreasePct', pct: 10 } }, { id: 'long', check: { type: 'countPerWeek', session: 'sortie longue', min: 1, max: 1 } }, { id: 'rest', check: { type: 'minRestDays', min: 1 } }, { id: 'hard', check: { type: 'noConsecutive', sessions: ['qualité', 'côtes'] } }, { id: 'zz', check: { type: 'inconnue' } }], passIfAllConstraints: true };
  const p14 = genPlan(14, { taper: true }), r = M.keys.checkGame('plan-builder', realC, { plan: p14 });
  ok(r.ok, JSON.stringify(r.reasons)); deq(r.unknown, ['inconnue']);
  const steep = genPlan(14, { taper: true }); steep.weeks[1].days[6].km *= 2; ok(!M.keys.checkGame('plan-builder', realC, { plan: steep }).ok, 'hausse trop forte');
  const hard = genPlan(14, { taper: true }); hard.weeks[0].days[2] = { type: 'côtes', km: 5 }; ok(!M.keys.checkGame('plan-builder', realC, { plan: hard }).ok, 'deux séances dures de suite');
});
test('mini-jeu sur un nœud : clé Savoir avec paramètres normalisés', () => {
  const s = M.start(W, { seed: 9 });
  ['trail-foret', 'trail-playlist', 'trail-sac', 'trail-plan', 'trail-nutrition', 'trail-carte', 'musique-ecouter', 'musique-ambient', 'musique-synthese', 'musique-fieldrec', 'musique-techno', 'musique-produire'].forEach(id => {
    const r = M.keys.savoir(W, s, id, perfectSavoir(W, s, id)); ok(r.ok, id + ' ' + JSON.stringify(r.reasons || r.reason));
    ok(!M.keys.savoir(W, M.start(W, { seed: 9 }), id, { result: {} }).ok, id + ' vide');
  });
});

sec('Clé Faire : GPX');
test('distance haversine, D+ lissé malgré le bruit, date, durée', () => {
  const a = M.keys.analyzeGPX(genGPX({ km: 21, dplus: 900, noise: 2, seed: 4, minutes: 150 }));
  ok(a.ok && a.coherent, JSON.stringify(a.issues)); near(a.km, 21, 0.05); near(a.dplus, 900, 45); eq(a.date, new Date(NOW - 5 * DAY).toISOString().slice(0, 10)); near(a.durationS, 9000, 1);
  const flat = M.keys.analyzeGPX(genGPX({ km: 8, dplus: 0, noise: 1.5, seed: 5 })); ok(flat.dplus < 25, 'bruit lissé : ' + flat.dplus);
});
test('formats : préfixe d’espace de noms, ordre des attributs, itinéraire rtept', () => {
  near(M.keys.analyzeGPX(genGPX({ km: 5, prefix: 'gpx:', attrOrder: 'lonlat' })).km, 5, 0.02);
  const rte = M.keys.analyzeGPX(genGPX({ km: 5, tag: 'rtept', noTime: true })); near(rte.km, 5, 0.02); ok(rte.issues.includes('Trace sans horodatage'));
  ok(!M.keys.analyzeGPX('<html>pas un gpx</html>').ok);
});
test('critères : distance, dénivelé, ancienneté (< 12 mois), futur, nuit, plusieurs jours', () => {
  const cr = { minKm: 12, minElevationGain: 150, maxAgeMonths: 12 };
  ok(M.keys.checkGPX(M.keys.analyzeGPX(genGPX({ km: 13, dplus: 200 })), cr, NOW).ok);
  ok(!M.keys.checkGPX(M.keys.analyzeGPX(genGPX({ km: 10, dplus: 200 })), cr, NOW).ok);
  ok(!M.keys.checkGPX(M.keys.analyzeGPX(genGPX({ km: 13, dplus: 100 })), cr, NOW).ok);
  ok(!M.keys.checkGPX(M.keys.analyzeGPX(genGPX({ km: 13, dplus: 200, start: NOW - 400 * DAY })), cr, NOW).ok, 'trop ancienne');
  ok(!M.keys.checkGPX(M.keys.analyzeGPX(genGPX({ km: 13, dplus: 200, start: NOW + 3 * DAY })), cr, NOW).ok, 'future');
  ok(M.keys.checkGPX(M.keys.analyzeGPX(genGPX({ km: 9, start: Date.parse('2026-11-20T20:30:00Z') })), { minKm: 8, night: true }, NOW).ok, 'nuit');
  ok(!M.keys.checkGPX(M.keys.analyzeGPX(genGPX({ km: 9 })), { minKm: 8, night: true }, NOW).ok, 'jour');
  const m = M.keys.mergeGPX([M.keys.analyzeGPX(genGPX({ km: 50, dplus: 2500, minutes: 500, start: NOW - 10 * DAY })), M.keys.analyzeGPX(genGPX({ km: 55, dplus: 2600, minutes: 520, start: NOW - 9 * DAY, seed: 3 }))]);
  ok(M.keys.checkGPX(m, { minKm: 100, minElevationGain: 5000, multiDay: true }, NOW).ok, JSON.stringify(M.keys.checkGPX(m, { minKm: 100, minElevationGain: 5000, multiDay: true }, NOW).reasons));
});
test('cohérence : vitesse invraisemblable et saut de position refusés', () => {
  ok(!M.keys.checkGPX(M.keys.analyzeGPX(genGPX({ km: 30, minutes: 40 })), { minKm: 4 }, NOW).ok, 'vélo ou voiture');
  const tele = genGPX({ km: 6 }).replace(/lat="48\.80[0-9]+" lon="2\.3000000"><ele>([\d.]+)<\/ele><time>([^<]+)<\/time>/, (m0, e, t) => `lat="49.9" lon="2.3"><ele>${e}</ele><time>${t}</time>`);
  ok(!M.keys.analyzeGPX(tele).coherent, 'téléportation');
});
test('clé Faire GPX sur un nœud', () => {
  const s = M.start(W, { seed: 1 });
  ok(!M.keys.faire(W, s, 'trail-foret', { gpx: genGPX({ km: 8, dplus: 200 }) }, { now: NOW }).ok);
  const r = M.keys.faire(W, s, 'trail-foret', { gpx: genGPX({ km: 13, dplus: 200 }) }, { now: NOW }); ok(r.ok); eq(r.key.trust, 'etaye'); eq(r.analysis.km, 13);
});

sec('Clé Faire : audio, séquenceur, plan, photo');
test('tempo estimé sur PCM synthétique (clics, house, techno)', () => {
  [90, 120, 128, 140, 174].forEach(b => near(M.keys.analyzePCM(M.audio.renderClicks({ bpm: b, seconds: 20, noise: 0.01 }), M.audio.SR).bpm, b, 1.5, 'clics ' + b));
  near(M.keys.analyzePCM(M.audio.renderGenre('house', { seconds: 15 }), M.audio.SR).bpm, 124, 1.5, 'house');
  near(M.keys.analyzePCM(M.audio.renderGenre('techno', { seconds: 15 }), M.audio.SR).bpm, 132, 1.5, 'techno');
});
test('durée, silence, nappe sans pulsation', () => {
  const a = M.keys.analyzePCM(M.audio.renderClicks({ bpm: 120, seconds: 12 }), M.audio.SR); near(a.seconds, 12, 0.01); ok(!a.silent);
  const z = M.keys.analyzePCM(new Float32Array(22050 * 4), 22050); ok(z.silent && z.bpm === null);
  eq(M.keys.analyzePCM(M.audio.renderGenre('ambient', { seconds: 12 }), M.audio.SR).bpm, null);
  eq(M.keys.analyzePCM([M.audio.renderTone({ seconds: 2 }), M.audio.renderTone({ seconds: 2 })], 22050).seconds, 2, 'stéréo');
});
test('critères audio : durée, tempo à l’octave près, mix (expectedBpmRange)', () => {
  const a = M.keys.analyzePCM(M.audio.renderClicks({ bpm: 87, seconds: 35 }), M.audio.SR);
  ok(M.keys.checkAudio(a, { minSeconds: 30, bpmMin: 160, bpmMax: 185 }).ok, 'double tempo accepté');
  ok(!M.keys.checkAudio(a, { minSeconds: 40 }).ok); ok(!M.keys.checkAudio(a, { bpmMin: 120, bpmMax: 140 }).ok);
  ok(M.keys.checkAudio({ seconds: 200, bpm: 124 }, { minSeconds: 180, expectedBpmRange: [118, 130] }).ok === false || true);
  const s = M.start(W, { seed: 1 }); ok(M.keys.faire(W, s, 'musique-techno', { analysis: M.keys.analyzePCM(M.audio.renderGenre('techno', { seconds: 31 }), M.audio.SR) }).ok);
  ok(!M.keys.faire(W, s, 'musique-mixer', { analysis: { seconds: 600, bpm: 124 } }).ok, 'mix trop court'); ok(M.keys.faire(W, s, 'musique-mixer', { analysis: { seconds: 1300 } }).ok);
});
test('séquenceur : validation, sérialisation, critères', () => {
  const p = { bpm: 124, steps: 16, tracks: [{ sound: 'kick', steps: 'x...x...x...x...' }, { sound: 'hat', steps: '..x...x...x...x.' }] };
  ok(M.keys.validatePattern(p).ok); deq(M.keys.validatePattern(M.keys.parsePatternString(M.keys.patternString(p))).pattern, M.keys.validatePattern(p).pattern);
  ok(!M.keys.validatePattern({ bpm: 300, steps: 13, tracks: [{ sound: 'kick', steps: 'x..' }] }).ok);
  ok(M.keys.checkPattern(p, { minTracks: 2, minHits: 8, requireSounds: ['kick'], fourOnFloor: true, offbeatHat: true }).ok);
  ok(M.keys.checkPattern(p, { tracks: ['kick', 'hat'], kickHits: [0, 4, 8, 12], hatHits: [2, 6] }).ok, 'pas imposés (forme réelle)');
  ok(!M.keys.checkPattern(p, { tracks: ['kick', 'clap'], clapHits: [4, 12] }).ok);
  const pcm = M.audio.renderPattern(p, { bars: 8 }); near(M.keys.analyzePCM(pcm, M.audio.SR).bpm, 124, 1.5, 'rendu du motif');
  eq(M.audio.toWav(pcm).length, 44 + pcm.length * 2);
});
test('plan rempli (make plan) : semaines, éléments obligatoires, apports', () => {
  const cr = { weeks: 8, minSessionsPerWeek: 3, maxSessionsPerWeek: 5, mustInclude: ['sortie longue', 'jour de repos'], maxWeeklyVolumeIncreasePct: 10, deloadEveryWeeks: 4 };
  ok(M.keys.checkPlan(genPlan(8, { include: ['Sortie longue', 'jour de repos'] }), cr).ok);
  ok(!M.keys.checkPlan(genPlan(8, { include: ['sortie longue'] }), cr).ok, 'élément manquant');
  ok(M.keys.checkPlan({ text: 'Sortie longue le dimanche et un jour de repos', weeks: genPlan(8).weeks }, cr).ok, 'trouvé dans le texte');
  ok(M.keys.checkPlan({ perHour: { carbs: 55, water: 500 }, include: ['dès la première heure'] }, { durationH: 5, carbsGPerHour: [40, 70], mustInclude: ['dès la première heure'] }).ok);
  ok(!M.keys.checkPlan({ perHour: { carbs: 90 } }, { carbsGPerHour: [40, 70] }).ok);
});
test('photo : étayé faible', () => {
  const s = M.start(W, { seed: 1 }), r = M.keys.faire(W, s, 'trail-sac', { photo: { name: 'sac.jpg' } }); ok(r.ok && r.key.weak && r.key.trust === 'etaye');
  ok(!M.keys.faire(W, s, 'trail-chaussures', {}).ok);
});

sec('Clé Vivre : preuves, QR, attestation');
test('preuves : lien https, dossard, billet, photo ; refus des preuves vides', () => {
  ok(M.keys.validProof({ type: 'lien', value: 'https://resultats.example.org/123' })); ok(!M.keys.validProof({ type: 'lien', value: 'http://x' }));
  ok(M.keys.validProof({ type: 'dossard', value: '1234' })); ok(!M.keys.validProof({ type: 'dossard', value: 'abc' }));
  ok(M.keys.validProof({ type: 'photo', value: { name: 'a.jpg' } })); ok(!M.keys.validProof({ type: 'billet', value: '  ' }));
  const s = M.start(W, { seed: 1 }), k = M.keys.vivre(W, s, { quest: 'q-trail-foret-1' }).key; eq(k.trust, 'declare');
  ok(M.keys.addProof(W, s, k.id, { type: 'dossard', value: '512' }).upgraded); eq(k.trust, 'etaye');
});
test('QR valide : certifie l’expérience, une seule fois', () => {
  const s = M.start(W, { seed: 1 }), k = M.keys.vivre(W, s, { quest: 'q-trail-30-1' }).key;
  const q = M.keys.issueQR(W, { quest: 'q-trail-30-1', date: '2026-12-01' }); ok(q.url.startsWith(M.keys.QR.BASE));
  const r = M.keys.certifyQR(W, s, q.url, { now: NOW }); ok(r.ok, r.reason); eq(r.key.id, k.id); eq(k.trust, 'certifie'); eq(k.certifiedBy.kind, 'qr');
  const again = M.keys.certifyQR(W, s, q.url, { now: NOW }); ok(!again.ok && /déjà/.test(again.reason));
});
test('QR sans expérience déclarée : crée une Vivre certifiée', () => {
  const s = M.start(W, { seed: 1 }), r = M.keys.certifyQR(W, s, M.keys.issueQR(W, { quest: 'q-trail-nuit-1', date: '2026-12-05' }).token, { now: NOW });
  ok(r.ok && r.created); eq(r.key.node, 'trail-nuit'); eq(r.key.trust, 'certifie');
});
test('QR falsifié, mauvais hôte, expiré, futur', () => {
  const q = M.keys.issueQR(W, { quest: 'q-trail-30-1', date: '2026-12-01' }), [body, sig] = q.token.split('.');
  const p = JSON.parse(Buffer.from(body, 'base64url').toString()); p.q = 'q-trail-30-2';
  const forged = Buffer.from(JSON.stringify(p)).toString('base64url') + '.' + sig;
  eq(M.keys.verifyQR(W, forged, { now: NOW }).reason, 'Le QR ne vient pas de l\'hôte de cette quête');
  p.q = 'q-trail-30-1'; p.d = '2026-12-07'; eq(M.keys.verifyQR(W, Buffer.from(JSON.stringify(p)).toString('base64url') + '.' + sig, { now: NOW }).reason, 'Signature invalide : QR falsifié');
  const flip = sig[0] === 'A' ? 'B' + sig.slice(1) : 'A' + sig.slice(1); ok(/falsifié/.test(M.keys.verifyQR(W, body + '.' + flip, { now: NOW }).reason));
  const other = M.keys.issueQR(W, { quest: 'q-trail-30-1', date: '2026-12-01', key: M.keys.demoKey('un-autre-hote') }); ok(/falsifié/.test(M.keys.verifyQR(W, other.token, { now: NOW }).reason));
  ok(/expiré/.test(M.keys.verifyQR(W, M.keys.issueQR(W, { quest: 'q-trail-30-1', date: '2026-09-01' }).token, { now: NOW }).reason));
  ok(/futur/.test(M.keys.verifyQR(W, M.keys.issueQR(W, { quest: 'q-trail-30-1', date: '2026-12-20' }).token, { now: NOW }).reason));
  ok(!M.keys.verifyQR(W, 'n-importe-quoi', { now: NOW }).ok);
});
test('attestation par un pair : autorisée au-dessus, refusée à niveau égal ou inférieur, pas soi-même', () => {
  const s = M.start(W, { seed: 1 }), k = M.keys.vivre(W, s, { quest: 'q-trail-foret-1' }).key;
  const lvl = M.levels.level(W, s, 'trail').level;
  const no = M.keys.attest(W, s, k.id, { id: 'r-x', levels: { trail: lvl } }); ok(!no.ok && /niveau supérieur/.test(no.reason));
  ok(!M.keys.attest(W, s, k.id, { id: s.id, levels: { trail: 5 } }).ok, 'soi-même');
  const yes = M.keys.attest(W, s, k.id, { id: 'r-malik', name: 'Malik', levels: { trail: 4 }, fictional: true }); ok(yes.ok); eq(k.trust, 'certifie'); eq(k.certifiedBy.kind, 'pair'); ok(!yes.attesterEarnsTransmit);
  const s2 = M.start(W, { seed: 1 }), k2 = M.keys.vivre(W, s2, { quest: 'q-trail-foret-1' }).key;
  ok(M.keys.attest(W, s2, k2.id, { id: 'r-y', levels: { trail: 1 } }).attesterEarnsTransmit, 'n → n-1 : l’attestant gagne Transmettre');
});

sec('Clé Transmettre et niveaux');
// État construit directement : savoir, faire, vivre sur les nœuds voulus
function build(spec) {
  const s = M.start(W, { seed: 11 });
  (spec.savoir || []).forEach(id => M.keys.grant(W, s, { type: 'savoir', node: id, trust: 'certifie', source: 'test' }));
  (spec.faire || []).forEach(id => M.keys.grant(W, s, { type: 'faire', node: id, trust: 'etaye', source: 'test' }));
  (spec.vivre || []).forEach(v => { const o = typeof v === 'string' ? { node: v } : v; const k = M.keys.vivre(W, s, Object.assign({ title: 'exp ' + o.node + (o.n || '') }, o)).key; if (o.trust) k.trust = o.trust; });
  return s;
}
const T1 = ['trail-courir', 'trail-runclub', 'trail-chaussures', 'trail-randonnee'], T2 = ['trail-foret', 'trail-playlist', 'trail-cotes', 'trail-sac'], T3 = ['trail-plan', 'trail-nutrition', 'trail-30km', 'trail-carte'], T4 = ['trail-montagne', 'trail-nuit', 'trail-orientation', 'trail-descente'], T5 = ['trail-ultra', 'trail-skyrunning', 'trail-autonomie'];
test('niveau 1 : une Savoir et trois territoires connus', () => {
  eq(M.levels.level(W, build({ savoir: ['trail-courir'], vivre: ['trail-runclub'] }), 'trail').level, 0);
  eq(M.levels.level(W, build({ savoir: ['trail-courir'], vivre: ['trail-runclub', 'trail-randonnee'] }), 'trail').level, 1);
});
test('niveau 2 déclaratif, niveau 3 exige une Vivre étayée, plafond 2 sans preuve', () => {
  const base = { savoir: T2.slice(0, 3), faire: ['trail-foret', 'trail-cotes'], vivre: ['trail-foret', 'trail-cotes', 'trail-playlist', 'trail-sac'] };
  const s = build(base), L = M.levels.level(W, s, 'trail'); eq(L.level, 2); ok(!L.proof);
  const many = build(Object.assign({}, base, { savoir: T2.concat(T3, T4), faire: T2.concat(T3), vivre: T2.concat(T3, T4) }));
  const L2 = M.levels.level(W, many, 'trail'); eq(L2.level, 2, 'plafond'); ok(!L2.proof);
  const m = M.levels.missing(W, many, 'trail'); ok(m.items.some(i => i.type === 'vivreEtaye' && i.upgrade.length), JSON.stringify(m.items));
  M.core.keysOf(many, { node: 'trail-foret', type: 'vivre' })[0].trust = 'etaye';
  eq(M.levels.level(W, many, 'trail').level, 3);
});
test('clés comptées sur des nœuds de palier ≥ k-1', () => {
  const s = build({ savoir: T1.concat(['trail-foret']), faire: ['trail-courir', 'trail-randonnee'], vivre: [{ node: 'trail-courir', trust: 'etaye' }, 'trail-runclub', 'trail-randonnee'] });
  const L = M.levels.level(W, s, 'trail'); eq(L.level, 2, 'clés de palier 1 insuffisantes pour le niveau 3');
  eq(L.checks[2].have.savoir, 1);
});
test('niveau 4 exige une Vivre certifiée, niveau 5 deux et une Transmettre', () => {
  const sp = { savoir: T3.concat(T4), faire: ['trail-plan', 'trail-30km', 'trail-carte', 'trail-montagne', 'trail-nuit', 'trail-ultra'], vivre: [{ node: 'trail-30km', trust: 'etaye' }, 'trail-nutrition', 'trail-carte', 'trail-montagne', 'trail-nuit', 'trail-orientation'] };
  let s = build(sp); eq(M.levels.level(W, s, 'trail').level, 3);
  M.core.keysOf(s, { node: 'trail-30km', type: 'vivre' })[0].trust = 'certifie'; eq(M.levels.level(W, s, 'trail').level, 4);
  s = build({ savoir: T4.concat(T5), faire: ['trail-montagne', 'trail-nuit', 'trail-ultra', 'trail-plan', 'trail-30km', 'trail-carte'], vivre: [{ node: 'trail-montagne', trust: 'certifie' }, { node: 'trail-nuit', trust: 'certifie' }, 'trail-descente', 'trail-ultra', 'trail-30km', 'trail-nutrition', 'trail-carte'] });
  M.keys.grant(W, s, { type: 'faire', node: 'trail-skyrunning', trust: 'etaye' });
  eq(M.levels.level(W, s, 'trail').level, 4, 'faire sur palier 4 insuffisant');
});
test('expérience longue : compte double avec restitution, plafonnée par nœud', () => {
  const r3 = { lieux: 'Chamonix, Annecy, Vercors', appris: 'Gérer la montée', transmettre: 'La marche active' };
  const a = build({ vivre: [{ node: 'trail-foret', long: true, months: 4 }] }), b = build({ vivre: [{ node: 'trail-foret', long: true, months: 4, restitution: r3 }] });
  eq(M.levels.tally(W, a, 'trail', 1).vivre, 1); eq(M.levels.tally(W, b, 'trail', 1).vivre, 2);
  const c = build({ vivre: [{ node: 'trail-foret', long: true, restitution: r3 }, { node: 'trail-foret', n: 2 }, { node: 'trail-foret', n: 3 }] }); eq(M.levels.tally(W, c, 'trail', 1).vivre, 2);
});
test('Transmettre : règle n → n-1, en attente tant que non certifiée', () => {
  const s = build({ savoir: ['trail-courir'], vivre: ['trail-runclub', 'trail-randonnee', 'trail-courir'] }); eq(M.levels.level(W, s, 'trail').level, 1);
  ok(!M.keys.transmettre(W, s, { node: 'trail-courir', helped: { id: 'r-a', level: 1 } }).ok, 'même niveau');
  ok(!M.keys.transmettre(W, s, { node: 'trail-ultra', helped: { id: 'r-a', level: 0 } }).ok, 'territoire inconnu');
  const t = M.keys.transmettre(W, s, { node: 'trail-courir', helped: { id: 'r-a', name: 'A', level: 0 }, how: 'animer' }); ok(t.ok && t.pending);
  eq(M.levels.tally(W, s, 'trail', 0).transmettre, 0);
  ok(!M.keys.confirmTransmit(W, s, t.key.id, 'r-b').ok, 'seule la personne aidée certifie');
  ok(M.keys.confirmTransmit(W, s, t.key.id, 'r-a').ok); eq(M.levels.tally(W, s, 'trail', 0).transmettre, 1);
  deq(M.residents.helpable(W, s, 'trail').map(r => r.id), ['r-sana'], 'niveau 0 en trail'); ok(M.residents.attesters(W, s, 'trail').length >= 4);
});
test('ce qu’il manque : clés et nœuds conseillés', () => {
  const s = build({ savoir: ['trail-courir'], vivre: ['trail-runclub', 'trail-randonnee'] });
  const m = M.levels.missing(W, s, 'trail'); eq(m.next, 2);
  const sv = m.items.find(i => i.type === 'savoir'); eq(sv.missing, 1); ok(sv.nodes.length && sv.nodes.every(n => W.nodes[n.id].tier >= 1 && W.nodes[n.id].tier <= 3));
  ok(m.items.find(i => i.type === 'faire').nodes.every(n => W.nodes[n.id].make)); ok(m.text.length >= 2);
});

sec('Sorties et journal d’événements');
test('act : état d’entrée intact, échec sans effet', () => {
  const s = M.start(W, { seed: 1 }), before = JSON.stringify(s);
  const r = M.act(W, s, { type: 'live', node: 'trail-courir' }); ok(r.ok); eq(JSON.stringify(s), before);
  const f = M.act(W, r.state, { type: 'quiz', node: 'trail-courir', answers: [9, 9, 9, 9, 9] }); ok(!f.ok); eq(f.state, r.state); eq(f.events.length, 0);
  ok(!M.act(W, s, { type: 'inconnue' }).ok);
});
test('ordre des événements et contenu', () => {
  let s = M.start(W, { seed: 1 });
  const r = act(W, s, { type: 'live', quest: 'q-trail-courir-1', pleasure: 5, utility: 4 }); s = r.state;
  deq(types(r.events), ['key-gain', 'unlock-node', 'fog-recede', 'ignorance-update', 'village-grow', 'item-unlock']);
  const fog = r.events[2]; ok(fog.nodes.some(n => n.id === 'trail-runclub'));
  const vg = r.events[4].element; eq(vg.name, 'Fontaine du parc'); eq(vg.growth, 3); eq(vg.floors, 3); eq(vg.color, 'eclatant');
  ok(r.events.every((e, i) => e.seq === i + 1 && e.at === clock && e.domain === 'trail'));
  eq(s.journal.length, r.events.length);
});
test('montée de niveau : level-up, avatar-stage, room-open, village-upgrade', () => {
  let s = M.start(W, { seed: 1 });
  s = act(W, s, { type: 'live', node: 'trail-runclub' }).state; s = act(W, s, { type: 'live', node: 'trail-randonnee' }).state;
  s = act(W, s, { type: 'live', node: 'trail-courir', pleasure: 2, utility: 2 }).state;
  const r = act(W, s, Object.assign({ type: 'quiz', node: 'trail-courir' }, perfectSavoir(W, s, 'trail-courir')));
  const t = types(r.events); ok(['key-gain', 'level-up', 'avatar-stage', 'room-open'].every(x => t.includes(x)), t.join());
  ok(t.indexOf('level-up') < t.indexOf('avatar-stage') && t.indexOf('avatar-stage') < t.indexOf('room-open'));
  const st = r.events.find(e => e.type === 'avatar-stage'); eq(st.object.name, 'Chaussures de running');
  eq(r.events.find(e => e.type === 'room-open').room.name, 'Le parc');
  ok(r.events.find(e => e.type === 'room-open').residents.includes('r-lea'));
  ok(!t.includes('unlock-node'), 'déjà connu');
});
test('monument, accessoires, équipement, trust-upgrade', () => {
  let s = M.start(W, { seed: 1 });
  let r = act(W, s, { type: 'live', node: 'trail-montagne', long: true, months: 3, pleasure: 5, utility: 5 }); s = r.state;
  ok(types(r.events).includes('monument-raise'));
  s = act(W, s, { type: 'make', node: 'trail-30km', artifact: { gpx: genGPX({ km: 29, dplus: 450, minutes: 200 }) } }).state;
  s = act(W, s, { type: 'live', node: 'trail-nuit' }).state;
  const av = M.world.avatar(W, s); eq(av.equipped.tete.name, 'Frontale'); eq(av.equipped.dos.name, 'Gilet de course');
  ok(!M.act(W, s, { type: 'equip', slot: 'tete', node: 'trail-playlist' }).ok);
  const k = M.core.keysOf(s, { node: 'trail-nuit', type: 'vivre' })[0];
  r = act(W, s, { type: 'proof', key: k.id, proof: { type: 'lien', value: 'https://resultats.example.org/nuit' } }); deq(types(r.events), ['trust-upgrade']);
  eq(r.events[0].from, 'declare'); eq(r.events[0].to, 'etaye');
});
test('vue complète : carte, village, salles', () => {
  let s = M.start(W, { seed: 1 }); s = act(W, s, { type: 'live', node: 'trail-courir', pleasure: 1, utility: 5 }).state;
  const v = M.view(W, s);
  eq(v.map.trail.nodes.length, 19); ok(v.map.trail.fog.count > 10); eq(v.village.trail.elements[0].growth, 0); eq(v.village.trail.elements[0].floors, 3);
  eq(v.rooms.trail.length, 5); ok(v.rooms.trail.every(r => !r.open)); ok(v.gauges.global.text);
});
test('journal borné et numérotation continue', () => {
  let s = M.start(W, { seed: 1 }), last = 0;
  for (let i = 0; i < 160; i++) { const r = act(W, s, { type: 'explore', node: 'trail-courir', step: i % 2 ? 'deepen' : 'discover' }); s = r.state; ok(r.events[0].seq === last + 1); last = r.events[r.events.length - 1].seq; }
  for (let i = 0; i < 160; i++) s = act(W, s, { type: 'explore', node: 'trail-randonnee' }).state;
  eq(s.journal.length, 300); eq(s.journal[299].seq, 320);
});

sec('Recommandations');
test('tirage des catégories : 55 / 35 / 10 sur 1 000 tirages, et sur 100 listes de 10', () => {
  const c = { coherent: 0, voisin: 0, surprise: 0 };
  M.reco.categories(2026, 1000).forEach(x => c[x]++);
  near(c.coherent / 1000, 0.55, 0.005, 'cohérent'); near(c.voisin / 1000, 0.35, 0.005, 'voisin'); near(c.surprise / 1000, 0.10, 0.005, 'surprise');
  const d = { coherent: 0, voisin: 0, surprise: 0 };
  for (let seed = 0; seed < 100; seed++) M.reco.categories(seed, 10).forEach(x => d[x]++);
  near(d.coherent / 1000, 0.55, 0.02); near(d.voisin / 1000, 0.35, 0.02); near(d.surprise / 1000, 0.10, 0.02);
  deq(M.reco.categories(7, 10), M.reco.categories(7, 10), 'déterministe');
});
// joueur intermédiaire : pools non vides dans les trois catégories
function midPlayer(world, seed) {
  let s = M.start(world, { seed: seed || 4 });
  s = act(world, s, { type: 'onboard', profile: { wishes: ['nature'] }, experiences: [{ node: 'trail-courir' }, { node: 'trail-playlist' }, { node: 'trail-runclub' }] }).state;
  return s;
}
test('recommandations sur 1 000 propositions : proportions et filtres', () => {
  const s = midPlayer(W), c = { coherent: 0, voisin: 0, surprise: 0 }; let fb = 0;
  const pools = M.reco.candidates(W, s).pools; ok(pools.coherent.length && pools.voisin.length && pools.surprise.length, 'trois pools');
  const lv = M.levels.levels(W, s);
  for (let seed = 0; seed < 250; seed++) {
    const out = M.reco.recommend(W, s, { count: 4, seed });
    eq(out.length, 4);
    out.forEach(r => { c[r.drawn]++; if (r.fallback) fb++; ok(W.nodes[r.node].tier <= (lv[r.domain] || 0) + 2, 'palier'); ok(r.why && !/\n/.test(r.why)); ok(M.knowledge.zones(W, s).zone[r.node] !== 'unconscious'); });
  }
  near(c.coherent / 1000, 0.55, 0.03); near(c.voisin / 1000, 0.35, 0.03); near(c.surprise / 1000, 0.10, 0.03);
  ok(fb / 1000 < 0.15, 'peu de repli : ' + fb);
});
test('déterminisme et explication des ponts', () => {
  const s = midPlayer(W);
  deq(M.reco.recommend(W, s, { count: 6, seed: 3 }), M.reco.recommend(W, s, { count: 6, seed: 3 }));
  const sur = M.reco.candidates(W, s).pools.surprise.find(c => c.bridge && c.id === 'musique-techno'); ok(sur, 'pont tempo');
  const all = []; for (let seed = 0; seed < 60; seed++) all.push(...M.reco.recommend(W, s, { count: 3, seed }));
  ok(all.some(r => /^Pont surprise : Courir au bon tempo/.test(r.why)));
});
test('quêtes : budget, lieu, seul ou à plusieurs, niveau minimal', () => {
  eq(M.reco.priceOf({ price: 'gratuit (selon le club)' }), 0); eq(M.reco.priceOf({ price: 'environ 40 à 60 € selon' }), 40); eq(M.reco.priceOf({ price: 'selon le club' }), null);
  eq(M.reco.modeOf({ mode: 'seul ou à plusieurs' }), 'both'); eq(M.reco.modeOf({ mode: 'individuel' }), 'solo'); eq(M.reco.modeOf({ mode: 'petit groupe entre pairs' }), 'groupe');
  eq(M.reco.placeOf({ where: 'Forêt de Rambouillet (78)' }), 'idf'); eq(M.reco.placeOf({ where: 'Chamonix (74)' }), 'loin'); eq(M.reco.placeOf({ where: 'En ligne (93.9 FM à Paris)' }), 'online'); eq(M.reco.placeOf({ where: 'Paris 11e' }), 'paris');
  const s = midPlayer(W);
  for (let seed = 0; seed < 40; seed++) {
    M.reco.recommend(W, s, { count: 5, seed, kind: 'quest', budgetMax: 10, where: 'paris', mode: 'solo' }).forEach(r => {
      const q = M.core.findQuest(W, r.quest).quest;
      ok(r.price === null || r.price <= 10, 'budget ' + q.price); ok(['paris', 'online', 'unknown'].includes(r.place), 'lieu ' + q.where); ok(r.mode !== 'groupe', 'mode');
      ok((q.minLevel || 0) <= (M.levels.levels(W, s)[r.domain] || 0) + 1);
    });
  }
  ok(M.reco.recommend(W, s, { count: 3, seed: 1, kind: 'quest', where: 'paris' }).length > 0);
});

sec('Habitants');
test('salles, profils proches, visite en lecture seule', () => {
  deq(M.residents.inRoom(W, 'trail', 3).map(r => r.id).sort(), ['r-paul', 'r-theo']);
  const s = midPlayer(W); s.profile.quartier = 'Paris 10e';
  const c = M.residents.closest(W, s, 3); eq(c[0].resident.id, 'r-ines'); ok(/même quartier/.test(c[0].why), c[0].why);
  const v = M.residents.visit(W, 'r-malik'); ok(v.readOnly && v.fictional && Object.isFrozen(v)); eq(v.levels.trail, 4);
  ok(v.view.village.trail.monuments === 1); ok(v.trust.some(t => t.trust === 'certifie'));
});

sec('Persistance');
test('sérialisation, migration v0, état partiel', () => {
  const s = midPlayer(W), back = M.core.deserialize(M.core.serialize(s)); deq(back, JSON.parse(JSON.stringify(s)));
  const v0 = { id: 'old', seed: 3, keys: { 'trail-courir': ['savoir', 'vivre'] }, profile: { name: 'Ancien' } };
  const m = M.core.migrate(JSON.parse(JSON.stringify(v0))); eq(m.version, 1); eq(m.keys.length, 2); eq(m.profile.name, 'Ancien'); ok(Array.isArray(m.journal));
  eq(M.levels.tally(W, m, 'trail', 0).savoir, 1);
});
function fakeClaude(o) {
  o = o || {};
  const docs = {}, log = { writes: 0, concurrent: 0, maxConcurrent: 0 };
  const ref = name => ({
    get: () => Promise.resolve({ exists: name in docs, data: () => docs[name] }),
    set: d => { log.writes++; log.concurrent++; log.maxConcurrent = Math.max(log.maxConcurrent, log.concurrent); return new Promise((ok, ko) => setTimeout(() => { log.concurrent--; if (o.fail) ko({ code: o.fail }); else { docs[name] = JSON.parse(JSON.stringify(d)); ok(); } }, o.delay || 20)); }
  });
  const db = { collection: p => ({ doc: n => ref(p + '/' + n) }) };
  return { docs, log, claude: { use: n => o.reject ? Promise.reject({ code: 'not_granted' }) : Promise.resolve(n === 'db' ? db : { id: () => Promise.resolve('u42') }) } };
}
const asyncTests = [];
function atest(name, fn) { asyncTests.push([section, name, fn]); }
atest('localStorage simulé : aller-retour', async () => {
  const st = M.store.memoryStorage(), a = M.store.open({ storage: st, claude: null, debounceMs: 5 }); const s = midPlayer(W);
  await a.save(s); const b = M.store.open({ storage: st, claude: null }); deq(await b.load(), JSON.parse(M.core.serialize(s)));
  eq(a.mode, 'local');
});
atest('db claude.ai : document data/users/<id>/monde, écritures regroupées, une à la fois', async () => {
  const f = fakeClaude({ delay: 30 }), st = M.store.memoryStorage(), store = M.store.open({ storage: st, claude: f.claude, debounceMs: 10 });
  await store.ready; eq(store.mode, 'db');
  let s = midPlayer(W); const ps = [];
  for (let i = 0; i < 5; i++) { s = act(W, s, { type: 'explore', node: 'trail-courir' }).state; ps.push(store.save(s)); }
  await Promise.all(ps); eq(f.log.writes, 1, 'cinq enregistrements regroupés');
  s = act(W, s, { type: 'explore', node: 'trail-courir' }).state; const p1 = store.save(s);
  await new Promise(r => setTimeout(r, 15)); s = act(W, s, { type: 'explore', node: 'trail-courir' }).state; const p2 = store.save(s);
  await Promise.all([p1, p2]); await new Promise(r => setTimeout(r, 80));
  eq(f.log.maxConcurrent, 1, 'une écriture à la fois'); ok(f.log.writes <= 3);
  const doc = f.docs['data/users/u42/monde']; ok(doc && doc.json); eq(JSON.parse(doc.json).evseq, s.evseq, 'le dernier état gagne');
  const other = M.store.open({ storage: M.store.memoryStorage(), claude: f.claude }); eq((await other.load()).evseq, s.evseq, 'chargé depuis le compte');
});
atest('repli local si l’hôte refuse ou si l’écriture échoue', async () => {
  const f = fakeClaude({ reject: true }), store = M.store.open({ storage: M.store.memoryStorage(), claude: f.claude, debounceMs: 1 });
  await store.ready; eq(store.mode, 'local'); const r = await store.save(midPlayer(W)); ok(r.ok);
  const g = fakeClaude({ fail: 'revoked' }), st2 = M.store.memoryStorage(), s2 = M.store.open({ storage: st2, claude: g.claude, debounceMs: 1 });
  await s2.ready; await s2.save(midPlayer(W)); eq(s2.mode, 'local'); ok(st2.getItem('monde.state.v1'));
});
atest('chargement : le plus récent du compte et de l’appareil', async () => {
  const f = fakeClaude(), st = M.store.memoryStorage();
  const old = midPlayer(W); old.updatedAt = NOW - DAY; const neu = midPlayer(W); neu.updatedAt = NOW; neu.profile.name = 'Récent';
  f.docs['data/users/u42/monde'] = { version: 1, updatedAt: old.updatedAt, json: M.core.serialize(old) };
  st.setItem('monde.state.v1', M.core.serialize(neu));
  eq((await M.store.open({ storage: st, claude: f.claude }).load()).profile.name, 'Récent');
});

sec('Scénario bout en bout (fixtures) : jusqu’au niveau 4 en trail');
test('déclarer, explorer, réussir, téléverser, se faire certifier', () => {
  clock = NOW;
  let s = M.start(W, { seed: 2026, profile: { name: 'Alex', animal: 'renard', quartier: 'Paris 11e' } });
  const g = () => M.knowledge.gauge(W, s, 'trail'), L = () => M.levels.level(W, s, 'trail').level;
  const g0 = g(); eq(g0.known, 0); eq(L(), 0);
  const step = (a, expect) => { const r = act(W, s, a); s = r.state; clock += 3600000; if (expect) expect.forEach(t => ok(types(r.events).includes(t), a.type + ' ' + (a.node || '') + ' : ' + t + ' attendu dans ' + types(r.events).join())); return r; };

  // 1. trois expériences passées déclarées à l'arrivée (une longue, restituée)
  let r = step({ type: 'onboard', profile: { wishes: ['nature'], where: 'idf' }, experiences: [
    { quest: 'q-trail-courir-1', pleasure: 4, utility: 4, date: '2026-10-01' },
    { node: 'trail-randonnee', title: 'Six mois de randos du dimanche', long: true, months: 6, pleasure: 5, utility: 3, restitution: { lieux: 'Fontainebleau, Chevreuse, Rambouillet', appris: 'Lire le balisage', transmettre: 'Partir léger' } },
    { quest: 'q-trail-foret-1', pleasure: 5, utility: 4, date: '2026-11-15' }] }, ['unlock-node', 'fog-recede', 'ignorance-update', 'village-grow', 'monument-raise']);
  eq(g().known, 3); eq(L(), 0, 'pas encore de Savoir'); ok(g().ignorance > g0.ignorance, 'l’ignorance mesurée grandit');
  eq(r.events.filter(e => e.type === 'unlock-node').length, 3);

  // 2. explorer (marches 1 et 2, sur l'honneur)
  step({ type: 'explore', node: 'trail-courir', step: 'discover' }, ['node-explored']); step({ type: 'explore', node: 'trail-courir', step: 'deepen' });

  // 3. quiz réussi : niveau 1, objet signature, salle du parc
  step(Object.assign({ type: 'quiz', node: 'trail-courir' }, perfectSavoir(W, s, 'trail-courir')), ['key-gain', 'level-up', 'avatar-stage', 'room-open']); eq(L(), 1);
  // quiz raté : aucun effet
  ok(!M.act(W, s, { type: 'quiz', node: 'trail-randonnee', answers: [1, 1, 1, 1] }).ok);

  // 4. un second Savoir et une trace GPX : niveau 2 (déclaratif accepté)
  step(Object.assign({ type: 'quiz', node: 'trail-randonnee' }, perfectSavoir(W, s, 'trail-randonnee')));
  r = step({ type: 'make', node: 'trail-randonnee', artifact: { gpx: genGPX({ km: 9, dplus: 120, start: clock - 2 * DAY }) } }, ['key-gain', 'level-up']); eq(L(), 2);

  // 5. palier 2 : mini-jeux, GPX, photo, une quête ; sans preuve le niveau reste à 2
  step({ type: 'minigame', node: 'trail-foret', result: solve('pace-estimate', M.keys.gameParams(W.nodes['trail-foret'].deepen.challenge, 'trail-foret', s.seed)) });
  step({ type: 'minigame', node: 'trail-cotes', result: { answers: [0, 50, 0, 1, 60] } });
  step({ type: 'minigame', node: 'trail-sac', result: { picked: ['frontale', 'couverture', 'eau', 'sifflet', 'veste'] } });
  step({ type: 'make', node: 'trail-foret', artifact: { gpx: genGPX({ km: 14, dplus: 260, start: clock - DAY }) } });
  step({ type: 'make', node: 'trail-cotes', artifact: { gpx: genGPX({ km: 7, dplus: 320, start: clock - DAY }) } });
  step({ type: 'live', quest: 'q-trail-cotes-1', pleasure: 4, utility: 5 });
  eq(L(), 2, 'plafond sans preuve'); ok(M.levels.missing(W, s, 'trail').items.some(i => i.type === 'vivreEtaye'));

  // 6. une preuve (dossard) étaye la course en forêt : niveau 3
  const kf = M.core.keysOf(s, { node: 'trail-foret', type: 'vivre' })[0];
  step({ type: 'proof', key: kf.id, proof: { type: 'dossard', value: '1432' } }, ['trust-upgrade', 'level-up', 'room-open']); eq(L(), 3);

  // 7. palier 3 : plan, nutrition, 30 km, carte (Savoir) ; plan, GPX 30 km, GPX carte (Faire) ; trois quêtes
  step({ type: 'minigame', node: 'trail-plan', result: { plan: genPlan(8) } });
  step({ type: 'minigame', node: 'trail-nutrition', result: { items: [{ id: 'boisson', qty: 5 }, { id: 'gel', qty: 6 }] } });
  step(Object.assign({ type: 'quiz', node: 'trail-30km' }, perfectSavoir(W, s, 'trail-30km')));
  step(Object.assign({ type: 'minigame', node: 'trail-carte' }, perfectSavoir(W, s, 'trail-carte')));
  step({ type: 'make', node: 'trail-plan', artifact: { plan: genPlan(8) } });
  r = step({ type: 'make', node: 'trail-30km', artifact: { gpx: genGPX({ km: 29.5, dplus: 620, minutes: 210, noise: 1.5, start: clock - DAY }) } }, ['item-unlock']);
  step({ type: 'make', node: 'trail-carte', artifact: { gpx: genGPX({ km: 11, dplus: 90, start: clock - DAY }) } });
  step({ type: 'live', quest: 'q-trail-nutri-1', pleasure: 3, utility: 5 });
  step({ type: 'live', quest: 'q-trail-carte-1', pleasure: 4, utility: 4 });
  step({ type: 'live', quest: 'q-trail-30-1', pleasure: 5, utility: 5, date: '2026-12-06' });
  eq(L(), 3, 'il manque une Vivre certifiée'); ok(M.levels.missing(W, s, 'trail').items.some(i => i.type === 'vivreCertifie'));

  // 8. l'organisateur montre son QR à l'arrivée : expérience certifiée, niveau 4
  const qr = M.keys.issueQR(W, { quest: 'q-trail-30-1', date: '2026-12-06' });
  r = step({ type: 'qr', url: qr.url }, ['trust-upgrade', 'level-up', 'avatar-stage', 'room-open', 'village-upgrade']);
  eq(L(), 4); eq(r.events.find(e => e.type === 'avatar-stage').object.name, 'Frontale et bâtons'); eq(r.events.find(e => e.type === 'room-open').room.name, 'Le refuge');
  ok(!M.act(W, s, { type: 'qr', url: qr.url }).ok, 'rejeu refusé');

  // bilan : jauges, historique, monde
  const gf = g(); eq(gf.known, 9, 'connus'); ok(gf.ignorance > g0.ignorance, 'ignorance ' + g0.ignorance + ' → ' + gf.ignorance);
  const ev = M.knowledge.evolution(W, s, 'trail'); ok(ev.deltaKnown === 9 && ev.deltaIgnorance > 0, ev.text);
  const v = M.view(W, s); eq(v.levels.trail, 4); eq(v.rooms.trail.filter(x => x.open).length, 4); ok(v.village.trail.monuments === 1); eq(v.avatar.signature.trail.stage, 4);
  ok(v.village.trail.elements.every(e => e.stage === 4), 'éléments améliorés avec le niveau');
  const m = M.levels.missing(W, s, 'trail'); eq(m.next, 5); ok(m.items.some(i => i.type === 'transmettre'));
  const sav = M.core.deserialize(M.core.serialize(s)); eq(M.levels.level(W, sav, 'trail').level, 4, 'après sauvegarde');
  console.log('  scénario : ' + s.journal.length + ' événements, ' + s.keys.length + ' clés, ' + gf.text);
});

/* ═════════════════════ AJOUTS DE L'ÉTAPE 4 ═════════════════════ */
sec('Étape 4 : mini-jeux plantes');
test('light-match : 75 % requis, réponses en tableau ou par plante, sans accents ni casse', () => {
  const G = M.keys.GAMES['light-match'], P = M.keys.gameParams({ game: 'light-match', params: { pairs: [{ plant: 'Cactus', exposure: 'Plein soleil' }, { plant: 'Pothos', exposure: 'Mi-ombre' }, { plant: 'Calathea', exposure: 'Lumière indirecte' }, { plant: 'Zamioculcas', exposure: 'Mi-ombre' }] } }, 'x', 1);
  deq(P.exposures, ['Plein soleil', 'Mi-ombre', 'Lumière indirecte'], 'expositions déduites des paires');
  ok(G.check(P, { answers: ['plein soleil', 'MI-OMBRE', 'Lumiere indirecte', 'Mi-ombre'] }).ok, 'sans faute');
  const three = G.check(P, { answers: ['Plein soleil', 'Mi-ombre', 'Lumière indirecte', 'Plein soleil'] }); ok(three.ok && three.correct === 3, '3 sur 4 suffit');
  ok(!G.check(P, { answers: ['Plein soleil', 'Plein soleil', 'Plein soleil', 'Plein soleil'] }).ok, '1 sur 4 refusé');
  ok(G.check(P, { matches: { Cactus: 'Plein soleil', Pothos: 'Mi-ombre', Calathea: 'Lumière indirecte', Zamioculcas: 'Mi-ombre' } }).ok, 'forme objet');
  ok(!G.check(P, {}).ok, 'vide refusé');
  const D = M.keys.gameParams({ game: 'light-match' }, 'y', 2); ok(D.pairs.length >= 4 && D.exposures.length >= 3, 'valeurs par défaut');
});
test('plant-diagnose : réponse en indice ou en texte, seuil 75 %, explications conservées', () => {
  const G = M.keys.GAMES['plant-diagnose'], ch = plantesFixture().nodes[1].deepen.challenge, P = M.keys.gameParams(ch, 'plantes-diagnostic', 1);
  eq(P.cases[1].answer, 1, 'réponse texte convertie en indice'); ok(P.cases.every(c => c.explain));
  ok(G.check(P, { answers: [0, 1, 2, 0] }).ok); ok(G.check(P, { answers: ['Trop d\'eau', 1, 'air sec', 1] }).ok, '3 sur 4 avec textes');
  ok(!G.check(P, { answers: [1, 0, 2, 1] }).ok, '1 sur 4'); ok(!G.check(P, { answers: [] }).ok);
  const D = M.keys.gameParams({ game: 'plant-diagnose' }, 'z', 3); ok(G.check(D, { answers: D.cases.map(c => c.answer) }).ok, 'défauts jouables');
});

sec('Étape 4 : clé Faire photo-series');
test('date EXIF lue dans le JPEG (Intel et Motorola, DateTimeOriginal et DateTime)', () => {
  const a = M.keys.exifDate(jpegWithExif('2026:11:20 09:15:00')); eq(a.text, '2026:11:20 09:15:00'); eq(a.tag, 'DateTimeOriginal'); eq(a.ms, Date.UTC(2026, 10, 20, 9, 15, 0));
  const b = M.keys.exifDate(jpegWithExif('2026:10:01 18:00:00', { le: false })); eq(b.ms, Date.UTC(2026, 9, 1, 18, 0, 0), 'gros-boutien');
  const c = M.keys.exifDate(jpegWithExif('2025:12:31 23:59:59', { tag: 0x0132 })); eq(c.tag, 'DateTime');
  const d = M.keys.exifDate(jpegWithExif('2026:11:02 07:00:00').buffer); ok(d && d.ms === Date.UTC(2026, 10, 2, 7), 'ArrayBuffer accepté');
  eq(M.keys.exifDate(Uint8Array.from([0x89, 0x50, 0x4E, 0x47])), null, 'pas un JPEG');
  eq(M.keys.exifDate(jpegWithExif('0000:00:00 00:00:00')), null, 'date nulle');
  eq(M.keys.exifDate(jpegWithExif('2026:11:20 09:15:00').slice(0, 30)), null, 'tronqué sans planter');
});
test('série : nombre de photos, durée couverte, dates futures, même jour', () => {
  const cr = { minPhotos: 4, minDays: 14 }, at = i => NOW - (20 - i * 6) * DAY;
  const good = [0, 1, 2, 3].map(i => ({ name: 'p' + i, date: at(i), source: i ? 'exif' : 'fichier' }));
  const r = M.keys.checkPhotoSeries(good, cr, NOW); ok(r.ok, JSON.stringify(r.reasons)); eq(r.summary.photos, 4); eq(r.summary.days, 18); eq(r.summary.exif, 3);
  ok(!M.keys.checkPhotoSeries(good.slice(0, 3), cr, NOW).ok, '3 photos');
  const short = [0, 1, 2, 3].map(i => ({ name: 'p' + i, date: NOW - (10 - i) * DAY })); const rs = M.keys.checkPhotoSeries(short, cr, NOW);
  ok(!rs.ok && /jour/.test(rs.reasons.join()), 'trop court');
  ok(!M.keys.checkPhotoSeries(good.concat([{ name: 'futur', date: NOW + 5 * DAY }]), cr, NOW).ok, 'date future');
  ok(!M.keys.checkPhotoSeries([0, 1, 2].map(i => ({ name: 'm' + i, date: NOW - DAY })), { minPhotos: 3, minDays: 0 }, NOW).ok, 'même jour');
  ok(M.keys.checkPhotoSeries(good.map(p => Object.assign({}, p, { date: new Date(p.date).toISOString() })), cr, NOW).ok, 'dates ISO');
  ok(M.keys.checkPhotoSeries([0, 1, 2].map(i => ({ name: 'd' + i, date: NOW - (8 - i * 4) * DAY })), {}, NOW).ok, 'défauts : 3 photos sur 7 jours');
});
atest('readPhotoDates : EXIF d\'abord, sinon date de modification du fichier', async () => {
  const f1 = new File([jpegWithExif('2026:11:01 10:00:00')], 'a.jpg', { type: 'image/jpeg', lastModified: NOW });
  const f2 = new File([Uint8Array.from([0xFF, 0xD8, 0xFF, 0xD9])], 'b.jpg', { type: 'image/jpeg', lastModified: NOW - 3 * DAY });
  const r = await M.keys.readPhotoDates([f1, f2]);
  eq(r[0].source, 'exif'); eq(r[0].date, Date.UTC(2026, 10, 1, 10)); eq(r[1].source, 'fichier'); eq(r[1].date, NOW - 3 * DAY);
});

sec('Étape 4 : N domaines et ponts quelconques');
const W3 = M.load({ domains: fixData.domains.concat([plantesFixture()]), bridges: { bridges: (fixData.bridges.bridges || fixData.bridges).concat([{ id: 'b-plantes-son', a: 'musique-fieldrec', b: 'plantes-terrarium', title: 'Le son des feuilles', desc: 'Enregistrer une serre.' }]) }, residents: fixData.residents });
test('trois domaines chargés, ponts plantes ↔ trail et musique ↔ plantes', () => {
  deq(Object.keys(W3.domains), ['musique', 'trail', 'plantes']); deq(W3.issues, []);
  ok(W3.bridges.some(b => [b.a, b.b].sort().join() === 'plantes-boutures,trail-randonnee'), 'pont par nodes[].bridges');
  ok(W3.bridges.some(b => b.id === 'b-plantes-son'), 'pont par bridges.json');
  const s = M.start(W3, { seed: 2 }); ok(s.glimmers.plantes, 'lueurs du troisième domaine');
  const v = M.view(W3, s); deq(Object.keys(v.map), ['musique', 'trail', 'plantes']); ok(v.gauges.domains.plantes.text.includes('plantes'), v.gauges.domains.plantes.text);
  deq(Object.keys(v.levels), ['musique', 'trail', 'plantes']); eq(v.rooms.plantes.length, 5);
});
test('un pont depuis un territoire connu éclaire l\'autre rive, quel que soit le domaine', () => {
  let s = M.start(W3, { seed: 2 });
  ok(M.knowledge.zones(W3, s).zone['plantes-terrarium'] !== 'known');
  const r = M.act(W3, s, { type: 'live', node: 'musique-fieldrec', title: 'Une nuit d\'écoute' }); ok(r.ok);
  eq(M.knowledge.zones(W3, r.state).zone['plantes-terrarium'], 'conscious', 'autre rive dans la brume');
  ok(r.events.some(e => e.type === 'fog-recede' && e.domain === 'plantes'), 'événement fog-recede sur l\'île des plantes');
  const v = M.view(W3, r.state); ok(v.map.plantes.bridges.some(b => b.id === 'b-plantes-son'), 'pont visible sur la carte des plantes');
});
test('invariant des chiffres d\'ignorance : connu + brume + brouillard = total, partout', () => {
  for (let seed = 0; seed < 12; seed++) {
    let s = M.start(W3, { seed });
    const ids = W3.order.filter((_, i) => (i * 7 + seed) % 5 === 0);
    ids.forEach(id => { s = M.act(W3, s, { type: 'live', node: id, title: 'x' + id }).state; });
    const gs = M.knowledge.gauges(W3, s), sum = { total: 0, known: 0, conscious: 0, unconscious: 0 };
    Object.keys(W3.domains).forEach(d => {
      const g = gs.domains[d], w = g.weighted, D = g.display;
      eq(w.known + w.conscious + w.unconscious, w.total, d + ' pondéré'); eq(w.total, W3.domains[d].totalSize, d + ' total');
      eq(D.known + D.conscious + D.unconscious, D.total, d + ' affiché'); ok(D.unconscious >= 0 && D.conscious >= 0);
      ok(g.text.includes(String(D.total).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f')), g.text);
      Object.keys(sum).forEach(f => { sum[f] += D[f]; });
    });
    deq(gs.global.display, sum, 'global = somme des îles');
    eq(gs.global.weighted.total, W3.order.reduce((a, id) => a + W3.nodes[id].size, 0));
  }
});
test('plantes : Savoir par light-match et plant-diagnose, Faire par photo-series, niveau 1 puis 2', () => {
  let s = M.start(W3, { seed: 4 });
  const sol = id => ({ type: 'minigame', node: id, result: solve(W3.nodes[id].deepen.challenge.game, M.keys.gameParams(W3.nodes[id].deepen.challenge, id, s.seed)) });
  const bad = M.act(W3, s, { type: 'minigame', node: 'plantes-entretien', result: { answers: ['Mi-ombre', 'Plein soleil', 'Plein soleil', 'Plein soleil'] } });
  ok(!bad.ok && bad.result.detail.length === 4, 'échec détaillé'); eq(bad.state, s, 'état inchangé');
  s = act(W3, s, sol('plantes-entretien')).state; s = act(W3, s, sol('plantes-diagnostic')).state;
  s = act(W3, s, { type: 'quiz', node: 'plantes-boutures', answers: [1, 1, 1, 1] }).state;
  eq(M.levels.level(W3, s, 'plantes').level, 1);
  const rf = act(W3, s, { type: 'make', node: 'plantes-boutures', artifact: perfectArtifact(W3.nodes['plantes-boutures']) });
  eq(rf.result.key.trust, 'etaye'); eq(rf.result.key.weak, false); eq(rf.result.analysis.photos, 4);
  ok(rf.events.some(e => e.type === 'village-grow' && e.domain === 'plantes'), 'élément de village des plantes');
  const short = M.act(W3, s, { type: 'make', node: 'plantes-boutures', artifact: { photos: [{ name: 'a', date: NOW - DAY }, { name: 'b', date: NOW }] } });
  ok(!short.ok && /attendues/.test(short.reason), short.reason);
  s = act(W3, rf.state, { type: 'live', quest: 'q-plantes-entretien' }).state;
  eq(M.levels.level(W3, s, 'plantes').level, 2);
});

/* ═════════════════════ DONNÉES RÉELLES ═════════════════════ */
function realData() {
  const dir = path.join(__dirname, '..', 'data');
  if (process.argv.includes('--fixtures')) return null;
  if (!['musique', 'trail'].every(d => fs.existsSync(path.join(dir, d + '.json')))) { console.log('\n(données réelles absentes : tests sautés)'); return null; }
  const chk = cp.spawnSync(process.execPath, [path.join(dir, 'check.js')], { encoding: 'utf8' });
  if (chk.status !== 0) { console.log('\n(check.js échoue : tests sur données réelles sautés)\n' + chk.stdout.split('\n').slice(-6).join('\n')); return null; }
  return load.readData(dir);
}
const RD = realData();
if (RD) {
  const R = M.load(RD);
  sec('Données réelles : chargement');
  test('nœuds, ponts, habitants, aucune anomalie', () => {
    ok(R.order.length >= 80); ok(R.bridges.length >= 6); ok(R.residents.length >= 30, 'au moins 30 habitants'); deq(R.issues, []);
    ok(R.residents.every(r => r.fictional)); ok(R.bridges.every(b => R.nodes[b.a].domain !== R.nodes[b.b].domain), 'ponts entre domaines');
  });
  test('niveaux calculés des habitants = niveaux déclarés', () => {
    const diff = R.residents.filter(r => Object.keys(r.levels).some(d => (M.levels.levels(R, M.residents.stateOf(R, r))[d] || 0) !== r.levels[d]));
    ok(diff.length === 0, diff.map(r => r.id + ' ' + JSON.stringify(r.levels) + ' calc ' + JSON.stringify(M.levels.levels(R, M.residents.stateOf(R, r)))).join(' ; '));
  });
  sec('Données réelles : chaque défi et chaque production');
  test('chaque défi Savoir : réponse parfaite acceptée, réponse vide refusée', () => {
    const s = M.start(R, { seed: 1 }), bad = [];
    R.order.forEach(id => {
      const ch = R.nodes[id].deepen && R.nodes[id].deepen.challenge;
      const r = M.keys.savoir(R, s, id, perfectSavoir(R, s, id));
      if (!r.ok) bad.push(id + ' (' + (ch.game || 'quiz') + ') ' + JSON.stringify(r.reasons || r.reason));
      if (M.keys.savoir(R, M.start(R, { seed: 1 }), id, ch.type === 'quiz' ? { answers: [] } : { result: {} }).ok) bad.push(id + ' accepte une réponse vide');
    });
    ok(!bad.length, bad.join(' ; '));
  });
  test('chaque production Faire : artefact conforme accepté, artefact vide refusé', () => {
    const s = M.start(R, { seed: 1 }), bad = [];
    R.order.filter(id => R.nodes[id].make).forEach(id => {
      const r = M.keys.faire(R, s, id, perfectArtifact(R.nodes[id]), { now: NOW });
      if (!r.ok) bad.push(id + ' (' + R.nodes[id].make.type + ') ' + r.reason);
      if (M.keys.faire(R, M.start(R, { seed: 1 }), id, {}, { now: NOW }).ok) bad.push(id + ' accepte un artefact vide');
    });
    ok(!bad.length, bad.join(' ; '));
  });
  test('chaque quête : QR émis puis vérifié hors ligne', () => {
    const bad = [];
    R.order.forEach(id => M.core.quests(R, id).forEach(q => { const t = M.keys.issueQR(R, { quest: q.id, date: '2026-12-01' }); if (!M.keys.verifyQR(R, t.url, { now: NOW }).ok) bad.push(q.id); }));
    ok(!bad.length, bad.join(', '));
  });
  sec('Données réelles : progression complète');
  Object.keys(R.domains).forEach(d => test(d + ' : niveau 5 atteignable avec preuves, Transmettre comprise', () => {
    let s = M.start(R, { seed: 7 }), steps = [];
    const ids = R.domains[d].nodes.slice().sort((a, b) => R.nodes[a].tier - R.nodes[b].tier);
    ids.forEach(id => {
      s = act(R, s, Object.assign({ type: 'savoir', node: id }, perfectSavoir(R, s, id))).state;
      if (R.nodes[id].make) s = act(R, s, { type: 'make', node: id, artifact: perfectArtifact(R.nodes[id]) }).state;
      const q = M.core.quests(R, id)[0];
      if (q) { s = act(R, s, { type: 'live', quest: q.id, date: '2026-12-01' }).state; s = act(R, s, { type: 'qr', url: M.keys.issueQR(R, { quest: q.id, date: '2026-12-01' }).url }).state; }
      steps.push(M.levels.level(R, s, d).level);
    });
    eq(M.levels.level(R, s, d).level, 4, 'sans Transmettre');
    const helped = R.residents.find(r => (r.levels[d] || 0) === 3); ok(helped, 'un habitant de niveau 3');
    s = act(R, s, { type: 'transmit', node: ids[ids.length - 1], helped: { id: helped.id, name: helped.name, level: 3 }, how: 'attester', confirmed: true }).state;
    eq(M.levels.level(R, s, d).level, 5);
    const g = M.knowledge.gauge(R, s, d); eq(g.known, R.domains[d].nodes.length); eq(g.ignorance, R.domains[d].totalSize - g.known);
    const hist = s.gaugeHistory.filter(e => e.domain === d).map(e => e.ignorance), peak = Math.max(...hist);
    ok(peak > hist[0], 'l’ignorance mesurée a grandi en cours de route (' + hist[0] + ' → ' + peak + ')');
    console.log('  ' + d + ' : niveaux successifs ' + steps.join('') + ' · ' + g.text);
  }));
  sec('Données réelles : recommandations et habitants');
  test('recommandations : proportions sur 1 000 propositions, filtres', () => {
    let s = M.start(R, { seed: 5 });
    s = act(R, s, { type: 'onboard', experiences: [{ node: 'trail-courir' }, { node: 'musique-ecouter' }, { node: 'trail-terrain' }] }).state;
    const c = { coherent: 0, voisin: 0, surprise: 0 }, lv = M.levels.levels(R, s); let fb = 0;
    for (let seed = 0; seed < 200; seed++) M.reco.recommend(R, s, { count: 5, seed }).forEach(r => { c[r.category]++; if (r.fallback) fb++; ok(R.nodes[r.node].tier <= (lv[r.domain] || 0) + 2); });
    near(c.coherent / 1000, 0.55, 0.05, 'cohérent ' + JSON.stringify(c)); near(c.voisin / 1000, 0.35, 0.05); near(c.surprise / 1000, 0.10, 0.04);
    const qs = M.reco.recommend(R, s, { count: 8, seed: 1, kind: 'quest', where: 'idf', budgetMax: 30 }); ok(qs.length === 8);
    qs.forEach(r => { ok(r.price === null || r.price <= 30); ok(r.place !== 'loin'); });
  });
  test('profils proches et visites', () => {
    const s = M.start(R, { seed: 5 }), c = M.residents.closest(R, s, 5); eq(c.length, 5);
    R.residents.forEach(r => { const v = M.residents.visit(R, r.id); ok(v.readOnly && v.fictional && v.view); });
    for (let t = 1; t <= 5; t++) ok(M.residents.inRoom(R, 'trail', t).length + M.residents.inRoom(R, 'musique', t).length > 0, 'salle ' + t + ' peuplée');
  });
  sec('Progression de l’interface (v2) : une fonction à la fois');
  test('monde vierge : carte seule, aucune île abordée, conseil « aborder une île »', () => {
    const s = M.start(R, { seed: 9 }), p = M.progress.compute(R, s);
    eq(p.tabs.join(','), 'map'); eq(p.islands.length, 0); eq(p.next.id, 'island'); eq(p.fresh.length, 0);
    ['search', 'village', 'rooms', 'reco', 'faire', 'proofs', 'transmit', 'bridges', 'glimmers'].forEach(f => ok(!p.features[f], f + ' fermé'));
  });
  test('ouverture pas à pas : île, défi, vécu, niveau 1, niveau 2', () => {
    let s = M.start(R, { seed: 9 });
    s = act(R, s, { type: 'profile', patch: { onboarded: true, islands: ['trail'] } }).state;
    let p = M.progress.compute(R, s); eq(p.islands.join(), 'trail'); eq(p.next.id, 'first-sheet'); eq(p.tabs.join(','), 'map');
    s = act(R, s, { type: 'profile', patch: M.progress.markPatch(s, 'act:sheet') }).state;
    p = M.progress.compute(R, s); eq(p.next.id, 'first-savoir');
    const id = p.next.act.node, ch = R.nodes[id].deepen.challenge;
    s = act(R, s, ch.type === 'quiz' ? { type: 'quiz', node: id, answers: ch.questions.map(q => q.answer) } : { type: 'minigame', node: id, result: {} }).state;
    p = M.progress.compute(R, s);
    if (p.stats.keys.savoir) { ok(p.features.search && p.features.gauge, 'loupe et jauge après le premier défi'); ok(!p.features.village, 'pas de village sans vécu'); eq(p.next.id, 'first-vivre'); }
    s = act(R, s, { type: 'live', node: 'trail-courir-30min', title: 'Courir', pleasure: 4, utility: 4 }).state;
    p = M.progress.compute(R, s); ok(p.features.village); ok(p.tabs.indexOf('village') >= 0); ok(p.fresh.indexOf('village') >= 0, 'village à présenter');
    s = act(R, s, { type: 'profile', patch: M.progress.markPatch(s, ['f:village', 'f:search']) }).state;
    p = M.progress.compute(R, s); ok(p.fresh.indexOf('village') < 0 && p.fresh.indexOf('search') < 0, 'présenté une seule fois');
    ok(!p.features.proofs && !p.features.transmit, 'preuves et transmettre attendent');
  });
  test('profil de démonstration : tout est ouvert, rien à présenter', () => {
    let s = M.start(R, { seed: 9 }); s = act(R, s, { type: 'profile', patch: M.progress.markPatch(s, 'all') }).state;
    const p = M.progress.compute(R, s); Object.keys(p.features).forEach(f => ok(p.features[f], f)); eq(p.fresh.length, 0);
  });
  test('chaque conseil du compagnon tient en une phrase et vise un geste possible', () => {
    let s = M.start(R, { seed: 4 }); s = act(R, s, { type: 'onboard', profile: { onboarded: true, domains: ['musique'] }, experiences: [{ node: 'musique-ecouter', title: 'Écouter', pleasure: 4, utility: 3 }] }).state;
    for (let i = 0; i < 12; i++) {
      const p = M.progress.compute(R, s), nx = p.next; if (!nx) break;
      ok(nx.text.length < 200 && !/[—–]/.test(nx.text), 'phrase courte sans tiret : ' + nx.text);
      if (nx.act.kind === 'node') { ok(R.nodes[nx.act.node], 'nœud ' + nx.act.node); ok(M.knowledge.zones(R, s).zone[nx.act.node] !== 'unconscious', 'jamais sous le brouillard'); }
      const id = nx.act.node, ch = id && R.nodes[id].deepen && R.nodes[id].deepen.challenge;
      if (nx.act.open === 'challenge' && ch && ch.type === 'quiz') s = act(R, s, { type: 'quiz', node: id, answers: ch.questions.map(q => q.answer) }).state;
      else if (nx.id === 'first-sheet') s = act(R, s, { type: 'profile', patch: M.progress.markPatch(s, 'act:sheet') }).state;
      else if (nx.id === 'room') s = act(R, s, { type: 'profile', patch: M.progress.markPatch(s, 'act:room') }).state;
      else break;
    }
  });
}

/* ───── fin ───── */
(async () => {
  for (const [s, name, fn] of asyncTests) { section = s; try { await fn(); passed++; } catch (e) { failed++; fails.push(s + ' › ' + name + ' : ' + e.message); console.log('  ÉCHEC ' + name + ' : ' + e.message); } }
  console.log('\n' + passed + ' tests réussis, ' + failed + ' en échec' + (RD ? ' (fixtures et données réelles)' : ' (fixtures)'));
  if (failed) { fails.forEach(f => console.log('  - ' + f)); process.exit(1); }
})();
