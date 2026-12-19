# Choix des programmes d'entraînement — conception

_19/12/2026 · discussion avec Nico, rien n'est codé._

## Pourquoi

Aujourd'hui l'onglet Programme contient un seul programme écrit à la main (poids du corps,
19 → 30/12). Nico veut que chacun, lui d'abord puis ses amis, **choisisse son sport et son
poste, voie le programme proposé, l'ajuste si besoin**, et que **tout reste cohérent avec le
sport**, Progrès compris : un footballeur ne cherche pas des charges lourdes au développé
couché, quelqu'un sans matériel fait du poids du corps et jamais d'exercices de salle.
Même logique que la nutrition : ne plus se demander « je fais quoi aujourd'hui ».

## Objectifs

- Parcours : sport principal → poste (sports co) → matériel → programme proposé → ajuster → lancer.
- Sports au lancement : savate combat, muscu, course, football, football américain, handball, natation.
- Un sport principal + la préparation physique adaptée, ajoutée par l'appli (validé par Nico).
  Ex. foot : entraînements du club simplement notés + séances de prépa (vitesse, explosivité,
  gainage, prévention des blessures).
- Modification **simple** (choix de Nico) : remplacer un exercice par un équivalent proposé,
  ajouter ou retirer une séance dans la semaine, changer la durée.
- Progrès adaptés au sport, au poste et au matériel.

## Hors sujet (pour l'instant)

- Éditeur complet de séances et d'exercices (peut-être plus tard si les amis le demandent).
- Partie sociale : comparaison entre amis, challenges, classements, chat.
- IA, vidéos d'exercices, GPS.

## Ce qui serait un échec même si ça marche

- Un exercice proposé qui demande du matériel qu'on n'a pas.
- Des indicateurs de progrès sans rapport avec le sport.
- Un parcours trop long ou confus sur iPhone.
- Perdre ou cacher des séances déjà enregistrées.

## Contraintes

- Pas de build : HTML/CSS/JS servis tels quels (GitHub Pages), Firebase pour les données.
- Données existantes intouchables : `kind` existants, clés et ids gardés ; doc `settings`
  fusionné, jamais écrasé. Les séances déjà faites restent au Journal et aux Progrès.
- UI façon iOS, rien de flottant ; rouge réservé à la carte « coin rouge » et au bouton +.
- Textes en français.

## Façons de faire envisagées

- **A. Tout écrit à la main** (un programme par sport × poste × matériel) : qualité maximale,
  mais plus de 100 combinaisons à écrire et maintenir.
- **B. Tout assemblé par l'appli** à partir d'exercices étiquetés et de priorités par sport :
  très souple, mais séances parfois sans logique (ordre, dosage).
- **C. Mixte — choisi par Nico.** La **structure** des séances est écrite à la main par sport
  et poste (ex. « Foot attaquant – vitesse : échauffement, 2 explosivité, 1 vitesse,
  1 gainage, retour au calme ») ; l'appli **remplit chaque case** avec un exercice de la
  bibliothèque compatible avec le matériel. « Remplacer » propose les exercices de même rôle
  et compatibles. Ajouter un sport = écrire quelques structures.

## Conception (calls de Claude, à valider par Nico)

### Le parcours

1. **Sport principal** : 7 grandes tuiles.
2. **Poste** (si sport co) ou spécialité :
   - foot : gardien, défenseur, milieu, attaquant ;
   - handball : gardien, ailier, arrière/demi-centre, pivot ;
   - foot US par familles : lignes, joueurs rapides (receveurs, coureurs, arrières défensifs),
     linebackers/tight ends, quarterback ;
   - natation : sprint, demi-fond ;
   - savate : combat (d'autres formes plus tard) ; course : 5-10 km, semi/marathon ;
     muscu : force, prise de muscle.
3. **Matériel** : rien · petit matériel (haltères, élastiques, barre de traction) · salle.
4. **Niveau** : débutant · régulier · confirmé (joue sur le volume et la difficulté).
5. **Ma semaine** : nombre de séances (2 à 6) et, pour les sports co/savate/natation, les jours
   d'entraînement au club (la prépa se place les autres jours, jamais la veille d'un match).
6. **Programme proposé** : la semaine type, chaque séance dépliable (exercices, séries ×
   répétitions, repos). Boutons « Remplacer » sur chaque exercice, « Retirer » / « Ajouter une
   séance », durée ; puis **Lancer**.

Croquis :

```
Programme proposé
Savate combat · petit matériel · régulier · 5 séances/sem
Cycle de 4 semaines — semaine 1 sur 4
─────────────────────────────
Lun  Club savate (noté)
Mar  Force haut du corps        45 min  ›
Jeu  Club savate (noté)
Ven  Explosivité + gainage      35 min  ›
Dim  Footing endurance          40 min  ›
─────────────────────────────
[Ajouter une séance]        [Lancer]
```

### Le cycle et la progression

- Cycles de **4 semaines** : semaines 1 à 3 qui montent (répétitions, charge, rounds ou
  distance), semaine 4 allégée. À la fin, le cycle suivant repart un cran au-dessus ;
  on peut aussi changer de programme à tout moment.
- Une **échéance** (combat, course) prend la main : prépa, puis affûtage (volume réduit),
  puis récup, avec les phases qui existent déjà dans l'appli.

### Au quotidien

- Comme aujourd'hui, **souplesse** : l'onglet montre les séances de la semaine et « 3 sur 5
  faites » ; chaque jour on prend celle qui va. Aujourd'hui propose la séance prévue du jour.
- « Faire » ouvre le formulaire de séance prérempli (le minuteur reste disponible pour les
  rounds) ; les séances faites restent des séances normales du Journal.
- Les entraînements club se notent en un geste (durée, intensité).
- Les séances prévues continuent d'alimenter le calcul des calories de la nutrition.

### Progrès par sport

Chaque sport/poste déclare 3 à 5 indicateurs, ceux sans rapport sont masqués :
- savate combat : poids vs catégorie, rounds tenus, test 5 km, charges max (si matériel)
  ou répétitions max (sans) ;
- foot / hand : vitesse 30 m, détente verticale, test navette ou 5 km, gainage ;
  gardien : détente, vitesse de réaction ;
- foot US : vitesse 40 yards (~36 m), détente, force (squat/développé) selon le poste ;
- natation : chrono 50 m ou 400 m selon la spécialité, gainage, tractions ;
- course : chrono 5 km / 10 km ; muscu : charges max sur les exercices de base.
Sans matériel : répétitions max (pompes, tractions, squats en 1 min), jamais des kilos.

### Données (sans casser l'existant)

- Catalogue dans un nouveau fichier statique (ex. `js/programmes.js`) : bibliothèque
  d'exercices (rôle, matériel, consigne en une ligne, versions plus faciles/plus dures) et
  structures de séances par sport/poste. Ajouté au `SHELL` du service worker.
- Choix de l'utilisateur : nouveau `kind: 'program'` (sport, poste, matériel, niveau,
  séances/sem, jours club, date de début, ajustements : exercices remplacés, séances
  retirées/ajoutées, durées). Un doc par programme lancé, pour garder l'historique.
- Séances : on garde `kind: 'session'` et ses champs ; `prog`/`blk` relient au programme.
  Nouveaux types pour les entraînements club (foot, foot US, hand, natation) ajoutés à
  `TYPES` sans toucher aux ids existants.
- Progrès : on garde les mesures `poids`/`test`/`max` ; un nouveau type pour les
  répétitions, centimètres et niveaux (ex. `m: 'perf'` avec une unité).
- L'ancien programme « Poids du corps » disparaît de l'onglet ; ses séances restent au Journal.

### Livraison proposée en 3 temps

1. Moteur (parcours, cycle, remplacement, Progrès par sport) + **savate, muscu, course**
   (Nico peut tester avec son matériel de janvier).
2. **Foot et handball**.
3. **Foot US et natation**.

## Laissé au développeur

Découpage du code, mise en page détaillée des écrans, contenu précis de la bibliothèque
d'exercices et des structures (écrit à partir des principes classiques de préparation
physique, relu par Nico et par ses amis pour leur sport).
