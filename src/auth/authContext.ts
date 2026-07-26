import { createContext } from 'react';

import type { AuthedStaff } from './directory';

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
}

export const AuthContext = createContext<AuthState | null>(null);
