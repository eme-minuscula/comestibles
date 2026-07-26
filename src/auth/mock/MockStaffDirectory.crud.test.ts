import { describe, expect, it } from 'vitest';

import { MockStaffDirectory } from './MockStaffDirectory';

describe('MockStaffDirectory CRUD', () => {
  it('creates a staff member with a PIN and verifies it', async () => {
    const dir = new MockStaffDirectory();
    const created = await dir.upsertStaff({
      name: 'Nova',
      role: 'waiter',
      pin: '4321',
    });
    expect(created.id).toBeTruthy();
    expect(await dir.verifyPin(created.id, '4321')).not.toBeNull();
  });

  it('updates name and role, keeping the PIN when none is given', async () => {
    const dir = new MockStaffDirectory();
    await dir.upsertStaff({ id: 's1', name: 'Laia B', role: 'kitchen' });
    const s1 = (await dir.listStaff()).find((s) => s.id === 's1');
    expect(s1?.name).toBe('Laia B');
    expect(s1?.role).toBe('kitchen');
    expect(await dir.verifyPin('s1', '1111')).not.toBeNull();
  });

  it('requires a PIN to create', async () => {
    const dir = new MockStaffDirectory();
    await expect(
      dir.upsertStaff({ name: 'X', role: 'waiter' }),
    ).rejects.toThrow();
  });

  it('deletes a staff member', async () => {
    const dir = new MockStaffDirectory();
    await dir.deleteStaff('s1');
    expect((await dir.listStaff()).some((s) => s.id === 's1')).toBe(false);
  });
});
