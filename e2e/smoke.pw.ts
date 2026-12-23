import { expect, test } from '@playwright/test';

test('opening screen renders and can enter the app without runtime errors', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/');
  await expect(page.getByRole('main', { name: "The Devil's Plan — Solo" })).toBeVisible();
  await page.getByRole('button', { name: 'Touch to enter' }).click();
  await page.getByRole('button', { name: 'SKIP' }).click();
  await expect(page.locator('.app-shell')).toBeVisible();

  expect(pageErrors).toEqual([]);
});
