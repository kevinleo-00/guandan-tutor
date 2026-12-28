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

    test('after a right answer by keyboard, focus shows on the question', async ({ page }) => {
      await page.goto('./#/lesson/table-and-teams');
      const quiz = page.locator('form').first();
      await quiz.getByRole('radio', { name: 'Opposite you' }).focus();
      await page.keyboard.press('Space');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      const question = quiz.getByText('Where does your partner sit?');
      await expect(question).toBeFocused();
      // String expression: the e2e tsconfig has no DOM types.
      const outline = await page.evaluate<string>(
        'getComputedStyle(document.activeElement).outlineStyle',
      );
      expect(outline).not.toBe('none');
    });

    test('the seating diagram puts partners opposite each other', async ({ page }) => {
      await page.goto('./#/lesson/table-and-teams');
      const table = page.getByRole('figure', { name: 'Seating at the table' });
      const seat = async (name: string, nth = 0) => {
        const box = await table
          .getByRole('listitem')
          .filter({ hasText: name })
          .nth(nth)
          .boundingBox();
        return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
      };
      const you = await seat('You');
      const partner = await seat('Partner');
      const left = await seat('Opponent', 0);
      const right = await seat('Opponent', 1);
      expect(Math.abs(partner.x - you.x)).toBeLessThan(1);
      expect(partner.y).toBeLessThan(you.y);
      expect(Math.abs(left.y - right.y)).toBeLessThan(1);
      expect(left.x).toBeLessThan(you.x);
      expect(right.x).toBeGreaterThan(you.x);
    });

    test('an unanswered quiz has even space above and below', async ({ page }) => {
      await page.goto('./#/lesson/table-and-teams');
      const quiz = page.locator('form').first();
      const form = (await quiz.boundingBox())!;
      const badge = (await quiz.getByText('Quiz', { exact: true }).boundingBox())!;
      const check = (await quiz.getByRole('button', { name: 'Check' }).boundingBox())!;
      const above = badge.y - form.y;
      const below = form.y + form.height - (check.y + check.height);
      expect(Math.abs(above - below)).toBeLessThan(1);
    });

    test('every card row stays on one line without sideways scroll', async ({ page }) => {
      // The bombs lesson has the longest example (10 cards) and a 5-card quiz.
      await page.goto('./#/lesson/bombs');
      const rows = page.locator('ul[data-overlap]');
      const ten = rows.filter({ has: page.locator('li:nth-child(10)') });
      await expect(ten).toHaveCount(1);
      // 10 medium cards fit spread out from 720px up, and overlap onto one line at 360px.
      await expect(ten).toHaveAttribute('data-overlap', viewport.width >= 720 ? 'false' : 'true');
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

/** Answers every quiz in lesson 1 (The table and teams) correctly. */
async function completeLessonOne(page: Page) {
  await page.goto('./#/lesson/table-and-teams');
  const answers = ['Opposite you', '2', 'Empty your hand early'];
  const forms = page.locator('form');
  for (let i = 0; i < answers.length; i++) {
    const form = forms.nth(i);
    await form.getByRole('radio', { name: answers[i] }).first().check();
    await form.getByRole('button', { name: 'Check' }).click();
    await expect(form.getByRole('status')).toContainText('Nice!');
  }
}

test.describe('completing a lesson on a phone', () => {
  test.use({ viewport: { width: 360, height: 740 }, locale: 'en-US' });

  test('shows the toast at the top, clear of the Next button, with confetti', async ({ page }) => {
    await completeLessonOne(page);
    const toast = page.getByText('Lesson complete!');
    await expect(toast).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(1);
    const box = (await toast.boundingBox())!;
    expect(box.y + box.height).toBeLessThan(740 / 2);
    await page.getByRole('link', { name: /^Next: / }).click();
    await expect(page).toHaveURL(/#\/lesson\/cards-and-strength$/);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('shows the toast but no confetti', async ({ page }) => {
      await completeLessonOne(page);
      await expect(page.getByText('Lesson complete!')).toBeVisible();
      await page.waitForTimeout(500);
      await expect(page.locator('canvas')).toHaveCount(0);
    });
  });
});

for (const viewport of VIEWPORTS) {
  test.describe(`completing a lesson on a ${viewport.width}px ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height }, locale: 'en-US' });

    test('the toast sits below the header and leaves its controls clickable', async ({ page }) => {
      await completeLessonOne(page);
      const toast = page.getByText('Lesson complete!').locator('..');
      await expect(toast).toBeVisible();
      const header = (await page.getByRole('banner').boundingBox())!;
      const box = (await toast.boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(header.y + header.height);

      // Short timeouts: the toast is up for 5 seconds, and a covered control fails the click.
      await page.getByRole('button', { name: '中文' }).click({ timeout: 1500 });
      await expect(page.getByText('本课完成！')).toBeVisible();
      await page.getByRole('button', { name: 'English' }).click({ timeout: 1500 });
      const nav = page.getByRole('navigation', { name: 'Main' });
      await nav.getByRole('link', { name: 'Glossary' }).click({ timeout: 1500 });
      await expect(page).toHaveURL(/#\/glossary$/);
    });
  });
}

test('a tall lesson opens scrolled to the top', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)');
  expect(await page.evaluate<number>('window.scrollY')).toBeGreaterThan(0);
  await page.getByRole('link', { name: 'Bombs' }).click();
  await expect(page).toHaveURL(/#\/lesson\/bombs$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Bombs' })).toBeFocused();
  expect(await page.evaluate<number>('window.scrollY')).toBe(0);
  expect(await page.evaluate<number>('document.documentElement.scrollHeight')).toBeGreaterThan(800);
});

test('the last lesson leads on to Practice', async ({ page }) => {
  await page.goto('./#/lesson/winning-the-match');
  await page.getByRole('link', { name: 'Next: Practice' }).click();
  await expect(page).toHaveURL(/#\/practice$/);
});

test('an unknown lesson shows the not-found page', async ({ page }) => {
  await page.goto('./#/lesson/no-such-lesson');
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
});
