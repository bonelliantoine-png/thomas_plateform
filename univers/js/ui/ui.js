/* Interface : HUD discret, fiches, bannières, notifications, entrées (clavier, souris, doigt, joystick), carnet, réglages. */
(function () {
  'use strict';
  const UI = window.UI = {};
  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const k in attrs) { if (k === 'class') e.className = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] != null) e.setAttribute(k, attrs[k]); }
    for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c));
    return e;
  };
  UI.h = h;
  const KCOL = { concept: '#ffd84f', ressource: '#52f2ff', experience: '#ff8f3a', defi: '#a66bff', jeu: '#ff4fa0', pnj: '#f3ead6', objet: '#7cc46a', secret: '#e6c06a', gate: '#e25a5a' };
  const KLAB = { concept: 'Concept', ressource: 'Ressource', experience: 'Expérience réelle', defi: 'Défi', jeu: 'Mini-jeu', pnj: 'Rencontre', objet: 'Objet', secret: 'Secret', gate: 'Passage gardé' };
  UI.KCOL = KCOL; UI.KLAB = KLAB;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* icônes pixel des boutons */
  function pxIcon(rows, cols) {
    const b = PX.buf(14, 14);
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (cols[ch]) b.set(x, y, PX.hex(cols[ch])); }));
    const c = b.canvas(); return c;
  }
  const ICONS = {
    carnet: pxIcon(['..##########..', '.#oooooooooo#.', '.#o########o#.', '.#o#pppppp#o#.', '.#o#pyyyyp#o#.', '.#o#pppppp#o#.', '.#o#pyyp###o#.', '.#o#pppppp#o#.', '.#o#pyyyyp#o#.', '.#o########o#.', '.#oooooooooo#.', '.##########w#.', '..........w#..', '..............'], { '#': '#1a1426', o: '#c0405a', p: '#fff6e8', y: '#a66bff', w: '#ffd84f' }),
    carte: pxIcon(['.....####.....', '...##bbgg##...', '..#bbbggggg#..', '.#bbgggbbbbb#.', '.#bgggbbbbgg#.', '#bbbgbbbbgggg#', '#bbbbbbbgggbb#', '#ggbbbbggggbb#', '#gggbbbbggbbb#', '.#ggbbbbbbbb#.', '.#bbbbbggbbb#.', '..#bbbbgggb#..', '...##bbbb##...', '.....####.....'], { '#': '#1a1426', b: '#4f9aff', g: '#7cc46a' }),
    village: pxIcon(['......#.......', '.....#r#......', '....#rrr#.....', '...#rrrrr#....', '..#rrrrrrr#...', '.#rrrrrrrrr#..', '###########...', '.#ppppppppp#..', '.#pwwpppwwp#..', '.#pwwpppwwp#..', '.#ppp###ppp#..', '.#ppp#d#ppp#..', '.###########..', '..............'], { '#': '#1a1426', r: '#e25a5a', p: '#f1e4cc', w: '#52f2ff', d: '#a06b48' }),
    menu: pxIcon(['..............', '.############.', '.#wwwwwwwwww#.', '.############.', '..............', '.############.', '.#wwwwwwwwww#.', '.############.', '..............', '.############.', '.#wwwwwwwwww#.', '.############.', '..............', '..............'], { '#': '#1a1426', w: '#fff6e8' })
  };
  UI.ICONS = ICONS;
  function iconBtn(key, title, fn) { const b = h('button', { class: 'ib frame', title, 'aria-label': title, onclick: e => { e.stopPropagation(); AUDIO.unlock(); fn(); } }, h('i', { class: 'dot' })); const c = ICONS[key].cloneNode(); c.getContext('2d').drawImage(ICONS[key], 0, 0); b.prepend(c); return b; }

  UI.init = function () {
    document.body.append(
      h('div', { id: 'hud' },
        h('div', { id: 'plate', class: 'frame' }, h('div', { class: 'r', id: 'pl-r' }, ''), h('div', { class: 'z', id: 'pl-z' }, ''), h('div', { class: 'prog' }, h('span', { id: 'pl-n' }, '0'), h('span', { class: 'bar' }, h('i', { id: 'pl-bar' })))),
        h('div', { id: 'btns' }, iconBtn('carnet', 'Carnet (C)', () => UI.carnet()), iconBtn('carte', 'Carte (M)', () => UI.map()), iconBtn('village', 'Village (V)', () => UI.village()), iconBtn('menu', 'Réglages', () => UI.menu())),
        h('button', { id: 'abtn', onclick: e => { e.stopPropagation(); AUDIO.unlock(); if (GAME.near) GAME.interact(GAME.near); } }),
        h('div', { id: 'joy' }, h('i')),
        h('div', { id: 'hint' }, '')
      ),
      h('div', { id: 'banner', class: 'frame' }),
      h('div', { id: 'toasts' }),
      h('div', { id: 'nearlab' }),
      h('div', { id: 'sheet', class: 'frame', role: 'dialog' }, h('div', { class: 'in' })),
      h('div', { id: 'full', class: 'full', onclick: e => { if (e.target.id === 'full') UI.closeFull(); } }),
      h('div', { id: 'game-ov', class: 'full' })
    );
    const touch = matchMedia('(pointer: coarse)').matches;
    $('#hint').textContent = touch ? 'Glisse pour marcher · touche un objet pour le découvrir' : 'Flèches ou ZQSD pour marcher · E pour découvrir · Maj pour courir';
    setTimeout(() => { $('#hint').style.opacity = 0; }, 9000);
    bindInput();
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { placeToasts(); if (NOTE.cur) placeBanner(); }); ['#sheet', '#plate', '#btns'].forEach(q => ro.observe($(q))); }
    window.addEventListener('resize', () => { placeToasts(); if (NOTE.cur) placeBanner(); });
    UI.refresh();
    if (!SAVE.data.welcomed && !GAME.Q.get('at')) UI.welcome();
  };
  UI.welcome = function () {
    const body = h('div', { style: 'text-align:center' },
      h('p', { class: 'kick', style: 'font-size:17px' }, 'Chaque passion est une planète. Chaque région, une branche à explorer.'),
      h('div', { class: 'v-steps', style: 'margin:12px 0' }, h('div', {}, h('b', {}, '1'), 'Promène-toi'), h('div', {}, h('b', {}, '2'), 'Touche ce qui brille'), h('div', {}, h('b', {}, '3'), 'Comprends, vis, rapporte au village')),
      h('p', { class: 'note' }, matchMedia('(pointer: coarse)').matches ? 'Glisse le doigt pour marcher, touche un objet pour le découvrir, pince pour voir la planète.' : 'Flèches ou ZQSD pour marcher, E pour découvrir, C carnet, M carte, V village.'),
      h('div', { class: 'acts', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: () => { SAVE.data.welcomed = 1; SAVE.save(); AUDIO.unlock(); UI.closeFull(); } }, 'Commencer'), h('button', { class: 'btn ghost', onclick: () => { SAVE.data.welcomed = 1; SAVE.save(); UI.closeFull(); VILLAGE.open(); } }, 'Mon personnage')));
    UI.full('Univers des possibles', body);
  };

  /* ---------- progression ---------- */
  UI.refresh = function () {
    const R = GAME.R; if (!R) return;
    $('#pl-r').textContent = R.name;
    const items = R.items.filter(i => i.kind !== 'gate');
    const seen = items.filter(i => SAVE.seen(i.id)).length;
    $('#pl-n').textContent = `${seen} / ${items.length}`;
    $('#pl-bar').style.width = (100 * seen / Math.max(1, items.length)) + '%';
    const z = GAME.lastZone;
    $('#pl-z').textContent = z ? z.name : '';
  };
  function stateChips(nodeId) {
    const n = SAVE.node(nodeId);
    return `<span class="st"><span class="${n.vu ? 'on' : ''}">VU</span><span class="${n.compris ? 'on' : ''}">COMPRIS</span><span class="${n.vecu ? 'on' : ''}">VÉCU</span></span>`;
  }
  UI.stateChips = stateChips;

  /* ---------- messages : un seul bandeau à la fois (carton de région puis quartier), sous la rangée du HUD ---------- */
  const NOTE = { q: [], cur: null, t: 0, zoneT: 0, zoneHist: [] };
  UI.hudBottom = function () {
    const a = $('#plate'), b = $('#btns'); let y = 0;
    for (const e of [a, b]) if (e) y = Math.max(y, e.getBoundingClientRect().bottom);
    return y;
  };
  function placeBanner() { $('#banner').style.top = Math.round(UI.hudBottom() + 8) + 'px'; }
  function nextNote() {
    clearTimeout(NOTE.t); NOTE.t = 0;
    const b = $('#banner');
    const n = NOTE.q.shift();
    if (!n || UI.sheetOpen || $('#full').classList.contains('on')) { NOTE.cur = null; NOTE.q.length = 0; b.classList.remove('on'); return; }
    NOTE.cur = n; b.className = 'frame on' + (n.big ? ' big' : ''); b.innerHTML = n.html; placeBanner();
    NOTE.t = setTimeout(() => { b.classList.remove('on'); NOTE.cur = null; NOTE.t = setTimeout(nextNote, 320); }, n.dur);
  }
  function pushNote(n) {
    if (n.kind === 'zone') NOTE.q = NOTE.q.filter(x => x.kind !== 'zone');
    NOTE.q.push(n);
    if (!NOTE.cur && !NOTE.t) nextNote();
  }
  /* efface tout bandeau (changement de région, fiche ou écran ouverts) */
  UI.clearNotes = function () {
    clearTimeout(NOTE.t); clearTimeout(NOTE.zoneT); NOTE.t = NOTE.zoneT = 0; NOTE.q.length = 0; NOTE.cur = null;
    const b = $('#banner'); if (b) b.classList.remove('on');
  };
  UI.zone = function (z) {
    UI.refresh();
    if (z.node) SAVE.setNode(z.node, 'vu') && UI.refresh();
    // pas de bandeau si l'on oscille entre deux quartiers (3 changements en moins de 2 s) ; sinon après un court instant stable
    const now = performance.now(); NOTE.zoneHist = NOTE.zoneHist.filter(t => now - t < 2000); NOTE.zoneHist.push(now);
    clearTimeout(NOTE.zoneT);
    if (NOTE.zoneHist.length >= 3) { NOTE.q = NOTE.q.filter(x => x.kind !== 'zone'); if (NOTE.cur && NOTE.cur.kind === 'zone') { NOTE.cur.dur = 0; clearTimeout(NOTE.t); $('#banner').classList.remove('on'); NOTE.cur = null; NOTE.t = setTimeout(nextNote, 320); } return; }
    NOTE.zoneT = setTimeout(() => {
      if (GAME.lastZone !== z) return;
      const node = z.node && CONTENT.node(GAME.R.planet, z.node);
      pushNote({ kind: 'zone', dur: 2400, html: `<div class="k">${esc(GAME.R.name)}</div><div class="n">${esc(z.name)}</div>${node ? `<div class="s"><span>${esc(node.name)}</span> ${stateChips(z.node)}</div>` : ''}` });
    }, 700);
  };
  /* carton d'arrivée dans une région : passe avant le bandeau de quartier */
  UI.title = function (R) {
    const pl = window.PLANETS && PLANETS[R.planet];
    const C = R.planet && CONTENT.region(R.planet, R.branch);
    NOTE.q = NOTE.q.filter(x => x.kind !== 'title');
    NOTE.q.unshift({ kind: 'title', big: true, dur: 2600, html: `<div class="k">${esc(pl ? pl.name : 'Mon village')}</div><div class="n">${esc(R.name)}</div>${C && C.tagline ? `<div class="s">${esc(C.tagline)}</div>` : ''}` });
    if (NOTE.cur && NOTE.cur.kind === 'zone') { clearTimeout(NOTE.t); $('#banner').classList.remove('on'); NOTE.cur = null; NOTE.t = setTimeout(nextNote, 200); }
    else if (!NOTE.cur && !NOTE.t) nextNote();
  };

  /* ---------- notifications : file d'attente, 2 visibles au plus (1 si la fiche est ouverte sur téléphone), rafales regroupées ---------- */
  const TQ = { q: [], live: [] };
  const phone = () => window.innerWidth < 760;
  function toastSlots() { return UI.sheetOpen && phone() ? 1 : 2; }
  function placeToasts() {
    const box = $('#toasts'); if (!box) return;
    const sh = $('#sheet');
    if (UI.sheetOpen && phone()) box.style.bottom = Math.round(sh.offsetHeight + 8 + 8) + 'px';
    else box.style.bottom = '';
  }
  UI.placeToasts = placeToasts;
  /* écran plein ouvert : les messages s'affichent dans une barre en bas du cadre, l'un après l'autre */
  function fullNotes() {
    const fr = $('#full.on > .frame'); if (!fr || !TQ.q.length) return;
    let bar = fr.querySelector('.fnote'); if (bar && bar.dataset.busy) return;
    if (!bar) { bar = h('div', { class: 'fnote' }); fr.append(bar); }
    const n = TQ.q.shift(); bar.innerHTML = ''; bar.append(h('span', { html: n.html })); bar.dataset.busy = 1; bar.classList.add('on');
    setTimeout(() => { bar.classList.remove('on'); delete bar.dataset.busy; setTimeout(fullNotes, 250); }, n.dur || 2400);
  }
  function pumpToasts() {
    if ($('#full').classList.contains('on')) { fullNotes(); return; }
    placeToasts();
    while (TQ.live.length < toastSlots() && TQ.q.length) {
      let n = TQ.q.shift();
      // rafale : les découvertes en attente sont regroupées en une seule notification
      if (n.group) { const same = TQ.q.filter(x => x.group === n.group); if (same.length) { TQ.q = TQ.q.filter(x => x.group !== n.group); const last = same[same.length - 1]; n = { kind: n.kind, group: n.group, html: `<b>${same.length + 1} ${n.group}</b> dont ${last.short}` }; } }
      const t = h('div', { class: 'toast frame' }, h('span', { html: n.html }));
      if (n.kind) { const ic = ART.icon(n.kind); const c = document.createElement('canvas'); c.width = ic.width; c.height = ic.height; c.getContext('2d').drawImage(ic, 0, 0); t.prepend(c); }
      $('#toasts').append(t); TQ.live.push(t);
      setTimeout(() => { t.classList.add('out'); setTimeout(() => { t.remove(); TQ.live = TQ.live.filter(x => x !== t); pumpToasts(); }, 350); }, n.dur || 2600);
    }
    // trop de notifications visibles pour la place : la plus ancienne s'efface
    while (TQ.live.length > toastSlots()) { const t = TQ.live.shift(); t.remove(); }
  }
  UI.toast = function (html, kind, opts = {}) {
    const n = Object.assign({ html, kind }, opts);
    TQ.q.push(n); if (TQ.q.length > 8) TQ.q.splice(0, TQ.q.length - 8);
    pumpToasts();
  };
  UI.pumpToasts = pumpToasts;
  /* étiquette HTML de l'objet proche (lisible, nette) ; appelée à chaque image par le moteur */
  let labIt = null;
  UI.nearLabel = function (it, sx, sy) {
    const el = $('#nearlab'); if (!el) return;
    if (!it || UI.sheetOpen || GAME.paused) { if (labIt) { el.classList.remove('on'); labIt = null; } return; }
    if (it !== labIt) {
      labIt = it; el.innerHTML = '';
      const ic = ART.icon(it.kind); const c = document.createElement('canvas'); c.width = ic.width; c.height = ic.height; c.getContext('2d').drawImage(ic, 0, 0);
      const s = it.label || it.title || ''; el.append(c, h('span', {}, s.length > 34 ? s.slice(0, 33) + '…' : s));
      el.classList.add('on');
    }
    el.style.left = Math.round(Math.max(60, Math.min(window.innerWidth - 60, sx))) + 'px'; el.style.top = Math.round(sy) + 'px';
  };
  UI.onNear = function (it) {
    const a = $('#abtn');
    if (it && matchMedia('(pointer: coarse)').matches) {
      a.innerHTML = ''; const ic = ART.icon(it.kind); const c = document.createElement('canvas'); c.width = ic.width; c.height = ic.height; c.getContext('2d').drawImage(ic, 0, 0); a.append(c); a.classList.add('on');
    } else a.classList.remove('on');
  };

  /* ---------- fiche ---------- */
  UI.sheetOpen = false;
  UI.openItem = function (it) {
    AUDIO.unlock();
    const first = SAVE.markSeen(it.id);
    if (it.node && it.kind !== 'gate') { SAVE.setNode(it.node, 'vu'); }
    if (first && it.kind !== 'gate') { const short = esc(it.title.length > 40 ? it.title.slice(0, 38) + '…' : it.title); AUDIO.blip('discover'); UI.toast(`<b>Découverte</b> ${short}`, it.kind, { group: 'découvertes', short: `« ${short} »` }); }
    else AUDIO.blip('open');
    UI.refresh();
    const sh = $('#sheet'), inn = $('.in', sh);
    sh.style.setProperty('--k', KCOL[it.kind] || '#ffd84f');
    inn.innerHTML = '';
    inn.append(header(it));
    const body = h('div', { class: 'sh-b' });
    const acts = h('div', { class: 'acts' });
    (RENDER[it.kind] || RENDER.concept)(it, body, acts);
    inn.append(body, acts);
    sh.classList.add('on'); UI.sheetOpen = it; GAME.paused = false;
    inn.scrollTop = 0;
    UI.clearNotes(); pumpToasts();
  };
  UI.closeSheet = function () { $('#sheet').classList.remove('on'); UI.sheetOpen = false; if (dlgTimer) clearInterval(dlgTimer); pumpToasts(); };
  function header(it) {
    const top = h('div', { class: 'sh-top' });
    const ill = h('div', { class: 'sh-ill' });
    const src = it.npc ? (it.npc.spr.down.idle[0]) : it.ent && (it.ent.cv || (it.ent.frames && it.ent.frames[0]) || (it.ent.spr && it.ent.spr.crown));
    if (src) {
      const k = Math.max(1, Math.min(4, Math.floor(88 / Math.max(src.width, src.height))));
      const c = document.createElement('canvas'); c.width = src.width * k; c.height = src.height * k;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, c.width, c.height);
      ill.append(c);
    }
    const ic = ART.icon(it.kind); const icc = document.createElement('canvas'); icc.width = ic.width; icc.height = ic.height; icc.getContext('2d').drawImage(ic, 0, 0);
    const node = it.node && CONTENT.node(it.planet || GAME.R.planet, it.node);
    const crumb = h('div', { class: 'crumb', html: node ? `${esc(planetName())} › ${esc(node.name)} ${stateChips(it.node)}` : esc(GAME.R.name) });
    const hd = h('div', { class: 'sh-h' }, h('span', { class: 'badge' }, icc, KLAB[it.kind] || ''), h('div', { class: 'sh-t' }, it.kind === 'pnj' ? it.data.name : it.title), crumb);
    top.append(ill, hd, h('button', { class: 'x', 'aria-label': 'Fermer', onclick: () => UI.closeSheet() }, '✕'));
    return top;
  }
  function planetName() { return GAME.R.planet === 'musique' ? 'Musique' : GAME.R.planet === 'trail' ? 'Trail' : 'Village'; }

  /* ---------- schémas ---------- */
  /* échelle : étiquettes réparties en rangées au-dessus et au-dessous du rail, sans jamais se chevaucher */
  function layoutScale(box, labs, ends, tries = 0) {
    const W = box.clientWidth;
    if (!W) { if (tries < 30) requestAnimationFrame(() => layoutScale(box, labs, ends, tries + 1)); return; }
    const RH = 16, GAP = 8, rows = [], ticks = [];
    const put = (x0, w, allowed, x) => { for (const r of allowed) { const L = rows[r] || (rows[r] = []); if (!L.every(([a, b]) => x0 + w + GAP <= a || x0 >= b + GAP)) continue; if (ticks.some(t => t.r > r && t.r % 2 === r % 2 && t.x >= x0 - 3 && t.x <= x0 + w + 3)) continue; if (x != null && rows.some((R2, k) => R2 && k < r && k % 2 === r % 2 && R2.some(([a, b]) => x >= a - 3 && x <= b + 3))) continue; L.push([x0, x0 + w]); if (x != null) ticks.push({ x, r }); return r; } return null; };
    const order = []; for (let k = 0; k < 12; k++) order.push(k);           // pair = au-dessus (k/2), impair = au-dessous
    const below = order.filter(k => k % 2);
    const lw = ends.map(e => e.offsetWidth);
    const eRow = [put(0, lw[0], below), put(W - lw[1], lw[1], below)];
    const pl = labs.map(l => { const w = l.el.offsetWidth, x = l.p / 100 * W; const x0 = Math.max(0, Math.min(W - w, x - w / 2)); let r = put(x0, w, order, x); if (r == null) r = put(x0, w, order, null); if (r == null) r = 0; return { l, x, x0, r }; });
    const nA = Math.max(0, ...pl.filter(o => o.r % 2 === 0).map(o => o.r / 2 + 1)), nB = Math.max(1, ...pl.concat(eRow.map(r => ({ r }))).filter(o => o.r % 2 === 1).map(o => (o.r - 1) / 2 + 1));
    const railT = nA * RH + (nA ? 6 : 2), belowT = railT + 12 + 6;
    box.style.height = (belowT + nB * RH) + 'px';
    box.querySelector('.rail').style.top = railT + 'px';
    for (const o of pl) {
      const top = o.r % 2 === 0 ? (nA - 1 - o.r / 2) * RH : belowT + (o.r - 1) / 2 * RH;
      Object.assign(o.l.el.style, { left: o.x0 + 'px', top: top + 'px' });
      const t0 = o.r % 2 === 0 ? top + RH - 2 : railT + 12, t1 = o.r % 2 === 0 ? railT : top + 1;
      Object.assign(o.l.tk.style, { left: Math.round(o.x) + 'px', top: Math.min(t0, t1) + 'px', height: Math.max(4, Math.abs(t1 - t0)) + 'px' });
    }
    ends[0].style.left = '0px'; ends[1].style.left = (W - lw[1]) + 'px';
    ends.forEach((e, i) => { e.style.top = (belowT + (eRow[i] - 1) / 2 * RH) + 'px'; });
  }
  UI.visual = function (v) {
    if (!v || v.type === 'none') return null;
    const d = h('div', { class: 'vis' });
    if (v.type === 'steps') d.append(h('div', { class: 'v-steps' }, v.items.map((s, i) => h('div', {}, h('b', {}, String(i + 1)), s))));
    else if (v.type === 'scale') {
      const box = h('div', { class: 'v-scale' }, h('div', { class: 'rail' }));
      const lg = v.min > 0 && v.max / v.min >= 100, pos = x => lg ? Math.log(x / v.min) / Math.log(v.max / v.min) : (x - v.min) / (v.max - v.min);
      const labs = (v.marks || []).map(m => { const p = Math.max(0, Math.min(100, pos(m.v) * 100)); const el = h('div', { class: 'm' }, `${m.label} · ${m.v}`); const tk = h('i', { class: 'tk' }); box.append(el, tk); return { el, tk, p }; });
      const ends = [h('span', { class: 'm', style: 'color:var(--mute)' }, `${v.min} ${v.unit || ''}`), h('span', { class: 'm', style: 'color:var(--mute)' }, `${v.max} ${v.unit || ''}`)];
      box.append(...ends);
      layoutScale(box, labs, ends);
      d.append(box);
    } else if (v.type === 'compare') d.append(h('div', { class: 'v-cmp' }, [v.a, v.b].map(s => h('div', {}, h('b', {}, s.label), h('ul', {}, (s.items || []).map(x => h('li', {}, x)))))));
    else if (v.type === 'timeline') d.append(h('div', { class: 'v-tl' }, v.items.map(x => h('div', {}, h('b', {}, x.year), x.label))));
    else if (v.type === 'bars') d.append(h('div', { class: 'v-bars' }, v.items.map(x => h('div', {}, h('span', {}, x.label), h('i', { style: `width:${Math.max(4, x.v)}%` })))));
    else if (v.type === 'cycle') {
      const n = v.items.length, W = 300, H = n > 6 ? 230 : 180, r = n > 6 ? 82 : 60;
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'v-cyc'); svg.style.width = '100%'; svg.style.maxWidth = '340px';
      const hues = ['#ff4f6a', '#ff7a45', '#ffb03a', '#ffe14a', '#c6ec4a', '#6fdc5a', '#45d6a0', '#3fc8e0', '#4f9aff', '#7a6bff', '#b05aff', '#ff4fc8'];
      svg.innerHTML = `<circle cx="${W / 2}" cy="${H / 2}" r="${r}" fill="none" stroke="#1a1426" stroke-width="3" stroke-dasharray="6 5"/>` + v.items.map((s, i) => {
        const a = -Math.PI / 2 + i / n * Math.PI * 2, x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r;
        const col = hues[Math.floor(i / n * 12) % 12];
        return `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="${col}" stroke="#1a1426" stroke-width="2"/><text x="${x + Math.cos(a) * 18}" y="${y + Math.sin(a) * 18 + 4}" font-size="11" text-anchor="middle" font-family="Inter,system-ui" fill="#1a1426">${esc(s)}</text>`;
      }).join('');
      d.append(svg);
    }
    return d;
  };

  /* ---------- contenus des fiches par type ---------- */
  const fmtRes = r => [r.type === 'video' ? 'Vidéo' : r.type === 'podcast' ? 'Podcast' : r.type === 'course' ? 'Cours' : 'Article', r.minutes ? `${r.minutes} min` : null, r.lang ? r.lang.toUpperCase() : null, r.source].filter(Boolean);
  let dlgTimer = null;
  const RENDER = {
    concept(it, b, a) {
      const c = it.data;
      if (c.kicker) b.append(h('p', { class: 'kick' }, c.kicker));
      const v = UI.visual(c.visual); if (v) b.append(v);
      if (c.facts && c.facts.length) b.append(h('ul', { class: 'facts' }, c.facts.map(f => h('li', {}, f))));
      if (UI.hasArticle && UI.hasArticle(it)) a.append(h('button', { class: 'btn more-btn', onclick: () => UI.article(it) }, 'J\'en veux plus !'));
      relatedNodeAction(it, a);
    },
    secret(it, b, a) { b.append(h('p', { class: 'kick' }, it.data.text || '')); relatedNodeAction(it, a); },
    ressource(it, b, a) {
      const r = it.data;
      b.append(h('div', { class: 'meta' }, fmtRes(r).map(x => h('span', { class: 'chip' }, x))));
      if (it.intro) b.append(h('p', { class: 'kick' }, 'Pour découvrir le sujet.'));
      if (r.note) b.append(h('p', { class: 'note' }, r.note));
      a.append(h('a', { class: 'btn', href: r.url, target: '_blank', rel: 'noopener', onclick: () => AUDIO.blip('good') }, r.type === 'video' ? '▶ Regarder' : 'Lire'));
    },
    experience(it, b, a) {
      const q = it.data;
      b.append(h('div', { class: 'meta' }, [q.kind, q.where, q.price, q.mode].filter(Boolean).map(x => h('span', { class: 'chip' }, x))));
      if (q.org) b.append(h('p', { class: 'kick' }, q.org));
      if (q.note) b.append(h('p', {}, q.note));
      if (q.date) b.append(h('p', { class: 'note' }, q.date));
      if (q.url) a.append(h('a', { class: 'btn ghost', href: q.url, target: '_blank', rel: 'noopener' }, 'Voir le lieu'));
      const key = 'vecu:' + q.id;
      const sim = (SAVE.data.similar || {})[q.id];
      const status = h('p', { class: 'note' }, sim ? `Expérience similaire : « ${sim} »` : '');
      const markVecu = () => {
        if (!SAVE.seen(key)) SAVE.markSeen(key);
        if (SAVE.setNode(it.node, 'vecu')) UI.toast(`<b>Vécu</b> ${esc(CONTENT.node(GAME.R.planet, it.node).name)}`, 'experience');
        AUDIO.blip('good'); UI.refresh();
        btn.classList.add('done'); btn.textContent = '✓ Vécu';
      };
      const btn = h('button', { class: 'btn' + (SAVE.seen(key) ? ' done' : ''), onclick: () => { if (!SAVE.seen(key)) markVecu(); } }, SAVE.seen(key) ? '✓ Vécu' : 'Je l\'ai vécu');
      // 2. expérience similaire, avec une phrase
      const simBox = h('div', { class: 'xp-box' });
      const simBtn = h('button', { class: 'btn ghost', onclick: () => {
        simBox.innerHTML = '';
        const inp = h('input', { class: 'inp', type: 'text', maxlength: 120, placeholder: 'Ex. : un trail de 15 km près de chez moi', value: sim || '' });
        simBox.append(h('label', { class: 'lab' }, 'Qu\'as-tu vécu ?'), inp, h('button', { class: 'btn', onclick: () => {
          const t = inp.value.trim(); if (!t) { inp.focus(); return; }
          (SAVE.data.similar = SAVE.data.similar || {})[q.id] = t; SAVE.save();
          status.textContent = `Expérience similaire : « ${t} »`; simBox.innerHTML = ''; markVecu();
        } }, 'Valider'));
        inp.focus();
      } }, 'J\'ai vécu une expérience similaire');
      // 3. preuve optionnelle (démonstration : rien n'est conservé)
      const proofBox = h('div', { class: 'xp-box' });
      const proofBtn = h('button', { class: 'btn ghost', onclick: () => {
        proofBox.innerHTML = '';
        const prev = h('div', { class: 'xp-prev' });
        const file = h('input', { type: 'file', accept: 'image/*', class: 'inp', onchange: e => { const f = e.target.files[0]; prev.innerHTML = ''; if (!f) return; const img = h('img', { alt: 'Aperçu de la preuve' }); img.src = URL.createObjectURL(f); prev.append(img); } });
        const bib = h('input', { class: 'inp', type: 'text', inputmode: 'numeric', placeholder: 'N° de dossard (facultatif)' });
        const link = h('input', { class: 'inp', type: 'url', placeholder: 'Lien : résultats, photo… (facultatif)' });
        proofBox.append(h('label', { class: 'lab' }, 'Photo ou scan (billet, dossard)'), file, prev, bib, link,
          h('p', { class: 'note' }, 'Démonstration : la preuve n\'est pas encore conservée.'),
          h('button', { class: 'btn', onclick: () => { proofBox.innerHTML = ''; UI.toast('<b>Preuve ajoutée</b> (démonstration)', 'experience'); markVecu(); } }, 'Ajouter la preuve'));
      } }, 'J\'ajoute une preuve');
      b.append(status);
      a.append(btn, simBtn, proofBtn);
      a.after && setTimeout(() => a.after(simBox, proofBox), 0);
    },
    defi(it, b, a) {
      const ch = it.data;
      b.append(h('p', { class: 'kick' }, ch.intro || (ch.type === 'quiz' ? `${ch.questions.length} questions. 3 bonnes réponses sur 4 pour « Compris ».` : 'Réussis pour obtenir « Compris ».')));
      const n = SAVE.node(it.node);
      a.append(h('button', { class: 'btn', onclick: () => { UI.closeSheet(); GAMES.play(it); } }, n.compris ? 'Rejouer' : 'Relever le défi'));
    },
    jeu(it, b, a) {
      const info = GAMES.info(it.game);
      b.append(h('p', { class: 'kick' }, info.pitch));
      if (info.how) b.append(h('ul', { class: 'facts' }, info.how.map(x => h('li', {}, x))));
      a.append(h('button', { class: 'btn', onclick: () => { UI.closeSheet(); GAMES.play(it); } }, '▶ Jouer'));
    },
    pnj(it, b, a) {
      const n = it.data;
      b.append(h('div', { class: 'dlg-n' }, n.role));
      const box = h('div', { class: 'dlg' }); b.append(box);
      let li = 0;
      const next = h('button', { class: 'btn' }, 'Suite');
      function show() {
        const s = n.lines[li] || ''; let k = 0; box.textContent = '';
        if (dlgTimer) clearInterval(dlgTimer);
        dlgTimer = setInterval(() => { k += 2; box.textContent = s.slice(0, k); if (k >= s.length) { clearInterval(dlgTimer); dlgTimer = null; } }, 18);
        next.textContent = li < n.lines.length - 1 ? 'Suite' : 'Merci !';
      }
      next.onclick = () => {
        if (dlgTimer) { clearInterval(dlgTimer); dlgTimer = null; box.textContent = n.lines[li]; return; }
        if (li < n.lines.length - 1) { li++; show(); AUDIO.blip('open'); }
        else {
          UI.closeSheet();
          if (n.concept) { const c = GAME.R.items.find(i => i.id === n.concept); if (c && !SAVE.seen(c.id)) { UI.toast(`Indice : cherche « ${esc(c.title)} »`, 'concept'); c.hint = Date.now(); } }
        }
      };
      a.append(next);
      show();
    },
    objet(it, b, a) {
      const o = it.data;
      b.append(h('p', { class: 'kick' }, o.desc || ''));
      if (it.village) {
        a.append(h('button', { class: 'btn', onclick: () => { UI.closeSheet(); VILLAGE.place(o); } }, 'Déplacer devant moi'), h('button', { class: 'btn ghost', onclick: () => { UI.closeSheet(); VILLAGE.pickup(o); } }, 'Ranger'));
        return;
      }
      const has = SAVE.has(it.id);
      const btn = h('button', { class: 'btn' + (has ? ' done' : ''), onclick: () => { if (SAVE.collect(it.id)) { AUDIO.blip('discover'); UI.toast(`<b>Objet</b> ${esc(o.name)} rangé dans ton village`, 'objet'); btn.classList.add('done'); btn.textContent = '✓ Dans ton village'; } } }, has ? '✓ Dans ton village' : 'Rapporter au village');
      a.append(btn);
    },
    gate(it, b, a) {
      const g = it.gate; const req = CONTENT.node(GAME.R.planet, g.req), opens = CONTENT.node(GAME.R.planet, g.opens);
      b.append(h('div', { class: 'dlg-n' }, 'Le videur'));
      b.append(h('p', { class: 'dlg' }, `Derrière : ${opens ? opens.name : g.label}. Pour passer, montre-moi que tu as compris « ${req.name} ».`));
      b.append(h('p', { class: 'note' }, 'Réussis un défi ou un mini-jeu de ce sujet (« Compris »).'));
      a.append(h('button', { class: 'btn', onclick: () => { UI.closeSheet(); UI.carnet(req.id); } }, 'Voir dans le carnet'));
    }
  };
  function relatedNodeAction(it, a) {
    const n = SAVE.node(it.node);
    if (!n.compris) {
      const d = GAME.R.items.find(i => i.node === it.node && (i.kind === 'defi' || i.kind === 'jeu'));
      if (d) a.append(h('button', { class: 'btn ghost', onclick: () => { UI.closeSheet(); UI.guide(d); } }, 'Où relever le défi ?'));
    }
  }
  /* montre un élément : petite flèche au-dessus dans le monde */
  UI.guide = function (it) { it.hint = Date.now(); UI.toast(`Cherche ${KLAB[it.kind].toLowerCase()} : « ${esc(it.title)} »`, it.kind); GAME.walkTo(it.x, it.y + 8, it); };

  /* appelé quand un sujet passe « Compris » */
  UI.compris = function (nodeId) {
    if (SAVE.setNode(nodeId, 'compris')) {
      const n = CONTENT.node(GAME.R.planet, nodeId);
      AUDIO.blip('discover');
      UI.toast(`<b>Compris</b> ${esc(n.name)}`, 'defi');
      const before = (GAME.R.gateObjs || []).filter(o => o.open).length;
      CONTENT.refreshGates(GAME.R);
      const after = (GAME.R.gateObjs || []).filter(o => o.open).length;
      if (after > before) setTimeout(() => UI.toast('<b>Un passage s\'ouvre</b> le videur s\'écarte', 'gate'), 700);
      UI.refresh();
    }
  };

  /* ---------- entrées ---------- */
  function bindInput() {
    const cv = $('#game');
    window.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT') return;
      AUDIO.unlock();
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (GAMES.active) { GAMES.key && GAMES.key(e); return; }
      if (k === 'Escape') { if (UI.sheetOpen) UI.closeSheet(); else UI.closeFull(); return; }
      if ($('#full').classList.contains('on')) return;
      if (k === 'e' || k === ' ' || k === 'Enter') {
        if (UI.sheetOpen) { const nb = $('#sheet .acts .btn'); if (UI.sheetOpen.kind === 'pnj' && nb) nb.click(); else UI.closeSheet(); }
        else if (GAME.near) GAME.interact(GAME.near);
        e.preventDefault(); return;
      }
      if (k === 'c') return UI.carnet();
      if (k === 'm') return UI.map();
      if (k === 'v') return UI.village();
      if (k === '+' || k === '=') { GAME.setZoom(GAME.zoom + 1); return; }
      if (k === '-') { if (!GAME.setZoom(GAME.zoom - 1)) UI.map(); return; }
      GAME.keys.add(k); if (UI.sheetOpen && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'z', 'q', 's', 'd', 'w', 'a'].includes(k)) UI.closeSheet();
      if (k.startsWith('Arrow')) e.preventDefault();
    });
    window.addEventListener('keyup', e => { GAME.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); });
    window.addEventListener('blur', () => GAME.keys.clear());
    // pointeur : glisser = joystick, toucher = aller / découvrir
    const ptrs = new Map(); let pinch0 = 0, z0 = 0;
    const joy = $('#joy'), knob = $('#joy i');
    cv.addEventListener('pointerdown', e => {
      AUDIO.unlock();
      cv.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() });
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); z0 = GAME.zoom; GAME.joy = null; joy.style.display = 'none'; }
    });
    cv.addEventListener('pointermove', e => {
      const p = ptrs.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); const dz = Math.round(Math.log2(d / pinch0) * 2); if (z0 + dz < -Math.max(0, GAME.baseScale - 1) - 0 && dz < -1) { ptrs.clear(); UI.map(); return; } GAME.setZoom(z0 + dz); return; }
      const dx = p.x - p.x0, dy = p.y - p.y0, m = Math.hypot(dx, dy);
      if (m > 12 && e.pointerType !== 'mouse') {
        if (UI.sheetOpen) UI.closeSheet();
        const r = 48; const k = Math.min(1, m / r);
        GAME.joy = { active: true, dx: dx / m * k, dy: dy / m * k, mag: k };
        joy.style.display = 'block'; joy.style.left = p.x0 + 'px'; joy.style.top = p.y0 + 'px';
        knob.style.transform = `translate(${dx / m * Math.min(m, r)}px,${dy / m * Math.min(m, r)}px)`;
      }
    });
    const up = e => {
      const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId);
      joy.style.display = 'none';
      const wasJoy = GAME.joy && GAME.joy.active; GAME.joy = null;
      if (!p || wasJoy || ptrs.size) return;
      if (Math.hypot(p.x - p.x0, p.y - p.y0) > 12 || performance.now() - p.t > 600) return;
      if (UI.sheetOpen) { UI.closeSheet(); return; }
      const w = GAME.screenToWorld(e.clientX, e.clientY);
      const it = GAME.itemAt(w.x, w.y);
      if (it) { const d = Math.hypot(it.x - GAME.player.x, it.y - GAME.player.y); if (d < 52) GAME.interact(it); else GAME.walkTo(it.x, it.y + 10, it); }
      else GAME.walkTo(w.x, w.y);
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); if (e.deltaY > 0) { if (!GAME.setZoom(GAME.zoom - 1)) UI.map(); } else GAME.setZoom(GAME.zoom + 1); }, { passive: false });
  }

  /* ---------- écrans plein cadre ---------- */
  UI.full = function (title, body, opts = {}) {
    const f = $('#full'); f.innerHTML = '';
    const fr = h('div', { class: 'frame' }, h('div', { class: 'fh' }, h('h2', {}, title), opts.tools || null, h('button', { class: 'x', style: 'position:static', onclick: () => UI.closeFull() }, '✕')), h('div', { class: 'fb' }, body));
    f.append(fr); f.classList.add('on'); GAME.paused = true; UI.closeSheet(); UI.clearNotes();
    for (const t of TQ.live) t.remove(); TQ.live = [];
    return fr;
  };
  UI.closeFull = function () { $('#full').classList.remove('on'); GAME.paused = false; pumpToasts(); };

  UI.menu = function () {
    const S = SAVE.data.settings;
    const tog = (on, fn) => { const t = h('button', { class: 'tog' + (on ? ' on' : ''), onclick: () => { t.classList.toggle('on'); fn(t.classList.contains('on')); } }, h('i')); return t; };
    const body = h('div', {},
      h('div', { class: 'row' }, h('div', {}, 'Son', h('small', {}, 'Musique de la scène, oiseaux, petits sons')), tog(S.sound, v => AUDIO.setOn(v))),
      h('div', { class: 'row' }, h('div', {}, 'Bruits de pas', h('small', {}, 'Petits pas discrets en marchant')), tog(S.steps !== false, v => { S.steps = v; SAVE.save(); })),
      h('div', { class: 'row' }, h('div', {}, 'Mode explorateur libre', h('small', {}, 'Tous les passages ouverts (administration)')), tog(S.admin, v => { S.admin = v; SAVE.save(); CONTENT.refreshGates(GAME.R); })),
      h('div', { class: 'row' }, h('div', {}, 'Voile d\'écran', h('small', {}, 'Lignes de balayage discrètes, façon écran cathodique')), tog(S.crt !== false, v => { S.crt = v; SAVE.save(); })),
      h('div', { class: 'row' }, h('div', {}, 'Heure du monde', h('small', {}, 'Le jour passe en 16 minutes')), h('input', { type: 'range', min: 0, max: 23.9, step: 0.1, value: GAME.hour.toFixed(1), oninput: e => { GAME.hour = +e.target.value; } })),
      h('div', { class: 'row' }, h('div', {}, 'Commandes', h('small', {}, 'Clavier : flèches ou ZQSD, Maj pour courir, E pour découvrir, C carnet, M carte, V village, + et − zoom. Écran tactile : glisser pour marcher, toucher un objet, pincer pour zoomer.'))),
      h('div', { class: 'row' }, h('div', {}, 'Recommencer', h('small', {}, 'Efface ta progression sur cet appareil')), h('button', { class: 'btn ghost', onclick: e => { const b = e.currentTarget; if (b.dataset.sure) { SAVE.reset(); location.reload(); } else { b.dataset.sure = 1; b.textContent = 'Sûr ? Retoucher'; } } }, 'Effacer'))
    );
    UI.full('Réglages', body);
  };
  UI.village = function () { if (GAME.R.village) VILLAGE.inventory(); else VILLAGE.open(); };
  UI.exit = function (ex) {
    GAME.keys.clear(); GAME.path = null;
    if (ex.to === 'planete') { MAP.open(); return; }
    if (window.REGIONS && REGIONS[ex.to]) { UI.toast(`Direction : <b>${esc(ex.label)}</b>`); MAP.travel(ex.to); }
    else { UI.toast(`${esc(ex.label)} : bientôt accessible`); MAP.open(); }
    // recule d'un pas pour ne pas rester sur la sortie
    const P = GAME.player; const cx = (ex.x + ex.w / 2) * TER.T, cy = (ex.y + ex.h / 2) * TER.T; const dx = P.x - cx, dy = P.y - cy;
    if (Math.abs(dx) > Math.abs(dy)) P.x += Math.sign(cx < GAME.R.W * 16 ? 1 : -1) * 48; else P.y += (cy < GAME.R.H * 16 ? 48 : -48);
  };
  UI.map = function () { if (window.MAP) MAP.open(); };
  UI.carnet = function (focus) { if (window.CARNET) CARNET.open(focus); };
})();
