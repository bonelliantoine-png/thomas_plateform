/* Validateur des données du proto « Monde des possibles ». Usage : node monde/data/check.js [musique|trail ...] */
'use strict';
const fs = require('fs'), path = require('path');
const want = process.argv.slice(2).length ? process.argv.slice(2) : ['musique', 'trail', 'plantes'].filter(d => fs.existsSync(path.join(__dirname, d + '.json')));
const GAMES = 'tap-tempo waveform filter-sweep genre-match step-sequencer pace-estimate pack-bag fuel-plan contour-read plan-builder light-match plant-diagnose'.split(' ');
const MAKE = 'gpx audio sequencer mix plan photo photo-series'.split(' ');
const KINDS = 'atelier cours sortie course club evenement stage enligne'.split(' ');
const SLOTS = 'tete mains dos pieds compagnon aura'.split(' ');
let errs = [], warns = [];
for (const d of want) {
  const f = path.join(__dirname, d + '.json');
  if (!fs.existsSync(f)) { errs.push(d + ' : fichier absent'); continue; }
  let J; try { J = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { errs.push(d + ' : JSON invalide ' + e.message); continue; }
  const E = m => errs.push(d + ' · ' + m), W = m => warns.push(d + ' · ' + m);
  const dom = J.domain || {};
  if (dom.id !== d) E('domain.id');
  if (!Array.isArray(dom.signature) || dom.signature.length !== 5) E('signature : 5 stades');
  if (!Array.isArray(dom.rooms) || dom.rooms.length !== 5) E('rooms : 5 salles');
  const N = J.nodes || [], ids = new Map(N.map(n => [n.id, n]));
  if (N.length < 38 || N.length > 60) E('nœuds : ' + N.length + ' (≈ 45 attendus)');
  let make = 0, live = 0, urls = 0, ver = 0; const tiers = [0, 0, 0, 0, 0, 0];
  N.forEach(n => {
    const e = m => E(n.id + ' : ' + m);
    if (!n.id || !n.id.startsWith(d + '-')) e('id préfixé par le domaine');
    for (const k of ['name', 'desc', 'hint', 'branch']) if (!n[k]) e(k);
    if (n.parent && !ids.has(n.parent)) e('parent inconnu ' + n.parent);
    if (!(n.depth >= 1 && n.depth <= 5)) e('depth'); if (!(n.tier >= 1 && n.tier <= 5)) e('tier'); else tiers[n.tier]++;
    if (n.parent && ids.get(n.parent) && ids.get(n.parent).depth !== n.depth - 1) e('depth incohérente avec le parent');
    if (!Number.isInteger(n.size) || n.size < 1) e('size');
    const res = [n.discover].concat((n.deepen && n.deepen.resources) || []).filter(Boolean);
    if (!n.discover || !n.discover.url) e('discover');
    res.forEach(r => { urls++; if (!/^https:\/\//.test(r.url || '')) e('url invalide'); if (r.verified) ver++; });
    const ch = n.deepen && n.deepen.challenge;
    if (!ch) e('challenge (clé Savoir) manquant');
    else if (ch.type === 'quiz') { if (!(ch.questions && ch.questions.length >= 4)) e('quiz : 4 questions au moins'); (ch.questions || []).forEach((q, i) => { if (!q.q || !Array.isArray(q.choices) || q.choices.length < 3 || !(q.answer >= 0 && q.answer < q.choices.length)) e('question ' + i); }); }
    else if (ch.type === 'minigame') { if (!GAMES.includes(ch.game)) e('mini-jeu inconnu ' + ch.game); }
    else e('challenge.type');
    if (n.make) { make++; if (!MAKE.includes(n.make.type)) e('make.type'); }
    const qs = (n.live && n.live.quests) || [];
    if (qs.length) live++;
    qs.forEach(q => { if (!q.id || !q.title || !KINDS.includes(q.kind)) e('quête ' + (q.id || '?')); if (q.url) { urls++; if (q.verified) ver++; } });
    if (n.item && !SLOTS.includes(n.item.slot)) e('item.slot');
    const t = JSON.stringify(n); if (/ — | – /.test(t)) e('tiret d’incise');
  });
  if (make / N.length < 0.6) E('clé Faire sur ' + Math.round(100 * make / N.length) + ' % des nœuds (60 % attendus)');
  if (live / N.length < 0.85) E('quêtes sur ' + Math.round(100 * live / N.length) + ' % des nœuds (85 % attendus)');
  if (tiers.slice(1).some(x => x < 4)) W('paliers peu fournis ' + tiers.slice(1).join('/'));
  console.log(d.padEnd(8), 'nœuds', N.length, '· paliers', tiers.slice(1).join('/'), '· Faire', make, '· quêtes', live, '· URLs vérifiées', ver + '/' + urls);
}
// Répliques des habitants : 4 par habitant, 6 à 30 mots, sans emoji ni tiret d'incise
(function () {
  const f = path.join(__dirname, 'residents.json');
  if (!fs.existsSync(f)) return;
  let R; try { R = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { errs.push('residents : JSON invalide ' + e.message); return; }
  const list = R.residents || [], EMOJI = /\p{Extended_Pictographic}/u;
  list.forEach(r => {
    const e = m => errs.push('residents · ' + r.id + ' : ' + m), L = r.lines;
    if (!Array.isArray(L) || L.length !== 4) return e('lines : 4 répliques attendues');
    L.forEach((t, i) => {
      if (typeof t !== 'string' || !t.trim()) return e('réplique ' + (i + 1) + ' vide');
      const n = t.trim().split(/\s+/).length;
      if (n < 6 || n > 30) e('réplique ' + (i + 1) + ' : ' + n + ' mots (6 à 30 attendus)');
      if (EMOJI.test(t)) e('réplique ' + (i + 1) + ' : emoji');
      if (/[—–]/.test(t)) e('réplique ' + (i + 1) + ' : tiret d’incise');
    });
  });
  console.log('habitants'.padEnd(8), list.length, '· répliques', list.reduce((a, r) => a + ((r.lines || []).length), 0));
})();
warns.forEach(w => console.log('  attention · ' + w));
if (errs.length) { console.log(errs.length + ' erreur(s)'); errs.slice(0, 60).forEach(e => console.log('  ' + e)); process.exit(1); } else console.log('0 erreur');
