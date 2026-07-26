import { expect, type Page } from '@playwright/test';

/** Log in via the PIN pad as the given staff member. */
export async function loginAs(page: Page, name: string, pin: string) {
  await page.goto('/');
  await page.getByText(name, { exact: true }).click();
  await expect(page.getByText(`Hola, ${name}`)).toBeVisible();
  for (const digit of pin) {
    await page.getByRole('button', { name: digit }).click();
  }
}
