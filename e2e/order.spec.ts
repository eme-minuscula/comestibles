import { expect, test } from '@playwright/test';

import { loginAs } from './helpers';

test('waiter takes an order and it lands in the current order', async ({
  page,
}) => {
  await loginAs(page, 'Laia', '1111');

  // Open a free table.
  await page.getByText('Taula 1', { exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Taula 1', level: 1 }),
  ).toBeVisible();

  // Add a dish through the menu picker.
  await page.getByRole('button', { name: /Afegeix plats/ }).click();
  await page.getByRole('button', { name: /Pa amb tomàquet/ }).click();
  await page.getByRole('button', { name: 'Desa' }).click();

  // Send to the kitchen.
  await page.getByRole('button', { name: 'Envia a cuina' }).click();

  // It now shows in the current order with the "Nova" status.
  await expect(page.getByText('Pa amb tomàquet')).toBeVisible();
  await expect(page.getByText('Nova')).toBeVisible();
});
