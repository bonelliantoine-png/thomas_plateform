/* Sources sonores par région et styles procéduraux (moteur : audio.js).
   Styles musicaux : house, acid, techno, dubtechno, dnb, ambient, disco, trance, modulaire, guinguette, sono.
   Ambiances Trail : vent (nappe de fond, plus fort en altitude), oiseaux (grillons et chouette la nuit), ruisseau,
   fontaine, cloches (vaches), foule (supporters, cloches, applaudissements), depart (foule + sono avec annonces),
   veillee (guitare au feu de camp + crépitements).
   SOUNDS[id de région] = [{ x, y, r, style, lvl, n }] en tuiles ; appliqué à R.sounds (px) au chargement.
   UI.music.preview(it) : extrait du genre évoqué par une fiche ou un article. */
(function () {
  'use strict';
  const A = window.AUDIO, I = A.I, mf = A.mf;
  const S = (name, def) => { A.STYLES[name] = def; };

  /* ================= styles musicaux ================= */
  /* house : 4 temps, charleston ouvert à contretemps, clap 2 et 4, basse syncopée, accords mineurs 9 en écho */
  const HB = { 2: [0, 0.18], 5: [0, 0.1], 7: [12, 0.09], 10: [0, 0.18], 13: [7, 0.09], 15: [10, 0.08] };
  const HC = [[60, 64, 67, 71], [60, 64, 67, 71], [53, 57, 60, 64], [55, 59, 62, 64]];   // Am9, Am9, Dm9, Em7
  S('house', {
    bpm: 123, swing: 0.1, rev: 0.16,
    init(v) { v.fx = I.delay(v, { time: v.spb * 3, fb: 0.28, wet: 0.3, lp: 3200, hp: 500 }); },
    step(v, k, t) {
      const s = k % 16, bar = (k >> 4) % 4, root = [33, 33, 38, 40][bar];
      if (s % 4 === 0) I.kick(v, t, { vol: 0.9, f0: 135, f1: 47, pd: 0.09, d: 0.32 });
      if (s === 4 || s === 12) I.clap(v, t, 0.3);
      if (s % 4 === 2) I.hat(v, t, 0.1, true, { d: 0.16 });
      else if (s % 2) I.hat(v, t, s % 4 === 3 ? 0.05 : 0.035, false);
      const b = HB[s]; if (b) I.tone(v, t, mf(root + b[0]), { type: 'sawtooth', vol: 0.22, a: 0.004, d: b[1], lp: 240, env: 1100, ed: 0.05, q: 4 });
      if (s === 3 || s === 10 || (bar === 3 && s === 14)) I.tone(v, t, HC[bar].map(mf), { type: 'sawtooth', det: [-7, 7], vol: 0.05, a: 0.004, d: 0.34, lp: 700, env: 3200, ed: 0.06, q: 2, dest: v.fx.in });
    }
  });

  /* acid : ligne 303 (dent de scie, filtre résonant dont la fréquence et l'enveloppe tournent lentement,
     glissés entre notes liées, accents), légère saturation, 909 */
  const ACID = [[0, 1, 0], [0, 0, 0], [12, 0, 1], [0, 0, 0], null, [0, 1, 0], [15, 0, 0], [12, 0, 1], [10, 0, 0], [0, 1, 0], null, [3, 0, 0], [0, 0, 1], [12, 1, 0], [7, 0, 1], [10, 0, 0]];
  const cosw = (k, n) => 0.5 - 0.5 * Math.cos((k % n) / n * 2 * Math.PI);
  S('acid', {
    bpm: 127, swing: 0.05, rev: 0.1,
    init(v) {
      const c = v.c, o = I.osc(c, 'sawtooth', 55), f = I.bq(c, 'lowpass', 400, 15), vca = I.gn(c, 0), sh = c.createWaveShaper(), post = I.gn(c, 0.5);
      sh.curve = I.curve(2.2); sh.oversample = '2x';
      o.connect(f); f.connect(vca); vca.connect(sh); sh.connect(post);
      v.fx = I.delay(v, { time: v.spb * 3, fb: 0.3, wet: 0.22, lp: 2400, hp: 400 }); post.connect(v.fx.in);
      I.keep(v, o); I.node(v, f, vca, sh, post);
      v.m = { o, f, vca, held: false };
    },
    step(v, k, t) {
      const s = k % 16, bar = k >> 4, m = v.m;
      if (s % 4 === 0) I.kick(v, t, { vol: 0.9, f0: 170, f1: 50, pd: 0.055, d: 0.3, click: 0.12 });
      if (s === 4 || s === 12) I.clap(v, t, 0.26);
      if (s % 4 === 2) I.hat(v, t, 0.09, true, { d: 0.12 }); else I.hat(v, t, 0.028, false);
      const base = 170 + 1500 * cosw(k, 128), env = 0.55 + 0.85 * cosw(k + 64, 256);
      let n = ACID[s]; if (bar % 8 === 7 && s >= 8) n = ACID[(s * 3) % 16];
      if (!n) { m.vca.gain.setTargetAtTime(0, t, 0.008); m.held = false; return; }
      const [iv, acc, sl] = n, fr = mf(33 + iv + (bar % 16 >= 12 ? 5 : 0));
      if (m.held) m.o.frequency.setTargetAtTime(fr, t, 0.03);         // note liée : glissé, pas de nouvelle attaque
      else {
        m.o.frequency.setValueAtTime(fr, t);
        m.vca.gain.setTargetAtTime(acc ? 0.36 : 0.25, t, 0.002);
        m.f.frequency.setTargetAtTime(Math.min(9000, base + (acc ? 2800 : 1600) * env), t, 0.002);
        m.f.frequency.setTargetAtTime(base, t + 0.006, acc ? 0.07 : 0.11);
      }
      if (!sl) m.vca.gain.setTargetAtTime(0, t + v.spb * 0.62, 0.012);
      m.held = !!sl;
    }
  });

  /* techno : grosse caisse sèche, basse roulante en doubles croches, charleston continu, accord hypnotique
     tous les trois pas (polyrythmie 3 contre 4) dans un écho, coupure de la grosse caisse toutes les 16 mesures */
  S('techno', {
    bpm: 132, rev: 0.14,
    init(v) { v.fx = I.delay(v, { time: v.spb * 3, fb: 0.42, wet: 0.45, lp: 2600, hp: 500 }); },
    step(v, k, t) {
      const s = k % 16, bar = (k >> 4) % 16, brk = bar >= 14;
      if (s % 4 === 0 && !brk) I.kick(v, t, { vol: 0.95, f0: 165, f1: 46, pd: 0.06, d: 0.42, click: 0.1 });
      if (s % 4 >= 2) I.tone(v, t, mf(31), { type: 'sawtooth', vol: s % 4 === 2 ? 0.24 : 0.16, a: 0.003, d: 0.085, lp: 180, env: 750, ed: 0.03, q: 3 });
      I.hat(v, t, [0.025, 0.04, 0.085, 0.04][s % 4], s % 4 === 2, { d: s % 4 === 2 ? 0.07 : 0.03 });
      if ((s === 4 || s === 12) && !brk) I.clap(v, t, 0.18);
      if (s === 7 || s === 13) I.rim(v, t, 0.06);
      if (k % 3 === 0 && k % 48 < 36) { const cut = 400 + 1800 * cosw(k, 256); I.tone(v, t, [55, 58, 62].map(mf), { type: 'square', vol: 0.05, a: 0.002, d: 0.07, lp: cut, env: cut * 2.5, ed: 0.03, q: 6, dest: v.fx.in }); }
    }
  });

  /* dub techno : accord mineur 9 très court noyé dans un écho à réinjection (croche pointée), filtre qui respire
     sur 32 mesures, grosse caisse ronde, souffle de vinyle, sub-basse */
  const DC = [50, 53, 57, 60, 64].map(mf), DSTAB = [[3, 10], [3], [3, 10], [6, 13]];
  S('dubtechno', {
    bpm: 118, swing: 0.08, rev: 0.32,
    init(v) {
      v.fx = I.delay(v, { time: v.spb * 3, fb: 0.62, wet: 0.85, lp: 1900, hp: 380 });
      const h = I.loop(v, 'white'), f = I.bq(v.c, 'highpass', 5200, 0.5), g = I.gn(v.c, 0.006); h.connect(f); f.connect(g); g.connect(v.inp); I.node(v, f, g);
    },
    step(v, k, t) {
      const s = k % 16, bar = (k >> 4) % 4;
      if (s % 4 === 0) I.kick(v, t, { vol: 0.78, f0: 115, f1: 44, pd: 0.08, d: 0.36 });
      if (s % 4 === 2) I.hat(v, t, 0.05, false, { d: 0.06, f: 6500 });
      I.hat(v, t, 0.014, false, { d: 0.025, f: 9000 });
      if (s === 7 && bar % 2) I.rim(v, t, 0.05, { dest: v.fx.in });
      if (DSTAB[bar].includes(s)) { const cut = 420 + 1300 * cosw(k, 512); I.tone(v, t, DC, { type: 'sawtooth', vol: 0.05, a: 0.004, d: 0.13, lp: cut, env: cut * 2.2, ed: 0.04, q: 2, dest: v.fx.in }); }
      if (s === 2 || s === 10) I.tone(v, t, mf(38), { type: 'sine', vol: 0.25, a: 0.01, d: 0.3 });
    }
  });

  /* drum and bass : breakbeat à 172 (grosse caisse 1 et « et » du 3, caisse claire 2 et 4, notes fantômes),
     sub-basse liée avec glissés, nappe « liquid » */
  const DNB_K = [[0, 10], [0, 2, 10]], DNB_G = [[7, 15], [9, 14]];
  const DNB_C = [[56, 60, 63, 67], [56, 60, 63, 67], [49, 53, 56, 60], [51, 55, 58, 60]];   // Fm9, Fm9, Dbmaj7, Eb6
  S('dnb', {
    bpm: 172, rev: 0.12,
    init(v) {
      const c = v.c, o1 = I.osc(c, 'sine', 44), o2 = I.osc(c, 'triangle', 88), g2 = I.gn(c, 0.3), vca = I.gn(c, 0);
      o1.connect(vca); o2.connect(g2); g2.connect(vca); vca.connect(v.inp);
      I.keep(v, o1); I.keep(v, o2); I.node(v, g2, vca); v.sub = { o1, o2, vca, end: 0 };
    },
    step(v, k, t) {
      const s = k % 16, bar = k >> 4, b2 = bar % 2, ph = (bar >> 1) % 4, root = [41, 41, 37, 39][ph];
      if (DNB_K[b2].includes(s)) I.kick(v, t, { vol: 0.85, f0: 140, f1: 50, pd: 0.05, d: 0.24, click: 0.08 });
      if (s === 4 || s === 12) I.snare(v, t, 0.4, { tone: 200, d: 0.15 });
      if (DNB_G[b2].includes(s)) I.snare(v, t, 0.08, { tone: 210, d: 0.06 });
      if (s % 2 === 0) I.hat(v, t, s % 4 === 2 ? 0.06 : 0.035, false); else I.hat(v, t, 0.015, false);
      const sub = (n, steps, glide) => {
        const f = mf(n - 12), u = v.sub, legato = glide && t < u.end + 0.01;
        if (legato) { u.o1.frequency.setTargetAtTime(f, t, 0.04); u.o2.frequency.setTargetAtTime(f * 2, t, 0.04); }
        else { u.vca.gain.setTargetAtTime(0, t - 0.01, 0.003); u.o1.frequency.setValueAtTime(f, t); u.o2.frequency.setValueAtTime(f * 2, t); u.vca.gain.setTargetAtTime(0.38, t, 0.006); }
        u.vca.gain.setTargetAtTime(0, t + steps * v.spb - 0.03, 0.02); u.end = t + steps * v.spb;
      };
      if (s === 0) sub(root, 6, false);
      if (s === 10) sub(root, b2 ? 3 : 5, false);
      if (s === 13 && b2) sub(root + 7, 3, true);
      if (s === 0 && b2 === 0) I.tone(v, t, DNB_C[ph].map(mf), { type: 'triangle', det: [-9, 9], vol: 0.06, a: 0.35, hold: v.spb * 32 - 0.7, r: 0.6, lp: 1600, q: 0.5 });
    }
  });

  /* ambient : nappes lentes (attaque 2,4 s) qui se chevauchent, cloches FM pentatoniques en écho, souffle */
  const AMB = [[50, 57, 61, 66], [47, 54, 57, 64], [43, 50, 54, 59], [45, 52, 59, 61]];   // Dmaj7, Bm7(11), Gmaj7, Aadd9
  const PENT = [74, 76, 78, 81, 83, 86, 88];
  S('ambient', {
    bpm: 60, div: 2, rev: 0.55,
    init(v) {
      v.fx = I.delay(v, { time: 0.75, fb: 0.45, wet: 0.5, lp: 3000, hp: 300 });
      const c = v.c, n = I.loop(v, 'brown'), f = I.bq(c, 'bandpass', 700, 0.6), g = I.gn(c, 0.12), lfo = I.osc(c, 'sine', 0.05), lg = I.gn(c, 350);
      n.connect(f); f.connect(g); g.connect(v.inp); lfo.connect(lg); lg.connect(f.frequency); I.keep(v, lfo); I.node(v, f, g, lg);
    },
    step(v, k, t) {
      const s = k % 16, R = v.rng;
      if (s === 0) I.tone(v, t, AMB[(k >> 4) % 4].map(mf), { type: 'triangle', det: [-7, 7], vol: 0.08, a: 2.4, hold: 5.6, r: 3.6, lp: 1300, q: 0.4 });
      if (R() < 0.22) I.bell(v, t + R() * 0.1, mf(PENT[(R() * PENT.length) | 0]), { ratio: 3.5, idx: 1.3, vol: 0.035, d: 2.2, dest: v.fx.in });
    }
  });

  /* disco : charleston ouvert à chaque contretemps, basse en octaves, guitare étouffée, piano électrique, cordes */
  const DIS = [[33, [57, 60, 64, 67]], [38, [54, 57, 60, 64]]];   // Am7, D9
  const SCRATCH = [1, 3, 7, 9, 11, 15];
  S('disco', {
    bpm: 118, rev: 0.16,
    step(v, k, t) {
      const s = k % 16, [root, ch] = DIS[(k >> 4) % 2];
      if (s % 4 === 0) I.kick(v, t, { vol: 0.82, f0: 120, f1: 52, pd: 0.07, d: 0.26 });
      if (s === 4 || s === 12) { I.snare(v, t, 0.3, { tone: 180, d: 0.14 }); I.clap(v, t, 0.1); }
      if (s % 4 === 2) I.hat(v, t, 0.14, true, { d: 0.2 }); else if (s % 2) I.hat(v, t, 0.04, false);
      if (s % 2 === 0) I.tone(v, t, mf(root + (s % 4 === 2 ? 12 : 0)), { type: 'sawtooth', vol: 0.22, a: 0.003, d: 0.15, lp: 420, env: 1900, ed: 0.045, q: 2.5 });
      if (SCRATCH.includes(s)) I.noise(v, t, { type: 'bandpass', f: 2300, q: 5, vol: 0.07, d: 0.022 });
      if (s === 3 || s === 10) for (const n of ch) I.bell(v, t, mf(n), { ratio: 1, idx: 1.1, vol: 0.022, d: 0.5 });
      if (s === 0) I.tone(v, t, ch.map(n => mf(n + 12)), { type: 'sawtooth', det: [-10, 10], vol: 0.03, a: 0.25, hold: v.spb * 16 - 0.45, r: 0.3, lp: 2600, q: 0.5 });
    }
  });

  /* trance : arpège supersaw (trois dents de scie désaccordées) dont le filtre s'ouvre sur 8 mesures, écho,
     basse roulante, nappe, progression Am F C G */
  const TR = [[45, [57, 60, 64]], [41, [57, 60, 65]], [48, [55, 60, 64]], [43, [55, 59, 62]]];
  const ARP = [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 4, 5, 4, 2, 1, 2];
  S('trance', {
    bpm: 138, rev: 0.25,
    init(v) { v.fx = I.delay(v, { time: v.spb * 3, fb: 0.38, wet: 0.4, lp: 4500, hp: 600 }); },
    step(v, k, t) {
      const s = k % 16, bar = k >> 4, [root, ch] = TR[bar % 4], build = (bar % 8 + s / 16) / 8;
      if (s % 4 === 0) I.kick(v, t, { vol: 0.85, f0: 160, f1: 48, pd: 0.06, d: 0.28, click: 0.07 });
      if (s === 4 || s === 12) I.clap(v, t, 0.24);
      if (s % 4 === 2) I.hat(v, t, 0.1, true, { d: 0.12 }); else I.hat(v, t, 0.025, false);
      if (s % 4) I.tone(v, t, mf(root - 12), { type: 'sawtooth', vol: s % 4 === 2 ? 0.2 : 0.14, a: 0.003, d: 0.085, lp: 380, env: 1500, ed: 0.035, q: 2 });
      const tones = ch.concat(ch.map(n => n + 12)), cut = 700 + 3800 * build;
      I.tone(v, t, mf(tones[ARP[s]]), { type: 'sawtooth', det: [-14, 0, 14], vol: 0.05, a: 0.003, d: 0.11, lp: cut, env: cut + 2000, ed: 0.05, q: 3, dest: v.fx.in });
      if (s === 0) I.tone(v, t, ch.map(mf), { type: 'sawtooth', det: [-11, 11], vol: 0.035, a: 0.06, hold: v.spb * 16 - 0.2, r: 0.25, lp: 1700, q: 0.5 });
    }
  });

  /* modulaire : séquence de 16 pas tirée au hasard puis « pilotée » (une étape mute à chaque mesure, la densité
     suit un bouton qui tourne lentement), bips FM à rapports variés dans un écho, bourdon filtré échantillonné-bloqué */
  const MSC = [0, 3, 5, 7, 10, 12, 15, 17, 19];
  const RAT = [1, 2, 3.5, 1.5];
  S('modulaire', {
    bpm: 104, rev: 0.3,
    init(v) {
      const R = v.rng, c = v.c;
      v.fx = I.delay(v, { time: v.spb * 3, fb: 0.5, wet: 0.5, lp: 4200, hp: 500 });
      v.seq = []; for (let i = 0; i < 16; i++) v.seq.push({ p: (R() * 9) | 0, g: R(), r: RAT[(R() * 4) | 0] });
      v.dens = 0.5;
      const o1 = I.osc(c, 'sawtooth', mf(33)), o2 = I.osc(c, 'sawtooth', mf(33)); o2.detune.value = 7;
      const f = I.bq(c, 'lowpass', 400, 8), g = I.gn(c, 0.07); o1.connect(f); o2.connect(f); f.connect(g); g.connect(v.inp);
      I.keep(v, o1); I.keep(v, o2); I.node(v, f, g); v.drone = f;
    },
    step(v, k, t) {
      const s = k % 16, bar = k >> 4, R = v.rng;
      if (s === 0) {
        const st = v.seq[(R() * 16) | 0]; if (R() < 0.5) st.p = (R() * 9) | 0; if (R() < 0.3) st.r = RAT[(R() * 4) | 0];
        v.dens = 0.35 + 0.3 * Math.sin(bar * 0.45);
        v.drone.frequency.setTargetAtTime(250 + R() * 900, t, 0.6);
      }
      if (s % 4 === 0) I.noise(v, t, { type: 'highpass', f: 6000, vol: 0.06, d: 0.01 });
      if ((s === 0 && bar % 2 === 0) || (s === 10 && bar % 4 === 3)) I.kick(v, t, { vol: 0.4, f0: 95, f1: 45, d: 0.22 });
      const st = v.seq[s];
      if (st.g < v.dens) I.bell(v, t, mf(57 + MSC[st.p] + (st.g < 0.1 ? 12 : 0)), { ratio: st.r, idx: 1 + st.g * 6, vol: 0.14, d: 0.09 + st.g * 0.5, dest: v.fx.in });
    }
  });

  /* guinguette : valse musette (basse sur le premier temps, accord sur les deux autres, accordéon à trois anches) */
  const VAL = [[[64, 4], [67, 2]], [[72, 4], [71, 2]], [[69, 2], [67, 2], [65, 2]], [[62, 6]], [[65, 4], [67, 2]], [[71, 4], [69, 2]], [[67, 2], [64, 2], [60, 2]], [[64, 6]],
    [[65, 2], [69, 2], [72, 2]], [[74, 4], [72, 2]], [[64, 2], [67, 2], [72, 2]], [[72, 6]], [[71, 2], [69, 2], [67, 2]], [[65, 2], [62, 2], [59, 2]], [[60, 4], [64, 2]], [[60, 6]]];
  const VEV = []; VAL.forEach((bar, b) => { let s = 0; for (const [n, d] of bar) { VEV[b * 6 + s] = [n, d]; s += d; } });
  const VCH = { C: { b: [36, 43], p: [52, 55, 60] }, G: { b: [43, 38], p: [50, 53, 59] }, F: { b: [41, 36], p: [53, 57, 60] } };
  const VSEQ = 'CCGGGGCCFFCCGGCC';
  S('guinguette', {
    bpm: 168, div: 2, rev: 0.2,
    step(v, k, t) {
      const s = k % 6, b = ((k / 6) | 0) % 16, ch = VCH[VSEQ[b]];
      if (s === 0) I.tone(v, t, mf(ch.b[((k / 6) | 0) % 2]), { type: 'sawtooth', vol: 0.17, a: 0.004, d: 0.32, lp: 380, env: 1100, ed: 0.06, q: 1 });
      if (s === 2 || s === 4) I.tone(v, t, ch.p.map(mf), { type: 'square', vol: 0.05, a: 0.006, d: 0.13, lp: 1500, q: 0.5 });
      const e = VEV[b * 6 + s];
      if (e) I.tone(v, t, mf(e[0]), { type: 'sawtooth', det: [-11, 0, 11], vol: 0.06, a: 0.025, hold: e[1] * v.spb - 0.07, r: 0.06, lp: 2300, q: 0.7 });
    }
  });

  /* sono d'arche de départ : boucle entraînante et annonces au micro (voix synthétique à formants) */
  const PIA = [[57, 60, 64], [57, 60, 64], [57, 60, 65], [55, 59, 62]];
  const VOW = [[800, 1200], [500, 1900], [320, 2300], [520, 900], [340, 800], [650, 1700]];
  function announce(v, t, R) {
    const c = v.c, o = I.osc(c, 'sawtooth', 140), f1 = I.bq(c, 'bandpass', 700, 7), f2 = I.bq(c, 'bandpass', 1500, 9), g1 = I.gn(c, 1), g2 = I.gn(c, 0.6), env = I.gn(c, 0), hp = I.bq(c, 'highpass', 350, 0.7);
    o.connect(f1); o.connect(f2); f1.connect(g1); f2.connect(g2); g1.connect(env); g2.connect(env); env.connect(hp); hp.connect(v.inp);
    const words = 5 + ((R() * 6) | 0); let tt = t, f0 = 150 + R() * 30;
    env.gain.setValueAtTime(0, t);
    v.mus.gain.setTargetAtTime(0.35, t - 0.1, 0.15);
    for (let w = 0; w < words; w++) {
      const syl = 1 + ((R() * 3) | 0);
      for (let s = 0; s < syl; s++) {
        const [a, b] = VOW[(R() * VOW.length) | 0], d = 0.09 + R() * 0.1;
        if (R() < 0.4) I.noise(v, tt, { type: 'highpass', f: 3200, vol: 0.05, d: 0.03 });
        f1.frequency.setTargetAtTime(a, tt, 0.02); f2.frequency.setTargetAtTime(b, tt, 0.02); o.frequency.setTargetAtTime(f0 * (0.9 + R() * 0.25), tt, 0.03);
        env.gain.setTargetAtTime(0.9, tt + 0.01, 0.012); env.gain.setTargetAtTime(0.08, tt + d * 0.7, 0.02);
        tt += d;
      }
      env.gain.setTargetAtTime(0, tt, 0.02); tt += 0.12 + R() * 0.2; f0 *= 0.985;
    }
    v.mus.gain.setTargetAtTime(1, tt + 0.3, 0.4);
    I.run([o], t, tt + 0.3, [f1, f2, g1, g2, env, hp]);
  }
  S('sono', {
    bpm: 128, rev: 0.12,
    init(v) { v.mus = I.gn(v.c, 1); v.mus.connect(v.inp); I.node(v, v.mus); v.next = v.c.currentTime + 4 + v.rng() * 8; },
    step(v, k, t) {
      const s = k % 16, bar = (k >> 4) % 4, d = v.mus;
      if (s % 4 === 0) I.kick(v, t, { vol: 0.8, f0: 140, f1: 50, d: 0.26, dest: d });
      if (s % 4 === 2) { I.hat(v, t, 0.1, true, { d: 0.12, dest: d }); I.tone(v, t, mf([45, 45, 41, 43][bar] - 12), { type: 'sawtooth', vol: 0.22, d: 0.12, lp: 500, env: 1600, ed: 0.04, q: 2, dest: d }); }
      if (s === 4 || s === 12) I.clap(v, t, 0.25, { dest: d });
      if (s === 0 || s === 6 || s === 10) I.tone(v, t, PIA[bar].map(mf), { type: 'square', vol: 0.045, a: 0.002, d: 0.25, lp: 2400, env: 4000, ed: 0.08, dest: d });
      if (s === 0 && t > v.next) { announce(v, t + 0.2, v.rng); v.next = t + 16 + v.rng() * 16; }
    }
  });

  /* ================= ambiances Trail ================= */
  /* vent : souffle brun filtré par rafales, sifflement occasionnel ; nappe de fond plus forte en altitude */
  S('vent', {
    bpm: 30, div: 1, open: true,
    init(v) {
      const c = v.c, n = I.loop(v, 'brown'), f = I.bq(c, 'bandpass', 500, 0.7), g = I.gn(c, 0.5);
      n.connect(f); f.connect(g); g.connect(v.inp);
      const w = I.loop(v, 'white'), f2 = I.bq(c, 'bandpass', 900, 14), g2 = I.gn(c, 0);
      w.connect(f2); f2.connect(g2); g2.connect(v.inp);
      I.node(v, f, g, f2, g2); v.w = { f, g, f2, g2 };
    },
    step(v, k, t) {
      const R = v.rng, w = v.w, gust = 0.25 + R() * 0.75;
      w.g.gain.setTargetAtTime(0.9 * gust, t, 1.1);
      w.f.frequency.setTargetAtTime(280 + 650 * gust, t, 1.4);
      w.g2.gain.setTargetAtTime(R() < 0.35 ? 0.5 * gust : 0, t, 1.6);
      w.f2.frequency.setTargetAtTime(650 + R() * 900, t, 2);
    }
  });

  /* oiseaux : merle (phrases flûtées), mésange (ti-tu), pinson (trille qui accélère), coucou ; la nuit, chouette et grillons */
  function song(v, t, R) {
    const kind = R(); let tt = t;
    if (kind < 0.35) {
      const n = 3 + ((R() * 4) | 0), base = 1600 + R() * 1200;
      for (let i = 0; i < n; i++) { const f0 = base * (0.8 + R() * 0.7), d = 0.07 + R() * 0.15; I.chirp(v, tt, f0, f0 * (0.75 + R() * 0.6), d, 0.035 + R() * 0.02); tt += d + 0.03 + R() * 0.06; }
    } else if (kind < 0.6) {
      const n = 3 + ((R() * 3) | 0), hi = 4200 + R() * 900, lo = hi * 0.74;
      for (let i = 0; i < n; i++) { I.chirp(v, tt, hi, hi * 0.96, 0.07, 0.03); I.chirp(v, tt + 0.11, lo, lo * 0.97, 0.09, 0.028); tt += 0.26; }
    } else if (kind < 0.9) {
      const n = 9 + ((R() * 6) | 0); let f = 5200 + R() * 700, gap = 0.075;
      for (let i = 0; i < n; i++) { I.chirp(v, tt, f, f * 0.82, 0.032, 0.026); tt += gap; gap *= 0.95; f *= 0.985; }
      I.chirp(v, tt + 0.03, 3400, 5600, 0.12, 0.03); I.chirp(v, tt + 0.17, 5200, 2600, 0.14, 0.028);
    } else {
      const n = 2 + (R() < 0.5 ? 1 : 0);
      for (let i = 0; i < n; i++) { I.tone(v, tt, 690, { type: 'sine', vol: 0.05, a: 0.03, hold: 0.12, r: 0.08, slide: 1.03, st: 0.08 }); I.tone(v, tt + 0.32, 560, { type: 'sine', vol: 0.045, a: 0.03, hold: 0.18, r: 0.12, slide: 1.03, st: 0.1 }); tt += 0.95; }
    }
  }
  S('oiseaux', {
    bpm: 60, div: 4, open: true, rev: 0.25,
    step(v, k, t) {
      const R = v.rng, night = A.night || 0;
      if (night < 0.5) { if (R() < 0.07) song(v, t, R); return; }
      if (R() < 0.012) for (let i = 0, tt = t; i < 3; i++) { I.tone(v, tt, 400, { type: 'sine', vol: 0.05, a: 0.06, hold: i ? 0.12 : 0.3, r: 0.18, slide: 1.06, st: 0.15 }); tt += i ? 0.5 : 0.9; }
      if (R() < 0.25) for (let i = 0; i < 3; i++) I.tone(v, t + i * 0.07, 4400, { type: 'sine', vol: 0.014, a: 0.008, d: 0.035 });
    }
  });

  /* eau : bruissement filtré qui ondule et bulles (sinus qui montent vite) ; fontaine = plus claire, plus de bulles */
  function water(bright) {
    return {
      bpm: 120, div: 4, open: true,
      init(v) {
        const c = v.c, n = I.loop(v, 'white'), hp = I.bq(c, 'highpass', bright ? 500 : 250, 0.5), lp = I.bq(c, 'lowpass', bright ? 2600 : 1300, 0.5), g = I.gn(c, 0.05);
        n.connect(hp); hp.connect(lp); lp.connect(g); g.connect(v.inp);
        const n2 = I.loop(v, 'white', 0.97), bp = I.bq(c, 'bandpass', bright ? 4200 : 3000, 0.9), g2 = I.gn(c, bright ? 0.03 : 0.015);
        n2.connect(bp); bp.connect(g2); g2.connect(v.inp);
        I.node(v, hp, lp, g, bp, g2); v.w = { g, lp };
      },
      step(v, k, t) {
        const R = v.rng;
        if (k % 16 === 0) { v.w.g.gain.setTargetAtTime(0.04 + R() * 0.025, t, 0.7); v.w.lp.frequency.setTargetAtTime((bright ? 2200 : 1000) + R() * 600, t, 0.8); }
        if (R() < (bright ? 0.7 : 0.5)) { const tt = t + R() * v.spb, f0 = (bright ? 700 : 380) + R() * R() * 1600, d = 0.02 + R() * 0.045; I.chirp(v, tt, f0, f0 * (1.5 + R() * 0.9), d, 0.01 + R() * 0.025); }
      }
    };
  }
  S('ruisseau', water(false));
  S('fontaine', water(true));

  /* cloches de vaches : chaque vache a sa cloche (partiels inharmoniques), elle avance par à-coups ; meuglement rare */
  function cowbell(v, t, f, vol, d) {
    const c = v.c, bp = I.bq(c, 'bandpass', f * 2.2, 0.6), out = I.gn(c, 1), srcs = [], chain = [bp, out];
    [[1, 1, 1], [1.48, 0.6, 0.8], [2.13, 0.45, 0.6], [2.95, 0.25, 0.4]].forEach(([r, a, dd]) => { const o = I.osc(c, 'triangle', f * r), g = I.gn(c, 0); I.perc(g.gain, t, vol * a, 0.002, d * dd); o.connect(g); g.connect(bp); srcs.push(o); chain.push(g); });
    bp.connect(out); out.connect(v.inp); I.run(srcs, t, t + d + 0.05, chain);
    I.noise(v, t, { type: 'bandpass', f: f * 4, q: 2, vol: vol * 0.6, d: 0.012 });
  }
  function moo(v, t, R) {
    const c = v.c, f = 105 + R() * 25, o1 = I.osc(c, 'sawtooth', f), o2 = I.osc(c, 'sawtooth', f * 1.006), bp = I.bq(c, 'bandpass', 380, 3), lp = I.bq(c, 'lowpass', 1400, 0.5), g = I.gn(c, 0), dur = 1.3 + R() * 0.6;
    for (const o of [o1, o2]) { const f1 = o.frequency.value; o.frequency.setValueAtTime(f1, t); o.frequency.linearRampToValueAtTime(f1 * 1.08, t + 0.35); o.frequency.linearRampToValueAtTime(f1 * 0.82, t + dur); o.connect(bp); }
    bp.frequency.setValueAtTime(320, t); bp.frequency.linearRampToValueAtTime(720, t + 0.45); bp.frequency.linearRampToValueAtTime(380, t + dur);
    I.ahr(g.gain, t, 0.05, 0.25, dur - 0.6, 0.35); bp.connect(lp); lp.connect(g); g.connect(v.inp);
    I.run([o1, o2], t, t + dur + 0.05, [bp, lp, g]);
  }
  S('cloches', {
    bpm: 60, div: 4, open: true, rev: 0.2,
    init(v) { v.cows = []; for (let i = 0; i < (v.o.n || 3); i++) v.cows.push({ f: 330 + v.rng() * 380, d: 0.6 + v.rng() * 0.5 }); },
    step(v, k, t) {
      const R = v.rng;
      for (const cow of v.cows) if (R() < 0.03) { const m = 1 + ((R() * 4) | 0); let tt = t + R() * v.spb; for (let j = 0; j < m; j++) { cowbell(v, tt, cow.f * (0.99 + R() * 0.02), 0.025 + R() * 0.035, cow.d); tt += 0.25 + R() * 0.3; } }
      if (R() < 0.0025) moo(v, t + R() * 0.2, R);
    }
  });

  /* foule : brouhaha (trois bandes de bruit modulées au hasard), clameurs, applaudissements, cloches de supporters */
  function applause(v, t, R) {
    const n = 30 + ((R() * 15) | 0), dur = 2 + R();
    for (let i = 0; i < n; i++) { const x = R(), env = x < 0.15 ? 0.3 + x / 0.15 * 0.7 : 1 - (x - 0.15) * 0.9; I.noise(v, t + x * dur, { type: 'bandpass', f: 900 + R() * 1800, q: 1.2, vol: 0.06 * env, a: 0.0008, d: 0.018 + R() * 0.01 }); }
  }
  S('foule', {
    bpm: 120, div: 4, open: true, rev: 0.15,
    init(v) {
      const c = v.c; v.L = [];
      [[420, 1.4, 0.15], [900, 2, 0.12], [1800, 2.4, 0.065]].forEach(([f, q, b], i) => { const n = I.loop(v, 'white', 0.9 + i * 0.07), bp = I.bq(c, 'bandpass', f, q), g = I.gn(c, b); n.connect(bp); bp.connect(g); g.connect(v.inp); I.node(v, bp, g); v.L.push({ bp, g, b, f }); });
      const n = I.loop(v, 'brown'), lp = I.bq(c, 'lowpass', 500, 0.5), g = I.gn(c, 0.08); n.connect(lp); lp.connect(g); g.connect(v.inp); I.node(v, lp, g);
      v.cheer = 0;
    },
    step(v, k, t) {
      const R = v.rng, L = v.L[k % 3], boost = t < v.cheer ? 2.6 : 1;
      L.g.gain.setTargetAtTime(L.b * boost * (0.45 + R() * 1.1), t, 0.05);
      L.bp.frequency.setTargetAtTime(L.f * (boost > 1 ? 1.35 : 1) * (0.85 + R() * 0.3), t, 0.08);
      if (R() < 0.003) v.cheer = t + 1.4 + R() * 1.2;
      if (R() < 0.003) applause(v, t, R);
      if (R() < 0.012) { const f = 950 + R() * 500, m = 4 + ((R() * 6) | 0); for (let j = 0; j < m; j++) cowbell(v, t + j * (0.085 + R() * 0.02), f, 0.018, 0.25); }
    }
  });
  S('depart', { parts: [['foule', 1], ['sono', 0.55, { hp: 220, lpf: 3800 }]], rev: 0.12 });

  /* veillée : guitare folk (six cordes, une note par corde, grattage bas-haut) et feu qui crépite */
  const GV = [[43, 47, 50, 55, 59, 67], [40, 47, 52, 55, 59, 64], [null, 48, 52, 55, 60, 64], [null, null, 50, 57, 62, 66]];   // G, Em, C, D
  const STRUM = { 0: 1, 4: 1, 6: -1, 10: -1, 12: 1, 14: -1 };
  S('guitare', {
    bpm: 86, swing: 0.12, rev: 0.22,
    init(v) {
      const c = v.c, body = I.bq(c, 'peaking', 180, 1), air = I.bq(c, 'lowpass', 5000, 0.5); body.gain.value = 5;
      body.connect(air); air.connect(v.inp); I.node(v, body, air);
      v.str = [];
      for (let i = 0; i < 6; i++) { const o = I.osc(c, 'sawtooth', 110), f = I.bq(c, 'lowpass', 600, 1.2), g = I.gn(c, 0); o.connect(f); f.connect(g); g.connect(body); I.keep(v, o); I.node(v, f, g); v.str.push({ o, f, g }); }
    },
    step(v, k, t) {
      const s = k % 16, dir = STRUM[s]; if (!dir) return;
      const ch = GV[(k >> 4) % 4], R = v.rng, acc = s === 0 ? 1 : s === 4 || s === 12 ? 0.85 : 0.6;
      (dir > 0 ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2]).forEach((i, j) => {
        const n = ch[i]; if (n == null) return;
        const st = v.str[i], ts = t + j * (dir > 0 ? 0.013 : 0.009) + R() * 0.004, f = mf(n), vel = acc * (dir > 0 ? 1 : 0.7) * (0.85 + R() * 0.3);
        st.g.gain.setTargetAtTime(0, ts - 0.012, 0.003);
        st.o.frequency.setValueAtTime(f, ts);
        st.g.gain.setTargetAtTime(0.07 * vel, ts, 0.0015);
        st.g.gain.setTargetAtTime(0, ts + 0.012, 0.35 + (5 - i) * 0.07);
        st.f.frequency.setTargetAtTime(1200 + 2600 * vel, ts, 0.002);
        st.f.frequency.setTargetAtTime(300 + f * 1.5, ts + 0.01, 0.16);
      });
    }
  });
  S('feu', {
    bpm: 120, div: 4, open: true,
    init(v) { const c = v.c, n = I.loop(v, 'brown'), lp = I.bq(c, 'lowpass', 380, 0.5), g = I.gn(c, 0.12); n.connect(lp); lp.connect(g); g.connect(v.inp); I.node(v, lp, g); },
    step(v, k, t) { const R = v.rng; if (R() < 0.35) I.noise(v, t + R() * v.spb, { type: 'bandpass', f: 1200 + R() * 3500, q: 1.5, vol: 0.08 + R() * R() * 0.35, a: 0.0005, d: 0.004 + R() * 0.012 }); }
  });
  S('veillee', { parts: [['guitare', 1], ['feu', 0.7]], rev: 0.2 });

  /* niveaux : chaque style ramené à un volume perçu comparable (mesuré hors ligne avec AUDIO.render) */
  const LEVEL = {
    house: 1.08, acid: 0.77, techno: 0.92, dubtechno: 1.4, dnb: 0.81, trance: 1.02, disco: 1.15, ambient: 1.48, modulaire: 1.97, guinguette: 1.8,
    vent: 1.8, oiseaux: 3.5, ruisseau: 3.6, fontaine: 2.2, cloches: 3.5, foule: 2.1, veillee: 1.4
  };
  for (const [k, g] of Object.entries(LEVEL)) if (A.STYLES[k]) A.STYLES[k].gain = g;

  /* ================= sources par région (tuiles ; r = rayon d'écoute) ================= */
  const SOUNDS = {
    'musique-mixer': [
      { x: 44.5, y: 33.9, r: 24, style: 'house' },          // grande scène, platines
      { x: 45, y: 8.7, r: 14, style: 'techno' },            // Le Sommet : second plateau
      { x: 66.2, y: 17, r: 8, style: 'disco', lvl: 0.8 },   // juke-box de la rue des Disquaires
      { x: 7, y: 37, r: 9, style: 'acid', lvl: 0.85 },      // salle de répétition
      { x: 68, y: 47.4, r: 8, style: 'veillee' },           // feu de camp du Pré des Collectifs
      { x: 40.5, y: 14.5, r: 9, style: 'dubtechno', lvl: 0.8 },  // kiosque du belvédère
      { x: 16, y: 11, r: 12, style: 'ambient' },            // jardin harmonique
      { x: 21.4, y: 46.6, r: 6, style: 'dnb', lvl: 0.75 },  // radio-cassette du Quartier du Tempo
      { x: 65.6, y: 37.4, r: 7, style: 'trance', lvl: 0.75 } // radio-cassette du Pré des Collectifs
    ],
    'musique-ecouter': [
      { x: 52.5, y: 53.4, r: 19, style: 'house' },          // kiosque d'écoute et ses enceintes
      { x: 78.5, y: 33, r: 12, style: 'house' },            // Quartier House : La Maison
      { x: 65.4, y: 43.4, r: 6, style: 'disco', lvl: 0.8 }, // juke-box du quartier house
      { x: 62, y: 11, r: 13, style: 'techno' },             // Fonderie : Usine 909
      { x: 78, y: 5, r: 9, style: 'acid' },                 // Souterrains Techno
      { x: 90, y: 6, r: 8, style: 'dubtechno' },            // Souterrains Techno, galerie du fond
      { x: 22, y: 9.6, r: 13, style: 'dnb' },               // Jungle des Breaks : arbre-enceinte
      { x: 17, y: 32, r: 14, style: 'ambient' },            // Lac Ambient
      { x: 42.8, y: 36.2, r: 7, style: 'trance', lvl: 0.8 },// Carrefour des Familles
      { x: 28.2, y: 22, r: 6, style: 'disco', lvl: 0.7 },   // juke-box au bord du lac
      { x: 14, y: 51, r: 10, style: 'modulaire' }           // Observatoire du Son
    ],
    'musique-sortir': [
      { x: 32, y: 11.7, r: 22, style: 'techno' },           // hangar des friches
      { x: 10, y: 29.5, r: 7, style: 'techno', lvl: 0.8 },  // Tech Noire
      { x: 20.4, y: 29.4, r: 7, style: 'acid', lvl: 0.85 }, // club du boulevard
      { x: 42, y: 29.5, r: 7, style: 'house', lvl: 0.85 },  // Nuit Blanche
      { x: 50.6, y: 29.5, r: 7, style: 'disco', lvl: 0.85 },// Nouvelle Vague
      { x: 77, y: 21, r: 14, style: 'trance' },             // Prairie des Festivals
      { x: 50.5, y: 11.5, r: 6, style: 'dubtechno', lvl: 0.7 }, // Le Petit Matin
      { x: 12, y: 50, r: 9, style: 'ambient' }              // Refuge des Oreilles
    ],
    'musique-culture': [
      { x: 7.5, y: 6.5, r: 8, style: 'house' },             // The Warehouse (Chicago)
      { x: 14, y: 6.5, r: 6, style: 'acid', lvl: 0.8 },     // Music Box
      { x: 36.4, y: 6.5, r: 7, style: 'disco' },            // Disco
      { x: 60, y: 6.5, r: 9, style: 'techno' },             // Motor City (Detroit)
      { x: 6, y: 32.5, r: 9, style: 'modulaire' },          // Köln
      { x: 7, y: 22, r: 7, style: 'ambient', lvl: 0.8 },    // Club d'Essai
      { x: 69, y: 32.4, r: 7, style: 'disco', lvl: 0.8 },   // juke-box French Touch
      { x: 71.5, y: 23.5, r: 7, style: 'house', lvl: 0.85 },// Roulé
      { x: 24.6, y: 53, r: 7, style: 'guinguette' },        // le Bal
      { x: 50.4, y: 57.6, r: 5, style: 'disco', lvl: 0.6 }  // juke-box du musée
    ],
    'musique-produire': [
      { x: 46, y: 50.4, r: 16, style: 'house' },            // Place du Premier Morceau
      { x: 8, y: 9.5, r: 11, style: 'acid' },               // Entrepôt des Machines
      { x: 39.6, y: 15.4, r: 8, style: 'trance', lvl: 0.85 },// Allée des Sections
      { x: 20, y: 31.5, r: 9, style: 'dnb' },               // Salle de batterie
      { x: 19.6, y: 52.4, r: 6, style: 'disco', lvl: 0.75 },// radio-cassette de la Cour des Grooves
      { x: 44.5, y: 32.5, r: 8, style: 'techno', lvl: 0.85 },// Atelier du Logiciel
      { x: 72, y: 27, r: 8, style: 'dubtechno' },           // Studio d'Équilibre
      { x: 74.5, y: 44, r: 10, style: 'ambient' },          // Conservatoire des Accords
      { x: 26.2, y: 26.6, r: 6, style: 'veillee' }          // feu de camp
    ],
    'musique-son': [
      { x: 14, y: 60, r: 13, style: 'house' },              // Halle aux Sons
      { x: 45.4, y: 63.4, r: 6, style: 'veillee' },         // feu de la plage
      { x: 60, y: 64, r: 10, style: 'dubtechno', lvl: 0.85 },// Plage des Ondes
      { x: 9, y: 32, r: 8, style: 'acid' },                 // Atelier du Fer à Souder
      { x: 50, y: 38, r: 9, style: 'trance' },              // Fabrique de Timbres
      { x: 70, y: 38, r: 9, style: 'dnb' },                 // Marché aux Samples
      { x: 19, y: 19, r: 8, style: 'dubtechno', lvl: 0.8 }, // Observatoire FM
      { x: 51, y: 18, r: 8, style: 'techno' },              // Labo du Code
      { x: 17, y: 6, r: 11, style: 'modulaire' },           // Forêt Modulaire
      { x: 41.5, y: 6.5, r: 7, style: 'ambient', lvl: 0.8 },// Jardin Génératif
      { x: 84, y: 12, r: 12, style: 'ambient' },            // Dunes Granulaires
      { x: 90, y: 45, r: 12, style: 'oiseaux' }             // Sentier des Enregistreurs
    ],
    'musique-scene': [
      { x: 40.9, y: 48.9, r: 20, style: 'house' },          // Quai du Premier Set
      { x: 80.6, y: 25, r: 14, style: 'trance' },           // scène Open Air
      { x: 53, y: 25, r: 12, style: 'techno' },             // Hangar du Live
      { x: 23.6, y: 29.4, r: 6, style: 'veillee' },         // feu de la Maison des Collectifs
      { x: 6.6, y: 26, r: 9, style: 'dnb', lvl: 0.85 },     // Maison des Collectifs
      { x: 14, y: 7, r: 10, style: 'dubtechno' },           // Tour de la Radio
      { x: 63, y: 47, r: 9, style: 'disco' }                // Comptoir des Labels
    ],
    'trail-courir': [
      { x: 47, y: 53.6, r: 14, style: 'depart' },           // arche de départ
      { x: 15, y: 56, r: 8, style: 'guinguette', lvl: 0.7 },// gîte et club des foulées
      { x: 85, y: 34, r: 10, style: 'cloches', n: 4 },      // pâturage
      { x: 30, y: 44, r: 8, style: 'ruisseau' },
      { x: 66, y: 44, r: 8, style: 'ruisseau' },
      { x: 15, y: 20, r: 14, style: 'oiseaux' },            // Sentier des 30 Minutes
      { x: 74.6, y: 8.6, r: 9, style: 'foule', lvl: 0.7 }   // tribune de la Piste du Chrono
    ],
    'trail-terrain': [
      { x: 16, y: 71, r: 9, style: 'cloches', n: 2 },
      { x: 66, y: 16.5, r: 11, style: 'cloches', n: 4 },    // Hauts Alpages
      { x: 36.4, y: 11.6, r: 7, style: 'veillee' },         // Combe Nocturne
      { x: 53, y: 31, r: 9, style: 'ruisseau' },
      { x: 48, y: 53, r: 14, style: 'oiseaux' },            // Forêt des Racines
      { x: 15, y: 55, r: 12, style: 'oiseaux' },            // Bois des Marcheurs
      { x: 58.5, y: 19, r: 6, style: 'guinguette', lvl: 0.6 } // Refuge des Alpages
    ],
    'trail-preparer': [
      { x: 32, y: 68.4, r: 8, style: 'veillee' },           // Camp de Base
      { x: 70.4, y: 10.4, r: 7, style: 'veillee' },         // Bivouac des Longs Jours
      { x: 32, y: 17, r: 9, style: 'cloches', n: 2 },
      { x: 53, y: 16, r: 9, style: 'ruisseau' },            // moulin
      { x: 69, y: 52, r: 8, style: 'ruisseau' },
      { x: 63.4, y: 57.5, r: 7, style: 'guinguette', lvl: 0.7 }, // réfectoire
      { x: 13, y: 10, r: 12, style: 'oiseaux' }
    ],
    'trail-aliment': [
      { x: 30, y: 63, r: 9, style: 'guinguette', lvl: 0.75 },// Marché du Carburant
      { x: 64, y: 43, r: 8, style: 'ruisseau' },            // bassins des thermes
      { x: 72, y: 58, r: 7, style: 'ambient', lvl: 0.6 },   // transats des Thermes du Repos
      { x: 61, y: 22, r: 8, style: 'ruisseau' },
      { x: 86, y: 27, r: 9, style: 'cloches', n: 2 },       // Ferme des Vergers
      { x: 30.6, y: 8.9, r: 8, style: 'foule', lvl: 0.55 }, // Grande Table du Ravito
      { x: 80, y: 18, r: 10, style: 'oiseaux' }             // vergers
    ],
    'trail-materiel': [
      { x: 69.3, y: 54, r: 8, style: 'guinguette', lvl: 0.75 }, // auberge de la Grand-Rue
      { x: 38, y: 65, r: 6, style: 'veillee', lvl: 0.8 },   // refuge-bar
      { x: 80.4, y: 18.4, r: 12, style: 'depart' },         // arche gonflable
      { x: 33, y: 29, r: 9, style: 'ruisseau' },            // cascades du torrent
      { x: 33, y: 47, r: 8, style: 'ruisseau' },
      { x: 10, y: 11, r: 11, style: 'cloches', n: 3 },
      { x: 16, y: 30, r: 12, style: 'oiseaux' }
    ],
    'trail-securite': [
      { x: 84.6, y: 72.2, r: 7, style: 'veillee' },
      { x: 47, y: 30, r: 9, style: 'ruisseau' },
      { x: 49, y: 55, r: 8, style: 'ruisseau' },
      { x: 8, y: 71.5, r: 9, style: 'cloches', n: 3 },
      { x: 22, y: 34.5, r: 12, style: 'cloches', n: 3 },
      { x: 31, y: 65.5, r: 7, style: 'guinguette', lvl: 0.65 } // Refuge des Sages
    ],
    'trail-courses': [
      { x: 58, y: 62, r: 13, style: 'depart' },             // arche d'arrivée et tribune
      { x: 27.5, y: 60, r: 8, style: 'guinguette', lvl: 0.75 }, // Café du Départ
      { x: 30.4, y: 25.8, r: 8, style: 'veillee' },         // Camp de Nuit
      { x: 30, y: 38, r: 7, style: 'cloches', n: 1 },
      { x: 76, y: 40.4, r: 7, style: 'cloches', n: 1 },
      { x: 52, y: 30, r: 8, style: 'ruisseau' },
      { x: 80, y: 15, r: 12, style: 'oiseaux' }             // Chemin des Refuges
    ],
    'trail-communaute': [
      { x: 46, y: 58, r: 10, style: 'guinguette' },         // fête de la Place du Hameau
      { x: 10, y: 55, r: 7, style: 'veillee', lvl: 0.8 },   // Café des Run Clubs
      { x: 73, y: 26, r: 12, style: 'depart', lvl: 0.85 },  // Stade du Club, tribune
      { x: 48, y: 29, r: 9, style: 'ruisseau' },            // pont des bénévoles
      { x: 48, y: 42, r: 7, style: 'ruisseau' },
      { x: 86, y: 10.4, r: 7, style: 'cloches', n: 1 },
      { x: 30, y: 8, r: 12, style: 'oiseaux' },             // École des Meneurs
      { x: 12.2, y: 30, r: 7, style: 'foule', lvl: 0.5 }    // tente des bénévoles
    ],
    'village': [
      { x: 22, y: 20.4, r: 7, style: 'fontaine' },
      { x: 30, y: 12, r: 10, style: 'oiseaux' },
      { x: 56, y: 40, r: 6, style: 'ruisseau', lvl: 0.5 },   // étang
      { x: 21, y: 13.5, r: 6, style: 'ambient', lvl: 0.5 }  // musique douce à la maison
    ]
  };
  A.SOUNDS = SOUNDS;
  /* Vallée des Échos v3 : l'ancienne vallée est décalée de (22, 22) tuiles dans la carte agrandie ;
     chaque quartier de sous-genre reçoit une source de son genre au pied de son repère (R.soundSpots) */
  SOUNDS['musique-ecouter'] = SOUNDS['musique-ecouter'].map(s => Object.assign({}, s, { x: s.x + 22, y: s.y + 22 }));
  const SPOT_STYLE = { 'musique-deep-house': ['house', 0.8], 'musique-acid-house': ['acid', 1], 'musique-afro-house': ['house', 0.9], 'musique-amapiano': ['house', 0.8], 'musique-footwork': ['dnb', 0.8],
    'musique-minimal': ['techno', 0.8], 'musique-dub-techno': ['dubtechno', 1], 'musique-hardcore': ['techno', 1], 'musique-idm': ['modulaire', 1], 'musique-breakbeat': ['dnb', 0.9],
    'musique-uk-garage': ['house', 0.85], 'musique-dubstep': ['dubtechno', 0.9], 'musique-disco': ['disco', 1], 'musique-synthwave': ['trance', 0.75], 'musique-trance': ['trance', 1], 'musique-electro': ['acid', 0.8] };

  /* applique les sources d'une région (R.sounds en px) ; garde R.music comme source house s'il n'y a pas déjà
     une source au même endroit, et ajoute le vent en nappe de fond sur la planète Trail */
  function applySounds(R) {
    if (!R || R._soundsFor === R.id) return R;
    const T = (window.TER && TER.T) || 32;
    if (!Array.isArray(R.sounds) || !R.sounds.length) {
      const out = (SOUNDS[R.id] || []).map(s => ({ x: s.x * T, y: s.y * T, r: (s.r || 8) * T, style: s.style, lvl: s.lvl == null ? 1 : s.lvl, n: s.n }));
      if (R.music && !out.some(s => Math.hypot(s.x - R.music.x, s.y - R.music.y) < 3 * T)) out.push({ x: R.music.x, y: R.music.y, r: R.music.r || 700, style: R.music.style || 'house', lvl: 1 });
      for (const sp of R.soundSpots || []) { const st = SPOT_STYLE[sp.node] || ['house', 0.8]; out.push({ x: sp.x, y: sp.y, r: 9 * T, style: st[0], lvl: st[1] }); }
      R.sounds = out;
    }
    if (R.planet === 'trail' && !R.sounds.some(s => s.bed)) R.sounds.push({ bed: true, style: 'vent', lvl: 0.9, alt: 8 });
    R._soundsFor = R.id;
    return R;
  }
  A.applySounds = applySounds;
  A.onRegion = applySounds;

  /* ================= extrait pendant la lecture ================= */
  const GENRES = [
    ['acid', /\bacid\b|\b303\b|tb-?303/i],
    ['dubtechno', /dub[ -]?techno|\bdub\b|basic channel/i],
    ['dnb', /drum ?(and|&|'?n'?) ?bass|\bdnb\b|\bjungle\b|breakbeat|\bamen\b/i],
    ['trance', /\btran[cs]e\b|\bgoa\b|psytrance/i],
    ['disco', /\bdisco\b|french touch|\bfunk/i],
    ['ambient', /\bambient\b|\bdrone\b|\bnappes?\b|chill[- ]?out/i],
    ['modulaire', /modulaire|\bmodular\b|eurorack|buchla|\bmoog\b/i],
    ['techno', /\btechno\b|detroit|\b909\b|\btresor\b/i],
    ['house', /\bhouse\b|chicago|\bgarage\b|warehouse/i],
    ['guinguette', /musette|guinguette|\bvalse\b|accordéon/i]
  ];
  const NODE_GENRE = { 'musique-house': 'house', 'musique-techno': 'techno', 'musique-ambient': 'ambient', 'musique-dnb-jungle': 'dnb', 'musique-techno-sous': 'techno' };
  function genreOf(it) {
    if (!it) return null;
    const planet = it.planet || (window.GAME && GAME.R && GAME.R.planet);
    if (planet === 'trail') return null;                      // « acide lactique » et autres faux amis
    const d = it.data || {}, str = a => a.filter(x => typeof x === 'string').join(' · ');
    const title = str([it.title, d.title, d.name]), words = str([it.label, d.kicker, d.prop].concat(d.tags || [], d.keywords || [], it.tags || []));
    for (const [g, re] of GENRES) if (re.test(title)) return g;                    // le titre d'abord
    for (const [g, re] of GENRES) if (g !== 'guinguette' && re.test(words)) return g;
    return it.kind === 'concept' && NODE_GENRE[it.node] || null;
  }
  const alive = () => !!((window.UI && UI.sheetOpen) || document.querySelector('#full.on'));
  function preview(it) {
    const g = genreOf(it);
    if (!g || !A.ctx || !A.on) return null;
    return A.preview(g, { dur: 10, alive }) ? g : null;
  }

  /* branchements, une fois tous les scripts chargés */
  document.addEventListener('DOMContentLoaded', () => {
    if (window.UI) {
      UI.music = { preview, genreOf };
      const open = UI.openItem;
      if (open && !open._music) {
        UI.openItem = function (it) {
          const r = open.apply(this, arguments);
          if (it && it.kind === 'concept') { try { preview(it); } catch (e) { console.warn('extrait', e); } }
          return r;
        };
        UI.openItem._music = true;
      }
    }
    if (window.GAME && GAME.load && !GAME.load._music) {
      const load = GAME.load;
      GAME.load = function (R) { applySounds(R); return load.apply(this, arguments); };
      GAME.load._music = true;
    }
  });
})();
