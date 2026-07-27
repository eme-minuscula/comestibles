import type { OrderItem, OrderItemStatus, OrderStatus } from './types';

/** The next status when a kitchen line is advanced. `served` is terminal. */
export const NEXT_ITEM_STATUS: Record<OrderItemStatus, OrderItemStatus> = {
  new: 'preparing',
  preparing: 'ready',
  ready: 'served',
  served: 'served',
};

/** A line is kitchen-prepared unless explicitly flagged otherwise (drinks). */
export function isKitchenLine(
  item: Pick<OrderItem, 'preparedInKitchen'>,
): boolean {
  return item.preparedInKitchen !== false;
}

/** Derive an order's overall status from its line items. */
export function deriveOrderStatus(items: OrderItem[]): OrderStatus {
  if (items.length === 0) return 'sent';
  // All lines served → 'served' (not 'closed'): the order leaves the kitchen
  // board but stays on the table so its dishes appear on the bill. Only freeing
  // the table (closeOrder) moves an order to 'closed'.
  if (items.every((i) => i.status === 'served')) {
    return 'served';
  }
  // "Ready" means the kitchen has finished its part; drinks (served directly by
  // the waiter) never gate readiness, so a food-ready order still signals the
  // waiter even when its drinks are still pending.
  const kitchenLines = items.filter(isKitchenLine);
  const kitchenDone = kitchenLines.every(
    (i) => i.status === 'ready' || i.status === 'served',
  );
  return kitchenDone ? 'ready' : 'sent';
}
