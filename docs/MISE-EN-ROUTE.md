# Mise en route

Trois étapes, à faire une seule fois : **1)** mettre l'appli en ligne, **2)** créer le projet
Firebase pour la synchro, **3)** transférer tes données de l'ancien carnet.
Compte environ 20 minutes. L'appli marche dès l'étape 1, en mode local.

---

## 1. Mettre l'appli en ligne (GitHub Pages)

1. Sur GitHub, ouvre le dépôt **discipline_hub** › **Settings** › **Pages** (menu de gauche).
2. Dans **Build and deployment** › **Source**, choisis **Deploy from a branch**.
3. **Branch** : `main`, dossier `/ (root)`, puis **Save**.
4. Après une ou deux minutes, l'adresse apparaît en haut de la page :
   **https://kalinkawz.github.io/discipline_hub/**

À chaque modification fusionnée dans `main`, le site se met à jour tout seul (1 à 2 minutes).

## 2. Créer le projet Firebase (synchro iPhone ↔ PC)

Firebase est gratuit pour cet usage (offre « Spark », sans carte bancaire).

### 2.1 Le projet
1. Va sur https://console.firebase.google.com et connecte-toi avec ton compte Google.
2. **Créer un projet** › nom : `carnet` (ou ce que tu veux). Google Analytics : tu peux le désactiver.

### 2.2 La connexion par email
1. Menu **Build** (ou **Créer**) › **Authentication** › **Commencer**.
2. Onglet **Sign-in method** › **E-mail/Mot de passe** › active le premier interrupteur › **Enregistrer**.
3. Onglet **Settings** › **Authorized domains** › **Add domain** › `kalinkawz.github.io`.

### 2.3 La base de données
1. Menu **Build** › **Firestore Database** › **Créer une base de données**.
2. Emplacement : une région en Europe (par ex. `eur3` ou `europe-west9 (Paris)`).
3. Démarrer en **mode production**.
4. Onglet **Règles** : remplace tout le texte par le contenu du fichier
   [`firestore.rules`](../firestore.rules) du dépôt, puis **Publier**.
   (Ces règles font que chaque compte ne voit que ses propres données.)

### 2.4 Relier l'appli au projet
1. Roue dentée ⚙ en haut à gauche › **Paramètres du projet** › onglet **Général**.
2. En bas, **Vos applications** › icône **Web** `</>` › surnom `carnet` › **Enregistrer l'application**
   (pas besoin de Firebase Hosting).
3. Firebase affiche un bloc `const firebaseConfig = { apiKey: "...", ... };`.
   **Envoie-le-moi dans le fil**, je le mets dans `js/firebase-config.js`.
   (Ou fais-le toi-même : sur GitHub, ouvre ce fichier, crayon ✏, remplace `null` par l'objet
   entre accolades, puis **Commit changes**.)
   Ces valeurs ne sont pas secrètes : elles identifient le projet, la protection vient des règles.

### 2.5 Ton compte
1. Ouvre l'appli en ligne, touche **Créer un compte**, choisis email + mot de passe.
2. Conseillé, une fois ton compte créé : dans Firebase › **Authentication** › **Settings** ›
   **User actions**, décoche **Enable create (sign-up)**. Plus personne ne pourra créer de compte
   sur ton projet. (Recoche-la si un jour tu veux ouvrir l'appli à ton entourage.)
3. Sur l'autre appareil, touche **Se connecter** avec le même email : les données suivent.

## 3. Transférer tes données de l'ancien carnet

1. Ouvre l'ancien carnet (l'artifact sur claude.ai) › onglet **Progrès** › tout en bas,
   **Transférer mes données** › **Copier mes données**.
2. Ouvre la nouvelle appli (connecté à ton compte) › **Progrès** › **Compte et données** ›
   **Coller des données** › colle › **Importer ces données**.
3. Vérifie le Journal et les Progrès. L'import ajoute sans rien effacer : le refaire ne crée pas de doublons.

## Installer sur l'iPhone

Dans Safari, ouvre https://kalinkawz.github.io/discipline_hub/ › bouton **Partager** ›
**Sur l'écran d'accueil**. Connecte-toi une fois dans l'appli installée (sur iPhone, l'appli
installée et Safari ne partagent pas la connexion).

## Sauvegarde

Progrès › Compte et données › **Exporter mes données** télécharge un fichier avec tout.
Une fois par mois, c'est une bonne habitude.
