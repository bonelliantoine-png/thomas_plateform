/* Monde des possibles · test de bout en bout du proto (Playwright, Chromium, file://)
 * Usage : node monde/app/e2e.js [--shots dossier] [--hd]
 *   375 px : arrivée complète, recherche, quiz, un mini-jeu par domaine, GPX et audio générés, photo et série de photos,
 *            expérience avec QR simulé, attestation, montée au niveau 3 en trail, salle, visite d'un voisin,
 *            persistance après rechargement, zéro erreur de console.
 *   page publiée simulée : faux window.claude (db, user, downloads) ; sauvegarde sur le compte, export.
 *   carte jouable : marcher au toucher, au clavier et au joystick, aborder une île, entrer dans un lieu, monter au palier 5,
 *            brouillard de marche mémorisé après rechargement, mode admin (tout dévoilé), monde vierge au premier écran.
 *   1440 px : profil de démonstration, carte, fiche, mini-jeu, salles, visite.
 *   mesure : images par seconde pendant la marche (caméra qui suit l'avatar), processeur ralenti ×4, mobile.
 * Les captures sont prises à deviceScaleFactor 1 (ou 2 avec --hd). */
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const SHOTS = arg('--shots'), HD = process.argv.includes('--hd');
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

let passed = 0, failed = 0; const fails = [];
function ok(c, m) { if (!c) throw new Error(m || 'assertion'); }
async function step(name, fn) {
  const t = Date.now();
  try { await fn(); passed++; console.log('  ok  ' + name + ' (' + ((Date.now() - t) / 1000).toFixed(1) + ' s)'); }
  catch (e) { failed++; fails.push(name + ' : ' + e.message); console.log('  ÉCHEC ' + name + ' : ' + e.message.split('\n')[0]); }
}

/* ───── artefacts générés par le test ───── */
function gpx(km, dplus, daysAgo) {
  const N = 400, start = Date.now() - daysAgo * 864e5, R = km * 1000 / (2 * Math.PI), minutes = km * 7;
  let pts = '';
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), a = t * 2 * Math.PI, lat = 48.85 + R * Math.sin(a) / 111320, lon = 2.25 + R * (1 - Math.cos(a)) / (111320 * Math.cos(48.85 * Math.PI / 180));
    const ele = 60 + dplus / 4 * (1 - Math.cos(t * 4 * Math.PI));
    pts += `<trkpt lat="${lat.toFixed(6)}" lon="${lon.toFixed(6)}"><ele>${ele.toFixed(1)}</ele><time>${new Date(start + t * minutes * 6e4).toISOString()}</time></trkpt>`;
  }
  return `<?xml version="1.0"?><gpx version="1.1" creator="e2e"><trk><trkseg>${pts}</trkseg></trk></gpx>`;
}
function wav(seconds, bpm) {
  const sr = 22050, n = Math.round(seconds * sr), buf = Buffer.alloc(44 + n * 2), beat = 60 / bpm;
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const t = i / sr, tb = t % beat, kick = Math.exp(-tb * 18) * Math.sin(2 * Math.PI * (55 + 90 * Math.exp(-tb * 40)) * tb);
    const pad = 0.08 * Math.sin(2 * Math.PI * 220 * t);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round((0.8 * kick + pad) * 30000))), 44 + i * 2);
  }
  return buf;
}
const JPEG_1PX = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=', 'base64');
function jpegExif(date) {
  const txt = Buffer.from(date + '\0', 'latin1'), w16 = v => [v & 255, v >> 8], w32 = v => [v & 255, (v >> 8) & 255, (v >> 16) & 255, v >>> 24];
  const tiff = [0x49, 0x49, ...w16(42), ...w32(8), ...w16(1), ...w16(0x8769), ...w16(4), ...w32(1), ...w32(26), ...w32(0), ...w16(1), ...w16(0x9003), ...w16(2), ...w32(20), ...w32(44), ...w32(0), ...txt];
  const app1 = Buffer.from([0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff]), len = app1.length + 2;
  return Buffer.concat([JPEG_1PX.slice(0, 2), Buffer.from([0xFF, 0xE1, len >> 8, len & 255]), app1, JPEG_1PX.slice(2)]);
}
const exifStamp = d => { const x = new Date(d); const p = v => String(v).padStart(2, '0'); return `${x.getUTCFullYear()}:${p(x.getUTCMonth() + 1)}:${p(x.getUTCDate())} 10:00:00`; };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

/* ───── page instrumentée ───── */
async function open(browser, o) {
  const ctx = o.ctx || await browser.newContext({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: HD ? 2 : 1, isMobile: o.w < 600, hasTouch: o.w < 600 });
  // Google Fonts : servies vides pour que le test reste hors ligne et sans erreur réseau
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  if (o.claude) await ctx.addInitScript(o.claude);
  const page = await ctx.newPage(), errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror ' + e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 4).map(x => x.trim()).join(' < ')));
  await page.goto(URL + (o.query || ''));
  await page.waitForFunction(() => document.documentElement.classList.contains('ready'));
  return { ctx, page, errors };
}
let shotN = 0;
async function shot(page, name) { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, String(++shotN).padStart(2, '0') + '-' + name + '.png') }); }
const idle = page => page.waitForFunction(() => !window.MondeApp.anim.busy, null, { timeout: 30000 }).then(() => page.waitForTimeout(250));
const lv = (page, d) => page.evaluate(d => window.MondeApp.view().levels[d], d);
async function closeCards(page) { await page.evaluate(() => document.querySelectorAll('.stagecard').forEach(c => c.click())); }
// Répond juste à un quiz ouvert dans le dialogue, question par question
async function playQuiz(page, node) {
  const answers = await page.evaluate(id => window.MondeApp.world.nodes[id].deepen.challenge.questions.map(q => q.answer), node);
  for (let i = 0; i < answers.length; i++) {
    await page.click(`#game .choice[data-k="${answers[i]}"]`);
    if (i < answers.length - 1) await page.click('#qn');
  }
  await page.click('#g-ok');
  await page.waitForSelector('#verdict.ok');
}
async function calm(page) { await closeCards(page); await page.evaluate(() => document.querySelectorAll('#toasts .toast').forEach(t => t.kill && t.kill())); await page.waitForTimeout(80); }
async function grow(page) { await page.click('#g-go, #f-go'); await idle(page); await calm(page); }
async function demo(page) { await page.click('#o-demo'); await page.waitForFunction(() => { const o = document.getElementById('onb'); return (!o || o.hidden) && !document.querySelector('#cam.revealing'); }, null, { timeout: 20000 }); await idle(page); }

/* ───── carte jouable ───── */
const walkerOf = page => page.evaluate(() => { const M = window.MondeApp.map, w = M.walker(), q = w.pos(); return { at: w.at(), x: q.x, y: q.y, moving: w.moving, lv: M.level(), d: M.island() }; });
const settle = page => page.waitForFunction(() => { const w = window.MondeApp.map.walker(); return w && !w.moving; }, null, { timeout: 20000 }).then(() => page.waitForTimeout(120));
// Position écran (page) d'un lieu de l'île courante
const placeXY = (page, id) => page.evaluate(id => { const M = window.MondeApp.map, q = M.pos(id); if (!q) return null; const s = M.toScreen(q.p), r = document.getElementById('map').getBoundingClientRect(); return [s[0] + r.left, s[1] + r.top]; }, id);
// Un lieu révélé, visible à l'écran, hors des bandeaux, différent de celui où se tient l'avatar
const visiblePlace = (page, zone) => page.evaluate(zone => {
  const A = window.MondeApp, M = A.map, r = document.getElementById('map').getBoundingClientRect(), at = M.walker().at(), cp = document.getElementById('companion');
  const bot = cp && !cp.hidden ? cp.getBoundingClientRect().top - r.top - 20 : r.height - 90;
  return Object.keys(A.view().zones).filter(id => M.revealed(id) && (!zone || A.view().zones[id] === zone) && 'n:' + id !== at).map(id => { const s = M.toScreen(M.pos(id).p); return { id, x: s[0], y: s[1] }; })
    .filter(p => p.x > 40 && p.x < r.width - 70 && p.y > 190 && p.y < bot).sort((a, b) => Math.hypot(a.x - r.width / 2, a.y - r.height / 2) - Math.hypot(b.x - r.width / 2, b.y - r.height / 2))[0] || null;
}, zone || null);
async function tap(page, x, y, touch) { if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); }
const seenCount = (page, d) => page.evaluate(d => { window.MondeApp.map.saveWalk(); const w = window.MondeApp.state.profile.walk; return w && w.seen && w.seen[d] ? w.seen[d].split(',').filter(Boolean).length : 0; }, d);

async function figures(page) {
  if (await page.evaluate(() => window.MondeApp.map.level() !== 'world')) { await page.evaluate(() => window.MondeApp.map.leaveIsland()); await page.waitForTimeout(500); }
  const f = await page.evaluate(() => {
    const g = document.getElementById('gauge'), n = k => Number(g.getAttribute('data-' + k));
    const isl = [...document.querySelectorAll('.fogl[data-d]')].map(x => Number(x.getAttribute('data-u'))), glob = Number(document.querySelector('.fogl-g').getAttribute('data-u'));
    const txt = g.textContent.replace(/\u202f/g, ''), v = window.MondeApp.view().gauges.global.display;
    return { t: n('total'), k: n('known'), c: n('conscious'), u: n('unconscious'), isl, glob, txt, v };
  });
  ok(f.k + f.c + f.u === f.t, 'jauge : ' + JSON.stringify(f));
  ok(f.isl.reduce((a, x) => a + x, 0) === f.glob && f.glob === f.u, 'îles ' + f.isl.join('+') + ' = titre ' + f.glob + ' = jauge ' + f.u);
  ok(f.txt.includes(String(f.u)), 'chiffres affichés : ' + f.txt);
  const sh = await page.evaluate(() => { window.MondeApp.sheets.gauges(); return document.getElementById('sheet').textContent.replace(/\u202f/g, '').replace(/ /g, ''); });
  ok(sh.includes(String(f.t)), 'total dans le détail de la jauge');
  await page.evaluate(() => window.MondeApp.closeSheet());
}
async function labels(page, tag) {
  await page.click('#tab-map'); await page.evaluate(() => window.MondeApp.closeSheet());
  for (const lv of ['world', 'isl']) {
    if (lv === 'isl') { await page.evaluate(() => window.MondeApp.map.enterIsland('trail')); await page.waitForTimeout(500); }
    for (const k of [0.5, 1, 1.8]) {
      await page.evaluate(k => window.MondeApp.map.zoomTo(k), k); await page.waitForTimeout(400);
      await page.evaluate(() => window.MondeApp.map.declutter()); await page.waitForTimeout(80);
      const r = await page.evaluate(() => window.MondeApp.map.labelReport());
      await shot(page, 'etiquettes-' + tag + '-' + lv + '-zoom' + k);
      ok(!r.overlaps.length && r.visible > 0, lv + ' zoom ×' + k + ' (' + r.visible + ' visibles) : ' + r.overlaps.slice(0, 4).join(' ; '));
    }
    await page.evaluate(() => window.MondeApp.map.zoomTo(1));
  }
}
(async () => {
  const browser = await chromium.launch();
  const t0 = Date.now();

  /* ═════ 1. mobile 375 px ═════ */
  console.log('\n· Mobile 375 px');
  let { ctx, page, errors } = await open(browser, { w: 375, h: 760, query: '?fast=1' });
  await step('arrivée en deux étapes : animal, îles qui attirent, 4 expériences dont une longue restituée, révélation', async () => {
    await page.waitForSelector('#o-go'); await shot(page, 'arrivee');
    ok(!(await page.isVisible('#tabs .tab:not([hidden])')) || (await page.locator('#tabs .tab:not([hidden])').count()) <= 1, 'aucun onglet avant l’arrivée');
    await page.click('#o-go');
    await page.click('.o-an[data-a="ourse"]'); await page.fill('#o-n', 'Camille'); await shot(page, 'animal');
    await page.click('#o-next');
    ok(await page.isDisabled('#o-next'), 'il faut choisir au moins une île');
    await page.click('.o-isl-b[data-d="trail"]'); await page.click('.o-isl-b[data-d="musique"]');
    const add = async (id, long) => {
      await page.click(`.o-chip[data-n="${id}"]`);
      await page.click('label:has(input[name="o-p"][value="5"])');
      if (long) { await page.click('#o-long'); await page.fill('#o-m', '6'); await page.fill('#o-r-l', 'Le bois de Vincennes, le canal, les buttes Chaumont'); await page.fill('#o-r-a', 'Courir lentement pour durer'); await page.fill('#o-r-t', 'Les premières sorties en groupe'); }
      await page.click('#o-add');
    };
    await add('trail-courir-30min'); await add('trail-communaute-runclub', true); await add('musique-ecouter'); await shot(page, 'experiences');
    await page.click('.o-isl-b[data-d="plantes"]'); await add('plantes-multiplier-boutures');
    await page.click('#o-next');
    await page.waitForFunction(() => document.body.classList.contains('cp-on') || document.querySelector('.toast.on'), null, { timeout: 15000 });
    await idle(page); await shot(page, 'revelation');
    const st = await page.evaluate(() => ({ k: window.MondeApp.state.keys.length, an: window.MondeApp.state.profile.animal, long: window.MondeApp.state.keys.some(k => k.long && k.restitution && k.restitution.appris), isl: window.MondeApp.prog().islands }));
    ok(st.k === 4 && st.an === 'ourse' && st.long && st.isl.length === 3, JSON.stringify(st));
    ok(/connu/.test(await page.textContent('#gauge')), 'jauge en une phrase');
    const w = await walkerOf(page);
    ok(w.lv === 'world' && w.at === 'home', 'départ au village, sur l’archipel ' + JSON.stringify(w));
    ok(await page.locator('.isl:not(.anon)').count() === 4 && await page.locator('#walker .mk-avatar-svg').count() === 1, 'trois îles abordées et l’avatar');
    ok(!(await page.locator('#cam .pl').count()), 'l’archipel ne montre pas les territoires');
  });
  await step('progressivité au premier écran : peu d’onglets, un seul conseil, une seule notification, fiche à une action', async () => {
    const v = await page.evaluate(() => {
      const A = window.MondeApp, vis = s => [...document.querySelectorAll(s)].filter(e => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden');
      const box = document.getElementById('map').getBoundingClientRect();
      const q = vis('#cam .pll[data-zone=conscious], #ovg .beacon').filter(e => { const r = e.getBoundingClientRect(); return r.right > box.left && r.left < box.right && r.bottom > box.top && r.top < box.bottom; }).length;
      return { tabs: vis('#tabs .tab').map(t => t.dataset.screen), search: vis('#b-search').length, toasts: vis('#toasts .toast').length, cards: vis('.stagecard').length, q, gaugeLines: Math.round(document.getElementById('gauge').getBoundingClientRect().height), legend: vis('.map-legend').length };
    });
    ok(v.tabs.join() === 'map,village', 'onglets ' + v.tabs.join());
    ok(!v.search, 'loupe pas encore ouverte');
    ok(v.toasts <= 1 && !v.cards, 'au plus une notification');
    ok(v.q <= 12, v.q + ' « ? » visibles à 375 px');
    ok(!v.legend && v.gaugeLines < 80, 'jauge compacte, pas de légende permanente');
    if (await page.isVisible('.toast.feat-t')) { ok(/Nouveau/.test(await page.textContent('.toast.feat-t')), 'micro-présentation'); await shot(page, 'presentation'); await page.click('.toast.feat-t [data-act="ok"]'); await page.waitForTimeout(400); }
    await page.waitForSelector('#companion:not([hidden]) .cp-t'); await shot(page, 'compagnon');
    ok(await page.locator('#companion .btn-p').count() === 1, 'une action dans la bulle');
    await page.click('#cp-go'); await page.waitForSelector('#sheet.on .next'); await page.waitForTimeout(700);
    const wl = await walkerOf(page); ok(wl.lv === 'isl' && /^n:/.test(wl.at || ''), 'le compagnon mène l’avatar jusqu’au lieu ' + JSON.stringify(wl));
    const f = await page.evaluate(() => ({ next: document.querySelectorAll('#sheet .next').length, prim: document.querySelectorAll('#sheet .next .btn-p').length, open: document.querySelectorAll('#sheet details.fold[open]').length, folds: document.querySelectorAll('#sheet details.fold').length, faire: !!document.querySelector('#sheet [data-k=faire]'), tra: !!document.querySelector('#sheet [data-k=transmettre]') }));
    ok(f.next === 1 && f.prim === 1, 'une prochaine marche, une action principale');
    ok(f.folds >= 2 && f.open === 0, 'le reste replié');
    ok(!f.faire && !f.tra, 'clés Faire et Transmettre pas encore montrées');
    const r = await page.evaluate(() => { const b = document.querySelector('#sheet .next .btn-p').getBoundingClientRect().bottom, t = document.getElementById('tabs').getBoundingClientRect(); return { b, lim: t.height ? t.top : innerHeight }; }); ok(r.b <= r.lim, 'action principale visible sans défiler ' + JSON.stringify(r));
    await shot(page, 'fiche-v2');
    await page.click('#sheet .close');
  });
  await step('marcher au toucher : l’avatar suit les sentiers jusqu’au lieu touché, s’arrête, le lieu s’ouvre', async () => {
    await page.evaluate(() => window.MondeApp.closeSheet()); await page.waitForTimeout(300);
    const before = await walkerOf(page), p = await visiblePlace(page);
    ok(p, 'un lieu visible à toucher');
    const seen0 = await seenCount(page, before.d);
    await page.evaluate(() => { window.__steps = 0; const w = window.MondeApp.map.walker(), t = w.tick; w.tick = function (dt, cb) { const r = t.call(w, dt, cb); if (r) window.__steps++; return r; }; });
    const r = await page.evaluate(() => document.getElementById('map').getBoundingClientRect());
    await tap(page, p.x + r.left, p.y + r.top, true);
    await page.waitForSelector('#sheet.on'); await settle(page);
    const after = await walkerOf(page);
    ok(after.at === 'n:' + p.id, 'arrivé sur le lieu touché ' + JSON.stringify([p.id, after]));
    ok(await page.evaluate(() => window.__steps) >= 1, 'déplacement le long du chemin');
    await shot(page, 'marche-toucher');
    await page.click('#sheet .close'); await page.waitForTimeout(250);
    ok(await page.isVisible('#near:not([hidden]) #near-go'), 'lieu proche signalé (nom, Entrer)');
    await page.click('#near-go'); await page.waitForSelector('#sheet.on'); await page.click('#sheet .close');
    ok((await seenCount(page, before.d)) >= seen0, 'brouillard de marche mémorisé');
  });
  await step('marcher au clavier (flèches, ZQSD), au joystick ; Entrée ouvre le lieu proche ; zoom au clavier', async () => {
    await page.focus('#map');
    const a = await walkerOf(page);
    let b = a;
    for (const k of ['ArrowUp', 'KeyD', 'ArrowLeft', 'KeyS']) {
      await page.keyboard.down(k); await page.waitForTimeout(260); await page.keyboard.up(k); await settle(page);
      b = await walkerOf(page); if (Math.hypot(a.x - b.x, a.y - b.y) > 5) break;
    }
    ok(Math.hypot(a.x - b.x, a.y - b.y) > 5, 'l’avatar a marché au clavier');
    ok(await page.evaluate(() => { const w = window.MondeApp.map.walker(), c = w.cur, g = w.g; return !!g.v[c.a] && (!c.b || g.adj[c.a].some(e => e.to === c.b)); }), 'toujours sur un sentier');
    const tr = () => page.evaluate(() => document.getElementById('camw').style.transform);
    const t0 = await tr(); await page.keyboard.press('+'); await page.waitForTimeout(250); ok(await tr() !== t0, 'zoom au clavier'); await page.keyboard.press('-');
    // joystick : appuyer et glisser
    const r = await page.evaluate(() => document.getElementById('map').getBoundingClientRect());
    const c = await walkerOf(page);
    await page.mouse.move(r.left + r.width / 2, r.top + r.height * 0.45); await page.mouse.down();
    for (let i = 1; i <= 8; i++) { await page.mouse.move(r.left + r.width / 2 + i * 8, r.top + r.height * 0.45 - i * 6); await page.waitForTimeout(25); }
    ok(await page.isVisible('#joy'), 'joystick affiché'); await shot(page, 'joystick');
    await page.waitForTimeout(250); await page.mouse.up(); await settle(page);
    const d = await walkerOf(page);
    ok(Math.hypot(c.x - d.x, c.y - d.y) > 5 || c.at !== d.at, 'l’avatar a suivi le joystick');
    // Tab sur un lieu dans la brume, Entrée : l’avatar s’y rend et la fiche s’ouvre
    const q = await visiblePlace(page, 'conscious');
    if (q) { await page.focus(`.pl[data-id="${q.id}"]`); await page.keyboard.press('Enter'); await page.waitForSelector('#sheet.on'); ok(/brume/.test(await page.textContent('#sheet')), 'fiche dans la brume'); await page.click('#sheet [data-tipx]').catch(() => {}); await shot(page, 'fiche-brume'); await page.keyboard.press('Escape'); }
  });
  await step('liste des lieux accessible, vue d’ensemble, montée vers le palier 5 par le grand escalier', async () => {
    await page.click('#b-places'); await page.waitForSelector('#sheet.on .pls');
    ok(await page.locator('#sheet .pls').count() >= 6, 'un groupe par quartier'); await shot(page, 'liste-lieux');
    await page.click('#sheet [data-place] >> nth=0'); await page.waitForSelector('#sheet.on .next, #sheet.on h2'); await settle(page); await page.click('#sheet .close');
    await page.click('#zfit'); await page.waitForTimeout(500); await shot(page, 'vue-ensemble'); await page.click('#zfit');
    await page.evaluate(() => window.MondeApp.map.walkTo('L5')); await settle(page);
    ok(/palier 5/.test(await page.textContent('#where')), 'palier 5 au sommet : ' + await page.textContent('#where')); await shot(page, 'sommet');
  });
  await step('quiz réussi sur un territoire de trail, la carte grandit', async () => {
    await page.evaluate(() => window.MondeApp.map.goto('trail-courir'));
    await page.waitForSelector('#b-chal'); await shot(page, 'fiche-marches');
    await page.click('#b-chal >> nth=0');
    const answers = await page.evaluate(() => window.MondeApp.world.nodes['trail-courir'].deepen.challenge.questions.map(q => q.answer));
    await page.click(`#game .choice[data-k="${(answers[0] + 1) % 4}"]`); await shot(page, 'quiz-retour');   // une erreur volontaire
    for (let i = 1; i < answers.length; i++) { await page.click('#qn'); await page.click(`#game .choice[data-k="${answers[i]}"]`); }
    await page.click('#g-ok'); await page.waitForSelector('#verdict');
    const okv = await page.isVisible('#verdict.ok');
    if (!okv) { await page.click('#g-retry'); await playQuiz(page, 'trail-courir'); }
    await shot(page, 'quiz-verdict');
    await grow(page);
    ok(await page.evaluate(() => window.MondeApp.state.keys.some(k => k.node === 'trail-courir' && k.type === 'savoir')), 'clé Savoir');
  });
  await step('recherche ouverte par le premier défi : « bouture », « synthé », « alimentation »', async () => {
    await page.waitForSelector('#b-search:not([hidden])');
    for (const q of ['bouture', 'synthé', 'alimentation']) {
      await page.click('#b-search'); await page.fill('#search-in', q);
      await page.waitForSelector('.sres'); if (q === 'synthé') await shot(page, 'recherche');
      await page.click('.sres >> nth=0');
      await page.waitForSelector('#sheet.on');
      ok(/palier/.test(await page.textContent('#sheet')), 'fiche ouverte pour ' + q);
      await page.click('#sheet .close');
    }
  });
  await step('mini-jeu musique : genre-match', async () => {
    await page.evaluate(() => window.MondeApp.games.open('musique-genres'));
    const rounds = await page.evaluate(() => { const A = window.MondeApp, n = A.world.nodes['musique-genres']; return A.M.keys.gameParams(n.deepen.challenge, n.id, A.state.seed).rounds.map(r => r.genre); });
    for (let i = 0; i < rounds.length; i++) {
      await page.click(`#game .choice[data-v="${rounds[i].replace(/"/g, '\\"')}"]`);
      if (i < rounds.length - 1) await page.click('#gn');
    }
    await shot(page, 'genre-match'); await page.click('#g-ok'); await page.waitForSelector('#verdict.ok'); await grow(page);
  });
  await step('mini-jeu musique : tap-tempo au doigt (son Web Audio)', async () => {
    await page.evaluate(() => window.MondeApp.games.open('musique-dj-bases'));
    await page.click('#tt-play');
    for (let i = 0; i < 12; i++) { await page.dispatchEvent('#tt-pad', 'pointerdown'); await page.waitForTimeout(60000 / 124 - 4); }
    await shot(page, 'tap-tempo'); await page.click('#g-ok'); await page.waitForSelector('#verdict'); ok(await page.isVisible('#verdict.ok'), await page.textContent('#verdict')); await grow(page);
  });
  await step('mini-jeu trail : préparer son sac', async () => {
    await page.evaluate(() => window.MondeApp.games.open('trail-materiel-sac'));
    const req = await page.evaluate(() => { const A = window.MondeApp, n = A.world.nodes['trail-materiel-sac']; return A.M.keys.gameParams(n.deepen.challenge, n.id, A.state.seed).items.filter(i => i.need === 'required').map(i => i.id); });
    for (const id of req) await page.click(`.bag-i[data-id="${id}"]`);
    await shot(page, 'sac'); await page.click('#g-ok'); await page.waitForSelector('#verdict.ok'); await grow(page);
  });
  await step('mini-jeu plantes : associer plantes et lumière', async () => {
    const id = await page.evaluate(() => Object.keys(window.MondeApp.world.nodes).find(k => { const c = window.MondeApp.world.nodes[k].deepen.challenge; return c.game === 'light-match'; }));
    await page.evaluate(id => window.MondeApp.games.open(id), id);
    const ex = await page.evaluate(id => { const A = window.MondeApp, n = A.world.nodes[id]; return A.M.keys.gameParams(n.deepen.challenge, n.id, A.state.seed).pairs.map(p => p.exposure); }, id);
    for (let i = 0; i < ex.length; i++) await page.click(`.lm-r[data-i="${i}"] .choice[data-v="${ex[i].replace(/"/g, '\\"')}"]`);
    await shot(page, 'light-match'); await page.click('#g-ok'); await page.waitForSelector('#verdict.ok'); await grow(page);
  });
  await step('mini-jeu plantes : diagnostiquer, avec un échec puis un nouvel essai', async () => {
    const id = await page.evaluate(() => Object.keys(window.MondeApp.world.nodes).find(k => window.MondeApp.world.nodes[k].deepen.challenge.game === 'plant-diagnose'));
    await page.evaluate(id => window.MondeApp.games.open(id), id);
    const cs = await page.evaluate(id => { const A = window.MondeApp, n = A.world.nodes[id]; return A.M.keys.gameParams(n.deepen.challenge, n.id, A.state.seed).cases.map(c => ({ a: c.answer, n: c.choices.length })); }, id);
    for (let i = 0; i < cs.length; i++) { await page.click(`#game .choice[data-k="${(cs[i].a + 1) % cs[i].n}"]`); if (i < cs.length - 1) await page.click('#pdn'); }
    await page.click('#g-ok'); await page.waitForSelector('#verdict.ko'); await shot(page, 'diagnostic-echec');
    await page.click('#g-retry');
    for (let i = 0; i < cs.length; i++) { await page.click(`#game .choice[data-k="${cs[i].a}"]`); if (i < cs.length - 1) await page.click('#pdn'); }
    await page.click('#g-ok'); await page.waitForSelector('#verdict.ok'); await grow(page);
  });
  await step('clé Faire : trace GPX générée, analyse affichée, verdict', async () => {
    await page.evaluate(() => window.MondeApp.flows.faire('trail-terrain-foret'));
    const crit = await page.evaluate(() => window.MondeApp.M.keys.gpxCriteria(window.MondeApp.world.nodes['trail-terrain-foret'].make.criteria));
    await page.setInputFiles('#f-gpx', { name: 'sortie-foret.gpx', mimeType: 'application/gpx+xml', buffer: Buffer.from(gpx((crit.minKm || 8) + 2, (crit.minDplus || 100) + 150, 4)) });
    await page.waitForSelector('#f-an .stats'); ok(/km/.test(await page.textContent('#f-an')), 'analyse GPX'); await shot(page, 'gpx');
    await page.click('#f-ok'); await page.waitForSelector('#fv.ok'); await grow(page);
  });
  await step('clé Faire : fichier audio généré, durée et tempo estimés', async () => {
    const id = await page.evaluate(() => Object.keys(window.MondeApp.world.nodes).filter(k => { const m = window.MondeApp.world.nodes[k].make; return m && m.type === 'audio'; }).sort((a, b) => (window.MondeApp.world.nodes[a].make.criteria.minSeconds || 60) - (window.MondeApp.world.nodes[b].make.criteria.minSeconds || 60))[0]);
    const cr = await page.evaluate(id => window.MondeApp.world.nodes[id].make.criteria, id);
    await page.evaluate(id => window.MondeApp.flows.faire(id), id);
    await page.setInputFiles('#f-au', { name: 'boucle.wav', mimeType: 'audio/wav', buffer: wav((cr.minSeconds || 60) + 4, 128) });
    await page.waitForSelector('#f-an .stats', { timeout: 20000 });
    const txt = await page.textContent('#f-an'); ok(/tempo/.test(txt), txt); await shot(page, 'audio');
    await page.click('#f-ok'); await page.waitForSelector('#fv.ok'); await grow(page);
  });
  await step('clé Faire : photo, puis série de photos datées (EXIF)', async () => {
    await page.evaluate(() => window.MondeApp.flows.faire('trail-materiel-crantees'));
    await page.setInputFiles('#f-ph', { name: 'chaussures.png', mimeType: 'image/png', buffer: PNG });
    await page.click('#f-ok'); await page.waitForSelector('#fv.ok'); await grow(page);
    const id = await page.evaluate(() => Object.keys(window.MondeApp.world.nodes).find(k => { const m = window.MondeApp.world.nodes[k].make; return m && m.type === 'photo-series'; }));
    const cr = await page.evaluate(id => window.MondeApp.world.nodes[id].make.criteria, id), nP = cr.minPhotos || 3, span = (cr.minDays != null ? cr.minDays : 7) + 2;
    await page.evaluate(id => window.MondeApp.flows.faire(id), id);
    await page.setInputFiles('#f-ps', Array.from({ length: nP }, (_, i) => ({ name: `bouture-${i + 1}.jpg`, mimeType: 'image/jpeg', buffer: jpegExif(exifStamp(Date.now() - (span - i * span / (nP - 1)) * 864e5 - 864e5)) })));
    await page.waitForSelector('.plist li'); ok(/EXIF/.test(await page.textContent('#f-an')), 'dates EXIF lues'); await shot(page, 'serie-photos');
    await page.click('#f-ok'); await page.waitForSelector('#fv.ok'); await grow(page);
  });
  await step('clé Faire : motif au séquenceur', async () => {
    const id = await page.evaluate(() => Object.keys(window.MondeApp.world.nodes).find(k => { const m = window.MondeApp.world.nodes[k].make; return m && m.type === 'sequencer' && m.criteria.kickHits; }));
    const cr = await page.evaluate(id => window.MondeApp.world.nodes[id].make.criteria, id);
    await page.evaluate(id => window.MondeApp.flows.faire(id), id);
    const tracks = await page.$$eval('#f-sq .seg button', b => b.map(x => x.textContent));
    for (let ti = 0; ti < tracks.length; ti++) {
      await page.click(`#f-sq .seg button[data-t="${ti}"]`);
      const snd = (cr.tracks || ['kick', 'snare', 'hat'])[ti]; const hits = (snd && cr[snd + 'Hits']) || [0, 4, 8, 12];
      for (const k of hits) await page.click(`#f-sq .step[data-k="${k}"]`);
    }
    await shot(page, 'sequenceur'); await page.click('#f-ok'); await page.waitForSelector('#fv'); ok(await page.isVisible('#fv.ok'), await page.textContent('#fv')); await grow(page);
  });
  await step('clé Vivre : quête réelle déclarée avec plaisir, utilité, preuve, puis QR d’hôte simulé', async () => {
    const { id, q } = await page.evaluate(() => {
      const A = window.MondeApp, v = A.view(), Q = id => A.M.core.quests(A.world, id);
      const id = Object.keys(v.zones).find(k => k.startsWith('trail') && k !== 'trail-terrain-foret' && v.zones[k] !== 'unconscious' && A.world.nodes[k].tier >= 2 && Q(k).length);
      return { id, q: Q(id)[0].id };
    });
    await page.evaluate(id => window.MondeApp.sheets.node(id, { allQuests: true }), id);
    await page.evaluate(() => document.querySelectorAll('#sheet details.fold').forEach(d => { d.open = true; }));
    await page.click(`#sheet [data-live="${q}"] >> nth=0`);
    await page.click('label:has(input[name="v-p"][value="5"])'); await page.click('label:has(input[name="v-u"][value="4"])');
    await page.click('label:has(input[name="v-pr"][value="dossard"])'); await page.fill('#v-pv', '1287'); await shot(page, 'vivre-form');
    await page.click('#v-ok'); await page.waitForSelector('#vv.ok');
    ok(/étayé/.test(await page.textContent('#vv')), 'étayée par le dossard');
    await shot(page, 'vivre-certifier');
    await page.click('#c-qr'); await page.waitForFunction(() => /certifié/.test(document.querySelector('#v-next').textContent) && !document.querySelector('#c-qr'));
    await grow(page);
    ok(await page.evaluate(id => window.MondeApp.state.keys.some(k => k.node === id && k.trust === 'certifie' && k.certifiedBy.kind === 'qr'), id), 'certifiée par QR');
  });
  await step('clé Vivre : attestation par un habitant de niveau supérieur (simulée)', async () => {
    await page.evaluate(() => window.MondeApp.flows.vivre('trail-terrain-foret', null));
    await page.fill('#v-t', 'Un 15 km en forêt de Rambouillet'); await page.click('#v-ok'); await page.waitForSelector('#vv.ok');
    await page.click('[data-att] >> nth=0'); await page.waitForFunction(() => !document.querySelector('[data-att]'), null, { timeout: 8000 });
    await grow(page);
    ok(await page.evaluate(() => window.MondeApp.state.keys.some(k => k.certifiedBy && k.certifiedBy.kind === 'pair' && k.certifiedBy.fictional)), 'attestation d’un habitant fictif');
  });
  await step('montée au niveau 3 en trail : « ce qu’il te manque », derniers défis, salle ouverte', async () => {
    await page.click('#b-me'); await page.click('[data-lv="trail"]'); await page.waitForSelector('#sheet.on .missing, #sheet.on .lvbar'); await shot(page, 'niveau-manque');
    await page.click('#sheet .close');
    for (const id of ['trail-terrain-foret', 'trail-preparer', 'trail-securite', 'trail-materiel-crantees']) {
      if ((await lv(page, 'trail')) >= 3) break;
      const ch = await page.evaluate(id => window.MondeApp.world.nodes[id].deepen.challenge.type, id);
      if (ch !== 'quiz') continue;
      await page.evaluate(id => window.MondeApp.games.open(id), id); await playQuiz(page, id); await grow(page);
    }
    ok((await lv(page, 'trail')) >= 3, 'niveau trail ' + await lv(page, 'trail'));
    const room = await page.evaluate(() => window.MondeApp.view().rooms.trail.find(r => r.tier === 3));
    ok(room && room.open, 'salle du palier 3 ouverte');
    await page.click('#b-me'); await shot(page, 'moi');
  });
  await step('salle du palier 3, profil d’un habitant fictif, visite de son monde', async () => {
    await page.evaluate(() => window.MondeApp.openRoom('trail', 3));
    await page.waitForSelector('.rm-stage .mk-room, .rooms2 .mk-room'); await page.click('[data-tipx]').catch(() => {}); await shot(page, 'salle');
    await page.click('[data-o] >> nth=0'); await page.waitForSelector('#rm-bub:not([hidden])'); ok(/territoire/.test(await page.textContent('#rm-bub')), 'objet de salle vers un territoire'); await shot(page, 'salle-objet');
    ok(/fictifs/.test(await page.textContent('#sc-rooms')), 'habitants signalés fictifs');
    await page.click('.rm-res >> nth=0'); await page.waitForSelector('#rm-bub [data-prof]'); ok(/«/.test(await page.textContent('#rm-bub')), 'réplique d’habitant'); await page.click('#rm-bub [data-prof]'); await page.waitForSelector('#rs-visit'); ok(/habitant fictif/.test(await page.textContent('#sheet')), 'pastille fictif');
    await page.click('#rs-visit'); await page.waitForSelector('.mini-world'); await shot(page, 'visite');
    ok(/lecture seule/.test(await page.textContent('#dlg')), 'visite en lecture seule');
    await page.click('#v-close');
  });
  await step('Transmettre : aider un habitant du niveau juste en dessous, confirmation simulée', async () => {
    await page.evaluate(() => window.MondeApp.flows.transmettre('trail-courir'));
    await page.click('[data-h] >> nth=0'); await page.waitForSelector('#t-ok'); await page.click('#t-ok'); await page.waitForSelector('#t-st .verdict.ok');
    await grow(page);
    ok(await page.evaluate(() => window.MondeApp.state.keys.some(k => k.type === 'transmettre' && k.trust === 'certifie')), 'Transmettre certifiée');
  });
  await step('Pour toi : recommandations, filtres budget, mode et lieu', async () => {
    await page.click('#tab-reco'); await page.waitForSelector('.reco');
    const cats = await page.$$eval('.reco .cat', c => c.map(x => x.textContent));
    ok(cats.length >= 8 && cats.some(c => /lignée/.test(c)), cats.join());
    await page.click('.filters >> button:has-text("Gratuit")'); await page.click('.filters >> button:has-text("Seul")');
    ok(await page.evaluate(() => window.MondeApp.state.profile.budgetMax === 0 && window.MondeApp.state.profile.mode === 'solo'), 'filtres enregistrés');
    await shot(page, 'pour-toi');
  });
  await step('village : éléments racontés, avatar : objet signature au stade du niveau', async () => {
    await page.click('#tab-village'); await page.waitForSelector('.vg-el'); await shot(page, 'village');
    ok(await page.locator('.vg-tl li').count() >= 3, 'chronique de l’île');
    await page.focus('.vg-el >> nth=0'); await page.keyboard.press('Enter'); await page.waitForSelector('#sheet.on .story'); ok(/Plaisir/.test(await page.textContent('#sheet')), 'plaisir et utilité'); await page.click('#sheet .close');
    await page.click('#b-me'); ok(await page.locator('.me-stages li.cur').count() >= 2, 'stades courants'); ok(await page.locator('.me-path .done, .me-path [class*=done]').count() >= 3, 'chemin des jalons');
  });
  await step('persistance après rechargement', async () => {
    await page.evaluate(() => { window.MondeApp.show('map'); return window.MondeApp.map.enterIsland('trail'); }); await page.waitForTimeout(400);
    await page.evaluate(() => window.MondeApp.map.walkTo('n:trail-courir')); await settle(page);
    const snap = () => page.evaluate(() => { const A = window.MondeApp, M = A.map, w = M.walker(); M.saveWalk(); return { k: A.state.keys.length, l: A.view().levels, n: A.state.profile.name, lv: M.level(), d: M.island(), at: w.nearestV(), seen: (A.state.profile.walk.seen || {}).trail, rev: Object.keys(A.view().zones).filter(id => M.revealed(id)).length, onb: !!document.querySelector('#onb:not([hidden]) .onb-in') }; });
    const before = await snap();
    await page.evaluate(() => window.MondeApp.store.flush());
    await page.reload(); await page.waitForFunction(() => document.documentElement.classList.contains('ready')); await page.waitForTimeout(300);
    const after = await snap();
    ok(before.k === after.k && JSON.stringify(before.l) === JSON.stringify(after.l) && after.n === 'Camille' && !after.onb, JSON.stringify([before, after]));
    ok(after.lv === 'isl' && after.d === 'trail' && after.at === before.at, 'position de l’avatar retrouvée ' + JSON.stringify([before.at, after.at, after.lv]));
    ok(after.seen && after.seen === before.seen && after.rev === before.rev && !(await page.isHidden('#fogc')), 'brouillard de marche mémorisé (' + after.rev + ' lieux révélés)');
    await shot(page, 'apres-rechargement');
  });
  await step('chiffres d’ignorance cohérents : jauge, titre, masses par île', async () => { await figures(page); });
  await step('étiquettes lisibles à 375 px : aucun recouvrement à trois niveaux de zoom', async () => { await labels(page, '375'); });
  await step('zéro erreur de console (mobile)', async () => { ok(!errors.length, errors.join(' | ')); });
  await ctx.close();

  /* ═════ 2. page publiée simulée (faux window.claude) ═════ */
  console.log('\n· Page publiée simulée (db, user, downloads)');
  const FAKE = `(() => {
    const KEY = '__fake_db__', read = () => JSON.parse(localStorage.getItem(KEY) || '{}'), write = o => localStorage.setItem(KEY, JSON.stringify(o));
    window.__claudeLog = { writes: 0, downloads: [] };
    const db = { collection: p => ({ doc: n => ({
      get: () => Promise.resolve((() => { const d = read()[p + '/' + n]; return { exists: !!d, data: () => d }; })()),
      set: v => { const o = read(); o[p + '/' + n] = v; write(o); window.__claudeLog.writes++; return Promise.resolve(); } }) }) };
    const user = { id: () => Promise.resolve('user-test-42') };
    const downloads = { save: f => { window.__claudeLog.downloads.push(f.filename); return Promise.resolve(); } };
    window.claude = { use: n => Promise.resolve(n === 'db' ? db : n === 'user' ? user : n === 'downloads' ? downloads : null) };
  })();`;
  ({ ctx, page, errors } = await open(browser, { w: 390, h: 800, query: '?fast=1', claude: FAKE }));
  await step('sauvegarde sur le compte (db), export par la capacité downloads', async () => {
    await demo(page);
    await page.evaluate(() => window.MondeApp.store.flush()); await page.waitForTimeout(300);
    const st = await page.evaluate(() => ({ mode: window.MondeApp.store.mode, writes: window.__claudeLog.writes }));
    ok(st.mode === 'db' && st.writes >= 1, JSON.stringify(st));
    await page.evaluate(() => window.MondeApp.openSettings()); await page.click('#s-exp'); await page.waitForTimeout(200);
    ok(await page.evaluate(() => window.__claudeLog.downloads.length === 1), 'downloads.save appelé');
    await page.click('.dlg-x');
    await page.reload(); await page.waitForFunction(() => document.documentElement.classList.contains('ready'));
    ok(await page.evaluate(() => window.MondeApp.state.profile.name === 'Alex' && window.MondeApp.store.mode === 'db'), 'rechargé depuis le compte');
  });
  await step('zéro erreur de console (page publiée)', async () => { ok(!errors.length, errors.join(' | ')); });
  await ctx.close();

  /* ═════ 2b. monde vierge et mode admin ═════ */
  console.log('\n· Monde vierge, aborder une île, mode admin');
  ({ ctx, page, errors } = await open(browser, { w: 375, h: 760, query: '?fast=1' }));
  await step('monde vierge : premier écran sobre, toucher une île, le ponton, l’aborder, débarquer', async () => {
    await page.click('#o-blank'); await page.waitForFunction(() => { const o = document.getElementById('onb'); return (!o || o.hidden) && !document.querySelector('#cam.revealing'); }, null, { timeout: 20000 }); await idle(page);
    const v = await page.evaluate(() => { const vis = s => [...document.querySelectorAll(s)].filter(e => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden'); return { tabs: vis('#tabs .tab').length, search: vis('#b-search').length, anon: document.querySelectorAll('.isl.anon').length, pl: document.querySelectorAll('#cam .pl').length, btn: vis('#companion .btn-p').length, lv: window.MondeApp.map.level() }; });
    ok(v.tabs <= 1 && !v.search && v.anon === 3 && !v.pl && v.btn === 1 && v.lv === 'world', 'premier écran : ' + JSON.stringify(v));
    await shot(page, 'vierge-depart');
    const p = await page.evaluate(() => { const g = document.querySelector('.isl-lab.anon[data-isl="trail"]').getBoundingClientRect(); return [g.left + g.width / 2, g.top + g.height / 2]; });
    await tap(page, p[0], p[1], true);
    await page.waitForSelector('#sheet.on #b-land'); await shot(page, 'vierge-aborder');
    ok((await walkerOf(page)).at === 'dock:trail', 'l’avatar a pris le ponton');
    await page.click('#b-land'); await page.waitForFunction(() => window.MondeApp.map.level() === 'isl'); await page.waitForTimeout(300);
    ok(await page.evaluate(() => window.MondeApp.prog().islands.join() === 'trail'), 'île abordée'); await shot(page, 'vierge-debarquer');
    const rev = await page.evaluate(() => Object.keys(window.MondeApp.view().zones).filter(id => window.MondeApp.map.revealed(id)).length);
    ok(rev < 12, 'au départ, peu de lieux visibles (' + rev + ')');
    ok(/quartier/.test(await page.textContent('#companion')), 'le compagnon guide la marche : ' + await page.textContent('#companion .cp-t'));
  });
  await step('zéro erreur de console (monde vierge)', async () => { ok(!errors.length, errors.join(' | ')); });
  await ctx.close();
  ({ ctx, page, errors } = await open(browser, { w: 375, h: 760, query: '?fast=1&admin=1' }));
  await step('mode admin : toutes les îles, tous les lieux, pas de brouillard de marche', async () => {
    await page.click('#o-blank'); await page.waitForFunction(() => { const o = document.getElementById('onb'); return !o || o.hidden; }, null, { timeout: 20000 }); await idle(page);
    ok(!(await page.locator('.isl.anon').count()), 'aucune île sans nom');
    await page.evaluate(() => window.MondeApp.map.enterIsland('plantes')); await page.waitForTimeout(400);
    const r = await page.evaluate(() => ({ unseen: document.querySelectorAll('#cam .unseen').length, pl: document.querySelectorAll('#cam .pl').length, fog: document.getElementById('fogc').hidden, rooms: document.querySelectorAll('#cam .roomb').length }));
    ok(!r.unseen && r.pl >= 40 && r.fog && r.rooms === 5, JSON.stringify(r));
    await page.click('#zfit'); await page.waitForTimeout(400); await shot(page, 'admin-ile');
  });
  await step('zéro erreur de console (mode admin)', async () => { ok(!errors.length, errors.join(' | ')); });
  await ctx.close();

  /* ═════ 3. ordinateur 1440 px ═════ */
  console.log('\n· Ordinateur 1440 px');
  ({ ctx, page, errors } = await open(browser, { w: 1440, h: 900 }));
  await step('profil de démonstration : révélation animée, carte à trois îles', async () => {
    await shot(page, 'd-arrivee');
    await demo(page); await shot(page, 'd-carte');
    ok(await page.locator('.isl').count() === 4, 'île natale et trois îles');
    await page.evaluate(() => window.MondeApp.map.walkTo('dock:trail', { open: true })); await page.waitForTimeout(2500);
    ok(await page.evaluate(() => window.MondeApp.map.level() === 'isl'), 'accoster en marchant'); await shot(page, 'd-ile');
    await page.evaluate(() => window.MondeApp.map.walkTo('L4')); await page.waitForTimeout(4000); await shot(page, 'd-montee');
  });
  await step('fiche latérale, défi Savoir avec animation complète des déblocages', async () => {
    await page.evaluate(() => window.MondeApp.map.goto('musique-ecouter')); await page.waitForSelector('#sheet.on'); await page.waitForTimeout(1600); await shot(page, 'd-fiche');
    ok(await page.evaluate(() => window.MondeApp.map.island() === 'musique'), 'la recherche mène sur l’île du lieu');
    const id = await page.evaluate(() => { const A = window.MondeApp, v = A.view(); return Object.keys(v.zones).find(k => v.zones[k] === 'conscious' && k.startsWith('musique') && A.world.nodes[k].deepen.challenge.type === 'quiz'); });
    await page.evaluate(id => window.MondeApp.sheets.node(id), id); await page.waitForTimeout(800);
    await page.click('#b-chal'); await playQuiz(page, id); await shot(page, 'd-verdict');
    await page.click('#g-go'); await page.waitForTimeout(2600); await shot(page, 'd-deblocage');
    await idle(page); await shot(page, 'd-apres');
  });
  await step('mini-jeux à l’écran large : séquenceur et plan d’entraînement', async () => {
    await page.evaluate(() => window.MondeApp.games.open('musique-beat-rythme')); await page.waitForTimeout(300); await shot(page, 'd-sequenceur');
    await page.evaluate(() => window.MondeApp.games.open('trail-preparer-plan')); await page.waitForTimeout(300); await shot(page, 'd-plan');
    await page.evaluate(() => window.MondeApp.games.open('trail-aliment-effort')); await page.waitForTimeout(300); await shot(page, 'd-nutrition');
    await page.click('.dlg-x');
  });
  await step('salles, visite, village, pour toi, moi à 1440 px', async () => {
    await page.click('#tab-rooms'); await page.waitForSelector('.rooms2 .mk-room'); await shot(page, 'd-salles');
    await page.click('.rm-res >> nth=1'); await page.click('#rm-bub [data-prof]'); await page.click('#rs-visit'); await page.waitForSelector('.mini-world'); await shot(page, 'd-visite'); await page.click('#v-close');
    await page.click('#tab-village'); await shot(page, 'd-village');
    await page.click('#tab-reco'); await shot(page, 'd-pour-toi');
    await page.click('#b-me'); await shot(page, 'd-moi');
  });
  await step('chiffres d’ignorance cohérents à 1440 px', async () => { await page.click('#tab-map'); await figures(page); });
  await step('étiquettes lisibles à 1440 px : aucun recouvrement à trois niveaux de zoom', async () => { await labels(page, '1440'); });
  await step('zéro erreur de console (ordinateur)', async () => { ok(!errors.length, errors.join(' | ')); });
  await ctx.close();

  /* ═════ 4. mesure de fluidité ═════ */
  console.log('\n· Mesure');
  ({ ctx, page, errors } = await open(browser, { w: 375, h: 760 }));
  await step('images par seconde pendant la marche, caméra qui suit (mobile, processeur ×4)', async () => {
    await demo(page); await calm(page);
    await page.evaluate(() => window.MondeApp.map.enterIsland('trail')); await page.waitForTimeout(800);
    const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const n = await page.evaluate(() => document.querySelectorAll('#cam *').length);
    await page.evaluate(() => { window.__f = 0; window.__run = true; const loop = () => { window.__f++; if (window.__run) requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
    const t = Date.now();
    await page.evaluate(() => window.MondeApp.map.walkTo('L5'));
    await page.waitForFunction(() => !window.MondeApp.map.walker().moving, null, { timeout: 30000 });
    await page.focus('#map'); await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(1500); await page.keyboard.up('ArrowLeft');
    const fps = await page.evaluate(() => { window.__run = false; return window.__f; }) / ((Date.now() - t) / 1000);
    console.log('       ' + n + ' éléments SVG sur l’île · ' + fps.toFixed(1) + ' images par seconde en marche (processeur ×4)');
    ok(fps >= 30, 'fluidité insuffisante : ' + fps.toFixed(1));
  });
  await ctx.close();
  await browser.close();
  console.log('\n' + passed + ' étapes réussies, ' + failed + ' en échec · ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  if (failed) { fails.forEach(f => console.log('  - ' + f)); process.exit(1); }
})();
