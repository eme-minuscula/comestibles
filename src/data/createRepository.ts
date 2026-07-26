import type { DataRepository } from './repository';
import { MockRepository } from './mock/MockRepository';

/**
 * Central place that decides which backend the app runs against. Phase 0 always
 * returns the in-memory mock. In Phase 1 this will branch on an env flag and
 * return a Firestore-backed repository when Firebase config is present — no
 * other code needs to change.
 */
export function createRepository(): DataRepository {
  return new MockRepository();
}
