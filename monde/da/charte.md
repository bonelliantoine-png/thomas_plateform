# Charte · Monde des possibles · direction C « Luminescence »

Direction retenue à l'étape 1. Maquette de référence : `monde/da/c-luminescence.html`. Pièces SVG : `monde/da/kit.js` (namespace `window.MondeKit`). Comparaison avec les deux autres directions : `monde/da/index.html`.

> Savoir, c'est éclairer. Le monde est un archipel de nuit : ce qu'on a vécu brille, ce qu'on devine luit faiblement, ce qu'on ignore est une nuit sans bord.

## 1. Principes

1. **Trois lumières pour trois zones.** Connu = lumière franche, inconnu conscient = lueur pâle, inconnu inconscient = nuit dense. Aucune légende ne doit être nécessaire pour les distinguer.
2. **La nuit n'a pas de bord.** Le brouillard occupe tout ce qui n'est pas connu, jusqu'aux bords de l'écran et au-delà. On n'en voit que la masse : contours d'îles en pointillé, courbes de niveau à peine visibles, un chiffre.
3. **Monter, c'est aller en profondeur.** Chaque île de domaine est une montagne en courbes de niveau. Palier 1 au rivage sud, palier 5 au sommet nord, dans la nuit.
4. **Le village est chaud.** Les seules lumières orangées du monde sont celles du village et des salles. C'est ce qui garde le jeu cosy.
5. **La couleur n'est jamais seule.** Chaque clé a une forme et un libellé, chaque état de confiance a une forme et un libellé, chaque zone a un motif.
6. **Rien ne clignote pour attirer.** Les animations respirent (3 à 4 s), elles n'appellent pas. Pas de compteur qui clignote, pas de badge rouge.

## 2. Palette

### Monde

| Rôle | Valeur | Usage |
|---|---|---|
| Nuit profonde | `#030a18` | bord du fond, vignette |
| Mer de nuit | `#061529` → `#0b2445` | fond de carte (dégradé radial centré sur l'île natale) |
| Plancton | `#7fd8ff` à 15–55 % | points de la mer, 1 sur 9 scintille |
| Brouillard dense | `#1c2946` → `#121a30` | puffs en dégradé radial, opaque au centre |
| Reflet de brouillard | `#31426a` à 55 % | sommets éclairés des nuées |
| Brume | `#a9bdf0` à 24 % → 0 | lueur des territoires devinés |
| Rivage | `#d9f7ff` | trait de côte 2,2 px |
| Lumière chaude | `#ffcf7a` · `#fff3b0` | fenêtres, portes, frontale, lampes |

### Domaines

| Domaine | Couleur principale | Secondaire | Île |
|---|---|---|---|
| Île natale | `#ffc978` | `#ff9f6b` | village |
| Musique électronique | `#b29bff` (violet) | `#5ee7ff` (cyan) | L'île des fréquences |
| Trail | `#5ff0b8` (menthe) | `#c6f06a` (anis) | L'île des sentiers |
| Domaine inconnu | `#7b8fbf` | | îles sans nom |

Un nouveau domaine = une paire de couleurs lumineuses, saturées, lisibles sur `#061529`, distinctes des quatre couleurs de clés.

### Clés

| Clé | Couleur | Forme | Contraste sur panneau `#0b1730` |
|---|---|---|---|
| Savoir | `#6ea8ff` bleu | losange | 7,4:1 |
| Faire | `#55e39b` vert | carré | 10,9:1 |
| Vivre | `#ffd45c` jaune | cercle | 12,6:1 |
| Transmettre | `#ff86c2` rose | cœur | 8,0:1 |

Clé obtenue : forme pleine, contour assombri. Clé à gagner : contour pointillé de la couleur, intérieur vide, mention « à gagner ».

### Confiance

| État | Forme | Libellé |
|---|---|---|
| Déclaré | cercle en pointillé | « déclaré · sur l'honneur » |
| Étayé | cercle à moitié plein | « étayé · photo, billet, trace » |
| Certifié | sceau dentelé plein avec coche, couleur d'accent | « certifié · hôte, organisateur ou pair » |

### Interface

| Jeton | Valeur | Contraste |
|---|---|---|
| `--ui-bg` | `#040914` | |
| `--ui-panel` | `rgba(10,20,40,.86)` + flou 8 px | |
| `--ui-panel-solid` | `#0b1730` | |
| `--ui-line` | `#253a63` | |
| `--ui-fg` | `#eef4ff` | 16,1:1 |
| `--ui-fg2` | `#b4c3de` | 9,6:1 |
| `--ui-fg3` | `#8395b8` | 5,9:1 (minimum pour du texte) |
| `--ui-accent` | `#7df3ff` sur `#03141a` | 14,4:1 |
| Rayon | 16 px panneaux, 999 px pastilles, 12 px boutons icônes | |

## 3. Typographie

| Rôle | Police | Taille |
|---|---|---|
| Titres, noms d'îles, indices poétiques | Fraunces 400, italique pour les îles et les indices | 22–26 px titres, 17 px indices |
| Interface, chiffres, libellés | Sora 400–600 | 15 px courant, 12–13 px secondaires, 11,5 px capitales espacées |
| Gros chiffres de la jauge | Fraunces 600, chiffres tabulaires | 19 px |

Sur la carte, les étiquettes ont un halo de la couleur de la nuit (`paint-order: stroke`, 5 px) pour rester lisibles au-dessus du relief.

## 4. Les trois zones de connaissance

| | Connu | Inconnu conscient | Inconnu inconscient |
|---|---|---|---|
| Rendu | anneau de la couleur du domaine, cœur clair, halo | cercle pointillé `#c3d2f5`, « ? », halo bleuté à 8 % | aucun marqueur, nuée dense |
| Ce qu'on lit | nom, clés obtenues (pastilles sous le marqueur) | « ? », taille « ≈ 12 », indice d'une ligne au toucher, nom flouté dans la fiche | contour d'île en pointillé, courbes de niveau à 13–16 %, compteur « ≈ 161 territoires » |
| Fond | courbes de niveau nettes | brume pâle qui respire | nuit dense, reflets froids |
| Interaction | fiche avec clés et confiance | fiche avec indice, taille, clés possibles | fiche « Le brouillard » avec la taille de la masse |

**Lueurs** : 1 à 2 nœuds par domaine, en zone opaque, rendus comme inconnus conscients avec un halo chaud `#ffd58a` qui respire (`mk-lueur`, 3,6 s). Ce sont les seules lumières chaudes hors du village.

**La jauge d'ignorance** reprend les trois zones : barre en trois segments (connu plein et lumineux, brume rayée, brouillard hachuré), chiffres toujours affichés à côté du motif. Après une expérience, une ligne dit ce qui a changé : « +1 connu · 2 silhouettes sortent de la brume · l'inconnu grandit de 9 ».

## 5. Carte de l'univers

- **Disposition** : île natale au sud, une île de domaine par direction autour d'elle, sommets tournés vers le nord, nuit au-delà. D'autres îles sans nom dorment sous le brouillard pour l'étendue.
- **Îles** (`MondeKit.islandGeo` + `MondeKit.island`) : un anneau par palier, deux courbes intermédiaires fines par palier, halo de rivage de la couleur du domaine (44 px à 10 %, 14 px à 16 %), trait de côte clair. Le sommet porte un petit triangle.
- **Sentier de profondeur** (`depthPath`) : pointillés lumineux du rivage vers le sommet, qui entrent dans le brouillard.
- **Brouillard** : deux couches (`fogBank` « back » puis « front ») autour des îles, avec entre les deux les contours devinés (`ghost`). Chaque nœud a sa propre cellule de brume et de brouillard (`cell`), ce qui permet de faire reculer la nuit nœud par nœud.
- **Niveau de détail** : au zoom large, les marqueurs gardent une taille constante à l'écran (variable CSS `--ms`, de 1 à 2) et les noms des nœuds se masquent sous l'échelle 1,75 ; les noms d'îles restent.
- **Ordre des calques** : mer, îles lointaines, îles, sentiers, salles, village, brouillard des nœuds, brouillard de fond, contours devinés, brouillard de surface, mesure du brouillard, marqueurs, étiquettes d'îles, effets.

## 6. Village

Posé sur l'île natale, en deux quartiers : fréquences à l'est, sentiers à l'ouest, la maison au centre avec l'avatar devant.

| | Niveau 1 | Niveau 2 | Niveau 3 |
|---|---|---|---|
| Plaisir (végétation) | trois champignons lumineux | arbre à couronne lumineuse | bosquet de trois couronnes et lucioles |
| Utilité (bâtiment) | cabane, une porte chaude | maison, deux fenêtres | tour avec antenne à ondes (musique) ou fanion (trail) |

- La note de plaisir règle l'intensité de la couleur des plantes (`pleasure` 1 à 5).
- Une expérience longue érige un **monument** : le phare des nuits (musique), le grand cairn (trail).
- Les fenêtres et les portes sont toujours `#ffcf7a` : c'est la chaleur du monde.

## 7. Avatar

- Toile `0 0 200 240`, personnage chibi debout, tête de 100 px, ombre au sol. Contour lumineux 1,6 px de la couleur du pelage éclaircie, aplat du pelage assombri de moitié, yeux sombres cerclés de blanc à 35 %, reflet blanc.
- Calques, de l'arrière vers l'avant : aura, dos, queue, pieds, corps, torse, tête, cou, front, objets tenus, bras, avant des mains, chaussures, compagnon et câbles.
- **Animaux** : renard, ourse, loutre, chouette, bouquetin, raie manta. Palettes dans `MondeKit.ANIMALS`.
- **Six emplacements** : tête, mains, dos, pieds, compagnon, aura. Un objet par emplacement ; quand deux domaines se disputent un emplacement, le stade le plus haut l'emporte, et la personne peut choisir.

| Stade | Musique électronique | Trail |
|---|---|---|
| 1 | écouteurs filaires (tête) | chaussures de running (pieds) |
| 2 | casque de DJ autour du cou (tête) | chaussures crantées (pieds), flasque (mains) |
| 3 | petit synthé (mains) | gilet de course et dossard (dos) |
| 4 | boîte à rythmes qui clignote (mains) | frontale (tête), bâtons (mains) |
| 5 | module Eurorack dorsal aux câbles lumineux (dos) | cape de nuit et dossard de finisher (dos) |

Compagnons : petite enceinte qui sautille (musique, stade 3), mésange (trail, stade 2). Auras : ondes (musique, stade 4), lucioles (trail, stade 4).

## 8. Salles

- Scène `0 0 400 260`, 4 à 6 habitants à l'échelle 0,29 à 0,34, posés sur des emplacements fixes (`spots`).
- Palier 1 : lieux du quotidien, lumières chaudes (bar d'écoute, parc). Palier 5 : lieux rares, lumières froides et câbles ou étoiles (vaisseau modulaire, col de nuit).
- Les habitants portent les objets de leur palier. Ils sont fictifs et le disent : pastille « habitant fictif » sur la fiche, « fictifs » au-dessus de la liste.
- Une salle non atteinte s'affiche en aperçu avec la mention « s'ouvre au palier n ».

## 9. Mouvement

| Animation | Classe | Durée | Usage |
|---|---|---|---|
| Brume qui se dissout | `.mk-cell[data-zone]` | 1,5 s opacité, 1,9 s dérive | passage d'une zone à l'autre |
| Anneau de déblocage | `mk-burst` | 1,3 s | nœud éclairé, élément posé |
| Pousse | `mk-grow` | 1,1 s, rebond | élément de village |
| Respiration | `mk-breathe` | 4 s | lampes, ondes, frontale |
| Scintillement | `mk-twinkle` | 3,2 s | plancton, étoiles, LED |
| Lueur | `mk-lueur` | 3,6 s | nœuds lueur |
| Dérive du brouillard | `mk-drift-1..3` | 23, 31, 41 s | bancs de brouillard |
| Séquenceur | `mk-step` | 2 s, 8 pas | boîte à rythmes |
| Respiration de l'avatar | `mk-idle` | 3,4 s | avatar |
| Vol de caméra | `#cam.fly` | 0,95 s | démonstration |

**Chorégraphie « Vivre une expérience »** (≈ 6 s) : toast de l'expérience et des clés gagnées (0 s) · la caméra vole vers le nœud (0 à 1 s) · le nœud passe en connu, anneau, son (1 s) · deux silhouettes sortent du brouillard (2,1 s) · la jauge se met à jour (2,8 s) · la caméra vole vers le village (4,3 s) · l'élément pousse (5,4 s) · la carte de l'objet signature montre l'avant et l'après (6,7 s).

**Mouvement réduit** (`prefers-reduced-motion`) : toutes les animations `mk-*` s'arrêtent, les transitions durent 0,01 s, la caméra saute au lieu de voler, les attentes de la démonstration tombent à 150 ms.

Tout ce qui bouge passe par `transform` et `opacity`.

## 10. Son (facultatif, coupé par défaut)

Web Audio synthétisé, aucun fichier. Nappe de trois sinus graves (98, 147, 196 Hz) dans un passe-bas qui respire, volume 4,5 %. Carillon cristallin pentatonique (659 à 1568 Hz) avec écho long pour un territoire éclairé, note grave plus note haute pour une pousse au village, tic léger au toucher. Bouton dans la barre haute, `aria-pressed`.

## 11. Accessibilité

- Texte : 4,5:1 minimum partout (le plus faible, `--ui-fg3`, est à 5,9:1).
- Cibles tactiles : 44 px minimum (boutons icônes, onglets 60 px, pastilles 32 px dans des fiches, emplacements 58 px). Sur la carte, un toucher sélectionne le nœud visible le plus proche dans un rayon de 30 px, quelle que soit sa taille dessinée.
- Clavier : la carte se déplace aux flèches, zoome avec + et -, chaque nœud visible est focalisable (anneau de focus `#7df3ff`), Entrée ouvre sa fiche, Échap la ferme.
- Lecteurs d'écran : chaque nœud a un libellé (« House, territoire connu », « Territoire inconnu dans la brume, environ 12 sous-territoires »), le nom flouté est remplacé par « nom encore flou ».

## 12. Budget de rendu

- Carte : moins de 5 000 éléments SVG (maquette : 4 300), aucun filtre SVG sur la carte, dégradés radiaux pour toutes les lueurs.
- Au plus 40 éléments animés en même temps sur la carte.
- Le brouillard de fond est découpé en trois groupes qui dérivent lentement ; ne pas animer de puff individuellement.

## 13. Utiliser le kit

```html
<script src="kit.js"></script>
<script>
  MondeKit.mount();                         // CSS + defs partagés, une fois
  const geo = MondeKit.islandGeo({ id: 'musique', cx: 850, cy: 790, rx: 215, ry: 200, tiers: 5, seed: 9 });
  const p = geo.band(3, 84);                // un point au palier 3, plein sud
  svg.innerHTML =
      MondeKit.island(geo, { domain: 'musique' })
    + MondeKit.cell({ id: 'm-synthese', x: p[0], y: p[1], zone: 'conscious', domain: 'musique', size: 12 })
    + MondeKit.village({ kind: 'utilite', level: 2, domain: 'musique', pleasure: 4 });
  // éclairer le nœud : les transitions CSS font le reste
  svg.querySelector('[data-id="m-synthese"]').setAttribute('data-zone', 'known');
  avatarBox.innerHTML = MondeKit.avatar({ animal: 'loutre', stages: { musique: 3, trail: 1 } });
</script>
```

L'API complète est documentée en tête de `kit.js`. L'application de démonstration qui assemble tout (caméra, gestes, jauge, fiches, démonstration, son) est dans `monde/da/src/app.js`.

## 14. À éviter

- Éclairer le brouillard pour le rendre « joli » : il doit rester la zone la plus sombre de l'écran.
- Montrer le nom d'un nœud opaque, même au survol.
- Ajouter une lumière chaude ailleurs qu'au village, dans les salles et sur les lueurs.
- Utiliser une couleur de clé pour autre chose qu'une clé.
- Récompenser le temps passé : aucun compteur de séries, aucune notification, aucun classement global.
