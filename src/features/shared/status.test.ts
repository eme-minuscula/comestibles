import { describe, expect, it } from 'vitest';

import { minutesSince } from './status';

describe('minutesSince', () => {
  it('returns whole minutes elapsed', () => {
    const now = 10 * 60_000;
    expect(minutesSince(0, now)).toBe(10);
    expect(minutesSince(4 * 60_000, now)).toBe(6);
  });

  it('never returns a negative value', () => {
    expect(minutesSince(5 * 60_000, 0)).toBe(0);
  });
});
