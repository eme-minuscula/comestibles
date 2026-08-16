import type { FirebaseApp } from 'firebase/app';
import {
  getToken,
  initializeAppCheck,
  ReCaptchaV3Provider,
  type AppCheck,
} from 'firebase/app-check';

/**
 * Public reCAPTCHA v3 site key registered for this app in the reCAPTCHA console
 * and paired (via its secret) with the App Check provider in the Firebase
 * console. Public by design — it only works from the domains allowed on the key,
 * and the secret half never leaves Google. See README → "App Check".
 */
export const DEFAULT_RECAPTCHA_V3_SITE_KEY =
  '6LfxCWgtAAAAAPg7njEjzs9H8sKzMQ60QnnSHW4u';

/** The `import.meta.env` fields App Check reads. */
export type AppCheckEnv = {
  VITE_USE_MOCK?: string;
  VITE_RECAPTCHA_V3_SITE_KEY?: string;
  VITE_APPCHECK_DEBUG_TOKEN?: string;
};

/**
 * Site key in effect: `.env` override, else the committed default — mirroring
 * how `config.ts` resolves the Firebase config, so pointing the app at another
 * Firebase project also swaps the key it attests with (a key registered on a
 * different project can never be verified).
 */
export function resolveSiteKey(env: AppCheckEnv): string {
  return (
    env.VITE_RECAPTCHA_V3_SITE_KEY?.trim() || DEFAULT_RECAPTCHA_V3_SITE_KEY
  );
}

/**
 * App Check only runs in a real browser talking to real Firebase: reCAPTCHA
 * needs a DOM, and mock/test mode never reaches Firestore, so attesting there
 * would only slow tests down and pollute the key's traffic.
 */
export function shouldInitAppCheck(
  env: AppCheckEnv,
  hasDocument: boolean,
): boolean {
  return (
    hasDocument && env.VITE_USE_MOCK !== 'true' && resolveSiteKey(env) !== ''
  );
}

// Set by the SDK contract, not by us: Firebase reads this global before wiring
// up the reCAPTCHA provider.
declare global {
  var FIREBASE_APPCHECK_DEBUG_TOKEN: string | boolean | undefined;
}

/**
 * Initialises App Check (reCAPTCHA v3) so Firestore requests carry proof they
 * come from the real app rather than a script reusing the public config.
 *
 * Must run before the first Firestore request. Returns `null` when App Check is
 * not applicable (mock/test mode, no DOM) or when init throws — a failure here
 * must never take the app down, since App Check is a hardening layer on top of
 * the Security Rules, not the authorization boundary itself.
 */
export function initAppCheck(
  app: FirebaseApp,
  env: AppCheckEnv,
  hasDocument = typeof document !== 'undefined',
): AppCheck | null {
  if (!shouldInitAppCheck(env, hasDocument)) return null;

  // Local dev runs on localhost, which the production key deliberately does not
  // allow. A debug token (Firebase console → App Check → Apps → Manage debug
  // tokens) is the supported way in; opt-in via `.env` so it can never leak
  // into a production build.
  const debugToken = env.VITE_APPCHECK_DEBUG_TOKEN?.trim();
  if (import.meta.env.DEV && debugToken) {
    globalThis.FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken;
  }

  try {
    const appCheck = initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(resolveSiteKey(env)),
      isTokenAutoRefreshEnabled: true,
    });

    // Init succeeding only means the provider was constructed; the token
    // exchange happens later and fails silently (wrong key, domain not allowed,
    // provider not registered). Surface that in dev, where it is actionable.
    if (import.meta.env.DEV) {
      void getToken(appCheck)
        .then(() => console.info('[firebase] App Check token obtained'))
        .catch((error: unknown) => {
          console.warn(
            '[firebase] App Check could not get a token — check the site key, ' +
              'its allowed domains, and the provider in the Firebase console',
            error,
          );
        });
    }

    return appCheck;
  } catch (error) {
    console.error('[firebase] App Check init failed', error);
    return null;
  }
}
