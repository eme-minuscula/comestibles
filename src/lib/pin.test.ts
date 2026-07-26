import { describe, expect, it } from 'vitest';

import { generateSalt, hashPin, verifyPin } from './pin';

describe('pin', () => {
  it('generates distinct salts', () => {
    expect(generateSalt()).not.toBe(generateSalt());
  });

  it('hashes deterministically for the same salt + pin', async () => {
    const salt = 'abcd1234';
    expect(await hashPin('1234', salt)).toBe(await hashPin('1234', salt));
  });

  it('produces different hashes for different salts', async () => {
    expect(await hashPin('1234', 'saltA')).not.toBe(
      await hashPin('1234', 'saltB'),
    );
  });

  it('verifies a correct pin and rejects a wrong one', async () => {
    const salt = generateSalt();
    const hash = await hashPin('4821', salt);
    expect(await verifyPin('4821', salt, hash)).toBe(true);
    expect(await verifyPin('4822', salt, hash)).toBe(false);
  });
});
