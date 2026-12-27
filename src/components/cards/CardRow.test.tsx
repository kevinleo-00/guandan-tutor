import { render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it } from 'vitest';
import { LocaleProvider, type Locale } from '../../i18n';
import { CardRow } from './CardRow';

function renderRow(props: ComponentProps<typeof CardRow>, locale: Locale = 'en') {
  return render(
    <LocaleProvider initial={locale}>
      <CardRow {...props} />
    </LocaleProvider>,
  );
}

describe('CardRow', () => {
  it('draws every card in order as a list, duplicates included', () => {
    renderRow({ cards: ['H5', 'H5', 'BJ'] });
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(screen.getAllByRole('img').map((el) => el.getAttribute('aria-label'))).toEqual([
      '5 of hearts',
      '5 of hearts',
      'Big joker',
    ]);
  });

  it('passes the level on so the wild card is marked', () => {
    renderRow({ cards: ['H3', 'S3', 'H4'], level: '3' }, 'zh');
    expect(screen.getAllByRole('img').map((el) => el.getAttribute('aria-label'))).toEqual([
      '红桃3，级牌，逢人配',
      '黑桃3，级牌',
      '红桃4',
    ]);
  });

  it.each<[Locale, string]>([
    ['en', 'A pair of fives'],
    ['zh', '一对5'],
  ])('shows the localized caption under the row in %s', (locale, text) => {
    const { container } = renderRow(
      { cards: ['H5', 'S5'], caption: { en: 'A pair of fives', zh: '一对5' } },
      locale,
    );
    const figure = container.querySelector('figure')!;
    const caption = within(figure).getByText(text);
    expect(caption.tagName).toBe('FIGCAPTION');
    expect(figure.lastElementChild).toBe(caption);
    expect(screen.getByRole('figure', { name: text })).toBe(figure);
  });

  it('has no caption element without a caption', () => {
    const { container } = renderRow({ cards: ['H5'] });
    expect(container.querySelector('figcaption')).toBeNull();
  });

  it('wraps by default and overlaps when asked, never scrolling sideways', () => {
    const { unmount } = renderRow({ cards: ['H5', 'S6'] });
    const wrapped = screen.getByRole('list');
    expect(wrapped.className).toMatch(/\bflex-wrap\b/);
    expect(wrapped).toHaveAttribute('data-overlap', 'false');
    unmount();

    renderRow({ cards: ['H5', 'S6'], overlap: true });
    const overlapped = screen.getByRole('list');
    expect(overlapped.className).toMatch(/\bflex-wrap\b/);
    expect(overlapped).toHaveAttribute('data-overlap', 'true');
    for (const item of within(overlapped).getAllByRole('listitem')) {
      expect(item.className).toMatch(/(^|\s)-ml-/);
    }
  });

  it('raises a card above its neighbours on hover, press and keyboard focus', () => {
    renderRow({ cards: ['H5', 'S6'], overlap: true });
    for (const item of screen.getAllByRole('listitem')) {
      expect(item.className).toMatch(/\bhover:z-10\b/);
      expect(item.className).toMatch(/\bactive:z-10\b/);
      expect(item.className).toMatch(/\bfocus-within:z-10\b/);
    }
  });

  it('passes the size on to each card', () => {
    renderRow({ cards: ['H5', 'S6'], size: 'sm' });
    for (const card of screen.getAllByRole('img')) {
      expect(card).toHaveAttribute('data-size', 'sm');
    }
  });
});
