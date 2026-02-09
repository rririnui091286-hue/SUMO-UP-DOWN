import { test, expect } from '@playwright/test';

test('core flow: splash -> start -> run -> game over -> restart', async ({ page }) => {
  await page.goto('/');

  await page.keyboard.press('Space');
  await expect(page.locator('#overlay-root')).toHaveAttribute('data-state', 'START');
  await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();

  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.locator('#overlay-root')).toHaveAttribute('data-state', 'RUNNING');

  await page.evaluate(() => {
    const debug = (window as any).__debug;
    if (!debug) throw new Error('Missing __debug');
    debug.forceGameOver();
  });

  await expect(page.locator('#overlay-root')).toHaveAttribute('data-state', 'GAME_OVER');
  await expect(page.getByRole('button', { name: 'Restart' })).toBeVisible();

  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.locator('#overlay-root')).toHaveAttribute('data-state', 'START');
});
