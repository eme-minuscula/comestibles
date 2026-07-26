import { expect, test, type Page } from '@playwright/test';

/** Log in via the PIN pad as the given staff member. */
async function loginAs(page: Page, name: string, pin: string) {
  await page.goto('/');
  await page.getByText(name, { exact: true }).click();
  await expect(page.getByText(`Hola, ${name}`)).toBeVisible();
  for (const digit of pin) {
    await page.getByRole('button', { name: digit }).click();
  }
}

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
