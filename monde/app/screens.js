/* Monde des possibles · proto jouable · screens.js
 * Écran Pour toi (55 / 35 / 10), aides d'interface communes (A.ui) ;
 * réglages (son, mouvement, profil, export, réinitialisation). */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc, f = A.f;
  function seg(name, opts, cur) {
    return '<div class="seg" role="group" aria-label="' + esc(name) + '">' + opts.map(function (o) { return '<button data-v="' + esc(o[0]) + '" aria-pressed="' + (String(cur) === String(o[0])) + '">' + o[1] + '</button>'; }).join('') + '</div>';
  }
  function bindSeg(root, sel, fn) { $$(sel + ' button', root).forEach(function (b) { b.onclick = function () { fn(b.getAttribute('data-v')); }; }); }
  function head(k, t, p) { return '<header class="scr-h"><div class="kicker">' + k + '</div><h1>' + t + '</h1>' + (p ? '<p class="lead">' + p + '</p>' : '') + '</header>'; }
  A.ui = { seg: seg, bindSeg: bindSeg, head: head };

  /* ═════ Pour toi ═════ */
  var CAT = { coherent: ['Dans ta lignée', 'c-co'], voisin: ['Branche voisine', 'c-vo'], surprise: ['Surprise', 'c-su'] };
  var recoSeed = 0;
  A.screens.reco = {
    render: function () {
      var pf = A.state.profile, el = $('#sc-reco');
      var recs = M.reco.recommend(A.world, A.state, { count: 10, kind: 'mixed', seed: M.util.mix(A.state.seed, 'pour-toi', recoSeed, A.state.keys.length) });
      var budget = pf.budgetMax == null ? 'x' : pf.budgetMax;
      el.innerHTML = '<div class="scr">' + head('Pour toi', 'Ce que tu pourrais vivre ensuite', 'Un peu plus de la moitié dans ta lignée, un tiers dans des branches voisines, et une surprise sur dix, souvent un pont entre deux îles.') +
        '<div class="filters"><div><span class="lab">Budget</span>' + seg('Budget', [[0, 'Gratuit'], [20, '20 € au plus'], [50, '50 € au plus'], ['x', 'Sans limite']], budget) + '</div>' +
        '<div><span class="lab">Avec qui</span>' + seg('Avec qui', [['solo', 'Seul'], ['groupe', 'À plusieurs'], ['any', 'Peu importe']], pf.mode || 'any') + '</div>' +
        '<div><span class="lab">Où</span>' + seg('Où', [['paris', 'Paris'], ['idf', 'Île-de-France'], ['france', 'France'], ['any', 'Partout']], pf.where || 'any') + '</div></div>' +
        '<div class="mix" aria-hidden="true"><i class="c-co" style="flex:55"></i><i class="c-vo" style="flex:35"></i><i class="c-su" style="flex:10"></i></div>' +
        '<ul class="recos">' + recs.map(function (r) {
          var n = A.world.nodes[r.node], q = r.quest ? (M.core.findQuest(A.world, r.quest) || {}).quest : null, c = CAT[r.category];
          var title = q ? esc(q.title) : r.zone === 'known' ? esc(n.name) : '« ? » ' + esc(n.hint);
          return '<li class="reco ' + c[1] + '"><div class="reco-h"><span class="cat ' + c[1] + '"><i aria-hidden="true"></i>' + c[0] + '</span><span class="dom" style="--c:' + A.ink(n.domain) + '">' + esc(A.short(n.domain)) + ' · palier ' + n.tier + '</span></div>' +
            '<h3>' + title + '</h3>' + (q ? '<p class="note">' + esc([q.where, q.org, q.price, q.mode].filter(Boolean).join(' · ')) + '</p>' : '') + (q && q.note ? '<p class="note">' + esc(q.note) + '</p>' : '') +
            '<p>' + esc(r.why) + '</p><div class="row"><button class="btn btn-s" data-node="' + n.id + '">' + (r.zone === 'known' ? 'Voir le territoire' : 'Explorer') + '</button>' +
            (q ? (q.url ? '<a class="btn btn-s" href="' + esc(q.url) + '" target="_blank" rel="noopener noreferrer">Voir le site</a>' : '') + '<button class="btn btn-s btn-p" data-live="' + esc(q.id) + '" data-n="' + n.id + '">Je l’ai vécu</button>' : '') + '</div></li>';
        }).join('') + '</ul><button class="btn" id="r-more">' + A.ICO.refresh + 'Autres propositions</button></div>';
      function set(patch) { A.commit({ type: 'profile', patch: patch }, { silent: true }).then(function () { A.screens.reco.render(); }); }
      var fl = $$('.filters .seg', el);
      bindSeg(fl[0].parentNode, '.seg', function (v) { set({ budgetMax: v === 'x' ? null : +v }); });
      bindSeg(fl[1].parentNode, '.seg', function (v) { set({ mode: v }); });
      bindSeg(fl[2].parentNode, '.seg', function (v) { set({ where: v }); });
      $$('[data-node]', el).forEach(function (b) { b.onclick = function () { A.show('map'); A.map.goto(b.getAttribute('data-node')); }; });
      $$('[data-live]', el).forEach(function (b) { b.onclick = function () { A.flows.vivre(b.getAttribute('data-n'), b.getAttribute('data-live')); }; });
      $('#r-more', el).onclick = function () { recoSeed++; A.screens.reco.render(); };
    }
  };

  /* ═════ réglages ═════ */
  A.openSettings = function () {
    var pf = A.state.profile, mode = A.store ? A.store.mode : 'local';
    A.dlg.open({
      kicker: 'Monde des possibles', title: 'Réglages',
      body: '<label class="lab" for="s-n">Ton prénom (facultatif)</label><input class="inp" id="s-n" value="' + esc(pf.name || '') + '">' +
        '<label class="lab" for="s-q">Ton quartier (facultatif)</label><input class="inp" id="s-q" value="' + esc(pf.quartier || '') + '" placeholder="Paris 11e">' +
        '<div class="opt"><b>Son discret</b><small>Une nappe douce et quelques notes quand le monde grandit. Coupé par défaut.</small><button class="btn btn-s" id="s-snd" aria-pressed="' + A.Snd.on + '">' + (A.Snd.on ? 'Couper le son' : 'Activer le son') + '</button></div>' +
        '<div class="opt"><b>Animations</b><small>Le monde suit aussi le réglage « réduire les animations » de ton appareil.</small><button class="btn btn-s" id="s-fast" aria-pressed="' + !!A.prefs.fast + '">' + (A.prefs.fast ? 'Réactiver les animations' : 'Réduire les animations') + '</button></div>' +
        '<div class="opt"><b>Ta sauvegarde</b><small>' + (mode === 'db' ? 'Enregistrée sur ton compte claude.ai et dans ce navigateur.' : 'Enregistrée dans ce navigateur.') + '</small><div class="row"><button class="btn btn-s" id="s-exp">' + A.ICO.download + 'Exporter ma sauvegarde</button><button class="btn btn-s" id="s-copy">Copier</button></div></div>' +
        '<div class="opt"><b>Mode admin</b><small>Dévoile toute la carte : toutes les îles, tous les territoires, toutes les salles et toutes les fonctions. Affichage seulement, ta sauvegarde ne change pas. Raccourci : ajouter ?admin=1 à l’adresse.</small><button class="btn btn-s" id="s-admin" aria-pressed="' + A.admin + '">' + (A.admin ? 'Couper le mode admin' : 'Tout dévoiler') + '</button></div>' +
        '<div class="opt"><b>Recommencer</b><small>Rejouer l’arrivée, charger le profil de démonstration, ou repartir d’un monde vierge.</small><div class="row"><button class="btn btn-s" id="s-onb">Rejouer l’arrivée</button><button class="btn btn-s" id="s-demo">Profil de démonstration</button><button class="btn btn-s btn-danger" id="s-reset">Réinitialiser mon monde</button></div><div id="s-conf"></div></div>' +
        '<p class="note">Prototype de test. Les habitants sont fictifs ; les ressources et les quêtes sont réelles et vérifiées. Le QR d’hôte et les attestations sont simulés.</p>',
      foot: '<button class="btn btn-p" id="s-ok">Enregistrer</button>',
      mount: function (b, foot) {
        $('#s-snd', b).onclick = function () { A.toggleSound(); this.textContent = A.Snd.on ? 'Couper le son' : 'Activer le son'; this.setAttribute('aria-pressed', A.Snd.on); };
        $('#s-admin', b).onclick = function () { A.setAdmin(!A.admin); this.setAttribute('aria-pressed', A.admin); this.textContent = A.admin ? 'Couper le mode admin' : 'Tout dévoiler'; };
        $('#s-fast', b).onclick = function () { A.prefs.fast = !A.prefs.fast; A.fast = A.prefs.fast; A.savePrefs(); document.documentElement.classList.toggle('reduce', A.fast); this.textContent = A.fast ? 'Réactiver les animations' : 'Réduire les animations'; this.setAttribute('aria-pressed', A.fast); };
        var dump = function () { return JSON.stringify(JSON.parse(M.core.serialize(A.state)), null, 1); };
        $('#s-exp', b).onclick = function () { A.download('monde-des-possibles-' + A.today() + '.json', dump()).then(function (ok) { A.toast(ok ? 'Sauvegarde exportée.' : 'Export refusé par le navigateur : utilise « Copier ».'); }); };
        $('#s-copy', b).onclick = function () { try { navigator.clipboard.writeText(dump()).then(function () { A.toast('Sauvegarde copiée dans le presse-papiers.'); }, function () { A.toast('Copie refusée par le navigateur.'); }); } catch (e) { A.toast('Copie indisponible.'); } };
        $('#s-onb', b).onclick = function () { A.dlg.close(true); A.onboard.start(); };
        $('#s-demo', b).onclick = function () { A.dlg.close(true); A.onboard.demo(); };
        $('#s-reset', b).onclick = function () {
          $('#s-conf', b).innerHTML = '<p class="cap">Tout ton monde sera effacé de ce navigateur' + (mode === 'db' ? ' et de ton compte' : '') + '.</p><div class="row"><button class="btn btn-s" id="s-no">Garder mon monde</button><button class="btn btn-s btn-danger" id="s-yes">Effacer et recommencer</button></div>';
          $('#s-no', b).onclick = function () { $('#s-conf', b).innerHTML = ''; };
          $('#s-yes', b).onclick = function () { A.dlg.close(true); A.onboard.reset(); };
        };
        $('#s-ok', foot).onclick = function () { A.commit({ type: 'profile', patch: { name: $('#s-n', b).value.trim(), quartier: $('#s-q', b).value.trim() } }, { silent: true }).then(function () { A.dlg.close(); A.toast('Réglages enregistrés.'); }); };
      }
    });
  };
})();
