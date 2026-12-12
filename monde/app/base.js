/* Monde des possibles · proto jouable · base.js
 * Espace de noms window.App (A), utilitaires, icônes, son, notifications, feuille glissante, dialogues,
 * navigation entre écrans et passage unique des gestes du joueur par Monde.act (A.commit).
 * Dépend de window.Monde (moteur), window.MondeKit (pièces SVG, peintre A) et window.DA (réglages de la direction A). */
(function () {
  'use strict';
  var A = window.App = window.App || {};
  var K = A.K = window.MondeKit, M = A.M = window.Monde, DA = A.DA = window.DA || {};
  var RM = A.RM = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ───── utilitaires ───── */
  A.$ = function (s, r) { return (r || document).querySelector(s); };
  A.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  A.esc = K.util.esc;
  A.f = K.util.f;
  A.sleep = function (ms) { return new Promise(function (r) { setTimeout(r, A.RM.matches || A.fast ? Math.min(ms, 60) : ms); }); };
  A.about = function (n) { return M.util.about(n); };
  A.num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
  A.plural = function (n, one, many) { return A.num(n) + ' ' + (n > 1 ? (many || one + 's') : one); };
  A.cap = function (s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  A.lower = function (s) { s = String(s || ''); return s.charAt(0).toLowerCase() + s.slice(1); };
  A.slug = M.util.slug;
  A.today = function () { return new Date().toISOString().slice(0, 10); };
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  A.fmtDate = function (ms) { if (!ms && ms !== 0) return ''; var d = new Date(ms); return d.getUTCDate() + ' ' + MOIS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
  A.fmtMin = function (m) { m = Math.round(m); var h = Math.floor(m / 60), r = m % 60; return h ? h + ' h ' + (r < 10 ? '0' : '') + r : r + ' min'; };
  A.uid = (function () { var i = 0; return function (p) { return (p || 'u') + (++i); }; })();
  A.on = function (el, ev, fn) { if (el) el.addEventListener(ev, fn); return el; };
  // Domaine : nom court pour les boutons et couleurs (A : couleur d'encre lisible sur fond clair)
  var SHORT = { musique: 'Fréquences', trail: 'Sentiers', plantes: 'Feuillages' };
  A.short = function (d) { return SHORT[d] || (A.world && A.world.domains[d] ? A.world.domains[d].name : d); };
  var INK = { musique: '#6b4fc4', trail: '#b8582a', plantes: '#2f7a3a', home: '#b4503f' };
  A.ink = function (d) { return INK[d] || '#5b46c9'; };
  A.domName = function (d) { return A.world.domains[d] ? A.world.domains[d].name : d; };
  A.island = function (d) { return (A.world.domains[d] && A.world.domains[d].island) || (K.DOMAINS[d] || {}).name || d; };
  A.KEYL = { savoir: 'Savoir', faire: 'Faire', vivre: 'Vivre', transmettre: 'Transmettre' };
  A.TRUSTL = { declare: 'déclaré', etaye: 'étayé', certifie: 'certifié' };

  /* ───── icônes (trait 1,8, currentColor) ───── */
  function ic(d, extra) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + d + '</svg>'; }
  A.ICO = {
    map: ic('<path d="M3 18c2-1 3.5-1 5 0s3 1 5 0 3.5-1 5 0 2 .5 3 0"/><path d="M6 15c.5-3 2-6 4-6 1.6 0 2 2 3.5 2S16 8 17 8c1.6 0 2.4 3.2 2.7 7"/><circle cx="10" cy="5" r="1.4"/>'),
    reco: ic('<path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-3.9 5.6-.8z"/>'),
    village: ic('<path d="M3 20h18M5 20v-7l4-3 4 3v7M13 20v-9l4-3 4 3v9"/><path d="M8 20v-3h2v3"/>'),
    me: ic('<path d="M6 4l2.5 4.5M18 4l-2.5 4.5"/><path d="M5 12c0-3 3-5 7-5s7 2 7 5-3 5-7 5-7-2-7-5z"/><path d="M8 20c1-2 2.5-3 4-3s3 1 4 3"/>'),
    rooms: ic('<path d="M3 20h18M5 20V10l7-5 7 5v10"/><path d="M10 20v-5h4v5"/>'),
    soundOff: ic('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/>'),
    soundOn: ic('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
    plus: ic('<path d="M12 5v14M5 12h14"/>'), minus: ic('<path d="M5 12h14"/>'),
    fit: ic('<circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
    close: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
    back: ic('<path d="M15 5l-7 7 7 7"/>'),
    next: ic('<path d="M9 5l7 7-7 7"/>'),
    search: ic('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
    gear: ic('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'),
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
    lock: ic('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', ' width="16" height="16"'),
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    check: ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    cross: ic('<path d="M7 7l10 10M17 7L7 17"/>'),
    upload: ic('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>'),
    qr: ic('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M18 14h2M14 18h2v2M18 18v2h2"/>'),
    link: ic('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    eye: ic('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    door: ic('<path d="M6 21V4h12v17"/><path d="M3 21h18"/><circle cx="14.5" cy="12.5" r="1"/>'),
    book: ic('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>'),
    video: ic('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>'),
    ext: ic('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    download: ic('<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>'),
    refresh: ic('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
    people: ic('<circle cx="9" cy="8" r="3"/><path d="M3 20c.5-3.5 3-5.5 6-5.5s5.5 2 6 5.5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.6c2.6.2 4.4 2 5 4.9"/>'),
    heart: ic('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    level: ic('<path d="M4 20h4v-6H4zM10 20h4V9h-4zM16 20h4V4h-4z"/>'),
    help: ic('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.8"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>'),
    path: ic('<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h6a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h6"/>')
  };

  /* ───── son (coupé par défaut) ───── */
  A.Snd = (function () {
    var ctx = null, master = null, on = false;
    var cfg = DA.sound || { pad: [130.8, 196, 261.6], wave: 'triangle', scale: [523.3, 587.3, 659.3, 784, 880, 1046.5], cutoff: 1100, delay: 0.18, feedback: 0.2 };
    var step = 0;
    function start() {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 1.2);
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cfg.cutoff; lp.Q.value = 0.6;
      var g = ctx.createGain(); g.gain.value = 0.04; lp.connect(g); g.connect(master);
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = cfg.cutoff * 0.45; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      cfg.pad.forEach(function (fq, i) { var o = ctx.createOscillator(); o.type = i === 1 ? 'triangle' : 'sine'; o.frequency.value = fq; o.detune.value = (i - 1) * 6; o.connect(lp); o.start(); });
      return true;
    }
    function stop() { if (!ctx) return; var c = ctx; master.gain.linearRampToValueAtTime(0, c.currentTime + 0.4); setTimeout(function () { try { c.close(); } catch (e) { /* fermé */ } }, 500); ctx = null; }
    function note(fq, dur, vol, type) {
      if (!ctx || !on) return;
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), d = ctx.createDelay(), fb = ctx.createGain();
      o.type = type || cfg.wave; o.frequency.value = fq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      d.delayTime.value = cfg.delay || 0.26; fb.gain.value = cfg.feedback || 0.3; o.connect(g); g.connect(master); g.connect(d); d.connect(fb); fb.connect(d); d.connect(master);
      o.start(t); o.stop(t + dur + 0.05);
    }
    return {
      get on() { return on; },
      set: function (v) { if (v && !ctx) { on = start(); } else if (!v) { on = false; stop(); } return on; },
      chime: function (n) { var sc = cfg.scale; step++; for (var i = 0; i < (n || 3); i++) (function (i) { setTimeout(function () { note(sc[(i * 2 + step) % sc.length], 1.6, 0.07); }, i * 140); })(i); },
      grow: function () { note(cfg.scale[0] / 2, 1.2, 0.08); setTimeout(function () { note(cfg.scale[4], 1.4, 0.05); }, 180); },
      tick: function () { note(cfg.scale[3] * 2, 0.12, 0.022, 'sine'); },
      level: function () { [0, 2, 4, 5].forEach(function (k, i) { setTimeout(function () { note(cfg.scale[k], 1.8, 0.07); }, i * 170); }); }
    };
  })();
  // Lecteur des mini-jeux (toujours disponible, indépendant du son d'ambiance) : créé au premier geste
  var player = null;
  A.player = function () {
    if (!player) { try { player = M.audio.createPlayer(); } catch (e) { player = null; } }
    if (player) player.resume();
    return player;
  };
  A.stopAudio = function () { if (player) player.stopAll(); };

  /* ───── squelette ───── */
  // Onglets possibles ; ils apparaissent un à un (A.prog().tabs). Moi est toujours dans l'en-tête (avatar).
  A.TABS = [['map', 'Carte', A.ICO.map], ['village', 'Village', A.ICO.village], ['rooms', 'Salles', A.ICO.rooms], ['reco', 'Pour toi', A.ICO.reco]];
  A.mountShell = function () {
    var app = document.getElementById('app');
    app.innerHTML =
      '<a class="skip" href="#main">Aller au contenu</a>' +
      '<header class="top"><button class="brand" id="b-me" aria-label="Ton personnage, tes niveaux et ton journal"><span class="brand-av" id="brand-av" aria-hidden="true"></span><span class="brand-t"><b id="brand-name">Monde des possibles</b><span id="brand-sub">prototype de test</span></span></button>' +
      '<nav class="tabs" id="tabs" role="tablist" aria-label="Écrans">' + A.TABS.map(function (t) {
        return '<button class="tab" role="tab" id="tab-' + t[0] + '" data-screen="' + t[0] + '" aria-selected="false" aria-controls="sc-' + t[0] + '" hidden>' + t[2] + '<span>' + t[1] + '</span><i class="tab-dot" aria-hidden="true"></i><i class="tab-new"><span class="sr">nouveau</span></i></button>';
      }).join('') + '</nav>' +
      '<div class="top-r"><button class="admin-pill" id="b-admin" hidden title="Mode admin : toute la carte est dévoilée. Toucher pour le couper.">Admin · tout voir</button><button class="ibtn" id="b-search" aria-label="Chercher un territoire" title="Chercher" hidden>' + A.ICO.search + '</button>' +
      '<button class="ibtn" id="b-guide" aria-label="Guide du jeu" title="Guide du jeu">' + A.ICO.help + '</button></div></header>' +
      '<main id="main" tabindex="-1">' +
      '<section class="screen" id="sc-map" aria-label="Carte de l’univers"></section>' +
      '<section class="screen scroll" id="sc-reco" aria-label="Pour toi"></section>' +
      '<section class="screen scroll" id="sc-village" aria-label="Ton village"></section>' +
      '<section class="screen scroll" id="sc-me" aria-label="Ton personnage, tes niveaux et ton journal"></section>' +
      '<section class="screen scroll" id="sc-rooms" aria-label="Salles"></section>' +
      '<aside class="sheet" id="sheet" role="dialog" aria-modal="false" aria-labelledby="sheet-title" tabindex="-1"></aside>' +
      '<div class="companion" id="companion" hidden></div>' +
      '<div class="toasts" id="toasts" role="status" aria-live="polite"></div>' +
      '</main>' +
      '<div class="dlg" id="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-title" hidden></div>' +
      '<div class="sr" id="live" aria-live="polite"></div>';
    A.$$('.tab').forEach(function (t) { t.onclick = function () { A.Snd.tick(); A.show(t.getAttribute('data-screen')); }; });
    A.$('#b-me').onclick = function () { A.Snd.tick(); A.show(A.current === 'me' ? 'map' : 'me'); };
    A.$('#b-guide').onclick = function () { if (A.guide && A.guide.open) A.guide.open(); };
    A.$('#b-admin').onclick = function () { A.setAdmin(false); A.toast('Mode admin coupé : ton monde réel revient.'); };
    A.$('#b-search').onclick = function () { A.show('map'); A.map.openSearch(); };
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!A.$('#dlg').hidden) { A.dlg.close(); return; }
      A.closeSheet();
    });
  };
  // Son discret (coupé par défaut) : réglage dans Moi et dans les réglages
  A.toggleSound = function (v) {
    var on = A.Snd.set(v === undefined ? !A.Snd.on : !!v);
    A.prefs.sound = on; A.savePrefs(); if (on) setTimeout(function () { A.Snd.chime(3); }, 300);
    return on;
  };
  // Barre d'onglets : seulement les écrans ouverts, cachée tant qu'il n'y a que la carte ; pastille « nouveau » jusqu'à la première visite
  A.updateNav = function () {
    var pr = A.prog(), tabs = pr.tabs, bar = A.$('#tabs'); if (!bar) return;
    A.TABS.forEach(function (t) {
      var b = A.$('#tab-' + t[0]), on = tabs.indexOf(t[0]) >= 0;
      if (!b) return;
      if (on && b.hidden) { b.hidden = false; if (A.booted) { b.classList.add('appear'); setTimeout(function () { b.classList.remove('appear'); }, 1600); } }
      else if (!on) b.hidden = true;
      b.classList.toggle('is-new', on && t[0] !== 'map' && !A.seen('tab:' + t[0]) && !A.seen('all'));
    });
    var n = tabs.length;
    document.body.classList.toggle('has-tabs', n > 1);
    bar.style.setProperty('--n', n);
    var sb = A.$('#b-search'); if (sb) sb.hidden = !pr.features.search;
    var ab = A.$('#b-admin'); if (ab) ab.hidden = !A.admin;
  };

  A.say = function (t) { var l = A.$('#live'); l.textContent = ''; setTimeout(function () { l.textContent = t; }, 30); };

  /* ───── préférences locales (hors état de jeu) ───── */
  A.prefs = (function () { try { return JSON.parse(localStorage.getItem('monde.prefs') || '{}'); } catch (e) { return {}; } })();
  A.savePrefs = function () { try { localStorage.setItem('monde.prefs', JSON.stringify(A.prefs)); } catch (e) { /* stockage indisponible */ } };

  /* ───── notifications : un seul emplacement, une seule carte à la fois ─────
   * La nouvelle remplace l'ancienne (fondu) ; jamais d'empilement sur le contenu. Le compagnon se retire pendant ce temps. */
  var toastT = 0;
  A.toast = function (html, o) {
    o = o || {};
    var box = A.$('#toasts'); if (!box) return null;
    var old = box.firstChild;
    if (old) { old.classList.remove('on'); old.classList.add('gone'); setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 260); }
    var t = document.createElement('div');
    t.className = 'toast' + (o.cls ? ' ' + o.cls : '');
    t.innerHTML = html;
    box.appendChild(t);
    document.body.classList.add('toast-on');
    requestAnimationFrame(function () { t.classList.add('on'); });
    var kill = function () {
      clearTimeout(toastT); t.classList.remove('on');
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); if (!box.querySelector('.toast.on')) { document.body.classList.remove('toast-on'); if (A.companion) A.companion.update(); } }, 300);
      if (o.onClose) o.onClose();
      if (!/feat-t/.test(t.className)) setTimeout(function () { if (A.present) A.present(); }, 1500);
    };
    clearTimeout(toastT);
    if (!o.sticky) toastT = setTimeout(kill, o.ms || 4200);
    t.addEventListener('click', function (e) { if (e.target.closest('button,a')) return; kill(); });
    A.$$('button[data-act]', t).forEach(function (b) { b.onclick = function () { kill(); if (o.actions && o.actions[b.getAttribute('data-act')]) o.actions[b.getAttribute('data-act')](); }; });
    t.kill = kill;
    // retirée sans être marquée vue (elle reviendra) : quand une fiche s'ouvre par-dessus
    t.drop = function () { clearTimeout(toastT); if (t.parentNode) t.parentNode.removeChild(t); if (!box.querySelector('.toast.on')) document.body.classList.remove('toast-on'); };
    return t;
  };
  A.toastOn = function () { return !!A.$('#toasts .toast.on'); };

  /* ───── feuille glissante (mobile) ou panneau latéral (ordinateur) ───── */
  var sheet = null, lastFocus = null;
  A.openSheet = function (html, o) {
    o = o || {};
    sheet = sheet || A.$('#sheet');
    if (!sheet.classList.contains('on')) lastFocus = document.activeElement;
    A.$$('#toasts .toast.feat-t').forEach(function (t) { if (t.drop) t.drop(); });
    sheet.innerHTML = '<div class="grip" aria-hidden="true"></div><div class="sheet-in">' + html + '</div>';
    sheet.className = 'sheet on' + (o.cls ? ' ' + o.cls : ''); document.body.classList.add('sheet-on');
    sheet.scrollTop = 0; A.$('.sheet-in', sheet).scrollTop = 0;
    A.$$('.close', sheet).forEach(function (c) { c.onclick = A.closeSheet; });
    gripDrag(sheet);
    setTimeout(function () { sheet.focus({ preventScroll: true }); }, 40);
    return sheet;
  };
  A.closeSheet = function () {
    sheet = sheet || A.$('#sheet');
    if (!sheet.classList.contains('on')) return;
    sheet.classList.remove('on'); sheet.style.transform = ''; document.body.classList.remove('sheet-on');
    if (A.map && A.map.unselect) A.map.unselect();
    if (lastFocus && lastFocus.focus && document.body.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  };
  A.sheetOpen = function () { return !!(sheet && sheet.classList.contains('on')); };
  function gripDrag(el) {
    var g = A.$('.grip', el); if (!g || g._drag) return; g._drag = true;
    var y0 = null;
    g.addEventListener('pointerdown', function (e) { y0 = e.clientY; g.setPointerCapture(e.pointerId); el.style.transition = 'none'; });
    g.addEventListener('pointermove', function (e) { if (y0 === null) return; var d = Math.max(0, e.clientY - y0); el.style.transform = 'translateY(' + d + 'px)'; });
    g.addEventListener('pointerup', function (e) { if (y0 === null) return; var d = e.clientY - y0; y0 = null; el.style.transition = ''; el.style.transform = ''; if (d > 90) A.closeSheet(); });
  }
  A.sheetHead = function (kicker, title, extra) {
    return '<div class="sheet-h"><div class="sheet-ht"><div class="kicker">' + kicker + '</div><h2 id="sheet-title">' + title + '</h2>' + (extra || '') + '</div>' +
      '<button class="ibtn close" aria-label="Fermer">' + A.ICO.close + '</button></div>';
  };

  /* ───── dialogue plein écran (mini-jeux, Faire, Vivre, visite) ───── */
  A.dlg = (function () {
    var el = null, prev = null, onClose = null;
    function open(o) {
      el = el || A.$('#dlg');
      if (el.hidden) prev = document.activeElement;
      if (onClose) { var oc = onClose; onClose = null; oc(true); }
      onClose = o.onClose || null;
      el.className = 'dlg' + (o.wide ? ' wide' : '') + (o.cls ? ' ' + o.cls : '');
      el.innerHTML = '<div class="dlg-box"><div class="dlg-h">' + (o.back ? '<button class="ibtn dlg-back" aria-label="Revenir">' + A.ICO.back + '</button>' : '') +
        '<div class="dlg-ht"><div class="kicker">' + (o.kicker || '') + '</div><h2 id="dlg-title">' + o.title + '</h2></div>' +
        '<button class="ibtn dlg-x" aria-label="Fermer">' + A.ICO.close + '</button></div><div class="dlg-b" id="dlg-b">' + (o.body || '') + '</div>' +
        '<div class="dlg-f" id="dlg-f">' + (o.foot || '') + '</div></div>';
      el.hidden = false;
      requestAnimationFrame(function () { el.classList.add('on'); });
      A.$('.dlg-x', el).onclick = function () { close(); };
      if (o.back) A.$('.dlg-back', el).onclick = o.back;
      var b = A.$('#dlg-b', el);
      if (o.mount) o.mount(b, A.$('#dlg-f', el));
      setTimeout(function () { var t = A.$('#dlg-title', el); if (!t) return; t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }, 60);   // le dialogue a pu être refermé entre-temps
      return b;
    }
    function close(silent) {
      el = el || A.$('#dlg');
      if (el.hidden) return;
      A.stopAudio();
      el.classList.remove('on'); el.hidden = true; el.innerHTML = '';
      if (onClose) { var oc = onClose; onClose = null; oc(!!silent); }
      if (!silent && prev && prev.focus && document.body.contains(prev)) prev.focus({ preventScroll: true });
    }
    return { open: open, close: close, get isOpen() { return el && !el.hidden; }, body: function () { return A.$('#dlg-b'); }, foot: function () { return A.$('#dlg-f'); } };
  })();

  /* ───── écrans ───── */
  A.screens = {};
  A.current = 'map';
  A.show = function (sc, o) {
    o = o || {};
    if (!A.screens[sc]) sc = 'map';
    A.current = sc;
    Object.keys(A.screens).forEach(function (s) {
      var el = A.$('#sc-' + s); if (el) el.classList.toggle('on', s === sc);
      var t = A.$('#tab-' + s); if (t) { t.setAttribute('aria-selected', s === sc); t.tabIndex = s === sc ? 0 : -1; }
    });
    if (!o.keepSheet) A.closeSheet();
    document.body.setAttribute('data-screen', sc);
    var bm = A.$('#b-me'); if (bm) bm.setAttribute('aria-pressed', sc === 'me');
    if (A.screens[sc].render) A.screens[sc].render(o);
    if (sc !== 'map' && sc !== 'me' && A.state && !A.seen('tab:' + sc)) A.markSeen('tab:' + sc).then(A.updateNav);
    if (A.companion) A.companion.update();
    var el = A.$('#sc-' + sc); if (el && el.classList.contains('scroll') && !o.keepScroll) el.scrollTop = 0;
  };

  /* ───── progression v2 (engine/progress.js) : fonctions ouvertes, conseils, ce qui a été présenté ───── */
  A.prog = function () {
    if (!A._prog) {
      A._prog = M.progress.compute(A.world, A.state);
      if (A.admin) { var p = A._prog; Object.keys(p.features).forEach(function (f) { p.features[f] = true; }); p.tabs = ['map', 'village', 'rooms', 'reco']; p.islands = A.domains(); p.fresh = []; p.next = null; }
    }
    return A._prog;
  };
  A.has = function (id) { return !!A.prog().features[id]; };
  A.seen = function (id) { return M.progress.seen(A.state, id); };
  // Marque comme vu (présentation, aide, geste) sans animation ni événement
  A.markSeen = function (ids) {
    ids = Array.isArray(ids) ? ids : [ids];
    if (ids.every(function (id) { return A.seen(id); })) return Promise.resolve();
    return A.commit({ type: 'profile', patch: M.progress.markPatch(A.state, ids) }, { silent: true, quiet: true });
  };
  // Aide contextuelle au premier usage : rend un encart d'une phrase tant qu'il n'a pas été lu (A.bindTips le rend fermable)
  A.tip = function (id, html) {
    if (A.seen('tip:' + id)) return '';
    return '<div class="tip" data-tip="' + id + '" role="note"><span class="tip-i" aria-hidden="true">' + A.ICO.spark + '</span><p>' + html + '</p><button class="link tip-x" data-tipx="' + id + '">Compris</button></div>';
  };
  A.bindTips = function (root) {
    A.$$('[data-tipx]', root || document).forEach(function (b) { b.onclick = function () { var t = b.closest('.tip'); if (t && t.parentNode) t.parentNode.removeChild(t); A.markSeen('tip:' + b.getAttribute('data-tipx')); }; });
  };

  /* ───── état et actions ───── */
  A.view = function () { if (!A._view) A._view = A.admin ? adminView() : M.view(A.world, A.state); return A._view; };
  /* ───── mode admin : toute la carte dévoilée (toutes les îles, tous les territoires, toutes les salles, toutes les fonctions).
   * Affichage seulement : la sauvegarde, les clés et les niveaux réels ne changent pas. Activé par ?admin=1 ou dans les réglages. */
  A.admin = false;
  function adminView() {
    var v = M.view(A.world, A.state), zone = {}, known = {};
    A.world.order.forEach(function (id) { zone[id] = 'known'; known[id] = true; });
    var z = { zone: zone, glimmer: {}, known: known };
    v.zones = zone; v.glimmers = [];
    v.gauges = M.knowledge.gauges(A.world, A.state, z);
    v.map = M.world.map(A.world, A.state, z);
    Object.keys(v.rooms).forEach(function (d) { v.rooms[d].forEach(function (r) { r.open = true; if (!r.residents.length && M.residents) r.residents = M.residents.inRoom(A.world, d, r.tier).map(function (x) { return x.id; }); }); });
    return v;
  }
  A.setAdmin = function (on) {
    A.admin = !!on; A.prefs.admin = A.admin; A.savePrefs();
    document.documentElement.classList.toggle('admin', A.admin);
    A.invalidate();
    if (A.map && A.map.rebuild) A.map.rebuild();
    A.refresh();
  };
  A.levelOf = function (d) { return A.view().levels[d] || 0; };
  A.invalidate = function () { A._view = null; A._prog = null; };
  A.save = function () { if (A.store) return A.store.save(A.state); };
  // Geste du joueur : renvoie le résultat de Monde.act ; en cas de succès, état, sauvegarde, animations et écrans.
  A.commit = function (action, o) {
    o = o || {};
    var r = M.act(A.world, A.state, action);
    if (!r.ok) return Promise.resolve(r);
    var before = A.view();
    A.state = r.state; A.invalidate(); A.save();
    if (o.quiet) return Promise.resolve(r);
    if (o.silent) { A.refresh(); return Promise.resolve(r); }
    if (o.defer) { r.play = function (more) { var ev = r.events.concat.apply(r.events, (more || []).map(function (x) { return x.events || []; })); return A.anim.play({ events: ev }, { before: before, action: action, node: o.node || action.node }); }; r.before = before; return Promise.resolve(r); }
    return A.anim.play(r, { before: before, action: action, node: o.node || action.node, back: o.back }).then(function () { return r; });
  };
  // Rafraîchit ce qui est visible (après une action ou un rechargement)
  A.refresh = function () {
    A.invalidate();
    if (A.map && A.map.sync) A.map.sync();
    if (A.current !== 'map' && A.screens[A.current] && A.screens[A.current].render) A.screens[A.current].render({ keepScroll: true });
    A.updateBrand();
    A.updateNav();
    if (A.companion) A.companion.update();
  };
  A.updateBrand = function () {
    var v = A.view(), pf = A.state.profile, n = pf.name, an = (K.ANIMALS[pf.animal] || {}).name || '', pr = A.prog();
    var isl = pr.islands, lv = isl.filter(function (d) { return v.levels[d]; }).map(function (d) { return A.short(d) + ' ' + v.levels[d]; }).join(' · ');
    var nm = A.$('#brand-name'); if (nm) nm.textContent = n || an || 'Monde des possibles';
    var sub = A.$('#brand-sub'); if (sub) sub.textContent = lv ? 'niveaux · ' + lv : (pf.onboarded ? 'ton chemin · ' + A.lower(pr.chapter.title) : 'prototype de test');
    var av = A.$('#brand-av'); if (av && av.getAttribute('data-a') !== pf.animal) { av.setAttribute('data-a', pf.animal); av.innerHTML = K.animalIcon(pf.animal); }
  };
  A.domains = function () { return M.core.domainIds(A.world); };
  // Accessoire des données → objet dessiné du kit (par mots-clés), sinon null
  var ITEM_WORDS = [['frontale', 'frontale'], ['baton', 'batons'], ['flasque', 'flasque'], ['gourde', 'flasque'], ['casque', 'casque'], ['ecouteur', 'ecouteurs'], ['synth', 'synthe'], ['boite-a-rythme', 'rythmes'], ['eurorack', 'eurorack'], ['module', 'eurorack'],
    ['chaussure', 'crantees'], ['gilet', 'gilet'], ['dossard', 'gilet'], ['cape', 'cape'], ['arrosoir', 'arrosoir'], ['brumisateur', 'arrosoir'], ['secateur', 'tablier'], ['tablier', 'tablier'], ['chapeau', 'chapeau'], ['terrarium', 'terrarium'], ['bouture', 'bouture'], ['pot', 'bouture'], ['serre', 'hotte'], ['enceinte', 'enceinte']];
  A.itemFor = function (item) {
    if (!item) return null; var s = A.slug(item.name || '');
    for (var i = 0; i < ITEM_WORDS.length; i++) if (s.indexOf(ITEM_WORDS[i][0]) >= 0 && K.ITEMS[ITEM_WORDS[i][1]] && K.ITEMS[ITEM_WORDS[i][1]].slot === item.slot) return ITEM_WORDS[i][1];
    return null;
  };
  A.itemIco = function (item) { var id = A.itemFor(item); return id ? K.itemIcon(id) : '<svg class="mk-item-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="1.8"/></svg>'; };
  A.avatarSlots = function () { var s = A.state && A.state.profile && A.state.profile.slots; return s || {}; };
  // Téléchargement : capacité downloads de claude.ai si présente, sinon lien local (file://)
  A.download = function (filename, text) {
    var cl = window.claude;
    var local = function () {
      try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = filename; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); return Promise.resolve(true); }
      catch (e) { return Promise.resolve(false); }
    };
    if (cl && typeof cl.use === 'function') return Promise.resolve(cl.use('downloads')).then(function (d) { return d ? d.save({ filename: filename, data: text }).then(function () { return true; }, function () { return false; }) : local(); }, local);
    return local();
  };
})();
