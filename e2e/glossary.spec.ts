import { expect, test, type Page } from '@playwright/test';

const VIEWPORTS = [
  { name: 'phone', width: 360, height: 740 },
  { name: 'desktop', width: 1280, height: 800 },
];

async function expectNoHorizontalScroll(page: Page) {
  // String expressions: the e2e tsconfig has no DOM types.
  const overflow = await page.evaluate<number>(
    'document.documentElement.scrollWidth - document.documentElement.clientWidth',
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

for (const viewport of VIEWPORTS) {
  test.describe(`glossary on a ${viewport.width}px ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height }, locale: 'en-US' });

    test('opens from the nav in English and in Chinese', async ({ page }) => {
      await page.goto('./');
      await page.getByRole('navigation').getByRole('link', { name: 'Glossary' }).click();
      await expect(page).toHaveURL(/#\/glossary$/);
      await expect(page.getByRole('heading', { level: 1, name: 'Glossary' })).toBeVisible();
      await expect(page).toHaveTitle('Glossary - Guandan Tutor');
      await expect(page.getByRole('heading', { level: 2, name: 'Cards and levels' })).toBeVisible();
      await expect(
        page.getByRole('heading', { level: 3, name: 'Wild card · 逢人配' }),
      ).toBeVisible();
      await expect(page.getByText(/A hearts level card \(红桃级牌\)/)).toBeVisible();
      await expectNoHorizontalScroll(page);

      await page.getByRole('button', { name: '中文' }).click();
      await page.getByRole('navigation').getByRole('link', { name: '课程' }).click();
      await page.getByRole('navigation').getByRole('link', { name: '术语表' }).click();
      await expect(page).toHaveURL(/#\/glossary$/);
      await expect(page.getByRole('heading', { level: 1, name: '术语表' })).toBeVisible();
      await expect(page).toHaveTitle('术语表 - 掼蛋入门');
      await expect(page.getByRole('heading', { level: 2, name: '牌与级' })).toBeVisible();
      await expect(
        page.getByRole('heading', { level: 3, name: '逢人配 · Wild card' }),
      ).toBeVisible();
      await expect(page.getByText('红桃级牌就是逢人配', { exact: false })).toBeVisible();
      await expect(page.getByRole('heading', { level: 3, name: '搭档 · Partner' })).toBeVisible();
      await expectNoHorizontalScroll(page);
    });
  });
}
