// Connexion à Firebase : authentification (email + mot de passe) et base Firestore.
// Expose `window.carnetCloud`, une promesse qui donne :
//   - null : mode local (Firebase pas configuré, ou « Continuer sans compte ») ;
//   - { db, user, signOut } : `db` imite la petite API utilisée par js/app.js
//     (db.collection(chemin).onSnapshot, db.doc(chemin).set / .delete).
import { firebaseConfig } from './firebase-config.js';

const V = '../vendor/firebase/';
const LOCAL_CHOICE = 'carnet-local-choice';
const $ = id => document.getElementById(id);

window.carnetCloudConfigured = !!firebaseConfig;
window.carnetCloud = start().catch(err => { console.error('Firebase indisponible', err); return null; });

async function start() {
  if (!firebaseConfig) return null;
  try { if (localStorage.getItem(LOCAL_CHOICE)) return null; } catch (e) {}

  const [{ initializeApp }, A, F] = await Promise.all([
    import(V + 'firebase-app.js'),
    import(V + 'firebase-auth.js'),
    import(V + 'firebase-firestore.js'),
  ]);
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  auth.languageCode = 'fr';
  // Cache local persistant : l'appli marche hors connexion et se synchronise au retour du réseau.
  const fs = F.initializeFirestore(app, {
    localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }),
    ignoreUndefinedProperties: true,
  });

  const fbUser = await new Promise(resolve => {
    const stop = A.onAuthStateChanged(auth, u => { stop(); resolve(u); });
  });
  const u = fbUser || await askLogin(A, auth);
  if (!u) return null;

  const db = {
    collection: path => ({ onSnapshot: (next, error) => F.onSnapshot(F.collection(fs, path), next, error) }),
    doc: path => ({
      set: value => F.setDoc(F.doc(fs, path), value),
      delete: () => F.deleteDoc(F.doc(fs, path)),
    }),
  };
  return {
    db,
    user: { id: async () => u.uid, email: u.email },
    signOut: () => A.signOut(auth),
  };
}

// Affiche l'écran de connexion ; résout avec l'utilisateur, ou null si « sans compte ».
function askLogin(A, auth) {
  const box = $('auth'), form = $('authForm'), err = $('aErr'), go = $('aGo'), modeBtn = $('aMode');
  let create = false;
  box.hidden = false;
  document.documentElement.classList.add('auth-open');

  const showErr = msg => { err.textContent = msg; err.hidden = !msg; };
  const setMode = c => {
    create = c;
    go.textContent = c ? 'Créer mon compte' : 'Se connecter';
    modeBtn.textContent = c ? 'Déjà un compte ? Se connecter' : 'Créer un compte';
    $('aPass').autocomplete = c ? 'new-password' : 'current-password';
    $('authSub').textContent = c
      ? 'Choisis un email et un mot de passe (6 caractères minimum).'
      : 'Connecte-toi pour retrouver tes séances sur l\'iPhone et l\'ordinateur.';
    showErr('');
  };

  return new Promise(resolve => {
    const done = user => {
      box.hidden = true;
      document.documentElement.classList.remove('auth-open');
      resolve(user);
    };
    modeBtn.onclick = () => setMode(!create);
    $('aLocal').onclick = () => {
      try { localStorage.setItem(LOCAL_CHOICE, '1'); } catch (e) {}
      done(null);
    };
    $('aReset').onclick = async () => {
      const email = $('aEmail').value.trim();
      if (!email) { showErr('Écris ton email, puis touche « Mot de passe oublié ».'); $('aEmail').focus(); return; }
      try { await A.sendPasswordResetEmail(auth, email); showErr(''); alertOk('Email envoyé : suis le lien pour choisir un nouveau mot de passe.'); }
      catch (e) { showErr(message(e)); }
    };
    form.onsubmit = async e => {
      e.preventDefault();
      const email = $('aEmail').value.trim(), pass = $('aPass').value;
      if (!email || !pass) { showErr('Renseigne ton email et ton mot de passe.'); return; }
      go.disabled = true; showErr('');
      try {
        const cred = create
          ? await A.createUserWithEmailAndPassword(auth, email, pass)
          : await A.signInWithEmailAndPassword(auth, email, pass);
        done(cred.user);
      } catch (e2) { showErr(message(e2)); }
      finally { go.disabled = false; }
    };
    setTimeout(() => $('aEmail').focus(), 50);
  });
}

function alertOk(msg) { const p = $('authSub'); p.textContent = msg; }

function message(e) {
  const c = e?.code || '';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'Email ou mot de passe incorrect.';
  if (c.includes('email-already-in-use')) return 'Un compte existe déjà avec cet email : connecte-toi.';
  if (c.includes('invalid-email')) return 'Cet email ne semble pas valide.';
  if (c.includes('weak-password')) return 'Mot de passe trop court (6 caractères minimum).';
  if (c.includes('too-many-requests')) return 'Trop d\'essais. Réessaie dans quelques minutes.';
  if (c.includes('network')) return 'Pas de connexion internet. Réessaie quand tu as du réseau.';
  if (c.includes('configuration-not-found')) return 'La connexion n\'est pas encore activée dans Firebase (Authentication › Commencer, voir le guide).';
  if (c.includes('api-key')) return 'Configuration Firebase incorrecte : vérifie js/firebase-config.js (voir le guide).';
  if (c.includes('operation-not-allowed')) return 'La connexion par email n\'est pas activée dans Firebase (voir le guide).';
  return 'Impossible de se connecter (' + (c || 'erreur inconnue') + ').';
}
