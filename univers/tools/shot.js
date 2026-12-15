// Capture d'une page de l'atelier ou du jeu : node tools/shot.js <page relative à univers/> <sortie.png> [largeur] [hauteur] [attente ms] [script js à évaluer]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [,, page = 'tools/atlas.html', out = '/tmp/shot.png', w = '1400', h = '900', wait = '800', evalJs = ''] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const logs = [];
  p.on('console', m => logs.push(m.type() + ': ' + m.text()));
  p.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  const url = 'file://' + path.resolve(__dirname, '..', page.split('?')[0]) + (page.includes('?') ? '?' + page.split('?')[1] : '');
  await p.goto(url);
  await p.waitForTimeout(+wait);
  if (evalJs) { await p.evaluate(evalJs); await p.waitForTimeout(600); }
  await p.screenshot({ path: out });
  if (logs.length) console.log(logs.slice(0, 30).join('\n'));
  await b.close();
})();
