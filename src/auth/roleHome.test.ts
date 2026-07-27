import { describe, expect, it } from 'vitest';

import { homeFor } from './roleHome';

describe('homeFor', () => {
  it('sends kitchen staff to /kitchen', () => {
    expect(homeFor('kitchen')).toBe('/kitchen');
  });

  it('sends admins to /admin', () => {
    expect(homeFor('admin')).toBe('/admin');
  });

  it('sends waiters to /waiter', () => {
    expect(homeFor('waiter')).toBe('/waiter');
  });
});
