import { expect, test } from '@playwright/test';

import { loginAs } from './helpers';

test('admin adds a table and it appears in the list', async ({ page }) => {
  await loginAs(page, 'Jordi', '9999');

  await expect(
    page.getByRole('heading', { name: 'Administració', level: 1 }),
  ).toBeVisible();

  // Go to the Tables tab and create a table.
  await page.getByRole('tab', { name: 'Taules' }).click();
  await page.getByRole('button', { name: /Nova taula/ }).click();

  await page.getByLabel('Nom').fill('Taula 99');
  await page.getByLabel('Zona').fill('Terrassa');
  await page.getByRole('button', { name: 'Desa' }).click();

  await expect(page.getByText('Taula 99')).toBeVisible();
});

test('admin can 86 nothing by default — menu tab lists items', async ({
  page,
}) => {
  await loginAs(page, 'Jordi', '9999');
  await page.getByRole('tab', { name: 'Carta' }).click();
  await expect(page.getByText('Pa amb tomàquet')).toBeVisible();
});
