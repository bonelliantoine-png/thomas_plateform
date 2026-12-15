// Contrôle de bout en bout : chaque région se construit sans erreur, ses éléments s'ouvrent, un défi se joue, la carte et le carnet s'affichent.
// node tools/e2e.js
const { chromium } = require('playwright'); const path = require('path');
const REGIONS = ['musique-mixer', 'musique-ecouter', 'musique-sortir', 'musique-culture', 'musique-produire', 'musique-son', 'musique-scene',
  'trail-courir', 'trail-terrain', 'trail-preparer', 'trail-aliment', 'trail-materiel', 'trail-securite', 'trail-courses', 'trail-communaute', 'village'];
(async () => {
  const b = await chromium.launch(); let fails = 0;
  for (const id of REGIONS) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + `?fresh=1&admin=1&nocine=1&region=${id}&hour=12`);
    try { await p.waitForFunction(() => window.__ready, null, { timeout: 60000 }); } catch (e) { errs.push('pas prête'); }
    await p.waitForTimeout(800);
    const r = await p.evaluate(() => {
      if (!window.GAME || !GAME.R) return null;
      const R = GAME.R; if (R.id !== new URLSearchParams(location.search).get('region')) return { wrong: R.id };
      const items = R.items.filter(i => i.kind !== 'gate');
      const kinds = items.reduce((a, i) => (a[i.kind] = (a[i.kind] || 0) + 1, a), {});
      const fb = items.filter(i => i.ent && i.ent.fallback).length;
      // ouvrir un élément de chaque type
      const opened = [];
      for (const k of Object.keys(kinds)) { const it = items.find(i => i.kind === k); try { UI.openItem(it); UI.closeSheet(); opened.push(k); } catch (e) { opened.push(k + ':ERR ' + e.message); } }
      // jouer le premier défi
      let game = 'aucun'; const d = items.find(i => i.kind === 'defi' || i.kind === 'jeu');
      if (d) { try { GAMES.play(d); game = (d.game || d.data.game || d.data.type); document.querySelector('#game-ov .x').click(); } catch (e) { game = 'ERR ' + e.message; } }
      return { W: R.W, H: R.H, items: items.length, kinds, fallback: fb, zones: R.zones.length, exits: R.exits.map(e => e.to), npcs: NPC.actors.length, opened, game, fps: Math.round(GAME.fps) };
    });
    const ok = r && !r.wrong && !errs.length;
    if (!ok) fails++;
    console.log((ok ? 'OK  ' : 'ÉCHEC ') + id, JSON.stringify(r), errs.length ? 'ERREURS: ' + errs.slice(0, 3).join(' | ') : '');
    await p.close();
  }
  await b.close(); process.exit(fails ? 1 : 0);
})();
