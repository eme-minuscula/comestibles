import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

import { firebaseConfig } from './config';

export const firebaseApp = initializeApp(firebaseConfig);

// App Check (reCAPTCHA v3) proves requests come from the real app, not from a
// script reusing the public config. The site key is public by design. Only runs
// in a real browser — never in mock/test mode (which never touches Firestore),
// so unit/E2E stay offline. Must be initialised before any Firestore request.
const RECAPTCHA_V3_SITE_KEY = '6LfxCWgtAAAAAPg7njEjzs9H8sKzMQ60QnnSHW4u';
if (
  typeof document !== 'undefined' &&
  import.meta.env.VITE_USE_MOCK !== 'true'
) {
  try {
    initializeAppCheck(firebaseApp, {
      provider: new ReCaptchaV3Provider(RECAPTCHA_V3_SITE_KEY),
      isTokenAutoRefreshEnabled: true,
    });
  } catch (error) {
    console.error('[firebase] App Check init failed', error);
  }
}

// Enable the IndexedDB cache in real browsers so the app keeps working on flaky
// restaurant Wi-Fi (reads served from cache, writes queued and synced on
// reconnect). Falls back to the plain client where IndexedDB is absent (SSR,
// jsdom tests), and if persistence init fails (e.g. private mode).
export const db = (() => {
  if (typeof indexedDB === 'undefined') return getFirestore(firebaseApp);
  try {
    return initializeFirestore(firebaseApp, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    return getFirestore(firebaseApp);
  }
})();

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
