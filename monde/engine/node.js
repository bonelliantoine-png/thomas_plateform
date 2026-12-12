/* Shim Node : charge les scripts classiques du moteur dans le contexte global, comme le ferait
 * une suite de balises <script>, et renvoie window.Monde.
 * Usage : const Monde = require('./monde/engine/node.js')(); */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const FILES = ['core.js', 'knowledge.js', 'levels.js', 'keys.js', 'audio.js', 'world.js', 'reco.js', 'residents.js', 'store.js', 'progress.js'];
let loaded = null;
module.exports = function load(opts) {
  if (loaded && !(opts && opts.fresh)) return loaded;
  if (typeof globalThis.window === 'undefined') globalThis.window = globalThis;
  if (opts && opts.fresh) delete globalThis.Monde;
  for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), { filename: path.join(__dirname, f) });
  loaded = globalThis.Monde;
  return loaded;
};
// Données : lit monde/data (ou un autre dossier) et renvoie l'entrée attendue par Monde.load
// Sans liste de noms : tous les fichiers *.json du dossier qui portent un objet domain (N domaines),
// dans l'ordre musique, trail, plantes puis alphabétique.
module.exports.readData = function (dir, names) {
  const rd = f => { const p = path.join(dir, f + '.json'); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
  if (!names) {
    const pref = ['musique', 'trail', 'plantes'];
    names = fs.readdirSync(dir).filter(f => /\.json$/.test(f)).map(f => f.slice(0, -5)).filter(n => n !== 'bridges' && n !== 'residents' && n !== 'rooms')
      .filter(n => { try { const j = rd(n); return j && j.domain && j.domain.id; } catch (e) { return false; } })
      .sort((a, b) => (pref.indexOf(a) + 1 || 99) - (pref.indexOf(b) + 1 || 99) || (a < b ? -1 : 1));
  }
  return { domains: names.map(rd).filter(Boolean), bridges: rd('bridges'), residents: rd('residents'), rooms: rd('rooms') };
};
