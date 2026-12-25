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
  // L = exercice avec charge : répétitions fixes, on progresse en ajoutant du poids.
  const L = (...a) => ({ ...X(...a), load: true });
  // H = exercice aux haltères : h = 2 si on en tient deux (charge d'un seul), 1 si on n'en tient qu'un.
  // La charge proposée est alors toujours montable avec les disques déclarés (js/records.js, charges).
  const H = (h, e) => ({ ...e, h });
  const EXOS = [
    // Poussée haut du corps
    L('dev-couche', 'Développé couché', 'force-haut', 2, 'reps', 'Barre au bas des pectoraux, coudes à 45°, pieds au sol.'),
    L('dev-militaire', 'Développé militaire', 'force-haut', 2, 'reps', 'Debout, gainé, la barre monte au-dessus de la tête.'),
    H(2, L('dev-halteres', 'Développé haltères au sol ou sur banc', 'force-haut', 1, 'reps', 'Descente lente, coudes à 45°.')),
    H(2, L('dev-epaules-halteres', 'Développé épaules haltères', 'force-haut', 1, 'reps', 'Assis ou debout, sans cambrer.')),
    X('pompes', 'Pompes', 'force-haut', 0, 'reps', 'Corps gainé, poitrine près du sol. Trop dur : sur les genoux.'),
    H(1, { ...L('dev-militaire-1bras', 'Développé militaire un bras', 'force-haut', 1, 'reps', 'Debout, ventre serré, monte l\'haltère sans pencher le buste ; répétitions par bras.'), alt: true }),
    A('pompes-sac', 'Pompes avec un sac à dos chargé', 'force-haut', 0, 'reps', 'Sac bien serré en haut du dos, corps gainé, poitrine près du sol.'),
    X('pompes-pieds-sureleves', 'Pompes pieds surélevés', 'force-haut', 0, 'reps', 'Pieds sur une chaise, corps bien droit.'),
    X('dips', 'Dips', 'force-haut', 2, 'reps', 'Aux barres parallèles, descends à 90° aux coudes. Trop dur : avec élastique ou en négatif.'),
    X('pompes-diamant', 'Pompes diamant', 'triceps', 0, 'reps', 'Mains rapprochées sous la poitrine, coudes le long du corps.'),
    A('dips-support', 'Dips sur support bas', 'triceps', 0, 'reps', 'Mains sur un canapé ou une chaise, descends à 90° aux coudes.'),
    L('dev-incline-halteres', 'Développé incliné haltères', 'force-haut', 2, 'reps', 'Banc incliné, descente lente jusqu\'aux pectoraux.'),
    X('pompes-pike', 'Pompes piquées (pike)', 'force-haut', 0, 'reps', 'Fesses hautes, corps en V : la tête descend entre les mains. Travaille les épaules.'),
    // Tirage
    L('rowing-barre', 'Rowing barre', 'tirage', 2, 'reps', 'Buste penché, dos plat, la barre vient au nombril.'),
    L('tirage-poulie', 'Tirage vertical à la poulie', 'tirage', 2, 'reps', 'Tire vers le haut de la poitrine, épaules basses.'),
    X('tractions', 'Tractions', 'tirage', 1, 'reps', 'Menton au-dessus de la barre. Trop dur : avec élastique ou en négatif.'),
    H(1, L('rowing-haltere', 'Rowing haltère un bras', 'tirage', 1, 'reps', 'Appui sur un banc ou une chaise, coude le long du corps.')),
    X('tirage-elastique', 'Tirage élastique', 'tirage', 1, 'reps', 'Élastique accroché devant toi, serre les omoplates.'),
    X('rowing-table', 'Rowing inversé sous une table', 'tirage', 0, 'reps', 'Allongé sous une table solide, tire la poitrine vers le bord.'),
    A('tractions-supination', 'Tractions paumes vers toi', 'tirage', 1, 'reps', 'Mains à largeur d\'épaules, menton au-dessus de la barre, descente complète. Trop dur : descentes lentes seulement.'),
    A('tirage-serviette', 'Tirage serviette sur une porte', 'tirage', 0, 'reps', 'Serviette coincée dans une porte fermée, penche-toi en arrière et tire.'),
    // Bas du corps
    L('squat-barre', 'Squat barre', 'force-bas', 2, 'reps', 'Dos droit, descends au moins à la parallèle.'),
    L('souleve-terre', 'Soulevé de terre', 'force-bas', 2, 'reps', 'Dos plat, la barre frôle les jambes.'),
    H(1, L('goblet-squat', 'Goblet squat', 'force-bas', 1, 'reps', 'Haltère ou kettlebell contre la poitrine, coudes entre les genoux.')),
    H(2, L('souleve-roumain-halteres', 'Soulevé de terre roumain haltères', 'force-bas', 1, 'reps', 'Jambes presque tendues, bascule le bassin vers l\'arrière.')),
    X('squat', 'Squats', 'force-bas', 0, 'reps', 'Pieds largeur d\'épaules, talons au sol.'),
    X('squat-bulgare', 'Squat bulgare', 'force-bas', 0, 'reps', 'Pied arrière sur une chaise ; répétitions par jambe.'),
    X('fentes', 'Fentes', 'force-bas', 0, 'reps', 'Genou arrière près du sol ; répétitions par jambe.'),
    L('presse', 'Presse à cuisses', 'force-bas', 2, 'reps', 'Pieds largeur de hanches, descends jusqu\'à 90° aux genoux sans décoller le bas du dos.'),
    H(2, L('fentes-halteres', 'Fentes haltères', 'force-bas', 1, 'reps', 'Un haltère dans chaque main, buste droit ; répétitions par jambe.')),
    X('souleve-roumain-1j', 'Soulevé de terre roumain sur une jambe', 'force-bas', 0, 'reps', 'Dos plat, bascule le buste en tendant la jambe libre derrière ; par jambe. Un sac chargé si trop facile.'),
    H(2, { ...L('squat-bulgare-halteres', 'Squat bulgare haltères', 'force-bas', 1, 'reps', 'Un haltère dans chaque main, pied arrière sur une chaise ; répétitions par jambe.'), alt: true }),
    H(1, { ...L('souleve-roumain-1j-haltere', 'Soulevé de terre roumain sur une jambe, haltère', 'force-bas', 1, 'reps', 'Haltère du côté de la jambe libre, dos plat, bascule le buste ; répétitions par jambe.'), alt: true }),
    X('pont-fessier-1j', 'Pont fessier sur une jambe', 'force-bas', 0, 'reps', 'Pousse dans le talon, serre les fessiers en haut ; par jambe.'),
    // Explosivité
    X('box-jump', 'Sauts sur box', 'explo', 2, 'reps', 'Réception souple, redescends en marchant.'),
    L('swing-kettlebell', 'Swing kettlebell', 'explo', 1, 'reps', 'Le mouvement vient des hanches, pas des bras.'),
    X('squats-sautes', 'Squats sautés', 'explo', 0, 'reps', 'Saute le plus haut possible, réception amortie.'),
    A('sauts-longueur', 'Sauts en longueur sans élan', 'explo', 0, 'reps', 'Bras qui lancent, réception stable.'),
    X('pompes-explosives', 'Pompes explosives', 'explo', 0, 'reps', 'Pousse fort pour décoller les mains. Sur les genoux si besoin.'),
    A('fentes-sautees', 'Fentes sautées', 'explo', 0, 'reps', 'Change de jambe en l\'air ; total des deux jambes.'),
    // Gainage
    A('roue-abdos', 'Roue abdominale', 'gainage', 1, 'reps', 'À genoux, avance sans creuser le dos.'),
    X('gainage', 'Gainage planche', 'gainage', 0, 's', 'Sur les avant-bras, corps droit, ventre rentré.'),
    X('gainage-lateral', 'Gainage latéral', 'gainage', 0, 's', 'Sur un avant-bras, bassin haut ; durée par côté.'),
    A('releves-jambes', 'Relevés de jambes', 'gainage', 0, 'reps', 'Allongé, bas du dos collé au sol, ou suspendu à la barre : monte et descends lentement.'),
    X('dead-bug', 'Dead bug', 'gainage', 0, 'reps', 'Dos collé au sol, bras et jambe opposés s\'allongent lentement.'),
    // Épaules et dos (santé des épaules)
    L('face-pull', 'Face pull à la poulie', 'prevention', 2, 'reps', 'Corde à hauteur du visage, tire vers le front en ouvrant les coudes.'),
    H(2, L('elevations-laterales', 'Élévations latérales haltères', 'prevention', 1, 'reps', 'Bras presque tendus, monte jusqu\'aux épaules, sans élan.')),
    H(2, { ...L('oiseau', 'Oiseau haltères', 'prevention', 1, 'reps', 'Buste penché, dos plat, ouvre les bras sur les côtés sans élan : arrière des épaules.'), alt: true }),
    H(1, { ...L('shrugs', 'Shrugs un bras', 'trapezes', 1, 'reps', 'Bras tendu, monte l\'épaule vers l\'oreille, 1 s en haut, descente lente ; répétitions par bras.'), alt: true }),
    A('pompes-scapulaires', 'Pompes scapulaires', 'trapezes', 0, 'reps', 'En position de pompe, bras tendus : resserre puis écarte les omoplates, sans plier les coudes.'),
    X('superman', 'Superman', 'prevention', 0, 'reps', 'Allongé sur le ventre, décolle bras et jambes 2 s puis repose.'),
    // Prévention des blessures
    X('rotation-externe-elastique', 'Rotations externes à l\'élastique', 'prevention', 1, 'reps', 'Coude collé au corps, tourne l\'avant-bras vers l\'extérieur.'),
    X('ytw', 'Y-T-W au sol', 'prevention', 0, 'reps', 'Allongé sur le ventre, bras en Y, T puis W, pouces vers le haut.'),
    X('mollets-excentriques', 'Mollets excentriques', 'mollets', 0, 'reps', 'Sur une marche, monte sur deux pieds, redescends lentement sur un.'),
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
    X('cardio-modere', 'Cardio modéré', 'endurance', 0, 'min', 'Marche rapide, vélo, rameur ou footing léger : essoufflé mais capable de parler.'),
    { ...X('lignes-droites', 'Lignes droites', 'lignes-droites', 0, 'reps', 'Après le footing : 80 m en accélérant jusqu\'à ton allure 5 km, retour en marchant.'), t: 60 },
    X('seuil', 'Allure seuil', 'seuil', 0, 'min', 'Soutenu mais contrôlé : tu peux dire quelques mots, pas tenir une conversation. 2 min de trot entre les blocs.'),
    { ...X('fractionne-30-30', 'Fractionné 30/30', 'fractionne', 0, 'reps', '30 s vite (allure que tu tiendrais 6 min), 30 s trottiné. 3 min de trot entre les séries.'), t: 60 },
    { ...X('fractionne-400', 'Fractionné 400 m', 'fractionne', 0, 'reps', '400 m vite (allure 3 000 m), 1 min 30 de trot entre chaque.'), t: 190 },
    { ...X('cotes', 'Montées de côte', 'fractionne', 0, 'reps', '30 à 45 s en côte, retour en marchant.'), t: 120 },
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
    // Bras, mollets, ischios, cou
    L('curl-barre', 'Curl barre', 'biceps', 2, 'reps', 'Coudes collés au corps, monte sans balancer le buste, descente lente.'),
    H(2, L('curl-halteres', 'Curl haltères', 'biceps', 1, 'reps', 'Coudes collés au corps, paumes vers le haut, descente lente.')),
    A('curl-sac', 'Curl avec un sac à dos', 'biceps', 0, 'reps', 'Tiens le sac chargé par la poignée du haut, coude collé au corps, descente lente ; répétitions par bras.'),
    X('rowing-table-supination', 'Rowing inversé paumes vers toi', 'biceps', 0, 'reps', 'Sous une table solide, paumes tournées vers toi : les biceps travaillent davantage.'),
    L('extension-triceps-poulie', 'Extension triceps à la poulie', 'triceps', 2, 'reps', 'Coudes fixes contre le corps, pousse jusqu\'à bras tendus.'),
    H(1, L('extension-triceps-halteres', 'Extension triceps haltère au-dessus de la tête', 'triceps', 1, 'reps', 'Haltère tenu à deux mains derrière la tête, coudes pointés vers le haut.')),
    X('mollets', 'Mollets debout', 'mollets', 0, 'reps', 'Sur une marche, monte sur la pointe des pieds, 1 s en haut, descente lente. Un haltère en main si trop facile.'),
    L('leg-curl', 'Leg curl à la machine', 'ischios', 2, 'reps', 'Ramène les talons vers les fesses, descente lente.'),
    L('hip-thrust', 'Hip thrust', 'ischios', 2, 'reps', 'Haut du dos sur un banc, barre sur les hanches : monte jusqu\'à l\'alignement genoux-hanches-épaules.'),
    X('pont-fessier', 'Pont fessier', 'ischios', 0, 'reps', 'Allongé, pieds près des fesses : pousse dans les talons, serre les fessiers 1 s en haut.'),
    X('cou', 'Renforcement du cou', 'cou', 0, 's', 'Main sur le front, pousse la tête contre la main sans bouger ; puis arrière et côtés. Durée par direction, sans à-coups.'),
    // Échauffement et retour au calme
    X('echauffement', 'Échauffement', 'echauffement', 0, 'min', 'Cardio léger 3 min, mobilité des hanches et des épaules, puis 1 ou 2 séries légères du premier exercice.'),
    X('echauffement-course', 'Échauffement en footing', 'echauffement-course', 0, 'min', 'Footing très facile, puis 3 ou 4 accélérations progressives de 15 s.'),
    X('retour-calme', 'Retour au calme', 'retour-calme', 0, 'min', 'Footing très lent ou marche, laisse la respiration redescendre.'),
    // Mobilité
    X('mobilite', 'Mobilité hanches, épaules, chevilles', 'mobilite', 0, 'min', 'Cercles, fentes basses, ouverture des épaules.'),
    X('etirements', 'Étirements', 'mobilite', 0, 'min', 'Jambes, dos et épaules, 30 s par position.'),
    // Séance de mobilité : un mouvement à la fois. En secondes, une série = un côté quand c'est précisé.
    X('mob-chat', 'Dos rond, dos creux', 'souplesse', 0, 'reps', 'À quatre pattes, enroule puis creuse le dos, au rythme de ta respiration.'),
    X('mob-dos', 'Rotations du dos', 'souplesse', 0, 'reps', 'À quatre pattes, une main derrière la tête : amène le coude vers le sol, puis ouvre-le vers le plafond. Répétitions par côté.'),
    X('mob-epaules', 'Passages d\'épaules', 'souplesse', 0, 'reps', 'Serviette tenue large, bras tendus : passe-la de devant à derrière la tête. Écarte plus les mains si ça bloque.'),
    X('mob-hanches', 'Rotations de hanches assis', 'souplesse', 0, 'reps', 'Assis, pieds larges, genoux pliés : laisse tomber les deux genoux d\'un côté, puis de l\'autre.'),
    X('mob-fente', 'Fente basse', 'souplesse', 0, 's', 'Genou arrière au sol, fessier serré, avance le bassin sans cambrer. Une série de chaque côté.'),
    X('mob-squat', 'Squat profond tenu', 'souplesse', 0, 's', 'Talons au sol, coudes contre les genoux, dos long. Tiens-toi à un meuble si besoin.'),
    X('mob-chevilles', 'Genou au mur', 'souplesse', 0, 'reps', 'Pied à quelques centimètres du mur : va toucher le mur avec le genou sans décoller le talon. Répétitions par jambe.'),
    X('mob-grenouille', 'Grenouille', 'souplesse', 0, 's', 'À quatre pattes, genoux écartés, recule doucement les fesses vers les talons. Pour l\'intérieur des cuisses.'),
    X('mob-ischios', 'Étirement arrière de cuisse', 'souplesse', 0, 's', 'Talon posé devant toi, jambe tendue, penche-toi dos plat. Une série de chaque côté.'),
    X('mob-enfant', 'Posture de l\'enfant', 'souplesse', 0, 's', 'Fesses sur les talons, bras loin devant, respire lentement par le ventre.'),
    X('rouleau', 'Rouleau de massage', 'mobilite', 1, 'min', 'Mollets, cuisses, dos, lentement.'),
  ];

  // Séances des sports en réserve : cases [rôle, séries, [deb, reg, conf]].
  const S = (n, type, dur, slots) => ({ n, type, dur, slots: slots.map(([role, s, r]) => ({ role, s, r })) });
  // Séances écrites case par case : C(clé de case, rôle, séries, répétitions, options).
  // Options : pick (exercices préférés, dans l'ordre, le premier compatible avec le matériel),
  // rx (répétitions propres à un exercice), rest (repos en s), fix (pas de progression), max.
  const C = (k, role, s, r, o) => ({ k, role, s, r, ...(o || {}) });
  const Q = (n, type, dur, slots) => ({ n, type, dur, auto: true, slots });
  const ECH = (m = 8) => C('ech', 'echauffement', 1, [m, m, m], { pick: ['echauffement'], fix: true });
  const ECH_CO = (m = 15) => C('ech', 'echauffement-course', 1, [m, m, m], { pick: ['echauffement-course'], fix: true });
  const CALME = (m = 10) => C('calme', 'retour-calme', 1, [m, m, m], { pick: ['retour-calme'], fix: true });
  // Mobilité : exercice, séries, [deb, reg, conf]. Pas de progression : l'amplitude compte, pas le volume.
  const MOB_L = [['chat', 1, [8, 10, 10]], ['dos', 1, [6, 8, 8]], ['epaules', 1, [8, 10, 10]], ['hanches', 1, [10, 12, 12]], ['chevilles', 1, [8, 10, 10]],
    ['fente', 2, [30, 40, 45]], ['squat', 2, [20, 30, 45]], ['grenouille', 2, [30, 40, 45]], ['ischios', 2, [30, 40, 45]], ['enfant', 1, [60, 60, 60]]];
  const MOB_RX = Object.fromEntries(MOB_L.map(([k, , r]) => ['mob-' + k, r]));
  const MOB = MOB_L.map(([k, s, r]) => C(k, 'souplesse', s, r, { pick: ['mob-' + k, ...Object.keys(MOB_RX).filter(x => x !== 'mob-' + k)], rx: MOB_RX, fix: true }));
  const SQUAT = ['squat-barre', 'goblet-squat', 'squat-bulgare'], BULG = { 'squat-bulgare': [8, 10, 12] };
  const DEV = ['dev-couche', 'dev-halteres', 'pompes'], POMP = { pompes: [10, 12, 15] };
  const FACE = { pick: ['face-pull', 'rotation-externe-elastique', 'superman'] };

  // stable = répétitions qui ne montent jamais (explosivité : peu, à fond).
  // F = case à fourchette (haut) dont les exercices sont voulus (choisi : même ceux marqués choix).
  const F = (k, role, s, r, haut, o) => C(k, role, s, r, { choisi: true, ...(haut ? { haut } : { stable: true }), ...o });
  const COU = F('cou', 'cou', 2, [10, 15, 15], [20, 30, 30], { pick: ['cou'], rest: 30 });
  const BI = s => F('bi', 'biceps', s, [10, 10, 10], [15, 15, 15], { pick: ['curl-barre', 'curl-halteres', 'curl-sac'], rest: 60 });
  const TRI = s => F('tri', 'triceps', s, [10, 10, 10], [15, 15, 15], { pick: ['extension-triceps-poulie', 'extension-triceps-halteres', 'pompes-diamant'], rx: { 'pompes-diamant': [6, 8, 10] }, rest: 60 });
  const ROUE = s => F('roue', 'gainage', s, [5, 6, 8], [10, 12, 15], { pick: ['roue-abdos', 'gainage'], rx: { 'roue-abdos': [5, 6, 8], gainage: [30, 40, 50] }, rest: 60 });

  const SESSIONS = {
    // Sport de combat : prépa physique autour des entraînements du club.
    // 2 séances de force/puissance corps entier, endurance de base, cardio spécifique (rounds), cou et adducteurs.
    'sv-haut': Q('Force corps entier', 'muscu', 50, [ECH(),
      C('sq', 'force-bas', [3, 4, 4], [6, 5, 5], { pick: SQUAT, rx: BULG, rest: 180 }),
      C('dev', 'force-haut', [3, 4, 4], [6, 5, 5], { pick: DEV, rx: POMP, rest: 180 }),
      C('trac', 'tirage', [3, 4, 4], [5, 6, 8], { pick: ['tractions', 'rowing-table'], rx: { 'rowing-table': [8, 10, 12] }, rest: 120 }),
      C('cou', 'cou', 2, [15, 20, 30], { pick: ['cou'] }),
      C('gl', 'gainage', 3, [20, 30, 40], { pick: ['gainage-lateral'] })]),
    'sv-explo': Q('Explosivité et puissance', 'muscu', 45, [ECH(),
      C('saut', 'explo', [3, 4, 4], [5, 5, 5], { pick: ['box-jump', 'squats-sautes'], fix: true, rest: 120 }),
      C('pous', 'puissance-haut', [3, 4, 4], [5, 6, 6], { pick: ['lancer-medecine-ball', 'pompes-explosives'], fix: true, rest: 90 }),
      C('hanche', 'force-bas', 3, [5, 5, 5], { pick: ['souleve-terre', 'swing-kettlebell', 'souleve-roumain-1j'], rx: { 'swing-kettlebell': [12, 15, 15], 'souleve-roumain-1j': [8, 10, 12] }, rest: 150 }),
      C('add', 'prevention-jambes', 2, [15, 20, 30], { pick: ['copenhague'] }),
      C('gn', 'gainage', 3, [30, 40, 50], { pick: ['gainage'] })]),
    'sv-footing': Q('Footing endurance', 'course', 40, [C('foot', 'endurance', 1, [25, 35, 45], { pick: ['footing'], max: 60 })]),
    'sv-rounds': Q('Cardio boxe', 'savate', 30, [ECH(5),
      C('rd', 'rounds', 1, [4, 6, 8], { pick: ['sac-frappe', 'shadow-savate'], max: 12 }),
      C('car', 'cardio', 3, [20, 30, 40], { pick: ['burpees'], rest: 40 })]),
    'sv-fract': Q('Fractionné court', 'course', 40, [ECH_CO(12),
      C('fr', 'fractionne', [1, 2, 2], [8, 8, 10], { pick: ['fractionne-30-30'], max: 12, rest: 180 }), CALME(8)]),
    // Athlète (programme de Nico, 25/12/2026) : physique massif et explosif, autour du club.
    // haut = haut de la fourchette : les répétitions montent de r à haut, puis la charge augmente (PE.suite).
    'at-lourd': Q('Haut du corps lourd', 'muscu', 55, [ECH(),
      F('ex', 'explo', 3, [5, 5, 5], null, { pick: ['pompes-explosives'], fix: true, rest: 90 }),
      F('trac', 'tirage', [3, 4, 4], [5, 5, 5], [8, 8, 8], { pick: ['tractions', 'rowing-haltere', 'rowing-table'], rx: { 'rowing-haltere': [10, 10, 10], 'rowing-table': [8, 10, 12] }, rest: 150 }),
      F('mil', 'force-haut', [3, 4, 4], [6, 6, 6], [10, 10, 10], { pick: ['dev-militaire', 'dev-militaire-1bras', 'pompes-pike'], rest: 90 }),
      F('dips', 'force-haut', [2, 3, 4], [6, 6, 6], [10, 10, 10], { pick: ['dips', 'pompes-diamant'], rest: 120 }),
      F('lat', 'prevention', 3, [12, 12, 12], [20, 20, 20], { pick: ['elevations-laterales', 'ytw'], rest: 60 }),
      COU]),
    'at-volume': Q('Haut du corps volume', 'muscu', 60, [ECH(),
      F('row', 'tirage', [3, 4, 4], [10, 10, 10], [15, 15, 15], { pick: ['rowing-barre', 'rowing-haltere', 'rowing-table'], rest: 60 }),
      F('pom', 'force-haut', [3, 4, 4], [8, 8, 8], [15, 15, 15], { pick: ['dev-couche', 'pompes-pieds-sureleves'], rest: 90 }),
      F('ts', 'tirage', [2, 3, 3], [6, 6, 6], [10, 10, 10], { pick: ['tractions-supination', 'rowing-table-supination'], rest: 120 }),
      F('lat', 'prevention', [3, 4, 4], [12, 12, 12], [20, 20, 20], { pick: ['elevations-laterales', 'ytw'], rest: 60 }),
      F('ois', 'prevention', [2, 3, 3], [12, 12, 12], [20, 20, 20], { pick: ['face-pull', 'oiseau', 'superman'], rest: 60 }),
      F('shr', 'trapezes', 3, [15, 15, 15], [20, 20, 20], { pick: ['shrugs', 'pompes-scapulaires'], rest: 45 }),
      BI(3), TRI(3)]),
    'at-jambes': Q('Jambes et explosivité', 'muscu', 55, [ECH(),
      F('saut', 'explo', 4, [4, 4, 4], null, { pick: ['box-jump', 'squats-sautes'], fix: true, rest: 90 }),
      F('sq', 'force-bas', [3, 4, 4], [8, 8, 8], [15, 15, 15], { pick: ['squat-barre', 'squat-bulgare-halteres', 'squat-bulgare'], rest: 90 }),
      F('rdl', 'force-bas', 3, [8, 8, 8], [12, 12, 12], { pick: ['souleve-terre', 'souleve-roumain-1j-haltere', 'souleve-roumain-1j'], rest: 60 }),
      F('mol', 'mollets', 3, [12, 12, 12], [20, 20, 20], { pick: ['mollets'], rest: 60 }),
      ROUE(3), COU]),
    'at-footing': Q('Footing facile', 'course', 30, [C('foot', 'endurance', 1, [20, 30, 30], { pick: ['footing'], fix: true })]),
    'at-endu': Q('Footing facile et abdos', 'course', 45, [C('foot', 'endurance', 1, [30, 40, 40], { pick: ['footing'], fix: true }),
      F('rj', 'gainage', 3, [8, 10, 12], [15, 18, 20], { pick: ['releves-jambes'], rx: { 'releves-jambes': [8, 10, 12] }, rest: 45 })]),
    'at-fract': Q('Fractionné court et abdos', 'course', 45, [ECH_CO(12),
      C('fr', 'fractionne', [1, 2, 2], [8, 8, 10], { pick: ['fractionne-30-30'], fix: true, rest: 180 }), CALME(8), ROUE(3)]),
    // Club annulé : ce qu'on peut faire à la place (program.annules)
    'club-footing': Q('Footing facile', 'course', 40, [C('foot', 'endurance', 1, [30, 40, 40], { pick: ['footing'], fix: true })]),
    'club-shadow': Q('Shadow et abdos', 'savate', 35, [ECH(5), C('rd', 'rounds', 1, [4, 5, 6], { pick: ['shadow-savate'], fix: true }), ROUE(3)]),
    'at-bras': Q('Bras, épaules et cou', 'muscu', 45, [ECH(5), BI(4), TRI(4),
      F('lat', 'prevention', [3, 4, 4], [12, 12, 12], [20, 20, 20], { pick: ['elevations-laterales', 'ytw'], rest: 60 }),
      F('ois', 'prevention', [2, 3, 3], [12, 12, 12], [20, 20, 20], { pick: ['face-pull', 'oiseau', 'superman'], rest: 60 }), COU]),
    // ancienne séance, plus proposée (gardée pour les programmes qui l'avaient ajoutée)
    'sv-bas': S('Force bas du corps', 'muscu', 40, [['force-bas', 4, [8, 10, 12]], ['explo', 3, [5, 6, 8]], ['tirage', 3, [8, 10, 12]], ['gainage', 3, [30, 40, 50]]]),

    // Musculation : force. Rotation A / B / C, 5 répétitions lourdes sur les mouvements de base,
    // on ajoute du poids quand toutes les séries passent ; repos longs.
    'mf-bas': Q('Force A : squat et pectoraux', 'muscu', 60, [ECH(),
      C('sq', 'force-bas', [3, 5, 5], [5, 5, 5], { pick: SQUAT, rx: BULG, rest: 180 }),
      C('dev', 'force-haut', [3, 5, 5], [5, 5, 5], { pick: DEV, rx: POMP, rest: 180 }),
      C('row', 'tirage', 3, [8, 8, 8], { pick: ['rowing-barre', 'rowing-haltere', 'rowing-table'], rx: { 'rowing-table': [8, 10, 12] }, rest: 120 }),
      C('gn', 'gainage', 3, [30, 40, 50], { pick: ['gainage'] })]),
    'mf-haut': Q('Force B : soulevé de terre et épaules', 'muscu', 60, [ECH(),
      C('sdt', 'force-bas', [2, 3, 3], [5, 5, 5], { pick: ['souleve-terre', 'souleve-roumain-halteres', 'souleve-roumain-1j'], rx: { 'souleve-roumain-1j': [8, 10, 12] }, rest: 180 }),
      C('mil', 'force-haut', [3, 5, 5], [5, 5, 5], { pick: ['dev-militaire', 'dev-epaules-halteres', 'pompes-pike'], rx: { 'pompes-pike': [6, 8, 10] }, rest: 180 }),
      C('trac', 'tirage', 3, [5, 6, 8], { pick: ['tractions', 'rowing-table'], rx: { 'rowing-table': [8, 10, 12] }, rest: 150 }),
      C('fp', 'prevention', 3, [12, 15, 15], FACE),
      C('gl', 'gainage', 3, [20, 30, 40], { pick: ['gainage-lateral'] })]),
    'mf-full': Q('Force C : exercices d\'assistance', 'muscu', 45, [ECH(6),
      C('rdl', 'force-bas', 3, [8, 8, 8], { pick: ['souleve-roumain-halteres', 'souleve-roumain-1j'], rest: 120 }),
      C('inc', 'force-haut', 3, [8, 8, 8], { pick: ['dev-incline-halteres', 'dev-halteres', 'dips', 'pompes-pieds-sureleves'], rx: { dips: [5, 6, 8], 'pompes-pieds-sureleves': [8, 10, 12] }, rest: 120 }),
      C('tv', 'tirage', 3, [8, 10, 10], { pick: ['tirage-poulie', 'tractions', 'rowing-table-supination'], rx: { tractions: [5, 6, 8] }, rest: 120 }),
      C('fe', 'force-bas', 3, [8, 8, 8], { pick: ['fentes-halteres', 'fentes'], rx: { fentes: [10, 12, 12] }, rest: 90 }),
      C('gn', 'gainage', 3, [30, 40, 50], { pick: ['gainage'] })]),

    // Musculation : prise de masse. 8 à 12 répétitions, 6 à 7 exercices par séance,
    // environ 10 séries par muscle et par semaine dès 3 séances.
    'mm-haut': Q('Haut du corps : pectoraux et dos', 'muscu', 55, [ECH(6),
      C('dev', 'force-haut', [3, 4, 4], [10, 8, 8], { pick: DEV, rx: POMP, rest: 120 }),
      C('row', 'tirage', [3, 4, 4], [10, 10, 10], { pick: ['rowing-barre', 'rowing-haltere', 'rowing-table'], rx: { 'rowing-table': [8, 10, 12] }, rest: 120 }),
      C('inc', 'force-haut', 3, [10, 10, 10], { pick: ['dev-incline-halteres', 'dips', 'pompes-pieds-sureleves'], rx: { dips: [5, 8, 10] }, rest: 90 }),
      C('tv', 'tirage', 3, [10, 10, 12], { pick: ['tirage-poulie', 'tractions', 'rowing-table-supination'], rx: { tractions: [5, 6, 8] }, rest: 90 }),
      C('el', 'prevention', 3, [12, 15, 15], { pick: ['elevations-laterales', 'ytw'], rest: 60 }),
      C('tri', 'triceps', 3, [12, 12, 12], { pick: ['extension-triceps-poulie', 'extension-triceps-halteres', 'dips', 'pompes-diamant'], rx: { dips: [5, 8, 10], 'pompes-diamant': [6, 8, 10] } })]),
    'mm-bas': Q('Bas du corps : cuisses et fessiers', 'muscu', 55, [ECH(),
      C('sq', 'force-bas', [3, 4, 4], [8, 8, 8], { pick: SQUAT, rx: BULG, rest: 150 }),
      C('rdl', 'force-bas', 3, [10, 10, 10], { pick: ['souleve-roumain-halteres', 'souleve-roumain-1j'], rest: 120 }),
      C('pr', 'force-bas', 3, [12, 12, 12], { pick: ['presse', 'fentes-halteres', 'fentes'], rest: 90 }),
      C('isc', 'ischios', 3, [10, 12, 12], { pick: ['leg-curl', 'pont-fessier'], rx: { 'pont-fessier': [12, 15, 15] } }),
      C('mol', 'mollets', [3, 4, 4], [12, 15, 15], { pick: ['mollets'] }),
      C('gn', 'gainage', 3, [30, 40, 50], { pick: ['gainage'] })]),
    'mm-full': Q('Corps entier : épaules, dos, jambes', 'muscu', 55, [ECH(6),
      C('ep', 'force-haut', 3, [10, 10, 10], { pick: ['dev-epaules-halteres', 'pompes-pike'], rx: { 'pompes-pike': [6, 8, 10] }, rest: 90 }),
      C('trac', 'tirage', 3, [6, 8, 8], { pick: ['tractions', 'rowing-table'], rx: { 'rowing-table': [10, 12, 12] }, rest: 90 }),
      C('fe', 'force-bas', 3, [10, 10, 10], { pick: ['fentes-halteres', 'fentes'], rest: 90 }),
      C('ht', 'ischios', 3, [10, 12, 12], { pick: ['hip-thrust', 'pont-fessier'], rx: { 'pont-fessier': [12, 15, 15] } }),
      C('dh', 'force-haut', 3, [10, 10, 12], { pick: ['dev-halteres', 'pompes'], rx: POMP, rest: 90 }),
      C('cu', 'biceps', 3, [12, 12, 12], { pick: ['curl-barre', 'curl-halteres', 'rowing-table-supination'], rx: { 'rowing-table-supination': [8, 10, 12] } }),
      C('fp', 'prevention', 3, [15, 15, 15], FACE)]),
    'mm-bras': Q('Épaules et bras', 'muscu', 50, [ECH(5),
      C('ep', 'force-haut', 3, [10, 10, 10], { pick: ['dev-epaules-halteres', 'pompes-pike'], rx: { 'pompes-pike': [6, 8, 10] }, rest: 90 }),
      C('el', 'prevention', [3, 4, 4], [15, 15, 15], { pick: ['elevations-laterales', 'ytw'], rest: 60 }),
      C('cu', 'biceps', [3, 4, 4], [12, 12, 12], { pick: ['curl-barre', 'curl-halteres', 'rowing-table-supination'], rx: { 'rowing-table-supination': [8, 10, 12] } }),
      C('tri', 'triceps', [3, 4, 4], [12, 12, 12], { pick: ['extension-triceps-poulie', 'extension-triceps-halteres', 'dips', 'pompes-diamant'], rx: { dips: [5, 8, 10], 'pompes-diamant': [6, 8, 10] } }),
      C('fp', 'prevention', 3, [15, 15, 15], FACE),
      C('gn', 'gainage', 3, [30, 40, 50], { pick: ['gainage'] })]),

    // Musculation : remise en forme. 2 séances corps entier (8 à 15 répétitions) + du cardio,
    // comme le recommandent les guides de santé (ACSM, OMS).
    'rf-full': Q('Corps entier A', 'muscu', 40, [ECH(5),
      C('sq', 'force-bas', 3, [10, 12, 12], { pick: ['goblet-squat', 'squat'], rx: { squat: [12, 15, 15] } }),
      C('pous', 'force-haut', 3, [8, 10, 12], { pick: ['dev-halteres', 'pompes'] }),
      C('row', 'tirage', 3, [10, 12, 12], { pick: ['rowing-haltere', 'rowing-table'], rx: { 'rowing-table': [6, 8, 10] } }),
      C('pf', 'ischios', 3, [12, 12, 15], { pick: ['pont-fessier'] }),
      C('gn', 'gainage', 3, [20, 30, 40], { pick: ['gainage'] })]),
    'rf-full2': Q('Corps entier B', 'muscu', 40, [ECH(5),
      C('fe', 'force-bas', 3, [8, 10, 12], { pick: ['fentes-halteres', 'fentes'] }),
      C('ep', 'force-haut', 3, [10, 12, 12], { pick: ['dev-epaules-halteres', 'pompes-pike'], rx: { 'pompes-pike': [5, 6, 8] } }),
      C('tir', 'tirage', 3, [10, 12, 12], { pick: ['tirage-poulie', 'tirage-elastique', 'rowing-table'] }),
      C('db', 'gainage', 3, [8, 10, 12], { pick: ['dead-bug'], rx: { 'dead-bug': [8, 10, 12] } }),
      C('gl', 'gainage', 3, [15, 20, 30], { pick: ['gainage-lateral'] })]),
    'rf-cardio': Q('Cardio d\'endurance', 'cardio', 40, [C('car', 'endurance', 1, [25, 35, 45], { pick: ['cardio-modere'], max: 60 })]),
    'circuit': Q('Cardio par intervalles', 'cardio', 25, [ECH(5),
      C('car', 'cardio', [6, 8, 8], [30, 30, 40], { pick: ['rameur', 'corde', 'jumping-jacks'], rest: 30 }),
      C('mc', 'cardio', 4, [20, 30, 30], { pick: ['mountain-climbers'], rest: 30 }),
      C('sqs', 'explo', 3, [8, 10, 12], { pick: ['squats-sautes'], rest: 45 })]),

    // Course : 80 % du temps en endurance facile, 1 à 2 séances de qualité (VMA ou seuil),
    // une sortie longue ; le volume monte doucement et la 4e semaine est allégée.
    'co-ef': Q('Footing en endurance', 'course', 50, [
      C('foot', 'endurance', 1, [30, 40, 45], { pick: ['footing'], max: 60 }),
      C('ld', 'lignes-droites', 1, [4, 6, 6], { pick: ['lignes-droites'], fix: true })]),
    'co-fract': Q('Fractionné court (VMA)', 'course', 45, [ECH_CO(),
      C('fr', 'fractionne', [1, 2, 2], [8, 8, 10], { pick: ['fractionne-30-30'], max: 12, rest: 180 }), CALME()]),
    'co-seuil': Q('Allure seuil', 'course', 45, [ECH_CO(),
      C('se', 'seuil', [2, 2, 3], [6, 8, 8], { pick: ['seuil'], max: 15 }), CALME()]),
    'co-long': Q('Sortie longue', 'course', 60, [C('sl', 'sortie-longue', 1, [45, 60, 70], { pick: ['sortie-longue'], max: 90 })]),
    'co-long-semi': Q('Sortie longue', 'course', 80, [C('sl', 'sortie-longue', 1, [60, 75, 90], { pick: ['sortie-longue'], max: 150 })]),
    'co-renfo': Q('Renforcement du coureur', 'muscu', 40, [ECH(5),
      C('bul', 'force-bas', 3, [8, 10, 12], { pick: ['squat-bulgare'] }),
      C('pf', 'ischios', 3, [10, 12, 15], { pick: ['pont-fessier-1j'] }),
      C('mol', 'mollets', 3, [10, 12, 15], { pick: ['mollets-excentriques'] }),
      C('eq', 'prevention-jambes', 2, [30, 30, 45], { pick: ['equilibre-1j'] }),
      C('gn', 'gainage', 3, [30, 40, 50], { pick: ['gainage'] }),
      C('gl', 'gainage', 3, [20, 30, 40], { pick: ['gainage-lateral'] })]),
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
    'mob': Q('Mobilité', 'mobilite', 20, MOB),
  };

  const SPORTS = [
    { id: 'savate', n: 'Sport de combat', d: 'Boxe, savate, MMA… préparation autour du club.', club: { type: 'savate', n: 'Entraînement club', dur: 90 },
      ind: ['poids', 'rounds-tenus', 'test-5km', 'kg-squat', 'kg-dev-couche', 'tractions-max', 'pompes-1min'],
      postes: [{ id: 'combat', n: 'Combat', sessions: ['sv-haut', 'sv-explo', 'sv-footing', 'sv-rounds', 'sv-fract', 'mob'] }] },
    { id: 'muscu', n: 'Musculation', d: 'Force, prise de masse ou remise en forme.', club: null,
      ind: ['kg-squat', 'kg-dev-couche', 'kg-souleve', 'kg-dev-militaire', 'tractions-max', 'pompes-1min', 'squats-1min', 'poids'],
      postes: [
        { id: 'force', n: 'Force', sessions: ['mf-bas', 'mf-haut', 'mf-full', 'mob', 'circuit'] },
        { id: 'muscle', n: 'Prise de masse', sessions: ['mm-haut', 'mm-bas', 'mm-full', 'mm-bras', 'mob'] },
        { id: 'forme', n: 'Remise en forme', sessions: ['rf-full', 'rf-full2', 'rf-cardio', 'circuit', 'mob'] }] },
    // prio : séances gardées en premier quand il y en a moins ; ordre : leur ordre dans la semaine ;
    // club / sans = avec ou sans jours de club. plus : séance ajoutée le même jour qu'une autre, en période de club.
    { id: 'athlete', n: 'Athlète', d: 'Massif et explosif : muscu, course et club.', club: { type: 'savate', n: 'Entraînement club', dur: 90 },
      ind: ['poids', 'tractions-max', 'kg-dev-militaire', 'test-5km', 'rounds-tenus'],
      postes: [{ id: 'athlete', n: 'Athlète', sessions: ['at-lourd', 'at-jambes', 'at-volume', 'at-endu', 'at-bras', 'at-fract', 'at-footing'],
        prio: { club: ['at-lourd', 'at-jambes', 'at-volume', 'at-bras', 'at-endu'], sans: ['at-lourd', 'at-jambes', 'at-volume', 'at-endu', 'at-bras', 'at-fract'] },
        ordre: { club: ['at-lourd', 'at-volume', 'at-jambes', 'at-bras', 'at-endu'], sans: ['at-lourd', 'at-jambes', 'at-endu', 'at-volume', 'at-fract', 'at-bras'] },
        plus: [{ key: 'at-footing', avec: 'at-lourd' }] }] },
    { id: 'course', n: 'Course à pied', d: 'Du 5 km au marathon.', club: null,
      ind: ['test-5km', 'test-10km', 'gainage-max', 'poids'],
      postes: [
        { id: '5-10', n: '5 à 10 km', sessions: ['co-ef', 'co-fract', 'co-long', 'co-renfo', 'co-seuil', 'mob'] },
        { id: 'semi', n: 'Semi ou marathon', sessions: ['co-ef', 'co-long-semi', 'co-seuil', 'co-renfo', 'co-fract', 'mob'],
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
  const SHOWN = ['athlete', 'muscu', 'course', 'savate'];

  const LEVELS = [{ id: 'deb', n: 'Débutant', d: 'Je commence ou je reprends.' }, { id: 'reg', n: 'Régulier', d: 'Je m\'entraîne depuis quelques mois.' }, { id: 'conf', n: 'Confirmé', d: 'Plusieurs années de pratique.' }];
  const EQUIP = [{ id: 0, n: 'Rien', d: 'Poids du corps uniquement.' }, { id: 1, n: 'Petit matériel', d: 'Haltères, élastiques, barre de traction, corde, sac…' }, { id: 2, n: 'Salle', d: 'Barres, machines, poulies.' }];

  // Matériel précis (écran « Mon matériel ») : need = ce qu'un exercice demande.
  // 'salle' = seulement avec une salle complète. Un exercice sans need se fait sans rien.
  // Choix de Nico : à la maison, les haltères servent aux curls, aux triceps et au militaire (24/12/2026),
  // puis aussi au rowing, aux shrugs, aux épaules et aux jambes (25/12/2026). Ces derniers sont
  // marqués choix : proposés par « Remplacer » ou « Créer mon programme », jamais posés d'office,
  // pour qu'un programme déjà lancé ne change pas tout seul. Le reste est pour la salle.
  const GEAR = [{ id: 'traction', n: 'Barre de traction' }, { id: 'dips', n: 'Barre de dips' },
    { id: 'halteres', n: 'Haltères', d: 'Bras, épaules, rowing, jambes.' }, { id: 'barre', n: 'Barre et disques', d: 'Développé militaire, curls.' },
    { id: 'elastiques', n: 'Élastiques' }, { id: 'corde', n: 'Corde à sauter' }, { id: 'sac', n: 'Sac de frappe' }, { id: 'roulette', n: 'Roulette abdominale' }];
  const CHOIX = ['rowing-haltere', 'elevations-laterales', 'oiseau', 'shrugs', 'dev-militaire-1bras', 'goblet-squat',
    'souleve-roumain-halteres', 'fentes-halteres', 'squat-bulgare-halteres', 'souleve-roumain-1j-haltere'];
  const NEED = {
    traction: ['tractions', 'tractions-supination'], dips: ['dips'],
    halteres: ['curl-halteres', 'extension-triceps-halteres', 'dev-epaules-halteres', ...CHOIX], barre: ['dev-militaire', 'curl-barre'],
    elastiques: ['tirage-elastique', 'rotation-externe-elastique', 'lancer-elastique'], corde: ['corde'], sac: ['sac-frappe'], roulette: ['roue-abdos'],
  };
  for (const e of EXOS) if (e.eq > 0) {
    const need = Object.keys(NEED).filter(k => NEED[k].includes(e.id));
    e.need = need.length ? need : ['salle'];
    if (CHOIX.includes(e.id)) e.choix = true;
  }

  const api = { EXOS, SESSIONS, SPORTS, SHOWN, INDICATORS, LEVELS, EQUIP, GEAR };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetProgData = api;
})();
