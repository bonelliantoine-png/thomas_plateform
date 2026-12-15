# Univers des possibles · prototype jouable

Jeu d'exploration en pixel art (vue 3/4 façon Eastward), navigateur et mobile. Deux planètes, Musique électronique et Trail running : chaque branche de l'arbre des sujets est une région qu'on parcourt à pied ; chaque sujet est un quartier ; chaque élément du décor révèle un concept, une ressource, une expérience réelle, un défi, un mini-jeu, un habitant, un objet ou un secret.

## Lancer

Ouvrir `univers/index.html` (double-clic, `file://` suffit). Aucune dépendance hors Google Fonts.

Paramètres d'adresse utiles : `?admin=1` (tous les passages ouverts), `?region=trail-terrain`, `?hour=22` (heure fixe), `?at=44,40` (position en tuiles), `?fresh=1` (partie neuve), `?nocine=1` (voyage sans cinématique, pour les tests).

## Jouer

| | Clavier | Tactile |
|---|---|---|
| Marcher, courir | flèches ou ZQSD, Maj | glisser (joystick), toucher le sol |
| Découvrir | E, Espace | toucher l'objet, bouton rond |
| Carnet, carte, village | C, M, V | boutons en haut à droite |
| Zoom, planète | + et − (− au plus loin : planète) | pincer |

Progression : Vu (ouvrir), Compris (réussir un défi ou un mini-jeu du sujet), Vécu (déclarer une expérience réelle). Un quartier s'ouvre quand le sujet parent est Compris : un videur garde l'entrée. Réglages : son, mode explorateur libre, heure du monde, voile d'écran, effacer.

## Architecture

```
univers/
  index.html            page unique, scripts classiques
  css/ui.css            interface (cadres pixel, fiches, écrans)
  js/px.js              palette, tampon de pixels, bruit, tramage, contours, police bitmap, étalonnage global
  js/art/               peintres : sol par morceaux (terrain), végétation (flora), bâtiments 3/4 (build), accessoires (props*), personnages et animaux (chars)
  js/game/              moteur (engine), constructeur de régions et collisions (world), liaison contenu ↔ décor et passages gardés (content), habitants (npc), son procédural (audio), sauvegarde (state)
  js/regions/           une région par branche : <planète>-<branche>.js
  js/ui/                interface (ui), visuels animés des fiches (visuals), articles « J'en veux plus ! » (articles),
                        mini-jeux (games, games-data), carnet et village (screens), vues Univers et Planète et cinématique (maps),
                        progression : objets signature, village qui grandit, coffre, journal, office du tourisme (progress)
  js/data.js            sujets, ressources et quêtes réelles (généré depuis monde/data par tools/build-data.js)
  content/              concepts, habitants, objets, secrets rédigés par région ; content/articles/ : articles par région (format : FORMAT.md)
  tools/                atelier : planches de sprites, vue d'ensemble d'une carte, captures, test de bout en bout
```

Écrire une région : `KIT.md`.

## Vérifier

```bash
node univers/tools/e2e.js
```

```bash
node univers/tools/layout.js
```

```bash
node univers/tools/articles.js
```

```bash
node univers/tools/overview.js /tmp/carte.png musique-mixer
```

```bash
node univers/tools/play.js /tmp/jeu.png "region=trail-terrain&hour=21&at=36,14&admin=1" phone
```

## Limites

- Les expériences réelles et ressources viennent de `monde/data` (vérifiées à leur date) ; certains faits rédigés sont à confirmer : `FAITS-A-VERIFIER.md`.
- Pas de réseau asynchrone ni de troisième univers (hors périmètre du pilote).
- Sauvegarde locale au navigateur.
