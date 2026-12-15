// Validateur des articles « J'en veux plus ! » : node tools/articles.js [fichier ...]
// Contrôle : concept existant, 3 à 5 sections, texte ≤ 80 mots par section, 200 à 500 mots au total, un visuel valide par section.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..');
const ctx = { window: {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['content/musique.js', 'content/trail.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const concepts = new Map();
for (const p in ctx.UCONTENT) for (const b in ctx.UCONTENT[p].regions) for (const c of ctx.UCONTENT[p].regions[b].concepts || []) concepts.set(c.id, { p, b, c });
const dir = path.join(root, 'content/articles');
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => path.join(dir, f));
const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const ART = ['speaker', 'djBooth', 'crate', 'vinylRack', 'jukebox', 'boombox', 'metronome', 'headphoneStatue', 'arcade', 'campfire', 'tent', 'startArch', 'aidTent', 'cairn', 'summitCross', 'bigBoot', 'vestPile', 'flag', 'bell', 'soupPot'];
const arr = (x, a, b) => Array.isArray(x) && x.length >= a && x.length <= b;
function checkVisual(v) {
  if (!v || !v.type) return 'visuel absent';
  const s = x => typeof x === 'string' && x.length > 0;
  switch (v.type) {
    case 'steps': case 'cycle': return arr(v.items, 2, 12) && v.items.every(s) ? null : 'items';
    case 'flow': return arr(v.items, 2, 6) && v.items.every(s) ? null : 'items (2 à 6)';
    case 'compare': return v.a && v.b && s(v.a.label) && s(v.b.label) && arr(v.a.items, 1, 6) && arr(v.b.items, 1, 6) ? null : 'a, b';
    case 'beforeafter': return v.before && v.after && s(v.before.label) && s(v.after.label) && arr(v.before.items, 1, 6) && arr(v.after.items, 1, 6) ? null : 'before, after';
    case 'table': return arr(v.head, 2, 4) && arr(v.rows, 2, 6) && v.rows.every(r => Array.isArray(r) && r.length === v.head.length) ? null : 'head (2 à 4), rows (2 à 6) de même largeur';
    case 'timeline': return arr(v.items, 2, 7) && v.items.every(x => x && x.year != null && s(x.label)) ? null : 'items {year,label}';
    case 'bars': return arr(v.items, 2, 8) && v.items.every(x => x && s(x.label) && x.v >= 0 && x.v <= 100) ? null : 'items {label,v 0..100}';
    case 'scale': return typeof v.min === 'number' && typeof v.max === 'number' && v.max > v.min && arr(v.marks, 1, 6) && v.marks.every(m => typeof m.v === 'number' && s(m.label)) ? null : 'min, max, marks';
    case 'gauge': return typeof v.min === 'number' && typeof v.max === 'number' && typeof v.value === 'number' && v.value >= v.min && v.value <= v.max ? null : 'min, max, value';
    case 'curve': return arr(v.points, 3, 40) && v.points.every(p => Array.isArray(p) && p[0] >= 0 && p[0] <= 100 && p[1] >= 0 && p[1] <= 100) ? null : 'points [[x,y]] 0..100';
    case 'wave': return ['sine', 'square', 'saw', 'triangle', 'noise'].includes(v.shape) && (!v.vs || ['sine', 'square', 'saw', 'triangle', 'noise'].includes(v.vs)) ? null : 'shape';
    case 'metronome': return v.bpm > 20 && v.bpm < 400 ? null : 'bpm';
    case 'pattern': return v.bpm > 20 && arr(v.rows, 1, 6) && v.rows.every(r => s(r.label) && /^[x.\-]{16}$/.test(r.steps)) ? null : 'bpm, rows {label, steps 16 car.}';
    case 'pixel': return ART.includes(v.art) && s(v.caption) ? null : 'art inconnu ou caption';
    default: return 'type inconnu ' + v.type;
  }
}
let errs = 0, n = 0, tot = 0;
for (const f of files) {
  const c2 = { window: {} }; c2.window = c2; vm.createContext(c2);
  try { vm.runInContext(fs.readFileSync(f, 'utf8'), c2); } catch (e) { console.log('ÉCHEC', path.basename(f), 'syntaxe :', e.message); errs++; continue; }
  const A = c2.UARTICLES || {};
  for (const id in A) {
    n++; const a = A[id], pb = [];
    if (!concepts.has(id)) pb.push('concept inconnu');
    if (!arr(a.sections, 3, 5)) pb.push('3 à 5 sections');
    let w = 0; const types = new Set();
    (a.sections || []).forEach((s, i) => { const ww = words(s.text); w += ww; if (!s.h) pb.push(`§${i + 1} sans titre`); if (ww > 80) pb.push(`§${i + 1} ${ww} mots`); const e = checkVisual(s.visual); if (e) pb.push(`§${i + 1} visuel : ${e}`); else types.add(s.visual.type); });
    if (w < 200 || w > 500) pb.push(`${w} mots au total`);
    if (types.size < 2) pb.push('un seul type de visuel');
    tot += w;
    if (pb.length) { errs++; console.log('ÉCHEC', id, '·', pb.join(' · ')); }
  }
}
console.log(`${n} articles, ${tot} mots, ${errs} en défaut`);
module.exports = { checkVisual };
process.exitCode = errs ? 1 : 0;
