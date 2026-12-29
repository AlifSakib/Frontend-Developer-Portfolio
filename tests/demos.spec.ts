import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';

async function drag(page: Page, from: Locator, to: { x: number; y: number }) {
  await from.scrollIntoViewIfNeeded();
  const box = (await from.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 8, y + 8, { steps: 2 });
  await page.mouse.move(to.x, to.y, { steps: 6 });
  await page.mouse.up();
}
const centre = async (l: Locator) => {
  const b = (await l.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

test.describe('flow builder', () => {
  test('runs the flow as it is drawn, and connecting "No" changes the result', async ({ page }) => {
    await page.goto('/');
    const flow = page.locator('#flow-builder');
    const send = flow.getByRole('button', { name: 'Send test message' });
    const log = flow.getByRole('log');

    await send.click();
    await expect(log).toContainText('Your parcel is on its way');

    await flow.getByRole('textbox', { name: 'Test message' }).fill('Hello there');
    await send.click();
    await expect(log).toContainText('nothing is connected to “No”');

    const agent = flow.getByRole('group', { name: 'Assign agent node' });
    const port = flow.getByRole('button', { name: /^Has word, no output/ });
    await port.scrollIntoViewIfNeeded();
    await drag(page, port, await centre(agent));
    await expect(port).toHaveAccessibleName(/connected to Assign agent/);

    await send.click();
    await expect(log).toContainText('Assigned to an agent');
  });

  test('can be wired with the keyboard', async ({ page }) => {
    await page.goto('/');
    const flow = page.locator('#flow-builder');
    const port = flow.getByRole('button', { name: /^Has word, no output/ });
    await port.focus();
    await page.keyboard.press('Enter');
    await flow.getByRole('button', { name: 'Connect to Assign agent' }).focus();
    await page.keyboard.press('Enter');
    await expect(port).toHaveAccessibleName(/connected to Assign agent/);
    await port.focus();
    await page.keyboard.press('Delete');
    await expect(port).toHaveAccessibleName(/not connected/);
  });
});

test('document editor adds, undoes and redoes marks', async ({ page }) => {
  await page.goto('/');
  const editor = page.locator('#document-editor');
  const doc = editor.getByTestId('document-page');
  await doc.scrollIntoViewIfNeeded();
  await expect(doc).toHaveAccessibleName(/3 marks/);

  for (const [i, tool] of ['Highlight', 'Pen', 'Box'].entries()) {
    await editor.getByRole('button', { name: tool }).click();
    const b = (await doc.boundingBox())!;
    await page.mouse.move(b.x + b.width * 0.2, b.y + b.height * 0.25);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.45, { steps: 5 });
    await page.mouse.up();
    await expect(doc).toHaveAccessibleName(new RegExp(`${4 + i} marks`));
  }
  await editor.getByRole('button', { name: 'Undo' }).click();
  await expect(doc).toHaveAccessibleName(/5 marks/);
  await editor.getByRole('button', { name: 'Redo' }).click();
  await expect(doc).toHaveAccessibleName(/6 marks/);
});

test('parcel tracking updates, pauses and takes bulk uploads', async ({ page }) => {
  await page.goto('/');
  const tracking = page.locator('#parcel-tracking');
  const list = tracking.getByRole('list', { name: 'Parcels' });
  await list.scrollIntoViewIfNeeded();
  const before = await list.innerHTML();
  await expect.poll(() => list.innerHTML()).not.toBe(before);

  await tracking.getByRole('button', { name: 'Pause updates' }).click();
  const paused = await list.innerHTML();
  await page.waitForTimeout(1500);
  expect(await list.innerHTML()).toBe(paused);

  await tracking.getByRole('button', { name: /Bulk add/ }).click();
  await expect(list.getByRole('listitem')).toHaveCount(10);
});

test('hero nodes can be dragged with a mouse', async ({ page, isMobile }) => {
  test.skip(isMobile, 'touch keeps scrolling the page');
  await page.goto('/');
  const node = page.getByTestId('hero-board').getByRole('link', { name: /Live tracking/ });
  const before = await centre(node);
  await drag(page, node, { x: before.x - 40, y: before.y - 90 });
  const after = await centre(node);
  expect(Math.abs(after.y - (before.y - 90))).toBeLessThan(6);
  // A drag must not count as a click on the link
  expect(new URL(page.url()).hash).toBe('');
});

test('toolbox shows where a tool was used', async ({ page }) => {
  await page.goto('/');
  const skills = page.locator('#skills');
  await skills.getByRole('button', { name: /^React Konva/ }).click();
  await expect(skills.getByRole('heading', { name: 'React Konva' })).toBeVisible();
  await expect(skills.getByText('FairPattern')).toBeVisible();
});
