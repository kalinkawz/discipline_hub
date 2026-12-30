# Guide graphique et d'utilisation

Toute l'appli suit le style **« Brume »**, choisi par Nico le 28/12/2026. Il n'existe qu'en sombre : le réglage du thème a été retiré avec son accord. **« Le mur »** (22/12/2026) est l'ancien style : ses principes, ses éléments et son ton restent valables, mais plus ses couleurs, ses polices ni ses formes.

# « Brume »

- **Fond :** un paysage de montagnes dans la brume au crépuscule, fixe derrière le contenu (`img/paysage-*.webp`, dessiné pour l'appli). Toujours sombre.
- **Cartes** (`.carte`) : verre sombre `rgba(22,33,38,.66)` avec flou, bord blanc à 12 %, arrondi 28 à 34. Une carte = un sujet.
- **Pêche `#ffb99a`**, seule couleur vive : agir, ou c'est fait. Texte dessus : `#1b282d`. Le reste est blanc, ou blanc à 80 % pour le détail.
- **Police : Figtree.** Date en 300 et très grande (45 sur téléphone, 84 sur ordinateur), titres en 500, texte en 400. Pas de majuscules.
- **Téléphone :** tout tient dans une colonne, onglets en bulle en bas. **Ordinateur** (dès 900 px) : onglets en pilule en haut, deux colonnes sur 1240 px maximum, la semaine devient une liste.
- **Semaine :** point pêche = prévu, fond ou coche pêche = fait, contour blanc = jour choisi.
- **Programme :** le titre dit le programme et la semaine ; une jauge par semaine (remplie = part faite, contour blanc = en cours) remplace les bâtons. Pastille du jour : pêche = faite, contour blanc = aujourd'hui, pointillés = à rattraper. Téléphone : la séance s'ouvre dans la liste, exercices repliés. Ordinateur : liste à gauche, séance choisie à droite avec ses exercices.
- **Suivi :** le titre donne la réponse (« Tu es plus fort »). Téléphone : la courbe du meilleur progrès, deux autres exercices, « Tous mes exercices ». Ordinateur : liste à gauche, exercice choisi à droite. En bas, six tuiles d'un seul chiffre (année, forme, face-à-face, séances, poids, records). Semaines en gélules et meilleure valeur du face-à-face : pêche = objectif tenu ou gagné.
- **Nutrition :** le titre dit ce qu'il reste à manger (« Il te reste le dîner »). Aujourd'hui : une carte avec les calories et les trois macros déjà mangées sur le besoin du jour, qui ouvre « Mes besoins » ; chaque repas donne ses calories et ses macros. Semaine, et autres personnes du foyer : deux jauges par personne, calories et protéines, jamais combinées ; le trait blanc marque le besoin. Téléphone : portions de chacun seulement sous le prochain repas ; ordinateur : sous tous. Semaine : un point par repas (pêche = mangé, cerclé pêche = écart, plein = prévu, vide = à choisir) ; la journée s'ouvre dans la liste, ou à droite sur ordinateur. Courses : une seule liste, par rayon.
- **Profil :** la prochaine échéance en haut (jours restants et frise : pêche = affûtage, trait blanc = aujourd'hui), puis une ligne par rubrique. Téléphone : chaque ligne ouvre sa page, et le haut garde la même hauteur partout. Ordinateur : rubriques à gauche, page choisie à droite.
- **Minuteur et séance guidée :** plein écran sur le paysage, un grand cercle ; pêche = travail, blanc = repos.
- **Connexion :** nom de l'appli en grand, une seule carte.
- **Fenêtres :** fond `#22323a` plein, choix en pilules, pêche = choisi.
- **Courbe d'exercice :** trait pêche de 4, voile à 10 % dessous, dernier point blanc, valeurs de départ et d'arrivée dessous.
- **Pages de réglage et de détail :** « Retour » en pilule en haut à gauche, grand titre, une seule carte (720 px maximum).
- L'accueil n'affiche plus les bâtons ni la phrase sur les charges (elle reste dans Suivi).

# « Le mur »

Choisi par Nico le 22/12/2026, remplacé par « Brume » le 28/12/2026.
Maquettes : `docs/design/` (chiffres d'exemple).

## L'idée
Le mur d'une vieille salle de boxe, peint en deux tons.
- **En haut, le mur clair : l'appli te parle.** Une grande phrase tirée des vraies données, et si besoin un dessin (bâtons, courbe).
- **La ligne jaune** sépare toujours les deux.
- **En bas, le vert : ce que tu fais.** Listes et actions.
- **Le bâton** est l'unité de l'effort : une séance faite, une semaine ou un verre d'eau = un trait. Ce qui reste à faire est en pointillés.

## Principes
1. Une seule action principale (bouton jaune plein) par écran.
2. On comprend l'écran sans explication ; sinon on change l'écran, on n'ajoute pas de texte d'aide.
3. Une info n'est affichée qu'à un seul endroit par écran. Le détail s'ouvre au toucher.
4. Le même geste fait la même chose partout.
5. Utilisable d'une main, en sueur : zones de 44 px minimum, action principale de 56 à 60 px.
6. Ne retirer aucune fonction sans l'accord de Nico.

# 1. Le graphique

## Couleurs
| Rôle | Clair | Sombre |
|---|---|---|
| Mur (haut) | `#e6ebe7` | `#101a17` |
| Encre (texte sur mur) | `#1d3b33` | `#e6ebe7` |
| Texte secondaire sur mur | `#456359` | `#a3b8b0` |
| Vert (bas) | `#1d5c4a` | `#153f34` |
| Vert foncé (cases, bouton secondaire) | `#184c3d` | `#0f3028` |
| Texte sur vert | `#ffffff` | `#f3f7f5` |
| Texte secondaire sur vert | `#d3e4dc` | `#b5cdc3` |
| Jaune (ligne, action, fait) | `#efb72e` | `#e8b02a` |
| Alerte sur mur / sur vert | `#b3261e` / `#ffb4a8` | `#ffb4a8` |

- Le jaune veut dire « agis » ou « c'est fait ». Sur vert, le texte jaune est réservé aux grands chiffres.
- Le rouge est réservé aux alertes et aux suppressions, jamais à un sport ni à un score.
- **Les sports se reconnaissent à leur icône et à leur nom, pas à une couleur.** Seule exception, les petites cases de « Mon année » : une couleur et une forme par famille (muscu carré jaune, club rond blanc, course et cardio losange bleu clair `#8fd6ea`, mobilité point).
- Une couleur ne porte jamais une information seule : ajouter un mot, une coche ou une forme.

## Textes
- Titres et grands chiffres : **Big Shoulders Display**. Tout le reste : **Instrument Sans**. Les deux polices sont servies depuis `fonts/`.
- Tailles : 46 (phrase du haut), 33 (titre dans le vert), 25 (chiffre de liste), 17 (ligne), 16 (texte), 14,5 (détail), 12 minimum (onglets). Pas d'autre taille.
- La phrase du haut tient en 3 lignes maximum, si besoin en réduisant à 38.
- Tailles en `rem` pour suivre le réglage du téléphone.

## Formes
- Pas de cartes empilées : des lignes séparées par un trait fin.
- Arrondis : 5 (cases), 8 (boutons, champs), rond complet (barre d'onglets, profil).
- Marges de 22 sur les côtés. Ombre seulement sous la barre d'onglets et les fenêtres.
- Icône de l'appli : cinq bâtons sur le vert, quatre blancs et la barre jaune (`icons/icon.svg`).
- Icônes au trait, épaisseur 2, bouts ronds. Dessins : seulement bâtons et courbes, au trait épais. Pas d'emoji ni de photo.

## Animations
- Une seule qui compte : le bâton se trace quand une séance est enregistrée (environ 0,4 s).
- Ailleurs : dépliage et changement de page en 0,2 s. Rien ne bouge sans un geste.
- Tout s'arrête si le téléphone demande moins d'animations.

## Ton
- On tutoie, phrases courtes, comme un coach qui te connaît. On dit un fait, puis ce qu'il veut dire : « 100 kg au soulevé de terre, contre 80 en octobre. »
- Jamais de félicitation sans fait derrière, jamais de reproche. Après une absence : « On s'y remet ? »
- Jamais de score en pourcentage ni de rouge pour une journée pas finie.
- Pas assez de données : le dire simplement (« Encore une séance et je te dis si tu progresses »).

**« Plus fort »** : meilleure charge d'un exercice (sinon répétitions ou secondes, et temps pour une même distance de course) sur 4 semaines, comparée à celle d'il y a 8 semaines, ou à la plus ancienne d'au moins 3 semaines.
**« Chaud »** : 3 semaines tenues de suite ou plus, et au moins un exercice en progrès sur 4 semaines. Sinon « Tu es lancé » (au moins 1 semaine tenue), « C'est parti » (une séance dans les 7 jours), sinon « On s'y remet ? ».
La part de séries réussies ne s'affiche que pour les séances où l'objectif a été gardé (les anciennes ne l'ont pas).

# 2. L'utile

| Élément | Quand | Apparence | Au toucher |
|---|---|---|---|
| Bouton principal | L'action de l'écran | Jaune plein, 60 px, verbe précis (« Commencer », « Enregistrer ») | S'enfonce légèrement, agit tout de suite |
| Bouton secondaire | Action utile mais pas centrale | Vert foncé, 44 px | Agit tout de suite |
| Lien | Aller voir ou modifier | Texte gras, sans flèche | Ouvre la page ou déplie |
| Suppression | En bas de la fiche | Texte alerte, jamais à côté du bouton principal | Supprime, puis « Annuler » pendant 6 s |
| Ligne avec chevron › | Ouvrir une page | Titre, détail dessous | Ouvre la page |
| Ligne dépliable | Détail court sur place | Chevron vers le bas | Déplie ; une seule ouverte à la fois |
| Case à cocher | Fait / pas fait (repas, courses) | Carré, jaune une fois coché | Coche ou décoche |
| Sous-onglets | 2 ou 3 vues d'un même sujet | Texte souligné de jaune, sur le mur | Change la vue, garde la position |
| Liste de choix | Choisir une valeur | 2 à 4 choix : boutons côte à côte. Plus : page de lignes | Choisit et revient |
| Filtre / catégorie | Liste de plus de 15 éléments | Une ligne de boutons ; « Tout » d'abord | Filtre tout de suite |
| Champ | Saisie | Nom au-dessus, exemple dedans, bon clavier (chiffres) | Pas de zoom ; erreur sous le champ, avec la solution |
| Recherche | Aliments, exercices | Champ en haut, résultats dès 2 lettres | Un toucher choisit |

- **Visible tout de suite :** la séance du jour, ce qui reste à faire. **Caché derrière un toucher :** exercices, glucides et lipides, conseils, historique.
- **Retour :** en haut à gauche, avec le nom de la page d'avant. Le geste retour du téléphone fait pareil.
- **Fenêtre :** seulement pour une saisie courte. Titre, « Annuler » à gauche, bouton jaune en bas nommé d'après l'action (jamais « OK »).
- **Confirmation :** seulement si on ne peut pas annuler. Sinon on agit et on propose « Annuler ».
- **Message court :** en bas, au-dessus des onglets, avec le même verbe que le bouton (« Enregistrer » donne « Séance enregistrée »).
- **Jauge :** barre droite avec le chiffre et l'objectif écrits. **Graphique :** une seule courbe (sauf « Mon poids » : pesées en trait plein, gras seul estimé en pointillés, avec légende), premier et dernier point nommés, valeurs au toucher.
- **Écran vide :** un bâton en pointillés, une phrase, un bouton qui remplit l'écran.

# 3. Les écrans

- **Aujourd'hui :** la date et une phrase sur les 30 derniers jours ; la séance du jour et « Commencer » ; la semaine, avec les séances du programme à venir ; le prochain repas ; l'eau, + ou - 1 verre.
- **Programme :** semaines en jauges ; les séances de la semaine, celle du jour dépliée. « Modifier » regroupe « Ma situation change » (matériel, coupure du club, jours de club, nombre de séances, repos complet : une ou deux questions, un aperçu de la semaine, puis valider ; ce qui est déjà noté reste en haut et s'annule), « Mes haltères » (barre et disques : seules les charges montables sont proposées, le montage s'affiche pendant la séance), « Mes records », ajuster, changer et les conseils. Dans le programme Athlète, l'objectif affiché est un seul nombre de répétitions ; il monte dans sa fourchette, puis c'est la charge. En semaine 4, un test de record est proposé dans la séance, jamais imposé ; le Suivi garde les records (1RM testé ou estimé, répétitions max).
- **Suivi :** « Plus fort » et une courbe, puis seulement les 3 meilleurs exercices et « Tous mes exercices ». En bas, 6 tuiles : « Mon année », « Tu es chaud », Face-à-face, Mes séances, Mon poids, Mes records.
  - Une performance s'écrit toujours avec ses séries et ses reps : « 5 × 5 à 95 kg » (ce qui a été fait, sinon ce qui était prévu).
- **Mon année :** page ouverte depuis le Suivi, une case par jour, un petit calendrier par mois. Case pleine = séance faite, foncée = repos, contour = pas encore arrivé ou avant la première séance notée (jamais montré comme un trou). Deux séances le même jour : une forme dans l'autre. Toucher un mois ouvre ses séances. Ce qui est prévu reste dans le Calendrier.
- **Face-à-face :** page ouverte depuis le Suivi, toi contre toi d'avant. On choisit l'adversaire (1 mois, 2 mois, 1 an).
- **Nutrition :** le titre et deux jauges (calories et protéines prévues ; un écart noté remplace le repas prévu), les sous-onglets ne bougent pas quand on change ; à plusieurs dans le foyer, une ligne de jauges et une ligne de portion par personne, jamais de jauge combinée ; « Qui mange ? » dans la fiche d'un repas ; repas du jour à cocher, eau en une ligne ; sous-onglets Semaine et Courses. Dans Semaine, « Choisir mes envies » : on touche les aliments voulus, rangés par type, et l'appli fait les menus seulement avec eux ; les repas choisis à la main, déjà mangés ou passés ne bougent pas. En bas de Semaine, « Bilan de la semaine » : gras perdu estimé (7 700 kcal par kilo), sur les repas cochés et les écarts notés (petit-déjeuner facultatif), avec la balance à côté. Un jour où moins de la moitié des besoins est coché, ou avec un écart sans calories, est laissé de côté et proposé dans « Jours à compléter ». Toucher un repas ouvre les idées, « Écart » et le détail.
- **Profil :** 6 lignes : objectifs, échéances, foyer et goûts, recettes et ingrédients (une ligne de boutons par type d'aliment, puis la liste ; étiquettes personnelles dessous), minuteur, réglages et compte. L'échéance la plus proche est la phrase du haut. Le mur garde la même hauteur sur toutes les pages.
- **Première ouverture :** 4 questions (sport, objectif, matériel, niveau), puis Aujourd'hui avec la première séance prête.
- **Sur PC** (sauf Aujourd'hui) **:** même contenu, colonne centrée de 760 px maximum ; le mur et le vert vont jusqu'aux bords.

Touchers visés : lancer sa séance 1, voir les exercices 1, choisir un dîner 3, voir une charge 1 ou 2, premier programme 4 ou 5.

## Plus tard : le social (rien de visible pour l'instant)
Pas de 5e onglet. Un ami devient un adversaire possible dans Face-à-face, les défis se placent dans Suivi, les sorties dans la semaine d'Aujourd'hui, la liste d'amis dans Profil.
