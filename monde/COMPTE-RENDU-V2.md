# Proto v2 · compte rendu (12 déc. 2026)

Branche `claude/monde-proto-v2` · page publiée : https://claude.ai/code/artifact/7e547a01-fe2e-43ce-8993-ded9a812aca4 (même adresse que la v1) · compte rendu visuel : https://claude.ai/artifact/GozdMfyTBxhJNw4enBonbp · plan v0.3 : https://claude.ai/artifact/QrKHS1bZKFFYhQSH65WWJL.

## Ce qui a changé

| Consigne | v1 | v2 |
|---|---|---|
| Ne pas noyer | 5 onglets, 3 boutons, jauge de 6 lignes, légende, ~40 « ? », 5 chiffres de brouillard, notifications empilées | carte seule au départ (0 onglet si aucune expérience), onglets qui s'ouvrent un à un, jauge en une phrase, « ? » de la lisière seulement au zoom large (≤ 12 au premier écran à 375 px), une seule notification à la fois, îles non choisies « sans nom » |
| Fiche de territoire | 3 marches, 4 clés, déblocages et ponts dépliés | une « prochaine marche » et une action principale, le reste replié ; Faire, preuves, Transmettre absents tant qu'ils ne sont pas ouverts |
| Arrivée | 3 étapes, 3 à 6 expériences obligatoires, carte de révélation chargée de chiffres | 2 étapes : animal, îles qui attirent (expériences facultatives) ; le compagnon prend la main |
| Guides | une phrase à la révélation | compagnon (l'animal, un conseil d'une phrase), premiers pas jouables avec repère sur la carte (sautables), micro-présentation de chaque fonction qui s'ouvre, aides au premier usage, guide du jeu (8 chapitres visuels et interactifs), visite guidée rejouable |
| Salles | image + liste d'habitants | 15 salles vivantes : 73 objets à toucher (vers un territoire, une ressource ou une quête réelle), habitants qui parlent (140 répliques), tableau des quêtes du moment, aperçu flouté « depuis la brume » pour les salles fermées, frise des 5 paliers |
| Village | image + liste | quartiers nommés avec jauge de stade, monuments, chronique de l'île (plaisir et utilité en visuel, restitution, confiance) |
| Moi | avatar, niveaux, accessoires | « Ton chemin » (10 jalons), niveaux des îles abordées, journal de bord (vécu, appris, envies), ce que je pourrai transmettre, image de mon monde à partager (SVG et PNG), réglages et son |
| Test utilisateurs | plan seulement | dossier complet : 9 tâches, guide d'entretien par hypothèse (+ hypothèse « progressivité »), grille d'observation imprimable, mesures, synthèse |

## Ordre d'ouverture des fonctions

Carte → (1er défi) loupe et détail de la jauge → (1re expérience) Village → (2 territoires connus) lueurs → (niveau 1) Salles et clé Faire → (3 connus + 1 défi) Pour toi → (4 connus) ponts → (niveau 2) preuves et Transmettre. Le profil de démonstration ouvre tout.

## Qualité

- Moteur : 89 tests (dont 4 de progressivité). Données : 0 erreur (15 salles, 73 objets, 140 répliques vérifiés).
- Bout en bout : 35 étapes vertes à 375 et 1440 px, dont « progressivité au premier écran » (onglets, loupe, notifications, nombre de « ? », fiche à une action visible sans défiler), page publiée simulée, zéro erreur de console.
- Fluidité : 46 images par seconde en déplacement de carte, processeur mobile ralenti ×4 (v1 : 31).

## Comment tester (10 minutes)

1. Ouvrir la page, « Commencer », choisir un animal, une ou deux îles, une expérience. Observer : pas d'onglet hormis Carte et Village, un seul conseil.
2. Suivre les premiers pas : toucher le « ? » entouré, relever le défi, regarder le monde grandir ; la loupe apparaît, une carte « Nouveau » la présente.
3. Toucher une île sans nom et l'aborder.
4. Bouton « ? » : le guide ; « Rejouer le tutoriel » lance la visite guidée.
5. Réglages (dans Moi) → « Charger le profil de démonstration » : tout est ouvert ; visiter Salles (toucher les objets et les habitants), Village (chronique), Moi (chemin, journal, image à partager).

## Ce qui reste à décider (Antoine)

1. **Seuils d'ouverture** des fonctions (tableau ci-dessus, `engine/progress.js`) : à confirmer au test.
2. **Îles sans nom** : garder le mystère des îles non choisies, ou les nommer d'emblée.
3. **Compagnon** : l'animal du joueur (choix actuel) ou un habitant guide.
4. **Hypothèse « progressivité » du test** : seuil proposé (au plus 2 personnes noyées sur 8) et conservation des enregistrements (3 mois) à valider.
5. Toujours ouverts depuis la v1 : promesse, seuils de niveaux, QR et attestations simulés, quêtes 2026 passées à rafraîchir.
