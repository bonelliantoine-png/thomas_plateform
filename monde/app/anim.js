/* Monde des possibles · proto jouable · anim.js
 * Chorégraphie des déblocages à partir du journal d'événements du moteur :
 * clés, territoire éclairé, brume qui recule et silhouettes, jauge et sa phrase, village qui pousse,
 * accessoire, niveau, objet signature (avant, après), salle qui s'ouvre. Mouvement réduit : tout s'applique d'un coup. */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc;
  var AN = A.anim = { busy: false };
  var queue = Promise.resolve();

  function by(evs, t) { return evs.filter(function (e) { return e.type === t; }); }
  function card(html, cls, ms) {
    $$('.stagecard').forEach(function (c) { if (c.parentNode) c.parentNode.removeChild(c); });   // une seule carte à la fois
    var el = document.createElement('div'); el.className = 'stagecard ' + (cls || ''); el.setAttribute('role', 'status'); el.innerHTML = html;
    document.body.appendChild(el); requestAnimationFrame(function () { el.classList.add('on'); });
    var kill = function () { el.classList.remove('on'); setTimeout(function () { el.remove(); if (A.companion) A.companion.update(); }, 450); };
    el.addEventListener('click', kill);
    setTimeout(kill, ms || 3600);
    return el;
  }
  AN.card = card;
  AN.deltaText = function (before, after) {
    var g0 = before.gauges.global, g1 = after.gauges.global, bits = [];
    var dk = g1.known - g0.known, dc = Object.keys(after.zones).filter(function (id) { return after.zones[id] === 'conscious' && before.zones[id] === 'unconscious'; }).length, du = g0.display.unconscious - g1.display.unconscious;
    if (dk) bits.push('+' + dk + ' connu' + (dk > 1 ? 's' : ''));
    if (dc) bits.push(dc + (dc > 1 ? ' silhouettes sortent' : ' silhouette sort') + ' de la brume');
    if (du > 0) bits.push(A.num(du) + ' niches quittent le brouillard');
    return bits.join(' · ');
  };

  AN.play = function (r, o) { queue = queue.then(function () { return run(r.events || [], o || {}); }).catch(function (e) { AN.busy = false; console.warn(e); A.refresh(); }); return queue; };

  function run(evs, o) {
    var before = o.before || A.view(), after = A.view();
    if (!evs.length) { A.refresh(); setTimeout(function () { A.present(); }, 600); return Promise.resolve(); }
    var gains = by(evs, 'key-gain'), ups = by(evs, 'trust-upgrade'), unl = by(evs, 'unlock-node'), rec = [];
    by(evs, 'fog-recede').forEach(function (e) { rec = rec.concat(e.nodes); });
    var vil = by(evs, 'village-grow').concat(by(evs, 'monument-raise')).concat(by(evs, 'village-upgrade')), items = by(evs, 'item-unlock'), lvs = by(evs, 'level-up'), stg = by(evs, 'avatar-stage').filter(function (e) { return e.to > e.from; }), rooms = by(evs, 'room-open');
    var delta = AN.deltaText(before, after);
    var quick = A.RM.matches || A.fast;
    var mapNeeded = unl.length || rec.length || vil.length;
    AN.busy = true;
    A.closeSheet();
    if (mapNeeded && A.current !== 'map') A.show('map');
    var MP = A.map, chain = Promise.resolve();
    function step(fn, ms) { chain = chain.then(function () { var x = fn(); return A.sleep(quick ? 0 : ms || 0).then(function () { return x; }); }); }
    // 1. clés gagnées et confiance
    var chips = gains.map(function (e) { return K.keyChip(e.key.type, { got: e.key.counts !== false, trust: e.key.trust }); }).concat(ups.map(function (e) { return K.keyChip(e.key.type, { got: true, trust: e.to }); }));
    if (chips.length) step(function () {
      var nd = o.node && A.world.nodes[o.node], known = nd && A.view().zones[nd.id] === 'known';
      A.toast('<div class="toast-k">' + (gains.length ? (gains.length > 1 ? 'Clés obtenues' : 'Clé obtenue') : 'Confiance renforcée') + '</div>' + (known ? '<div class="toast-t">' + esc(nd.name) + '</div>' : '') + '<div class="chips">' + chips.join('') + '</div>' +
        (nd ? '<div class="row"><button class="btn btn-s" data-act="back">Revoir le territoire</button></div>' : ''), { ms: 9000, actions: { back: function () { A.show('map'); A.sheets.node(nd.id); } } });
    }, 300);
    // 2. territoires éclairés
    unl.slice(0, 3).forEach(function (e, i) {
      step(function () { if (!quick) MP.flyToNode(e.node, 2.5); }, i ? 500 : 950);
      step(function () { MP.setZone(e.node, 'known'); var p = MP.pos(e.node); if (p) MP.burst(p.p, A.ink(p.d)); A.Snd.chime(4); A.say('Territoire éclairé : ' + e.name); }, 1000);
    });
    unl.slice(3).forEach(function (e) { step(function () { MP.setZone(e.node, 'known', { instant: quick }); }, 0); });
    if (!unl.length && o.node && A.view().zones[o.node] === 'known' && mapNeeded) step(function () { MP.refreshKnownMarker(o.node); }, 0);
    // 3. la brume recule : des silhouettes apparaissent
    if (rec.length) step(function () {
      rec.forEach(function (x, i) { setTimeout(function () { MP.setZone(x.id, 'conscious'); }, quick ? 0 : 150 + i * 260); });
      var gl = rec.filter(function (x) { return x.glimmer; });
      if (gl.length) A.toast('<div class="toast-k">Une lueur</div><div class="toast-t">Quelque chose brille au loin dans le brouillard</div>');
    }, 900 + Math.min(rec.length, 6) * 200);
    // 4. jauge d'ignorance
    step(function () { MP.renderLabels(); MP.renderBridges(); MP.gauge(delta); if (delta) A.say(delta); }, delta ? 1400 : 200);
    // 5. village
    if (vil.length) {
      step(function () { if (!quick) MP.flyToVillage(); }, 1000);
      step(function () {
        var ids = vil.map(function (e) { return e.element.id; });
        MP.renderVillage(ids); A.Snd.grow();
        if (MP.level() === 'world') vil.slice(0, 3).forEach(function (e) { MP.burst(MP.villagePos(e.element.id), A.ink(e.domain)); });
        var g = by(evs, 'village-grow')[0], mo = by(evs, 'monument-raise')[0];
        if (mo) A.toast('<div class="toast-k">Monument · expérience longue</div><div class="toast-t">' + esc(mo.element.name) + ' s’élève dans ton village</div>');
        else if (g) A.toast('<div class="toast-k">Ton village grandit</div><div class="toast-t">' + esc(g.element.name) + '</div><div class="note">plaisir ' + Math.round(g.element.pleasure) + ' sur 5, utilité ' + Math.round(g.element.utility) + ' sur 5</div>');
      }, 1500);
    }
    // 6. accessoires
    items.forEach(function (e) { step(function () { A.toast('<div class="toast-k">Accessoire débloqué · ' + esc(K.SLOT_LABELS[e.item.slot] || e.item.slot) + '</div><div class="toast-t">' + esc(e.item.name) + '</div>'); }, 600); });
    // 7. niveau
    lvs.forEach(function (e) {
      step(function () {
        A.Snd.level();
        card('<div class="sc-k">' + esc(A.island(e.domain)) + '</div><div class="sc-t">Niveau ' + e.to + ' · ' + esc(e.name) + '</div><div class="lvbar mini" aria-hidden="true">' + [1, 2, 3, 4, 5].map(function (k) { return '<span class="' + (k <= e.to ? 'on' : '') + '"><b>' + k + '</b></span>'; }).join('') + '</div>', 'level', 3400);
        A.say('Niveau ' + e.to + ' atteint en ' + A.short(e.domain));
      }, 2900);
    });
    // 8. objet signature : avant, après
    stg.forEach(function (e) {
      step(function () {
        var oldS = Object.assign({}, before.levels), newS = Object.assign({}, before.levels); newS[e.domain] = e.to;
        var an = A.state.profile.animal, el = card('<div class="sig-av">' + K.avatar({ animal: an, stages: oldS, idle: false }).replace('mk-avatar-svg', 'mk-avatar-svg old') + K.avatar({ animal: an, stages: newS }).replace('mk-avatar-svg', 'mk-avatar-svg new') + '</div>' +
          '<div><div class="sc-k">Objet signature · ' + esc(A.short(e.domain)) + ' · stade ' + e.to + '</div><div class="sc-t">' + esc(e.object ? e.object.name : '') + '</div>' + (e.object && e.object.desc ? '<div class="note">' + esc(e.object.desc) + '</div>' : '') + '</div>', 'sig', 4600);
        setTimeout(function () { el.classList.add('swap'); A.Snd.chime(3); }, quick ? 0 : 800);
        var mav = $('#mapav'); if (mav) MP.renderVillage();
      }, 2600);
    });
    // 9. salles
    rooms.forEach(function (e) {
      step(function () {
        MP.renderRooms();
        A.toast('<div class="toast-k">Une salle s’ouvre · palier ' + e.tier + '</div><div class="toast-t">' + esc(e.room.name) + '</div><div class="note">' + A.plural(e.residents.length, 'habitant') + ' de ce palier y passent.</div><div class="row"><button class="btn btn-s btn-p" data-act="go">' + A.ICO.door + 'Entrer</button></div>',
          { ms: 7000, actions: { go: function () { A.openRoom(e.domain, e.tier); } } });
      }, 800);
    });
    return chain.then(function () {
      AN.busy = false;
      A.refresh();
      // v2 : fin des premiers pas, puis au plus une micro-présentation (après la dernière notification)
      if (A.companion) A.companion.check();
      setTimeout(function () { if (!A.present()) setTimeout(function () { A.present(); }, 4600); }, 900);
    });
  }
})();
