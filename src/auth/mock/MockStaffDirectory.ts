import type { StaffRole } from '@/data/types';

import type { AuthedStaff, StaffDirectory, StaffInput } from '../directory';

interface MockStaffRecord extends AuthedStaff {
  role: StaffRole;
  pin: string;
}

const INITIAL: MockStaffRecord[] = [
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

let seq = 0;

export class MockStaffDirectory implements StaffDirectory {
  // Instance state so admin edits are visible within a session.
  private staff: MockStaffRecord[] = INITIAL.map((s) => ({ ...s }));

  async listStaff(): Promise<AuthedStaff[]> {
    return this.staff.map(publicView);
  }

  async verifyPin(staffId: string, pin: string): Promise<AuthedStaff | null> {
    const record = this.staff.find((s) => s.id === staffId);
    if (!record || record.pin !== pin) return null;
    return publicView(record);
  }

  async upsertStaff(input: StaffInput): Promise<AuthedStaff> {
    if (input.id) {
      const existing = this.staff.find((s) => s.id === input.id);
      if (!existing) throw new Error('Staff not found');
      existing.name = input.name;
      existing.role = input.role;
      if (input.pin) existing.pin = input.pin;
      return publicView(existing);
    }
    if (!input.pin) throw new Error('A PIN is required to create staff');
    const record: MockStaffRecord = {
      id: `s-mock-${++seq}`,
      name: input.name,
      role: input.role,
      pin: input.pin,
    };
    this.staff.push(record);
    return publicView(record);
  }

  async deleteStaff(id: string): Promise<void> {
    this.staff = this.staff.filter((s) => s.id !== id);
  }
}
