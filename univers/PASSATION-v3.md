# Passation · Univers des possibles v3

Retours d'Antoine sur la v2 publiée (https://claude.ai/artifact/8oHPJCqtW7ur9QqREo75Aa, slug `3f264803-4c05-4b5a-bf8c-edc5e6d27eab`, branche `claude/eloquent-shannon-vi3khf`, dossier `univers/`).
Verdict : rendu graphique et gameplay jugés bons. Ce qui suit est à implémenter.

À lire d'abord : `univers/README.md` (architecture, commandes), `univers/KIT.md` (écrire une région), puis ce fichier.
Antoine a mentionné des captures d'écran (bandeaux qui se chevauchent, notifications « Découverte » empilées) : elles n'ont pas été transmises à la session précédente, les lui redemander si besoin.

## Préférences d'Antoine (rappel)

- Poser des questions (GRILL ME) avant une requête complexe : voir « Questions à poser » en fin de fichier.
- Chat minimal ; le détail va dans des fichiers. Livrables visuels, peu de texte.
- Tâches mécaniques déléguées à des sous-agents (Sonnet ou Opus selon la complexité) ; orchestration, création et validation au modèle le plus haut.
- Rendu visé : Eastward (vue 3/4, palette chaude désaturée, ombres indigo).

## Lots, par priorité

### P0 · Lisibilité et chevauchements (petit, à faire en premier)

| Problème | Où | Attendu |
|---|---|---|
| La bannière de quartier masque les boutons Carte et Carnet et ne se retire parfois jamais | `js/ui/ui.js` (`UI.zone`, `#banner`), `css/ui.css` | Bannière sous la plaque du HUD, jamais sur les boutons ; retrait garanti (un seul minuteur, annulé proprement, aussi quand on change de région) ; pas d'affichage si la zone change plusieurs fois en moins de 2 s |
| Les notifications « Découverte … » s'empilent et se chevauchent | `UI.toast`, `#toasts` | File d'attente : 2 visibles au plus, regroupement (« 3 découvertes ») si rafale, aucune superposition |
| Le carton d'arrivée de région chevauche la bannière | `UI.title`, `UI.zone` | Un seul message à la fois, séquencés |
| Police pixel peu lisible | `css/ui.css` (`--f-px` = Pixelify Sans), étiquettes en jeu `PX.text` (police 5×7) | Pixel seulement pour les grands titres (≥ 20 px) ; corps, badges, puces et boutons en Inter ; étiquettes au-dessus des objets dans le monde plus grandes (police bitmap 7×9 ou étiquette HTML positionnée) |
| Pas trop forts et répétitifs | `js/game/audio.js` (`A.step`) | Volume divisé par 3 environ, hauteur et timbre variés, un pas sur deux ; réglage « bruits de pas » dans Réglages |

Critère : capture téléphone 390 px de chaque écran sans aucun recouvrement d'éléments d'interface, contrôlée par un test qui compare les rectangles de `#plate`, `#btns`, `#banner`, `#toasts`, cartons.

### P1 · Vues Univers et Planète, cinématique de voyage

- **Vue Univers** (cadrage, section « 3 vues, un seul geste ») : scène spatiale avec les deux planètes en orbite, le village (petite planète ou île), le vaisseau ; brume sur ce qui reste inconnu ; progression lisible sur chaque planète. Zoom continu Univers → Planète → Région (pincer, molette).
- **Vue Planète** : aujourd'hui `MAP.open` dans `js/ui/screens.js` fait tourner un globe et téléporte au premier toucher, sans dire où l'on va. À remplacer par une vue simple et illustrée : planète posée (ou carte à plat), régions nommées avec icône et progression (vus, compris, vécus), état ouvert ou en brume. Toucher une région ouvre une fiche (nom, accroche, quartiers, progression, « Y aller ») ; on ne part qu'en appuyant sur « Y aller ».
- **Cinématique de transition** : dans `MAP.travel` (voile « En route… » actuel). Courte séquence en code (2 à 4 s) : décollage du vaisseau, champ d'étoiles, approche de la planète, plongée vers la région, nom de la région. Passable d'un toucher. Une variante plus courte entre deux régions d'une même planète (train, navette).

### P1 · Fiches : plus de visuels et « J'en veux plus ! »

- Nouveaux types de visuels dans `UI.visual` (`js/ui/ui.js`) : animations (forme d'onde qui bouge, métronome, courbe d'énergie qui se dessine), schémas de flux, jauges, avant/après, tableaux comparatifs, petites illustrations pixel. Chaque concept rédigé (`content/*.js`, champ `visual`) doit en avoir un ; enrichir ceux qui sont `none` ou pauvres.
- Bouton « J'en veux plus ! » sur chaque fiche concept, secret ou équivalent : ouvre un article de 200 à 500 mots rédigé dans l'app, au même format très visuel (sections courtes, un visuel par section). Schéma proposé : `article: { sections: [{ h, text (≤ 80 mots), visual }] }`, dans des fichiers par région chargés à la demande (`content/articles/<planète>-<branche>.js`).
- Volume : environ 316 concepts Musique et 310 Trail. Rédaction à déléguer par région à des sous-agents, avec exactitude factuelle (voir `FAITS-A-VERIFIER.md`) et validateur de longueurs.

### P1 · Expériences réelles : trois façons de les valider

Fiche `experience` (`RENDER.experience` dans `js/ui/ui.js`) :
1. « Je l'ai vécu » (déjà là) ;
2. « J'ai vécu une expérience similaire » + une phrase pour dire quoi ;
3. « J'ajoute une preuve », optionnelle : photo ou scan (billet, dossard), numéro de dossard, lien. Les entrées de fichier marchent dans la page publiée ; stocker une vignette réduite (IndexedDB de préférence, repli localStorage), jamais l'original.
Ces validations alimentent l'état Vécu, le coffre et le village (lots P2).

### P2 · Musique contextuelle

`js/game/audio.js` n'a qu'une source par région (`R.music`, boucle house).
- Plusieurs sources positionnées par région (`R.sounds = [{ x, y, r, style }]`), mixées selon la distance, étouffées par un filtre quand on s'éloigne.
- Bibliothèque de styles procéduraux : house, acid (303 qui « couine »), techno, dub techno, drum and bass, ambient, disco, trance, live au synthé modulaire…
- Déclenchement : s'approcher d'un DJ, d'une enceinte, d'un juke-box lance son style ; ouvrir une fiche (ex. panneau Acid) lance un extrait du genre pendant la lecture.
- Planète Trail : nappes d'ambiance (vent, oiseaux, ruisseau, cloches de vaches, foule et sono aux arches de départ, guitare au feu de camp) et un peu de musique dans les villages et sur les courses.

### P2 · Personnages plus beaux, plus de résolution

`js/art/chars.js` dessine des personnages 28×48 entièrement procéduraux : jugés laids.
- Monter la résolution (ordre de grandeur 36×60 ou 40×64, à valider en planche avant d'intégrer), vrais visages (yeux, sourcils, bouche expressifs), mains, plis des vêtements, coiffures dessinées comme des formes et non des ellipses.
- Recommandation : gabarits dessinés à la main en tableaux de pixels (têtes, coiffures, corps par direction et par image d'animation), recolorés par palette, plutôt que des formes calculées.
- Garder l'API `ART.character(look)` ; ajuster les décalages de dessin (`js/game/npc.js`), les bulles, la taille des portes si besoin.
- Outil de contrôle : `tools/chars.html`, `tools/sheet.html`.

### P2 · Personnage, village, carnet, coffre : la progression visible

- **Personnage** : accessoires gagnés par paliers (objets signature en 5 stades par domaine, déjà décrits dans `monde/data/*.json` › `domain.signature`), tenues par planète, titres, badges.
- **Village** (`VILLAGE` dans `js/ui/screens.js`, carte `VILLAGE.build`) : il grandit avec la progression (bâtiments débloqués par région maîtrisée, décorations, totems déjà en place), reflète la personnalité (choix de style, couleurs, ordre).
- **Coffre-fort** : collection façon Pokédex des objets débloqués, des concepts acquis (cartes) et des expériences vécues (avec preuves), raretés, taux de complétion par région et par planète.
- **Carnet** (`CARNET`) : garder l'arbre (apprécié) et en faire un vrai recueil de progression : journal daté des découvertes, statistiques, badges, « ce qu'il te manque » pour le palier suivant.
- **Espace recommandations dans le village** (office du tourisme, panneau des envies) : top des lieux réels et expériences à vivre selon les préférences du jour (sport ou musique, seul ou en groupe, gratuit ou payant, budget). Source : les quêtes réelles de `js/data.js` (`live.quests` : kind, where, price, mode). La géolocalisation est refusée dans la page publiée : demander la ville ou le quartier.

### P2 · Intérieurs

Pouvoir entrer dans quelques petites maisons : studio, disquaire, refuge, café… Une porte touchée ouvre une petite carte intérieure (murs de face, sol, meubles, habitants, éléments à découvrir), la sortie ramène devant la porte. Le moteur gère déjà plusieurs cartes (`MAP.travel`, `REGIONS`) : ajouter un type « intérieur » et des peintres de murs et de sols.

### P2 · Mini-jeux plus « run » et orientés action

`js/ui/games.js`, `js/ui/games-data.js` : aujourd'hui surtout des choix et des curseurs. Les rendre plus nerveux : temps réel, réflexes, score et combo. Pistes :
- caler les beats en jeu de rythme ;
- bourse aux disques où les pochettes défilent ;
- sac à préparer où les objets tombent ;
- estimer son allure en course de côté où l'on gère l'effort ;
- crossfader en timing sur la phrase avec un score de précision.
Garder la règle : réussir passe le sujet « Compris ».

### P3 · Vallée des Échos approfondie

Région `musique-ecouter` (`js/regions/musique-ecouter.js`). Les données n'ont que house, techno, ambient, jungle et drum and bass, sous-mondes de la techno (`monde/data/musique.json`).
- Ajouter des sous-genres en nœuds de l'arbre, par exemple deep house, acid house, minimal, trance, dub techno, breakbeat, UK garage, dubstep, electro, IDM, hardcore, disco et nu-disco, synthwave, footwork, afro house, amapiano ; chacun avec quartier, concepts, habitants, extrait sonore (lot musique contextuelle).
- Les ressources et quêtes réelles ajoutées doivent être vérifiées ; sans accès réseau suffisant, les marquer à vérifier.
- Régénérer `js/data.js` avec `node univers/tools/build-data.js` et le contenu avec ses validateurs.

## Outils déjà en place

- `node univers/tools/e2e.js` : les 15 régions et le village se construisent, chaque type d'élément s'ouvre, un défi se lance.
- `node univers/tools/overview.js <png> <région>` : carte entière et statistiques, dont les éléments en repli.
- `node univers/tools/play.js <png> "<paramètres>" phone|desktop "<js>"` : capture en jeu.
- Paramètres d'adresse : `admin=1`, `region=`, `hour=`, `at=x,y`, `fresh=1`.
- Publication : `publish_files` sur le slug ci-dessus, en mode patch avec les fichiers changés (`base_version` à relire avec `get_artifact`).

## Questions à poser à Antoine au démarrage

1. Ordre des lots : P0 puis P1 comme proposé, ou un autre ordre ?
2. Recommandations : quelle ville ou quel quartier par défaut ? Quels critères en plus (distance, date, niveau) ?
3. Preuves d'expérience : stockage sur l'appareil seulement, ou sauvegarde sur le compte (capacité de la page publiée) ?
4. Articles « J'en veux plus ! » : tous les concepts d'un coup, ou d'abord les régions les plus visitées ?
5. Personnages : valider la résolution cible et le style sur une planche avant de tout redessiner ?
6. Intérieurs : quelles maisons en priorité (studio, disquaire, refuge, café, chez soi) ?
7. Vallée des Échos : liste de sous-genres ci-dessus à garder, réduire ou compléter ?
