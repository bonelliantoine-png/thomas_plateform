/* Démarrage : construit la région, place le joueur, lance la boucle. */
(function () {
  'use strict';
  const bar = document.getElementById('ldbar');
  function go() {
    GAME.init(document.getElementById('game'));
    const id = GAME.Q.get('region') || SAVE.data.region || 'musique-mixer';
    bar.style.width = '30%';
    setTimeout(() => {
      const R = id === 'village' ? VILLAGE.build() : CONTENT.buildRegion(REGIONS[id] ? id : 'musique-mixer');
      bar.style.width = '70%';
      let at = SAVE.data.pos[R.id];
      const q = GAME.Q.get('at'); if (q) { const [x, y] = q.split(',').map(Number); at = { x: x * TER.T, y: y * TER.T }; }
      if (SAVE.data.hour != null && !GAME.Q.get('hour')) GAME.hour = SAVE.data.hour;
      GAME.load(R, at);
      CONTENT.refreshGates(R);
      UI.init();
      GAME.start();
      bar.style.width = '100%';
      setTimeout(() => document.getElementById('loader').classList.add('off'), 250);
      window.__ready = true;
    }, 30);
  }
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
