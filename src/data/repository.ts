import type {
  Menu,
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  Table,
  TableStatus,
} from './types';

export type Unsubscribe = () => void;

/** A single new line to add to an order (before it gets an id/status). */
export type NewOrderItem = Pick<OrderItem, 'menuItemId' | 'name' | 'qty'> &
  Partial<Pick<OrderItem, 'notes' | 'preparedInKitchen'>>;

/**
 * The contract every backend must satisfy. The UI is written against this
 * interface only. Phase 0 ships an in-memory {@link MockRepository}; Phase 1
 * will add a Firestore implementation with the exact same surface, so no UI
 * code needs to change.
 *
 * All `subscribe*` methods push the current value immediately and then on every
 * change, returning an {@link Unsubscribe}.
 */
export interface DataRepository {
  subscribeTables(cb: (tables: Table[]) => void): Unsubscribe;
  subscribeMenu(cb: (menu: Menu) => void): Unsubscribe;
  subscribeOrders(cb: (orders: Order[]) => void): Unsubscribe;

  createOrder(tableId: string, items: NewOrderItem[]): Promise<Order>;
  /** Append lines to an existing (open) order — used for later rounds. */
  addItemsToOrder(orderId: string, items: NewOrderItem[]): Promise<void>;
  /** Advance a line: new → preparing → ready → served. */
  advanceOrderItem(orderId: string, itemId: string): Promise<void>;
  /** Mark a line served directly (waiter serving a ready dish or a drink). */
  serveOrderItem(orderId: string, itemId: string): Promise<void>;
  /** Mark an order closed (e.g. when the table is freed). */
  closeOrder(orderId: string): Promise<void>;
  /** Kitchen "bump": mark every line served and close the order. */
  bumpOrder(orderId: string): Promise<void>;
  setTableStatus(tableId: string, status: TableStatus): Promise<void>;
  /** Toggle a menu item's availability ("86" it from the kitchen/admin). */
  setMenuItemAvailability(itemId: string, available: boolean): Promise<void>;

  // --- Admin CRUD (create/update by full object; id present = update) ---
  upsertTable(table: Table): Promise<void>;
  deleteTable(tableId: string): Promise<void>;
  upsertCategory(category: MenuCategory): Promise<void>;
  deleteCategory(categoryId: string): Promise<void>;
  upsertMenuItem(item: MenuItem): Promise<void>;
  deleteMenuItem(itemId: string): Promise<void>;
}
