/* Son procédural (WebAudio) : boucle house de la scène centrale, spatialisée et étouffée selon la distance,
   oiseaux le jour, grillons la nuit, petits sons d'interface. Rien à télécharger. */
(function () {
  'use strict';
  const A = window.AUDIO = { on: false, ctx: null };
  let master, musicBus, lp, ambBus, nextT = 0, step = 0, bpm = 124, src = null;
  A.unlock = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    A.ctx = new C();
    master = A.ctx.createGain(); master.gain.value = 0.8; master.connect(A.ctx.destination);
    lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 800; lp.connect(master);
    musicBus = A.ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(lp);
    ambBus = A.ctx.createGain(); ambBus.gain.value = 0.25; ambBus.connect(master);
    A.on = SAVE.data.settings.sound;
    nextT = A.ctx.currentTime + 0.1;
  };
  A.setOn = v => { A.on = v; SAVE.data.settings.sound = v; SAVE.save(); if (master) master.gain.value = v ? 0.8 : 0; };
  function noiseBuf() {
    if (A._nb) return A._nb;
    const b = A.ctx.createBuffer(1, A.ctx.sampleRate * 0.5, A.ctx.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (A._nb = b);
  }
  function kick(t, out) { const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.4); }
  function hat(t, out, open) { const s = A.ctx.createBufferSource(); s.buffer = noiseBuf(); const f = A.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; const g = A.ctx.createGain(); g.gain.setValueAtTime(open ? 0.18 : 0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + (open ? 0.18 : 0.05)); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + 0.2); }
  function clap(t, out) { const s = A.ctx.createBufferSource(); s.buffer = noiseBuf(); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; const g = A.ctx.createGain(); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + 0.2); }
  function bass(t, out, n) { const o = A.ctx.createOscillator(), g = A.ctx.createGain(), f = A.ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 55 * Math.pow(2, n / 12); f.type = 'lowpass'; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(140, t + 0.18); g.gain.setValueAtTime(0.28, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 0.25); }
  function chord(t, out, root) { for (const iv of [0, 3, 7, 10]) { const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = 'triangle'; o.frequency.value = 220 * Math.pow(2, (root + iv) / 12); g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.32); } }
  const BASS = [0, 0, 12, 0, 0, 10, 0, 7, 0, 0, 12, 0, 3, 0, 10, 7];
  const CHORDS = [0, 0, 5, 3];
  function schedule() {
    const spb = 60 / bpm / 4;
    while (nextT < A.ctx.currentTime + 0.15) {
      const s = step % 16, bar = Math.floor(step / 16) % 4;
      if (s % 4 === 0) kick(nextT, musicBus);
      if (s % 4 === 2) hat(nextT, musicBus, s === 14);
      if (s % 2 === 1) hat(nextT, musicBus, false);
      if (s === 4 || s === 12) clap(nextT, musicBus);
      if (BASS[s] !== undefined && s % 2 === 0 || s === 7) bass(nextT, musicBus, BASS[s] + CHORDS[bar]);
      if (s === 6 || s === 14) chord(nextT, musicBus, CHORDS[bar]);
      nextT += spb; step++;
    }
  }
  A.beatPhase = () => A.ctx ? ((A.ctx.currentTime - (nextT - (step % 16) * 60 / bpm / 4)) / (60 / bpm)) % 1 : 0;
  A.update = function (G) {
    if (!A.ctx || !A.on) return;
    schedule();
    // volume et brillance selon la distance à la source de musique de la région
    const m = G.R.music; let vol = 0, cut = 300;
    if (m) { const d = Math.hypot(G.player.x - m.x, G.player.y - m.y); vol = Math.max(0, 1 - d / (m.r || 700)) ** 1.4 * 0.75; cut = 260 + Math.max(0, 1 - d / (m.r || 700)) ** 2 * 9000; }
    if (G.paused) vol *= 0.25;
    musicBus.gain.setTargetAtTime(vol, A.ctx.currentTime, 0.2);
    lp.frequency.setTargetAtTime(cut, A.ctx.currentTime, 0.2);
    // oiseaux et grillons
    if (Math.random() < 0.012) { const n = G.night(); if (n < 0.5) chirp(); else if (Math.random() < 0.5) cricket(); }
  };
  function chirp() { const t = A.ctx.currentTime; const o = A.ctx.createOscillator(), g = A.ctx.createGain(); const f0 = 2400 + Math.random() * 1800; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 1.4, t + 0.06); o.frequency.exponentialRampToValueAtTime(f0 * 0.9, t + 0.12); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.06, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); o.connect(g); g.connect(ambBus); o.start(t); o.stop(t + 0.15); }
  function cricket() { const t = A.ctx.currentTime; for (let i = 0; i < 3; i++) { const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.frequency.value = 4400; g.gain.setValueAtTime(0.0001, t + i * 0.07); g.gain.linearRampToValueAtTime(0.03, t + i * 0.07 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 0.05); o.connect(g); g.connect(ambBus); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.06); } }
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
  A.duck = v => { if (musicBus && A.ctx) musicBus.gain.setTargetAtTime(v, A.ctx.currentTime, 0.1); };
})();
