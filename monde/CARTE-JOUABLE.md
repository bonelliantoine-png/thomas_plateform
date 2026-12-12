# Carte jouable · note de conception

Demande d'Antoine (12 déc. 2026) : plus d'île où tout s'affiche d'un coup, mais un petit personnage qui se balade sur des sentiers, s'arrête dans des lieux rangés par genre, sous-genre et niveau, reconnaissables d'un coup d'œil. Un vrai jeu, pas une carte qu'on fait glisser.

Ce qui ne change pas : le moteur (`engine/*`) et ses règles, `A.commit`, les fiches, défis et clés, la chorégraphie (`anim.js`), le compagnon, la progressivité (`A.prog()`), le mode admin, la recherche, le village, les salles, la visite d'un voisin, la sauvegarde.

## 1. Deux niveaux

```
            CARTE DU MONDE (l'archipel)                         VUE D'ÎLE (une île explorable)
                                                                           ▲ sommet (palier 5)
     ░░ île sans nom ░░        ░░ île sans nom ░░                  ╭──────[P5]──────╮  sentier de crête
            ┊ (brume)                ┊                          ╭──┤ q  q  ┃  q  q  ├──╮
   [Fréquences]      [Sentiers]      [Feuillages]            ╭──┤ q  q  q ┃[P4] q q  ├──╮
        ╲  ponton       ┃ ponton      ╱                    ╭─┤  q  q   q ┃[P3]  q  q  ├─╮   paliers
         ╲              ┃            ╱                    ╭┤ q   q   q   ┃[P2] q  q  q  ├╮  = altitude
          ╰──── O ton village (île natale) ────╯          │ ⌂Écouter ⌂Sortir ┃[P1] ⌂Courir…│  panneaux
                     @ départ                            ╰───── chemin du rivage ─D────────╯
                                                                       ponton d'accostage
```

- **Carte du monde** : l'île natale au centre (le village, point de départ), une île par domaine autour, des îles sans nom sous la mer de nuages. Des **pontons flottants** (planches de bois sur pilotis, lisibles et doux dans la DA Diorama) relient le village à chaque île. Les îles ne montrent plus leurs territoires : seulement leur relief aux couleurs des quartiers, leur nom, leur niveau, leurs salles ouvertes. Une île non abordée reste « sans nom », grise, son ponton se perd dans la brume.
- **Vue d'île** : on y entre en accostant. Chaque **genre** (branche du domaine) est un **quartier** : une part de l'île, sa couleur, son pictogramme, son type de bâtiment, un panneau à l'entrée. Chaque **sous-genre ou thématique** (nœud) est un **lieu** du quartier. **Plus on monte, plus le palier est élevé.** Au centre, le **grand escalier** monte du ponton au sommet ; ses cinq paliers portent les **salles** (bâtiments repères P1 à P5).

## 2. Graphe des sentiers

Un seul format de graphe pour les deux niveaux (`app/walk.js`) : des sommets `{ id, x, y, z, kind, ref }` dans le plan du sol, des arêtes droites (les courbes sont découpées en petits segments). Projection du peintre A : `écran = [x, y·0,62 − z]`.

**Monde** :

```
  dock:home:trail ──ponton── dock:trail ⇒ entrer dans l'île
        │
   home (place du village) ── dock:home:musique ──ponton── dock:musique
        │
  dock:home:plantes ──ponton── dock:plantes
```

**Île** (exemple trail, 8 quartiers) :

```
        θ = 200°                     θ = 90° (avant)                    θ = −20°
   crête  ·───────·────────·──────────[P5]──────────·─────────·──────·   (rayon 0,30)
          ┆        ┆ plus haut lieu de chaque quartier relié à la crête
   lieux  q─q   q─q─q    q─q          [P4]        q─q    q─q─q   q    arbres parent → enfant
           ╲│    ╲│╱      │            [P3]         │╲    │╱      │    (rayon selon le palier,
            q     q       q            [P2]         q q   q       q     angle selon l'ordre DFS)
   portes   ⌂─────⌂───────⌂────────────[P1]─────────⌂─────⌂───────⌂   chemin du rivage (rayon 0,97)
                                        D ponton (dock)
```

- Secteurs : les quartiers se partagent l'arc avant de l'île (de 200° à −20°, en laissant 18° au grand escalier), au prorata de leur nombre de lieux. Les premiers genres des données (les plus abordables : Écouter, Courir, Soigner) sont **au port**, de part et d'autre de l'escalier ; les suivants s'éloignent vers les côtés, en alternant à gauche et à droite. L'arrière de l'île est la face cachée de la montagne.
- Rayon d'un lieu : bande de son palier (palier 1 au bord, palier 5 près du sommet). Angle : rang du lieu dans son palier, dans l'ordre d'un parcours en profondeur de l'arbre du quartier (les sous-arbres restent groupés, les sentiers ne se croisent pas).
- Arêtes : porte du quartier → racine(s) ; parent → enfant ; chemin du rivage entre portes voisines et le pied du grand escalier ; grand escalier (ponton → P1 → … → P5) ; sentier de crête au palier 5 relié au plus haut lieu des quartiers qui montent jusqu'au palier 4 (boucles : on monte par un quartier, on redescend par l'escalier).
- Les sentiers suivent le relief : à plat sur une terrasse, puis des **marches** là où ils franchissent un mur (deux sommets intermédiaires par mur, l'avatar monte les marches).

## 3. Placement visuel et lecture d'un coup d'œil

| Repère | Rendu |
|---|---|
| Quartier | part de terrasse teintée de sa couleur, à tous les paliers ; panneau de bois à la porte (pictogramme + nom court) |
| Type de bâtiment | 8 archétypes (maison, tour, pavillon, chapiteau, serre, moulin, dôme, refuge) attribués aux quartiers d'une île |
| Altitude | dégradé des terrasses (sable, prairie, roche, neige), altimètre dans l'en-tête (« palier 3 ») |
| Lieu connu | bâtiment en couleur, nom, pastilles des clés |
| Lieu dans la brume | silhouette pâle en pointillés, bulle « ? », « ≈ taille » |
| Lieu sous le brouillard | silhouette fermée grise dans un nuage, sa taille seulement (petite, moyenne, grande) |
| Salle | bâtiment marquant au palier du grand escalier ; ouverte : porte éclairée ; fermée : silhouette (aperçu depuis la brume) ; masquée tant que la fonction Salles n'est pas ouverte |
| Tu es ici | l'avatar, son ombre et un anneau ; dans l'en-tête : île, quartier, palier |

## 4. Brume levée en marchant

```
   ░░░░░░░░░░░░░░░░░░░░░░░░░░░        cases de 90 unités ; rayon de vision 240
   ░░░░░░░░▒▒▒▒▒▒▒▒░░░░░░░░░░░        une case vue est mémorisée : state.profile.walk.seen[île]
   ░░░░░░▒▒  q   ⌂  ▒▒░░░░░░░░        (chaîne « i.j,i.j,… », sauvegardée à l'arrêt via
   ░░░░░▒▒  ──@──  ▒▒░░░ ? ░░        A.commit({ type: 'profile', patch: { walk } }, { silent, quiet }))
   ░░░░░░▒▒▒▒▒▒▒▒▒▒▒░░░░░░░░░░        « ? » au loin : balise de lisière ou repère du compagnon
```

- Le brouillard de marche est une toile (canvas) posée sur la scène : on y efface en douceur chaque case vue. Mettre à jour une case ne repeint que la toile.
- Sous le brouillard de marche : rien (ni sentier ni lieu), sauf des **balises** au-dessus des nuages : les lieux **connus** (on les connaît, ils s'éclaircissent d'eux-mêmes), les « ? » de la **lisière** (voisins d'un lieu connu), les **lueurs** (si la fonction est ouverte) et le **repère du compagnon**.
- Un lieu révélé s'affiche selon sa **zone du moteur** (connu, brume, brouillard). La jauge d'ignorance ne change pas : la marche révèle le terrain, les clés révèlent le savoir.
- Mode admin : pas de brouillard de marche, tout est dévoilé.

## 5. Contrôles

| Geste | Effet |
|---|---|
| Toucher un lieu, une porte, un embranchement | l'avatar marche seul jusque-là (plus court chemin, Dijkstra), s'arrête ; un lieu s'ouvre à l'arrivée |
| Toucher un point d'un sentier (même dans le brouillard) | l'avatar va au point de sentier le plus proche |
| Appuyer et glisser | joystick flottant : l'avatar suit les sentiers dans la direction ; aux carrefours, la branche la plus proche de la direction |
| Flèches ou ZQSD | idem au clavier ; Entrée ouvre le lieu proche ; Échap ferme |
| Pincer, molette, + et − | zoom (la caméra suit toujours l'avatar) |
| « Vue d'ensemble » | dézoom temporaire sur toute l'île ou tout l'archipel |
| « Lieux » | liste des lieux vus (par quartier), lisible au lecteur d'écran ; un lieu choisi : l'avatar s'y rend |
| Toucher l'avatar ou « Entrer » | ouvre le lieu proche (halo et nom au-dessus) |
| « Archipel » | retour au ponton puis à la carte du monde |

`A.fast` et `prefers-reduced-motion` : déplacements instantanés (le brouillard se lève le long du trajet), pas d'animation de pas.

## 6. Caméra et rendu

```
 #camw (calque composité, translate + scale)
   ├─ svg#world   terrain, sentiers, lieux, panneaux, salles    (dessiné une fois par île)
   ├─ canvas#fogc brouillard de marche                         (effacements incrémentaux)
   ├─ svg#over    balises au-dessus des nuages, halo du lieu proche
   ├─ div#walker  l'avatar (transform CSS composité, pas, demi-tour)
   └─ div#near    nom du lieu proche + bouton « Entrer » (≥ 44 px)
```

- Caméra : suit l'avatar en douceur (le personnage un peu sous le centre). Bouger l'avatar et la caméra ne repeint rien : deux transformations composées.
- Transition monde → île : l'avatar marche jusqu'au bout du ponton, la caméra plonge vers l'île, fondu, l'avatar débarque au ponton de l'île (bandeau « Tu accostes · L'île des sentiers »). Retour : fondu inverse.

## 7. Progressivité et compagnon

- Îles abordées (`A.prog().islands`) : seules elles ont un nom et s'ouvrent ; marcher jusqu'au ponton d'une île sans nom propose de l'aborder (`A.sheets.island`), puis on y débarque.
- Monde vierge : le village, des pontons vers des îles sans nom, une seule chose à faire (« touche une île : ton personnage prend la route »).
- Fonctions : salles visibles avec `rooms`, lueurs avec `glimmers`, ponts entre îles (arches dorées sur la carte du monde, pastille sur le lieu) avec `bridges`, loupe avec `search`.
- Compagnon : ses repères guident la marche. Dans le monde : « Prends la route de l'île des sentiers ». Sur l'île : « Marche jusqu'au « ? » du quartier Courir ». Le repère est une balise visible à travers le brouillard ; « Me montrer » fait glisser la caméra jusqu'à elle puis revient à l'avatar.
- Recherche : un lieu trouvé sur l'île courante, l'avatar s'y rend ; sur une autre île, il s'y téléporte (fondu) ; la fiche s'ouvre à l'arrivée.
- Chorégraphie : un lieu qui s'éclaire se colore sous l'avatar avec un éclat ; les nouvelles silhouettes de la lisière apparaissent en balises.

## 8. Découpage du code

| Fichier | Rôle |
|---|---|
| `app/walk.js` | graphe, plus court chemin, point de sentier le plus proche, marcheur (chemin, direction, vitesse), cases de brouillard |
| `app/world-map.js` | disposition de l'archipel, pontons, village, rendu du monde, monde d'un voisin (`miniWorld`) |
| `app/island-map.js` | disposition d'une île (quartiers, lieux, escalier, salles, crête), styles de quartier et pictogrammes, rendu, balises |
| `app/map.js` | façade `A.map` (API existante gardée), écran, caméra, gestes et joystick, transitions, lieu proche, liste des lieux, recherche, jauge, sauvegarde de la marche |
| `app/walk.css` | styles de la carte jouable |

API `A.map` gardée pour les appelants (`anim.js`, `companion.js`, `sheets.js`, `onboard.js`, `village.js`, `rooms.js`, `me.js`, `guide.js`, `screens.js`, `base.js`) : `goto`, `cue`, `cueIslands`, `clearCue`, `select`, `unselect`, `flyToNode`, `flyToIsland`, `flyToVillage`, `fit`, `setZone`, `sync`, `rebuild`, `gauge`, `gaugeBar`, `gaugeKey`, `openSearch`, `onIsland`, `tease`, `pos`, `burst`, `renderVillage`, `renderRooms`, `renderLabels`, `renderBridges`, `refreshKnownMarker`, `villagePos`, `villagePlaced`, `villageSlots`, `vpos`, `homeGeo`, `homeBox`, `elementSvg`, `miniWorld`. Nouveau : `level()`, `enterIsland(d)`, `leaveIsland()`, `walkTo(id)`, `places()`.

## 9. Ce qui a été construit (12 déc. 2026)

- Archipel : pontons de bois sur pilotis (les nuages s'écartent le long des pontons), îles teintées par quartier, salles ouvertes, arches des ponts, village. Toucher une île : l'avatar prend le ponton ; au bout, il accoste (ou propose d'aborder une île sans nom).
- Île : 7 ou 8 quartiers par île, 8 couleurs et 8 types de bâtiments, panneaux de bois avec pictogramme, noms des quartiers peints au-dessus du brouillard en vue d'ensemble, grand escalier et salles P1 à P5 (fermées : silhouette grise et cadenas, « Regarder » ouvre l'aperçu depuis la brume), sommet enneigé et son fanion, arbres et rochers à l'écart des sentiers.
- Vie : pas et demi-tour de l'avatar, halo et carte « Entrer » au lieu proche (annoncée au lecteur d'écran), un habitant fictif qui passe entre des lieux déjà vus puis s'en va (le toucher ouvre son profil), un petit son discret quand la marche révèle un lieu (son coupé par défaut).
- En-tête de l'île : « Archipel », quartier courant et son pictogramme, altimètre à cinq paliers.
- Test de bout en bout : 41 étapes, dont marche au toucher, au clavier et au joystick, liste des lieux, vue d'ensemble, montée au palier 5, monde vierge (premier écran, aborder, débarquer), mode admin, position et brouillard de marche retrouvés après rechargement. Mesure : environ 57 images par seconde en marche, processeur ralenti quatre fois (375 px, environ 1 640 éléments SVG sur l'île).

## 10. Ce qui reste à décider

- Le nom des quartiers sur les panneaux est montré même quand la racine du quartier est encore dans la brume (le genre est un repère d'orientation, pas un secret).
- La vitesse de marche (260 unités par seconde) et le rayon de vision (240) sont à régler au test.
- Le brouillard de marche n'existe que dans les îles ; la carte du monde reste lisible d'emblée (ses îles sans nom gardent leur mystère).
