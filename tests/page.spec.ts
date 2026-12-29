import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

test('content is readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'The Red IT' })).toBeVisible();
  await expect(page.getByAltText(/Portrait of/)).toBeVisible();
  await context.close();
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`no sideways scrolling at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('load');
    const tooWide = await page.evaluate(() => {
      const limit = document.documentElement.clientWidth;
      return { page: document.documentElement.scrollWidth - limit };
    });
    expect(tooWide).toEqual({ page: 0 });
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no accessibility violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByText('here now')).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });
}

test('theme choice survives a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /light and dark/ }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('files referenced by the page exist', async ({ page, request }) => {
  await page.goto('/');
  const urls = await page.evaluate(() => [
    ...[...document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"], link[rel="manifest"], link[rel="preload"]')].map((l) => l.href),
    ...[...document.querySelectorAll<HTMLAnchorElement>('a[download]')].map((a) => a.href),
  ]);
  const manifest = await (await request.get('/site.webmanifest')).json();
  urls.push(...manifest.icons.map((i: { src: string }) => i.src), '/assets/og-image.png', '/CNAME', '/404.html');
  // The portrait preload React adds has only an imagesrcset, so its href is empty
  for (const url of new Set(urls.filter(Boolean))) {
    const res = await request.get(url);
    // Vite's preview server answers unknown paths with index.html, so check the type as well as the status
    expect(res.ok(), url).toBe(true);
    if (!url.endsWith('.html')) expect(res.headers()['content-type'] ?? '', url).not.toContain('text/html');
  }
});

test('contact form stops an empty submit at the first field', async ({ page }) => {
  await page.goto('/#contact');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByLabel('Your name')).toBeFocused();
});
