import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import ca from './ca.json';

/**
 * i18n is initialised with Catalan as the only (and fallback) language.
 * All user-facing copy lives in `ca.json`; adding Spanish/English later is just
 * a matter of dropping in another resource file and a language switcher.
 */
export const resources = {
  ca: { translation: ca },
} as const;

void i18n.use(initReactI18next).init({
  resources,
  lng: 'ca',
  fallbackLng: 'ca',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;
