import { defaultFirebaseConfig, type FirebaseConfig } from './defaults';

const env = import.meta.env;

/**
 * Effective Firebase config: `.env` (`VITE_FIREBASE_*`) overrides, otherwise the
 * committed public defaults. Lets us point at a different Firebase project
 * without code changes.
 */
export const firebaseConfig: FirebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? defaultFirebaseConfig.apiKey,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? defaultFirebaseConfig.authDomain,
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? defaultFirebaseConfig.projectId,
  storageBucket:
    env.VITE_FIREBASE_STORAGE_BUCKET ?? defaultFirebaseConfig.storageBucket,
  messagingSenderId:
    env.VITE_FIREBASE_MESSAGING_SENDER_ID ??
    defaultFirebaseConfig.messagingSenderId,
  appId: env.VITE_FIREBASE_APP_ID ?? defaultFirebaseConfig.appId,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId,
);
