# Notes pour Claude

- Appli perso de Nico (français, débutant en code). Réponses et textes de l'appli en français.
- Pas de build : HTML/CSS/JS servis tels quels par GitHub Pages. Garder ce choix.
- Données : collection Firestore `users/{uid}/items`, un document par élément, champ `kind`
  (`session`, `measure`, `event`, `food`, `profile`, `recipe`, `mealplan`, `program`, `ingredient`, `cal`) + doc `settings`
  (fusionné, ne jamais l'écraser). Mode local : localStorage `carnet-v1`.
  Ne pas renommer ces clés ni ids : les données existantes doivent toujours se charger.
- `js/app.js` est enveloppé dans un bloc `{ }` (script classique, chargé en `defer` après
  le module `js/cloud.js`, qui définit `window.carnetCloud`).
- Style « Le mur » (validé par Nico le 22/12/2026) : tous les écrans le suivent, règles dans `docs/GUIDE-DESIGN.md`. Seule chose flottante : la barre d'onglets en bulle en bas (choix de Nico), le contenu garde une marge pour ne pas passer dessous.
- Après un changement des fichiers de l'appli, changer `VERSION` dans `sw.js`
  (et ajouter tout nouveau fichier à `SHELL`).
- Programmes : catalogue dans `js/programmes-data.js`, moteur pur dans `js/programmes.js`
  (testé par `node --test tests/*.test.js`, à lancer après chaque changement de ces fichiers).
- Haltères réglables : `settings.halt` = `{ n, barre, disques: [{ kg, n }] }`, calcul dans `js/records.js` (`charges`, `monter`). Exercice aux haltères : `h` (1 ou 2 haltères) ; `choix` = jamais posé d'office à la maison.
- « Ma situation change » : `program.periodes` = `[{ id, type: coupure|club|rythme|repos, from, to, clubDays, n }]` et `program.annules` = `{ 'AAAA-MM-JJ': footing|shadow|repos }`, lus par `PE.buildWeek` (matériel : `program.gears`). Une semaine de repos ne casse pas la série (`weekGoal`).
- Programme Athlète (`athlete`) : `prio`/`ordre`/`plus` choisissent les séances selon le club ; cases à fourchette (`haut`), progression dans `PE.suite`, consignes en plus dans `program.tech`. Conception : `docs/superpowers/specs/2026-12-25-programme-athlete-design.md`.
- Ingrédients : `ingredient.type` (clé de `js/aliments.js` : viande, feculent…, deviné si absent) = rôle et rayon ; `ingredient.cat` = étiquette libre (ex. « Espagne »), mise en pause par `settings.ingOff`. Recettes et repas : seulement ses propres ingrédients ; `data/ciqual.json` et `ING` ne servent qu'à préremplir la fiche, et à lire les anciens repas et recettes.
- Repas : quantités par personne dans `js/assiette.js` (`portions` : calories et protéines du repas, limites par type d'aliment, jamais montrées ni saisies : choix de Nico). Repas composé par l'appli = id `mix:<repas|pdj|col>:ing-a+ing-b` (les anciens `gen-…` restent lisibles). « Mes envies » = `mealplan.env` (ids d'ingrédients) ; `mealplan.auto` = cases remplies par l'appli, refaites au prochain choix d'envies.
- Calendrier (onglet `calendrier`, calculs dans `js/calendrier.js`) : les séances du programme s'y posent seules au jour prévu (`cgAuto`, choix de Nico du 27/12/2026), sans être enregistrées tant qu'on n'y touche pas ; déplacée = séance prévue avec une heure `h` (minutes) ; retirée = `program.hors` `{ 'lundi:clé' }`, elle attend dans la barre « À placer » avec le reste ; club, repas, repos, autre = `kind:'cal'` (`days`/`to`/`ex` pour ce qui se répète). Conception : `docs/superpowers/specs/2026-12-27-calendrier-design.md`.
- Foyer : `eaters(slot, case, plan)` dit qui mange ; absents = `mealplan.abs` `{case: [profil]}`, invités = `mealplan.inv` `{case: nombre}` (portion moyenne). Seul Nico est suivi (cases cochées, écarts) ; les autres ont leurs jauges prévues.
