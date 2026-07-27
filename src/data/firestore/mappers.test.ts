import { describe, expect, it } from 'vitest';

import {
  categoryFromDoc,
  itemFromDoc,
  orderFromDoc,
  tableFromDoc,
  toOrderItems,
} from './mappers';

describe('tableFromDoc', () => {
  it('maps a full document', () => {
    expect(
      tableFromDoc('t1', {
        name: 'Taula 1',
        seats: 4,
        zone: 'Sala',
        status: 'occupied',
      }),
    ).toEqual({
      id: 't1',
      name: 'Taula 1',
      seats: 4,
      zone: 'Sala',
      status: 'occupied',
    });
  });

  it('applies safe defaults and coerces numeric strings for legacy docs', () => {
    expect(tableFromDoc('t2', { seats: '6' })).toEqual({
      id: 't2',
      name: '',
      seats: 6,
      zone: '',
      status: 'free',
    });
  });
});

describe('categoryFromDoc', () => {
  it('defaults preparedInKitchen to true when the flag is absent', () => {
    expect(
      categoryFromDoc('c1', { name: 'Postres', sortOrder: 3 })
        .preparedInKitchen,
    ).toBe(true);
  });

  it('respects an explicit false (drinks)', () => {
    expect(
      categoryFromDoc('c4', { name: 'Begudes', preparedInKitchen: false })
        .preparedInKitchen,
    ).toBe(false);
  });
});

describe('itemFromDoc', () => {
  it('omits description when absent and defaults availability to true', () => {
    const item = itemFromDoc('m1', {
      categoryId: 'c1',
      name: 'Pa',
      price: 3.5,
    });
    expect(item).toEqual({
      id: 'm1',
      categoryId: 'c1',
      name: 'Pa',
      price: 3.5,
      available: true,
    });
    expect('description' in item).toBe(false);
  });

  it('keeps description and availability when present', () => {
    const item = itemFromDoc('m2', {
      categoryId: 'c1',
      name: 'Vi',
      price: 3,
      available: false,
      description: 'Negre de la casa',
    });
    expect(item.description).toBe('Negre de la casa');
    expect(item.available).toBe(false);
  });
});

describe('orderFromDoc', () => {
  it('coerces fields and falls back to an empty item list', () => {
    expect(orderFromDoc('o1', { tableId: 't1' })).toEqual({
      id: 'o1',
      tableId: 't1',
      status: 'sent',
      createdAt: 0,
      updatedAt: 0,
      items: [],
    });
  });

  it('passes through a valid item array', () => {
    const items = [
      { id: 'i1', menuItemId: 'm1', name: 'Pa', qty: 2, status: 'new' },
    ];
    expect(
      orderFromDoc('o2', { tableId: 't1', items, status: 'ready' }).items,
    ).toEqual(items);
  });
});

describe('toOrderItems', () => {
  it('builds order items with unique ids, "new" status, and trimmed notes', () => {
    const result = toOrderItems([
      { menuItemId: 'm1', name: 'Pa', qty: 1 },
      { menuItemId: 'm2', name: 'Vi', qty: 2, notes: 'fred' },
    ]);
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({
      menuItemId: 'm1',
      qty: 1,
      status: 'new',
    });
    expect('notes' in result[0]!).toBe(false);
    expect(result[1]?.notes).toBe('fred');
    expect(result[0]?.id).not.toBe(result[1]?.id);
  });
});
