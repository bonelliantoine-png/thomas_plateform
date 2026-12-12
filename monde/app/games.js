/* Monde des possibles · proto jouable · games.js
 * Défis Savoir jouables au doigt : quiz et les 12 mini-jeux (tap-tempo, waveform, filter-sweep, genre-match,
 * step-sequencer, pace-estimate, pack-bag, fuel-plan, contour-read, plan-builder, light-match, plant-diagnose).
 * Chaque jeu : render(racine, paramètres, ctx), collect() → résultat au format du contrat du moteur, feedback(résultat).
 * Le verdict vient toujours du moteur (Monde.act) ; le retour immédiat et les explications sont affichés ici. */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc, f = A.f;
  var G = A.games = {};
  var WAVE_L = { sine: 'Sinusoïde', square: 'Carrée', sawtooth: 'Dent de scie', triangle: 'Triangle' };
  var SOUND_L = { kick: 'Grosse caisse', snare: 'Caisse claire', clap: 'Clap', hat: 'Charley', openhat: 'Charley ouvert', tom: 'Tom', rim: 'Rimshot', bass: 'Basse', lead: 'Lead', pad: 'Nappe' };
  G.SOUND_L = SOUND_L;
  function shuffle(arr, seed) { return M.util.shuffle(M.util.rng(seed || 1), arr); }
  function pill(ok, txt) { return '<span class="pill ' + (ok ? 'ok' : 'ko') + '">' + (ok ? A.ICO.check : A.ICO.cross) + txt + '</span>'; }
  function choiceBtns(list, name, labelFn) {
    return '<div class="choices" role="group" aria-label="' + esc(name) + '">' + list.map(function (c, i) { return '<button class="choice" data-i="' + i + '" data-v="' + esc(c) + '" aria-pressed="false">' + esc(labelFn ? labelFn(c) : c) + '</button>'; }).join('') + '</div>';
  }
  function pressOne(group, btn) { $$('.choice', group).forEach(function (b) { b.setAttribute('aria-pressed', b === btn); }); }
  function stepper(id, label, val, unit) {
    return '<div class="stepper"><span class="lab" id="' + id + '-l">' + label + '</span><button class="ibtn" data-d="-1" aria-label="Moins">' + A.ICO.minus + '</button><output id="' + id + '" aria-labelledby="' + id + '-l">' + val + (unit || '') + '</output><button class="ibtn" data-d="1" aria-label="Plus">' + A.ICO.plus + '</button></div>';
  }

  /* ═════ quiz ═════ */
  var QUIZ = {
    render: function (el, P, ctx) {
      var qs = P.questions, i = 0, ans = [];
      ctx.answers = ans;
      function show() {
        var q = qs[i];
        el.innerHTML = '<div class="prog" aria-hidden="true">' + qs.map(function (_, k) { return '<i class="' + (k < i ? (ans[k] === qs[k].answer ? 'ok' : 'ko') : k === i ? 'cur' : '') + '"></i>'; }).join('') + '</div>' +
          '<p class="kicker">Question ' + (i + 1) + ' sur ' + qs.length + '</p><h3 class="q">' + esc(q.q) + '</h3>' +
          '<div class="choices col">' + q.choices.map(function (c, k) { return '<button class="choice" data-k="' + k + '">' + esc(c) + '</button>'; }).join('') + '</div><div class="explain" id="qx" hidden></div>';
        $$('.choice', el).forEach(function (b) {
          b.onclick = function () {
            if (ans[i] !== undefined) return;
            var k = +b.getAttribute('data-k'); ans[i] = k;
            var good = k === q.answer;
            $$('.choice', el).forEach(function (x) { x.disabled = true; var kk = +x.getAttribute('data-k'); if (kk === q.answer) x.classList.add('right'); else if (kk === k) x.classList.add('wrong'); });
            A.Snd.tick();
            var ex = $('#qx', el); ex.hidden = false;
            ex.innerHTML = pill(good, good ? 'Bonne réponse' : 'Pas tout à fait') + (q.explain ? '<p>' + esc(q.explain) + '</p>' : '') +
              (i < qs.length - 1 ? '<button class="btn btn-p" id="qn">Question suivante</button>' : '');
            A.say(good ? 'Bonne réponse' : 'Mauvaise réponse. ' + (q.explain || ''));
            if (i < qs.length - 1) $('#qn', el).onclick = function () { i++; show(); var qh = $('.q', el); if (qh) { qh.setAttribute('tabindex', '-1'); qh.focus(); } };
            else { ctx.ready(true); ctx.submit(); }
          };
        });
      }
      show();
    },
    collect: function (ctx) { return ctx.answers; },
    feedback: function () { }
  };

  /* ═════ mini-jeux ═════ */
  var GAMES = {};

  // ── tap-tempo : musique, le motif joue pendant qu'on tape ; ailleurs, quatre repères puis on garde la cadence
  GAMES['tap-tempo'] = {
    render: function (el, P, ctx) {
      var listen = ctx.n.domain === 'musique', rs = P.rounds, i = 0, taps = rs.map(function () { return []; }), h = null;
      ctx.taps = taps;
      function show() {
        var r = rs[i];
        el.innerHTML = (rs.length > 1 ? '<p class="kicker">Manche ' + (i + 1) + ' sur ' + rs.length + (r.label ? ' · ' + esc(r.label) : '') + '</p>' : '') +
          '<p>' + (listen ? 'Lance le morceau, puis tape sur le pavé à chaque temps (au moins ' + r.minTaps + ' frappes).' : 'Écoute quatre repères à ' + r.bpm + ' pas par minute, puis continue seul au même rythme (au moins ' + r.minTaps + ' frappes).') + '</p>' +
          '<div class="row"><button class="btn" id="tt-play">' + A.ICO.play + (listen ? 'Lancer le morceau' : 'Écouter les repères') + '</button><button class="btn btn-s" id="tt-reset">Recommencer la manche</button></div>' +
          '<button class="pad" id="tt-pad" aria-describedby="tt-read"><span>Taper</span></button>' +
          '<div class="readout" id="tt-read" aria-live="polite">0 frappe</div>';
        var pad = $('#tt-pad', el), read = $('#tt-read', el);
        function hit(e) {
          if (e) e.preventDefault();
          taps[i].push(Math.round(performance.now()));
          pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit');
          var b = M.keys.tapBpm(taps[i], 3);
          read.textContent = taps[i].length + ' frappe' + (taps[i].length > 1 ? 's' : '') + (b ? ' · ' + Math.round(b) + ' par minute' : '');
          if (taps[i].length >= r.minTaps) { if (i < rs.length - 1) next.hidden = false; ctx.ready(taps.every(function (t, k) { return t.length >= rs[k].minTaps; })); }
        }
        pad.addEventListener('pointerdown', hit);
        pad.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') hit(e); });
        pad.addEventListener('click', function (e) { e.preventDefault(); });
        $('#tt-play', el).onclick = function () {
          var pl = A.player(); if (!pl) return A.toast('Le son n’est pas disponible sur cet appareil.');
          if (h) { h.stop(); h = null; }
          if (listen) h = pl.playPattern({ bpm: r.bpm, steps: 16, tracks: [{ sound: 'kick', steps: 'x...x...x...x...' }, { sound: 'hat', steps: '..x...x...x...x.' }, { sound: 'clap', steps: '....x.......x...' }] }, { loops: 12 });
          else pl.metronome(r.bpm, 4);
          pad.focus();
        };
        $('#tt-reset', el).onclick = function () { taps[i].length = 0; read.textContent = '0 frappe'; ctx.ready(false); };
        el.insertAdjacentHTML('beforeend', '<button class="btn btn-p" id="tt-next" hidden>Manche suivante</button>');
        var next = $('#tt-next', el);
        next.onclick = function () { if (h) { h.stop(); h = null; } i++; show(); };
      }
      show();
      ctx.cleanup = function () { if (h) h.stop(); };
    },
    collect: function (ctx) { return { rounds: ctx.taps.map(function (t) { return { taps: t.slice() }; }) }; },
    feedback: function (res, el, P) {
      return '<ul class="fb">' + P.rounds.map(function (r, i) { var b = res.bpm && res.bpm[i]; var ok = res.detail && res.detail[i] && res.detail[i].good; return '<li>' + pill(ok, (r.label || 'Manche ' + (i + 1)) + ' : ' + (b ? Math.round(b) : '?') + ' pour ' + r.bpm + ' visés (± ' + r.tolerance + ')') + '</li>'; }).join('') + '</ul>' +
        (P.note ? '<p class="note">' + esc(P.note) + '</p>' : '');
    }
  };

  // ── waveform
  function wavePath(w, W, H) {
    W = W || 240; H = H || 70; var pts = [], per = 2, n = 160;
    for (var k = 0; k <= n; k++) {
      var x = k / n, ph = (x * per) % 1, y;
      if (w === 'sine') y = Math.sin(ph * 2 * Math.PI);
      else if (w === 'square') y = ph < 0.5 ? 1 : -1;
      else if (w === 'sawtooth') y = 1 - 2 * ph;
      else y = ph < 0.25 ? ph * 4 : ph < 0.75 ? 2 - ph * 4 : ph * 4 - 4;
      pts.push((x * (W - 10) + 5).toFixed(1) + ' ' + (H / 2 - y * (H / 2 - 8)).toFixed(1));
    }
    if (w === 'square' || w === 'sawtooth') {
      // fronts verticaux nets
      pts = []; for (var c = 0; c < per; c++) { var x0 = 5 + c * (W - 10) / per, x1 = 5 + (c + 1) * (W - 10) / per, xm = (x0 + x1) / 2;
        if (w === 'square') pts.push(x0 + ' 8', xm + ' 8', xm + ' ' + (H - 8), x1 + ' ' + (H - 8));
        else pts.push(x0 + ' 8', x1 + ' ' + (H - 8)); if (c < per - 1 || true) pts.push(x1 + ' ' + (w === 'square' ? 8 : 8)); }
    }
    return '<svg class="wave" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Forme d’onde à reconnaître"><path d="M5 ' + H / 2 + 'H' + (W - 5) + '" stroke="var(--ui-line)" stroke-width="1"/><path d="M' + pts.join('L') + '" fill="none" stroke="var(--ui-accent)" stroke-width="3" stroke-linejoin="round"/></svg>';
  }
  G.wavePath = wavePath;
  GAMES.waveform = {
    render: function (el, P, ctx) {
      var rs = P.rounds, i = 0, ans = []; ctx.answers = ans;
      function show() {
        var r = rs[i], ear = r.askBy !== 'picture';
        el.innerHTML = '<div class="prog" aria-hidden="true">' + rs.map(function (_, k) { return '<i class="' + (k < i ? (A.slug(ans[k]) === A.slug(rs[k].wave) ? 'ok' : 'ko') : k === i ? 'cur' : '') + '"></i>'; }).join('') + '</div>' +
          '<p class="kicker">Manche ' + (i + 1) + ' sur ' + rs.length + ' · ' + (ear ? 'à l’oreille' : 'à l’œil') + '</p>' +
          (ear ? '<button class="pad pad-s" id="wv-play">' + A.ICO.play + '<span>Écouter le son</span></button>' : wavePath(r.wave)) +
          '<p>Quelle forme d’onde ?</p>' + choiceBtns(P.choices, 'Formes d’onde', function (c) { return WAVE_L[c] || c; }) + '<div class="explain" id="wx" hidden></div>';
        if (ear) $('#wv-play', el).onclick = function () { var pl = A.player(); if (pl) pl.tone({ wave: r.wave, freq: r.freq || 220, gain: 0.22, seconds: 1.4 }); };
        $$('.choice', el).forEach(function (b) {
          b.onclick = function () {
            if (ans[i] !== undefined) return;
            ans[i] = b.getAttribute('data-v'); var good = A.slug(ans[i]) === A.slug(r.wave);
            $$('.choice', el).forEach(function (x) { x.disabled = true; if (x.getAttribute('data-v') === r.wave) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
            var ex = $('#wx', el); ex.hidden = false;
            ex.innerHTML = pill(good, good ? 'Oui, ' + A.lower(WAVE_L[r.wave]) : 'C’était : ' + A.lower(WAVE_L[r.wave])) + (ear ? wavePath(r.wave, 200, 50) : '') +
              '<p>' + ({ sine: 'Une seule fréquence, douce et ronde, sans harmoniques.', square: 'Creuse et nasale : seulement les harmoniques impaires.', sawtooth: 'Brillante et riche : toutes les harmoniques, idéale à filtrer.', triangle: 'Douce, un peu plus claire qu’une sinusoïde.' }[r.wave] || '') + '</p>' +
              (i < rs.length - 1 ? '<button class="btn btn-p" id="wn">Manche suivante</button>' : '');
            if (i < rs.length - 1) $('#wn', el).onclick = function () { i++; show(); };
            else { ctx.ready(true); ctx.submit(); }
          };
        });
      }
      show();
    },
    collect: function (ctx) { return { answers: ctx.answers.slice() }; },
    feedback: function () { return ''; }
  };

  // ── filter-sweep
  function hzToX(hz) { return Math.log(hz / 60) / Math.log(8000 / 60); }
  function xToHz(x) { return Math.round(60 * Math.pow(8000 / 60, x)); }
  GAMES['filter-sweep'] = {
    render: function (el, P, ctx) {
      var rs = P.rounds, i = 0, tries = rs.map(function () { return []; }), h = null; ctx.tries = tries;
      function curve(hz) {
        var x = hzToX(hz) * 300, d = 'M0 20L' + f(Math.max(0, x - 20)) + ' 20Q' + f(x) + ' 8 ' + f(x + 12) + ' 40T300 78';
        return '<svg class="fcurve" viewBox="0 0 300 80" aria-hidden="true"><path d="' + d + '" fill="none" stroke="var(--ui-accent)" stroke-width="3"/><path d="M' + f(x) + ' 0V80" stroke="var(--ui-line)" stroke-dasharray="3 3"/></svg>';
      }
      function show() {
        var r = rs[i], val = 0.5;
        el.innerHTML = (rs.length > 1 ? '<p class="kicker">Manche ' + (i + 1) + ' sur ' + rs.length + '</p>' : '') +
          '<p>Une onde en dent de scie passe dans un filtre passe-bas. Écoute la cible, puis tourne le bouton jusqu’à entendre le même son. ' + P.attempts + ' essai' + (P.attempts > 1 ? 's' : '') + ', à une demi-octave près.</p>' +
          '<div class="row"><button class="btn" id="fs-t">' + A.ICO.play + 'Écouter la cible</button><button class="btn" id="fs-m" aria-pressed="false">' + A.ICO.play + 'Écouter mon réglage</button></div>' +
          '<div class="fbox" id="fs-c">' + curve(xToHz(val)) + '</div>' +
          '<label class="lab" for="fs-r">Fréquence de coupure : <output id="fs-o">' + xToHz(val) + ' Hz</output></label><input type="range" id="fs-r" min="0" max="1" step="0.001" value="' + val + '" class="range">' +
          '<button class="btn btn-p" id="fs-ok">Valider ce réglage</button><div class="explain" id="fs-x" aria-live="polite"></div>';
        var rg = $('#fs-r', el), out = $('#fs-o', el);
        rg.oninput = function () { var hz = xToHz(+rg.value); out.textContent = hz + ' Hz'; $('#fs-c', el).innerHTML = curve(hz); if (h) h.setCutoff(hz); };
        $('#fs-t', el).onclick = function () { var pl = A.player(); if (!pl) return; if (h) { h.stop(); h = null; $('#fs-m', el).setAttribute('aria-pressed', 'false'); } pl.tone({ wave: r.sourceWave, freq: r.sourceHz, cutoffHz: r.targetHz, q: 1 + r.resonance * 8, gain: 0.25, seconds: 2.2 }); };
        $('#fs-m', el).onclick = function () {
          var pl = A.player(); if (!pl) return;
          if (h) { h.stop(); h = null; this.setAttribute('aria-pressed', 'false'); return; }
          h = pl.tone({ wave: r.sourceWave, freq: r.sourceHz, cutoffHz: xToHz(+rg.value), q: 1 + r.resonance * 8, gain: 0.25 }); this.setAttribute('aria-pressed', 'true');
        };
        $('#fs-ok', el).onclick = function () {
          var hz = xToHz(+rg.value), oct = Math.log2(hz / r.targetHz), ok = Math.abs(oct) <= P.toleranceOct;
          tries[i].push(hz);
          var left = P.attempts - tries[i].length, x = $('#fs-x', el);
          x.innerHTML = pill(ok, ok ? 'Tu y es : ' + hz + ' Hz' : (oct > 0 ? 'Trop brillant' : 'Trop sombre') + ', ' + (oct > 0 ? 'ferme' : 'ouvre') + ' un peu le filtre') + (!ok && left > 0 ? '<p>Encore ' + left + ' essai' + (left > 1 ? 's' : '') + '.</p>' : '');
          if (ok || left <= 0) {
            $('#fs-ok', el).disabled = true;
            if (!ok) x.innerHTML += '<p>La cible était vers ' + r.targetHz + ' Hz.</p>';
            if (i < rs.length - 1) { x.insertAdjacentHTML('beforeend', '<button class="btn btn-p" id="fs-n">Manche suivante</button>'); $('#fs-n', el).onclick = function () { if (h) { h.stop(); h = null; } i++; show(); }; }
            else { ctx.ready(true); ctx.submit(); }
          }
        };
      }
      show();
      ctx.cleanup = function () { if (h) h.stop(); };
    },
    collect: function (ctx) { return { answers: ctx.tries.map(function (t) { return t.slice(); }) }; },
    feedback: function () { return '<p class="note">Fermer le filtre retire les aigus, l’ouvrir les rend. La résonance accentue la fréquence de coupure.</p>'; }
  };

  // ── genre-match
  GAMES['genre-match'] = {
    render: function (el, P, ctx) {
      var rs = P.rounds, i = 0, ans = [], choices = shuffle(P.choices.filter(function (c, k, a) { return a.indexOf(c) === k; }), 7); ctx.answers = ans;
      function show() {
        var r = rs[i], gid = A.slug(r.genre).replace(/^jungle-et-/, ''), can = M.audio.GENRES[gid];
        el.innerHTML = '<div class="prog" aria-hidden="true">' + rs.map(function (_, k) { return '<i class="' + (k < i ? (A.slug(ans[k]) === A.slug(rs[k].genre) ? 'ok' : 'ko') : k === i ? 'cur' : '') + '"></i>'; }).join('') + '</div>' +
          '<p class="kicker">Extrait ' + (i + 1) + ' sur ' + rs.length + '</p><blockquote class="desc">' + esc(r.description || 'Écoute l’évocation.') + '</blockquote>' +
          (can ? '<button class="btn btn-s" id="gm-p">' + A.ICO.play + 'Écouter une évocation</button>' : '') +
          '<p>De quel genre s’agit-il ?</p>' + choiceBtns(choices, 'Genres') + '<div class="explain" id="gx" hidden></div>';
        if (can) $('#gm-p', el).onclick = function () { var pl = A.player(); if (pl) { pl.stopAll(); pl.playGenre(gid, { loops: 2, seconds: 5 }); } };
        $$('.choice', el).forEach(function (b) {
          b.onclick = function () {
            if (ans[i] !== undefined) return;
            ans[i] = b.getAttribute('data-v'); var good = A.slug(ans[i]) === A.slug(r.genre);
            $$('.choice', el).forEach(function (x) { x.disabled = true; if (A.slug(x.getAttribute('data-v')) === A.slug(r.genre)) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
            var ex = $('#gx', el); ex.hidden = false;
            ex.innerHTML = pill(good, good ? 'Oui : ' + r.genre : 'C’était : ' + r.genre) + (i < rs.length - 1 ? '<button class="btn btn-p" id="gn">Extrait suivant</button>' : '');
            if (i < rs.length - 1) $('#gn', el).onclick = function () { A.stopAudio(); i++; show(); };
            else { ctx.ready(true); ctx.submit(); }
          };
        });
      }
      show();
    },
    collect: function (ctx) { return { answers: ctx.answers.slice() }; },
    feedback: function () { return ''; }
  };

  // ── séquenceur partagé (mini-jeu step-sequencer et clé Faire « motif »)
  G.sequencer = function (el, o) {
    // o : { sounds, steps, bpm, target?, onChange(pattern) }
    var steps = o.steps || 16, sounds = o.sounds.slice(), cur = 0, h = null, bpm = o.bpm || 124;
    var grid = {}; sounds.forEach(function (s) { grid[s] = []; for (var k = 0; k < steps; k++) grid[s].push(0); });
    function pattern() { return { bpm: bpm, steps: steps, tracks: sounds.map(function (s) { return { sound: s, steps: grid[s].slice() }; }) }; }
    function draw() {
      el.innerHTML = '<div class="seq">' +
        '<div class="seq-over" aria-hidden="true">' + sounds.map(function (s) { return '<div class="seq-line"><span>' + esc(SOUND_L[s] || s) + '</span><div>' + grid[s].map(function (v, k) { return '<i class="' + (v ? 'on' : '') + (k % 4 === 0 ? ' beat' : '') + '" data-c="' + k + '"></i>'; }).join('') + '</div></div>'; }).join('') + '</div>' +
        '<div class="seg" role="group" aria-label="Piste à programmer">' + sounds.map(function (s, k) { return '<button data-t="' + k + '" aria-pressed="' + (k === cur) + '">' + esc(SOUND_L[s] || s) + '</button>'; }).join('') + '</div>' +
        '<div class="pads" role="group" aria-label="Pas de la piste ' + esc(SOUND_L[sounds[cur]] || sounds[cur]) + '">' + grid[sounds[cur]].map(function (v, k) {
          return '<button class="step' + (k % 4 === 0 ? ' beat' : '') + '" data-k="' + k + '" aria-pressed="' + !!v + '" aria-label="Pas ' + (k + 1) + (k % 4 === 0 ? ', temps ' + (k / 4 + 1) : '') + '"><span>' + (k + 1) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="row"><button class="btn" id="sq-play" aria-pressed="' + !!h + '">' + (h ? A.ICO.stop + 'Arrêter' : A.ICO.play + 'Écouter mon motif') + '</button>' + (o.target ? '<button class="btn" id="sq-tgt">' + A.ICO.play + 'Écouter le modèle</button>' : '') +
        '<label class="bpm">Tempo <input type="number" id="sq-bpm" min="60" max="200" value="' + bpm + '" inputmode="numeric"></label></div></div>';
      $$('.seg button', el).forEach(function (b) { b.onclick = function () { cur = +b.getAttribute('data-t'); draw(); $('.seg button[aria-pressed=true]', el).focus(); }; });
      $$('.step', el).forEach(function (b) {
        b.onclick = function () {
          var k = +b.getAttribute('data-k'), s = sounds[cur]; grid[s][k] = grid[s][k] ? 0 : 1;
          b.setAttribute('aria-pressed', !!grid[s][k]);
          var mini = $$('.seq-line', el)[cur]; if (mini) $$('i', mini)[k].classList.toggle('on', !!grid[s][k]);
          if (grid[s][k]) { var pl = A.player(); if (pl) pl.hit(s); }
          if (h) { h.stop(); start(); }
          if (o.onChange) o.onChange(pattern());
        };
      });
      $('#sq-play', el).onclick = function () { if (h) { h.stop(); h = null; draw(); } else { start(); draw(); } };
      if (o.target) $('#sq-tgt', el).onclick = function () { var pl = A.player(); if (!pl) return; if (h) { h.stop(); h = null; draw(); } pl.playPattern(o.target, { loops: 2 }); };
      $('#sq-bpm', el).onchange = function () { bpm = Math.max(60, Math.min(200, +this.value || 124)); if (o.onChange) o.onChange(pattern()); if (h) { h.stop(); start(); } };
    }
    function start() {
      var pl = A.player(); if (!pl) return;
      h = pl.playPattern(pattern(), { onStep: function (s) { setTimeout(function () { $$('.seq-over .seq-line div', el).forEach(function (row) { var c = row.children; for (var k = 0; k < c.length; k++) c[k].classList.toggle('play', k === s); }); $$('.step', el).forEach(function (b, k) { b.classList.toggle('play', k === s); }); }, 90); } });
    }
    draw();
    return { pattern: pattern, stop: function () { if (h) h.stop(); h = null; }, mark: function (target) {
      sounds.forEach(function (s, ti) { var t = (target.tracks.filter(function (x) { return x.sound === s; })[0] || { steps: [] }).steps; var row = $$('.seq-line', el)[ti]; if (!row) return; $$('i', row).forEach(function (c, k) { var want = M.keys.validatePattern({ steps: steps, tracks: [{ sound: s, steps: t }] }).pattern.tracks[0].steps[k]; if (want !== grid[s][k]) c.classList.add('err'); }); });
    } };
  };
  GAMES['step-sequencer'] = {
    render: function (el, P, ctx) {
      var t = P.target ? M.keys.validatePattern(P.target).pattern : null, sounds = t ? t.tracks.map(function (x) { return x.sound; }) : (P.tracks || ['kick', 'snare', 'hat']);
      el.innerHTML = '<div id="sq"></div>';
      ctx.seq = G.sequencer($('#sq', el), { sounds: sounds, steps: P.steps || (t && t.steps) || 16, bpm: P.bpm || (t && t.bpm) || 124, target: t, onChange: function () { ctx.ready(true); } });
      ctx.cleanup = function () { ctx.seq.stop(); };
      ctx.target = t;
    },
    collect: function (ctx) { return { pattern: ctx.seq.pattern() }; },
    feedback: function (res, el, P, ctx) { if (ctx.target && !res.ok) ctx.seq.mark(ctx.target); return res.errors != null ? '<p>' + (res.errors ? A.plural(res.errors, 'pas faux', 'pas faux') + ' (en rouge dans l’aperçu).' : 'Motif identique au modèle.') + '</p>' : ''; }
  };

  // ── pace-estimate
  GAMES['pace-estimate'] = {
    render: function (el, P, ctx) {
      var rs = P.rounds, vals = rs.map(function (r) { return Math.round((r.km * (r.flatPaceMin || 6)) / 5) * 5; }); ctx.vals = vals;
      el.innerHTML = rs.map(function (r, i) {
        return '<div class="course"><div class="course-f"><span><b>' + r.km + ' km</b>distance</span><span><b>' + A.num(r.dplus) + ' m</b>dénivelé positif</span><span><b>' + A.fmtMin(r.flatPaceMin).replace(' min', '') + ' min/km</b>allure à plat</span>' + (P.level ? '<span><b>' + esc(P.level) + '</b>niveau</span>' : '') + '</div>' +
          '<p>En combien de temps la boucles-tu ?</p>' + stepper('pe' + i, 'Temps estimé', A.fmtMin(vals[i])) + '</div>';
      }).join('') + '<details class="tip"><summary>Un indice</summary><p>En trail, on raisonne en kilomètres-effort : 100 m de montée coûtent à peu près un kilomètre à plat. Multiplie ensuite par ton allure à plat, et ajoute une marge si le terrain est technique.</p></details>';
      rs.forEach(function (r, i) {
        var box = $('#pe' + i, el).parentNode, step = r.km > 60 ? 15 : 5;
        $$('button', box).forEach(function (b) { b.onclick = function () { vals[i] = Math.max(10, vals[i] + step * +b.getAttribute('data-d')); $('#pe' + i, el).textContent = A.fmtMin(vals[i]); ctx.ready(true); }; });
      });
      ctx.ready(true);
    },
    collect: function (ctx) { return { answers: ctx.vals.slice() }; },
    feedback: function (res, el, P) { return (res.expected ? '<p>Estimation de référence : ' + res.expected.map(A.fmtMin).join(', ') + '.</p>' : '') + (P.explain ? '<p class="note">' + esc(P.explain) + '</p>' : ''); }
  };

  // ── pack-bag
  GAMES['pack-bag'] = {
    render: function (el, P, ctx) {
      var picked = {}; ctx.picked = picked;
      var items = shuffle(P.items, 3);
      function wsum() { return P.items.reduce(function (a, i) { return a + (picked[i.id] ? i.weight : 0); }, 0); }
      el.innerHTML = '<blockquote class="desc">' + esc(P.scenario || 'Prépare ton sac.') + '</blockquote>' +
        '<div class="wgauge"><div class="wgauge-b"><i id="pb-w"></i></div><span id="pb-t">0 g sur ' + A.num(P.maxWeight || 0) + ' g au plus</span></div>' +
        '<div class="bag">' + items.map(function (i) { return '<button class="bag-i" data-id="' + esc(i.id) + '" aria-pressed="false"><span class="box" aria-hidden="true">' + A.ICO.check + '</span><span>' + esc(i.name) + '</span><small>' + A.num(i.weight) + ' g</small></button>'; }).join('') + '</div>';
      $$('.bag-i', el).forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-id'); picked[id] = !picked[id]; b.setAttribute('aria-pressed', !!picked[id]);
          var w = wsum(), mx = P.maxWeight || 1; $('#pb-w', el).style.width = Math.min(100, w / mx * 100) + '%'; $('#pb-w', el).classList.toggle('over', w > mx);
          $('#pb-t', el).textContent = A.num(w) + ' g sur ' + A.num(P.maxWeight || 0) + ' g au plus'; ctx.ready(true);
        };
      });
    },
    collect: function (ctx) { return { picked: Object.keys(ctx.picked).filter(function (k) { return ctx.picked[k]; }) }; },
    feedback: function (res, el, P) {
      $$('.bag-i', el).forEach(function (b) { var it = P.items.filter(function (i) { return i.id === b.getAttribute('data-id'); })[0], on = b.getAttribute('aria-pressed') === 'true'; if (it.need === 'required' && !on) b.classList.add('miss'); if (it.need === 'wrong' && on) b.classList.add('wrong'); });
      return res.reasons && res.reasons.length ? '<ul class="fb">' + res.reasons.map(function (r) { return '<li>' + pill(false, esc(r)) + '</li>'; }).join('') + '</ul><p class="note">Les oublis sont soulignés, les objets inutiles barrés.</p>' : '<p>Sac complet, sans superflu.</p>';
    }
  };

  // ── fuel-plan
  GAMES['fuel-plan'] = {
    render: function (el, P, ctx) {
      var H = Number(P.hours) || 3, slotM = P.slotMinutes || (H > 6 ? 30 : 20), n = Math.round(H * 60 / slotM), slots = [], sel = null;
      for (var k = 1; k <= n; k++) slots.push({ minute: k * slotM, items: [] });
      var anyWater = P.foods.some(function (x) { return x.water > 0; });
      ctx.fp = { slots: slots, water: anyWater ? null : (P.waterMlPerHour ? Math.round((P.waterMlPerHour[0] + P.waterMlPerHour[1]) / 2 / 50) * 50 : 500), planB: null };
      var foods = P.foods, byId = {}; foods.forEach(function (x) { byId[x.id] = x; });
      function totals() {
        var t = { carbs: 0, water: 0, sodium: 0 }; slots.forEach(function (s) { s.items.forEach(function (id) { var x = byId[id]; t.carbs += x.carbs; t.water += x.water; t.sodium += x.sodium; }); });
        return { carbs: t.carbs / H, water: anyWater ? t.water / H : ctx.fp.water, sodium: t.sodium / H };
      }
      function rangeLine(lab, v, r, unit) { if (!Array.isArray(r)) return ''; var ok = v >= r[0] && v <= r[1]; return '<li class="' + (ok ? 'ok' : '') + '">' + (ok ? A.ICO.check : A.ICO.cross) + '<span>' + lab + ' : <b>' + Math.round(v) + '</b> ' + unit + ' (visé ' + r[0] + ' à ' + r[1] + ')</span></li>'; }
      function draw() {
        var t = totals();
        el.innerHTML = '<p>' + H + ' heures d’effort' + (P.distanceKm ? ' sur ' + P.distanceKm + ' km' : '') + '. Choisis un aliment, puis touche les créneaux où tu le prends. Toucher un aliment posé le retire.</p>' +
          '<div class="palette" role="group" aria-label="Aliments">' + foods.map(function (x) { return '<button class="choice" data-f="' + esc(x.id) + '" aria-pressed="' + (sel === x.id) + '">' + esc(x.name) + '<small>' + x.carbs + ' g' + (x.sodium ? ' · ' + x.sodium + ' mg sel' : '') + (x.solid ? ' · solide' : '') + '</small></button>'; }).join('') + '</div>' +
          '<ul class="totals" aria-live="polite">' + rangeLine('Glucides', t.carbs, P.carbsPerHour, 'g par heure') + rangeLine('Sodium', t.sodium, P.sodiumMgPerHour, 'mg par heure') + rangeLine('Eau', t.water, P.waterMlPerHour, 'mL par heure') + '</ul>' +
          (anyWater ? '' : '<label class="lab" for="fp-w">Boisson par heure : <output id="fp-wo">' + ctx.fp.water + ' mL</output></label><input class="range" type="range" id="fp-w" min="0" max="1200" step="50" value="' + ctx.fp.water + '">') +
          '<div class="slots">' + slots.map(function (s, i) { return '<div class="slot-r"><button class="slot-b" data-s="' + i + '" aria-label="Créneau ' + A.fmtMin(s.minute) + (sel ? ', ajouter ' + esc(byId[sel].name) : '') + '">' + A.fmtMin(s.minute) + '</button><div class="slot-i">' + s.items.map(function (id, j) { return '<button class="tag tag-b" data-s="' + i + '" data-j="' + j + '" aria-label="Retirer ' + esc(byId[id].name) + '">' + esc(byId[id].name) + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>' +
          (P.rules && P.rules.length ? '<h4>Règles</h4><ul class="rules-l">' + P.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' : '') +
          '<label class="lab" for="fp-b">Plan B en cas de nausée</label><select id="fp-b" class="sel"><option value="">Aucun</option>' + foods.map(function (x) { return '<option value="' + esc(x.id) + '"' + (ctx.fp.planB === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>';
        $$('.palette .choice', el).forEach(function (b) { b.onclick = function () { sel = sel === b.getAttribute('data-f') ? null : b.getAttribute('data-f'); draw(); var nb = $('.palette .choice[data-f="' + sel + '"]', el); if (nb) nb.focus(); }; });
        $$('.slot-b', el).forEach(function (b) { b.onclick = function () { if (!sel) { A.toast('Choisis d’abord un aliment dans la liste.'); return; } var s = slots[+b.getAttribute('data-s')]; if (s.items.length < 3) s.items.push(sel); ctx.ready(true); var y = window.scrollY; draw(); var nb = $('.slot-b[data-s="' + b.getAttribute('data-s') + '"]', el); if (nb) nb.focus({ preventScroll: true }); }; });
        $$('.tag-b', el).forEach(function (b) { b.onclick = function () { slots[+b.getAttribute('data-s')].items.splice(+b.getAttribute('data-j'), 1); draw(); }; });
        var w = $('#fp-w', el); if (w) w.oninput = function () { ctx.fp.water = +w.value; $('#fp-wo', el).textContent = w.value + ' mL'; var t2 = totals(); $('.totals', el).innerHTML = rangeLine('Glucides', t2.carbs, P.carbsPerHour, 'g par heure') + rangeLine('Sodium', t2.sodium, P.sodiumMgPerHour, 'mg par heure') + rangeLine('Eau', t2.water, P.waterMlPerHour, 'mL par heure'); };
        $('#fp-b', el).onchange = function () { ctx.fp.planB = this.value || null; };
      }
      draw();
    },
    collect: function (ctx) { var r = { slots: ctx.fp.slots.filter(function (s) { return s.items.length; }).map(function (s) { return { minute: s.minute, items: s.items.slice() }; }), planB: ctx.fp.planB }; if (ctx.fp.water != null) r.waterMlPerHour = ctx.fp.water; return r; },
    feedback: function (res) { return res.results ? '<ul class="fb">' + res.results.map(function (x) { return '<li>' + pill(x.ok, esc(x.rule)) + '</li>'; }).join('') + '</ul>' : ''; }
  };

  // ── contour-read : comparer des pentes, reconnaître des formes de relief (courbes tracées par marching squares)
  function contours(grid, step, cs) {
    var nY = grid.length, nX = grid[0].length, max = 0, d = '';
    grid.forEach(function (r) { r.forEach(function (z) { max = Math.max(max, z); }); });
    for (var lv = step; lv < max; lv += step) {
      for (var j = 0; j < nY - 1; j++) for (var i = 0; i < nX - 1; i++) {
        var a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i + 1], e = grid[j + 1][i];
        var pts = [];
        function edge(z1, z2, x1, y1, x2, y2) { if ((z1 < lv) !== (z2 < lv)) { var t = (lv - z1) / (z2 - z1); pts.push([(x1 + (x2 - x1) * t) * cs, (y1 + (y2 - y1) * t) * cs]); } }
        edge(a, b, i, j, i + 1, j); edge(b, c, i + 1, j, i + 1, j + 1); edge(e, c, i, j + 1, i + 1, j + 1); edge(a, e, i, j, i, j + 1);
        for (var k = 0; k + 1 < pts.length; k += 2) d += 'M' + f(pts[k][0]) + ' ' + f(pts[k][1]) + 'L' + f(pts[k + 1][0]) + ' ' + f(pts[k + 1][1]);
      }
    }
    return d;
  }
  GAMES['contour-read'] = {
    render: function (el, P, ctx) {
      var rs = P.rounds, i = 0, ans = []; ctx.answers = ans;
      function visual(r) {
        if (r.formula) {
          var g = M.keys.contourGrid(r.formula, P.gridSize || 13, r.peakM || 80), cs = 200 / ((P.gridSize || 13) - 1);
          return '<svg class="contour" viewBox="-6 -6 212 212" role="img" aria-label="Carte en courbes de niveau à interpréter"><rect x="-6" y="-6" width="212" height="212" rx="10" fill="#f6f1e4"/><path d="' + contours(g, (P.equidistanceM || 10), cs) + '" fill="none" stroke="#b5784a" stroke-width="1.6" stroke-linecap="round"/></svg>';
        }
        if (r.routes) {
          var mx = Math.max.apply(null, r.routes.map(function (x) { return x.horizontalM; }));
          return '<div class="routes">' + r.routes.map(function (x) {
            var w = x.horizontalM / mx * 100, ticks = ''; for (var k = 1; k <= x.contoursCrossed; k++) ticks += '<i style="left:' + (k / (x.contoursCrossed + 1) * 100) + '%"></i>';
            return '<div class="route"><b>' + esc(x.id) + '</b><div class="route-b" style="width:' + w + '%">' + ticks + '</div><small>' + x.contoursCrossed + ' courbes sur ' + A.num(x.horizontalM) + ' m</small></div>';
          }).join('') + '<p class="note">Équidistance des courbes : ' + (P.equidistanceM || 10) + ' m.</p></div>';
        }
        return '';
      }
      function show() {
        var r = rs[i];
        el.innerHTML = '<div class="prog" aria-hidden="true">' + rs.map(function (_, k) { return '<i class="' + (k < i ? (ctx.good && ctx.good[k] ? 'ok' : 'ko') : k === i ? 'cur' : '') + '"></i>'; }).join('') + '</div>' +
          '<p class="kicker">Carte ' + (i + 1) + ' sur ' + rs.length + '</p><h3 class="q">' + esc(r.q || r.prompt || 'Quelle forme de relief ?') + '</h3>' + visual(r) +
          (r.value != null ? '<div class="row"><label class="lab" for="cr-n">Ta réponse en mètres</label><input id="cr-n" type="number" inputmode="numeric" class="inp"><button class="btn btn-p" id="cr-ok">Répondre</button></div>' :
            choiceBtns(r.choices || [], 'Réponses', function (c) { var pr = (P.profiles || []).filter(function (x) { return x.id === c; })[0]; return pr ? pr.label : c; })) +
          '<div class="explain" id="crx" hidden></div>';
        function answer(v) {
          ans[i] = v; ctx.good = ctx.good || [];
          var good = r.value != null ? Math.abs(+v - r.value) <= (r.tolerance || 0) : (typeof r.answer === 'number' && /^\d+$/.test(String(v)) ? +v === r.answer : A.slug(v) === A.slug(r.answer));
          ctx.good[i] = good;
          $$('.choice', el).forEach(function (x) { x.disabled = true; if (A.slug(x.getAttribute('data-v')) === A.slug(r.answer)) x.classList.add('right'); else if (x.getAttribute('data-v') === String(v)) x.classList.add('wrong'); });
          var pr = (P.profiles || []).filter(function (x) { return x.id === r.answer; })[0];
          var ex = $('#crx', el); ex.hidden = false;
          ex.innerHTML = pill(good, good ? 'Bien lu' : 'Réponse : ' + (pr ? pr.label : r.value != null ? r.value + ' m' : r.answer)) + '<p>' + esc(r.explain || (pr && pr.hint) || '') + '</p>' + (i < rs.length - 1 ? '<button class="btn btn-p" id="crn">Carte suivante</button>' : '');
          if (i < rs.length - 1) $('#crn', el).onclick = function () { i++; show(); };
          else { ctx.ready(true); ctx.submit(); }
        }
        $$('.choice', el).forEach(function (b) { b.onclick = function () { if (ans[i] === undefined) answer(b.getAttribute('data-v')); }; });
        var ok = $('#cr-ok', el); if (ok) ok.onclick = function () { var v = $('#cr-n', el).value; if (v !== '' && ans[i] === undefined) answer(v); };
      }
      show();
    },
    collect: function (ctx) { return { answers: ctx.answers.slice() }; },
    feedback: function () { return ''; }
  };

  // ── plan partagé (mini-jeu plan-builder et clé Faire « plan »)
  var BASE_KM = { facile: 8, 'sortie longue': 15, 'côtes': 8, 'qualité': 8, 'week-end enchaîné': 25, renforcement: 0 };
  G.planEditor = function (el, o) {
    // o : { weeks, types, P (contraintes pour évaluer en direct), mustInclude, onChange }
    var W = o.weeks || 8, types = o.types || ['facile', 'sortie longue', 'côtes', 'qualité', 'renforcement'];
    var tpl = o.template || [null, types.indexOf('qualité') >= 0 ? 'qualité' : types[0], 'facile', types.indexOf('renforcement') >= 0 ? 'renforcement' : 'facile', 'facile', null, types.indexOf('sortie longue') >= 0 ? 'sortie longue' : 'facile'];
    tpl = tpl.map(function (t) { return t && types.indexOf(t) < 0 && t !== null ? types[0] : t; });
    var pct = []; for (var w = 0; w < W; w++) pct.push(100);
    var inc = {}, text = '';
    var DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    function plan() {
      return { weeks: pct.map(function (p) { return { days: tpl.map(function (t) {
        if (!t) return null; var km = BASE_KM[t] != null ? BASE_KM[t] : 8;
        if (!km) return { type: t, minutes: Math.round(30 * p / 100) };
        var k = +(km * p / 100).toFixed(1); return { type: t, km: k, minutes: Math.round(k * 6) };
      }) }; }), include: Object.keys(inc).filter(function (k) { return inc[k]; }), text: text };
    }
    function vol(p) { return tpl.reduce(function (a, t) { return a + (!t ? 0 : BASE_KM[t] ? BASE_KM[t] * p / 100 : 5 * p / 100); }, 0); }
    function draw() {
      var pl = plan(), ev = o.P ? M.keys.evaluatePlan(pl, o.P) : null, mx = Math.max.apply(null, pct);
      el.innerHTML = '<h4>Ta semaine type</h4><div class="week" role="group" aria-label="Semaine type">' + tpl.map(function (t, i) {
        return '<button class="day" data-d="' + i + '" aria-label="' + DAYS[i] + ' : ' + (t || 'repos') + '. Toucher pour changer."><small>' + DAYS[i] + '</small><span>' + esc(t || 'repos') + '</span></button>';
      }).join('') + '</div>' +
        '<h4>Volume semaine par semaine</h4><div class="vchart" aria-hidden="true">' + pct.map(function (p) { return '<i style="height:' + (p / 140 * 100) + '%"></i>'; }).join('') + '</div>' +
        '<div class="weeks">' + pct.map(function (p, i) { return '<div class="wk"><span>S' + (i + 1) + ' · ' + Math.round(vol(p)) + ' km</span>' + stepper('wk' + i, 'Semaine ' + (i + 1), p, ' %') + '</div>'; }).join('') + '</div>' +
        ((o.mustInclude || []).length ? '<h4>À inclure dans ton plan</h4><div class="checks">' + o.mustInclude.map(function (m) { var s = A.slug(m); return '<button class="check" data-m="' + esc(s) + '" aria-pressed="' + !!inc[s] + '"><span class="box" aria-hidden="true">' + A.ICO.check + '</span>' + esc(m) + '</button>'; }).join('') + '</div>' : '') +
        (ev ? '<h4>Contraintes</h4><ul class="totals">' + ev.results.map(function (r) { return '<li class="' + (r.ok ? 'ok' : '') + '">' + (r.ok ? A.ICO.check : A.ICO.cross) + '<span>' + esc(r.rule) + '</span></li>'; }).join('') + '</ul>' : '');
      $$('.day', el).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-d'), seq = [null].concat(types), k = seq.indexOf(tpl[i]); tpl[i] = seq[(k + 1) % seq.length]; redraw('.day[data-d="' + i + '"]'); }; });
      pct.forEach(function (p, i) { $$('button', $('#wk' + i, el).parentNode).forEach(function (b) { b.onclick = function () { pct[i] = Math.max(30, Math.min(150, pct[i] + 5 * +b.getAttribute('data-d'))); redraw('#wk' + i + ' ~ button[data-d="' + b.getAttribute('data-d') + '"]', b.getAttribute('data-d'), i); }; }); });
      $$('.check', el).forEach(function (b) { b.onclick = function () { var m = b.getAttribute('data-m'); inc[m] = !inc[m]; redraw('.check[data-m="' + m + '"]'); }; });
    }
    function redraw(sel, dd, wi) {
      var y = el.closest('.dlg-b') ? el.closest('.dlg-b').scrollTop : 0;
      draw(); if (o.onChange) o.onChange(plan());
      if (el.closest('.dlg-b')) el.closest('.dlg-b').scrollTop = y;
      var nb = wi != null ? $$('button[data-d="' + dd + '"]', $('#wk' + wi, el).parentNode)[0] : $(sel, el); if (nb) nb.focus({ preventScroll: true });
    }
    draw();
    return { plan: plan };
  };
  GAMES['plan-builder'] = {
    render: function (el, P, ctx) {
      el.innerHTML = (P.goal ? '<blockquote class="desc">' + esc(P.goal) + '</blockquote>' : '') + '<p>Compose une semaine type, puis règle le volume de chaque semaine : progresser sans se blesser, souffler, affûter.</p><div id="pl"></div>';
      ctx.pl = G.planEditor($('#pl', el), { weeks: P.weeks, types: (P.sessionTypes || []).filter(function (t) { return A.slug(t) !== 'repos'; }), P: P, onChange: function () { ctx.ready(true); } });
      ctx.ready(true);
    },
    collect: function (ctx) { return { plan: ctx.pl.plan() }; },
    feedback: function (res) { return res.reasons && res.reasons.length ? '<ul class="fb">' + res.reasons.map(function (r) { return '<li>' + pill(false, esc(r)) + '</li>'; }).join('') + '</ul>' : ''; }
  };

  // ── light-match
  function plantIco(seed) {
    var r = M.util.rng(M.util.hash(seed)), c = ['#6cc46a', '#4f9a52', '#93d26b', '#3f8a4a'][Math.floor(r() * 4)], k = Math.floor(r() * 3);
    var leaves = k === 0 ? '<ellipse cx="14" cy="16" rx="9" ry="6" fill="' + c + '" transform="rotate(-30 14 16)"/><ellipse cx="26" cy="14" rx="9" ry="6" fill="' + c + '" transform="rotate(30 26 14)"/><ellipse cx="20" cy="9" rx="5" ry="8" fill="' + c + '"/>'
      : k === 1 ? '<path d="M20 26V6" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/><path d="M20 16h6V10" stroke="' + c + '" stroke-width="4" fill="none" stroke-linecap="round"/>'
        : '<path d="M20 26C12 20 8 12 10 4C16 8 19 16 20 26C21 16 24 8 30 4C32 12 28 20 20 26Z" fill="' + c + '"/>';
    return '<svg class="plant-ico" viewBox="0 0 40 44" aria-hidden="true">' + leaves + '<path d="M10 26H30L27 40H13Z" fill="#d9824f"/><rect x="9" y="24" width="22" height="4" rx="1.5" fill="#e8956a"/></svg>';
  }
  GAMES['light-match'] = {
    render: function (el, P, ctx) {
      var ans = P.pairs.map(function () { return null; }); ctx.answers = ans;
      el.innerHTML = '<p>Pour chaque plante, choisis l’exposition où elle se plaît.</p><div class="lm">' + P.pairs.map(function (x, i) {
        return '<div class="lm-r" data-i="' + i + '">' + plantIco(x.plant) + '<div><b>' + esc(x.plant) + '</b>' + choiceBtns(P.exposures, 'Exposition pour ' + x.plant) + '<div class="lm-x" hidden></div></div></div>';
      }).join('') + '</div>';
      $$('.lm-r', el).forEach(function (row) {
        var i = +row.getAttribute('data-i');
        $$('.choice', row).forEach(function (b) { b.onclick = function () { ans[i] = b.getAttribute('data-v'); pressOne(row, b); A.Snd.tick(); ctx.ready(ans.every(function (a) { return a; })); }; });
      });
    },
    collect: function (ctx) { return { answers: ctx.answers.slice() }; },
    feedback: function (res, el, P) {
      $$('.lm-r', el).forEach(function (row, i) {
        var x = P.pairs[i], good = res.detail && res.detail[i] && res.detail[i].good, box = $('.lm-x', row);
        box.hidden = false; box.innerHTML = pill(good, good ? 'Bien placé' : 'Plutôt : ' + A.lower(x.exposure)) + (x.why ? '<small>' + esc(x.why) + '</small>' : '');
        $$('.choice', row).forEach(function (b) { b.disabled = true; if (A.slug(b.getAttribute('data-v')) === A.slug(x.exposure)) b.classList.add('right'); else if (b.getAttribute('aria-pressed') === 'true') b.classList.add('wrong'); });
      });
      return '';
    }
  };

  // ── plant-diagnose
  GAMES['plant-diagnose'] = {
    render: function (el, P, ctx) {
      var cs = P.cases, i = 0, ans = []; ctx.answers = ans;
      function show() {
        var c = cs[i];
        el.innerHTML = '<div class="prog" aria-hidden="true">' + cs.map(function (_, k) { return '<i class="' + (k < i ? (ctx.good && ctx.good[k] ? 'ok' : 'ko') : k === i ? 'cur' : '') + '"></i>'; }).join('') + '</div>' +
          '<p class="kicker">Cas ' + (i + 1) + ' sur ' + cs.length + (c.plant ? ' · ' + esc(c.plant) : '') + '</p><div class="diag">' + plantIco(c.symptoms) + '<blockquote class="desc">' + esc(c.symptoms) + '</blockquote></div>' +
          '<p>Quelle cause ?</p><div class="choices col">' + c.choices.map(function (x, k) { return '<button class="choice" data-k="' + k + '">' + esc(x) + '</button>'; }).join('') + '</div><div class="explain" id="pdx" hidden></div>';
        $$('.choice', el).forEach(function (b) {
          b.onclick = function () {
            if (ans[i] !== undefined) return;
            var k = +b.getAttribute('data-k'), right = typeof c.answer === 'number' ? c.answer : c.choices.map(A.slug).indexOf(A.slug(c.answer));
            ans[i] = k; ctx.good = ctx.good || []; ctx.good[i] = k === right;
            $$('.choice', el).forEach(function (x) { x.disabled = true; var kk = +x.getAttribute('data-k'); if (kk === right) x.classList.add('right'); else if (kk === k) x.classList.add('wrong'); });
            var ex = $('#pdx', el); ex.hidden = false;
            ex.innerHTML = pill(k === right, k === right ? 'Bon diagnostic' : 'Plutôt : ' + A.lower(c.choices[right])) + (c.explain ? '<p>' + esc(c.explain) + '</p>' : '') + (i < cs.length - 1 ? '<button class="btn btn-p" id="pdn">Cas suivant</button>' : '');
            if (i < cs.length - 1) $('#pdn', el).onclick = function () { i++; show(); };
            else { ctx.ready(true); ctx.submit(); }
          };
        });
      }
      show();
    },
    collect: function (ctx) { return { answers: ctx.answers.slice() }; },
    feedback: function () { return ''; }
  };
  G.GAMES = GAMES;

  /* ═════ déroulé commun ═════ */
  G.open = function (id) {
    var n = A.world.nodes[id], ch = n && n.deepen && n.deepen.challenge;
    if (!ch) return;
    var quiz = ch.type === 'quiz', game = quiz ? QUIZ : GAMES[ch.game];
    if (!game) { A.toast('Ce défi n’est pas encore jouable.'); return; }
    var P = quiz ? ch : M.keys.gameParams(ch, id, A.state.seed), known = A.view().zones[id] === 'known';
    var title = quiz ? 'Quiz' : A.sheets.GAME_L[ch.game];
    var intro = ch.intro || (P && P.instruction) || '';
    var ctx = { id: id, n: n, P: P };
    function start() {
      if (ctx.cleanup) ctx.cleanup();
      A.dlg.open({
        kicker: esc(known ? n.name : 'Un territoire dans la brume') + ' · défi Savoir', title: esc(title), cls: 'game-dlg',
        body: A.tip('defi', 'Pas de piège : chaque réponse est expliquée et tu peux rejouer autant que tu veux. Il suffit de 3 bonnes réponses sur 4.') + (intro ? '<p class="lead">' + esc(intro) + '</p>' : '') + '<div class="game" id="game"></div><div class="verdict" id="verdict" hidden></div>',
        foot: '<button class="btn btn-p" id="g-ok" disabled>Valider</button>',
        onClose: function () { if (ctx.cleanup) ctx.cleanup(); },
        mount: function (b, foot) {
          var ok = $('#g-ok', foot);
          A.bindTips(b);
          ctx.ready = function (v) { ok.disabled = !v; };
          ctx.submit = function () { ok.disabled = false; if (quiz || ch.game === 'waveform' || ch.game === 'genre-match' || ch.game === 'contour-read' || ch.game === 'plant-diagnose' || ch.game === 'filter-sweep') { ok.textContent = 'Voir le résultat'; ok.focus(); } };
          ok.onclick = submit;
          game.render($('#game', b), P, ctx);
        }
      });
    }
    function submit() {
      var res = game.collect(ctx), action = quiz ? { type: 'quiz', node: id, answers: res } : { type: 'minigame', node: id, result: res };
      if (ctx.cleanup) ctx.cleanup();
      A.commit(action, { defer: true }).then(function (r) {
        var R = r.result || {}, v = $('#verdict'), foot = A.dlg.foot(), game_el = $('#game');
        var sc = R.total ? R.correct + ' sur ' + R.total : R.score != null ? Math.round(R.score * 100) + ' %' : '';
        var fb = game.feedback(R, game_el, P, ctx) || '';
        v.hidden = false;
        if (r.ok) {
          var gained = (r.events || []).some(function (e) { return e.type === 'key-gain'; });
          v.className = 'verdict ok';
          v.innerHTML = '<h3>' + A.ICO.check + 'Défi réussi' + (sc ? ' · ' + sc : '') + '</h3>' + (gained ? '<p>' + K.keyChip('savoir', { got: true, trust: 'certifie' }) + ' Clé Savoir certifiée par l’app.</p>' : '<p>Ta clé Savoir était déjà acquise : bel entraînement.</p>') + fb;
          foot.innerHTML = gained ? '<button class="btn btn-p" id="g-go">' + A.ICO.spark + 'Voir mon monde grandir</button>' : '<button class="btn btn-p" id="g-go">Continuer</button>';
          A.say('Défi réussi. ' + (gained ? 'Clé Savoir obtenue.' : ''));
          $('#g-go').onclick = function () { A.dlg.close(true); r.play(); };
          A.Snd.chime(3);
        } else {
          v.className = 'verdict ko';
          var need = quiz ? Math.ceil(M.keys.QUIZ_PASS * (R.total || 4)) : null;
          v.innerHTML = '<h3>Pas encore' + (sc ? ' · ' + sc : '') + '</h3><p>' + (need ? 'Il faut ' + need + ' bonnes réponses sur ' + R.total + '. ' : '') + 'Relis les explications et réessaie : rien n’est perdu.</p>' + fb +
            (!quiz && (R.reasons || []).length && !fb ? '<ul class="fb">' + R.reasons.map(function (x) { return '<li>' + pill(false, esc(x)) + '</li>'; }).join('') + '</ul>' : '');
          foot.innerHTML = '<button class="btn" id="g-close">Plus tard</button><button class="btn btn-p" id="g-retry">' + A.ICO.refresh + 'Réessayer</button>';
          $('#g-retry').onclick = start; $('#g-close').onclick = function () { A.dlg.close(); };
          A.say('Défi non réussi. ' + sc);
        }
        v.scrollIntoView({ block: 'nearest', behavior: A.RM.matches ? 'auto' : 'smooth' });
      });
    }
    start();
  };
})();
