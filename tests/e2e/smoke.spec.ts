import { test, expect } from '@playwright/test';

test('page renders canvas and UI mounts', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#game-canvas')).toBeVisible();
  await expect(page.locator('#overlay-root')).toBeVisible();
  await expect(page.locator('#hud-root')).toBeVisible();
});
