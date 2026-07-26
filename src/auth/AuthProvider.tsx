import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { AuthContext, type AuthState } from './authContext';
import { createStaffDirectory } from './createStaffDirectory';
import type { AuthedStaff, StaffDirectory, StaffInput } from './directory';

const SESSION_KEY = 'comestibles.session';

function restoreSession(): AuthedStaff | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthedStaff>;
    if (parsed.id && parsed.name && parsed.role) {
      return { id: parsed.id, name: parsed.name, role: parsed.role };
    }
  } catch {
    // Ignore corrupt/unavailable storage.
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const dirRef = useRef<StaffDirectory>();
  if (!dirRef.current) {
    dirRef.current = createStaffDirectory();
  }
  const directory = dirRef.current;

  const [staff, setStaff] = useState<AuthedStaff | null>(restoreSession);
  const [staffList, setStaffList] = useState<AuthedStaff[]>([]);
  const [ready, setReady] = useState(false);

  const reloadStaff = useCallback(async () => {
    try {
      setStaffList(await directory.listStaff());
    } catch (error) {
      console.error('[auth] failed to load staff', error);
    }
  }, [directory]);

  useEffect(() => {
    void reloadStaff().finally(() => setReady(true));
  }, [reloadStaff]);

  const login = useCallback(
    async (staffId: string, pin: string): Promise<boolean> => {
      const authed = await directory.verifyPin(staffId, pin);
      if (!authed) return false;
      setStaff(authed);
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(authed));
      } catch {
        // Non-fatal: session just won't persist across reloads.
      }
      return true;
    },
    [directory],
  );

  const logout = useCallback(() => {
    setStaff(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore.
    }
  }, []);

  const upsertStaff = useCallback(
    async (input: StaffInput) => {
      await directory.upsertStaff(input);
      await reloadStaff();
    },
    [directory, reloadStaff],
  );

  const removeStaff = useCallback(
    async (id: string) => {
      await directory.deleteStaff(id);
      await reloadStaff();
    },
    [directory, reloadStaff],
  );

  const value = useMemo<AuthState>(
    () => ({
      ready,
      staff,
      staffList,
      login,
      logout,
      reloadStaff,
      upsertStaff,
      removeStaff,
    }),
    [
      ready,
      staff,
      staffList,
      login,
      logout,
      reloadStaff,
      upsertStaff,
      removeStaff,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
