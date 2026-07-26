import { isFirebaseConfigured } from '@/firebase/config';

import type { StaffDirectory } from './directory';
import { FirestoreStaffDirectory } from './firestore/FirestoreStaffDirectory';
import { MockStaffDirectory } from './mock/MockStaffDirectory';

/** Mirrors `createRepository`: mock for tests/dev, Firestore otherwise. */
export function createStaffDirectory(): StaffDirectory {
  const forceMock = import.meta.env.VITE_USE_MOCK === 'true';
  if (!forceMock && isFirebaseConfigured) {
    return new FirestoreStaffDirectory();
  }
  return new MockStaffDirectory();
}
