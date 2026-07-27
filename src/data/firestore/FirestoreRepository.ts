import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  type DocumentData,
  Firestore,
  onSnapshot,
  type QueryDocumentSnapshot,
  runTransaction,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

import { db, ensureAnonymousAuth } from '@/firebase/app';

import { deriveOrderStatus, NEXT_ITEM_STATUS } from '../orderStatus';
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

const COLLECTIONS = {
  tables: 'tables',
  categories: 'menuCategories',
  items: 'menuItems',
  orders: 'orders',
} as const;

/**
 * Firestore-backed implementation of {@link DataRepository}. Realtime is native:
 * `onSnapshot` pushes changes to every device instantly. Anonymous auth is
 * ensured before any listener is attached so Security Rules are satisfied.
 */
export class FirestoreRepository implements DataRepository {
  constructor(private readonly firestore: Firestore = db) {}

  subscribeTables(cb: (tables: Table[]) => void): Unsubscribe {
    return this.collectionSub(COLLECTIONS.tables, tableFromDoc, cb);
  }

  subscribeOrders(cb: (orders: Order[]) => void): Unsubscribe {
    return this.collectionSub(COLLECTIONS.orders, orderFromDoc, (orders) =>
      cb([...orders].sort((a, b) => a.createdAt - b.createdAt)),
    );
  }

  subscribeMenu(cb: (menu: Menu) => void): Unsubscribe {
    let categories: MenuCategory[] = [];
    let items: MenuItem[] = [];
    const emit = () => cb({ categories, items });

    const unsubCats = this.collectionSub(
      COLLECTIONS.categories,
      categoryFromDoc,
      (next) => {
        categories = next;
        emit();
      },
    );
    const unsubItems = this.collectionSub(
      COLLECTIONS.items,
      itemFromDoc,
      (next) => {
        items = next;
        emit();
      },
    );
    return () => {
      unsubCats();
      unsubItems();
    };
  }

  async createOrder(tableId: string, newItems: NewOrderItem[]): Promise<Order> {
    const now = Date.now();
    const items = toOrderItems(newItems);
    const payload = {
      tableId,
      status: 'sent' as const,
      createdAt: now,
      updatedAt: now,
      items,
    };
    const ref = await addDoc(
      collection(this.firestore, COLLECTIONS.orders),
      payload,
    );
    await this.setTableStatus(tableId, 'ordered');
    return { id: ref.id, ...payload };
  }

  async addItemsToOrder(
    orderId: string,
    newItems: NewOrderItem[],
  ): Promise<void> {
    const orderRef = doc(this.firestore, COLLECTIONS.orders, orderId);
    let tableId: string | null = null;
    await runTransaction(this.firestore, async (tx) => {
      const snap = await tx.get(orderRef);
      if (!snap.exists()) return;
      const order = orderFromDoc(snap as QueryDocumentSnapshot<DocumentData>);
      tableId = order.tableId;
      const items = [...order.items, ...toOrderItems(newItems)];
      tx.update(orderRef, {
        items,
        status: deriveOrderStatus(items),
        updatedAt: Date.now(),
      });
    });
    if (tableId) await this.setTableStatus(tableId, 'ordered');
  }

  async closeOrder(orderId: string): Promise<void> {
    await updateDoc(doc(this.firestore, COLLECTIONS.orders, orderId), {
      status: 'closed',
      updatedAt: Date.now(),
    });
  }

  async bumpOrder(orderId: string): Promise<void> {
    const orderRef = doc(this.firestore, COLLECTIONS.orders, orderId);
    await runTransaction(this.firestore, async (tx) => {
      const snap = await tx.get(orderRef);
      if (!snap.exists()) return;
      const order = orderFromDoc(snap as QueryDocumentSnapshot<DocumentData>);
      const items = order.items.map((i) => ({
        ...i,
        status: 'served' as const,
      }));
      tx.update(orderRef, { items, status: 'served', updatedAt: Date.now() });
    });
  }

  async setMenuItemAvailability(
    itemId: string,
    available: boolean,
  ): Promise<void> {
    await updateDoc(doc(this.firestore, COLLECTIONS.items, itemId), {
      available,
    });
  }

  async upsertTable(table: Table): Promise<void> {
    const { id, ...data } = table;
    await setDoc(doc(this.firestore, COLLECTIONS.tables, id), data);
  }

  async deleteTable(tableId: string): Promise<void> {
    await deleteDoc(doc(this.firestore, COLLECTIONS.tables, tableId));
  }

  async upsertCategory(category: MenuCategory): Promise<void> {
    const { id, ...data } = category;
    await setDoc(doc(this.firestore, COLLECTIONS.categories, id), data);
  }

  async deleteCategory(categoryId: string): Promise<void> {
    await deleteDoc(doc(this.firestore, COLLECTIONS.categories, categoryId));
  }

  async upsertMenuItem(item: MenuItem): Promise<void> {
    const { id, ...data } = item;
    await setDoc(doc(this.firestore, COLLECTIONS.items, id), data);
  }

  async deleteMenuItem(itemId: string): Promise<void> {
    await deleteDoc(doc(this.firestore, COLLECTIONS.items, itemId));
  }

  async advanceOrderItem(orderId: string, itemId: string): Promise<void> {
    const orderRef = doc(this.firestore, COLLECTIONS.orders, orderId);
    await runTransaction(this.firestore, async (tx) => {
      const snap = await tx.get(orderRef);
      if (!snap.exists()) return;
      const order = orderFromDoc(snap as QueryDocumentSnapshot<DocumentData>);
      const items = order.items.map((item) =>
        item.id === itemId
          ? { ...item, status: NEXT_ITEM_STATUS[item.status] }
          : item,
      );
      const status = deriveOrderStatus(items);
      tx.update(orderRef, { items, status, updatedAt: Date.now() });

      // Reflect readiness onto the table so the waiter sees it.
      if (status === 'ready') {
        const tableRef = doc(this.firestore, COLLECTIONS.tables, order.tableId);
        tx.update(tableRef, { status: 'ready' });
      }
    });
  }

  async serveOrderItem(orderId: string, itemId: string): Promise<void> {
    const orderRef = doc(this.firestore, COLLECTIONS.orders, orderId);
    await runTransaction(this.firestore, async (tx) => {
      const snap = await tx.get(orderRef);
      if (!snap.exists()) return;
      const order = orderFromDoc(snap as QueryDocumentSnapshot<DocumentData>);
      const items = order.items.map((item) =>
        item.id === itemId ? { ...item, status: 'served' as const } : item,
      );
      tx.update(orderRef, {
        items,
        status: deriveOrderStatus(items),
        updatedAt: Date.now(),
      });
    });
  }

  async setTableStatus(tableId: string, status: TableStatus): Promise<void> {
    await updateDoc(doc(this.firestore, COLLECTIONS.tables, tableId), {
      status,
    });
  }

  /**
   * Attaches an `onSnapshot` listener once anonymous auth is ready, mapping each
   * document with `map`. The returned unsubscribe is safe to call even before
   * the listener is attached.
   */
  private collectionSub<T>(
    name: string,
    map: (d: QueryDocumentSnapshot<DocumentData>) => T,
    cb: (rows: T[]) => void,
  ): Unsubscribe {
    let inner: Unsubscribe = () => {};
    let cancelled = false;
    void ensureAnonymousAuth()
      .then(() => {
        if (cancelled) return;
        inner = onSnapshot(
          collection(this.firestore, name),
          (snap) => cb(snap.docs.map(map)),
          (error) => console.error(`[firestore:${name}]`, error),
        );
      })
      .catch((error) => console.error('[firestore:auth]', error));
    return () => {
      cancelled = true;
      inner();
    };
  }
}

/** Turn draft lines into full order items with ids and initial status. */
function toOrderItems(newItems: NewOrderItem[]): OrderItem[] {
  return newItems.map((it) => ({
    id: crypto.randomUUID(),
    menuItemId: it.menuItemId,
    name: it.name,
    qty: it.qty,
    ...(it.notes ? { notes: it.notes } : {}),
    status: 'new' as const,
  }));
}

// --- Document mappers ---

function tableFromDoc(d: QueryDocumentSnapshot<DocumentData>): Table {
  const data = d.data();
  return {
    id: d.id,
    name: String(data.name ?? ''),
    seats: Number(data.seats ?? 0),
    zone: String(data.zone ?? ''),
    status: (data.status ?? 'free') as TableStatus,
  };
}

function categoryFromDoc(d: QueryDocumentSnapshot<DocumentData>): MenuCategory {
  const data = d.data();
  return {
    id: d.id,
    name: String(data.name ?? ''),
    sortOrder: Number(data.sortOrder ?? 0),
    // Default to kitchen-prepared when the flag is absent (legacy docs).
    preparedInKitchen: data.preparedInKitchen !== false,
  };
}

function itemFromDoc(d: QueryDocumentSnapshot<DocumentData>): MenuItem {
  const data = d.data();
  return {
    id: d.id,
    categoryId: String(data.categoryId ?? ''),
    name: String(data.name ?? ''),
    ...(data.description ? { description: String(data.description) } : {}),
    price: Number(data.price ?? 0),
    available: Boolean(data.available ?? true),
  };
}

function orderFromDoc(d: QueryDocumentSnapshot<DocumentData>): Order {
  const data = d.data();
  const items: OrderItem[] = Array.isArray(data.items)
    ? (data.items as OrderItem[])
    : [];
  return {
    id: d.id,
    tableId: String(data.tableId ?? ''),
    status: (data.status ?? 'sent') as Order['status'],
    createdAt: Number(data.createdAt ?? 0),
    updatedAt: Number(data.updatedAt ?? 0),
    items,
  };
}
