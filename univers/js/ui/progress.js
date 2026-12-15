/* Progression visible : objets signature du personnage (5 stades par planète), titres et badges,
   village qui grandit (un bâtiment par région dont la racine est comprise), coffre-fort façon collection,
   carnet enrichi (journal daté, progrès, prochain palier), office du tourisme (recommandations réelles). */
(function () {
  'use strict';
  const h = (...a) => UI.h(...a);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ORDER = { musique: ['ecouter', 'sortir', 'culture', 'mixer', 'produire', 'son', 'scene'], trail: ['courir', 'terrain', 'preparer', 'aliment', 'materiel', 'securite', 'courses', 'communaute'] };
  const D = SAVE.data;
  D.journal = D.journal || []; D.similar = D.similar || {}; D.wishes = D.wishes || []; D.vstyle = D.vstyle || { style: 'chaleureux', accent: '#ff8f3a' }; D.city = D.city || 'Paris';
  D.look.gear = D.look.gear || { musique: 0, trail: 0 }; if (D.look.wear === undefined) D.look.wear = null;
  const PG = window.PROGRESS = {};

  /* ---------- comptes ---------- */
  const nodes = p => UDATA[p].nodes;
  PG.count = (p, b, k) => nodes(p).filter(n => (!b || n.branch === b) && SAVE.node(n.id)[k]).length;
  PG.total = (p, b) => nodes(p).filter(n => !b || n.branch === b).length;
  const root = (p, b) => nodes(p).find(n => n.branch === b && !n.parent) || nodes(p).find(n => n.branch === b);
  /* stades des objets signature : compris sur la planète */
  const STEPS = [1, 5, 12, 22, 34];
  PG.stage = p => STEPS.filter(s => PG.count(p, null, 'compris') >= s).length;
  PG.sig = (p, st) => (UDATA[p].domain.signature || [])[st - 1];
  PG.next = p => { const st = PG.stage(p); return st >= 5 ? null : { stage: st + 1, need: STEPS[st] - PG.count(p, null, 'compris'), item: PG.sig(p, st + 1) }; };
  const TITLES = ['Voyageur des possibles', 'Oreille curieuse', 'Passeur de disques', 'Bricoleur de sons', 'Architecte du rythme', 'Référent de la planète Musique'];
  const TTITLES = ['Voyageur des possibles', 'Premières foulées', 'Coureur des sentiers', 'Traileur organisé', 'Montagnard de nuit', 'Référent de la planète Trail'];
  PG.title = () => { const m = PG.stage('musique'), t = PG.stage('trail'); if (!m && !t) return TITLES[0]; return m >= t ? TITLES[m] : TTITLES[t]; };
  function syncGear(announce) {
    const L = D.look; let changed = false;
    for (const p of ['musique', 'trail']) {
      const st = PG.stage(p);
      if (st > (L.gear[p] || 0)) {
        L.gear[p] = st; changed = true;
        if (announce) { const s = PG.sig(p, st); setTimeout(() => UI.toast(`<b>Nouvel objet signature</b> ${esc(s ? s.name : '')}`, 'objet'), 900); }
        if (!L.wear) L.wear = p;
      }
    }
    if (changed) { SAVE.save(); if (GAME.player) GAME.player.spr = ART.character(L); }
  }
  PG.syncGear = syncGear;

  /* ---------- badges ---------- */
  const BADGES = [
    ['premier-pas', 'Premier pas', 'Ouvrir un premier élément', () => Object.keys(D.seen).length >= 1],
    ['curieux', 'Curieux', '25 éléments ouverts', () => Object.keys(D.seen).length >= 25],
    ['encyclo', 'Encyclopédie', '150 éléments ouverts', () => Object.keys(D.seen).length >= 150],
    ['compris1', 'Déclic', 'Un premier sujet « Compris »', () => tot('compris') >= 1],
    ['compris10', 'Tête bien faite', '10 sujets « Compris »', () => tot('compris') >= 10],
    ['vecu1', 'Dans la vraie vie', 'Une première expérience vécue', () => tot('vecu') >= 1],
    ['vecu5', 'Aventurier', '5 expériences vécues', () => tot('vecu') >= 5],
    ['objets10', 'Collectionneur', '10 objets rapportés', () => D.collected.length >= 10],
    ['voyage', 'Globe-trotter', 'Visiter 8 régions', () => Object.keys(D.pos).filter(k => k !== 'village').length >= 8],
    ['deux', 'Deux planètes', 'Un « Compris » sur chaque planète', () => PG.count('musique', null, 'compris') && PG.count('trail', null, 'compris')],
    ['batisseur', 'Bâtisseur', '3 bâtiments au village', () => built().length >= 3],
    ['envies', 'Plein d\'envies', '3 envies notées à l\'office du tourisme', () => D.wishes.length >= 3]
  ];
  const tot = k => PG.count('musique', null, k) + PG.count('trail', null, k);
  PG.badges = () => BADGES.map(([id, name, how, f]) => ({ id, name, how, on: !!f() }));
  const built = () => { const out = []; for (const p in ORDER) for (const b of ORDER[p]) { const r = root(p, b); if (r && SAVE.node(r.id).compris) out.push(p + '-' + b); } return out; };
  PG.built = built;

  /* ---------- journal : chaque découverte datée ---------- */
  const log = (e) => { D.journal.unshift(Object.assign({ t: Date.now() }, e)); if (D.journal.length > 500) D.journal.length = 500; SAVE.save(); };
  const openItem0 = UI.openItem;
  UI.openItem = function (it) {
    if (it && it.action) { AUDIO.unlock(); AUDIO.blip('open'); it.action(it); return; }
    if (it && it.kind !== 'gate' && !SAVE.seen(it.id)) log({ k: 'vu', kind: it.kind, title: it.kind === 'pnj' ? it.data.name : it.title, region: GAME.R && GAME.R.name, planet: GAME.R && GAME.R.planet });
    return openItem0.apply(this, arguments);
  };
  const setNode0 = SAVE.setNode;
  SAVE.setNode = function (id, k) {
    const r = setNode0.apply(this, arguments);
    if (r && k !== 'vu') {
      let n = null, p = null; for (const q in UDATA) { n = UDATA[q].nodes.find(x => x.id === id); if (n) { p = q; break; } }
      log({ k, title: n ? n.name : id, planet: p });
      if (k === 'compris') { if (window.MAP && MAP.cache) MAP.cache.delete('village'); syncGear(true); if (n && !n.parent) setTimeout(() => UI.toast(`<b>Nouveau bâtiment</b> au village : ${esc(n.building ? n.building.name : n.name)}`, 'objet'), 1800); }
    }
    return r;
  };
  syncGear(false);

  /* ======================= CARNET : onglets ======================= */
  const carnet0 = CARNET.open;
  let ctab = 'arbre';
  const tabsBar = () => h('div', { class: 'tabs ctabs' }, [['arbre', 'Arbre'], ['journal', 'Journal'], ['progres', 'Progrès'], ['badges', 'Badges']].map(([k, l]) => h('button', { class: 'tab' + (k === ctab ? ' on' : ''), onclick: () => { ctab = k; CARNET.open(); } }, l)));
  CARNET.open = function (focus) {
    if (focus) ctab = 'arbre';
    if (ctab === 'arbre') { carnet0.call(this, focus); const fb = document.querySelector('#full .fb'); if (fb) fb.prepend(tabsBar()); return; }
    const body = h('div', {}, tabsBar());
    if (ctab === 'journal') body.append(journal());
    if (ctab === 'progres') body.append(progres());
    if (ctab === 'badges') body.append(badges());
    UI.full('Carnet', body);
  };
  const KN = { vu: 'Découvert', compris: 'Compris', vecu: 'Vécu' };
  function journal() {
    const box = h('div', { class: 'jr' });
    if (!D.journal.length) { box.append(h('p', { class: 'note' }, 'Ton journal se remplit à chaque découverte.')); return box; }
    let day = '';
    for (const e of D.journal.slice(0, 200)) {
      const d = new Date(e.t), ds = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
      if (ds !== day) { day = ds; box.append(h('h4', {}, ds)); }
      box.append(h('div', { class: 'jr-e ' + e.k }, h('time', {}, d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })), h('span', { class: 'jr-k' }, KN[e.k] || e.k), h('span', { class: 'jr-t' }, e.title || ''), e.region ? h('small', {}, e.region) : null));
    }
    return box;
  }
  function progres() {
    const box = h('div', { class: 'pg' });
    box.append(h('div', { class: 'pg-title' }, h('small', {}, 'Ton titre'), h('b', {}, PG.title())));
    for (const p of ['musique', 'trail']) {
      const n = PG.total(p), st = PG.stage(p), nx = PG.next(p);
      const card = h('div', { class: 'frame pg-c' }, h('h3', { style: `color:${PLANETS[p].col}` }, PLANETS[p].name),
        h('div', { class: 'rg-p' }, [['Vus', 'vu', '#52f2ff'], ['Compris', 'compris', '#ffd84f'], ['Vécus', 'vecu', '#ff8f3a']].map(([l, k, c]) => { const v = PG.count(p, null, k); return h('div', {}, h('span', {}, l), h('i', {}, h('u', { style: `width:${100 * v / n}%;background:${c}` })), h('b', {}, `${v}/${n}`)); })),
        h('div', { class: 'pg-st' }, [1, 2, 3, 4, 5].map(k => h('div', { class: k <= st ? 'on' : '' }, h('b', {}, String(k)), h('span', {}, (PG.sig(p, k) || {}).name || '')))),
        nx ? h('p', { class: 'pg-next' }, h('b', {}, 'Prochain palier : '), `${nx.item ? nx.item.name : ''} · encore ${nx.need} sujet${nx.need > 1 ? 's' : ''} à comprendre`) : h('p', { class: 'pg-next' }, 'Tous les paliers atteints.'),
        h('div', { class: 'pg-r' }, ORDER[p].map(b => { const t = PG.total(p, b), c = PG.count(p, b, 'compris'), v = PG.count(p, b, 'vu'); return h('div', {}, h('span', {}, CONTENT.region(p, b) ? CONTENT.region(p, b).name : b), h('i', {}, h('u', { style: `width:${100 * v / t}%;background:#52f2ff` }), h('u', { style: `width:${100 * c / t}%;background:#ffd84f` })), h('b', {}, `${c}/${t}`)); })));
      box.append(card);
    }
    const miss = [];
    for (const p of ['musique', 'trail']) for (const n of nodes(p)) if (SAVE.unlocked(n) && !SAVE.node(n.id).compris && SAVE.node(n.id).vu) miss.push([p, n]);
    if (miss.length) box.append(h('h3', {}, 'Ce qu\'il te manque, à portée de main'), h('div', { class: 'pg-miss' }, miss.slice(0, 8).map(([p, n]) => h('button', { class: 'choice', onclick: () => CARNET.open(n.id) }, h('b', {}, n.name), h('div', { class: 'note', style: 'margin:2px 0 0' }, 'Vu, pas encore compris : relève son défi ou son mini-jeu')))));
    return box;
  }
  function badges() {
    const g = h('div', { class: 'bdg' });
    for (const b of PG.badges()) g.append(h('div', { class: 'bdg-i' + (b.on ? ' on' : '') }, h('i', {}, b.on ? '★' : '?'), h('b', {}, b.name), h('small', {}, b.how)));
    return g;
  }

  /* ======================= PERSONNAGE : objet signature et titre ======================= */
  const vopen0 = VILLAGE.open;
  VILLAGE.open = function () {
    vopen0.apply(this, arguments);
    const fb = document.querySelector('#full .fb'); if (!fb) return;
    const L = D.look;
    const sec = h('div', { class: 'frame pg-c', style: 'margin-top:12px' }, h('h3', {}, 'Objet signature'), h('p', { class: 'note', style: 'margin-top:0' }, `Titre : ${PG.title()}`));
    const row = h('div', { class: 'tabs' });
    const opt = (v, label, lock) => { const b = h('button', { class: 'tab' + (L.wear === v ? ' on' : ''), style: lock ? 'opacity:.4' : '', onclick: () => { if (lock) { UI.toast(lock); return; } L.wear = v; SAVE.save(); GAME.player.spr = ART.character(L); VILLAGE.open(); } }, label); row.append(b); };
    opt(null, 'Aucun');
    for (const p of ['musique', 'trail']) { const st = L.gear[p] || 0; const s = PG.sig(p, Math.max(1, st)); opt(p, `${p === 'musique' ? 'Musique' : 'Trail'} · ${st ? s.name : 'à gagner'}`, st ? null : `Comprends un premier sujet de la planète ${p === 'musique' ? 'Musique' : 'Trail'}`); }
    sec.append(row, h('div', { class: 'tabs', style: 'margin-top:10px' }, h('button', { class: 'btn ghost', onclick: () => COFFRE.open() }, 'Coffre-fort'), h('button', { class: 'btn ghost', onclick: () => VSTYLE.open() }, 'Style du village'), h('button', { class: 'btn ghost', onclick: () => UI.reco() }, 'Office du tourisme')));
    fb.querySelector('.tabs') ? fb.querySelector('.tabs').after(sec) : fb.prepend(sec);
  };

  /* ======================= COFFRE-FORT ======================= */
  const COFFRE = window.COFFRE = {};
  let ktab = 'objets';
  COFFRE.open = function () {
    const all = [];
    for (const p of ['musique', 'trail']) { const C = UCONTENT[p]; for (const b in C.regions) for (const o of C.regions[b].collectibles || []) all.push(Object.assign({ planet: p, branch: b }, o)); }
    const have = new Set(D.collected);
    const concepts = []; for (const p of ['musique', 'trail']) for (const b of ORDER[p]) { const C = CONTENT.region(p, b); for (const c of (C && C.concepts) || []) concepts.push({ p, b, c }); }
    const seenC = concepts.filter(x => SAVE.seen(x.c.id)).length;
    const quests = []; for (const p of ['musique', 'trail']) for (const n of nodes(p)) for (const q of (n.live && n.live.quests) || []) quests.push({ p, n, q });
    const vecu = quests.filter(x => SAVE.seen('vecu:' + x.q.id));
    const pct = (a, b) => Math.round(100 * a / Math.max(1, b));
    const head = h('div', { class: 'cf-h' },
      [['Objets', have.size, all.length, '#7cc46a'], ['Cartes', seenC, concepts.length, '#ffd84f'], ['Expériences', vecu.length, quests.length, '#ff8f3a']].map(([l, a, b, c]) => h('div', { class: 'frame' }, h('b', {}, `${pct(a, b)} %`), h('span', {}, `${l} · ${a}/${b}`), h('i', {}, h('u', { style: `width:${pct(a, b)}%;background:${c}` })))));
    const tabs = h('div', { class: 'tabs', style: 'margin:12px 0 8px' }, [['objets', 'Objets'], ['cartes', 'Cartes'], ['xp', 'Expériences']].map(([k, l]) => h('button', { class: 'tab' + (k === ktab ? ' on' : ''), onclick: () => { ktab = k; COFFRE.open(); } }, l)));
    const body = h('div', {}, head, tabs);
    if (ktab === 'objets') {
      for (const p of ['musique', 'trail']) {
        const list = all.filter(o => o.planet === p);
        body.append(h('h3', { class: 'cf-p', style: `color:${PLANETS[p].col}` }, `${PLANETS[p].name} · ${list.filter(o => have.has(o.id)).length}/${list.length}`));
        const g = h('div', { class: 'cf-g' });
        for (const o of list) {
          const got = have.has(o.id), t = VILLAGE.trophy(o).cv;
          const c = document.createElement('canvas'); c.width = t.width * 2; c.height = t.height * 2; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(t, 0, 0, c.width, c.height);
          g.append(h('button', { class: 'cf-o' + (got ? ' got' : '') + (o.kind === 'rare' ? ' rare' : ''), onclick: () => UI.toast(got ? esc(o.desc) : `À trouver : ${esc(CONTENT.region(p, o.branch).name)}`) }, c, h('span', {}, got ? o.name : '???'), o.kind === 'rare' ? h('em', {}, 'rare') : null));
        }
        body.append(g);
      }
    } else if (ktab === 'cartes') {
      for (const p of ['musique', 'trail']) for (const b of ORDER[p]) {
        const list = concepts.filter(x => x.p === p && x.b === b), s = list.filter(x => SAVE.seen(x.c.id)).length;
        body.append(h('div', { class: 'cf-r' }, h('b', {}, CONTENT.region(p, b).name), h('i', {}, h('u', { style: `width:${pct(s, list.length)}%;background:${PLANETS[p].col}` })), h('span', {}, `${s}/${list.length}`)));
        body.append(h('div', { class: 'cf-cards' }, list.map(x => SAVE.seen(x.c.id) ? h('span', { class: 'cf-card on', title: x.c.kicker || '' }, x.c.title) : h('span', { class: 'cf-card' }, '?'))));
      }
    } else {
      if (!vecu.length) body.append(h('p', { class: 'note' }, 'Aucune expérience vécue pour l\'instant : dans les régions, les fiches orange te proposent des lieux et des sorties réels.'));
      for (const x of vecu) body.append(h('div', { class: 'frame cf-x' }, h('b', {}, x.q.title), h('small', {}, [x.q.where, x.q.kind].filter(Boolean).join(' · ')), D.similar[x.q.id] ? h('p', { class: 'note', style: 'margin:4px 0 0' }, `Similaire : « ${D.similar[x.q.id]} »`) : null));
    }
    UI.full('Coffre-fort', body);
  };

  /* ======================= STYLE DU VILLAGE ======================= */
  const VSTYLE = window.VSTYLE = {};
  const STYLES = { chaleureux: 'Chaleureux (enduit, tuiles)', urbain: 'Urbain (brique, néons)', nature: 'Nature (bois, pierre)' };
  VSTYLE.open = function () {
    const S = D.vstyle;
    const body = h('div', {},
      h('p', { class: 'kick' }, 'Ton village te ressemble : choisis son allure et sa couleur.'),
      h('div', { class: 'tabs' }, Object.keys(STYLES).map(k => h('button', { class: 'tab' + (S.style === k ? ' on' : ''), onclick: () => { S.style = k; SAVE.save(); MAP.cache.delete('village'); VSTYLE.open(); } }, STYLES[k]))),
      h('div', { class: 'tabs', style: 'margin-top:10px' }, ['#ff8f3a', '#e25a5a', '#52a0ff', '#7cc46a', '#a66bff', '#ffd84f'].map(c => h('button', { class: 'tab' + (S.accent === c ? ' on' : ''), style: `background:${c};width:34px;height:34px`, 'aria-label': 'Couleur ' + c, onclick: () => { S.accent = c; SAVE.save(); MAP.cache.delete('village'); VSTYLE.open(); } }))),
      h('p', { class: 'note' }, 'Le village se redessine à ta prochaine visite.'),
      h('div', { class: 'acts', style: 'padding-left:0' }, h('button', { class: 'btn', onclick: () => { UI.closeFull(); if (GAME.R && GAME.R.id === 'village') MAP.travel('village'); else VILLAGE.go(); } }, 'Voir mon village')));
    UI.full('Style du village', body);
  };

  /* ======================= OFFICE DU TOURISME : recommandations ======================= */
  let F = { theme: 'tout', mode: 'tout', prix: 'tout', budget: 200 };
  const isFree = q => /gratuit/i.test(q.price || '');
  const euros = q => { const m = String(q.price || '').match(/(\d+)\s*€/); return m ? +m[1] : null; };
  const groupy = q => /groupe|plusieurs/i.test(q.mode || '');
  const solo = q => /seul|individuel/i.test(q.mode || '');
  UI.reco = function () {
    const quests = []; for (const p of ['musique', 'trail']) for (const n of nodes(p)) for (const q of (n.live && n.live.quests) || []) quests.push({ p, n, q });
    const lvl = Math.max(1, Math.min(5, 1 + Math.floor(tot('compris') / 6)));
    const city = (D.city || '').trim().toLowerCase();
    const near = q => { const w = (q.where || '').toLowerCase(); if (!city) return 0; if (w.includes(city)) return 3; if (city.startsWith('paris') && /île-de-france|\(7[5-8]\)|\(9[1-5]\)|yvelines|seine/.test(w)) return 2; if (/en ligne/.test(w)) return 1; return 0; };
    const list = quests.filter(({ p, q }) => (F.theme === 'tout' || F.theme === p) && (F.mode === 'tout' || (F.mode === 'seul' ? solo(q) : groupy(q))) && (F.prix === 'tout' || (F.prix === 'gratuit' ? isFree(q) : !isFree(q))) && (euros(q) == null || euros(q) <= F.budget))
      .map(x => Object.assign(x, { score: near(x.q) * 3 + (x.q.minLevel <= lvl ? 2 : 0) - (SAVE.seen('vecu:' + x.q.id) ? 4 : 0) + (x.q.verified ? 1 : 0) + (SAVE.node(x.n.id).vu ? 1 : 0) }))
      .sort((a, b) => b.score - a.score).slice(0, 12);
    const chips = (key, opts) => h('div', { class: 'tabs' }, opts.map(([v, l]) => h('button', { class: 'tab' + (F[key] === v ? ' on' : ''), onclick: () => { F[key] = v; UI.reco(); } }, l)));
    const cityIn = h('input', { class: 'inp', value: D.city, placeholder: 'Ville ou quartier', onchange: e => { D.city = e.target.value; SAVE.save(); UI.reco(); } });
    const bud = h('input', { type: 'range', min: 0, max: 200, step: 10, value: F.budget, oninput: e => { bl.textContent = `Budget max : ${e.target.value} €`; }, onchange: e => { F.budget = +e.target.value; UI.reco(); } });
    const bl = h('span', { class: 'lab' }, `Budget max : ${F.budget} €`);
    const tabs = h('div', { class: 'tabs', style: 'margin-bottom:10px' }, h('button', { class: 'tab on' }, 'Recommandations'), h('button', { class: 'tab', onclick: () => wishes() }, `Panneau des envies · ${D.wishes.length}`));
    const body = h('div', { class: 'rc' }, tabs,
      h('div', { class: 'rc-f frame' },
        h('label', { class: 'lab' }, 'Où es-tu ? (la localisation automatique n\'est pas disponible ici)'), cityIn,
        h('div', { class: 'rc-row' }, h('span', { class: 'lab' }, 'Envie de'), chips('theme', [['tout', 'Tout'], ['musique', 'Musique'], ['trail', 'Sport']])),
        h('div', { class: 'rc-row' }, h('span', { class: 'lab' }, 'Avec'), chips('mode', [['tout', 'Peu importe'], ['seul', 'Seul'], ['groupe', 'En groupe']])),
        h('div', { class: 'rc-row' }, h('span', { class: 'lab' }, 'Prix'), chips('prix', [['tout', 'Tout'], ['gratuit', 'Gratuit'], ['payant', 'Payant']])),
        h('div', { class: 'rc-row' }, bl, bud)),
      h('p', { class: 'note' }, `Top ${list.length} pour aujourd'hui · niveau ${lvl} d'après tes sujets compris · infos vérifiées à leur date, à reconfirmer sur place.`),
      h('div', { class: 'rc-l' }, list.map(({ p, n, q }, i) => h('div', { class: 'frame rc-c', style: `--k:${p === 'musique' ? '#a66bff' : '#7cc46a'}` },
        h('div', { class: 'rc-n' }, String(i + 1)),
        h('div', {}, h('b', {}, q.title), h('div', { class: 'meta', style: 'margin:4px 0' }, [q.kind, q.where, q.price, q.mode].filter(Boolean).map(x => h('span', { class: 'chip' }, x))), q.note ? h('p', { class: 'note', style: 'margin:0' }, q.note) : null,
          h('div', { class: 'tabs', style: 'margin-top:6px' }, q.url ? h('a', { class: 'btn ghost', href: q.url, target: '_blank', rel: 'noopener' }, 'Voir') : null,
            h('button', { class: 'btn ghost', onclick: e => { if (!D.wishes.includes(q.id)) { D.wishes.push(q.id); SAVE.save(); e.currentTarget.textContent = '✓ Dans mes envies'; AUDIO.blip('good'); } } }, D.wishes.includes(q.id) ? '✓ Dans mes envies' : 'Ajouter à mes envies')))))));
    UI.full('Office du tourisme', body);
    function wishes() {
      const all = quests.filter(x => D.wishes.includes(x.q.id));
      const b2 = h('div', { class: 'rc' }, h('div', { class: 'tabs', style: 'margin-bottom:10px' }, h('button', { class: 'tab', onclick: () => UI.reco() }, 'Recommandations'), h('button', { class: 'tab on' }, `Panneau des envies · ${all.length}`)),
        all.length ? h('div', { class: 'rc-l' }, all.map(({ q }) => h('div', { class: 'frame rc-c' }, h('div', {}, h('b', {}, q.title), h('div', { class: 'note', style: 'margin:2px 0' }, [q.where, q.price].filter(Boolean).join(' · ')),
          h('button', { class: 'btn ghost', onclick: () => { D.wishes = D.wishes.filter(x => x !== q.id); SAVE.save(); wishes(); } }, 'Retirer'))))) : h('p', { class: 'note' }, 'Ajoute des envies depuis les recommandations.'));
      UI.full('Office du tourisme', b2);
    }
  };

  /* ======================= VILLAGE QUI GRANDIT ======================= */
  const SIGN = { ecouter: 'ÉCOUTE', sortir: 'CLUB', culture: 'ARCHIVES', mixer: 'PLATINES', produire: 'STUDIO', son: 'LABO SON', scene: 'SCÈNE', courir: 'FOULÉES', terrain: 'SENTIERS', preparer: 'PLANS', aliment: 'RAVITO', materiel: 'MATOS', securite: 'SECOURS', courses: 'DOSSARDS', communaute: 'CLUB TRAIL' };
  // emplacements (coin bas gauche, tuiles) : Musique au sud-ouest, Trail au nord-est et à l'est
  const PLOTS = {
    musique: [[3.5, 28], [8.5, 28], [13.5, 28], [3.5, 38.5], [8.5, 38.5], [13.5, 38.5], [24.5, 38.5]],
    trail: [[31, 13.5], [36, 13.5], [41, 13.5], [46, 13.5], [36.5, 28], [41.5, 28], [46.5, 28], [51.5, 28]]
  };
  function bstyle(p, b, up, rng) {
    const S = D.vstyle.style, acc = D.vstyle.accent;
    const base = { w: 96, wallH: up ? 84 : 56, sign: SIGN[b], windows: 2, seed: 3 + b.length, flowerbox: up, extras: up ? ['lights', 'plants'] : [] };
    if (S === 'urbain') Object.assign(base, { wall: rng() < 0.5 ? 'brick' : 'concrete', roof: rng() < 0.5 ? 'flat' : 'metal', signStyle: 'neon', signColor: p === 'musique' ? '#ff4fa0' : acc, extras: base.extras.concat(['ac']) });
    else if (S === 'nature') Object.assign(base, { wall: p === 'trail' ? 'stone' : 'wood', roof: 'slate', signStyle: 'wood', chimney: true });
    else Object.assign(base, { wall: 'plaster', wallColor: rng.pick(['#e8c8a8', '#d9c9a8', '#c9b8d8', '#b8d0c0', '#a8c0d8']), roof: 'tile', signStyle: p === 'musique' ? 'neon' : 'board', signColor: acc });
    if (up) base.awning = acc;
    return base;
  }
  VILLAGE.build = function () {
    const W = 64, H = 46;
    const B = WORLD.builder({ id: 'village', planet: 'village', branch: 'village', name: 'Mon village', W, H, seed: 777 });
    const { M } = TER, T = TER.T, rng = B.rng;
    B.fill(M.GRASS);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, y, W - 1 - x, H - 1 - y); if (e < 2 + PX.fbm(x / 5, y / 5, 3, 2) * 3) B.set(x, y, M.FOREST); }
    B.blob(56, 40, 4.5, 3, M.WATER, 0.25);
    // rues
    B.path([[4, 20], [60, 20]], 2, M.DIRT); B.path([[22, 15], [22, 41]], 2, M.DIRT);
    B.path([[3, 29.4], [58, 29.4]], 2, M.DIRT); B.path([[3, 39.9], [30, 39.9]], 2, M.DIRT); B.path([[33.5, 15], [33.5, 30]], 2, M.DIRT);
    B.disc(22, 20, 3.2, M.PLAZA);
    const name = SAVE.data.name || 'toi';
    B.house(18.6, 14.4, { seed: 5, w: 160, wallH: 84, b: { sign: 'CHEZ ' + name.toUpperCase().slice(0, 10), signStyle: 'wood', flowerbox: true }, garden: false });
    B.sprite(22, 20.4, ART.fountain(), { fps: 6, sw: 64, sh: 22 });
    // coffre-fort près de la maison, office du tourisme sur la place
    const chest = B.prop('chest', 25.2, 15.4, [D.vstyle.accent], { sw: 22, sh: 8 });
    B.item(chest, { id: 'v-coffre', kind: 'objet', title: 'Coffre-fort', label: 'Coffre-fort', action: () => COFFRE.open() });
    const off = B.building(24.6, 26.8, { w: 128, wallH: 56, wall: 'plaster', wallColor: '#a8c0d8', roof: 'slate', sign: 'TOURISME', signStyle: 'board', signColor: '#52a0ff', windows: 2, awning: '#52a0ff', door: 'glass', seed: 41 });
    B.item(off, { id: 'v-tourisme', kind: 'ressource', title: 'Office du tourisme', label: 'Office du tourisme', x: off.door.x, y: off.door.y, h: 60, action: () => UI.reco() });
    const board = B.prop('noticeBoard', 29.6, 30.6, [7], { sw: 28, sh: 8 });
    B.item(board, { id: 'v-envies', kind: 'ressource', title: 'Panneau des envies', label: 'Panneau des envies', action: () => UI.reco() });
    // un bâtiment par région dont la racine est comprise ; sinon, une parcelle et son écriteau
    for (const p of ['musique', 'trail']) ORDER[p].forEach((b, i) => {
      const [tx, ty] = PLOTS[p][i], r = root(p, b), C = CONTENT.region(p, b);
      const c = PG.count(p, b, 'compris'), t = PG.total(p, b), up = c >= Math.ceil(t / 2);
      if (r && SAVE.node(r.id).compris) {
        const e = B.building(tx, ty, bstyle(p, b, up, rng));
        B.item(e, { id: 'v-b-' + b, kind: 'concept', title: (r.building && r.building.name) || C.name, label: (r.building && r.building.name) || C.name, x: e.door.x, y: e.door.y, h: up ? 110 : 80,
          data: { title: (r.building && r.building.name) || C.name, kicker: (r.building && r.building.desc) || C.tagline, facts: [`Région : ${C.name}`, up ? 'Bâtiment agrandi : la moitié des sujets de la région sont compris.' : `Il s'agrandit quand la moitié des sujets de la région sont compris (${c}/${t}).`], visual: { type: 'bars', items: [{ label: 'Vus', v: Math.round(100 * PG.count(p, b, 'vu') / t) }, { label: 'Compris', v: Math.round(100 * c / t) }, { label: 'Vécus', v: Math.round(100 * PG.count(p, b, 'vecu') / t) }] } } });
        B.lampAt(tx + 3.4, ty + 0.6);
      } else {
        B.rect(Math.floor(tx), Math.floor(ty) - 2, 3, 2, M.DIRT);
        const s = B.prop('signpost', tx + 1.5, ty - 0.2, [[SIGN[b]]], { sw: 10, sh: 6 });
        B.item(s, { id: 'v-p-' + b, kind: 'concept', title: 'Parcelle : ' + C.name, label: 'Parcelle libre', data: { title: 'Parcelle : ' + C.name, kicker: `Un bâtiment s'élèvera ici quand tu auras compris « ${r ? r.name : b} ».`, facts: [`Planète ${p === 'musique' ? 'Musique' : 'Trail'} · ${C.name}`, r && r.building ? `À venir : ${r.building.name}` : ''].filter(Boolean), visual: { type: 'steps', items: ['Va dans la région', 'Relève un défi du premier sujet', 'Reviens : le bâtiment est là'] } } });
        B.sprite(tx - 0.2, ty + 0.4, ART.fence(3, 'wood'), { sw: 96, sh: 6, sx: 48, shadow: false });
      }
    });
    B.forestFill(0.6, ['leaf', 'leafB', 'leafP']);
    B.scatter(3, 3, W - 6, H - 6, 34, 3, (x, y) => { if (Math.hypot(x - 22, y - 20) < 9) return; rng() < 0.5 ? B.tree(x, y, { r: rng.int(28, 40), kind: rng() < 0.2 ? 'leafP' : 'leaf' }) : B.bush(x, y, { r: 10 }); });
    for (const [x, y] of [[17, 19.6], [27, 19.6], [22, 25.6], [33.5, 22], [12, 30.8]]) B.lampAt(x, y);
    B.animal({ kind: 'cat', x: 24, y: 16, col: '#e8a050' }); B.animal({ kind: 'duck', x: 56, y: 40, n: 2, spread: 30 });
    for (let i = 0; i < 420; i++) { const x = rng() * W, y = rng() * H; if (B.get(x | 0, y | 0) !== M.GRASS) continue; const tf = ART.tuft(rng.int(1, 30), rng() < 0.3); B.ent({ type: 'sprite', x: x * T, y: y * T, frames: tf.frames, fps: 0.8, ax: 5, ay: tf.h - 1, z: -6 }); }
    B.R.spawn = { x: 22 * T, y: 23 * T };
    B.zone({ x: 0, y: 0, w: W, h: H, name: 'Mon village', node: null });
    const R = B.finish();
    R.gateObjs = []; R.village = true;
    VILLAGE.R = R; VILLAGE.sync(R);
    return R;
  };
})();
