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
  test.describe(`on a ${viewport.width}px ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height }, locale: 'en-US' });

    test('read lesson 1, go on to lesson 2 and switch language mid-lesson', async ({ page }) => {
      await page.goto('./');
      await page.getByRole('link', { name: 'Start learning' }).click();
      await expect(page).toHaveURL(/#\/lesson\/table-and-teams$/);
      await expect(
        page.getByRole('heading', { level: 1, name: 'The table and teams' }),
      ).toBeFocused();
      await expect(page.getByText('Lesson 1 of 9')).toBeVisible();
      await expect(page.getByRole('figure', { name: 'Seating at the table' })).toBeVisible();
      await expectNoHorizontalScroll(page);

      const lessonNav = page.getByRole('navigation', { name: 'Lesson navigation' });
      await lessonNav.scrollIntoViewIfNeeded();
      await lessonNav.getByRole('link', { name: 'Next: Cards and their strength' }).click();
      await expect(page).toHaveURL(/#\/lesson\/cards-and-strength$/);
      await expect(
        page.getByRole('heading', { level: 1, name: 'Cards and their strength' }),
      ).toBeFocused();
      expect(await page.evaluate<number>('window.scrollY')).toBe(0);
      await expect(page).toHaveTitle('Cards and their strength - Guandan Tutor');

      await page.evaluate('window.scrollTo(0, 600)');
      await page.getByRole('button', { name: '中文' }).click();
      await expect(page).toHaveURL(/#\/lesson\/cards-and-strength$/);
      await expect(page.getByRole('heading', { level: 1, name: '牌与大小' })).toBeAttached();
      await expect(page.getByText('第2课，共9课')).toBeAttached();
      await expect(page).toHaveTitle('牌与大小 - 掼蛋入门');
      await expectNoHorizontalScroll(page);
    });

    test('a quiz grades, explains and can be retried', async ({ page }) => {
      await page.goto('./#/lesson/table-and-teams');
      const quiz = page.locator('form').filter({
        has: page.getByRole('radiogroup', { name: 'Where does your partner sit?' }),
      });
      await quiz.getByRole('radio', { name: 'Next to you, on your left' }).check();
      await quiz.getByRole('button', { name: 'Check' }).click();
      await expect(quiz.getByRole('status')).toContainText("Almost - here's why");
      await expect(quiz.getByRole('button', { name: 'Try again' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(quiz.getByRole('radio', { name: 'Next to you, on your left' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await quiz.getByRole('button', { name: 'Check' }).click();
      await expect(quiz.getByRole('status')).toContainText('Nice!');
    });

    test('every card row stays on one line without sideways scroll', async ({ page }) => {
      // The bombs lesson has the longest example (10 cards) and a 5-card quiz.
      await page.goto('./#/lesson/bombs');
      const rows = page.locator('ul[data-overlap]');
      await expect(rows.filter({ has: page.locator('li:nth-child(10)') })).toHaveCount(1);
      const count = await rows.count();
      for (let i = 0; i < count; i++) {
        const cards = rows.nth(i).getByRole('img');
        const first = await cards.first().boundingBox();
        const last = await cards.last().boundingBox();
        expect(last!.y, `row ${i}`).toBe(first!.y);
      }
      await expectNoHorizontalScroll(page);
    });
  });
}

test('the last lesson leads on to Practice', async ({ page }) => {
  await page.goto('./#/lesson/winning-the-match');
  await page.getByRole('link', { name: 'Next: Practice' }).click();
  await expect(page).toHaveURL(/#\/practice$/);
});

test('an unknown lesson shows the not-found page', async ({ page }) => {
  await page.goto('./#/lesson/no-such-lesson');
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
});
