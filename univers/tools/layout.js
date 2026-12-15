// Contrôle de lisibilité : aucun recouvrement entre plaque du HUD, boutons, bandeau, notifications et fiche,
// sur téléphone 390 px (deux hauteurs) et bureau ; étiquettes des échelles sans chevauchement.
// node tools/layout.js [dossier de captures]
const { chromium } = require('playwright'); const path = require('path');
const OUT = process.argv[2] || '';
const SIZES = [['phone844', 390, 844, true], ['phone690', 390, 690, true], ['desktop', 1440, 900, false]];
(async () => {
  const b = await chromium.launch(); let fails = 0;
  const log = (ok, msg) => { if (!ok) fails++; console.log((ok ? 'OK    ' : 'ÉCHEC ') + msg); };
  for (const [name, w, hgt, mob] of SIZES) {
    const p = await b.newPage({ viewport: { width: w, height: hgt }, deviceScaleFactor: 1, hasTouch: mob, isMobile: mob });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?fresh=1&admin=1&nocine=1&region=trail-courses&hour=12&at=40,30');
    await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
    await p.evaluate(() => { SAVE.data.welcomed = 1; UI.closeFull(); });
    // échantillonne les rectangles visibles et cherche les recouvrements
    await p.evaluate(() => {
      window.__hits = []; window.__maxToasts = 0;
      const vis = e => { if (!e) return false; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const rect = (n, e) => { const r = e.getBoundingClientRect(); return { n, l: r.left, t: r.top, r: r.right, b: r.bottom }; };
      window.__sample = () => {
        const L = [];
        for (const id of ['plate', 'btns', 'banner']) { const e = document.getElementById(id); if (vis(e)) L.push(rect('#' + id, e)); }
        const sh = document.getElementById('sheet'); if (sh.classList.contains('on')) { const r = sh.getBoundingClientRect(); const H = sh.offsetHeight; L.push({ n: '#sheet', l: r.left, r: r.right, b: window.innerHeight - 8, t: window.innerWidth < 760 ? window.innerHeight - 8 - H : r.top }); }
        const ts = [...document.querySelectorAll('.toast')].filter(e => !e.classList.contains('out') && vis(e)); ts.forEach((e, i) => L.push(rect('.toast' + i, e)));
        window.__maxToasts = Math.max(window.__maxToasts, ts.length);
        for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const A = L[i], B = L[j]; const ox = Math.min(A.r, B.r) - Math.max(A.l, B.l), oy = Math.min(A.b, B.b) - Math.max(A.t, B.t); if (ox > 1 && oy > 1) window.__hits.push(A.n + ' × ' + B.n); }
      };
      window.__iv = setInterval(window.__sample, 80);
    });
    const hits = async () => p.evaluate(() => { const h = [...new Set(window.__hits)]; window.__hits = []; const m = window.__maxToasts; window.__maxToasts = 0; return { h, m }; });
    const shot = async s => { if (OUT) await p.screenshot({ path: path.join(OUT, `${name}-${s}.png`) }); };
    // 1. arrivée : carton de région puis bandeau de quartier
    await p.evaluate(() => { UI.title(GAME.R); GAME.lastZone = null; });
    await p.waitForTimeout(1200); await shot('1-arrivee');
    await p.waitForTimeout(4800);
    let r = await hits(); log(!r.h.length, `${name} arrivée (carton + quartier) ${r.h.join(', ')}`);
    const bannerGone = await p.evaluate(() => !document.getElementById('banner').classList.contains('on'));
    log(bannerGone, `${name} bandeau retiré après l'arrivée`);
    // 2. rafale de découvertes avec fiche ouverte
    await p.evaluate(() => { const its = GAME.R.items.filter(i => i.kind === 'concept' && !SAVE.seen(i.id)).slice(0, 6); its.forEach((it, k) => setTimeout(() => UI.openItem(it), k * 120)); });
    await p.waitForTimeout(900); await shot('2-rafale');
    await p.waitForTimeout(2500);
    r = await hits(); log(!r.h.length && r.m <= 2, `${name} rafale de découvertes, fiche ouverte (max ${r.m} visibles) ${r.h.join(', ')}`);
    await p.evaluate(() => UI.closeSheet());
    // 3. découvertes fiche fermée
    await p.evaluate(() => { for (let k = 0; k < 5; k++) UI.toast('<b>Découverte</b> essai ' + k, 'concept', { group: 'découvertes', short: '« essai »' }); });
    await p.waitForTimeout(500); await shot('3-toasts');
    await p.waitForTimeout(3500);
    r = await hits(); log(!r.h.length && r.m <= 2, `${name} notifications fiche fermée (max ${r.m} visibles) ${r.h.join(', ')}`);
    // 4. oscillation entre deux quartiers : aucun bandeau
    await p.waitForTimeout(3000);
    const flick = await p.evaluate(async () => {
      const [z1, z2] = GAME.R.zones; let seen = false; const iv = setInterval(() => { if (document.getElementById('banner').classList.contains('on')) seen = true; }, 40);
      for (let k = 0; k < 6; k++) { const z = k % 2 ? z2 : z1; GAME.lastZone = z; UI.zone(z); await new Promise(r => setTimeout(r, 250)); }
      await new Promise(r => setTimeout(r, 1500)); clearInterval(iv); return seen;
    });
    log(!flick, `${name} oscillation entre quartiers sans bandeau`);
    // 5. changement de région pendant un bandeau : retrait garanti
    await p.evaluate(() => { GAME.lastZone = GAME.R.zones[1]; UI.zone(GAME.R.zones[1]); });
    await p.waitForTimeout(1000);
    await p.evaluate(() => MAP.travel('trail-courir'));
    await p.waitForTimeout(9000);
    const after = await p.evaluate(() => ({ on: document.getElementById('banner').classList.contains('on'), id: GAME.R.id }));
    r = await hits(); log(!after.on && after.id === 'trail-courir' && !r.h.length, `${name} voyage : bandeau retiré, pas de recouvrement ${r.h.join(', ')}`);
    // 6. échelles : étiquettes sans chevauchement, dans le cadre
    if (name !== 'desktop' || true) {
      const sc = await p.evaluate(async () => {
        const out = []; const sh = document.getElementById('sheet'), inn = sh.querySelector('.in');
        const all = []; for (const pl in UCONTENT) for (const br in UCONTENT[pl].regions) for (const c of UCONTENT[pl].regions[br].concepts || []) if (c.visual && c.visual.type === 'scale') all.push(c);
        sh.classList.add('on'); UI.sheetOpen = { kind: 'concept' };
        for (const c of all) {
          inn.innerHTML = ''; const body = document.createElement('div'); body.className = 'sh-b'; inn.append(body);
          const v = UI.visual(c.visual); body.append(v);
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const box = v.querySelector('.v-scale').getBoundingClientRect();
          const ms = [...v.querySelectorAll('.m')].map(e => e.getBoundingClientRect());
          let bad = 0;
          for (let i = 0; i < ms.length; i++) { const A = ms[i]; if (A.left < box.left - 1 || A.right > box.right + 1 || A.bottom > box.bottom + 1 || A.top < box.top - 1) bad++; for (let j = i + 1; j < ms.length; j++) { const B = ms[j]; if (Math.min(A.right, B.right) - Math.max(A.left, B.left) > 0 && Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top) > 0) bad++; } }
          if (bad) out.push(c.id);
        }
        UI.closeSheet(); return { n: all.length, bad: out };
      });
      log(!sc.bad.length, `${name} échelles : ${sc.n} contrôlées, ${sc.bad.length} en défaut ${sc.bad.slice(0, 5).join(', ')}`);
    }
    // capture d'une fiche à échelle et d'un bandeau
    await p.evaluate(() => { const it = GAME.R.items.find(i => i.kind === 'concept' && i.data.visual && i.data.visual.type === 'scale') || GAME.R.items.find(i => i.kind === 'concept'); UI.openItem(it); });
    await p.waitForTimeout(700); await shot('4-fiche');
    log(!errs.length, `${name} aucune erreur de page ${errs.slice(0, 2).join(' | ')}`);
    await p.evaluate(() => clearInterval(window.__iv));
    await p.close();
  }
  await b.close(); process.exit(fails ? 1 : 0);
})();
