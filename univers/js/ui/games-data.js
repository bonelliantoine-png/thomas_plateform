/* Mini-jeux des défis tirés des données (musique : genre-match, waveform, filter-sweep ;
   trail : contour-read, plan-builder, fuel-plan, pack-bag, pace-estimate, tap-tempo en manches).
   Chaque jeu lit it.data.params (le challenge du sujet) ; joué en mini-jeu libre (sans it.data),
   il prend les paramètres d'un challenge des données (celui du sujet s'il existe). */
(function () {
  'use strict';
  if (!window.GAMES || !GAMES.kit) return;
  const K = GAMES.kit, h = K.h, W = K.W, H = K.H, INK = K.INK;
  const C = { pink: '#ff4fa0', cyan: '#52f2ff', yellow: '#ffd84f', violet: '#a66bff', orange: '#ff8f3a', green: '#7cc46a', red: '#e25a5a', cream: '#fff6e8', mute: '#7a6a8a', dark: '#0b0912', grid: '#2a2238', amber: '#ffb04a' };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const slug = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const clone = o => JSON.parse(JSON.stringify(o));
  const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const fmtMin = m => { m = Math.round(m); const hh = Math.floor(m / 60), mm = m % 60; return hh ? hh + ' h ' + String(mm).padStart(2, '0') : mm + ' min'; };
  const fmtPace = p => Math.floor(p) + ':' + String(Math.round((p % 1) * 60)).padStart(2, '0');
  function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  /* ---------- paramètres : challenge du sujet, sinon des données ---------- */
  function allChallenges(game) {
    const out = [], D = window.UDATA || {};
    for (const p in D) for (const n of (D[p].nodes || [])) { const c = n.deepen && n.deepen.challenge; if (c && c.type === 'minigame' && c.game === game) out.push({ node: n.id, ch: c }); }
    return out;
  }
  function challenge(it, game) {
    if (it.data && it.data.params) return clone(it.data);
    const all = allChallenges(game), own = all.find(x => x.node === it.node);
    const c = own || (all.length ? K.pick(all) : null);
    return c ? clone(c.ch) : { params: {} };
  }
  const free = it => !(it.data && it.data.params);
  /* nombre de réussites demandées sur total (passScore en nombre, passIfCorrect, passRate…) */
  function needOf(P, ch, total) {
    if (P.passIfAll || P.passIfAllRules || P.passIfAllConstraints) return total;
    const cnt = P.passIfCorrect != null ? P.passIfCorrect : P.passIfRoundsPassed != null ? P.passIfRoundsPassed : P.passScore > 1 ? P.passScore : null;
    if (cnt != null) return Math.min(total, cnt);
    const r = P.pass != null ? P.pass : P.passScore != null ? P.passScore : ch.passRate != null ? ch.passRate : 0.75;
    return Math.max(1, Math.ceil(r * total - 1e-9));
  }

  /* ---------- interface ---------- */
  function setup(title, col) {
    K.open(title, col);
    const panel = h('div');
    K.ctrl.replaceWith(panel); K.ctrl = panel;
    return panel;
  }
  const row = (...kids) => h('div', { class: 'gbar' }, ...kids);
  const qx = (html) => h('div', { class: 'qx', html });
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const quote = s => h('div', { style: 'font-size:14px;line-height:1.35;background:#1a1426;color:#fff6e8;padding:9px 11px;border:3px solid #1a1426;border-left:6px solid var(--k);margin-top:8px' }, s);
  function choices(list, label, onPick, cols = 2) {
    const box = h('div', { class: 'choices', style: `grid-template-columns:repeat(${cols},minmax(0,1fr));margin-top:8px` });
    const btns = list.map((v, i) => {
      const b = h('button', { class: 'choice', style: 'text-align:center;padding:9px 6px;font-size:14px', onclick: () => { if (box.dataset.done) return; onPick(v, i); } }, label(v, i));
      box.append(b); return b;
    });
    box.reveal = (isRight, picked) => { box.dataset.done = 1; btns.forEach((b, i) => { if (isRight(list[i])) b.classList.add('ok'); else if (i === picked) b.classList.add('ko'); }); };
    box.btns = btns;
    return box;
  }
  function winX(it, text, explain) { K.win(it, text); if (explain) K.ctrl.prepend(qx(explain)); }
  function loseX(it, text, retry, explain) { K.lose(it, text, retry); if (explain) K.ctrl.prepend(qx(explain)); }
  const replay = it => () => { K.close(false); GAMES.play(it); };
  function canvasPos(e) { const cv = K.cv; return { x: e.offsetX / cv.clientWidth * W, y: e.offsetY / cv.clientHeight * H }; }

  /* ---------- dessin pixel ---------- */
  function pline(cx, x0, y0, x1, y1, col, w = 1, dash = 0) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, k = 0; cx.fillStyle = col;
    for (;;) {
      if (!dash || (k++ % (dash * 2)) < dash) cx.fillRect(x0, y0, w, w);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function pips(cx, x, y, res, total, cur) {
    for (let k = 0; k < total; k++) {
      const c = res[k] === true ? C.green : res[k] === false ? C.red : k === cur ? C.cream : '#3a3050';
      cx.fillStyle = INK; cx.fillRect(x + k * 8 - 1, y - 1, 7, 7); cx.fillStyle = c; cx.fillRect(x + k * 8, y, 5, 5);
    }
  }
  const txtW = (s, small) => small ? s.length * 4 - 1 : s.length * 6 - 1;
  const txtC = (s, x, y, col, small) => K.txt(s, x - txtW(s, small) / 2, y, col, small);

  /* ---------- son : voix WebAudio propres, coupées à la sortie ---------- */
  const live = new Set();
  const audioOk = () => !!(window.AUDIO && AUDIO.ctx && AUDIO.on);
  const now = () => AUDIO.ctx ? AUDIO.ctx.currentTime : performance.now() / 1000;
  function voice(o) {
    if (!audioOk()) return null;
    const A = AUDIO.ctx, t = A.currentTime + 0.02, gain = o.gain || 0.12;
    const osc = A.createOscillator(); osc.type = o.wave || 'sine'; osc.frequency.value = o.freq || 220;
    const g = A.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.03);
    let last = osc, filt = null;
    if (o.cutoff) { filt = A.createBiquadFilter(); filt.type = o.type || 'lowpass'; filt.frequency.value = o.cutoff; filt.Q.value = o.q || 0; osc.connect(filt); last = filt; }
    last.connect(g); g.connect(A.destination); osc.start(t);
    const v = {
      osc, filt, g, dead: false,
      stop() { if (v.dead) return; v.dead = true; live.delete(v); try { const t2 = A.currentTime; g.gain.cancelScheduledValues(t2); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t2); g.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.06); osc.stop(t2 + 0.08); } catch (e) { } }
    };
    if (o.dur) { g.gain.setValueAtTime(gain, t + Math.max(0.04, o.dur - 0.12)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur); osc.stop(t + o.dur + 0.02); osc.onended = () => { v.dead = true; live.delete(v); }; }
    live.add(v); return v;
  }
  function hush() { for (const v of [...live]) v.stop(); }

  /* =====================================================================
     GENRE-MATCH : écouter une évocation, lire la description, nommer le genre
     ===================================================================== */
  const PRESETS = {
    house: { bpm: 124, kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', syn: '..x...x...x...x.', play(s, t, spb) { if (s % 4 === 2) AUDIO.noteAt(t, 55 * (s === 14 ? 1.5 : 1), 0.18, 'sawtooth', 0.05); if (s === 6 || s === 14) for (const n of [0, 3, 7, 10]) AUDIO.noteAt(t, 220 * Math.pow(2, n / 12), 0.22, 'triangle', 0.035); } },
    techno: { bpm: 132, kick: 'x...x...x...x...', snare: '................', hat: 'xxxxxxxxxxxxxxxx', syn: '.xxx.xxx.xxx.xxx', play(s, t) { if (s % 4) AUDIO.noteAt(t, 41, 0.1, 'sawtooth', 0.04); if (s === 10) AUDIO.noteAt(t, 330, 0.08, 'square', 0.02); } },
    ambient: { bpm: 70, kick: '................', snare: '................', hat: '................', syn: 'x.....x...x.....', play(s, t) { if (s === 0) for (const n of [0, 7, 12, 16]) AUDIO.noteAt(t, 110 * Math.pow(2, n / 12), 3.4, 'sine', 0.05); if (s === 6) AUDIO.noteAt(t, 880, 1.4, 'triangle', 0.025); if (s === 10) AUDIO.noteAt(t, 660, 1.6, 'triangle', 0.02); } },
    dnb: { bpm: 172, kick: 'x.........x.....', snare: '....x..x....x...', hat: 'x.x.x.x.x.x.x.x.', syn: 'x.........x.....', play(s, t) { if (s === 0 || s === 10) AUDIO.noteAt(t, 41, 0.5, 'sine', 0.16); } },
    trance: { bpm: 138, kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', syn: 'xxxxxxxxxxxxxxxx', play(s, t) { const arp = [0, 3, 7, 12, 7, 3, 0, 3, 7, 12, 15, 12, 7, 3, 7, 12]; AUDIO.noteAt(t, 440 * Math.pow(2, arp[s] / 12), 0.1, 'sawtooth', 0.022); } },
    dubtechno: { bpm: 120, kick: 'x...x...x...x...', snare: '................', hat: '..x...x...x...x.', syn: '..x..x..x..x....', play(s, t) { const e = { 2: 1, 5: 0.55, 8: 0.3, 11: 0.16 }[s]; if (e) for (const n of [0, 3, 7, 10]) AUDIO.noteAt(t, 147 * Math.pow(2, n / 12), 0.3, 'triangle', 0.045 * e); } },
    generic: { bpm: 120, kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', syn: '................', play() { } }
  };
  const GENRE_INFO = {
    house: 'House : née à Chicago au milieu des années 80. Kick sur chaque temps, charley sur les contretemps, 118 à 128 BPM, voix et accords soul.',
    techno: 'Techno : née à Detroit dans les années 80. Machines, répétition hypnotique, peu de mélodie, 125 à 140 BPM.',
    ambient: 'Ambient : Brian Eno la définit en 1978. Pas de pulsation fixe, des nappes qui s\'étirent : une musique d\'atmosphère.',
    dnb: 'Jungle et drum and bass : Londres, début des années 90. Breaks de batterie découpés à 160-180 BPM sur une basse très grave.',
    trance: 'Trance : Allemagne, années 90. Montées, arpèges qui tournent, nappes planantes, 130 à 145 BPM.',
    dubtechno: 'Dub techno : Berlin, années 90 (Basic Channel). Accords étouffés noyés d\'écho : la techno croise le dub jamaïcain.',
    generic: ''
  };
  function presetKey(g) {
    const s = slug(g);
    if (s.includes('dub') && s.includes('techno')) return 'dubtechno';
    if (s.includes('house')) return 'house'; if (s.includes('techno')) return 'techno'; if (s.includes('ambient')) return 'ambient';
    if (s.includes('jungle') || s.includes('drum') || s.includes('dnb')) return 'dnb'; if (s.includes('trance')) return 'trance';
    return 'generic';
  }

  GAMES.def('genre-match', function (it) {
    const ch = challenge(it, 'genre-match'), P = ch.params || {};
    const pairs = (P.pairs || []).filter(p => p.genre);
    const n = Math.min(pairs.length, Number(P.rounds) || pairs.length);
    const rounds = K.shuffle(pairs).slice(0, n);
    const opts = K.shuffle(pairs.map(p => p.genre).concat(P.distractors || []).filter((g, i, a) => a.indexOf(g) === i));
    const need = needOf(P, ch, n);
    const panel = setup('Quel genre ?', C.pink);
    const cx = K.cx;
    let i = 0, res = [], pat = PRESETS.generic, playing = false, t0 = 0, sch = 0, answered = false, spin = 0;
    function start() { pat = PRESETS[presetKey(rounds[i].genre)]; playing = true; t0 = now() + 0.1; sch = 0; }
    function show() {
      answered = false; start();
      K.msg(`Extrait ${i + 1} / ${n} · écoute et lis : quel genre ?`);
      panel.innerHTML = '';
      const play = K.btn('■ Stop', () => { if (playing) { playing = false; play.textContent = '▶ Écouter'; } else { start(); play.textContent = '■ Stop'; } }, 'ghost');
      const box = choices(opts, g => g, (g, k) => pick(g, k, box));
      panel.append(quote(rounds[i].description || 'Écoute l\'évocation.'), box, row(play));
      if (!audioOk()) play.textContent = '▶ Écouter';
    }
    function pick(g, k, box) {
      const r = rounds[i], good = slug(g) === slug(r.genre);
      res[i] = good; answered = true;
      box.reveal(x => slug(x) === slug(r.genre), k);
      AUDIO.blip(good ? 'good' : 'bad');
      K.msg(good ? `Oui : ${r.genre}` : `C'était : ${r.genre}`);
      const info = GENRE_INFO[presetKey(r.genre)];
      const pr = panel.querySelector('.gbar'); if (pr) pr.remove();
      panel.append(qx((good ? '✓ ' : '✗ ') + esc(info || r.description)), row(K.btn(playing ? '■ Stop' : '▶ Écouter', function () { if (playing) { playing = false; this.textContent = '▶ Écouter'; } else { start(); this.textContent = '■ Stop'; } }, 'ghost'), K.btn(i < n - 1 ? 'Suivant ▶' : 'Résultat', next)));
    }
    function next() {
      if (i < n - 1) { i++; return show(); }
      playing = false;
      const ok = res.filter(Boolean).length;
      if (ok >= need) winX(it, `${ok} / ${n} genres reconnus : ton oreille sait classer.`);
      else loseX(it, `${ok} / ${n}. Il en faut ${need}. Écoute la pulsation : kick régulier, breaks, pas de beat du tout ?`, replay(it));
    }
    K.cur.key = e => { const k = +e.key - 1; if (!answered && k >= 0 && k < opts.length) pick(opts[k], k, panel.querySelector('.choices')); };
    K.cur.stop = hush;
    show();
    K.loop(dt => {
      const spb = 60 / pat.bpm / 4, tn = now();
      if (playing && AUDIO.ctx && audioOk()) while (t0 + sch * spb < tn + 0.15) {
        const s = sch % 16, t = t0 + sch * spb;
        if (pat.kick[s] === 'x') AUDIO.kickAt(t, 0.6); if (pat.snare[s] === 'x') AUDIO.clapAt(t); if (pat.hat[s] === 'x') AUDIO.hatAt(t);
        pat.play(s, t, spb); sch++;
      }
      const step = playing ? Math.floor((tn - t0) / spb) : -1, cs = step >= 0 ? step % 16 : -1;
      if (playing) spin += dt * pat.bpm / 60 * 1.6;
      K.bg('#160f24', '#24183a');
      pips(cx, 6, 5, res, n, i);
      K.txt(`${i + 1}/${n}`, 222, 3, C.mute, true);
      // platine
      const px = 50, py = 74;
      K.box(10, 34, 80, 80, '#2a2238');
      cx.fillStyle = C.dark; cx.beginPath(); cx.arc(px, py, 33, 0, 7); cx.fill();
      for (let r = 8; r < 33; r += 3) { cx.strokeStyle = r % 6 ? '#1d1729' : '#2a2238'; cx.beginPath(); cx.arc(px, py, r, 0, 7); cx.stroke(); }
      cx.fillStyle = C.violet; cx.beginPath(); cx.arc(px, py, 9, 0, 7); cx.fill();
      cx.fillStyle = C.cream; cx.fillRect(px - 1, py - 1, 2, 2);
      for (let k = 0; k < 2; k++) { const a = spin + k * Math.PI; cx.fillStyle = '#ffffff44'; cx.fillRect(Math.round(px + Math.cos(a) * 24), Math.round(py + Math.sin(a) * 24), 2, 2); }
      pline(cx, 84, 38, 80, 62, '#c9c2d6', 2); pline(cx, 80, 62, 70, 70, '#c9c2d6', 2); cx.fillStyle = C.cream; cx.fillRect(68, 69, 4, 3);
      // grille du motif
      const gx = 116, gy = 30, cw = 8, rows = [['KICK', pat.kick, C.pink], ['CAISSE', pat.snare, C.yellow], ['CHARLEY', pat.hat, C.cyan], ['SYNTHE', pat.syn, C.violet]];
      rows.forEach(([lab, s, col], ri) => {
        const y = gy + ri * 18;
        K.txt(lab, 96 - 0, y - 7, '#9a8aaa', true);
        for (let k = 0; k < 16; k++) {
          const on = s[k] === 'x', x = gx - 20 + k * cw;
          const lit = on && k === cs;
          cx.fillStyle = INK; cx.fillRect(x - 1, y - 1, cw - 1, 11);
          cx.fillStyle = on ? (lit ? C.cream : col + (cs >= 0 ? 'bb' : '88')) : (k % 4 === 0 ? '#3a3050' : '#2a2238');
          cx.fillRect(x, y, cw - 3, 9);
          if (k === cs) { cx.fillStyle = '#ffffff33'; cx.fillRect(x, y - 2, cw - 3, 13); }
        }
      });
      K.txt(`${pat.bpm} BPM`, 98, 110, C.cream);
      K.txt(playing ? 'LECTURE' : 'PAUSE', 98, 124, playing ? C.green : C.mute, true);
      // vu-mètre
      for (let k = 0; k < 8; k++) {
        const lv = playing ? Math.abs(Math.sin(tn * (3 + k) + k)) * (pat.kick[cs] === 'x' ? 1 : 0.6) : 0;
        for (let j = 0; j < 6; j++) { cx.fillStyle = j < lv * 6 ? (j > 4 ? C.red : j > 3 ? C.yellow : C.green) : '#2a2238'; cx.fillRect(176 + k * 9, 128 - j * 4, 7, 3); }
      }
    });
  }, { pitch: 'Un extrait joue, une description s\'affiche : retrouve le genre de musique électronique.', how: ['Écoute la pulsation et le tempo.', 'Regarde le motif sur la grille.', 'Choisis le genre parmi les propositions.'] });

  /* =====================================================================
     WAVEFORM : reconnaître une forme d'onde à l'oreille ou à l'œil
     ===================================================================== */
  const WAVES = ['sine', 'square', 'sawtooth', 'triangle'];
  const WAVE_L = { sine: 'Sinusoïde', square: 'Carrée', sawtooth: 'Dent de scie', triangle: 'Triangle' };
  const WAVE_X = { sine: 'Une seule fréquence, sans harmoniques : douce et ronde, comme un sifflement.', square: 'Seulement les harmoniques impaires : un son creux, nasal, très « jeu vidéo ».', sawtooth: 'Toutes les harmoniques : le son le plus brillant et riche, parfait à filtrer (basses, cordes).', triangle: 'Harmoniques impaires très faibles : un peu plus claire qu\'une sinusoïde, douce comme une flûte.' };
  const WAVE_ALIAS = { saw: 'sawtooth', 'dent-de-scie': 'sawtooth', sinus: 'sine', sinusoide: 'sine', carre: 'square', carree: 'square' };
  const waveOf = w => WAVE_ALIAS[slug(w)] || slug(w);
  const waveY = (w, ph) => { ph = ((ph % 1) + 1) % 1; return w === 'sine' ? Math.sin(ph * 2 * Math.PI) : w === 'square' ? (ph < 0.5 ? 1 : -1) : w === 'sawtooth' ? 1 - 2 * ph : (ph < 0.25 ? ph * 4 : ph < 0.75 ? 2 - ph * 4 : ph * 4 - 4); };
  const harm = (w, k) => w === 'sine' ? (k === 1 ? 1 : 0) : w === 'square' ? (k % 2 ? 1 / k : 0) : w === 'sawtooth' ? 1 / k : (k % 2 ? 1 / (k * k) : 0);
  function drawWave(cx, w, x0, y0, ww, hh, col, phase = 0, per = 2) {
    let py = null;
    for (let x = 0; x < ww; x++) {
      const y = Math.round(y0 + hh / 2 - waveY(w, x / ww * per + phase) * (hh / 2 - 2));
      if (py === null) py = y;
      cx.fillStyle = col; cx.fillRect(x0 + x, Math.min(py, y), 2, Math.abs(y - py) + 2);
      py = y;
    }
  }

  GAMES.def('waveform', function (it) {
    const ch = challenge(it, 'waveform'), P = ch.params || {};
    const shapes = (P.shapes || P.choices || WAVES).map(waveOf).filter(w => WAVES.includes(w));
    const ask = P.askBy || ['ear', 'picture'];
    let rounds;
    if (Array.isArray(P.rounds)) rounds = P.rounds.map((r, k) => ({ wave: waveOf(r.wave), freq: r.freq || r.frequencyHz || P.frequencyHz || 220, ask: r.askBy || ask[k % ask.length] }));
    else {
      const n = Number(P.rounds) || 8, pool = [];
      while (pool.length < n) pool.push(...K.shuffle(shapes));
      rounds = pool.slice(0, n).map((w, k) => ({ wave: w, freq: P.frequencyHz || 220, ask: ask[k % ask.length] }));
    }
    const n = rounds.length, need = needOf(P, ch, n);
    const panel = setup('Formes d\'onde', C.cyan);
    const cx = K.cx;
    let i = 0, res = [], answered = false, sound = 0, playRow = null;
    function listen() { const r = rounds[i]; hush(); voice({ wave: r.wave, freq: r.freq, gain: r.wave === 'square' || r.wave === 'sawtooth' ? 0.07 : 0.14, dur: 1.4 }); sound = 1.4; }
    function show() {
      answered = false; playRow = null; const r = rounds[i], ear = r.ask !== 'picture';
      K.msg(`Manche ${i + 1} / ${n} · ${ear ? 'à l\'oreille' : 'à l\'œil'} : quelle forme d'onde ?`);
      panel.innerHTML = '';
      const box = choices(shapes, w => WAVE_L[w], (w, k) => pick(w, k, box));
      panel.append(box);
      if (ear) { panel.append(playRow = row(K.btn('▶ Écouter', listen))); if (audioOk()) listen(); else K.msg(`Manche ${i + 1} / ${n} · son coupé : l'onde s'affiche`); }
    }
    function pick(w, k, box) {
      const r = rounds[i], good = w === r.wave;
      res[i] = good; answered = true; box.reveal(x => x === r.wave, k); if (playRow) playRow.remove();
      AUDIO.blip(good ? 'good' : 'bad');
      K.msg(good ? `Oui : ${WAVE_L[r.wave].toLowerCase()}` : `C'était : ${WAVE_L[r.wave].toLowerCase()}`);
      panel.append(qx((good ? '✓ ' : '✗ ') + esc(WAVE_X[r.wave])), row(K.btn('▶ Réécouter', listen, 'ghost'), K.btn(i < n - 1 ? 'Suivante ▶' : 'Résultat', next)));
    }
    function next() {
      hush();
      if (i < n - 1) { i++; return show(); }
      const ok = res.filter(Boolean).length;
      if (ok >= need) winX(it, `${ok} / ${n} formes reconnues : tu entends les harmoniques.`);
      else loseX(it, `${ok} / ${n}. Il en faut ${need}. Douce = sinus ou triangle, creuse = carrée, brillante = dent de scie.`, replay(it));
    }
    K.cur.key = e => { const k = +e.key - 1; if (!answered && k >= 0 && k < shapes.length) pick(shapes[k], k, panel.querySelector('.choices')); if (e.key === ' ') { e.preventDefault(); if (rounds[i].ask !== 'picture') listen(); } };
    K.cur.stop = hush;
    show();
    K.loop((dt, T) => {
      sound = Math.max(0, sound - dt);
      const r = rounds[i], visible = answered || r.ask === 'picture' || !audioOk();
      K.bg('#0d1a1a', '#14101c');
      pips(cx, 6, 5, res, n, i);
      const mode = r.ask === 'picture' ? 'REGARDE' : 'ECOUTE'; K.txt(mode, 250 - txtW(mode, true), 5, r.ask === 'picture' ? C.yellow : C.cyan, true);
      // oscilloscope
      const ox = 8, oy = 15, ow = 240, oh = answered ? 78 : 122;
      K.box(ox, oy, ow, oh, '#06140f');
      cx.fillStyle = '#123227'; for (let x = ox + 20; x < ox + ow; x += 20) cx.fillRect(x, oy, 1, oh); for (let y = oy + 13; y < oy + oh; y += 13) cx.fillRect(ox, y, ow, 1);
      cx.fillStyle = '#1e5a44'; cx.fillRect(ox, oy + (oh >> 1), ow, 1);
      if (visible) {
        drawWave(cx, r.wave, ox + 4, oy + 6, ow - 8, oh - 12, '#2bd98f55', T * 0.25 - 0.01, 2);
        drawWave(cx, r.wave, ox + 4, oy + 6, ow - 8, oh - 12, C.green, T * 0.25, 2);
      } else {
        // mystère : la trace tremble pendant le son
        let py = null;
        for (let x = 0; x < ow - 8; x++) { const y = Math.round(oy + oh / 2 + (sound > 0 ? Math.sin(x * 0.7 + T * 30) * 3 * Math.random() : 0)); cx.fillStyle = C.green; cx.fillRect(ox + 4 + x, py == null ? y : Math.min(py, y), 1, py == null ? 1 : Math.abs(y - py) + 1); py = y; }
        // haut-parleur
        const sx = 112, sy = oy + 22;
        K.txt('?', sx + 30, sy + 5, C.cream); cx.fillStyle = C.cyan; cx.fillRect(sx, sy + 4, 5, 8); cx.beginPath(); cx.moveTo(sx + 5, sy + 4); cx.lineTo(sx + 12, sy - 2); cx.lineTo(sx + 12, sy + 18); cx.lineTo(sx + 5, sy + 12); cx.fill();
        if (sound > 0) for (let k = 1; k <= 3; k++) { cx.strokeStyle = `rgba(82,242,255,${(0.9 - k * 0.2) * (0.5 + 0.5 * Math.sin(T * 12 - k))})`; cx.beginPath(); cx.arc(sx + 12, sy + 8, 4 + k * 5, -0.7, 0.7); cx.stroke(); }
        txtC(audioOk() ? 'ECOUTE ET CHOISIS' : 'SON COUPE', 128, oy + 92, C.mute, true);
      }
      if (answered) {
        // spectre : les harmoniques
        K.txt('HARMONIQUES', 8, 99, C.mute, true);
        for (let k = 1; k <= 12; k++) { const a = harm(r.wave, k), hh = Math.round(Math.sqrt(a) * 36); const x = 106 + (k - 1) * 12; cx.fillStyle = '#2a2238'; cx.fillRect(x, 102, 8, 36); if (hh) { cx.fillStyle = k === 1 ? C.yellow : C.cyan; cx.fillRect(x, 138 - hh, 8, hh); } }
        K.txt(WAVE_L[r.wave].toUpperCase(), 8, 110, C.green);
        K.txt(`${r.freq} HZ`, 8, 124, C.mute, true);
      }
    });
  }, { pitch: 'Sinus, carré, dent de scie, triangle : reconnais les formes d\'onde à l\'oreille et à l\'œil.', how: ['Écoute le son ou observe l\'oscilloscope.', 'Choisis la forme d\'onde.', 'Regarde ses harmoniques après chaque réponse.'] });

  /* =====================================================================
     FILTER-SWEEP : retrouver une fréquence de coupure à l'oreille
     ===================================================================== */
  const F0 = 50, F1 = 10000;
  const fx = (f, x0, w) => x0 + Math.log(f / F0) / Math.log(F1 / F0) * w;
  const xf = (t) => Math.round(F0 * Math.pow(F1 / F0, t));
  function lpMag(f, fc, qlin) { const r = f / fc; return 1 / Math.sqrt((1 - r * r) ** 2 + (r / qlin) ** 2); }

  GAMES.def('filter-sweep', function (it) {
    const ch = challenge(it, 'filter-sweep'), P = ch.params || {};
    const src = P.source || {};
    let rounds = Array.isArray(P.rounds) ? P.rounds.map(r => ({ target: Number(r.targetHz || r.targetCutoffHz) })) : [{ target: Number(P.targetCutoffHz || P.targetHz) || 800 }];
    let pass = null;
    if (free(it) && rounds.length === 1) { const pool = K.shuffle([300, 450, 1500, 2500, 4000].filter(f => Math.abs(Math.log2(f / rounds[0].target)) > 0.9)); rounds.push({ target: pool[0] }, { target: pool.find(f => Math.abs(Math.log2(f / pool[0])) > 0.9) || pool[1] }); pass = 2; }
    const wave = waveOf(src.wave || 'saw'), base = src.frequencyHz || 110, tol = Number(P.toleranceOct || P.toleranceOctaves) || 0.5, tries = Number(P.attempts) || 1;
    const res = Number(P.resonance) || 0, qdb = res * 12, qlin = Math.max(0.707, Math.pow(10, qdb / 20));
    const n = rounds.length, need = pass || needOf(P, ch, n);
    const panel = setup('Le filtre passe-bas', C.violet);
    const cx = K.cx;
    let i = 0, results = [], val = 0.75, left = tries, done = false, mine = null, ghost = !audioOk(), flash = 0, last = null;
    const hz = () => xf(val);
    function setVal(v) { val = clamp(v, 0, 1); if (sl) sl.value = val; if (mine && mine.filt) mine.filt.frequency.setTargetAtTime(hz(), AUDIO.ctx.currentTime, 0.03); }
    function target() { stopMine(); voice({ wave, freq: base, cutoff: rounds[i].target, q: qdb, gain: 0.11, dur: 1.8 }); flash = 1.8; }
    function stopMine() { if (mine) { mine.stop(); mine = null; } if (mb) mb.textContent = '▶ Mon réglage'; }
    function toggleMine() { if (mine) return stopMine(); hush(); mine = voice({ wave, freq: base, cutoff: hz(), q: qdb, gain: 0.11 }); if (mine) mb.textContent = '■ Mon réglage'; }
    let sl, mb;
    function show() {
      done = false; left = tries; last = null; val = rounds[i].target > 1500 ? 0.35 : 0.9;
      K.msg(`${n > 1 ? `Manche ${i + 1} / ${n} · ` : ''}écoute la cible, puis règle ton filtre.`);
      panel.innerHTML = '';
      sl = h('input', { type: 'range', min: 0, max: 1, step: 0.002, value: val, class: 'slider', oninput: e => setVal(+e.target.value) });
      mb = K.btn('▶ Mon réglage', toggleMine, 'ghost');
      panel.append(row(h('span', { class: 'px' }, 'COUPURE'), sl), row(K.btn('▶ Cible', target, 'ghost'), mb, K.btn('Valider', validate)));
      if (audioOk()) target(); else K.msg('Son coupé : aligne ta courbe sur la courbe jaune.');
    }
    function validate() {
      if (done) return;
      const f = hz(), oct = Math.log2(f / rounds[i].target), ok = Math.abs(oct) <= tol;
      left--; last = f; flash = 0;
      if (ok || left <= 0) {
        done = true; ghost = true; results[i] = ok; stopMine();
        AUDIO.blip(ok ? 'good' : 'bad');
        K.msg(ok ? `Juste : ${f} Hz pour ${rounds[i].target} Hz visés.` : `La cible était ${rounds[i].target} Hz.`);
        panel.innerHTML = '';
        panel.append(qx((ok ? '✓ ' : '✗ ') + `Un passe-bas laisse passer les graves et coupe les harmoniques au-dessus de la fréquence de coupure. Fermer le filtre assombrit, l'ouvrir rend la brillance. La résonance fait chanter la fréquence de coupure. Tolérance : ${tol === 0.5 ? 'une demi-octave' : tol + ' octave'}.`),
          row(K.btn('▶ Cible', target, 'ghost'), K.btn(i < n - 1 ? 'Manche suivante ▶' : 'Résultat', next)));
      } else {
        AUDIO.blip('bad'); const show2 = tries - left >= 2; if (show2) ghost = true;
        K.msg(`${oct > 0 ? 'Trop brillant : ferme' : 'Trop sombre : ouvre'} le filtre. Encore ${left} essai${left > 1 ? 's' : ''}.${show2 ? ' La cible s\'affiche en jaune.' : ''}`);
      }
    }
    function next() {
      hush();
      if (i < n - 1) { i++; ghost = !audioOk(); return show(); }
      const ok = results.filter(Boolean).length;
      if (ok >= need) winX(it, n > 1 ? `${ok} / ${n} filtres réglés à l'oreille.` : 'Fréquence trouvée : tu entends où le filtre coupe.');
      else loseX(it, n > 1 ? `${ok} / ${n}. Il en faut ${need}.` : 'Pas cette fois. Compare la brillance : plus le son est sourd, plus la coupure est basse.', replay(it));
    }
    let drag = false;
    const gx = 22, gw = 226, gy = 14, gh = 96;
    K.cv.onpointerdown = e => { if (done) return; drag = true; setVal((canvasPos(e).x - gx) / gw); };
    K.cv.onpointermove = e => { if (drag && !done) setVal((canvasPos(e).x - gx) / gw); };
    K.cv.onpointerup = K.cv.onpointerleave = () => { drag = false; };
    K.cur.key = e => { if (e.key === 'ArrowLeft') setVal(val - 0.01); if (e.key === 'ArrowRight') setVal(val + 0.01); if (e.key === 'Enter') validate(); if (e.key === ' ') { e.preventDefault(); toggleMine(); } if (e.key === 't') target(); };
    K.cur.stop = hush;
    show();
    const dbY = db => gy + 6 + clamp(-db, 0, 42) / 42 * (gh - 10);
    K.loop((dt, T) => {
      flash = Math.max(0, flash - dt);
      const tg = rounds[i].target, f = hz();
      K.bg('#120d20', '#1c1430');
      K.box(gx, gy, gw, gh, '#0b0912');
      // grille : octaves et dB
      for (const g of [100, 200, 500, 1000, 2000, 5000, 10000]) { const x = Math.round(fx(g, gx, gw)); cx.fillStyle = '#211a30'; cx.fillRect(x, gy, 1, gh); }
      for (let d = 0; d <= 36; d += 12) { cx.fillStyle = '#211a30'; cx.fillRect(gx, Math.round(dbY(-d)), gw, 1); }
      for (const [g, l] of [[100, '100'], [1000, '1K'], [10000, '10K']]) K.txt(l, Math.round(fx(g, gx, gw)) - (g === 10000 ? 10 : 2), gy + gh + 3, C.mute, true);
      K.txt('HZ', 2, gy + gh + 3, C.mute, true); K.txt('DB', 2, gy + 2, C.mute, true);
      // tolérance et cible
      if (ghost) {
        const a = fx(tg / Math.pow(2, tol), gx, gw), b = fx(tg * Math.pow(2, tol), gx, gw);
        cx.fillStyle = done ? '#7cc46a22' : '#ffd84f14'; cx.fillRect(Math.round(a), gy, Math.round(b - a), gh);
      }
      // harmoniques de la source à travers le filtre
      for (let k = 1; base * k < F1; k++) {
        const fr = base * k, amp = harm(wave === 'sine' ? 'sine' : wave, k) || (wave === 'square' || wave === 'triangle' ? 0 : 0);
        if (!amp) continue;
        const g = amp * lpMag(fr, f, qlin), db = 20 * Math.log10(g), x = Math.round(fx(fr, gx, gw)), y = Math.round(dbY(db));
        cx.fillStyle = fr > f ? '#52f2ff55' : C.cyan; cx.fillRect(x, y, 1, gy + gh - y);
      }
      // courbes
      const curve = (fc, col, dash) => { let py = null; for (let x = 0; x < gw; x++) { const fr = F0 * Math.pow(F1 / F0, x / gw), y = Math.round(dbY(20 * Math.log10(lpMag(fr, fc, qlin)))); if (!dash || (x >> 2) % 2 === 0) { cx.fillStyle = col; cx.fillRect(gx + x, py == null ? y : Math.min(py, y), 1, py == null ? 2 : Math.abs(y - py) + 2); } py = y; } };
      for (let x = 0; x < gw; x += 1) { const fr = F0 * Math.pow(F1 / F0, x / gw), y = Math.round(dbY(20 * Math.log10(lpMag(fr, f, qlin)))); cx.fillStyle = '#ff4fa012'; cx.fillRect(gx + x, y, 1, gy + gh - y); }
      if (ghost) curve(tg, C.yellow, true);
      curve(f, C.pink, false);
      const mx = Math.round(fx(f, gx, gw)); cx.fillStyle = C.pink; cx.fillRect(mx, gy, 1, gh); cx.fillRect(mx - 2, gy + gh - 3, 5, 3);
      if (last && !done) { const lx = Math.round(fx(last, gx, gw)); pline(cx, lx, gy, lx, gy + gh, '#ff4fa066', 1, 2); }
      // lecture
      K.txt(`${f >= 1000 ? (f / 1000).toFixed(1) + ' K' : f + ' '}HZ`, 30, 124, C.pink);
      K.txt(done || ghost ? `CIBLE ${tg >= 1000 ? (tg / 1000).toFixed(1) + ' K' : tg + ' '}HZ` : 'CIBLE ?', 120, 124, C.yellow);
      if (!done) for (let k = 0; k < tries; k++) { cx.fillStyle = k < left ? C.violet : '#3a3050'; cx.fillRect(232 + k * 6 - (tries - 1) * 6, 126, 4, 4); }
      if (n > 1) pips(cx, 30, 3, results, n, i);
      if (flash > 0) K.txt('LECTURE DE LA CIBLE', gx + gw - txtW('LECTURE DE LA CIBLE', true) - 3, gy + 3, Math.sin(T * 10) > 0 ? C.yellow : '#8a7a3a', true);
      else if (mine) K.txt('TON REGLAGE', gx + gw - txtW('TON REGLAGE', true) - 3, gy + 3, C.pink, true);
    });
  }, { pitch: 'Une dent de scie traverse un filtre passe-bas : règle la coupure pour obtenir le son demandé.', how: ['Écoute la cible.', 'Glisse le curseur : à gauche plus sourd, à droite plus brillant.', 'Compare avec « Mon réglage », puis valide.'] });

  /* =====================================================================
     TAP-TEMPO : tempo d'un morceau (params min/max, comportement d'origine)
     ou cadence de foulée en manches (params.rounds : targetBpm, tolerance, taps)
     ===================================================================== */
  function tapBpm(taps, minTaps) {
    taps = taps.slice().sort((a, b) => a - b);
    if (taps.length < (minTaps || 4)) return null;
    const iv = []; for (let k = 1; k < taps.length; k++) iv.push(taps[k] - taps[k - 1]);
    const s = iv.slice().sort((a, b) => a - b), m = s.length >> 1, med = s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
    const kept = iv.filter(x => Math.abs(x - med) <= 0.3 * med);
    return kept.length ? 60 / (kept.reduce((a, x) => a + x, 0) / kept.length) : null;
  }
  function tapMusic(it) {
    /* comportement d'origine de games.js, à l'identique */
    K.open('Taper le tempo', '#a66bff');
    const cx = K.cx, txt = K.txt;
    const p = (it.data && it.data.params) || {};
    const bpm = Math.round(K.rnd(p.min || 96, p.max || 140));
    let taps = [], est = 0, t0 = AUDIO.ctx ? AUDIO.ctx.currentTime + 0.3 : 0, sch = 0;
    K.msg('Tape sur le gros bouton au rythme du kick, au moins 8 fois.');
    const tap = K.btn('TAP', () => { const n = performance.now() / 1000; taps.push(n); if (taps.length > 12) taps.shift(); if (taps.length > 3) { const iv = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); est = 60 / iv; } flash = 1; }); tap.style.flex = '1'; tap.style.fontSize = '22px';
    const val = K.btn('Valider', () => { if (taps.length < 8) { K.msg('Encore quelques taps…'); return; } if (Math.abs(est - bpm) <= 3) K.win(it, `${Math.round(est)} BPM estimés, ${bpm} réels : tu as l'oreille.`); else K.lose(it, `${Math.round(est)} estimés pour ${bpm} réels. Tape sur chaque kick, sans accélérer.`, () => { K.close(); GAMES.play(it); }); }, 'ghost');
    K.ctrl.append(tap, val);
    let flash = 0;
    K.cur.key = e => { if (e.key === ' ') { e.preventDefault(); tap.click(); } if (e.key === 'Enter') val.click(); };
    K.loop((dt, T) => {
      if (AUDIO.ctx) while (t0 + sch * 60 / bpm < AUDIO.ctx.currentTime + 0.2) { AUDIO.kickAt(t0 + sch * 60 / bpm, 0.7); if (sch % 2) AUDIO.clapAt(t0 + sch * 60 / bpm); sch++; }
      flash = Math.max(0, flash - dt * 4);
      K.bg('#140f22', '#2a1d3f');
      const ph = AUDIO.ctx ? ((AUDIO.ctx.currentTime - t0) * bpm / 60) % 1 : (T * bpm / 60) % 1;
      const r = 20 + (1 - ph) * 10 * (ph < 0.3 ? 1 : 0);
      cx.fillStyle = '#ff4fa0'; cx.beginPath(); cx.arc(70, 72, r, 0, 7); cx.fill();
      cx.fillStyle = `rgba(255,246,232,${flash})`; cx.beginPath(); cx.arc(70, 72, 30, 0, 7); cx.fill();
      txt(taps.length > 3 ? `${Math.round(est)}` : '---', 150, 54, '#fff6e8'); txt('BPM ESTIMÉS', 150, 70, '#a66bff', true);
      txt(`${taps.length} TAPS`, 150, 84, '#7a6a8a', true);
    });
  }
  function drawRunner(cx, x, y, pose, col) {
    const skin = '#f3d2b6', leg = (hx, hy, kx, ky, fx_, fy) => { pline(cx, hx, hy, kx, ky, skin, 2); pline(cx, kx, ky, fx_, fy, skin, 2); cx.fillStyle = C.cream; cx.fillRect(fx_ - 1, fy, 4, 2); };
    const a = pose ? 1 : -1;
    leg(x, y - 10, x + 3 * a, y - 5, x + 6 * a, y - 1);
    leg(x, y - 10, x - 2 * a, y - 5, x - 5 * a, y - 3);
    cx.fillStyle = '#26406a'; cx.fillRect(x - 2, y - 12, 5, 4);
    cx.fillStyle = col; cx.fillRect(x - 2, y - 20, 5, 9);
    pline(cx, x, y - 18, x + 4 * -a, y - 14, skin, 2); pline(cx, x + 1, y - 18, x + 4 * a, y - 15, skin, 2);
    cx.fillStyle = skin; cx.fillRect(x - 1, y - 25, 4, 5);
    cx.fillStyle = C.cyan; cx.fillRect(x - 2, y - 26, 6, 2);
  }
  function tapRounds(it, ch) {
    const P = ch.params, rounds = P.rounds.map(r => ({ label: r.label || '', bpm: Number(r.targetBpm || r.bpm), tol: Number(r.tolerance || P.tolerance) || 6, taps: Number(r.taps || r.minTaps || P.minTaps) || 16 }));
    const n = rounds.length, need = needOf(P, ch, n);
    const panel = setup('Cadence de foulée', C.orange);
    const cx = K.cx;
    let i = 0, res = [], bpms = [], taps = [], pose = 0, flash = 0, demo = [], scroll = 0, est = null, done = false, prints = [];
    function demoPlay() {
      const r = rounds[i], t = now() + 0.15; demo = [];
      for (let k = 0; k < 8; k++) { const tk = t + k * 60 / r.bpm; demo.push(tk); if (AUDIO.ctx) AUDIO.tick(tk, k % 2 === 0); }
    }
    function show() {
      const r = rounds[i]; taps = []; est = null; done = false; prints = [];
      K.msg(`${n > 1 ? `Manche ${i + 1} / ${n} · ` : ''}${r.label} : écoute 8 repères, puis tape chaque pas.`);
      panel.innerHTML = '';
      const pad = K.btn('PAS', hit); pad.style.flex = '1'; pad.style.fontSize = '22px'; pad.style.justifyContent = 'center'; pad.style.minHeight = '58px';
      pad.onpointerdown = e => { e.preventDefault(); hit(); }; pad.onclick = e => e.preventDefault();
      panel.append(row(pad), row(K.btn(`▶ ${r.bpm} pas/min`, demoPlay, 'ghost'), K.btn('↺ Recommencer', () => { taps = []; est = null; prints = []; }, 'ghost')));
      if (P.instruction && i === 0) panel.append(qx(esc(P.instruction)));
      demoPlay();
    }
    function hit() {
      if (done) return;
      const r = rounds[i], t = performance.now() / 1000;
      taps.push(t); pose ^= 1; flash = 1; prints.push({ x: 52 + pose * 8, side: pose });
      if (AUDIO.ctx) AUDIO.tick(AUDIO.ctx.currentTime, false);
      est = tapBpm(taps, 4);
      if (taps.length >= r.taps) finish();
    }
    function finish() {
      const r = rounds[i]; done = true;
      const b = tapBpm(taps, 4) || 0, ok = Math.abs(b - r.bpm) <= r.tol;
      res[i] = ok; bpms[i] = b; AUDIO.blip(ok ? 'good' : 'bad');
      K.msg(`${r.label || 'Manche'} : ${Math.round(b)} pas/min pour ${r.bpm} visés (± ${r.tol}).`);
      panel.innerHTML = '';
      panel.append(qx((ok ? '✓ Régulier et dans la cible.' : b > r.bpm ? '✗ Trop rapide : raccourcis moins, pose le pied sous toi sans te presser.' : '✗ Trop lent : des pas plus courts et plus fréquents.') + ' Une cadence plus élevée à allure égale veut dire des foulées plus courtes : moins d\'impact à chaque pas.'),
        row(K.btn(i < n - 1 ? 'Manche suivante ▶' : 'Résultat', next)));
    }
    function next() {
      if (i < n - 1) { i++; return show(); }
      const ok = res.filter(Boolean).length;
      if (ok >= need) winX(it, `${ok} / ${n} cadences tenues : tu sens ta foulée.`, P.note ? esc(P.note) : '');
      else loseX(it, `${ok} / ${n}. Il en faut ${need}. Écoute les repères, puis garde le même rythme sans accélérer.`, replay(it), P.note ? esc(P.note) : '');
    }
    K.cur.key = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) hit(); } };
    show();
    K.loop((dt, T) => {
      const r = rounds[i], tn = now();
      flash = Math.max(0, flash - dt * 5);
      const speed = (est || (demo.some(t => t > tn - 0.5 && t < tn + 0.5) ? r.bpm : 0)) * 0.45;
      scroll += dt * speed;
      for (const p of prints) p.x -= dt * speed;
      prints = prints.filter(p => p.x > -4);
      // décor : ciel, montagnes, sentier sur toute la largeur
      K.bg('#1a1030', '#3a2240');
      cx.fillStyle = '#ffd84f33'; cx.beginPath(); cx.arc(112, 30, 9, 0, 7); cx.fill();
      cx.fillStyle = '#2a1d44'; for (let x = 0; x < W; x++) { const y = 66 - Math.abs(((x + scroll * 0.1) % 70) - 35) * 0.8; cx.fillRect(x, Math.round(y), 1, 120 - y); }
      cx.fillStyle = '#33244c'; for (let x = 0; x < W; x++) { const y = 88 - Math.abs(((x * 1.3 + scroll * 0.3) % 50) - 25) * 0.5; cx.fillRect(x, Math.round(y), 1, 120 - y); }
      cx.fillStyle = '#3c2a4a'; cx.fillRect(0, 112, W, 32);
      cx.fillStyle = '#5a3f4a'; cx.fillRect(0, 112, W, 2);
      for (let k = 0; k < 16; k++) { const x = ((k * 23 - scroll) % 270 + 270) % 270 - 8; cx.fillStyle = '#6a5060'; cx.fillRect(Math.round(x), 118 + (k * 7) % 22, 3, 2); }
      for (const p of prints) { cx.fillStyle = '#9a7a8a'; cx.fillRect(Math.round(p.x), p.side ? 115 : 118, 5, 2); }
      // titre, manches, repères de démo
      K.txt(r.label.toUpperCase(), 8, 4, C.cream, true);
      if (n > 1) pips(cx, 12 + txtW(r.label.toUpperCase(), true), 4, res, n, i);
      const db = demo.findIndex(t => tn < t + 0.12);
      K.txt('REPERES', 8, 14, C.mute, true);
      demo.forEach((t, k) => { const on = tn >= t && tn < t + 0.15; cx.fillStyle = on ? C.yellow : tn > t ? '#6a5a3a' : '#3a3050'; cx.fillRect(38 + k * 7, 14, 5, 5); });
      const demoPose = db >= 0 && tn >= demo[0] ? db % 2 : pose;
      const inDemo = demo.length && tn < demo[demo.length - 1] + 0.3 && tn >= demo[0];
      cx.save(); cx.translate(54, 113); cx.scale(2, 2); drawRunner(cx, 0, 0, inDemo ? demoPose : pose, C.orange); cx.restore();
      if (flash > 0) { cx.fillStyle = `rgba(255,216,79,${flash * 0.7})`; cx.fillRect(42, 112, 26, 2); }
      // cadran de cadence
      const dx = 190, dy = 66, R = 40, lo = Math.min(140, r.bpm - 30), hi = Math.max(200, r.bpm + 30);
      K.box(dx - R - 10, 6, 2 * R + 20, 104, '#0b0912');
      for (let v = lo; v <= hi; v += 1) {
        const a = Math.PI + (v - lo) / (hi - lo) * Math.PI, good = Math.abs(v - r.bpm) <= r.tol;
        cx.fillStyle = good ? C.green : v % 10 === 0 ? '#6a5a7a' : '#3a3050';
        cx.fillRect(Math.round(dx + Math.cos(a) * R) - 1, Math.round(dy + Math.sin(a) * R) - 1, good ? 3 : 2, good ? 3 : 2);
      }
      K.txt(String(lo), dx - R - 4, dy + 4, C.mute, true); K.txt(String(hi), dx + R - 8, dy + 4, C.mute, true);
      if (est) { const a = Math.PI + clamp((est - lo) / (hi - lo), 0, 1) * Math.PI; pline(cx, dx, dy, dx + Math.cos(a) * (R - 6), dy + Math.sin(a) * (R - 6), Math.abs(est - r.bpm) <= r.tol ? C.green : C.pink, 2); }
      cx.fillStyle = C.cream; cx.fillRect(dx - 2, dy - 2, 4, 4);
      txtC(`CIBLE ${r.bpm}`, dx, 10, C.yellow, true);
      txtC(est ? String(Math.round(est)) : '---', dx, dy + 12, est ? (Math.abs(est - r.bpm) <= r.tol ? C.green : C.cream) : C.mute);
      txtC('PAS/MIN', dx, dy + 23, C.mute, true);
      // compteur
      K.box(dx - R, 96, 2 * R, 6, '#2a2238'); cx.fillStyle = C.orange; cx.fillRect(dx - R, 96, Math.round(2 * R * Math.min(1, taps.length / r.taps)), 6);
      txtC(`${taps.length} / ${r.taps} PAS`, dx, 104, C.cream, true);
    });
  }
  GAMES.def('tap-tempo', function (it) {
    const ch = it.data && it.data.params ? it.data : (allChallenges('tap-tempo').find(x => x.node === it.node) || {}).ch;
    if (ch && ch.params && Array.isArray(ch.params.rounds)) return tapRounds(it, clone(ch));
    return tapMusic(it);
  }, { pitch: 'Tape en rythme : le tempo d\'un morceau, ou la cadence de ta foulée.', how: ['Écoute les repères.', 'Tape à chaque temps (ou à chaque pas), sans accélérer.', 'Le cadran montre ta mesure.'] });

  /* =====================================================================
     CONTOUR-READ : lire les courbes de niveau (pentes comparées ou formes)
     ===================================================================== */
  const RELIEF = {
    cone: (x, y) => Math.exp(-(x * x + y * y) / 0.28),
    saddle: (x, y) => Math.exp(-((x - 0.5) ** 2 + y * y) / 0.13) + Math.exp(-((x + 0.5) ** 2 + y * y) / 0.13) * 0.92 + 0.12 * (1 - Math.abs(y)),
    valley: (x, y) => 0.42 * (1 - y) / 2 + 0.75 * Math.sqrt(x * x + 0.004) * (0.55 + 0.45 * (1 - y) / 2),
    ridge: (x, y) => (1 - 0.45 * y * y - 0.1 * y) * Math.exp(-((x / 0.24) ** 2)),
    spur: (x, y) => 0.5 * (1 - y) / 2 + 0.45 * Math.exp(-(x * x) / 0.06) * (0.4 + 0.6 * (1 - y) / 2) * (y > 0.85 ? 0 : 1) * 1 + 0.05
  };
  function reliefImage(formula, size, eq, peak) {
    const f = RELIEF[formula] || RELIEF.cone, z = [];
    let mx = -1e9, mn = 1e9;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const v = f(x / (size - 1) * 2 - 1, y / (size - 1) * 2 - 1); z.push(v); mx = Math.max(mx, v); mn = Math.min(mn, v); }
    const alt = z.map(v => (v - mn) / (mx - mn) * peak);
    const band = alt.map(a => Math.floor(a / eq));
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const g = c.getContext('2d'), img = g.createImageData(size, size), maxB = Math.floor(peak / eq);
    const lo = [14, 34, 30], hi = [110, 140, 74];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const k = y * size + x, b = band[k], t = b / Math.max(1, maxB);
      let col = lo.map((v, j) => Math.round(v + (hi[j] - v) * t));
      const edge = (x < size - 1 && band[k + 1] !== b) || (y < size - 1 && band[k + size] !== b);
      if (edge) { const lvl = Math.max(b, x < size - 1 ? band[k + 1] : 0, y < size - 1 ? band[k + size] : 0); col = lvl % 5 === 0 ? [255, 216, 79] : [255, 143, 58]; }
      img.data[k * 4] = col[0]; img.data[k * 4 + 1] = col[1]; img.data[k * 4 + 2] = col[2]; img.data[k * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return { canvas: c, alt, size };
  }

  GAMES.def('contour-read', function (it) {
    const ch = challenge(it, 'contour-read'), P = ch.params || {};
    const eq = P.equidistanceM || 10;
    let rounds;
    if (Array.isArray(P.questions)) rounds = P.questions.map(q => ({ kind: 'routes', q: q.prompt || q.q, routes: q.routes, answer: q.answer, explain: q.explain }));
    else if (Array.isArray(P.profiles)) rounds = K.shuffle(P.profiles).map(p => ({ kind: 'shape', q: 'Quelle forme de relief ?', p, answer: p.id }));
    else rounds = [];
    const n = rounds.length, need = needOf(P, ch, n);
    const panel = setup('Courbes de niveau', C.orange);
    const cx = K.cx;
    let i = 0, res = [], answered = false, img = null;
    function show() {
      answered = false; const r = rounds[i];
      K.msg(`Carte ${i + 1} / ${n} · ${r.q}`);
      panel.innerHTML = '';
      if (r.kind === 'shape') {
        img = reliefImage(r.p.formula, 112, eq, r.p.peakM || 80);
        const list = P.profiles;
        const box = choices(list, p => p.label, (p, k) => pick(p.id, k, box), 2);
        panel.append(box);
      } else {
        const box = choices(r.routes, x => 'Itinéraire ' + x.id, (x, k) => pick(x.id, k, box), 3);
        panel.append(box);
      }
    }
    function pick(v, k, box) {
      const r = rounds[i], good = slug(v) === slug(r.answer);
      res[i] = good; answered = true;
      box.reveal(x => slug(x.id) === slug(r.answer), k);
      AUDIO.blip(good ? 'good' : 'bad');
      const ex = r.kind === 'shape' ? `${r.p.label} : ${r.p.hint || ''}. Regarde la coupe : les courbes serrées marquent la pente raide.` : (r.explain || '') + ' Pente = dénivelé ÷ distance : courbes franchies × équidistance, divisé par la longueur.';
      K.msg(good ? 'Bien lu !' : `Réponse : ${r.kind === 'shape' ? r.p.label : 'itinéraire ' + r.answer}`);
      panel.append(qx((good ? '✓ ' : '✗ ') + esc(ex)), row(K.btn(i < n - 1 ? 'Carte suivante ▶' : 'Résultat', next)));
    }
    function next() {
      if (i < n - 1) { i++; return show(); }
      const ok = res.filter(Boolean).length;
      if (ok >= need) winX(it, `${ok} / ${n} cartes bien lues : le relief n'a plus de secret.`);
      else loseX(it, `${ok} / ${n}. Il en faut ${need}. Courbes serrées = pente raide ; fermées = sommet ; en V vers l'amont = vallon.`, replay(it));
    }
    K.cur.key = e => { const k = +e.key - 1, box = panel.querySelector('.choices'); if (!answered && box && box.btns[k]) box.btns[k].click(); };
    show();
    const RC = [C.pink, C.cyan, C.yellow, C.violet];
    K.loop((dt, T) => {
      const r = rounds[i];
      K.bg('#0f1a16', '#14101c');
      pips(cx, 6, 4, res, n, i);
      K.txt(`EQUIDISTANCE ${eq} M`, 250 - txtW(`EQUIDISTANCE ${eq} M`, true), 4, C.mute, true);
      if (!r) return;
      if (r.kind === 'routes') {
        const mxH = Math.max(...r.routes.map(x => x.horizontalM)), x0 = 18, maxW = 168;
        r.routes.forEach((ro, k) => {
          const y = 16 + k * 42, w = Math.round(ro.horizontalM / mxH * maxW), col = RC[k % RC.length];
          K.txt(ro.id, 4, y + 7, col);
          K.box(x0, y, maxW + 4, 24, '#132a22');
          cx.fillStyle = '#183528'; cx.fillRect(x0, y, w + 4, 24);
          for (let c = 1; c <= ro.contoursCrossed; c++) {
            const lx = x0 + 2 + (c - 0.5) * w / ro.contoursCrossed;
            for (let yy = 0; yy < 24; yy++) { cx.fillStyle = c % 5 === 0 ? C.yellow : C.orange; cx.fillRect(Math.round(lx + Math.sin(yy * 0.35 + c * 1.7) * 1.5), y + yy, 1, 1); }
          }
          const off = Math.floor(T * 8) % 4;
          for (let x = 0; x < w; x++) if (((x + off) >> 1) % 2 === 0) { cx.fillStyle = col; cx.fillRect(x0 + 2 + x, y + 11, 1, 2); }
          cx.fillStyle = col; cx.fillRect(x0 + 1, y + 10, 3, 4); cx.fillRect(x0 + w + 1, y + 6, 1, 8); cx.fillRect(x0 + w + 2, y + 6, 4, 3);
          K.txt(`${ro.contoursCrossed} COURBES - ${ro.horizontalM} M`, x0, y + 27, '#9a8aaa', true);
          if (answered) {
            const dp = ro.contoursCrossed * eq, pct = dp / ro.horizontalM * 100, steep = pct > 15;
            const s = `${Math.round(pct * 10) / 10}%`.replace('.', ',');
            K.txt(s, 252 - txtW(s), y + 3, steep ? C.red : C.green);
            K.txt(`+${dp} M`, 252 - txtW(`+${dp} M`, true), y + 14, C.cream, true);
            // rampe à l'échelle
            const rx = 216, ry = y + 31, rl = 34, rh = Math.min(16, rl * pct / 100);
            for (let x = 0; x <= rl; x++) { const yy = Math.round(ry - rh * x / rl); cx.fillStyle = steep ? '#e25a5a55' : '#7cc46a44'; cx.fillRect(rx - 18 + x, yy, 1, ry - yy + 1); cx.fillStyle = steep ? C.red : C.green; cx.fillRect(rx - 18 + x, yy, 1, 1); }
          }
        });
      } else if (img) {
        const mx = 8, my = 16, sz = 112;
        K.box(mx, my, sz, sz, '#000');
        cx.drawImage(img.canvas, mx, my);
        // ligne de coupe
        if (answered) { pline(cx, mx, my + sz / 2, mx + sz - 1, my + sz / 2, C.cream, 1, 2); K.txt('A', mx + 2, my + sz / 2 - 7, C.cream, true); K.txt('B', mx + sz - 5, my + sz / 2 - 7, C.cream, true); }
        // légende
        const lx = 132;
        K.txt('ALTITUDE', lx, 18, C.mute, true);
        for (let k = 0; k < 8; k++) { const t = k / 7; cx.fillStyle = `rgb(${Math.round(14 + 96 * t)},${Math.round(34 + 106 * t)},${Math.round(30 + 44 * t)})`; cx.fillRect(lx + k * 12, 26, 12, 6); }
        K.txt('BAS', lx, 35, C.mute, true); K.txt('HAUT', lx + 80, 35, C.mute, true);
        cx.fillStyle = C.orange; cx.fillRect(lx, 46, 10, 2); K.txt(`COURBE TOUS LES ${eq} M`, lx + 14, 44, '#9a8aaa', true);
        cx.fillStyle = C.yellow; cx.fillRect(lx, 56, 10, 2); K.txt(`MAITRESSE ${eq * 5} M`, lx + 14, 54, '#9a8aaa', true);
        if (answered) {
          // coupe A-B
          const bx = 132, by = 70, bw = 116, bh = 56;
          K.box(bx, by, bw, bh, C.dark);
          const s = img.size, rowY = s >> 1, pk = r.p.peakM || 80;
          let py = null;
          for (let x = 0; x < bw; x++) {
            const a = img.alt[rowY * s + Math.round(x / (bw - 1) * (s - 1))], y = Math.round(by + bh - 4 - a / pk * (bh - 14));
            cx.fillStyle = '#3c2a4a'; cx.fillRect(bx + x, y, 1, by + bh - y);
            cx.fillStyle = C.orange; cx.fillRect(bx + x, py == null ? y : Math.min(py, y), 1, py == null ? 1 : Math.abs(y - py) + 1); py = y;
          }
          K.txt('COUPE A-B', bx + 3, by + 3, C.cream, true);
          K.txt(r.p.label.toUpperCase(), bx, 131, C.green);
        } else {
          K.txt('QUELLE FORME ?', lx, 92, C.cream);
          K.txt('REGARDE OU LES COURBES', lx, 108, C.mute, true);
          K.txt('SE FERMENT ET SE SERRENT', lx, 116, C.mute, true);
        }
      }
    });
  }, { pitch: 'Sur une carte, les courbes de niveau dessinent le relief : apprends à les lire.', how: ['Courbes serrées : pente raide.', 'Pente = courbes × équidistance ÷ distance.', 'Courbes fermées : sommet ; en V : vallon.'] });

  /* =====================================================================
     PLAN-BUILDER : construire un plan d'entraînement qui respecte des règles
     ===================================================================== */
  const SESS = {
    'facile': { l: 'FAC', c: C.green, load: 8 }, 'sortie-longue': { l: 'LONG', c: C.cyan, load: 15 }, 'cotes': { l: 'COTE', c: C.orange, load: 8 },
    'qualite': { l: 'QUAL', c: C.pink, load: 8 }, 'renforcement': { l: 'RENF', c: C.violet, load: 5 }, 'week-end-enchaine': { l: 'WE', c: C.yellow, load: 25 }, 'repos': { l: '', c: '#2a2238', load: 0 }
  };
  const SESS_ALIAS = { long: 'sortie-longue', fractionne: 'qualite', seuil: 'qualite', renfo: 'renforcement', endurance: 'facile', footing: 'facile', rest: 'repos', off: 'repos' };
  const stype = t => { const s = slug(t); return SESS_ALIAS[s] || s; };
  const INTENSE = ['qualite', 'cotes'];
  const PLAN_TIP = {
    countPerWeek: 'Respecte le nombre de séances de ce type chaque semaine.',
    minRestDays: 'Le repos fait partie de l\'entraînement : c\'est là que le corps s\'adapte.',
    noConsecutive: 'Deux séances intenses d\'affilée, et la seconde se court sur des jambes fatiguées : intercale un footing ou du repos (dimanche → lundi compte aussi).',
    deloadEvery: 'Toutes les 3 ou 4 semaines, baisse le volume d\'environ un tiers pour assimiler le travail.',
    maxIncreasePct: 'Au-delà de +10 % de volume d\'une semaine de charge à la suivante, le risque de blessure grimpe.',
    taper: 'Les 2 dernières semaines, descends à 50-60 % du volume habituel pour arriver frais.',
    lastLongRunWeeksBefore: 'La plus grosse semaine se place 3 semaines avant la course : ensuite, on récupère.',
    keepIntensityTaper: 'Pendant l\'affûtage, garde une séance rythmée pour rester vif.',
    longRunMaxPct: 'La sortie longue ne doit pas écraser le reste de la semaine.',
    sessionsPerWeek: 'Garde un nombre de séances régulier.'
  };
  function evalPlan(tpl, pct, P) {
    const Wk = pct.map(p => tpl.map((t, d) => { const s = t ? stype(t) : 'repos', L = SESS[s] ? SESS[s].load : 5; return { type: s, load: s === 'repos' ? 0 : L * p / 100, day: d }; }));
    const vol = Wk.map(ss => ss.reduce((a, s) => a + s.load, 0));
    const run = ss => ss.filter(s => s.type !== 'repos');
    const cs = (P.constraints || []).map(c => ({ id: c.id, rule: c.rule || '', k: c.check || c }));
    const taperC = (cs.find(c => c.k.type === 'taper') || {}).k || null;
    const out = [];
    for (const c of cs) {
      const k = c.k; let ok = true, i;
      switch (k.type) {
        case 'countPerWeek': { const t = stype(k.session); ok = Wk.every(ss => { const m = ss.filter(s => s.type === t).length; return m >= (k.min || 0) && (k.max == null || m <= k.max); }); break; }
        case 'sessionsPerWeek': ok = Wk.every(ss => { const m = run(ss).length; return m >= (k.min || 0) && m <= (k.max == null ? 99 : k.max); }); break;
        case 'minRestDays': ok = Wk.every(ss => 7 - run(ss).length >= (k.min || 1)); break;
        case 'noConsecutive': { const hard = (k.sessions || INTENSE).map(stype), flat = []; Wk.forEach((ss, wi) => ss.forEach(s => flat.push({ t: s.type, d: wi * 7 + s.day }))); for (i = 1; i < flat.length; i++) if (hard.includes(flat[i].t) && hard.includes(flat[i - 1].t)) ok = false; break; }
        case 'maxIncreasePct': { let ref = vol[0]; for (i = 1; i < vol.length; i++) { if (vol[i] <= ref * 0.85) continue; if (vol[i] > ref * (1 + k.pct / 100) + 0.5) ok = false; ref = vol[i]; } break; }
        case 'deloadEvery': { const mp = (k.maxPct || 80) / 100; let last = vol[0], st = 1, mx = 1; const end = taperC ? vol.length - (taperC.weeks || 2) : vol.length; for (i = 1; i < end; i++) { if (vol[i] <= last * mp + 1e-9) st = 0; else { last = vol[i]; st++; mx = Math.max(mx, st); } } ok = vol.length < k.weeks || mx <= k.weeks - 1; break; }
        case 'taper': { const tw = k.weeks || 2, b = vol.slice(Math.max(0, vol.length - tw - 4), vol.length - tw), norm = b.length ? Math.max(...b) : 0; ok = vol.length > tw && norm > 0 && vol.slice(-tw).every(v => { const p = 100 * v / norm; return p >= k.volumePct[0] - 0.5 && p <= k.volumePct[1] + 0.5; }); break; }
        case 'lastLongRunWeeksBefore': { let best = -1, bw = -1; Wk.forEach((ss, wi) => ss.forEach(s => { if (/sortie-longue|week-end/.test(s.type) && s.load >= best) { best = s.load; bw = wi; } })); const tg = Wk.length - k.weeks; ok = bw >= 0 && bw + 1 <= tg && bw + 1 >= tg - 1; break; }
        case 'keepIntensityTaper': { const m = k.weeks || (taperC && taperC.weeks) || 2; ok = Wk.length >= m && Wk.slice(-m).every(ss => ss.filter(s => INTENSE.includes(s.type)).length >= (k.minSessions || 1)); break; }
        case 'longRunMaxPct': ok = Wk.every((ss, wi) => { const r = run(ss); if (r.length < 2 || !vol[wi]) return true; return Math.max(...r.map(s => s.load)) <= vol[wi] * k.pct / 100 + 1e-9; }); break;
        case 'peakLongRun': ok = Wk.some(ss => ss.some(s => s.load >= k.km)); break;
        default: continue;
      }
      out.push({ id: c.id, rule: c.rule || k.type, type: k.type, ok });
    }
    return { results: out, vol, ok: out.length > 0 && out.every(r => r.ok) };
  }

  GAMES.def('plan-builder', function (it) {
    const ch = challenge(it, 'plan-builder'), P = ch.params || {};
    const nW = Number(P.weeks) || 8;
    const types = (P.sessionTypes || ['facile', 'sortie longue', 'côtes', 'qualité', 'renforcement']).filter(t => stype(t) !== 'repos');
    const has = t => types.find(x => stype(x) === t) || null;
    // semaine de départ : jouable mais imparfaite (deux séances dures collées)
    const tpl = [null, has('qualite') || types[0], has('cotes') || has('facile') || types[0], has('facile') || types[0], null, null, has('sortie-longue') || types[0]];
    const pct = new Array(nW).fill(100);
    const deloadC = (P.constraints || []).map(c => c.check || c).find(k => k.type === 'deloadEvery');
    const taperC = (P.constraints || []).map(c => c.check || c).find(k => k.type === 'taper');
    const lastC = (P.constraints || []).map(c => c.check || c).find(k => k.type === 'lastLongRunWeeksBefore');
    const panel = setup('Plan d\'entraînement', C.green);
    const cx = K.cx;
    let sel = 0, ev = evalPlan(tpl, pct, P), list;
    const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const cyc = [null].concat(types);
    function upd() { ev = evalPlan(tpl, pct, P); if (list) list.innerHTML = ev.results.map(r => `<div style="color:${r.ok ? '#3d7a34' : '#b0303a'}">${r.ok ? '✓' : '✗'} ${esc(r.rule)}</div>`).join(''); }
    function setPct(w, v) { pct[w] = clamp(Math.round(v / 5) * 5, 30, 160); upd(); }
    function cycleDay(d) { const k = cyc.indexOf(tpl[d]); tpl[d] = cyc[(k + 1) % cyc.length]; AUDIO.blip('open'); upd(); }
    function ui() {
      K.msg(P.goal ? P.goal + '.' : 'Compose ta semaine type et dose le volume.');
      panel.innerHTML = '';
      list = h('div', { style: 'font-size:13px;line-height:1.5;background:#fff;border:3px solid #1a1426;padding:6px 9px;margin-top:8px' });
      panel.append(
        h('div', { style: 'font-size:12.5px;color:#7a6a7a;margin-top:4px' }, 'Touche un jour pour changer la séance. Touche une colonne pour régler le volume de la semaine.'),
        row(K.btn('◀', () => { sel = (sel + nW - 1) % nW; }, 'ghost'), K.btn('−5 %', () => setPct(sel, pct[sel] - 5), 'ghost'), K.btn('+5 %', () => setPct(sel, pct[sel] + 5), 'ghost'), K.btn('▶', () => { sel = (sel + 1) % nW; }, 'ghost')),
        list, row(K.btn('Valider le plan', validate)));
      upd();
    }
    function validate() {
      upd();
      const bad = ev.results.filter(r => !r.ok);
      if (!bad.length) { winX(it, 'Plan solide : progressif, avec des temps de récupération.', 'Charge, récupération, affûtage : c\'est la périodisation. Le corps progresse pendant le repos qui suit l\'effort.'); return; }
      const tips = [...new Set(bad.map(r => PLAN_TIP[r.type]).filter(Boolean))].slice(0, 3);
      loseX(it, `${ev.results.length - bad.length} / ${ev.results.length} règles respectées.`, ui, bad.map(r => '✗ ' + esc(r.rule)).join('<br>') + (tips.length ? '<br><br>' + tips.map(esc).join('<br>') : ''));
    }
    const step = 236 / nW, bx0 = 14, base = 130;
    let drag = false;
    function touch(e, start) {
      const p = canvasPos(e);
      if (start && p.y >= 8 && p.y < 34) { const d = Math.floor((p.x - 8) / 35); if (d >= 0 && d < 7) cycleDay(d); return; }
      if (p.y >= 40) { const w = clamp(Math.floor((p.x - bx0) / step), 0, nW - 1); sel = w; if (start || drag) { drag = true; if (p.y < base) setPct(w, (base - p.y) * 2); } }
    }
    K.cv.onpointerdown = e => touch(e, true);
    K.cv.onpointermove = e => { if (drag) touch(e, false); };
    K.cv.onpointerup = K.cv.onpointerleave = () => { drag = false; };
    K.cur.key = e => { if (e.key === 'ArrowLeft') sel = (sel + nW - 1) % nW; if (e.key === 'ArrowRight') sel = (sel + 1) % nW; if (e.key === 'ArrowUp') setPct(sel, pct[sel] + 5); if (e.key === 'ArrowDown') setPct(sel, pct[sel] - 5); const d = +e.key - 1; if (d >= 0 && d < 7) cycleDay(d); if (e.key === 'Enter') validate(); };
    ui();
    K.loop(() => {
      K.bg('#101a14', '#14101c');
      // semaine type
      K.txt('SEMAINE TYPE', 8, 1, C.mute, true);
      tpl.forEach((t, d) => {
        const s = t ? stype(t) : 'repos', S = SESS[s] || { l: s.slice(0, 4).toUpperCase(), c: C.cream }, x = 8 + d * 35;
        K.box(x, 9, 32, 23, S.c);
        if (s === 'repos') { cx.fillStyle = '#3a3050'; cx.fillRect(x + 12, 20, 8, 1); }
        K.txt(DAYS[d], x + 2, 11, s === 'repos' ? C.mute : INK, true);
        if (S.l) K.txt(S.l, x + 16 - txtW(S.l, true) / 2, 21, INK, true);
      });
      // ligne d'info
      const v = ev.vol[sel] || 0;
      K.txt(`S${sel + 1} · ${pct[sel]}% · ${Math.round(v)} KM`, 8, 36, C.cream);
      // histogramme
      cx.fillStyle = '#ffffff18'; cx.fillRect(bx0, base - 50, 236, 1);
      K.txt('100', 0, base - 52, '#5a4a6a', true);
      let ref = ev.vol[0];
      let peak = -1, pv = -1; ev.vol.forEach((x, w) => { if (x >= pv) { pv = x; peak = w; } });
      for (let w = 0; w < nW; w++) {
        const x = Math.round(bx0 + w * step), bw = Math.max(4, Math.round(step) - 3), hh = Math.round(pct[w] * 0.5);
        const vw = ev.vol[w], tapW = taperC && w >= nW - (taperC.weeks || 2);
        let col = C.green;
        if (w > 0) { if (vw <= ref * ((deloadC ? deloadC.maxPct : 80) / 100) + 1e-9) col = C.cyan; else if (vw <= ref * 0.85) col = C.cyan; else { if (vw > ref * 1.1 + 0.5) col = C.red; ref = vw; } }
        if (tapW) col = C.violet;
        K.box(x, base - hh, bw, hh, col);
        if (w === sel) { cx.fillStyle = C.cream; cx.fillRect(x - 1, base + 1, bw + 2, 2); cx.fillRect(x - 1, base - hh - 3, bw + 2, 1); }
        K.txt(String(w + 1), x + bw / 2 - txtW(String(w + 1), true) / 2, base + 5, w === sel ? C.cream : C.mute, true);
        if (w === peak && lastC) { cx.fillStyle = C.yellow; cx.fillRect(x + bw / 2, base - hh - 9, 1, 6); cx.fillRect(x + bw / 2 + 1, base - hh - 9, 3, 2); }
      }
      // légende
      K.txt('CHARGE', 150, 1, C.green, true); K.txt('ALLEGEE', 180, 1, C.cyan, true); if (taperC) K.txt('AFFUT', 214, 1, C.violet, true);
      const okN = ev.results.filter(r => r.ok).length;
      K.txt(`${okN}/${ev.results.length}`, 230, 36, okN === ev.results.length ? C.green : C.yellow);
    });
  }, { pitch: 'Compose ton plan d\'entraînement : progresser sans se blesser, souffler, affûter.', how: ['Touche les jours pour composer la semaine.', 'Règle le volume semaine par semaine.', 'Coche toutes les règles, puis valide.'] });

  /* =====================================================================
     FUEL-PLAN : planifier ses prises alimentaires pendant l'effort
     ===================================================================== */
  function foodLook(f) {
    const s = slug(f.id + ' ' + f.name);
    if (/gel/.test(s)) return { c: C.orange, k: 'pack' }; if (/barre/.test(s)) return { c: '#c08a4a', k: 'bar' }; if (/banane/.test(s)) return { c: C.yellow, k: 'banana' };
    if (/boisson|bidon/.test(s)) return { c: C.cyan, k: 'bottle' }; if (/cola/.test(s)) return { c: C.red, k: 'cup' }; if (/cafe/.test(s)) return { c: '#7a4a2a', k: 'cup' };
    if (/sale|biscuit/.test(s)) return { c: '#e6c06a', k: 'square' }; if (/soupe/.test(s)) return { c: C.orange, k: 'bowl' }; if (/pates/.test(s)) return { c: C.yellow, k: 'bowl' };
    if (/compote/.test(s)) return { c: C.green, k: 'pack' }; if (/fruit/.test(s)) return { c: '#b05a6a', k: 'dots' };
    return { c: C.violet, k: 'square' };
  }
  function drawFood(cx, f, x, y) {
    const L = foodLook(f), c = L.c;
    const R = (a, b, w, hh, col) => { cx.fillStyle = col; cx.fillRect(x + a, y + b, w, hh); };
    if (L.k === 'pack') { R(1, 0, 4, 6, c); R(2, 0, 2, 1, INK); R(1, 3, 4, 1, '#ffffff66'); }
    else if (L.k === 'bar') { R(0, 2, 6, 3, c); R(2, 2, 1, 3, '#ffffff66'); }
    else if (L.k === 'banana') { R(0, 3, 2, 2, c); R(1, 4, 4, 2, c); R(5, 2, 1, 3, c); R(5, 1, 1, 1, '#6a5a2a'); }
    else if (L.k === 'bottle') { R(2, 0, 2, 1, C.cream); R(1, 1, 4, 5, c); R(1, 3, 4, 1, '#ffffff88'); }
    else if (L.k === 'cup') { R(1, 1, 4, 5, c); R(1, 1, 4, 1, C.cream); R(5, 2, 1, 2, c); }
    else if (L.k === 'bowl') { R(0, 3, 6, 3, c); R(1, 2, 4, 1, C.cream); R(2, 0, 1, 2, '#ffffff55'); R(4, 0, 1, 2, '#ffffff55'); }
    else if (L.k === 'dots') { R(0, 3, 2, 2, c); R(3, 2, 2, 2, '#c87a3a'); R(2, 4, 2, 2, c); }
    else { R(0, 1, 6, 5, c); R(1, 2, 1, 1, '#ffffff88'); R(4, 4, 1, 1, '#ffffff88'); }
  }

  GAMES.def('fuel-plan', function (it) {
    const ch = challenge(it, 'fuel-plan'), P = ch.params || {};
    const Hh = Number(P.hours != null ? P.hours : P.durationH) || 3;
    const carbsR = P.carbsPerHour || P.targetCarbsGPerHour || [60, 90], waterR = P.waterMlPerHour || P.hydrationMlPerHour || null, sodR = P.sodiumMgPerHour || null;
    const foods = (P.foods || P.items || []).map(f => ({ id: f.id, name: f.name, carbs: Number(f.carbs != null ? f.carbs : f.carbsG) || 0, water: Number(f.water != null ? f.water : f.waterMl) || 0, sodium: Number(f.sodium != null ? f.sodium : f.sodiumMg) || 0, solid: !!f.solid, decoy: !!f.decoy }));
    const byId = Object.fromEntries(foods.map(f => [f.id, f]));
    const anyWater = foods.some(f => f.water > 0);
    const slotM = P.slotMinutes || (Hh > 6 ? 30 : 20), nS = Math.round(Hh * 60 / slotM);
    const slots = Array.from({ length: nS }, (_, k) => ({ minute: (k + 1) * slotM, items: [] }));
    const rules = P.rules || [];
    const needPlanB = rules.some(r => /plan-b/.test(slug(r)));
    let water = anyWater ? null : 250, planB = null, cursor = 0, list, wOut;
    const panel = setup('Plan de ravitaillement', C.orange);
    const cx = K.cx;
    const salty = id => { const f = byId[id]; return f.sodium >= 150 || /sal/.test(slug(f.name + ' ' + f.id)); };
    const hot = id => /chaud|soupe|pates|bouillon|repas/.test(slug(byId[id].name + ' ' + id));
    function totals() {
      const t = { carbs: 0, water: 0, sodium: 0 };
      slots.forEach(s => s.items.forEach(id => { const f = byId[id]; t.carbs += f.carbs; t.water += f.water; t.sodium += f.sodium; }));
      return { carbs: t.carbs / Hh, water: anyWater ? t.water / Hh : water, sodium: t.sodium / Hh };
    }
    function maxGap() { for (const r of rules) { const m = /toutes-les-(\d+)(?:-a-(\d+))?-minutes/.exec(slug(r)); if (m) return Number(m[2] || m[1]); } return null; }
    function evaluate() {
      const per = totals(), out = [];
      const fs = slots.filter(s => s.items.length);
      const add = (rule, ok, tip) => out.push({ rule, ok: !!ok, tip });
      add(`Glucides : ${carbsR[0]} à ${carbsR[1]} g/h (${Math.round(per.carbs)})`, per.carbs >= carbsR[0] && per.carbs <= carbsR[1], `Vise ${carbsR[0]} à ${carbsR[1]} g de glucides par heure : en dessous c'est la panne, au-dessus l'estomac sature.`);
      if (waterR) add(`Boisson : ${waterR[0]} à ${waterR[1]} mL/h (${Math.round(per.water)})`, per.water >= waterR[0] && per.water <= waterR[1], `Bois ${waterR[0]} à ${waterR[1]} mL par heure, par petites gorgées régulières.`);
      if (sodR) add(`Sodium : ${sodR[0]} à ${sodR[1]} mg/h (${Math.round(per.sodium)})`, per.sodium >= sodR[0] && per.sodium <= sodR[1], 'Le sodium compense les pertes de sueur.');
      for (const rule of rules) {
        const r = slug(rule); let m;
        if (/premiere-heure/.test(r)) add(rule, fs.length && fs[0].minute < 60, 'Commence tôt : attendre la faim, c\'est déjà trop tard.');
        else if (/sale/.test(r) && (m = /toutes-les-(\d+)-heures?/.exec(r))) { const every = Number(m[1]) * 60, times = fs.filter(s => s.items.some(salty)).map(s => s.minute); let ok = times.length > 0, last = 0; times.concat([Hh * 60]).forEach(t => { if (t - last > every) ok = false; last = t; }); add(rule, ok, 'Le sel compense la sueur et aide à boire : un aliment salé régulièrement.'); }
        else if ((m = /toutes-les-(\d+)(?:-a-(\d+))?-minutes/.exec(r))) { const gap = Number(m[2] || m[1]); let ok = fs.length > 0, prev = 0; fs.forEach(s => { if (s.minute - prev > gap) ok = false; prev = s.minute; }); if (Hh * 60 - prev > gap) ok = false; add(rule, ok, 'De petites prises régulières passent mieux qu\'un gros repas d\'un coup.'); }
        else if (/sale/.test(r)) add(rule, fs.some(s => s.items.some(salty)), 'Le sel compense les pertes de sueur : prévois au moins un aliment salé.');
        else if (/varier/.test(r)) { const ids = [...new Set(fs.flatMap(s => s.items))]; add(rule, ids.length >= 3 && ids.some(id => byId[id].solid) && ids.some(id => !byId[id].solid), 'Sur un ultra, le sucré écœure : alterne solide et liquide, sucré et salé (au moins 3 aliments).'); }
        else if (/plan-b/.test(r)) add(rule, !!planB, 'Prévois un aliment qui passe quand l\'estomac se ferme : soupe, compote, cola.');
        else if (/chaud/.test(r)) add(rule, fs.some(s => s.items.some(hot)), 'La nuit, un plat chaud réconforte et relance la machine.');
      }
      return { per, out, ok: out.every(x => x.ok) };
    }
    function upd() { const e = evaluate(); if (list) list.innerHTML = e.out.map(r => `<div style="color:${r.ok ? '#3d7a34' : '#b0303a'}">${r.ok ? '✓' : '✗'} ${esc(r.rule)}</div>`).join(''); }
    function addFood(id) { const s = slots[cursor]; if (s.items.length >= 3) { K.msg('Trois prises au plus par créneau.'); return; } s.items.push(id); AUDIO.blip('open'); if (cursor < nS - 1) cursor++; upd(); }
    function removeLast() { const s = slots[cursor]; if (s.items.length) { s.items.pop(); AUDIO.blip('close'); } else if (cursor > 0) { cursor--; } upd(); }
    function ui() {
      K.msg(`${Hh} h d'effort${P.distanceKm ? ` sur ${P.distanceKm} km` : ''} : touche un aliment, il va dans le créneau choisi.`);
      panel.innerHTML = '';
      const pal = h('div', { class: 'choices', style: 'grid-template-columns:repeat(2,minmax(0,1fr));margin-top:8px;gap:6px' });
      const varier = rules.some(r => /varier/.test(slug(r)));
      foods.forEach((f, k) => pal.append(h('button', { class: 'choice', style: 'padding:5px 7px;font-size:12.5px;line-height:1.2', onclick: () => addFood(f.id) }, h('b', {}, f.name), h('br'), h('small', { style: 'color:#7a6a7a' }, `${f.carbs} g${f.sodium ? ` · ${f.sodium} mg sel` : ''}${varier ? (f.solid ? ' · solide' : ' · liquide') : ''}`))));
      panel.append(row(K.btn('◀', () => { cursor = Math.max(0, cursor - 1); }, 'ghost'), K.btn('Retirer', removeLast, 'ghost'), K.btn('▶', () => { cursor = Math.min(nS - 1, cursor + 1); }, 'ghost')), pal);
      if (!anyWater) {
        wOut = h('span', { class: 'px', style: 'min-width:92px' }, `${water} mL/h`);
        panel.append(row(h('span', { class: 'px' }, 'BOIRE'), h('input', { type: 'range', min: 0, max: 1000, step: 50, value: water, class: 'slider', oninput: e => { water = +e.target.value; wOut.textContent = `${water} mL/h`; upd(); } }), wOut));
      }
      if (needPlanB) {
        const pb = K.btn('Plan B : aucun', () => { const k = foods.findIndex(f => f.id === planB); planB = k + 1 < foods.length ? foods[k + 1].id : null; pb.textContent = 'Plan B : ' + (planB ? byId[planB].name : 'aucun'); upd(); }, 'ghost');
        if (planB) pb.textContent = 'Plan B : ' + byId[planB].name;
        panel.append(row(pb));
      }
      list = h('div', { style: 'font-size:12.5px;line-height:1.4;background:#fff;border:3px solid #1a1426;padding:5px 8px;margin-top:8px' });
      panel.append(list, row(K.btn('Valider le plan', validate)));
      upd();
    }
    function validate() {
      const e = evaluate(), bad = e.out.filter(x => !x.ok);
      const decoy = slots.some(s => s.items.some(id => byId[id].decoy)) ? '<br>Le café noir n\'apporte aucun glucide : il réveille, il ne nourrit pas.' : '';
      if (!bad.length) { winX(it, 'Plan de course tenable : régulier, assez sucré, assez salé.', 'L\'intestin s\'entraîne aussi : teste ce plan en sortie longue avant la course.' + decoy); return; }
      loseX(it, `${e.out.length - bad.length} / ${e.out.length} règles respectées.`, ui, bad.map(x => '✗ ' + esc(x.rule) + '<br><small>' + esc(x.tip) + '</small>').join('<br>') + decoy);
    }
    const tx0 = 12, tw = 236, base = 114;
    const sx = k => tx0 + (k + 0.5) * tw / nS, big = tw / nS >= 13;
    K.cv.onpointerdown = e => { const p = canvasPos(e); if (p.y > 40) { cursor = clamp(Math.round((p.x - tx0) / (tw / nS) - 0.5), 0, nS - 1); AUDIO.blip('open'); } };
    K.cur.key = e => { if (e.key === 'ArrowLeft') cursor = Math.max(0, cursor - 1); if (e.key === 'ArrowRight') cursor = Math.min(nS - 1, cursor + 1); if (e.key === 'Backspace') { e.preventDefault(); removeLast(); } const k = +e.key - 1; if (k >= 0 && k < foods.length) addFood(foods[k].id); if (e.key === 'Enter') validate(); };
    ui();
    K.loop((dt, T) => {
      const per = totals();
      K.bg('#1a1222', '#120e1a');
      // jauges
      const gauge = (y, lab, v, r, mx, col) => {
        K.txt(lab, 4, y, C.mute, true);
        const gx = 70, gw = 140; K.box(gx, y, gw, 5, '#2a2238');
        if (r) { cx.fillStyle = '#7cc46a55'; cx.fillRect(gx + Math.round(r[0] / mx * gw), y, Math.round((r[1] - r[0]) / mx * gw), 5); }
        const ok = !r || (v >= r[0] && v <= r[1]);
        cx.fillStyle = r ? (ok ? C.green : col) : col; cx.fillRect(gx, y + 1, Math.round(clamp(v / mx, 0, 1) * gw), 3);
        cx.fillStyle = C.cream; cx.fillRect(gx + Math.round(clamp(v / mx, 0, 1) * gw) - 1, y - 2, 2, 9);
        K.txt(String(Math.round(v)), 216, y, r && ok ? C.green : C.cream, true);
      };
      gauge(4, 'GLUCIDES G/H', per.carbs, carbsR, Math.max(120, carbsR[1] * 1.5), C.orange);
      gauge(15, 'BOISSON ML/H', per.water || 0, waterR, Math.max(1000, waterR ? waterR[1] * 1.6 : 0), C.cyan);
      gauge(26, 'SODIUM MG/H', per.sodium, sodR, Math.max(800, sodR ? sodR[1] * 1.5 : 0), C.yellow);
      // frise du temps
      cx.fillStyle = '#231a30'; cx.fillRect(tx0, 40, tw, base - 40 + 2);
      const every = Hh > 8 ? 2 : 1;
      for (let hh = 0; hh <= Hh; hh++) { const x = Math.round(tx0 + hh / Hh * tw); cx.fillStyle = '#3a3050'; cx.fillRect(x, 40, 1, base - 38); if (hh % every === 0) K.txt(`${hh}H`, Math.min(x - 2, 240), base + 4, C.mute, true); }
      // trous trop longs
      const gap = maxGap();
      if (gap) { let prev = 0; const pts = slots.filter(s => s.items.length).map(s => s.minute).concat([Hh * 60]); for (const t of pts) { if (t - prev > gap) { cx.fillStyle = '#e25a5a99'; cx.fillRect(Math.round(tx0 + prev / (Hh * 60) * tw), base, Math.round((t - prev) / (Hh * 60) * tw), 3); } prev = t; } }
      slots.forEach((s, k) => {
        const x = Math.round(sx(k));
        cx.fillStyle = k === cursor ? '#ffffff22' : '#ffffff0a'; cx.fillRect(Math.round(tx0 + k * tw / nS) + 1, 44, Math.max(2, Math.round(tw / nS) - 1), base - 44);
        if (big) { cx.save(); s.items.forEach((id, j) => { cx.setTransform(1, 0, 0, 1, 0, 0); cx.translate(x - 6, base - 14 - j * 14); cx.scale(2, 2); drawFood(cx, byId[id], 0, 0); }); cx.restore(); }
        else s.items.forEach((id, j) => drawFood(cx, byId[id], x - 3, base - 8 - j * 8));
      });
      // curseur et coureur
      const cxk = Math.round(sx(cursor));
      cx.fillStyle = C.cream; cx.fillRect(cxk - 1, 41, 3, 2); cx.fillRect(cxk, 43, 1, 1);
      drawRunner(cx, cxk, base - 30 + (Math.sin(T * 10) > 0 ? 0 : 1), Math.sin(T * 10) > 0 ? 1 : 0, C.orange);
      const s = slots[cursor];
      const lab = `${fmtMin(s.minute).toUpperCase()} : ${s.items.length ? s.items.map(id => byId[id].name.split(' ')[0]).join(' + ').toUpperCase() : 'RIEN'}`;
      K.txt(lab.length > 40 ? lab.slice(0, 39) + '.' : lab, 6, 128, C.cream);
      if (planB) { drawFood(cx, byId[planB], 244, 128); K.txt('B', 236, 128, C.yellow, true); }
    });
  }, { pitch: 'Prépare ton ravitaillement de course : assez de glucides, de sel et d\'eau, au bon moment.', how: ['Choisis un créneau sur la frise.', 'Touche un aliment pour l\'y poser.', 'Remplis toutes les règles, puis valide.'] });

  /* =====================================================================
     PACK-BAG : remplir son sac sans rien oublier ni s'alourdir
     ===================================================================== */
  function itemLook(it) {
    const s = slug(it.id + ' ' + it.name);
    const L = [
      [/flasque|eau|bidon/, 'bottle', C.cyan], [/veste|coupe-vent/, 'jacket', C.red], [/doudoune/, 'jacket', C.orange], [/bonnet|gants/, 'beanie', C.violet],
      [/tel/, 'phone', '#c9c2d6'], [/survie/, 'foil', C.yellow], [/barre|reserve|gel|lunch|repas/, 'food', C.orange], [/cle/, 'key', C.yellow],
      [/reflex|photo/, 'camera', '#5a5a6a'], [/chaussure/, 'shoe', '#c08a4a'], [/baton/, 'poles', '#9a9aaa'], [/frontale|lampe/, 'lamp', C.yellow],
      [/serviette/, 'towel', C.pink], [/gobelet/, 'cup', C.green], [/bande/, 'roll', C.cream], [/sifflet/, 'whistle', C.orange],
      [/sac-couchage|couchage/, 'roll', C.violet], [/tente/, 'tent', C.green], [/jeu|carte/, 'cards', C.cream], [/parapluie/, 'umbrella', C.pink], [/creme/, 'tube', C.cream]
    ];
    for (const [re, k, c] of L) if (re.test(s)) return { k, c };
    return { k: 'box', c: C.violet };
  }
  function drawItem(cx, item, x, y) {
    const { k, c } = itemLook(item);
    const R = (a, b, w, hh, col) => { cx.fillStyle = col; cx.fillRect(x + a, y + b, w, hh); };
    R(1, 12, 12, 2, '#00000055');
    switch (k) {
      case 'bottle': R(5, 0, 4, 2, C.cream); R(3, 2, 8, 10, c); R(4, 4, 2, 6, '#ffffff88'); break;
      case 'jacket': R(2, 2, 10, 10, c); R(0, 3, 2, 8, c); R(12, 3, 2, 8, c); R(6, 2, 2, 10, '#00000044'); R(5, 1, 4, 2, '#ffffff66'); break;
      case 'beanie': R(3, 3, 8, 6, c); R(2, 8, 10, 3, '#ffffff99'); R(6, 1, 2, 2, c); break;
      case 'phone': R(4, 1, 6, 11, '#2a2238'); R(5, 2, 4, 8, C.cyan); R(6, 11, 2, 1, c); break;
      case 'foil': R(1, 3, 12, 8, c); R(1, 3, 12, 1, C.cream); R(3, 5, 4, 2, '#ffffff88'); break;
      case 'food': R(1, 5, 12, 5, c); R(4, 5, 1, 5, '#ffffff66'); R(9, 5, 1, 5, '#ffffff66'); break;
      case 'key': R(2, 4, 4, 4, c); R(6, 5, 6, 2, c); R(10, 7, 1, 2, c); break;
      case 'camera': R(1, 3, 12, 8, c); R(4, 1, 4, 2, c); R(5, 5, 4, 4, C.cream); R(6, 6, 2, 2, INK); break;
      case 'shoe': R(1, 6, 9, 4, c); R(8, 7, 5, 3, c); R(1, 10, 12, 2, C.cream); break;
      case 'poles': R(3, 0, 1, 12, c); R(9, 0, 1, 12, c); R(2, 0, 3, 3, INK); R(8, 0, 3, 3, INK); break;
      case 'lamp': R(1, 5, 12, 2, INK); R(4, 3, 6, 6, '#3a3050'); R(5, 4, 4, 4, c); break;
      case 'towel': R(1, 3, 12, 8, c); R(1, 5, 12, 1, C.cream); R(1, 9, 12, 1, C.cream); break;
      case 'cup': R(3, 3, 8, 8, c); R(3, 3, 8, 1, C.cream); break;
      case 'roll': R(1, 3, 12, 7, c); R(1, 3, 3, 7, '#00000033'); R(10, 5, 2, 3, '#ffffff66'); break;
      case 'whistle': R(2, 5, 8, 5, c); R(9, 4, 3, 3, c); R(4, 7, 2, 2, INK); break;
      case 'tent': for (let j = 0; j < 9; j++) R(7 - j * 0.7, 2 + j, 1 + j * 1.4, 1, c); R(6, 7, 2, 4, INK); break;
      case 'cards': R(2, 2, 7, 9, c); R(5, 3, 7, 9, C.cream); R(7, 6, 2, 2, C.red); break;
      case 'umbrella': R(1, 3, 12, 3, c); R(3, 2, 8, 1, c); R(7, 6, 1, 6, INK); R(5, 11, 2, 1, INK); break;
      case 'tube': R(3, 2, 6, 10, c); R(5, 0, 2, 2, C.orange); break;
      default: R(2, 2, 10, 10, c); R(2, 2, 10, 2, '#ffffff55');
    }
  }

  GAMES.def('pack-bag', function (it) {
    const ch = challenge(it, 'pack-bag'), P = ch.params || {};
    const items = (P.items || []).map(i => ({ id: i.id, name: i.name, need: i.need || (i.required ? 'required' : (i.useless || i.wrong) ? 'wrong' : 'optional'), weight: Number(i.weight != null ? i.weight : i.weightG) || 0 }));
    const maxW = Number(P.maxWeight != null ? P.maxWeight : P.maxWeightG) || 0, cap = P.capacityL;
    const order = K.shuffle(items);
    const picked = new Set();
    let checked = false, btns = {};
    const panel = setup('Le sac de course', C.cyan);
    const cx = K.cx;
    const weight = () => items.reduce((a, i) => a + (picked.has(i.id) ? i.weight : 0), 0);
    function paint() {
      for (const i of items) {
        const b = btns[i.id]; if (!b) continue; const on = picked.has(i.id);
        b.style.background = on ? '#ffd84f' : '#fff';
        b.querySelector('b').textContent = (on ? '✓ ' : '') + i.name;
        b.classList.remove('ok', 'ko'); b.style.borderStyle = 'solid';
        if (checked) { if (i.need === 'wrong' && on) { b.classList.add('ko'); b.style.background = '#ffc8c8'; } if (i.need === 'required' && !on) { b.style.borderStyle = 'dashed'; b.style.borderColor = '#e25a5a'; } else b.style.borderColor = ''; }
      }
    }
    function toggle(id) { if (picked.has(id)) picked.delete(id); else picked.add(id); AUDIO.blip(picked.has(id) ? 'open' : 'close'); paint(); }
    function ui() {
      K.msg('Mets dans le sac ce qu\'il faut, rien de plus.');
      panel.innerHTML = ''; btns = {};
      if (P.scenario) panel.append(quote(P.scenario));
      const grid = h('div', { class: 'choices', style: 'grid-template-columns:repeat(2,minmax(0,1fr));margin-top:8px;gap:6px' });
      order.forEach(i => { const b = h('button', { class: 'choice', style: 'padding:5px 7px;font-size:12.5px;line-height:1.2', onclick: () => toggle(i.id) }, h('b', {}, i.name), h('br'), h('small', { style: 'color:#7a6a7a' }, `${num(i.weight)} g`)); btns[i.id] = b; grid.append(b); });
      panel.append(grid, row(K.btn('Valider le sac', validate)));
      paint();
    }
    function validate() {
      checked = true; paint();
      const missed = items.filter(i => i.need === 'required' && !picked.has(i.id)), wrong = items.filter(i => i.need === 'wrong' && picked.has(i.id)), w = weight();
      const reasons = [];
      if (missed.length) reasons.push('✗ Oublié : ' + missed.map(i => i.name.toLowerCase()).join(', ') + '.');
      if (wrong.length > (P.maxWrong || 0)) reasons.push('✗ Inutile ici : ' + wrong.map(i => i.name.toLowerCase()).join(', ') + '. Chaque gramme se porte pendant des heures.');
      if (maxW && w > maxW) reasons.push(`✗ Trop lourd : ${num(w)} g pour ${num(maxW)} g au plus.`);
      const opt = items.filter(i => i.need === 'optional');
      const note = opt.length ? `Facultatif selon toi : ${opt.map(i => i.name.toLowerCase()).join(', ')}.` : '';
      if (!reasons.length) { winX(it, `Sac prêt : ${num(w)} g, rien ne manque.`, 'Le bon sac : la sécurité d\'abord (chaleur, lumière, alerte, eau), puis le minimum de poids.' + (note ? ' ' + esc(note) : '')); return; }
      loseX(it, 'Pas encore : regarde les cases marquées.', () => { ui(); }, reasons.map(esc).join('<br>') + '<br><small>Les oublis sont encadrés en pointillés rouges, les objets inutiles en rouge.</small>');
      // garder la grille visible sous les boutons pour corriger
      const grid = h('div', { class: 'choices', style: 'grid-template-columns:repeat(2,minmax(0,1fr));margin-top:8px;gap:6px;opacity:.85' });
      order.forEach(i => grid.append(btns[i.id])); K.ctrl.append(grid);
    }
    K.cur.key = e => { if (e.key === 'Enter') validate(); };
    ui();
    K.loop((dt, T) => {
      const w = weight();
      K.bg('#0f1824', '#14101c');
      // sac
      const bx = 18, by = 24;
      K.box(bx + 8, by - 8, 18, 20, '#3a4a6a'); K.box(bx + 74, by - 8, 18, 20, '#3a4a6a');
      K.box(bx, by, 100, 104, '#2c3c5c');
      cx.fillStyle = '#34486c'; cx.fillRect(bx, by, 100, 10); cx.fillStyle = '#22304a'; cx.fillRect(bx + 4, by + 14, 92, 86);
      cx.fillStyle = C.cyan; cx.fillRect(bx, by + 10, 100, 1);
      const inBag = order.filter(i => picked.has(i.id));
      const z = inBag.length <= 9 ? 2 : 1, per = z === 2 ? 3 : 6, cell = z === 2 ? 30 : 15;
      inBag.forEach((i, k) => {
        const col = k % per, rw = Math.floor(k / per), x = bx + 6 + col * cell, y = by + 98 - (rw + 1) * (cell + 1);
        cx.save(); cx.translate(x, y); cx.scale(z, z); drawItem(cx, i, 0, 0); cx.restore();
        if (checked && i.need === 'wrong' && Math.sin(T * 8) > 0) { cx.strokeStyle = C.red; cx.strokeRect(x - 0.5, y - 0.5, cell, cell); }
      });
      if (!inBag.length) txtC('VIDE', bx + 50, by + 50, '#4a5a7a');
      if (cap) K.txt(`${cap} L`, bx + 4, by + 2, C.cream, true);
      // poids
      const gx = 134, gw = 112, mx = Math.max(maxW * 1.4, w + 200, 1000);
      K.txt('POIDS', gx, 22, C.mute, true);
      K.txt(`${num(w)} G`, gx, 30, maxW && w > maxW ? C.red : C.cream);
      K.box(gx, 44, gw, 10, '#2a2238');
      cx.fillStyle = maxW && w > maxW ? C.red : C.green; cx.fillRect(gx, 44, Math.round(clamp(w / mx, 0, 1) * gw), 10);
      if (maxW) { const lx = gx + Math.round(maxW / mx * gw); cx.fillStyle = C.yellow; cx.fillRect(lx, 40, 1, 18); K.txt(`MAX ${num(maxW)} G`, Math.min(lx - 18, 210), 60, C.yellow, true); }
      K.txt(`${inBag.length} OBJETS`, gx, 74, C.cyan, true);
      if (checked) {
        const req = items.filter(i => i.need === 'required'), got = req.filter(i => picked.has(i.id)).length, bad = items.filter(i => i.need === 'wrong' && picked.has(i.id)).length;
        K.txt(`OBLIGATOIRES ${got}/${req.length}`, gx, 88, got === req.length ? C.green : C.red, true);
        K.txt(`INUTILES ${bad}`, gx, 98, bad ? C.red : C.green, true);
      }
      // météo du scénario
      const sc = slug(P.scenario || '');
      const wx = 222, wy = 118;
      if (/orage|pluie|changeante/.test(sc)) { cx.fillStyle = '#8a8aa0'; cx.fillRect(wx - 10, wy - 4, 22, 8); cx.fillRect(wx - 5, wy - 8, 12, 5); if (/orage/.test(sc)) { pline(cx, wx, wy + 4, wx - 3, wy + 10, C.yellow, 1); pline(cx, wx - 3, wy + 10, wx + 1, wy + 10, C.yellow, 1); pline(cx, wx + 1, wy + 10, wx - 2, wy + 16, C.yellow, 1); } else for (let k = 0; k < 4; k++) { cx.fillStyle = C.cyan; cx.fillRect(wx - 8 + k * 5, wy + 6 + ((T * 20 + k * 3) % 8 | 0), 1, 2); } }
      else { cx.fillStyle = C.yellow; cx.beginPath(); cx.arc(wx, wy, 6, 0, 7); cx.fill(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + T * 0.5; cx.fillRect(Math.round(wx + Math.cos(a) * 9), Math.round(wy + Math.sin(a) * 9), 1, 1); } }
      const deg = /(\d+)\s*degr/.exec(P.scenario || ''); if (deg) K.txt(`${deg[1]} C`, gx, 116, C.cream, true);
    });
  }, { pitch: 'Avant de partir, prépare ton sac : la sécurité d\'abord, le poids ensuite.', how: ['Lis la sortie et la météo.', 'Touche les objets à emporter.', 'Rien d\'oublié, rien d\'inutile, sous le poids maximal.'] });

  /* =====================================================================
     PACE-ESTIMATE : estimer son temps de course (km-effort)
     ===================================================================== */
  function profileOf(km, dplus, seed) {
    const r = rng(seed), N = 96, ph = [r() * 6, r() * 6, r() * 6], amp = [1, 0.5 + r() * 0.4, 0.25 + r() * 0.2], fr = [1 + (r() * 2 | 0), 3 + (r() * 3 | 0), 7 + (r() * 5 | 0)];
    let z = []; for (let k = 0; k <= N; k++) { const t = k / N; let v = 0; for (let j = 0; j < 3; j++) v += amp[j] * Math.sin(t * Math.PI * fr[j] + ph[j]); v *= Math.sin(t * Math.PI) * 0.8 + 0.2; z.push(v); }
    let asc = 0; for (let k = 1; k <= N; k++) asc += Math.max(0, z[k] - z[k - 1]);
    const s = asc ? dplus / asc : 0, mn = Math.min(...z);
    const base = km > 60 ? 1100 : km > 25 ? 700 : 300;
    return z.map(v => Math.round(base + (v - mn) * s));
  }

  GAMES.def('pace-estimate', function (it) {
    const ch = challenge(it, 'pace-estimate'), P0 = ch.params || {};
    let rounds;
    if (free(it)) rounds = allChallenges('pace-estimate').map(x => x.ch.params);
    if (!rounds || !rounds.length) rounds = [P0];
    rounds = rounds.map(p => ({ km: Number(p.distanceKm) || 10, dplus: Number(p.elevationGainM) || 0, pace: Number(p.flatPaceMinPerKm) || 6, level: p.level || '', method: p.method || '', exp: p.expectedMinutes, range: p.acceptedRangeMinutes, explain: p.explain || '' }));
    const n = rounds.length, need = free(it) && n > 1 ? Math.ceil(n * 2 / 3) : needOf(P0, ch, n);
    const panel = setup('Combien de temps ?', C.yellow);
    const cx = K.cx;
    let i = 0, res = [], guess = 0, revealed = false, prof = [], sl;
    const R = () => rounds[i];
    const expected = r => r.exp != null ? r.exp : (r.km + r.dplus / 100) * r.pace;
    const range = r => r.range || [expected(r) * 0.85, expected(r) * 1.15];
    const axisMax = r => Math.ceil(r.km * r.pace * 2.4 / 60) * 60;
    function setGuess(v) { guess = clamp(Math.round(v / 5) * 5, 10, axisMax(R())); if (sl) sl.value = guess; }
    function show() {
      const r = R(); revealed = false; prof = profileOf(r.km, r.dplus, Math.round(r.km * 7 + r.dplus));
      K.msg(`${n > 1 ? `Course ${i + 1} / ${n} · ` : ''}${r.km} km et ${num(r.dplus)} m de D+${r.level ? ` (niveau ${r.level})` : ''} : ton temps ?`);
      panel.innerHTML = '';
      const big = r.km * r.pace > 600, s1 = big ? 15 : 5, s2 = big ? 60 : 15;
      sl = h('input', { type: 'range', min: 10, max: axisMax(r), step: 5, value: 10, class: 'slider', oninput: e => setGuess(+e.target.value) });
      setGuess(r.km * r.pace);
      const sb = (l, d) => { const b = K.btn(l, () => setGuess(guess + d), 'ghost'); b.style.flex = '1'; b.style.justifyContent = 'center'; b.style.padding = '9px 4px'; return b; };
      panel.append(row(sb(`−${s2} min`, -s2), sb(`−${s1}`, -s1), sb(`+${s1}`, s1), sb(`+${s2} min`, s2)), row(sl));
      const hint = K.btn('Indice', () => { hint.remove(); panel.insertBefore(qx('Raisonne en <b>kilomètres-effort</b> : 100 m de montée coûtent à peu près 1 km à plat. Km-effort × allure à plat, puis une marge si le terrain est technique, de nuit ou en altitude.' + (r.method ? '<br>Méthode : ' + esc(r.method) + '.' : '')), panel.lastChild); }, 'ghost');
      panel.append(row(hint, K.btn('Valider', validate)));
    }
    function validate() {
      const r = R(), rg = range(r), ok = guess >= rg[0] && guess <= rg[1];
      res[i] = ok; revealed = true; draw(0, performance.now() / 1000);
      AUDIO.blip(ok ? 'good' : 'bad');
      const ex = (ok ? '✓ ' : '✗ ') + (r.explain ? esc(r.explain) : `Km-effort : ${r.km} + ${r.dplus / 100} = ${r.km + r.dplus / 100}, × ${fmtPace(r.pace)} par km. Fourchette acceptée : ${fmtMin(rg[0])} à ${fmtMin(rg[1])}.`);
      if (i < n - 1) {
        K.msg(ok ? `${fmtMin(guess)} : bien estimé !` : `${fmtMin(guess)} : ${guess < rg[0] ? 'trop optimiste' : 'trop prudent'}.`);
        panel.innerHTML = ''; panel.append(qx(ex), row(K.btn('Course suivante ▶', () => { i++; show(); })));
        return;
      }
      const okN = res.filter(Boolean).length;
      if (okN >= need) winX(it, n > 1 ? `${okN} / ${n} temps bien estimés.` : `${fmtMin(guess)} : estimation juste.`, ex);
      else loseX(it, n > 1 ? `${okN} / ${n}. Il en faut ${need}.` : `${fmtMin(guess)} : ${guess < rg[0] ? 'trop optimiste, la montée coûte cher' : 'trop prudent'}.`, replay(it), ex);
    }
    K.cur.key = e => { if (e.key === 'ArrowLeft') setGuess(guess - 5); if (e.key === 'ArrowRight') setGuess(guess + 5); if (e.key === 'Enter') validate(); };
    show();
    function draw(dt, T) {
      const r = R();
      K.bg('#141024', '#1d1430');
      if (n > 1) pips(cx, 6, 3, res, n, i);
      // profil
      const px0 = 26, pw = 222, py0 = 12, ph = 52, mn = Math.min(...prof), mx = Math.max(...prof), span = Math.max(1, mx - mn);
      K.box(px0, py0, pw, ph, '#0b0912');
      const yOf = a => py0 + ph - 4 - (a - mn) / span * (ph - 12);
      let py = null;
      for (let x = 0; x < pw; x++) {
        const t = x / (pw - 1) * (prof.length - 1), k = Math.floor(t), a = prof[k] + (prof[Math.min(prof.length - 1, k + 1)] - prof[k]) * (t - k), y = Math.round(yOf(a));
        const slope = (prof[Math.min(prof.length - 1, k + 1)] - prof[k]) / (r.km * 1000 / (prof.length - 1));
        cx.fillStyle = slope > 0.15 ? '#5a2a3a' : slope > 0.05 ? '#4a2a4a' : '#2e2442'; cx.fillRect(px0 + x, y, 1, py0 + ph - y);
        cx.fillStyle = C.yellow; cx.fillRect(px0 + x, py == null ? y : Math.min(py, y), 1, py == null ? 1 : Math.abs(y - py) + 1); py = y;
      }
      K.txt(`${num(mx)}`, 2, py0 + 2, C.mute, true); K.txt(`${num(mn)}`, 2, py0 + ph - 8, C.mute, true); K.txt('M', 2, py0 + 24, C.mute, true);
      const kmStep = r.km > 60 ? 20 : r.km > 25 ? 10 : 2;
      for (let k = 0; k <= r.km; k += kmStep) { const x = Math.round(px0 + k / r.km * (pw - 1)); cx.fillStyle = '#3a3050'; cx.fillRect(x, py0 + ph, 1, 3); K.txt(String(k), Math.min(x - 2, 244), py0 + ph + 4, C.mute, true); }
      // coureur qui parcourt le profil
      const tr = ((T || 0) * 0.08) % 1, rx = px0 + tr * (pw - 1), rk = tr * (prof.length - 1);
      drawRunner(cx, Math.round(rx), Math.round(yOf(prof[Math.round(rk)])) + 1, Math.sin((T || 0) * 12) > 0 ? 1 : 0, C.pink);
      // fiche
      const card = (x, v, l, c) => { K.box(x, 77, 76, 19, '#231a33'); K.txt(v, x + 3, 78, c); K.txt(l, x + 3, 89, C.mute, true); };
      card(6, `${r.km} KM`, 'DISTANCE', C.cream); card(90, `+${num(r.dplus)} M`, 'DENIVELE', C.orange); card(174, `${fmtPace(r.pace)}`, 'MIN/KM A PLAT', C.cyan);
      // axe des temps
      const ax = 10, aw = 236, ay = 127, am = axisMax(r), tx = v => Math.round(ax + v / am * aw);
      cx.fillStyle = '#3a3050'; cx.fillRect(ax, ay, aw, 2);
      const hs = am > 900 ? 240 : am > 360 ? 60 : 30;
      for (let v = 0; v <= am; v += hs) { cx.fillStyle = '#3a3050'; cx.fillRect(tx(v), ay - 2, 1, 6); if (v % 60 === 0) K.txt(`${v / 60}H`, Math.min(tx(v) - 2, 242), ay + 6, C.mute, true); }
      if (revealed) { const rg = range(r); cx.fillStyle = '#7cc46a88'; cx.fillRect(tx(rg[0]), ay - 5, Math.max(2, tx(rg[1]) - tx(rg[0])), 12); cx.fillStyle = C.yellow; cx.fillRect(tx(expected(r)), ay - 6, 1, 14); }
      const gxp = tx(guess); cx.fillStyle = C.pink; cx.fillRect(gxp - 1, ay - 8, 3, 10); cx.fillRect(gxp - 3, ay - 10, 7, 3);
      const gl = fmtMin(guess).toUpperCase(); K.txt(gl, clamp(gxp - txtW(gl) / 2, 2, 254 - txtW(gl)), ay - 20, C.pink);
    }
    K.loop(draw);
  }, { pitch: 'Distance, dénivelé, allure : estime ton temps de course avant de partir.', how: ['Lis le profil et la fiche.', '100 m de montée valent environ 1 km à plat.', 'Règle ton estimation et valide.'] });
  /* #####################################################################
     JEUX D'ACTION (cadre K.arcade de games.js) : temps réel, score, combo,
     jouables au doigt (pavés sous la toile, toucher la toile) comme au clavier.
     ##################################################################### */
  const snd = () => !!(AUDIO.ctx && AUDIO.on && AUDIO.ctx.state === 'running');
  const aNow = () => AUDIO.ctx.currentTime;
  const lerp = (a, b, t) => a + (b - a) * t;
  /* texte petit centré, texte grand centré avec ombre */
  const sT = (s, x, y, col) => K.txt(s, Math.round(x - txtW(s, true) / 2), y, col, true);
  const bT = (s, x, y, col) => { K.txt(s, Math.round(x - txtW(s) / 2) + 1, y + 1, INK); K.txt(s, Math.round(x - txtW(s) / 2), y, col); };
  /* petit panneau sombre arrondi au pixel */
  function panel(cx, x, y, w, hh, fill = 'rgba(11,9,18,.82)', line = '#3a3050') { cx.fillStyle = line; cx.fillRect(x + 1, y, w - 2, hh); cx.fillRect(x, y + 1, w, hh - 2); cx.fillStyle = fill; cx.fillRect(x + 1, y + 1, w - 2, hh - 2); }
  /* haut-parleur qui pulse */
  function speaker(cx, x, y, w, hh, pulse) {
    K.box(x, y, w, hh, '#1d1729');
    for (const [cy0, r] of [[y + hh * 0.3, w * 0.26], [y + hh * 0.72, w * 0.36]]) {
      const rr = r * (1 + pulse * 0.12);
      cx.fillStyle = '#0b0912'; cx.beginPath(); cx.arc(x + w / 2, cy0, rr, 0, 7); cx.fill();
      cx.fillStyle = '#3a3050'; cx.beginPath(); cx.arc(x + w / 2, cy0, rr * 0.55, 0, 7); cx.fill();
      cx.fillStyle = '#5a4a70'; cx.fillRect(Math.round(x + w / 2 - 1), Math.round(cy0 - 1), 2, 2);
    }
  }

  /* =====================================================================
     1. CALER LES BEATS : jeu de rythme (kick, clap, charley qui descendent)
     ===================================================================== */
  const RY = { bpm: 124, bars: 16, countIn: 8, lead: 1.3 };
  const RY_LANE = [
    { n: 'KICK', c: C.pink, steps: [0, 4, 8, 12] },
    { n: 'CLAP', c: C.yellow, steps: [4, 12] },
    { n: 'CHARLEY', c: C.cyan, steps: [2, 6, 10, 14] }
  ];
  const RY_SECT = [
    { from: 0, lanes: [0], name: 'KICK SUR CHAQUE TEMPS', tip: 'Le kick tombe sur les 4 temps de chaque mesure : c\'est le « four on the floor » de la house.' },
    { from: 4, lanes: [0, 1], name: 'CLAP SUR 2 ET 4', tip: 'Le clap double le kick sur les temps 2 et 4 : touche les deux pavés ensemble.' },
    { from: 8, lanes: [0, 2], name: 'CHARLEY A CONTRETEMPS', tip: 'Le charley ouvert tombe pile entre deux kicks : le contretemps, qui fait sautiller.' },
    { from: 12, lanes: [0, 1, 2], name: 'TOUT ENSEMBLE', tip: 'Kick, clap et charley : le squelette d\'un groove house.' }
  ];
  const ryLX = l => 82 + l * 31;
  const RY_HIT = 112;

  GAMES.def('rythme', function (it) {
    K.arcade(it, {
      id: 'rythme', title: 'Caler les beats', col: C.pink, tag: 'jeu de rythme · house a 124 bpm', countdown: false,
      playMsg: 'Écoute le décompte, puis touche chaque note quand elle arrive sur la ligne.',
      pads: [
        { id: 0, label: 'KICK', sub: 'F · ←', keys: ['f', 'ArrowLeft', ' '], col: C.pink },
        { id: 1, label: 'CLAP', sub: 'J · ↓', keys: ['j', 'ArrowDown'], col: C.yellow },
        { id: 2, label: 'CHARLEY', sub: 'K · →', keys: ['k', 'ArrowRight'], col: C.cyan }
      ],
      init(S, demo) {
        S.spb = 60 / RY.bpm; S.notes = [];
        for (let bar = 0; bar < RY.bars; bar++) {
          const sec = RY_SECT.filter(x => x.from <= bar).pop();
          for (const l of sec.lanes) for (const st of RY_LANE[l].steps) S.notes.push({ lane: l, b: RY.countIn + bar * 4 + st / 4, j: null });
        }
        S.notes.sort((a, b) => a.b - b.b);
        S.P = 0; S.B = 0; S.M = 0; S.jd = null; S.press = [0, 0, 0]; S.sched = 0; S.sect = -1; S.demo = demo;
        S.t0 = demo ? S.clock.now() - 2 : null;
      },
      begin(S) { S.t0 = S.clock.now() + 0.35; S.sched = 0; },
      pointer(S, type, x) { if (type === 'down') this.input(S, x < 113 ? 0 : x < 144 ? 1 : 2, true); },
      input(S, lane, on) {
        if (!on || S.t0 == null) return;
        S.press[lane] = 1;
        if (snd()) { const t = aNow(); if (lane === 0) AUDIO.kickAt(t, 0.95); else if (lane === 1) AUDIO.clapAt(t); else AUDIO.hatAt(t); }
        const g = S.clock.now();
        let best = null, bd = 1;
        for (const n of S.notes) { if (n.lane !== lane || n.j) continue; const d = g - (S.t0 + n.b * S.spb); if (Math.abs(d) < Math.abs(bd) && Math.abs(d) <= 0.16) { best = n; bd = d; } if (d < -0.2) break; }
        const x = ryLX(lane) + 14, J = (w, c, sub) => { S.jd = { w, c, sub, t: 0 }; };
        if (!best) { if (S.combo > 0) { S.miss(); J('HORS TEMPS', C.red); } return; }
        const ad = Math.abs(bd), ms = Math.round(bd * 1000);
        if (ad <= 0.05) { best.j = 'P'; S.P++; const g2 = S.hit(300); J('PARFAIT', C.green, '+' + g2); S.burst(x, RY_HIT, [RY_LANE[lane].c, C.cream], 12, 60); }
        else if (ad <= 0.1) { best.j = 'B'; S.B++; const g2 = S.hit(120); J('BIEN', C.cyan, (bd < 0 ? 'TOT ' : 'TARD ') + Math.abs(ms) + ' MS'); S.burst(x, RY_HIT, RY_LANE[lane].c, 6, 40); }
        else { best.j = 'M'; S.M++; S.miss(); J(bd < 0 ? 'TROP TOT' : 'TROP TARD', C.red); S.shake(2); }
      },
      step(S) {
        const g = S.clock.now(), spb = S.spb, s16 = spb / 4, endStep = (RY.countIn + RY.bars * 4 + 1) * 4;
        // sons programmés : décompte, kick guide discret, basse, accords
        while (S.sched <= endStep && S.t0 + S.sched * s16 < g + 0.3) {
          const k = S.sched++, a = S.clock.audioAt(S.t0 + k * s16);
          if (a == null || a < aNow() - 0.02) continue;
          if (k < RY.countIn * 4) { if (k % 4 === 0) AUDIO.tick(a, k % 16 === 0); continue; }
          const m = k - RY.countIn * 4, bar = Math.floor(m / 16), st = m % 16;
          if (bar >= RY.bars) { if (st === 0) { AUDIO.kickAt(a, 0.8); for (const n of [0, 3, 7, 10]) AUDIO.noteAt(a, 220 * Math.pow(2, n / 12), 1.2, 'triangle', 0.04); } continue; }
          const root = [0, 0, 5, 3][Math.floor(bar / 2) % 4];
          if (st % 4 === 0) AUDIO.kickAt(a, 0.22);
          if (st % 4 === 2) AUDIO.noteAt(a, 55 * Math.pow(2, (root + (st === 14 ? 12 : 0)) / 12), 0.17, 'sawtooth', 0.05);
          if (st === 0 && bar % 2 === 0) for (const n of [0, 3, 7, 10]) AUDIO.noteAt(a, 220 * Math.pow(2, (root + n) / 12), 0.5, 'triangle', 0.025);
        }
        // notes passées sans être touchées
        for (const n of S.notes) { if (n.j) continue; const d = g - (S.t0 + n.b * spb); if (d > 0.16) { n.j = 'M'; S.M++; S.miss(); S.jd = { w: 'RATE', c: C.red, t: 0 }; } else if (d < 0) break; }
        // changement de section
        const beatF = (g - S.t0) / spb - RY.countIn, bar = Math.floor(beatF / 4);
        const si = beatF < -3 ? -1 : RY_SECT.reduce((a, s, i) => (bar >= s.from ? i : a), 0);
        if (si !== S.sect && si >= 0) { S.sect = si; K.msg(RY_SECT[si].tip); if (si > 0) S.pop(RY_SECT[si].name, 128, 56, C.yellow); }
        for (let l = 0; l < 3; l++) S.press[l] = Math.max(0, S.press[l] - 0.12);
        const last = S.notes[S.notes.length - 1];
        if (g > S.t0 + last.b * spb + 1.4) {
          const tot = S.notes.length, acc = (S.P + 0.6 * S.B) / tot, pass = acc >= 0.7;
          S.end({
            pass, head: pass ? 'GROOVE CALE !' : 'ENCORE UN TOUR',
            sub: `precision ${Math.round(acc * 100)} pour cent · combo max ${S.maxCombo}`,
            msg: pass ? 'Tu tiens le tempo : kick sur chaque temps, clap sur 2 et 4, charley à contretemps.' : `Précision ${Math.round(acc * 100)} % : il en faut 70 %. Écoute le kick guide et anticipe la ligne.`,
            lines: [`Parfait ${S.P} · Bien ${S.B} · Raté ${S.M} · combo max ${S.maxCombo}`, 'House : souvent entre 118 et 128 BPM, kick sur chaque temps (« four on the floor »), clap sur 2 et 4, charley ouvert entre les kicks.']
          });
        }
      },
      draw(S, T) {
        const cx = K.cx, spb = S.spb;
        if (S.demo && S.t0 != null && S.clock.now() - S.t0 > 26) S.t0 = S.clock.now() - 2;
        const g = S.t0 != null ? S.clock.now() : 0;
        const beatF = S.t0 != null ? (g - S.t0) / spb : 0, ph = ((beatF % 1) + 1) % 1, pulse = beatF > 0 ? Math.max(0, 1 - ph * 3.5) : 0;
        // club : fond, faisceaux, foule
        K.bg('#100a1c', '#26173a');
        const beamC = [C.pink, C.cyan, C.violet, C.yellow];
        for (let k = 0; k < 4; k++) {
          const sw = Math.sin(T * 0.7 + k * 1.7) * 60, x0 = 30 + k * 64;
          cx.globalAlpha = 0.05 + 0.09 * pulse; cx.fillStyle = beamC[(k + Math.floor(Math.max(0, beatF) / 4)) % 4];
          cx.beginPath(); cx.moveTo(x0 - 3, 0); cx.lineTo(x0 + 3, 0); cx.lineTo(x0 + sw + 22, 144); cx.lineTo(x0 + sw - 22, 144); cx.fill();
        }
        cx.globalAlpha = 1;
        for (let k = 0; k < 26; k++) {
          const x = (k * 37) % 256, row = k % 3, bob = (pulse > 0.5 && (k + row) % 2 === 0) ? 2 : 0, y = 128 + row * 6 - bob;
          cx.fillStyle = ['#1c1230', '#22163a', '#2a1c44'][row]; cx.fillRect(x - 5, y, 11, 20); cx.fillRect(x - 3, y - 6, 7, 6);
          if ((k * 7) % 5 === 0 && pulse > 0.3) { cx.fillRect(x + 4, y - 11, 2, 7); }
        }
        // enceintes
        speaker(cx, 6, 74, 26, 46, pulse); speaker(cx, 224, 74, 26, 46, pulse);
        // couloirs
        const top = 6;
        panel(cx, 78, 2, 98, 132, 'rgba(10,8,18,.88)');
        for (let l = 0; l < 3; l++) { const x = ryLX(l); cx.fillStyle = l % 2 ? '#150f22' : '#1a1329'; cx.fillRect(x, top, 28, RY_HIT + 12 - top); cx.fillStyle = RY_LANE[l].c + '18'; cx.fillRect(x, top, 28, RY_HIT + 12 - top); }
        const yOf = b => RY_HIT - ((S.t0 + b * spb) - g) / RY.lead * (RY_HIT - top);
        // lignes de temps
        if (S.t0 != null) for (let b = Math.floor(beatF) - 1; b < beatF + RY.lead / spb + 1; b++) {
          const y = Math.round(yOf(b)); if (y < top || y > RY_HIT + 10) continue;
          const isBar = b >= RY.countIn && (b - RY.countIn) % 4 === 0;
          cx.fillStyle = isBar ? '#5a4a78' : '#2e2444'; cx.fillRect(82, y, 90, 1);
        }
        // notes
        for (const n of S.notes) {
          const y = yOf(n.b); if (y < top - 8 || y > RY_HIT + 20) continue;
          if (n.j === 'P' || n.j === 'B') continue;
          const x = ryLX(n.lane) + 2, col = n.j === 'M' ? '#4a3c5a' : RY_LANE[n.lane].c, yy = Math.round(y) - 3;
          cx.fillStyle = INK; cx.fillRect(x - 1, yy - 1, 26, 8);
          cx.fillStyle = col; cx.fillRect(x, yy, 24, 6);
          cx.fillStyle = n.j === 'M' ? '#5a4c6a' : '#ffffffaa'; cx.fillRect(x + 1, yy, 22, 1);
          cx.fillStyle = '#00000044'; cx.fillRect(x, yy + 5, 24, 1);
          if (n.lane === 0 && !n.j) { cx.fillStyle = INK; cx.fillRect(x + 10, yy + 2, 4, 2); }
        }
        // ligne de frappe et récepteurs
        cx.fillStyle = '#fff6e8'; cx.fillRect(80, RY_HIT - 1, 94, 1);
        for (let l = 0; l < 3; l++) {
          const x = ryLX(l), p = S.press[l], c = RY_LANE[l].c;
          cx.fillStyle = INK; cx.fillRect(x, RY_HIT - 5, 28, 11);
          cx.fillStyle = p > 0 ? c : '#2a2238'; cx.fillRect(x + 1, RY_HIT - 4, 26, 9);
          cx.fillStyle = c; cx.fillRect(x + 1, RY_HIT - 4, 26, 1); cx.fillRect(x + 1, RY_HIT + 4, 26, 1); cx.fillRect(x + 1, RY_HIT - 4, 1, 9); cx.fillRect(x + 26, RY_HIT - 4, 1, 9);
          if (p > 0) { cx.globalAlpha = p * 0.35; cx.fillStyle = c; cx.fillRect(x, top, 28, RY_HIT - top); cx.globalAlpha = 1; }
          sT(RY_LANE[l].n, x + 14, RY_HIT + 10, p > 0 ? C.cream : c);
        }
        // verdict
        if (S.jd) { S.jd.t += 1 / 60; const j = S.jd; if (j.t < 0.55) { cx.globalAlpha = Math.min(1, (0.55 - j.t) * 5); K.txtBig(j.w, 127, 60 - Math.max(0, 0.08 - j.t) * 60, j.c, 2, true); if (j.sub) { const c = K.txtImg(j.sub, C.cream, true); cx.drawImage(c, Math.round(127 - c.width / 2), 78); } cx.globalAlpha = 1; } }
        // décompte
        if (S.t0 != null && !S.demo && beatF < RY.countIn && beatF > -1) {
          const n = RY.countIn - Math.floor(beatF);
          if (n <= 4) K.txtBig(String(n), 128, 40, C.yellow, 3, true); else bT('ECOUTE...', 128, 46, C.cream);
        }
        // panneau gauche : score, combo
        panel(cx, 4, 4, 70, 64);
        K.txt('SCORE', 9, 8, C.mute, true);
        bT(S.fmt(S.score), 39, 16, C.cream);
        K.txt('COMBO', 9, 30, C.mute, true);
        K.txtBig(String(S.combo), 39, 38, S.combo >= 8 ? C.yellow : C.cream, 2, true);
        if (S.mult() > 1) { cx.fillStyle = C.pink; cx.fillRect(52, 28, 19, 9); K.txt('X' + S.mult(), 54, 28, INK); }
        // panneau droit : mesure, section, précision
        panel(cx, 182, 4, 70, 64);
        const bar = S.t0 == null ? 0 : Math.max(0, Math.min(RY.bars, Math.floor((beatF - RY.countIn) / 4) + 1));
        K.txt('MESURE', 187, 8, C.mute, true);
        bT(`${bar}/${RY.bars}`, 217, 16, C.cream);
        const sec = RY_SECT[Math.max(0, S.sect)];
        const words = sec.name.split(' '); let line = '', ly = 30;
        for (const w of words) { if (txtW(line + ' ' + w, true) > 62 && line) { K.txt(line, 187, ly, C.yellow, true); ly += 7; line = w; } else line = line ? line + ' ' + w : w; }
        K.txt(line, 187, ly, C.yellow, true);
        const judged = S.P + S.B + S.M, acc = judged ? Math.round((S.P + 0.6 * S.B) / judged * 100) : 100;
        K.txt('PRECISION', 187, 50, C.mute, true); K.txt(acc + '%', 187, 57, acc >= 70 ? C.green : C.orange);
        // progression du morceau
        const prog = S.t0 == null ? 0 : clamp((beatF - RY.countIn) / (RY.bars * 4), 0, 1);
        cx.fillStyle = '#2a2238'; cx.fillRect(4, 138, 248, 3); cx.fillStyle = C.pink; cx.fillRect(4, 138, Math.round(248 * prog), 3);
      }
    });
  }, { pitch: 'Un groove house à 124 BPM : touche le kick, le clap et le charley pile quand ils passent la ligne.', how: ['Les notes descendent vers la ligne blanche : touche le pavé de la bonne couleur quand elles l\'atteignent.', 'Parfait à 50 ms près, Bien à 100 ms ; une série (combo) multiplie les points.', '70 % de précision pour réussir. Clavier : F, J, K ou les flèches.'] });

  /* =====================================================================
     2. BOURSE AUX DISQUES : toucher les pochettes qui collent au critère
     ===================================================================== */
  const DG_GEN = [
    { g: 'HOUSE', lo: 120, hi: 126, c: C.orange }, { g: 'TECHNO', lo: 128, hi: 138, c: C.cyan }, { g: 'DNB', lo: 170, hi: 176, c: C.violet },
    { g: 'HIP-HOP', lo: 86, hi: 98, c: C.yellow }, { g: 'DISCO', lo: 112, hi: 122, c: C.green }, { g: 'TRANCE', lo: 134, hi: 142, c: C.pink }
  ];
  const DG_NAME = { HOUSE: 'la house', TECHNO: 'la techno', DNB: 'la drum and bass', 'HIP-HOP': 'le hip-hop', DISCO: 'le disco', TRANCE: 'la trance' };
  const CAM_HUE = ['#ff4fc8', '#ff4f6a', '#ff7a45', '#ffb03a', '#ffe14a', '#c6ec4a', '#6fdc5a', '#45d6a0', '#3fc8e0', '#4f9aff', '#7a6bff', '#b05aff'];
  const camCompat = (a, b) => (a.n === b.n) || (a.l === b.l && (Math.abs(a.n - b.n) === 1 || Math.abs(a.n - b.n) === 11));
  const keyS = k => k.n + k.l;
  const DG_ROUNDS = 4, DG_LEN = 11;

  function dgCriterion(r) {
    if (r === 0) { const g = K.pick(['HOUSE', 'TECHNO', 'DNB', 'HIP-HOP']); return { kind: 'genre', g, head: `PRENDS ${g === 'DNB' ? 'LA DNB' : g === 'HIP-HOP' ? 'LE HIP-HOP' : 'LA ' + g}`, sub: 'LIS LE GENRE EN HAUT DE LA POCHETTE', say: `Prends ${DG_NAME[g]}${g === 'DNB' ? ' (DNB)' : ''}, laisse le reste.`, ok: s => s.g === g }; }
    if (r === 1 || r === 3) {
      const R = r === 1 ? K.pick([[120, 126], [128, 134]]) : K.pick([[118, 124], [130, 136], [168, 174]]);
      return { kind: 'bpm', lo: R[0], hi: R[1], head: `${R[0]} A ${R[1]} BPM`, sub: 'LIS LE TEMPO AU CENTRE', say: `Prends seulement les disques entre ${R[0]} et ${R[1]} BPM.`, ok: s => s.bpm >= R[0] && s.bpm <= R[1] };
    }
    const k = { n: 1 + (Math.random() * 12 | 0), l: K.pick(['A', 'B']) };
    return { kind: 'key', k, head: `COMPATIBLE ${keyS(k)}`, sub: 'MEME NOMBRE, OU VOISIN AVEC LA MEME LETTRE', say: `Le disque qui joue est en ${keyS(k)} (roue de Camelot) : prends les tonalités compatibles.`, ok: s => camCompat(s.k, k) };
  }
  function dgSleeve(crit, want) {
    let s = null;
    for (let tries = 0; tries < 40; tries++) {
      let G = K.pick(DG_GEN), k = { n: 1 + (Math.random() * 12 | 0), l: K.pick(['A', 'B']) };
      if (want && crit.kind === 'genre') G = DG_GEN.find(x => x.g === crit.g);
      if (want && crit.kind === 'bpm') { const c = DG_GEN.filter(x => x.hi >= crit.lo && x.lo <= crit.hi); G = K.pick(c.length ? c : DG_GEN); }
      if (want && crit.kind === 'key') k = K.pick([{ n: crit.k.n, l: crit.k.l }, { n: crit.k.n, l: crit.k.l === 'A' ? 'B' : 'A' }, { n: crit.k.n % 12 + 1, l: crit.k.l }, { n: (crit.k.n + 10) % 12 + 1, l: crit.k.l }]);
      let lo = G.lo, hi = G.hi;
      if (crit.kind === 'bpm') { if (want) { lo = Math.max(lo, crit.lo); hi = Math.min(hi, crit.hi); } else if (Math.random() < 0.45) { const near = K.pick([crit.lo - 2, crit.lo - 1, crit.hi + 1, crit.hi + 2]); if (near >= G.lo - 2 && near <= G.hi + 2) { lo = hi = near; } } }
      s = { g: G.g, c: G.c, bpm: Math.round(K.rnd(lo, Math.max(lo, hi) + 0.99)) | 0, k, art: Math.random() * 4 | 0, lab: K.pick(['#fff6e8', '#ffd84f', '#52f2ff', '#ff4fa0']) };
      if (s.bpm > hi) s.bpm = hi;
      if (crit.ok(s) === want) return s;
    }
    return s;
  }
  function drawSleeve(cx, s, x, y, hl) {
    x = Math.round(x); y = Math.round(y);
    // disque qui dépasse
    cx.fillStyle = '#0b0912'; cx.beginPath(); cx.arc(x + 22, y + 2, 17, Math.PI, 0); cx.fill();
    cx.strokeStyle = '#2a2238'; cx.beginPath(); cx.arc(x + 22, y + 2, 12, Math.PI + 0.3, -0.3); cx.stroke();
    cx.fillStyle = s.lab; cx.fillRect(x + 19, y - 4, 6, 4);
    // pochette
    cx.fillStyle = hl || INK; cx.fillRect(x - 1, y - 1, 46, 46);
    cx.fillStyle = s.c; cx.fillRect(x, y, 44, 44);
    cx.fillStyle = '#00000038';
    if (s.art === 0) { for (let r = 18; r > 4; r -= 5) { cx.beginPath(); cx.arc(x + 22, y + 26, r, 0, 7); cx.fill(); } }
    else if (s.art === 1) { for (let k = -44; k < 44; k += 8) for (let j = 0; j < 44; j++) { const xx = k + j; if (xx >= 0 && xx < 44) cx.fillRect(x + xx, y + j, 3, 1); } }
    else if (s.art === 2) { cx.fillRect(x + 4, y + 12, 36, 28); cx.fillStyle = '#ffffff30'; cx.fillRect(x + 8, y + 16, 12, 12); }
    else { for (let j = 0; j < 44; j += 6) for (let i = (j / 6) % 2 * 6; i < 44; i += 12) cx.fillRect(x + i, y + j, 6, 6); }
    cx.fillStyle = '#ffffff40'; cx.fillRect(x, y, 44, 1);
    // bandeau genre
    cx.fillStyle = '#0b0912e0'; cx.fillRect(x, y + 2, 44, 8);
    sT(s.g, x + 22, y + 3, C.cream);
    // tempo
    cx.fillStyle = INK; cx.fillRect(x + 4, y + 13, 36, 13); cx.fillStyle = C.cream; cx.fillRect(x + 5, y + 14, 34, 11);
    const bs = String(s.bpm), bw = txtW(bs) + 1 + 11;
    K.txt(bs, x + 22 - bw / 2, y + 15, INK); K.txt('BPM', x + 22 - bw / 2 + txtW(bs) + 2, y + 18, '#8a3050', true);
    // tonalité (pastille de la roue de Camelot)
    const ks = keyS(s.k), kw = txtW(ks) + 6;
    cx.fillStyle = INK; cx.fillRect(x + 22 - kw / 2 - 1, y + 29, kw + 2, 13);
    cx.fillStyle = CAM_HUE[s.k.n % 12]; cx.fillRect(x + 22 - kw / 2, y + 30, kw, 11);
    K.txt(ks, x + 22 - kw / 2 + 3, y + 31, INK);
  }

  GAMES.def('digging-rush', function (it) {
    K.arcade(it, {
      id: 'digging-rush', title: 'Bourse aux disques', col: C.orange, tag: 'touche les bonnes pochettes', readyTip: 'lis la demande en haut',
      pads: [{ id: 'take', label: 'PRENDRE', sub: 'Espace · disque au centre', keys: [' ', 'Enter', 'ArrowDown'], col: C.orange }],
      init(S, demo) {
        S.lives = 3; S.good = 0; S.bad = 0; S.missed = 0; S.round = 0; S.rt = DG_LEN; S.ban = 1.6; S.sl = []; S.gap = 0; S.taken = [];
        S.crit = dgCriterion(0); S.speed = 44; S.demo = demo;
        for (let x = 20; x < 260; x += 58) { const s = dgSleeve(S.crit, Math.random() < 0.5); s.x = x; S.sl.push(s); }
        if (!demo) K.msg(S.crit.say);
      },
      input(S, id, on) { if (on) { let best = null, bd = 30; for (const s of S.sl) { if (s.done) continue; const d = Math.abs(s.x + 22 - 128); if (d < bd) { bd = d; best = s; } } if (best) this.take(S, best); else S.pop('RIEN AU CENTRE', 128, 50, C.mute); } },
      pointer(S, type, x, y) { if (type !== 'down') return; for (const s of S.sl) if (!s.done && x >= s.x - 4 && x <= s.x + 48 && y >= S.rowY - 10 && y <= S.rowY + 48) { this.take(S, s); return; } },
      take(S, s) {
        s.done = true;
        if (S.crit.ok(s)) {
          S.good++; const p = S.hit(100); s.fly = 0; s.fx0 = s.x; S.pop('+' + p, s.x + 22, S.rowY - 6, C.green); S.burst(s.x + 22, S.rowY + 20, [s.c, C.cream], 12, 70);
          AUDIO.blip('good'); if (snd()) AUDIO.noteAt(aNow(), 523 * Math.pow(2, Math.min(12, S.combo) / 12), 0.12, 'square', 0.04);
        } else {
          S.bad++; S.lives--; S.miss(); s.bad = 0.6; S.shake(4); S.flash(C.red, 0.3); AUDIO.blip('bad');
          S.pop('PAS CELUI-LA', s.x + 22, S.rowY - 6, C.red);
          K.msg(`Raté : ${s.g === 'DNB' ? 'drum and bass' : s.g.toLowerCase()} à ${s.bpm} BPM, en ${keyS(s.k)}. ${S.crit.say}`);
          if (S.lives <= 0) this.over(S);
        }
      },
      over(S) {
        const pass = S.lives > 0 && S.good >= 10;
        S.end({
          pass, score: S.score + Math.max(0, S.lives) * 200, head: S.lives <= 0 ? 'PLUS DE VIES' : pass ? 'BAC REMPLI !' : 'PAS ASSEZ',
          sub: `${S.good} bons disques · ${S.bad} erreurs · ${S.missed} rates`,
          msg: pass ? 'Tu lis une pochette en un clin d\'œil : genre, tempo, tonalité.' : S.lives <= 0 ? 'Trois erreurs : prends le temps de lire avant de toucher.' : `${S.good} bons disques : il en faut 10. Lis la demande, puis vise.`,
          lines: ['Repères courants (pas des règles) : hip-hop 85-100 BPM, house 118-128, techno 125-140, drum and bass vers 170.', 'Roue de Camelot : même nombre (A ↔ B) ou nombre voisin avec la même lettre, ça sonne juste ensemble.']
        });
      },
      step(S, dt) {
        S.rowY = 72;
        S.rt -= dt; S.ban = Math.max(0, S.ban - dt);
        if (S.rt <= 0) {
          S.round++;
          if (S.round >= DG_ROUNDS) return this.over(S);
          S.crit = dgCriterion(S.round); S.rt = DG_LEN; S.ban = 1.6; K.msg(S.crit.say); AUDIO.blip('open');
        }
        S.speed = 44 + S.round * 9 + (DG_LEN - S.rt) * 0.8;
        for (const s of S.sl) {
          s.x -= S.speed * dt;
          if (s.fly != null) s.fly += dt * 2.6;
          if (s.bad) s.bad = Math.max(0, s.bad - dt);
          if (!s.done && s.x < -46) { s.done = true; if (S.crit.ok(s) && S.ban <= 0) { S.missed++; S.miss(); S.pop('RATE', 24, S.rowY - 12, C.red); } else if (!S.crit.ok(s)) { S.score += 10; } }
        }
        S.sl = S.sl.filter(s => s.x > -60 && !(s.fly != null && s.fly >= 1));
        const lastX = S.sl.length ? Math.max(...S.sl.map(s => s.x)) : 0;
        if (lastX < 256 - K.rnd(52, 66)) { const s = dgSleeve(S.crit, Math.random() < 0.52); s.x = 262; S.sl.push(s); }
      },
      draw(S, T) {
        const cx = K.cx; S.rowY = 72;
        // stand de la bourse : mur, affiches, guirlande
        K.bg('#2a1826', '#160e1c');
        const post = [C.pink, C.cyan, C.yellow, C.violet, C.green];
        for (let k = 0; k < 7; k++) { const x = 6 + k * 37, y = 52 + (k % 2) * 3; cx.fillStyle = '#00000055'; cx.fillRect(x + 2, y + 2, 22, 26); cx.fillStyle = post[k % 5] + '40'; cx.fillRect(x, y, 22, 26); cx.fillStyle = '#ffffff1c'; cx.fillRect(x + 3, y + 4, 16, 3); cx.fillRect(x + 3, y + 10, 10, 2); }
        for (let x = 0; x < 256; x += 2) { const y = 46 + Math.round(Math.sin(x / 40 * Math.PI) * 2); cx.fillStyle = '#3a2a3a'; cx.fillRect(x, y, 2, 1); }
        for (let k = 0; k < 13; k++) { const x = 8 + k * 20, y = 47 + Math.round(Math.sin((x) / 40 * Math.PI) * 2), on = (Math.floor(T * 4) + k) % 3 !== 0; cx.fillStyle = on ? post[k % 5] : '#3a2a3a'; cx.fillRect(x, y, 3, 3); }
        // table et bac
        cx.fillStyle = '#4a2c24'; cx.fillRect(0, S.rowY + 40, 256, 40); cx.fillStyle = '#6b3f32'; cx.fillRect(0, S.rowY + 40, 256, 3); cx.fillStyle = '#87553d'; cx.fillRect(0, S.rowY + 43, 256, 1);
        for (let x = ((-S.t * S.speed) % 32 + 32) % 32 - 32; x < 256; x += 32) { cx.fillStyle = '#3a2219'; cx.fillRect(Math.round(x), S.rowY + 48, 1, 30); }
        // zone centrale (clavier)
        cx.fillStyle = '#ffd84f14'; cx.fillRect(102, S.rowY - 22, 52, 66);
        cx.fillStyle = '#ffd84f66'; for (let y = S.rowY - 22; y < S.rowY + 44; y += 4) { cx.fillRect(102, y, 1, 2); cx.fillRect(153, y, 1, 2); }
        // pochettes
        for (const s of S.sl) {
          if (s.fly != null) { const f = clamp(s.fly, 0, 1), x = lerp(s.fx0, 4, f), y = lerp(S.rowY, 118, f) - Math.sin(f * Math.PI) * 30; cx.save(); cx.globalAlpha = 1 - f * 0.6; drawSleeve(cx, s, x, y); cx.restore(); continue; }
          const hl = s.bad ? (Math.sin(T * 40) > 0 ? C.red : INK) : null;
          drawSleeve(cx, s, s.x, S.rowY + (s.done && !s.fly ? 6 : 0), hl);
          if (s.done && s.bad != null) { cx.fillStyle = '#e25a5a99'; cx.fillRect(Math.round(s.x), S.rowY + 6, 44, 44); }
        }
        // ton bac
        K.box(4, 122, 48, 19, '#6b3f32'); cx.fillStyle = '#87553d'; cx.fillRect(4, 122, 48, 3);
        K.txt('TON BAC', 8, 127, C.cream, true); K.txt(String(S.good), 38, 129, C.yellow);
        // bannière de la demande
        const bw = clamp(txtW(S.crit.head) * 2 + 16, 120, 164) | 0, bx = 128 - bw / 2 | 0, pulse = S.ban > 0 ? Math.abs(Math.sin(S.ban * 9)) : 0;
        cx.fillStyle = INK; cx.fillRect(bx - 2, 2, bw + 4, 26);
        cx.fillStyle = pulse > 0.5 ? C.yellow : C.cream; cx.fillRect(bx, 4, bw, 22);
        if (txtW(S.crit.head) * 2 + 8 <= bw) K.txtBig(S.crit.head, 128, 6, INK, 2, true, null); else K.txt(S.crit.head, Math.round(128 - txtW(S.crit.head) / 2), 10, INK);
        // score, vies, temps
        panel(cx, 2, 2, 40, 22); K.txt('SCORE', 5, 5, C.mute, true); K.txt(S.fmt(S.score), 5, 12, C.cream);
        panel(cx, 214, 2, 40, 22);
        for (let k = 0; k < 3; k++) { const x = 220 + k * 12, on = k < S.lives; cx.fillStyle = on ? '#0b0912' : '#3a3050'; cx.beginPath(); cx.arc(x + 4, 13, 5, 0, 7); cx.fill(); cx.fillStyle = on ? C.pink : '#2a2238'; cx.fillRect(x + 3, 12, 3, 3); }
        cx.fillStyle = '#2a2238'; cx.fillRect(bx, 29, bw, 3); cx.fillStyle = S.rt < 3 ? C.red : C.orange; cx.fillRect(bx, 29, Math.round(bw * S.rt / DG_LEN), 3);
        cx.fillStyle = '#0b0912d8'; cx.fillRect(0, 34, 256, 9); sT(S.crit.sub, 128, 36, '#e0d0f0');
        sT(`DEMANDE ${S.round + 1}/${DG_ROUNDS}`, 128, 134, C.mute);
        if (S.combo >= 2) { K.txt(`COMBO ${S.combo}`, 178, 128, S.combo >= 8 ? C.yellow : C.cream); if (S.mult() > 1) K.txt('X' + S.mult(), 236, 128, C.pink); }
      }
    });
  }, { pitch: 'La bourse aux disques ouvre : les pochettes défilent, touche celles qui collent à la demande (genre, tempo, tonalité).', how: ['Lis la demande en haut : un genre, une plage de BPM ou une tonalité compatible.', 'Touche les bonnes pochettes (ou Espace pour celle du centre) ; une erreur coûte une vie.', '10 bons disques, sans perdre tes 3 vies, pour réussir.'] });

  /* =====================================================================
     3. SAC A PREPARER : attraper l'obligatoire, laisser tomber l'inutile
     Liste inspirée d'un règlement de type UTMB pour un trail de 50 km (données du sujet).
     ===================================================================== */
  const SAC_MAX = 3500, SAC_TIME = 50;
  const SAC_ITEMS = [
    { id: 'survie', s: 'SURVIE', name: 'Couverture de survie', w: 70, need: 'req', tip: 'Couverture de survie : elle limite la perte de chaleur si tu dois t\'arrêter, blessé ou épuisé.' },
    { id: 'veste', s: 'VESTE', name: 'Veste imperméable à capuche', w: 300, need: 'req', tip: 'Veste imperméable à capuche : pluie et vent refroidissent vite, surtout en montagne.' },
    { id: 'gobelet', s: 'GOBELET', name: 'Gobelet', w: 20, need: 'req', tip: 'Gobelet : beaucoup de courses ne donnent plus de gobelets jetables aux ravitaillements.' },
    { id: 'eau', s: 'EAU 1 L', name: 'Réserve d\'eau', w: 1000, need: 'req', tip: 'Réserve d\'eau (souvent 1 litre au moins) : il faut boire entre deux ravitaillements.' },
    { id: 'frontale', s: 'FRONTALE', name: 'Frontale', w: 130, need: 'req', tip: 'Frontale et piles de rechange : départ à l\'aube, retard possible jusqu\'à la nuit.' },
    { id: 'bande', s: 'BANDE', name: 'Bande élastique adhésive', w: 60, need: 'req', tip: 'Bande élastique adhésive : pour maintenir un pansement ou soutenir une cheville.' },
    { id: 'sifflet', s: 'SIFFLET', name: 'Sifflet', w: 10, need: 'req', tip: 'Sifflet : il porte plus loin que la voix pour appeler à l\'aide.' },
    { id: 'tel', s: 'TELEPHONE', name: 'Téléphone chargé', w: 180, need: 'req', tip: 'Téléphone chargé : pour joindre les secours (112) et l\'organisation.' },
    { id: 'reserve', s: 'RESERVE', name: 'Réserve alimentaire', w: 250, need: 'req', tip: 'Réserve alimentaire : de quoi tenir si tu ralentis ou si un ravitaillement est loin.' },
    { id: 'tente', s: 'TENTE', name: 'Tente', w: 2500, need: 'no', tip: 'Tente : inutile sur une course d\'une journée, et 2,5 kg sur le dos.' },
    { id: 'sac-couchage', s: 'DUVET', name: 'Sac de couchage', w: 1300, need: 'no', tip: 'Sac de couchage : 1,3 kg qui ne servent à rien en course ; la couverture de survie suffit en cas d\'arrêt.' },
    { id: 'jeux', s: 'CARTES', name: 'Jeu de cartes', w: 100, need: 'no', tip: 'Jeu de cartes : rien à faire dans un sac de course, chaque gramme se porte des heures.' },
    { id: 'parapluie', s: 'PARAPLUIE', name: 'Parapluie de ville', w: 600, need: 'no', tip: 'Parapluie de ville : impossible à tenir en courant ; c\'est la veste qui protège.' },
    { id: 'serviette', s: 'SERVIETTE', name: 'Serviette de plage', w: 450, need: 'no', tip: 'Serviette de plage : lourde et inutile en course.' },
    { id: 'batons', s: 'BATONS', name: 'Bâtons', w: 300, need: 'opt', tip: 'Bâtons : facultatifs ici, utiles dans les longues montées ; le règlement de la course dit s\'ils sont permis.' },
    { id: 'creme', s: 'CREME', name: 'Crème solaire', w: 100, need: 'opt', tip: 'Crème solaire : facultative, mais utile au soleil et en altitude.' }
  ];
  const SAC_REQ = SAC_ITEMS.filter(i => i.need === 'req');
  const kg = g => (g / 1000).toFixed(1).replace('.', ',') + ' KG';

  function drawPack(cx, x, y, fill, T) {
    x = Math.round(x); y = Math.round(y);
    // gilet de trail vu de face : bretelles, poches à flasques, ouverture en haut
    cx.fillStyle = INK; cx.fillRect(x - 23, y - 1, 46, 24);
    cx.fillStyle = '#2f6fa8'; cx.fillRect(x - 22, y, 44, 22);
    cx.fillStyle = '#3f86c4'; cx.fillRect(x - 22, y, 44, 3);
    cx.fillStyle = '#1d3f66'; cx.fillRect(x - 20, y + 2, 40, 3);
    cx.fillStyle = '#0b0912'; cx.fillRect(x - 18, y + 1, 36, 2);
    cx.fillStyle = '#245a8c'; cx.fillRect(x - 21, y + 8, 10, 12); cx.fillRect(x + 11, y + 8, 10, 12);
    cx.fillStyle = C.cyan; cx.fillRect(x - 19, y + 5, 6, 3); cx.fillRect(x + 13, y + 5, 6, 3);
    cx.fillStyle = '#ffffff55'; cx.fillRect(x - 18, y + 9, 1, 9); cx.fillRect(x + 14, y + 9, 1, 9);
    cx.fillStyle = C.orange; cx.fillRect(x - 6, y + 10, 12, 2);
    cx.fillStyle = '#1d3f66'; cx.fillRect(x - 1, y + 4, 2, 18);
    // remplissage
    const f = clamp(fill, 0, 1.2);
    cx.fillStyle = f > 1 ? C.red : C.green; cx.fillRect(x - 21, y + 21, Math.round(42 * Math.min(1, f)), 1);
  }

  GAMES.def('sac-chute', function (it) {
    K.arcade(it, {
      id: 'sac-chute', title: 'Sac à préparer', col: C.cyan, tag: 'trail de 50 km · materiel obligatoire', readyTip: 'attrape le materiel obligatoire',
      playMsg: 'Glisse le doigt (ou ← →) pour déplacer le sac sous les objets.',
      pads: [{ id: 'L', label: '◀', sub: '← · Q', keys: ['ArrowLeft', 'q', 'a'], col: C.cyan }, { id: 'R', label: '▶', sub: '→ · D', keys: ['ArrowRight', 'd'], col: C.cyan }],
      init(S, demo) {
        S.bx = 128; S.tx = null; S.items = []; S.got = new Set(); S.w = 0; S.hearts = 3; S.left = SAC_TIME; S.spawnT = 0.4; S.inBag = [];
        S.bad = 0; S.avoided = 0; S.drops = 0; S.rain = Array.from({ length: 30 }, () => ({ x: Math.random() * 256, y: Math.random() * 144 }));
        if (demo) { S.items = [{ d: SAC_ITEMS[0], x: 60, y: 40, vy: 0, sw: 0 }, { d: SAC_ITEMS[9], x: 150, y: 20, vy: 0, sw: 1 }, { d: SAC_ITEMS[4], x: 200, y: 60, vy: 0, sw: 2 }]; }
      },
      pointer(S, type, x) { if (type === 'up') S.tx = null; else S.tx = x; },
      spawn(S) {
        const falling = new Set(S.items.map(i => i.d.id));
        const need = SAC_REQ.filter(i => !S.got.has(i.id) && !falling.has(i.id));
        const lastReq = S.items.some(i => i.d.need === 'req');
        let d;
        const r = Math.random();
        if (need.length && (r < 0.46 || (!lastReq && r < 0.62))) d = K.pick(need);
        else if (r < 0.86) d = K.pick(SAC_ITEMS.filter(i => i.need === 'no'));
        else d = K.pick(SAC_ITEMS.filter(i => i.need === 'opt'));
        let x = K.rnd(18, 238);
        for (let k = 0; k < 6 && S.items.some(i => Math.abs(i.x - x) < 34 && i.y < 40); k++) x = K.rnd(18, 238);
        const lvl = 1 - S.left / SAC_TIME;
        S.items.push({ d, x, y: -30, vy: K.rnd(38, 50) + lvl * 34, sw: Math.random() * 6 });
      },
      catch_(S, i) {
        const d = i.d, x = i.x;
        if (d.need === 'req') {
          S.got.add(d.id); S.w += d.w; S.inBag.push(d); const p = S.hit(100);
          S.pop(d.s, x, 92, C.green); S.pop('+' + p, x, 82, C.cream); S.burst(x, 104, [C.green, C.cream, C.cyan], 12, 60); AUDIO.blip('good');
          if (snd()) AUDIO.noteAt(aNow(), 440 * Math.pow(2, S.got.size / 12), 0.12, 'square', 0.035);
          K.msg('✓ ' + d.tip);
          if (S.got.size === SAC_REQ.length) this.over(S, true);
        } else if (d.need === 'opt') {
          S.w += d.w; S.inBag.push(d); S.score += 20; S.pop('FACULTATIF', x, 92, C.yellow); AUDIO.blip('open'); K.msg('~ ' + d.tip);
        } else {
          S.w += d.w; S.inBag.push(d); S.hearts--; S.bad++; S.miss(); S.score = Math.max(0, S.score - 100); S.shake(5); S.flash(C.red, 0.3); AUDIO.blip('bad');
          S.pop('INUTILE !', x, 92, C.red); K.msg('✗ ' + d.tip);
          if (S.hearts <= 0) this.over(S, false, 'Trois objets inutiles dans le sac.');
        }
        if (S.w > SAC_MAX && S.phase === 'play') this.over(S, false, `Sac trop lourd : ${kg(S.w).toLowerCase()} pour ${kg(SAC_MAX).toLowerCase()} au plus.`);
      },
      over(S, ok, why) {
        const missing = SAC_REQ.filter(i => !S.got.has(i.id)).map(i => i.name.toLowerCase());
        const pass = ok && S.w <= SAC_MAX;
        S.end({
          pass, score: S.score + (pass ? Math.round(S.left * 20) + S.hearts * 150 : 0), head: pass ? 'SAC BOUCLE !' : 'SAC INCOMPLET',
          sub: `obligatoire ${S.got.size}/${SAC_REQ.length} · poids ${S.w} g`,
          msg: pass ? `Tout l'obligatoire est dans le sac, ${kg(S.w).toLowerCase()} sur le dos.` : (why || 'Temps écoulé.') + (missing.length ? ` Il manque : ${missing.join(', ')}.` : ''),
          lines: ['Liste inspirée d\'un règlement de type UTMB : chaque course publie la sienne, à relire avant le départ (météo, distance, nuit).', 'Sécurité d\'abord (chaleur, lumière, alerte, eau), puis le moins de poids possible.']
        });
      },
      step(S, dt) {
        S.left -= dt;
        if (S.left <= 0) return this.over(S, false, 'Temps écoulé.');
        // déplacement du sac
        const sp = 190;
        if (S.tx != null) S.bx += clamp(S.tx - S.bx, -320 * dt, 320 * dt);
        else S.bx += ((S.down.R ? 1 : 0) - (S.down.L ? 1 : 0)) * sp * dt;
        S.bx = clamp(S.bx, 24, 232);
        // apparitions
        S.spawnT -= dt;
        if (S.spawnT <= 0) { this.spawn(S); S.spawnT = lerp(1.0, 0.62, 1 - S.left / SAC_TIME) * K.rnd(0.85, 1.15); }
        for (const i of [...S.items]) {
          i.y += i.vy * dt; i.sw += dt;
          const cxi = i.x + Math.sin(i.sw * 2) * 2;
          if (!i.done && i.y + 26 >= 102 && i.y + 26 <= 116 && Math.abs(cxi - S.bx) < 26) { i.done = true; this.catch_(S, { d: i.d, x: cxi }); if (S.phase !== 'play') return; }
          if (!i.done && i.y > 146) {
            i.done = true;
            if (i.d.need === 'req') { S.miss(); S.pop('OUBLIE : ' + i.d.s, clamp(cxi, 40, 216), 120, C.orange); K.msg(`Tu as laissé passer : ${i.d.name.toLowerCase()}. Il reviendra.`); AUDIO.blip('close'); }
            else if (i.d.need === 'no') { S.avoided++; S.hit(25); S.pop('BIEN VU', clamp(cxi, 30, 226), 124, C.cyan); }
          }
        }
        S.items = S.items.filter(i => !i.done);
      },
      draw(S, T) {
        const cx = K.cx;
        // aube en montagne, arche de départ
        K.bg('#211838', '#7a4a6a');
        cx.fillStyle = '#ffd84f55'; cx.beginPath(); cx.arc(196, 92, 22, 0, 7); cx.fill();
        cx.fillStyle = '#3a2a52'; for (let x = 0; x < 256; x++) { const y = 70 - Math.abs(((x + 30) % 90) - 45) * 0.9 + Math.sin(x * 0.2) * 2; cx.fillRect(x, Math.round(y), 1, 144); }
        cx.fillStyle = '#e8e0f0'; for (let x = 0; x < 256; x++) { const y = 70 - Math.abs(((x + 30) % 90) - 45) * 0.9 + Math.sin(x * 0.2) * 2; if (y < 46) cx.fillRect(x, Math.round(y), 1, Math.round(46 - y)); }
        cx.fillStyle = '#2c2244'; for (let x = 0; x < 256; x++) { const y = 96 - Math.abs(((x * 1.4 + 10) % 60) - 30) * 0.5; cx.fillRect(x, Math.round(y), 1, 144); }
        // arche
        cx.fillStyle = '#1a1426'; cx.fillRect(60, 64, 3, 54); cx.fillRect(193, 64, 3, 54);
        cx.fillStyle = C.orange; cx.fillRect(58, 58, 140, 10); cx.fillStyle = '#c0602a'; cx.fillRect(58, 66, 140, 2);
        sT('DEPART · 50 KM', 128, 60, INK);
        // sol
        cx.fillStyle = '#3e5a3a'; cx.fillRect(0, 118, 256, 26); cx.fillStyle = '#5a7a4a'; cx.fillRect(0, 118, 256, 2);
        for (let k = 0; k < 20; k++) { cx.fillStyle = '#4a6a42'; cx.fillRect((k * 53) % 256, 124 + (k * 7) % 16, 3, 1); }
        // pluie légère (météo changeante)
        cx.fillStyle = '#9ad8ff55'; for (const r of S.rain) { r.y = (r.y + 2.2) % 144; r.x = (r.x + 0.5) % 256; cx.fillRect(Math.round(r.x), Math.round(r.y), 1, 3); }
        // objets qui tombent
        for (const i of S.items) {
          const x = i.x + Math.sin(i.sw * 2) * 2, y = i.y;
          cx.fillStyle = '#00000033'; cx.fillRect(Math.round(x - 10), 117, 20, 2);
          cx.save(); cx.translate(Math.round(x - 14), Math.round(y)); cx.scale(2, 2); drawItem(cx, i.d, 0, 0); cx.restore();
          const lw = txtW(i.d.s, true) + 4; cx.fillStyle = '#0b0912cc'; cx.fillRect(Math.round(x - lw / 2), Math.round(y) + 29, lw, 7); sT(i.d.s, x, Math.round(y) + 30, C.cream);
        }
        // sac
        drawPack(cx, S.bx, 104, S.w / SAC_MAX, T);
        // HUD : liste de l'obligatoire
        panel(cx, 2, 2, 142, 19);
        SAC_REQ.forEach((d, k) => {
          const x = 5 + k * 15, y = 4, ok = S.got.has(d.id);
          cx.save(); cx.globalAlpha = ok ? 1 : 0.28; drawItem(cx, d, x, y); cx.restore();
          if (ok) { cx.fillStyle = C.green; cx.fillRect(x + 10, y + 11, 4, 4); }
        });
        // score, vies, temps
        panel(cx, 148, 2, 106, 19);
        K.txt(S.fmt(S.score), 152, 7, C.cream);
        for (let k = 0; k < 3; k++) { const x = 215 + k * 12, on = k < S.hearts; cx.fillStyle = on ? C.red : '#3a3050'; cx.fillRect(x, 8, 3, 3); cx.fillRect(x + 4, 8, 3, 3); cx.fillRect(x, 10, 7, 3); cx.fillRect(x + 1, 13, 5, 1); cx.fillRect(x + 2, 14, 3, 1); cx.fillRect(x + 3, 15, 1, 1); }
        cx.fillStyle = '#2a2238'; cx.fillRect(2, 23, 252, 3); cx.fillStyle = S.left < 10 ? C.red : C.cyan; cx.fillRect(2, 23, Math.round(252 * clamp(S.left / SAC_TIME, 0, 1)), 3);
        // jauge de poids
        const gx = 244, gy = 36, gh = 74, f = clamp(S.w / (SAC_MAX * 1.15), 0, 1);
        panel(cx, 238, 29, 17, 88); sT('KG', 246, 30, C.mute);
        K.box(gx, gy, 7, gh, '#1a1426');
        cx.fillStyle = S.w > SAC_MAX ? C.red : S.w > SAC_MAX * 0.85 ? C.orange : C.green; cx.fillRect(gx, gy + gh - Math.round(gh * f), 7, Math.round(gh * f));
        const my = gy + gh - Math.round(gh / 1.15); cx.fillStyle = C.yellow; cx.fillRect(gx - 3, my, 11, 1);
        cx.fillStyle = '#0b0912'; cx.fillRect(221, my - 3, 15, 7); K.txt('MAX', 222, my - 2, C.yellow, true);
        const ws = kg(S.w); panel(cx, 252 - txtW(ws) - 6, 126, txtW(ws) + 8, 13); K.txt(ws, 252 - txtW(ws) - 2, 128, S.w > SAC_MAX * 0.85 ? C.orange : C.cream);
        if (S.combo >= 3) { panel(cx, 2, 126, 70, 13); K.txt(`COMBO ${S.combo}`, 5, 128, S.combo >= 8 ? C.yellow : C.cream); if (S.mult() > 1) K.txt('X' + S.mult(), 56, 128, C.pink); }
      }
    });
  }, { pitch: 'Trail de 50 km, départ à l\'aube, météo changeante : attrape le matériel obligatoire, laisse tomber l\'inutile, surveille le poids.', how: ['Glisse le doigt sur la toile (ou ← →, ◀ ▶) pour placer le sac sous les objets.', 'Les 9 objets obligatoires sont en haut ; un objet inutile coûte une vie et du poids.', 'Tout l\'obligatoire, moins de 3,5 kg, en 50 secondes. La liste exacte dépend de chaque course.'] });

  /* =====================================================================
     4. COURSE DE COTE : gérer son effort sur un profil (vue de profil)
     ===================================================================== */
  const CO = { D: 5000, step: 5, k: 48, mpx: 4 };
  const CO_SEG = [[300, 0.01], [450, 0.07], [350, 0.17], [250, 0.22], [450, -0.1], [450, 0.0], [400, 0.11], [300, 0.2], [350, -0.14], [550, -0.04], [600, 0.03], [550, 0.0]];
  function coProfile() {
    const n = CO.D / CO.step + 1, raw = [];
    let i = 0;
    for (const [len, g] of CO_SEG) for (let m = 0; m < len; m += CO.step) raw[i++] = g;
    while (raw.length < n) raw.push(0);
    const gr = raw.map((_, k) => { let s = 0, c = 0; for (let j = -6; j <= 6; j++) { const v = raw[k + j]; if (v != null) { s += v; c++; } } return s / c; });
    const z = [200]; for (let k = 1; k < n; k++) z[k] = z[k - 1] + gr[k - 1] * CO.step;
    let up = 0; for (let k = 1; k < n; k++) up += Math.max(0, z[k] - z[k - 1]);
    return { z, gr, up: Math.round(up) };
  }
  const CO_P = coProfile();
  const coAt = (arr, m) => { const f = clamp(m / CO.step, 0, arr.length - 1), k = Math.floor(f), t = f - k; return k + 1 < arr.length ? lerp(arr[k], arr[k + 1], t) : arr[k]; };
  /* vitesse (km/h) et variation du souffle (par seconde réelle) selon la pente et le mode */
  function coModel(g, mode) {
    const steep = g > 0.15;
    const easy = g <= 0 ? 11 + Math.min(3, -g * 25) : steep ? 4.8 - (g - 0.15) * 8 : 11 - g * 42;
    if (mode === 'red') return { v: 3.2, b: 13 };
    if (mode === 'push') return { v: easy * (steep ? 1.3 : g < 0 ? 1.25 : 1.4), b: -(g < 0 ? 7 : 11 + 110 * Math.max(0, g)) };
    return { v: easy, b: g <= 0.03 ? 12 : steep ? 4 : 6 };
  }
  /* simulation : stratégie donnée → temps de course (s) et trace (position par seconde de course) */
  function coSim(policy) {
    let x = 0, b = 100, red = 0, t = 0, reds = 0; const dt = 1 / 30, trace = [0];
    let nextS = 1;
    while (x < CO.D && t < 20000) {
      const g = coAt(CO_P.gr, x);
      const mode = red > 0 ? 'red' : policy(g, b) ? 'push' : 'easy';
      const M = coModel(g, mode);
      x += M.v / 3.6 * dt * CO.k; t += dt * CO.k;
      b = clamp(b + M.b * dt, 0, 100);
      if (red > 0) { red -= dt; if (red <= 0) b = Math.max(b, 30); } else if (b <= 0) { red = 2.2; reds++; }
      while (t >= nextS) { trace.push(x); nextS++; }
    }
    return { t, trace, reds };
  }
  const CO_EASY = coSim(() => false);
  const CO_GOOD = coSim((g, b) => (g <= 0.06 && b > 18) || (g < 0 && b > 8));
  const CO_TARGET = Math.ceil(Math.min(CO_GOOD.t * 1.03, CO_EASY.t * 0.95) / 15) * 15;
  const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  GAMES.def('cote-effort', function (it) {
    K.arcade(it, {
      id: 'cote-effort', title: 'Course de côte', col: C.orange, tag: `5 km · +${CO_P.up} m · cible ${mmss(CO_TARGET)}`, readyTip: 'maintiens pour relancer - lache pour souffler',
      playMsg: 'Maintiens RELANCER (ou la toile, ou Espace) pour accélérer ; lâche pour récupérer.',
      pads: [{ id: 'push', label: 'RELANCER', sub: 'maintenir · Espace · ↑', keys: [' ', 'ArrowUp', 'z', 'w'], col: C.orange }],
      init(S) { S.x = 0; S.b = 100; S.red = 0; S.ct = 0; S.reds = 0; S.ptr = false; S.stride = 0; S.mode = 'easy'; S.camE = CO_P.z[0]; S.puff = []; S.lastTip = ''; S.pushT = 0; },
      pointer(S, type) { if (type === 'down') S.ptr = true; else if (type === 'up') S.ptr = false; },
      tip(S, s) { if (s !== S.lastTip) { S.lastTip = s; K.msg(s); } },
      step(S, dt) {
        const g = coAt(CO_P.gr, S.x); S.g = g;
        const want = !!(S.down.push || S.ptr);
        S.mode = S.red > 0 ? 'red' : want ? 'push' : 'easy';
        const M = coModel(g, S.mode);
        const dx = M.v / 3.6 * dt * CO.k;
        S.x += dx; S.ct += dt * CO.k; S.stride += dx / (S.mode === 'push' ? 2.6 : g > 0.15 ? 1.2 : 2.1);
        const b0 = S.b; S.b = clamp(S.b + M.b * dt, 0, 100);
        if (S.mode === 'push') { S.pushT += dt; if (Math.random() < dt * 8) S.puff.push({ x: 56, y: 0, t: 0 }); }
        if (S.red > 0) { S.red -= dt; if (S.red <= 0) { S.b = Math.max(S.b, 30); this.tip(S, 'Souffle revenu. Garde la relance pour le plat et les descentes.'); } }
        else if (S.b <= 0) { S.red = 2.2; S.reds++; S.shake(4); S.flash(C.red, 0.35); AUDIO.blip('bad'); S.pop('DANS LE ROUGE', 70, 40, C.red); this.tip(S, 'Dans le rouge : tu dois marcher pour récupérer. En côte raide, marcher vite coûte moins que courir.'); }
        if (b0 > 25 && S.b <= 25 && S.mode === 'push') { S.pop('SOUFFLE !', 70, 46, C.orange); if (snd()) AUDIO.tick(aNow(), true); }
        if (S.red <= 0) {
          if (g > 0.15) this.tip(S, `Pente de ${Math.round(g * 100)} % : marche active, mains sur les cuisses si besoin. Relancer ici vide vite le souffle.`);
          else if (g < -0.05) this.tip(S, 'Descente : laisse rouler, tu récupères et tu peux relancer sans trop payer.');
          else if (g <= 0.05) this.tip(S, 'Plat : c\'est ici que la relance rapporte le plus.');
          else this.tip(S, 'Montée douce : petite foulée, garde du souffle pour la suite.');
        }
        // bornes kilométriques
        const km = Math.floor(S.x / 1000), km0 = Math.floor((S.x - dx) / 1000);
        if (km > km0 && km < 5) { S.pop(`${km} KM`, 128, 44, C.cream); if (snd()) AUDIO.noteAt(aNow(), 660, 0.12, 'square', 0.03); }
        if (S.x >= CO.D) {
          const t = S.ct, pass = t <= CO_TARGET;
          const score = Math.max(100, Math.round(3000 + (CO_TARGET - t) * 12 - S.reds * 250));
          S.end({
            pass, score, head: pass ? 'SOUS LA CIBLE !' : 'TROP LENT',
            sub: `temps ${mmss(t)} · cible ${mmss(CO_TARGET)} · ${S.reds} fois dans le rouge`,
            msg: pass ? `Arrivée en ${mmss(t)}, ${mmss(CO_TARGET - t)} sous la cible : effort bien dosé.` : `Arrivée en ${mmss(t)}, ${mmss(t - CO_TARGET)} au-dessus de la cible. Relance sur le plat et en descente, souffle dans les côtes raides.`,
            lines: ['En côte raide (au-delà d\'environ 15 %), marcher vite coûte souvent moins que courir pour une vitesse proche.', 'Se mettre dans le rouge se paie : mieux vaut un effort régulier et des relances là où le terrain aide.']
          });
        }
      },
      draw(S, T) {
        const cx = K.cx, RX = 60, BY = 100;
        const eR = coAt(CO_P.z, S.x);
        S.camE = lerp(S.camE, eR, 0.15);
        const yOf = m => BY - (coAt(CO_P.z, m) - S.camE) * 1.0;
        // ciel d'aube, soleil, montagnes lointaines
        K.bg('#2a1e4a', '#f08a6a');
        cx.fillStyle = '#ffe08a'; cx.beginPath(); cx.arc(200, 44, 12, 0, 7); cx.fill();
        cx.fillStyle = '#6a4a7a'; for (let x = 0; x < 256; x++) { const y = 62 - Math.abs(((x + S.x * 0.02) % 110) - 55) * 0.6 + Math.sin((x + S.x * 0.02) * 0.11) * 3; cx.fillRect(x, Math.round(y), 1, 144); }
        cx.fillStyle = '#4a3a62'; for (let x = 0; x < 256; x++) { const y = 82 - Math.abs(((x * 1.3 + S.x * 0.06) % 70) - 35) * 0.45; cx.fillRect(x, Math.round(y), 1, 144); }
        // sol du profil
        for (let sx = 0; sx < 256; sx++) {
          const m = S.x + (sx - RX) * CO.mpx, y = Math.round(yOf(m)), g = coAt(CO_P.gr, m);
          if (m > CO.D + 400 || m < -400) continue;
          const steep = g > 0.15, down = g < -0.05;
          cx.fillStyle = steep ? '#a8643a' : down ? '#5a8a5a' : '#6a9a4a'; cx.fillRect(sx, y, 1, 2);
          cx.fillStyle = steep ? '#6a3e2a' : '#3e5a34'; cx.fillRect(sx, y + 2, 1, 144);
          const mi = Math.floor(m / 4);
          if (((mi * 7) % 11) === 0) { cx.fillStyle = steep ? '#8a5034' : '#4a6a3e'; cx.fillRect(sx, y + 5 + (mi % 6), 1, 2); }
          if (m >= 0 && m <= CO.D && ((mi * 13) % 37) === 0 && !steep) { cx.fillStyle = '#26402a'; for (let j = 0; j < 9; j++) cx.fillRect(sx - (j >> 1), y - 14 + j, 1 + (j >> 1) * 2, 1); cx.fillStyle = '#3a2a22'; cx.fillRect(sx, y - 5, 1, 5); }
        }
        // bornes et arrivée
        for (let km = 1; km <= 5; km++) {
          const sx = Math.round(RX + (km * 1000 - S.x) / CO.mpx); if (sx < -20 || sx > 276) continue;
          const y = Math.round(yOf(km * 1000));
          if (km < 5) { cx.fillStyle = C.cream; cx.fillRect(sx, y - 10, 2, 10); cx.fillStyle = C.orange; cx.fillRect(sx - 4, y - 16, 12, 7); K.txt(km + 'K', sx - 3, y - 15, INK, true); }
          else { cx.fillStyle = INK; cx.fillRect(sx - 18, y - 30, 3, 30); cx.fillRect(sx + 18, y - 30, 3, 30); cx.fillStyle = C.pink; cx.fillRect(sx - 20, y - 36, 44, 9); sT('ARRIVEE', sx + 2, y - 34, INK); }
        }
        // lièvre (allure cible)
        const gi = S.ct / CO_TARGET * CO_GOOD.t, ghost = coAt(CO_GOOD.trace, gi * CO.step);
        const gsx = RX + (ghost - S.x) / CO.mpx;
        if (S.phase !== 'title' && gsx > -10 && gsx < 266) { cx.save(); cx.globalAlpha = 0.45; drawRunner(cx, Math.round(gsx), Math.round(yOf(ghost)), Math.floor(gi) % 2, C.cyan); cx.restore(); sT('LIEVRE', gsx, Math.round(yOf(ghost)) - 34, '#9ad8ff'); }
        // coureur
        const ry = Math.round(yOf(S.x));
        for (const p of S.puff) { p.t += 1 / 60; cx.fillStyle = `rgba(255,246,232,${Math.max(0, 0.6 - p.t)})`; cx.fillRect(Math.round(RX - 4 - p.t * 30), Math.round(ry - 22 - p.t * 10), 3, 2); }
        S.puff = S.puff.filter(p => p.t < 0.6);
        drawRunner(cx, RX, ry, Math.floor(S.stride) % 2, S.mode === 'red' ? C.red : C.orange);
        if (S.mode === 'red' && Math.sin(T * 12) > 0) { cx.fillStyle = C.cyan; cx.fillRect(RX + 4, ry - 26, 1, 2); cx.fillRect(RX - 4, ry - 24, 1, 2); }
        // pente et mode
        const g = coAt(CO_P.gr, S.x), gs = (g >= 0 ? '+' : '') + Math.round(g * 100) + '%';
        const gc = g > 0.15 ? C.red : g > 0.05 ? C.orange : g < -0.05 ? C.cyan : C.green;
        panel(cx, RX + 10, ry - 44, 46, 18);
        K.txt(gs, RX + 13, ry - 42, gc);
        sT(S.mode === 'red' ? 'ROUGE' : S.mode === 'push' ? 'RELANCE' : g > 0.15 ? 'MARCHE' : 'FACILE', RX + 33, ry - 32, S.mode === 'push' ? C.yellow : C.cream);
        // HUD : chrono, cible, souffle, distance
        panel(cx, 2, 2, 62, 24);
        K.txt(mmss(S.ct), 6, 5, S.ct > CO_TARGET ? C.red : C.cream);
        K.txt('CIBLE ' + mmss(CO_TARGET), 6, 17, C.yellow, true);
        panel(cx, 68, 2, 120, 24);
        K.txt('SOUFFLE', 72, 5, S.b < 25 && Math.sin(T * 14) > 0 ? C.red : C.mute, true);
        K.box(72, 13, 112, 8, '#2a2238');
        const bc = S.b > 55 ? C.green : S.b > 25 ? C.yellow : C.red;
        cx.fillStyle = bc; cx.fillRect(72, 13, Math.round(112 * S.b / 100), 8); cx.fillStyle = '#ffffff44'; cx.fillRect(72, 13, Math.round(112 * S.b / 100), 2);
        for (let k = 1; k < 4; k++) { cx.fillStyle = '#1a142680'; cx.fillRect(72 + k * 28, 13, 1, 8); }
        panel(cx, 192, 2, 62, 24);
        const kmS = (Math.min(S.x, CO.D) / 1000).toFixed(1).replace('.', ',');
        K.txt(kmS + ' KM', 196, 5, C.cream); K.txt('SUR 5 KM', 196, 17, C.mute, true);
        // mini-profil
        panel(cx, 2, 124, 252, 18);
        const zmin = Math.min(...CO_P.z), zmax = Math.max(...CO_P.z), py = m => 139 - (coAt(CO_P.z, m) - zmin) / (zmax - zmin) * 12;
        for (let x = 0; x < 246; x++) { const m = x / 246 * CO.D, y = Math.round(py(m)); cx.fillStyle = m <= S.x ? C.orange : '#5a4a70'; cx.fillRect(5 + x, y, 1, 140 - y); }
        const mx = 5 + Math.round(clamp(S.x / CO.D, 0, 1) * 246); cx.fillStyle = C.cream; cx.fillRect(mx - 1, Math.round(py(S.x)) - 4, 3, 3);
        if (S.phase !== 'title') { const gx = 5 + Math.round(clamp(ghost / CO.D, 0, 1) * 246); cx.fillStyle = C.cyan; cx.fillRect(gx, Math.round(py(ghost)) - 3, 1, 2); }
      }
    });
  }, { pitch: 'Une course de 5 km vue de profil : dose ton effort sur les côtes, ne vide pas ton souffle, et bats le temps cible.', how: ['Maintiens RELANCER (pavé, toile ou Espace) pour accélérer ; lâche pour récupérer.', 'Relancer en côte raide vide le souffle très vite ; à zéro, tu marches pour récupérer.', 'Le lièvre bleu court à l\'allure cible : arrive avant lui.'] });

  /* =====================================================================
     5. CROSSFADER EN TIMING : lancer B pile sur la nouvelle phrase
     ===================================================================== */
  const XF_ROUNDS = [
    { bpm: 124, start: 27, hide: 0, note: 'Le compteur t\'aide : lance B quand la mesure 32 se termine.' },
    { bpm: 126, start: 26, hide: 29, note: 'Le compteur s\'éteint à la mesure 29 : compte les 4 dernières mesures à l\'oreille.' },
    { bpm: 128, start: 28, hide: 28.25, note: 'Plus de compteur : la montée (riser) et le roulement de caisse annoncent la fin de la phrase.' }
  ];

  GAMES.def('crossfade-32', function (it) {
    K.arcade(it, {
      id: 'crossfade-32', title: 'Crossfader en timing', col: C.pink, tag: 'lance b sur la nouvelle phrase', countdown: false,
      playMsg: 'Écoute A, compte les mesures, et pousse MIX pile sur le premier temps après la mesure 32.',
      pads: [{ id: 'mix', label: 'MIX ▶', sub: 'Espace · Entrée', keys: [' ', 'Enter', 'm'], col: C.pink }],
      init(S, demo) {
        S.r = 0; S.res = []; S.state = 'idle'; S.xf = 0; S.streak = 0; S.spin = 0; S.demo = demo;
        if (demo) this.round(S, true);
      },
      begin(S) { this.round(S); },
      round(S, demo) {
        const R = XF_ROUNDS[S.r]; S.R = R; S.spb = 60 / R.bpm;
        const now = S.clock.now();
        S.t0 = now + 0.4 - (R.start - 1) * 4 * S.spb; // temps 1 de la mesure 1 de la phrase de 32
        S.target = S.t0 + 32 * 4 * S.spb;
        S.kA = (R.start - 1) * 16; S.kB = 0; S.mixT = null; S.state = 'run'; S.xf = 0; S.judge = null; S.aEnd = null; S.bStart = null;
        if (!demo) K.msg(`Manche ${S.r + 1} / 3 · ${R.bpm} BPM · ${R.note}`);
      },
      input(S, id, on) { if (on && id === 'mix') this.mix(S); },
      pointer(S, type) { if (type === 'down') this.mix(S); },
      mix(S, auto) {
        if (S.state !== 'run') return;
        const now = S.clock.now();
        if (!auto && now < S.t0 + (S.R.start - 1) * 4 * S.spb + 0.8) return;
        S.state = 'mixed'; S.mixT = auto ? S.target : now; S.bStart = S.mixT; S.aEnd = S.mixT + 0.45; S.kB = 0;
        const err = auto ? null : S.mixT - S.target, ms = err == null ? null : Math.round(err * 1000), am = ms == null ? 9999 : Math.abs(ms);
        let pts = 0, word, col;
        if (ms == null) { word = 'RATE'; col = C.red; }
        else if (am <= 25) { word = 'PILE !'; col = C.green; }
        else if (am <= 60) { word = 'PROPRE'; col = C.green; }
        else if (am <= 120) { word = 'CORRECT'; col = C.yellow; }
        else if (am <= S.spb * 1000 * 1.5) { word = ms < 0 ? 'TROP TOT' : 'TROP TARD'; col = C.orange; }
        else { word = 'HORS PHRASE'; col = C.red; }
        if (am <= 200) pts = Math.round(1000 - am * 5);
        if (am <= 60) { S.streak++; S.combo = S.streak; S.maxCombo = Math.max(S.maxCombo, S.combo); } else { S.streak = 0; S.combo = 0; }
        pts = Math.round(pts * (1 + 0.5 * Math.max(0, S.streak - 1)));
        S.score += pts;
        S.res.push({ ms, pts, word });
        S.judge = { word, col, ms, pts, t: 0 };
        if (ms != null && am <= 60) { S.burst(128, 100, [C.pink, C.cyan, C.cream], 22, 90); S.flash(C.cream, 0.25); AUDIO.blip('good'); }
        else if (ms != null && am <= 120) AUDIO.blip('good');
        else { S.shake(4); AUDIO.blip('bad'); }
        const bar = Math.floor((S.mixT - S.t0) / (4 * S.spb)) + 1, beat = Math.floor((S.mixT - S.t0) / S.spb) % 4 + 1;
        K.msg(ms == null ? 'La phrase est passée : écoute, B part là où il fallait le lancer.' : am <= 120 ? `${ms > 0 ? '+' : ''}${ms} ms : la nouvelle phrase de B tombe avec la fin de celle de A.` : `${ms > 0 ? '+' : ''}${ms} ms : tu as mixé à la mesure ${bar > 32 ? bar - 32 : bar}${bar > 32 ? ' de la phrase suivante' : ''}, temps ${beat}. Les kicks se chevauchent.`);
      },
      step(S) {
        const now = S.clock.now(), spb = S.spb, s16 = spb / 4;
        // piste A jusqu'au mix (puis fondu), avec montée sur les mesures 29 à 32
        while (S.state !== 'done' && (S.aEnd == null || S.t0 + S.kA * s16 < S.aEnd) && S.t0 + S.kA * s16 < now + 0.3) {
          const k = S.kA++, a = S.clock.audioAt(S.t0 + k * s16); if (a == null || a < aNow() - 0.02) continue;
          const bar = Math.floor(k / 16) + 1, st = k % 16;
          if (bar > 32) { if (st % 4 === 0) AUDIO.kickAt(a, 0.4, -0.5); continue; }
          if (st % 4 === 0) AUDIO.kickAt(a, 0.7, -0.4);
          if (st % 4 === 2) AUDIO.hatAt(a, -0.4);
          if (st === 4 || st === 12) AUDIO.clapAt(a);
          if (st % 2 === 0 && [0, 6, 8, 14].includes(st)) AUDIO.noteAt(a, 55 * Math.pow(2, [0, 0, 3, 7][Math.floor(bar / 2) % 4] / 12), 0.15, 'sawtooth', 0.05);
          if ((bar === 25 || bar === 29) && st === 0) for (const n of [0, 7, 12]) AUDIO.noteAt(a, 330 * Math.pow(2, n / 12), 0.6, 'triangle', 0.03);
          if (bar >= 29 && st % 4 === 0) AUDIO.noteAt(a, 220 * Math.pow(2, ((bar - 29) * 4 + st / 4) / 12), spb * 0.9, 'sawtooth', 0.018);
          if (bar === 31 && st % 2 === 0) AUDIO.clapAt(a);
          if (bar === 32) AUDIO.clapAt(a);
        }
        // piste B à partir du mix
        if (S.bStart != null) while (S.bStart + S.kB * s16 < now + 0.3 && S.kB < 16 * 3) {
          const k = S.kB++, a = S.clock.audioAt(S.bStart + k * s16); if (a == null || a < aNow() - 0.02) continue;
          const st = k % 16;
          if (k === 0) for (const n of [0, 3, 7, 10, 14]) AUDIO.noteAt(a, 196 * Math.pow(2, n / 12), 1.2, 'triangle', 0.035);
          if (st % 4 === 0) AUDIO.kickAt(a, 0.8, 0.4);
          if (st % 2 === 1) AUDIO.hatAt(a, 0.4);
          if (st === 3 || st === 6 || st === 11) AUDIO.noteAt(a, 98 * (st === 11 ? 1.5 : 1), 0.12, 'square', 0.04);
        }
        if (S.state === 'run' && now > S.target + 2 * spb) this.mix(S, true);
        if (S.state === 'mixed') {
          S.xf = Math.min(1, (now - S.mixT) / 0.45);
          if (now > S.bStart + 8 * spb) {
            S.r++;
            if (S.r >= XF_ROUNDS.length) return this.over(S);
            this.round(S);
          }
        }
        if (S.judge) S.judge.t += 1 / 60;
      },
      over(S) {
        const ok = S.res.filter(r => r.ms != null && Math.abs(r.ms) <= 80).length, pass = ok >= 2;
        const valid = S.res.filter(r => r.ms != null), avg = valid.length ? Math.round(valid.reduce((a, r) => a + Math.abs(r.ms), 0) / valid.length) : null;
        S.end({
          pass, head: pass ? 'TRANSITIONS PROPRES' : 'A RETRAVAILLER',
          sub: S.res.map(r => r.ms == null ? 'rate' : (r.ms > 0 ? '+' : '') + r.ms + ' ms').join(' · '),
          msg: pass ? `${ok} transitions sur 3 à moins de 80 ms${avg != null ? `, écart moyen ${avg} ms` : ''} : la piste ne sent pas la couture.` : `${ok} transition(s) à moins de 80 ms : il en faut 2. Compte 1-2-3-4 sur chaque mesure et écoute la montée.`,
          lines: ['En musique de club, les morceaux avancent souvent par blocs de 8, 16 ou 32 mesures de 4 temps.', 'Lancer la transition au premier temps d\'un nouveau bloc fait coïncider les changements des deux morceaux.']
        });
      },
      draw(S, T) {
        const cx = K.cx, spb = S.spb || 60 / 124;
        if (S.demo && S.state === 'run' && S.clock.now() > S.target - spb) this.round(S, true);
        const now = S.clock.now(), beatF = S.t0 != null ? (now - S.t0) / spb : 0, ph = ((beatF % 1) + 1) % 1, pulse = Math.max(0, 1 - ph * 3.5);
        const bar = Math.floor(beatF / 4) + 1, beat = Math.floor(beatF) % 4;
        const hidden = S.R && S.R.hide && beatF >= (S.R.hide - 1) * 4 && S.state === 'run';
        K.bg('#140f22', '#2a1d3f');
        // bande d'onde : A (rose) et B (cyan) autour de la tête de lecture
        const PX_B = 11, HX = 128;
        panel(cx, 2, 2, 252, 44, 'rgba(8,6,14,.92)');
        for (let x = 4; x < 252; x++) {
          const b = beatF + (x - HX) / PX_B, k = Math.floor(b * 4), f = (b * 4) % 1;
          if (b < 0) continue;
          const aOn = S.mixT == null || S.t0 + b * spb < S.aEnd + 0.2, bOn = S.bStart != null && S.t0 + b * spb >= S.bStart;
          const env = Math.exp(-f * 3), kick = (k % 4 === 0) ? 1 : 0.35;
          if (aOn) { const hA = Math.round((3 + 11 * kick * env + (k * 13 % 5)) * (b > 32 * 4 ? 0.5 : 1)); cx.fillStyle = x < HX ? '#ff4fa088' : C.pink; cx.fillRect(x, 16 - hA / 2 | 0, 1, Math.max(1, hA)); }
          if (bOn) { const bb = (S.t0 + b * spb - S.bStart) / spb, kb = Math.floor(bb * 4), fb = (bb * 4) % 1, hB = Math.round(3 + 11 * ((kb % 4 === 0) ? 1 : 0.4) * Math.exp(-fb * 3) + (kb * 7 % 4)); cx.fillStyle = x < HX ? '#52f2ff88' : C.cyan; cx.fillRect(x, 34 - hB / 2 | 0, 1, Math.max(1, hB)); }
        }
        if (S.state === 'run' || S.state === 'idle') sT('B PRET · CUE', 200, 31, '#52f2ff88');
        // repères de mesure et de phrase (masqués en fin de manche selon la difficulté)
        if (S.t0 != null) for (let b = Math.floor(beatF - HX / PX_B); b < beatF + (252 - HX) / PX_B; b++) {
          if (b < 0 || b % 4) continue;
          const x = Math.round(HX + (b - beatF) * PX_B), bn = b / 4 + 1;
          if (x < 4 || x > 251) continue;
          const isEnd = bn === 33, phrase = (bn - 1) % 8 === 0;
          if (S.R && S.R.hide && b >= (S.R.hide - 1) * 4 && S.state === 'run' && !isEnd) continue;
          if (isEnd && S.R && S.R.hide && S.state === 'run') continue;
          cx.fillStyle = isEnd ? C.yellow : phrase ? '#ffd84f88' : '#ffffff30'; cx.fillRect(x, 4, 1, 40);
          if (isEnd) { cx.fillRect(x, 4, 8, 5); K.txt('1', x + 2, 4, INK, true); }
          if (phrase && !isEnd && bn <= 32) K.txt(String(bn), x + 2, 4, '#ffd84f', true);
        }
        cx.fillStyle = C.cream; cx.fillRect(HX, 3, 1, 42); cx.fillRect(HX - 2, 3, 5, 1); cx.fillRect(HX - 2, 44, 5, 1);
        // platines
        S.spin += 1 / 60 * (S.R ? S.R.bpm : 124) / 60 * 1.6;
        const deck = (x, col, on, lab) => {
          K.box(x - 30, 52, 60, 62, '#2a2238');
          cx.fillStyle = '#0b0912'; cx.beginPath(); cx.arc(x, 82, 25, 0, 7); cx.fill();
          for (let r = 7; r < 25; r += 3) { cx.strokeStyle = r % 6 ? '#1d1729' : '#2a2238'; cx.beginPath(); cx.arc(x, 82, r, 0, 7); cx.stroke(); }
          cx.fillStyle = col; cx.beginPath(); cx.arc(x, 82, 7, 0, 7); cx.fill();
          if (on) { const a = S.spin * Math.PI; cx.fillStyle = C.cream; cx.fillRect(Math.round(x + Math.cos(a) * 17) - 1, Math.round(82 + Math.sin(a) * 17) - 1, 2, 2); }
          K.txt(lab, x - 26, 55, col, true);
        };
        const aOnNow = S.state === 'run' || S.state === 'idle' || (S.aEnd && now < S.aEnd), bOnNow = S.bStart != null && now >= S.bStart;
        deck(36, C.pink, aOnNow, 'A'); deck(220, C.cyan, bOnNow, 'B');
        sT(`${S.R ? S.R.bpm : 124} BPM`, 36, 106, C.pink); sT(`${S.R ? S.R.bpm : 124} BPM`, 220, 106, C.cyan);
        // table de mixage
        K.box(74, 52, 108, 62, '#231a33');
        for (let k = 0; k < 8; k++) {
          const la = aOnNow ? (1 - S.xf) * (0.5 + pulse * 0.5) : 0, lb = bOnNow ? S.xf * (0.5 + pulse * 0.5) : 0;
          for (const [x, l] of [[80, la], [170, lb]]) { cx.fillStyle = k < l * 8 ? (k > 6 ? C.red : k > 4 ? C.yellow : C.green) : '#2a2238'; cx.fillRect(x, 104 - k * 5, 6, 3); }
        }
        // compteur de mesures
        if (S.t0 != null && !S.demo && S.state !== 'idle') {
          const bShow = S.state === 'mixed' ? 'MIX !' : hidden ? '??' : bar > 32 ? '1' : String(Math.max(1, bar));
          sT('MESURE', 128, 56, C.mute);
          K.txtBig(bShow, 128, 63, bar > 32 && !hidden ? C.yellow : C.cream, 2, true);
          sT(hidden ? 'COMPTE !' : 'SUR 32', 128, 82, hidden ? C.orange : C.mute);
        } else { sT('MESURE', 128, 56, C.mute); K.txtBig(S.demo ? String(Math.max(1, Math.min(32, bar))) : '--', 128, 63, C.cream, 2, true); }
        for (let k = 0; k < 4; k++) { const on = k === beat && pulse > 0.2; cx.fillStyle = on ? (k === 0 ? C.yellow : C.pink) : '#3a3050'; cx.fillRect(110 + k * 10, 90, 7, 5); }
        // crossfader
        cx.fillStyle = '#0b0912'; cx.fillRect(96, 104, 64, 4);
        const hx = Math.round(96 + S.xf * 56); cx.fillStyle = INK; cx.fillRect(hx - 1, 99, 10, 14); cx.fillStyle = C.cream; cx.fillRect(hx, 100, 8, 12); cx.fillStyle = C.pink; cx.fillRect(hx + 3, 100, 2, 12);
        // manches, score, verdict
        panel(cx, 4, 118, 60, 22); K.txt('MANCHE', 8, 121, C.mute, true);
        for (let k = 0; k < 3; k++) { const r = S.res[k]; cx.fillStyle = INK; cx.fillRect(8 + k * 10, 129, 8, 8); cx.fillStyle = r ? (r.ms != null && Math.abs(r.ms) <= 80 ? C.green : C.red) : k === S.r ? C.cream : '#3a3050'; cx.fillRect(9 + k * 10, 130, 6, 6); }
        panel(cx, 192, 118, 60, 22); K.txt('SCORE', 196, 121, C.mute, true); K.txt(S.fmt(S.score), 196, 128, C.cream);
        if (S.streak > 1) K.txt('SERIE X' + String(1 + 0.5 * (S.streak - 1)), 224, 121, C.yellow, true);
        if (S.judge && S.judge.t < 2.4) {
          const j = S.judge, a = Math.min(1, j.t * 6);
          cx.globalAlpha = a; panel(cx, 70, 116, 116, 26, 'rgba(11,9,18,.94)', j.col);
          bT(j.word, 128, 119, j.col);
          sT(j.ms == null ? 'PHRASE PASSEE' : `${j.ms > 0 ? '+' : ''}${j.ms} MS · +${j.pts}`, 128, 131, C.cream);
          cx.globalAlpha = 1;
        }
      }
    });
  }, { pitch: 'Deux platines, une phrase de 32 mesures : pousse le crossfader pile sur le premier temps de la phrase suivante, à la milliseconde.', how: ['A joue : compte les mesures (4 temps chacune) jusqu\'à la fin de la mesure 32.', 'Touche MIX (pavé, toile, Espace) sur le premier temps qui suit : la nouvelle phrase commence.', '3 manches, de plus en plus à l\'oreille ; 2 transitions à moins de 80 ms pour réussir.'] });

  /* =====================================================================
     BRANCHEMENT : nœud → nouveau jeu d'action (les anciens restent ailleurs)
     ===================================================================== */
  const ACTION_TITLES = {
    rythme: { title: 'Caler les beats', label: 'Borne : jeu de rythme' },
    'digging-rush': { title: 'Bourse aux disques', label: 'Stand : bourse aux disques' },
    'sac-chute': { title: 'Sac à préparer', label: 'Défi : sac à préparer' },
    'cote-effort': { title: 'Course de côte', label: 'Défi : course de côte' },
    'crossfade-32': { title: 'Crossfader en timing', label: 'Borne : crossfader en timing' }
  };
  const ACTION_NODES = {
    'musique-house': 'rythme', 'musique-beat-rythme': 'rythme',
    'musique-dj-vinyle': 'digging-rush', 'musique-genres': 'digging-rush',
    'trail-materiel-obligatoire': 'sac-chute', 'trail-courses-ultra': 'sac-chute',
    'trail-terrain-cotes': 'cote-effort', 'trail-terrain-montagne': 'cote-effort',
    'musique-mixer': 'crossfade-32', 'musique-arrangement': 'crossfade-32'
  };
  GAMES.actionNodes = ACTION_NODES;
  if (window.CONTENT && CONTENT.GAMES) {
    Object.assign(CONTENT.GAMES, ACTION_TITLES);
    if (CONTENT.GAMES.beatmatch) CONTENT.GAMES.beatmatch.title = 'Caler au pitch';
  }
  function applyActionMap(def) {
    if (!def || !def.games) return;
    for (const n in ACTION_NODES) if (Object.prototype.hasOwnProperty.call(def.games, n) && GAMES.has(ACTION_NODES[n])) def.games[n] = ACTION_NODES[n];
  }
  for (const id in (window.REGIONS || {})) applyActionMap(REGIONS[id]);
  if (window.CONTENT && CONTENT.bind && !CONTENT.bind.__action) { const bind0 = CONTENT.bind; CONTENT.bind = function (B, def) { applyActionMap(def); return bind0.apply(this, arguments); }; CONTENT.bind.__action = true; }
})();
