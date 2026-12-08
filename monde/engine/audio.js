/* Monde des possibles · moteur · audio.js
 * Petite synthèse réutilisable pour les mini-jeux audio (tap-tempo, waveform, filter-sweep, genre-match,
 * step-sequencer) et le son discret du monde.
 * - Rendu PCM pur (Float32Array) : déterministe, utilisable sous Node pour tester l'analyse audio.
 * - Lecteur Web Audio (navigateur) : mêmes sons, joués en direct.
 */
(function (root) {
  'use strict';
  var M = root.Monde = root.Monde || {};
  var U = M.util;

  var SR = 22050;
  // Préréglages de genres : tempo et motif de 16 pas (même format que le séquenceur)
  var GENRES = {
    'house': { name: 'House', bpm: 124, tracks: [{ sound: 'kick', steps: 'x...x...x...x...' }, { sound: 'hat', steps: '..x...x...x...x.' }, { sound: 'clap', steps: '....x.......x...' }], pad: false },
    'techno': { name: 'Techno', bpm: 132, tracks: [{ sound: 'kick', steps: 'x...x...x...x...' }, { sound: 'hat', steps: 'xxxxxxxxxxxxxxxx' }, { sound: 'rim', steps: '...x..x....x..x.' }], pad: false },
    'drum-and-bass': { name: 'Drum and bass', bpm: 174, tracks: [{ sound: 'kick', steps: 'x.........x.....' }, { sound: 'snare', steps: '....x.......x...' }, { sound: 'hat', steps: 'x.x.x.x.x.x.x.x.' }], pad: false },
    'ambient': { name: 'Ambient', bpm: 70, tracks: [], pad: true },
    'dubstep': { name: 'Dubstep', bpm: 140, tracks: [{ sound: 'kick', steps: 'x...............' }, { sound: 'snare', steps: '........x.......' }, { sound: 'hat', steps: 'x.x.x.x.x.x.x.x.' }], pad: false }
  };
  var GENRE_IDS = Object.keys(GENRES);

  /* ───── rendu PCM ───── */
  function osc(wave, ph) {
    var p = ph - Math.floor(ph);
    if (wave === 'square') return p < 0.5 ? 1 : -1;
    if (wave === 'sawtooth') return 2 * p - 1;
    if (wave === 'triangle') return 1 - 4 * Math.abs(p - 0.5);
    return Math.sin(2 * Math.PI * p);
  }
  // Ajoute un son de batterie à l'instant t (secondes) dans le tampon
  function addHit(buf, sr, t, sound, r, gain) {
    var start = Math.floor(t * sr), g = gain == null ? 1 : gain, i, n, k;
    if (sound === 'kick') {
      n = Math.floor(0.25 * sr); var ph = 0;
      for (i = 0; i < n && start + i < buf.length; i++) { k = i / sr; var f = 45 + 100 * Math.exp(-k * 30); ph += f / sr; buf[start + i] += g * 0.9 * Math.sin(2 * Math.PI * ph) * Math.exp(-k * 12); }
    } else if (sound === 'snare' || sound === 'clap') {
      n = Math.floor(0.18 * sr);
      for (i = 0; i < n && start + i < buf.length; i++) { k = i / sr; buf[start + i] += g * 0.5 * ((r() * 2 - 1) * Math.exp(-k * 25) + (sound === 'snare' ? 0.4 * Math.sin(2 * Math.PI * 190 * k) * Math.exp(-k * 30) : 0)); }
    } else if (sound === 'hat' || sound === 'openhat' || sound === 'rim') {
      n = Math.floor((sound === 'openhat' ? 0.25 : 0.04) * sr); var prev = 0;
      for (i = 0; i < n && start + i < buf.length; i++) { k = i / sr; var w = r() * 2 - 1, hp = w - prev; prev = w; buf[start + i] += g * 0.18 * hp * Math.exp(-k * (sound === 'openhat' ? 12 : 90)); }
    } else {
      // tom, bass, lead : note courte
      var fr = sound === 'bass' ? 55 : sound === 'tom' ? 110 : 440; n = Math.floor(0.2 * sr);
      for (i = 0; i < n && start + i < buf.length; i++) { k = i / sr; buf[start + i] += g * 0.3 * osc(sound === 'lead' ? 'sawtooth' : 'sine', fr * k) * Math.exp(-k * 10); }
    }
  }
  function normalize(buf, peak) {
    var m = 0; for (var i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i]));
    if (m > 0) { var s = (peak || 0.9) / m; for (i = 0; i < buf.length; i++) buf[i] *= s; }
    return buf;
  }
  // Clics de métronome (kick) à bpm, pendant seconds ; noise = bruit de fond (amplitude)
  function renderClicks(o) {
    o = o || {};
    var sr = o.sampleRate || SR, sec = o.seconds || 20, bpm = o.bpm || 120, buf = new Float32Array(Math.floor(sec * sr)), r = U.rng(o.seed || 1);
    for (var t = o.offset || 0; t < sec; t += 60 / bpm) addHit(buf, sr, t, o.sound || 'kick', r, 1);
    if (o.noise) for (var i = 0; i < buf.length; i++) buf[i] += o.noise * (r() * 2 - 1);
    return normalize(buf);
  }
  // Rend un motif du séquenceur (bars mesures, boucle)
  function renderPattern(pattern, o) {
    o = o || {};
    var v = M.keys.validatePattern(pattern); if (!v.ok) throw new Error(v.errors.join(', '));
    var p = v.pattern, sr = o.sampleRate || SR, stepS = 60 / p.bpm / (p.steps / 4), bars = o.bars || 4;
    var total = bars * p.steps * stepS + 0.3, buf = new Float32Array(Math.floor(total * sr)), r = U.rng(o.seed || 7);
    for (var b = 0; b < bars; b++) for (var s = 0; s < p.steps; s++) {
      var t = (b * p.steps + s) * stepS + (s % 2 ? p.swing * stepS * 0.5 : 0);
      p.tracks.forEach(function (tr) { if (tr.steps[s]) addHit(buf, sr, t, tr.sound, r, tr.sound === 'hat' ? 0.6 : 1); });
    }
    return normalize(buf);
  }
  // Note tenue : forme d'onde, fréquence, filtre passe-bas facultatif (cutoffHz, un pôle)
  function renderTone(o) {
    o = o || {};
    var sr = o.sampleRate || SR, n = Math.floor((o.seconds || 1) * sr), buf = new Float32Array(n), f = o.freq || 220, y = 0;
    var a = o.cutoffHz ? 1 - Math.exp(-2 * Math.PI * o.cutoffHz / sr) : 1;
    for (var i = 0; i < n; i++) { var x = osc(o.wave || 'sine', f * i / sr); y += a * (x - y); buf[i] = 0.5 * y * Math.min(1, i / (0.01 * sr), (n - i) / (0.01 * sr)); }
    return buf;
  }
  // Extrait de genre : motif du préréglage, nappe pour l'ambient
  function renderGenre(id, o) {
    o = o || {};
    var g = GENRES[id]; if (!g) throw new Error('Genre inconnu : ' + id);
    var sr = o.sampleRate || SR, sec = o.seconds || 8;
    if (g.pad) {
      var n = Math.floor(sec * sr), buf = new Float32Array(n), ch = [220, 277.18, 329.63, 415.3];
      for (var i = 0; i < n; i++) { var t = i / sr, s = 0; ch.forEach(function (f, j) { s += Math.sin(2 * Math.PI * f * t + j) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.1 * t + j)); }); buf[i] = 0.15 * s * Math.min(1, t / 2, (sec - t) / 2); }
      return buf;
    }
    var bars = Math.max(1, Math.round(sec / (4 * 60 / (o.bpm || g.bpm))));
    return renderPattern({ bpm: o.bpm || g.bpm, steps: 16, tracks: g.tracks }, { sampleRate: sr, bars: bars, seed: o.seed });
  }
  // Encode un tampon mono en WAV 16 bits (pour un téléchargement ou un <audio>)
  function toWav(buf, sr) {
    sr = sr || SR;
    var n = buf.length, out = new Uint8Array(44 + n * 2), dv = new DataView(out.buffer), i;
    function str(o, s) { for (var j = 0; j < s.length; j++) out[o + j] = s.charCodeAt(j); }
    str(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true);
    dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); str(36, 'data'); dv.setUint32(40, n * 2, true);
    for (i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.round(U.clamp(buf[i], -1, 1) * 32767), true);
    return out;
  }

  /* ───── lecteur Web Audio (navigateur uniquement) ───── */
  function createPlayer(ctx) {
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!ctx && !AC) return null;
    ctx = ctx || new AC();
    var master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination);
    var noise = (function () { var b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0), r = U.rng(3); for (var i = 0; i < d.length; i++) d[i] = r() * 2 - 1; return b; })();
    var live = [];
    function env(g, t, a, d, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak || 1, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
    function hit(sound, t, gain) {
      t = t == null ? ctx.currentTime : t; var g = ctx.createGain(); g.connect(master);
      if (sound === 'kick') {
        var o = ctx.createOscillator(); o.frequency.setValueAtTime(145, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
        o.connect(g); env(g, t, 0.002, 0.25, gain || 1); o.start(t); o.stop(t + 0.3);
      } else {
        var s = ctx.createBufferSource(); s.buffer = noise; var f = ctx.createBiquadFilter();
        f.type = /hat|rim/.test(sound) ? 'highpass' : 'bandpass'; f.frequency.value = /hat|rim/.test(sound) ? 7000 : 1500;
        s.connect(f); f.connect(g); env(g, t, 0.001, sound === 'openhat' ? 0.25 : /hat|rim/.test(sound) ? 0.04 : 0.18, (gain || 1) * 0.5); s.start(t); s.stop(t + 0.3);
      }
    }
    // Note tenue avec filtre réglable : renvoie { setCutoff(hz), setWave(w), stop() }
    function tone(o) {
      o = o || {};
      var osc1 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      osc1.type = o.wave || 'sine'; osc1.frequency.value = o.freq || 220;
      f.type = o.filter || 'lowpass'; f.frequency.value = o.cutoffHz || 20000; f.Q.value = o.q || 1;
      g.gain.value = o.gain || 0.3; osc1.connect(f); f.connect(g); g.connect(master); osc1.start();
      var h = { setCutoff: function (hz) { f.frequency.setTargetAtTime(hz, ctx.currentTime, 0.02); }, setWave: function (w) { osc1.type = w; },
        stop: function () { g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); osc1.stop(ctx.currentTime + 0.3); } };
      if (o.seconds) setTimeout(h.stop, o.seconds * 1000);
      live.push(h); return h;
    }
    // Joue un motif en boucle : renvoie { stop() }
    function playPattern(pattern, o) {
      o = o || {};
      var p = M.keys.validatePattern(pattern).pattern, stepS = 60 / p.bpm / (p.steps / 4), next = ctx.currentTime + 0.05, step = 0, loops = o.loops || Infinity, done = 0, timer;
      function tick() {
        while (next < ctx.currentTime + 0.12) {
          var s = step % p.steps;
          p.tracks.forEach(function (tr) { if (tr.steps[s]) hit(tr.sound, next + (s % 2 ? p.swing * stepS * 0.5 : 0), tr.sound === 'hat' ? 0.6 : 1); });
          if (o.onStep) o.onStep(s);
          next += stepS; step++;
          if (step % p.steps === 0 && ++done >= loops) { clearInterval(timer); return; }
        }
      }
      timer = setInterval(tick, 25); tick();
      var h = { stop: function () { clearInterval(timer); } }; live.push(h); return h;
    }
    function playGenre(id, o) {
      var g = GENRES[id]; if (!g) return null;
      if (g.pad) { var hs = [220, 277.18, 329.63].map(function (f) { return tone({ wave: 'triangle', freq: f, cutoffHz: 1200, gain: 0.08, seconds: (o && o.seconds) || 8 }); }); return { stop: function () { hs.forEach(function (h) { h.stop(); }); } }; }
      return playPattern({ bpm: g.bpm, steps: 16, tracks: g.tracks }, { loops: (o && o.loops) || 4 });
    }
    function metronome(bpm, beats) { var t = ctx.currentTime + 0.05; for (var i = 0; i < (beats || 8); i++) hit('kick', t + i * 60 / bpm, i % 4 ? 0.6 : 1); }
    function playBuffer(buf, sr) { var b = ctx.createBuffer(1, buf.length, sr || SR); b.getChannelData(0).set(buf); var s = ctx.createBufferSource(); s.buffer = b; s.connect(master); s.start(); return { stop: function () { s.stop(); } }; }
    function stopAll() { live.forEach(function (h) { try { h.stop(); } catch (e) { /* déjà arrêté */ } }); live = []; }
    function resume() { return ctx.state === 'suspended' ? ctx.resume() : Promise.resolve(); }
    return { ctx: ctx, master: master, hit: hit, tone: tone, playPattern: playPattern, playGenre: playGenre, metronome: metronome, playBuffer: playBuffer, stopAll: stopAll, resume: resume, setVolume: function (v) { master.gain.value = v; } };
  }

  M.audio = { SR: SR, GENRES: GENRES, GENRE_IDS: GENRE_IDS, osc: osc, renderClicks: renderClicks, renderPattern: renderPattern, renderTone: renderTone, renderGenre: renderGenre, toWav: toWav, createPlayer: createPlayer };
})(typeof window !== 'undefined' ? window : globalThis);
