# Articles « J'en veux plus ! » et visuels des fiches

## Fichier d'articles

Un fichier par région : `content/articles/<planète>-<branche>.js`, chargé à la demande.

```js
window.UARTICLES = window.UARTICLES || {};
UARTICLES['c-mixer-bpm'] = {
  sections: [
    { h: 'Titre court de section', text: 'Paragraphe de 80 mots au plus.', visual: { type: 'metronome', bpm: 124, label: 'House' } },
    ...
  ]
};
```

Règles (contrôlées par `node tools/articles.js`) :
- 3 à 5 sections ; `text` ≤ 80 mots ; total des `text` entre 200 et 500 mots.
- Chaque section a un `visual` (jamais `none`), et au moins 2 types différents par article.
- Français clair, tutoiement, phrases courtes, aucun jargon non expliqué. Pas de redite de la fiche : l'article va plus loin (pourquoi, comment, exemples concrets, erreurs fréquentes, pour aller plus loin).
- Exactitude : rien d'inventé. Dates, noms, chiffres : seulement si sûrs. En cas de doute, formuler sans le chiffre, ou le signaler dans le rapport (liste « à vérifier »).
- Chaînes JS entre apostrophes simples : échapper les apostrophes (`l\'allure`) ou utiliser des guillemets doubles.

## Types de visuels (`visual`)

| type | champs | rendu |
|---|---|---|
| `steps` | `items: [str]` (2 à 5, ≤ 6 mots) | étapes numérotées |
| `flow` | `items: [str]` (2 à 6, ≤ 4 mots), `loop?: true` | boîtes reliées par des flèches (boucle si `loop`) |
| `compare` | `a: {label, items:[str]}`, `b: {label, items:[str]}` | deux colonnes |
| `beforeafter` | `before: {label, items:[str]}`, `after: {label, items:[str]}` | avant → après |
| `table` | `head: [str]` (2 à 4), `rows: [[str]]` (2 à 6) | tableau comparatif |
| `timeline` | `items: [{year, label}]` (3 à 6) | frise |
| `bars` | `items: [{label, v}]` v de 0 à 100 | barres |
| `scale` | `min, max, unit, marks: [{v, label}]` (2 à 5) | échelle graduée (logarithmique si max/min ≥ 100) |
| `gauge` | `min, max, value, unit, label`, `zones?: [{to, label}]` | jauge en demi-cercle |
| `cycle` | `items: [str]` (3 à 12) | cercle |
| `curve` | `points: [[x, y], ...]` x et y de 0 à 100, `xLabel`, `yLabel`, `marks?: [{x, label}]` | courbe qui se dessine (énergie d'un set, effort, progression) |
| `wave` | `shape: 'sine'|'square'|'saw'|'triangle'|'noise'`, `label?`, `vs?: shape` | forme d'onde animée (deux si `vs`) |
| `metronome` | `bpm`, `label?`, `beats?: 4` | métronome animé au tempo |
| `pattern` | `bpm`, `rows: [{label, steps: 'x...x...x...x...'}]` (16 caractères, `x` = coup) | séquenceur pas à pas animé |
| `pixel` | `art`, `caption` ; `art` parmi : speaker, djBooth, crate, vinylRack, jukebox, boombox, metronome, headphoneStatue, arcade, campfire, tent, startArch, aidTent, cairn, summitCross, bigBoot, vestPile, flag, bell, soupPot | petite illustration pixel du jeu |
