import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  getDocs,
  updateDoc,
} from 'firebase/firestore';

import { db, ensureAnonymousAuth } from '@/firebase/app';
import type { StaffRole } from '@/data/types';
import { generateSalt, hashPin, verifyPin as verifyPinHash } from '@/lib/pin';

import type { AuthedStaff, StaffDirectory, StaffInput } from '../directory';

async function pinFields(pin: string): Promise<{
  pinSalt: string;
  pinHash: string;
}> {
  const salt = generateSalt();
  return { pinSalt: salt, pinHash: await hashPin(pin, salt) };
}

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
    if (!(await verifyPinHash(pin, salt, hash))) return null;
    return {
      id: snap.id,
      name: String(data.name ?? ''),
      role: (data.role ?? 'waiter') as StaffRole,
    };
  }

  async upsertStaff(input: StaffInput): Promise<AuthedStaff> {
    await ensureAnonymousAuth();
    const pin = input.pin ? await pinFields(input.pin) : {};
    if (input.id) {
      await updateDoc(doc(this.firestore, 'staff', input.id), {
        name: input.name,
        role: input.role,
        ...pin,
      });
      return { id: input.id, name: input.name, role: input.role };
    }
    if (!input.pin) throw new Error('A PIN is required to create staff');
    const ref = await addDoc(collection(this.firestore, 'staff'), {
      name: input.name,
      role: input.role,
      ...pin,
    });
    return { id: ref.id, name: input.name, role: input.role };
  }

  async deleteStaff(id: string): Promise<void> {
    await ensureAnonymousAuth();
    await deleteDoc(doc(this.firestore, 'staff', id));
  }
}
