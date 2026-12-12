# Brief commun aux agents du proto v2

À lire avant tout : `docs/_brief/PASSATION-MONDE-V2.md` (vision, contraintes), `monde/PLAN-V2.md` (plan, ouverture progressive), `monde/README.md` (architecture v1), `monde/engine/README.md` (moteur).

## Règles

- Scripts classiques (pas de modules ES), ouvrable en `file://`, aucune dépendance hors Google Fonts, publiable comme page claude.ai : pas de fetch externe, pas de `alert`/`confirm`/`prompt`.
- Le rendu ne calcule aucune règle : il lit `Monde.view(world, state)` (via `A.view()`), envoie chaque geste à `A.commit(action)` (qui passe par `Monde.act`).
- Rédaction : français sobre, chaleureux et curieux ; pas d'emoji ; pas de tirets d'incise ; boutons à l'infinitif ; le moins de texte possible, plutôt des visuels.
- Accessibilité : couleur jamais seule, contraste ≥ 4,5:1, focus visibles, cibles ≥ 44 px, `prefers-reduced-motion` (et `A.fast`), libellés pour lecteurs d'écran.
- Mobile d'abord (375 px) et ordinateur (1440 px). Interface rangée, épurée, hiérarchisée : une action principale par écran, le reste replié.
- Habitants toujours signalés fictifs.
- DA A · Diorama (pastel low-poly) : jetons CSS de `app/app.css`, pièces SVG de `da/kit.js` (`window.MondeKit`, `A.K`), peintre `da/src/da-a.js`.

## Fichiers

- Tu travailles dans ton worktree, **uniquement sur les fichiers qui te sont attribués**. Ne modifie pas `app/base.js`, `app/map.js`, `app/sheets.js`, `app/onboard.js`, `app/anim.js`, `app/app.css`, `app/e2e.js`, `engine/*` (la coquille est refaite en parallèle). Si tu as besoin d'un changement ailleurs, décris-le dans ton rapport.
- Commite dans ton worktree (messages en français, terminés par les lignes d'attribution ci-dessous), ne pousse pas.

```
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01C46UekL4SMkeZG7tBWj8pR
```

## API de l'application (window.App = A)

| API | Rôle |
|---|---|
| `A.view()` | vue du moteur (zones, niveaux, village, avatar, salles, jauges) |
| `A.commit(action, { silent, quiet })` | geste joueur ; `silent` : sans animation ; `quiet` : sans rafraîchir l'écran |
| `A.prog()` | progression : `features`, `tabs`, `milestones`, `chapter`, `next`, `fresh`, `stats` (voir `engine/progress.js`) |
| `A.has('rooms')` | fonction ouverte ? (`search`, `gauge`, `village`, `faire`, `rooms`, `reco`, `glimmers`, `bridges`, `proofs`, `transmit`, `journal`) |
| `A.seen(id)`, `A.markSeen(id)` | ce qui a déjà été présenté (stocké dans `state.profile.guide.seen`) |
| `A.tip(id, html)` + `A.bindTips(root)` | aide contextuelle d'une phrase au premier usage, fermable (« Compris ») |
| `A.openSheet(html, { cls })`, `A.sheetHead(kicker, title, extra)`, `A.closeSheet()` | feuille (mobile) ou panneau latéral (ordinateur) |
| `A.dlg.open({ kicker, title, body, foot, wide, mount, onClose })`, `A.dlg.close()` | dialogue plein écran |
| `A.show(screen)`, `A.screens[id].render()` | écrans `map`, `village`, `rooms`, `reco`, `me` |
| `A.toast(html)` | notification (une à la fois) |
| `A.ui.head(kicker, titre, phrase)`, `A.ui.seg(...)`, `A.ui.bindSeg(...)` | en-têtes et sélecteurs segmentés |
| `A.ICO.*`, `A.esc`, `A.ink(d)`, `A.short(d)`, `A.island(d)`, `A.domains()`, `A.sheets.node(id)`, `A.flows.vivre(node, quest)`, `A.openResident(id, d)`, `A.visit(id)` | utilitaires existants |

## Vérifier

- Captures Playwright (Chromium préinstallé, `require('playwright')`), `file:///…/monde/index.html?fast=1`, relues avec l'outil de lecture d'images, à 375×760 et 1440×900.
- Profil complet : bouton `#o-demo` à l'arrivée puis `#rv-go`. Monde vierge : `#o-blank`.
- `node monde/engine/test.js` et `node monde/data/check.js` doivent rester verts. Le test `app/e2e.js` sera réécrit après assemblage : ne t'en occupe pas.
- Zéro erreur de console.

## Rapport final (court)

Fichiers modifiés, ce qui a été fait, captures à regarder (chemins), limites, changements demandés hors de ton périmètre.
