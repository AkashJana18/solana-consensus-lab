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

test('embed canvases stack and fill the main area on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?embed=1&scenario=ideal&mode=compare&autoplay=0');
  await expect(page.locator('.canvas-caption .muted').first()).toContainText('slot', { timeout: 30_000 });

  const canvases = await page.locator('.canvas-wrap').all();
  expect(canvases).toHaveLength(2);
  const first = await canvases[0].boundingBox();
  const second = await canvases[1].boundingBox();
  expect(first?.height ?? 0).toBeGreaterThan(180);
  expect(second?.height ?? 0).toBeGreaterThan(180);
  expect(second?.y ?? 0).toBeGreaterThan((first?.y ?? 0) + 100);
});

test('embed mode ignores a lesson in the URL', async ({ page }) => {
  await page.goto('/?embed=1&scenario=ideal&mode=compare&lesson=one-tx&autoplay=0');
  await expect(page.locator('.app.embed')).toBeVisible();
  await expect(page.locator('.canvas-caption .muted').first()).toContainText('slot', { timeout: 30_000 });
  await expect(page).toHaveTitle('Ideal · TowerBFT vs Alpenglow · Solana Consensus Lab');
  await expect(page.locator('.lesson-panel')).toHaveCount(0);
});

test('autoplay starts the clock in embed mode', async ({ page }) => {
  await page.goto('/?embed=1&scenario=ideal&mode=compare&autoplay=1');
  await expect(page.locator('.app.embed')).toBeVisible();
  await expect(page.getByTestId('play')).toHaveAttribute('aria-label', 'Pause', { timeout: 30_000 });
});

test('autoplay respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?embed=1&scenario=ideal&mode=compare&autoplay=1');
  await expect(page.locator('.app.embed')).toBeVisible();
  await expect(page.locator('.canvas-caption .muted').first()).toContainText('slot', { timeout: 30_000 });
  await expect(page.getByTestId('play')).toHaveAttribute('aria-label', 'Play');
});
