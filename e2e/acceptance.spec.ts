import { expect, test, type Page } from '@playwright/test';

const VIEWPORTS = [
  { name: 'phone', width: 360, height: 780 },
  { name: 'desktop', width: 1280, height: 800 },
];

const LOCALES = [
  {
    id: 'en',
    browser: 'en-US',
    start: 'Start learning',
    check: 'Check',
    yes: 'Yes',
    no: 'No',
    nextQuestion: 'Next question',
    glossary: 'Glossary',
    nav: 'Main',
    lessonNav: 'Lesson navigation',
  },
  {
    id: 'zh',
    browser: 'zh-CN',
    start: '开始学习',
    check: '提交',
    yes: '能',
    no: '不能',
    nextQuestion: '下一题',
    glossary: '术语表',
    nav: '主导航',
    lessonNav: '课程导航',
  },
] as const;

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate<number>(
    'document.documentElement.scrollWidth - document.documentElement.clientWidth',
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

/** Visible text, minus card faces and the other language's tagged runs. */
async function visibleText(page: Page, locale: 'en' | 'zh') {
  // String expression: the e2e tsconfig has no DOM types.
  const skipLang = JSON.stringify(locale === 'zh' ? 'en' : 'zh-CN');
  return page.evaluate<string>(`(() => {
    const skipLang = ${skipLang};
    const parts = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const el = node.parentElement;
      const value = node.textContent || '';
      node = walker.nextNode();
      if (!el || !value.trim()) continue;
      if (el.closest('[role="img"]')) continue;
      if (el.closest('[lang="' + skipLang + '"]')) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      parts.push(value);
    }
    return parts.join('\\n');
  })()`);
}

async function expectNoLanguageLeak(page: Page, locale: 'en' | 'zh') {
  const text = await visibleText(page, locale);
  if (locale === 'zh') {
    const runs = text.match(/[A-Za-z]{3,}/g) ?? [];
    // Rank labels such as QQKKAA are card ranks, not English UI. JOKER is a card face word.
    const leaked = runs.filter((run) => run !== 'JOKER' && !/^[AKQJ]+$/.test(run));
    expect(leaked, text).toEqual([]);
  } else {
    expect(text.match(/[㐀-鿿]/g) ?? [], text).toEqual([]);
  }
}

for (const viewport of VIEWPORTS) {
  for (const locale of LOCALES) {
    test.describe(`acceptance in ${locale.id} at ${viewport.width}px`, () => {
      test.use({
        viewport: { width: viewport.width, height: viewport.height },
        locale: locale.browser,
      });

      test('walks the course, practice and glossary', async ({ page }) => {
        // Nine lazy lessons, two practice answers and the glossary. 30s is not enough.
        test.setTimeout(120_000);
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
          if (message.type() === 'error') errors.push(message.text());
        });

        await page.goto('./');
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expectNoHorizontalScroll(page);
        await expectNoLanguageLeak(page, locale.id);

        await page.getByRole('link', { name: locale.start }).click();
        // The hash updates before the lazy lesson paints, so wait for a new heading each time.
        let previousHeading = '';
        for (let lesson = 1; lesson <= 9; lesson++) {
          await expect(page).toHaveURL(/#\/lesson\//);
          const heading = page.getByRole('heading', { level: 1 });
          if (previousHeading) await expect(heading).not.toHaveText(previousHeading);
          await expect(heading).toBeVisible();
          await expectNoHorizontalScroll(page);
          await expectNoLanguageLeak(page, locale.id);

          const quiz = page.locator('main form').first();
          const radio = quiz.getByRole('radio').first();
          await expect(radio).toBeEnabled();
          await radio.check();
          await quiz.getByRole('button', { name: locale.check }).click();
          await expect(quiz.getByRole('status')).not.toBeEmpty();
          previousHeading = (await heading.textContent()) ?? '';

          await page
            .getByRole('navigation', { name: locale.lessonNav })
            .getByRole('link')
            .last()
            .click();
        }

        await expect(page).toHaveURL(/#\/practice$/);
        await expectNoHorizontalScroll(page);
        await expectNoLanguageLeak(page, locale.id);
        for (const answer of [locale.yes, locale.no]) {
          await page.getByRole('button', { name: answer, exact: true }).click();
          await expect(page.getByRole('status')).not.toBeEmpty();
          await expectNoHorizontalScroll(page);
          await page.getByRole('button', { name: locale.nextQuestion }).click();
        }

        await page
          .getByRole('navigation', { name: locale.nav })
          .getByRole('link', { name: locale.glossary })
          .click();
        await expect(page).toHaveURL(/#\/glossary$/);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expectNoHorizontalScroll(page);
        await expectNoLanguageLeak(page, locale.id);

        expect(errors).toEqual([]);
      });
    });
  }
}
