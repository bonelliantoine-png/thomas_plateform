/* Assemble les trois maquettes autonomes à partir des sources.
   Usage : node monde/da/src/build.js */
const fs = require('fs'), path = require('path');
const src = __dirname, out = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(src, f), 'utf8');
const shell = read('shell.html'), appCss = read('app.css'), app = read('app.js');
const kit = fs.readFileSync(path.join(out, 'kit.js'), 'utf8');
const dirs = [
  { file: 'a-diorama.html', da: 'da-a.js', title: 'Monde des possibles · A · Diorama', color: '#bfe6ec',
    fonts: 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&family=Nunito:wght@400;600;700&display=swap' },
  { file: 'b-portulan.html', da: 'da-b.js', title: 'Monde des possibles · B · Portulan', color: '#efe2c2',
    fonts: 'https://fonts.googleapis.com/css2?family=IM+Fell+French+Canon:ital@0;1&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&display=swap' },
  { file: 'c-luminescence.html', da: 'da-c.js', title: 'Monde des possibles · C · Luminescence', color: '#040914',
    fonts: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,400&family=Sora:wght@400;500;600&display=swap' }
];
for (const d of dirs) {
  if (!fs.existsSync(path.join(src, d.da))) { console.log('absent', d.da); continue; }
  const html = shell.replace('{{TITLE}}', d.title).replace('{{THEME_COLOR}}', d.color).replace('{{FONTS}}', d.fonts)
    .replace('{{APPCSS}}', () => appCss).replace('{{KIT}}', () => kit).replace('{{DA}}', () => read(d.da)).replace('{{APP}}', () => app);
  fs.writeFileSync(path.join(out, d.file), html);
  console.log(d.file, (html.length / 1024).toFixed(0) + ' Ko');
}
