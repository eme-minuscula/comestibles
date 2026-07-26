import type { DataRepository, NewOrderItem, Unsubscribe } from '../repository';
import type {
  Menu,
  Order,
  OrderItem,
  OrderItemStatus,
  Table,
  TableStatus,
} from '../types';
import { seedMenu, seedOrders, seedTables } from './seed';

const NEXT_ITEM_STATUS: Record<OrderItemStatus, OrderItemStatus> = {
  new: 'preparing',
  preparing: 'ready',
  ready: 'served',
  served: 'served',
};

let idCounter = 0;
const nextId = (prefix: string): string =>
  `${prefix}${++idCounter}-${Date.now()}`;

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
      items: items.map((it) => ({
        id: nextId('oi'),
        menuItemId: it.menuItemId,
        name: it.name,
        qty: it.qty,
        ...(it.notes ? { notes: it.notes } : {}),
        status: 'new' as const,
      })),
    };
    this.orders = [...this.orders, order];
    this.setTableStatusInternal(tableId, 'ordered');
    this.emitOrders();
    return order;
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

  async setTableStatus(tableId: string, status: TableStatus): Promise<void> {
    this.setTableStatusInternal(tableId, status);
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
}

function deriveOrderStatus(items: OrderItem[]): Order['status'] {
  if (items.every((i) => i.status === 'served')) return 'closed';
  if (items.every((i) => i.status === 'ready' || i.status === 'served')) {
    return 'ready';
  }
  return 'sent';
}
