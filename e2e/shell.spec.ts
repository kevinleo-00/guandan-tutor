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

async function expectTouchTargets(page: Page) {
  const targets = page.locator('header a, header button, main a');
  const count = await targets.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const box = await targets.nth(i).boundingBox();
    expect(box, `target ${i}`).not.toBeNull();
    expect(box!.height, `height of target ${i}`).toBeGreaterThanOrEqual(44);
  }
}

for (const viewport of VIEWPORTS) {
  test.describe(`on a ${viewport.width}px ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height }, locale: 'en-US' });

    test('the header, home and not-found pages fit and have 44px targets', async ({ page }) => {
      await page.goto('./');
      await expect(page.getByRole('heading', { level: 1, name: 'Guandan Tutor' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Start learning' })).toBeVisible();
      await expectNoHorizontalScroll(page);
      await expectTouchTargets(page);

      await page.goto('./#/no-such-page');
      await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
      await expectNoHorizontalScroll(page);
      await expectTouchTargets(page);
      await page.getByRole('link', { name: 'Back to home' }).click();
      await expect(page).toHaveURL(/#\/$/);
    });

    test('switching language persists across reloads', async ({ page }) => {
      await page.goto('./');
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page).toHaveTitle('Learn Guandan from zero - Guandan Tutor');

      await page.getByRole('button', { name: '中文' }).click();
      await expect(page.getByRole('heading', { level: 1, name: '掼蛋入门' })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
      await expect(page).toHaveTitle('从零学掼蛋 - 掼蛋入门');
      await expectNoHorizontalScroll(page);

      await page.reload();
      await expect(page.getByRole('heading', { level: 1, name: '掼蛋入门' })).toBeVisible();
      await expect(page.getByRole('button', { name: '中文' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      await page.getByRole('button', { name: 'English' }).click();
      await page.reload();
      await expect(page.getByRole('heading', { level: 1, name: 'Guandan Tutor' })).toBeVisible();
    });

    test('switching language keeps the route and the scroll position', async ({ page }) => {
      await page.goto('./');
      await page.evaluate('window.scrollTo(0, 300)');
      const before = await page.evaluate<number>('window.scrollY');
      expect(before).toBeGreaterThan(0);

      await page.getByRole('button', { name: '中文' }).click();
      await expect(page.getByRole('link', { name: '开始学习' })).toBeAttached();
      expect(await page.evaluate<number>('window.scrollY')).toBe(before);

      await page.goto('./#/glossary');
      await page.getByRole('button', { name: 'English' }).click();
      await expect(page).toHaveURL(/#\/glossary$/);
      await expect(page.getByRole('link', { name: 'Glossary' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    });

    test('anchored content clears the sticky header', async ({ page }) => {
      await page.goto('./');
      const aligned = await page.evaluate<boolean>(
        `(() => {
          const header = document.querySelector('header').getBoundingClientRect().height;
          const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
          return Math.abs(pad - header) < 1;
        })()`,
      );
      expect(aligned).toBe(true);
    });

    test('a route change scrolls to the top and focuses the new page', async ({ page }) => {
      await page.goto('./');
      await page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)');
      expect(await page.evaluate<number>('window.scrollY')).toBeGreaterThan(0);

      await page.getByRole('link', { name: /Winning the match/ }).click();
      await expect(page).toHaveURL(/#\/lesson\/winning-the-match$/);
      await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
      expect(await page.evaluate<number>('window.scrollY')).toBe(0);
    });

    test('a skip link moves keyboard focus to the page content', async ({ page }) => {
      await page.goto('./#/practice');
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: 'Skip to content' });
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/#\/practice$/);
      await expect(page.getByRole('heading', { level: 1, name: 'Practice' })).toBeFocused();
    });

    test('the nav reaches every section', async ({ page }) => {
      await page.goto('./');
      const nav = page.getByRole('navigation');
      await nav.getByRole('link', { name: 'Practice' }).click();
      await expect(page).toHaveURL(/#\/practice$/);
      await nav.getByRole('link', { name: 'Glossary' }).click();
      await expect(page).toHaveURL(/#\/glossary$/);
      await nav.getByRole('link', { name: 'Lessons' }).click();
      await page.getByRole('link', { name: /The table and teams/ }).click();
      await expect(page).toHaveURL(/#\/lesson\/table-and-teams$/);
      await expect(nav.getByRole('link', { name: 'Lessons' })).toHaveAttribute(
        'aria-current',
        'true',
      );
      await page.getByRole('link', { name: 'Guandan Tutor' }).click();
      await expect(page).toHaveURL(/#\/$/);
    });
  });
}

test.describe('first visit language', () => {
  test.describe('with a zh-CN browser', () => {
    test.use({ locale: 'zh-CN' });
    test('opens in Chinese', async ({ page }) => {
      await page.goto('./');
      await expect(page.getByRole('heading', { level: 1, name: '掼蛋入门' })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
      await expect(page.getByRole('button', { name: '中文' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });
  });

  test.describe('with an en-US browser', () => {
    test.use({ locale: 'en-US' });
    test('opens in English', async ({ page }) => {
      await page.goto('./');
      await expect(page.getByRole('heading', { level: 1, name: 'Guandan Tutor' })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    });
  });
});
