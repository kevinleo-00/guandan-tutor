import { expect, test, type Page } from '@playwright/test';

const VIEWPORTS = [
  { name: 'phone', width: 360, height: 740 },
  { name: 'phone', width: 375, height: 740 },
  { name: 'desktop', width: 1280, height: 800 },
];

async function expectNoHorizontalScroll(page: Page) {
  // String expressions: the e2e tsconfig has no DOM types.
  const overflow = await page.evaluate<number>(
    'document.documentElement.scrollWidth - document.documentElement.clientWidth',
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

async function expectButtonsAtLeast44px(page: Page) {
  const buttons = page.locator('main button');
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const box = await buttons.nth(i).boundingBox();
    expect(box!.height, `height of button ${i}`).toBeGreaterThanOrEqual(44);
    expect(box!.width, `width of button ${i}`).toBeGreaterThanOrEqual(44);
  }
}

/** What identifies the current question in any language: the level and both rows' card counts. */
async function questionShape(page: Page) {
  const level = await page.locator('main .badge').first().textContent();
  return {
    level: level?.match(/[0-9JQKA]+$/)?.[0],
    table: await page
      .getByRole('region', { name: /On the table|桌上的牌/ })
      .getByRole('img')
      .count(),
    play: await page
      .getByRole('region', { name: /Your play|你的出牌/ })
      .getByRole('img')
      .count(),
  };
}

for (const viewport of VIEWPORTS) {
  test.describe(`on a ${viewport.width}px ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height }, locale: 'en-US' });

    test('grades each answer against the answer it shows', async ({ page }) => {
      await page.goto('./#/practice');
      await expect(page.getByRole('heading', { level: 1, name: 'Practice' })).toBeVisible();
      await expect(page).toHaveTitle('Practice - Guandan Tutor');
      await expect(page.getByText(/^Level: /)).toBeVisible();
      const score = page.getByTestId('score');
      await expect(score).toHaveText('0 / 0');
      await expectNoHorizontalScroll(page);

      const feedback = page.getByRole('status');
      let right = 0;
      for (let n = 1; n <= 6; n++) {
        const saidYes = n % 3 !== 0;
        await page.getByRole('button', { name: saidYes ? 'Yes' : 'No' }).click();
        const answer = await feedback.getByText(/^Answer: (yes|no)\b/).textContent();
        const correct = answer!.startsWith('Answer: yes') === saidYes;
        if (correct) right++;
        await expect(score).toHaveText(`${right} / ${n}`);
        await expect(
          feedback.getByText(correct ? 'Nice! 🎉' : "Almost - here's why", { exact: true }),
        ).toBeVisible();
        await expect(feedback.getByText(/^On the table: /)).toBeVisible();
        await expect(feedback.getByText(/^Your play: /)).toBeVisible();
        await expectNoHorizontalScroll(page);
        await expectButtonsAtLeast44px(page);
        const next = page.getByRole('button', { name: 'Next question' });
        await expect(next).toBeFocused();
        await next.click();
        await expect(page.getByRole('button', { name: 'Yes' })).toBeFocused();
      }
    });

    test('every card row stays on one line, 5-card rows included', async ({ page }) => {
      await page.goto('./#/practice');
      await expect(page.getByRole('heading', { level: 1, name: 'Practice' })).toBeVisible();
      const longest = new Set<number>();
      for (let n = 0; n < 60 && !longest.has(5); n++) {
        for (const name of ['On the table', 'Your play']) {
          const cards = page.getByRole('region', { name }).getByRole('img');
          const count = await cards.count();
          const tops = new Set<number>();
          for (let i = 0; i < count; i++)
            tops.add(Math.round((await cards.nth(i).boundingBox())!.y));
          expect(tops.size, `${name}: ${count} cards on one line`).toBe(1);
          longest.add(count);
        }
        await page.getByRole('button', { name: 'Yes' }).click();
        await page.getByRole('button', { name: 'Next question' }).click();
      }
      expect(longest.has(5)).toBe(true);
    });

    test('a card row has room for 10 overlapped cards, with the page padding of other pages', async ({
      page,
    }) => {
      await page.goto('./#/practice');
      await expect(page.getByRole('heading', { level: 1, name: 'Practice' })).toBeVisible();
      // Same 16px page padding as the other pages.
      expect(
        await page.evaluate<string>("getComputedStyle(document.querySelector('main')).paddingLeft"),
      ).toBe('16px');
      // 10 overlapped medium cards in a CardRow need 308px (28px padding + 10 x 28px visible).
      const row = page.getByRole('region', { name: 'On the table' }).getByRole('list');
      expect((await row.boundingBox())!.width).toBeGreaterThanOrEqual(308);
    });

    test('switching language keeps the current question and score', async ({ page }) => {
      await page.goto('./#/practice');
      await page.getByRole('button', { name: 'Yes' }).click();
      await page.getByRole('button', { name: 'Next question' }).click();
      const score = await page.getByTestId('score').textContent();
      const before = await questionShape(page);

      await page.getByRole('button', { name: '中文' }).click();
      await expect(page.getByRole('heading', { level: 1, name: '练习' })).toBeVisible();
      await expect(page).toHaveTitle('练习 - 掼蛋入门');
      await expect(page.getByText(/^本局级牌：/)).toBeVisible();
      await expect(page.getByTestId('score')).toHaveText(score!);
      expect(await questionShape(page)).toEqual(before);
      await expectNoHorizontalScroll(page);

      await page.getByRole('button', { name: '能', exact: true }).click();
      await expect(
        page.getByRole('status').getByText(/^(答对啦！🎉|差一点～看看为什么)$/),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: '下一题' })).toBeVisible();
      await expectNoHorizontalScroll(page);
    });

    test('links to the combinations and bombs lessons', async ({ page }) => {
      await page.goto('./#/practice');
      await page.getByRole('link', { name: 'Bombs', exact: true }).click();
      await expect(page).toHaveURL(/#\/lesson\/bombs$/);
      await page.goBack();
      await page.getByRole('link', { name: 'Combinations', exact: true }).click();
      await expect(page).toHaveURL(/#\/lesson\/combinations$/);
    });
  });
}
