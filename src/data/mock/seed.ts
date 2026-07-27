import type { Menu, Order, Staff, Table } from '../types';

/**
 * Sample data used by the mock repository so every screen has something
 * realistic to render during Phase 0. This will be replaced by real data
 * entered through the admin screens (and stored in Firestore) in Phase 1.
 */

export const seedStaff: Staff[] = [
  { id: 's1', name: 'Laia', role: 'waiter' },
  { id: 's2', name: 'Pau', role: 'waiter' },
  { id: 's3', name: 'Marta', role: 'kitchen' },
  { id: 's4', name: 'Jordi', role: 'admin' },
];

export const seedTables: Table[] = [
  { id: 't1', name: 'Taula 1', seats: 2, zone: 'Sala', status: 'free' },
  { id: 't2', name: 'Taula 2', seats: 4, zone: 'Sala', status: 'occupied' },
  { id: 't3', name: 'Taula 3', seats: 4, zone: 'Sala', status: 'ordered' },
  { id: 't4', name: 'Taula 4', seats: 2, zone: 'Sala', status: 'ready' },
  { id: 't5', name: 'Taula 5', seats: 6, zone: 'Terrassa', status: 'free' },
  { id: 't6', name: 'Taula 6', seats: 4, zone: 'Terrassa', status: 'bill' },
  { id: 't7', name: 'Taula 7', seats: 2, zone: 'Terrassa', status: 'free' },
  { id: 't8', name: 'Barra 1', seats: 1, zone: 'Barra', status: 'occupied' },
];

export const seedMenu: Menu = {
  categories: [
    { id: 'c1', name: 'Per compartir', sortOrder: 1, preparedInKitchen: true },
    { id: 'c2', name: 'Principals', sortOrder: 2, preparedInKitchen: true },
    { id: 'c3', name: 'Postres', sortOrder: 3, preparedInKitchen: true },
    { id: 'c4', name: 'Begudes', sortOrder: 4, preparedInKitchen: false },
  ],
  items: [
    {
      id: 'm1',
      categoryId: 'c1',
      name: 'Pa amb tomàquet',
      price: 3.5,
      available: true,
    },
    {
      id: 'm2',
      categoryId: 'c1',
      name: 'Croquetes de bolets',
      price: 7.5,
      available: true,
    },
    {
      id: 'm3',
      categoryId: 'c1',
      name: 'Escalivada amb anxoves',
      price: 9.0,
      available: true,
    },
    {
      id: 'm4',
      categoryId: 'c1',
      name: 'Olives i encurtits',
      price: 4.0,
      available: false,
    },
    {
      id: 'm5',
      categoryId: 'c2',
      name: 'Fricandó amb moixernons',
      price: 14.5,
      available: true,
    },
    {
      id: 'm6',
      categoryId: 'c2',
      name: 'Bacallà a la llauna',
      price: 16.0,
      available: true,
    },
    {
      id: 'm7',
      categoryId: 'c2',
      name: 'Canelons de rostit',
      price: 12.0,
      available: true,
    },
    {
      id: 'm8',
      categoryId: 'c2',
      name: 'Amanida de temporada',
      price: 9.5,
      available: true,
    },
    {
      id: 'm9',
      categoryId: 'c3',
      name: 'Crema catalana',
      price: 5.0,
      available: true,
    },
    {
      id: 'm10',
      categoryId: 'c3',
      name: 'Mel i mató',
      price: 5.5,
      available: true,
    },
    {
      id: 'm11',
      categoryId: 'c4',
      name: 'Aigua 50cl',
      price: 2.0,
      available: true,
    },
    {
      id: 'm12',
      categoryId: 'c4',
      name: 'Copa de vi negre',
      price: 3.5,
      available: true,
    },
    {
      id: 'm13',
      categoryId: 'c4',
      name: 'Cervesa',
      price: 3.0,
      available: true,
    },
  ],
};

const now = Date.now();
const minutesAgo = (m: number): number => now - m * 60_000;

export const seedOrders: Order[] = [
  {
    id: 'o1',
    tableId: 't3',
    status: 'sent',
    createdAt: minutesAgo(6),
    updatedAt: minutesAgo(6),
    items: [
      {
        id: 'oi1',
        menuItemId: 'm2',
        name: 'Croquetes de bolets',
        qty: 2,
        status: 'preparing',
      },
      {
        id: 'oi2',
        menuItemId: 'm5',
        name: 'Fricandó amb moixernons',
        qty: 1,
        status: 'new',
      },
      {
        id: 'oi3',
        menuItemId: 'm8',
        name: 'Amanida de temporada',
        qty: 1,
        notes: 'Sense ceba',
        status: 'new',
      },
    ],
  },
  {
    id: 'o2',
    tableId: 't4',
    status: 'ready',
    createdAt: minutesAgo(14),
    updatedAt: minutesAgo(2),
    items: [
      {
        id: 'oi4',
        menuItemId: 'm7',
        name: 'Canelons de rostit',
        qty: 2,
        status: 'ready',
      },
      {
        id: 'oi5',
        menuItemId: 'm12',
        name: 'Copa de vi negre',
        qty: 2,
        status: 'ready',
        preparedInKitchen: false,
      },
    ],
  },
  {
    id: 'o3',
    tableId: 't8',
    status: 'sent',
    createdAt: minutesAgo(2),
    updatedAt: minutesAgo(2),
    items: [
      {
        id: 'oi6',
        menuItemId: 'm1',
        name: 'Pa amb tomàquet',
        qty: 1,
        status: 'new',
      },
      {
        id: 'oi7',
        menuItemId: 'm13',
        name: 'Cervesa',
        qty: 1,
        status: 'new',
        preparedInKitchen: false,
      },
    ],
  },
];
