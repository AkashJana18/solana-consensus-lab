import { expect, test } from '@playwright/test';

test('embed mode keeps the compare view and drops the app chrome', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto('/?embed=1&scenario=ideal&mode=compare&autoplay=0');

  await expect(page.locator('.app.embed')).toBeVisible();
  await expect(page.locator('.topbar-minimal')).toBeVisible();
  await expect(page.locator('.inspector')).toHaveCount(0);
  await expect(page.locator('.canvas-caption .muted').first()).toContainText('slot', { timeout: 30_000 });
  await expect(page.locator('.canvas-host canvas')).toHaveCount(2, { timeout: 30_000 });
  await expect(page.locator('footer.timeline')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open the full lab' })).toBeVisible();

  expect(errors, `console errors: ${errors.join('\n')}`).toEqual([]);
});
