# Passation · « Monde des possibles » · réalisation de bout en bout du proto v2

Rédigé le 12 déc. 2026 pour la session qui reprend le projet. Commanditaire : Antoine (et son associé). Dépôt : `bonelliantoine-png/thomas_plateform`, partir de la branche `claude/skills-assessment-prototype-96qr13`.

## 1. La mission de cette session

Lancer et mener **la réalisation de bout en bout** du prototype jouable v2 du « Monde des possibles », à partir de la v1 qui existe et fonctionne (`monde/`).

Les consignes d'Antoine pour la v2, dans ses mots reformulés :

1. **Ne pas noyer l'utilisateur.** La v1 montre trop de fonctionnalités et d'éléments d'un coup. La v2 doit être **progressive** : on découvre les fonctions au fil du jeu, une à la fois, au bon moment. L'interface et l'expérience doivent être **rangées, épurées, hiérarchisées**.
2. **Travailler les mondes** et continuer à les étendre : les **salles** (chaque palier de chaque domaine), les **villages** (l'île natale et ce qu'elle raconte), les îles des domaines, et toutes les fonctionnalités autour.
3. **Guides utilisateurs** : un accompagnement intégré au jeu, du tout premier écran jusqu'aux usages avancés (tutoriel progressif, aides contextuelles, guide du jeu consultable).
4. **Garder la vision du projet en tête** à chaque décision (section 2).

Les décisions de cadrage sont prises (section 4) : ne repose de questions à Antoine que si un choix bloque réellement, sinon avance et consigne tes choix.

## 2. La vision (à ne jamais perdre)

- On explore **la profondeur des domaines de la vie** (musique électronique, trail, plantes d'intérieur dans le proto ; à terme les 1 034 niches de l'étude). On voit ce qu'on a vécu, ce qui existe plus loin, et comment le vivre près de chez soi.
- **Mesurer l'étendue de son ignorance et stimuler la curiosité.** On ne sait pas ce qu'on ignore. Trois zones : connu (clair), inconnu conscient (brume, silhouettes « ? » avec indice et taille), inconnu inconscient (brouillard opaque dont on ne voit que la masse). Apprendre révèle souvent que l'inconnu est plus vaste qu'on ne le pensait, et la jauge le montre.
- **Vivre fait grandir trois choses** : le personnage (animal, objet signature par domaine en 5 stades, accessoires), le village (île natale : un élément par expérience, coloré par le plaisir, construit par l'utilité, monuments pour les expériences longues), la carte de l'univers (zones débloquées, une salle par palier).
- **Les niveaux se méritent** avec des preuves contrôlables : quatre clés (Savoir : défi dans l'app ; Faire : production analysée par l'app ; Vivre : expérience réelle déclarée, étayée ou certifiée ; Transmettre : aider le niveau juste en dessous). Sans preuve, plafond au niveau 2.
- **Rien ne s'achète, rien ne se farme.** Pas de classement global. Le monde représente sa vision du monde et son champ des possibles, pas un score.
- **Le lien humain** : salles par palier où l'on croise les gens du même niveau (« les quinze passionnés de synthèse modulaire »), visite du monde des autres, et demain la transmission (règle « le niveau n anime le niveau n-1 »).
- **Le réel avant tout** : ressources, quêtes et lieux réels et vérifiés. Le jeu se termine toujours dans la vraie vie.
- Contexte plus large : c'est la nouvelle porte d'entrée d'une future plateforme d'apprentissage et d'échange de savoir-faire de loisirs (Paris d'abord). Études disponibles dans `docs/` (stratégie, niches v2, projets communautaires).

## 3. Ce qui existe (état au 12 déc. 2026)

| Élément | Où | État |
|---|---|---|
| Plan du proto, vision, règles, hypothèses de test | `docs/plan-proto-monde.html` (v0.2), publié : https://claude.ai/artifact/QrKHS1bZKFFYhQSH65WWJL | à jour |
| Spécification commune (zones, clés, seuils, sorties, reco 55/35/10, données, ajouts plantes) | `monde/SPEC.md` | source de vérité, à prolonger |
| Direction artistique : trois maquettes, charte, kit SVG | `monde/da/` (direction **A · Diorama** retenue ; kit `kit.js`, peintre `src/da-a.js`, salles `rooms.js`) ; comparaison publiée : https://claude.ai/artifact/VE6HAjyAdD9BzAWU2GndzN | A retenue |
| Données : 3 domaines (≈ 48 nœuds chacun sur 5 paliers, défis, productions, quêtes réelles), 35 habitants fictifs, 17 ponts | `monde/data/` (validateur `node monde/data/check.js`) | valides, liens vérifiés (YouTube vérifiées une à une pour musique et trail ; plantes par recherche) |
| Moteur de règles (window.Monde) | `monde/engine/` (`README.md`, 85 tests : `node monde/engine/test.js` ; `bundle.js` régénère `data.bundle.js`) | vert |
| Proto jouable v1 | `monde/index.html`, `monde/app/` ; test bout en bout `node monde/app/e2e.js` (34 étapes, 375 et 1440 px, simulation page publiée) ; `monde/README.md` (parcours de démo 10 min) ; publié : https://claude.ai/artifact/GbncQxizZXVt4dJs9xZ1F9 (slug `7e547a01-fe2e-43ce-8993-ded9a812aca4`, capacités déclarées `db`, `user`, `downloads`) | vert |

Ce que contient la v1 : arrivée (animal, expériences passées, révélation du monde), carte à N îles avec zoom, recherche, jauges et niveaux de détail, fiches de nœud (3 marches, 4 clés), quiz et 12 mini-jeux, téléversements (GPX, audio, photos datées), séquenceur, Vivre avec QR et attestation simulés, Transmettre simulé, déblocages animés à partir du journal d'événements du moteur, avatar, village, 15 salles, visite d'un voisin, « Pour toi », « Moi », son discret, sauvegarde.

Limites connues de la v1 : trop d'informations et de fonctions visibles d'emblée ; QR et attestations simulés ; tempo approximatif sur les breakbeats ; certaines quêtes 2026 passées ; seuils de niveaux à ajuster après test ; à valider : cadrage mobile au démarrage, densité des « ? », place des ponts, phrase de promesse (« Ton monde grandit avec ce que tu vis pour de vrai. »).

## 4. Décisions déjà prises (ne pas rouvrir sauf blocage)

DA A · Diorama (low-poly pastel, mer de nuages à facettes) · avatars animaux (renard, ourse, loutre, chouette, bouquetin, raie manta), 6 emplacements · ressources et quêtes réelles et vérifiées · trois états de confiance (déclaré, étayé, certifié) · seuils de niveau du § 3 de la spec (quiz réussi à 75 %) · un seul monde, N domaines en îles autour de l'île natale · 5 paliers · habitants fictifs signalés · mobile d'abord · restitution des expériences longues en trois questions · plaisir et utilité visibles à travers le monde · son discret coupé par défaut · recommandations 55 % cohérent, 35 % branches voisines, 10 % surprise · nom de travail « Monde des possibles ».

## 5. Pistes de travail pour la v2 (à arbitrer et compléter par toi)

**Progressivité et épure (priorité 1)**
- Une seule action principale par écran ; le reste en second plan. Navigation réduite au début (par exemple la carte seule), les onglets Village, Salles, Pour toi, Moi apparaissent quand ils deviennent utiles (premier élément de village, première salle ouverte, assez de données pour recommander).
- Déblocage progressif des fonctions de jeu : d'abord découvrir et un premier défi, puis la première expérience vécue, puis les preuves, puis les autres, puis transmettre. Chaque nouvelle fonction arrive avec une micro-présentation d'une phrase.
- Carte : au démarrage, cadrage sur l'île natale et une seule île proche ; les autres îles et le brouillard se révèlent ensuite. Moins de « ? » visibles à la fois. Jauge d'ignorance simplifiée au départ (une phrase), détails à la demande.
- Fiches de nœud allégées : la prochaine marche à faire en avant, le reste replié.
- Hiérarchie visuelle, densité, typographie, espacements, états vides, transitions : passe de design complète sur chaque écran à 375 et 1440 px.

**Guides utilisateurs (priorité 1)**
- Tutoriel intégré jouable (pas de diaporama) pour la première session, coupé en courtes étapes, sautable et rejouable.
- Aides contextuelles au premier usage de chaque fonction, un guide du jeu consultable (règles des zones, des clés, des niveaux, de la confiance) écrit simplement, une page « Comment ça marche » pour les curieux.
- Un compagnon guide dans le monde (habitant, esprit de l'île ou l'animal lui-même) qui donne la prochaine petite chose à faire, sans harceler.

**Mondes (priorité 2)**
- Salles : chaque palier de chaque domaine a une ambiance, des objets à toucher (qui mènent à des nœuds, des ressources, des quêtes), des habitants qui disent quelque chose, un « tableau » des quêtes du moment, ce qui s'y débloque. Les salles de palier élevé doivent donner envie depuis la brume.
- Village : l'île natale raconte son histoire ; chaque élément se touche et rappelle l'expérience, le plaisir, l'utilité, la restitution ; quartiers par domaine ; évolutions visibles avec le niveau ; monuments soignés.
- Îles des domaines : relief qui monte vers la profondeur, chemins, repères, ponts lisibles entre îles.
- Habitants : plus vivants (humeurs, envies du moment, ce qu'ils peuvent transmettre), visite de leur monde plus riche.

**Fonctionnalités autour** : journal de bord personnel (ce que j'ai vécu, appris, ce que je veux), rappels doux, partage d'une carte de son monde, préparation de la future transmission, et toute fonction que tu juges utile à la vision, à condition qu'elle respecte la progressivité.

**Test utilisateurs** : prépare le guide d'entretien et la grille d'observation alignés sur les six hypothèses du plan (section 09), pour le test avec 6 à 8 personnes.

## 6. Contraintes techniques et de qualité

- Scripts classiques, ouvrable en `file://`, aucune dépendance hors Google Fonts, **publiable comme page claude.ai** (pas de fetch externe, pas de `confirm`/`alert`, téléchargements via `window.claude.use("downloads")`, sauvegarde via le store du moteur qui gère `db`).
- Garder verts et étendre : `node monde/data/check.js`, `node monde/engine/test.js`, `node monde/app/e2e.js` (et les invariants d'ignorance). Ajouter des tests pour la progressivité (ce qui est visible à chaque étape).
- Accessibilité : couleur jamais seule, contrastes, focus visibles, cibles ≥ 44 px, `prefers-reduced-motion`. Performance mobile (images par seconde mesurées en émulation ralentie).
- Rédaction : français sobre, chaleureux et curieux, pas d'emoji, pas de tirets d'incise, boutons à l'infinitif.
- Les documents et pages de présentation (pas le jeu) suivent le design system d'Antoine « Chrome néon » (`docs/_brief/DESIGN-chrome-neon.md`).
- Vérification visuelle réelle : captures Playwright (Chromium préinstallé, `require('playwright')`) relues avec l'outil de lecture d'images, à chaque étape.

## 7. Méthode de travail attendue (préférences d'Antoine)

- Antoine veut des agents en parallèle quand c'est utile : **tâches mécaniques ou de production structurée → Sonnet en raisonnement élevé ; conception, architecture, code complexe, création, validation → le modèle le plus haut de la session (Opus)**.
- Toujours vérifier soi-même ce que rendent les agents (tests, captures), corriger les défauts avant de livrer.
- Commiter et pousser souvent (le conteneur peut redémarrer) ; messages de commit en français.
- À la fin : republier le proto sur la même page claude.ai (slug `7e547a01-fe2e-43ce-8993-ded9a812aca4`, en remplaçant les fichiers, capacités `db`, `user`, `downloads`), mettre à jour `monde/README.md`, `monde/SPEC.md` et `docs/plan-proto-monde.html` (nouvelle version), et rendre à Antoine un compte rendu clair : ce qui a changé, comment le tester, ce qui reste à décider.
