/* Articles « J'en veux plus ! » · Plateau des Platines (musique-mixer) */
window.UARTICLES = window.UARTICLES || {};

UARTICLES['c-mixer-voies'] = {
  sections: [
    { h: "Suis le chemin du son", text: "Le son d’une platine entre dans le mixeur par une voie. Il traverse ensuite chaque réglage, de haut en bas. D’abord le gain, puis l’égaliseur, puis le fader de voie. Ensuite le crossfader, et enfin le master. Chaque étape modifie le son avant de le passer à la suivante. Si tu connais ce trajet, tu sais toujours où agir quand quelque chose cloche.",
      visual: { type: "flow", items: ["Platine", "Gain", "Égaliseur", "Fader de voie", "Crossfader", "Master"] } },
    { h: "Pourquoi deux voies ?", text: "Mixer, c’est faire jouer deux morceaux en même temps. Il faut donc deux colonnes identiques, une par morceau. Pendant que la salle écoute l’une, tu prépares l’autre en secret. Les mixeurs de club ont souvent quatre voies. Le principe reste le même : chaque colonne travaille seule, puis tout se rejoint au master.",
      visual: { type: "compare", a: { label: "Voie en cours", items: ["Joue pour la salle", "Fader ouvert"] }, b: { label: "Voie suivante", items: ["Écoutée au casque", "Fader fermé"] } } },
    { h: "Fader de voie ou master ?", text: "Le fader de voie dose un seul morceau. Le master règle le volume total envoyé aux enceintes. Erreur fréquente : monter le master quand un morceau semble trop faible. Mieux vaut corriger le gain de cette voie. Le master se règle en début de soirée, puis on n’y touche presque plus.",
      visual: { type: "table", head: ["Réglage", "Agit sur", "Quand y toucher"], rows: [["Gain", "Une voie", "Avant d’ouvrir"], ["Fader de voie", "Une voie", "Pendant le mix"], ["Master", "Tout le son", "Rarement"]] } },
    { h: "Astuce : pars du neutre", text: "Avant de commencer, remets chaque voie à zéro. Égaliseur au centre, faders baissés, crossfader au milieu. Ce point de départ évite les mauvaises surprises : des graves coupés et oubliés, ou un fader resté ouvert sur un morceau que tu n’as pas encore préparé.",
      visual: { type: "pixel", art: "djBooth", caption: "Tout au neutre avant le premier morceau" } }
  ]
};

UARTICLES['c-mixer-gain'] = {
  sections: [
    { h: "Pourquoi régler le gain d’abord", text: "Deux morceaux n’ont presque jamais le même volume d’origine. Un vieux disque peut sembler plus faible qu’un titre récent. Sans réglage, la salle entend un trou ou un coup de volume à chaque transition. Le gain corrige cet écart dès l’entrée. Ensuite, tes deux faders peuvent travailler à la même hauteur.",
      visual: { type: "beforeafter", before: { label: "Gain non réglé", items: ["Morceau A fort", "Morceau B faible", "Saut de volume"] }, after: { label: "Gain réglé", items: ["A et B égaux", "Transition invisible"] } } },
    { h: "Lire les VU-mètres", text: "Les VU-mètres sont les colonnes de petites lumières. Vert : tout va bien. Orange : tu approches de la limite. Rouge : le signal sature. Vise le haut du vert, avec quelques pics dans l’orange sur les kicks. Regarde l’afficheur de la voie que tu prépares, pas seulement celui du master.",
      visual: { type: "gauge", min: -20, max: 6, value: 0, unit: "dB", label: "Niveau visé", zones: [{ to: 0, label: "Vert" }, { to: 3, label: "Orange" }, { to: 6, label: "Rouge" }] } },
    { h: "La méthode pas à pas", text: "Appuie sur Cue pour la nouvelle voie, fader encore fermé. Lance le morceau sur un passage chargé, avec le kick. Tourne le gain jusqu’à ce que son VU-mètre ressemble à celui de la voie qui joue. Vérifie ensuite à l’oreille, dans le casque. Seulement après, ouvre le fader.",
      visual: { type: "steps", items: ["Cue sur la voie", "Passage chargé", "Comparer les VU-mètres", "Vérifier au casque", "Ouvrir le fader"] } },
    { h: "Erreurs fréquentes", text: "Régler le gain sur une intro calme, puis découvrir un refrain qui sature. Rester dans le rouge parce que « ça tape plus ». En réalité, un son saturé a ses sommets écrasés. Il devient dur, plat, et fatigue vite les oreilles du public. Si la salle manque de volume, parles-en au responsable du son.",
      visual: { type: "wave", shape: "sine", vs: "square", label: "Son propre, puis son saturé aux sommets écrasés" } }
  ]
};

UARTICLES['c-mixer-crossfader'] = {
  sections: [
    { h: "Comment il marche", text: "Tout à gauche, tu n’entends que la voie de gauche. Tout à droite, seulement celle de droite. Entre les deux, un mélange. La « courbe » décide comment ce mélange évolue. Avec une courbe douce, le son glisse lentement d’un morceau à l’autre. Avec une courbe sèche, il bascule presque d’un coup.",
      visual: { type: "curve", points: [[0, 0], [20, 30], [40, 55], [50, 65], [60, 75], [80, 90], [100, 100]], xLabel: "Position du crossfader", yLabel: "Volume de la voie droite", marks: [{ x: 50, label: "Centre" }] } },
    { h: "Faders de voie ou crossfader ?", text: "En house ou en techno, beaucoup laissent le crossfader au centre. Ils mixent avec les faders verticaux, un par voie. C’est plus précis pour les longues transitions. En hip-hop et en scratch, le crossfader est roi. Il permet des coupures très rapides d’une main, pendant que l’autre bouge le disque.",
      visual: { type: "compare", a: { label: "Faders de voie", items: ["Transitions longues", "House, techno"] }, b: { label: "Crossfader", items: ["Coupures rapides", "Hip-hop, scratch"] } } },
    { h: "Le scratch, en rythme", text: "Pour scratcher, on ouvre et ferme le son très vite. Le crossfader à courbe sèche permet exactement ça. Chaque petit coup de curseur laisse passer un bout de son. Placées en rythme, ces ouvertures dessinent des motifs, comme une batterie. Commence lentement, sur un tempo calme, puis accélère.",
      visual: { type: "pattern", bpm: 90, rows: [{ label: "Kick", steps: "x.......x.x....." }, { label: "Son ouvert", steps: "x.x...x.x.x...x." }] } },
    { h: "Erreur et astuce", text: "Erreur fréquente : laisser le crossfader d’un côté, puis lancer un morceau sur l’autre voie. Résultat : silence total dans la salle. Avant chaque session, vérifie sa position et sa courbe. Astuce : certains mixeurs de scratch ont un inverseur, souvent appelé « hamster ». Il échange la gauche et la droite, selon tes habitudes.",
      visual: { type: "steps", items: ["Vérifier la position", "Choisir la courbe", "Tester les deux côtés"] } }
  ]
};

UARTICLES['c-mixer-cue'] = {
  sections: [
    { h: "Pourquoi écouter en secret", text: "La salle ne doit entendre que le résultat. Toutes tes préparations se font au casque : trouver le bon passage, régler le gain, caler le tempo. Sans pré-écoute, le public entendrait chacun de tes essais. Le cue, c’est ton atelier caché derrière le rideau. Tu peux y rater, recommencer, tâtonner : personne ne le saura. Seul le résultat final sortira dans les enceintes.",
      visual: { type: "flow", items: ["Préparer au casque", "Caler le tempo", "Ouvrir le fader", "La salle entend"] } },
    { h: "Le bouton Cue/Master", text: "Ce bouton dose ce que tu entends dans le casque. Tout côté Cue : seulement le morceau en préparation. Tout côté Master : le même son que la salle. Au milieu : les deux mélangés. Beaucoup de DJ le gardent côté Cue, et comparent avec la salle grâce à l’oreille restée libre.",
      visual: { type: "scale", min: 0, max: 100, unit: "", marks: [{ v: 0, label: "Cue seul" }, { v: 50, label: "Mélange" }, { v: 100, label: "Master seul" }] } },
    { h: "Une oreille dedans, une dehors", text: "C’est la posture la plus courante. Le casque couvre une oreille, l’autre écoute la salle. Ton cerveau compare les deux et repère les décalages. Au début, c’est déroutant. Entraîne-toi chez toi, à petit volume. Certains mixeurs proposent aussi un mode « split » : pré-écoute dans une oreille, master dans l’autre.",
      visual: { type: "compare", a: { label: "Oreille au casque", items: ["Prochain morceau", "Réglages secrets"] }, b: { label: "Oreille libre", items: ["Son de la salle", "Ce que vit le public"] } } },
    { h: "Les erreurs qui trahissent", text: "Croire que la salle entend ce que tu entends au casque. Ouvrir le fader avant d’avoir réglé le gain. Laisser le prochain morceau en attente au mauvais endroit, en plein milieu d’une phrase. Avant d’ouvrir, pose-toi une question : « Ai-je vraiment écouté ce passage au casque ? »",
      visual: { type: "pixel", art: "headphoneStatue", caption: "Tout se prépare d’abord au casque" } }
  ]
};

UARTICLES['c-mixer-transition'] = {
  sections: [
    { h: "Le cœur du métier", text: "Pour les danseurs, une soirée est une seule longue musique. Chaque transition en est une couture. Si elle se voit trop, la piste hésite et certains s’arrêtent. Si elle est réussie, personne ne la remarque, ou bien la salle s’enflamme. Le but n’est pas la technique pour elle-même : c’est garder l’énergie.",
      visual: { type: "curve", points: [[0, 55], [20, 60], [40, 66], [50, 68], [60, 72], [80, 78], [100, 84]], xLabel: "Temps", yLabel: "Énergie de la salle", marks: [{ x: 50, label: "Transition" }] } },
    { h: "Trois styles de base", text: "La coupe : sur un premier temps, tu passes d’un morceau à l’autre d’un seul geste. Le fondu : tu montes l’un pendant que tu baisses l’autre, sur quelques mesures. Le long mélange : les deux jouent ensemble une minute ou plus, et tu échanges les basses. Chaque style a son moment.",
      visual: { type: "table", head: ["Style", "Durée", "Idéal pour"], rows: [["La coupe", "Un instant", "Changer d’ambiance"], ["Le fondu", "Quelques mesures", "Morceaux proches"], ["Le long mélange", "Une minute ou plus", "House, techno"]] } },
    { h: "Une transition longue, en pratique", text: "Fais entrer le nouveau morceau au début d’une phrase, graves coupés. Laisse les deux tourner ensemble pendant 16 mesures. Puis, sur un premier temps, coupe les graves de l’ancien et rends ceux du nouveau. Enfin, baisse doucement l’ancien morceau avant qu’il ne se termine.",
      visual: { type: "flow", items: ["Entrée sans graves", "16 mesures ensemble", "Échange des graves", "Sortie de l’ancien"] } },
    { h: "Erreurs fréquentes", text: "Attendre la toute fin d’un morceau pour préparer le suivant : tu n’as plus le temps. Superposer deux voix qui chantent en même temps. Faire toutes les transitions de la même façon toute la soirée. Astuce : écoute des sets enregistrés et essaie de repérer où chaque morceau commence. Note ce qui te plaît : la durée, le moment choisi, ce que le DJ coupe ou garde. Puis essaie de le refaire chez toi.",
      visual: { type: "beforeafter", before: { label: "Transition ratée", items: ["Préparée trop tard", "Deux voix mêlées", "Graves doublés"] }, after: { label: "Transition réussie", items: ["Préparée tôt", "Une voix à la fois", "Une seule basse"] } } }
  ]
};

UARTICLES['c-mixer-eq'] = {
  sections: [
    { h: "Trois bandes, trois familles", text: "Le bouton Low agit sur les graves : kick et ligne de basse. Le bouton Mid règle les médiums : voix, synthés, guitares. Le bouton High touche les aigus : hi-hats, cymbales, souffle. Tourner vers la gauche retire du son dans cette zone, vers la droite en ajoute. Au milieu, le son reste tel quel.",
      visual: { type: "table", head: ["Bouton", "Zone", "On y entend"], rows: [["Low", "Graves", "Kick, basse"], ["Mid", "Médiums", "Voix, synthés"], ["High", "Aigus", "Hi-hats, cymbales"]] } },
    { h: "Couper plutôt qu’ajouter", text: "Deux morceaux ensemble, c’est deux fois plus de son. L’égaliseur sert d’abord à faire de la place. On baisse ce qui encombre plutôt que de pousser ce qui manque. Monter un bouton au maximum peut même faire saturer la voie. Pense comme un sculpteur : tu enlèves de la matière.",
      visual: { type: "beforeafter", before: { label: "Tout monté", items: ["Son confus", "Risque de saturation"] }, after: { label: "On creuse", items: ["Son clair", "Chaque morceau a sa place"] } } },
    { h: "L’échange des basses", text: "C’est la technique la plus courante en house et en techno. Le nouveau morceau entre avec Low coupé : les deux kicks ne se doublent pas. Au bon moment, souvent un début de phrase, tu coupes Low sur l’ancien et tu le rouvres sur le nouveau. Les deux gestes se font ensemble, sur un premier temps.",
      visual: { type: "pattern", bpm: 124, rows: [{ label: "Graves ancien", steps: "x...x..........." }, { label: "Graves nouveau", steps: "........x...x..." }, { label: "Hi-hat nouveau", steps: "..x...x...x...x." }] } },
    { h: "Les filtres, cousins de l’EQ", text: "Beaucoup de mixeurs ont un bouton de filtre par voie. D’un côté, il retire progressivement les graves. De l’autre, il retire les aigus. Le son semble alors s’éloigner ou passer derrière un mur. C’est pratique pour faire entrer ou sortir un morceau en douceur. N’en abuse pas : la salle finit par s’en lasser.",
      visual: { type: "compare", a: { label: "Passe-haut", items: ["Garde les aigus", "Son fin, léger"] }, b: { label: "Passe-bas", items: ["Garde les graves", "Son étouffé"] } } }
  ]
};

UARTICLES['c-mixer-casque-fort'] = {
  sections: [
    { h: "Un piège qui se referme", text: "En cabine, la musique de la salle est déjà forte. Pour entendre ton casque par-dessus, tu montes son volume. Puis la salle monte aussi, et tu remontes encore. Au fil des heures, tes oreilles fatiguent. Le son te paraît alors plus terne, et tu as envie de pousser encore.",
      visual: { type: "flow", items: ["Salle forte", "Casque monté", "Oreilles fatiguées", "Encore plus fort"], loop: true } },
    { h: "Le décibel, une échelle trompeuse", text: "Le décibel ne monte pas comme une règle graduée. Chaque fois que tu ajoutes 3 dB, l’énergie sonore double. Donc 100 dB, ce n’est pas « un peu plus » que 90 : c’est dix fois plus d’énergie. Le danger dépend à la fois du niveau et de la durée d’écoute.",
      visual: { type: "scale", min: 40, max: 120, unit: "dB", marks: [{ v: 60, label: "Conversation" }, { v: 85, label: "Risque sur la durée" }, { v: 100, label: "Club" }, { v: 120, label: "Douleur" }] } },
    { h: "Les bons réflexes", text: "Demande un retour de scène bien réglé : c’est lui qui doit te donner le son de la salle, pas le casque. Garde le casque au minimum utile. Porte des bouchons filtrants : ils baissent le volume sans étouffer les aigus. Et retire le casque dès que tu n’en as plus besoin.",
      visual: { type: "steps", items: ["Régler le retour", "Casque au minimum", "Bouchons filtrants", "Casque retiré entre deux mix"] } },
    { h: "Les signaux d’alerte", text: "Après une soirée, un sifflement dans les oreilles ? Ou l’impression d’avoir du coton dedans ? C’est un avertissement. Si le sifflement dure ou revient souvent, consulte un médecin ORL. Les cellules de l’oreille interne détruites ne repoussent pas : mieux vaut protéger que réparer. Pense aussi au repos : laisse tes oreilles au calme le lendemain d’une longue soirée.",
      visual: { type: "compare", a: { label: "Avertissement", items: ["Sifflement bref", "Oreilles cotonneuses"] }, b: { label: "Va voir un ORL", items: ["Sifflement qui dure", "Sifflement qui revient"] } } }
  ]
};

UARTICLES['c-mixer-bpm'] = {
  sections: [
    { h: "Ce que le tempo raconte", text: "Chaque style a sa vitesse habituelle. Le hip-hop tourne souvent entre 85 et 100 BPM. La house vit autour de 120 à 128. La techno va souvent de 125 à 140, parfois plus. La drum and bass file vers 170. Ces repères t’aident à ranger tes morceaux et à prévoir l’énergie.",
      visual: { type: "table", head: ["Style", "Tempo habituel"], rows: [["Hip-hop", "85 à 100 BPM"], ["House", "120 à 128 BPM"], ["Techno", "125 à 140 BPM et plus"], ["Drum and bass", "Vers 170 BPM"]] } },
    { h: "Sens la différence", text: "À 120 BPM, tu entends deux kicks par seconde : un pas tranquille. À 140, ça presse déjà. Tape du pied sur un morceau, puis sur un autre : ton corps sent l’écart avant ta tête. Un écart de quelques BPM passe inaperçu seul, mais il fait vite galoper deux kicks joués ensemble.",
      visual: { type: "metronome", bpm: 120, label: "120 BPM : deux kicks par seconde" } },
    { h: "Compter plus juste", text: "La méthode des 15 secondes donne une bonne estimation. Mais si tu rates un seul kick, ton résultat se trompe de 4 BPM. Compte plutôt sur 30 secondes et multiplie par 2 : l’erreur tombe à 2 BPM. Plus tu comptes longtemps, plus tu es précis.",
      visual: { type: "compare", a: { label: "Sur 15 secondes", items: ["Multiplier par 4", "Un kick raté : 4 BPM d’écart"] }, b: { label: "Sur 30 secondes", items: ["Multiplier par 2", "Un kick raté : 2 BPM d’écart"] } } },
    { h: "Moitié et double", text: "Un morceau à 87 BPM peut se mixer avec un morceau à 174. Quand le premier joue un kick, l’autre en joue deux, et tout reste calé. C’est une façon de passer d’un style lent à un style rapide. Attention : le logiciel affiche parfois la moitié ou le double du vrai tempo. Vérifie à l’oreille.",
      visual: { type: "pattern", bpm: 174, rows: [{ label: "Morceau à 174", steps: "x...x...x...x..." }, { label: "Morceau à 87", steps: "x.......x......." }] } }
  ]
};

UARTICLES['c-mixer-pitch'] = {
  sections: [
    { h: "Pourquoi ce petit curseur", text: "Deux morceaux n’ont presque jamais le même tempo. Le pitch corrige l’écart. Avec ±8 %, un morceau à 125 BPM peut aller d’environ 115 à 135 BPM. Ça suffit pour enchaîner la plupart des morceaux d’un même style. Certaines platines et lecteurs offrent des plages plus larges pour les grands écarts.",
      visual: { type: "scale", min: 115, max: 135, unit: "BPM", marks: [{ v: 115, label: "−8 %" }, { v: 125, label: "Original" }, { v: 135, label: "+8 %" }] } },
    { h: "Le calcul de tête", text: "Autour de 125 BPM, 1 % vaut à peu près 1,25 BPM. Tu veux passer de 124 à 128 BPM ? Il te faut environ +3,2 %. Pas besoin d’être précis au centième : tu règles à peu près, puis tu affines à l’oreille en écoutant les kicks.",
      visual: { type: "table", head: ["Tempo d’origine", "Pitch", "Résultat"], rows: [["125 BPM", "+1 %", "126,25 BPM"], ["124 BPM", "+3,2 %", "≈ 128 BPM"], ["128 BPM", "−2 %", "≈ 125,4 BPM"]] } },
    { h: "Toucher en douceur", text: "Bouge le pitch par petites touches, jamais d’un grand coup. Un saut brusque s’entend, surtout sur le morceau que la salle écoute. Écoute le galop des kicks au casque : s’il ralentit, tu te rapproches du bon tempo. Quand il ne bouge plus, les tempos sont égaux. Il reste à aligner les kicks, avec le jog ou le bord du plateau.",
      visual: { type: "steps", items: ["Écouter le galop", "Petite touche de pitch", "Le galop ralentit ?", "Aligner les kicks"] } },
    { h: "Et la note ?", text: "Sur un vinyle, accélérer fait aussi monter le son, comme une voix de dessin animé. Vers +6 %, la note monte déjà d’environ un demi-ton. Beaucoup de lecteurs modernes ont un key lock, qui garde la note d’origine. Sans lui, deux morceaux qui s’accordaient bien peuvent se mettre à frotter.",
      visual: { type: "beforeafter", before: { label: "Sans key lock", items: ["Plus rapide", "Note plus haute"] }, after: { label: "Avec key lock", items: ["Plus rapide", "Même note"] } } }
  ]
};

UARTICLES['c-mixer-premier-temps'] = {
  sections: [
    { h: "Trouver le « un » à l’oreille", text: "Le premier temps est souvent marqué par un événement : une cymbale qui éclate, une basse qui entre, une voix qui commence. Compte « un, deux, trois, quatre » en suivant les kicks. Si les changements tombent toujours sur ton « trois », recommence : ton « un » est mal placé.",
      visual: { type: "pattern", bpm: 124, rows: [{ label: "Kick", steps: "x...x...x...x..." }, { label: "Cymbale", steps: "x..............." }, { label: "Hi-hat", steps: "..x...x...x...x." }] } },
    { h: "Pourquoi c’est si important", text: "Deux morceaux peuvent avoir des kicks parfaitement calés, mais des mesures décalées. Leurs changements tombent alors au mauvais moment. Le refrain du nouveau morceau arrive au milieu d’une mesure de l’ancien. Le public ne sait pas dire pourquoi, mais il sent que ça accroche.",
      visual: { type: "compare", a: { label: "« Un » sur « un »", items: ["Changements ensemble", "Mix naturel"] }, b: { label: "« Un » sur « trois »", items: ["Kicks calés", "Structure bancale"] } } },
    { h: "Lâcher au bon moment", text: "Place un repère, appelé point cue, sur le premier kick d’une mesure. Garde le morceau en attente. Écoute l’autre morceau et compte. Sur le « un » suivant, lâche le disque ou appuie sur Play. Si tu pars en avance ou en retard, corrige aussitôt avec le jog ou le bord du plateau.",
      visual: { type: "metronome", bpm: 124, beats: 4, label: "Lâche pile sur le UN" } },
    { h: "Entraîne ton oreille", text: "Lance un morceau et tape dans tes mains sur chaque « un », pendant une minute entière. Puis recommence sans regarder l’écran. Quand c’est facile, essaie avec des morceaux qui commencent sans kick : c’est plus dur, et c’est là que ton oreille progresse le plus. Dernier défi : trouver le « un » d’un morceau lancé au hasard, en moins de huit temps.",
      visual: { type: "steps", items: ["Taper sur le UN", "Sans regarder l’écran", "Intros sans kick"] } }
  ]
};

UARTICLES['c-mixer-galop'] = {
  sections: [
    { h: "D’où vient le galop", text: "Quand deux kicks tombent presque ensemble, ton oreille entend « ta-dam » au lieu d’un seul coup. On dirait un cheval au galop. Ce bruit te donne une information précieuse : les kicks ne sont pas alignés. Avec l’habitude, tu sauras même lequel des deux arrive en premier.",
      visual: { type: "pattern", bpm: 124, rows: [{ label: "Kick A", steps: "x...x...x...x..." }, { label: "Kick B décalé", steps: ".x...x...x...x.." }] } },
    { h: "Deux problèmes, deux gestes", text: "Si le galop reste stable, les tempos sont égaux : seule la position est décalée. Un petit coup de jog suffit. Si le galop change, accélère ou ralentit, les tempos sont différents. Il faut alors toucher au pitch. Corriger la position sans régler le tempo ne sert à rien : le galop revient vite. Commence donc toujours par le tempo, puis la position.",
      visual: { type: "table", head: ["Tu entends", "Le problème", "Le geste"], rows: [["Galop stable", "Position décalée", "Jog ou plateau"], ["Galop qui change", "Tempos différents", "Fader de pitch"]] } },
    { h: "Lequel est en avance ?", text: "Astuce : freine très légèrement le morceau que tu prépares. Si le galop empire, il était en retard : pousse-le plutôt. Si le galop diminue, il était en avance : continue. Tu as ta réponse en une seconde. Avec l’entraînement, tu n’auras plus besoin de tester.",
      visual: { type: "flow", items: ["Freiner un peu", "Écouter le galop", "Pire : pousser", "Mieux : continuer"] } },
    { h: "Erreurs fréquentes", text: "Corriger trop fort : le kick passe de l’autre côté, et le galop revient. Corriger en regardant l’écran plutôt qu’en écoutant. Ou ouvrir le fader pendant que ça galope encore : la salle entend un pas de danse qui boite. Règle d’or : tant que ça galope au casque, le fader reste fermé.",
      visual: { type: "beforeafter", before: { label: "Ça galope", items: ["Ta-dam, ta-dam", "Fader fermé"] }, after: { label: "C’est calé", items: ["Un seul coup", "Fader ouvert"] } } }
  ]
};

UARTICLES['c-mixer-sync'] = {
  sections: [
    { h: "Ce que fait vraiment Sync", text: "Le logiciel analyse chaque morceau. Il en déduit le tempo et pose une grille : un trait sur chaque temps. Quand tu appuies sur Sync, il copie le tempo de l’autre platine. Souvent, il aligne aussi les grilles. Si la grille est juste, les kicks tombent ensemble. Sinon, Sync cale proprement… une erreur.",
      visual: { type: "flow", items: ["Analyse", "Tempo et grille", "Sync", "Kicks alignés ?"] } },
    { h: "Quand la grille se trompe", text: "Les morceaux joués par de vrais batteurs ont souvent un tempo qui varie un peu. L’analyse a du mal à les suivre. Une intro sans kick peut aussi la tromper. La grille se retrouve alors décalée. Vérifie qu’un trait tombe bien sur chaque kick, surtout le premier, et corrige-la si besoin.",
      visual: { type: "beforeafter", before: { label: "Grille fausse", items: ["Trait à côté du kick", "Galop malgré Sync"] }, after: { label: "Grille corrigée", items: ["Trait sur le kick", "Mix propre"] } } },
    { h: "Ce que Sync te laisse", text: "Sync n’est pas de la triche. Il libère tes mains et ta tête pour le reste : choisir le morceau, repérer les phrases, jouer avec l’égaliseur et les effets. Beaucoup de DJ s’en servent. Ce qui compte, c’est le résultat dans la salle, et ce que tu fais du temps gagné.",
      visual: { type: "compare", a: { label: "Sync s’occupe de", items: ["Caler les tempos", "Aligner les grilles"] }, b: { label: "Toi, tu gères", items: ["Le choix des morceaux", "Les phrases et l’égaliseur"] } } },
    { h: "Garde la main", text: "Entraîne-toi aussi sans Sync. Un jour, tu tomberas sur des platines vinyles, ou le logiciel fera une erreur. Ce jour-là, savoir caler à l’oreille te sauvera. Astuce : fais régulièrement un mix sans Sync, même court. Ton oreille reste en forme, et tu repères plus vite les erreurs de grille.",
      visual: { type: "pixel", art: "metronome", caption: "Ton oreille, le Sync de secours" } }
  ]
};

UARTICLES['c-mixer-phrase'] = {
  sections: [
    { h: "Compter en blocs", text: "Un temps, c’est un kick. Quatre temps font une mesure. Huit mesures forment souvent une phrase, et les phrases se regroupent en blocs de 16 ou 32 mesures. Beaucoup de morceaux de club sont construits ainsi : intro, montée, break, retour. Chaque partie dure en général un nombre rond de mesures.",
      visual: { type: "table", head: ["Unité", "Contient"], rows: [["Mesure", "4 temps"], ["Phrase", "Souvent 8 mesures"], ["Grand bloc", "16 ou 32 mesures"]] } },
    { h: "Un repère de temps utile", text: "À 128 BPM, 32 mesures font 128 temps : exactement une minute. Pratique pour savoir combien de temps il te reste avant le break. Plus le tempo est lent, plus une phrase dure longtemps. Repère les changements à l’oreille : un instrument entre, la batterie s’arrête, une cymbale éclate.",
      visual: { type: "metronome", bpm: 128, beats: 4, label: "128 BPM : 32 mesures en une minute" } },
    { h: "Entrer au bon moment", text: "Si ton nouveau morceau démarre au début d’une phrase de l’ancien, leurs blocs s’alignent. Quand l’un change, l’autre change aussi. La transition semble écrite à l’avance. Démarrer au milieu d’une phrase, c’est l’inverse : les changements tombent n’importe où et le mix sonne brouillon.",
      visual: { type: "curve", points: [[0, 30], [24, 32], [25, 55], [49, 60], [50, 20], [74, 40], [75, 90], [100, 90]], xLabel: "Mesures", yLabel: "Énergie", marks: [{ x: 0, label: "Intro" }, { x: 25, label: "Montée" }, { x: 50, label: "Break" }, { x: 75, label: "Retour" }] } },
    { h: "Astuce : compte sur tes doigts", text: "Plie un doigt à chaque nouvelle mesure. Au quatrième doigt, tu as fini un bloc de quatre mesures. Recommence, et compte les blocs. Certains logiciels marquent aussi les mesures sur la forme d’onde. Mais ton oreille doit rester le juge : un break peut arriver plus tôt que prévu. Certains morceaux ajoutent aussi une mesure en plus, ou en retirent une. Écoute toujours le morceau en entier avant de le jouer en soirée.",
      visual: { type: "steps", items: ["Suivre les kicks", "Un doigt par mesure", "Repérer le changement", "Lancer en début de phrase"] } }
  ]
};

UARTICLES['c-mixer-camelot'] = {
  sections: [
    { h: "Pourquoi une roue ?", text: "La musique occidentale utilise 24 tonalités : 12 majeures et 12 mineures. Leurs noms, comme « fa dièse mineur », sont durs à retenir. La roue de Camelot les remplace par un code simple. Elle les range pour que les voisines s’accordent. Pas besoin de solfège pour mixer juste.",
      visual: { type: "cycle", items: ["1B", "2B", "3B", "4B", "5B", "6B", "7B", "8B", "9B", "10B", "11B", "12B"] } },
    { h: "Lire le code", text: "Le chiffre donne la position sur l’horloge, de 1 à 12. La lettre donne le mode : A pour mineur, B pour majeur. Par exemple, 8A est la mineur et 8B do majeur. 5A est do mineur. 9B est sol majeur. Les logiciels de DJ peuvent afficher ce code à côté de chaque morceau.",
      visual: { type: "table", head: ["Code", "Tonalité", "Mode"], rows: [["8A", "La mineur", "Mineur"], ["8B", "Do majeur", "Majeur"], ["5A", "Do mineur", "Mineur"], ["9B", "Sol majeur", "Majeur"]] } },
    { h: "Le secret de l’ordre", text: "Avancer d’une heure sur la roue, c’est monter d’une quinte, comme de do à sol. Deux tonalités séparées d’une quinte partagent six notes sur sept. Voilà pourquoi les voisines s’entendent si bien. Les musiciens connaissent ce rangement depuis longtemps : c’est le cycle des quintes.",
      visual: { type: "flow", items: ["Do · 8B", "Sol · 9B", "Ré · 10B", "La · 11B"] } },
    { h: "Un outil, pas une loi", text: "Le code donne une bonne piste, pas une garantie. L’analyse automatique peut se tromper. Certains morceaux changent de tonalité en cours de route. Et parfois, un mélange « interdit » sonne très bien. Utilise la roue pour préparer ton set, puis fais confiance à ton oreille. Astuce : note la clé sur chaque morceau de ta sélection. En soirée, tu trouveras plus vite le suivant.",
      visual: { type: "compare", a: { label: "La roue t’aide à", items: ["Trier tes morceaux", "Prévoir les accords"] }, b: { label: "Ton oreille décide", items: ["Erreurs d’analyse", "Exceptions qui marchent"] } } }
  ]
};

UARTICLES['c-mixer-voisins'] = {
  sections: [
    { h: "Pourquoi ces pas marchent", text: "Sur la roue, deux cases voisines de même lettre partagent six notes sur sept. Une seule note change. Quand les deux morceaux jouent ensemble, presque tout s’accorde. La relative, elle, partage les sept notes. Rester sur la même clé est le plus sûr. Bouger d’un cran apporte un léger changement, sans fausse note.",
      visual: { type: "table", head: ["Depuis 8A", "Vers", "Notes communes"], rows: [["Même clé", "8A", "7 sur 7"], ["Un cran", "7A ou 9A", "6 sur 7"], ["Autre lettre", "8B", "7 sur 7"]] } },
    { h: "Monter ou descendre ?", text: "Beaucoup de DJ trouvent qu’avancer d’un cran, de 8A vers 9A, donne une impression d’élan. Reculer, de 8A vers 7A, semble plus posé. C’est une tendance, pas une règle stricte. Ces petits pas te permettent de faire voyager la salle tout au long du set, sans jamais choquer l’oreille.",
      visual: { type: "flow", items: ["7A", "8A", "9A", "10A"] } },
    { h: "Préparer un enchaînement", text: "Regarde la clé du morceau qui joue. Note les quatre clés compatibles : la même, les deux voisines et la relative. Dans ta sélection, cherche un morceau parmi elles. Puis vérifie aussi le tempo et l’énergie. Une clé parfaite ne sauve pas un morceau qui ne colle pas à l’ambiance.",
      visual: { type: "steps", items: ["Lire la clé", "Lister 4 clés compatibles", "Filtrer ta sélection", "Vérifier tempo et énergie"] } },
    { h: "Pour aller plus loin", text: "Certains DJ font aussi des sauts plus grands, pour créer un effet. À deux crans, les gammes partagent encore cinq notes sur sept : le changement s’entend nettement. Ces sauts sont plus risqués. Fais-les avec une transition courte, ou sur un passage sans mélodie. Maîtrise d’abord les voisins directs.",
      visual: { type: "bars", items: [{ label: "Même clé · 7/7", v: 100 }, { label: "Un cran · 6/7", v: 86 }, { label: "Deux crans · 5/7", v: 71 }] } }
  ]
};

UARTICLES['c-mixer-relative'] = {
  sections: [
    { h: "Mêmes notes, autre centre", text: "La mineur et do majeur utilisent les mêmes sept notes : do, ré, mi, fa, sol, la, si. Ce qui change, c’est la note « maison », celle où la musique revient se poser. En do majeur, c’est do. En la mineur, c’est la. Ce point d’appui change toute la couleur du morceau.",
      visual: { type: "table", head: ["Gamme", "Ses notes", "Note maison"], rows: [["Do majeur", "do ré mi fa sol la si", "Do"], ["La mineur", "la si do ré mi fa sol", "La"]] } },
    { h: "Trouver la relative", text: "La relative mineure se trouve trois demi-tons sous la note maison du majeur. Sous do, on descend : si, si bémol, la. On tombe sur la mineur. De la même façon, sol majeur a pour relative mi mineur. Sur la roue de Camelot, pas besoin de compter : garde le chiffre, change la lettre. 9B devient 9A.",
      visual: { type: "flow", items: ["Do majeur", "Trois demi-tons plus bas", "La mineur"] } },
    { h: "Changer d’humeur en douceur", text: "Passer d’une clé B à sa clé A, c’est un peu comme un nuage devant le soleil. Les notes restent les mêmes, mais l’ambiance s’assombrit. Dans l’autre sens, elle s’éclaire. Attention, « majeur joyeux, mineur triste » est un raccourci : beaucoup de morceaux de club en mineur sont très énergiques.",
      visual: { type: "beforeafter", before: { label: "Clé B", items: ["Couleur lumineuse"] }, after: { label: "Clé A", items: ["Couleur plus sombre", "Aucune fausse note"] } } },
    { h: "Pour t’entraîner", text: "Au piano ou sur une appli, joue les touches blanches en partant de do : c’est stable et lumineux. Rejoue-les en partant de la et en revenant sur la : mêmes touches, autre sensation. Ensuite, cherche deux morceaux en 8A et 8B dans ta collection, et mixe-les.",
      visual: { type: "steps", items: ["Touches blanches depuis do", "Puis depuis la", "Mixer 8A et 8B"] } }
  ]
};

UARTICLES['c-mixer-dissonance'] = {
  sections: [
    { h: "Ce qui se passe à l’oreille", text: "Quand deux notes très proches sonnent ensemble, elles se frottent. L’oreille entend une sorte de tremblement, une tension désagréable. Avec deux mélodies dans des clés éloignées, ces frottements se multiplient. Le public ne sait pas nommer le problème. Il sent juste que quelque chose sonne faux.",
      visual: { type: "wave", shape: "sine", vs: "sine", label: "Deux notes proches qui se frottent" } },
    { h: "Les clés les plus risquées", text: "Sur la roue, plus deux clés sont éloignées, moins elles ont de notes communes. Les clés opposées, à six crans l’une de l’autre, en partagent très peu. Exemple : 8B, do majeur, face à 2B, fa dièse majeur. Ces deux gammes n’ont que deux notes en commun sur sept.",
      visual: { type: "bars", items: [{ label: "Même clé · 7/7", v: 100 }, { label: "Un cran · 6/7", v: 86 }, { label: "Trois crans · 4/7", v: 57 }, { label: "Six crans · 2/7", v: 29 }] } },
    { h: "Si tu dois quand même enchaîner", text: "Parfois, le morceau idéal est dans une clé lointaine. Pas de panique. Fais une transition courte, une coupe nette sur un premier temps. Ou enchaîne pendant un passage sans mélodie, avec seulement la batterie. Tu peux aussi baisser les médiums du morceau qui entre : c’est là que vivent souvent les mélodies.",
      visual: { type: "steps", items: ["Transition courte", "Passage rythmique", "Médiums baissés"] } },
    { h: "Ce qui frotte vraiment", text: "Les hi-hats, les claps et la plupart des percussions n’ont pas de note bien nette. Ils supportent presque tout. Le danger vient des basses, des voix, des nappes et des accords. Avant un long mélange, écoute surtout ces éléments au casque. Si ça frotte au casque, ça frottera dans la salle. Dans le doute, garde la transition courte et laisse la mélodie du nouveau morceau arriver seule.",
      visual: { type: "compare", a: { label: "Supportent le choc", items: ["Hi-hats", "Claps", "Percussions"] }, b: { label: "Frottent vite", items: ["Basses", "Voix", "Nappes et accords"] } } }
  ]
};


UARTICLES['c-mixer-keylock'] = {
  sections: [
    { h: "Pourquoi la note bouge", text: "Quand tu accélères un morceau, chaque vibration arrive plus vite. Ton oreille entend donc une note plus aiguë. Sur une platine vinyle, c’est inévitable : vitesse et hauteur sont liées. Pousse beaucoup le pitch, le curseur de vitesse, et une voix devient nasillarde. Ralentis, et elle devient grave et pâteuse. Le key lock, appelé Master Tempo chez Pioneer, sépare les deux : il change le tempo et recalcule le son pour garder la note.", visual: { type: 'wave', shape: 'sine', label: "Plus vite, plus aigu" } },
    { h: "Quand l’activer", text: "Le key lock sert surtout quand tu mixes deux morceaux dont les clés s’accordent. Si tu accélères l’un des deux de 5 %, sans key lock il monte de presque un demi-ton, et l’accord se casse. Avec le key lock, les deux restent dans la même tonalité. Exemple : un morceau à 120 BPM calé sur un autre à 126 BPM tourne 5 % plus vite que prévu.", visual: { type: 'metronome', bpm: 126, label: "120 BPM poussé de 5 %" } },
    { h: "Le prix à payer", text: "Recalculer le son n’est pas gratuit. Quand l’écart grandit, le key lock peut créer des défauts : grosse caisse qui « bave », voix métallique, cymbales qui grésillent. Plus tu forces, plus c’est audible. Erreur fréquente : laisser le key lock toujours activé et pousser un morceau de 10 % sans réfléchir. Mieux vaut choisir des morceaux aux tempos proches.", visual: { type: 'beforeafter', before: { label: "Petit écart", items: ["Son propre", "Différence inaudible"] }, after: { label: "Gros écart", items: ["Kick qui bave", "Voix métallique"] } } },
    { h: "Astuce : l’éteindre exprès", text: "Tu peux aussi couper le key lock volontairement. Monter un morceau d’environ un demi-ton peut le faire coller à la clé du suivant. Beaucoup de logiciels proposent aussi un réglage qui change la note sans toucher au tempo. Entraîne-toi : écoute au casque le même morceau à +8 %, avec puis sans key lock. Tu sentiras vite où le son commence à souffrir.", visual: { type: 'table', head: ["Pitch", "Sans key lock", "Avec key lock"], rows: [["+2 %", "Presque pareil", "Même note"], ["+6 %", "≈ +1 demi-ton", "Même note, son retouché"], ["+12 %", "≈ +2 demi-tons", "Défauts audibles"]] } }
  ]
};

UARTICLES['c-mixer-analyse-cle'] = {
  sections: [
    { h: "Pourquoi l’analyse se trompe", text: "Le logiciel écoute les notes présentes et devine la tonalité la plus probable. Il hésite souvent entre deux clés qui partagent les mêmes notes, comme la mineur et do majeur. Il se perd aussi sur les morceaux presque sans mélodie : batterie seule, basse sur une note, bruitages. Une clé affichée reste donc une hypothèse. Si une transition sonne faux malgré des clés compatibles, doute de l’analyse.", visual: { type: 'table', head: ["Type de morceau", "Analyse"], rows: [["Accords bien clairs", "Souvent fiable"], ["Majeur ou mineur ?", "Hésitations"], ["Batterie presque seule", "Peu fiable"]] } },
    { h: "Vérifier à l’oreille", text: "Fais jouer le morceau et fredonne la note qui semble « à la maison », celle où la musique revient se poser. Cherche-la sur un clavier, même une appli de piano sur ton téléphone. Écoute ensuite l’ambiance : plutôt sombre ou tendue, c’est souvent mineur ; plutôt lumineuse, souvent majeur. Joue enfin l’accord trouvé par-dessus le morceau. S’il se fond dedans, tu tiens ta clé.", visual: { type: 'steps', items: ["Fredonner la note-repos", "La trouver au clavier", "Majeur ou mineur ?", "Jouer l’accord dessus"] } },
    { h: "La preuve par le mélange", text: "Autre méthode simple : lance deux morceaux censés être compatibles, calés au même tempo. Écoute surtout les basses et les nappes, ces sons longs et tenus. Si ça frotte, comme deux personnes qui chantent faux ensemble, une des clés est sans doute mal notée. Corrige-la dans ton logiciel : la plupart permettent de modifier la clé à la main.", visual: { type: 'compare', a: { label: "Clés vraiment compatibles", items: ["Basses qui se fondent", "Nappes douces"] }, b: { label: "Clé mal notée", items: ["Ça frotte", "Impression de fausse note"] } } },
    { h: "Astuce de rangement", text: "Une fois les clés vérifiées, note-les toutes dans la même écriture. Mélanger « Am », « 8A » et « la mineur » mène vite aux erreurs, alors que c’est la même clé. Choisis une notation et tiens-t’y. Erreur fréquente : relancer l’analyse sur toute ta bibliothèque et écraser tes corrections manuelles. Vérifie les réglages avant de cliquer.", visual: { type: 'flow', items: ["Analyse auto", "Vérif à l’oreille", "Correction", "Une seule notation"] } }
  ]
};

UARTICLES['c-mixer-platine'] = {
  sections: [
    { h: "Direct drive ou courroie", text: "Une platine fait tourner un plateau, et deux familles existent. À courroie, le moteur est sur le côté et entraîne le plateau par un élastique : c’est doux, mais lent à démarrer. En direct drive, le plateau est posé directement sur l’axe du moteur. Il atteint sa vitesse presque aussitôt et résiste quand tu le freines à la main. Pour mixer et scratcher, ça change tout.", visual: { type: 'compare', a: { label: "Courroie", items: ["Moteur sur le côté", "Démarrage lent", "Peu de force"] }, b: { label: "Direct drive", items: ["Moteur sous le plateau", "Démarrage rapide", "Résiste à la main"] } } },
    { h: "Le couple, la force du moteur", text: "Le couple, c’est la force avec laquelle le moteur entraîne le plateau. Avec beaucoup de couple, quand tu retiens le disque puis le lâches, il repart aussitôt au bon tempo : ton départ tombe pile sur le temps. Avec peu de couple, le morceau traîne une fraction de seconde et le calage est raté. À 125 BPM, un temps dure moins d’une demi-seconde.", visual: { type: 'metronome', bpm: 125, label: "Un temps ≈ 0,48 s" } },
    { h: "Les commandes à connaître", text: "Repère d’abord le pitch, le curseur qui change la vitesse, souvent de ±8 % sur une platine DJ. Le bouton start/stop lance ou arrête le plateau. Sur son bord, des petits points éclairés par une lampe servent de stroboscope : quand une rangée semble immobile, la vitesse correspond à celle indiquée. La feutrine, ou slipmat, te laisse retenir le disque pendant que le plateau tourne.", visual: { type: 'table', head: ["Commande", "Rôle"], rows: [["Pitch", "Ajuster la vitesse"], ["Start/stop", "Lancer, arrêter"], ["Points stroboscopiques", "Vérifier la vitesse"], ["Feutrine", "Retenir le disque"]] } },
    { h: "Bien l’installer", text: "Pose la platine sur un meuble stable et lourd, à l’écart des enceintes. Les vibrations des basses remontent dans le diamant et créent un grondement, qui peut s’emballer en larsen. Vérifie qu’elle est bien à plat avec un petit niveau à bulle. Erreur fréquente : installer ses platines sur une table légère, juste à côté du caisson de basses.", visual: { type: 'pixel', art: 'djBooth', caption: "Une platine stable, loin des basses" } }
  ]
};

UARTICLES['c-mixer-cellule'] = {
  sections: [
    { h: "Qui fait quoi", text: "La cellule est la petite pièce au bout du bras. Elle porte le diamant, une pointe minuscule qui suit les ondulations du sillon. En vibrant, le diamant fait produire à la cellule un signal électrique très faible. Ce signal passe par une entrée « phono » qui l’amplifie. Le bras guide le tout au-dessus du disque. Chaque réglage du bras change la façon dont le diamant touche le sillon.", visual: { type: 'flow', items: ["Sillon", "Diamant qui vibre", "Cellule", "Entrée phono"] } },
    { h: "Régler pas à pas", text: "Méthode classique sur une platine de type Technics. Mets l’antiskating à zéro. Tourne le contrepoids jusqu’à ce que le bras flotte à l’horizontale, sans monter ni descendre. Sans bouger le poids, cale sa bague graduée sur zéro. Tourne ensuite l’ensemble jusqu’à la force conseillée par le fabricant de ta cellule. Règle enfin l’antiskating sur la même valeur.", visual: { type: 'steps', items: ["Antiskating à zéro", "Bras en équilibre", "Bague graduée sur zéro", "Force du fabricant", "Antiskating identique"] } },
    { h: "Lire les symptômes", text: "Ton diamant saute dès que tu touches le disque ? L’appui est sans doute trop faible, ou la platine vibre. Il ne saute jamais, mais tes disques s’usent vite et le son s’éteint ? Tu appuies peut-être trop. Le bras file vers le centre quand tu le poses hors des morceaux ? Revois l’antiskating. Reste toujours dans la plage indiquée par le fabricant, même pour scratcher.", visual: { type: 'gauge', min: 0, max: 10, value: 5, unit: "", label: "Force d’appui", zones: [{ to: 3, label: "Trop léger : ça saute" }, { to: 7, label: "Plage du fabricant" }, { to: 10, label: "Trop lourd : ça use" }] } },
    { h: "Prendre soin du diamant", text: "Nettoie le diamant avec une petite brosse, de l’arrière vers l’avant, jamais de côté : tu pourrais tordre la tige fine qui le porte. Remets le cache de protection pour transporter la cellule. Un diamant s’use. Quand les aigus grésillent ou sifflent, il est temps de le changer. Attendre trop longtemps coûte cher : un diamant usé abîme aussi les disques qu’il lit.", visual: { type: 'beforeafter', before: { label: "Diamant neuf", items: ["Aigus nets", "Disques préservés"] }, after: { label: "Diamant usé", items: ["Aigus qui grésillent", "Sillons abîmés"] } } }
  ]
};

UARTICLES['c-mixer-vitesses'] = {
  sections: [
    { h: "Pourquoi deux vitesses", text: "Les deux vitesses courantes sont 33 ⅓ et 45 tours par minute. À 45 tours, le sillon défile plus vite sous le diamant : chaque seconde de musique occupe plus de place, ce qui laisse plus de détail et de punch. En échange, une face dure moins longtemps. Voilà pourquoi les albums tournent souvent en 33, et beaucoup de maxis de club en 45.", visual: { type: 'table', head: ["Vitesse", "Défilement", "Durée par face"], rows: [["33 ⅓ tours", "Plus lent", "Plus longue"], ["45 tours", "Plus rapide", "Plus courte"]] } },
    { h: "Une erreur que le pitch ne rattrape pas", text: "Lire un disque à la mauvaise vitesse, c’est l’erreur classique. Un 33 tours lu en 45 sonne comme un dessin animé, environ cinq demi-tons trop haut. À l’inverse, un 45 lu en 33 devient lourd et grave. Le pitch d’une platine DJ va souvent jusqu’à ±8 % : il ne peut pas compenser un écart de 35 %. Il faut changer de vitesse.", visual: { type: 'gauge', min: 0, max: 40, value: 35, unit: "%", label: "Écart entre 33 et 45 tours", zones: [{ to: 8, label: "Portée du pitch" }, { to: 40, label: "Hors de portée" }] } },
    { h: "Vérifier en trois secondes", text: "Regarde l’étiquette : on y lit souvent « 33 RPM » ou « 45 RPM », RPM voulant dire « tours par minute » en anglais. Attention, les deux faces d’un même disque n’ont pas toujours la même vitesse. Rien d’écrit ? Écoute quelques secondes au casque avant de lancer. Un kick trop aigu ou une voix trop haute trahit l’erreur.", visual: { type: 'steps', items: ["Lire l’étiquette", "Vérifier la face", "Écouter au casque", "Choisir 33 ou 45"] } },
    { h: "Astuce créative", text: "Certains DJ jouent exprès un 45 tours en 33. Le morceau ralentit et descend : un titre à 128 BPM tombe vers 95 BPM, avec un groove lourd et étrange. Essaie chez toi avec tes disques. Et pour ne plus te tromper, note au crayon sur la pochette la vitesse de chaque face et le tempo réel du morceau.", visual: { type: 'metronome', bpm: 95, label: "128 BPM en 45, lu en 33" } }
  ]
};

UARTICLES['c-mixer-maxi'] = {
  sections: [
    { h: "Pourquoi un si grand disque", text: "La musique est gravée sous forme d’ondulations. Plus le son est fort et chargé en basses, plus ces ondulations sont larges, donc plus elles prennent de place. Avec un ou deux morceaux par face sur 30 cm, celui qui grave le disque peut espacer les sillons. Résultat : un niveau plus fort et des basses plus profondes, idéales sur un gros système de club.", visual: { type: 'beforeafter', before: { label: "Album chargé", items: ["Beaucoup de morceaux", "Sillons serrés", "Niveau plus bas"] }, after: { label: "Maxi", items: ["Peu de morceaux", "Sillons espacés", "Plus de volume et de graves"] } } },
    { h: "Ce qu’on trouve dessus", text: "Un maxi propose souvent plusieurs versions d’un même titre. La version longue a une intro et une fin rythmiques, faites pour caler. Le remix donne une autre couleur. La version dub, plus dépouillée, garde surtout rythme et effets. L’instrumentale, sans voix, se superpose facilement. La pochette indique quelle version est sur quelle face, souvent notées A1, A2, B1.", visual: { type: 'table', head: ["Version", "Intérêt pour le DJ"], rows: [["Longue", "Intro facile à caler"], ["Remix", "Autre ambiance"], ["Dub", "Dépouillée, pour transitions"], ["Instrumentale", "Sans voix, à superposer"]] } },
    { h: "Lire un disque à l’œil", text: "Penche le disque sous la lumière. Le sillon n’a pas le même aspect partout : les passages calmes, comme un break, forment souvent des bandes plus lisses, différentes des passages chargés. Avec l’habitude, tu peux poser le diamant juste avant un break sans même écouter. Les DJ vinyle s’en servent pour trouver vite le bon endroit.", visual: { type: 'curve', points: [[0, 40], [15, 60], [35, 75], [45, 20], [55, 25], [65, 85], [90, 70], [100, 35]], xLabel: "Position sur le disque", yLabel: "Intensité", marks: [{ x: 50, label: "Break : bande plus lisse" }] } },
    { h: "Erreur et astuce", text: "Erreur fréquente : croire que tous les maxis sortent au même volume. Un disque avec beaucoup de musique par face est gravé moins fort. Règle le gain, le bouton de niveau d’entrée de chaque voie, à l’oreille et au vumètre avant de monter le fader. Et garde chaque maxi dans sa pochette intérieure : sans elle, la poussière s’installe vite.", visual: { type: 'pixel', art: 'vinylRack', caption: "Des maxis rangés avec leur pochette" } }
  ]
};

UARTICLES['c-mixer-digging'] = {
  sections: [
    { h: "Pourquoi fouiller", text: "Le digging, c’est chercher des disques qu’on ne trouve pas en un clic. C’est ainsi que naît une sélection personnelle, différente de celle des autres DJ. Un morceau oublié peut devenir ta signature en soirée. Et le plaisir de la chasse fait partie du jeu : disquaires, brocantes, vide-greniers, boutiques d’occasion, chaque lieu a ses surprises.", visual: { type: 'pixel', art: 'crate', caption: "Un bac, des dizaines de trésors possibles" } },
    { h: "Les indices au dos", text: "Tu ne peux pas tout écouter : apprends à trier. Un label que tu aimes déjà est une piste solide. Les crédits nomment producteurs, remixeurs et musiciens : si un nom revient sur tes disques préférés, suis-le. Le style, l’année et la durée donnent aussi des signaux. Un morceau de huit minutes sur un maxi est souvent pensé pour danser.", visual: { type: 'flow', items: ["Label connu", "Crédits", "Durée", "Écoute"] } },
    { h: "Vérifier l’état", text: "Avant d’acheter, sors le disque sous une bonne lumière. Une rayure profonde s’entend presque toujours. Regarde-le de profil : un disque voilé ondule. Sur les sites spécialisés, l’état est noté par une échelle venue de l’anglais : M pour neuf, NM pour presque neuf, puis VG+, VG, et plus bas encore. Un disque noté VG peut craquer nettement.", visual: { type: 'table', head: ["Note", "État"], rows: [["M", "Neuf, jamais joué"], ["NM", "Presque neuf"], ["VG+", "Légères traces, bon son"], ["VG", "Craquements audibles"]] } },
    { h: "Astuces de digger", text: "Fixe-toi un budget avant d’entrer, sinon les bacs t’avaleront. Prends en photo les disques qui te font hésiter, pour les écouter en ligne chez toi. Parle au disquaire : dis-lui ce que tu joues, il te sortira souvent des disques que tu n’aurais pas trouvés seul. Et reviens régulièrement : les bacs changent sans cesse.", visual: { type: 'cycle', items: ["Fouiller", "Écouter", "Noter", "Revenir"] } }
  ]
};

UARTICLES['c-mixer-timecode'] = {
  sections: [
    { h: "Le principe", text: "Un disque timecodé ne contient pas de musique, mais un signal sonore codé. Le logiciel l’écoute en continu et en déduit trois choses : la vitesse, le sens de rotation et la position du diamant. Il applique tout ça au fichier musical. Tu pousses le disque, le morceau accélère ; tu le freines, il ralentit ; tu scratches, le fichier scratche.", visual: { type: 'wave', shape: 'sine', label: "Un signal codé, pas de musique" } },
    { h: "Brancher et calibrer", text: "Il te faut une interface audio compatible avec ton logiciel. Elle reçoit le signal des platines et renvoie la musique vers la table de mixage. Parfois, elle est intégrée à la table. Lance ensuite la calibration : le logiciel vérifie que le signal arrive propre. S’il est faible ou instable, nettoie le disque et le diamant, puis vérifie le contrepoids.", visual: { type: 'steps', items: ["Platines vers l’interface", "Interface vers la table", "Lancer le logiciel", "Calibrer le signal"] } },
    { h: "Absolu ou relatif", text: "En mode absolu, la position sur le disque correspond à la position dans le morceau : poser le diamant au milieu, c’est sauter au milieu du fichier. Très naturel, mais si le diamant saute, la musique saute aussi. En mode relatif, seuls la vitesse et le sens comptent. Un saut de diamant ne coupe plus le morceau, et les repères posés à l’avance deviennent pratiques.", visual: { type: 'compare', a: { label: "Mode absolu", items: ["Comme un vrai vinyle", "Saut de diamant, saut de musique"] }, b: { label: "Mode relatif", items: ["Saut sans conséquence", "Repères utilisables"] } } },
    { h: "Erreurs fréquentes", text: "Le disque timecodé s’use comme un autre, surtout au début, là où tu poses le diamant cent fois. Quand le signal devient instable, remplace-le, et garde un disque de rechange dans ton sac. Autre réflexe : avant de jouer, coupe le wifi et les notifications de l’ordinateur. Une mise à jour lancée en plein set peut tout ralentir, voire tout figer.", visual: { type: 'beforeafter', before: { label: "Disque neuf", items: ["Signal propre", "Calage précis"] }, after: { label: "Disque usé", items: ["Signal instable", "Le morceau hoquette"] } } }
  ]
};

UARTICLES['c-mixer-soin-vinyle'] = {
  sections: [
    { h: "Pourquoi c’est fragile", text: "Un sillon est une gravure minuscule. Une poussière s’y loge, le diamant la percute : craquement. La chaleur, elle, peut déformer le disque, qui devient voilé et fait danser le bras. Ces dégâts sont souvent définitifs. À l’inverse, un disque bien traité peut sonner correctement pendant des décennies. Quelques gestes simples suffisent.", visual: { type: 'beforeafter', before: { label: "Disque négligé", items: ["Craquements", "Disque voilé", "Diamant encrassé"] }, after: { label: "Disque soigné", items: ["Son propre", "Disque bien plat", "Longue vie"] } } },
    { h: "Nettoyer sans abîmer", text: "Avant l’écoute, pose une brosse en fibre de carbone sur le disque qui tourne. Laisse-la quelques tours, puis fais-la glisser doucement vers le bord. Tu ramasses la poussière sans l’enfoncer. Pour un disque très sale, prends un liquide prévu pour les vinyles et un chiffon microfibre, en suivant le sens des sillons. Évite les produits ménagers.", visual: { type: 'steps', items: ["Disque qui tourne", "Brosse posée", "Quelques tours", "Glisser vers le bord"] } },
    { h: "Bien ranger", text: "Range tes disques debout, comme des livres, ni trop serrés ni penchés. Empilés à plat, ceux du bas portent tout le poids et finissent par se déformer. Garde-les loin d’un radiateur, du plein soleil et de l’humidité. Une pochette intérieure antistatique protège mieux qu’une simple pochette en papier. Une pochette plastique extérieure protège le carton.", visual: { type: 'table', head: ["Où ranger", "Verdict"], rows: [["Debout sur une étagère", "Idéal"], ["En pile à plat", "Déformation"], ["Près d’un radiateur", "Disque voilé"], ["Voiture en plein été", "Danger"]] } },
    { h: "Les pièges en soirée", text: "En soirée, les dangers changent : verres posés près des platines, disques laissés hors pochette, sacs en plein soleil. Remets chaque disque dans sa pochette dès qu’il a fini de jouer. Ne souffle pas dessus pour le dépoussiérer : tu y déposes de minuscules gouttes de salive. Et surveille ton diamant : sale, il abîme chaque disque qu’il lit.", visual: { type: 'pixel', art: 'crate', caption: "Chaque disque retourne dans sa pochette" } }
  ]
};

UARTICLES['c-mixer-selection'] = {
  sections: [
    { h: "Pourquoi prévoir large", text: "Tu ne sais jamais vraiment quelle salle t’attend. Plus de monde que prévu, un public différent, un DJ précédent qui a déjà joué fort : ton plan doit plier sans casser. Prévoir large, c’est te donner des portes de sortie. Le but n’est pas de tout jouer, mais d’avoir toujours le bon morceau sous la main.", visual: { type: 'compare', a: { label: "Sélection trop juste", items: ["Ordre figé", "Panique si ça coince"] }, b: { label: "Sélection large", items: ["Plusieurs chemins", "Choix selon la salle"] } } },
    { h: "Trier en tiroirs", text: "Range ta sélection en petits dossiers : par exemple « ouverture », « montée », « gros morceaux », « respiration », « fin ». Ajoute à chaque piste une note d’énergie de 1 à 5, sa clé et son tempo. En soirée, tu ne chercheras plus dans une liste interminable : tu iras droit au tiroir qui correspond au moment.", visual: { type: 'table', head: ["Dossier", "Énergie", "Quand ?"], rows: [["Ouverture", "1 à 2", "Salle qui se remplit"], ["Montée", "3", "Public qui s’échauffe"], ["Gros morceaux", "5", "Piste pleine"], ["Respiration", "2 à 3", "Faire souffler"]] } },
    { h: "Annoter chaque morceau", text: "Écoute chaque titre en entier : une voix surprise, un long passage sans rythme ou une fin brutale peuvent ruiner une transition. Pose des repères au premier temps, au break et à la fin. Note ce qui compte : une intro avec seulement la grosse caisse et le charley, c’est-à-dire la cymbale fermée, se cale facilement.", visual: { type: 'pattern', bpm: 124, rows: [{ label: "Grosse caisse", steps: 'x...x...x...x...' }, { label: "Charley", steps: '..x...x...x...x.' }] } },
    { h: "Prévoir des chemins", text: "Pense ta sélection comme une carte avec plusieurs routes. Après un morceau, prévois deux ou trois suites possibles : une qui monte, une qui garde le niveau, une qui calme. Si la salle réagit mal, tu bifurques sans paniquer. Erreur fréquente : préparer un set figé, minute par minute, et s’y accrocher alors que la piste se vide.", visual: { type: 'flow', items: ["Morceau joué", "Lire la salle", "Choisir la route", "Enchaîner"], loop: true } }
  ]
};

UARTICLES['c-mixer-energie'] = {
  sections: [
    { h: "Ce qui fait l’énergie", text: "L’énergie, c’est l’envie de danser que dégage un morceau. Le tempo compte, mais pas seul. Une basse grosse et continue, des percussions serrées, une voix qui pousse, des sons aigus brillants : tout ça fait monter la tension. À tempo égal, un morceau dépouillé paraît calme et un morceau chargé paraît intense. Note cette sensation, pas seulement le BPM.", visual: { type: 'pattern', bpm: 126, rows: [{ label: "Grosse caisse", steps: 'x...x...x...x...' }, { label: "Clap", steps: '....x.......x...' }, { label: "Charley", steps: '..x...x...x...x.' }, { label: "Percussions", steps: 'x..x..x...x..x..' }] } },
    { h: "Dessiner la courbe", text: "Imagine ton set comme une randonnée. Tu montes par paliers, tu fais des pauses, tu atteins un sommet, puis tu redescends en douceur ou tu finis sur un dernier élan. Une montée régulière laisse au public le temps de te suivre. Un pic frappe plus fort quand il suit un creux : c’est le contraste qui marque, pas le volume.", visual: { type: 'curve', points: [[0, 25], [15, 35], [30, 50], [40, 45], [55, 70], [65, 55], [80, 90], [90, 75], [100, 80]], xLabel: "Temps", yLabel: "Énergie", marks: [{ x: 40, label: "Palier" }, { x: 65, label: "Respiration" }, { x: 80, label: "Pic" }] } },
    { h: "Les trois erreurs classiques", text: "Première erreur : jouer tes meilleurs morceaux dès le début. La salle atteint vite un plafond, puis s’ennuie, car tu n’as plus rien pour monter. Deuxième : la ligne plate, tout au même niveau, qui endort. Troisième : chuter d’un coup du morceau le plus fort au plus calme. Le public le vit comme une panne.", visual: { type: 'beforeafter', before: { label: "Set mal dosé", items: ["Tubes dès le début", "Ligne plate", "Chute brutale"] }, after: { label: "Set dosé", items: ["Montée par paliers", "Respirations", "Pic mérité"] } } },
    { h: "Astuce : jouer avec les basses", text: "Pour faire varier l’énergie sans toucher au tempo, utilise l’égaliseur. Couper les basses pendant quelques mesures, puis les remettre au bon moment, relance la piste. Tu peux aussi passer d’un morceau instrumental à un morceau chanté. Après chaque soirée, note les enchaînements qui ont fait monter la salle.", visual: { type: 'gauge', min: 0, max: 10, value: 7, unit: "", label: "Énergie ressentie", zones: [{ to: 3, label: "Calme" }, { to: 7, label: "Ça danse" }, { to: 10, label: "Euphorie" }] } }
  ]
};

UARTICLES['c-mixer-creneaux'] = {
  sections: [
    { h: "Le warm-up, un vrai métier", text: "Jouer en premier n’a rien de secondaire. La salle est souvent vide : les gens arrivent, discutent, prennent un verre. Ton rôle, c’est créer une ambiance accueillante et attirer les premiers danseurs sans les épuiser. Joue plutôt des morceaux groovy, moins chargés, à un tempo modéré. Et ne joue jamais les tubes du DJ principal : c’est son moment.", visual: { type: 'metronome', bpm: 118, label: "Exemple de warm-up house" } },
    { h: "Le peak time", text: "Le peak time, c’est le cœur de la nuit : la piste est pleine et attend des moments forts. L’énergie est haute, les transitions peuvent être plus marquées, les morceaux plus intenses. Mais garde des respirations : une salle qui danse à fond sans pause finit par fatiguer. Ce créneau revient souvent au nom le plus attendu de l’affiche.", visual: { type: 'curve', points: [[0, 20], [20, 35], [35, 55], [50, 85], [60, 80], [70, 90], [85, 60], [100, 45]], xLabel: "Heure de la nuit", yLabel: "Énergie", marks: [{ x: 15, label: "Warm-up" }, { x: 55, label: "Peak time" }, { x: 90, label: "Closing" }] } },
    { h: "Le closing", text: "Le closing accompagne la fin de la nuit. Les plus motivés sont restés : ils sont souvent prêts à suivre des choix plus personnels. C’est le moment des morceaux émouvants, plus mélodiques, parfois plus lents ou inattendus. Le dernier morceau compte beaucoup : c’est celui que les gens fredonnent en rentrant. Choisis-le à l’avance.", visual: { type: 'table', head: ["Créneau", "Objectif", "Piège"], rows: [["Warm-up", "Installer l’ambiance", "Voler les tubes"], ["Peak time", "Tenir la piste pleine", "Ne jamais souffler"], ["Closing", "Finir en beauté", "Couper sec"]] } },
    { h: "S’adapter au lieu", text: "Ces rôles changent selon le lieu. Dans un bar, tu joues parfois toute la soirée seul : tu enchaînes alors les trois créneaux. En festival, tu peux avoir une heure en plein après-midi. Demande toujours ton horaire à l’organisateur, qui joue avant et après toi, et dans quel style. Ça évite aussi de jouer les mêmes morceaux qu’un autre DJ.", visual: { type: 'steps', items: ["Demander l’horaire", "Connaître le DJ d’avant", "Connaître le DJ d’après", "Adapter la sélection"] } }
  ]
};

UARTICLES['c-mixer-lire-salle'] = {
  sections: [
    { h: "Lever les yeux", text: "Un DJ ne joue pas pour lui, mais avec une salle. Ta préparation est une hypothèse ; la piste te dit si elle est juste. Lève les yeux de l’écran au moins une fois par morceau. Le DJ qui regarde la foule réagit à temps. Celui qui fixe ses platines découvre trop tard que la piste s’est vidée.", visual: { type: 'gauge', min: 0, max: 100, value: 75, unit: "%", label: "Remplissage de la piste", zones: [{ to: 30, label: "Changer de cap" }, { to: 70, label: "Ça tient" }, { to: 100, label: "Ça décolle" }] } },
    { h: "Les signaux à repérer", text: "Observe les pieds et les épaules : un public qui danse vraiment bouge tout le corps, pas seulement la tête. Regarde les visages : sourires, yeux fermés, chant en chœur. Les téléphones aussi parlent : filmer, c’est bon signe ; faire défiler son écran, beaucoup moins. Les signaux faibles se lisent sur les bords de la piste.", visual: { type: 'table', head: ["Signal", "Ce que ça veut dire"], rows: [["Tout le corps danse", "La salle est avec toi"], ["Téléphones qui filment", "Moment fort"], ["Écrans qu’on fait défiler", "Attention qui baisse"], ["Bords qui se vident", "Changer de cap"]] } },
    { h: "Ajuster sans paniquer", text: "Si la piste faiblit, ne change pas tout d’un coup. Teste une piste : un morceau un peu plus connu, plus chantant, ou une rythmique différente. Observe la réaction pendant une minute. Si ça repart, continue dans cette direction ; sinon, essaie autre chose. Ne te fie pas à une seule personne : un danseur ravi ou un râleur ne représente pas toute la salle.", visual: { type: 'flow', items: ["Observer", "Tester", "Voir la réaction", "Ajuster"], loop: true } },
    { h: "Les demandes", text: "On viendra te demander des morceaux. Écoute poliment : c’est aussi une info sur la salle. Mais tu n’es pas un juke-box. Si la demande colle à l’ambiance, garde-la pour le bon moment ; sinon, refuse gentiment. Astuce : après la soirée, note ce qui a fait danser et ce qui a vidé la piste. Ce carnet deviendra ton meilleur outil.", visual: { type: 'pixel', art: 'jukebox', caption: "Écouter les demandes, sans devenir un juke-box" } }
  ]
};

UARTICLES['c-mixer-plan-b'] = {
  sections: [
    { h: "Le pire, c’est le silence", text: "En cabine, tout peut lâcher : clé USB illisible, lecteur qui se fige, câble qui grésille, ordinateur qui plante. La panne n’est pas le vrai problème ; le silence, si. Un pro prépare ses secours à l’avance pour réagir en quelques secondes. Idéalement, le public ne remarque presque rien.", visual: { type: 'pixel', art: 'aidTent', caption: "La trousse de secours du DJ" } },
    { h: "Le sac de secours", text: "Dans ton sac : deux clés USB avec la même bibliothèque, vérifiées la veille. Ton casque, et si possible un second. Un adaptateur jack, car les cabines n’ont pas toutes la même prise : petit jack 3,5 mm ou gros jack 6,35 mm. Si tu joues en vinyle, des feutrines et un diamant de rechange. Avec un ordinateur, chargeur et câbles.", visual: { type: 'table', head: ["Matériel", "Secours"], rows: [["Clé USB", "Deuxième clé"], ["Casque", "Second casque"], ["Prise casque", "Adaptateur jack"], ["Vinyle", "Diamant, feutrines"], ["Ordinateur", "Chargeur, câbles"]] } },
    { h: "La règle d’or", text: "L’autre lecteur doit toujours avoir un morceau chargé, prêt à partir. Si celui qui joue se fige, tu lances l’autre, tu montes son fader et la musique continue. Garde aussi quelques morceaux longs, faciles à démarrer, sans intro délicate. Ils te laissent plusieurs minutes pour redémarrer un appareil ou changer un câble.", visual: { type: 'steps', items: ["Panne repérée", "Lancer l’autre lecteur", "Monter son fader", "Réparer au calme"] } },
    { h: "Avant de jouer", text: "Arrive en avance pour tester : ta clé est-elle lue ? Ton casque sort-il du son ? Les voies de la table marchent-elles toutes ? Repère où se trouvent le technicien ou l’organisateur. Erreur fréquente : découvrir le matériel au moment de jouer. Astuce : garde dans ton téléphone une liste de tes morceaux sauveteurs, ceux qui ont déjà relancé une piste.", visual: { type: 'beforeafter', before: { label: "Sans plan B", items: ["Silence", "Panique", "Piste vide"] }, after: { label: "Avec plan B", items: ["Morceau de secours", "Calme", "Piste qui danse"] } } }
  ]
};

UARTICLES['c-mixer-reecoute'] = {
  sections: [
    { h: "Pourquoi réécouter", text: "Pendant un set, tu es concentré, l’adrénaline monte, et le son des enceintes de retour, tournées vers toi, est souvent trompeur. Tu crois ta transition parfaite, mais tu ne l’as entendue qu’à moitié. L’enregistrement, lui, ne ment pas. Réécouté au calme, il te fait entendre ce que le public a vraiment entendu. C’est l’outil de progrès le plus simple.", visual: { type: 'compare', a: { label: "En cabine", items: ["Stress, adrénaline", "Son trompeur", "Attention partagée"] }, b: { label: "À la réécoute", items: ["Calme", "Son réel", "Vue d’ensemble"] } } },
    { h: "Bien enregistrer", text: "Branche un enregistreur sur la sortie Rec de la table, ou utilise la fonction d’enregistrement de ton logiciel. Surveille le niveau : si les voyants touchent le rouge, le son sature et l’enregistrement grésille. Un niveau un peu bas se corrige ensuite ; un son saturé est abîmé pour de bon. Fais un test de quelques minutes avant de jouer.", visual: { type: 'gauge', min: 0, max: 100, value: 70, unit: "%", label: "Niveau d’enregistrement", zones: [{ to: 40, label: "Trop bas" }, { to: 85, label: "Bonne zone" }, { to: 100, label: "Saturation" }] } },
    { h: "Réécouter avec méthode", text: "Réécoute le lendemain, les oreilles reposées, au casque puis sur des enceintes. Garde un carnet et note les minutes précises. Repère trois familles de problèmes : transitions ratées, volumes qui sautent, moments où l’énergie retombe sans raison. Note aussi les réussites, pour savoir les refaire.", visual: { type: 'table', head: ["Minute", "Problème", "À travailler"], rows: [["12:40", "Grosses caisses décalées", "Caler plus tôt"], ["35:10", "Creux d’énergie", "Morceau plus fort"], ["48:00", "Volume qui saute", "Surveiller le gain"]] } },
    { h: "Corriger pas à pas", text: "Ne cherche pas à tout corriger d’un coup. Choisis un ou deux défauts et travaille-les chez toi, transition par transition. Puis rejoue, réenregistre, compare. Tu verras tes progrès d’un set à l’autre. Astuce : garde tes anciens enregistrements. Dans quelques mois, les réécouter te montrera le chemin parcouru, et ça motive.", visual: { type: 'curve', points: [[0, 20], [20, 30], [40, 45], [60, 55], [80, 70], [100, 80]], xLabel: "Sets enregistrés", yLabel: "Qualité des transitions" } }
  ]
};

UARTICLES['c-mixer-passer-main'] = {
  sections: [
    { h: "Préparer la relève", text: "Une relève réussie se prépare bien avant ta dernière minute. Parle au DJ suivant dès son arrivée : à quelle heure il commence, sur quel support il joue, clé USB, vinyle ou ordinateur, et sur quelle voie il veut démarrer. S’il branche du matériel, laisse-lui la place et le temps de s’installer pendant que tu joues encore.", visual: { type: 'steps', items: ["Saluer le suivant", "Fixer l’heure", "Support et voie", "Le laisser s’installer"] } },
    { h: "Le dernier morceau", text: "Ton dernier morceau doit être un cadeau, pas un piège. Choisis-le long, avec une fin rythmique propre, sans arrêt brutal, pour que ton successeur ait le temps de caler son premier titre. Reste au niveau d’énergie du moment : ni tube final qui épuise la salle, ni chute qui la vide. Il doit pouvoir partir de là où tu es.", visual: { type: 'curve', points: [[0, 60], [30, 70], [50, 72], [70, 72], [100, 76]], xLabel: "Temps", yLabel: "Énergie", marks: [{ x: 50, label: "Relève" }] } },
    { h: "Les pièges", text: "Ne baisse pas le volume général en partant : le suivant devrait le remonter, et la salle sentirait un trou. Sur les voies que tu libères, remets les égaliseurs, les boutons graves, médiums et aigus, au neutre. Et ne retire jamais ta clé USB tant qu’un lecteur lit encore un morceau qu’elle contient : la musique pourrait s’arrêter net.", visual: { type: 'beforeafter', before: { label: "Relève ratée", items: ["Volume baissé", "Égaliseurs tordus", "Clé retirée trop tôt"] }, after: { label: "Relève propre", items: ["Niveau constant", "Égaliseurs au neutre", "Clé récupérée après"] } } },
    { h: "Partir avec élégance", text: "Une fois la main passée, range tes affaires vite, sans gêner : casque, clés, disques. Vérifie que rien ne reste dans les lecteurs. Ne débranche aucun câble sans savoir ce qu’il alimente. Un mot sympa au suivant, un signe à la salle, et tu sors. Le public retiendra une nuit fluide, sans coupure.", visual: { type: 'flow', items: ["Main passée", "Ranger ses affaires", "Vérifier les lecteurs", "Sortir"] } }
  ]
};
