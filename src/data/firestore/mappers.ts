import type { NewOrderItem } from '../repository';
import type {
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  Table,
  TableStatus,
} from '../types';

/**
 * Pure mappers between Firestore document data and the domain model. Kept free
 * of the Firebase SDK so they can be unit-tested directly with plain objects —
 * this is where data-shape/coercion bugs would live.
 */
export type DocData = Record<string, unknown>;

export function tableFromDoc(id: string, data: DocData): Table {
  return {
    id,
    name: String(data.name ?? ''),
    seats: Number(data.seats ?? 0),
    zone: String(data.zone ?? ''),
    status: (data.status ?? 'free') as TableStatus,
  };
}

export function categoryFromDoc(id: string, data: DocData): MenuCategory {
  return {
    id,
    name: String(data.name ?? ''),
    sortOrder: Number(data.sortOrder ?? 0),
    // Default to kitchen-prepared when the flag is absent (legacy docs).
    preparedInKitchen: data.preparedInKitchen !== false,
  };
}

export function itemFromDoc(id: string, data: DocData): MenuItem {
  return {
    id,
    categoryId: String(data.categoryId ?? ''),
    name: String(data.name ?? ''),
    ...(data.description ? { description: String(data.description) } : {}),
    price: Number(data.price ?? 0),
    available: Boolean(data.available ?? true),
  };
}

export function orderFromDoc(id: string, data: DocData): Order {
  const items: OrderItem[] = Array.isArray(data.items)
    ? (data.items as OrderItem[])
    : [];
  return {
    id,
    tableId: String(data.tableId ?? ''),
    status: (data.status ?? 'sent') as Order['status'],
    createdAt: Number(data.createdAt ?? 0),
    updatedAt: Number(data.updatedAt ?? 0),
    items,
  };
}

/** Turn draft lines into full order items with ids and initial status. */
export function toOrderItems(newItems: NewOrderItem[]): OrderItem[] {
  return newItems.map((it) => ({
    id: crypto.randomUUID(),
    menuItemId: it.menuItemId,
    name: it.name,
    qty: it.qty,
    ...(it.notes ? { notes: it.notes } : {}),
    ...(it.preparedInKitchen === false ? { preparedInKitchen: false } : {}),
    status: 'new' as const,
  }));
}
