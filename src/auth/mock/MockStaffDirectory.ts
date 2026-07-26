import type { StaffRole } from '@/data/types';

import type { AuthedStaff, StaffDirectory } from '../directory';

interface MockStaffRecord extends AuthedStaff {
  role: StaffRole;
  pin: string;
}

// Dev/test staff. Mirrors the Firestore seed (scripts/seed-firestore.mjs).
const STAFF: MockStaffRecord[] = [
  { id: 's1', name: 'Laia', role: 'waiter', pin: '1111' },
  { id: 's2', name: 'Pau', role: 'waiter', pin: '2222' },
  { id: 's3', name: 'Marta', role: 'kitchen', pin: '3333' },
  { id: 's4', name: 'Jordi', role: 'admin', pin: '9999' },
];

const publicView = ({ id, name, role }: MockStaffRecord): AuthedStaff => ({
  id,
  name,
  role,
});

export class MockStaffDirectory implements StaffDirectory {
  async listStaff(): Promise<AuthedStaff[]> {
    return STAFF.map(publicView);
  }

  async verifyPin(staffId: string, pin: string): Promise<AuthedStaff | null> {
    const record = STAFF.find((s) => s.id === staffId);
    if (!record || record.pin !== pin) return null;
    return publicView(record);
  }
}
