import type { Staff, StaffRole } from '@/data/types';

/** The session identity — never carries PIN material. */
export type AuthedStaff = Pick<Staff, 'id' | 'name' | 'role'>;

/** Fields for creating/updating a staff member. */
export interface StaffInput {
  /** Omit to create; provide to update an existing member. */
  id?: string;
  name: string;
  role: StaffRole;
  /** Sets/resets the PIN. Required when creating. */
  pin?: string;
}

/**
 * Staff directory + PIN verification. Like {@link DataRepository}, this is
 * backend-agnostic: a mock implementation for tests/dev and a Firestore one for
 * production, both behind this interface.
 */
export interface StaffDirectory {
  /** Names + roles for the login screen. Never returns PIN hashes/salts. */
  listStaff(): Promise<AuthedStaff[]>;
  /** Returns the session identity if the PIN matches, otherwise null. */
  verifyPin(staffId: string, pin: string): Promise<AuthedStaff | null>;
  /** Create or update a staff member (and optionally set their PIN). */
  upsertStaff(input: StaffInput): Promise<AuthedStaff>;
  deleteStaff(id: string): Promise<void>;
}
