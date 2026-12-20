/* Catalogue des programmes : exercices, séances types, sports et indicateurs de progrès.
   eq = matériel minimum : 0 rien, 1 petit matériel (haltères, élastiques, barre de traction,
   corde, kettlebell, sac), 2 salle. Chaque séance a un seul exercice par rôle ; le moteur
   (js/programmes.js) prend l'exercice le plus adapté au matériel, « Remplacer » propose les
   autres du même rôle.
   alt = exercice moins courant : jamais choisi d'office, seulement proposé par « Remplacer ».
   r = [débutant, régulier, confirmé] (répétitions, secondes, minutes ou rounds selon l'unité).
   Pour ajouter un sport : ajouter ses séances dans SESSIONS puis un objet dans SPORTS. */
(function () {
  const X = (id, n, role, eq, unit, cons, alt) => ({ id, n, role, eq, unit, cons, ...(alt ? { alt: true } : {}) });
  const A = (...a) => X(...a, true);
  const EXOS = [
    // Poussée haut du corps
    X('dev-couche', 'Développé couché', 'force-haut', 2, 'reps', 'Barre au bas des pectoraux, coudes à 45°, pieds au sol.'),
    X('dev-militaire', 'Développé militaire', 'force-haut', 2, 'reps', 'Debout, gainé, la barre monte au-dessus de la tête.'),
    X('dev-halteres', 'Développé haltères au sol ou sur banc', 'force-haut', 1, 'reps', 'Descente lente, coudes à 45°.'),
    X('dev-epaules-halteres', 'Développé épaules haltères', 'force-haut', 1, 'reps', 'Assis ou debout, sans cambrer.'),
    X('pompes', 'Pompes', 'force-haut', 0, 'reps', 'Corps gainé, poitrine près du sol. Trop dur : sur les genoux.'),
    A('pompes-pieds-sureleves', 'Pompes pieds surélevés', 'force-haut', 0, 'reps', 'Pieds sur une chaise, corps bien droit.'),
    A('pompes-diamant', 'Pompes diamant', 'force-haut', 0, 'reps', 'Mains rapprochées sous la poitrine, coudes le long du corps.'),
    A('dips-support', 'Dips sur support bas', 'force-haut', 0, 'reps', 'Mains sur un canapé ou une chaise, descends à 90° aux coudes.'),
    X('dev-incline-halteres', 'Développé incliné haltères', 'force-haut', 2, 'reps', 'Banc incliné, descente lente jusqu\'aux pectoraux.', true),
    // Tirage
    X('rowing-barre', 'Rowing barre', 'tirage', 2, 'reps', 'Buste penché, dos plat, la barre vient au nombril.'),
    X('tirage-poulie', 'Tirage vertical à la poulie', 'tirage', 2, 'reps', 'Tire vers le haut de la poitrine, épaules basses.'),
    X('tractions', 'Tractions', 'tirage', 1, 'reps', 'Menton au-dessus de la barre. Trop dur : avec élastique ou en négatif.'),
    X('rowing-haltere', 'Rowing haltère un bras', 'tirage', 1, 'reps', 'Appui sur un banc ou une chaise, coude le long du corps.'),
    A('tirage-elastique', 'Tirage élastique', 'tirage', 1, 'reps', 'Élastique accroché devant toi, serre les omoplates.'),
    X('rowing-table', 'Rowing inversé sous une table', 'tirage', 0, 'reps', 'Allongé sous une table solide, tire la poitrine vers le bord.'),
    A('tirage-serviette', 'Tirage serviette sur une porte', 'tirage', 0, 'reps', 'Serviette coincée dans une porte fermée, penche-toi en arrière et tire.'),
    // Bas du corps
    X('squat-barre', 'Squat barre', 'force-bas', 2, 'reps', 'Dos droit, descends au moins à la parallèle.'),
    X('souleve-terre', 'Soulevé de terre', 'force-bas', 2, 'reps', 'Dos plat, la barre frôle les jambes.'),
    X('goblet-squat', 'Goblet squat', 'force-bas', 1, 'reps', 'Haltère ou kettlebell contre la poitrine, coudes entre les genoux.'),
    X('souleve-roumain-halteres', 'Soulevé de terre roumain haltères', 'force-bas', 1, 'reps', 'Jambes presque tendues, bascule le bassin vers l\'arrière.'),
    X('squat', 'Squats', 'force-bas', 0, 'reps', 'Pieds largeur d\'épaules, talons au sol.'),
    A('squat-bulgare', 'Squat bulgare', 'force-bas', 0, 'reps', 'Pied arrière sur une chaise ; répétitions par jambe.'),
    X('fentes', 'Fentes', 'force-bas', 0, 'reps', 'Genou arrière près du sol ; répétitions par jambe.'),
    A('pont-fessier-1j', 'Pont fessier sur une jambe', 'force-bas', 0, 'reps', 'Pousse dans le talon, serre les fessiers en haut ; par jambe.'),
    // Explosivité
    X('box-jump', 'Sauts sur box', 'explo', 2, 'reps', 'Réception souple, redescends en marchant.'),
    X('swing-kettlebell', 'Swing kettlebell', 'explo', 1, 'reps', 'Le mouvement vient des hanches, pas des bras.'),
    X('squats-sautes', 'Squats sautés', 'explo', 0, 'reps', 'Saute le plus haut possible, réception amortie.'),
    A('sauts-longueur', 'Sauts en longueur sans élan', 'explo', 0, 'reps', 'Bras qui lancent, réception stable.'),
    A('pompes-explosives', 'Pompes explosives', 'explo', 0, 'reps', 'Pousse fort pour décoller les mains. Sur les genoux si besoin.'),
    A('fentes-sautees', 'Fentes sautées', 'explo', 0, 'reps', 'Change de jambe en l\'air ; total des deux jambes.'),
    // Gainage
    A('roue-abdos', 'Roue abdominale', 'gainage', 1, 'reps', 'À genoux, avance sans creuser le dos.'),
    X('gainage', 'Gainage planche', 'gainage', 0, 's', 'Sur les avant-bras, corps droit, ventre rentré.'),
    X('gainage-lateral', 'Gainage latéral', 'gainage', 0, 's', 'Sur un avant-bras, bassin haut ; durée par côté.'),
    A('dead-bug', 'Dead bug', 'gainage', 0, 'reps', 'Dos collé au sol, bras et jambe opposés s\'allongent lentement.'),
    // Épaules et dos (santé des épaules)
    X('face-pull', 'Face pull à la poulie', 'prevention', 2, 'reps', 'Corde à hauteur du visage, tire vers le front en ouvrant les coudes.'),
    X('elevations-laterales', 'Élévations latérales haltères', 'prevention', 1, 'reps', 'Bras presque tendus, monte jusqu\'aux épaules, sans élan.'),
    X('superman', 'Superman', 'prevention', 0, 'reps', 'Allongé sur le ventre, décolle bras et jambes 2 s puis repose.'),
    // Prévention des blessures
    A('rotation-externe-elastique', 'Rotations externes à l\'élastique', 'prevention', 1, 'reps', 'Coude collé au corps, tourne l\'avant-bras vers l\'extérieur.'),
    A('ytw', 'Y-T-W au sol', 'prevention', 0, 'reps', 'Allongé sur le ventre, bras en Y, T puis W, pouces vers le haut.'),
    A('mollets-excentriques', 'Mollets excentriques', 'prevention', 0, 'reps', 'Sur une marche, monte sur deux pieds, redescends lentement sur un.'),
    A('nordic', 'Nordic ischios', 'prevention', 0, 'reps', 'À genoux, pieds bloqués, descends le buste le plus lentement possible.'),
    // Cardio
    X('jumping-jacks', 'Jumping jacks', 'cardio', 0, 's', 'Écarte bras et jambes en sautant, rythme régulier.'),
    X('rameur', 'Rameur', 'cardio', 2, 's', 'Effort soutenu ; les jambes poussent, puis les bras tirent.'),
    X('corde', 'Corde à sauter', 'cardio', 1, 's', 'Petits sauts sur l\'avant des pieds.'),
    X('burpees', 'Burpees', 'cardio', 0, 's', 'Poitrine au sol, saut en haut, rythme régulier.'),
    X('montees-genoux', 'Montées de genoux', 'cardio', 0, 's', 'Genoux à hauteur de hanches, bras actifs.'),
    X('mountain-climbers', 'Mountain climbers', 'cardio', 0, 's', 'En planche, ramène les genoux vite et en alternance.'),
    // Savate : rounds
    X('sac-frappe', 'Rounds au sac', 'rounds', 1, 'rounds', 'Rounds de 2 min, enchaînements poings-pieds, 1 min de repos.'),
    X('shadow-savate', 'Shadow boxing', 'rounds', 0, 'rounds', 'Rounds de 2 min, enchaînements poings-pieds et jeu de jambes, 1 min de repos.'),
    // Course
    X('footing', 'Footing en endurance', 'endurance', 0, 'min', 'Allure où tu peux parler.'),
    X('sortie-longue', 'Sortie longue', 'sortie-longue', 0, 'min', 'Allure facile, régulière.'),
    X('fractionne-30-30', 'Fractionné 30/30', 'fractionne', 0, 'reps', 'Après 15 min d\'échauffement : 30 s vite, 30 s trottiné.'),
    X('fractionne-400', 'Fractionné 400 m', 'fractionne', 0, 'reps', 'Après échauffement : 400 m vite, 1 min 30 de récup.'),
    X('cotes', 'Montées de côte', 'fractionne', 0, 'reps', '30 à 45 s en côte, retour en marchant.'),
    // Vitesse, appuis, réaction (sports co)
    X('sprints-10', 'Sprints 10 m', 'vitesse', 0, 'reps', 'Départ arrêté, à fond, retour en marchant (1 min).'),
    X('sprints-30', 'Sprints 30 m', 'vitesse', 0, 'reps', 'Accélère progressivement puis à fond, récup complète.'),
    X('departs-signal', 'Départs au signal', 'vitesse', 0, 'reps', 'Allongé ou assis, démarre sur un clap ou un son, 10 m.'),
    X('echelle-rythme', 'Échelle de rythme', 'agilite', 1, 'reps', 'Appuis rapides et légers, regard devant.'),
    X('navette-5-10-5', 'Navette 5-10-5', 'agilite', 0, 'reps', 'Changements de direction : 5 m, 10 m, 5 m, touche le sol.'),
    X('slalom-plots', 'Slalom entre plots', 'agilite', 0, 'reps', '6 plots (ou bouteilles) en zigzag, appuis courts.'),
    X('reaction-balle', 'Réaction à la balle', 'reaction', 0, 'reps', 'Un partenaire ou un mur renvoie la balle, réagis au plus vite.'),
    X('plongeons', 'Plongeons et relevés', 'reaction', 0, 'reps', 'Sur un tapis : plongeon d\'un côté, relevé, plongeon de l\'autre.'),
    X('pas-chasses-reaction', 'Pas chassés au signal', 'reaction', 0, 'reps', 'Position de gardien, déplacement latéral rapide au signal.'),
    // Intermittent
    X('intermittent-15-15', 'Intermittent 15/15', 'intermittent', 0, 'min', 'Blocs de 15 s vite / 15 s trottiné ; durée totale par bloc.'),
    X('intermittent-30-30', 'Intermittent 30/30', 'intermittent', 0, 'min', 'Blocs de 30 s vite / 30 s trottiné ; durée totale par bloc.'),
    // Puissance haut du corps (lancers, duels)
    X('lancer-medecine-ball', 'Lancers médecine-ball contre un mur', 'puissance-haut', 1, 'reps', 'Lance fort à deux mains, comme une passe ou un tir.'),
    X('pompes-claquees', 'Pompes claquées', 'puissance-haut', 0, 'reps', 'Pousse fort pour taper dans les mains. Sur les genoux si besoin.'),
    X('lancer-elastique', 'Geste de tir à l\'élastique', 'puissance-haut', 1, 'reps', 'Élastique accroché derrière toi, geste de tir rapide.'),
    // Prévention complémentaire
    X('copenhague', 'Copenhague (adducteurs)', 'prevention-jambes', 0, 's', 'Gainage latéral, jambe du dessus sur une chaise ; par côté.'),
    X('nordic-jambes', 'Nordic ischios', 'prevention-jambes', 0, 'reps', 'À genoux, pieds bloqués, descends le buste le plus lentement possible.'),
    X('equilibre-1j', 'Équilibre sur une jambe', 'prevention-jambes', 0, 's', 'Yeux fermés ou sur un coussin pour les chevilles ; par jambe.'),
    // Mobilité
    X('mobilite', 'Mobilité hanches, épaules, chevilles', 'mobilite', 0, 'min', 'Cercles, fentes basses, ouverture des épaules.'),
    X('etirements', 'Étirements', 'mobilite', 0, 'min', 'Jambes, dos et épaules, 30 s par position.'),
    X('rouleau', 'Rouleau de massage', 'mobilite', 1, 'min', 'Mollets, cuisses, dos, lentement.'),
  ];

  const S = (n, type, dur, slots) => ({ n, type, dur, slots: slots.map(([role, s, r]) => ({ role, s, r })) });
  const SESSIONS = {
    // Savate combat : prépa autour des entraînements du club
    'sv-haut': S('Force haut du corps', 'muscu', 40, [['force-haut', 4, [8, 10, 12]], ['tirage', 4, [8, 10, 12]], ['gainage', 3, [30, 40, 50]], ['prevention', 2, [10, 12, 15]]]),
    'sv-explo': S('Explosivité et gainage', 'muscu', 35, [['explo', 4, [5, 6, 8]], ['force-bas', 3, [8, 10, 12]], ['gainage', 3, [30, 40, 50]], ['prevention', 2, [8, 10, 12]]]),
    'sv-footing': S('Footing endurance', 'course', 35, [['endurance', 1, [25, 35, 45]]]),
    'sv-rounds': S('Cardio boxe', 'savate', 30, [['rounds', 1, [4, 6, 8]], ['cardio', 3, [30, 40, 45]]]),
    'sv-bas': S('Force bas du corps', 'muscu', 40, [['force-bas', 4, [8, 10, 12]], ['explo', 3, [5, 6, 8]], ['tirage', 3, [8, 10, 12]], ['gainage', 3, [30, 40, 50]]]),
    'sv-fract': S('Fractionné', 'course', 30, [['fractionne', 1, [6, 8, 10]]]),
    // Muscu : force
    'mf-bas': S('Force : bas du corps', 'muscu', 50, [['force-bas', 5, [5, 5, 5]], ['tirage', 4, [6, 6, 6]], ['gainage', 3, [30, 40, 50]]]),
    'mf-haut': S('Force : haut du corps', 'muscu', 50, [['force-haut', 5, [5, 5, 5]], ['explo', 3, [4, 5, 5]], ['prevention', 2, [10, 12, 15]]]),
    'mf-full': S('Force : corps entier', 'muscu', 50, [['force-bas', 3, [6, 6, 6]], ['force-haut', 3, [6, 6, 6]], ['tirage', 3, [6, 6, 6]]]),
    // Muscu : prise de muscle
    'mm-haut': S('Muscle : haut du corps', 'muscu', 50, [['force-haut', 4, [10, 10, 12]], ['tirage', 4, [10, 10, 12]], ['prevention', 3, [12, 15, 15]]]),
    'mm-bas': S('Muscle : bas du corps', 'muscu', 50, [['force-bas', 4, [10, 12, 12]], ['gainage', 3, [30, 40, 50]], ['prevention', 2, [8, 10, 12]]]),
    'mm-full': S('Muscle : corps entier', 'muscu', 50, [['force-bas', 3, [10, 12, 12]], ['force-haut', 3, [10, 12, 12]], ['tirage', 3, [10, 12, 12]], ['gainage', 3, [30, 40, 50]]]),
    // Muscu : remise en forme
    'rf-full': S('Remise en forme : corps entier', 'muscu', 40, [['force-bas', 3, [10, 12, 15]], ['force-haut', 3, [8, 10, 12]], ['tirage', 3, [10, 12, 12]], ['gainage', 3, [20, 30, 40]]]),
    'rf-full2': S('Remise en forme : jambes et gainage', 'muscu', 35, [['force-bas', 3, [12, 15, 15]], ['prevention', 3, [10, 12, 15]], ['gainage', 3, [20, 30, 40]]]),
    'circuit': S('Circuit cardio', 'cardio', 25, [['cardio', 4, [30, 40, 45]], ['gainage', 3, [30, 40, 50]]]),
    // Course
    'co-ef': S('Footing endurance', 'course', 40, [['endurance', 1, [30, 40, 50]]]),
    'co-fract': S('Fractionné', 'course', 40, [['fractionne', 1, [6, 8, 10]]]),
    'co-long': S('Sortie longue', 'course', 60, [['sortie-longue', 1, [45, 55, 65]]]),
    'co-long-semi': S('Sortie longue', 'course', 80, [['sortie-longue', 1, [60, 75, 90]]]),
    'co-renfo': S('Renforcement du coureur', 'muscu', 30, [['force-bas', 3, [10, 12, 15]], ['gainage', 3, [30, 40, 50]], ['prevention', 2, [10, 12, 15]]]),
    // Football et handball
    'ft-vitesse': S('Vitesse et appuis', 'cardio', 40, [['vitesse', 1, [6, 8, 10]], ['agilite', 1, [4, 6, 8]], ['explo', 3, [5, 6, 6]], ['gainage', 3, [30, 40, 50]]]),
    'ft-force': S('Force et prévention', 'muscu', 45, [['force-bas', 4, [6, 8, 8]], ['prevention-jambes', 3, [5, 6, 8]], ['tirage', 3, [8, 10, 10]], ['gainage', 3, [30, 40, 50]]]),
    'ft-endurance': S('Endurance intermittente', 'course', 35, [['intermittent', 2, [6, 8, 10]], ['agilite', 1, [3, 4, 6]]]),
    'gk-reaction': S('Réaction et détente', 'cardio', 40, [['reaction', 3, [6, 8, 10]], ['explo', 4, [5, 6, 6]], ['vitesse', 1, [4, 6, 8]], ['gainage', 3, [30, 40, 50]]]),
    'gk-haut': S('Haut du corps et épaules', 'muscu', 40, [['force-haut', 3, [8, 10, 12]], ['tirage', 3, [8, 10, 12]], ['prevention', 3, [10, 12, 15]], ['gainage', 3, [30, 40, 50]]]),
    'hd-haut': S('Haut du corps et tir', 'muscu', 45, [['puissance-haut', 4, [5, 6, 8]], ['force-haut', 3, [8, 10, 10]], ['tirage', 3, [8, 10, 10]], ['prevention', 3, [10, 12, 15]]]),
    'hd-duel': S('Force pour les duels', 'muscu', 45, [['force-bas', 4, [6, 6, 8]], ['force-haut', 4, [6, 6, 8]], ['tirage', 3, [6, 8, 8]], ['gainage', 3, [40, 50, 60]]]),
    // Football américain
    'fu-force': S('Force lourde', 'muscu', 50, [['force-bas', 5, [5, 5, 6]], ['force-haut', 5, [5, 5, 6]], ['tirage', 4, [6, 8, 8]], ['gainage', 3, [30, 40, 50]]]),
    'fu-explo': S('Explosivité et poussée', 'muscu', 45, [['explo', 4, [4, 5, 6]], ['puissance-haut', 4, [5, 6, 6]], ['force-bas', 3, [6, 6, 8]], ['prevention-jambes', 2, [5, 6, 8]]]),
    'qb-lancer': S('Bras et gainage du quarterback', 'muscu', 40, [['puissance-haut', 3, [5, 6, 8]], ['prevention', 3, [12, 15, 15]], ['tirage', 3, [8, 10, 12]], ['gainage', 3, [30, 40, 50]]]),
    // Natation (à sec, en plus des séances en bassin)
    'na-haut': S('Tirage et épaules', 'muscu', 40, [['tirage', 4, [8, 10, 12]], ['force-haut', 3, [8, 10, 12]], ['prevention', 3, [12, 15, 15]], ['gainage', 3, [30, 40, 50]]]),
    'na-explo': S('Départs et virages', 'muscu', 35, [['explo', 4, [5, 6, 8]], ['force-bas', 3, [8, 10, 12]], ['gainage', 3, [30, 40, 50]], ['prevention-jambes', 2, [20, 30, 40]]]),
    'na-gainage': S('Gainage et mobilité des épaules', 'mobilite', 30, [['gainage', 3, [30, 40, 50]], ['mobilite', 1, [10, 15, 15]]]),
    // Commun
    'mob': S('Mobilité', 'mobilite', 20, [['mobilite', 1, [15, 20, 20]]]),
  };

  const SPORTS = [
    { id: 'savate', n: 'Sport de combat', d: 'Boxe, savate, MMA… préparation autour du club.', club: { type: 'savate', n: 'Entraînement club', dur: 90 },
      ind: ['poids', 'rounds-tenus', 'test-5km', 'kg-squat', 'kg-dev-couche', 'tractions-max', 'pompes-1min'],
      postes: [{ id: 'combat', n: 'Combat', sessions: ['sv-haut', 'sv-explo', 'sv-footing', 'sv-bas', 'sv-rounds', 'sv-fract', 'mob'] }] },
    { id: 'muscu', n: 'Musculation', d: 'Force, prise de masse ou remise en forme.', club: null,
      ind: ['kg-squat', 'kg-dev-couche', 'kg-souleve', 'kg-dev-militaire', 'tractions-max', 'pompes-1min', 'squats-1min', 'poids'],
      postes: [
        { id: 'force', n: 'Force', sessions: ['mf-bas', 'mf-haut', 'mf-full', 'mob', 'circuit'] },
        { id: 'muscle', n: 'Prise de masse', sessions: ['mm-haut', 'mm-bas', 'mm-full', 'circuit', 'mob'] },
        { id: 'forme', n: 'Remise en forme', sessions: ['rf-full', 'circuit', 'rf-full2', 'co-ef', 'mob'] }] },
    { id: 'course', n: 'Course à pied', d: 'Du 5 km au marathon.', club: null,
      ind: ['test-5km', 'test-10km', 'gainage-max', 'poids'],
      postes: [
        { id: '5-10', n: '5 à 10 km', sessions: ['co-ef', 'co-fract', 'co-long', 'co-renfo', 'mob'] },
        { id: 'semi', n: 'Semi ou marathon', sessions: ['co-ef', 'co-long-semi', 'co-fract', 'co-renfo', 'mob'],
          ind: ['test-10km', 'test-semi', 'gainage-max', 'poids'] }] },
    { id: 'foot', hidden: true, n: 'Football', club: { type: 'foot', n: 'Entraînement club', dur: 90 }, match: true,
      ind: ['sprint-30m', 'detente', 'navette', 'gainage-max', 'poids'],
      postes: [
        { id: 'gardien', n: 'Gardien', sessions: ['gk-reaction', 'gk-haut', 'ft-force', 'mob'], ind: ['detente', 'sprint-10m', 'gainage-max', 'poids'] },
        { id: 'defenseur', n: 'Défenseur', sessions: ['ft-force', 'ft-vitesse', 'hd-duel', 'ft-endurance', 'mob'] },
        { id: 'milieu', n: 'Milieu', sessions: ['ft-endurance', 'ft-force', 'ft-vitesse', 'mob'] },
        { id: 'attaquant', n: 'Attaquant', sessions: ['ft-vitesse', 'ft-force', 'ft-endurance', 'mob'] }] },
    { id: 'hand', hidden: true, n: 'Handball', club: { type: 'hand', n: 'Entraînement club', dur: 90 }, match: true,
      ind: ['sprint-30m', 'detente', 'navette', 'pompes-1min', 'poids'],
      postes: [
        { id: 'gardien', n: 'Gardien', sessions: ['gk-reaction', 'ft-force', 'gk-haut', 'mob'], ind: ['detente', 'sprint-10m', 'gainage-max', 'poids'] },
        { id: 'ailier', n: 'Ailier', sessions: ['ft-vitesse', 'hd-haut', 'ft-force', 'mob'] },
        { id: 'arriere', n: 'Arrière / demi-centre', sessions: ['hd-haut', 'ft-force', 'ft-vitesse', 'mob'] },
        { id: 'pivot', n: 'Pivot', sessions: ['hd-duel', 'hd-haut', 'ft-endurance', 'mob'] }] },
    { id: 'footus', hidden: true, n: 'Football américain', club: { type: 'footus', n: 'Entraînement club', dur: 120 }, match: true,
      ind: ['sprint-40y', 'detente', 'agilite-5105', 'pompes-1min', 'poids'],
      postes: [
        { id: 'lignes', n: 'Lignes (offensive, défensive)', sessions: ['fu-force', 'fu-explo', 'hd-duel', 'mob'], ind: ['kg-squat', 'kg-dev-couche', 'sprint-10m', 'detente', 'pompes-1min', 'poids'] },
        { id: 'rapides', n: 'Joueurs rapides (receveurs, coureurs, arrières défensifs)', sessions: ['ft-vitesse', 'ft-force', 'fu-explo', 'mob'] },
        { id: 'lb-te', n: 'Linebackers et tight ends', sessions: ['fu-explo', 'ft-force', 'ft-vitesse', 'hd-duel', 'mob'], ind: ['sprint-40y', 'detente', 'kg-squat', 'pompes-1min', 'poids'] },
        { id: 'qb', n: 'Quarterback', sessions: ['qb-lancer', 'ft-vitesse', 'ft-force', 'mob'], ind: ['sprint-10m', 'agilite-5105', 'gainage-max', 'poids'] }] },
    { id: 'natation', hidden: true, n: 'Natation', club: { type: 'natation', n: 'Séance en bassin', dur: 75 }, match: false,
      ind: ['nage-50', 'nage-400', 'tractions-max', 'pompes-1min', 'gainage-max', 'poids'],
      postes: [
        { id: 'sprint', n: 'Sprint (50-100 m)', sessions: ['na-explo', 'na-haut', 'mob'], ind: ['nage-50', 'detente', 'tractions-max', 'pompes-1min', 'gainage-max'] },
        { id: 'demi-fond', n: 'Demi-fond (200 m et plus)', sessions: ['na-haut', 'na-gainage', 'na-explo', 'mob'], ind: ['nage-400', 'tractions-max', 'pompes-1min', 'gainage-max'] }] },
  ];

  // m : poids / test (chrono) / max (kg) / perf (répétitions, secondes, rounds…) ; label = nom repris dans les mesures.
  const INDICATORS = {
    'poids': { n: 'Poids', m: 'poids', unit: 'kg', better: 'down' },
    'test-5km': { n: 'Chrono 5 km', m: 'test', label: '5 km', better: 'down' },
    'test-10km': { n: 'Chrono 10 km', m: 'test', label: '10 km', better: 'down' },
    'test-semi': { n: 'Chrono semi-marathon', m: 'test', label: 'Semi-marathon', better: 'down' },
    'kg-squat': { n: 'Squat', m: 'max', label: 'Squat barre', unit: 'kg', better: 'up', eqMin: 2 },
    'kg-dev-couche': { n: 'Développé couché', m: 'max', label: 'Développé couché', unit: 'kg', better: 'up', eqMin: 2 },
    'kg-souleve': { n: 'Soulevé de terre', m: 'max', label: 'Soulevé de terre', unit: 'kg', better: 'up', eqMin: 2 },
    'kg-dev-militaire': { n: 'Développé militaire', m: 'max', label: 'Développé militaire', unit: 'kg', better: 'up', eqMin: 2 },
    'rounds-tenus': { n: 'Rounds de 2 min tenus à fond', m: 'perf', label: 'Rounds tenus', unit: 'rounds', better: 'up' },
    'tractions-max': { n: 'Tractions max', m: 'perf', label: 'Tractions max', unit: 'reps', better: 'up', eqMin: 1 },
    'pompes-1min': { n: 'Pompes en 1 min', m: 'perf', label: 'Pompes en 1 min', unit: 'reps', better: 'up', eqMax: 1 },
    'squats-1min': { n: 'Squats en 1 min', m: 'perf', label: 'Squats en 1 min', unit: 'reps', better: 'up', eqMax: 1 },
    'gainage-max': { n: 'Gainage max', m: 'perf', label: 'Gainage max', unit: 's', better: 'up' },
    'sprint-30m': { n: 'Sprint 30 m', m: 'perf', label: 'Sprint 30 m', unit: 's', better: 'down' },
    'sprint-10m': { n: 'Sprint 10 m', m: 'perf', label: 'Sprint 10 m', unit: 's', better: 'down' },
    'detente': { n: 'Détente verticale', m: 'perf', label: 'Détente verticale', unit: 'cm', better: 'up' },
    'navette': { n: 'Test navette (palier)', m: 'perf', label: 'Test navette', unit: 'palier', better: 'up' },
    'sprint-40y': { n: 'Sprint 40 yards (36,6 m)', m: 'perf', label: 'Sprint 40 yards', unit: 's', better: 'down' },
    'agilite-5105': { n: 'Navette 5-10-5', m: 'perf', label: 'Navette 5-10-5', unit: 's', better: 'down' },
    'nage-50': { n: 'Chrono 50 m nage', m: 'test', label: '50 m nage', better: 'down' },
    'nage-400': { n: 'Chrono 400 m nage', m: 'test', label: '400 m nage', better: 'down' },
  };

  // Sports proposés à la création d'un programme, dans cet ordre (les autres restent en réserve : hidden).
  const SHOWN = ['muscu', 'course', 'savate'];

  const LEVELS = [{ id: 'deb', n: 'Débutant', d: 'Je commence ou je reprends.' }, { id: 'reg', n: 'Régulier', d: 'Je m\'entraîne depuis quelques mois.' }, { id: 'conf', n: 'Confirmé', d: 'Plusieurs années de pratique.' }];
  const EQUIP = [{ id: 0, n: 'Rien', d: 'Poids du corps uniquement.' }, { id: 1, n: 'Petit matériel', d: 'Haltères, élastiques, barre de traction, corde, sac…' }, { id: 2, n: 'Salle', d: 'Barres, machines, poulies.' }];

  const api = { EXOS, SESSIONS, SPORTS, SHOWN, INDICATORS, LEVELS, EQUIP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetProgData = api;
})();
