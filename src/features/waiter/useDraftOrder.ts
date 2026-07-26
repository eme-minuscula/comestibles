import { useCallback, useMemo, useState } from 'react';

import type { NewOrderItem } from '@/data/repository';
import type { MenuItem } from '@/data/types';

export interface DraftLine {
  menuItemId: string;
  name: string;
  qty: number;
  notes?: string;
  price: number;
}

export interface DraftOrder {
  lines: DraftLine[];
  count: number;
  total: number;
  add: (item: MenuItem) => void;
  inc: (menuItemId: string) => void;
  dec: (menuItemId: string) => void;
  setNote: (menuItemId: string, notes: string) => void;
  clear: () => void;
  toNewItems: () => NewOrderItem[];
}

/**
 * Local draft cart for a table before it is sent. Lines are keyed by menu item;
 * adding the same dish again just increases its quantity.
 */
export function useDraftOrder(): DraftOrder {
  const [lines, setLines] = useState<DraftLine[]>([]);

  const add = useCallback((item: MenuItem) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.menuItemId === item.id);
      if (existing) {
        return prev.map((l) =>
          l.menuItemId === item.id ? { ...l, qty: l.qty + 1 } : l,
        );
      }
      return [
        ...prev,
        { menuItemId: item.id, name: item.name, qty: 1, price: item.price },
      ];
    });
  }, []);

  const inc = useCallback((menuItemId: string) => {
    setLines((prev) =>
      prev.map((l) =>
        l.menuItemId === menuItemId ? { ...l, qty: l.qty + 1 } : l,
      ),
    );
  }, []);

  const dec = useCallback((menuItemId: string) => {
    setLines((prev) =>
      prev
        .map((l) =>
          l.menuItemId === menuItemId ? { ...l, qty: l.qty - 1 } : l,
        )
        .filter((l) => l.qty > 0),
    );
  }, []);

  const setNote = useCallback((menuItemId: string, notes: string) => {
    setLines((prev) =>
      prev.map((l) => (l.menuItemId === menuItemId ? { ...l, notes } : l)),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const toNewItems = useCallback(
    (): NewOrderItem[] =>
      lines.map((l) => ({
        menuItemId: l.menuItemId,
        name: l.name,
        qty: l.qty,
        ...(l.notes?.trim() ? { notes: l.notes.trim() } : {}),
      })),
    [lines],
  );

  const count = useMemo(() => lines.reduce((n, l) => n + l.qty, 0), [lines]);
  const total = useMemo(
    () => lines.reduce((sum, l) => sum + l.qty * l.price, 0),
    [lines],
  );

  return { lines, count, total, add, inc, dec, setNote, clear, toNewItems };
}
