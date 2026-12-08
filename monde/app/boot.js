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
    document.documentElement.classList.toggle('reduce', A.fast);
    A.mountShell();
    K.mount();
    return M.core.fetchData('data/').then(function (data) {
      A.world = M.load(data);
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
      if (fresh) A.onboard.start();
      document.documentElement.classList.add('ready');
      window.MondeApp = A;
    }).catch(function (e) { console.error(e); fail(e && e.message || String(e)); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', A.boot); else A.boot();
})();
