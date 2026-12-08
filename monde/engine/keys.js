/* Monde des possibles · moteur · keys.js
 * Les quatre clés (§ 3) : attribution, états de confiance et vérifications.
 *  1. attribution et confiance (déclaré · étayé · certifié)
 *  2. Savoir : quiz (seuil 80 %) et mini-jeux (contrats de résultat)
 *  3. Faire : GPX, audio, séquenceur, mix, plan, photo
 *  4. Vivre : quêtes, preuves, restitution, QR de certification (simulé), attestation par un pair
 *  5. Transmettre : règle n → n-1, certifiée par la personne aidée
 * Toutes les fonctions qui modifient l'état le font en place et renvoient { ok, reason?, key?, … }.
 * Pour obtenir le journal d'événements, passer par Monde.act (world.js), qui encadre ces appels.
 */
(function (root) {
  'use strict';
  var M = root.Monde = root.Monde || {};
  var U = M.util, C = M.core;

  var QUIZ_PASS = 0.8;            // seuil de réussite des quiz et des mini-jeux à manches
  var EPS = 1e-9;

  /* ═════ 1. attribution et confiance ═════ */
  function upgradeTrust(k, trust) {
    if (U.trustRank(trust) > U.trustRank(k.trust)) { k.trust = trust; return true; }
    return false;
  }
  // Ajoute une clé ou met à jour la clé équivalente (Savoir et Faire : une par nœud)
  function grant(world, state, spec) {
    var n = world.nodes[spec.node];
    if (!n) return { ok: false, reason: 'Nœud inconnu : ' + spec.node };
    if (M.KEY_TYPES.indexOf(spec.type) < 0) return { ok: false, reason: 'Type de clé inconnu : ' + spec.type };
    var existing = null;
    if (spec.type === 'savoir' || spec.type === 'faire') existing = C.keysOf(state, { node: n.id, type: spec.type })[0] || null;
    if (existing) {
      var up = upgradeTrust(existing, spec.trust || 'declare');
      if ((spec.score || 0) > (existing.score || 0)) existing.score = spec.score;
      if (spec.type === 'faire' && existing.weak && !spec.weak) { existing.weak = false; existing.source = spec.source; existing.analysis = spec.analysis; up = true; }
      return { ok: true, key: existing, created: false, upgraded: up };
    }
    var k = Object.assign({}, spec, { id: C.nextId(state, 'k'), domain: n.domain, trust: spec.trust || 'declare', at: spec.at || C.now() });
    state.keys.push(k);
    return { ok: true, key: k, created: true };
  }
  function findKey(state, id) { for (var i = 0; i < state.keys.length; i++) if (state.keys[i].id === id) return state.keys[i]; return null; }

  /* ═════ 2. Savoir ═════ */
  // Quiz : answers = [indices] ou { index: choix } ; réussite si score ≥ 80 %
  function gradeQuiz(challenge, answers) {
    var qs = (challenge && challenge.questions) || [];
    if (!qs.length) return { ok: false, score: 0, correct: 0, total: 0, reason: 'Quiz vide' };
    var correct = 0, detail = qs.map(function (q, i) {
      var a = Array.isArray(answers) ? answers[i] : answers && answers[i];
      var good = Number(a) === Number(q.answer);
      if (good) correct++;
      return { i: i, given: a === undefined ? null : a, answer: q.answer, good: good, explain: q.explain || '' };
    });
    var score = correct / qs.length;
    return { ok: score + EPS >= QUIZ_PASS, score: score, correct: correct, total: qs.length, detail: detail };
  }

  // Manches : compte les bonnes réponses, réussite au seuil `pass` (80 % par défaut)
  function rounds(list, answers, judge, pass) {
    list = list || [];
    var ans = Array.isArray(answers) ? answers : [];
    var per = list.map(function (r, i) { var g = judge(r, ans[i], i); return { i: i, given: ans[i] === undefined ? null : ans[i], good: !!g }; });
    var c = per.filter(function (p) { return p.good; }).length, score = list.length ? c / list.length : 0;
    return { ok: list.length > 0 && score + EPS >= (pass || QUIZ_PASS), score: score, correct: c, total: list.length, detail: per };
  }
  function nrm(s) { return U.slug(s); }

  /* Séquenceur : format de motif
   * { bpm: 124, steps: 16, swing: 0, tracks: [ { sound: 'kick', steps: 'x...x...x...x...' | [1,0,…], notes?: [midi|null] } ] }
   * sons : kick, snare, clap, hat, openhat, tom, rim, bass, lead, pad (libre au-delà, mais signalé). */
  var SOUNDS = ['kick', 'snare', 'clap', 'hat', 'openhat', 'tom', 'rim', 'bass', 'lead', 'pad'];
  function parseSteps(s, len) {
    var a = typeof s === 'string' ? s.replace(/\s|\|/g, '').split('').map(function (c) { return /[xX1oO*]/.test(c) ? 1 : 0; })
      : Array.isArray(s) ? s.map(function (v) { return v ? 1 : 0; }) : [];
    return a;
  }
  function validatePattern(p) {
    var errors = [], warnings = [];
    if (typeof p === 'string') p = parsePatternString(p);
    if (!p || typeof p !== 'object') return { ok: false, errors: ['Motif absent'], pattern: null };
    var steps = Number(p.steps) || (p.tracks && p.tracks[0] ? parseSteps(p.tracks[0].steps).length : 16);
    if ([8, 12, 16, 24, 32, 64].indexOf(steps) < 0) errors.push('Nombre de pas non pris en charge : ' + steps);
    var bpm = Number(p.bpm) || 120;
    if (bpm < 40 || bpm > 220) errors.push('Tempo hors bornes (40 à 220) : ' + bpm);
    var tracks = (p.tracks || []).map(function (t, i) {
      var st = parseSteps(t.steps, steps);
      if (st.length !== steps) errors.push('Piste ' + (i + 1) + ' : ' + st.length + ' pas au lieu de ' + steps);
      if (SOUNDS.indexOf(t.sound) < 0) warnings.push('Son inconnu : ' + t.sound);
      return { sound: String(t.sound || 'kick'), steps: st, notes: Array.isArray(t.notes) ? t.notes.slice(0, steps) : null };
    });
    if (!tracks.length) errors.push('Aucune piste');
    if (tracks.length > 8) errors.push('8 pistes au plus');
    var swing = U.clamp(Number(p.swing) || 0, 0, 0.75);
    return { ok: !errors.length, errors: errors, warnings: warnings, pattern: { bpm: bpm, steps: steps, swing: swing, tracks: tracks } };
  }
  function patternString(p) {
    p = validatePattern(p).pattern;
    return p.bpm + '|' + p.steps + '|' + p.tracks.map(function (t) { return t.sound + ':' + t.steps.map(function (v) { return v ? 'x' : '.'; }).join(''); }).join('|');
  }
  function parsePatternString(s) {
    var parts = String(s).split('|');
    return { bpm: Number(parts[0]), steps: Number(parts[1]), tracks: parts.slice(2).map(function (t) { var kv = t.split(':'); return { sound: kv[0], steps: kv[1] || '' }; }) };
  }
  function hits(p) { return p.tracks.reduce(function (a, t) { return a + t.steps.reduce(function (x, v) { return x + v; }, 0); }, 0); }
  // Erreurs entre deux motifs : pas différents, pistes appariées par son
  function patternDiff(target, given) {
    var a = validatePattern(target).pattern, b = validatePattern(given).pattern;
    if (!a || !b) return Infinity;
    var errs = 0;
    a.tracks.forEach(function (t) {
      var u = b.tracks.filter(function (x) { return x.sound === t.sound; })[0];
      for (var i = 0; i < a.steps; i++) if ((u ? u.steps[i] || 0 : 0) !== t.steps[i]) errs++;
    });
    b.tracks.forEach(function (u) { if (!a.tracks.some(function (t) { return t.sound === u.sound; })) errs += u.steps.reduce(function (x, v) { return x + v; }, 0); });
    return errs;
  }
  // Critères d'un motif libre : minTracks, minHits, requireSounds, fourOnFloor, offbeatHat, bpmMin, bpmMax, steps
  function checkPattern(pattern, cr) {
    cr = cr || {};
    var v = validatePattern(pattern);
    if (!v.ok) return { ok: false, score: 0, reasons: v.errors };
    var p = v.pattern, reasons = [], tests = 0, pass = 0;
    function t(cond, msg) { tests++; if (cond) pass++; else reasons.push(msg); }
    var active = p.tracks.filter(function (x) { return x.steps.some(Boolean); });
    if (cr.minTracks) t(active.length >= cr.minTracks, 'Au moins ' + cr.minTracks + ' pistes jouées');
    t(hits(p) >= (cr.minHits || 1), 'Au moins ' + (cr.minHits || 1) + ' notes');
    (cr.requireSounds || []).forEach(function (s) { t(active.some(function (x) { return x.sound === s; }), 'Il manque le son ' + s); });
    var q = p.steps / 4;
    if (cr.fourOnFloor) { var k = p.tracks.filter(function (x) { return x.sound === 'kick'; })[0]; t(!!k && [0, 1, 2, 3].every(function (i) { return k.steps[i * q]; }), 'Un kick sur chaque temps'); }
    if (cr.offbeatHat) { var h = p.tracks.filter(function (x) { return /hat/.test(x.sound); })[0]; t(!!h && [0, 1, 2, 3].every(function (i) { return h.steps[i * q + q / 2]; }), 'Un charley sur chaque contretemps'); }
    if (cr.bpmMin) t(p.bpm >= cr.bpmMin, 'Tempo d\'au moins ' + cr.bpmMin);
    if (cr.bpmMax) t(p.bpm <= cr.bpmMax, 'Tempo d\'au plus ' + cr.bpmMax);
    if (cr.steps) t(p.steps === cr.steps, cr.steps + ' pas attendus');
    return { ok: !reasons.length, score: tests ? pass / tests : 1, reasons: reasons, pattern: p, hits: hits(p) };
  }

  /* Plan d'entraînement : { weeks: [ { sessions: [ { type: 'endurance'|'fractionne'|'long'|'cotes'|'renfo'|'repos', km } ] } ] }
   * Paramètres : weeks, sessionsPerWeek [min, max], maxIncreasePct, recoveryEvery, recoveryDropPct, longRunMaxPct, peakLongRunKm */
  function checkPlan(plan, P) {
    P = Object.assign({ weeks: 8, sessionsPerWeek: [3, 5], maxIncreasePct: 10, recoveryEvery: 4, recoveryDropPct: 20, longRunMaxPct: 50 }, P || {});
    var W = (plan && plan.weeks) || [], reasons = [], tests = 0, pass = 0;
    function t(cond, msg) { tests++; if (cond) pass++; else if (reasons.indexOf(msg) < 0) reasons.push(msg); }
    t(W.length >= P.weeks, P.weeks + ' semaines attendues');
    var vol = W.map(function (w) { return (w.sessions || []).reduce(function (a, s) { return a + (s.type === 'repos' ? 0 : Number(s.km) || 0); }, 0); });
    var lo = P.sessionsPerWeek[0], hi = P.sessionsPerWeek[1];
    W.forEach(function (w, i) {
      var ss = (w.sessions || []).filter(function (s) { return s.type !== 'repos' && (Number(s.km) > 0 || s.type === 'renfo'); });
      t(ss.length >= lo && ss.length <= hi, 'Entre ' + lo + ' et ' + hi + ' séances par semaine (semaine ' + (i + 1) + ')');
      var longest = ss.reduce(function (a, s) { return Math.max(a, Number(s.km) || 0); }, 0);
      if (vol[i] > 0 && ss.length >= 2) t(longest <= vol[i] * P.longRunMaxPct / 100 + EPS, 'Sortie longue au plus ' + P.longRunMaxPct + ' % du volume (semaine ' + (i + 1) + ')');
    });
    // progression ≤ maxIncreasePct, comparée à la dernière semaine de charge ; semaines de récupération
    var isRec = vol.map(function (v, i) { return i > 0 && v <= vol[i - 1] * (1 - P.recoveryDropPct / 100) + EPS; });
    var ref = vol[0], run = 1, maxRun = 1;
    for (var i = 1; i < vol.length; i++) {
      if (isRec[i]) { run = 0; continue; }
      t(vol[i] <= ref * (1 + P.maxIncreasePct / 100) + 0.5, 'Volume en hausse de ' + P.maxIncreasePct + ' % au plus d\'une semaine de charge à l\'autre (semaine ' + (i + 1) + ')');
      ref = vol[i]; run++; maxRun = Math.max(maxRun, run);
    }
    // au plus recoveryEvery - 1 semaines de charge d'affilée
    if (P.recoveryEvery && W.length >= P.recoveryEvery) t(maxRun <= P.recoveryEvery - 1, 'Une semaine allégée de ' + P.recoveryDropPct + ' % au moins toutes les ' + P.recoveryEvery + ' semaines');
    if (P.peakLongRunKm) {
      var peak = W.reduce(function (a, w) { return Math.max(a, (w.sessions || []).reduce(function (b, s) { return Math.max(b, Number(s.km) || 0); }, 0)); }, 0);
      t(peak >= P.peakLongRunKm, 'Une sortie longue d\'au moins ' + P.peakLongRunKm + ' km');
    }
    return { ok: !reasons.length && W.length > 0, score: tests ? pass / tests : 0, reasons: reasons, volumes: vol, recovery: isRec };
  }

  /* Contrats des mini-jeux : paramètres attendus dans les données (challenge.params), résultat fourni
   * par le rendu (étape 4), règle de réussite. Des paramètres manquants sont complétés par defaults(). */
  var STD_FOODS = [
    { id: 'gel', name: 'Gel énergétique', carbs: 25, water: 0, sodium: 50 },
    { id: 'boisson', name: 'Boisson d\'effort 500 mL', carbs: 30, water: 500, sodium: 400 },
    { id: 'eau', name: 'Eau 500 mL', carbs: 0, water: 500, sodium: 0 },
    { id: 'pate', name: 'Pâte de fruits', carbs: 20, water: 0, sodium: 10 },
    { id: 'banane', name: 'Demi-banane', carbs: 12, water: 0, sodium: 0 },
    { id: 'sel', name: 'Pastille de sel', carbs: 0, water: 0, sodium: 250 }
  ];
  var STD_BAG = [
    { id: 'frontale', name: 'Lampe frontale', need: 'required', weight: 90 },
    { id: 'couverture', name: 'Couverture de survie', need: 'required', weight: 60 },
    { id: 'eau', name: 'Réserve d\'eau 1 L', need: 'required', weight: 1050 },
    { id: 'sifflet', name: 'Sifflet', need: 'required', weight: 10 },
    { id: 'telephone', name: 'Téléphone chargé', need: 'required', weight: 180 },
    { id: 'gobelet', name: 'Gobelet personnel', need: 'required', weight: 15 },
    { id: 'veste', name: 'Veste imperméable', need: 'optional', weight: 250 },
    { id: 'batons', name: 'Bâtons', need: 'optional', weight: 300 },
    { id: 'coton', name: 'T-shirt en coton de rechange', need: 'wrong', weight: 200 },
    { id: 'parapluie', name: 'Parapluie', need: 'wrong', weight: 350 }
  ];
  var WAVES = ['sine', 'square', 'sawtooth', 'triangle'];

  var GAMES = {
    'tap-tempo': {
      label: 'Taper le tempo',
      params: { bpm: 'tempo cible', tolerance: 'écart toléré en BPM (4)', minTaps: 'nombre minimal de frappes (8)', allowOctave: 'accepter le double ou la moitié (false)' },
      result: { taps: 'horodatages des frappes en ms' },
      rule: 'Tempo = 60000 / médiane des intervalles (intervalles à plus de 30 % de la médiane écartés) ; réussi si |tempo - cible| ≤ tolérance et frappes ≥ minTaps.',
      defaults: function (r) { return { bpm: [90, 100, 120, 124, 128, 140, 170, 174][Math.floor(r() * 8)], tolerance: 4, minTaps: 8, allowOctave: false }; },
      check: function (P, R) {
        var taps = ((R && R.taps) || []).map(Number).filter(Number.isFinite).sort(function (a, b) { return a - b; });
        if (taps.length < (P.minTaps || 8)) return { ok: false, score: 0, reason: 'Au moins ' + (P.minTaps || 8) + ' frappes' };
        var iv = []; for (var i = 1; i < taps.length; i++) iv.push(taps[i] - taps[i - 1]);
        var med = median(iv), kept = iv.filter(function (x) { return Math.abs(x - med) <= 0.3 * med; });
        var bpm = 60000 / median(kept), target = Number(P.bpm), tol = Number(P.tolerance) || 4;
        var cands = P.allowOctave ? [bpm, bpm * 2, bpm / 2] : [bpm];
        var err = Math.min.apply(null, cands.map(function (b) { return Math.abs(b - target); }));
        return { ok: err <= tol + EPS, score: U.clamp(1 - err / (tol * 3), 0, 1), bpm: Math.round(bpm * 10) / 10, error: err };
      }
    },
    'waveform': {
      label: 'Reconnaître une forme d\'onde',
      params: { rounds: '[{ wave: sine|square|sawtooth|triangle, freq }]', choices: 'formes proposées (les quatre)', pass: 'seuil (0,8)' },
      result: { answers: '[forme choisie par manche]' },
      rule: 'Réussi si au moins 80 % des manches sont reconnues.',
      defaults: function (r) { return { rounds: [0, 1, 2, 3, 4].map(function () { return { wave: WAVES[Math.floor(r() * 4)], freq: [110, 220, 440][Math.floor(r() * 3)] }; }), choices: WAVES.slice() }; },
      check: function (P, R) { return rounds(P.rounds, R && R.answers, function (q, a) { return nrm(a) === nrm(q.wave); }, P.pass); }
    },
    'filter-sweep': {
      label: 'Trouver la fréquence de coupure',
      params: { rounds: '[{ targetHz, type: lowpass|highpass }]', toleranceOct: 'écart toléré en octaves (0,5)', pass: 'seuil (0,8)' },
      result: { answers: '[fréquence choisie en Hz par manche]' },
      rule: 'Une manche est réussie si |log2(choix / cible)| ≤ toleranceOct ; réussi si 80 % des manches le sont.',
      defaults: function (r) { return { rounds: [0, 1, 2].map(function () { return { targetHz: [250, 500, 1000, 2000, 4000][Math.floor(r() * 5)], type: 'lowpass' }; }), toleranceOct: 0.5 }; },
      check: function (P, R) {
        var ans = R && (R.answers || (R.cutoffHz != null ? [R.cutoffHz] : null));
        var tol = P.toleranceOct || 0.5;
        var list = P.rounds || (P.targetHz ? [{ targetHz: P.targetHz }] : []);
        return rounds(list, ans, function (q, a) { return Number(a) > 0 && Math.abs(Math.log2(Number(a) / q.targetHz)) <= tol + EPS; }, P.pass);
      }
    },
    'genre-match': {
      label: 'Associer un extrait à son genre',
      params: { rounds: '[{ genre, bpm?, clip? (url ou préréglage audio.js) }]', choices: 'genres proposés', pass: 'seuil (0,8)' },
      result: { answers: '[genre choisi par manche]' },
      rule: 'Réussi si au moins 80 % des extraits sont associés au bon genre (comparaison sans accents ni casse).',
      defaults: function (r) {
        var g = (M.audio && M.audio.GENRE_IDS) || ['house', 'techno', 'ambient', 'drum-and-bass'];
        return { rounds: [0, 1, 2, 3, 4].map(function () { return { genre: g[Math.floor(r() * g.length)] }; }), choices: g.slice() };
      },
      check: function (P, R) { return rounds(P.rounds, R && R.answers, function (q, a) { return nrm(a) === nrm(q.genre); }, P.pass); }
    },
    'step-sequencer': {
      label: 'Reproduire un motif',
      params: { target: 'motif cible (format séquenceur)', maxErrors: 'pas faux tolérés (1)', criteria: 'ou critères de motif libre' },
      result: { pattern: 'motif joué (format séquenceur)' },
      rule: 'Avec target : réussi si le nombre de pas différents ≤ maxErrors. Sans target : réussi si le motif respecte criteria.',
      defaults: function () { return { target: { bpm: 124, steps: 16, tracks: [{ sound: 'kick', steps: 'x...x...x...x...' }, { sound: 'hat', steps: '..x...x...x...x.' }] }, maxErrors: 1 }; },
      check: function (P, R) {
        var given = R && R.pattern;
        if (!given) return { ok: false, score: 0, reason: 'Motif absent' };
        if (!P.target) return checkPattern(given, P.criteria || { minHits: 4 });
        var e = patternDiff(P.target, given), tot = validatePattern(P.target).pattern.steps * validatePattern(P.target).pattern.tracks.length;
        var mx = P.maxErrors == null ? 1 : P.maxErrors;
        return { ok: e <= mx, score: U.clamp(1 - e / Math.max(1, tot), 0, 1), errors: e };
      }
    },
    'pace-estimate': {
      label: 'Estimer un temps de course',
      params: { rounds: '[{ km, dplus, flatPaceMin (min/km sur le plat), answerMin? }]', tolerancePct: 'écart toléré en % (15)', dplusPerKm: 'mètres de D+ valant 1 km plat (100)', pass: 'seuil (0,8)' },
      result: { answers: '[temps estimé en minutes par manche]' },
      rule: 'Temps attendu = answerMin ou (km + dplus / dplusPerKm) × flatPaceMin ; une manche est réussie à ± tolerancePct ; réussi si 80 % des manches le sont.',
      defaults: function (r) { return { rounds: [0, 1, 2].map(function () { return { km: 8 + Math.round(r() * 22), dplus: Math.round(r() * 15) * 100, flatPaceMin: 5 + Math.round(r() * 4) / 2 }; }), tolerancePct: 15, dplusPerKm: 100 }; },
      check: function (P, R) {
        var tol = (P.tolerancePct || 15) / 100, per = P.dplusPerKm || 100;
        var res = rounds(P.rounds, R && R.answers, function (q, a) { var exp = expectedPace(q, per); return Number(a) > 0 && Math.abs(Number(a) - exp) <= exp * tol + EPS; }, P.pass);
        res.expected = (P.rounds || []).map(function (q) { return Math.round(expectedPace(q, per)); });
        return res;
      }
    },
    'pack-bag': {
      label: 'Préparer son sac',
      params: { items: '[{ id, name, need: required|optional|wrong, weight (g) }]', maxWeight: 'poids maximal en g (facultatif)', maxWrong: 'objets inutiles tolérés (0)' },
      result: { picked: '[id des objets mis dans le sac]' },
      rule: 'Réussi si tous les objets obligatoires sont pris, aucun objet inutile (au-delà de maxWrong) et poids ≤ maxWeight.',
      defaults: function () { return { items: STD_BAG.slice(), maxWeight: 2500, maxWrong: 0 }; },
      check: function (P, R) {
        var picked = {}; ((R && R.picked) || []).forEach(function (id) { picked[id] = true; });
        var items = P.items || [], req = items.filter(function (i) { return i.need === 'required'; });
        var missed = req.filter(function (i) { return !picked[i.id]; }), wrong = items.filter(function (i) { return i.need === 'wrong' && picked[i.id]; });
        var weight = items.reduce(function (a, i) { return a + (picked[i.id] ? (i.weight || 0) : 0); }, 0);
        var reasons = [];
        if (missed.length) reasons.push('Oublié : ' + missed.map(function (i) { return i.name; }).join(', '));
        if (wrong.length > (P.maxWrong || 0)) reasons.push('Inutile : ' + wrong.map(function (i) { return i.name; }).join(', '));
        if (P.maxWeight && weight > P.maxWeight) reasons.push('Sac trop lourd : ' + weight + ' g');
        return { ok: !reasons.length, score: U.clamp((req.length - missed.length - wrong.length) / Math.max(1, req.length), 0, 1), reasons: reasons, weight: weight };
      }
    },
    'fuel-plan': {
      label: 'Plan de nutrition d\'effort',
      params: { hours: 'durée de l\'effort', carbsPerHour: '[min, max] g', waterMlPerHour: '[min, max] mL', sodiumMgPerHour: '[min, max] mg (facultatif)', foods: '[{ id, name, carbs, water, sodium }]' },
      result: { items: '[{ id, qty }] pris sur toute la durée', perHour: 'ou { carbs, water, sodium } directement' },
      rule: 'Apports par heure = total / hours ; réussi si chaque apport demandé tombe dans sa fourchette.',
      defaults: function () { return { hours: 3, carbsPerHour: [60, 90], waterMlPerHour: [400, 800], sodiumMgPerHour: [300, 700], foods: STD_FOODS.slice() }; },
      check: function (P, R) {
        var h = Number(P.hours) || 1, per = R && R.perHour;
        if (!per) {
          var foods = {}; (P.foods || STD_FOODS).forEach(function (f) { foods[f.id] = f; });
          var tot = { carbs: 0, water: 0, sodium: 0 };
          ((R && R.items) || []).forEach(function (it) { var f = foods[it.id]; if (!f) return; var q = Number(it.qty) || 0; tot.carbs += q * (f.carbs || 0); tot.water += q * (f.water || 0); tot.sodium += q * (f.sodium || 0); });
          per = { carbs: tot.carbs / h, water: tot.water / h, sodium: tot.sodium / h };
        }
        var checks = [['carbs', P.carbsPerHour, 'glucides (g/h)'], ['water', P.waterMlPerHour, 'eau (mL/h)'], ['sodium', P.sodiumMgPerHour, 'sodium (mg/h)']].filter(function (c) { return Array.isArray(c[1]); });
        var reasons = [];
        checks.forEach(function (c) { var v = per[c[0]] || 0; if (v < c[1][0] - EPS || v > c[1][1] + EPS) reasons.push(c[2] + ' : ' + Math.round(v) + ' hors de ' + c[1][0] + ' à ' + c[1][1]); });
        return { ok: checks.length > 0 && !reasons.length, score: checks.length ? (checks.length - reasons.length) / checks.length : 0, reasons: reasons, perHour: per };
      }
    },
    'contour-read': {
      label: 'Lire les courbes de niveau',
      params: { rounds: '[{ q, choices, answer } ou { q, value, tolerance }]', pass: 'seuil (0,8)' },
      result: { answers: '[indice choisi ou valeur saisie par manche]' },
      rule: 'Manche à choix : bonne réponse ; manche numérique : |valeur - attendu| ≤ tolerance ; réussi si 80 % des manches le sont.',
      defaults: function (r) {
        return { rounds: [0, 1, 2, 3, 4].map(function () {
          var c = 2 + Math.floor(r() * 11), e = [5, 10, 20][Math.floor(r() * 3)];
          return { q: 'Entre A et B tu franchis ' + c + ' courbes, équidistance ' + e + ' m : quel dénivelé ?', value: c * e, tolerance: 0, lines: c, interval: e };
        }) };
      },
      check: function (P, R) {
        return rounds(P.rounds, R && R.answers, function (q, a) {
          if (a === null || a === undefined || a === '') return false;
          if (q.value != null) return Math.abs(Number(a) - Number(q.value)) <= (q.tolerance || 0) + EPS;
          return Number(a) === Number(q.answer);
        }, P.pass);
      }
    },
    'plan-builder': {
      label: 'Construire un plan d\'entraînement',
      params: { weeks: 'nombre de semaines (8)', sessionsPerWeek: '[min, max] (3 à 5)', maxIncreasePct: 'hausse hebdomadaire maximale (10)', recoveryEvery: 'semaine allégée toutes les n (4)', recoveryDropPct: 'baisse d\'une semaine allégée (20)', longRunMaxPct: 'part maximale de la sortie longue (50)', peakLongRunKm: 'sortie longue visée (facultatif)' },
      result: { plan: '{ weeks: [ { sessions: [ { type, km } ] } ] }' },
      rule: 'Réussi si toutes les règles de checkPlan sont respectées (semaines, séances, progression, récupération, sortie longue).',
      defaults: function () { return { weeks: 8, sessionsPerWeek: [3, 5], maxIncreasePct: 10, recoveryEvery: 4, recoveryDropPct: 20, longRunMaxPct: 50 }; },
      check: function (P, R) { return checkPlan(R && (R.plan || R), P); }
    }
  };
  function expectedPace(q, per) { return q.answerMin != null ? Number(q.answerMin) : ((Number(q.km) || 0) + (Number(q.dplus) || 0) / (per || 100)) * (Number(q.flatPaceMin) || 6); }
  function median(a) { if (!a.length) return NaN; var s = a.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }

  // Paramètres effectifs d'un défi : ceux des données, complétés par les valeurs par défaut (déterministes)
  function gameParams(challenge, nodeId, seed) {
    var g = GAMES[challenge && challenge.game];
    if (!g) return null;
    var p = Object.assign({}, (challenge && challenge.params) || {});
    var d = g.defaults(U.rng(U.mix(seed || 0, 'jeu', nodeId || '', challenge.game)));
    Object.keys(d).forEach(function (k) { if (p[k] === undefined || (Array.isArray(p[k]) && !p[k].length && Array.isArray(d[k]) && d[k].length)) p[k] = d[k]; });
    return p;
  }
  function checkGame(game, params, result) {
    var g = GAMES[game];
    if (!g) return { ok: false, score: 0, reason: 'Mini-jeu inconnu : ' + game };
    return g.check(params || {}, result || {});
  }

  /* Savoir sur un nœud : quiz ou mini-jeu, selon le défi du nœud */
  function savoir(world, state, nodeId, payload) {
    var n = world.nodes[nodeId];
    if (!n) return { ok: false, reason: 'Nœud inconnu' };
    var ch = n.deepen && n.deepen.challenge;
    if (!ch) return { ok: false, reason: 'Ce territoire n\'a pas de défi Savoir' };
    var res;
    if (ch.type === 'quiz') res = gradeQuiz(ch, payload && (payload.answers || payload));
    else if (ch.type === 'minigame') res = checkGame(ch.game, gameParams(ch, nodeId, state.seed), payload && (payload.result || payload));
    else return { ok: false, reason: 'Type de défi inconnu : ' + ch.type };
    res.challenge = ch.type === 'quiz' ? 'quiz' : ch.game;
    if (!res.ok) return res;
    var g = grant(world, state, { type: 'savoir', node: nodeId, trust: 'certifie', source: ch.type === 'quiz' ? 'quiz' : 'minigame', score: Math.round(res.score * 100) / 100 });
    res.key = g.key; res.created = g.created;
    return res;
  }

  /* ═════ 3. Faire ═════ */
  /* GPX : parseur sans dépendance (trkpt puis rtept), préfixes d'espace de noms tolérés */
  function parseGPX(text) {
    text = String(text || '');
    if (!/<(?:[\w-]+:)?gpx[\s>]/.test(text)) return { ok: false, reason: 'Ce fichier n\'est pas un GPX', points: [] };
    var pts = [], re = /<((?:[\w-]+:)?(trkpt|rtept))\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1\s*>)/g, m;
    var kinds = { trkpt: 0, rtept: 0 };
    while ((m = re.exec(text))) {
      var attrs = m[3], inner = m[4] || '';
      var lat = attr(attrs, 'lat'), lon = attr(attrs, 'lon');
      if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) continue;
      var ele = tag(inner, 'ele'), time = tag(inner, 'time');
      var t = time ? Date.parse(time) : NaN;
      pts.push({ lat: lat, lon: lon, ele: ele !== null && ele !== '' && Number.isFinite(Number(ele)) ? Number(ele) : null, t: Number.isFinite(t) ? t : null, kind: m[2] });
      kinds[m[2]]++;
    }
    if (kinds.trkpt && kinds.rtept) pts = pts.filter(function (p) { return p.kind === 'trkpt'; });   // la trace prime sur l'itinéraire
    var meta = /<(?:[\w-]+:)?metadata>[\s\S]*?<(?:[\w-]+:)?time>\s*([^<]+?)\s*</.exec(text);
    var name = /<(?:[\w-]+:)?trk>[\s\S]*?<(?:[\w-]+:)?name>\s*([^<]*?)\s*</.exec(text);
    return { ok: pts.length > 0, reason: pts.length ? null : 'Aucun point de trace', points: pts, metaTime: meta ? Date.parse(meta[1]) : null, name: name ? decodeXml(name[1]) : '' };
  }
  function attr(s, k) { var m = new RegExp('\\b' + k + '\\s*=\\s*["\']([^"\']+)["\']').exec(s); return m ? Number(m[1]) : NaN; }
  function tag(s, k) { var m = new RegExp('<(?:[\\w-]+:)?' + k + '>\\s*([^<]*?)\\s*</').exec(s); return m ? m[1] : null; }
  function decodeXml(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&'); }

  var EARTH_R = 6371008.8;
  function haversine(a, b) {
    var r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  var GPX = { SMOOTH_WINDOW: 5, ELE_THRESHOLD: 3, MAX_AVG_KMH: 25, MAX_SEG_KMH: 60, MIN_POINTS: 10, MAX_AGE_DAYS: 365, TZ_OFFSET_MIN: 60, NIGHT_FROM: 20, NIGHT_TO: 6 };
  // Dénivelé positif lissé : moyenne glissante puis hystérésis (seuil ELE_THRESHOLD mètres)
  function elevationGain(eles, win, thr) {
    var e = eles.filter(function (x) { return x !== null; });
    if (e.length < 2) return { gain: 0, loss: 0, min: e[0] || 0, max: e[0] || 0 };
    var h = Math.floor((win || GPX.SMOOTH_WINDOW) / 2), s = e.map(function (_, i) {
      var a = 0, c = 0; for (var j = Math.max(0, i - h); j <= Math.min(e.length - 1, i + h); j++) { a += e[j]; c++; } return a / c;
    });
    var ref = s[0], gain = 0, loss = 0; thr = thr == null ? GPX.ELE_THRESHOLD : thr;
    for (var i = 1; i < s.length; i++) {
      if (s[i] >= ref + thr) { gain += s[i] - ref; ref = s[i]; }
      else if (s[i] <= ref - thr) { loss += ref - s[i]; ref = s[i]; }
    }
    return { gain: gain, loss: loss, min: Math.min.apply(null, e), max: Math.max.apply(null, e) };
  }
  function analyzeGPX(text, opts) {
    opts = opts || {};
    var p = parseGPX(text);
    if (!p.ok) return { ok: false, reason: p.reason, issues: [p.reason] };
    var P = p.points, dist = 0, maxKmh = 0, issues = [], back = 0;
    for (var i = 1; i < P.length; i++) {
      var d = haversine(P[i - 1], P[i]); dist += d;
      if (P[i].t !== null && P[i - 1].t !== null) {
        var dt = (P[i].t - P[i - 1].t) / 1000;
        if (dt < 0) back++;
        else if (dt > 0 && d > 50) maxKmh = Math.max(maxKmh, d / dt * 3.6);
      }
    }
    var eg = elevationGain(P.map(function (x) { return x.ele; }));
    var times = P.map(function (x) { return x.t; }).filter(function (t) { return t !== null; });
    var start = times.length ? Math.min.apply(null, times) : (Number.isFinite(p.metaTime) ? p.metaTime : null);
    var end = times.length ? Math.max.apply(null, times) : null;
    var dur = start !== null && end !== null ? (end - start) / 1000 : null;
    var km = dist / 1000, avg = dur ? km / (dur / 3600) : null;
    if (P.length < GPX.MIN_POINTS) issues.push('Trace trop courte (' + P.length + ' points)');
    if (!times.length) issues.push('Trace sans horodatage');
    if (back) issues.push('Horodatages dans le désordre');
    if (avg !== null && avg > GPX.MAX_AVG_KMH) issues.push('Vitesse moyenne invraisemblable à pied (' + avg.toFixed(1) + ' km/h)');
    if (maxKmh > GPX.MAX_SEG_KMH) issues.push('Saut de position (' + Math.round(maxKmh) + ' km/h)');
    // nuit : une partie de la trace entre NIGHT_FROM et NIGHT_TO heure locale (décalage fixe, Europe/Paris par défaut)
    var tz = opts.tzOffsetMin == null ? GPX.TZ_OFFSET_MIN : opts.tzOffsetMin;
    var nightPts = times.filter(function (t) { var h = new Date(t + tz * 60000).getUTCHours(); return h >= GPX.NIGHT_FROM || h < GPX.NIGHT_TO; }).length;
    return {
      ok: true, name: p.name, points: P.length, km: Math.round(km * 100) / 100, dplus: Math.round(eg.gain), dminus: Math.round(eg.loss),
      eleMin: eg.min, eleMax: eg.max, start: start, date: start !== null ? new Date(start).toISOString().slice(0, 10) : null,
      durationS: dur, avgKmh: avg !== null ? Math.round(avg * 10) / 10 : null, maxKmh: Math.round(maxKmh),
      night: times.length > 0 && nightPts / times.length >= 0.25, issues: issues, coherent: !issues.length
    };
  }
  // Critères : minKm, minDplus, maxAgeDays (365), minMinutes, night ; synonymes tolérés
  function gpxCriteria(c) {
    c = c || {};
    return {
      minKm: num(c.minKm, c.minDistanceKm, c.km, c.distanceKm),
      minDplus: num(c.minDplus, c.minElevation, c.minGain, c.dplus, c.minDPlus, c.minElevationGain),
      maxAgeDays: num(c.maxAgeDays, c.maxAgeMonths != null ? c.maxAgeMonths * 30.5 : null) || GPX.MAX_AGE_DAYS,
      minMinutes: num(c.minMinutes, c.minDurationMin, c.minDuration),
      night: !!(c.night || c.nocturne)
    };
  }
  function num() { for (var i = 0; i < arguments.length; i++) if (arguments[i] != null && Number.isFinite(Number(arguments[i]))) return Number(arguments[i]); return null; }
  function checkGPX(a, criteria, now) {
    if (!a || !a.ok) return { ok: false, reasons: [(a && a.reason) || 'GPX illisible'] };
    var c = gpxCriteria(criteria), r = [];
    now = now || C.now();
    a.issues.forEach(function (i) { r.push(i); });
    if (c.minKm && a.km < c.minKm) r.push('Distance ' + a.km + ' km, ' + c.minKm + ' km attendus');
    if (c.minDplus && a.dplus < c.minDplus) r.push('Dénivelé ' + a.dplus + ' m, ' + c.minDplus + ' m attendus');
    if (a.start === null) r.push('Date absente');
    else {
      if (a.start > now + 86400000) r.push('Date dans le futur');
      if ((now - a.start) / 86400000 > c.maxAgeDays) r.push('Trace de plus de ' + Math.round(c.maxAgeDays / 30.5) + ' mois');
    }
    if (c.minMinutes && (a.durationS || 0) / 60 < c.minMinutes) r.push('Durée trop courte');
    if (c.night && !a.night) r.push('La trace n\'est pas nocturne');
    return { ok: !r.length, reasons: r };
  }

  /* Audio : analyse sur échantillons PCM (Node et navigateur), décodage Web Audio dans le navigateur */
  var AUDIO = { HOP_S: 0.005, MIN_BPM: 60, MAX_BPM: 200, TEMPO_WINDOW_S: 60, SILENCE_RMS: 0.001, PREFERRED_BPM: 120, OCTAVE_RATIO: 0.5, MIN_CONFIDENCE: 0.8 };
  function mono(input) {
    if (Array.isArray(input) && input.length && typeof input[0] !== 'number') {
      var L = input[0].length, out = new Float32Array(L);
      input.forEach(function (ch) { for (var i = 0; i < L; i++) out[i] += ch[i] / input.length; });
      return out;
    }
    return input;
  }
  function analyzePCM(input, sampleRate, opts) {
    opts = opts || {};
    var x = mono(input), n = x.length, sr = sampleRate || 44100;
    var res = { seconds: n / sr, sampleRate: sr, rms: 0, peak: 0, silent: true, bpm: null, confidence: 0 };
    if (!n) return res;
    var step = Math.max(1, Math.floor(n / 2e6)), acc = 0, cnt = 0, pk = 0;
    for (var i = 0; i < n; i += step) { var v = x[i]; acc += v * v; cnt++; if (Math.abs(v) > pk) pk = Math.abs(v); }
    res.rms = Math.sqrt(acc / cnt); res.peak = pk; res.silent = res.rms < AUDIO.SILENCE_RMS;
    if (res.silent || opts.tempo === false) return res;
    // enveloppe d'énergie (pas de 5 ms), compression log, flux d'attaque, lissage
    var m = Math.min(n, Math.floor((opts.windowS || AUDIO.TEMPO_WINDOW_S) * sr));
    var hop = Math.max(1, Math.round(sr * AUDIO.HOP_S)), win = hop * 2, F = Math.floor((m - win) / hop);
    if (F < 50) return res;
    var c = new Float32Array(F), o = new Float32Array(F);
    for (var f = 0; f < F; f++) { var s = 0, b = f * hop; for (var j = 0; j < win; j++) { var y = x[b + j]; s += y * y; } c[f] = Math.log(1 + 1000 * Math.sqrt(s / win)); }
    for (f = 1; f < F; f++) o[f] = Math.max(0, c[f] - c[f - 1]);
    var sm = new Float32Array(F); for (f = 1; f < F - 1; f++) sm[f] = 0.25 * o[f - 1] + 0.5 * o[f] + 0.25 * o[f + 1];
    var mean = 0; for (f = 0; f < F; f++) mean += sm[f]; mean /= F;
    for (f = 0; f < F; f++) sm[f] = Math.max(0, sm[f] - mean);
    // autocorrélation sur la plage de tempos
    var hopS = hop / sr, minBpm = opts.minBpm || AUDIO.MIN_BPM, maxBpm = opts.maxBpm || AUDIO.MAX_BPM;
    var lagMin = Math.max(2, Math.floor(60 / (maxBpm * hopS))), lagMax = Math.min(F - 2, Math.ceil(60 / (minBpm * hopS)));
    var r = new Float32Array(lagMax + 2), best = -1, bestV = -Infinity, sumR = 0, nR = 0;
    function ac(L) { var t = 0; for (var q = 0; q + L < F; q++) t += sm[q] * sm[q + L]; return t / (F - L); }
    for (var L = Math.max(1, lagMin - 1); L <= lagMax + 1 && L < F; L++) r[L] = ac(L);
    for (L = lagMin; L <= lagMax; L++) {
      var bpmL = 60 / (L * hopS), w = Math.exp(-0.5 * Math.pow(Math.log2(bpmL / AUDIO.PREFERRED_BPM) / 1.4, 2));
      sumR += r[L]; nR++;
      if (r[L] * w > bestV) { bestV = r[L] * w; best = L; }
    }
    if (best < 0 || r[best] <= 0) return res;
    // correction d'octave : la moitié du retard (tempo double) l'emporte si elle porte assez d'énergie
    var half = Math.round(best / 2);
    if (60 / (half * hopS) <= maxBpm && half >= 2) {
      var hv = Math.max(r[half - 1] || 0, r[half], r[half + 1] || 0);
      if (hv >= AUDIO.OCTAVE_RATIO * r[best]) { best = r[half - 1] > r[half] && r[half - 1] >= (r[half + 1] || 0) ? half - 1 : (r[half + 1] || 0) > r[half] ? half + 1 : half; }
    }
    // affinage parabolique
    var a0 = r[best - 1] || 0, a1 = r[best], a2 = r[best + 1] || 0, den = a0 - 2 * a1 + a2;
    var shift = den < 0 ? U.clamp(0.5 * (a0 - a2) / den, -0.5, 0.5) : 0;
    res.bpmCandidate = Math.round(600 / ((best + shift) * hopS)) / 10;
    res.confidence = Math.round(U.clamp(1 - (sumR / nR) / a1, 0, 1) * 100) / 100;
    // sans pulsation nette (nappe, note tenue), pas de tempo
    res.bpm = res.confidence >= (opts.minConfidence || AUDIO.MIN_CONFIDENCE) ? res.bpmCandidate : null;
    return res;
  }
  // Navigateur : File, Blob ou ArrayBuffer → analyse (durée via decodeAudioData, tempo sur 60 s)
  function analyzeAudio(input, opts) {
    var AC = root.OfflineAudioContext || root.webkitOfflineAudioContext || root.AudioContext || root.webkitAudioContext;
    var getBuf = input && typeof input.arrayBuffer === 'function' ? input.arrayBuffer() : Promise.resolve(input);
    return getBuf.then(function (buf) {
      if (!AC) throw new Error('Web Audio indisponible');
      var ctx = AC === root.OfflineAudioContext || AC === root.webkitOfflineAudioContext ? new AC(1, 1, 44100) : new AC();
      return new Promise(function (ok, ko) { var p = ctx.decodeAudioData(buf, ok, ko); if (p && p.then) p.then(ok, ko); }).then(function (ab) {
        var chans = []; for (var i = 0; i < ab.numberOfChannels; i++) chans.push(ab.getChannelData(i));
        var res = analyzePCM(chans.length === 1 ? chans[0] : chans, ab.sampleRate, opts);
        res.seconds = ab.duration;
        if (ctx.close) try { ctx.close(); } catch (e) { /* rien */ }
        return res;
      });
    }).catch(function (err) {
      // repli : durée seule via un élément <audio> (fichiers trop lourds pour être décodés)
      if (input && root.document && root.URL && typeof input.size === 'number') return durationViaElement(input).then(function (d) { return { seconds: d, bpm: null, silent: false, rms: null, fallback: true }; });
      throw err;
    });
  }
  function durationViaElement(blob) {
    return new Promise(function (ok, ko) {
      var a = root.document.createElement('audio'), u = root.URL.createObjectURL(blob);
      a.preload = 'metadata';
      a.onloadedmetadata = function () { root.URL.revokeObjectURL(u); ok(a.duration); };
      a.onerror = function () { root.URL.revokeObjectURL(u); ko(new Error('Fichier audio illisible')); };
      a.src = u;
    });
  }
  // Critères audio : minSeconds, maxSeconds, minMinutes, bpmMin, bpmMax, bpm (± bpmTolerance) ; tempo admis à l'octave près
  function checkAudio(a, cr) {
    cr = cr || {}; var r = [];
    if (!a) return { ok: false, reasons: ['Analyse absente'] };
    var minS = num(cr.minSeconds, cr.minMinutes != null ? cr.minMinutes * 60 : null, cr.minDuration);
    if (a.silent) r.push('Fichier silencieux');
    if (minS && a.seconds + EPS < minS) r.push('Durée ' + Math.round(a.seconds) + ' s, ' + minS + ' s attendues');
    if (cr.maxSeconds && a.seconds > cr.maxSeconds) r.push('Durée de plus de ' + cr.maxSeconds + ' s');
    var lo = num(cr.bpmMin, cr.bpm != null ? cr.bpm - (cr.bpmTolerance || 4) : null), hi = num(cr.bpmMax, cr.bpm != null ? cr.bpm + (cr.bpmTolerance || 4) : null);
    if (lo || hi) {
      var ok = a.bpm && [a.bpm, a.bpm * 2, a.bpm / 2].some(function (b) { return (!lo || b >= lo) && (!hi || b <= hi); });
      if (!ok) r.push(a.bpm ? 'Tempo ' + a.bpm + ' hors de ' + (lo || '…') + ' à ' + (hi || '…') : 'Tempo non détecté');
    }
    return { ok: !r.length, reasons: r };
  }

  /* Faire sur un nœud. artifact selon node.make.type :
   *  gpx       { gpx: texte }                         → analyse et critères GPX
   *  audio|mix { analysis: résultat d'analyzeAudio }  → critères audio
   *  sequencer { pattern }                            → checkPattern(criteria)
   *  plan      { plan }                               → checkPlan(criteria)
   *  photo     { photo: { name, size, type } }        → étayé faible (pas d'analyse) */
  function faire(world, state, nodeId, artifact, opts) {
    var n = world.nodes[nodeId];
    if (!n) return { ok: false, reason: 'Nœud inconnu' };
    if (!n.make) return { ok: false, reason: 'Ce territoire n\'a pas de clé Faire' };
    artifact = artifact || {};
    var type = n.make.type, cr = n.make.criteria || {}, res, summary;
    if (type === 'gpx') {
      var a = artifact.analysis && artifact.analysis.km !== undefined ? artifact.analysis : analyzeGPX(artifact.gpx || artifact.text, opts);
      res = checkGPX(a, cr, opts && opts.now); summary = a.ok ? { km: a.km, dplus: a.dplus, date: a.date, durationS: a.durationS, night: a.night } : null;
    } else if (type === 'audio' || type === 'mix') {
      res = checkAudio(artifact.analysis, cr); summary = artifact.analysis ? { seconds: Math.round(artifact.analysis.seconds), bpm: artifact.analysis.bpm } : null;
    } else if (type === 'sequencer') {
      res = checkPattern(artifact.pattern, cr); res.reasons = res.reasons || []; summary = res.pattern ? { pattern: patternString(res.pattern), hits: res.hits } : null;
    } else if (type === 'plan') {
      res = checkPlan(artifact.plan, cr); summary = { weeks: (artifact.plan && artifact.plan.weeks || []).length, volumes: res.volumes };
    } else if (type === 'photo') {
      var ph = artifact.photo || artifact;
      res = { ok: !!(ph && (ph.name || ph.dataUrl || ph.size)), reasons: ph && (ph.name || ph.dataUrl || ph.size) ? [] : ['Photo absente'] };
      summary = { photo: ph && ph.name || 'photo' };
    } else return { ok: false, reason: 'Type de production inconnu : ' + type };
    var out = { ok: res.ok, reasons: res.reasons || [], analysis: summary, makeType: type };
    if (!res.ok) { out.reason = out.reasons.join(' · '); return out; }
    var g = grant(world, state, { type: 'faire', node: nodeId, trust: 'etaye', source: type, weak: type === 'photo', analysis: summary });
    out.key = g.key; out.created = g.created;
    return out;
  }

  /* ═════ 4. Vivre ═════ */
  var PROOF_TYPES = ['photo', 'billet', 'dossard', 'lien', 'gpx'];
  function validProof(pr) {
    if (!pr || PROOF_TYPES.indexOf(pr.type) < 0) return false;
    var v = pr.value;
    if (pr.type === 'lien') return /^https:\/\/[^\s/]+\.[^\s]+/.test(String(v || ''));
    if (pr.type === 'dossard') return /^[A-Za-z]?\d{1,6}$/.test(String(v || '').trim());
    if (pr.type === 'gpx') return !!(v && v.ok !== false && (v.km || v.points));
    return !!(v && String(typeof v === 'object' ? (v.name || v.dataUrl || '') : v).trim());
  }
  function normalizeRestitution(r) {
    if (!r) return null;
    if (Array.isArray(r)) return { lieux: r[0] || '', appris: r[1] || '', transmettre: r[2] || '' };
    return { lieux: r.lieux || r.places || '', appris: r.appris || r.learned || '', transmettre: r.transmettre || r.share || '' };
  }
  /* Expérience réelle : { node, quest?, title?, date?, pleasure, utility, long?, months?, restitution?, proof?, source? } */
  function vivre(world, state, spec) {
    spec = spec || {};
    var nodeId = spec.node, q = null;
    if (spec.quest) {
      var f = C.findQuest(world, spec.quest);
      if (!f) return { ok: false, reason: 'Quête inconnue : ' + spec.quest };
      if (nodeId && f.node.id !== nodeId) return { ok: false, reason: 'Cette quête n\'appartient pas à ce territoire' };
      nodeId = f.node.id; q = f.quest;
    }
    if (!world.nodes[nodeId]) return { ok: false, reason: 'Nœud inconnu' };
    var at = spec.date ? Date.parse(spec.date) : (spec.at || C.now());
    if (!Number.isFinite(at)) at = C.now();
    var title = spec.title || (q && q.title) || world.nodes[nodeId].name;
    var dup = C.keysOf(state, { node: nodeId, type: 'vivre' }).filter(function (k) {
      return (q ? k.quest === q.id : k.title === title) && (!spec.date || new Date(k.at).toISOString().slice(0, 10) === new Date(at).toISOString().slice(0, 10));
    })[0];
    if (dup) return { ok: true, key: dup, created: false, duplicate: true };
    var proofs = [];
    if (spec.proof) { if (!validProof(spec.proof)) return { ok: false, reason: 'Preuve invalide' }; proofs.push({ type: spec.proof.type, value: spec.proof.value, at: C.now() }); }
    var months = Number(spec.months) || 0;
    var k = {
      id: C.nextId(state, 'k'), type: 'vivre', node: nodeId, domain: world.nodes[nodeId].domain, at: at,
      trust: proofs.length ? 'etaye' : 'declare', source: spec.source || 'quete', quest: q ? q.id : null, title: title,
      pleasure: U.clamp(Math.round(Number(spec.pleasure) || 3), 1, 5), utility: U.clamp(Math.round(Number(spec.utility) || 3), 1, 5),
      long: !!spec.long || months >= M.levels.CONST.LONG_MONTHS, months: months,
      restitution: normalizeRestitution(spec.restitution), proofs: proofs
    };
    state.keys.push(k);
    return { ok: true, key: k, created: true };
  }
  function addProof(world, state, keyId, proof) {
    var k = findKey(state, keyId);
    if (!k || k.type !== 'vivre') return { ok: false, reason: 'Expérience introuvable' };
    if (!validProof(proof)) return { ok: false, reason: 'Preuve invalide' };
    (k.proofs = k.proofs || []).push({ type: proof.type, value: proof.value, at: C.now() });
    var up = upgradeTrust(k, 'etaye');
    return { ok: true, key: k, upgraded: up };
  }
  function setRestitution(world, state, keyId, answers) {
    var k = findKey(state, keyId);
    if (!k || k.type !== 'vivre') return { ok: false, reason: 'Expérience introuvable' };
    k.restitution = normalizeRestitution(answers);
    return { ok: true, key: k, complete: M.levels.restitutionComplete(k.restitution) };
  }

  /* Cryptographie minimale (SHA-256, HMAC, base64url) pour le QR simulé */
  var K256 = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  function utf8(s) {
    var out = []; s = String(s);
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xd800 && c < 0xdc00 && i + 1 < s.length) { c = 0x10000 + ((c - 0xd800) << 10) + (s.charCodeAt(++i) - 0xdc00); }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | c >> 6, 0x80 | c & 63);
      else if (c < 0x10000) out.push(0xe0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63);
      else out.push(0xf0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63);
    }
    return out;
  }
  function fromUtf8(b) {
    var s = '', i = 0;
    while (i < b.length) {
      var c = b[i++];
      if (c >= 0xf0) c = (c & 7) << 18 | (b[i++] & 63) << 12 | (b[i++] & 63) << 6 | b[i++] & 63;
      else if (c >= 0xe0) c = (c & 15) << 12 | (b[i++] & 63) << 6 | b[i++] & 63;
      else if (c >= 0xc0) c = (c & 31) << 6 | b[i++] & 63;
      s += String.fromCodePoint(c);
    }
    return s;
  }
  function sha256(bytes) {
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var l = bytes.length, m = bytes.slice(); m.push(0x80);
    while (m.length % 64 !== 56) m.push(0);
    var bits = l * 8; for (var s = 7; s >= 0; s--) m.push(s >= 4 ? Math.floor(bits / Math.pow(2, 8 * s)) & 255 : (bits >>> (8 * s)) & 255);
    var w = new Array(64);
    for (var o = 0; o < m.length; o += 64) {
      for (var i = 0; i < 16; i++) w[i] = (m[o + 4 * i] << 24 | m[o + 4 * i + 1] << 16 | m[o + 4 * i + 2] << 8 | m[o + 4 * i + 3]) >>> 0;
      for (i = 16; i < 64; i++) {
        var s0 = ror(w[i - 15], 7) ^ ror(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = ror(w[i - 2], 17) ^ ror(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var t1 = (h + (ror(e, 6) ^ ror(e, 11) ^ ror(e, 25)) + ((e & f) ^ (~e & g)) + K256[i] + w[i]) >>> 0;
        var t2 = ((ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    var out = []; H.forEach(function (x) { out.push(x >>> 24, x >>> 16 & 255, x >>> 8 & 255, x & 255); });
    return out;
  }
  function ror(x, n) { return (x >>> n) | (x << (32 - n)); }
  function hmac(key, msg) {
    if (key.length > 64) key = sha256(key);
    var k = key.slice(); while (k.length < 64) k.push(0);
    var ip = k.map(function (b) { return b ^ 0x36; }), op = k.map(function (b) { return b ^ 0x5c; });
    return sha256(op.concat(sha256(ip.concat(msg))));
  }
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function b64url(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i += 3) {
      var n = bytes[i] << 16 | (bytes[i + 1] || 0) << 8 | (bytes[i + 2] || 0);
      s += B64[n >> 18 & 63] + B64[n >> 12 & 63] + (i + 1 < bytes.length ? B64[n >> 6 & 63] : '') + (i + 2 < bytes.length ? B64[n & 63] : '');
    }
    return s;
  }
  function unb64url(s) {
    var out = [], buf = 0, bits = 0;
    for (var i = 0; i < s.length; i++) {
      var v = B64.indexOf(s[i]); if (v < 0) throw new Error('base64');
      buf = buf << 6 | v; bits += 6;
      if (bits >= 8) { bits -= 8; out.push(buf >> bits & 255); }
    }
    return out;
  }
  function hex(bytes) { return bytes.map(function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join(''); }

  /* QR de certification : SIMULATION.
   * L'hôte (organisateur, lieu, coach) affiche un QR qui encode une URL portant un jeton signé :
   *   payload = { v: 1, h: hôte, q: quête, n: nœud, d: 'AAAA-MM-JJ', i: nonce }
   *   jeton   = base64url(JSON(payload)) + '.' + base64url(HMAC-SHA256(clé de l'hôte, partie 1))[16 octets]
   * La vérification se fait hors ligne. La clé de démonstration d'un hôte est dérivée publiquement de son
   * identifiant (SHA-256('monde-demo-v1|' + hôte)) : n'importe qui pouvant lire ce code peut donc forger
   * un jeton. En production : clés secrètes côté serveur et vérification en ligne, ou signatures
   * asymétriques (Ed25519) avec clés publiques des hôtes publiées, pour garder la vérification hors ligne. */
  var QR = { BASE: 'https://monde-des-possibles.example/certifier#t=', MAX_AGE_DAYS: 30, SIG_BYTES: 16, DEMO_SALT: 'monde-demo-v1|' };
  function hostIdFor(quest) { return U.slug((quest && (quest.org || quest.where || quest.id)) || 'hote'); }
  function demoKey(hostId) { return sha256(utf8(QR.DEMO_SALT + hostId)); }
  function issueQR(world, spec) {
    var f = C.findQuest(world, spec.quest);
    if (!f) return { ok: false, reason: 'Quête inconnue' };
    var h = hostIdFor(f.quest), at = spec.date ? Date.parse(spec.date) : C.now();
    var payload = { v: 1, h: h, q: f.quest.id, n: f.node.id, d: new Date(at).toISOString().slice(0, 10), i: spec.nonce || hex(sha256(utf8(h + '|' + at + '|' + f.quest.id))).slice(0, 12) };
    var body = b64url(utf8(JSON.stringify(payload)));
    var sig = b64url(hmac(spec.key || demoKey(h), utf8(body)).slice(0, QR.SIG_BYTES));
    var token = body + '.' + sig;
    return { ok: true, token: token, url: QR.BASE + token, payload: payload, host: h };
  }
  function tokenFrom(input) {
    var s = String(input || '').trim(), m = /[#?&]t=([A-Za-z0-9_\-.]+)/.exec(s);
    return m ? m[1] : s;
  }
  function verifyQR(world, input, opts) {
    opts = opts || {};
    var token = tokenFrom(input), parts = token.split('.');
    if (parts.length !== 2) return { ok: false, reason: 'QR illisible' };
    var payload;
    try { payload = JSON.parse(fromUtf8(unb64url(parts[0]))); } catch (e) { return { ok: false, reason: 'QR illisible' }; }
    var f = C.findQuest(world, payload.q);
    if (!f) return { ok: false, reason: 'Quête inconnue', payload: payload };
    if (f.node.id !== payload.n) return { ok: false, reason: 'Le QR ne correspond pas à ce territoire', payload: payload };
    if (hostIdFor(f.quest) !== payload.h) return { ok: false, reason: 'Le QR ne vient pas de l\'hôte de cette quête', payload: payload };
    var expect = b64url(hmac(opts.key || demoKey(payload.h), utf8(parts[0])).slice(0, QR.SIG_BYTES));
    var diff = expect.length ^ parts[1].length;
    for (var i = 0; i < Math.min(expect.length, parts[1].length); i++) diff |= expect.charCodeAt(i) ^ parts[1].charCodeAt(i);
    if (diff) return { ok: false, reason: 'Signature invalide : QR falsifié', payload: payload };
    var now = opts.now || C.now(), d = Date.parse(payload.d + 'T12:00:00Z');
    if (!Number.isFinite(d)) return { ok: false, reason: 'Date invalide', payload: payload };
    if (d > now + 86400000) return { ok: false, reason: 'QR daté dans le futur', payload: payload };
    if ((now - d) / 86400000 > (opts.maxAgeDays || QR.MAX_AGE_DAYS)) return { ok: false, reason: 'QR expiré', payload: payload };
    if (opts.used && opts.used[payload.i]) return { ok: false, reason: 'QR déjà utilisé', payload: payload };
    return { ok: true, payload: payload, quest: f.quest, node: f.node, host: payload.h };
  }
  // Certifie l'expérience correspondante (ou la crée, certifiée) à partir d'un QR valide
  function certifyQR(world, state, input, opts) {
    state.usedTokens = state.usedTokens || {};
    var v = verifyQR(world, input, Object.assign({ used: state.usedTokens }, opts || {}));
    if (!v.ok) return v;
    var p = v.payload;
    var k = C.keysOf(state, { node: p.n, type: 'vivre' }).filter(function (x) { return x.quest === p.q || (!x.quest && x.trust !== 'certifie'); })
      .sort(function (a, b) { return U.trustRank(a.trust) - U.trustRank(b.trust); })[0];
    var created = false;
    if (!k) { var r = vivre(world, state, { node: p.n, quest: p.q, date: p.d, source: 'qr' }); k = r.key; created = true; }
    if (!k.quest) k.quest = p.q;
    upgradeTrust(k, 'certifie');
    k.certifiedBy = { kind: 'qr', id: p.h, at: C.now() };
    state.usedTokens[p.i] = C.now();
    return { ok: true, key: k, created: created, payload: p, host: v.host };
  }

  /* Attestation par un pair : seul un joueur de niveau strictement supérieur dans le domaine peut certifier.
   * attester = { id, name, levels: { domaine: n }, fictional? } */
  var PEER = { MIN_GAP: 1, TRANSMIT_GAP: 1 };
  function canAttest(attesterLevel, subjectLevel) { return Number(attesterLevel) - Number(subjectLevel) >= PEER.MIN_GAP; }
  function attest(world, state, keyId, attester) {
    var k = findKey(state, keyId);
    if (!k || k.type !== 'vivre') return { ok: false, reason: 'Expérience introuvable' };
    if (!attester || !attester.id) return { ok: false, reason: 'Attestation sans auteur' };
    if (attester.id === state.id) return { ok: false, reason: 'On ne peut pas s\'attester soi-même' };
    var mine = M.levels.level(world, state, k.domain).level, theirs = Number((attester.levels || {})[k.domain]) || 0;
    if (!canAttest(theirs, mine)) return { ok: false, reason: 'Il faut un joueur de niveau supérieur dans ce domaine (' + theirs + ' contre ' + mine + ')', attesterLevel: theirs, subjectLevel: mine };
    upgradeTrust(k, 'certifie');
    k.certifiedBy = { kind: 'pair', id: attester.id, name: attester.name || '', level: theirs, fictional: !!attester.fictional, at: C.now() };
    // l'attestant gagne une clé Transmettre s'il est exactement un niveau au-dessus (règle n → n-1)
    return { ok: true, key: k, attesterLevel: theirs, subjectLevel: mine, attesterEarnsTransmit: theirs - mine === PEER.TRANSMIT_GAP };
  }

  /* ═════ 5. Transmettre ═════
   * Aider une personne du niveau juste en dessous (n → n-1) sur un territoire que l'on connaît.
   * spec = { node, helped: { id, name, level }, how: 'attester'|'animer'|'fiche', confirmed: bool }
   * La clé reste « déclarée » (et ne compte pas) tant que la personne aidée ne l'a pas certifiée. */
  function canTransmit(helperLevel, helpedLevel) { return Number(helperLevel) - Number(helpedLevel) === PEER.TRANSMIT_GAP; }
  function transmettre(world, state, spec) {
    spec = spec || {};
    var n = world.nodes[spec.node];
    if (!n) return { ok: false, reason: 'Nœud inconnu' };
    if (!spec.helped || !spec.helped.id) return { ok: false, reason: 'Personne aidée inconnue' };
    if (!M.knowledge.knownSet(state)[n.id]) return { ok: false, reason: 'On ne transmet que ce que l\'on connaît' };
    var mine = M.levels.level(world, state, n.domain).level, theirs = Number(spec.helped.level != null ? spec.helped.level : (spec.helped.levels || {})[n.domain]) || 0;
    if (!canTransmit(mine, theirs)) return { ok: false, reason: 'Règle n → n-1 : tu es niveau ' + mine + ', la personne aidée doit être niveau ' + (mine - 1) + ' (elle est ' + theirs + ')' };
    var dup = C.keysOf(state, { node: n.id, type: 'transmettre' }).filter(function (k) { return k.helped && k.helped.id === spec.helped.id; })[0];
    if (dup) { if (spec.confirmed) upgradeTrust(dup, 'certifie'); return { ok: true, key: dup, created: false }; }
    var k = { id: C.nextId(state, 'k'), type: 'transmettre', node: n.id, domain: n.domain, at: C.now(), source: 'pair',
      trust: spec.confirmed ? 'certifie' : 'declare', helped: { id: spec.helped.id, name: spec.helped.name || '', level: theirs }, how: spec.how || 'attester' };
    if (spec.confirmed) k.certifiedBy = { kind: 'aide', id: spec.helped.id, at: C.now() };
    state.keys.push(k);
    return { ok: true, key: k, created: true, pending: !spec.confirmed };
  }
  function confirmTransmit(world, state, keyId, byId) {
    var k = findKey(state, keyId);
    if (!k || k.type !== 'transmettre') return { ok: false, reason: 'Clé introuvable' };
    if (byId && k.helped && byId !== k.helped.id) return { ok: false, reason: 'Seule la personne aidée peut certifier' };
    upgradeTrust(k, 'certifie'); k.certifiedBy = { kind: 'aide', id: k.helped.id, at: C.now() };
    return { ok: true, key: k };
  }

  M.keys = {
    QUIZ_PASS: QUIZ_PASS, GAMES: GAMES, GPX: GPX, AUDIO: AUDIO, QR: QR, PEER: PEER, SOUNDS: SOUNDS, PROOF_TYPES: PROOF_TYPES,
    grant: grant, findKey: findKey, upgradeTrust: upgradeTrust,
    gradeQuiz: gradeQuiz, gameParams: gameParams, checkGame: checkGame, savoir: savoir,
    validatePattern: validatePattern, patternString: patternString, parsePatternString: parsePatternString, patternDiff: patternDiff, checkPattern: checkPattern,
    checkPlan: checkPlan, parseGPX: parseGPX, analyzeGPX: analyzeGPX, checkGPX: checkGPX, gpxCriteria: gpxCriteria, haversine: haversine, elevationGain: elevationGain,
    analyzePCM: analyzePCM, analyzeAudio: analyzeAudio, checkAudio: checkAudio, faire: faire,
    vivre: vivre, addProof: addProof, validProof: validProof, setRestitution: setRestitution,
    sha256: sha256, hmac: hmac, utf8: utf8, b64url: b64url, unb64url: unb64url, hex: hex,
    hostIdFor: hostIdFor, demoKey: demoKey, issueQR: issueQR, verifyQR: verifyQR, certifyQR: certifyQR,
    canAttest: canAttest, attest: attest, canTransmit: canTransmit, transmettre: transmettre, confirmTransmit: confirmTransmit
  };
})(typeof window !== 'undefined' ? window : globalThis);
