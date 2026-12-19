# Notes pour Claude

- Appli perso de Nico (français, débutant en code). Réponses et textes de l'appli en français.
- Pas de build : HTML/CSS/JS servis tels quels par GitHub Pages. Garder ce choix.
- Données : collection Firestore `users/{uid}/items`, un document par élément, champ `kind`
  (`session`, `measure`, `event`, `food`, `profile`, `recipe`, `mealplan`, `program`) + doc `settings`
  (fusionné, ne jamais l'écraser). Mode local : localStorage `carnet-v1`.
  Ne pas renommer ces clés ni ids : les données existantes doivent toujours se charger.
- `js/app.js` est enveloppé dans un bloc `{ }` (script classique, chargé en `defer` après
  le module `js/cloud.js`, qui définit `window.carnetCloud`).
- UI façon iOS : rien de flottant par-dessus le contenu ; rouge réservé à la carte « coin rouge » et au bouton +.
- Après un changement des fichiers de l'appli, changer `VERSION` dans `sw.js`
  (et ajouter tout nouveau fichier à `SHELL`).
- Programmes : catalogue dans `js/programmes-data.js`, moteur pur dans `js/programmes.js`
  (testé par `node --test tests/*.test.js`, à lancer après chaque changement de ces fichiers).
