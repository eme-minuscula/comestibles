import { describe, expect, it } from 'vitest';

import type { Order } from '../types';
import { MockRepository } from './MockRepository';

function latestOrders(repo: MockRepository): Order[] {
  let snapshot: Order[] = [];
  repo.subscribeOrders((o) => {
    snapshot = o;
  })();
  return snapshot;
}

describe('MockRepository order edits', () => {
  it('appends items to an existing order', async () => {
    const repo = new MockRepository();
    const created = await repo.createOrder('t1', [
      { menuItemId: 'm1', name: 'Pa', qty: 1 },
    ]);
    await repo.addItemsToOrder(created.id, [
      { menuItemId: 'm2', name: 'Croquetes', qty: 2, notes: 'sense sal' },
    ]);

    const order = latestOrders(repo).find((o) => o.id === created.id);
    expect(order?.items).toHaveLength(2);
    const added = order?.items.find((i) => i.menuItemId === 'm2');
    expect(added?.qty).toBe(2);
    expect(added?.notes).toBe('sense sal');
    expect(added?.status).toBe('new');
  });

  it('closes an order', async () => {
    const repo = new MockRepository();
    const created = await repo.createOrder('t1', [
      { menuItemId: 'm1', name: 'Pa', qty: 1 },
    ]);
    await repo.closeOrder(created.id);
    expect(latestOrders(repo).find((o) => o.id === created.id)?.status).toBe(
      'closed',
    );
  });

  it('bumps an order: every line served and the order marked served', async () => {
    const repo = new MockRepository();
    const created = await repo.createOrder('t1', [
      { menuItemId: 'm1', name: 'Pa', qty: 1 },
      { menuItemId: 'm2', name: 'Croquetes', qty: 2 },
    ]);
    await repo.bumpOrder(created.id);
    const order = latestOrders(repo).find((o) => o.id === created.id);
    expect(order?.status).toBe('served');
    expect(order?.items.every((i) => i.status === 'served')).toBe(true);
  });

  it('marks a menu item unavailable (86)', async () => {
    const repo = new MockRepository();
    await repo.setMenuItemAvailability('m1', false);
    let available = true;
    repo.subscribeMenu((m) => {
      available = m.items.find((i) => i.id === 'm1')?.available ?? true;
    })();
    expect(available).toBe(false);
  });

  it('bump serves kitchen lines but leaves drinks for the waiter', async () => {
    const repo = new MockRepository();
    const created = await repo.createOrder('t1', [
      { menuItemId: 'm1', name: 'Pa', qty: 1 },
      { menuItemId: 'm13', name: 'Cervesa', qty: 1, preparedInKitchen: false },
    ]);
    await repo.bumpOrder(created.id);
    const order = latestOrders(repo).find((o) => o.id === created.id);
    expect(order?.items.find((i) => i.menuItemId === 'm1')?.status).toBe(
      'served',
    );
    expect(order?.items.find((i) => i.menuItemId === 'm13')?.status).toBe(
      'new',
    );
    // Kitchen done, drink still pending → order is "ready", not "served".
    expect(order?.status).toBe('ready');
  });

  it('serves a line directly (waiter serving a drink)', async () => {
    const repo = new MockRepository();
    const created = await repo.createOrder('t1', [
      { menuItemId: 'm13', name: 'Cervesa', qty: 1 },
    ]);
    await repo.serveOrderItem(created.id, created.items[0]!.id);
    const order = latestOrders(repo).find((o) => o.id === created.id);
    expect(order?.items[0]?.status).toBe('served');
    expect(order?.status).toBe('served');
  });
});
