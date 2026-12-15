/* Son procédural (WebAudio), rien à télécharger.
   Moteur : plusieurs sources positionnées par région (R.sounds = [{ x, y, r, style, lvl }], px monde),
   mixées selon la distance, étouffées par un passe-bas quand on s'éloigne, panoramique gauche-droite ;
   seules les plus proches jouent réellement (2 sur mobile, 3 sinon), les autres ne coûtent rien.
   Une source peut être une nappe de fond (bed: true) : vent de la planète Trail, plus fort en altitude.
   Extraits : AUDIO.preview(style) joue un style 8 à 12 s en baissant le monde, puis le rend.
   Instruments (AUDIO.I) : grosse caisse, charleston, clap, caisse claire, notes soustractives, cloche FM,
   écho à réinjection, boucles de bruit. Les styles et les sources de chaque région sont dans sounds.js.
   Aussi : oiseaux le jour, grillons la nuit, petits sons d'interface et de mini-jeux (API inchangée). */
(function () {
  'use strict';
  const A = window.AUDIO = { on: false, ctx: null, STYLES: {}, I: {} };
  const STY = A.STYLES, I = A.I;
  let master, comp, mix, world, worldSend, pvBus, revIn, ambBus, timer = 0;
  let live = 0;                       // sources audio vivantes (oscillateurs, tampons) : contrôle des fuites
  let duckV = 1;                      // mini-jeux : AUDIO.duck(0) coupe la musique, AUDIO.duck(0.5) la rend
  const coarse = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  A.maxVoices = coarse ? 2 : 3;

  /* ---------- réveil du contexte ---------- */
  A.unlock = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended' && !document.hidden) A.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = A.ctx = new C();
    A.on = SAVE.data.settings.sound !== false;
    master = gn(c, A.on ? 0.8 : 0);
    // limiteur doux : plusieurs sources et un extrait peuvent s'additionner sans saturer
    comp = c.createDynamicsCompressor();
    comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 3.5; comp.attack.value = 0.004; comp.release.value = 0.25;
    master.connect(comp); comp.connect(c.destination);
    mix = gn(c, 1); mix.connect(master);                         // musique et ambiances (coupé par les mini-jeux)
    world = gn(c, 1); world.connect(mix);                         // sources de la région (pause, extrait)
    pvBus = gn(c, 1); pvBus.connect(mix);                         // extrait en cours de lecture
    const rev = c.createConvolver(); rev.buffer = impulse(c, coarse ? 1.6 : 2.2);
    revIn = gn(c, 1); revIn.connect(rev); const ret = gn(c, 0.5); rev.connect(ret); ret.connect(mix);
    worldSend = gn(c, 1); worldSend.connect(revIn);
    ambBus = gn(c, 0.25); ambBus.connect(master);
    timer = setInterval(tick, 40);
    document.addEventListener('visibilitychange', () => {
      if (!A.ctx) return;
      if (document.hidden) A.ctx.suspend && A.ctx.suspend(); else if (A.ctx.state === 'suspended') A.ctx.resume();
    });
  };
  A.setOn = v => {
    A.on = v; SAVE.data.settings.sound = v; SAVE.save();
    if (master) master.gain.setTargetAtTime(v ? 0.8 : 0, A.ctx.currentTime, 0.05);
    if (!v) stopAll(0.2);
  };

  /* ---------- petits outils ---------- */
  function gn(c, v) { const g = c.createGain(); g.gain.value = v; return g; }
  function bq(c, type, f, q) { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; return b; }
  function osc(c, type, f) { const o = c.createOscillator(); o.type = type; o.frequency.value = f; return o; }
  const mf = A.mf = n => 440 * Math.pow(2, (n - 69) / 12);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  /* tampons de bruit par contexte : blanc (2 s) et brun (4 s, plus sourd : vent, eau, foule) */
  const NB = new WeakMap();
  function bufs(c) {
    let b = NB.get(c); if (b) return b;
    const n = c.sampleRate * 2, w = c.createBuffer(1, n, c.sampleRate), d = w.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const m = c.sampleRate * 4, br = c.createBuffer(1, m, c.sampleRate), e = br.getChannelData(0); let x = 0, mx = 0;
    for (let i = 0; i < m; i++) { x = (x + 0.02 * (Math.random() * 2 - 1)) * 0.998; e[i] = x; mx = Math.max(mx, Math.abs(x)); }
    // raccord de boucle sans clic : fondu sur les 50 dernières ms vers le début
    const f = Math.floor(c.sampleRate * 0.05); for (let i = 0; i < f; i++) { const k = i / f; e[m - f + i] = e[m - f + i] * (1 - k) + e[i] * k; }
    for (let i = 0; i < m; i++) e[i] /= mx;
    NB.set(c, b = { white: w, brown: br }); return b;
  }
  function noiseBuf() { return bufs(A.ctx).white; }
  /* réverbération : bruit qui décroît et s'assombrit */
  function impulse(c, sec) {
    const n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate), pre = c.sampleRate * 0.012;
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let lp = 0;
      for (let i = 0; i < n; i++) { const x = i / n; lp += ((Math.random() * 2 - 1) - lp) * (0.9 - 0.75 * x); d[i] = lp * Math.pow(1 - x, 2.4) * Math.min(1, i / pre); }
    }
    return b;
  }
  /* démarre des sources et nettoie la chaîne quand la dernière s'arrête */
  function run(srcs, t, end, chain) {
    const G = { k: srcs.length };
    for (const s of srcs) {
      s.start(t); s.stop(end); live++;
      s.onended = () => { live--; s.onended = null; s.disconnect(); if (--G.k === 0) for (const n of chain) n.disconnect(); };
    }
  }
  /* enveloppes sans clic : montée linéaire, puis décroissance exponentielle jusqu'au silence (perc)
     ou palier et extinction linéaire jusqu'à zéro (ahr) */
  function perc(p, t, peak, a, d) { p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + a); p.exponentialRampToValueAtTime(Math.max(1e-6, peak * 1e-3), t + a + d); }
  function ahr(p, t, peak, a, h, r) { p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + a); p.setValueAtTime(peak, t + a + h); p.linearRampToValueAtTime(0, t + a + h + r); }
  function curve(drive) { const n = 1024, c = new Float32Array(n), k = Math.tanh(drive); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(x * drive) / k; } return c; }
  Object.assign(I, { gn, bq, osc, mf, run, perc, ahr, curve, rng, bufs, clamp });

  /* ---------- instruments (v = voix : v.c contexte, v.inp entrée) ---------- */
  /* nœud permanent d'une voix (oscillateur ou boucle) : démarré tout de suite, arrêté avec la voix */
  I.keep = (v, src, t) => { src.start(t != null ? t : v.c.currentTime); live++; v.keep.push(src); return src; };
  I.node = (v, ...ns) => { v.nodes.push(...ns); return ns[0]; };
  I.loop = (v, kind = 'white', rate = 1) => { const s = v.c.createBufferSource(); s.buffer = bufs(v.c)[kind]; s.loop = true; s.playbackRate.value = rate; s.start(v.c.currentTime, Math.random() * s.buffer.duration); live++; v.keep.push(s); return s; };
  I.kick = (v, t, o = {}) => {
    const c = v.c, vol = o.vol == null ? 0.9 : o.vol, d = o.d || 0.32, f0 = o.f0 || 150, f1 = o.f1 || 48;
    const s = osc(c, 'sine', f0), g = gn(c, 0);
    s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + (o.pd || 0.08));
    perc(g.gain, t, vol, 0.0015, d); s.connect(g); g.connect(o.dest || v.inp);
    run([s], t, t + d + 0.05, [g]);
    if (o.click) I.noise(v, t, { type: 'highpass', f: 2500, vol: o.click, a: 0.0005, d: 0.012, dest: o.dest });
  };
  I.noise = (v, t, o = {}) => {
    const c = v.c, s = c.createBufferSource(); s.buffer = bufs(c)[o.buf || 'white']; s.playbackRate.value = o.rate || 1;
    const f = bq(c, o.type || 'bandpass', o.f || 1000, o.q == null ? 0.7 : o.q), g = gn(c, 0);
    const a = o.a == null ? 0.001 : o.a, d = o.d || 0.05;
    perc(g.gain, t, o.vol == null ? 0.1 : o.vol, a, d);
    s.connect(f); f.connect(g); g.connect(o.dest || v.inp);
    const off = Math.random() * 1.5; s.start(t, off); s.stop(t + a + d + 0.03); live++;
    s.onended = () => { live--; s.onended = null; s.disconnect(); f.disconnect(); g.disconnect(); };
  };
  I.hat = (v, t, vol, open, o = {}) => I.noise(v, t, { type: 'highpass', f: o.f || 7600, q: 0.6, vol, a: 0.001, d: open ? (o.d || 0.2) : (o.d || 0.035), dest: o.dest });
  I.clap = (v, t, vol, o = {}) => {
    const c = v.c, s = c.createBufferSource(); s.buffer = bufs(c).white;
    const f = bq(c, 'bandpass', o.f || 1150, 1.3), g = gn(c, 0), p = g.gain, d = o.d || 0.18;
    p.setValueAtTime(0, t);
    for (let k = 0; k < 3; k++) { const tt = t + k * 0.011; p.linearRampToValueAtTime(vol, tt + 0.001); p.exponentialRampToValueAtTime(vol * 0.12, tt + 0.0105); }
    p.linearRampToValueAtTime(vol * 0.85, t + 0.035); p.exponentialRampToValueAtTime(vol * 1e-3, t + 0.035 + d);
    s.connect(f); f.connect(g); g.connect(o.dest || v.inp);
    s.start(t, Math.random()); s.stop(t + d + 0.06); live++;
    s.onended = () => { live--; s.onended = null; s.disconnect(); f.disconnect(); g.disconnect(); };
  };
  I.snare = (v, t, vol, o = {}) => {
    const c = v.c, tone = o.tone || 190, s = osc(c, 'triangle', tone), g = gn(c, 0);
    s.frequency.setValueAtTime(tone, t); s.frequency.exponentialRampToValueAtTime(tone * 0.78, t + 0.06);
    perc(g.gain, t, vol * 0.55, 0.001, 0.09); s.connect(g); g.connect(o.dest || v.inp);
    run([s], t, t + 0.12, [g]);
    I.noise(v, t, { type: 'bandpass', f: o.nf || 2600, q: 0.5, vol, a: 0.001, d: o.d || 0.16, dest: o.dest });
  };
  I.rim = (v, t, vol, o = {}) => {
    const c = v.c, f = bq(c, 'bandpass', 1700, 2.5), g = gn(c, 0), a = osc(c, 'triangle', 1720), b = osc(c, 'square', 520);
    perc(g.gain, t, vol, 0.0008, 0.035); a.connect(f); b.connect(f); f.connect(g); g.connect(o.dest || v.inp);
    run([a, b], t, t + 0.06, [f, g]);
  };
  /* note soustractive : une ou plusieurs fréquences, oscillateurs désaccordés (det, en cents), filtre à enveloppe,
     enveloppe percussive (d) ou tenue (hold + r) */
  I.tone = (v, t, freqs, o = {}) => {
    const c = v.c, g = gn(c, 0), chain = [g]; let into = g;
    if (o.lp) {
      const f = bq(c, o.ftype || 'lowpass', o.lp, o.q == null ? 0.7 : o.q);
      if (o.env) { f.frequency.setValueAtTime(o.env, t); f.frequency.setTargetAtTime(o.lp, t + 0.002, o.ed || 0.08); }
      f.connect(g); chain.push(f); into = f;
    }
    const srcs = [];
    for (const fr of [].concat(freqs)) for (const dt of (o.det || [0])) { const s = osc(c, o.type || 'sawtooth', fr); s.detune.value = dt; if (o.slide) { s.frequency.setValueAtTime(fr * o.slide, t); s.frequency.exponentialRampToValueAtTime(fr, t + (o.st || 0.05)); } s.connect(into); srcs.push(s); }
    g.connect(o.dest || v.inp);
    const vol = o.vol == null ? 0.1 : o.vol, a = o.a == null ? 0.003 : o.a; let end;
    if (o.hold != null) { ahr(g.gain, t, vol, a, o.hold, o.r == null ? 0.1 : o.r); end = t + a + o.hold + (o.r == null ? 0.1 : o.r) + 0.02; }
    else { const d = o.d || 0.2; perc(g.gain, t, vol, a, d); end = t + a + d + 0.02; }
    run(srcs, t, end, chain);
  };
  /* cloche FM : porteuse sinus modulée par un sinus au rapport donné, indice qui retombe vite */
  I.bell = (v, t, f, o = {}) => {
    const c = v.c, car = osc(c, 'sine', f), mod = osc(c, 'sine', f * (o.ratio || 3.5)), mg = gn(c, 0), g = gn(c, 0), d = o.d || 1.2;
    perc(mg.gain, t, f * (o.idx == null ? 2 : o.idx), 0.001, d * 0.5);
    perc(g.gain, t, o.vol == null ? 0.05 : o.vol, o.a || 0.002, d);
    mod.connect(mg); mg.connect(car.frequency); car.connect(g); g.connect(o.dest || v.inp);
    run([car, mod], t, t + d + 0.05, [mg, g]);
  };
  /* sifflement glissé (oiseaux, bulles) */
  I.chirp = (v, t, f0, f1, dur, vol, o = {}) => {
    const c = v.c, s = osc(c, o.type || 'sine', f0), g = gn(c, 0);
    s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.3)); g.gain.exponentialRampToValueAtTime(vol * 1e-3, t + dur);
    s.connect(g); g.connect(o.dest || v.inp); run([s], t, t + dur + 0.02, [g]);
  };
  /* écho à réinjection (filtré dans la boucle) : les notes envoyées dans fx.in sont rendues sèches + échos */
  I.delay = (v, o = {}) => {
    const c = v.c, inp = gn(c, 1), d = c.createDelay(2), lpf = bq(c, 'lowpass', o.lp || 2500, 0.5), hpf = bq(c, 'highpass', o.hp || 250, 0.5), fb = gn(c, o.fb == null ? 0.45 : o.fb), wet = gn(c, o.wet == null ? 0.6 : o.wet);
    d.delayTime.value = o.time || 0.3;
    if (o.dry !== false) inp.connect(v.inp);
    inp.connect(d); d.connect(lpf); lpf.connect(hpf); hpf.connect(fb); fb.connect(d); hpf.connect(wet); wet.connect(v.inp);
    v.nodes.push(inp, d, lpf, hpf, fb, wet);
    return { in: inp, d, fb, lpf, hpf, wet };
  };

  /* ---------- voix : un style qui joue dans une chaîne entrée → passe-bas → volume → panoramique ---------- */
  function Voice(c, name, dest, send, o = {}) {
    const S = STY[name]; if (!S) return null;
    const v = { c, S, name, o, rng: rng(o.seed != null ? o.seed : hash(name)), keep: [], nodes: [], subs: [], dead: false };
    v.inp = gn(c, S.gain == null ? 1 : S.gain);
    v.lp = bq(c, 'lowpass', 20000, 0.5);
    v.out = gn(c, o.sub ? (o.mix == null ? 1 : o.mix) : 0);
    if (o.hp) { v.hpf = bq(c, 'highpass', o.hp, 0.7); v.inp.connect(v.hpf); v.hpf.connect(v.lp); } else v.inp.connect(v.lp);
    if (o.lpf) v.lp.frequency.value = o.lpf;
    v.lp.connect(v.out);
    if (!o.sub && c.createStereoPanner) { v.pan = c.createStereoPanner(); v.out.connect(v.pan); v.pan.connect(dest); } else v.out.connect(dest);
    if (send && S.rev) { v.send = gn(c, S.rev); v.out.connect(v.send); v.send.connect(send); }
    v.bpm = o.bpm || S.bpm || 120; v.div = S.div || 4; v.spb = 60 / v.bpm / v.div;
    v.epoch = o.epoch != null ? o.epoch : 0;
    v.k = Math.max(0, Math.ceil((c.currentTime + 0.03 - v.epoch) / v.spb));
    if (S.parts) S.parts.forEach(([pn, pl, po], i) => { const sv = Voice(c, pn, v.inp, null, Object.assign({ sub: true, mix: pl, epoch: v.epoch, seed: (v.rng() * 1e9) | 0 }, po, { n: o.n })); if (sv) v.subs.push(sv); });
    if (S.init) S.init(v, c.currentTime + 0.01);
    return v;
  }
  const stepT = (v, k) => v.epoch + k * v.spb + (k % 2 ? (v.S.swing || 0) * v.spb : 0);
  function vtick(v, until) {
    if (v.dead) return;
    if (v.S.step) {
      let t = stepT(v, v.k);
      if (t < v.c.currentTime - 0.02) { v.k = Math.ceil((v.c.currentTime + 0.02 - v.epoch) / v.spb); t = stepT(v, v.k); }   // après une pause : on rattrape
      while (t < until) { v.S.step(v, v.k, t); v.k++; t = stepT(v, v.k); }
    }
    for (const s of v.subs) vtick(s, until);
  }
  function release(v, fade) {
    if (v.dying) return; v.dying = true;
    const t = v.c.currentTime; v.out.gain.cancelScheduledValues(t); v.out.gain.setTargetAtTime(0, t, fade / 4); v.endAt = t + fade + 0.15;
  }
  function kill(v) {
    if (v.dead) return; v.dead = true;
    for (const s of v.subs) kill(s);
    for (const s of v.keep) { try { s.stop(); } catch (e) { /* déjà arrêté */ } s.disconnect(); live--; }
    v.keep.length = 0;
    for (const n of v.nodes.concat([v.inp, v.hpf, v.lp, v.out, v.pan, v.send])) if (n) n.disconnect();
  }
  A.Voice = Voice; A.vtick = vtick;

  /* ---------- mixage de la région ---------- */
  let voices = [], curR = null, pv = null, lastMix = 0, G = null, busW = 1;
  const cutFor = (near, open) => Math.max(open ? 1800 : 0, 200 * Math.pow(95, Math.pow(near, 1.25)));
  function sourcesOf(R) {
    if (R.sounds) return R.sounds;
    return R.music ? [{ x: R.music.x, y: R.music.y, r: R.music.r || 700, style: 'house' }] : [];   // ancienne déclaration
  }
  function mixRegion(R, P, now) {
    const S = sourcesOf(R), c = A.ctx, cand = [];
    for (let i = 0; i < S.length; i++) {
      const s = S[i]; if (!STY[s.style]) continue;
      const lvl = s.lvl == null ? 1 : s.lvl;
      if (s.bed) { cand.push({ i, s, a: lvl * (s.alt ? 0.35 + 0.65 * clamp((P.h || 0) / s.alt, 0, 1) : 1), near: 1, pan: 0 }); continue; }
      const dx = s.x - P.x, dy = s.y - P.y, d = Math.hypot(dx, dy), r = s.r || 300;
      const near = clamp((1 - d / r) / 0.88, 0, 1);          // pleine présence dans le premier huitième du rayon
      cand.push({ i, s, a: Math.pow(near, 1.6) * lvl, near, pan: clamp(dx / 380, -1, 1) * 0.7 });
    }
    const playing = new Map(voices.filter(x => !x.v.dying && x.R === R).map(x => [x.i, x]));
    const beds = cand.filter(x => x.s.bed && x.a > 0.002);
    const pts = cand.filter(x => !x.s.bed && x.a > (playing.has(x.i) ? 0.002 : 0.004))
      .sort((p, q) => q.a * (playing.has(q.i) ? 1.3 : 1) - p.a * (playing.has(p.i) ? 1.3 : 1)).slice(0, A.maxVoices);
    const want = new Set();
    for (const x of beds.concat(pts)) {
      want.add(x.i);
      let e = playing.get(x.i);
      if (!e) { const v = Voice(c, x.s.style, world, worldSend, { seed: x.i * 7919 + (R.seed || 1), n: x.s.n }); if (!v) continue; e = { i: x.i, R, v }; voices.push(e); }
      // n'écrit l'automation que si quelque chose a bougé (le joueur immobile ne coûte rien)
      const v = e.v, key = Math.round(x.a * 400) + ':' + Math.round(x.near * 200) + ':' + Math.round(x.pan * 50);
      if (key !== e.key) {
        e.key = key;
        v.out.gain.setTargetAtTime(x.a * 0.9, now, 0.15);
        v.lp.frequency.setTargetAtTime(cutFor(x.near, v.S.open), now, 0.15);
        if (v.pan) v.pan.pan.setTargetAtTime(x.pan, now, 0.2);
        if (v.send) v.send.gain.setTargetAtTime((v.S.rev || 0) * (0.7 + 0.9 * (1 - x.near)), now, 0.3);
      }
      e.a = x.a;
    }
    for (const e of voices) if (!e.v.dying && e.R === R && !want.has(e.i)) release(e.v, 0.5);
  }
  function stopAll(fade) { for (const e of voices) release(e.v, fade); if (pv) { release(pv.v, fade); pv = null; } }
  function tick() {
    const c = A.ctx; if (!c || c.state !== 'running') return;
    const now = c.currentTime;
    G = window.GAME || null;
    const R = G && G.R;
    if (R !== curR) { curR = R; for (const e of voices) if (!e.pv) release(e.v, 0.6); if (R && A.onRegion) A.onRegion(R); }
    if (now - lastMix > 0.06) {
      lastMix = now;
      if (A.on && R && G.player) mixRegion(R, G.player, now); else for (const e of voices) if (!e.pv || !A.on) release(e.v, 0.3);
      // extrait : fin prévue, ou fiche refermée
      if (pv && (now > pv.end || (pv.alive && now - pv.t0 > 1.2 && !pv.alive()))) { release(pv.v, 1.4); pv = null; }
      // pause : le monde s'atténue ; extrait : le monde se baisse pour le laisser passer
      const w = (G && G.paused ? 0.3 : 1) * (pv ? 0.16 : 1);
      if (w !== busW) {
        busW = w;
        world.gain.setTargetAtTime(w, now, pv ? 0.12 : 0.35);
        worldSend.gain.setTargetAtTime(w, now, 0.3);
        ambBus.gain.setTargetAtTime(0.25 * w, now, 0.3);
      }
    }
    const until = now + 0.2;
    for (const e of voices) { if (e.v.dying && now > e.v.endAt) kill(e.v); else vtick(e.v, until); }
    voices = voices.filter(e => !e.v.dead);
  }

  /* ---------- extrait ---------- */
  A.preview = function (style, o = {}) {
    const c = A.ctx; if (!c || !A.on || !STY[style]) return false;
    const now = c.currentTime, dur = clamp(o.dur || 10, 4, 14);
    if (pv && pv.style === style) { pv.end = Math.max(pv.end, now + dur); pv.alive = o.alive || pv.alive; return true; }
    if (pv) release(pv.v, 0.5);
    const v = Voice(c, style, pvBus, revIn, { epoch: now + 0.15, seed: (Math.random() * 1e9) | 0 });
    v.out.gain.setValueAtTime(0, now); v.out.gain.setTargetAtTime(0.85 * (o.lvl || 1), now + 0.12, 0.1);
    if (v.send) v.send.gain.value = (v.S.rev || 0) * 0.9;
    pv = { v, style, end: now + dur, alive: o.alive, t0: now };
    voices.push({ i: -1, R: null, v, pv: true });
    if (c.state === 'running') tick();
    return true;
  };
  A.stopPreview = () => { if (pv) { release(pv.v, 1); pv = null; } };
  A.previewing = () => pv ? pv.style : null;
  A.stats = () => ({ live, voices: voices.filter(e => !e.v.dying).map(e => e.v.name), dying: voices.filter(e => e.v.dying).length, preview: pv && pv.style, state: A.ctx && A.ctx.state });

  /* phase du temps fort de la source la plus présente (animations calées sur la musique) */
  A.beatPhase = () => {
    if (!A.ctx) return 0;
    let best = null; for (const e of voices) if (!e.v.dying && e.v.S.bpm && (!best || (e.a || 1) > (best.a || 1))) best = e;
    const v = best && best.v, bpm = v ? v.bpm : 124, ep = v ? v.epoch : 0;
    return (((A.ctx.currentTime - ep) / (60 / bpm)) % 1 + 1) % 1;
  };
  A.update = function (g) {
    if (!A.ctx || !A.on) return;
    A.night = g.night ? g.night() : 0;
    tick();
    // oiseaux et grillons de fond
    if (Math.random() < 0.012) { const n = A.night; if (n < 0.5) chirp(); else if (Math.random() < 0.5) cricket(); }
  };
  A.night = 0;
  A.render = function (style, sec = 8, o = {}) {      // rendu hors ligne d'un style (atelier : niveaux, crêtes)
    const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!C) return Promise.resolve(null);
    const c = new C(2, Math.floor(44100 * sec), 44100);
    const v = Voice(c, style, c.destination, null, { epoch: 0, seed: o.seed || 1, n: o.n }); v.out.gain.value = 1;
    vtick(v, sec);
    return c.startRendering().then(buf => {
      // rms : énergie brute ; wrms : après un passe-haut à 150 Hz (plus proche de l'oreille et d'un haut-parleur de téléphone)
      const d = buf.getChannelData(0), a = Math.exp(-2 * Math.PI * 150 / 44100); let s = 0, w = 0, pk = 0, jump = 0, y = 0, x0 = 0;
      for (let i = 0; i < d.length; i++) { s += d[i] * d[i]; pk = Math.max(pk, Math.abs(d[i])); if (i) jump = Math.max(jump, Math.abs(d[i] - d[i - 1])); y = a * (y + d[i] - x0); x0 = d[i]; w += y * y; }
      return { style, rms: Math.sqrt(s / d.length), wrms: Math.sqrt(w / d.length), peak: pk, jump };
    });
  };

  /* ---------- sons de fond (oiseaux, grillons) ---------- */
  function chirp() { const t = A.ctx.currentTime; const o = A.ctx.createOscillator(), g = A.ctx.createGain(); const f0 = 2400 + Math.random() * 1800; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 1.4, t + 0.06); o.frequency.exponentialRampToValueAtTime(f0 * 0.9, t + 0.12); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.06, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); o.connect(g); g.connect(ambBus); o.start(t); o.stop(t + 0.15); }
  function cricket() { const t = A.ctx.currentTime; for (let i = 0; i < 3; i++) { const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.frequency.value = 4400; g.gain.setValueAtTime(0.0001, t + i * 0.07); g.gain.linearRampToValueAtTime(0.03, t + i * 0.07 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 0.05); o.connect(g); g.connect(ambBus); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.06); } }

  /* ---------- interface et mini-jeux (inchangé) ---------- */
  function kick(t, out) { const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.4); }
  function hat(t, out, open) { const s = A.ctx.createBufferSource(); s.buffer = noiseBuf(); const f = A.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; const g = A.ctx.createGain(); g.gain.setValueAtTime(open ? 0.18 : 0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + (open ? 0.18 : 0.05)); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + 0.2); }
  function clap(t, out) { const s = A.ctx.createBufferSource(); s.buffer = noiseBuf(); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; const g = A.ctx.createGain(); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + 0.2); }
  A.blip = function (kind = 'open') {
    if (!A.ctx || !A.on) return;
    const t = A.ctx.currentTime;
    const seq = { open: [660, 880], close: [520], discover: [523, 659, 784, 1046], good: [659, 988], bad: [330, 247], step: [] }[kind] || [600];
    seq.forEach((f, i) => { const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + i * 0.07); g.gain.linearRampToValueAtTime(0.05, t + i * 0.07 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 0.09); o.connect(g); g.connect(master); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.1); });
  };
  A.flap = () => { if (!A.ctx || !A.on) return; const t = A.ctx.currentTime; const s = A.ctx.createBufferSource(); s.buffer = noiseBuf(); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; const g = A.ctx.createGain(); g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 0.3); };
  /* pas : discrets, un sur deux, hauteur et timbre variés ; réglage « bruits de pas » */
  let lastStep = 0, stepN = 0;
  A.step = (m) => {
    if (!A.ctx || !A.on || SAVE.data.settings.steps === false) return; const t = A.ctx.currentTime; if (t - lastStep < 0.12) return; lastStep = t;
    if (++stepN % 2) return;
    const M = TER.M; const soft = m === M.GRASS || m === M.MEADOW || m === M.FOREST || m === M.SNOW || m === M.MUD;
    const r = () => 0.8 + Math.random() * 0.4;
    const s = A.ctx.createBufferSource(); s.buffer = noiseBuf(); s.playbackRate.value = r();
    const f = A.ctx.createBiquadFilter(); f.type = Math.random() < 0.5 ? 'bandpass' : 'lowpass';
    f.frequency.value = (m === M.WOOD ? 480 : m === M.SNOW ? 2200 : soft ? 900 : 2400) * r(); f.Q.value = 0.7 + Math.random();
    const g = A.ctx.createGain(); const d = 0.05 + Math.random() * 0.04;
    g.gain.setValueAtTime((soft ? 0.012 : 0.017) * r(), t); g.gain.exponentialRampToValueAtTime(0.0005, t + d);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.4); s.stop(t + d + 0.01);
  };
  /* sons de mini-jeux : métronome et deux platines */
  A.tick = (t, hi, out) => { if (!A.ctx) return; const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.frequency.value = hi ? 1760 : 1320; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.04); o.connect(g); g.connect(out || master); o.start(t); o.stop(t + 0.05); };
  A.kickAt = (t, gain = 0.8, pan = 0) => { if (!A.ctx) return; const p = A.ctx.createStereoPanner ? A.ctx.createStereoPanner() : null; const g = A.ctx.createGain(); g.gain.value = gain; if (p) { p.pan.value = pan; g.connect(p); p.connect(master); } else g.connect(master); kick(t, g); };
  A.hatAt = (t, pan = 0) => { if (!A.ctx) return; const p = A.ctx.createStereoPanner ? A.ctx.createStereoPanner() : null; const g = A.ctx.createGain(); g.gain.value = 0.8; if (p) { p.pan.value = pan; g.connect(p); p.connect(master); } else g.connect(master); hat(t, g, false); };
  A.clapAt = (t) => { if (!A.ctx) return; clap(t, master); };
  A.noteAt = (t, f, dur = 0.25, type = 'triangle', gain = 0.08) => { if (!A.ctx) return; const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02); };
  /* mini-jeux : duck(0) coupe la musique pendant le jeu, une valeur plus haute la rend */
  A.duck = v => { duckV = v < 0.3 ? v : 1; if (mix && A.ctx) mix.gain.setTargetAtTime(duckV, A.ctx.currentTime, 0.1); };
})();
