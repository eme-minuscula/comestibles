import { useContext, useEffect, useState } from 'react';

import { RepositoryContext } from './context';
import type { DataRepository } from './repository';
import type { Menu, Order, Table } from './types';

export function useRepository(): DataRepository {
  const repo = useContext(RepositoryContext);
  if (!repo) {
    throw new Error('useRepository must be used within a <DataProvider>');
  }
  return repo;
}

export function useTables(): Table[] {
  const repo = useRepository();
  const [tables, setTables] = useState<Table[]>([]);
  useEffect(() => repo.subscribeTables(setTables), [repo]);
  return tables;
}

const EMPTY_MENU: Menu = { categories: [], items: [] };

export function useMenu(): Menu {
  const repo = useRepository();
  const [menu, setMenu] = useState<Menu>(EMPTY_MENU);
  useEffect(() => repo.subscribeMenu(setMenu), [repo]);
  return menu;
}

export function useOrders(): Order[] {
  const repo = useRepository();
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => repo.subscribeOrders(setOrders), [repo]);
  return orders;
}
