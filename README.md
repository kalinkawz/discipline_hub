# Discipline Hub — Carnet d'entraînement

Appli web perso pour la savate boxe française, la muscu et la course : séances du jour,
programme, journal, progrès (poids, chrono, charges max), échéances avec compte à rebours,
nutrition (repas, courses, eau). Utilisable sur iPhone (ajoutée à l'écran d'accueil) et sur PC.

## Technos

- **HTML, CSS et JavaScript simples**, sans outil de build : on modifie un fichier, on recharge la page.
- **Firebase** (gratuit) : connexion par email + mot de passe et base de données Firestore,
  pour retrouver les mêmes données sur l'iPhone et l'ordinateur, même hors connexion.
  Le SDK Firebase est copié dans `vendor/firebase/` (version 13.5.1).
- **PWA** : installable sur l'écran d'accueil, s'ouvre sans réseau (`sw.js`, `manifest.webmanifest`).
- **GitHub Pages** pour la mise en ligne.

Sans configuration Firebase, l'appli marche en **mode local** (données sur l'appareil).

## Organisation

| Fichier | Rôle |
| --- | --- |
| `index.html` | La page (tous les écrans et formulaires) |
| `css/app.css` | Styles de l'appli (inspirés d'iOS, mode sombre auto) |
| `css/mur.css` | Style « Le mur » (voir `docs/GUIDE-DESIGN.md`), écrans déjà refaits |
| `css/cloud.css` | Écran de connexion, carte « Compte et données » |
| `js/app.js` | Toute la logique de l'appli (séances, programme, progrès, nutrition…) |
| `js/bilan.js` | Ce que l'appli « dit » : progrès, bâtons, phrases (testé) |
| `js/cloud.js` | Connexion Firebase et accès à la base |
| `js/firebase-config.js` | Les identifiants du projet Firebase (à remplir) |
| `sw.js` | Cache hors ligne |
| `data/ciqual.json` | Table des aliments (calories, protéines, glucides, lipides pour 100 g), tirée de la [table Ciqual de l'Anses](https://ciqual.anses.fr), Licence Ouverte Etalab |
| `firestore.rules` | Règles de sécurité à coller dans la console Firebase |
| `docs/` | Guide de mise en route et plan |

## Démarrer

Suivre [docs/MISE-EN-ROUTE.md](docs/MISE-EN-ROUTE.md) : créer le projet Firebase,
activer GitHub Pages, puis transférer les données de l'ancien carnet.

Pour essayer sur l'ordinateur : `python -m http.server` dans le dossier, puis ouvrir
http://localhost:8000 (ouvrir `index.html` directement ne suffit pas, à cause des modules JS).
