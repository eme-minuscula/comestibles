import { describe, expect, it } from 'vitest';

import type { Order, OrderItem } from '@/data/types';

import {
  addTargetOrder,
  billSummary,
  formatEur,
  openOrderForTable,
  pendingLines,
  sessionOrders,
} from './orderSelectors';

const line = (over: Partial<OrderItem>): OrderItem => ({
  id: Math.random().toString(36).slice(2),
  menuItemId: 'm1',
  name: 'Pa',
  qty: 1,
  status: 'new',
  ...over,
});

const order = (over: Partial<Order>): Order => ({
  id: 'o',
  tableId: 't1',
  status: 'sent',
  createdAt: 0,
  updatedAt: 0,
  items: [],
  ...over,
});

describe('openOrderForTable', () => {
  it('returns the most recent non-closed order for the table', () => {
    const orders = [
      order({ id: 'old', tableId: 't1', createdAt: 100 }),
      order({ id: 'new', tableId: 't1', createdAt: 200 }),
      order({ id: 'other', tableId: 't2', createdAt: 300 }),
    ];
    expect(openOrderForTable(orders, 't1')?.id).toBe('new');
  });

  it('ignores closed orders', () => {
    const orders = [order({ id: 'c', status: 'closed', createdAt: 500 })];
    expect(openOrderForTable(orders, 't1')).toBeUndefined();
  });
});

describe('formatEur', () => {
  it('formats with a comma decimal and euro sign', () => {
    expect(formatEur(12.5)).toBe('12,50 €');
    expect(formatEur(3)).toBe('3,00 €');
  });
});

describe('sessionOrders / addTargetOrder', () => {
  it('excludes closed orders and picks a sent/ready order to append to', () => {
    const orders = [
      order({ id: 'closed', status: 'closed', createdAt: 300 }),
      order({ id: 'served', status: 'served', createdAt: 200 }),
      order({ id: 'sent', status: 'sent', createdAt: 100 }),
    ];
    const session = sessionOrders(orders, 't1');
    expect(session.map((o) => o.id)).toEqual(['served', 'sent']);
    expect(addTargetOrder(session)?.id).toBe('sent');
  });

  it('has no append target when every session order is served', () => {
    const session = sessionOrders([order({ id: 'a', status: 'served' })], 't1');
    expect(addTargetOrder(session)).toBeUndefined();
  });
});

describe('pendingLines', () => {
  it('returns only not-served lines, tagged with their order id', () => {
    const session = [
      order({
        id: 'o1',
        items: [
          line({ id: 'a', status: 'served' }),
          line({ id: 'b', status: 'ready' }),
        ],
      }),
    ];
    const pending = pendingLines(session);
    expect(pending).toHaveLength(1);
    expect(pending[0]).toMatchObject({ orderId: 'o1' });
    expect(pending[0]?.item.id).toBe('b');
  });
});

describe('billSummary', () => {
  it('aggregates served lines by dish and totals with prices', () => {
    const prices: Record<string, number> = { m1: 3, m2: 5 };
    const session = [
      order({
        id: 'o1',
        items: [
          line({ menuItemId: 'm1', name: 'Pa', qty: 2, status: 'served' }),
          line({ menuItemId: 'm2', name: 'Vi', qty: 1, status: 'served' }),
          line({ menuItemId: 'm1', name: 'Pa', qty: 1, status: 'new' }), // pending, excluded
        ],
      }),
      order({
        id: 'o2',
        items: [
          line({ menuItemId: 'm1', name: 'Pa', qty: 1, status: 'served' }),
        ],
      }),
    ];
    const { lines, total } = billSummary(session, (id) => prices[id] ?? 0);
    const pa = lines.find((l) => l.name === 'Pa');
    expect(pa?.qty).toBe(3); // 2 + 1 served, pending not counted
    expect(pa?.lineTotal).toBe(9);
    expect(total).toBe(9 + 5);
  });
});
