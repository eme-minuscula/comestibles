import { isFirebaseConfigured } from '@/firebase/config';

import { FirestoreRepository } from './firestore/FirestoreRepository';
import { MockRepository } from './mock/MockRepository';
import type { DataRepository } from './repository';

/**
 * Chooses the backend for the app:
 * - the in-memory {@link MockRepository} when `VITE_USE_MOCK=true` (tests/E2E)
 *   or when no Firebase config is present;
 * - otherwise the realtime {@link FirestoreRepository}.
 *
 * Screens never see this decision — they depend only on {@link DataRepository}.
 */
export function createRepository(): DataRepository {
  const forceMock = import.meta.env.VITE_USE_MOCK === 'true';
  if (!forceMock && isFirebaseConfigured) {
    return new FirestoreRepository();
  }
  return new MockRepository();
}
