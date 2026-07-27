import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { MenuItem } from '@/data/types';

import { useDraftOrder } from './useDraftOrder';

const bread: MenuItem = {
  id: 'm1',
  categoryId: 'c1',
  name: 'Pa amb tomàquet',
  price: 3.5,
  available: true,
};
const croquettes: MenuItem = {
  id: 'm2',
  categoryId: 'c1',
  name: 'Croquetes de bolets',
  price: 7.5,
  available: true,
};

describe('useDraftOrder', () => {
  it('starts empty', () => {
    const { result } = renderHook(() => useDraftOrder());
    expect(result.current.lines).toEqual([]);
    expect(result.current.count).toBe(0);
    expect(result.current.total).toBe(0);
  });

  it('adding the same dish twice increases its quantity instead of duplicating', () => {
    const { result } = renderHook(() => useDraftOrder());
    act(() => result.current.add(bread));
    act(() => result.current.add(bread));

    expect(result.current.lines).toHaveLength(1);
    expect(result.current.lines[0]?.qty).toBe(2);
    expect(result.current.count).toBe(2);
    expect(result.current.total).toBeCloseTo(7.0);
  });

  it('tracks multiple distinct lines and totals their price', () => {
    const { result } = renderHook(() => useDraftOrder());
    act(() => result.current.add(bread));
    act(() => result.current.add(croquettes));
    act(() => result.current.inc(croquettes.id));

    expect(result.current.count).toBe(3); // 1 bread + 2 croquettes
    expect(result.current.total).toBeCloseTo(3.5 + 7.5 * 2);
  });

  it('dec removes the line once it reaches zero', () => {
    const { result } = renderHook(() => useDraftOrder());
    act(() => result.current.add(bread));
    act(() => result.current.dec(bread.id));

    expect(result.current.lines).toEqual([]);
    expect(result.current.count).toBe(0);
  });

  it('dec on a missing line is a no-op (never goes negative)', () => {
    const { result } = renderHook(() => useDraftOrder());
    act(() => result.current.dec('does-not-exist'));
    expect(result.current.lines).toEqual([]);
  });

  it('setNote attaches a note to a line', () => {
    const { result } = renderHook(() => useDraftOrder());
    act(() => result.current.add(bread));
    act(() => result.current.setNote(bread.id, 'sense sal'));

    expect(result.current.lines[0]?.notes).toBe('sense sal');
  });

  it('clear empties the draft', () => {
    const { result } = renderHook(() => useDraftOrder());
    act(() => result.current.add(bread));
    act(() => result.current.clear());

    expect(result.current.lines).toEqual([]);
    expect(result.current.count).toBe(0);
    expect(result.current.total).toBe(0);
  });

  it('toNewItems trims whitespace-only notes away and keeps real ones', () => {
    const { result } = renderHook(() => useDraftOrder());
    act(() => result.current.add(bread));
    act(() => result.current.add(croquettes));
    act(() => result.current.setNote(bread.id, '   '));
    act(() => result.current.setNote(croquettes.id, '  sense sal  '));

    const items = result.current.toNewItems();
    const breadItem = items.find((i) => i.menuItemId === bread.id);
    const croquettesItem = items.find((i) => i.menuItemId === croquettes.id);

    expect(breadItem?.notes).toBeUndefined();
    expect(croquettesItem?.notes).toBe('sense sal');
  });
});
