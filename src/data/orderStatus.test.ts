import { describe, expect, it } from 'vitest';

import type { OrderItem } from './types';
import { NEXT_ITEM_STATUS, deriveOrderStatus } from './orderStatus';

function item(over: Partial<OrderItem>): OrderItem {
  return {
    id: 'i',
    menuItemId: 'm',
    name: 'Item',
    qty: 1,
    status: 'new',
    ...over,
  };
}

describe('NEXT_ITEM_STATUS', () => {
  it('advances new -> preparing -> ready -> served', () => {
    expect(NEXT_ITEM_STATUS.new).toBe('preparing');
    expect(NEXT_ITEM_STATUS.preparing).toBe('ready');
    expect(NEXT_ITEM_STATUS.ready).toBe('served');
  });

  it('is terminal at served', () => {
    expect(NEXT_ITEM_STATUS.served).toBe('served');
  });
});

describe('deriveOrderStatus', () => {
  it('is "sent" when any line is still new or preparing', () => {
    expect(
      deriveOrderStatus([item({ status: 'new' }), item({ status: 'ready' })]),
    ).toBe('sent');
    expect(
      deriveOrderStatus([
        item({ status: 'preparing' }),
        item({ status: 'served' }),
      ]),
    ).toBe('sent');
  });

  it('is "ready" once every line is ready or served, but not all served', () => {
    expect(
      deriveOrderStatus([
        item({ status: 'ready' }),
        item({ status: 'served' }),
      ]),
    ).toBe('ready');
    expect(deriveOrderStatus([item({ status: 'ready' })])).toBe('ready');
  });

  it('is "served" once every line is served (stays on the table for billing)', () => {
    expect(
      deriveOrderStatus([
        item({ status: 'served' }),
        item({ status: 'served' }),
      ]),
    ).toBe('served');
  });

  it('a single served line marks the order served', () => {
    expect(deriveOrderStatus([item({ status: 'served' })])).toBe('served');
  });

  it('is "ready" once kitchen lines are ready, even if a drink is still pending', () => {
    expect(
      deriveOrderStatus([
        item({ status: 'ready' }), // food (kitchen)
        item({ status: 'new', preparedInKitchen: false }), // drink pending
      ]),
    ).toBe('ready');
  });

  it('stays "sent" while a kitchen line is unprepared, regardless of drinks', () => {
    expect(
      deriveOrderStatus([
        item({ status: 'new' }), // food not ready
        item({ status: 'ready', preparedInKitchen: false }), // drink
      ]),
    ).toBe('sent');
  });

  it('treats an all-drinks order as serveable ("ready")', () => {
    expect(
      deriveOrderStatus([item({ status: 'new', preparedInKitchen: false })]),
    ).toBe('ready');
  });

  // An order with no lines must never read as ready-to-serve. Not reachable
  // from the UI today, but guards a future "remove line" feature.
  it('treats an order with no items as "sent", never "ready"', () => {
    expect(deriveOrderStatus([])).toBe('sent');
  });
});
