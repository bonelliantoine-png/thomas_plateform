/* Mini-jeux et défis. Chaque jeu dessine dans une petite toile pixel agrandie, avec des commandes HTML
   tactiles. Réussir un défi ou un mini-jeu d'un sujet le passe « Compris ». */
(function () {
  'use strict';
  const h = (...a) => UI.h(...a);
  const GAMES = window.GAMES = { active: null };
  const W = 256, H = 144;
  const INK = '#1a1426';
  const NEON = ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a', '#7cc46a'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const INFO = {
    phrase: { pitch: 'Lance la transition pile au début d\'une nouvelle phrase musicale.', how: ['Une phrase = 4 mesures de 4 temps.', 'Compte avec les cases qui s\'allument.', 'Appuie sur MIX au premier temps de la phrase suivante.'] },
    beatmatch: { pitch: 'Deux morceaux, deux tempos. Cale le second sur le premier, à l\'oreille et à l\'œil.', how: ['Règle le pitch pour égaliser les BPM.', 'Pousse le disque (◀ ▶) pour aligner les kicks.', 'Tiens l\'alignement 4 temps.'] },
    camelot: { pitch: 'Choisis le disque suivant qui sonnera juste avec celui qui joue.', how: ['Même nombre : compatible.', 'Nombre voisin, même lettre : compatible.', 'Même nombre, A ↔ B : compatible.'] },
    digging: { pitch: 'La bourse aux disques ouvre : trouve les galettes demandées avant la fermeture.', how: ['Feuillette le bac (◀ ▶).', 'Lis le genre et le BPM.', 'Prends les bons disques.'] },
    setcurve: { pitch: 'Tu joues de 23 h à 5 h. Choisis chaque morceau pour suivre l\'énergie de la nuit.', how: ['Warm-up doux, montée, pic, redescente.', 'Évite les sauts de BPM trop brutaux.', 'Regarde la piste réagir.'] },
    'tap-tempo': { pitch: 'Tape en rythme avec la musique pour trouver son tempo.' },
    'step-sequencer': { pitch: 'Programme le motif demandé sur la boîte à rythmes.' }
  };
  GAMES.info = id => INFO[id] || { pitch: 'Un petit jeu pour comprendre en faisant.' };

  /* ---------- cadre commun ---------- */
  let ov, cv, cx, ctrl, msgEl, raf = 0, cur = null;
  function open(title, kcol) {
    ov = document.getElementById('game-ov'); ov.innerHTML = '';
    cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'gcv';
    cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    msgEl = h('div', { class: 'gmsg' }, '');
    ctrl = h('div', { class: 'gbar' });
    const fr = h('div', { class: 'frame', style: `--k:${kcol || '#ff4fa0'}` },
      h('div', { class: 'fh' }, h('h2', {}, title), h('button', { class: 'x', style: 'position:static', onclick: () => close(false) }, '✕')),
      h('div', { class: 'fb' }, cv, msgEl, ctrl));
    ov.append(fr); ov.classList.add('on');
    GAME.paused = true; AUDIO.unlock(); AUDIO.duck(0);
  }
  function close(ok) {
    cancelAnimationFrame(raf); raf = 0;
    if (cur && cur.stop) cur.stop();
    ov.classList.remove('on'); ov.innerHTML = ''; GAMES.active = null; cur = null; GAME.paused = false; AUDIO.duck(0.5);
  }
  function loop(fn) { let last = performance.now(); const f = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; fn(dt, now / 1000); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  function msg(s) { msgEl.textContent = s; }
  function btn(label, fn, cls = '') { return h('button', { class: 'btn ' + cls, onclick: fn }, label); }
  function win(it, text) {
    cancelAnimationFrame(raf); raf = 0; if (cur && cur.stop) cur.stop();
    AUDIO.blip('discover');
    msg(text || 'Réussi !');
    ctrl.innerHTML = '';
    if (it.node) UI.compris(it.node);
    ctrl.append(btn('Retour au monde', () => close(true)));
    confetti();
  }
  function lose(it, text, retry) {
    AUDIO.blip('bad'); msg(text); ctrl.innerHTML = '';
    ctrl.append(btn('Réessayer', retry), btn('Plus tard', () => close(false), 'ghost'));
  }
  function confetti() {
    const ps = Array.from({ length: 70 }, () => ({ x: W / 2, y: H / 2, vx: rnd(-90, 90), vy: rnd(-110, -20), c: pick(NEON) }));
    const snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(cv, 0, 0);
    let t = 0; loop(dt => { t += dt; cx.drawImage(snap, 0, 0); for (const p of ps) { p.vy += 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt; cx.fillStyle = p.c; cx.fillRect(p.x | 0, p.y | 0, 2, 2); } if (t > 2) { cancelAnimationFrame(raf); raf = 0; } });
  }
  /* texte pixel dans la toile */
  function txt(s, x, y, col = '#fff6e8', small = false) {
    const key = s + col + small;
    let c = txtCache.get(key);
    if (!c) { const b = PX.buf(Math.max(1, small ? s.length * 4 : PX.textWidth(s) + 2), small ? 6 : 9); if (small) PX.text3(b, s, 0, 0, PX.hex(col)); else PX.text(b, s, 0, 1, PX.hex(col)); c = b.canvas(); txtCache.set(key, c); }
    cx.drawImage(c, Math.round(x), Math.round(y)); return c.width;
  }
  const txtCache = new Map();
  function bg(top = '#1a1426', bot = '#2a1d3f') { const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); cx.fillStyle = g; cx.fillRect(0, 0, W, H); }
  function box(x, y, w, hh, fill, line = INK) { cx.fillStyle = line; cx.fillRect(x - 1, y - 1, w + 2, hh + 2); cx.fillStyle = fill; cx.fillRect(x, y, w, hh); }

  GAMES.play = function (it) {
    const id = it.kind === 'jeu' ? it.game : (it.data.type === 'quiz' ? 'quiz' : it.data.game);
    GAMES.active = it;
    const G = GAMEDEF[id] || (it.data && it.data.questions ? GAMEDEF.quiz : GAMEDEF.soon);
    cur = {}; const r = G(it); if (r) Object.assign(cur, r);
  };
  GAMES.key = e => { if (e.key === 'Escape') close(false); else if (cur && cur.key) cur.key(e); };

  const GAMEDEF = {};

  GAMEDEF.soon = function (it) { open(it.title, '#a66bff'); cv.style.display = 'none'; msg('Ce mini-jeu arrive bientôt.'); ctrl.append(btn('Retour', () => close(false))); };

  /* ======================= QUIZ ======================= */
  GAMEDEF.quiz = function (it) {
    const qs = it.data.questions || [];
    open(it.title, '#a66bff');
    cv.style.display = 'none';
    let i = 0, ok = 0;
    const box2 = h('div'); ctrl.replaceWith(box2); ctrl = box2;
    function show() {
      const q = qs[i]; msg(`Question ${i + 1} / ${qs.length}`);
      ctrl.innerHTML = '';
      ctrl.append(h('p', { style: 'font-size:16px;font-weight:600;margin:6px 0' }, q.q));
      const order = shuffle(q.choices.map((c, k) => k));
      const list = h('div', { class: 'choices' });
      order.forEach(k => {
        const b = h('button', { class: 'choice', onclick: () => {
          if (list.dataset.done) return; list.dataset.done = 1;
          const good = k === q.answer; if (good) ok++;
          b.classList.add(good ? 'ok' : 'ko');
          list.children[order.indexOf(q.answer)].classList.add('ok');
          AUDIO.blip(good ? 'good' : 'bad');
          ctrl.append(h('div', { class: 'qx' }, q.explain || ''), h('div', { class: 'gbar' }, btn(i < qs.length - 1 ? 'Suivante' : 'Résultat', () => { i++; i < qs.length ? show() : end(); })));
        } }, q.choices[k]);
        list.append(b);
      });
      ctrl.append(list);
    }
    function end() {
      const need = Math.ceil(qs.length * 0.75);
      ctrl.innerHTML = '';
      if (ok >= need) { win(it, `${ok} / ${qs.length} : compris !`); }
      else lose(it, `${ok} / ${qs.length}. Il en faut ${need}. Les explications t'aident pour le prochain essai.`, () => { i = 0; ok = 0; show(); });
    }
    show();
  };

  /* ======================= COUP DE CROSSFADER (phrasé) ======================= */
  GAMEDEF.phrase = function (it) {
    open('Coup de crossfader', '#ff4fa0');
    const bpm = 124, spb = 60 / bpm, beatsPerPhrase = 16;
    let t0 = AUDIO.ctx ? AUDIO.ctx.currentTime + 0.3 : 0, scheduled = 0, hits = 0, tries = 0, flash = 0, flashCol = '#7cc46a', note = '';
    const now = () => AUDIO.ctx ? AUDIO.ctx.currentTime : performance.now() / 1000;
    if (!AUDIO.ctx) t0 = now() + 0.3;
    msg('Écoute, compte les 4 mesures, et lance le mix au début de la phrase suivante.');
    const mix = btn('MIX', press); mix.style.flex = '1'; mix.style.fontSize = '20px';
    ctrl.append(mix);
    function press() {
      const b = (now() - t0) / spb; if (b < 2) return;
      const pos = b % beatsPerPhrase; const err = pos > beatsPerPhrase / 2 ? pos - beatsPerPhrase : pos;
      tries++;
      if (Math.abs(err) < 0.3) { hits++; flash = 1; flashCol = '#7cc46a'; note = 'Pile sur la phrase !'; AUDIO.blip('good'); }
      else { flash = 1; flashCol = '#e25a5a'; note = err < 0 ? `Trop tôt de ${(-err).toFixed(1)} temps` : `Trop tard de ${err.toFixed(1)} temps`; AUDIO.blip('bad'); }
      msg(`${note} · ${hits} / 2 réussites · essai ${tries}`);
      if (hits >= 2) setTimeout(() => win(it, 'Tes transitions tombent sur les phrases : la salle ne sent rien, elle danse.'), 400);
      else if (tries >= 5) lose(it, 'Compte 1-2-3-4 sur chaque mesure, et 4 mesures par phrase. Le grand flash marque le début.', () => { close(); GAMES.play(it); });
    }
    cur.key = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(); } };
    loop((dt) => {
      const n = now();
      // programmer les sons
      if (AUDIO.ctx) while (t0 + scheduled * spb < n + 0.2) { const t = t0 + scheduled * spb; AUDIO.kickAt(t, 0.7); AUDIO.hatAt(t + spb / 2); if (scheduled % beatsPerPhrase === 0) AUDIO.noteAt(t, 880, 0.6, 'sine', 0.06); if (scheduled % 4 === 0) AUDIO.tick(t, true); scheduled++; }
      const b = Math.max(0, (n - t0) / spb), beat = Math.floor(b), pos = beat % beatsPerPhrase;
      bg('#140f22', '#2a1d3f');
      // deux platines
      for (const [x, c] of [[40, '#ff4fa0'], [216, '#52f2ff']]) {
        cx.fillStyle = '#0b0912'; cx.beginPath(); cx.arc(x, 52, 30, 0, 7); cx.fill();
        for (let r = 6; r < 30; r += 4) { cx.strokeStyle = r % 8 ? '#231d33' : '#2e2642'; cx.beginPath(); cx.arc(x, 52, r, 0, 7); cx.stroke(); }
        cx.fillStyle = c; cx.beginPath(); cx.arc(x, 52, 7, 0, 7); cx.fill();
        const a = b * Math.PI / 2 * (x < 100 ? 1 : 0.2); cx.fillStyle = '#fff6e8'; cx.fillRect(x + Math.cos(a) * 18 - 1, 52 + Math.sin(a) * 18 - 1, 2, 2);
      }
      txt('A · EN COURS', 14, 90, '#ff4fa0', true); txt('B · PRÊT', 200, 90, '#52f2ff', true);
      // grille de la phrase : 4 mesures x 4 temps
      for (let k = 0; k < beatsPerPhrase; k++) {
        const bar = Math.floor(k / 4), x = 82 + k * 6 + bar * 3, y = 40;
        const on = k <= pos; const isOne = k % 4 === 0;
        box(x, y, 4, isOne ? 14 : 10, on ? (k === pos ? '#fff6e8' : (isOne ? '#ffd84f' : '#a66bff')) : '#2a2238');
      }
      txt('MESURE ' + (Math.floor(pos / 4) + 1) + ' / 4', 98, 62, '#fff6e8', true);
      txt('TEMPS ' + (pos % 4 + 1), 112, 70, '#a66bff', true);
      // crossfader
      box(92, 110, 72, 6, '#2a2238'); const xf = 92 + (Math.sin(b * 0.2) * 0.5 + 0.5) * 0; cx.fillStyle = '#fff6e8'; cx.fillRect(96 + xf, 106, 6, 14);
      if (pos === 0 && b > 2) { cx.fillStyle = 'rgba(255,216,79,.25)'; cx.fillRect(0, 0, W, H); }
      if (flash > 0) { flash -= dt * 2; cx.globalAlpha = Math.max(0, flash) * 0.5; cx.fillStyle = flashCol; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
    });
  };

  /* ======================= CALER LES BEATS ======================= */
  GAMEDEF.beatmatch = function (it) {
    open('Caler au pitch', '#52f2ff');
    const bpmA = 124; let bpmB = pick([117, 119, 121, 127, 129, 131]) + rnd(-0.5, 0.5);
    let phaseB = rnd(0.2, 0.8); // en temps
    let pitch = 0; // en %
    const baseB = bpmB;
    let held = 0, t = 0, nextA = 0, nextB = 0, done = false;
    msg('Les kicks du disque B (bleu) doivent tomber avec ceux de A (rose).');
    const sl = h('input', { type: 'range', min: -8, max: 8, step: 0.05, value: 0, class: 'slider', oninput: e => { pitch = +e.target.value; } });
    const nudge = d => () => { phaseB += d * 0.06; AUDIO.blip('open'); };
    ctrl.append(h('span', { class: 'px' }, 'PITCH'), sl, btn('◀', nudge(-1), 'ghost'), btn('▶', nudge(1), 'ghost'));
    cur.key = e => { if (e.key === 'ArrowLeft') nudge(-1)(); if (e.key === 'ArrowRight') nudge(1)(); if (e.key === 'ArrowUp') { pitch = Math.min(8, pitch + 0.1); sl.value = pitch; } if (e.key === 'ArrowDown') { pitch = Math.max(-8, pitch - 0.1); sl.value = pitch; } };
    const actx = AUDIO.ctx;
    let aT = actx ? actx.currentTime + 0.2 : 0, bT = aT + phaseB * 60 / bpmB;
    loop(dt => {
      t += dt;
      const bB = baseB * (1 + pitch / 100);
      // la phase relative de B avance selon l'écart de tempo
      phaseB += (bB - bpmA) / 60 * dt;
      phaseB = ((phaseB % 1) + 1) % 1;
      if (actx) {
        while (aT < actx.currentTime + 0.15) { AUDIO.kickAt(aT, 0.55, -0.6); AUDIO.hatAt(aT + 30 / bpmA, -0.6); aT += 60 / bpmA; }
        // B est rejoué depuis la phase calculée
        const nb = aT - 60 / bpmA + phaseB * 60 / bpmA;
        if (nb > bT + 0.05) { bT = nb; if (bT > actx.currentTime) { AUDIO.kickAt(bT, 0.55, 0.6); } }
      }
      const err = Math.min(phaseB, 1 - phaseB) * 60 / bpmA * 1000; // ms
      const bpmOk = Math.abs(bB - bpmA) < 0.45;
      if (bpmOk && err < 35) held += dt; else held = Math.max(0, held - dt * 2);
      bg('#0e1424', '#1a1426');
      // pistes défilantes
      const rows = [[30, '#ff4fa0', 0, 'A'], [70, '#52f2ff', phaseB, 'B']];
      for (const [y, c, ph, lab] of rows) {
        box(10, y, 236, 26, '#0b0912');
        const span = 4; // temps visibles
        const scroll = (t * bpmA / 60) % 1;
        for (let k = -1; k < span + 2; k++) {
          const x = 10 + ((k - scroll + (lab === 'B' ? ph : 0)) / span) * 236;
          if (x < 10 || x > 244) continue;
          cx.fillStyle = c; cx.fillRect(Math.round(x), y + 3, 3, 20);
          cx.fillStyle = c + '66'; cx.fillRect(Math.round(x) + 3, y + 8, 8, 10);
          for (let s = 1; s < 4; s++) { const xs = x + s * 236 / span / 4; if (xs < 244) { cx.fillStyle = '#ffffff55'; cx.fillRect(Math.round(xs), y + 10, 1, 6); } }
        }
        txt(lab, 14, y + 2, c, true);
      }
      cx.fillStyle = '#fff6e8'; cx.fillRect(10 + 236 * 0, 26, 2, 74);
      txt(`A ${bpmA.toFixed(1)}`, 14, 108, '#ff4fa0'); txt(`B ${bB.toFixed(1)}`, 150, 108, bpmOk ? '#7cc46a' : '#52f2ff');
      txt(`ÉCART ${Math.round(err)} MS`, 14, 124, err < 35 ? '#7cc46a' : '#ffd84f', true);
      box(150, 124, 90, 6, '#2a2238'); cx.fillStyle = '#7cc46a'; cx.fillRect(150, 124, Math.min(90, held / (4 * 60 / bpmA) * 90), 6);
      if (!done && held > 4 * 60 / bpmA) { done = true; win(it, 'Calé ! Les deux kicks ne font plus qu\'un : c\'est le beatmatching.'); }
    });
    cur.stop = () => { };
  };

  /* ======================= ROUE DE CAMELOT ======================= */
  GAMEDEF.camelot = function (it) {
    open('La roue de Camelot', '#7cc46a');
    const HUES = ['#ff4f6a', '#ff7a45', '#ffb03a', '#ffe14a', '#c6ec4a', '#6fdc5a', '#45d6a0', '#3fc8e0', '#4f9aff', '#7a6bff', '#b05aff', '#ff4fc8'];
    let round = 0, good = 0, curKey = { n: rnd(1, 12) | 0 || 1, l: pick(['A', 'B']) }, choices = [], chosen = null;
    const compat = (a, b) => (a.n === b.n) || (a.l === b.l && (Math.abs(a.n - b.n) === 1 || Math.abs(a.n - b.n) === 11));
    function newRound() {
      chosen = null;
      const c = [];
      const goodK = pick([{ n: curKey.n, l: curKey.l === 'A' ? 'B' : 'A' }, { n: curKey.n % 12 + 1, l: curKey.l }, { n: (curKey.n + 10) % 12 + 1, l: curKey.l }]);
      c.push(goodK);
      while (c.length < 4) { const k = { n: (rnd(1, 13) | 0) || 1, l: pick(['A', 'B']) }; if (!compat(k, curKey) && !c.some(x => x.n === k.n && x.l === k.l)) c.push(k); }
      choices = shuffle(c);
      ctrl.innerHTML = '';
      choices.forEach(k => ctrl.append(btn(`${k.n}${k.l}`, () => choose(k), 'ghost')));
      msg(`Disque ${round + 1} / 6 · en cours : ${curKey.n}${curKey.l}. Lequel enchaîner ?`);
    }
    function choose(k) {
      if (chosen) return; chosen = k;
      const ok = compat(k, curKey);
      if (ok) { good++; AUDIO.blip('good'); msg(k.n === curKey.n ? 'Même nombre : relatif majeur ou mineur, ça sonne.' : 'Voisin sur la roue : une quinte d\'écart, c\'est fluide.'); }
      else { AUDIO.blip('bad'); msg('Ça frotte : trop loin sur la roue.'); }
      if (AUDIO.ctx) { const t = AUDIO.ctx.currentTime; const f = n => 220 * Math.pow(2, ((n * 7) % 12) / 12); AUDIO.noteAt(t, f(curKey.n), 0.5); AUDIO.noteAt(t + 0.05, f(k.n) * (ok ? 1 : 1.06), 0.5); }
      setTimeout(() => { if (ok) curKey = k; round++; if (round >= 6) { good >= 5 ? win(it, `${good} / 6 enchaînements harmonieux.`) : lose(it, `${good} / 6. Il en faut 5. Regarde les voisins sur la roue.`, () => { round = 0; good = 0; newRound(); }); } else newRound(); }, 1100);
    }
    cur.key = e => { const i = +e.key - 1; if (i >= 0 && i < choices.length) choose(choices[i]); };
    newRound();
    loop((dt, T) => {
      bg('#132018', '#1a1426');
      const cxx = 70, cyy = 72;
      for (let k = 0; k < 12; k++) for (const [r0, r1, l] of [[18, 34, 'A'], [34, 52, 'B']]) {
        const a0 = -Math.PI / 2 + (k - 0.5) / 12 * Math.PI * 2, a1 = a0 + Math.PI * 2 / 12;
        const n = k === 0 ? 12 : k;
        const isCur = curKey.n === n && curKey.l === l;
        const ok = compat({ n, l }, curKey);
        cx.fillStyle = HUES[k] + (isCur ? '' : ok ? 'cc' : '44');
        cx.beginPath(); cx.arc(cxx, cyy, r1, a0, a1); cx.arc(cxx, cyy, r0, a1, a0, true); cx.closePath(); cx.fill();
        cx.strokeStyle = INK; cx.stroke();
        if (isCur && Math.sin(T * 8) > 0) { cx.strokeStyle = '#fff6e8'; cx.lineWidth = 2; cx.stroke(); cx.lineWidth = 1; }
      }
      for (let k = 0; k < 12; k++) { const a = -Math.PI / 2 + k / 12 * Math.PI * 2; const n = k === 0 ? 12 : k; txt(String(n), cxx + Math.cos(a) * 60 - 3, cyy + Math.sin(a) * 60 - 2, '#fff6e8', true); }
      txt('A', cxx - 2, cyy - 28, INK, true); txt('B', cxx - 2, cyy - 46, INK, true);
      // platine en cours
      box(140, 20, 104, 104, '#0b0912');
      txt('EN COURS', 150, 26, '#7cc46a', true);
      txt(`${curKey.n}${curKey.l}`, 170, 50, '#fff6e8');
      txt(curKey.l === 'A' ? 'MINEUR' : 'MAJEUR', 150, 66, '#a66bff', true);
      txt(`${round} / 6`, 150, 110, '#ffd84f', true);
    });
  };

  /* ======================= BOURSE AUX DISQUES (digging) ======================= */
  GAMEDEF.digging = function (it) {
    open('La bourse aux disques', '#ff8f3a');
    const GEN = [
      { g: 'HOUSE', min: 118, max: 128, c: '#ff8f3a' }, { g: 'TECHNO', min: 125, max: 140, c: '#52f2ff' }, { g: 'DNB', min: 165, max: 178, c: '#a66bff' },
      { g: 'AMBIENT', min: 60, max: 90, c: '#7cc46a' }, { g: 'DISCO', min: 110, max: 124, c: '#ffd84f' }, { g: 'DUB', min: 70, max: 90, c: '#e25a5a' }
    ];
    const ART_ = ['A', 'K', 'Z', 'M', 'R', 'L', 'J', 'N', 'S', 'V'];
    const crate = Array.from({ length: 22 }, () => { const g = pick(GEN); return { g: g.g, c: g.c, bpm: Math.round(rnd(g.min, g.max)), t: pick(ART_) + pick(ART_) + pick(['-', ' ']) + (rnd(1, 99) | 0), art: rnd(0, 3) | 0 }; });
    const want = [{ g: 'HOUSE', lo: 120, hi: 126, n: 2 }, { g: pick(['TECHNO', 'DISCO', 'DNB']), lo: 0, hi: 999, n: 1 }];
    // garantir que la demande est faisable
    crate.splice(rnd(2, 20) | 0, 0, { g: 'HOUSE', c: '#ff8f3a', bpm: 122, t: 'DEEP 7', art: 1 }, { g: 'HOUSE', c: '#ff8f3a', bpm: 124, t: 'JACK 3', art: 2 });
    if (!crate.some(r => r.g === want[1].g)) { const gg = GEN.find(x => x.g === want[1].g); crate.splice(5, 0, { g: gg.g, c: gg.c, bpm: Math.round((gg.min + gg.max) / 2), t: 'PROMO', art: 0 }); }
    let i = 0, timeLeft = 60, picks = [], wrong = 0, anim = 0;
    const need = () => want.map(w => `${w.n - picks.filter(p => p.g === w.g && p.bpm >= w.lo && p.bpm <= w.hi).length > 0 ? w.n - picks.filter(p => p.g === w.g && p.bpm >= w.lo && p.bpm <= w.hi).length : 0} ${w.g}${w.hi < 999 ? ` ${w.lo}-${w.hi}` : ''}`).join(' · ');
    function upd() { msg(`Il te faut : ${need()} · ${Math.ceil(timeLeft)} s`); }
    const take = () => {
      const r = crate[i]; if (!r || picks.includes(r)) return;
      const w = want.find(w => r.g === w.g && r.bpm >= w.lo && r.bpm <= w.hi && picks.filter(p => p.g === w.g && p.bpm >= w.lo && p.bpm <= w.hi).length < w.n);
      if (w) { picks.push(r); AUDIO.blip('good'); } else { wrong++; AUDIO.blip('bad'); msg(`Pas celui-là : ${r.g} à ${r.bpm} BPM.`); }
      if (want.every(w => picks.filter(p => p.g === w.g && p.bpm >= w.lo && p.bpm <= w.hi).length >= w.n)) win(it, wrong <= 2 ? 'Bac retourné, sélection faite : tu sais lire un bac à disques.' : 'Trouvé, même si tu as hésité.');
    };
    const prev = () => { i = (i + crate.length - 1) % crate.length; anim = -1; }, next = () => { i = (i + 1) % crate.length; anim = 1; };
    ctrl.append(btn('◀', prev, 'ghost'), btn('Prendre', take), btn('▶', next, 'ghost'));
    cur.key = e => { if (e.key === 'ArrowLeft') prev(); if (e.key === 'ArrowRight') next(); if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); take(); } };
    // balayage au doigt sur la toile
    let sx = null; cv.onpointerdown = e => { sx = e.clientX; }; cv.onpointerup = e => { if (sx == null) return; const d = e.clientX - sx; if (d > 25) prev(); else if (d < -25) next(); else take(); sx = null; };
    upd();
    loop(dt => {
      timeLeft -= dt; anim *= 0.8;
      if (timeLeft <= 0) { lose(it, 'La bourse ferme ! Lis le genre et le BPM sur la tranche avant de feuilleter.', () => { close(); GAMES.play(it); }); cancelAnimationFrame(raf); raf = 0; return; }
      if (Math.floor(timeLeft * 4) % 4 === 0) upd();
      bg('#2a1d26', '#14101c');
      // bac en bois
      cx.fillStyle = '#6b3f32'; cx.fillRect(40, 96, 176, 40); cx.fillStyle = '#87553d'; cx.fillRect(40, 96, 176, 4);
      for (let k = -3; k <= 3; k++) {
        const r = crate[(i + k + crate.length) % crate.length];
        const x = 128 + k * 26 + anim * 10, y = 40 + Math.abs(k) * 6, s = k === 0 ? 1 : 0.7;
        const w = 56 * s, hh = 56 * s;
        if (k !== 0) { box(x - w / 2, y + 20, w, hh, r.c + '88'); continue; }
      }
      const r = crate[i];
      box(98, 22, 60, 60, r.c);
      cx.fillStyle = INK; if (r.art === 0) { cx.beginPath(); cx.arc(128, 48, 16, 0, 7); cx.fill(); cx.fillStyle = r.c; cx.beginPath(); cx.arc(128, 48, 4, 0, 7); cx.fill(); }
      else if (r.art === 1) { for (let k = 0; k < 6; k++) cx.fillRect(102, 28 + k * 8, 52, 3); }
      else cx.fillRect(108, 32, 40, 30);
      txt(r.t, 102, 70, '#fff6e8', true);
      box(166, 30, 60, 30, '#fff6e8'); txt(r.g, 170, 34, INK); txt(`${r.bpm} BPM`, 170, 48, '#c0405a', true);
      if (picks.includes(r)) txt('PRIS', 112, 86, '#7cc46a');
      for (let k = 0; k < picks.length; k++) box(8 + k * 12, 8, 10, 10, picks[k].c);
    });
  };

  /* ======================= LIRE LA PISTE (construire un set) ======================= */
  GAMEDEF.setcurve = function (it) {
    open('Lire la piste', '#ff8f3a');
    const target = [1.5, 2.5, 3.5, 4.5, 5, 4, 2.5]; // énergie idéale de 23 h à 5 h
    const hours = ['23H', '00H', '01H', '02H', '03H', '04H', '05H'];
    let step = 0, curBpm = 118, played = [], crowd = 12, score = 0;
    function opts() {
      const e = target[step];
      const o = [];
      o.push({ e: Math.max(1, Math.min(5, Math.round(e))), bpm: curBpm + Math.round(rnd(0, 3)) });
      o.push({ e: Math.max(1, Math.min(5, Math.round(e) + pick([-2, 2]))), bpm: curBpm + Math.round(rnd(-2, 4)) });
      o.push({ e: Math.max(1, Math.min(5, Math.round(e) + pick([-1, 1]))), bpm: curBpm + pick([-14, 12, 16]) });
      return shuffle(o).map(x => Object.assign(x, { name: pick(['Mirage', 'Rouge', 'Velours', 'Néon', 'Aube', 'Tunnel', 'Marée', 'Écho', 'Satin', 'Orage']) + ' ' + (rnd(1, 9) | 0) }));
    }
    let cur3 = opts();
    function render() {
      ctrl.innerHTML = '';
      cur3.forEach(o => ctrl.append(btn(`${o.name} · ${'▮'.repeat(o.e)} · ${o.bpm}`, () => choose(o), 'ghost')));
      msg(`${hours[step]} · que joues-tu ensuite ?`);
    }
    function choose(o) {
      const d = Math.abs(o.e - target[step]), jump = Math.abs(o.bpm - curBpm);
      let s = 3 - d - (jump > 6 ? 2 : 0); s = Math.max(0, s); score += s;
      crowd = Math.max(2, Math.min(30, crowd + (s - 1.5) * 4));
      played.push(o.e); curBpm = o.bpm; step++;
      AUDIO.blip(s >= 2 ? 'good' : 'bad');
      const why = jump > 6 ? 'Saut de BPM trop brutal : la piste décroche.' : d === 0 ? 'Parfait pour ce moment de la nuit.' : d < 1 ? 'Bien senti.' : o.e > target[step - 1] ? 'Trop tôt pour cette énergie.' : 'Trop calme pour ce moment.';
      if (step >= target.length) { score >= 15 ? win(it, `Set terminé, piste pleine (${score} / 21). Tu as lu la salle.`) : lose(it, `${score} / 21. Monte progressivement, garde le pic vers 2 h-3 h, redescends en douceur.`, () => { close(); GAMES.play(it); }); return; }
      cur3 = opts(); render(); msg(why + ` · ${hours[step]}`);
    }
    render();
    loop((dt, T) => {
      bg('#1a0f22', '#0e0b16');
      // courbe cible
      cx.strokeStyle = '#a66bff88'; cx.beginPath(); target.forEach((e, k) => { const x = 20 + k * 36, y = 70 - e * 10; k ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.stroke();
      cx.fillStyle = '#ffd84f'; played.forEach((e, k) => { cx.fillRect(18 + k * 36, 68 - e * 10, 5, 5); });
      hours.forEach((hh, k) => txt(hh, 14 + k * 36, 74, '#7a6a8a', true));
      // piste : danseurs
      cx.fillStyle = '#231a33'; cx.fillRect(0, 90, W, 54);
      for (let k = 0; k < Math.round(crowd); k++) {
        const x = 10 + (k * 37) % 236, y = 96 + ((k * 13) % 34), bob = Math.sin(T * 8 + k) > 0 ? 1 : 0;
        cx.fillStyle = NEON[k % NEON.length]; cx.fillRect(x, y - bob, 4, 6); cx.fillStyle = '#f3d2b6'; cx.fillRect(x + 1, y - 3 - bob, 2, 3);
      }
      txt(`PISTE ${Math.round(crowd / 30 * 100)}%`, 190, 6, '#ff4fa0', true);
      txt(`${curBpm} BPM`, 190, 14, '#52f2ff', true);
    });
  };

  /* ======================= TAPER LE TEMPO ======================= */
  GAMEDEF['tap-tempo'] = function (it) {
    open('Taper le tempo', '#a66bff');
    const p = (it.data && it.data.params) || {};
    const bpm = Math.round(rnd(p.min || 96, p.max || 140));
    let taps = [], est = 0, t0 = AUDIO.ctx ? AUDIO.ctx.currentTime + 0.3 : 0, sch = 0, guessed = false;
    msg('Tape sur le gros bouton au rythme du kick, au moins 8 fois.');
    const tap = btn('TAP', () => { const n = performance.now() / 1000; taps.push(n); if (taps.length > 12) taps.shift(); if (taps.length > 3) { const iv = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); est = 60 / iv; } flash = 1; }); tap.style.flex = '1'; tap.style.fontSize = '22px';
    const val = btn('Valider', () => { if (taps.length < 8) { msg('Encore quelques taps…'); return; } if (Math.abs(est - bpm) <= 3) win(it, `${Math.round(est)} BPM estimés, ${bpm} réels : tu as l'oreille.`); else lose(it, `${Math.round(est)} estimés pour ${bpm} réels. Tape sur chaque kick, sans accélérer.`, () => { close(); GAMES.play(it); }); }, 'ghost');
    ctrl.append(tap, val);
    let flash = 0;
    cur.key = e => { if (e.key === ' ') { e.preventDefault(); tap.click(); } if (e.key === 'Enter') val.click(); };
    loop((dt, T) => {
      if (AUDIO.ctx) while (t0 + sch * 60 / bpm < AUDIO.ctx.currentTime + 0.2) { AUDIO.kickAt(t0 + sch * 60 / bpm, 0.7); if (sch % 2) AUDIO.clapAt(t0 + sch * 60 / bpm); sch++; }
      flash = Math.max(0, flash - dt * 4);
      bg('#140f22', '#2a1d3f');
      const ph = AUDIO.ctx ? ((AUDIO.ctx.currentTime - t0) * bpm / 60) % 1 : (T * bpm / 60) % 1;
      const r = 20 + (1 - ph) * 10 * (ph < 0.3 ? 1 : 0);
      cx.fillStyle = '#ff4fa0'; cx.beginPath(); cx.arc(70, 72, r, 0, 7); cx.fill();
      cx.fillStyle = `rgba(255,246,232,${flash})`; cx.beginPath(); cx.arc(70, 72, 30, 0, 7); cx.fill();
      txt(taps.length > 3 ? `${Math.round(est)}` : '---', 150, 54, '#fff6e8'); txt('BPM ESTIMÉS', 150, 70, '#a66bff', true);
      txt(`${taps.length} TAPS`, 150, 84, '#7a6a8a', true);
    });
  };

  /* ======================= SÉQUENCEUR ======================= */
  GAMEDEF['step-sequencer'] = function (it) {
    open('Boîte à rythmes', '#a66bff');
    const p = (it.data && it.data.params) || { steps: 16, bpm: 124, tracks: ['kick', 'clap', 'hat'], target: { kick: [0, 4, 8, 12], clap: [4, 12], hat: [2, 6, 10, 14] } };
    const tracks = p.tracks, steps = p.steps || 16;
    const grid = Object.fromEntries(tracks.map(t => [t, new Array(steps).fill(false)]));
    msg((it.data && it.data.intro) || 'Reproduis le motif house : kick sur chaque temps, clap sur 2 et 4, charleston entre les temps.');
    let playing = false, t0 = 0, sch = 0;
    const play = btn('▶ Écouter', () => { playing = !playing; play.textContent = playing ? '■ Stop' : '▶ Écouter'; if (AUDIO.ctx) { t0 = AUDIO.ctx.currentTime + 0.1; sch = 0; } });
    const check = btn('Valider', () => {
      let ok = 0, tot = 0;
      for (const t of tracks) for (let s = 0; s < steps; s++) { const want = (p.target[t] || []).includes(s); tot++; if (want === grid[t][s]) ok++; }
      const sc = ok / tot; if (sc >= (p.passScore || 0.9)) win(it, 'Le groove tourne : motif reproduit.'); else msg(`${Math.round(sc * 100)} % juste. Écoute où tombent les coups.`);
    }, 'ghost');
    ctrl.append(play, check);
    const cellW = 14, cellH = 22, ox = 16, oy = 30;
    cv.onpointerdown = e => {
      const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      const s = Math.floor((x - ox) / cellW), ti = Math.floor((y - oy) / (cellH + 6));
      if (s >= 0 && s < steps && ti >= 0 && ti < tracks.length) { grid[tracks[ti]][s] = !grid[tracks[ti]][s]; AUDIO.blip('open'); }
    };
    const spb = 60 / (p.bpm || 124) / 4;
    loop(() => {
      if (playing && AUDIO.ctx) while (t0 + sch * spb < AUDIO.ctx.currentTime + 0.15) { const s = sch % steps, t = t0 + sch * spb; if (grid.kick && grid.kick[s]) AUDIO.kickAt(t, 0.8); if (grid.clap && grid.clap[s]) AUDIO.clapAt(t); if (grid.hat && grid.hat[s]) AUDIO.hatAt(t); sch++; }
      const cs = playing && AUDIO.ctx ? Math.floor((AUDIO.ctx.currentTime - t0) / spb) % steps : -1;
      bg('#140f22', '#1a1426');
      tracks.forEach((t, ti) => {
        txt(t.toUpperCase(), 2, oy + ti * (cellH + 6) - 7, '#a66bff', true);
        for (let s = 0; s < steps; s++) { const on = grid[t][s]; box(ox + s * cellW, oy + ti * (cellH + 6), cellW - 3, cellH, on ? NEON[ti] : (s % 4 === 0 ? '#3a3050' : '#2a2238')); if (s === cs) { cx.fillStyle = '#ffffff55'; cx.fillRect(ox + s * cellW, oy + ti * (cellH + 6), cellW - 3, cellH); } }
      });
    });
  };

  /* ======================= CADRE ARCADE (jeux d'action) =======================
     Écran titre (règles, record), partie en temps réel (pavés tactiles, clavier, toile),
     effets (textes flottants, éclats, secousse, éclair), écran de fin (score, record
     mémorisé dans SAVE.data.arcade, Rejouer). Réussir passe le sujet « Compris ».
     o : { id, title, col, pads:[{id,label,sub,keys,col}], countdown, init(S), step(S,dt), draw(S,T,dt),
           input(S,id,on), pointer(S,type,x,y), stop(S) } ; la partie finit par S.end({score,pass,msg,lines}) */
  function txtImg(s, col, small) {
    const key = s + col + small;
    let c = txtCache.get(key);
    if (!c) { const b = PX.buf(Math.max(1, small ? s.length * 4 : PX.textWidth(s) + 2), small ? 6 : 9); if (small) PX.text3(b, s, 0, 0, PX.hex(col)); else PX.text(b, s, 0, 1, PX.hex(col)); c = b.canvas(); txtCache.set(key, c); }
    return c;
  }
  /* texte agrandi d'un facteur entier, centré si demandé, avec ombre */
  function txtBig(s, x, y, col, k = 2, center = false, shadow = INK) {
    const c = txtImg(s, col, false), w = c.width * k;
    const x0 = Math.round(center ? x - w / 2 : x);
    if (shadow) { const sc = txtImg(s, shadow, false); cx.drawImage(sc, x0 + k, Math.round(y) + k, w, c.height * k); }
    cx.drawImage(c, x0, Math.round(y), w, c.height * k); return w;
  }
  const fmtN = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  function arcRec(id) { const A = SAVE.data.arcade || (SAVE.data.arcade = {}); return A[id] || (A[id] = { best: 0, plays: 0, wins: 0 }); }
  /* horloge de jeu (performance.now) recalée sur l'horloge audio pour programmer les sons pile au bon moment */
  function gameClock() {
    let off = null;
    const now = () => performance.now() / 1000;
    return {
      now,
      audioAt(t) {
        const ac = AUDIO.ctx; if (!ac || ac.state !== 'running' || !AUDIO.on) return null;
        const cur = ac.currentTime - now(); if (off === null || Math.abs(cur - off) > 0.03) off = cur;
        return t + off - (ac.outputLatency || ac.baseLatency || 0);
      },
      audioNow() { const ac = AUDIO.ctx; return ac && ac.state === 'running' && AUDIO.on ? ac.currentTime : null; }
    };
  }

  function arcade(it, o) {
    open(o.title, o.col);
    cv.classList.add('arc');
    const rec = arcRec(o.id);
    const S = { it, o, phase: 'title', T: 0, t: 0, fx: [], shk: 0, fl: 0, flc: '#fff6e8', down: {}, score: 0, combo: 0, maxCombo: 0, clock: gameClock() };
    S.mult = () => S.combo >= 40 ? 4 : S.combo >= 20 ? 3 : S.combo >= 8 ? 2 : 1;
    S.pop = (s, x, y, col = '#fff6e8', k = 1) => S.fx.push({ kind: 't', s, x, y, col, k, t: 0, life: 0.75 });
    S.burst = (x, y, col, n = 12, sp = 70) => { for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), v = rnd(sp * 0.3, sp); S.fx.push({ kind: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, col: Array.isArray(col) ? pick(col) : col, t: 0, life: rnd(0.3, 0.7) }); } };
    S.shake = a => { S.shk = Math.max(S.shk, a); };
    S.flash = (c, a = 0.45) => { S.flc = c; S.fl = a; };
    S.hit = (pts) => { S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo); const g = Math.round(pts * S.mult()); S.score += g; return g; };
    S.miss = () => { if (S.combo >= 8) S.pop('COMBO PERDU', W / 2, 60, '#e25a5a'); S.combo = 0; };
    S.end = r => finish(r);
    S.snd = () => !!(AUDIO.ctx && AUDIO.on && AUDIO.ctx.state === 'running');
    S.fmt = fmtN;
    S.rec = rec;

    /* pavés tactiles sous la toile */
    let padEls = [];
    function pads() {
      ctrl.innerHTML = ''; padEls = [];
      const wrap = h('div', { class: 'apads' + ((o.pads || []).length > 2 ? ' n3' : '') });
      for (const p of o.pads || []) {
        const b = h('button', { class: 'apad', style: `--pc:${p.col || o.col}`, 'data-pad': p.id }, h('b', {}, p.label), p.sub ? h('small', {}, p.sub) : '');
        const up = () => { if (!b.classList.contains('on')) return; b.classList.remove('on'); press(p.id, false); };
        b.addEventListener('pointerdown', e => { e.preventDefault(); AUDIO.unlock(); try { b.setPointerCapture(e.pointerId); } catch (er) { } b.classList.add('on'); press(p.id, true); });
        b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
        b.addEventListener('contextmenu', e => e.preventDefault());
        b.addEventListener('click', e => e.preventDefault());
        b.pad = p; padEls.push(b); wrap.append(b);
      }
      ctrl.append(wrap);
    }
    function press(id, on) {
      if (!!S.down[id] === on) return;
      S.down[id] = on;
      if (S.phase === 'play' && o.input) o.input(S, id, on);
    }
    function releaseAll() { for (const k in S.down) if (S.down[k]) press(k, false); padEls.forEach(b => b.classList.remove('on')); }

    /* écran titre */
    function title() {
      S.phase = 'title';
      if (o.init) o.init(S, true);
      ctrl.innerHTML = '';
      const inf = INFO[o.id] || {};
      msg(inf.pitch || '');
      if (inf.how) ctrl.append(h('ul', { class: 'arules' }, inf.how.map(x => h('li', {}, x))));
      const go = btn('▶ Jouer', start); go.classList.add('ago');
      ctrl.append(h('div', { class: 'gbar' }, go, rec.best ? h('span', { class: 'arec' }, `Record : ${fmtN(rec.best)}`) : ''));
    }
    function start() {
      AUDIO.unlock();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      S.fx = []; S.score = 0; S.combo = 0; S.maxCombo = 0; S.t = 0; S.shk = 0; S.fl = 0; S.down = {}; S.result = null; S.newBest = false;
      if (o.init) o.init(S, false);
      pads();
      msg(o.playMsg || '');
      if (o.countdown === false) { S.phase = 'play'; if (o.begin) o.begin(S); }
      else { S.phase = 'ready'; S.rt = 2.2; S.lastCd = 4; }
    }
    function finish(r) {
      if (S.phase === 'end') return;
      releaseAll();
      S.phase = 'end'; S.result = r; S.endT = 0;
      if (o.stop) o.stop(S);
      const score = Math.max(0, Math.round(r.score != null ? r.score : S.score));
      r.score = score;
      rec.plays++; if (r.pass) rec.wins = (rec.wins || 0) + 1;
      S.newBest = score > rec.best; if (S.newBest) rec.best = score;
      rec.last = score; SAVE.save();
      if (r.pass) { AUDIO.blip('discover'); S.burst(W / 2, 40, NEON, 40, 110); if (it.node && window.UI && UI.compris && window.GAME && GAME.R) { try { UI.compris(it.node); } catch (e) { } } }
      else AUDIO.blip('bad');
      msg(r.msg || '');
      ctrl.innerHTML = '';
      const lines = (r.lines || []).filter(Boolean);
      if (lines.length) ctrl.append(h('div', { class: 'qx aend' }, ...lines.map(l => h('div', {}, l))));
      const again = btn('↻ Rejouer', start); again.classList.add('ago');
      ctrl.append(h('div', { class: 'gbar' }, again, btn('Retour au monde', () => close(r.pass), 'ghost')));
    }

    /* clavier : pavés par touches, Espace ou Entrée pour lancer */
    const padFor = k => (o.pads || []).find(p => (p.keys || []).some(x => x === k || x.toLowerCase() === String(k).toLowerCase()));
    cur.key = e => {
      if (S.phase === 'title' || S.phase === 'end') { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && (S.phase === 'title' || S.endT > 0.6)) { e.preventDefault(); start(); } return; }
      const p = padFor(e.key);
      if (p) { e.preventDefault(); if (!e.repeat) press(p.id, true); }
      else if (o.key) o.key(S, e, true);
    };
    const ku = e => { if (!GAMES.active) return; const p = padFor(e.key); if (p) { e.preventDefault(); press(p.id, false); } else if (o.key && S.phase === 'play') o.key(S, e, false); };
    window.addEventListener('keyup', ku);
    const blurAll = () => releaseAll();
    window.addEventListener('blur', blurAll);

    /* toile : toucher, glisser */
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * cv.height }; };
    cv.onpointerdown = e => {
      e.preventDefault(); AUDIO.unlock();
      if (S.phase === 'title') { start(); return; }
      if (S.phase !== 'play') return;
      try { cv.setPointerCapture(e.pointerId); } catch (er) { }
      const p = pos(e); if (o.pointer) o.pointer(S, 'down', p.x, p.y, e);
    };
    cv.onpointermove = e => { if (S.phase !== 'play' || !o.pointer) return; const p = pos(e); o.pointer(S, 'move', p.x, p.y, e); };
    cv.onpointerup = cv.onpointercancel = e => { if (S.phase !== 'play' || !o.pointer) return; const p = pos(e); o.pointer(S, 'up', p.x, p.y, e); };
    cv.oncontextmenu = e => e.preventDefault();

    cur.stop = () => { window.removeEventListener('keyup', ku); window.removeEventListener('blur', blurAll); if (S.phase === 'play' && o.stop) o.stop(S); };
    S.api = { start, finish };
    GAMES.arcadeState = S;

    title();
    loop((dt, T) => {
      S.T = T;
      if (S.phase === 'ready') {
        S.rt -= dt; const n = Math.ceil(S.rt / 0.7);
        if (n !== S.lastCd && n > 0 && n <= 3) { S.lastCd = n; if (S.snd()) AUDIO.tick(AUDIO.ctx.currentTime, false); }
        if (S.rt <= 0) { S.phase = 'play'; if (S.snd()) AUDIO.tick(AUDIO.ctx.currentTime, true); if (o.begin) o.begin(S); }
      }
      if (S.phase === 'play') { S.t += dt; if (o.step) o.step(S, dt); }
      if (S.phase === 'end') S.endT += dt;
      // dessin
      cx.save();
      if (S.shk > 0) { S.shk = Math.max(0, S.shk - dt * 18); cx.translate(Math.round(rnd(-S.shk, S.shk)), Math.round(rnd(-S.shk, S.shk))); }
      if (o.draw) o.draw(S, T, dt);
      cx.restore();
      // effets
      for (const f of S.fx) {
        f.t += dt;
        if (f.kind === 'p') { f.vy += 150 * dt; f.x += f.vx * dt; f.y += f.vy * dt; cx.globalAlpha = Math.max(0, 1 - f.t / f.life); cx.fillStyle = f.col; cx.fillRect(f.x | 0, f.y | 0, 2, 2); }
        else { const a = Math.max(0, 1 - Math.max(0, f.t - f.life * 0.5) / (f.life * 0.5)); cx.globalAlpha = a; const k = f.k || 1; if (k > 1) txtBig(f.s, f.x, f.y - f.t * 14, f.col, k, true); else { const c = txtImg(f.s, f.col, false); cx.drawImage(txtImg(f.s, INK, false), Math.round(f.x - c.width / 2) + 1, Math.round(f.y - f.t * 18) + 1); cx.drawImage(c, Math.round(f.x - c.width / 2), Math.round(f.y - f.t * 18)); } }
      }
      cx.globalAlpha = 1;
      S.fx = S.fx.filter(f => f.t < f.life);
      if (S.fl > 0) { cx.globalAlpha = Math.min(1, S.fl); cx.fillStyle = S.flc; cx.fillRect(0, 0, W, cv.height); cx.globalAlpha = 1; S.fl = Math.max(0, S.fl - dt * 2.5); }
      // surcouches
      if (S.phase === 'title') {
        cx.fillStyle = 'rgba(14,11,22,.74)'; cx.fillRect(0, 0, W, cv.height);
        txtBig(o.title.toUpperCase(), W / 2, 34, o.col, 2, true);
        if (o.tag) { const c = txtImg(o.tag.toUpperCase(), '#fff6e8', true); cx.drawImage(c, Math.round(W / 2 - c.width / 2), 58); }
        if (rec.best) { const s = `RECORD ${fmtN(rec.best)}`; const c = txtImg(s, '#ffd84f', false); cx.drawImage(c, Math.round(W / 2 - c.width / 2), 74); }
        if (Math.sin(T * 5) > -0.2) { const s = 'TOUCHE POUR JOUER'; const c = txtImg(s, '#fff6e8', false); cx.drawImage(c, Math.round(W / 2 - c.width / 2), 100); }
      } else if (S.phase === 'ready') {
        const n = Math.ceil(S.rt / 0.7), f = (S.rt / 0.7) % 1;
        cx.fillStyle = 'rgba(14,11,22,.35)'; cx.fillRect(0, 0, W, cv.height);
        txtBig(n > 3 ? 'PRET ?' : String(Math.max(1, n)), W / 2, 52 - (1 - f) * 4, n > 3 ? '#fff6e8' : '#ffd84f', n > 3 ? 2 : 4, true);
        if (o.readyTip) { const c = txtImg(o.readyTip.toUpperCase(), '#fff6e8', true); cx.drawImage(c, Math.round(W / 2 - c.width / 2), 100); }
      } else if (S.phase === 'end' && S.result) {
        const r = S.result, a = Math.min(1, S.endT * 3);
        cx.fillStyle = `rgba(14,11,22,${0.86 * a})`; cx.fillRect(0, 0, W, cv.height);
        const y = 14 + (1 - a) * 20;
        txtBig(r.head || (r.pass ? 'REUSSI !' : 'PERDU'), W / 2, y, r.pass ? '#7cc46a' : '#ff8f3a', 2, true);
        const sc = txtImg('SCORE', '#a66bff', true); cx.drawImage(sc, Math.round(W / 2 - sc.width / 2), y + 28);
        const shown = Math.round(r.score * Math.min(1, S.endT * 1.6));
        txtBig(fmtN(shown), W / 2, y + 37, '#fff6e8', 3, true);
        const bs = S.newBest ? 'NOUVEAU RECORD !' : `RECORD ${fmtN(rec.best)}`;
        if (!S.newBest || Math.sin(T * 8) > -0.3) { const c = txtImg(bs, '#ffd84f', false); cx.drawImage(c, Math.round(W / 2 - c.width / 2), y + 70); }
        if (r.sub) { const c = txtImg(r.sub.toUpperCase(), '#fff6e8', true); cx.drawImage(c, Math.round(W / 2 - c.width / 2), y + 84); }
        if (r.pass && it.node) { const c = txtImg('SUJET COMPRIS', '#7cc46a', true); cx.drawImage(c, Math.round(W / 2 - c.width / 2), y + 96); }
      }
    });
    return S;
  }

  /* kit pour les jeux écrits ailleurs (js/ui/games-*.js) */
  GAMES.has = id => !!GAMEDEF[id];
  GAMES.def = (id, fn, info) => { GAMEDEF[id] = fn; if (info) INFO[id] = info; };
  GAMES.kit = {
    W, H, INK, NEON, rnd, pick, shuffle, open, close, loop, msg, btn, win, lose, txt, bg, box, h, arcade, txtBig, txtImg, fmtN, gameClock,
    get cx() { return cx; }, get cv() { return cv; }, get ctrl() { return ctrl; }, set ctrl(v) { ctrl = v; }, get cur() { return cur; }
  };
})();
