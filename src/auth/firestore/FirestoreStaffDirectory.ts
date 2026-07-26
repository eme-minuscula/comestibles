import {
  collection,
  doc,
  Firestore,
  getDoc,
  getDocs,
} from 'firebase/firestore';

import { db, ensureAnonymousAuth } from '@/firebase/app';
import type { StaffRole } from '@/data/types';
import { verifyPin as verifyPinHash } from '@/lib/pin';

import type { AuthedStaff, StaffDirectory } from '../directory';

export class FirestoreStaffDirectory implements StaffDirectory {
  constructor(private readonly firestore: Firestore = db) {}

  async listStaff(): Promise<AuthedStaff[]> {
    await ensureAnonymousAuth();
    const snap = await getDocs(collection(this.firestore, 'staff'));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        role: (data.role ?? 'waiter') as StaffRole,
      };
    });
  }

  async verifyPin(staffId: string, pin: string): Promise<AuthedStaff | null> {
    await ensureAnonymousAuth();
    const snap = await getDoc(doc(this.firestore, 'staff', staffId));
    if (!snap.exists()) return null;
    const data = snap.data();
    const salt = String(data.pinSalt ?? '');
    const hash = String(data.pinHash ?? '');
    if (!salt || !hash) return null;
    const ok = await verifyPinHash(pin, salt, hash);
    if (!ok) return null;
    return {
      id: snap.id,
      name: String(data.name ?? ''),
      role: (data.role ?? 'waiter') as StaffRole,
    };
  }
}
