# Monde des possibles · moteur de règles (étape 3)

Moteur pur, sans dépendance, en scripts classiques (pas de modules ES) qui exposent `window.Monde`.
Il se charge dans le navigateur, y compris en `file://`, et sous Node grâce à `node.js`.
Contrat : `monde/SPEC.md`. Tests : `node monde/engine/test.js` (89 tests, fixtures puis données réelles si `monde/data/check.js` passe). N domaines : `readData` lit tous les fichiers de domaine de `monde/data` (musique, trail, plantes).

## Chargement

```html
<script src="engine/data.bundle.js"></script>   <!-- facultatif : données pour file:// -->
<script src="engine/core.js"></script>
<script src="engine/knowledge.js"></script>
<script src="engine/levels.js"></script>
<script src="engine/keys.js"></script>
<script src="engine/audio.js"></script>
<script src="engine/world.js"></script>
<script src="engine/reco.js"></script>
<script src="engine/residents.js"></script>
<script src="engine/store.js"></script>
<script src="engine/progress.js"></script>
```

```js
const data  = await Monde.core.fetchData('../data/');   // window.MondeData si présent, sinon fetch (http)
const world = Monde.load(data);                         // world.issues liste les anomalies tolérées
const store = Monde.store.open();                        // localStorage, ou db claude.ai si window.claude
let state   = (await store.load()) || Monde.start(world, { seed: Date.now() });
const r = Monde.act(world, state, { type: 'quiz', node: 'trail-courir', answers: [0, 1, 1, 1] });
if (r.ok) { state = r.state; store.save(state); animate(r.events); } else toast(r.reason);
const view = Monde.view(world, state);                  // tout ce qu'il faut afficher
```

Sous Node : `const Monde = require('./monde/engine/node.js')(); const data = require('./monde/engine/node.js').readData('monde/data');`

`node monde/engine/bundle.js` régénère `data.bundle.js` (≈ 360 Ko) quand les données changent.

## Architecture

| Fichier | Rôle |
|---|---|
| `core.js` | `Monde.load` (index : parents, enfants, profondeur recalculée, palier, ancêtres, branches, ponts, habitants), utilitaires déterministes (`Monde.util` : hachage, `rng` mulberry32, tirage pondéré), horloge injectable, état du joueur (forme documentée en tête), `serialize`, `deserialize`, migrations |
| `knowledge.js` | zones connu / brume / brouillard, lueurs, jauges, phrases, historique et évolution |
| `levels.js` | seuils du § 3, plafond, `level`, `levels`, `missing` (« ce qu'il te manque ») |
| `keys.js` | les quatre clés : quiz, contrats des 10 mini-jeux, GPX, audio, séquenceur, plans, photo, preuves, QR simulé, attestation, Transmettre |
| `audio.js` | rendu PCM déterministe (clics, motifs, notes, genres, WAV) et lecteur Web Audio pour les mini-jeux |
| `world.js` | avatar, village, carte, salles, `view`, instantanés et différences, `Monde.act`, `Monde.start` |
| `reco.js` | recommandations 55 / 35 / 10, filtres durs, lecture des prix, lieux et modes |
| `residents.js` | habitants fictifs, salles, profils proches, visite en lecture seule, candidats attestation et transmission |
| `store.js` | persistance locale et db claude.ai, écritures regroupées, une à la fois |
| `progress.js` | v2 : progression de l'interface dérivée de l'état (fonctions ouvertes, onglets, îles abordées, jalons, conseil du compagnon, fonctions à présenter) ; voir `SPEC.md` § 10 |
| `test.js`, `fixtures/` | tests Node ; mini-domaines (trail 19 nœuds, musique 10), ponts, 6 habitants |

## Actions (`Monde.act(world, state, action, opts)`)

Renvoie `{ ok, state, events, result, reason }`. L'état d'entrée n'est jamais modifié (copie), sauf `opts.mutate`. En cas d'échec, `state` est l'état d'entrée et `events` est vide.

| `type` | Champs | Effet |
|---|---|---|
| `onboard` | `profile`, `experiences: [{ node \| quest, title, date, pleasure, utility, long, months, restitution, proof }]` | expériences passées : clés Vivre déclarées |
| `profile` | `patch` | profil (`where`, `budgetMax`, `mode`, `wishes`, `domains`, `animal`…) |
| `explore` | `node`, `step: 'discover' \| 'deepen'` | marches 1 et 2, sur l'honneur, événement `node-explored` |
| `quiz` / `minigame` / `savoir` | `node`, `answers` ou `result` | clé Savoir si réussite |
| `make` / `faire` | `node`, `artifact` (voir Faire) | clé Faire étayée |
| `live` / `vivre` | `node` ou `quest`, `title`, `date`, `pleasure`, `utility`, `long`, `months`, `restitution`, `proof` | clé Vivre déclarée, ou étayée avec preuve |
| `proof` | `key`, `proof: { type: photo \| billet \| dossard \| lien \| gpx, value }` | Vivre étayée |
| `restitution` | `key`, `answers: { lieux, appris, transmettre }` | une expérience longue restituée compte double |
| `qr` | `url` ou `token` | Vivre certifiée (créée si besoin) |
| `attest` | `key`, `attester: { id, name, levels, fictional }` | Vivre certifiée par un pair de niveau supérieur |
| `transmit` | `node`, `helped: { id, name, level }`, `how`, `confirmed` | Transmettre (règle n → n-1), comptée une fois certifiée |
| `confirm-transmit` | `key`, `by` | certification par la personne aidée |
| `equip` | `slot`, `node` | choix d'un accessoire débloqué |

## Journal d'événements

Ordre au sein d'une action : `node-explored`, `key-gain`, `trust-upgrade`, `unlock-node`, `fog-recede` (avec `glimmer` par nœud), `ignorance-update` (`before`, `after`, `text`), `village-grow`, `village-upgrade`, `monument-raise`, `item-unlock`, `level-up` / `level-down`, `avatar-stage` (`object`), `room-open` (`room`, `residents`). Chaque événement porte `seq` (continu), `at`, `domain`, `action`. Les 300 derniers sont gardés dans `state.journal`. Ils sont calculés par différence d'instantanés (`Monde.world.snapshot`, `diff`) : tout changement visible produit son événement, quelle que soit l'action.

## Règles et constantes

**Zones (`knowledge.js`).** Connu : au moins une clé valide. Brume : racines du domaine, enfants et ancêtres d'un connu, autre rive d'un pont partant d'un connu, lueurs. Brouillard : le reste. `nodeView` ne livre que ce que la zone autorise (brume : `?`, nom flouté, indice, taille ; brouillard : la masse).
**Lueurs.** 1 ou 2 par domaine, profondeur ≥ 3 (`GLIMMER_MIN_DEPTH`), tirées avec la graine du joueur, pondérées par `size`, ponts et palier ≥ 4 ; une nouvelle génération quand toutes sont devenues visibles.
**Jauges.** `ratio = connus / nœuds`, `weighted.ratio` pondéré par `size` (§ 2). Ignorance mesurée : `perceived = Σ size (connus et brume) + nombre d'opaques` (l'opaque ne montre que son contour), `ignorance = perceived - connus`. Révéler un territoire dévoile sa vraie taille : l'ignorance mesurée grandit souvent quand on apprend ; `evolution()` le formule. Phrase : « Tu connais 3 territoires sur environ 120 du trail. 8 se devinent dans la brume. »

**Niveaux (`levels.js`).** `THRESHOLDS` reprend le tableau du § 3. Clés comptées sur les nœuds de palier ≥ k-1 (`TIER_OFFSET`). Savoir et Faire : une par nœud. Vivre : une par expérience, poids 2 pour une expérience longue (≥ 1 mois, `LONG_MONTHS`) restituée (`LONG_WEIGHT`), au plus 2 par nœud (`VIVRE_MAX_PER_NODE`). Contraintes de confiance comptées sur les mêmes nœuds. Plafond 2 sans Vivre étayée ou certifiée (`CAP_WITHOUT_PROOF`). Niveaux cumulatifs. `missing()` rend les manques, les nœuds conseillés (palier ≥ k-1 et ≤ niveau + 2, visibles d'abord) et les expériences à étayer ou certifier.

**Confiance.** Savoir : certifiée par l'app. Faire : étayée (photo : étayée faible, `weak`). Vivre : déclarée, étayée (preuve valide), certifiée (QR ou pair). Transmettre : n'existe qu'une fois certifiée par la personne aidée.

**QR (simulation).** Jeton `base64url(payload).base64url(HMAC-SHA256)` tronqué à 16 octets, dans `https://monde-des-possibles.example/certifier#t=…`. Payload `{ v, h: hôte, q: quête, n: nœud, d: date, i: nonce }`. Vérification hors ligne : hôte de la quête, signature, date (pas dans le futur, 30 jours au plus), nonce non réutilisé. **La clé de démonstration d'un hôte est dérivée publiquement de son identifiant (`SHA-256('monde-demo-v1|' + hôte)`) : quiconque lit ce code peut forger un QR.** En production : clés secrètes côté serveur et vérification en ligne, ou signatures Ed25519 avec clés publiques des hôtes pour rester hors ligne.
**Attestation.** Un joueur de niveau strictement supérieur dans le domaine peut certifier une Vivre (`PEER.MIN_GAP`) ; s'il est exactement un niveau au-dessus, il gagne une Transmettre (`attesterEarnsTransmit`). Transmettre : aidant n, aidé n-1, sur un territoire connu de l'aidant.

**Recommandations (`reco.js`).** `MIX = { coherent: 0.55, voisin: 0.35, surprise: 0.10 }`. Catégories tirées par une suite à faible discrépance (nombre d'or, départ issu de la graine) : déterministe et proportions tenues même sur 10 propositions. Cohérent : domaine engagé, territoire connu ou branche pratiquée (bonus : manque pour le niveau suivant, parent connu, envies). Voisin : branche encore vierge d'un domaine engagé. Surprise : lueurs et ponts. Filtres durs : palier ≤ niveau + 2 (`MAX_TIER_GAP`), pas d'opaque, quêtes avec `minLevel` ≤ niveau + 1, budget, lieu (`paris`, `idf`, `france`, `any`), `solo` ou `groupe`, quête pas déjà vécue. Prix, lieux et modes sont lus dans le texte libre des données (`priceOf`, `placeOf`, `modeOf`) ; un prix inconnu passe le filtre. Catégorie vide : repli sur la suivante (`fallback: true`).

**Sorties (`world.js`).** Avatar : objet signature au stade du niveau, accessoires des nœuds connus par Vivre ou Faire, équipement choisi sinon le plus récent. Village : un élément par nœud connu par Vivre ou Faire ; plaisir → `growth` 0 à 3 et `color`, utilité → `floors` 1 à 3, expérience longue → `monument`, `stage` = niveau du domaine. Carte : vues de nœuds, brouillard par profondeur et par branche, lueurs, ponts visibles. Salles : ouvertes jusqu'au niveau, peuplées des habitants de ce palier.

**Habitants.** Toujours `fictional: true` (signalés). `stateOf` reconstitue leur état depuis `keys` et `experiences` : leurs niveaux calculés égalent les niveaux déclarés pour les 30 habitants réels. `closest` : 0,4 niveaux (cosinus pénalisé par l'écart), 0,3 territoires communs, 0,2 envies et étiquettes, 0,1 même quartier, avec une phrase d'explication. `visit` rend une vue figée (`Object.freeze`).

**Persistance.** `store.open({ storage, claude, debounceMs: 800 })`. Avec `window.claude` : `claude.use('db')`, `claude.use('user')`, `user.id()`, document `monde` de la collection `data/users/<id>`, contenu `{ version, updatedAt, json }`. Repli local si l'hôte refuse, ne répond pas en 10 s ou renvoie une erreur fatale. `save()` regroupe, une seule écriture à la fois, le dernier état gagne ; `load()` prend le plus récent du compte et de l'appareil.

## Contrats des mini-jeux (`Monde.keys.GAMES`)

Chaque jeu expose `params`, `result`, `rule` (textes), `normalize` (formes des données réelles), `defaults` (déterministes) et `check(params, result)`. `Monde.keys.gameParams(challenge, nodeId, seed)` rend les paramètres effectifs à passer au rendu. Seuil : `pass` (ratio, 0,8 par défaut) ; `passScore`, `passIfCorrect`, `passIfRoundsPassed` (nombres) et `challenge.passRate` sont convertis ; `passIfAll…` vaut 1.

| Jeu | Résultat attendu | Réussite |
|---|---|---|
| `tap-tempo` | `{ taps }` ou `{ rounds: [{ taps }] }` (ms) | tempo = 60000 / moyenne des intervalles (écarts > 30 % de la médiane écartés), à ± `tolerance`, ≥ `minTaps` frappes |
| `waveform` | `{ answers: [forme] }` | 75 % des manches (`saw` = `sawtooth`) ; manches générées depuis `shapes` et `rounds` |
| `filter-sweep` | `{ answers: [Hz] }` ou `{ attempts: [Hz] }` | un des `attempts` premiers essais à ± `toleranceOct` octave |
| `genre-match` | `{ answers: [genre] }` | 75 % (ou `passScore`), comparaison sans accents ni casse ; `pairs` + `distractors` acceptés |
| `step-sequencer` | `{ pattern }` | pas faux ≤ `maxErrors` ou précision ≥ seuil ; cible en motif ou `{ son: [pas] }` |
| `pace-estimate` | `{ answers: [min] }` ou `{ minutes }` | dans `acceptedRangeMinutes`, sinon (km + D+/100) × allure à ± 15 % |
| `pack-bag` | `{ picked: [id] }` | tous les obligatoires, aucun inutile, poids ≤ `maxWeight` |
| `fuel-plan` | `{ slots: [{ minute, items }], waterMlPerHour, planB }` | fourchettes g/h, mL/h, mg/h et règles reconnues (première heure, intervalle, salé, varier, plan B, chaud) |
| `contour-read` | `{ answers }` (tableau ou objet par id) | 75 % ou `passIfCorrect` ; modes `slope-compare` et `shapes` (`contourGrid(formula)` pour dessiner) |
| `light-match` | `{ answers: [exposition par plante] }` ou `{ matches: { plante: exposition } }` | 75 % des paires, sans accents ni casse ; `pairs` `[{ plant, exposure, why }]`, `exposures` |
| `plant-diagnose` | `{ answers: [indice ou texte du choix] }` | 75 % des cas ; `cases` `[{ symptoms, choices, answer, explain }]` |
| `plan-builder` | `{ plan: { weeks: [{ days: [type \| { type, km, minutes } \| null] }] } }` | toutes les contraintes reconnues (`countPerWeek`, `minRestDays`, `noConsecutive`, `deloadEvery`, `maxIncreasePct`, `taper`, `lastLongRunWeeksBefore`, `keepIntensityTaper`…) |

Faire (`Monde.keys.faire`) : `gpx` `{ gpx: texte | [textes] }` (`minKm`, `minElevationGain`, `maxAgeMonths`, `minDurationMin`, `night`, `multiDay` ; contrôles de cohérence : 10 points, horodatage, vitesse moyenne ≤ 25 km/h, pas de saut > 60 km/h) ; `audio` et `mix` `{ analysis }` issu de `analyzeAudio(file)` (`minSeconds`, `bpmMin`/`bpmMax`, `expectedBpmRange`, tempo admis à l'octave près ; `targetLufs` : avertissement seulement) ; `sequencer` `{ pattern }` (`tracks`, `kickHits`…, `minTracks`, `minHits`) ; `plan` `{ plan }` (semaines, `mustInclude` cochés dans `include` ou cités dans `text`, `perHour`, `days`) ; `photo` `{ photo: { name } }` ; `photo-series` `{ photos: [{ name, date, source }] }` (`minPhotos` 3, `minDays` 7, dates distinctes, pas dans le futur ; `exifDate(octets)` lit DateTimeOriginal sans dépendance, `readPhotoDates(fichiers)` prend l'EXIF puis la date du fichier).

Analyse audio : `analyzeAudio(file)` décode avec Web Audio (repli : durée via `<audio>`), `analyzePCM(samples, sampleRate)` estime le tempo par autocorrélation du flux d'attaque (pas de 5 ms, 60 à 200 BPM, préférence douce vers 120, correction d'octave, confiance < 0,8 → pas de tempo).

## Brancher l'étape 4

1. Charger les scripts ci-dessus (et `data.bundle.js` pour `file://`), puis `Monde.load`, `Monde.store.open`, `store.load()` ou `Monde.start`.
2. Dessiner depuis `Monde.view(world, state)` : `map[d].nodes` (zones), `gauges` (phrases), `village[d]`, `avatar`, `rooms[d]`, `levelDetail`.
3. Chaque geste passe par `Monde.act` ; jouer `result.events` dans l'ordre pour les animations, puis `store.save(state)`.
4. Mini-jeux : `Monde.keys.gameParams(node.deepen.challenge, node.id, state.seed)` donne les paramètres à afficher ; le rendu collecte le résultat au format du contrat et l'envoie avec `{ type: 'minigame', node, result }`. Sons : `Monde.audio.createPlayer()` (`tone` avec `setCutoff` pour le filtre, `playPattern` avec `onStep` pour le séquenceur, `playGenre`, `metronome`).
5. Fichiers : GPX lu en texte puis `{ type: 'make', node, artifact: { gpx } }` ; audio : `await Monde.keys.analyzeAudio(file)` puis `{ artifact: { analysis } }`.
6. Fiche « prochain niveau » : `Monde.levels.missing(world, state, d)`. Propositions : `Monde.reco.recommend(world, state, { count, kind: 'node' | 'quest' | 'mixed' })`. Voisins : `Monde.residents.closest`, `visit`, `attesters`, `helpable`.
7. QR en démo : `Monde.keys.issueQR(world, { quest, date })` rend l'URL à afficher en QR côté « hôte » ; l'ouverture de l'URL appelle `{ type: 'qr', url: location.href }`.

## Limites connues

- QR et attestations sont simulés (voir plus haut) ; les habitants fictifs attestent sans vrai compte.
- Tempo : fiable sur pulsation régulière (house, techno, clics) ; les breakbeats (drum and bass) peuvent être lus au tiers ou à l'octave. LUFS non mesuré (pas de pondération K).
- GPX : fuseau fixe (Europe/Paris, +1 h) pour la détection de nuit ; parseur par expressions régulières (pas de validation XML complète).
- Règles de nutrition et `mustInclude` reconnus par mots-clés ; une règle non reconnue est signalée (`unknown`) et ne bloque pas.
- Avec 4 questions par quiz, le seuil de 80 % impose 4 bonnes réponses sur 4.
