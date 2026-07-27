import type { OrderItem, OrderItemStatus, OrderStatus } from './types';

/** The next status when a kitchen line is advanced. `served` is terminal. */
export const NEXT_ITEM_STATUS: Record<OrderItemStatus, OrderItemStatus> = {
  new: 'preparing',
  preparing: 'ready',
  ready: 'served',
  served: 'served',
};

/** Derive an order's overall status from its line items. */
export function deriveOrderStatus(items: OrderItem[]): OrderStatus {
  if (items.length === 0) return 'sent';
  // All lines served → 'served' (not 'closed'): the order leaves the kitchen
  // board but stays on the table so its dishes appear on the bill. Only freeing
  // the table (closeOrder) moves an order to 'closed'.
  if (items.every((i) => i.status === 'served')) {
    return 'served';
  }
  if (items.every((i) => i.status === 'ready' || i.status === 'served')) {
    return 'ready';
  }
  return 'sent';
}
