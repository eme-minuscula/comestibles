import type { PillTone } from '@/components/ui/Pill';
import type { OrderItemStatus, TableStatus } from '@/data/types';

export const TABLE_STATUS_TONE: Record<TableStatus, PillTone> = {
  free: 'neutral',
  occupied: 'primary',
  ordered: 'warn',
  ready: 'success',
  bill: 'accent',
};

export const ORDER_ITEM_TONE: Record<OrderItemStatus, PillTone> = {
  new: 'neutral',
  preparing: 'warn',
  ready: 'success',
  served: 'primary',
};

/** Whole-minute age of a timestamp, floored at 0. */
export function minutesSince(
  epochMs: number,
  now: number = Date.now(),
): number {
  return Math.max(0, Math.floor((now - epochMs) / 60_000));
}
