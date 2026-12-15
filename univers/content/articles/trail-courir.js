/* Articles « J'en veux plus ! » · Plaine des Premières Foulées (trail-courir) */
window.UARTICLES = window.UARTICLES || {};

UARTICLES['c-courir-allure-endurance'] = {
  sections: [
    { h: "Pourquoi si lentement ?", text: "À allure facile, ton cœur et tes muscles apprennent à mieux utiliser l'oxygène. C'est la base de tout le reste. Comme l'effort reste modéré, tu récupères vite et tu peux recommencer deux jours plus tard. Courir lentement n'est donc pas de la paresse. C'est ce qui te permet d'empiler les sorties, semaine après semaine, sans te blesser ni te dégoûter.",
      visual: { type: "gauge", min: 0, max: 10, value: 3, unit: "/10", label: "Effort ressenti", zones: [{ to: 4, label: "Facile" }, { to: 7, label: "Soutenu" }, { to: 10, label: "Très dur" }] } },
    { h: "Trouver ta bonne allure", text: "Oublie la montre au début. Pars plus doucement que tu ne le crois nécessaire. Toutes les cinq minutes, fais le test : dis une phrase à voix haute, ou parle à ton partenaire. Si les mots sortent sans effort, c'est bon. Si tu dois couper ta phrase pour respirer, ralentis. Et si même le trot le plus lent te fait haleter, marche un peu : c'est permis.",
      visual: { type: "steps", items: ["Partir très doucement", "Dire une phrase", "Mots hachés ? Ralentir", "Refaire le test souvent"] } },
    { h: "L'erreur classique", text: "Beaucoup de débutants courent chaque sortie « à fond », pour sentir qu'ils travaillent. Résultat : fatigue qui s'accumule, jambes lourdes, et parfois abandon au bout de quelques semaines. Forcer n'apporte pas plus de progrès tant que la base n'est pas construite. Le bon réflexe : finir ta sortie avec l'impression que tu aurais pu continuer encore un peu.",
      visual: { type: "beforeafter", before: { label: "Toujours vite", items: ["Jambes lourdes", "Fatigue qui s'accumule", "Envie d'arrêter"] }, after: { label: "Surtout facile", items: ["Récupération rapide", "Sorties régulières", "Progrès durables"] } } },
    { h: "Astuce : accepte d'être lent", text: "Au début, ton allure facile peut te sembler ridicule, parfois proche de la marche rapide. C'est normal. Avec les semaines, tu iras plus vite pour le même effort ressenti, sans même le chercher. C'est le meilleur signe de progrès. En montée, ta vitesse baisse encore : garde le même souffle, pas la même vitesse.",
      visual: { type: "curve", points: [[0, 20], [25, 35], [50, 50], [75, 60], [100, 68]], xLabel: "Semaines", yLabel: "Vitesse au même effort" } }
  ]
};

UARTICLES['c-courir-marche-course'] = {
  sections: [
    { h: "Pourquoi ça marche", text: "Quand tu débutes, ton souffle et tes jambes saturent vite. En coupant la course par des pauses marchées, tu redescends juste assez pour repartir. Au total, tu restes plus longtemps en mouvement qu'en courant d'une traite jusqu'à l'épuisement. Et tu finis la séance avec le sourire, ce qui donne envie de revenir. C'est la régularité qui fait progresser.",
      visual: { type: "compare", a: { label: "D'une traite", items: ["Épuisé très vite", "Séance écourtée", "Moral en baisse"] }, b: { label: "Course + marche", items: ["Plus de minutes actives", "Souffle sous contrôle", "Envie de revenir"] } } },
    { h: "Une séance type", text: "Commence par cinq minutes de marche rapide. Puis enchaîne 1 minute de course très lente et 2 minutes de marche, huit fois de suite. Termine par cinq minutes de marche. Cela fait un peu plus d'une demi-heure. La marche n'est pas une flânerie : marche d'un pas vif, bras actifs, pour garder le corps chaud et prêt à repartir.",
      visual: { type: "steps", items: ["Marche vive 5 min", "Course 1 min", "Marche 2 min", "Répéter 8 fois", "Marche 5 min"] } },
    { h: "Faire évoluer le dosage", text: "Quand une séance te paraît facile deux fois de suite, allonge un peu la course ou raccourcis la marche. Ne change qu'une seule chose à la fois. Si la séance suivante est trop dure, reviens au dosage d'avant, sans culpabiliser. Le but n'est pas de supprimer la marche au plus vite, mais de rester à l'aise pendant les phases courues.",
      visual: { type: "curve", points: [[0, 33], [20, 45], [40, 60], [60, 75], [80, 90], [100, 100]], xLabel: "Semaines", yLabel: "Part de course", marks: [{ x: 100, label: "Course continue" }] } },
    { h: "En trail, on marche aussi", text: "Cette habitude te servira toute ta vie de coureur. Sur les sentiers, même les traileurs expérimentés marchent dans les montées raides : c'est souvent presque aussi rapide, et bien plus économe. Apprendre dès maintenant à alterner sans honte, c'est déjà penser comme un traileur. La vraie règle : choisir de marcher avant d'y être obligé.",
      visual: { type: "pixel", art: "cairn", caption: "En montée raide, on marche" } }
  ]
};

UARTICLES['c-courir-frequence'] = {
  sections: [
    { h: "Le progrès se fait au repos", text: "Une séance fatigue ton corps. C'est pendant le repos qu'il répare et se renforce, un peu plus solide qu'avant. Si tu recours trop tôt, tu empiles la fatigue sur la fatigue. Si tu attends trop longtemps, l'effet s'efface peu à peu. Le bon rythme se situe entre les deux : un jour de course, puis au moins un jour de repos.",
      visual: { type: "curve", points: [[0, 50], [15, 30], [35, 45], [55, 62], [75, 56], [100, 50]], xLabel: "Temps après la séance", yLabel: "Forme", marks: [{ x: 15, label: "Fatigue" }, { x: 55, label: "Plus fort" }] } },
    { h: "Une semaine type", text: "Pour commencer, vise trois sorties de 20 à 30 minutes, par exemple lundi, mercredi et samedi. Les autres jours, rien d'obligatoire : marche, vélo tranquille, ou simplement repos. Si ton emploi du temps est chargé, deux sorties suffisent pour progresser au début. Mieux vaut deux séances tenues chaque semaine que cinq prévues et jamais faites.",
      visual: { type: "table", head: ["Jour", "Programme"], rows: [["Lundi", "Course 25 min"], ["Mardi", "Repos"], ["Mercredi", "Course 25 min"], ["Jeudi, vendredi", "Repos ou vélo doux"], ["Samedi", "Course 30 min"], ["Dimanche", "Repos"]] } },
    { h: "Le piège des tendons", text: "Après quelques semaines, ton souffle s'améliore vite et tu as envie d'en faire plus. Attention : tes tendons, tes os et tes articulations s'adaptent bien plus lentement que ton cœur. Ils encaissent moins que ce que ton souffle permet. Augmente donc le nombre de sorties ou leur durée progressivement, une seule chose à la fois.",
      visual: { type: "compare", a: { label: "S'adaptent vite", items: ["Cœur", "Souffle", "Muscles"] }, b: { label: "S'adaptent lentement", items: ["Tendons", "Os", "Articulations"] } } },
    { h: "Les erreurs fréquentes", text: "Tout rattraper le week-end avec une très longue sortie. Courir tous les jours dès la première semaine, porté par la motivation. Ou au contraire, s'arrêter dix jours puis repartir comme si de rien n'était. La régularité bat l'intensité : trois sorties modestes, semaine après semaine, construisent bien plus qu'un exploit isolé suivi de courbatures.",
      visual: { type: "beforeafter", before: { label: "Irrégulier", items: ["Grosse sortie le dimanche", "Rien en semaine", "Risque de blessure"] }, after: { label: "Régulier", items: ["Trois sorties modestes", "Repos entre deux", "Progrès continus"] } } }
  ]
};

UARTICLES['c-courir-80-20'] = {
  sections: [
    { h: "D'où vient cette règle", text: "En observant l'entraînement de très bons athlètes d'endurance, en course, ski de fond ou aviron, des chercheurs ont remarqué un point commun : l'essentiel de leur volume se fait à faible intensité. Seule une petite part est vraiment dure. Ce n'est pas une loi exacte au pourcentage près, mais une tendance solide, qui inspire aussi l'entraînement des amateurs.",
      visual: { type: "table", head: ["Intensité", "Part du temps", "Sensation"], rows: [["Facile", "Environ 80 %", "Tu parles"], ["Intense", "Environ 20 %", "Quelques mots"]] } },
    { h: "Pourquoi ça fonctionne", text: "Le travail facile construit ton moteur sans trop te fatiguer : tu peux en faire beaucoup. Le travail intense apporte un plus, mais il coûte cher en récupération. Si tu en fais trop, tu arrives fatigué à chaque séance. Tu ne cours alors jamais vraiment vite, ni vraiment lentement. Tout se fait à une allure moyenne, ni reposante ni efficace.",
      visual: { type: "compare", a: { label: "Bien réparti", items: ["Facile vraiment facile", "Dur vraiment dur"] }, b: { label: "Zone grise", items: ["Tout à allure moyenne", "Fatigue, progrès lents"] } } },
    { h: "Et pour un débutant ?", text: "Au début, tu n'as pas besoin de séances intenses : presque tout se court en facile. La part plus vive viendra plus tard, quand tu tiendras 30 à 45 minutes sans difficulté. Sur une semaine de trois sorties, une seule contiendra alors un peu d'intensité, par exemple quelques accélérations ou des côtes courtes, et seulement sur une petite partie de la sortie.",
      visual: { type: "table", head: ["Sortie", "Contenu", "Intensité"], rows: [["1", "Footing 30 min", "Facile"], ["2", "Footing 30 min", "Facile"], ["3", "Footing + quelques accélérations", "Surtout facile"]] } },
    { h: "Le piège à éviter", text: "Le vrai danger, c'est le footing facile qui accélère sans prévenir. Un copain plus rapide, une montre qui affiche une allure vexante, et te voilà essoufflé. Avant de partir, décide du type de séance. En footing, accepte d'être lent et garde le test de la parole. Ton énergie, garde-la pour le jour prévu pour aller vite.",
      visual: { type: "flow", items: ["Footing prévu facile", "Copain plus rapide", "Allure qui grimpe", "Zone grise"] } }
  ]
};

UARTICLES['c-courir-douleur'] = {
  sections: [
    { h: "Les courbatures, c'est normal", text: "Quand tu débutes, tes muscles découvrent un effort nouveau. Un ou deux jours après, ils peuvent être raides et sensibles, surtout les cuisses et les mollets. Ces courbatures touchent souvent les deux jambes, de façon diffuse. Elles diminuent en quelques jours et deviennent plus rares avec l'habitude. Une marche ou un trot très doux ne les aggrave généralement pas.",
      visual: { type: "curve", points: [[0, 5], [20, 40], [40, 70], [60, 50], [80, 20], [100, 5]], xLabel: "Jours après la sortie", yLabel: "Courbatures", marks: [{ x: 40, label: "Pic" }] } },
    { h: "Les signaux d'alerte", text: "Méfie-toi d'une douleur en un point précis, d'un seul côté, qui augmente pendant la course. Même vigilance si elle est là au réveil, si elle te fait boiter ou changer ta foulée, ou si la zone est gonflée. Dans ces cas, on ne « court pas à travers ». On s'arrête, on rentre en marchant, et on observe.",
      visual: { type: "table", head: ["Signe", "Plutôt courbature", "Plutôt alerte"], rows: [["Où ?", "Diffus, deux côtés", "Un point précis"], ["En courant", "S'estompe", "Augmente"], ["Démarche", "Normale", "Tu boites"], ["Évolution", "Mieux en 2-3 jours", "Persiste"]] } },
    { h: "Que faire concrètement", text: "En cas de doute, fais une pause de course de quelques jours. Remplace-la par de la marche ou du vélo, si ça ne fait pas mal. Reprends ensuite plus court et plus lent. Si la douleur persiste, revient à chaque sortie ou te gêne au quotidien, consulte un médecin. Un avis demandé tôt évite souvent un long arrêt.",
      visual: { type: "steps", items: ["Arrêter la séance", "Quelques jours de pause", "Reprendre court et lent", "Ça persiste ? Consulter"] } },
    { h: "L'erreur qui coûte cher", text: "Serrer les dents en pensant que ça va passer. Une blessure de coureur commence souvent par une petite gêne ignorée pendant des semaines. Autre piège : reprendre au même volume après une pause, comme si rien ne s'était passé. Tiens un petit carnet : durée, sensations, douleurs. Tu repéreras vite ce qui coince.",
      visual: { type: "beforeafter", before: { label: "Ignorer", items: ["Petite gêne", "On continue", "Long arrêt forcé"] }, after: { label: "Écouter", items: ["Petite gêne", "Pause courte", "Reprise rapide"] } } }
  ]
};

UARTICLES['c-courir-foulee'] = {
  sections: [
    { h: "Pas de foulée parfaite", text: "Chaque coureur a sa façon de courir, liée à sa morphologie, à sa vitesse et à son histoire. Copier la foulée d'un champion n'a pas de sens. Changer brutalement ta façon de poser le pied, par exemple passer sur l'avant du pied, peut même surcharger tes mollets et tes tendons d'Achille. Les petits réglages progressifs valent mieux qu'une révolution.",
      visual: { type: "compare", a: { label: "Changement brutal", items: ["Copier un champion", "Mollets surchargés"] }, b: { label: "Petits réglages", items: ["Un détail à la fois", "Le corps s'adapte"] } } },
    { h: "Le vrai défaut : enjamber", text: "Le défaut le plus courant chez les débutants, c'est le pied qui se pose loin devant le corps, jambe tendue. À chaque pas, cela agit comme un petit frein et secoue les genoux. En raccourcissant légèrement tes pas, le pied se pose plus près du bassin, et la course devient plus fluide. Tu n'as rien d'autre à forcer.",
      visual: { type: "beforeafter", before: { label: "Pas trop long", items: ["Pied loin devant", "Jambe tendue", "Effet de frein"] }, after: { label: "Pas raccourci", items: ["Pied sous le bassin", "Genou fléchi", "Course fluide"] } } },
    { h: "Exercice : les gammes", text: "Une fois par semaine, après ton échauffement, ajoute quelques exercices sur une vingtaine de mètres : montées de genoux, talons-fesses, petits sauts légers. Fais-les rapides et souples, puis reviens en trottinant. Comme les gammes au piano, ces exercices rendent ton corps plus réactif, sans que tu aies à penser à ta technique pendant tes sorties.",
      visual: { type: "steps", items: ["Montées de genoux", "Talons-fesses", "Petits sauts légers", "Retour en trottinant"] } },
    { h: "Astuce : écoute tes pas", text: "Le bruit de tes pas est un bon indice. Si tes pieds claquent fort sur le sol, c'est souvent que tu enjambes trop ou que tu retombes lourdement. Essaie de courir plus silencieusement, comme pour ne réveiller personne. Garde les épaules basses, les mains souples et le regard loin devant. La légèreté vient avec les kilomètres.",
      visual: { type: "pixel", art: "bigBoot", caption: "Courir sans bruit" } }
  ]
};

UARTICLES['c-courir-plan-30'] = {
  sections: [
    { h: "Le principe du plan", text: "Tenir 30 minutes sans t'arrêter semble impossible au départ. Le plan découpe cet objectif en petites marches. Chaque semaine, la part de course augmente un peu et la marche diminue. Le programme britannique Couch to 5K, très connu, suit cette logique sur environ neuf semaines, avec trois séances par semaine. Ton corps s'habitue sans jamais être brusqué.",
      visual: { type: "curve", points: [[0, 25], [25, 35], [50, 60], [75, 85], [100, 100]], xLabel: "Semaines", yLabel: "Part de course", marks: [{ x: 100, label: "30 min" }] } },
    { h: "Une séance en milieu de plan", text: "Voici un exemple. Commence par cinq minutes de marche vive. Puis alterne 5 minutes de course et 2 minutes de marche, trois fois. Finis par cinq minutes de marche. Garde un jour de repos entre deux séances. Et cours toujours à allure de conversation, même si c'est très lent : tenir la durée compte plus que la vitesse.",
      visual: { type: "table", head: ["Bloc", "Durée"], rows: [["Marche vive", "5 min"], ["Course puis marche", "5 min + 2 min, trois fois"], ["Marche de retour", "5 min"]] } },
    { h: "Bloqué ? Répète la semaine", text: "Certaines semaines marquent un saut, et il arrive qu'on n'y arrive pas du premier coup. Ce n'est pas grave : refais la semaine précédente, ou répète la même séance. Personne ne te chronomètre. Un rhume, une semaine chargée, un sommeil trop court : tout cela compte. L'important est d'avancer, même lentement, plutôt que de forcer et de tout arrêter.",
      visual: { type: "flow", items: ["Séance trop dure", "Répéter la semaine", "Ça passe", "Étape suivante"] } },
    { h: "Le jour des 30 minutes", text: "Pour ta première demi-heure continue, choisis un parcours plat et connu, un jour où tu es reposé, et pars encore plus lentement que d'habitude. Ce jour-là, seule la durée compte. Ensuite, ne cherche pas tout de suite à aller plus vite. Consolide d'abord : quelques semaines à 30 minutes, trois fois par semaine.",
      visual: { type: "pixel", art: "startArch", caption: "Ta première demi-heure" } }
  ]
};

UARTICLES['c-courir-souffle'] = {
  sections: [
    { h: "Ton souffle, compteur d'effort", text: "Ton souffle réagit directement à ton allure. Plus tu accélères, plus tes muscles réclament d'oxygène, et plus tu respires vite. Être essoufflé ne veut pas dire que tu n'es « pas fait pour courir ». Cela veut seulement dire que ton allure est trop élevée pour ta forme du moment. La solution n'est pas de forcer, mais de ralentir.",
      visual: { type: "curve", points: [[0, 15], [25, 25], [50, 40], [75, 65], [100, 95]], xLabel: "Allure", yLabel: "Essoufflement" } },
    { h: "Nez, bouche : les deux", text: "Pas besoin de respirer uniquement par le nez. Dès que l'effort augmente, ouvrir la bouche laisse passer plus d'air, et c'est normal. Concentre-toi plutôt sur l'expiration : souffle longuement, comme pour vider tes poumons. L'inspiration suivante viendra toute seule, plus ample. Une expiration complète calme souvent une respiration qui s'emballe.",
      visual: { type: "compare", a: { label: "Respiration courte", items: ["Petites bouffées", "Épaules qui montent", "Sensation de panique"] }, b: { label: "Respiration posée", items: ["Longue expiration", "Épaules basses", "Calme"] } } },
    { h: "Caler ton souffle sur tes pas", text: "Essaie d'inspirer sur trois pas, puis d'expirer sur trois pas. En footing facile, c'est souvent confortable. Si ça devient difficile, passe à deux pas pour inspirer et deux pour expirer : c'est le signe que l'allure monte. Ce rythme n'est pas une règle à suivre à tout prix. C'est un outil pour te recentrer quand tu te sens débordé.",
      visual: { type: "table", head: ["Rythme", "Inspire", "Expire", "Allure"], rows: [["3 / 3", "3 pas", "3 pas", "Facile"], ["2 / 2", "2 pas", "2 pas", "Plus soutenue"]] } },
    { h: "À bout de souffle ?", text: "Pas de panique. Ralentis franchement, ou marche une minute. Relâche les épaules et les mains. Souffle longtemps, plusieurs fois. Quand tu peux de nouveau dire une phrase, repars plus doucement qu'avant. Si l'essoufflement est inhabituel, ou s'accompagne d'une douleur dans la poitrine ou de vertiges, arrête-toi et demande un avis médical.",
      visual: { type: "flow", items: ["Essoufflé", "Marcher une minute", "Souffler longtemps", "Repartir plus doux"] } }
  ]
};

UARTICLES['c-courir-echauffement'] = {
  sections: [
    { h: "Pourquoi s'échauffer", text: "À froid, tes articulations sont raides et ton cœur bat lentement. Passer d'un coup du canapé à la course rend les premières minutes pénibles et sollicite brutalement chevilles et genoux. L'échauffement fait monter peu à peu la température du corps et le rythme cardiaque. Résultat : les premières minutes de course paraissent plus faciles, et tu démarres plus serein.",
      visual: { type: "beforeafter", before: { label: "Départ à froid", items: ["Jambes raides", "Souffle vite court", "Début pénible"] }, after: { label: "Après échauffement", items: ["Articulations mobiles", "Cœur déjà monté", "Départ en douceur"] } } },
    { h: "La routine express", text: "Marche vite deux minutes. Ensuite, fais dix cercles avec chaque cheville et dix cercles de hanches dans chaque sens. Ajoute quelques balancés de jambe d'avant en arrière, en te tenant à un arbre. Puis une vingtaine de montées de genoux sur place, sans forcer. Enfin, trottine très lentement deux ou trois minutes avant de prendre ton allure de footing.",
      visual: { type: "table", head: ["Exercice", "Dose"], rows: [["Marche rapide", "2 min"], ["Cercles de chevilles", "10 par pied"], ["Cercles de hanches", "10 par sens"], ["Balancés de jambe", "10 par jambe"], ["Montées de genoux", "Une vingtaine"], ["Trot très lent", "2 à 3 min"]] } },
    { h: "Et les étirements ?", text: "Tenir longtemps un étirement immobile avant de courir n'est pas nécessaire. Ça ne prépare pas vraiment le corps à l'effort, et de longs étirements statiques peuvent même réduire un peu la force juste après. Préfère des mouvements dynamiques, qui font bouger les articulations sur toute leur amplitude. Si tu aimes t'étirer, garde ça pour un autre moment.",
      visual: { type: "compare", a: { label: "Avant de courir", items: ["Mouvements dynamiques", "Cercles, balancés", "Trot lent"] }, b: { label: "Pas nécessaire avant", items: ["Longs étirements immobiles"] } } },
    { h: "Adapter selon le jour", text: "Par temps froid, ou tôt le matin, prolonge un peu l'échauffement : ton corps met plus de temps à se réveiller. Avant une séance plus rapide, ajoute quelques accélérations progressives. Avant un footing facile, les premières minutes de trot lent font déjà une bonne partie du travail. L'erreur classique : partir vite dès la porte, en se disant que l'échauffement se fera en route.",
      visual: { type: "curve", points: [[0, 10], [15, 20], [30, 35], [45, 50], [60, 55], [100, 55]], xLabel: "Minutes", yLabel: "Intensité", marks: [{ x: 45, label: "Allure de footing" }] } }
  ]
};

UARTICLES['c-courir-point-cote'] = {
  sections: [
    { h: "Un mystère encore discuté", text: "Le point de côté est une douleur vive, souvent sous les côtes, à droite ou à gauche. Il touche beaucoup de coureurs, mais aussi des nageurs ou des cavaliers. Plusieurs pistes sont étudiées : irritation de la membrane qui tapisse le ventre, ligaments tirés par les secousses, crampe du diaphragme. Aucune ne fait l'unanimité. Bonne nouvelle : il disparaît généralement quand on s'arrête.",
      visual: { type: "table", head: ["Piste étudiée", "En deux mots"], rows: [["Membrane du ventre", "Irritée par frottement"], ["Ligaments des organes", "Tirés à chaque pas"], ["Diaphragme", "Crampe du muscle"]] } },
    { h: "Ce qui le favorise", text: "Le facteur le plus souvent cité : manger un repas copieux, ou boire beaucoup d'un coup, peu avant de courir. Pour limiter le risque, laisse passer quelques heures après un vrai repas. Juste avant une sortie, contente-toi d'une collation légère et de petites gorgées d'eau. Partir doucement, après un échauffement, ne peut pas faire de mal non plus.",
      visual: { type: "timeline", items: [{ year: "Quelques heures avant", label: "Repas normal" }, { year: "Une heure avant", label: "Collation légère" }, { year: "Juste avant", label: "Petites gorgées d'eau" }, { year: "Départ", label: "Trot très lent" }] } },
    { h: "Le faire passer", text: "Dès qu'il apparaît, ralentis ou marche. Expire longuement, lèvres pincées, en vidant bien tes poumons. Appuie doucement avec les doigts sur la zone douloureuse, et penche-toi légèrement en avant. Quand la douleur s'estompe, reprends tranquillement. Teste ce qui marche pour toi : les solutions efficaces varient d'une personne à l'autre.",
      visual: { type: "flow", items: ["Ralentir ou marcher", "Expirer longuement", "Appuyer, se pencher", "Repartir doucement"] } },
    { h: "Quand s'inquiéter", text: "Un point de côté reste sous les côtes et s'en va au repos, en général en quelques minutes. Si la douleur siège dans la poitrine, s'étend au bras ou à la mâchoire, s'accompagne d'un malaise, ou ne passe pas une fois arrêté, ce n'est pas un point de côté. Arrête-toi et demande de l'aide médicale sans attendre.",
      visual: { type: "compare", a: { label: "Point de côté", items: ["Sous les côtes", "Passe au repos"] }, b: { label: "Appeler à l'aide", items: ["Douleur dans la poitrine", "Bras ou mâchoire", "Malaise", "Ne passe pas au repos"] } } }
  ]
};

UARTICLES['c-courir-mental-30'] = {
  sections: [
    { h: "La tête lâche avant les jambes", text: "Vers la fin d'une sortie, l'ennui et la fatigue font parler une petite voix : « arrête-toi ». Souvent, si l'allure est facile et que rien ne fait mal, tes jambes peuvent encore continuer. Ton cerveau aime les objectifs proches et visibles. Trente minutes d'un bloc, c'est abstrait. Dix minutes, puis encore dix, c'est concret. Ton travail : lui donner des repères.",
      visual: { type: "curve", points: [[0, 80], [30, 65], [60, 48], [75, 40], [90, 55], [100, 75]], xLabel: "Minutes", yLabel: "Motivation", marks: [{ x: 75, label: "Coup de mou" }] } },
    { h: "Découper la sortie", text: "Divise ta demi-heure en trois blocs de dix minutes, chacun avec une mission. Premier bloc : t'installer et respirer calmement. Deuxième : observer le paysage, compter les arbres ou les chiens croisés. Troisième : penser à ta foulée légère, en te disant que le plus dur est derrière. Ne pense qu'au bloc en cours, jamais à la durée totale.",
      visual: { type: "table", head: ["Bloc", "Mission"], rows: [["0 à 10 min", "S'installer, respirer"], ["10 à 20 min", "Observer autour de soi"], ["20 à 30 min", "Foulée légère, finir"]] } },
    { h: "Ton terrain, ta compagnie", text: "Une boucle plate et connue enlève les incertitudes : tu sais où tu es et combien il reste. Un partenaire de ton niveau, avec qui tu discutes, fait filer le temps et t'oblige à garder une allure facile. Seul, une musique ou un podcast peut aider, à condition de garder un volume bas et de rester attentif à la circulation.",
      visual: { type: "beforeafter", before: { label: "Sortie stressante", items: ["Parcours inconnu", "Seul, sans repère", "Côtes surprises"] }, after: { label: "Sortie sereine", items: ["Boucle plate et connue", "Partenaire bavard", "Bornes repérées"] } } },
    { h: "Les phrases qui aident", text: "Prépare deux ou trois phrases courtes à te répéter : « tranquille et régulier », « encore une borne », « un pas après l'autre ». Elles occupent l'esprit et remplacent la petite voix négative. Et si un jour tu dois marcher, ce n'est pas un échec : c'est une information. La sortie suivante, pars simplement plus lentement.",
      visual: { type: "flow", items: ["Petite voix", "Phrase repère", "Encore une borne"], loop: true } }
  ]
};

UARTICLES['c-courir-retour-calme'] = {
  sections: [
    { h: "Ne pas s'arrêter net", text: "Juste après l'effort, ton cœur bat encore vite et le sang afflue dans tes jambes. T'arrêter d'un coup peut parfois donner la tête qui tourne. Quelques minutes de marche permettent au corps de redescendre en douceur. C'est aussi le moment de faire le point : comment étaient tes sensations, ton souffle, tes jambes ?",
      visual: { type: "curve", points: [[0, 85], [20, 65], [40, 50], [60, 40], [80, 35], [100, 32]], xLabel: "Minutes de marche", yLabel: "Rythme cardiaque" } },
    { h: "Ce qu'il ne fait pas", text: "Contrairement à une idée répandue, quelques minutes de marche ou d'étirements ne font pas disparaître les courbatures du lendemain. Les études sur le sujet ne montrent pas d'effet net. Le retour au calme sert surtout à finir en douceur. Si tu aimes t'étirer doucement ensuite, fais-le, sans forcer ni chercher la douleur.",
      visual: { type: "compare", a: { label: "Ce qu'il fait", items: ["Redescendre en douceur", "Faire le point"] }, b: { label: "Ce qu'il ne fait pas", items: ["Effacer les courbatures", "Empêcher toute blessure"] } } },
    { h: "Boire, manger, se changer", text: "Pour une sortie de 30 minutes, pas besoin de boisson spéciale ni de recette miracle. Bois de l'eau selon ta soif, et prends ton repas ou une collation habituelle dans l'heure qui suit. Enlève vite tes vêtements mouillés : la transpiration refroidit le corps, surtout en hiver ou par grand vent. Une douche chaude, des habits secs, et c'est parfait.",
      visual: { type: "table", head: ["Moment", "Geste"], rows: [["Les 5 premières minutes", "Marche tranquille"], ["De retour", "Vêtements secs, eau"], ["Dans l'heure", "Repas ou collation"]] } },
    { h: "Le carnet de bord", text: "Prends une minute pour noter ta séance : durée, parcours, effort ressenti sur 10, petite gêne éventuelle. Au fil des semaines, ce carnet te montrera tes progrès, souvent plus vite que tu ne le crois. Il t'aidera aussi à repérer une douleur qui revient. Un simple cahier ou une note sur ton téléphone suffit.",
      visual: { type: "gauge", min: 0, max: 10, value: 4, unit: "/10", label: "Effort noté après la sortie", zones: [{ to: 4, label: "Facile" }, { to: 7, label: "Soutenu" }, { to: 10, label: "Très dur" }] } }
  ]
};

UARTICLES['c-courir-cadence'] = {
  sections: [
    { h: "Longueur ou fréquence", text: "La cadence, c'est le nombre de pas que tu fais par minute, en comptant les deux pieds. Ta vitesse dépend de deux choses : la longueur de tes pas et leur fréquence. Beaucoup de débutants allongent leurs pas pour aller plus vite. Jouer un peu sur la fréquence permet souvent de courir plus léger, avec des appuis plus doux.",
      visual: { type: "compare", a: { label: "Pas longs et lents", items: ["Pied loin devant", "Appuis plus lourds"] }, b: { label: "Pas courts et vifs", items: ["Pied sous le corps", "Course plus légère"] } } },
    { h: "Le mythe des 180", text: "Le chiffre de 180 pas par minute circule partout. Il vient d'observations de l'entraîneur Jack Daniels sur des coureurs d'élite en compétition, donc à grande vitesse. Ce n'est pas une cible pour un footing de débutant. La cadence monte naturellement quand tu accélères, et elle varie selon ta taille et ta foulée. Compare-toi à toi-même, pas aux champions.",
      visual: { type: "curve", points: [[0, 30], [25, 40], [50, 52], [75, 65], [100, 80]], xLabel: "Vitesse", yLabel: "Cadence" } },
    { h: "Exercice : +5 % au métronome", text: "Mesure d'abord ta cadence en footing facile. Ajoute 5 %, pas plus : si tu fais 160 pas par minute, vise environ 168. Règle une application de métronome sur ce tempo et cale tes pas sur les bips pendant deux ou trois minutes, puis cours normalement. Répète plusieurs fois dans la sortie. Garde la même vitesse : seuls tes pas raccourcissent.",
      visual: { type: "metronome", bpm: 168, label: "160 + 5 % = 168 pas/min" } },
    { h: "Pour qui, et avec prudence", text: "Plusieurs études montrent qu'une cadence un peu plus élevée réduit la charge sur le genou et la hanche à chaque pas. Cela peut aider un coureur qui enjambe beaucoup. Mais si tu cours déjà sans douleur, rien ne presse : ta cadence s'ajustera avec l'expérience. Change progressivement, sur plusieurs semaines. Et si une douleur persiste, consulte un professionnel de santé.",
      visual: { type: "beforeafter", before: { label: "Cadence de départ", items: ["Pas longs", "Plus de charge au genou"] }, after: { label: "Cadence + 5 à 10 %", items: ["Pas plus courts", "Moins de charge au genou"] } } }
  ]
};


UARTICLES['c-courir-conversation'] = {
  sections: [
    { h: "Pourquoi ta voix ne ment pas", text: "Quand l'effort monte, tu respires plus vite et plus fort. Or parler demande de contrôler ton souffle. Plus tu forces, plus c'est difficile. Ta voix devient donc un indicateur d'intensité gratuit et toujours disponible. Des chercheurs l'ont comparé à des mesures en laboratoire : il suit plutôt bien les seuils de la respiration. Pas de batterie, pas de capteur mal serré, pas de calcul.",
      visual: { type: "curve", points: [[0, 100], [30, 92], [55, 72], [75, 38], [90, 12], [100, 2]], xLabel: "Intensité", yLabel: "Facilité à parler", marks: [{ x: 30, label: "Footing" }, { x: 75, label: "Seuil" }] } },
    { h: "Le test, même seul", text: "Pas de partenaire ? Récite une phrase connue, compte à voix haute jusqu'à dix ou chante un refrain. Si ça sort d'une traite, tu es en endurance. Si tu dois couper après trois ou quatre mots, tu es plus haut, vers le tempo. Si un seul mot sort, tu es dans l'intense. Fais le test toutes les dix minutes au début. Ensuite, tu le sentiras sans y penser.",
      visual: { type: "table", head: ["Ce qui sort", "Zone", "Pour quelle séance"], rows: [["Des phrases", "Endurance", "Footing, sortie longue"], ["Quelques mots", "Seuil", "Tempo"], ["Un mot, ou rien", "Intense", "Fractionné court"]] } },
    { h: "Les erreurs classiques", text: "Tester juste après une montée ou un départ : attends une minute d'allure stable. Se forcer à parler normalement en serrant les dents : sois honnête avec toi. Croire que parler facilement veut dire que tu ne t'entraînes pas assez. C'est l'inverse. La majorité de tes sorties devraient se courir ainsi. C'est là que se construit l'endurance.",
      visual: { type: "beforeafter", before: { label: "Test raté", items: ["Juste après une côte", "Phrases forcées"] }, after: { label: "Test utile", items: ["Allure stable depuis 1 min", "Réponse honnête"] } } },
    { h: "Astuce de groupe et de trail", text: "En groupe, c'est le coureur qui ne peut plus répondre qui donne l'allure : tout le monde ralentit pour lui. En trail, si les phrases disparaissent dans une montée, passe en marche rapide. Tu ne perds presque pas de temps et tu gardes de l'énergie pour la suite. Marcher en côte, c'est ce que font aussi les traileurs expérimentés.",
      visual: { type: "gauge", min: 0, max: 100, value: 30, unit: "%", label: "Footing : tu bavardes", zones: [{ to: 45, label: "Phrases" }, { to: 80, label: "Quelques mots" }, { to: 100, label: "Silence" }] } }
  ]
};

UARTICLES['c-courir-zones'] = {
  sections: [
    { h: "Un rythme, un effet", text: "Ton corps s'adapte à ce que tu lui demandes. Courir lentement et longtemps renforce le cœur, multiplie les petits vaisseaux dans les muscles et leur apprend à mieux utiliser l'oxygène. Courir confortablement dur t'habitue à tenir un effort soutenu. Sprinter très brièvement apprend aux nerfs et aux muscles à aller vite. Un seul rythme toute l'année, c'est n'entraîner qu'une partie de la machine.",
      visual: { type: "table", head: ["Rythme", "Au test de la parole", "Durée typique"], rows: [["Footing", "Tu parles", "30 à 60 min"], ["Tempo", "Quelques mots", "Blocs de 5 à 10 min"], ["Sprint", "Aucun mot", "10 à 20 s"]] } },
    { h: "Quel dosage ?", text: "Pour un débutant, l'essentiel reste le footing. Une fois que tu tiens 30 à 45 minutes sans souci, ajoute un peu de tempo une fois par semaine. Les sprints courts se glissent en fin de footing : quelques accélérations, sans t'épuiser. Le gros du volume reste facile. C'est la règle du 80/20 : beaucoup de facile, un peu de difficile.",
      visual: { type: "bars", items: [{ label: "Footing", v: 80 }, { label: "Tempo", v: 15 }, { label: "Sprint", v: 5 }] } },
    { h: "Une semaine qui mélange", text: "Exemple pour trois sorties. Première sortie : 40 minutes de footing tranquille. Deuxième : 15 minutes de footing, puis 2 blocs de 6 minutes en tempo séparés par 2 minutes de trot, puis 10 minutes faciles. Troisième : 35 minutes de footing terminées par 5 accélérations de 15 secondes, avec une minute de marche entre chacune.",
      visual: { type: "steps", items: ["Footing 40 min", "Tempo : 2 × 6 min", "Footing + 5 accélérations"] } },
    { h: "Le piège du rythme moyen", text: "L'erreur la plus courante : courir toutes les sorties au même rythme, ni facile ni dur. Trop rapide pour bien récupérer, trop lent pour vraiment progresser. Rends tes footings vraiment faciles et tes séances vraiment ciblées. Autre erreur : sprinter à froid. Les sprints viennent toujours après au moins 15 minutes de footing.",
      visual: { type: "beforeafter", before: { label: "Toujours pareil", items: ["Rythme moyen partout", "Fatigue sans progrès"] }, after: { label: "Rythmes tranchés", items: ["Footings vraiment faciles", "Séances vraiment ciblées"] } } }
  ]
};

UARTICLES['c-courir-fcmax'] = {
  sections: [
    { h: "Une moyenne, pas une mesure", text: "La formule 220 moins l'âge donne une estimation de ta fréquence cardiaque maximale, la FC max. Elle est simple, alors on la trouve partout : montres, applis, affiches de salle. Mais c'est une moyenne tirée de groupes de personnes. Elle dit ce qui est typique à ton âge, pas ce que fait ton cœur à toi. Une FC max haute ou basse ne dit rien de ta forme.",
      visual: { type: "scale", unit: "bpm", min: 160, max: 200, marks: [{ v: 170, label: "Formule − 10" }, { v: 180, label: "Formule à 40 ans" }, { v: 190, label: "Formule + 10" }] } },
    { h: "D'autres formules, mêmes limites", text: "D'autres formules existent. Celle de Tanaka, publiée en 2001, propose 208 moins 0,7 fois l'âge. À 60 ans, elle donne 166, contre 160 pour la formule classique. Elle colle mieux en moyenne, mais l'erreur pour une personne donnée reste importante. Prends toutes ces formules comme un ordre de grandeur, jamais comme une limite ou un objectif.",
      visual: { type: "table", head: ["Âge", "220 − âge", "208 − 0,7 × âge"], rows: [["20 ans", "200", "194"], ["40 ans", "180", "180"], ["60 ans", "160", "166"]] } },
    { h: "Pourquoi ça compte", text: "Les montres calculent souvent tes zones cardio à partir de cette FC max. Si la tienne est plus haute que la formule, tes zones seront trop basses : tes footings te sembleront absurdement lents. Si elle est plus basse, c'est l'inverse : tu t'épuiseras en croyant courir facile. Beaucoup de débutants se battent ainsi avec leur montre sans comprendre pourquoi.",
      visual: { type: "compare", a: { label: "FC max réelle plus haute", items: ["Zones calculées trop basses", "Footing frustrant"] }, b: { label: "FC max réelle plus basse", items: ["Zones calculées trop hautes", "Footing trop dur"] } } },
    { h: "Que faire concrètement ?", text: "Pour débuter, oublie les chiffres : le test de la parole suffit. Si tu veux des zones cardio fiables, la FC max se mesure lors d'un test d'effort, idéalement encadré par un médecin du sport. Inutile de chercher à l'atteindre seul, à fond. Et si tu ressens une douleur dans la poitrine, des palpitations ou un essoufflement anormal, arrête-toi et consulte.",
      visual: { type: "steps", items: ["Test de la parole d'abord", "Test d'effort si besoin", "Symptôme anormal : consulter"] } }
  ]
};

UARTICLES['c-courir-varier'] = {
  sections: [
    { h: "Pourquoi changer de rythme", text: "Courir toujours le même parcours à la même allure, c'est confortable. Mais le corps s'y habitue et l'esprit s'ennuie. Changer de rythme sollicite d'autres fibres musculaires et d'autres réglages du souffle et de la foulée. Surtout, la variété garde l'envie intacte. Une sortie ludique, tu la fais. Une sortie monotone, tu finis par la sauter.",
      visual: { type: "pixel", art: "flag", caption: "Le drapeau du fartlek : ici, on joue avec l'allure." } },
    { h: "Le fartlek, mode d'emploi", text: "Le fartlek, c'est jouer avec l'allure sans chrono strict. Après 15 minutes de footing, accélère jusqu'au prochain lampadaire, puis trottine jusqu'à retrouver ton souffle. Recommence quand tu veux : un arbre, un virage, une petite montée. Les efforts durent de 10 secondes à 2 minutes, au feeling. Termine par 10 minutes faciles. Tu as fait du fractionné sans t'en rendre compte.",
      visual: { type: "curve", points: [[0, 30], [22, 30], [26, 72], [32, 30], [42, 32], [46, 82], [50, 30], [60, 32], [66, 66], [74, 30], [82, 30], [100, 25]], xLabel: "Temps", yLabel: "Allure", marks: [{ x: 0, label: "Footing" }, { x: 46, label: "Lampadaire !" }, { x: 82, label: "Retour au calme" }] } },
    { h: "Encore plus simple", text: "À la fin d'un footing, fais 4 à 6 accélérations de 20 secondes. Monte progressivement jusqu'à une allure rapide mais relâchée, jamais un sprint à fond. Marche ou trottine une minute entre chacune. Ça réveille la foulée, ça entretient la vitesse, et ça ne fatigue presque pas. C'est la façon la plus douce de varier quand tu débutes.",
      visual: { type: "steps", items: ["Footing facile", "Accélérer 20 s", "Récupérer 1 min", "Répéter 4 à 6 fois"] } },
    { h: "Varie aussi le décor", text: "Herbe, chemin, petite côte, sentier en forêt : chaque surface demande autre chose à tes jambes et à tes chevilles. Attention à une erreur fréquente : varier ne veut pas dire tout courir vite. Un fartlek reste une séance plutôt intense. Une par semaine suffit au début. Le reste de tes sorties se court en footing tranquille.",
      visual: { type: "table", head: ["Terrain", "Ce que ça apporte"], rows: [["Herbe", "Sol souple, chevilles actives"], ["Chemin", "Appuis variés"], ["Petite côte", "Force des jambes"], ["Route plate", "Allure régulière"]] } }
  ]
};

UARTICLES['c-courir-montre'] = {
  sections: [
    { h: "Ce que la montre fait bien", text: "Une montre GPS mesure la durée, la distance et l'allure, et garde tout en mémoire. C'est précieux pour suivre ta progression sur des mois, vérifier que tes footings restent lents ou caler un fractionné. Elle motive aussi : voir ses kilomètres s'accumuler fait plaisir. Mais une montre donne des chiffres, pas un avis. C'est toi qui interprètes.",
      visual: { type: "table", head: ["Mesure", "Fiabilité", "Piège"], rows: [["Durée", "Excellente", "Aucun"], ["Distance GPS", "Bonne", "Forêt, vallées, virages"], ["Cardio au poignet", "Variable", "Intervalles, bracelet lâche"], ["Allure en trail", "Peu parlante", "La pente change tout"]] } },
    { h: "Ses limites", text: "Sous les arbres ou dans une vallée encaissée, le GPS peut se tromper sur la distance. Le cardio optique au poignet réagit souvent avec retard aux changements brusques d'effort, et décroche si le bracelet bouge. En trail, l'allure au kilomètre perd son sens : dans une montée raide, marcher très lentement peut être un gros effort.",
      visual: { type: "curve", points: [[0, 20], [20, 22], [35, 45], [50, 80], [60, 82], [75, 45], [90, 25], [100, 20]], xLabel: "Distance", yLabel: "Altitude", marks: [{ x: 40, label: "Allure lente, effort fort" }, { x: 75, label: "Allure rapide, effort léger" }] } },
    { h: "Courir sans regarder l'écran", text: "Essaie une sortie par semaine sans regarder la montre, ou sans montre du tout. Cours au souffle, au test de la parole, au plaisir. Au début, tu seras surpris : tu cours souvent plus vite ou plus lentement que tu ne le crois. Peu à peu, tu sauras deviner ton allure. Ce sens-là ne tombe jamais en panne de batterie.",
      visual: { type: "beforeafter", before: { label: "Les yeux sur l'écran", items: ["Allure imposée", "Stress du chiffre"] }, after: { label: "À l'écoute du corps", items: ["Allure ressentie", "Plaisir retrouvé"] } } },
    { h: "Le bon partage des rôles", text: "Sensations pendant, données après. Cours au ressenti, puis regarde les chiffres à la maison pour comprendre. Si la montre dit « facile » mais que tu souffles fort, crois ton souffle : chaleur, manque de sommeil ou fatigue changent tout. Et ne cours jamais plus vite juste pour améliorer une moyenne affichée.",
      visual: { type: "flow", items: ["Courir au ressenti", "Regarder après", "Comprendre", "Ajuster"], loop: true } }
  ]
};

UARTICLES['c-courir-vma'] = {
  sections: [
    { h: "Un repère, pas une note", text: "Ta VMA sert surtout à régler tes séances rapides. Les plans parlent d'efforts à 90 % ou 100 % de VMA. Sans elle, tu risques de courir tes fractionnés trop vite et de finir épuisé, ou trop lentement, sans effet. Avec elle, chaque répétition a une allure cible claire. Ce n'est pas un concours : c'est un outil de réglage.",
      visual: { type: "scale", unit: "% VMA", min: 50, max: 110, marks: [{ v: 65, label: "Footing" }, { v: 85, label: "Seuil" }, { v: 100, label: "30/30" }] } },
    { h: "Faire le demi-Cooper", text: "Après 20 minutes de footing et quelques accélérations, cours 6 minutes le plus loin possible, sur une piste ou un parcours plat mesuré. Le secret : une allure régulière. Pars prudemment, accélère dans la dernière minute si tu peux. Note la distance en mètres et divise par 100. Pourquoi ? Six minutes, c'est un dixième d'heure. Exemple : 1 200 mètres donnent une VMA de 12 km/h.",
      visual: { type: "gauge", min: 6, max: 20, value: 12, unit: "km/h", label: "1 200 m en 6 min" } },
    { h: "De la VMA aux allures", text: "Une fois ta VMA connue, tu en tires tes allures. Exemple avec 12 km/h : à 100 %, tu couvres un kilomètre en 5 minutes et 100 mètres en 30 secondes. À 90 %, soit 10,8 km/h, il faut environ 5 min 33 par kilomètre. Astuce piste : en 30 secondes à VMA, tu parcours ta VMA multipliée par 8,3, en mètres.",
      visual: { type: "table", head: ["% de VMA 12", "Vitesse", "Temps au km"], rows: [["100 %", "12 km/h", "5 min 00"], ["90 %", "10,8 km/h", "5 min 33"], ["80 %", "9,6 km/h", "6 min 15"], ["70 %", "8,4 km/h", "7 min 09"]] } },
    { h: "Les erreurs qui faussent tout", text: "Partir comme une fusée et finir en marchant : le résultat est faussé. Faire le test fatigué, après une grosse séance la veille. Le refaire sans cesse : la VMA évolue lentement, tous les deux ou trois mois suffit. Enfin, si tu reprends le sport ou as un souci de santé, construis d'abord ton endurance. Un test à fond n'est pas la première étape.",
      visual: { type: "beforeafter", before: { label: "Départ fusée", items: ["Première minute trop rapide", "Fin en marchant"] }, after: { label: "Départ régulier", items: ["Allure stable", "Dernière minute plus vite"] } } }
  ]
};

UARTICLES['c-courir-construire'] = {
  sections: [
    { h: "Le squelette d'une séance", text: "Tout fractionné suit le même plan. D'abord 15 à 20 minutes de footing pour préparer cœur, muscles et tendons. Puis quelques lignes droites : des accélérations progressives sur 60 à 80 mètres. Ensuite le corps de séance, les blocs d'effort. Enfin 10 minutes de footing lent. Sauter l'échauffement, c'est demander à un moteur froid de tourner à fond.",
      visual: { type: "curve", points: [[0, 20], [22, 32], [25, 60], [28, 32], [36, 85], [41, 40], [46, 85], [51, 40], [56, 85], [61, 40], [66, 85], [71, 40], [80, 25], [100, 15]], xLabel: "Temps", yLabel: "Intensité", marks: [{ x: 0, label: "Échauffement" }, { x: 36, label: "Blocs" }, { x: 80, label: "Retour au calme" }] } },
    { h: "Quatre boutons à régler", text: "Le corps de séance se règle avec quatre boutons : la durée de chaque effort, son intensité, la durée de récupération et le nombre de répétitions. Plus l'effort est long, moins il peut être rapide. D'une semaine à l'autre, tourne un seul bouton : une répétition de plus, ou une récupération un peu plus courte. Jamais tout en même temps.",
      visual: { type: "table", head: ["Bouton", "Exemple", "Pour progresser"], rows: [["Durée d'effort", "1 min", "+15 s"], ["Intensité", "Allure VMA", "On la garde"], ["Récupération", "1 min de trot", "−15 s"], ["Répétitions", "6", "+1 ou 2"]] } },
    { h: "Trois séances pour débuter", text: "Une séance de ce type par semaine suffit au début. Première idée : 8 fois 1 minute rapide, 1 minute de trot. Deuxième : 2 séries de 6 fois 30/30, avec 3 minutes de trot entre les séries. Troisième : 5 fois 2 minutes à allure soutenue, avec 1 minute 30 de trot. À chaque fois, échauffement et retour au calme compris.",
      visual: { type: "steps", items: ["8 × 1 min / 1 min", "2 × 6 × 30/30", "5 × 2 min soutenu"] } },
    { h: "Ce qui fait rater une séance", text: "Courir les premières répétitions trop vite, puis s'effondrer. Ajouter des répétitions parce qu'on se sent bien ce jour-là. Enchaîner deux séances dures de suite. La bonne séance se termine avec l'impression que tu aurais pu en faire une de plus. C'est la régularité, semaine après semaine, qui fait progresser, pas l'exploit d'un soir.",
      visual: { type: "beforeafter", before: { label: "Séance ratée", items: ["Départ trop vite", "Fin à l'agonie"] }, after: { label: "Séance réussie", items: ["Allures régulières", "Une de plus possible"] } } }
  ]
};

UARTICLES['c-courir-3030'] = {
  sections: [
    { h: "Pourquoi ça marche", text: "À ta VMA, tu ne tiens que quelques minutes d'affilée. En coupant l'effort en tranches de 30 secondes, séparées par 30 secondes de trot, tu cumules bien plus de temps à cette allure. La récupération est trop courte pour que le cœur redescende beaucoup : il reste haut, et c'est ce qui travaille. Véronique Billat a étudié et popularisé ce format.",
      visual: { type: "pattern", bpm: 60, rows: [{ label: "30 s vite", steps: "xxxx....xxxx...." }, { label: "30 s trot", steps: "....xxxx....xxxx" }] } },
    { h: "Comment le courir", text: "Après 20 minutes de footing, lance tes 30 secondes à ton allure VMA, pas plus vite. Puis 30 secondes de trot lent, sans t'arrêter. Avec une VMA de 12 km/h, les 30 secondes rapides couvrent 100 mètres. Sur une piste, des plots tous les 100 mètres font un repère parfait. Commence par 2 séries de 6 à 8, avec 3 à 5 minutes de trot entre les séries.",
      visual: { type: "steps", items: ["Footing 20 min", "Série de 6 à 8", "Trot 3 à 5 min", "Deuxième série", "Footing 10 min"] } },
    { h: "Progresser pas à pas", text: "Les semaines suivantes, ajoute une ou deux répétitions par série, jusqu'à 2 séries de 10 à 12. Seulement ensuite, essaie des formats plus longs, comme 1 minute rapide et 1 minute de trot. Au début, garde une seule séance de ce type par semaine. Le reste de ta semaine se court en footing facile.",
      visual: { type: "bars", items: [{ label: "Début : 2 × 6", v: 50 }, { label: "Puis 2 × 8", v: 67 }, { label: "Puis 2 × 10", v: 83 }, { label: "Puis 2 × 12", v: 100 }] } },
    { h: "Les erreurs à éviter", text: "Erreur numéro un : courir les premières 30 secondes en sprint. Tu exploses dès la cinquième. Deuxième erreur : marcher ou s'arrêter pendant la récupération, ce qui fait chuter le cœur et casse l'effet recherché. Troisième : des distances qui fondent au fil des répétitions. Si tu ne tiens plus l'allure, arrête la série : elle a déjà fait son travail.",
      visual: { type: "beforeafter", before: { label: "30/30 raté", items: ["Sprint au départ", "Arrêt pendant la récup"] }, after: { label: "30/30 réussi", items: ["Allure VMA, pas plus", "Trot continu"] } } }
  ]
};

UARTICLES['c-courir-seuil'] = {
  sections: [
    { h: "Le point de bascule", text: "En footing, tes muscles produisent un peu de lactate et le réutilisent sans peine. Quand l'allure monte, la production finit par dépasser le recyclage : le lactate s'accumule dans le sang, signe que l'effort ne pourra plus durer très longtemps. Le seuil, c'est l'allure juste avant cette bascule. Dur, mais stable. Au test de la parole : quelques mots, pas de phrases.",
      visual: { type: "curve", points: [[0, 10], [30, 12], [50, 16], [65, 22], [75, 32], [85, 50], [95, 80], [100, 100]], xLabel: "Vitesse", yLabel: "Lactate dans le sang", marks: [{ x: 75, label: "Seuil" }] } },
    { h: "Pourquoi l'entraîner", text: "Travailler au seuil repousse ce point de bascule : tu peux courir plus vite avant que ça ne devienne intenable. C'est une allure clé pour le 10 km et le semi-marathon. En trail, elle ressemble à l'effort des longues montées courues. Bonus : la séance est moins traumatisante qu'un fractionné à VMA, car l'allure reste plus modérée.",
      visual: { type: "beforeafter", before: { label: "Sans travail au seuil", items: ["Souffle haché tôt", "Allure qui s'effondre"] }, after: { label: "Avec travail au seuil", items: ["Allure tenue plus longtemps", "Montées plus fluides"] } } },
    { h: "Séances pour commencer", text: "Pour débuter : 2 fois 8 minutes à allure seuil, avec 2 minutes de trot entre les deux. Quand c'est maîtrisé, passe à 3 fois 8 minutes, puis à 2 fois 12. En chiffres, on vise souvent 80 à 90 % de la VMA : avec une VMA de 12 km/h, environ 9,6 à 10,8 km/h. Sur sentier, une longue côte régulière fait très bien l'affaire.",
      visual: { type: "table", head: ["Étape", "Blocs", "Récupération"], rows: [["Débuter", "2 × 8 min", "2 min de trot"], ["Ensuite", "3 × 8 min", "2 min de trot"], ["Plus tard", "2 × 12 min", "3 min de trot"]] } },
    { h: "Au métronome, pas en crescendo", text: "Le piège du seuil : vouloir aller plus vite à chaque bloc. Le seuil se court régulier. Si le dernier bloc est nettement plus lent que le premier, ou si tu ne peux plus dire un mot, tu étais au-dessus. Mieux vaut finir un peu frustré qu'à bout de souffle. La séance réussie, c'est celle que tu pourrais presque refaire.",
      visual: { type: "gauge", min: 50, max: 100, value: 85, unit: "% VMA", label: "Zone du seuil", zones: [{ to: 75, label: "Endurance" }, { to: 90, label: "Seuil" }, { to: 100, label: "VMA" }] } }
  ]
};

UARTICLES['c-courir-cotes-vite'] = {
  sections: [
    { h: "Pourquoi la côte", text: "En montée, tu dois pousser plus fort pour avancer. Le cœur et les muscles travaillent beaucoup, alors que la vitesse reste modérée. Résultat : un gros effort, avec moins de chocs à chaque pas qu'un sprint sur le plat. Les côtes renforcent mollets, cuisses et fessiers, et préparent directement aux montées de trail.",
      visual: { type: "compare", a: { label: "Fractionné sur le plat", items: ["Vitesse élevée", "Chocs plus forts"] }, b: { label: "Fractionné en côte", items: ["Vitesse modérée", "Muscles très sollicités"] } } },
    { h: "Choisir sa côte", text: "Cherche une pente régulière, assez longue pour monter 45 secondes à 1 minute, et assez douce pour courir sans devoir marcher. Pour débuter, un chemin roulant vaut mieux que des cailloux instables. Repère un point de départ et un point d'arrivée fixes, un arbre ou un panneau. Tu pourras comparer d'une semaine à l'autre.",
      visual: { type: "steps", items: ["Pente régulière", "45 s à 1 min", "Sol stable", "Repères fixes"] } },
    { h: "La séance type", text: "Après 20 minutes de footing sur le plat, monte la côte fort mais en contrôle, sans sprint. Redescends en trottinant : c'est ta récupération. Commence par 6 montées, puis ajoute-en une ou deux par semaine, jusqu'à 10. Termine par 10 minutes de footing tranquille. Les montées doivent toutes se ressembler.",
      visual: { type: "curve", points: [[0, 10], [10, 10], [15, 70], [22, 10], [27, 70], [34, 10], [39, 70], [46, 10], [51, 70], [58, 10], [63, 70], [70, 10], [75, 70], [82, 10], [100, 10]], xLabel: "Temps", yLabel: "Altitude", marks: [{ x: 0, label: "Footing" }, { x: 15, label: "Montée forte" }, { x: 22, label: "Descente au trot" }] } },
    { h: "Technique et erreurs", text: "En montée, raccourcis la foulée, garde le buste droit et légèrement penché vers l'avant, et pousse avec les bras. Regarde quelques mètres devant toi, pas tes pieds. Erreurs fréquentes : partir trop fort et finir en marchant, ou dévaler la descente à toute allure. Les descentes rapides malmènent cuisses et tendons. Trottine-les.",
      visual: { type: "table", head: ["Partie", "Consigne"], rows: [["Foulée", "Courte et dynamique"], ["Buste", "Droit, un peu penché"], ["Bras", "Ils poussent"], ["Regard", "Quelques mètres devant"], ["Descente", "Trot souple"]] } }
  ]
};

UARTICLES['c-courir-48h'] = {
  sections: [
    { h: "Le progrès vient après", text: "Une séance dure ne te rend pas plus fort sur le moment : elle te fatigue. C'est pendant la récupération que le corps répare et se renforce. Si tu remets une séance intense trop tôt, tu frappes sur un chantier pas fini. Environ 48 heures de facile ou de repos laissent le temps à ce travail de se faire.",
      visual: { type: "curve", points: [[0, 50], [10, 50], [16, 28], [30, 36], [48, 50], [64, 60], [80, 57], [100, 52]], xLabel: "Temps", yLabel: "Forme", marks: [{ x: 10, label: "Séance dure" }, { x: 64, label: "Un peu plus fort" }] } },
    { h: "Organiser sa semaine", text: "Place tes deux séances intenses avec au moins un jour calme entre elles. Le lendemain d'une séance dure : footing très lent ou repos. La sortie longue, même à allure facile, fatigue aussi : éloigne-la des jours durs. Et si tu cours trois fois par semaine, une seule séance dure suffit largement.",
      visual: { type: "bars", items: [{ label: "Lundi : dur", v: 85 }, { label: "Mardi : facile", v: 30 }, { label: "Mercredi : repos", v: 0 }, { label: "Jeudi : dur", v: 85 }, { label: "Vendredi : facile", v: 30 }, { label: "Samedi : long", v: 55 }, { label: "Dimanche : repos", v: 0 }] } },
    { h: "Qu'est-ce qui compte comme dur ?", text: "Fractionné, seuil, côtes rapides, compétition : tout ça est dur. Une longue sortie de trail avec beaucoup de dénivelé aussi, même courue lentement. Les longues descentes, en particulier, abîment les fibres musculaires et laissent souvent des courbatures plusieurs jours. Compte-les dans ta fatigue, même si ton souffle est resté calme.",
      visual: { type: "compare", a: { label: "Dur", items: ["Fractionné", "Seuil", "Côtes rapides", "Gros dénivelé"] }, b: { label: "Facile", items: ["Footing lent", "Marche", "Vélo tranquille"] } } },
    { h: "Écouter les signaux", text: "48 heures, c'est un repère moyen. Certains jours, il en faut plus : nuit courte, stress, chaleur. Jambes lourdes au réveil, cœur qui monte plus vite que d'habitude pour un même effort, envie en berne : décale ta séance dure. Un jour de récupération en plus ne t'a jamais fait régresser.",
      visual: { type: "flow", items: ["Jambes lourdes ?", "Nuit courte ?", "Décaler la séance", "Repartir frais"] } }
  ]
};

UARTICLES['c-courir-recup-fractionne'] = {
  sections: [
    { h: "La récup fait partie de l'effort", text: "Dans un fractionné, la récupération n'est pas une pause. Elle règle la difficulté de toute la séance. Trop courte, tu attaques chaque répétition plus fatigué. Trop passive, ton corps se refroidit. Une bonne récupération te permet de courir la dernière répétition aussi bien que la première. C'est ça, une séance de qualité.",
      visual: { type: "flow", items: ["Effort", "Récup active", "Effort", "Récup active"], loop: true } },
    { h: "Trotter ou marcher ?", text: "Sur les efforts courts, comme le 30/30, trottine pendant la récupération : le cœur reste assez haut et l'effort suivant démarre plus facilement. Sur des efforts plus longs, avec 2 ou 3 minutes de récupération, tu peux marcher un peu au début, puis trottiner. À éviter : s'arrêter net, plié en deux, les mains sur les genoux.",
      visual: { type: "table", head: ["Effort", "Récupération", "Comment"], rows: [["30 s", "30 s", "Trot lent"], ["1 min", "1 min", "Trot lent"], ["3 à 8 min", "2 à 3 min", "Marche puis trot"]] } },
    { h: "Lire sa séance", text: "Note la distance ou le temps de chaque répétition. S'ils restent proches, c'est gagné. Si les dernières s'effondrent, comme ici, la séance était trop dure : départ trop rapide, récupération trop courte ou fatigue accumulée. La prochaine fois, ralentis un peu les premières répétitions, ou allonge la récupération.",
      visual: { type: "bars", items: [{ label: "Rép. 1", v: 95 }, { label: "Rép. 2", v: 92 }, { label: "Rép. 3", v: 86 }, { label: "Rép. 4", v: 79 }, { label: "Rép. 5", v: 71 }, { label: "Rép. 6", v: 62 }] } },
    { h: "Et après la séance", text: "La récupération continue une fois la séance finie. Dix minutes de footing lent, de quoi boire, un vrai repas dans les heures qui suivent et une bonne nuit. Le lendemain, footing facile ou repos. Et souviens-toi : finir en pensant « j'aurais pu en faire une de plus », c'est le signe d'une séance réussie.",
      visual: { type: "steps", items: ["Footing lent 10 min", "Boire et manger", "Bien dormir", "Lendemain facile"] } }
  ]
};
