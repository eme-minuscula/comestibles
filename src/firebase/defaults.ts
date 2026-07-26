/**
 * Public Firebase web config for the Comestibles project.
 *
 * These values are NOT secret — Firebase ships them to every browser by design,
 * and all data access is protected by Firestore Security Rules (see
 * `firestore.rules`), not by hiding this config. They can therefore live in the
 * repo. `config.ts` lets a `.env` override them for a different project.
 */
export const defaultFirebaseConfig = {
  apiKey: 'AIzaSyBxdQfhVnnwSBbihVIf_h-RFz5zPsUNOOo',
  authDomain: 'comestibles-2f81e.firebaseapp.com',
  projectId: 'comestibles-2f81e',
  storageBucket: 'comestibles-2f81e.firebasestorage.app',
  messagingSenderId: '969736103852',
  appId: '1:969736103852:web:ecb2ef43e53718e1483c09',
} as const;

export type FirebaseConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
};
