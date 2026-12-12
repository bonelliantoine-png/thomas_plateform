/* Monde des possibles · proto v2 · me.js
 * Écran Moi, rangé et hiérarchisé : personnage et « Ton chemin » (jalons) en haut, puis des sections repliables :
 * niveaux par domaine (îles abordées), journal de bord (vécu, appris, envies), ce que tu pourras transmettre,
 * partage d'une image de ton monde, animal et emplacements ; accès secondaires en bas (guide, réglages, son).
 * Expose A.wish (envies : toggle, has, list) et A.downloadFile(nom, contenu, type). */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc;
  var seg = A.ui.seg, bindSeg = A.ui.bindSeg;
  var jTab = 'vecu';           // onglet du journal
  var DEFAULT_OPEN = { levels: true };

  /* ───── envies (profile.wishlist) ───── */
  function wishList() { return ((A.state && A.state.profile && A.state.profile.wishlist) || []).filter(function (id) { return A.world.nodes[id]; }); }
  function wishable(id) { var z = A.view().zones[id]; return !!A.world.nodes[id] && (z === 'known' || z === 'conscious'); }
  A.wish = {
    list: wishList,
    has: function (id) { return wishList().indexOf(id) >= 0; },
    can: wishable,
    toggle: function (id) {
      var l = wishList(), i = l.indexOf(id);
      if (i >= 0) l.splice(i, 1);
      else { if (!wishable(id)) return Promise.resolve({ ok: false, error: 'territoire invisible' }); l.push(id); }
      return A.commit({ type: 'profile', patch: { wishlist: l } }, { silent: true });
    }
  };

  /* ───── téléchargement d'un fichier quelconque (texte ou Blob) ───── */
  A.downloadFile = function (filename, content, type) {
    var local = function () {
      try {
        var blob = content instanceof Blob ? content : new Blob([content], { type: type || 'application/octet-stream' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
        return Promise.resolve(true);
      } catch (e) { return Promise.resolve(false); }
    };
    var cl = window.claude;
    if (cl && typeof cl.use === 'function') {
      return Promise.resolve(cl.use('downloads')).then(function (d) {
        if (!d) return local();
        return d.save({ filename: filename, data: content }).then(function () { return true; }, function (e) { return e && (e.code === 'declined' || e.code === 'rate_limited') ? false : local(); });
      }, local);
    }
    return local();
  };

  /* ───── utilitaires ───── */
  function openState(id) { var o = A.prefs.meOpen || {}; return o[id] === undefined ? !!DEFAULT_OPEN[id] : !!o[id]; }
  function section(id, title, sub, body) {
    return '<details class="me-sec" data-sec="' + id + '"' + (openState(id) ? ' open' : '') + '><summary><span class="me-sum"><span class="me-st">' + title + '</span>' + (sub ? '<span class="me-ss">' + sub + '</span>' : '') + '</span><span class="me-chev" aria-hidden="true">' + A.ICO.next + '</span></summary><div class="me-sb">' + body + '</div></details>';
  }
  function nodeName(id) { var n = A.world.nodes[id], z = A.view().zones[id]; return z === 'known' ? esc(n.name) : '« ? » ' + esc(n.hint || 'dans la brume'); }
  function counted(type) { return A.state.keys.filter(function (k) { return k.type === type && M.core.counts(k) && A.world.nodes[k.node]; }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); }); }
  function elementOf(node) { var v = A.view(), d = A.world.nodes[node].domain; return (v.village[d] ? v.village[d].elements : []).filter(function (e) { return e.node === node; })[0] || null; }
  function goAct(act) {
    if (!act) return;
    if (act.kind === 'node' && act.node) { A.show('map'); A.map.goto(act.node); }
    else if (act.kind === 'screen' && act.screen) A.show(act.screen);
    else if (act.kind === 'level' && act.domain) A.sheets.level(act.domain);
    else if (act.kind === 'upgrade' && act.key) A.flows.upgrade(act.key);
    else A.show('map');
  }

  /* ───── haut : personnage et chemin ───── */
  function hero(v, pf, an, pg) {
    var ms = pg.milestones, curI = -1;
    ms.forEach(function (m, i) { if (!m.done && curI < 0) curI = i; });
    var cur = curI >= 0 ? ms[curI] : null, done = ms.filter(function (m) { return m.done; }).length;
    var path = '<ol class="me-ms" aria-label="Jalons : ' + done + ' sur ' + ms.length + ' atteints">' + ms.map(function (m, i) {
      var st = m.done ? 'done' : i === curI ? 'cur' : 'todo';
      return '<li class="' + st + '"><span class="me-msd" aria-hidden="true">' + (m.done ? A.ICO.check : i === curI ? A.ICO.spark : '') + '</span><span class="me-msl">' + esc(m.title) + '<span class="sr"> · ' + (m.done ? 'fait' : i === curI ? 'en cours' : 'à venir') + '</span></span></li>';
    }).join('') + '</ol>';
    var nx = pg.next;
    return '<header class="me-hero"><div class="me-av">' + (A.DA.pedestal ? A.DA.pedestal() : '') + K.avatar({ animal: pf.animal, stages: v.levels, slots: A.avatarSlots(), title: an.name + ' avec ses objets' }) + '</div>' +
      '<div class="me-id"><div class="kicker">Ton personnage</div><h1>' + esc(pf.name || an.name) + '</h1><p class="me-an">' + K.animalIcon(pf.animal) + '<span>' + (pf.name ? esc(an.name) : 'Ton animal') + (pf.quartier ? ' · ' + esc(pf.quartier) : '') + '</span></p></div>' +
      '<section class="me-path" aria-labelledby="me-path-t"><h2 id="me-path-t">Ton chemin <small>' + done + ' sur ' + ms.length + '</small></h2>' + path +
      '<div class="me-next">' + (cur ? '<div class="kicker">Prochain jalon</div><b>' + esc(cur.title) + '</b>' : '<b>Tout ton chemin est parcouru.</b>') +
      (nx ? '<p>' + esc(nx.text) + '</p><button class="btn btn-p" id="me-go">' + A.ICO.next + 'Y aller</button>' : '') + '</div></section></header>';
  }

  /* ───── niveaux ───── */
  function levelCard(d, v, named) {
    var lv = v.levels[d] || 0, sig = A.world.domains[d].signature || [], icons = K.SIGNATURE_ICONS[d] || [], det = v.levelDetail[d] || {};
    return '<section class="me-dom' + (named ? '' : ' me-anon') + '" style="--c:' + A.ink(d) + '"><div class="me-domh"><h3>' + (named ? esc(A.island(d)) : 'Île sans nom') + '</h3>' +
      (named ? '<span class="me-lv">Niveau ' + lv + '<small>' + esc(M.levels.LEVEL_NAMES[lv]) + '</small></span>' : '') + '</div>' +
      '<ol class="me-stages" aria-label="Objet signature : stade ' + lv + ' sur 5">' + [1, 2, 3, 4, 5].map(function (k) {
        var s = sig[k - 1] || {};
        return '<li class="' + (k <= lv ? 'on' : '') + (k === lv ? ' cur' : '') + '">' + (icons[k - 1] ? K.itemIcon(icons[k - 1]) : '') + '<small>' + (named ? esc(s.name || '') : k) + '</small></li>';
      }).join('') + '</ol>' +
      (named ? (det.capped ? '<p class="me-cap">Plafonné au niveau 2 sans preuve</p>' : '') + '<button class="btn btn-s" data-lv="' + d + '">' + A.ICO.level + 'Ce qu’il te manque</button>'
        : '<button class="btn btn-s" data-map="1">' + A.ICO.map + 'L’aborder sur la carte</button>') + '</section>';
  }
  function levels(v, pg) {
    var isl = pg.islands, others = A.domains().filter(function (d) { return isl.indexOf(d) < 0; });
    var sub = isl.map(function (d) { return esc(A.short(d)) + ' ' + (v.levels[d] || 0); }).join(' · ');
    var body = (isl.length ? '<div class="me-doms">' + isl.map(function (d) { return levelCard(d, v, true); }).join('') + '</div>' : '<p class="empty">Aborde une île sur la carte : son objet signature apparaîtra ici.</p>') +
      (others.length ? '<details class="me-more"><summary>' + (others.length > 1 ? others.length + (isl.length ? ' autres îles' : ' îles') + ' à aborder' : (isl.length ? 'Une autre île' : 'Une île') + ' à aborder') + '</summary><div class="me-doms">' + others.map(function (d) { return levelCard(d, v, false); }).join('') + '</div></details>' : '');
    return section('levels', 'Tes niveaux', sub, body);
  }

  /* ───── journal de bord ───── */
  function journal(v) {
    var viv = counted('vivre'), sav = counted('savoir'), wl = wishList();
    if (!A.has('journal')) return '<p class="me-soon">' + A.ICO.book + '<span>Ton journal de bord s’ouvrira après deux expériences vécues, ou une expérience et un défi réussi.</span></p>';
    var sub = A.plural(viv.length, 'vécue') + ' · ' + A.plural(sav.length, 'apprise') + ' · ' + A.plural(wl.length, 'envie');
    var body = seg('Journal', [['vecu', 'Vécu'], ['appris', 'Appris'], ['envies', 'À essayer']], jTab) + '<div class="me-jb">';
    if (jTab === 'vecu') {
      body += viv.length ? '<ul class="me-list">' + viv.map(function (k) {
        var n = A.world.nodes[k.node], e = elementOf(k.node);
        return '<li style="--c:' + A.ink(n.domain) + '"><button class="me-row"' + (e ? ' data-el="' + esc(k.node) + '"' : ' data-node="' + esc(k.node) + '"') + '>' + K.keyIcon('vivre', { got: true }) + '<span><b>' + esc(k.title || n.name) + '</b><small><span class="me-dn">' + esc(A.short(n.domain)) + '</span> · ' + A.fmtDate(k.at) + (M.levels.isLong(k) ? ' · longue' : '') + '</small>' + A.vg.pu(k.pleasure, k.utility) + '</span>' + K.trustChip(k.trust) + '</button></li>';
      }).join('') + '</ul>' : '<p class="empty">Rien encore : déclare une expérience sur un territoire.</p>';
    } else if (jTab === 'appris') {
      body += sav.length ? '<ul class="me-list">' + sav.map(function (k) {
        var n = A.world.nodes[k.node];
        return '<li style="--c:' + A.ink(n.domain) + '"><button class="me-row" data-node="' + esc(k.node) + '">' + K.keyIcon('savoir', { got: true }) + '<span><b>' + esc(n.name) + '</b><small><span class="me-dn">' + esc(A.short(n.domain)) + '</span> · ' + A.fmtDate(k.at) + ' · défi réussi</small></span></button></li>';
      }).join('') + '</ul>' : '<p class="empty">Rien encore : relève un défi sur un territoire.</p>';
    } else {
      body += (wl.length ? '<ul class="me-list me-wl">' + wl.map(function (id) {
        var n = A.world.nodes[id], z = v.zones[id];
        return '<li style="--c:' + A.ink(n.domain) + '"><button class="me-row" data-node="' + esc(id) + '">' + A.zsw(z === 'known' ? 'known' : 'brume') + '<span><b>' + nodeName(id) + '</b><small><span class="me-dn">' + esc(A.short(n.domain)) + '</span> · palier ' + n.tier + '</small></span></button>' +
          '<button class="ibtn me-x" data-unwish="' + esc(id) + '" aria-label="Retirer ' + (z === 'known' ? esc(n.name) : 'ce territoire') + ' de tes envies">' + A.ICO.close + '</button></li>';
      }).join('') + '</ul>' : '<p class="empty">Ce que tu as envie d’essayer, connu ou deviné dans la brume.</p>') +
        '<button class="btn btn-s" id="me-addwish">' + A.ICO.plus + 'Ajouter une envie</button>';
    }
    return section('journal', 'Journal de bord', sub, body + '</div>');
  }
  // Choisir une envie : territoires connus ou dans la brume des îles abordées
  function wishPicker() {
    var v = A.view(), isl = A.prog().islands.length ? A.prog().islands : A.domains(), q = '';
    var pool = [];
    isl.forEach(function (d) { A.world.domains[d].nodes.forEach(function (id) { if (wishable(id)) pool.push(id); }); });
    var sh = A.openSheet(A.sheetHead('Journal de bord', 'Ce que tu veux essayer', '') +
      '<label class="sr" for="me-wq">Filtrer les territoires</label><input class="inp" id="me-wq" type="search" autocomplete="off" placeholder="Filtrer : course, bouture, synthé…">' +
      '<p class="note" id="me-wn"></p><ul class="me-list me-pick" id="me-wl"></ul>');
    function draw() {
      var s = A.slug(q), list = pool.filter(function (id) { var n = A.world.nodes[id]; return !s || A.slug(v.zones[id] === 'known' ? n.name : n.hint || '').indexOf(s) >= 0; });
      list.sort(function (a, b) { return (v.zones[a] === 'known' ? 0 : 1) - (v.zones[b] === 'known' ? 0 : 1) || A.world.nodes[a].tier - A.world.nodes[b].tier; });
      var shown = list.slice(0, 30);
      $('#me-wn', sh).textContent = list.length > shown.length ? shown.length + ' sur ' + list.length + ' : affine ta recherche.' : list.length ? '' : 'Aucun territoire ne correspond.';
      $('#me-wl', sh).innerHTML = shown.map(function (id) {
        var n = A.world.nodes[id], on = A.wish.has(id);
        return '<li style="--c:' + A.ink(n.domain) + '"><button class="me-row me-tog" data-w="' + esc(id) + '" aria-pressed="' + on + '">' + A.zsw(v.zones[id] === 'known' ? 'known' : 'brume') + '<span><b>' + nodeName(id) + '</b><small><span class="me-dn">' + esc(A.short(n.domain)) + '</span> · palier ' + n.tier + '</small></span><span class="box" aria-hidden="true">' + A.ICO.check + '</span></button></li>';
      }).join('');
      $$('[data-w]', sh).forEach(function (b) {
        b.onclick = function () { var id = b.getAttribute('data-w'); A.wish.toggle(id).then(function () { A.Snd.tick(); b.setAttribute('aria-pressed', A.wish.has(id)); }); };
      });
    }
    $('#me-wq', sh).addEventListener('input', function () { q = this.value; draw(); });
    draw();
  }

  /* ───── transmettre ───── */
  function transmit(v) {
    if (!A.has('transmit')) return '';
    var groups = A.domains().filter(function (d) { return (v.levels[d] || 0) >= 2; }).map(function (d) {
      return { d: d, ids: A.world.domains[d].nodes.filter(function (id) { return v.zones[id] === 'known'; }) };
    }).filter(function (g) { return g.ids.length; });
    var total = groups.reduce(function (a, g) { return a + g.ids.length; }, 0);
    var body = groups.length ? '<p class="note">Tu peux aider quelqu’un du niveau juste en dessous sur ces territoires.</p>' + groups.map(function (g) {
      var shown = g.ids.slice(0, 10);
      return '<div class="me-tg" style="--c:' + A.ink(g.d) + '"><h3>' + esc(A.island(g.d)) + ' <small>niveau ' + v.levels[g.d] + '</small></h3><div class="me-chips">' + shown.map(function (id) {
        return '<button class="me-chip" data-node="' + esc(id) + '">' + K.keyIcon('transmettre') + esc(A.world.nodes[id].name) + '</button>';
      }).join('') + (g.ids.length > shown.length ? '<span class="me-more-n">et ' + (g.ids.length - shown.length) + ' autres</span>' : '') + '</div></div>';
    }).join('') : '<p class="empty">Au niveau 2 dans un domaine, ses territoires connus apparaîtront ici.</p>';
    return section('transmit', 'Ce que tu pourras transmettre', total ? A.plural(total, 'territoire') : '', body);
  }

  /* ───── avatar : animal et emplacements ───── */
  function avatarSecs(v, pf) {
    var slots = A.avatarSlots(), eq = K.equipment(v.levels, slots), opts = K.slotOptions(v.levels), acc = v.avatar.items;
    acc.forEach(function (it) { var id = A.itemFor(it); if (id && opts[it.slot].indexOf(id) < 0) opts[it.slot].push(id); });
    var an = '<div class="animals">' + Object.keys(K.ANIMALS).map(function (id) { return '<button class="animal" data-a="' + id + '" aria-pressed="' + (id === pf.animal) + '">' + K.animalIcon(id) + '<span>' + K.ANIMALS[id].name + '</span></button>'; }).join('') + '</div>';
    var sl = '<div class="slots me-slots">' + K.SLOTS.map(function (s) {
      var it = eq[s], n = (opts[s] || []).length;
      return '<button class="slot' + (it ? '' : ' empty') + '" data-s="' + s + '" aria-label="' + K.SLOT_LABELS[s] + ' : ' + (it ? esc(K.ITEMS[it].name) : 'libre') + (n > 1 ? '. Toucher pour changer' : '') + '"><span class="ico">' + (it ? K.itemIcon(it) : '') + '</span><b>' + K.SLOT_LABELS[s] + '</b><span>' + (it ? esc(K.ITEMS[it].name) : 'libre') + '<small>' + (n > 1 ? n + ' objets · toucher pour changer' : n === 1 ? '1 objet' : 'à débloquer') + '</small></span></button>';
    }).join('') + '</div>' +
      (acc.length ? '<h3 class="me-h3">Accessoires gagnés</h3><ul class="acc">' + acc.map(function (it) { return '<li>' + A.itemIco(it) + '<span><b>' + esc(it.name) + '</b><small>' + esc(K.SLOT_LABELS[it.slot]) + ' · ' + esc(A.world.nodes[it.node].name) + '</small></span></li>'; }).join('') + '</ul>' : '<p class="note">Une clé Vivre ou Faire sur certains territoires ajoute un accessoire.</p>');
    var filled = K.SLOTS.filter(function (s) { return eq[s]; }).length;
    return { html: section('animal', 'Ton animal', esc((K.ANIMALS[pf.animal] || {}).name || ''), an) + section('slots', 'Ses objets', filled + ' emplacements sur 6', sl), eq: eq, opts: opts, acc: acc, slots: slots };
  }

  /* ───── partage d'une image de son monde ───── */
  function cssVars(text) {
    var cs = getComputedStyle(document.documentElement), seen = {}, out = '', re = /var\((--[\w-]+)/g, m;
    while ((m = re.exec(text))) { if (seen[m[1]]) continue; seen[m[1]] = 1; var val = cs.getPropertyValue(m[1]).trim(); if (val) out += m[1] + ':' + val + ';'; }
    return out;
  }
  function worldSvg() {
    var v = A.view(), pf = A.state.profile, an = K.ANIMALS[pf.animal] || K.ANIMALS.renard, who = pf.name || an.name;
    var mini = A.map.miniWorld(v, A.state, pf.animal).replace('Le monde de cet habitant', 'Le monde de ' + esc(who));
    var vb = (mini.match(/viewBox="([^"]+)"/) || [])[1] || '0 0 100 100', inner = mini.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    var vbn = vb.split(/[\s,]+/).map(Number), isl = A.prog().islands, W = 1200, top = 190, mapH = Math.round(Math.max(520, Math.min(1000, (W - 120) * (vbn[3] / vbn[2] || 0.7) + 40))), rowH = 64, bottom = 60 + Math.max(1, isl.length) * rowH + 40, H = top + mapH + bottom;
    var rows = isl.map(function (d, i) {
      var lv = v.levels[d] || 0, y = top + mapH + 50 + i * rowH, pips = '';
      for (var k = 1; k <= 5; k++) pips += '<circle cx="' + (900 + k * 36) + '" cy="' + (y - 8) + '" r="11" fill="' + (k <= lv ? A.ink(d) : '#ffffff') + '" stroke="' + A.ink(d) + '" stroke-width="3"/>';
      return '<text x="110" y="' + y + '" font-size="34" font-weight="600" fill="' + A.ink(d) + '" font-family="Fredoka, Nunito, sans-serif">' + esc(A.island(d)) + '</text>' +
        '<text x="520" y="' + y + '" font-size="28" fill="#544a68" font-family="Nunito, sans-serif">niveau ' + lv + ' · ' + esc(M.levels.LEVEL_NAMES[lv]) + '</text>' + pips;
    }).join('');
    var defs = (document.getElementById('mk-defs') || {}).innerHTML || K.defs();
    var css = K.css();
    var body = '<rect width="' + W + '" height="' + H + '" fill="#f6f1ea"/>' +
      '<rect x="40" y="' + top + '" width="' + (W - 80) + '" height="' + mapH + '" rx="40" fill="url(#me-sky)"/>' +
      '<text x="80" y="104" font-size="64" font-weight="600" fill="#2f2540" font-family="Fredoka, Nunito, sans-serif">Le monde de ' + esc(who) + '</text>' +
      '<text x="82" y="152" font-size="28" fill="#6f6584" font-family="Nunito, sans-serif">' + esc(an.name) + ' · ' + A.fmtDate(Date.now()) + '</text>' +
      '<svg x="60" y="' + (top + 20) + '" width="' + (W - 120) + '" height="' + (mapH - 40) + '" viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet">' + inner + '</svg>' +
      rows + '<text x="' + (W / 2) + '" y="' + (H - 34) + '" text-anchor="middle" font-size="22" fill="#6f6584" font-family="Nunito, sans-serif">Monde des possibles · prototype</text>';
    var vars = cssVars(css + body);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Le monde de ' + esc(who) + '">' +
      '<style>svg{' + vars + '--font-display:Fredoka,Nunito,sans-serif;--font-ui:Nunito,sans-serif}' + css + '</style>' +
      '<defs>' + defs + '<linearGradient id="me-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0f0"/><stop offset=".5" stop-color="#a9dce4"/><stop offset="1" stop-color="#b6e4df"/></linearGradient></defs>' + body + '</svg>';
  }
  function toPng(svg) {
    return new Promise(function (res) {
      try {
        var img = new Image(), W = +(svg.match(/width="(\d+)"/) || [])[1], H = +(svg.match(/height="(\d+)"/) || [])[1];
        img.onload = function () {
          try {
            var c = document.createElement('canvas'); c.width = W; c.height = H;
            c.getContext('2d').drawImage(img, 0, 0, W, H);
            c.toBlob(function (b) { res(b || null); }, 'image/png');
          } catch (e) { res(null); }
        };
        img.onerror = function () { res(null); };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      } catch (e) { res(null); }
    });
  }
  function share() {
    var svg = worldSvg(), pf = A.state.profile, base = 'mon-monde-' + (A.slug(pf.name || '') ? A.slug(pf.name) + '-' : '') + A.today();
    var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    A.dlg.open({
      kicker: 'Partager', title: 'Une image de ton monde', cls: 'me-share-dlg',
      body: '<img class="me-shot" src="' + url + '" alt="Aperçu : ton monde, tes niveaux, ton prénom et la date"><p class="note">L’image reste sur ton appareil : rien n’est envoyé. À toi de la partager si tu le souhaites.</p>',
      foot: '<button class="btn" id="me-svg">Enregistrer en SVG</button><button class="btn btn-p" id="me-png" disabled>' + A.ICO.download + 'Enregistrer l’image</button>',
      mount: function (b, foot) {
        var png = null, bp = $('#me-png', foot);
        var done = function (ok) { A.toast(ok ? 'Image enregistrée.' : 'Image non enregistrée.'); };
        $('#me-svg', foot).onclick = function () { A.downloadFile(base + '.svg', svg, 'image/svg+xml').then(done); };
        toPng(svg).then(function (blob) {
          png = blob;
          if (!bp || !document.body.contains(bp)) return;
          if (!png) { bp.remove(); var s = $('#me-svg', foot); if (s) s.classList.add('btn-p'); return; }
          bp.disabled = false;
          bp.onclick = function () { A.downloadFile(base + '.png', png, 'image/png').then(done); };
        });
      }
    });
  }

  /* ───── bas : accès secondaires ───── */
  function sound(on) {
    on = A.Snd.set(on); A.prefs.sound = on; A.savePrefs();
    var b = $('#b-snd'); if (b) { b.setAttribute('aria-pressed', on); b.innerHTML = on ? A.ICO.soundOn : A.ICO.soundOff; b.setAttribute('aria-label', on ? 'Couper le son' : 'Activer le son discret'); }
    if (on) setTimeout(function () { A.Snd.chime(3); }, 300);
    return on;
  }

  /* ═════ Moi ═════ */
  A.screens.me = {
    render: function () {
      var el = $('#sc-me'), v = A.view(), pf = A.state.profile, an = K.ANIMALS[pf.animal] || K.ANIMALS.renard, pg = A.prog();
      var av = avatarSecs(v, pf);
      el.innerHTML = '<div class="scr me2">' + hero(v, pf, an, pg) +
        '<div class="me-secs">' + levels(v, pg) + journal(v) + transmit(v) +
        '<div class="me-share"><button class="btn" id="me-share">' + A.ICO.download + 'Partager une image de mon monde</button></div>' +
        av.html + '</div>' +
        '<nav class="me-foot" aria-label="Accès secondaires"><button class="btn btn-s" id="me-guide">' + A.ICO.book + 'Guide du jeu</button><button class="btn btn-s" id="me-set">' + A.ICO.gear + 'Réglages</button>' +
        '<button class="btn btn-s" id="me-snd" aria-pressed="' + A.Snd.on + '">' + (A.Snd.on ? A.ICO.soundOn + 'Couper le son' : A.ICO.soundOff + 'Son discret') + '</button></nav></div>';

      // sections repliables : l'état est mémorisé dans ce navigateur
      $$('.me-sec', el).forEach(function (d) { d.addEventListener('toggle', function () { var o = A.prefs.meOpen = A.prefs.meOpen || {}; o[d.getAttribute('data-sec')] = d.open; A.savePrefs(); }); });
      var go = $('#me-go', el); if (go) go.onclick = function () { goAct(pg.next && pg.next.act); };
      $$('[data-lv]', el).forEach(function (b) { b.onclick = function () { A.sheets.level(b.getAttribute('data-lv')); }; });
      $$('[data-map]', el).forEach(function (b) { b.onclick = function () { A.show('map'); }; });
      $$('[data-node]', el).forEach(function (b) { b.onclick = function () { A.show('map'); A.map.goto(b.getAttribute('data-node')); }; });
      $$('[data-el]', el).forEach(function (b) { b.onclick = function () { var e = elementOf(b.getAttribute('data-el')); if (e) A.sheets.element(e); }; });
      var js = $('.me-sec[data-sec=journal] .seg', el);
      if (js) bindSeg(js.parentNode, '.seg', function (t) { jTab = t; A.screens.me.render(); var b = $('.me-sec[data-sec=journal] .seg button[data-v="' + t + '"]', el); if (b) b.focus(); });
      $$('[data-unwish]', el).forEach(function (b) { b.onclick = function () { A.wish.toggle(b.getAttribute('data-unwish')).then(function () { var n = $('#me-addwish', el); if (n) n.focus(); }); }; });
      var aw = $('#me-addwish', el); if (aw) aw.onclick = wishPicker;
      $('#me-share', el).onclick = share;
      $('#me-guide', el).onclick = function () { if (A.guide && A.guide.open) A.guide.open(); };
      $('#me-set', el).onclick = function () { A.openSettings(); };
      $('#me-snd', el).onclick = function () { var on = sound(!A.Snd.on); this.setAttribute('aria-pressed', on); this.innerHTML = on ? A.ICO.soundOn + 'Couper le son' : A.ICO.soundOff + 'Son discret'; };
      // animal et emplacements (comme en v1)
      $$('.animal', el).forEach(function (b) { b.onclick = function () { var a = b.getAttribute('data-a'); A.commit({ type: 'profile', patch: { animal: a } }, { silent: true }).then(function () { A.Snd.tick(); A.screens.me.render(); var x = $('#sc-me .animal[data-a="' + a + '"]'); if (x) x.focus(); }); }; });
      $$('.slot', el).forEach(function (b) {
        b.onclick = function () {
          var s = b.getAttribute('data-s'), list = (av.opts[s] || []).concat([null]), cur = av.eq[s], i = list.indexOf(cur), nx = list[(i + 1) % list.length];
          var sl = Object.assign({}, av.slots); sl[s] = nx;
          var node = av.acc.filter(function (it) { return it.slot === s && A.itemFor(it) === nx; })[0];
          A.commit({ type: 'profile', patch: { slots: sl } }, { silent: true }).then(function () { if (node) return A.commit({ type: 'equip', slot: s, node: node.node }, { silent: true }); }).then(function () { A.Snd.tick(); A.screens.me.render(); var x = $('#sc-me .slot[data-s="' + s + '"]'); if (x) x.focus(); });
        };
      });
    }
  };
})();
