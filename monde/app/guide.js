/* Monde des possibles · proto jouable · guide.js
 * Guide du jeu consultable : sommaire en cartes, chapitres visuels et interactifs légers.
 * Tous les chiffres viennent du moteur (seuils, jauges, salles, habitants, données) ; rien n'est calculé ici
 * qui ne soit déjà une règle de Monde (on simule au besoin un état voisin et on relit le moteur).
 *
 *   A.guide.open(id?)        ouvre le guide sur le sommaire, ou sur un chapitre (id de chapitre ou de fonction)
 *   A.guide.close()
 *   A.guide.chapters         [{ id, title, feature }] (feature : fonction de progression qui l'ouvre, sinon null)
 *   A.guide.forFeature(f)    chapitre qui explique une fonction (« En savoir plus »), sinon null
 *   A.guide.isLater(id)      chapitre rangé sous « Plus tard dans ton aventure » ?
 * Un chapitre lu est marqué A.markSeen('guide:' + id). */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc;

  /* ───── chapitres ───── */
  var CH = [
    { id: 'zones', title: 'Les trois zones', feature: null, sum: 'Ce que tu sais, ce que tu devines, ce que tu ignores.' },
    { id: 'cles', title: 'Les quatre clés', feature: null, sum: 'Savoir, Faire, Vivre, Transmettre.' },
    { id: 'niveaux', title: 'Les niveaux', feature: null, sum: 'Cinq paliers par domaine, un panier de clés pour chacun.' },
    { id: 'confiance', title: 'La confiance', feature: 'proofs', sum: 'Déclaré, étayé, certifié.',
      later: 'Elle entre en jeu au niveau 2, quand une preuve devient utile pour aller plus loin.' },
    { id: 'village', title: 'Ton village et ton personnage', feature: 'village', sum: 'Ce que tu vis fait grandir ton île et ton animal.',
      later: 'Ton village apparaît après ta première expérience vécue ou ta première production.' },
    { id: 'salles', title: 'Les salles et les autres', feature: 'rooms', sum: 'Une salle par palier, des habitants, l’entraide.',
      later: 'Les salles s’ouvrent quand tu atteins le niveau 1 dans un domaine.' },
    { id: 'regles', title: 'Les règles du jeu', feature: null, sum: 'Rien ne s’achète, rien ne se farme, pas de classement.' },
    { id: 'comment', title: 'Comment ça marche', feature: null, sum: 'La vision en un schéma.', curious: true }
  ];
  // Fonction de progression → chapitre qui l'explique
  var FOR = { map: 'zones', search: 'zones', gauge: 'zones', glimmers: 'zones', bridges: 'zones', faire: 'cles', transmit: 'salles',
    proofs: 'confiance', village: 'village', journal: 'village', rooms: 'salles', reco: 'regles' };
  function byId(id) { return CH.filter(function (c) { return c.id === id; })[0] || null; }
  function resolve(id) { if (!id) return null; if (byId(id)) return id; return FOR[id] || null; }
  function isLater(id) { var c = byId(id); return !!(c && c.feature && !A.has(c.feature)); }

  /* ───── petits outils ───── */
  var PK = function () { return (K.painter() && K.painter().keys) || {}; };
  function kdef(id) { return K.KEYS.filter(function (x) { return x.id === id; })[0]; }
  function rgba(hex, a) { var c = K.util.hex2rgb(hex || '#5b46c9'); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function main() { var p = A.prog(); return p.stats.main || A.domains()[0]; }
  function T() { return M.levels.THRESHOLDS; }
  function C() { return M.levels.CONST; }
  function lvName(k) { return M.levels.LEVEL_NAMES[k]; }
  function pressed(root, sel, el) { $$(sel, root).forEach(function (b) { b.setAttribute('aria-pressed', String(b === el)); }); }
  // Groupe de boutons à bascule (un seul pressé) ; fn(valeur, bouton)
  function seg(name, opts, cur, cls) {
    return '<div class="seg gu-seg' + (cls ? ' ' + cls : '') + '" role="group" aria-label="' + esc(name) + '">' + opts.map(function (o) {
      return '<button type="button" data-v="' + esc(o[0]) + '" aria-pressed="' + (String(cur) === String(o[0])) + '"' + (o[2] ? ' aria-label="' + esc(o[2]) + '"' : '') + '>' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  function bindPick(root, sel, fn) {
    $$(sel + ' button', root).forEach(function (b) { b.addEventListener('click', function () { pressed(b.parentNode, 'button', b); fn(b.getAttribute('data-v'), b); }); });
  }
  function svg(vb, inner, label, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="' + vb + '"' + (label ? ' role="img" aria-label="' + esc(label) + '"' : ' aria-hidden="true"') + '>' + inner + '</svg>';
  }
  function sec(title, body, cls) { return '<section class="gu-sec' + (cls ? ' ' + cls : '') + '"><h3>' + title + '</h3>' + body + '</section>'; }
  function plural(n, one, many) { return A.plural(n, one, many); }
  var ARROW = '<svg class="gu-arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // Comptes tirés des données du monde
  function dataStats() {
    var w = A.world, s = { challenges: 0, quiz: 0, games: 0, make: 0, makeBy: {}, quests: 0, verified: 0 };
    w.order.forEach(function (id) {
      var n = w.nodes[id];
      if (n.deepen && n.deepen.challenge) { s.challenges++; if (n.deepen.challenge.type === 'quiz') s.quiz++; else s.games++; }
      if (n.make) { s.make++; s.makeBy[n.make.type] = (s.makeBy[n.make.type] || 0) + 1; }
      M.core.quests(w, id).forEach(function (q) { s.quests++; if (q.verified) s.verified++; });
    });
    return s;
  }

  /* ───── illustrations des cartes du sommaire ───── */
  function ill(id) {
    var d = main();
    switch (id) {
      case 'zones':
        return svg('-60 -50 180 64', '<g transform="translate(-28 0)">' + K.node({ zone: 'known', domain: d, keys: { savoir: true } }) + '</g>' +
          '<g transform="translate(30 0)">' + K.node({ zone: 'conscious', domain: d }) + '</g>' + K.fog('brouillard', { x: 92, y: -6, r: 26, seed: 7 }));
      case 'cles':
        return '<span class="gu-ill-keys" aria-hidden="true">' + K.KEYS.map(function (k) { return K.keyIcon(k.id, { got: true }); }).join('') + '</span>';
      case 'niveaux':
        return svg('0 0 120 64', [1, 2, 3, 4, 5].map(function (k) {
          var h = 10 + k * 9, x = 8 + (k - 1) * 21;
          return '<rect x="' + x + '" y="' + (60 - h) + '" width="17" height="' + h + '" rx="4" fill="var(--ui-accent)" fill-opacity="' + (0.25 + k * 0.15) + '"/>' +
            '<text x="' + (x + 8.5) + '" y="' + (56 - h + 14) + '" text-anchor="middle" font-size="10" font-weight="700" fill="' + (k > 2 ? '#fff' : 'var(--ui-fg)') + '">' + k + '</text>';
        }).join(''));
      case 'confiance':
        return '<span class="gu-ill-trust" aria-hidden="true">' + K.TRUST.map(function (t, i) { return (i ? ARROW : '') + K.trustIcon(t.id); }).join('') + '</span>';
      case 'village':
        return svg('-60 -76 120 84', '<g transform="translate(-22 0)">' + K.village({ kind: 'utilite', level: 3, domain: d }) + '</g>' +
          '<g transform="translate(10 4)">' + K.village({ kind: 'plaisir', level: 3, domain: d, pleasure: 5 }) + '</g>' +
          '<g transform="translate(38 4) scale(.6)">' + K.monument({ domain: d }) + '</g>');
      case 'salles':
        return svg('-70 -52 140 58', [1, 2, 3].map(function (t, i) { return '<g transform="translate(' + ((i - 1) * 44) + ' ' + (i === 1 ? 0 : 2) + ') scale(' + (i === 1 ? 1 : 0.8) + ')">' + K.roomBuilding({ domain: A.domains()[i % A.domains().length], tier: t }) + '</g>'; }).join(''));
      case 'regles':
        return svg('0 0 120 64', '<circle cx="60" cy="34" r="22" fill="#fff4d6" stroke="#e5a400" stroke-width="2"/>' +
          '<path d="M30 52h60" stroke="var(--ui-fg2)" stroke-width="2.4" stroke-linecap="round"/><path d="M60 6v6M60 56v2M34 34h-6M92 34h-6M41 15l4 4M79 15l-4 4" stroke="#e5a400" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M51 33l6 6 11-12" fill="none" stroke="var(--ui-accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');
      default:
        return svg('0 0 120 64', '<circle cx="18" cy="32" r="12" fill="' + rgba(PK().vivre, 0.35) + '" stroke="' + PK().vivre + '" stroke-width="2"/>' +
          '<path d="M33 32h14" stroke="var(--ui-fg3)" stroke-width="2" stroke-linecap="round"/>' +
          K.KEYS.map(function (k, i) { return '<g transform="translate(' + (50 + (i % 2) * 13) + ' ' + (18 + Math.floor(i / 2) * 15) + ') scale(.6)">' + K.keyIcon(k.id, { got: true }).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>'; }).join('') +
          '<path d="M78 32h10" stroke="var(--ui-fg3)" stroke-width="2" stroke-linecap="round"/>' +
          [14, 32, 50].map(function (y) { return '<circle cx="102" cy="' + y + '" r="6.5" fill="var(--ui-accent)" fill-opacity=".75"/>'; }).join(''));
    }
  }

  /* ═════ Chapitre : les trois zones ═════ */
  function zonesCh() {
    var v = A.view(), d = main(), z = M.knowledge.zones(A.world, A.state), ids = A.world.domains[d].nodes;
    var known = ids.filter(function (id) { return z.zone[id] === 'known'; })[0];
    var consc = ids.filter(function (id) { return z.zone[id] === 'conscious'; }).sort(function (a, b) { return A.world.nodes[a].tier - A.world.nodes[b].tier; })[0];
    var gd = v.gauges.domains[d], gg = v.gauges.global, kn = known ? A.world.nodes[known] : null, cn = consc ? A.world.nodes[consc] : null;
    var knownKeys = known ? M.core.keysOf(A.state, { node: known }).filter(M.core.counts).map(function (k) { return k.type; }).filter(function (t, i, a) { return a.indexOf(t) === i; }) : [];
    var mk = {};
    knownKeys.forEach(function (t) { mk[t] = true; });
    var Z = {
      known: { t: 'Connu', reads: 'Son nom, son contenu, tes clés.', how: 'Il devient clair dès que tu gagnes une clé dessus.',
        pic: svg('-40 -48 80 64', K.node({ zone: 'known', domain: d, keys: known ? mk : { savoir: true } })),
        ex: kn ? '<p class="gu-ex-t">' + esc(kn.name) + '</p><p class="gu-ex-s">' + esc(A.island(d)) + ' · palier ' + kn.tier + '</p><p class="gu-chips">' + knownKeys.map(function (t) { return K.keyChip(t, { got: true }); }).join('') + '</p>'
          : '<p class="gu-ex-s">Tu ne connais pas encore de territoire : ton premier défi réussi en éclairera un.</p>' },
      brume: { t: 'Brume', reads: 'Qu’il existe, sa taille, un indice d’une ligne.', how: 'Un territoire sort du brouillard quand son voisin s’éclaire.',
        pic: svg('-40 -48 80 64', K.node({ zone: 'conscious', domain: d, size: cn ? cn.size : null })),
        ex: cn ? '<p class="gu-ex-t gu-blur" aria-label="Nom flou">' + esc(M.knowledge.fuzzy(cn.name)) + '</p><p class="gu-ex-h">« ' + esc(cn.hint) + ' »</p><p class="gu-ex-s">' + esc(A.island(d)) + ' · palier ' + cn.tier + ' · ≈ ' + cn.size + ' niches</p>'
          : '<p class="gu-ex-s">Rien dans la brume de ' + esc(A.island(d)) + ' pour l’instant.</p>' },
      fog: { t: 'Brouillard', reads: 'Seulement la masse de ce qui reste à découvrir.', how: 'Tu ne sais pas encore que tu l’ignores.',
        pic: svg('-40 -48 80 64', K.fog('brouillard', { x: 0, y: -14, r: 30, seed: 5 })),
        ex: '<p class="gu-ex-t">≈ ' + A.num(gd.display.unconscious) + ' niches</p><p class="gu-ex-s">sous le brouillard de ' + esc(A.island(d)) + ', ' + plural(gd.unconscious, 'territoire') + ' dont tu ne vois que la masse</p>' }
    };
    function panel(k) {
      var x = Z[k];
      return '<div class="gu-zp-in gu-in"><p class="gu-zp-r"><b>Ce que tu y lis</b>' + x.reads + '</p><div class="gu-ex">' + x.ex + '</div><p class="gu-note">' + x.how + '</p></div>';
    }
    // Simulation lue dans le moteur : éclairer un « ? » de la brume (une clé Savoir simulée) et relire la jauge
    var sim = null, best = null;
    {
      ids.filter(function (id) { return z.zone[id] === 'conscious'; }).slice(0, 40).forEach(function (id) {
        var s2 = Object.assign({}, A.state, { keys: (A.state.keys || []).concat([{ id: 'guide-sim', type: 'savoir', node: id, domain: d, trust: 'certifie', at: 0, source: 'quiz', score: 1 }]) });
        var after = M.knowledge.gauge(A.world, s2, d);
        var dl = after.ignorance - gd.ignorance;
        if (!best || dl > best.dl) best = { id: id, dl: dl, after: after };
      });
      if (best && best.dl > 0) sim = best;
    }
    var simHtml = '';
    if (sim) {
      var sn = A.world.nodes[sim.id], mx = Math.max(gd.ignorance, sim.after.ignorance) || 1;
      var bar = function (val, cls) { return '<span class="gu-sbar ' + cls + '"><i style="width:' + (val / mx * 100).toFixed(1) + '%"></i></span>'; };
      simHtml = '<div class="gu-sim" data-on="false"><p class="gu-sim-q">' + A.zsw('brume') + '<span>Exemple tiré de ' + esc(A.island(d)) + ' : le « ? » <i>' + esc(sn.hint) + '</i></span></p>' +
        '<div class="gu-sim-rows" aria-live="polite">' +
        '<div class="gu-sim-r"><span class="gu-sim-l">Territoires connus</span><b class="gu-sim-v" data-a="' + gd.known + '" data-b="' + sim.after.known + '">' + gd.known + '</b></div>' +
        '<div class="gu-sim-r"><span class="gu-sim-l">Ignorance mesurée</span><b class="gu-sim-v" data-a="' + gd.ignorance + '" data-b="' + sim.after.ignorance + '">' + A.num(gd.ignorance) + '</b>' +
        bar(gd.ignorance, 'gu-sb-a') + bar(sim.after.ignorance, 'gu-sb-b') + '</div></div>' +
        '<button type="button" class="btn btn-s gu-sim-go" aria-pressed="false">Éclairer ce « ? »</button>' +
        '<p class="gu-note gu-sim-why">Ses voisins sortent du brouillard : tu vois soudain leur taille. Plus tu en sais, plus tu mesures ce que tu ignores.</p></div>';
    }
    var ev = M.knowledge.evolution(A.world, A.state, '*');
    var html =
      '<p class="gu-lede">Chaque territoire de ton monde est dans l’une de trois zones. Touche une zone.</p>' +
      '<div class="gu-zwrap"><div class="gu-zones">' + seg('Zone', [['known', Z.known.pic + '<span>Connu</span>'], ['brume', Z.brume.pic + '<span>Brume</span>'], ['fog', Z.fog.pic + '<span>Brouillard</span>']], 'brume', 'gu-zseg') +
      '<div class="gu-zp" aria-live="polite">' + panel('brume') + '</div></div>' +
      sec('Comment on passe d’une zone à l’autre', '<div class="gu-flow" role="img" aria-label="Brouillard, puis brume quand un voisin s’éclaire, puis connu quand tu gagnes une clé">' +
        '<span class="gu-fz">' + A.zsw('fog') + 'Brouillard</span><span class="gu-ft">' + ARROW + '<small>un voisin s’éclaire</small></span>' +
        '<span class="gu-fz">' + A.zsw('brume') + 'Brume</span><span class="gu-ft">' + ARROW + '<small>une clé gagnée</small></span>' +
        '<span class="gu-fz">' + A.zsw('known') + 'Connu</span></div>' +
        (A.has('glimmers') ? '<p class="gu-note">Parfois une lueur perce le brouillard toute seule : un territoire lointain qui mérite ta curiosité.</p>' : '') +
        '<p class="gu-note">Sur une île, une autre brume se lève quand ton personnage marche : elle cache le terrain, pas le savoir. Un lieu vu en marchant s’affiche selon sa zone : nommé s’il est connu, « ? » dans la brume, silhouette fermée sous le brouillard.</p>', 'gu-zflow') + '</div>' +
      '<div class="gu-2">' +
      sec('La jauge d’ignorance', '<p>' + esc(gg.text) + '</p>' + A.map.gaugeBar(gg) + A.map.gaugeKey(gg) +
        '<p class="gu-note">Connu + brume + brouillard = environ ' + A.num(gg.display.total) + ' niches réelles dans ton monde.</p>') +
      (sim ? sec('Pourquoi elle grandit quand tu apprends', simHtml + (ev && ev.deltaIgnorance > 0 ? '<p class="gu-note">' + esc(ev.text) + '</p>' : '')) : '') +
      '</div>';
    return {
      html: html,
      mount: function (b) {
        bindPick(b, '.gu-zseg', function (k) { $('.gu-zp', b).innerHTML = panel(k); });
        var go = $('.gu-sim-go', b);
        if (go) go.onclick = function () {
          var on = go.getAttribute('aria-pressed') !== 'true', box = $('.gu-sim', b);
          go.setAttribute('aria-pressed', String(on)); box.setAttribute('data-on', String(on));
          go.textContent = on ? 'Revenir à maintenant' : 'Éclairer ce « ? »';
          $$('.gu-sim-v', box).forEach(function (x) { x.textContent = A.num(x.getAttribute(on ? 'data-b' : 'data-a')); });
        };
      },
      links: [
        A.has('gauge') && ['Voir ma jauge', function () { A.dlg.close(); A.sheets.gauges(); }, true],
        ['Voir la carte', function () { A.dlg.close(); A.show('map'); }]
      ]
    };
  }

  /* ═════ Chapitre : les quatre clés ═════ */
  var VERIF = { savoir: 'Vérifiée par l’app', faire: 'Étayée par l’analyse de ton fichier', vivre: 'Déclarée, étayée ou certifiée', transmettre: 'Certifiée par la personne aidée' };
  function clesCh() {
    var st = A.prog().stats, ds = dataStats(), ML = A.sheets.MAKE_L || {};
    var whenK = { faire: !A.has('faire') ? 'S’ouvre au niveau 1' : '', transmettre: !A.has('transmit') ? 'S’ouvre au niveau 2' : '' };
    var detail = {
      savoir: '<p><b>' + ds.challenges + ' défis</b> dans le monde : ' + ds.quiz + ' quiz et ' + ds.games + ' mini-jeux.</p><p class="gu-note">Réussi à partir de ' + Math.round(M.keys.QUIZ_PASS * 100) + ' %, soit 3 sur 4, après la ressource « approfondir ».</p>',
      faire: '<p><b>' + ds.make + ' territoires</b> proposent une production :</p><p class="gu-chips">' + Object.keys(ds.makeBy).sort(function (a, b) { return ds.makeBy[b] - ds.makeBy[a]; }).map(function (t) { return '<span class="tag">' + esc(ML[t] || t) + ' · ' + ds.makeBy[t] + '</span>'; }).join('') + '</p><p class="gu-note">Le fichier est analysé dans ton navigateur : distance, dénivelé, tempo, dates.</p>',
      vivre: '<p><b>' + ds.quests + ' quêtes réelles</b>, dont ' + ds.verified + ' vérifiées : ateliers, cours, sorties, courses, clubs.</p><p class="gu-note">Une expérience d’au moins ' + C().LONG_MONTHS + ' mois, restituée en trois questions, compte double.</p>',
      transmettre: '<p><b>Tu aides quelqu’un du niveau juste en dessous</b> : tu attestes son expérience, tu animes, tu rédiges une fiche.</p><p class="gu-note">C’est la personne aidée qui certifie ta clé.</p>'
    };
    function kdHtml(id) { return '<div class="gu-in"><p class="gu-kd-h">' + K.keyIcon(id, { got: true }) + '<b>' + A.KEYL[id] + ' dans ce monde</b></p>' + detail[id] + '</div>'; }
    var cards = K.KEYS.map(function (k) {
      var n = st.keys[k.id] || 0;
      return '<button type="button" class="gu-key" data-k="' + k.id + '" aria-pressed="' + (k.id === 'savoir') + '" style="--kc:' + PK()[k.id] + ';--kt:' + rgba(PK()[k.id], 0.14) + '">' +
        '<span class="gu-key-i">' + K.keyIcon(k.id, { got: true }) + '</span><span class="gu-key-t"><b>' + k.label + '</b><small>' + k.shape + '</small></span>' +
        '<span class="gu-key-h">' + esc(k.how) + '</span><span class="gu-key-v">' + VERIF[k.id] + '</span>' +
        '<span class="gu-key-m">' + (whenK[k.id] ? whenK[k.id] : n ? 'Tu en as ' + n : 'Pas encore') + '</span></button>';
    }).join('');
    var html = '<p class="gu-lede">Une clé gagnée sur un territoire l’éclaire et fait monter ton niveau. Chacune a sa couleur et sa forme. Touche une clé.</p>' +
      '<div class="gu-keys" role="group" aria-label="Les quatre clés">' + cards + '</div>' +
      '<div class="gu-kd" aria-live="polite">' + kdHtml('savoir') + '</div>' +
      '<button type="button" class="btn btn-s gu-mono-b" aria-pressed="false">Voir sans les couleurs</button>' +
      '<p class="gu-note">Sans couleur, la forme suffit : losange, carré, cercle, cœur.</p>';
    return {
      html: html,
      mount: function (b) {
        $$('.gu-key', b).forEach(function (x) { x.onclick = function () { pressed(b, '.gu-key', x); $('.gu-kd', b).innerHTML = kdHtml(x.getAttribute('data-k')); }; });
        var mono = $('.gu-mono-b', b);
        mono.onclick = function () { var on = mono.getAttribute('aria-pressed') !== 'true'; mono.setAttribute('aria-pressed', String(on)); $('.gu-keys', b).classList.toggle('gu-mono', on); mono.textContent = on ? 'Revoir les couleurs' : 'Voir sans les couleurs'; };
      },
      links: [st.islands.length && ['Voir ce qu’il me manque', function () { A.dlg.close(); A.sheets.level(main()); }, true]]
    };
  }

  /* ═════ Chapitre : les niveaux ═════ */
  var COLS = ['savoir', 'faire', 'vivre', 'transmettre'];
  function condOf(x) {
    if (x.known) return { ico: A.zsw('known'), t: x.known + ' connus', l: x.known + ' territoires connus' };
    if (x.vivreCertifie) return { ico: K.trustIcon('certifie'), t: x.vivreCertifie + ' certifié' + (x.vivreCertifie > 1 ? 's' : ''), l: x.vivreCertifie + ' Vivre certifié' + (x.vivreCertifie > 1 ? 's' : '') };
    if (x.vivreEtaye) return { ico: K.trustIcon('etaye'), t: x.vivreEtaye + ' étayé', l: x.vivreEtaye + ' Vivre étayé' };
    return { ico: K.trustIcon('declare'), t: 'déclaratif', l: 'déclaratif accepté' };
  }
  function levelSentence(k) {
    var x = T()[k], parts = COLS.filter(function (c) { return x[c]; }).map(function (c) { return x[c] + ' ' + A.KEYL[c]; });
    var c = condOf(x), minT = Math.max(1, k - C().TIER_OFFSET);
    return '<p><b>Niveau ' + k + ' · ' + esc(x.name) + '</b> : ' + parts.join(', ') + (x.known ? ', et ' + x.known + ' territoires connus' : x.vivreCertifie || x.vivreEtaye ? ', dont au moins ' + c.l : '') + '.</p>' +
      '<p class="gu-note">Clés comptées sur les territoires de palier ' + minT + ' ou plus.' + (k > C().CAP_WITHOUT_PROOF ? ' Il faut une preuve.' : '') + '</p>';
  }
  function niveauxCh() {
    var v = A.view(), d = main(), lvls = v.levels, cur = Math.min(5, (lvls[d] || 0) + 1);
    var me = {};
    A.domains().forEach(function (x) { if (lvls[x]) (me[lvls[x]] = me[lvls[x]] || []).push(x); });
    var head = '<tr><th scope="col">Niveau</th>' + COLS.map(function (c) { return '<th scope="col" class="gu-th-k"><span class="gu-th-i">' + K.keyIcon(c, { got: true }) + '</span><span class="gu-th-l">' + A.KEYL[c] + '</span></th>'; }).join('') + '<th scope="col">Condition</th></tr>';
    var rows = [1, 2, 3, 4, 5].map(function (k) {
      var x = T()[k], c = condOf(x), capped = k > C().CAP_WITHOUT_PROOF;
      return '<tr data-k="' + k + '"' + (k === cur ? ' class="on"' : '') + '><th scope="row"><span class="gu-lv-n">' + k + '</span><span class="gu-lv-t">' + esc(x.name) + '</span>' +
        (me[k] ? '<span class="gu-me">' + me[k].map(function (dd) { return '<i style="--c:' + A.ink(dd) + '">' + esc(A.short(dd)) + '</i>'; }).join('') + '</span>' : '') + '</th>' +
        COLS.map(function (col) {
          var n = x[col] || 0;
          return '<td class="gu-cell" style="--cbg:' + rgba(PK()[col], n ? 0.1 + n * 0.1 : 0) + '"><b>' + n + '</b><span class="gu-pips" aria-hidden="true">' + new Array(n + 1).join('<i style="--kc:' + PK()[col] + '" data-k="' + col + '"></i>') + '</span></td>';
        }).join('') + '<td class="gu-cond' + (capped ? ' gu-proof' : '') + '">' + c.ico + '<span>' + c.t + '</span></td></tr>';
    }).join('');
    var cap = C().CAP_WITHOUT_PROOF;
    function stairs(proof) {
      var out = '';
      [1, 2, 3, 4, 5].forEach(function (k) {
        var h = 16 + k * 16, x = 14 + (k - 1) * 58, off = !proof && k > cap;
        out += '<rect x="' + x + '" y="' + (126 - h) + '" width="50" height="' + h + '" rx="8" fill="' + (off ? 'var(--z-fog)' : 'var(--ui-accent)') + '" fill-opacity="' + (off ? 1 : 0.3 + k * 0.13) + '"' + (off ? ' stroke="var(--z-fog-ink)" stroke-dasharray="4 3"' : '') + '/>' +
          '<text x="' + (x + 25) + '" y="' + (126 - h + 20) + '" text-anchor="middle" font-size="15" font-weight="700" fill="' + (off ? 'var(--ui-fg3)' : k > 2 ? '#fff' : 'var(--ui-fg)') + '">' + k + '</text>';
      });
      if (!proof) { var y = 126 - (16 + cap * 16) - 6; out += '<path d="M8 ' + y + 'H306" stroke="#a3263f" stroke-width="2.4" stroke-dasharray="7 5"/><text x="12" y="' + (y - 8) + '" font-size="13" font-weight="700" fill="#a3263f">plafond</text>'; }
      return svg('0 0 314 132', out, proof ? 'Avec une preuve, les cinq niveaux sont accessibles' : 'Sans preuve, le niveau ' + cap + ' est un plafond', 'gu-stairs');
    }
    var html = '<p class="gu-lede">Chaque domaine a cinq paliers. Pour monter, il faut un panier de clés.</p>' +
      seg('Niveau', [1, 2, 3, 4, 5].map(function (k) { return [k, String(k), 'Niveau ' + k + ', ' + T()[k].name]; }), cur, 'gu-lvseg') +
      '<div class="gu-lvs" aria-live="polite"><div class="gu-in">' + levelSentence(cur) + '</div></div>' +
      '<div class="gu-tw"><table class="gu-mat"><caption class="sr">Seuils de chaque niveau, lus dans le moteur</caption><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>' +
      (Object.keys(me).length ? '<p class="gu-note">Les pastilles montrent où tu en es dans chaque domaine.</p>' : '') +
      sec('Le plafond sans preuve', seg('Preuve', [['sans', 'Sans preuve'], ['avec', 'Avec une preuve']], 'sans', 'gu-capseg') +
        '<div class="gu-cap">' + stairs(false) + '</div>' +
        '<p class="gu-note">Sans aucune expérience étayée ou certifiée, un domaine reste au niveau ' + cap + ', quel que soit le nombre de déclarations. Une seule preuve lève le plafond : tes clés comptent alors toutes.</p>');
    return {
      html: html,
      mount: function (b) {
        bindPick(b, '.gu-lvseg', function (k) {
          $('.gu-lvs', b).innerHTML = '<div class="gu-in">' + levelSentence(+k) + '</div>';
          $$('.gu-mat tbody tr', b).forEach(function (tr) { tr.classList.toggle('on', tr.getAttribute('data-k') === k); });
        });
        bindPick(b, '.gu-capseg', function (x) { $('.gu-cap', b).innerHTML = stairs(x === 'avec'); });
      },
      links: [
        A.prog().stats.islands.length && ['Voir ce qu’il me manque', function () { A.dlg.close(); A.sheets.level(d); }, true],
        ['Voir mon personnage', function () { A.dlg.close(); A.show('me'); }]
      ]
    };
  }

  /* ═════ Chapitre : la confiance ═════ */
  var TRUST_EX = {
    declare: ['Tu dis que tu l’as vécu.', 'Sur l’honneur, sans rien à joindre.'],
    etaye: ['Tu ajoutes une trace.', 'Une photo, un billet, un numéro de dossard, un lien de résultats.'],
    certifie: ['Quelqu’un le confirme.', 'Le QR code de l’hôte, de l’organisateur ou du lieu, ou l’attestation d’un joueur de niveau supérieur.']
  };
  function trustOpens(s) {
    var th = T(), cap = C().CAP_WITHOUT_PROOF, out = [];
    if (s === 'declare') return 'Compte pour monter, mais sans preuve un domaine plafonne au niveau ' + cap + '.';
    for (var k = 1; k < th.length; k++) {
      if (s === 'etaye' && th[k].vivreEtaye) out.push(th[k].vivreEtaye + ' pour le niveau ' + k);
      if (s === 'certifie' && th[k].vivreCertifie) out.push(th[k].vivreCertifie + ' pour le niveau ' + k);
    }
    return (s === 'etaye' ? 'Lève le plafond du niveau ' + cap + '. Il en faut ' : 'Vaut aussi preuve. Il en faut ') + out.join(', ') + '.';
  }
  function confianceCh() {
    var viv = M.core.keysOf(A.state, { type: 'vivre' }).filter(M.core.counts), cnt = { declare: 0, etaye: 0, certifie: 0 };
    viv.forEach(function (k) { cnt[k.trust] = (cnt[k.trust] || 0) + 1; });
    function panel(s) {
      var ex = TRUST_EX[s];
      return '<div class="gu-in gu-tp"><p class="gu-tp-chip">' + K.keyChip('vivre', { got: true, trust: s }) + '</p><p class="gu-ex-t">' + ex[0] + '</p><p>' + ex[1] + '</p>' +
        '<p class="gu-tp-o"><b>Ce que ça ouvre</b>' + trustOpens(s) + '</p></div>';
    }
    var ladder = '<div class="gu-ladder" role="group" aria-label="État de confiance">' + K.TRUST.map(function (t, i) {
      return (i ? '<span class="gu-ld-a" aria-hidden="true">' + ARROW + '<small>' + (i === 1 ? 'ajouter une trace' : 'faire confirmer') + '</small></span>' : '') +
        '<button type="button" class="gu-ld" data-v="' + t.id + '" aria-pressed="' + (t.id === 'etaye') + '">' + K.trustIcon(t.id) + '<span>' + A.cap(t.label) + '</span></button>';
    }).join('') + '</div>';
    var html = '<p class="gu-lede">Une expérience Vivre a trois états de confiance. Touche un état.</p>' + ladder +
      '<div class="gu-tpw" aria-live="polite">' + panel('etaye') + '</div>' +
      (viv.length ? sec('Tes expériences', '<p class="gu-chips">' + K.TRUST.map(function (t) { return '<span class="gu-tc">' + K.trustChip(t.id) + '<b>' + (cnt[t.id] || 0) + '</b></span>'; }).join('') + '</p>') : '') +
      '<p class="gu-note">Les pastilles de confiance se voient aussi sur le profil des autres.</p>';
    var decl = viv.filter(function (k) { return k.trust === 'declare'; })[0];
    return {
      html: html,
      mount: function (b) {
        $$('.gu-ld', b).forEach(function (x) { x.onclick = function () { pressed(b, '.gu-ld', x); $('.gu-tpw', b).innerHTML = panel(x.getAttribute('data-v')); }; });
      },
      links: [A.has('proofs') && decl && A.flows && A.flows.upgrade && ['Étayer « ' + esc(decl.title || A.world.nodes[decl.node].name) + ' »', function () { A.flows.upgrade(decl.id); }, true]]
    };
  }

  /* ═════ Chapitre : village et personnage ═════ */
  function villageCh() {
    var v = A.view(), d = main(), sig = A.world.domains[d].signature, lv = v.levels, animal = A.state.profile.animal || 'renard';
    var vil = A.domains().reduce(function (a, x) { a.e += v.village[x].elements.length; a.m += v.village[x].monuments; return a; }, { e: 0, m: 0 });
    var simNode = A.world.domains[d].nodes.filter(function (id) { return A.world.nodes[id].building; })[0] || A.world.domains[d].nodes[0];
    // Élément de village tel que le moteur le construit pour une expérience simulée
    function element(pl, ut, long) {
      var s2 = Object.assign({}, A.state, { keys: [{ id: 'guide-sim', type: 'vivre', node: simNode, domain: d, trust: 'declare', at: 0, pleasure: pl, utility: ut, long: long, months: long ? C().LONG_MONTHS : 0 }] });
      return M.world.village(A.world, s2, lv)[d].elements[0];
    }
    function vilOut(pl, ut, long) {
      var e = element(pl, ut, long);
      return '<div class="gu-vpic">' + svg('-50 -86 100 94', A.map.elementSvg(e), 'Élément de village : végétation ' + e.growth + ' sur 3, bâtiment de ' + e.floors + ' étage' + (e.floors > 1 ? 's' : '') + (e.monument ? ', avec un monument' : '')) + '</div>' +
        '<p class="gu-vnums"><span>Végétation <b>' + e.growth + '</b> sur 3</span><span>Bâtiment <b>' + e.floors + '</b> sur 3</span>' + (e.monument ? '<span><b>Monument</b></span>' : '') + '</p>';
    }
    function avOut(dd, st) {
      var stages = {}; stages[dd] = st;
      var s = A.world.domains[dd].signature[st - 1] || {};
      return '<div class="gu-av">' + K.avatar({ animal: animal, stages: stages, idle: false, title: 'Ton personnage avec ' + (s.name || 'son objet') }) + '</div>' +
        '<p class="gu-ex-t">' + esc(s.name || '') + '</p><p class="gu-ex-s">Stade ' + st + ' sur 5 · niveau ' + st + ' en ' + esc(A.domName(dd).toLowerCase()) + '</p>';
    }
    function strip(dd, st) {
      var icons = K.SIGNATURE_ICONS[dd] || [];
      return '<div class="gu-strip" role="group" aria-label="Stades de l’objet signature">' + [1, 2, 3, 4, 5].map(function (k) {
        var s = A.world.domains[dd].signature[k - 1] || {};
        return '<button type="button" data-s="' + k + '" aria-pressed="' + (k === st) + '" aria-label="Stade ' + k + ' : ' + esc(s.name || '') + ((lv[dd] || 0) === k ? ', ton stade actuel' : '') + '">' +
          (icons[k - 1] ? K.itemIcon(icons[k - 1]) : '') + '<b>' + k + '</b>' + ((lv[dd] || 0) === k ? '<i class="gu-you">toi</i>' : '') + '</button>';
      }).join('') + '</div>';
    }
    var st0 = Math.max(1, lv[d] || 1);
    var html = '<p class="gu-lede">Ce que tu vis pour de vrai fait grandir deux choses : ton village et ton personnage.</p>' +
      '<div class="gu-2">' +
      sec('Ton village', '<p>Chaque expérience vécue ou production pose un élément sur ton île natale. Bouge les curseurs.</p>' +
        '<div class="gu-vil"><div class="gu-vout" aria-live="polite">' + vilOut(3, 3, false) + '</div><div class="gu-vctl">' +
        '<label class="lab" for="gu-pl">Plaisir <output id="gu-pl-o">3</output> sur 5</label><input type="range" class="gu-range" id="gu-pl" min="1" max="5" step="1" value="3">' +
        '<label class="lab" for="gu-ut">Utilité <output id="gu-ut-o">3</output> sur 5</label><input type="range" class="gu-range" id="gu-ut" min="1" max="5" step="1" value="3">' +
        '<label class="gu-chk"><input type="checkbox" id="gu-long"><span>Une expérience d’au moins ' + C().LONG_MONTHS + ' mois</span></label></div></div>' +
        '<p class="gu-note">Le plaisir fait pousser et colore, l’utilité construit, une expérience longue érige un monument.' + (vil.e ? ' Ton village compte ' + plural(vil.e, 'élément') + (vil.m ? ' et ' + plural(vil.m, 'monument') : '') + '.' : '') + '</p>') +
      sec('Ton personnage', '<p>L’objet signature de chaque domaine suit ton niveau, en cinq stades.</p>' +
        (A.domains().length > 1 ? seg('Domaine', A.domains().map(function (x) { return [x, esc(A.short(x))]; }), d, 'gu-dseg') : '') +
        '<div class="gu-avw" aria-live="polite">' + avOut(d, st0) + '</div><div class="gu-stripw">' + strip(d, st0) + '</div>' +
        '<p class="gu-note">Certaines clés Vivre ou Faire ajoutent aussi un accessoire lié au territoire' + (v.avatar.items.length ? ' : tu en as ' + v.avatar.items.length : '') + '.</p>') +
      '</div>';
    var curD = d;
    return {
      html: html,
      mount: function (b) {
        var pl = $('#gu-pl', b), ut = $('#gu-ut', b), lg = $('#gu-long', b);
        var upd = function () { $('#gu-pl-o', b).textContent = pl.value; $('#gu-ut-o', b).textContent = ut.value; $('.gu-vout', b).innerHTML = vilOut(+pl.value, +ut.value, lg.checked); };
        pl.oninput = upd; ut.oninput = upd; lg.onchange = upd;
        var bindStrip = function () {
          $$('.gu-strip button', b).forEach(function (x) { x.onclick = function () { pressed(b, '.gu-strip button', x); $('.gu-avw', b).innerHTML = avOut(curD, +x.getAttribute('data-s')); }; });
        };
        bindStrip();
        bindPick(b, '.gu-dseg', function (dd) { curD = dd; var s = Math.max(1, lv[dd] || 1); $('.gu-avw', b).innerHTML = avOut(dd, s); $('.gu-stripw', b).innerHTML = strip(dd, s); bindStrip(); });
      },
      links: [
        A.has('village') && ['Voir mon village', function () { A.dlg.close(); A.show('village'); }, true],
        ['Voir mon personnage', function () { A.dlg.close(); A.show('me'); }]
      ]
    };
  }

  /* ═════ Chapitre : salles et habitants ═════ */
  function sallesCh() {
    var v = A.view(), ds = A.domains(), nFict = A.world.residents.filter(function (r) { return r.fictional; }).length;
    var sel = { d: main(), t: 1 };
    var open = (v.rooms[sel.d] || []).filter(function (r) { return r.open; });
    if (open.length) sel.t = open[open.length - 1].tier;
    function room(d, t) { return (v.rooms[d] || []).filter(function (r) { return r.tier === t; })[0]; }
    function count(d, t) { return M.residents.inRoom(A.world, d, t).length; }
    var grid = '<div class="gu-rooms" role="group" aria-label="Salles par domaine et par palier">' + ds.map(function (d) {
      return '<div class="gu-rrow"><span class="gu-rd" style="--c:' + A.ink(d) + '">' + esc(A.short(d)) + ' <small>niveau ' + (v.levels[d] || 0) + '</small></span><div class="gu-rcells">' + [1, 2, 3, 4, 5].map(function (t) {
        var r = room(d, t); if (!r) return '<span></span>';
        var n = count(d, t);
        return '<button type="button" class="gu-rc' + (r.open ? ' is-open' : '') + '" data-d="' + d + '" data-t="' + t + '" aria-pressed="' + (d === sel.d && t === sel.t) + '" aria-label="' + esc(r.name) + ', palier ' + t + ', ' + (r.open ? 'ouverte' : 'fermée') + ', ' + plural(n, 'habitant') + '" style="--c:' + A.ink(d) + '">' +
          '<b>P' + t + '</b><small>' + (r.open ? A.ICO.door : '') + n + '</small></button>';
      }).join('') + '</div></div>';
    }).join('') + '</div>';
    function preview(d, t) {
      var r = room(d, t), res = M.residents.inRoom(A.world, d, t);
      var scene = K.room({ domain: d, tier: t, name: r.name, residents: res.map(function (x) { return { id: x.id, animal: x.animal, stages: x.levels, name: x.name }; }) });
      return '<div class="gu-in gu-rp"><div class="gu-rpic">' + scene.svg + '</div><div><p class="gu-ex-t">' + esc(r.name) + '</p><p class="gu-ex-s">' + esc(A.island(d)) + ' · palier ' + t + ' · ' +
        (r.open ? 'ouverte' : 's’ouvre au niveau ' + t) + '</p>' + (r.desc ? '<p>' + esc(r.desc) + '</p>' : '') +
        '<p class="gu-note">' + (res.length ? plural(res.length, 'habitant') + ' de ce palier <span class="fict">fictifs</span>' : 'Personne pour l’instant.') + '</p></div></div>';
    }
    function tidy(b) { $$('.gu-rpic .mk-resident', b).forEach(function (g) { g.removeAttribute('tabindex'); g.removeAttribute('role'); g.removeAttribute('aria-label'); }); }
    // Règle n → n-1, lue dans le moteur (M.keys.canTransmit, M.keys.canAttest)
    function nrule(n) {
      var help = [], att = [];
      for (var l = 0; l <= 5; l++) { if (M.keys.canTransmit(n, l)) help.push(l); if (M.keys.canAttest(l, n)) att.push(l); }
      return '<div class="gu-steps" role="group" aria-label="Choisir ton niveau">' + [1, 2, 3, 4, 5].map(function (l) {
        var c = l === n ? 'me' : help.indexOf(l) >= 0 ? 'help' : att.indexOf(l) >= 0 ? 'att' : '', t = c === 'me' ? 'toi' : c === 'help' ? 'tu aides' : c === 'att' ? 'atteste' : '';
        return '<button type="button" class="gu-st ' + c + '" data-l="' + l + '" aria-pressed="' + (l === n) + '" aria-label="Niveau ' + l + (t ? ' : ' + t : '') + '"><b>' + l + '</b><small>' + t + '</small></button>';
      }).join('') + '</div><div class="gu-in" aria-live="polite">' +
        '<p class="gu-kv">' + K.keyIcon('transmettre', { got: true }) + '<span>' + (help.length ? 'Tu aides le niveau ' + help.join(', ') + ' : clé Transmettre, certifiée par la personne aidée.' : 'Au niveau 1, personne en dessous : c’est toi qu’on aide.') + '</span></p>' +
        '<p class="gu-kv">' + K.trustIcon('certifie') + '<span>' + (att.length ? 'Un joueur de niveau ' + att[0] + (att.length > 1 ? ' ou plus' : '') + ' peut certifier tes expériences.' : 'Au niveau 5, tu es référent : c’est toi qui atteste.') + '</span></p></div>';
    }
    var myL = Math.max(1, Math.min(5, v.levels[sel.d] || 2));
    var html = '<p class="gu-lede">Chaque niveau ouvre une salle sur l’île du domaine, où passent celles et ceux qui en sont au même point.</p>' +
      grid + '<p class="gu-note gu-rleg"><span><span class="gu-rl is-open"></span> ouverte</span><span><span class="gu-rl"></span> pas encore</span><span>le chiffre : habitants du palier</span></p><div class="gu-rpw" aria-live="polite">' + preview(sel.d, sel.t) + '</div>' +
      '<div class="gu-2">' +
      sec('Les habitants', '<p>' + plural(nFict, 'habitant') + ' peuplent les salles. Ils sont <span class="fict">fictifs</span> et signalés comme tels.</p><p>Touche-en un pour lire son parcours et visiter son monde, en lecture seule.</p>') +
      sec('La règle n → n-1', '<p>On aide celles et ceux du niveau juste en dessous. Touche ton niveau.</p>' +
        '<div class="gu-nr">' + nrule(myL) + '</div>') +
      '</div>';
    return {
      html: html,
      mount: function (b) {
        tidy(b);
        $$('.gu-rc', b).forEach(function (x) { x.onclick = function () { pressed(b, '.gu-rc', x); sel.d = x.getAttribute('data-d'); sel.t = +x.getAttribute('data-t'); $('.gu-rpw', b).innerHTML = preview(sel.d, sel.t); tidy(b); }; });
        var bindN = function () { $$('.gu-st', b).forEach(function (x) { x.onclick = function () { var l = x.getAttribute('data-l'); $('.gu-nr', b).innerHTML = nrule(+l); bindN(); var y = $('.gu-st[data-l="' + l + '"]', b); if (y) y.focus(); }; }); };
        bindN();
      },
      links: [
        A.has('rooms') && ['Ouvrir mes salles', function () { A.dlg.close(); var r = room(sel.d, sel.t); if (r && r.open && A.openRoom) A.openRoom(sel.d, sel.t); else A.show('rooms'); }, true]
      ]
    };
  }

  /* ═════ Chapitre : les règles du jeu ═════ */
  function rulesCh() {
    var ds = dataStats(), c = C();
    var ico = {
      buy: '<circle cx="24" cy="24" r="13" fill="#fff4d6" stroke="#b07d00" stroke-width="2.2"/><path d="M24 17v14M20 20.5c0-2 1.8-3 4-3s4 1 4 3-2 2.7-4 3.3-4 1.4-4 3.4 1.8 3 4 3 4-1 4-3" fill="none" stroke="#b07d00" stroke-width="2"/><path d="M8 40L40 8" stroke="#a3263f" stroke-width="3" stroke-linecap="round"/>',
      farm: '<path d="M14 18a12 12 0 0 1 21-3M34 30a12 12 0 0 1-21 3" fill="none" stroke="var(--ui-accent)" stroke-width="2.6" stroke-linecap="round"/><path d="M35 8v7h-7M13 40v-7h7" fill="none" stroke="var(--ui-accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 40L40 8" stroke="#a3263f" stroke-width="3" stroke-linecap="round"/>',
      rank: '<rect x="18" y="16" width="12" height="22" rx="2" fill="#efeafd" stroke="var(--ui-fg2)" stroke-width="2"/><rect x="6" y="24" width="12" height="14" rx="2" fill="#efeafd" stroke="var(--ui-fg2)" stroke-width="2"/><rect x="30" y="28" width="12" height="10" rx="2" fill="#efeafd" stroke="var(--ui-fg2)" stroke-width="2"/><path d="M8 40L40 8" stroke="#a3263f" stroke-width="3" stroke-linecap="round"/>',
      real: '<path d="M6 36h36" stroke="var(--ui-fg2)" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="30" r="10" fill="#ffe7a6" stroke="#b07d00" stroke-width="2"/><path d="M24 12v4M10 30H6M42 30h-4M14 20l2.5 2.5M34 20l-2.5 2.5" stroke="#b07d00" stroke-width="2.2" stroke-linecap="round"/>'
    };
    var R = [
      ['buy', 'Rien ne s’achète', 'Aucune clé, aucun niveau, aucun objet n’est à vendre. Seul ce que tu vis compte.'],
      ['farm', 'Rien ne se farme', 'Une clé Savoir et une clé Faire par territoire, au plus ' + c.VIVRE_MAX_PER_NODE + ' Vivre comptées par territoire, et un plafond au niveau ' + c.CAP_WITHOUT_PROOF + ' sans preuve.'],
      ['rank', 'Pas de classement', 'Tu te mesures à ta propre carte, jamais aux autres. Les salles servent à se rencontrer, pas à se comparer.'],
      ['real', 'Le jeu se termine dans la vraie vie', ds.verified + ' quêtes réelles et vérifiées t’attendent dehors : ateliers, courses, clubs, lieux. Le but, c’est d’y aller.']
    ];
    var html = '<p class="gu-lede">Quatre règles tiennent le jeu.</p><div class="gu-rules">' + R.map(function (r) {
      return '<div class="gu-rule">' + svg('0 0 48 48', ico[r[0]], null, 'gu-rule-i') + '<div><h3>' + r[1] + '</h3><p>' + r[2] + '</p></div></div>';
    }).join('') + '</div>' +
      sec('Ce qui est réel, ce qui est simulé', '<table class="gu-cmp"><caption class="sr">Ce qui est réel et ce qui est simulé dans ce prototype</caption><tbody>' +
        '<tr><th scope="row">Ressources et quêtes</th><td><span class="pill ok">' + A.ICO.check + 'réelles</span> ' + ds.verified + ' quêtes vérifiées sur ' + ds.quests + '</td></tr>' +
        '<tr><th scope="row">Habitants des salles</th><td><span class="fict">fictifs</span> signalés partout</td></tr>' +
        '<tr><th scope="row">QR d’hôte et attestations</th><td><span class="tag">simulés</span> dans ce prototype</td></tr></tbody></table>');
    return { html: html, mount: function () {}, links: [A.has('reco') && ['Voir ce que je pourrais vivre', function () { A.dlg.close(); A.show('reco'); }, true]] };
  }

  /* ═════ Chapitre : comment ça marche ═════ */
  var OUT = {
    perso: ['Ton personnage', 'L’objet signature suit ton niveau, des accessoires s’ajoutent.', 'village'],
    village: ['Ton village', 'Chaque expérience pose un élément ; le plaisir le fait pousser, l’utilité le construit.', 'village'],
    carte: ['La carte', 'Le brouillard recule, les îles s’éclairent, une salle s’ouvre à chaque niveau.', 'zones']
  };
  function commentCh() {
    var outIco = {
      perso: K.animalIcon(A.state.profile.animal || 'renard'),
      village: svg('-30 -50 60 56', K.village({ kind: 'utilite', level: 2, domain: 'home' })),
      carte: svg('-40 -46 80 56', K.node({ zone: 'known', domain: main() }) + '<g transform="translate(26 4) scale(.7)">' + K.node({ zone: 'conscious', domain: main() }) + '</g>')
    };
    function out(k) { var o = OUT[k]; return '<div class="gu-in"><p class="gu-ex-t">' + o[0] + '</p><p>' + o[1] + '</p><button type="button" class="link" data-ch="' + o[2] + '">Lire le chapitre</button></div>'; }
    var html = '<ol class="gu-vision"><li><b>Mesurer son ignorance.</b> On ne sait pas ce qu’on ignore : le jeu en montre la taille, sans en dévoiler le contenu.</li>' +
      '<li><b>Vivre fait grandir.</b> Ce que tu vis pour de vrai fait grandir ton personnage, ton village et ta carte.</li>' +
      '<li><b>Les niveaux se méritent.</b> Avec des preuves contrôlables : déclarer ne suffit jamais au-delà du niveau ' + C().CAP_WITHOUT_PROOF + '.</li></ol>' +
      '<div class="gu-schema" role="group" aria-label="Schéma : vivre donne des clés, les clés font grandir personnage, village et carte">' +
      '<div class="gu-sn gu-sn-v">' + K.keyIcon('vivre', { got: true }) + '<b>Vivre</b><small>pour de vrai</small></div>' +
      '<span class="gu-sa">' + ARROW + '</span>' +
      '<div class="gu-sn gu-sn-k"><span class="gu-sk">' + K.KEYS.map(function (k) { return K.keyIcon(k.id, { got: true }); }).join('') + '</span><b>4 clés</b><small>sur les territoires</small></div>' +
      '<span class="gu-sa">' + ARROW + '</span>' +
      '<div class="gu-so">' + Object.keys(OUT).map(function (k, i) { return '<button type="button" class="gu-sn gu-sob" data-o="' + k + '" aria-pressed="' + (i === 0) + '">' + '<span class="gu-soi">' + outIco[k] + '</span><b>' + OUT[k][0] + '</b></button>'; }).join('') + '</div></div>' +
      '<div class="gu-sop" aria-live="polite">' + out('perso') + '</div>';
    return {
      html: html,
      mount: function (b) {
        var bindLink = function () { $$('[data-ch]', b).forEach(function (x) { x.onclick = function () { render(x.getAttribute('data-ch')); }; }); };
        $$('.gu-sob', b).forEach(function (x) { x.onclick = function () { pressed(b, '.gu-sob', x); $('.gu-sop', b).innerHTML = out(x.getAttribute('data-o')); bindLink(); }; });
        bindLink();
      },
      links: []
    };
  }

  var BUILD = { zones: zonesCh, cles: clesCh, niveaux: niveauxCh, confiance: confianceCh, village: villageCh, salles: sallesCh, regles: rulesCh, comment: commentCh };

  /* ───── sommaire ───── */
  function card(c, later) {
    var read = A.seen('guide:' + c.id);
    return '<button type="button" class="gu-card' + (later ? ' is-later' : '') + '" data-ch="' + c.id + '">' +
      '<span class="gu-card-i">' + ill(c.id) + '</span><span class="gu-card-t"><b>' + c.title + '</b><small>' + (later ? c.later : c.sum) + '</small></span>' +
      (read ? '<span class="gu-read">' + A.ICO.check + 'Lu</span>' : '') + '</button>';
  }
  function homeHtml() {
    var now = CH.filter(function (c) { return !isLater(c.id) && !c.curious; }), cur = CH.filter(function (c) { return !isLater(c.id) && c.curious; }), later = CH.filter(function (c) { return isLater(c.id); });
    var read = CH.filter(function (c) { return A.seen('guide:' + c.id); }).length;
    var tuto = A.tutorial && typeof A.tutorial.restart === 'function';
    return '<div class="gu-home gu-in"><p class="gu-lede">Tout pour lire ton monde. Touche un chapitre.</p>' +
      (read ? '<p class="gu-prog">' + read + ' sur ' + CH.length + ' lus</p>' : '') +
      '<h3 class="gu-gh">L’essentiel</h3><div class="gu-cards">' + now.map(function (c) { return card(c); }).join('') + '</div>' +
      (cur.length ? '<h3 class="gu-gh">Pour les curieux</h3><div class="gu-cards">' + cur.map(function (c) { return card(c); }).join('') + '</div>' : '') +
      (later.length ? '<h3 class="gu-gh">Plus tard dans ton aventure</h3><p class="gu-note">Lisibles dès maintenant, utiles un peu plus loin.</p><div class="gu-cards gu-later">' + later.map(function (c) { return card(c, true); }).join('') + '</div>' : '') +
      (tuto ? '<div class="gu-tuto"><button type="button" class="btn" id="gu-tuto">' + A.ICO.refresh + 'Rejouer le tutoriel</button></div>' : '') + '</div>';
  }
  function bindHome(b) {
    var cards = $$('.gu-card', b);
    cards.forEach(function (x, i) {
      x.onclick = function () { render(x.getAttribute('data-ch')); };
      // Flèches : passer d'une carte à l'autre (ordre de lecture)
      x.onkeydown = function (e) {
        var dlt = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (e.key === 'Home') dlt = -i; if (e.key === 'End') dlt = cards.length - 1 - i;
        if (dlt === undefined) return;
        var t = cards[Math.max(0, Math.min(cards.length - 1, i + dlt))]; if (t) { e.preventDefault(); t.focus(); }
      };
    });
    var tb = $('#gu-tuto', b);
    if (tb) tb.onclick = function () { A.dlg.close(true); A.tutorial.restart(); };
  }

  /* ───── rendu dans le dialogue ───── */
  var cur = null;
  function mine() { var el = $('#dlg'); return !!(el && !el.hidden && el.classList.contains('dlg-guide')); }
  function render(id) {
    var el = $('#dlg'); if (!el) return;
    var from = cur, c = id ? byId(id) : null;
    cur = c ? c.id : null;
    var t = $('#dlg-title', el), k = $('.dlg-ht .kicker', el), b = $('#dlg-b', el), f = $('#dlg-f', el), back = $('.dlg-back', el);
    if (!c) {
      k.textContent = 'Guide du jeu'; t.textContent = 'Le guide';
      if (back) back.hidden = true;
      b.innerHTML = homeHtml(); f.innerHTML = '';
      bindHome(b);
      b.scrollTop = 0;
      var target = from && $('.gu-card[data-ch="' + from + '"]', b);
      setTimeout(function () { if (!mine()) return; if (target) target.focus(); else t.focus({ preventScroll: true }); }, 70);
      return;
    }
    var i = CH.indexOf(c), ch = BUILD[c.id](), later = isLater(c.id);
    k.textContent = 'Guide du jeu · ' + (i + 1) + ' sur ' + CH.length; t.textContent = c.title;
    if (back) { back.hidden = false; back.setAttribute('aria-label', 'Revenir au sommaire'); }
    var links = (ch.links || []).filter(Boolean);
    b.innerHTML = '<article class="gu-ch gu-ch-' + c.id + ' gu-in">' +
      (later ? '<p class="gu-later-n">' + A.ICO.spark + '<span><b>Plus tard dans ton aventure.</b> ' + c.later + '</span></p>' : '') + ch.html +
      (links.length ? '<div class="gu-links">' + links.map(function (l, j) { return '<button type="button" class="btn' + (l[2] ? ' btn-p' : '') + '" data-l="' + j + '">' + l[0] + '</button>'; }).join('') + '</div>' : '') +
      '</article>';
    var prev = CH[i - 1], next = CH[i + 1];
    f.innerHTML = '<button type="button" class="btn gu-nav" id="gu-prev"' + (prev ? ' aria-label="Chapitre précédent : ' + esc(prev.title) + '"' : ' disabled') + '>' + A.ICO.back + '<span class="gu-nav-w">Précédent</span><span class="gu-nav-t">' + (prev ? prev.title : 'Début') + '</span></button>' +
      '<button type="button" class="btn gu-nav gu-nav-n" id="gu-next" aria-label="' + (next ? 'Chapitre suivant : ' + esc(next.title) : 'Revenir au sommaire') + '"><span class="gu-nav-w">' + (next ? 'Suivant' : 'Sommaire') + '</span><span class="gu-nav-t">' + (next ? next.title : 'Sommaire') + '</span>' + A.ICO.next + '</button>';
    if (prev) $('#gu-prev', f).onclick = function () { render(prev.id); };
    $('#gu-next', f).onclick = function () { render(next ? next.id : null); };
    $$('[data-l]', b).forEach(function (x) { x.onclick = function () { links[+x.getAttribute('data-l')][1](); }; });
    try { ch.mount(b); } catch (e) { if (window.console) console.warn('guide', c.id, e); }
    b.scrollTop = 0;
    setTimeout(function () { if (mine() && cur === c.id) t.focus({ preventScroll: true }); }, 70);
    A.markSeen('guide:' + c.id);
  }
  function open(id) {
    id = resolve(id);
    if (!mine()) {
      A.closeSheet();
      A.dlg.open({ wide: true, cls: 'dlg-guide', kicker: 'Guide du jeu', title: 'Le guide', body: '', back: function () { render(null); }, onClose: function () { cur = null; } });
    }
    render(id);
  }

  A.guide = {
    open: open,
    close: function () { if (mine()) A.dlg.close(); },
    chapters: CH.map(function (c) { return { id: c.id, title: c.title, feature: c.feature }; }),
    forFeature: function (f) { return FOR[f] || null; },
    isLater: isLater,
    get current() { return mine() ? cur : undefined; }
  };
})();
