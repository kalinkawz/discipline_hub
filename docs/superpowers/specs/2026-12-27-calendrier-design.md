# Calendrier

**But.** Un vrai calendrier dans l'appli, où Nico place lui-même ses séances, son club et ses repas.

## Choix de Nico (27/12/2026)
- Trois vues : Jour, Semaine, Mois.
- Rien n'est prérempli pour l'instant : ce qui peut être placé attend dans une barre latérale, et on le glisse sur le calendrier.
- Le club se règle sur une durée (jours, heure, du, jusqu'au) et se répète.
- On ajoute en touchant un créneau vide.
- Style actuel de l'appli (« Le mur »).

## Approches
1. **Onglet Calendrier, séances partagées avec le reste de l'appli (retenue).** Placer une séance crée une vraie séance prévue : Aujourd'hui et Programme la suivent.
2. Calendrier ouvert depuis Aujourd'hui : un toucher de plus, et l'écran est déjà plein.
3. Calendrier indépendant (prototype du 27/12) : deux plannings à tenir à jour, écarté.

## Données
- Séance (`kind:'session'`) : champ `h` = heure en minutes depuis minuit. Une séance est sur le calendrier si `h` existe. Les anciennes n'en ont pas, donc n'y sont pas.
- Reste (`kind:'cal'`) : `{ t, n, date, h, dur, days?, to?, ex? }`. `days` (0 = lundi) = se répète chaque semaine de `date` à `to` ; `ex` = dates retirées. `t` : `club`, `repas` (`slot`), `repos` (journée, `h` nul), `autre`, ou un type de séance.
- Séance faite depuis un bloc `cal` : la séance garde `cal` = id du bloc.
- Retirer le club un jour où le programme le prévoit écrit `program.annules[date]='repos'` (même effet que « Club annulé »).

## Règles
- Barre latérale : séances du programme de la semaine affichée pas encore placées ni faites, séances prévues sans heure, club, repas, repos.
- Déplacer un bloc qui se répète ne change que ce jour. La fiche permet « ce jour » ou « les suivants » ; le passé ne change pas.
- La séance placée remplace le jour choisi d'office par le programme (`pgWeekState`).
- Chaque changement peut s'annuler. Tout se fait aussi au toucher, sans glisser.
- Calculs purs dans `js/calendrier.js`, testés.

## Hors sujet pour l'instant
Agenda Google ou iPhone, rappels, préremplissage, échéances sur le calendrier.
