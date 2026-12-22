import { expect, test } from '@playwright/test';
import { experience } from '../src/data/resume';

test('education on /resume says what resume.ts says', async ({ page }) => {
  await page.goto('/resume');
  const education = page.locator('section', { has: page.getByRole('heading', { name: 'Education' }) });
  for (const course of experience.filter((role) => role.points.length === 0)) {
    const entry = education.locator('article', { hasText: course.title });
    await expect(entry).toContainText(course.resumeBrief ?? course.brief);
  }
});

test('/resume prints as a plain white page without the navigation bar', async ({ page }) => {
  await page.goto('/resume');
  await expect(page.getByRole('navigation')).toBeVisible();

  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Work experience' })).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});
