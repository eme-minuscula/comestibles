// One-off migration: add `preparedInKitchen` to existing menu categories.
// Only patches that single field (merge), so category names / sort order and
// all other data are preserved. Safe to re-run.
//
// Run: node scripts/migrate-kitchen-flag.mjs
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import {
  doc,
  getDocs,
  collection,
  getFirestore,
  updateDoc,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBxdQfhVnnwSBbihVIf_h-RFz5zPsUNOOo',
  authDomain: 'comestibles-2f81e.firebaseapp.com',
  projectId: 'comestibles-2f81e',
  storageBucket: 'comestibles-2f81e.firebasestorage.app',
  messagingSenderId: '969736103852',
  appId: '1:969736103852:web:ecb2ef43e53718e1483c09',
};

// Category ids known to be drinks (served by waiters, not the kitchen).
const DRINK_CATEGORY_IDS = new Set(['c4']);

const app = initializeApp(firebaseConfig);
await signInAnonymously(getAuth(app));
const db = getFirestore(app);

const snap = await getDocs(collection(db, 'menuCategories'));
let patched = 0;
for (const d of snap.docs) {
  const preparedInKitchen = !DRINK_CATEGORY_IDS.has(d.id);
  await updateDoc(doc(db, 'menuCategories', d.id), { preparedInKitchen });
  console.log(
    `  ${d.id} (${d.data().name ?? '?'}) -> preparedInKitchen=${preparedInKitchen}`,
  );
  patched += 1;
}

console.log(`OK  Patched ${patched} categories.`);
process.exit(0);
