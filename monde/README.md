# Monde des possibles · prototype jouable (étape 4)

Un jeu web où son monde grandit avec ce que l'on vit pour de vrai, et qui montre l'étendue de ce que l'on ne connaît pas encore. Trois domaines : musique électronique, trail, plantes d'intérieur. Direction artistique A · Diorama.

## Lancer

- **En local** : ouvrir `monde/index.html` dans un navigateur (double-clic, `file://` suffit). Aucune installation, aucune dépendance hors Google Fonts.
- **Sur un serveur** : servir le dossier `monde/` tel quel (`python3 -m http.server` depuis `monde/`).
- **Comme page claude.ai** : publier `monde/` depuis ses fichiers (le point d'entrée est `index.html`). Déclarer les capacités `db`, `user` et `downloads` : la sauvegarde passe alors sur le compte de la personne (repli local sinon) et l'export de la sauvegarde par la capacité de téléchargement.
- `?fast=1` dans l'adresse accélère les animations (tests, démonstrations rapides) ; les réglages proposent aussi « Réduire les animations », et `prefers-reduced-motion` est respecté.

Tests :

```
node monde/engine/test.js          # moteur : 85 tests (fixtures puis données réelles)
node monde/data/check.js           # validateur des données (3 domaines)
node monde/app/e2e.js              # bout en bout Playwright : 34 étapes (dont chiffres cohérents et étiquettes sans recouvrement), 375 et 1440 px, page publiée simulée, mesure de fluidité
node monde/app/e2e.js --shots /chemin/captures [--hd]
node monde/engine/bundle.js        # régénère engine/data.bundle.js quand monde/data change
node monde/da/src/build.js         # régénère les maquettes de la DA après une retouche du kit ou du peintre A
```

## Parcours de démonstration conseillé (10 minutes)

1. **Arrivée (2 min)**. « Commencer », choisir un animal, déclarer trois à six expériences passées dans les domaines qui parlent à la personne, dont une longue (un mois ou plus) racontée en trois réponses courtes. Regarder le monde apparaître : l'île natale et son village, puis les trois îles qui émergent de la mer de nuages, la jauge et sa phrase.
2. **La brume (2 min)**. Toucher un « ? » sur le rivage : indice, taille, ressources réelles. Toucher le brouillard ou le grand chiffre « ≈ … niches dans le brouillard ». Chercher « bouture », « synthé » ou « alimentation » avec la loupe : un territoire éclairé, une silhouette, ou « des territoires répondent sous le brouillard ».
3. **Un défi (2 min)**. Dans une fiche, « Relever le défi » : quiz avec explication à chaque réponse, ou un mini-jeu (taper le tempo, préparer son sac, associer plantes et lumière). Réussir, puis « Voir mon monde grandir » : le territoire s'éclaire, des silhouettes sortent de la brume, la jauge dit ce qui a changé.
4. **Vivre (2 min)**. Sur une quête réelle, « Je l'ai vécu » : plaisir, utilité, une preuve (dossard ou lien). Puis « Simuler un QR d'hôte » ou « Demander » une attestation à un habitant fictif de niveau supérieur. Le village pousse un élément, l'objet signature change de stade au passage de niveau, une salle s'ouvre.
5. **Les autres (2 min)**. Onglet Salles : entrer dans la salle ouverte, toucher un habitant (fictif, signalé), « Visiter son monde ». Onglet Pour toi : les propositions 55 / 35 / 10 et leurs filtres. Onglet Moi : « Ce qu'il te manque » pour le niveau suivant.

Pour montrer un monde déjà habité sans passer par l'arrivée : « Voir un profil de démonstration » (Alex, une loutre du 11e). Pour recommencer : Réglages, « Réinitialiser mon monde » ou « Rejouer l'arrivée ».

## Ce que le proto contient

| Écran | Contenu |
|---|---|
| Arrivée | promesse, choix de l'animal, 3 à 6 expériences passées (plaisir, utilité, longue avec restitution), révélation animée ; modes vierge et démonstration |
| Carte | île natale au centre, une île par domaine disposée autour (N domaines), îles sans nom sous la mer de nuages ; zones connu, brume (« ? », taille, indice), brouillard (masse et compteur) ; lueurs ; ponts entre îles ; salles ouvertes ; village et avatar ; zoom et déplacement au doigt, à la molette, au clavier (flèches, + et -, 0, Tab, Entrée) ; recherche ; jauges globales et par domaine, phrase et évolution |
| Fiche de territoire | description, trois marches (Découvrir, Approfondir avec ressources et défi, Vivre avec les quêtes réelles filtrées par niveau, budget, lieu, seul ou à plusieurs), quatre clés et leur confiance, ce que la clé débloquera, ponts |
| Défis Savoir | quiz et 12 mini-jeux : tap-tempo, waveform, filter-sweep, genre-match, step-sequencer, pace-estimate, pack-bag, fuel-plan, contour-read, plan-builder, light-match, plant-diagnose ; retour immédiat, explications, nouvel essai |
| Clé Faire | GPX (distance, dénivelé, durée, date), audio et mix (durée, tempo estimé), séquenceur, plan rempli, photo, série de photos datées (EXIF ou date du fichier) ; trace d'exemple marquée démonstration |
| Clé Vivre | déclarer, étayer (photo, billet, dossard, lien), QR d'hôte simulé et vérifié hors ligne, attestation par un habitant fictif de niveau supérieur |
| Clé Transmettre | aider un habitant du niveau juste en dessous, confirmation simulée |
| Déblocages | chorégraphie tirée du journal d'événements du moteur : clés, territoire éclairé, silhouettes, jauge, village, accessoire, niveau, objet signature avant et après, salle |
| Pour toi | 10 propositions (nœuds et quêtes) cohérentes, voisines ou surprises, avec leur raison ; filtres budget, mode, lieu |
| Village | vue rapprochée, éléments par domaine, ce que chaque élément raconte |
| Moi | animal, six emplacements, objets signatures en 5 stades pour les 3 domaines, niveaux et « ce qu'il te manque », accessoires |
| Salles | 5 paliers par domaine (15 scènes), habitants fictifs du palier, profil, visite de leur monde en lecture seule |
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
    screens.js        Pour toi, Village, Moi, Salles, habitant, visite, réglages
    onboard.js        arrivée, révélation, profil de démonstration
    boot.js           chargement, sauvegarde, démarrage
    app.css           styles (jetons du peintre A)
    e2e.js            test de bout en bout Playwright
  engine/             moteur de règles pur (voir engine/README.md) et data.bundle.js
  da/                 kit SVG, peintre A (src/da-a.js), salles supplémentaires (rooms.js), maquettes
  data/               domaines, ponts, habitants, validateur
```

Le rendu ne calcule aucune règle : il lit `Monde.view(world, state)`, envoie chaque geste à `Monde.act` et joue `result.events`. Les scènes de carte, de village et de salles sont des chaînes SVG du kit, peintes par le peintre A.

Performance : la carte compte environ 3 900 éléments SVG ; elle est dessinée une fois dans un calque composité que la caméra déplace (le déplacement ne redessine rien), redessiné net à la fin d'un zoom. La mer de nuages respire par paliers au lieu de dériver. Mesure du test : 30 à 50 images par seconde selon les passages pendant un déplacement, processeur mobile ralenti quatre fois (60 sans ralentissement).

## Limites et points à valider

- **Simulations** : le QR d'hôte (clé de démonstration dérivée publiquement), les attestations et les confirmations de Transmettre sont simulés avec des habitants fictifs. La « trace d'exemple » GPX est marquée démonstration.
- **Données** : les ressources et quêtes sont réelles et vérifiées à la date de l'étape 2 ; certaines quêtes 2026 sont passées, la fiche affiche leur note.
- **Son** : le son d'ambiance est coupé par défaut ; les mini-jeux sonores (tempo, forme d'onde, filtre, genres, séquenceur) jouent toujours, au premier geste.
- **Tempo audio** : fiable sur pulsation régulière ; un breakbeat peut être lu au tiers ou à l'octave.
- **Série de photos** : la date EXIF est lue sans fuseau ; sans EXIF, c'est la date de modification du fichier, facile à modifier.
- **Accessoires** : les objets signatures sont dessinés ; les accessoires propres aux territoires sont listés, et dessinés seulement quand ils correspondent à un objet du kit.
- **À valider par Antoine** : le cadrage initial sur téléphone (resserré sur l'île natale), la densité des « ? » visibles au départ, la place des ponts sur la carte, les seuils de niveaux après le test, le texte de la promesse.
