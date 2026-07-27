import type { Menu, Order, OrderItem } from '@/data/types';

/**
 * A table's current session: all its orders that haven't been closed (i.e. the
 * table hasn't been freed). Newest first.
 */
export function sessionOrders(orders: Order[], tableId: string): Order[] {
  return orders
    .filter((o) => o.tableId === tableId && o.status !== 'closed')
    .sort((a, b) => b.createdAt - a.createdAt);
}

/**
 * The order new dishes should be appended to: one still open in the kitchen
 * (sent/ready). Undefined when the only session orders are fully served — then
 * a new round (new order) should be created.
 */
export function addTargetOrder(session: Order[]): Order | undefined {
  return session.find((o) => o.status === 'sent' || o.status === 'ready');
}

/** A pending (not-yet-served) line together with the order it belongs to. */
export interface PendingLine {
  orderId: string;
  item: OrderItem;
}

/** Pending lines across the session, oldest order first. */
export function pendingLines(session: Order[]): PendingLine[] {
  return [...session]
    .sort((a, b) => a.createdAt - b.createdAt)
    .flatMap((o) =>
      o.items
        .filter((i) => i.status !== 'served')
        .map((item) => ({ orderId: o.id, item })),
    );
}

export interface BillLine {
  name: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

/**
 * The served items across the session, aggregated by dish, with prices — this
 * is the summary the waiter copies into the separate billing app.
 */
export function billSummary(
  session: Order[],
  priceOf: (menuItemId: string) => number,
): { lines: BillLine[]; total: number } {
  const byItem = new Map<string, BillLine>();
  for (const order of session) {
    for (const item of order.items) {
      if (item.status !== 'served') continue;
      const unitPrice = priceOf(item.menuItemId);
      const existing = byItem.get(item.menuItemId);
      if (existing) {
        existing.qty += item.qty;
        existing.lineTotal = existing.qty * existing.unitPrice;
      } else {
        byItem.set(item.menuItemId, {
          name: item.name,
          qty: item.qty,
          unitPrice,
          lineTotal: item.qty * unitPrice,
        });
      }
    }
  }
  const lines = [...byItem.values()];
  const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  return { lines, total };
}

/**
 * The active order for a table: the most recent one that isn't closed.
 * Returns undefined when the table has no open order.
 */
export function openOrderForTable(
  orders: Order[],
  tableId: string,
): Order | undefined {
  return sessionOrders(orders, tableId)[0];
}

/** Price lookup for a menu, by item id. */
export function priceIndex(menu: Menu): Map<string, number> {
  return new Map(menu.items.map((it) => [it.id, it.price]));
}

/** Format euros the Catalan way: "12,50 €". */
export function formatEur(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} €`;
}
