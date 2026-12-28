import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LanguageSwitch } from '../app/LanguageSwitch';
import { GLOSSARY, GLOSSARY_GROUPS } from '../content/glossary';
import { LocaleProvider, type Locale } from '../i18n';
import { GlossaryPage } from './GlossaryPage';

function renderGlossary(locale: Locale = 'en') {
  return render(
    <LocaleProvider initial={locale}>
      <LanguageSwitch />
      <GlossaryPage />
    </LocaleProvider>,
  );
}

/** The list of terms under a section heading (labelled by it). */
function sectionList(name: string) {
  return screen.getByRole('list', { name });
}

describe('GlossaryPage', () => {
  it('shows every entry in English mode as "English · 中文" with the English definition', () => {
    renderGlossary('en');
    expect(screen.getByRole('heading', { level: 1, name: 'Glossary' })).toBeInTheDocument();
    for (const { group, title } of GLOSSARY_GROUPS) {
      expect(screen.getByRole('heading', { level: 2, name: title.en })).toBeInTheDocument();
      const items = within(sectionList(title.en)).getAllByRole('listitem');
      const entries = GLOSSARY.filter((entry) => entry.group === group);
      expect(items).toHaveLength(entries.length);
      entries.forEach((entry, i) => {
        expect(
          within(items[i]!).getByRole('heading', { level: 3, name: `${entry.en} · ${entry.zh}` }),
        ).toBeInTheDocument();
        expect(items[i]).toHaveTextContent(entry.definition.en);
      });
    }
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(GLOSSARY.length);
  });

  it('shows every entry in Chinese mode as "中文 · English" with the Chinese definition', () => {
    renderGlossary('zh');
    expect(screen.getByRole('heading', { level: 1, name: '术语表' })).toBeInTheDocument();
    for (const { group, title } of GLOSSARY_GROUPS) {
      const items = within(sectionList(title.zh)).getAllByRole('listitem');
      const entries = GLOSSARY.filter((entry) => entry.group === group);
      expect(items).toHaveLength(entries.length);
      entries.forEach((entry, i) => {
        expect(
          within(items[i]!).getByRole('heading', { level: 3, name: `${entry.zh} · ${entry.en}` }),
        ).toBeInTheDocument();
        expect(items[i]).toHaveTextContent(entry.definition.zh);
      });
    }
  });

  it('marks the other-language name with its own lang so screen readers use the right voice', () => {
    renderGlossary('en');
    const wild = screen.getByRole('heading', { level: 3, name: 'Wild card · 逢人配' });
    expect(within(wild).getByText('逢人配')).toHaveAttribute('lang', 'zh-CN');

    renderGlossary('zh');
    const zhWild = screen.getByRole('heading', { level: 3, name: '逢人配 · Wild card' });
    expect(within(zhWild).getByText('Wild card')).toHaveAttribute('lang', 'en');
  });

  it('keeps a Chinese term inside an English definition on one line', () => {
    renderGlossary('en');
    const term = screen.getByText('红桃级牌');
    expect(term).toHaveAttribute('lang', 'zh-CN');
    expect(term).toHaveClass('whitespace-nowrap');
  });

  it('lists every section in a table of contents', () => {
    renderGlossary('en');
    const toc = screen.getByRole('navigation', { name: 'On this page' });
    expect(
      within(toc)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(GLOSSARY_GROUPS.map(({ title }) => title.en));

    renderGlossary('zh');
    expect(
      within(screen.getByRole('navigation', { name: '本页目录' }))
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(GLOSSARY_GROUPS.map(({ title }) => title.zh));
  });

  it('marks Chinese text inside English definitions as zh-CN', () => {
    renderGlossary('en');
    const wild = screen.getByRole('heading', { level: 3, name: 'Wild card · 逢人配' });
    const row = wild.closest('li')!;
    expect(within(row).getByText('红桃级牌')).toHaveAttribute('lang', 'zh-CN');
    expect(row).toHaveTextContent('A hearts level card (红桃级牌); there are two.');
  });

  it('keeps the intro no larger than the definitions', () => {
    renderGlossary('en');
    const intro = screen.getByText(/Every Guandan word/);
    expect(intro).not.toHaveClass('text-lg');
    const row = screen
      .getByRole('heading', { level: 3, name: 'Wild card · 逢人配' })
      .closest('li')!;
    expect(row.querySelector('p')).toHaveClass('text-base');
  });

  it('re-renders in the other language and sets a localized document title', async () => {
    renderGlossary('en');
    expect(document.title).toBe('Glossary - Guandan Tutor');
    await userEvent.click(screen.getByRole('button', { name: '中文' }));
    expect(screen.getByRole('heading', { level: 1, name: '术语表' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: '逢人配 · Wild card' }),
    ).toBeInTheDocument();
    expect(document.title).toBe('术语表 - 掼蛋入门');
  });
});
