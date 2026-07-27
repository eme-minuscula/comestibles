/**
 * Domain model for Comestibles.
 *
 * These types are storage-agnostic on purpose: the same shapes are produced by
 * the in-memory mock repository (Phase 0) and, later, by the Firestore-backed
 * repository (Phase 1). UI code depends only on these types, never on the
 * backend.
 */

export type StaffRole = 'waiter' | 'kitchen' | 'admin';

export interface Staff {
  id: string;
  name: string;
  role: StaffRole;
}

export type TableStatus =
  | 'free' // available
  | 'occupied' // guests seated, no order sent yet
  | 'ordered' // order sent to kitchen
  | 'ready' // food ready to serve
  | 'bill'; // bill requested

export interface Table {
  id: string;
  name: string;
  seats: number;
  zone: string;
  status: TableStatus;
}

export interface MenuCategory {
  id: string;
  name: string;
  sortOrder: number;
  /**
   * Whether dishes in this category are prepared by the kitchen. Drinks
   * (`false`) are registered in the order but served directly by the waiter and
   * never appear on the kitchen board.
   */
  preparedInKitchen: boolean;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description?: string;
  price: number; // in euros
  available: boolean;
}

export type OrderItemStatus = 'new' | 'preparing' | 'ready' | 'served';

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  qty: number;
  notes?: string;
  status: OrderItemStatus;
  /**
   * Snapshot of the item's category `preparedInKitchen` at order time. Absent
   * means kitchen-prepared (the default, and for legacy items). Lets order/bump
   * logic reason about drinks without re-reading the menu.
   */
  preparedInKitchen?: boolean;
}

// Lifecycle: sent → ready → served (all lines served; leaves the kitchen board
// but stays on the table for billing) → closed (table freed / billed).
export type OrderStatus = 'sent' | 'ready' | 'served' | 'closed';

export interface Order {
  id: string;
  tableId: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: number; // epoch ms
  updatedAt: number; // epoch ms
}

export interface Menu {
  categories: MenuCategory[];
  items: MenuItem[];
}
