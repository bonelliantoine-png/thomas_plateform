/* Monde des possibles · proto jouable · rooms.js
 * Salles v2 de chaque palier (objets à toucher, habitants qui parlent, quêtes du moment, aperçu depuis la brume),
 * profil d'un habitant fictif, visite de son monde en lecture seule. */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc, f = A.f;

  /* ═════ Salles v2 ═════
   * Une salle par palier et par domaine : scène (MondeKit.room), phrase d'ambiance, objets à toucher posés sur la scène
   * (data/rooms.json, fusionné par le moteur dans world.domains[d].rooms), habitants qui parlent, tableau des quêtes
   * du moment, ce qui s'y débloque. Salle non atteinte : aperçu depuis la brume (scène voilée, silhouettes, teaser,
   * ce qu'il faut pour l'ouvrir). Navigation : domaine (liste compacte) et frise des 5 paliers vers la profondeur. */
  var room = { domain: null, tier: 1 }, said = {}, bubble = null;
  var KIND = { atelier: 'Atelier', cours: 'Cours', sortie: 'Sortie', course: 'Course', club: 'Club', evenement: 'Événement', stage: 'Stage', enligne: 'En ligne' };
  A.openRoom = function (d, tier) { room.domain = d; room.tier = tier || topOpen(d); A.show('rooms'); };
  function residentsIn(d, t) { return M.residents.inRoom(A.world, d, t); }
  function topOpen(d) { return Math.max(1, Math.min(5, A.levelOf(d) || 1)); }
  // Domaine principal : le plus avancé, puis l'ordre des domaines choisis à l'arrivée
  function mainDomain() {
    var v = A.view(), pref = (A.state.profile && A.state.profile.domains) || [], ds = A.domains();
    return ds.slice().sort(function (a, b) {
      return (v.levels[b] || 0) - (v.levels[a] || 0) || ((pref.indexOf(a) + 1 || 99) - (pref.indexOf(b) + 1 || 99)) || ds.indexOf(a) - ds.indexOf(b);
    })[0];
  }
  function info(d, t) { return A.world.domains[d].rooms.filter(function (r) { return r.tier === t; })[0] || { tier: t, name: 'Salle', desc: '' }; }
  function zoneOf(id) { return A.view().zones[id]; }
  function nodeName(id) {
    var n = A.world.nodes[id], z = zoneOf(id);
    return z === 'known' ? '« ' + esc(n.name) + ' »' : z === 'conscious' ? 'un « ? » dans la brume' : 'un coin encore sous ton brouillard';
  }
  function resourceOf(n, key) {
    if (!n || !key) return null;
    if (key === 'discover') return n.discover || null;
    var m = /^deepen-(\d+)$/.exec(key);
    return m ? ((n.deepen && n.deepen.resources) || [])[+m[1]] || null : null;
  }
  function questOf(n, qid) { return ((n && n.live && n.live.quests) || []).filter(function (q) { return q.id === qid; })[0] || null; }
  function questDone(nid, qid) { return M.core.keysOf(A.state, { node: nid, type: 'vivre' }).some(function (k) { return k.quest === qid; }); }
  function questMeta(q) { return [KIND[q.kind] || q.kind, q.where, q.price].filter(Boolean).map(esc).join(' · '); }

  // Tableau des quêtes du moment : quêtes réelles des nœuds du palier, 3 au plus, les plus adaptées (pas encore vécues,
  // à la portée du niveau, territoires visibles d'abord, un nœud différent pour chacune si possible)
  function boardQuests(d, t) {
    var lv = A.levelOf(d), all = [];
    A.world.domains[d].nodes.forEach(function (id) {
      var n = A.world.nodes[id]; if (n.tier !== t) return;
      var z = zoneOf(id);
      ((n.live && n.live.quests) || []).forEach(function (q) {
        var ml = q.minLevel || 1, done = questDone(id, q.id);
        var score = (done ? -10 : 0) + (ml > lv + 1 ? -4 : 0) - Math.abs(ml - Math.max(1, lv)) * 0.4 + (z === 'known' ? 2 : z === 'conscious' ? 1 : 0) + (q.verified ? 0.5 : 0);
        all.push({ node: id, q: q, done: done, score: score });
      });
    });
    all.sort(function (a, b) { return b.score - a.score || (a.q.id < b.q.id ? -1 : 1); });
    var out = [], used = {};
    all.forEach(function (x) { if (out.length < 3 && !used[x.node]) { used[x.node] = true; out.push(x); } });
    all.forEach(function (x) { if (out.length < 3 && out.indexOf(x) < 0) out.push(x); });
    return out;
  }
  // Prochain territoire à explorer dans ce palier (action principale d'une salle ouverte)
  function nextNode(d, t) {
    var ids = A.world.domains[d].nodes.filter(function (id) { return A.world.nodes[id].tier === t; });
    var hasSavoir = function (id) { return M.core.keysOf(A.state, { node: id, type: 'savoir' }).length > 0; };
    return ids.filter(function (id) { return zoneOf(id) === 'conscious'; })[0] ||
      ids.filter(function (id) { return zoneOf(id) === 'known' && !hasSavoir(id); })[0] ||
      ids.filter(function (id) { return zoneOf(id) === 'unconscious'; })[0] || null;
  }
  // Ce que dit un habitant : ses répliques, sinon son humeur, ses envies, ce qu'il peut transmettre
  function linesOf(r) {
    if (r.lines && r.lines.length) return r.lines.map(esc);
    var out = [];
    if (r.mood) out.push(esc(r.mood));
    var w = (r.wishes || []).filter(function (x) { return A.world.nodes[x]; })[0];
    if (w) out.push(zoneOf(w) === 'unconscious' ? 'Mon envie du moment ? Un coin de l’île que tu n’as pas encore vu.' : 'Mon envie du moment : ' + nodeName(w) + '.');
    var c = (r.canTeach || [])[0];
    if (c) out.push('Si tu veux, je peux t’aider sur ' + nodeName(c) + '.');
    return out.length ? out : ['Bonjour ! Installe-toi, on parle de tout ici.'];
  }

  /* ───── frise des paliers et choix du domaine ───── */
  function nav(d, t, lv) {
    var opts = A.domains().map(function (x) { return '<option value="' + esc(x) + '"' + (x === d ? ' selected' : '') + '>' + esc(A.short(x)) + '</option>'; }).join('');
    var steps = [1, 2, 3, 4, 5].map(function (k) {
      var open = A.admin || lv >= k, cur = k === t;
      return '<button class="rm-step' + (open ? ' open' : ' shut') + '" data-t="' + k + '" style="--k:' + k + '" aria-pressed="' + cur + '" aria-label="Palier ' + k + ', ' + esc(info(d, k).name) + (open ? ', ouverte' : ', dans la brume') + '">' +
        '<span class="rm-step-b"><b>' + k + '</b><small aria-hidden="true">' + esc(info(d, k).name) + '</small>' + (open ? '' : A.ICO.lock) + '</span></button>';
    }).join('');
    return '<nav class="rm-nav" aria-label="Choisir une salle" style="--c:' + A.ink(d) + '">' +
      '<label class="rm-dom"><span class="sr">Domaine</span><i class="rm-dot" aria-hidden="true"></i><select id="rm-d">' + opts + '</select><span class="rm-chev" aria-hidden="true">' + A.ICO.next + '</span></label>' +
      '<div class="rm-steps" role="group" aria-label="Paliers, de la surface vers la profondeur">' + steps + '</div></nav>';
  }

  A.screens.rooms = {
    render: function (o) {
      o = o || {};
      var el = $('#sc-rooms');
      if (o.domain && A.world.domains[o.domain]) { room.domain = o.domain; room.tier = o.tier || topOpen(o.domain); }
      if (!room.domain || !A.world.domains[room.domain]) { room.domain = mainDomain(); room.tier = topOpen(room.domain); }
      var d = room.domain, t = room.tier, lv = A.levelOf(d), rm = info(d, t), open = A.admin || lv >= t, ink = A.ink(d);
      var res = residentsIn(d, t);
      var scene = K.room({ domain: d, tier: t, name: rm.name, residents: res.map(function (r) { return { id: r.id, animal: r.animal, stages: r.levels, name: r.name }; }) });
      var objs = open ? (rm.objects || []) : [];
      bubble = null;
      var pins = objs.map(function (ob) {
        return '<button class="rm-obj' + (said['o:' + d + t + ob.id] ? ' seen' : '') + '" data-o="' + esc(ob.id) + '" style="left:' + f(ob.x / 4) + '%;top:' + f(ob.y / 2.6) + '%" aria-label="' + esc(ob.name) + '"><i aria-hidden="true"></i></button>';
      }).join('');
      var stage = '<div class="rm-stage"><div class="rm-scene' + (open ? '' : ' fog') + '">' + scene.svg + pins +
        (open ? '' : '<div class="rm-mist" aria-hidden="true"><i></i><i></i><i></i></div><span class="rm-badge">' + A.ICO.lock + 'Depuis la brume</span>') + '</div>' +
        '<div class="rm-bubble" id="rm-bub" hidden><span class="rm-tail" aria-hidden="true"></span><div class="rm-bub-in" role="status" aria-live="polite"></div><button class="ibtn rm-bub-x" aria-label="Fermer la bulle">' + A.ICO.close + '</button></div></div>';

      var side = '<div class="rm-side"><div class="kicker">' + esc(A.island(d)) + ' · palier ' + t + (open ? '' : ' · dans la brume') + '</div>' +
        '<h1 class="rm-title">' + esc(rm.name) + '</h1><p class="rm-amb">' + esc(open ? (rm.ambiance || rm.desc) : (rm.teaser || rm.desc)) + '</p>';
      if (open) {
        var nx = nextNode(d, t), board = boardQuests(d, t);
        side += (objs.length ? A.tip('salle', 'Touche les pastilles et les habitants : chaque objet mène à un territoire, une ressource ou une quête réelle.') : '') +
          (nx ? '<button class="btn btn-p rm-go" id="rm-go" data-n="' + nx + '">' + A.ICO.next + 'Explorer le palier</button>' : lv < 5 ? '<button class="btn btn-p rm-go" id="rm-lv">' + A.ICO.level + 'Viser le niveau ' + (lv + 1) + '</button>' : '') +
          '<h2 class="rm-lab">Habitants du palier <span class="fict">fictifs</span></h2>' +
          (res.length ? '<div class="rm-people">' + res.map(function (r) { return '<button class="rm-res" data-r="' + esc(r.id) + '">' + K.animalIcon(r.animal) + '<span>' + esc(r.name) + '</span></button>'; }).join('') + '</div>' : '<p class="empty">Personne pour l’instant à ce palier.</p>') +
          (board.length ? '<details class="rm-board"><summary><span>' + A.ICO.reco + 'Quêtes du moment</span><span class="rm-count">' + board.length + '</span></summary><ul>' + board.map(function (x) {
            return '<li class="rm-q' + (x.done ? ' done' : '') + '"><b>' + esc(x.q.title) + '</b><small>' + questMeta(x.q) + '</small><span class="rm-q-a">' +
              (x.q.url ? '<a class="btn btn-s" href="' + esc(x.q.url) + '" target="_blank" rel="noopener noreferrer">Voir le site<span class="sr"> (nouvel onglet)</span></a>' : '') +
              (x.done ? '<span class="pill ok">' + A.ICO.check + 'vécue</span>' : '<button class="btn btn-s" data-live="' + esc(x.q.id) + '" data-n="' + x.node + '">Je l’ai vécu</button>') + '</span></li>';
          }).join('') + '</ul></details>' : '');
      } else {
        var ms = M.levels.missing(A.world, A.state, d), lines = (ms.text || []).slice(0, 2);
        side += '<div class="rm-need"><b>' + A.ICO.lock + 'S’ouvre au niveau ' + t + ' en ' + esc(A.short(d)) + '</b>' +
          (t > lv + 1 ? '<p>D’abord le niveau ' + (lv + 1) + ', puis la brume se lèvera palier après palier.</p>' : '') +
          (lines.length ? '<ul>' + lines.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
          (res.length ? '<p class="note">' + A.plural(res.length, 'silhouette') + ' t’y attend' + (res.length > 1 ? 'ent' : '') + '.</p>' : '') +
          '<button class="btn btn-p rm-go" id="rm-miss">' + A.ICO.level + 'Voir ce qu’il me manque</button>';
      }
      if (rm.unlocks) side += '<p class="rm-unl"><span class="rm-unl-i" aria-hidden="true">' + A.ICO.door + '</span><span><b>' + (open ? 'Ici s’ouvrent' : 'S’y ouvriront') + '</b> ' + esc(A.lower(rm.unlocks)) + '</span></p>';
      side += '</div>';

      el.innerHTML = '<div class="scr rooms2" style="--c:' + ink + '">' + nav(d, t, lv) + '<div class="rm-grid">' + stage + side + '</div></div>';

      /* gestes */
      $('#rm-d', el).onchange = function () { room.domain = this.value; room.tier = topOpen(this.value); A.screens.rooms.render(); var s = $('#rm-d'); if (s) s.focus(); };
      $$('.rm-step', el).forEach(function (b) { b.onclick = function () { room.tier = +b.getAttribute('data-t'); A.screens.rooms.render(); var nb = $('.rm-step[data-t="' + room.tier + '"]'); if (nb) nb.focus(); }; });
      var go = $('#rm-go', el); if (go) go.onclick = function () { A.sheets.node(go.getAttribute('data-n')); };
      var lb = $('#rm-lv', el); if (lb) lb.onclick = function () { A.sheets.level(d); };
      var mb = $('#rm-miss', el); if (mb) mb.onclick = function () { A.sheets.level(d); };
      $$('[data-live]', el).forEach(function (b) { b.onclick = function () { A.flows.vivre(b.getAttribute('data-n'), b.getAttribute('data-live')); }; });
      $('.rm-bub-x', el).onclick = closeBubble;
      $$('.rm-obj', el).forEach(function (b) { b.onclick = function () { showObject(d, t, b.getAttribute('data-o'), b); }; });
      $$('.rm-res', el).forEach(function (b) { b.onclick = function () { showResident(d, b.getAttribute('data-r'), b); }; });
      $$('.mk-resident', el).forEach(function (g) {
        if (!open) { g.removeAttribute('tabindex'); g.removeAttribute('role'); g.setAttribute('aria-hidden', 'true'); return; }
        var id = g.getAttribute('data-resident');
        g.setAttribute('aria-label', g.getAttribute('aria-label') + ', habitant fictif');
        g.addEventListener('click', function () { showResident(d, id, g); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showResident(d, id, g); } });
      });
      A.bindTips(el);
      if (open) A.markSeen('act:room');
    }
  };

  /* ───── bulle sous la scène, pointée sur l'objet ou l'habitant touché ───── */
  function openBubble(key, html, xPct, from) {
    var bub = $('#rm-bub'); if (!bub) return;
    $$('.rm-obj.on, .mk-resident.on').forEach(function (x) { x.classList.remove('on'); });
    if (from) from.classList.add('on');
    bubble = { key: key, from: from };
    $('.rm-bub-in', bub).innerHTML = html;
    $('.rm-tail', bub).style.left = 'clamp(22px,' + f(xPct) + '%,calc(100% - 22px))';
    bub.hidden = false;
    if (!A.fast && !A.RM.matches) { bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); }
    var r = bub.getBoundingClientRect(), sc = bub.closest('.screen');
    if (sc && (r.bottom > window.innerHeight - 70 || r.top < 0)) bub.scrollIntoView({ block: 'nearest', behavior: A.fast || A.RM.matches ? 'auto' : 'smooth' });
    return bub;
  }
  function closeBubble() {
    var bub = $('#rm-bub'); if (!bub) return;
    bub.hidden = true;
    var from = bubble && bubble.from; bubble = null;
    $$('.rm-obj.on, .mk-resident.on').forEach(function (x) { x.classList.remove('on'); });
    if (from && document.body.contains(from) && from.focus) from.focus({ preventScroll: true });
  }
  function showObject(d, t, oid, btn) {
    var ob = (info(d, t).objects || []).filter(function (x) { return x.id === oid; })[0]; if (!ob) return;
    if (bubble && bubble.key === 'o:' + oid) return closeBubble();
    said['o:' + d + t + oid] = true; btn.classList.add('seen');
    var n = A.world.nodes[ob.node], z = zoneOf(ob.node), q = questOf(n, ob.quest), r = resourceOf(n, ob.resource), act = '';
    if (q) act += '<div class="rm-bq"><small>Quête réelle' + (questDone(n.id, q.id) ? ' · vécue' : '') + '</small><b>' + esc(q.title) + '</b><small>' + questMeta(q) + '</small></div>';
    else if (r && z !== 'unconscious') act += A.sheets.resCard(r);
    act += '<div class="rm-ba">' + (q && q.url ? '<a class="btn btn-s" href="' + esc(q.url) + '" target="_blank" rel="noopener noreferrer">Voir le site<span class="sr"> (nouvel onglet)</span></a>' : '') +
      '<button class="btn btn-s" data-goto="' + n.id + '">' + (z === 'known' ? A.ICO.next + 'Voir le territoire' : A.ICO.eye + 'Explorer ce territoire') + '</button></div>';
    var bub = openBubble('o:' + oid, '<p class="rm-say"><b>' + esc(ob.name) + '</b>' + esc(ob.say) + '</p>' + act, ob.x / 4, btn);
    $('[data-goto]', bub).onclick = function () { A.sheets.node(this.getAttribute('data-goto')); };
  }
  function showResident(d, id, from) {
    var r = M.residents.byId(A.world, id); if (!r) return;
    var ls = linesOf(r), i = said['r:' + id] || 0;
    said['r:' + id] = i + 1;
    var spot = from && from.getAttribute && from.getAttribute('data-resident') ? from : $('.mk-resident[data-resident="' + id + '"]');
    var x = 50;
    if (spot) { var sr = spot.getBoundingClientRect(), pr = spot.closest('.rm-scene').getBoundingClientRect(); x = (sr.left + sr.width / 2 - pr.left) / pr.width * 100; }
    var bub = openBubble('r:' + id + ':' + i, '<div class="rm-who">' + K.animalIcon(r.animal) + '<p class="rm-say"><b>' + esc(r.name) + ' <span class="fict">habitant fictif</span></b>« ' + ls[i % ls.length] + ' »</p></div>' +
      '<div class="rm-ba">' + (ls.length > 1 ? '<button class="btn btn-s" data-more>Et encore ?</button>' : '') + '<button class="btn btn-s" data-prof>' + A.ICO.people + 'Voir son profil</button><button class="btn btn-s" data-visit>' + A.ICO.eye + 'Visiter son monde</button></div>', x, spot || from);
    var more = $('[data-more]', bub); if (more) more.onclick = function () { bubble = null; showResident(d, id, spot || from); var m = $('#rm-bub [data-more]'); if (m) m.focus(); };
    $('[data-prof]', bub).onclick = function () { A.openResident(id, d); };
    $('[data-visit]', bub).onclick = function () { A.visit(id); };
  }

  /* ═════ habitant : profil et visite ═════ */
  function nodeLabel(id) { var z = A.view().zones[id], n = A.world.nodes[id]; if (!n) return esc(id); return z === 'known' ? esc(n.name) : z === 'conscious' ? '« ? » dans la brume de ' + esc(A.short(n.domain)) : 'un territoire encore sous ton brouillard'; }
  function keySummary(r) {
    var c = {}; r.keys.forEach(function (k) { var key = k.type + '|' + k.trust; c[key] = (c[key] || 0) + 1; });
    return Object.keys(c).sort().map(function (x) { var p = x.split('|'); return K.keyChip(p[0], { got: true, trust: p[1], count: c[x] }); }).join('');
  }
  A.openResident = function (id, d) {
    var r = M.residents.byId(A.world, id); if (!r) return;
    var sim = M.residents.similarity(A.world, A.state, r);
    var h = '<div class="sheet-h"><div class="res-head">' + K.animalIcon(r.animal) + '<div><div class="kicker">' + esc(r.quartier) + (r.age ? ' · ' + r.age + ' ans' : '') + '</div><h2 id="sheet-title">' + esc(r.name) + ' <span class="fict">habitant fictif</span></h2></div></div><button class="ibtn close" aria-label="Fermer">' + A.ICO.close + '</button></div>' +
      '<p class="hint">« ' + esc(r.mood) + ' »</p><div class="lvchips">' + Object.keys(r.levels).filter(function (x) { return r.levels[x]; }).map(function (x) { return '<span class="gd" style="--c:' + A.ink(x) + '"><b>' + esc(A.short(x)) + '</b> niveau ' + r.levels[x] + '</span>'; }).join('') + '</div>' +
      '<p class="note">Proche de toi : ' + esc(sim.why) + '</p>' +
      '<h3>Ses clés et leur confiance</h3><div class="chips">' + keySummary(r) + '</div>' +
      '<h3>Envies du moment</h3><ul class="plain">' + (r.wishes.length ? r.wishes.map(function (w) { return '<li>' + (A.world.nodes[w] ? nodeLabel(w) : esc(w)) + '</li>'; }).join('') : '<li>Rien de précis</li>') + '</ul>' +
      (r.canTeach.length ? '<h3>Ce qu’il peut transmettre</h3><ul class="plain">' + r.canTeach.map(function (w) { return '<li>' + nodeLabel(w) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="row"><button class="btn btn-p" id="rs-visit">' + A.ICO.eye + 'Visiter son monde</button></div>';
    var sh = A.openSheet(h);
    $('#rs-visit', sh).onclick = function () { A.visit(id); };
  };
  A.visit = function (id) {
    var vis = M.residents.visit(A.world, id); if (!vis) return;
    var r = vis.resident, view = vis.view, st = M.residents.stateOf(A.world, M.residents.byId(A.world, id));
    var svg = A.map.miniWorld(view, st, r.animal);
    var vivs = st.keys.filter(function (k) { return k.type === 'vivre'; });
    A.closeSheet();
    A.dlg.open({
      kicker: 'Visite en lecture seule · ' + esc(vis.notice), title: 'Le monde de ' + esc(r.name), wide: true, cls: 'visit-dlg',
      body: '<div class="visit"><div class="visit-map">' + svg + '</div><div class="visit-side"><div class="visit-av">' + K.avatar({ animal: r.animal, stages: vis.computedLevels, title: r.name }) + '<div><b>' + esc(r.name) + '</b> <span class="fict">habitant fictif</span><small>' + esc(r.quartier) + '</small><p class="hint">« ' + esc(r.mood) + ' »</p></div></div>' +
        A.domains().map(function (d) { var g = view.gauges.domains[d]; return (vis.computedLevels[d] ? '<div class="gd-row"><span class="gd" style="--c:' + A.ink(d) + '"><b>' + esc(A.short(d)) + '</b> niveau ' + vis.computedLevels[d] + ' · ' + M.levels.LEVEL_NAMES[vis.computedLevels[d]] + '</span><small>' + g.known + ' territoires connus</small></div>' : ''); }).join('') +
        '<h3>Ses expériences et leur confiance</h3><ul class="story">' + vivs.map(function (k) { return '<li>' + K.keyIcon('vivre', { got: true }) + '<span><b>' + esc(k.title) + '</b><small>' + nodeLabel(k.node) + (k.long ? ' · expérience longue' : '') + '</small></span>' + K.trustChip(k.trust) + '</li>'; }).join('') + '</ul>' +
        '<h3>Ses envies du moment</h3><ul class="plain">' + r.wishes.map(function (w) { return '<li>' + (A.world.nodes[w] ? nodeLabel(w) : esc(w)) + '</li>'; }).join('') + '</ul>' +
        (r.canTeach && r.canTeach.length ? '<h3>Ce qu’il peut transmettre</h3><ul class="plain">' + r.canTeach.map(function (w) { return '<li>' + nodeLabel(w) + '</li>'; }).join('') + '</ul>' : '') + '</div></div>',
      foot: '<button class="btn btn-p" id="v-close">Revenir à mon monde</button>',
      mount: function (b, foot) { $('#v-close', foot).onclick = function () { A.dlg.close(); }; }
    });
  };

})();
