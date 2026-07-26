import type { Menu, Order } from '@/data/types';

/**
 * The active order for a table: the most recent one that isn't closed.
 * Returns undefined when the table has no open order.
 */
export function openOrderForTable(
  orders: Order[],
  tableId: string,
): Order | undefined {
  return orders
    .filter((o) => o.tableId === tableId && o.status !== 'closed')
    .sort((a, b) => b.createdAt - a.createdAt)[0];
}

/** Price lookup for a menu, by item id. */
export function priceIndex(menu: Menu): Map<string, number> {
  return new Map(menu.items.map((it) => [it.id, it.price]));
}

/** Format euros the Catalan way: "12,50 €". */
export function formatEur(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} €`;
}
