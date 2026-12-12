# Monde des possibles · prototype jouable v2

Un jeu web où son monde grandit avec ce que l'on vit pour de vrai, et qui montre l'étendue de ce que l'on ne connaît pas encore. Trois domaines : musique électronique, trail, plantes d'intérieur. Direction artistique A · Diorama.

**v2 (12 déc. 2026)** : les fonctions s'ouvrent une à une (`engine/progress.js`), un compagnon donne une seule petite chose à faire, guide du jeu consultable, salles vivantes, village raconté, Moi rangé. Plan : `PLAN-V2.md` · compte rendu : `COMPTE-RENDU-V2.md` · règles : `SPEC.md` § 10.

## Lancer

- **En local** : ouvrir `monde/index.html` dans un navigateur (double-clic, `file://` suffit). Aucune installation, aucune dépendance hors Google Fonts.
- **Sur un serveur** : servir le dossier `monde/` tel quel (`python3 -m http.server` depuis `monde/`).
- **Comme page claude.ai** : publier `monde/` depuis ses fichiers (le point d'entrée est `index.html`). Déclarer les capacités `db`, `user` et `downloads` : la sauvegarde passe alors sur le compte de la personne (repli local sinon) et l'export de la sauvegarde par la capacité de téléchargement.
- **Mode admin** : `?admin=1` dans l'adresse (ou Moi → Réglages → « Tout dévoiler ») dévoile toute la carte : toutes les îles, tous les territoires, toutes les salles et toutes les fonctions. Affichage seulement, la sauvegarde ne change pas ; une pastille « Admin · tout voir » dans l'en-tête le coupe (`?admin=0` aussi).
- `?fast=1` dans l'adresse accélère les animations (tests, démonstrations rapides) ; les réglages proposent aussi « Réduire les animations », et `prefers-reduced-motion` est respecté.

Tests :

```
node monde/engine/test.js          # moteur : 89 tests (fixtures, données réelles, progressivité)
node monde/data/check.js           # validateur : 3 domaines, 15 salles (73 objets), 35 habitants (140 répliques)
node monde/app/e2e.js              # bout en bout Playwright : 35 étapes (dont progressivité au premier écran, chiffres cohérents, étiquettes sans recouvrement), 375 et 1440 px, page publiée simulée, mesure de fluidité
node monde/app/e2e.js --shots /chemin/captures [--hd]
node monde/engine/bundle.js        # régénère engine/data.bundle.js quand monde/data change
node monde/da/src/build.js         # régénère les maquettes de la DA après une retouche du kit ou du peintre A
```

## Parcours de démonstration conseillé (10 minutes)

1. **Arrivée (1 min)**. « Commencer », un animal, une ou deux îles qui attirent, une expérience déjà vécue (facultatif, une longue se raconte en trois réponses). Le monde apparaît : l'île natale, les îles choisies ; les autres restent « sans nom » sous le brouillard. Une seule carte « Nouveau » présente le village.
2. **Premiers pas (3 min)**. Le compagnon (ton animal) souffle une seule chose : toucher le « ? » entouré, relever le défi, voir le territoire s'éclairer. La loupe et le détail de la jauge s'ouvrent, présentés l'un après l'autre. « Passer les premiers pas » est toujours possible.
3. **La brume (2 min)**. Toucher la phrase de la jauge (connu, brume, brouillard). Toucher une île sans nom et l'aborder. Chercher « bouture » ou « synthé » avec la loupe.
4. **Le guide (1 min)**. Bouton « ? » : huit chapitres visuels (zones, clés, niveaux, confiance, village, salles, règles, comment ça marche). « Rejouer le tutoriel » lance la visite guidée sur les vrais éléments.
5. **Un monde habité (3 min)**. Moi → Réglages → « Charger le profil de démonstration » (tout est ouvert). Salles : toucher les objets et les habitants, ouvrir le tableau des quêtes, regarder une salle fermée « depuis la brume ». Village : la chronique. Moi : ton chemin, le journal, l'image de ton monde à partager.

Pour recommencer : Moi → Réglages, « Réinitialiser mon monde » ou « Rejouer l'arrivée ».

## Ce que le proto contient

| Écran | Contenu |
|---|---|
| Coquille v2 | avatar en haut à gauche vers Moi ; onglets Village, Salles, Pour toi qui apparaissent un à un (pastille « nouveau ») ; loupe après le premier défi ; bouton « ? » du guide ; une seule notification à la fois |
| Guides v2 | compagnon (une suggestion d'une phrase, repliable), premiers pas jouables avec repère sur la carte, micro-présentations des fonctions qui s'ouvrent, aides au premier usage (fiche, défi, vécu, village, salle), guide du jeu en 8 chapitres interactifs, visite guidée rejouable |
| Arrivée | promesse, animal, îles qui attirent, 0 à 6 expériences passées (plaisir, utilité, longue avec restitution), révélation animée ; modes vierge et démonstration |
| Carte | jauge en une phrase (détail à la demande) ; îles non abordées « sans nom » ; au zoom large seuls les « ? » de la lisière ; île natale au centre, une île par domaine disposée autour (N domaines), îles sans nom sous la mer de nuages ; zones connu, brume (« ? », taille, indice), brouillard (masse et compteur) ; lueurs ; ponts entre îles ; salles ouvertes ; village et avatar ; zoom et déplacement au doigt, à la molette, au clavier (flèches, + et -, 0, Tab, Entrée) ; recherche ; jauges globales et par domaine, phrase et évolution |
| Fiche de territoire | une prochaine marche et une action principale, le reste replié ; description, trois marches (Découvrir, Approfondir avec ressources et défi, Vivre avec les quêtes réelles filtrées par niveau, budget, lieu, seul ou à plusieurs), quatre clés et leur confiance, ce que la clé débloquera, ponts |
| Défis Savoir | quiz et 12 mini-jeux : tap-tempo, waveform, filter-sweep, genre-match, step-sequencer, pace-estimate, pack-bag, fuel-plan, contour-read, plan-builder, light-match, plant-diagnose ; retour immédiat, explications, nouvel essai |
| Clé Faire | GPX (distance, dénivelé, durée, date), audio et mix (durée, tempo estimé), séquenceur, plan rempli, photo, série de photos datées (EXIF ou date du fichier) ; trace d'exemple marquée démonstration |
| Clé Vivre | déclarer, étayer (photo, billet, dossard, lien), QR d'hôte simulé et vérifié hors ligne, attestation par un habitant fictif de niveau supérieur |
| Clé Transmettre | aider un habitant du niveau juste en dessous, confirmation simulée |
| Déblocages | chorégraphie tirée du journal d'événements du moteur : clés, territoire éclairé, silhouettes, jauge, village, accessoire, niveau, objet signature avant et après, salle |
| Pour toi | 10 propositions (nœuds et quêtes) cohérentes, voisines ou surprises, avec leur raison ; filtres budget, mode, lieu |
| Village | scène de l'île avec quartiers nommés et stades, monuments, chronique de l'île (plaisir, utilité, restitution, confiance) |
| Moi | ton chemin (10 jalons) et le conseil du moment, niveaux et objets signatures des îles abordées, journal de bord (vécu, appris, envies), ce que tu pourras transmettre, image de ton monde à partager (SVG, PNG), animal et emplacements repliés, guide, réglages, son |
| Salles | 15 salles : frise des paliers, ambiance, 73 objets à toucher vers un territoire, une ressource ou une quête réelle, habitants fictifs qui parlent, tableau des quêtes du moment, salles fermées vues « depuis la brume », profil et visite |
| Réglages | prénom, quartier, son discret (coupé par défaut), animations, export et copie de la sauvegarde, réinitialisation |

## Architecture

```
monde/
  index.html          page unique, scripts classiques, ouvrable en file://
  app/                rendu jouable
    base.js           espace App, utilitaires, icônes, son, feuille, dialogue, écrans, A.commit (tout geste passe par Monde.act)
    map.js            disposition N îles, rendu SVG, caméra sur calque composité, gestes, recherche, jauges, village rapproché, monde d'un voisin
    sheets.js         fiches : territoire, brouillard, élément de village, pont, jauges, niveau
    games.js          quiz et 12 mini-jeux (le verdict vient toujours du moteur)
    flows.js          clés Faire, Vivre, Transmettre
    anim.js           chorégraphie des événements
    companion.js      compagnon, premiers pas, micro-présentations, visite guidée
    guide.js          guide du jeu (8 chapitres)
    screens.js        Pour toi, réglages, aides d'interface (A.ui)
    village.js        Village et chronique
    me.js             Moi : chemin, niveaux, journal, partage
    rooms.js          Salles, habitant, visite
    onboard.js        arrivée, révélation, profil de démonstration
    boot.js           chargement, sauvegarde, démarrage
    app.css           styles (jetons du peintre A)
    e2e.js            test de bout en bout Playwright
  engine/             moteur de règles pur (voir engine/README.md), progress.js (progression de l'interface) et data.bundle.js
  da/                 kit SVG, peintre A (src/da-a.js), salles supplémentaires (rooms.js), maquettes
  data/               domaines, ponts, habitants (avec répliques), salles (rooms.json), validateur
```

Le rendu ne calcule aucune règle : il lit `Monde.view(world, state)`, envoie chaque geste à `Monde.act` et joue `result.events`. Les scènes de carte, de village et de salles sont des chaînes SVG du kit, peintes par le peintre A.

Performance : la carte compte environ 3 900 éléments SVG ; elle est dessinée une fois dans un calque composité que la caméra déplace (le déplacement ne redessine rien), redessiné net à la fin d'un zoom. La mer de nuages respire par paliers au lieu de dériver. Mesure du test : environ 46 images par seconde pendant un déplacement, processeur mobile ralenti quatre fois (60 sans ralentissement).

## Limites et points à valider

- **Simulations** : le QR d'hôte (clé de démonstration dérivée publiquement), les attestations et les confirmations de Transmettre sont simulés avec des habitants fictifs. La « trace d'exemple » GPX est marquée démonstration.
- **Données** : les ressources et quêtes sont réelles et vérifiées à la date de l'étape 2 ; certaines quêtes 2026 sont passées, la fiche affiche leur note.
- **Son** : le son d'ambiance est coupé par défaut ; les mini-jeux sonores (tempo, forme d'onde, filtre, genres, séquenceur) jouent toujours, au premier geste.
- **Tempo audio** : fiable sur pulsation régulière ; un breakbeat peut être lu au tiers ou à l'octave.
- **Série de photos** : la date EXIF est lue sans fuseau ; sans EXIF, c'est la date de modification du fichier, facile à modifier.
- **Accessoires** : les objets signatures sont dessinés ; les accessoires propres aux territoires sont listés, et dessinés seulement quand ils correspondent à un objet du kit.
- **À valider par Antoine** : les seuils d'ouverture des fonctions (`engine/progress.js`), le mystère des îles « sans nom », le compagnon (l'animal du joueur), les seuils de niveaux après le test, le texte de la promesse.
