import type { StaffRole } from '@/data/types';

/** The default screen a staff member lands on after login. */
export function homeFor(role: StaffRole): string {
  switch (role) {
    case 'kitchen':
      return '/kitchen';
    case 'admin':
      return '/admin';
    case 'waiter':
      return '/waiter';
  }
}
