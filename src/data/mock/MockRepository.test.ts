import { describe, expect, it } from 'vitest';

import type { Order, Table } from '../types';
import { MockRepository } from './MockRepository';

function latestOrders(repo: MockRepository): Order[] {
  let snapshot: Order[] = [];
  const unsub = repo.subscribeOrders((o) => {
    snapshot = o;
  });
  unsub();
  return snapshot;
}

describe('MockRepository', () => {
  it('pushes the current value immediately on subscribe', () => {
    const repo = new MockRepository();
    let called = false;
    const unsub = repo.subscribeTables((tables) => {
      called = true;
      expect(tables.length).toBeGreaterThan(0);
    });
    expect(called).toBe(true);
    unsub();
  });

  it('creates an order and marks the table as ordered', async () => {
    const repo = new MockRepository();
    let tablesSnapshot: Table[] = [];
    repo.subscribeTables((t) => {
      tablesSnapshot = t;
    });

    const order = await repo.createOrder('t1', [
      { menuItemId: 'm1', name: 'Pa amb tomàquet', qty: 2 },
    ]);

    expect(order.items).toHaveLength(1);
    expect(order.items[0]?.status).toBe('new');
    expect(order.status).toBe('sent');
    expect(tablesSnapshot.find((t) => t.id === 't1')?.status).toBe('ordered');
  });

  it('advances an item through the status lifecycle', async () => {
    const repo = new MockRepository();
    const created = await repo.createOrder('t2', [
      { menuItemId: 'm1', name: 'Pa', qty: 1 },
    ]);
    const itemId = created.items[0]!.id;

    const statusOf = () =>
      latestOrders(repo).find((o) => o.id === created.id)?.items[0]?.status;

    expect(statusOf()).toBe('new');
    await repo.advanceOrderItem(created.id, itemId);
    expect(statusOf()).toBe('preparing');
    await repo.advanceOrderItem(created.id, itemId);
    expect(statusOf()).toBe('ready');
    await repo.advanceOrderItem(created.id, itemId);
    expect(statusOf()).toBe('served');
    // Should not advance past served.
    await repo.advanceOrderItem(created.id, itemId);
    expect(statusOf()).toBe('served');
  });

  it('stops notifying after unsubscribe', async () => {
    const repo = new MockRepository();
    let count = 0;
    const unsub = repo.subscribeOrders(() => {
      count += 1;
    });
    expect(count).toBe(1); // immediate push
    unsub();
    await repo.createOrder('t1', [{ menuItemId: 'm1', name: 'Pa', qty: 1 }]);
    expect(count).toBe(1); // no further notifications
  });
});
