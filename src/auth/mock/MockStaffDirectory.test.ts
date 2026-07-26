import { describe, expect, it } from 'vitest';

import { MockStaffDirectory } from './MockStaffDirectory';

describe('MockStaffDirectory', () => {
  it('lists staff without exposing PINs', async () => {
    const dir = new MockStaffDirectory();
    const staff = await dir.listStaff();
    expect(staff.length).toBeGreaterThan(0);
    for (const s of staff) {
      expect(s).not.toHaveProperty('pin');
      expect(s.id && s.name && s.role).toBeTruthy();
    }
  });

  it('verifies a correct PIN and returns the session identity', async () => {
    const dir = new MockStaffDirectory();
    const authed = await dir.verifyPin('s1', '1111');
    expect(authed).toEqual({ id: 's1', name: 'Laia', role: 'waiter' });
  });

  it('rejects a wrong PIN and unknown staff', async () => {
    const dir = new MockStaffDirectory();
    expect(await dir.verifyPin('s1', '0000')).toBeNull();
    expect(await dir.verifyPin('nope', '1111')).toBeNull();
  });
});
