# Plan de migration (19/12/2026)

Choix validé par Nico : JS simple (sans build) + Firebase + PWA + GitHub Pages.

1. ✅ Découper le prototype (un seul fichier HTML) en `index.html`, `css/`, `js/`, sans changer l'appli.
2. ✅ Remplacer la base du prototype (propre à claude.ai) par Firestore, via `js/cloud.js`,
   qui reproduit la même petite interface (`collection().onSnapshot`, `doc().set/delete`).
   Connexion email + mot de passe (fiable dans l'appli installée sur iPhone, contrairement
   aux liens magiques ou à Google qui s'ouvrent dans Safari). Cache hors ligne Firestore.
3. ✅ PWA : manifest, icônes, service worker (l'appli s'ouvre sans réseau).
4. ✅ Export / import (fichier ou texte collé) ; bouton « Copier mes données » ajouté à l'ancien carnet.
5. ✅ Guide de mise en route (`docs/MISE-EN-ROUTE.md`).
6. ⏳ Nico : activer Pages, créer le projet Firebase, envoyer la config ; transférer les données.

## Ensuite (pistes)

- Découper `js/app.js` (≈1000 lignes) en modules par onglet, au fil des évolutions.
- Programmes : étape 1 faite (parcours sport → poste → matériel → niveau → semaine, savate, muscu, course ;
  catalogue `js/programmes-data.js`, moteur `js/programmes.js`, tests `node --test tests/*.test.js`).
  Étape 2 faite : foot et handball (postes, jour de match). Étape 3 faite : foot US et natation.
- Pistes restées ouvertes du prototype : semaine type, motivation (records, bilan hebdo).
