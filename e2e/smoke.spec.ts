import { expect, test } from '@playwright/test';

import { loginAs } from './helpers';

test('kitchen staff logs in and sees the order queue', async ({ page }) => {
  await loginAs(page, 'Marta', '3333');

  await expect(
    page.getByRole('heading', { name: 'Cuina', level: 1 }),
  ).toBeVisible();
  // At least one seeded order card is shown (elapsed timer).
  await expect(page.getByText('min', { exact: false }).first()).toBeVisible();
});

test('waiter logs in and sees tables by zone', async ({ page }) => {
  await loginAs(page, 'Laia', '1111');

  await expect(
    page.getByRole('heading', { name: 'Sala', level: 1 }),
  ).toBeVisible();
  await expect(page.getByText('Taula 1')).toBeVisible();
});

test('wrong role is redirected to its own home', async ({ page }) => {
  // Marta is kitchen; visiting /waiter should bounce her to /kitchen.
  await loginAs(page, 'Marta', '3333');
  await page.goto('/waiter');
  await expect(
    page.getByRole('heading', { name: 'Cuina', level: 1 }),
  ).toBeVisible();
});
