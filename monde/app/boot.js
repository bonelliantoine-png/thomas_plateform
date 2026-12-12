/* Monde des possibles · proto jouable · boot.js
 * Démarrage : données (bundle file:// ou fetch), monde, sauvegarde (localStorage ou db claude.ai), arrivée ou carte. */
(function () {
  'use strict';
  var A = window.App, M = A.M, K = A.K;
  function theme() {
    var P = K.painter(), r = document.documentElement;
    Object.keys(P.theme).forEach(function (k) { r.style.setProperty(k, P.theme[k]); });
    var s = document.createElement('style'); s.textContent = (A.DA && A.DA.css) || ''; document.head.appendChild(s);
  }
  function fail(msg) {
    document.getElementById('app').innerHTML = '<div class="boot-err"><h1>Le monde n’a pas pu se charger</h1><p>' + A.esc(msg) + '</p><p>Ouvre la page depuis le dossier monde/ (les données sont dans engine/data.bundle.js).</p></div>';
  }
  A.boot = function () {
    theme();
    A.fast = !!A.prefs.fast || /[?&]fast=1/.test(location.search);
    if (/[?&]admin=1/.test(location.search)) A.prefs.admin = true;
    if (/[?&]admin=0/.test(location.search)) A.prefs.admin = false;
    A.admin = !!A.prefs.admin;
    document.documentElement.classList.toggle('admin', A.admin);
    document.documentElement.classList.toggle('reduce', A.fast);
    A.mountShell();
    K.mount();
    return M.core.fetchData('data/').then(function (data) {
      A.world = M.load(data);
      // animaux des habitants : « raie manta » dans les données, « manta » dans le kit
      A.world.residents.forEach(function (r) {
        if (K.ANIMALS[r.animal]) return;
        var s = A.slug(r.animal), k = Object.keys(K.ANIMALS).filter(function (id) { return A.slug(K.ANIMALS[id].name) === s || s.indexOf(id) >= 0; })[0];
        if (k) r.animal = k;
      });
      if (A.world.issues.length) console.info('Monde : ' + A.world.issues.length + ' anomalie(s) tolérée(s)');
      A.store = M.store.open({ onStatus: function (mode) { A.storeMode = mode; } });
      return A.store.load();
    }).then(function (saved) {
      var fresh = !saved || !saved.profile || !saved.profile.onboarded;
      A.state = saved || M.start(A.world, { seed: Date.now() >>> 0 });
      // un domaine ajouté depuis la sauvegarde reçoit ses lueurs
      M.knowledge.refreshGlimmers(A.world, A.state);
      A.invalidate();
      if (A.prefs.sound) { /* le son ne démarre qu'après un geste : on le propose sans l'imposer */ }
      A.show('map');
      A.updateBrand();
      A.updateNav();
      if (fresh) A.onboard.start();
      document.documentElement.classList.add('ready');
      A.booted = true;
      if (!fresh) setTimeout(function () { if (A.companion) A.companion.update(); A.present(); }, 1200);
      window.MondeApp = A;
    }).catch(function (e) { console.error(e); fail(e && e.message || String(e)); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', A.boot); else A.boot();
})();
