# Choix des programmes — étape 1 (moteur + savate, muscu, course) : plan de code

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**But :** remplacer l'onglet Programme par un parcours « sport → poste → matériel → niveau → semaine → programme proposé → ajuster → lancer », avec cycles de 4 semaines et Progrès adaptés, pour savate combat, muscu et course.

**Architecture :** un catalogue statique (`js/programmes-data.js`) et un moteur de fonctions pures (`js/programmes.js`), tous deux scripts classiques qui exposent `window.carnetProgData` / `window.carnetProg` et, sous Node, `module.exports` (pour les tests). `js/app.js` garde l'affichage et l'enregistrement (Firestore / localStorage) et appelle le moteur.

**Technos :** JS sans build, Firebase existant, tests avec `node --test` (Node 22, aucune dépendance).

**Conception :** `docs/superpowers/specs/2026-12-19-choix-programmes-design.md`

## Contraintes globales

- Pas de build, pas de dépendance npm ; fichiers servis tels quels par GitHub Pages.
- Ne jamais renommer les `kind` existants, ni les ids de `TYPES`, ni les clés `carnet-v1` ; doc `settings` toujours fusionné.
- Les anciennes séances (dont `prog:'pdc-2612'`) restent intactes et visibles au Journal et aux Progrès.
- Textes de l'appli en français ; UI façon iOS, rien de flottant ; rouge réservé à la carte « coin rouge » et au bouton +.
- `js/app.js` reste enveloppé dans `{ }` ; nouveaux scripts chargés en `defer` **avant** `js/app.js`.
- Après tout changement : nouvelle `VERSION` dans `sw.js`, nouveaux fichiers ajoutés à `SHELL`.
- Matériel en 3 niveaux ordonnés : `0` rien, `1` petit matériel, `2` salle. Un exercice d'`eq` > matériel choisi n'apparaît jamais.
- Niveaux : `deb`, `reg`, `conf`. Séances/semaine : 2 à 6, entraînements club compris.

## Points de vigilance (non couverts par les autres tests)

1. Plus de jours de club que de séances/semaine → au moins 1 séance de prépa, jamais de plantage (test tâche 1).
2. Un rôle sans aucun exercice compatible avec le matériel « rien » → test d'intégrité du catalogue qui échoue (tâche 2).
3. Programme lancé un mercredi → la semaine 1 commence au lundi de cette semaine, la semaine 5 redevient la semaine 1 du cycle 2 (test tâche 1).
4. Ancien utilisateur sans doc `program` → l'onglet montre le parcours, pas une erreur ; ses anciennes séances restent au Journal (vérif. tâche 6).
5. Remplacer un exercice puis changer de matériel → le remplacement incompatible est ignoré et la case est re-remplie (test tâche 1).

---

### Tâche 1 : moteur de programme

**Fichiers :**
- Créer : `js/programmes.js`
- Test : `tests/programmes.test.js` (avec un mini-catalogue de test dans le fichier de test)

**Interfaces :**
- Produit (sur `window.carnetProg` et `module.exports`) :
  - `cycleInfo(start: 'AAAA-MM-JJ', day: 'AAAA-MM-JJ') -> {cycle: 0.., week: 1..4}` — `start` ramené au lundi.
  - `dose(slot, level, week, cycle, phase|null) -> {s: number, r: number}` — `slot.r = [deb, reg, conf]`, `slot.s` séries.
    Facteurs semaine 1..4 : `1, 1.1, 1.2, 0.7` (semaine 4 : séries −1, min 1). Cycle : `×(1 + 0.05·cycle)` plafonné à `1.3`.
    Phase `aff` : séries ×0.6 arrondi, min 1 ; `recup` : renvoie `null` (séance remplacée par mobilité). `r` arrondi à l'entier.
  - `placeWeek(perWeek, clubDays: number[] (0=lundi), matchDay: number|null) -> number[]` — jours des séances de prépa : `max(1, perWeek − clubDays.length)` jours, hors jours de club, hors veille de `matchDay`, répartis au mieux (écart maximal entre séances) ; si impossible, on relâche la contrainte de la veille.
  - `fillSlot(slot, equip, data, swaps, key) -> exo` — `swaps[key]` s'il existe et `eq ≤ equip`, sinon le premier exo du rôle `slot.role` avec `eq ≤ equip` (ordre du catalogue, le plus « haut » matériel compatible d'abord).
  - `alternatives(exoId, equip, data) -> exo[]` — même rôle, `eq ≤ equip`, sans l'exo lui-même.
  - `buildWeek(program, data, day) -> {cycle, week, phase, sessions: [{key, n, type, dur, day, club: bool, ex: [{slotKey, exo, s, r, unit}]}]}` — `program` = doc `kind:'program'` (tâche 3) ; séances de prépa prises dans l'ordre de priorité de la structure du sport/poste, en boucle si besoin, moins `program.removed`, plus `program.added` ; entraînements club ajoutés aux `clubDays` ; `phase` vient de l'argument optionnel `program.phase` passé par app.js.
  - `indicators(sport, poste, equip, data) -> indicator[]` — filtre ceux dont `eqMin`/`eqMax` excluent le matériel.

- [ ] **Étape 1 : écrire les tests qui échouent**, dont :
  `cycleInfo('2027-01-06','2027-01-06')` → `{cycle:0, week:1}` ; `cycleInfo('2027-01-06','2027-02-01')` → `{cycle:1, week:1}` ;
  `dose({s:4,r:[8,10,12]},'reg',2,0,null)` → `{s:4,r:11}` ; semaine 4 → `{s:3,r:7}` ; cycle 10 plafonné à ×1.3 ; `aff` → `s:2` ;
  `placeWeek(5,[0,3],null)` → 3 jours, aucun 0 ou 3 ; `placeWeek(2,[0,1,2],null)` → 1 jour ; `placeWeek(4,[],5)` ne contient pas 4 ;
  `fillSlot` avec `equip:0` ne renvoie jamais un exo `eq:2` ; un `swap` `eq:2` avec `equip:0` est ignoré ;
  `buildWeek` : 5 séances/sem + 2 jours club → 2 séances `club:true` et 3 de prépa.
- [ ] **Étape 2 :** `node --test tests/` → échec (module absent).
- [ ] **Étape 3 :** écrire `js/programmes.js` (enveloppe : `(function(){ … const api={…}; if(typeof module!=='undefined')module.exports=api; else window.carnetProg=api; })();`).
- [ ] **Étape 4 :** `node --test tests/` → tout passe.
- [ ] **Étape 5 :** commit « Programmes : moteur (cycles, dosage, placement, remplacements) ».

### Tâche 2 : catalogue savate combat, muscu, course

**Fichiers :**
- Créer : `js/programmes-data.js`
- Test : `tests/programmes-data.test.js`

**Interfaces :**
- Produit `window.carnetProgData` / `module.exports` = `{EXOS, SESSIONS, SPORTS, INDICATORS}` :
  - `EXOS[]` : `{id, n, role, eq: 0|1|2, unit: 'reps'|'s'|'m'|'min'|'rounds', cons: 'consigne en une ligne'}`.
    Rôles : `force-haut`, `tirage`, `force-bas`, `explo`, `gainage`, `prevention`, `cardio`, `rounds`, `endurance`, `fractionne`, `mobilite`.
  - `SESSIONS{key: {n, type (id de TYPES), dur, slots: [{role, s, r:[deb,reg,conf]}]}}`.
  - `SPORTS[]` : `{id, n, postes: [{id, n, sessions: [clés par priorité]}], club: {type, n} | null, ind: [ids]}`.
    - `savate` / poste `combat` ; club `{type:'savate', n:'Club savate'}` ; séances : force haut, explosivité + gainage, footing endurance, force bas, cardio rounds, mobilité.
    - `muscu` / `force`, `muscle` ; pas de club ; séances full body ou haut/bas selon le nombre.
    - `course` / `5-10`, `semi-marathon` ; pas de club ; footing, fractionné, sortie longue, renfo.
  - `INDICATORS{id: {n, m: 'poids'|'test'|'max'|'perf', unit, better: 'up'|'down', eqMin?, eqMax?}}` — savate : poids, rounds tenus, test 5 km, charges max (`eqMin:1`) ou pompes/squats en 1 min (`eqMax:0`) ; muscu : charges max squat/développé/soulevé/tractions ; course : 5 km, 10 km.
- Contenu : principes classiques de prépa (échauffement implicite, explosivité avant force, gainage et prévention en fin). Pour savate sans matériel, reprendre les exercices du programme poids du corps actuel (`PROGS` dans `js/app.js`).

- [ ] **Étape 1 : tests d'intégrité qui échouent :** chaque `slot.role` de chaque séance a au moins un exo pour `eq` 0, 1 et 2 ; chaque clé de `postes[].sessions` existe dans `SESSIONS` ; chaque `SESSIONS[k].type` ∈ `['savate','sparring','muscu','course','cardio','mobilite']` ; chaque id d'`ind` existe ; ids d'exos uniques ; `buildWeek` (tâche 1) produit, pour chaque sport × poste × matériel × perWeek 2..6, des séances sans exo d'`eq` > matériel.
- [ ] **Étape 2 :** `node --test tests/` → échec.
- [ ] **Étape 3 :** écrire le catalogue.
- [ ] **Étape 4 :** `node --test tests/` → tout passe.
- [ ] **Étape 5 :** commit « Programmes : catalogue savate, muscu, course ».

### Tâche 3 : parcours de choix et lancement

**Fichiers :**
- Modifier : `index.html` (section `#v-programme`, scripts `js/programmes-data.js` et `js/programmes.js` en `defer` avant `js/app.js`), `js/app.js` (remplace `PROGS`, `pgTpl`, `renderProg`, `pgAct`), `css/app.css`

**Interfaces :**
- Consomme : `carnetProg.buildWeek`, `alternatives`, `carnetProgData.SPORTS`.
- Produit le doc `{id: 'pg-'+start, kind: 'program', sport, poste, equip: 0|1|2, level, perWeek, clubDays: number[], matchDay: number|null, start: 'AAAA-MM-JJ', swaps: {}, removed: [], added: [], dur: {}, ts}` ; `currentProgram() -> doc|null` = le plus récent sans `ended`. Changer de programme = poser `ended: today()` sur l'ancien puis créer le nouveau.

- [ ] **Étape 1 :** sans programme en cours, l'onglet affiche le parcours en écrans successifs (tuiles Sport → Poste → Matériel → Niveau → Ma semaine : pastilles 2–6 et jours de club) avec « Retour ».
- [ ] **Étape 2 :** écran « Programme proposé » (croquis de la conception) : semaine type, séances dépliables, « Remplacer » par exercice (liste `alternatives`), « Retirer » / « Ajouter une séance », durée ; ajustements gardés en mémoire jusqu'à « Lancer », qui enregistre le doc via `put`.
- [ ] **Étape 3 :** vérifier en mode local (navigateur, localStorage) : lancer savate / rien / régulier / 5 séances avec club lundi et jeudi → doc `program` présent dans `carnet-v1`, aucun exercice de salle affiché ; « Remplacer » ne propose que des exercices du même rôle.
- [ ] **Étape 4 :** commit « Programmes : parcours de choix et programme proposé ».

### Tâche 4 : semaine en cours, séances et échéances

**Fichiers :** modifier `js/app.js`, `index.html`, `css/app.css`

**Interfaces :**
- Consomme : `currentProgram()`, `carnetProg.buildWeek`, `phase(e)` et `focusEvent()` existants.
- Produit : séances faites/prévues `kind:'session'` avec `prog: program.id`, `blk: session.key`, champs remplis comme `pgTpl` aujourd'hui (exos muscu avec séries/reps, rounds savate, note « nom de la séance · semaine N »).

- [ ] **Étape 1 :** avec un programme en cours, l'onglet montre : en-tête (sport, poste, « Cycle N · semaine X sur 4 », phase si échéance), « X sur Y faites cette semaine », les séances de la semaine (jour suggéré, exercices dosés, « Je la fais » / « Prévoir un jour »), et « Changer de programme ». Une séance compte comme faite si une séance `done` de la semaine a `prog` = id et `blk` = clé.
- [ ] **Étape 2 :** « Je la fais » ouvre le formulaire prérempli (comme `pgAct('do')`), entraînements club préremplis avec le type du club et la durée seulement ; minuteur toujours accessible pour les rounds.
- [ ] **Étape 3 :** phase de l'échéance la plus proche (`focusEvent()` + `phase()`) passée à `buildWeek` : `aff` réduit les séries, `recup` affiche mobilité.
- [ ] **Étape 4 :** Aujourd'hui : une ligne « Séance prévue aujourd'hui : … » qui ouvre la séance (sans nouvel élément flottant).
- [ ] **Étape 5 :** vérifier en local : faire une séance → « 1 sur 5 » ; ajouter un combat à J-5 → affichage « Affûtage » et séries réduites.
- [ ] **Étape 6 :** commit « Programmes : semaine en cours, séances et phases ».

### Tâche 5 : Progrès selon le sport

**Fichiers :** modifier `js/app.js`, `index.html`

**Interfaces :**
- Consomme : `carnetProg.indicators`, `currentProgram()`.
- Produit : mesures `{kind:'measure', m:'perf', label, v: number, unit, date}` (nouveau `m`, les `poids`/`test`/`max` restent).

- [ ] **Étape 1 :** avec un programme en cours, les cartes Progrès sans rapport avec ses indicateurs sont masquées (ex. course : pas de charges max) ; sans programme, tout reste comme aujourd'hui.
- [ ] **Étape 2 :** nouvelle carte « Mes tests » pour les indicateurs `perf` (sélecteur comme `selEx`), « + Test » ouvre le dialogue de mesure avec unité (répétitions, secondes, cm), courbe via `metric()`.
- [ ] **Étape 3 :** vérifier en local : savate sans matériel → « Pompes en 1 min » présent, aucune carte en kilos sauf le poids ; saisir 2 valeurs → courbe.
- [ ] **Étape 4 :** commit « Progrès : indicateurs selon le sport ».

### Tâche 6 : finitions et mise en ligne

**Fichiers :** modifier `sw.js`, `docs/PLAN.md`

- [ ] **Étape 1 :** `VERSION` nouvelle dans `sw.js` ; `js/programmes.js` et `js/programmes-data.js` ajoutés à `SHELL`.
- [ ] **Étape 2 :** `node --test tests/` → tout passe.
- [ ] **Étape 3 :** vérification navigateur (Playwright, mode local) avec un `carnet-v1` contenant d'anciennes séances `prog:'pdc-2612'` et pas de `program` : l'onglet affiche le parcours, le Journal liste toujours les anciennes séances, aucune erreur console ; puis parcours complet sur écran iPhone (390 px).
- [ ] **Étape 4 :** mettre à jour « Ensuite » dans `docs/PLAN.md` (étapes 2 et 3 : foot/hand, foot US/natation) ; commit, push, PR pour Nico.
