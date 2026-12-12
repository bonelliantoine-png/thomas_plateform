# Monde des possibles · spécification commune du proto (étapes 1 à 3)

Source de vérité pour les agents DA, contenu et moteur. Plan d'ensemble : `docs/plan-proto-monde.html`.
Décisions d'Antoine (8 déc. 2026) : DA « archipel », **direction A · Diorama** retenue (peintre A du kit), avatars animaux, ressources et quêtes **réelles et vérifiées**, confiance en trois états, un seul monde pour les deux domaines (musique électronique, trail), 5 paliers jouables, habitants fictifs signalés, mobile d'abord, restitution des expériences longues en trois questions courtes, plaisir et utilité visibles à travers le monde, son discret, nom de travail « Monde des possibles ».

## 1. Intention

1. **Mesurer l'étendue de son ignorance et stimuler la curiosité.** On ne sait pas ce qu'on ignore. Le jeu rend visible la taille de ce qu'on ne connaît pas encore, sans en dévoiler le contenu, et donne envie d'y aller.
2. **Vivre fait grandir trois choses** : le personnage (avatar et objet signature), son village (son île), et la carte de l'univers (les territoires débloqués).
3. **Les niveaux se méritent avec des preuves contrôlables.** Une expérience réelle déclarée compte, mais seule elle ne suffit jamais à dépasser le niveau 2.

## 2. Trois zones de connaissance (le cœur de la mesure de l'ignorance)

Chaque nœud d'un domaine est, pour une personne, dans l'une de ces zones :

| Zone | Rendu | Ce que la personne voit |
|---|---|---|
| **Connu** | clair, en couleur | nom, contenu, ses clés obtenues |
| **Inconnu conscient** | brume, silhouette nommée « ? » ou nom flou | qu'il existe, sa forme, sa taille (nombre de sous-territoires), un indice d'une ligne |
| **Inconnu inconscient** | brouillard opaque | rien d'autre que la **taille** de la masse inexplorée (contour de l'île, relief sous la brume, compteur) |

Règles de passage :
- Obtenir au moins une clé sur un nœud le rend **connu** ; ses enfants passent **inconnus conscients** ; ses petits-enfants restent opaques mais leur **nombre** s'affiche.
- Les « lueurs » : 1 à 2 nœuds opaques par domaine, choisis par le moteur, deviennent inconnus conscients sans prérequis (curiosité).
- **Jauges d'ignorance** par domaine et globale : `connu / (connu + conscient + inconscient)` en nombre de nœuds et pondéré par `size` ; phrases générées du type « Tu connais 12 territoires sur environ 180 de la musique électronique. 31 se devinent dans la brume. »
- Chaque nœud porte `size` (estimation du nombre de sous-niches réelles au-delà de l'arbre du proto) pour que la masse opaque reflète la vraie profondeur du domaine, pas seulement les nœuds modélisés.
- La jauge doit **grandir aussi quand on apprend** : découvrir un nœud peut révéler une masse inconnue plus grande qu'on ne pensait (effet « plus j'en sais, plus je mesure ce que j'ignore »). Afficher l'évolution des deux nombres.

## 3. Les quatre clés (comment on gagne des niveaux)

Chaque nœud propose une ou plusieurs clés. Une clé obtenue sur un nœud fait progresser le domaine.

| Clé | Couleur DA | Comment on l'obtient | Vérification |
|---|---|---|---|
| **Savoir** | bleu | défi dans l'app : quiz (≥ 75 %, soit 3 sur 4) ou mini-jeu (tempo, forme d'onde, filtre, estimation de temps de course, sac à préparer, plan nutrition, lecture de courbes de niveau…) après la ressource « approfondir » | vérifiée par l'app |
| **Faire** | vert | produire un artefact analysé côté navigateur : trace GPX (distance, dénivelé, date < 12 mois), fichier audio produit (durée, tempo estimé), motif dans le mini-séquenceur intégré, mix enregistré (durée), plan d'entraînement rempli | étayée automatiquement (contrôle de cohérence) |
| **Vivre** | jaune | une expérience réelle (quête) : atelier, cours, sortie, course, soirée, club | déclarée · étayée (photo, billet, numéro de dossard, lien de résultats) · certifiée (QR code de l'hôte, de l'organisateur ou du lieu partenaire, ou attestation d'un joueur de niveau supérieur dans le domaine) |
| **Transmettre** | rose | aider quelqu'un du niveau juste en dessous (règle n → n-1) : attester une expérience, animer, rédiger une fiche | certifiée par la personne aidée |

Seuils pour atteindre le niveau k d'un domaine (clés comptées sur des nœuds de palier ≥ k-1) :

| Niveau | Savoir | Faire | Vivre | Transmettre | Contrainte de confiance |
|---|---|---|---|---|---|
| 1 Je découvre | 1 | 0 | 0 | 0 | 3 nœuds connus |
| 2 Bases acquises | 2 | 1 | 1 | 0 | déclaratif accepté |
| 3 Je consolide | 3 | 2 | 2 | 0 | au moins 1 Vivre étayé |
| 4 Je maîtrise | 4 | 3 | 3 | 0 | au moins 1 Vivre certifié |
| 5 Référent | 5 | 4 | 4 | 1 | au moins 2 Vivre certifiés |

- Plafond : sans preuve, on ne dépasse pas le niveau 2, quel que soit le nombre de déclarations.
- Les expériences passées déclarées à l'arrivée (onboarding) donnent des clés Vivre « déclarées » ; une expérience longue (≥ 1 mois) compte double si la restitution en trois questions est remplie.
- Les états de confiance sont visibles sur le profil des autres (pastilles).
- Les valeurs du tableau sont des constantes du moteur, faciles à ajuster.

## 4. Ce que débloque chaque clé (trois sorties)

1. **Personnage** : l'objet signature du domaine suit le niveau (5 stades) ; chaque clé Vivre ou Faire peut ajouter un accessoire lié au nœud (ex. frontale après « course de nuit »).
2. **Village (île natale)** : chaque nœud connu par une clé Vivre ou Faire pose un élément dans le quartier du domaine ; la note de plaisir colore et fait pousser, la note d'utilité construit ; une expérience longue érige un monument ; les éléments s'améliorent avec le niveau.
3. **Carte de l'univers** : passage des zones (opaque → brume → clair), et à chaque niveau une **salle** s'ouvre sur l'île du domaine, peuplée d'habitants de ce palier.

## 5. Recommandations (quêtes et nœuds proposés)

- Mélange **55 % cohérent** (profil, niveau, envies, contraintes : lieu, budget, seul ou à plusieurs), **35 % branches voisines**, **10 % surprise** (ponts entre domaines, lueurs).
- Filtre dur : jamais de nœud dont le palier dépasse le niveau + 2.

## 6. Données (étape 2)

Dossier `monde/data/`, un fichier par domaine : `musique.json`, `trail.json`, plus `residents.json` et `bridges.json`. JSON strict UTF-8.

```json
{
  "domain": { "id": "musique", "name": "Musique électronique", "island": "L'île des fréquences",
    "signature": [ { "stage": 1, "name": "Écouteurs filaires", "desc": "…" } ],
    "rooms": [ { "tier": 1, "name": "Le bar d'écoute", "desc": "…", "props": ["platine vinyle", "…"] } ] },
  "nodes": [ {
    "id": "musique-ambient",
    "name": "Ambient",
    "parent": "musique-ecouter-genres",
    "depth": 3,
    "tier": 2,
    "branch": "ecouter",
    "desc": "Une phrase factuelle.",
    "hint": "Indice d'une ligne affiché dans la brume, qui intrigue sans dévoiler.",
    "size": 14,
    "skills": ["Reconnaître une nappe", "…"],
    "tags": ["ecoute", "calme"],
    "discover": { "type": "video", "title": "…", "url": "https://…", "source": "YouTube · chaîne X", "minutes": 4, "lang": "fr", "verified": true },
    "deepen": { "resources": [ { "type": "article", "title": "…", "url": "https://…", "source": "…", "minutes": 15, "lang": "fr", "verified": true } ],
                "challenge": { "type": "quiz", "questions": [ { "q": "…", "choices": ["…","…","…","…"], "answer": 1, "explain": "…" } ] } },
    "make": { "type": "audio", "label": "Produire une nappe d'une minute", "criteria": { "minSeconds": 60 } },
    "live": { "quests": [ { "id": "q-…", "title": "…", "kind": "atelier", "where": "Paris 11e", "org": "Nom réel", "url": "https://…", "price": "25 €", "mode": "groupe", "minLevel": 1, "verified": true, "note": "…" } ] },
    "item": { "slot": "mains", "name": "…", "desc": "accessoire d'avatar débloqué par une clé Vivre ou Faire sur ce nœud" },
    "building": { "name": "…", "desc": "élément de village posé par ce nœud" },
    "bridges": ["trail-playlist-bpm"]
  } ]
}
```

Règles de contenu :
- ≈ 45 nœuds par domaine, profondeur 1 à 5, `tier` de 1 à 5 (palier à partir duquel le nœud est normalement visible), branches équilibrées.
- `challenge.type` ∈ `quiz` (4 à 6 questions) ou `minigame` avec `game` ∈ `tap-tempo`, `waveform`, `filter-sweep`, `genre-match`, `step-sequencer`, `pace-estimate`, `pack-bag`, `fuel-plan`, `contour-read`, `plan-builder` et des `params` (voir moteur).
- `make.type` ∈ `gpx`, `audio`, `sequencer`, `mix`, `plan`, `photo` (photo = étayé faible), avec `criteria`.
- Chaque nœud a au moins une clé Savoir (challenge) ; au moins 60 % des nœuds ont une clé Faire ; tous ont `live.quests` (1 à 3) sauf nœuds purement théoriques (≤ 15 %).
- **Ressources et quêtes réelles** : chaque URL est vérifiée (la page existe, le contenu correspond, de préférence en français, sinon en anglais). `verified: true` seulement si vérifiée. Quêtes : vrais run clubs, vraies courses (Île-de-France et au-delà pour les paliers montagne), vrais ateliers, écoles, collectifs, lieux parisiens. Pas d'invention : si rien de réel, `verified: false` et `note` explique.
- Trail : sport réglementé (Code du sport L212-1) : quêtes via clubs, courses officielles, coachs diplômés, sorties entre pairs.
- `residents.json` : 30 habitants fictifs **signalés** (`fictional: true`), animal, prénom, quartier de Paris, niveaux par domaine, clés et états de confiance, envies du moment, 2 à 6 expériences, une phrase d'humeur.
- `bridges.json` : 6 à 10 ponts entre les deux domaines (paires de nœuds + phrase).
- Textes en français sobre, pas d'emoji, pas de tirets d'incise.

## 7. Moteur (étape 3)

Dossier `monde/engine/`, scripts classiques (pas de modules ES), namespace `window.Monde`, purs et testables sous Node (`monde/engine/test.js`).
Fonctions attendues : chargement et indexation des domaines ; zones de connaissance et jauges d'ignorance (§ 2) ; attribution des clés et vérifications (quiz, mini-jeux, analyse GPX, analyse audio basique avec Web Audio dans le navigateur et repli testable sous Node, séquenceur, QR de certification simulé, attestation) ; calcul des niveaux (§ 3) ; sorties monde, village, avatar (§ 4) ; recommandations 55/35/10 (§ 5) ; habitants et salles ; persistance (localStorage, et `db` claude.ai si disponible) ; journal d'événements pour les animations du rendu.

## 8. DA (étape 1)

Dossier `monde/da/`. Archipel : île natale avec village, une île par domaine émergeant du brouillard, montée vers les sommets = profondeur, salles = bâtiments. Les trois zones de connaissance doivent se lire au premier coup d'œil, et la masse opaque doit **donner une sensation d'étendue**. Avatars animaux modulaires (6 emplacements : tête, mains, dos, pieds, compagnon, aura), objets signatures en 5 stades pour les deux domaines. Couleurs des clés : bleu Savoir, vert Faire, jaune Vivre, rose Transmettre. Mobile d'abord.

## 9. Ajouts du 8 déc. 2026 (étape 4)

- **Troisième domaine : plantes d'intérieur, au sens large** (id `plantes`, fichier `monde/data/plantes.json`, île « L'île des feuillages ») : entretien, lumière et arrosage, substrats et rempotage, boutures et multiplication, diagnostic et soins, terrariums et kokedama, bonsaï d'intérieur, plantes rares et collection, hydroponie et culture sous lampe, design végétal, botanique et identification, communautés et bourses aux plantes.
- Nouveaux mini-jeux Savoir : `light-match` (associer plantes et expositions : `params.pairs` `[{plant, exposure}]`, `params.exposures`, réussite 75 %) et `plant-diagnose` (symptômes vers cause : `params.cases` `[{symptoms, choices, answer, explain}]`, réussite 75 %).
- Nouvelle clé Faire `photo-series` : série de photos datées d'une même plante ou bouture sur une durée minimale (`criteria` : `{ minPhotos, minDays }`), vérifiée par les dates des fichiers (EXIF si présent, sinon date de modification), étayée.
- Les ponts (`bridges.json`) relient deux nœuds de domaines différents quelconques (`a` et `b`), plus seulement musique et trail.
- Le jeu doit gérer N domaines de façon générique (îles disposées autour de l'île natale).

## 10. Proto v2 (12 déc. 2026) : progressivité et guides

Consignes d'Antoine : ne jamais noyer l'utilisateur (fonctions qui arrivent une à une, interface rangée, mobile d'abord), étendre les mondes (salles, village, îles, habitants), guides intégrés du premier écran aux usages avancés. Plan : `monde/PLAN-V2.md`.

**Progression dérivée de l'état** (`engine/progress.js`, `Monde.progress.compute(world, state)`), pure et testée :

| Fonction | S'ouvre quand |
|---|---|
| carte, jauge en une phrase | toujours |
| loupe, détail de la jauge | 1re clé Savoir |
| onglet Village | 1re clé Vivre ou Faire (y compris à l'arrivée) |
| clé Faire | niveau 1 dans un domaine (ou une clé Faire) |
| onglet Salles | niveau 1 |
| onglet Pour toi | 3 territoires connus et 1 Savoir |
| lueurs | 2 territoires connus |
| ponts | 4 territoires connus |
| preuves (étayer, certifier) | niveau 2 (ou une Vivre déjà étayée) |
| Transmettre | niveau 2 (ou une Transmettre) |
| journal | 2 Vivre, ou 1 Vivre et 1 Savoir |

- Seul ce qui a été présenté est stocké : `state.profile.guide = { seen: { 'f:village': ts, 'tip:brume': ts, 'act:sheet': ts, 'tab:rooms': ts, all: ts }, tutorial: 'done' | 'skipped' | null }`. `seen.all` (profil de démonstration) ouvre tout sans présentation.
- **Îles abordées** : `profile.islands` ∪ `profile.domains` ∪ domaines avec une clé ou une marche. Les autres îles restent « sans nom » sur la carte (relief gris, aucune silhouette, seulement leur masse) ; les toucher propose de les aborder. Les jauges comptent toujours tout le monde.
- **Jalons** (`milestones`) : arriver, aborder une île, premier défi, première expérience, niveau 1, produire, niveau 2, preuve, niveau 3, transmettre. Ils dessinent « Ton chemin » dans Moi.
- **Compagnon** (`next`) : une seule suggestion à la fois, en une phrase, vers un geste possible (jamais un territoire sous le brouillard). Les quatre premières forment les « premiers pas » (tutoriel jouable, repère sur la carte, sautable). La visite guidée se rejoue depuis le guide.
- **Micro-présentations** : une fonction fraîchement ouverte est présentée par une carte d'une phrase (Voir, Plus tard), au plus une toutes les 15 secondes, jamais pendant une animation, une fiche ou une autre notification.
- **Notifications** : un seul emplacement, une seule carte ; la suivante remplace la précédente.
- **Fiche** : une prochaine marche (Savoir, Vivre, preuve, Faire) avec une action principale ; le reste replié (trois marches, clés, déblocages, ponts). Les clés et actions non ouvertes n'apparaissent pas.
- **Salles v2** (`data/rooms.json`, fusionné dans `domain.rooms` par `Monde.load`) : `ambiance`, `teaser` (aperçu depuis la brume), `unlocks`, `objects` (3 à 5 objets à toucher, `x`, `y` dans la toile 400 × 260, vers un nœud, une ressource ou une quête réelle).
- **Habitants** : `lines`, 4 répliques (envie, transmission, humeur, conseil), affichées dans les salles.

## 11. Carte jouable (12 déc. 2026)

Consignes d'Antoine : plus d'île où tout s'affiche d'un coup ; un personnage qui se balade sur des sentiers, s'arrête dans des lieux rangés par genre, sous-genre et niveau, reconnaissables d'un coup d'œil. Conception et résultats : `monde/CARTE-JOUABLE.md`.

- **Deux niveaux** : l'archipel (village de départ, pontons vers les îles) et la vue d'île, où l'on entre en accostant.
- **Île** : un quartier par branche (couleur, pictogramme, type de bâtiment, panneau à l'entrée), un lieu par nœud, palier = altitude (rivage au palier 1, sommet au palier 5) ; le grand escalier porte les salles P1 à P5.
- **Déplacement** : toucher un lieu ou un sentier (plus court chemin), joystick au doigt, flèches ou ZQSD ; aux carrefours, la branche la plus proche de la direction.
- **Brume levée en marchant** : mémorisée dans `state.profile.walk = { at: { lv, d, v }, seen: { domaine: 'i.j,…' } }` (cases de 90 unités), écrite par `A.commit({ type: 'profile', patch: { walk } }, { silent: true, quiet: true })`. Elle cache le terrain, jamais le savoir : un lieu révélé s'affiche selon sa zone du moteur (§ 2) ; un lieu connu s'éclaircit de lui-même ; la jauge d'ignorance ne change pas. Mode admin : pas de brume de marche.
- Aucune règle du moteur ne change ; `engine/*` n'est pas modifié.
