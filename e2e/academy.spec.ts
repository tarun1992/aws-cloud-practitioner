import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const hub = '/certifications/clf-c02';

test('opens a service, studies and bookmarks it, answers and persists progress', async ({ page }) => {
  await page.goto('/aws/services');
  await page.getByRole('textbox', { name: 'Search lessons' }).fill('Elastic Block Store');
  await page.getByRole('link', { name: /Amazon Elastic Block Store/ }).first().click();
  await expect(page).toHaveURL(/\/aws\/services\/ebs$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Elastic Block Store');
  await page.getByRole('button', { name: 'Mark lesson studied' }).click();
  await page.getByRole('link', { name: 'Recall card' }).click();
  await page.getByRole('button', { name: 'Bookmark card' }).click();
  await page.getByRole('button', { name: /Click to reveal/ }).click();
  await page.getByRole('button', { name: 'Unsure', exact: true }).click();
  await page.goto(`${hub}/practice?question=recall-ebs`);
  await page.getByRole('radio', { name: /Amazon Elastic Block Store/ }).check();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Correct!', { exact: true })).toBeVisible();
  await page.reload();
  await page.goto('/aws/services/ebs');
  await expect(page.getByRole('button', { name: 'Unmark studied' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove bookmark' })).toBeVisible();
});

test('flags, resumes and submits a weighted mock', async ({ page }) => {
  await page.goto(`${hub}/mocks`);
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
  await expect(page).toHaveURL(/\/memory-city$/);
  const labels = page.getByRole('button', { name: 'Hide labels' });
  await labels.click();
  await expect(labels).toHaveAttribute('aria-pressed', 'true');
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
  await page.goto('/aws/services/cloudtrail');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('CloudTrail');
});

test('settings save, export and re-import a valid progress file', async ({ page }) => {
  await page.goto('/settings');
  const clf = page.getByRole('form', { name: 'Exam schedule · CLF-C02' });
  await clf.getByLabel('Minutes per day').fill('75');
  await clf.getByRole('button', { name: 'Save schedule' }).click();
  await expect(clf.getByText('Study schedule saved.')).toBeVisible();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export progress' }).click();
  const file = await (await downloading).path();
  expect(file).toBeTruthy();
  await clf.getByLabel('Minutes per day').fill('90');
  await clf.getByRole('button', { name: 'Save schedule' }).click();
  await page.locator('input[type=file]').setInputFiles(file!);
  await page.getByRole('button', { name: 'Replace progress' }).click();
  await expect(clf.getByLabel('Minutes per day')).toHaveValue('75');
});

test('serves prerendered, indexable HTML with SEO metadata and breadcrumbs', async ({ page, request }) => {
  const html = await (await request.get('/aws/services/s3/')).text();
  expect(html).toContain('<h1');
  expect(html).toMatch(/<title>Amazon S3 Explained Visually \| Grokpath<\/title>/);
  expect(html).toMatch(/<link rel="canonical" href="[^"]*\/aws\/services\/s3\/">/);
  expect(html).toContain('"@type":"BreadcrumbList"');
  expect(html).toContain('"@type":"LearningResource"');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/certifications/clf-c02/</loc>');
  expect(sitemap).not.toContain('/settings/');
  await page.goto('/aws/services/s3');
  const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(crumbs.getByRole('link', { name: 'AWS services' })).toBeVisible();
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Amazon S3');
});

test('plays a tutorial chapter: guardrails, live metrics and a badge', async ({ page }) => {
  await page.goto('/tutorials/genai-cafe/responsible-ai');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Fair brews');
  for (const name of ['Denied topics', 'Sensitive information filter', 'Content filters', 'Contextual grounding check']) {
    await page.getByRole('button', { name }).click();
  }
  await expect(page.getByText('All policies on: the reply is now safe to show customers.')).toBeVisible();
  await expect(page.getByText('{PHONE}')).toBeVisible();
  await page.getByRole('button', { name: 'Earn the Fair Trade badge' }).click();
  await expect(page.getByText('You earned the')).toBeVisible();
  await page.goto('/tutorials/genai-cafe/ai-ml-basics');
  await expect(page.getByRole('table', { name: /Confusion matrix/ })).toContainText('true positives');
  await page.goto('/tutorials/genai-cafe');
  await expect(page.getByText('1/5 badges')).toBeVisible();
});

const auditPages = [
  '/tutorials', '/tutorials/genai-cafe', '/tutorials/genai-cafe/ai-ml-basics', '/tutorials/genai-cafe/genai-building-blocks',
  '/tutorials/genai-cafe/prompts-rag-agents', '/tutorials/genai-cafe/responsible-ai', '/tutorials/genai-cafe/security-governance',
  '/certifications/aif-c01', '/certifications/aif-c01/domain/3', '/concepts/rag', '/aws/services/bedrock',
  '/', '/certifications', hub, `${hub}/domain/2`, `${hub}/practice`, `${hub}/mocks`, `${hub}/flashcards`, `${hub}/games`,
  `${hub}/revision`, `${hub}/cheat-sheets`, `${hub}/planner`, '/aws/services', '/aws/services/s3', '/concepts/shared-responsibility',
  '/compare', '/compare/ec2-lambda-fargate', '/memory-city', '/playground', '/settings',
];
for (const theme of ['dark', 'light'] as const) {
  test(`has no WCAG 2.2 AA violations (${theme} theme)`, async ({ page }) => {
    test.setTimeout(360_000);
    if (theme === 'light') await page.addInitScript(() => localStorage.setItem('grokpath', JSON.stringify({
      version: 2, theme: 'light', focus: false, studied: [], bookmarks: [], cards: {}, certs: {},
    })));
    const failures: string[] = [];
    for (const path of auditPages) {
      await page.goto(path);
      await page.locator('main h1').first().waitFor();
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      for (const v of violations) failures.push(`${path} · ${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    }
    expect(failures, failures.join('\n')).toEqual([]);
  });
}
