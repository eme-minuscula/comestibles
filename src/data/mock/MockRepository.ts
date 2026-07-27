import type { DataRepository, NewOrderItem, Unsubscribe } from '../repository';
import type {
  Menu,
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  Table,
  TableStatus,
} from '../types';
import {
  deriveOrderStatus,
  isKitchenLine,
  NEXT_ITEM_STATUS,
} from '../orderStatus';
import { seedMenu, seedOrders, seedTables } from './seed';

let idCounter = 0;
const nextId = (prefix: string): string =>
  `${prefix}${++idCounter}-${Date.now()}`;

/** Replace an item with the same id, or append it if new. */
function upsertById<T extends { id: string }>(list: T[], item: T): T[] {
  return list.some((x) => x.id === item.id)
    ? list.map((x) => (x.id === item.id ? item : x))
    : [...list, item];
}

const toOrderItems = (items: NewOrderItem[]): OrderItem[] =>
  items.map((it) => ({
    id: nextId('oi'),
    menuItemId: it.menuItemId,
    name: it.name,
    qty: it.qty,
    ...(it.notes ? { notes: it.notes } : {}),
    ...(it.preparedInKitchen === false ? { preparedInKitchen: false } : {}),
    status: 'new' as const,
  }));

/**
 * In-memory implementation of {@link DataRepository}. State lives for the
 * lifetime of the tab and is seeded from sample data. Every mutation notifies
 * subscribers synchronously, which is enough to demonstrate the realtime UX
 * before Firestore is wired in.
 */
export class MockRepository implements DataRepository {
  private tables: Table[] = structuredClone(seedTables);
  private menu: Menu = structuredClone(seedMenu);
  private orders: Order[] = structuredClone(seedOrders);

  private tableListeners = new Set<(t: Table[]) => void>();
  private menuListeners = new Set<(m: Menu) => void>();
  private orderListeners = new Set<(o: Order[]) => void>();

  subscribeTables(cb: (tables: Table[]) => void): Unsubscribe {
    this.tableListeners.add(cb);
    cb(this.tables);
    return () => this.tableListeners.delete(cb);
  }

  subscribeMenu(cb: (menu: Menu) => void): Unsubscribe {
    this.menuListeners.add(cb);
    cb(this.menu);
    return () => this.menuListeners.delete(cb);
  }

  subscribeOrders(cb: (orders: Order[]) => void): Unsubscribe {
    this.orderListeners.add(cb);
    cb(this.orders);
    return () => this.orderListeners.delete(cb);
  }

  async createOrder(tableId: string, items: NewOrderItem[]): Promise<Order> {
    const now = Date.now();
    const order: Order = {
      id: nextId('o'),
      tableId,
      status: 'sent',
      createdAt: now,
      updatedAt: now,
      items: toOrderItems(items),
    };
    this.orders = [...this.orders, order];
    this.setTableStatusInternal(tableId, 'ordered');
    this.emitOrders();
    return order;
  }

  async addItemsToOrder(
    orderId: string,
    newItems: NewOrderItem[],
  ): Promise<void> {
    let tableId: string | undefined;
    this.orders = this.orders.map((order) => {
      if (order.id !== orderId) return order;
      tableId = order.tableId;
      const items = [...order.items, ...toOrderItems(newItems)];
      return {
        ...order,
        items,
        status: deriveOrderStatus(items),
        updatedAt: Date.now(),
      };
    });
    if (tableId) this.setTableStatusInternal(tableId, 'ordered');
    this.emitOrders();
  }

  async closeOrder(orderId: string): Promise<void> {
    this.orders = this.orders.map((order) =>
      order.id === orderId
        ? { ...order, status: 'closed', updatedAt: Date.now() }
        : order,
    );
    this.emitOrders();
  }

  async bumpOrder(orderId: string): Promise<void> {
    // Bump only marks the kitchen's own lines served; drinks stay pending for
    // the waiter to serve (so they aren't billed before they're delivered).
    this.orders = this.orders.map((order) => {
      if (order.id !== orderId) return order;
      const items = order.items.map((i) =>
        isKitchenLine(i) ? { ...i, status: 'served' as const } : i,
      );
      return {
        ...order,
        items,
        status: deriveOrderStatus(items),
        updatedAt: Date.now(),
      };
    });
    this.emitOrders();
  }

  async setMenuItemAvailability(
    itemId: string,
    available: boolean,
  ): Promise<void> {
    this.menu = {
      ...this.menu,
      items: this.menu.items.map((it) =>
        it.id === itemId ? { ...it, available } : it,
      ),
    };
    this.emitMenu();
  }

  async advanceOrderItem(orderId: string, itemId: string): Promise<void> {
    this.orders = this.orders.map((order) => {
      if (order.id !== orderId) return order;
      const items = order.items.map((item) =>
        item.id === itemId
          ? { ...item, status: NEXT_ITEM_STATUS[item.status] }
          : item,
      );
      return {
        ...order,
        items,
        status: deriveOrderStatus(items),
        updatedAt: Date.now(),
      };
    });
    this.syncTableFromOrders();
    this.emitOrders();
  }

  async serveOrderItem(orderId: string, itemId: string): Promise<void> {
    this.orders = this.orders.map((order) => {
      if (order.id !== orderId) return order;
      const items = order.items.map((item) =>
        item.id === itemId ? { ...item, status: 'served' as const } : item,
      );
      return {
        ...order,
        items,
        status: deriveOrderStatus(items),
        updatedAt: Date.now(),
      };
    });
    this.emitOrders();
  }

  async setTableStatus(tableId: string, status: TableStatus): Promise<void> {
    this.setTableStatusInternal(tableId, status);
  }

  async upsertTable(table: Table): Promise<void> {
    this.tables = upsertById(this.tables, table);
    this.emitTables();
  }

  async deleteTable(tableId: string): Promise<void> {
    this.tables = this.tables.filter((t) => t.id !== tableId);
    this.emitTables();
  }

  async upsertCategory(category: MenuCategory): Promise<void> {
    this.menu = {
      ...this.menu,
      categories: upsertById(this.menu.categories, category),
    };
    this.emitMenu();
  }

  async deleteCategory(categoryId: string): Promise<void> {
    // Non-cascading: the admin UI prevents deleting a category with items.
    this.menu = {
      ...this.menu,
      categories: this.menu.categories.filter((c) => c.id !== categoryId),
    };
    this.emitMenu();
  }

  async upsertMenuItem(item: MenuItem): Promise<void> {
    this.menu = { ...this.menu, items: upsertById(this.menu.items, item) };
    this.emitMenu();
  }

  async deleteMenuItem(itemId: string): Promise<void> {
    this.menu = {
      ...this.menu,
      items: this.menu.items.filter((i) => i.id !== itemId),
    };
    this.emitMenu();
  }

  private setTableStatusInternal(tableId: string, status: TableStatus): void {
    this.tables = this.tables.map((t) =>
      t.id === tableId ? { ...t, status } : t,
    );
    this.emitTables();
  }

  /** Reflect order progress back onto table status (ready/ordered). */
  private syncTableFromOrders(): void {
    for (const order of this.orders) {
      if (order.status === 'ready') {
        this.setTableStatusInternal(order.tableId, 'ready');
      } else if (order.status === 'sent') {
        this.setTableStatusInternal(order.tableId, 'ordered');
      }
    }
  }

  private emitTables(): void {
    for (const cb of this.tableListeners) cb(this.tables);
  }

  private emitOrders(): void {
    for (const cb of this.orderListeners) cb(this.orders);
  }

  private emitMenu(): void {
    for (const cb of this.menuListeners) cb(this.menu);
  }
}
