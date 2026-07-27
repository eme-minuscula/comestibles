import { expect, test } from '@playwright/test';

import { loginAs } from './helpers';

test('waiter serves dishes, generates the bill, and frees the table', async ({
  page,
}) => {
  await loginAs(page, 'Laia', '1111');

  // Taula 4 has a seeded order whose dishes are ready to serve.
  await page.getByText('Taula 4', { exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Taula 4', level: 1 }),
  ).toBeVisible();

  // Serve every ready dish; each moves from pending to "Ja servit".
  const serve = page.getByRole('button', { name: 'Servit' });
  await expect(serve.first()).toBeVisible();
  while ((await serve.count()) > 0) {
    await serve.first().click();
  }
  await expect(page.getByText('Ja servit')).toBeVisible();

  // Generate the bill: the served items show in the summary dialog.
  await page.getByRole('button', { name: 'Genera el compte' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Canelons de rostit')).toBeVisible();
  await expect(dialog.getByText('Total')).toBeVisible();

  // Free the table from the bill dialog (two-tap confirm).
  await dialog.getByRole('button', { name: 'Allibera la taula' }).click();
  await dialog.getByRole('button', { name: 'Confirma' }).click();
  await expect(
    page.getByRole('heading', { name: 'Sala', level: 1 }),
  ).toBeVisible();
});
