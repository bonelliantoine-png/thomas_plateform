/* Génère monde/engine/data.bundle.js à partir de monde/data/*.json, pour ouvrir le proto en file://
 * (fetch y est refusé). Le bundle définit window.MondeData = { domains, bridges, residents },
 * que Monde.core.fetchData() utilise en priorité. Usage : node monde/engine/bundle.js [dossier] */
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || path.join(__dirname, '..', 'data');
const data = require('./node.js').readData(dir);
if (!data.domains.length) { console.error('Aucun domaine dans ' + dir); process.exit(1); }
const out = path.join(__dirname, 'data.bundle.js');
fs.writeFileSync(out, '/* Généré par bundle.js depuis monde/data : ne pas modifier à la main. */\nwindow.MondeData = ' + JSON.stringify(data) + ';\n');
console.log(out + ' · ' + data.domains.map(d => d.domain.id + ' ' + d.nodes.length).join(', ') + ' · ' + Math.round(fs.statSync(out).size / 1024) + ' Ko');
