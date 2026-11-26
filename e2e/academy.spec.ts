import { expect, test } from '@playwright/test';

test('opens a service, studies and bookmarks it, answers and persists progress', async ({ page }) => {
  await page.goto('/services');
  await page.getByRole('textbox', { name: 'Search lessons' }).fill('Elastic Block Store');
  await page.getByRole('link', { name: /Amazon Elastic Block Store/ }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Elastic Block Store');
  await page.getByRole('button', { name: 'Mark lesson studied' }).click();
  await page.getByRole('link', { name: 'Recall card' }).click();
  await page.getByRole('button', { name: 'Bookmark card' }).click();
  await page.getByRole('button', { name: /Click to reveal/ }).click();
  await page.getByRole('button', { name: 'Unsure', exact: true }).click();
  await page.goto('/practice?question=recall-ebs');
  await page.getByRole('radio', { name: /Amazon Elastic Block Store/ }).check();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Correct!', { exact: true })).toBeVisible();
  await page.reload();
  await page.goto('/learn/ebs');
  await expect(page.getByRole('button', { name: 'Unmark studied' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove bookmark' })).toBeVisible();
});

test('flags, resumes and submits a weighted mock', async ({ page }) => {
  await page.goto('/mocks');
  await page.getByRole('button', { name: 'Start mock 1' }).click();
  await page.getByRole('button', { name: 'Flag for review' }).click();
  await page.getByRole('button', { name: 'Next question' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Question 2 of 65' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Question 1: Unanswered, flagged' })).toBeVisible();
  await page.getByRole('button', { name: 'Submit mock' }).click();
  await page.getByRole('button', { name: 'Confirm submission' }).click();
  await expect(page.getByRole('heading', { name: '0 of 50 scored correct' })).toBeVisible();
  await expect(page.getByText(/AWS's official scaled score/)).toBeVisible();
});

test('mobile navigation, city recall and the playable architecture lab', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('link', { name: 'Memory City', exact: true }).click();
  await page.getByRole('button', { name: 'Hide labels' }).click();
  await expect(page.getByRole('button', { name: 'Show labels' })).toBeVisible();
  await page.goto('/playground');
  await page.getByRole('button', { name: /Traffic & autoscaling/ }).click();
  const traffic = page.getByRole('slider', { name: /Incoming traffic/ });
  await traffic.focus();
  await traffic.press('End');
  await expect(page.getByText(/8 healthy instances/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('production assets support offline visited and deep routes', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.goto('/learn/cloudtrail');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('CloudTrail');
});

test('settings save, export and re-import a valid progress file', async ({ page }) => {
  await page.goto('/settings');
  await page.getByLabel('Minutes per day').fill('75');
  await page.getByRole('button', { name: 'Save schedule' }).click();
  await expect(page.getByText('Study schedule saved.')).toBeVisible();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export progress' }).click();
  const file = await (await downloading).path();
  expect(file).toBeTruthy();
  await page.getByLabel('Minutes per day').fill('90');
  await page.getByRole('button', { name: 'Save schedule' }).click();
  await page.locator('input[type=file]').setInputFiles(file!);
  await page.getByRole('button', { name: 'Replace progress' }).click();
  await expect(page.getByLabel('Minutes per day')).toHaveValue('75');
});
