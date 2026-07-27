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
  if (items.every((i) => i.status === 'served')) {
    return 'closed';
  }
  if (items.every((i) => i.status === 'ready' || i.status === 'served')) {
    return 'ready';
  }
  return 'sent';
}
