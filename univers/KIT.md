# Kit de région · Univers des possibles

Tout est peint en code. Une région = un fichier `js/regions/<planète>-<branche>.js` qui déclare `REGIONS['<planète>-<branche>']`. Exemple de référence complet : `js/regions/musique-mixer.js` (à lire en entier avant d'écrire une région).

## Contrat d'une région

```js
REG['musique-son'] = {
  id, planet: 'musique', branch: 'son', name: '<nom de UCONTENT.musique.regions.son.name>',
  nodes: { root: '<id racine>', a: '<id>', ... },      // tous les nœuds de la branche
  games: { '<node id>': '<id de mini-jeu>' },          // un mini-jeu « jeu » par nœud, ids existants (voir GAMES)
  build() { const B = WORLD.builder({ id, planet, branch, name, W, H, seed }); ... return B; }
};
```

`build()` peint le sol, pose le décor, puis renvoie `B` (pas `B.finish()`) : `CONTENT.buildRegion` appelle ensuite la liaison du contenu (`CONTENT.bind`), `B.finish()` et les passages gardés.

## Coordonnées

Tuiles de 32 px. Les fonctions du constructeur prennent des coordonnées en **tuiles** (décimales permises) ; `(tx, ty)` d'un objet = son **pied** (bas, centre). `B.building(tx, ty)` : coin **bas gauche** du soubassement.

## Constructeur `B`

- Sols : `B.fill(m)`, `B.rect(x,y,w,h,m)`, `B.disc(cx,cy,r,m)`, `B.blob(cx,cy,rx,ry,m,wob,only)`, `B.path(pts,width,m,only)`. Matériaux `TER.M` : GRASS, DIRT, COBBLE, PLAZA, WOOD, ASPHALT, WATER, SAND, FOREST (sol de forêt, accueille `forestFill`), MEADOW (fleurs), STAIRS, DANCE, GRAVEL, BRICKP, MOSS.
- Relief : `B.heightRect(x,y,w,h,v)` / `B.heightPoly(pts,v)` (niveaux 0, 2, 4 : une marche de 2 donne une falaise de 2 tuiles), `B.stairs(x,y,w,h)` sur les lignes de falaise pour passer. Les falaises sont calculées automatiquement.
- Décor : `B.tree`, `B.pine`, `B.bush`, `B.house(tx,ty,{seed,w,wallH,b:{...},garden})`, `B.building(tx,ty,opts)` (voir `ART.building` dans `js/art/build.js` : w, wallH (≥ 76 = étage), roofD, roof tile|slate|metal|flat, roofRamp, wall plaster|brick|wood|concrete, wallColor, sign, signStyle neon|board|wood, signColor, shop, door single|double|glass|shutter, awning, windows, flowerbox, chimney, antenna, dish, extras [ac, pipes, lights, posters, graffiti, plants, vents, skylight, banner]), `B.prop(nomART, tx, ty, args, opts)`, `B.sprite(tx,ty,spr,opts)` (opts : sw/sh taille de la collision, solid:false, shadow:false, fps), `B.lampAt`, `B.poles([[x,y],...])` (poteaux + câbles), `B.string(x0,y0,x1,y1,{sag})` en **px** (guirlandes), `B.light(x,y,r,col,i,{night,flicker,move})` en px, `B.emitter({kind:'note'|'smoke'|'fire',x,y,rate})` en px, `B.decal(canvas,x,y,alpha)` en px (posé à plat sur le sol), `B.forestFill(density,kinds,pineRatio)`, `B.scatter(x,y,w,h,n,minD,fn)`.
- Vie : `B.npc({id,x,y,role:'wander'|'dancer'|'dj'|'sit'|'stand'|'browse',dir,area:[x,y,w,h],seed,bubble:'note'|'talk'|'heart'})`, `B.animal({kind:'pigeon'|'duck'|'cat',x,y,n,spread,col})`.
- Contenu : définir dans `build()` `const S = B.slots = []`, `const slot = (node, kinds, ent, tags) => S.push({node,kinds,ent,tags})` et `B.npcSlots = []` (voir l'exemple). Chaque objet du décor qui doit porter un élément reçoit un `slot(node, ['concept'|'ressource'|'experience'|'defi'|'jeu'|'objet'|'secret', ...], ent, ['mots', 'clés'])` : les concepts rédigés (`content/musique.js`) sont placés sur l'objet dont les mots-clés correspondent à leur champ `prop`. Prévoir par nœud au moins : 1 `jeu`, 1 `defi`, 2 `experience`, 2 `ressource`, 7 `concept`, 1 `objet` (coffre `ART.chest` ou objet), 1 `secret`, 2 à 3 `npcSlot`. Ce qui n'a pas d'emplacement est posé au hasard dans le quartier sur une plaque : à éviter.
- Quartiers : `B.zone({x,y,w,h,name,node})` (nom = `UCONTENT.<planète>.regions.<branche>.districts[node].name`). Chaque nœud a un quartier.
- Passages gardés : `B.gates.push({ req: '<parent qui doit être Compris>', opens: '<nœud derrière>', x, y, kind: 'h'|'v', len, label })` à l'unique entrée d'un quartier de palier ≥ 3. Bloquer les autres accès (haies, falaises, eau, bâtiments).
- Sorties : `R.exits.push({ x, y, w, h, to: '<id région voisine>' | 'planete', label })` au bord de la carte, au bout d'un chemin. `R.spawn = { x, y }` en px. `R.music = { x, y, r }` en px si la région a une source de musique.

## Accessoires disponibles (`ART.*`)

speaker(size), speakerStack, djBooth({w,color,label,laptop}), crate(seed), vinylRack(seed,w), lamp, bench, picnic, cafeTable(col), foodTruck(col,label), van(col), car(col,seed), scooter(col), bike(col), metronome (frames), fountain (frames), signpost([labels]), noticeBoard(seed), chalkboard, sandwichBoard(txt), arcade(col), jukebox, vending(col), boombox, headphoneStatue, trash, hydrant, barrel, pot(seed), flightCase(seed), cableReel, phoneBooth, fence(len,'wood'|'metal'), bollard, antenna, tent(col), waterTower, press, campfire (tableau {cv,glow}), train(col), rails(lenPx) (décalque), rope/ropeV, telescope, posterWall(seed,w), flowerBed(col,r) (décalque), chest(col), plaque(col), manhole (décalque), stall(col), mailbox(col), morris(seed), laundry(seed), busStop, waterfall(h,w) (frames), camelotWheel(R) (décalque), vegPatch(w,h,seed) (décalque), puddle(seed) (décalque), pole, rock(seed,r), stump(seed), tuft(seed,tall), flowerPatch(seed,col).

Nouveaux accessoires : dans `js/art/props-<branche>.js` uniquement, avec les mêmes outils (`PX.buf`, `PX.RAMPS`, `PX.rampFrom`, `ART.box`, contour `b.outline(PX.INK, {sides:'lrb'})`, `PX.cached`). Rendu visé : Eastward (vue 3/4, objets patinés et chargés de détails, ombres indigo, lumières crème).

## Vérifier

- `node tools/overview.js /chemin/ov.png musique-<branche>` : carte entière + statistiques d'éléments par type (carrés de couleur au-dessus des porteurs).
- `node tools/play.js /chemin/p.png "region=musique-<branche>&hour=17&at=X,Y" phone` (ou `desktop`) : capture en jeu. `&admin=1` ouvre tous les passages. `hour=22` pour la nuit.
- Aucune erreur dans la console (`PAGEERROR`).

## Planète Trail

Région de référence : `js/regions/trail-terrain.js` (Massif des Mille Sentiers : relief en terrasses 0/2/4/6/8, chaque palier de l'arbre plus haut, passages gardés aux escaliers).

- Matériaux en plus : SNOW, SCREE (éboulis), ROCK (roche affleurante), TRACK (piste en cendrée avec couloirs), MUD.
- Arbres : `B.pine(tx, ty, { h, kind })` (conifères), `B.forestFill(density, kinds, pineRatio)`.
- Vie : `B.npc({ role: 'run', route: [[x,y],...], speed })` (coureurs qui bouclent un itinéraire), `B.animal({ kind: 'cow' })`.
- Guirlandes : `B.string(x0,y0,x1,y1,{ tape: true })` = rubalise rouge et blanche ; `{ bibs: true, cols: [...] }` = guirlande de dossards.
- Murs de bâtiment : `wall: 'stone'` (refuges, chalets en pierre).
- Accessoires (`js/art/props-trail.js`) : startArch(label, 'wood'|'gonflable', col, w), aidTent(col,label), trailPost(cols), markRock(seed), cairn(seed), hikeSign([[dest, temps],...]), summitCross, orientTable, windsock (frames), bigClock(label) (tableau {cv,glow}), logPile(seed), fallenTree, glacier(w) (décalque), hammock, rig (portique), waterWheel (frames), minuteStone(n), bell, stretcher, mannequin(col), bigBoot, vestPile, tribune(w), calendarBoard, soupPot (tableau {cv,glow}), fountainStone (frames), flag(col, txt), lanternPost(col), owlStump (frames), magnifier, instrument('baro'|'thermo'|'alti'), handrail(len), pastureGate, cow.
- Mini-jeux Trail : pace-estimate, pack-bag, fuel-plan, contour-read, plan-builder, tap-tempo (cadence).
