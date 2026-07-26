// Live connectivity check: confirms the Firebase project is reachable, that
// Anonymous auth is enabled, and reports what the current Firestore rules allow.
// Run: node scripts/check-firebase.mjs
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { collection, getDocs, getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBxdQfhVnnwSBbihVIf_h-RFz5zPsUNOOo',
  authDomain: 'comestibles-2f81e.firebaseapp.com',
  projectId: 'comestibles-2f81e',
  storageBucket: 'comestibles-2f81e.firebasestorage.app',
  messagingSenderId: '969736103852',
  appId: '1:969736103852:web:ecb2ef43e53718e1483c09',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

try {
  const cred = await signInAnonymously(auth);
  console.log('OK  Anonymous auth enabled. uid =', cred.user.uid);
} catch (err) {
  console.error('FAIL Anonymous auth:', err.code ?? err.message);
  console.error(
    '     -> Enable it: Firebase console > Authentication > Sign-in method > Anonymous.',
  );
  process.exit(1);
}

try {
  const snap = await getDocs(collection(db, 'tables'));
  console.log(`OK  Firestore reachable. "tables" has ${snap.size} docs.`);
} catch (err) {
  if (err.code === 'permission-denied') {
    console.log(
      'OK  Firestore reachable, but current rules deny reads (expected in production mode until we publish rules).',
    );
  } else {
    console.error('FAIL Firestore read:', err.code ?? err.message);
    process.exit(1);
  }
}

console.log('\nConnectivity check complete.');
process.exit(0);
