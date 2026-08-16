/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Force the in-memory mock backend (used by tests/E2E). */
  readonly VITE_USE_MOCK?: string;
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  /** reCAPTCHA v3 site key used by App Check (public; overrides the default). */
  readonly VITE_RECAPTCHA_V3_SITE_KEY?: string;
  /** App Check debug token, so localhost can attest during development. */
  readonly VITE_APPCHECK_DEBUG_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
