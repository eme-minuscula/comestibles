import { expect, test } from '@playwright/test';

import { loginAs } from './helpers';

test('kitchen can 86 a menu item from the stock sheet', async ({ page }) => {
  await loginAs(page, 'Marta', '3333');

  await page.getByRole('button', { name: 'Existències' }).click();

  const reactivate = page.getByRole('button', { name: 'Torna a activar' });
  const before = await reactivate.count();

  // Mark the first available item as out of stock.
  await page.getByRole('button', { name: 'Esgotat' }).first().click();

  await expect(reactivate).toHaveCount(before + 1);
});
