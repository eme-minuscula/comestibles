// One-off seeding of reference data (tables, menu, staff) into Firestore.
// Requires the Security Rules to be published first (writes need a signed-in
// device). Idempotent: uses fixed doc ids, so re-running overwrites cleanly.
//
// Run: node scripts/seed-firestore.mjs
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { doc, getFirestore, writeBatch } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBxdQfhVnnwSBbihVIf_h-RFz5zPsUNOOo',
  authDomain: 'comestibles-2f81e.firebaseapp.com',
  projectId: 'comestibles-2f81e',
  storageBucket: 'comestibles-2f81e.firebasestorage.app',
  messagingSenderId: '969736103852',
  appId: '1:969736103852:web:ecb2ef43e53718e1483c09',
};

// --- PIN hashing (kept identical to src/lib/pin.ts) ---
const toHex = (buf) =>
  Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
const generateSalt = () =>
  toHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
const hashPin = async (pin, salt) =>
  toHex(
    await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(`${salt}:${pin}`),
    ),
  );

// --- Seed data ---
const tables = [
  { id: 't1', name: 'Taula 1', seats: 2, zone: 'Sala', status: 'free' },
  { id: 't2', name: 'Taula 2', seats: 4, zone: 'Sala', status: 'free' },
  { id: 't3', name: 'Taula 3', seats: 4, zone: 'Sala', status: 'free' },
  { id: 't4', name: 'Taula 4', seats: 2, zone: 'Sala', status: 'free' },
  { id: 't5', name: 'Taula 5', seats: 6, zone: 'Terrassa', status: 'free' },
  { id: 't6', name: 'Taula 6', seats: 4, zone: 'Terrassa', status: 'free' },
  { id: 't7', name: 'Taula 7', seats: 2, zone: 'Terrassa', status: 'free' },
  { id: 't8', name: 'Barra 1', seats: 1, zone: 'Barra', status: 'free' },
];

const categories = [
  { id: 'c1', name: 'Per compartir', sortOrder: 1, preparedInKitchen: true },
  { id: 'c2', name: 'Principals', sortOrder: 2, preparedInKitchen: true },
  { id: 'c3', name: 'Postres', sortOrder: 3, preparedInKitchen: true },
  { id: 'c4', name: 'Begudes', sortOrder: 4, preparedInKitchen: false },
];

const items = [
  {
    id: 'm1',
    categoryId: 'c1',
    name: 'Pa amb tomàquet',
    price: 3.5,
    available: true,
  },
  {
    id: 'm2',
    categoryId: 'c1',
    name: 'Croquetes de bolets',
    price: 7.5,
    available: true,
  },
  {
    id: 'm3',
    categoryId: 'c1',
    name: 'Escalivada amb anxoves',
    price: 9.0,
    available: true,
  },
  {
    id: 'm4',
    categoryId: 'c1',
    name: 'Olives i encurtits',
    price: 4.0,
    available: true,
  },
  {
    id: 'm5',
    categoryId: 'c2',
    name: 'Fricandó amb moixernons',
    price: 14.5,
    available: true,
  },
  {
    id: 'm6',
    categoryId: 'c2',
    name: 'Bacallà a la llauna',
    price: 16.0,
    available: true,
  },
  {
    id: 'm7',
    categoryId: 'c2',
    name: 'Canelons de rostit',
    price: 12.0,
    available: true,
  },
  {
    id: 'm8',
    categoryId: 'c2',
    name: 'Amanida de temporada',
    price: 9.5,
    available: true,
  },
  {
    id: 'm9',
    categoryId: 'c3',
    name: 'Crema catalana',
    price: 5.0,
    available: true,
  },
  {
    id: 'm10',
    categoryId: 'c3',
    name: 'Mel i mató',
    price: 5.5,
    available: true,
  },
  {
    id: 'm11',
    categoryId: 'c4',
    name: 'Aigua 50cl',
    price: 2.0,
    available: true,
  },
  {
    id: 'm12',
    categoryId: 'c4',
    name: 'Copa de vi negre',
    price: 3.5,
    available: true,
  },
  { id: 'm13', categoryId: 'c4', name: 'Cervesa', price: 3.0, available: true },
];

// PINs are printed below so you can hand them to staff; only hashes are stored.
const staffSeed = [
  { id: 's1', name: 'Laia', role: 'waiter', pin: '1111' },
  { id: 's2', name: 'Pau', role: 'waiter', pin: '2222' },
  { id: 's3', name: 'Marta', role: 'kitchen', pin: '3333' },
  { id: 's4', name: 'Jordi', role: 'admin', pin: '9999' },
];

const app = initializeApp(firebaseConfig);
await signInAnonymously(getAuth(app));
const db = getFirestore(app);

const batch = writeBatch(db);
for (const t of tables) batch.set(doc(db, 'tables', t.id), t);
for (const c of categories) batch.set(doc(db, 'menuCategories', c.id), c);
for (const m of items) batch.set(doc(db, 'menuItems', m.id), m);
for (const s of staffSeed) {
  const salt = generateSalt();
  const pinHash = await hashPin(s.pin, salt);
  batch.set(doc(db, 'staff', s.id), {
    name: s.name,
    role: s.role,
    pinSalt: salt,
    pinHash,
  });
}

try {
  await batch.commit();
} catch (err) {
  if (err.code === 'permission-denied') {
    console.error(
      'FAIL Writes denied. Publish firestore.rules first, then re-run.',
    );
    process.exit(1);
  }
  throw err;
}

console.log(
  'OK  Seeded: %d tables, %d categories, %d menu items, %d staff.',
  tables.length,
  categories.length,
  items.length,
  staffSeed.length,
);
console.log('\nStaff PINs (share with staff; only hashes are stored):');
for (const s of staffSeed) console.log(`  ${s.name} (${s.role}): ${s.pin}`);
process.exit(0);
