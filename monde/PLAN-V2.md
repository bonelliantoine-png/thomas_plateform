# Proto v2 · plan de réalisation

Branche `claude/monde-proto-v2`. Feuille de route : `docs/_brief/PASSATION-MONDE-V2.md`.

## Constat v1 (captures relues, 375 et 1440 px)

| Écran | Problème |
|---|---|
| Carte | 5 onglets + 3 boutons + jauge de 6 lignes + légende + ~40 « ? » + 5 chiffres de brouillard d'emblée |
| Fiche | 3 marches, 4 clés, débloquables et ponts dépliés d'un bloc : aucune action principale |
| Notifications | les cartes de déblocage s'empilent sur le contenu (Moi, Salles, Village) |
| Salles, Village | une image et une liste : rien à toucher, rien qui vit |
| Guides | une phrase à la révélation, rien ensuite |

## Choix d'architecture (consignés)

1. **Progression dérivée de l'état** : `engine/progress.js` (pur, testé sous Node) calcule à partir de `state` les fonctions ouvertes, le chapitre et la prochaine petite chose à faire. Rien n'est stocké sauf ce qui a déjà été présenté (`profile.guide.seen`). Un profil de démonstration ouvre tout, un monde vierge presque rien.
2. **Une action principale par écran**, le reste replié. Les fonctions non ouvertes ne sont pas affichées (pas de cadenas partout).
3. **Compagnon = l'animal du joueur** : une bulle d'une phrase et un bouton, au-dessus de la barre, repliable en pastille. Jamais deux messages à la fois.
4. **Micro-présentations** : à l'ouverture d'une fonction, une carte d'une phrase (« Nouveau · … », Voir, Plus tard), en file, après la chorégraphie.
5. **Notifications** : une seule zone, une seule carte à la fois, jamais sur le contenu principal (bandeau bas au-dessus de la barre, ou coin sur ordinateur).
6. **Guide du jeu** consultable (bouton « ? ») : chapitres visuels (zones, clés, niveaux, confiance, village, salles, règles). Tutoriel jouable de la première session, sautable et rejouable.

## Ouverture progressive des fonctions

| Moment | Ce qui apparaît |
|---|---|
| Arrivée | promesse, animal, 0 à 6 expériences (simplifiées) |
| Carte au départ | île natale + îles des domaines choisis (sinon une), autres îles « sans nom » ; « ? » regroupés par île au zoom large ; jauge en une phrase ; pas de barre d'onglets |
| 1er « ? » touché | fiche : Découvrir puis Relever le défi |
| 1re clé Savoir | jauge détaillable, recherche |
| 1re expérience vécue (ou arrivée avec expériences) | onglet Village |
| Niveau 1 dans un domaine | onglet Salles (1re salle) |
| 3 territoires connus | onglet Pour toi |
| Niveau 1 | clé Faire |
| 1re Vivre déclarée et niveau 2 visé | preuves (étayer, certifier) |
| Niveau 2 | Transmettre |
| Toujours dans Moi | personnage, journal de bord, réglages |

## Lots

| Lot | Contenu | Qui | Fichiers |
|---|---|---|---|
| 0 | plan, découpage des écrans en modules, API de progression (stub) | moi | `app/*`, `engine/progress.js` |
| 1 | progression, coquille et navigation, compagnon, micro-présentations, notifications, carte épurée, fiche allégée, arrivée simplifiée | moi (Opus) | `engine/progress.js`, `app/base.js`, `map.js`, `sheets.js`, `onboard.js`, `anim.js`, `guide.js` |
| 2a | Salles v2 : objets à toucher, habitants qui parlent, tableau des quêtes, aperçu depuis la brume | agent Opus | `app/rooms.js`, `da/rooms.js` |
| 2b | Contenu des salles et des habitants (objets, répliques, humeurs) + validateur | agent Sonnet | `data/rooms.json`, `data/check.js` |
| 2c | Village v2 (quartiers, chronique, éléments racontés) + journal de bord + partage de carte | agent Opus | `app/village.js`, `app/me.js` |
| 2d | Guide d'entretien et grille d'observation du test (6 hypothèses) | agent Sonnet | `docs/test-utilisateurs-monde.html` |
| 3 | Guide du jeu, aides contextuelles, tutoriel jouable | moi | `app/guide.js` |
| 4 | e2e réécrit + tests de progressivité (visible à chaque étape), passe design 375 et 1440, fluidité | moi + agent | `app/e2e.js`, `engine/test.js` |
| 5 | docs (README, SPEC § 10, plan v0.3), republication, compte rendu | moi | |

## Critères de réussite

- Premier écran de carte : au plus 1 action principale, 0 onglet, ≤ 12 « ? » visibles à 375 px.
- Chaque fonction apparaît avec une phrase de présentation, une seule à la fois.
- Une fiche montre une seule action principale au-dessus de la ligne de flottaison (375 px).
- Aucune notification ne recouvre une action ou le contenu d'un écran.
- 15 salles avec au moins 3 objets touchables menant à un nœud, une ressource ou une quête réelle.
- Guide consultable à tout moment, tutoriel sautable et rejouable.
- `check.js`, `test.js`, `e2e.js` verts ; tests de progressivité ; zéro erreur de console ; ≥ 30 i/s en émulation ralentie.
- Publiable sur la page claude.ai existante (db, user, downloads).
