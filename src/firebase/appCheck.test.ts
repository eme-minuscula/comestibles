import { describe, expect, it } from 'vitest';

import {
  DEFAULT_RECAPTCHA_V3_SITE_KEY,
  resolveSiteKey,
  shouldInitAppCheck,
} from './appCheck';

describe('resolveSiteKey', () => {
  it('falls back to the committed default key', () => {
    expect(resolveSiteKey({})).toBe(DEFAULT_RECAPTCHA_V3_SITE_KEY);
  });

  it('prefers the .env override', () => {
    expect(resolveSiteKey({ VITE_RECAPTCHA_V3_SITE_KEY: 'other-key' })).toBe(
      'other-key',
    );
  });

  it('ignores a blank override', () => {
    expect(resolveSiteKey({ VITE_RECAPTCHA_V3_SITE_KEY: '  ' })).toBe(
      DEFAULT_RECAPTCHA_V3_SITE_KEY,
    );
  });
});

describe('shouldInitAppCheck', () => {
  it('runs in a real browser against real Firebase', () => {
    expect(shouldInitAppCheck({}, true)).toBe(true);
  });

  it('stays off without a DOM (SSR, node)', () => {
    expect(shouldInitAppCheck({}, false)).toBe(false);
  });

  it('stays off in mock/test mode', () => {
    expect(shouldInitAppCheck({ VITE_USE_MOCK: 'true' }, true)).toBe(false);
  });
});
