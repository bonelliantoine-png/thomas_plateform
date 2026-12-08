/* Shim Node : charge les scripts classiques du moteur dans le contexte global, comme le ferait
 * une suite de balises <script>, et renvoie window.Monde.
 * Usage : const Monde = require('./monde/engine/node.js')(); */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const FILES = ['core.js', 'knowledge.js', 'levels.js', 'keys.js', 'audio.js', 'world.js', 'reco.js', 'residents.js', 'store.js'];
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
module.exports.readData = function (dir, names) {
  names = names || ['musique', 'trail'];
  const rd = f => { const p = path.join(dir, f + '.json'); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
  return { domains: names.map(rd).filter(Boolean), bridges: rd('bridges'), residents: rd('residents') };
};
