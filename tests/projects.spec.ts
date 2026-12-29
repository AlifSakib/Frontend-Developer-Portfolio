import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

test('a project opens, is linkable, and Back closes it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open Pulse Analytics' }).click();
  const dialog = page.getByRole('dialog', { name: 'Pulse Analytics' });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/#project\/pulse-analytics$/);
  await page.goBack();
  await expect(dialog).toBeHidden();
});

test('Escape closes a project and returns focus', async ({ page }) => {
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'Open GiftGenie' });
  await opener.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(opener).toBeFocused();
  expect(new URL(page.url()).hash).toBe('');
});

for (const id of ['docucanvas', 'pulse-analytics', 'gift-genie', 'cocreate-kanban', 'aura-weather']) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${id} opens from its link and its demo is accessible (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(`/#project/${id}`);
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await dialog.getByRole('tab', { name: 'Try a demo' }).click();
      await expect(dialog.getByText('A cut-down version')).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).include('dialog').analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });
  }
}

test('kanban cards move by dragging and by button', async ({ page, isMobile }) => {
  await page.goto('/#project/cocreate-kanban');
  await page.getByRole('tab', { name: 'Try a demo' }).click();
  const done = page.getByRole('region', { name: 'Done' });
  await page.getByRole('button', { name: /Move “Speed up.*to Done/ }).click();
  await expect(done.getByRole('listitem')).toHaveCount(2);

  test.skip(isMobile, 'the columns are stacked and off screen');
  const card = page.getByRole('listitem').filter({ hasText: 'Write Playwright tests' });
  const grip = (await card.locator('[aria-hidden]').first().boundingBox())!;
  const target = (await done.boundingBox())!;
  await page.mouse.move(grip.x + 8, grip.y + 8);
  await page.mouse.down();
  await page.mouse.move(target.x + 60, target.y + target.height - 10, { steps: 6 });
  await page.mouse.up();
  await expect(done.getByRole('listitem')).toHaveCount(3);
  await expect(done.getByRole('listitem').last()).toContainText('Write Playwright tests');
});

test('command menu finds a project', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const input = page.getByRole('combobox', { name: 'Search commands' });
  await expect(input).toBeFocused();
  await input.fill('aura');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Aura Weather' })).toBeVisible();
});

test('visitors can draw on the page', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('button', { name: 'Draw on this page' }).click();
  await page.mouse.move(100, 300);
  await page.mouse.down();
  await page.mouse.move(220, 360, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByTestId('annotation-layer').locator('path')).toHaveCount(1);
  await page.getByRole('button', { name: 'Undo', exact: true }).last().click();
  await expect(page.getByTestId('annotation-layer').locator('path')).toHaveCount(0);
  await page.getByRole('button', { name: 'Done', exact: true }).click();
});
