import { describe, expect, it } from 'vitest';

import type { Menu, Table } from '../types';
import { MockRepository } from './MockRepository';

function snapshotMenu(repo: MockRepository): Menu {
  let menu: Menu = { categories: [], items: [] };
  repo.subscribeMenu((m) => {
    menu = m;
  })();
  return menu;
}

function snapshotTables(repo: MockRepository): Table[] {
  let tables: Table[] = [];
  repo.subscribeTables((t) => {
    tables = t;
  })();
  return tables;
}

describe('MockRepository admin CRUD', () => {
  it('creates, updates and deletes a table', async () => {
    const repo = new MockRepository();
    await repo.upsertTable({
      id: 'tX',
      name: 'Nova',
      seats: 3,
      zone: 'Sala',
      status: 'free',
    });
    expect(snapshotTables(repo).find((t) => t.id === 'tX')?.name).toBe('Nova');

    await repo.upsertTable({
      id: 'tX',
      name: 'Renombrada',
      seats: 3,
      zone: 'Sala',
      status: 'free',
    });
    expect(snapshotTables(repo).find((t) => t.id === 'tX')?.name).toBe(
      'Renombrada',
    );

    await repo.deleteTable('tX');
    expect(snapshotTables(repo).some((t) => t.id === 'tX')).toBe(false);
  });

  it('creates and deletes a menu item', async () => {
    const repo = new MockRepository();
    await repo.upsertMenuItem({
      id: 'mX',
      categoryId: 'c1',
      name: 'Prova',
      price: 1,
      available: true,
    });
    expect(snapshotMenu(repo).items.find((i) => i.id === 'mX')?.name).toBe(
      'Prova',
    );
    await repo.deleteMenuItem('mX');
    expect(snapshotMenu(repo).items.some((i) => i.id === 'mX')).toBe(false);
  });

  it('deletes a category without touching other items', async () => {
    const repo = new MockRepository();
    const before = snapshotMenu(repo).items.length;
    await repo.upsertCategory({
      id: 'cX',
      name: 'Buida',
      sortOrder: 9,
      preparedInKitchen: true,
    });
    await repo.deleteCategory('cX');
    const menu = snapshotMenu(repo);
    expect(menu.categories.some((c) => c.id === 'cX')).toBe(false);
    expect(menu.items.length).toBe(before);
  });
});
