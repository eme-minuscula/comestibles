import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

import { firebaseConfig } from './config';

export const firebaseApp = initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);
export const auth = getAuth(firebaseApp);

let authPromise: Promise<void> | null = null;

/**
 * Ensures the device has an (anonymous) Firebase identity before any Firestore
 * access. Anonymous auth gives each device a stable uid so Security Rules can
 * require `request.auth != null`; the human identity/role is layered on top via
 * the staff PIN. Idempotent and safe to call from many places.
 */
export function ensureAnonymousAuth(): Promise<void> {
  if (auth.currentUser) return Promise.resolve();
  if (!authPromise) {
    authPromise = new Promise<void>((resolve, reject) => {
      const unsub = onAuthStateChanged(auth, (user) => {
        if (user) {
          unsub();
          resolve();
        }
      });
      signInAnonymously(auth).catch((error) => {
        unsub();
        authPromise = null;
        reject(error instanceof Error ? error : new Error(String(error)));
      });
    });
  }
  return authPromise;
}
