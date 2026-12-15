// Régénère js/data.js depuis monde/data : node univers/tools/build-data.js
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..');
const m = JSON.parse(fs.readFileSync(path.join(root, 'monde/data/musique.json')));
const t = JSON.parse(fs.readFileSync(path.join(root, 'monde/data/trail.json')));
fs.writeFileSync(path.join(__dirname, '..', 'js/data.js'), '/* généré depuis monde/data par tools/build-data.js */\nwindow.UDATA=' + JSON.stringify({ musique: m, trail: t }) + ';\n');
console.log('ok');
