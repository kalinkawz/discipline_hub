# Notes pour Claude

- Appli perso de Nico (français, débutant en code). Réponses et textes de l'appli en français.
- Pas de build : HTML/CSS/JS servis tels quels par GitHub Pages. Garder ce choix.
- Données : collection Firestore `users/{uid}/items`, un document par élément, champ `kind`
  (`session`, `measure`, `event`, `food`, `profile`, `recipe`, `mealplan`, `program`, `ingredient`) + doc `settings`
  (fusionné, ne jamais l'écraser). Mode local : localStorage `carnet-v1`.
  Ne pas renommer ces clés ni ids : les données existantes doivent toujours se charger.
- `js/app.js` est enveloppé dans un bloc `{ }` (script classique, chargé en `defer` après
  le module `js/cloud.js`, qui définit `window.carnetCloud`).
- Style « Brume » (validé par Nico le 28/12/2026) : toute l'appli, toujours sombre (réglage du thème retiré avec son accord). `css/brume.css` est chargé après `app.css` et `mur.css`, qui gardent la mise en page de base. Règles : `docs/GUIDE-DESIGN.md`. Seule chose flottante : la barre d'onglets, en bulle en bas (choix de Nico) sur téléphone et en pilule en haut sur ordinateur ; le contenu garde une marge pour ne pas passer dessous.
- Après un changement des fichiers de l'appli, changer `VERSION` dans `sw.js`
  (et ajouter tout nouveau fichier à `SHELL`).
- Programmes : catalogue dans `js/programmes-data.js`, moteur pur dans `js/programmes.js`
  (testé par `node --test tests/*.test.js`, à lancer après chaque changement de ces fichiers).
- Haltères réglables : `settings.halt` = `{ n, barre, disques: [{ kg, n }] }`, calcul dans `js/records.js` (`charges`, `monter`). Exercice aux haltères : `h` (1 ou 2 haltères) ; `choix` = jamais posé d'office à la maison.
- « Ma situation change » : `program.periodes` = `[{ id, type: coupure|club|rythme|repos, from, to, clubDays, n }]` et `program.annules` = `{ 'AAAA-MM-JJ': footing|shadow|repos }`, lus par `PE.buildWeek` (matériel : `program.gears`). Une semaine de repos ne casse pas la série (`weekGoal`).
- « Changer de jour » : une séance du programme déplacée = un document `session` `planned` avec `prog`, `blk` (séance) et `de` (jour d'origine), lu par `PE.deplacer`. Seulement dans sa semaine ; les autres séances ne bougent pas.
- Programme Athlète (`athlete`) : `prio`/`ordre`/`plus` choisissent les séances selon le club ; cases à fourchette (`haut`), progression dans `PE.suite`, consignes en plus dans `program.tech`. Conception : `docs/superpowers/specs/2026-12-25-programme-athlete-design.md`.
- Ingrédients : `ingredient.type` (clé de `js/aliments.js` : viande, feculent…, deviné si absent) = rôle et rayon ; `ingredient.cat` = étiquette libre (ex. « Espagne »), mise en pause par `settings.ingOff`. Recettes et repas : seulement ses propres ingrédients ; `data/ciqual.json` et `ING` ne servent qu'aux aliments sans code-barres, à préremplir la fiche, et à lire les anciens repas et recettes.
- Repas : quantités par personne dans `js/assiette.js` (`portions` : calories et protéines du repas, limites par type d'aliment, jamais montrées ni saisies : choix de Nico). Repas composé par l'appli = id `mix:<repas|pdj|col>:ing-a+ing-b` (les anciens `gen-…` restent lisibles). « Mes envies » = `mealplan.env` (ids d'ingrédients) ; `mealplan.auto` = cases remplies par l'appli, refaites au prochain choix d'envies.
- Besoins : calcul dans `js/besoins.js` (journée, partage par repas, collation), séances du jour = `sportOn(d)` (enregistrées + programme et club, sans doublon). Moment habituel des séances : `settings.moment` (`matin`, `midi`, `soir` si absent). Carte du jour = ce qui est coché ; Semaine = ce qui est prévu.
- Calendrier (PR 51 et 52) retiré le 28/12/2026 à la demande de Nico, « pour le moment » : le code est dans l'historique git. Ses données restent dans les comptes, sans être affichées : `kind:'cal'`, `program.hors`, et sur les séances `h`, `n`, `cal`. Ne pas les effacer ni réutiliser ces noms.
- Ajout d'aliments : seulement par `js/scan.js` (caméra ou photo, lecture par `vendor/zxing`, puis Open Food Facts, licence ODbL à citer) ou par la liste sans code-barres `js/frais.js` (valeurs de `data/ciqual.json`). Recopier l'étiquette n'est proposé que si le produit est inconnu, incomplet ou faux (choix de Nico). Un aliment garde `code` (code-barres), `cq` (code Ciqual) et `marque`. `openI` ne sert qu'à modifier.
- Foyer : `eaters(slot, case, plan)` dit qui mange ; absents = `mealplan.abs` `{case: [profil]}`, invités = `mealplan.inv` `{case: nombre}` (portion moyenne). Seul Nico est suivi (cases cochées, écarts) ; les autres ont leurs jauges prévues.
