import { expect, test, type Page } from '@playwright/test';

/** Fails the test on any console error or uncaught page error. */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

const PAGES = [
  { hash: '#/', en: 'Guandan Tutor', zh: '掼蛋入门' },
  { hash: '#/lesson/table-and-teams', en: 'The table and teams', zh: '牌桌与队伍' },
  { hash: '#/practice', en: 'Practice', zh: '练习' },
  { hash: '#/glossary', en: 'Glossary', zh: '术语表' },
  { hash: '#/this-page-does-not-exist', en: 'Page not found', zh: '页面不存在' },
];

test.describe('smoke', () => {
  for (const { hash, en } of PAGES) {
    test(`loads ${hash} with no console errors`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`./${hash}`);
      await expect(page.getByRole('heading', { level: 1, name: en })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      expect(errors).toEqual([]);
    });
  }

  test('shows every page in Chinese after the language is set', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('./');
    await page.evaluate(() => localStorage.setItem('guandan-tutor.locale', 'zh'));
    for (const { hash, zh } of PAGES) {
      await page.goto(`./${hash}`);
      await page.reload();
      await expect(page.getByRole('heading', { level: 1, name: zh })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    }
    expect(errors).toEqual([]);
  });

  test.describe('with a Chinese browser', () => {
    test.use({ locale: 'zh-CN' });

    test('opens in Chinese with no stored choice', async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto('./');
      await expect(page.getByRole('heading', { level: 1, name: '掼蛋入门' })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
      expect(errors).toEqual([]);
    });
  });
});
