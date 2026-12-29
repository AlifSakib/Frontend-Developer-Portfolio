import { test as base, expect } from '@playwright/test';

/** Keeps analytics out of test runs and fails a test on any console or page error (hydration included). */
export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      await page.route(/googletagmanager|google-analytics/, (route) => route.fulfill({ body: '' }));
      page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
      page.on('pageerror', (err) => errors.push(err.message));
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };
