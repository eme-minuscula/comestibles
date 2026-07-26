import { createContext } from 'react';

import type { AuthedStaff, StaffInput } from './directory';

export interface AuthState {
  /** True once the session has been restored and staff loaded. */
  ready: boolean;
  /** The signed-in staff member, or null when logged out. */
  staff: AuthedStaff | null;
  /** Directory of staff for the login screen. */
  staffList: AuthedStaff[];
  /** Attempt a PIN login; resolves true on success. */
  login: (staffId: string, pin: string) => Promise<boolean>;
  logout: () => void;
  reloadStaff: () => Promise<void>;
  /** Admin: create/update a staff member, then refresh the list. */
  upsertStaff: (input: StaffInput) => Promise<void>;
  /** Admin: delete a staff member, then refresh the list. */
  removeStaff: (id: string) => Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null);
