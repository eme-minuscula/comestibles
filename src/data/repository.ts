import type { Menu, Order, OrderItem, Table, TableStatus } from './types';

export type Unsubscribe = () => void;

/** A single new line to add to an order (before it gets an id/status). */
export type NewOrderItem = Pick<OrderItem, 'menuItemId' | 'name' | 'qty'> &
  Partial<Pick<OrderItem, 'notes'>>;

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
  /** Advance a line: new → preparing → ready → served. */
  advanceOrderItem(orderId: string, itemId: string): Promise<void>;
  setTableStatus(tableId: string, status: TableStatus): Promise<void>;
}
