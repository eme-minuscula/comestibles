import { expect, test } from '@playwright/test';

test('home shows roles and can navigate to the kitchen', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', { name: 'Comestibles' }),
  ).toBeVisible();

  // Enter the kitchen screen.
  await page.getByText('Cuina', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Cuina' })).toBeVisible();

  // At least one seeded order card is shown.
  await expect(page.getByText('min', { exact: false }).first()).toBeVisible();
});

test('waiter screen lists tables by zone', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Cambrer/a', { exact: true }).click();
  // Level 1 = the screen title (a zone is also named "Sala" as an <h2>).
  await expect(
    page.getByRole('heading', { name: 'Sala', level: 1 }),
  ).toBeVisible();
  await expect(page.getByText('Taula 1')).toBeVisible();
});
