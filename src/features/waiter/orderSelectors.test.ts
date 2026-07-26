import { describe, expect, it } from 'vitest';

import type { Order } from '@/data/types';

import { formatEur, openOrderForTable } from './orderSelectors';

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
