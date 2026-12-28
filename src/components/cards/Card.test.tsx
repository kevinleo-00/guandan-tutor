import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it } from 'vitest';
import { LocaleProvider, useLocale, type Locale } from '../../i18n';
import { Card } from './Card';

/** A test-only language switch inside the same provider, so the card updates live. */
function LocaleSwitch() {
  const { locale, setLocale } = useLocale();
  const next = locale === 'en' ? 'zh' : 'en';
  return <button onClick={() => setLocale(next)}>{`switch to ${next}`}</button>;
}

/** The size in px of a Tailwind `text-[<n>rem]` class (1rem = 16px), or undefined. */
function arbitraryTextPx(el: Element): number | undefined {
  const m = el.className.match(/\btext-\[([\d.]+)rem\]/);
  return m ? Number(m[1]) * 16 : undefined;
}

function renderCard(props: ComponentProps<typeof Card>, locale: Locale = 'en') {
  return render(
    <LocaleProvider initial={locale}>
      <Card {...props} />
    </LocaleProvider>,
  );
}

describe('Card', () => {
  it.each<[Locale, string]>([
    ['en', '5 of hearts'],
    ['zh', '红桃5'],
  ])('is an image labelled with the localized card name in %s', (locale, name) => {
    renderCard({ code: 'H5' }, locale);
    expect(screen.getByRole('img', { name })).toBeInTheDocument();
  });

  it('switches its label live when the locale changes', async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider initial="en">
        <LocaleSwitch />
        <Card code="SJ" />
      </LocaleProvider>,
    );
    const card = screen.getByRole('img', { name: 'Jack of spades' });
    await user.click(screen.getByRole('button', { name: 'switch to zh' }));
    expect(screen.getByRole('img', { name: '黑桃J' })).toBe(card);
    await user.click(screen.getByRole('button', { name: 'switch to en' }));
    expect(screen.getByRole('img', { name: 'Jack of spades' })).toBe(card);
  });

  it.each<[string, string, string]>([
    ['S10', '10', '♠'],
    ['HQ', 'Q', '♥'],
    ['CA', 'A', '♣'],
    ['D2', '2', '♦'],
  ])('%s shows its rank and suit symbol', (code, rank, symbol) => {
    renderCard({ code: code as ComponentProps<typeof Card>['code'] });
    const card = screen.getByRole('img');
    expect(card).toHaveTextContent(rank);
    expect(card).toHaveTextContent(symbol);
  });

  it.each<[string, boolean]>([
    ['H7', true],
    ['D7', true],
    ['S7', false],
    ['C7', false],
  ])('%s is red: %s', (code, red) => {
    renderCard({ code: code as ComponentProps<typeof Card>['code'] });
    const card = screen.getByRole('img');
    if (red) expect(card.className).toMatch(/\btext-red-700\b/);
    else expect(card.className).not.toMatch(/text-red/);
  });

  it.each<[Locale, 'BJ' | 'LJ', string, string]>([
    ['en', 'BJ', 'Big joker', 'JOKER'],
    ['en', 'LJ', 'Small joker', 'JOKER'],
    ['zh', 'BJ', '大王', '大王'],
    ['zh', 'LJ', '小王', '小王'],
  ])('in %s the %s joker is labelled %s and shows %s', (locale, code, name, short) => {
    renderCard({ code }, locale);
    const card = screen.getByRole('img', { name });
    expect(card).toHaveTextContent(short);
  });

  it('draws the big joker in color and the small joker in monochrome, with distinct symbols', () => {
    const { unmount } = renderCard({ code: 'BJ' });
    const big = screen.getByRole('img');
    expect(big.className).toMatch(/\btext-red-700\b/);
    expect(big).toHaveTextContent('★');
    expect(big).toHaveAttribute('data-joker', 'big');
    unmount();

    renderCard({ code: 'LJ' });
    const small = screen.getByRole('img');
    expect(small.className).not.toMatch(/text-red/);
    expect(small).toHaveTextContent('☆');
    expect(small).toHaveAttribute('data-joker', 'small');
  });

  it.each<[Locale, string, string]>([
    ['en', '9 of hearts, level card, wild card', 'wild'],
    ['zh', '红桃9，级牌，逢人配', '配'],
  ])('marks the hearts level card as wild in %s', (locale, name, badge) => {
    renderCard({ code: 'H9', level: '9' }, locale);
    const card = screen.getByRole('img', { name });
    expect(card).toHaveAttribute('data-wild', 'true');
    expect(card).toHaveAttribute('data-level-card', 'true');
    expect(card.querySelector('.badge')).toHaveTextContent(badge);
  });

  it.each<[Locale, string]>([
    ['en', '9 of spades, level card'],
    ['zh', '黑桃9，级牌'],
  ])('announces a level card in %s', (locale, name) => {
    renderCard({ code: 'S9', level: '9' }, locale);
    expect(screen.getByRole('img', { name })).toBeInTheDocument();
  });

  it.each(['S9', 'H9'] as const)(
    'draws %s at level 9 with a dark inset ring that stays inside the card',
    (code) => {
      renderCard({ code, level: '9' });
      const cls = screen.getByRole('img').className;
      // accent-content on base-100 is about 10:1, well above the 3:1 needed for a marker.
      expect(cls).toMatch(/\bring-2\b/);
      expect(cls).toMatch(/\bring-inset\b/);
      expect(cls).toMatch(/\bring-accent-content\b/);
      expect(cls).not.toMatch(/\bring-offset/);
    },
  );

  it('leaves a 1px gap between the wild badge and the level ring at sm', () => {
    renderCard({ code: 'H9', level: '9', size: 'sm' });
    const badge = screen.getByRole('img').querySelector('.badge')!;
    // The inset ring is 2px; the badge starts 1px further in.
    expect(badge.className).toContain('left-[3px]');
    expect(badge.className).toContain('bottom-[3px]');
  });

  it('draws no ring on a card that is not a level card', () => {
    renderCard({ code: 'S8', level: '9' });
    expect(screen.getByRole('img').className).not.toMatch(/\bring-/);
  });

  it.each(['S9', 'C9', 'D9'] as const)('%s at level 9 is a level card but not wild', (code) => {
    renderCard({ code, level: '9' });
    const card = screen.getByRole('img');
    expect(card).toHaveAttribute('data-level-card', 'true');
    expect(card).not.toHaveAttribute('data-wild');
    expect(card.querySelector('.badge')).toBeNull();
    expect(card.getAttribute('aria-label')).not.toMatch(/wild/);
  });

  it.each<[ComponentProps<typeof Card>['code'], ComponentProps<typeof Card>['level']]>([
    ['H9', undefined],
    ['H9', '10'],
    ['H10', '9'],
    ['BJ', '9'],
    ['LJ', '2'],
  ])('%s at level %s has no level marker and no wild badge', (code, level) => {
    renderCard({ code, level });
    const card = screen.getByRole('img');
    expect(card).not.toHaveAttribute('data-level-card');
    expect(card).not.toHaveAttribute('data-wild');
    expect(card.querySelector('.badge')).toBeNull();
    expect(card.getAttribute('aria-label')).not.toMatch(/wild|level/);
  });

  it.each<[Locale, 'sm' | 'md']>([
    ['en', 'sm'],
    ['en', 'md'],
    ['zh', 'sm'],
    ['zh', 'md'],
  ])('keeps the wild badge and joker label at least 10px in %s at size %s', (locale, size) => {
    const { unmount } = renderCard({ code: 'H9', level: '9', size }, locale);
    const badge = screen.getByRole('img').querySelector('.badge')!;
    expect(arbitraryTextPx(badge)).toBeGreaterThanOrEqual(10);
    unmount();
    renderCard({ code: 'LJ', size }, locale);
    const label = screen.getByText(locale === 'en' ? 'JOKER' : '小王');
    expect(arbitraryTextPx(label)).toBeGreaterThanOrEqual(10);
  });

  it.each<['BJ' | 'LJ', string]>([
    ['BJ', '★'],
    ['LJ', '☆'],
  ])(
    'shows the %s star in the corner, next to the label, so overlapped jokers differ',
    (code, star) => {
      renderCard({ code });
      const label = screen.getByText('JOKER');
      expect(label.parentElement).toHaveTextContent(star);
    },
  );

  it('lifts on hover and press only when motion is allowed', () => {
    renderCard({ code: 'H5' });
    const cls = screen.getByRole('img').className;
    expect(cls).toMatch(/\bmotion-safe:hover:-translate-y-1\b/);
    expect(cls).toMatch(/\bmotion-safe:active:-translate-y-1\b/);
    expect(cls).not.toMatch(/(^|\s)(hover|active):-translate/);
    expect(cls).toMatch(/\brounded-/);
    expect(cls).toMatch(/\bshadow/);
  });

  it('has a smaller sm size than the default md size', () => {
    const { unmount } = renderCard({ code: 'H5' });
    expect(screen.getByRole('img')).toHaveAttribute('data-size', 'md');
    unmount();
    renderCard({ code: 'H5', size: 'sm' });
    expect(screen.getByRole('img')).toHaveAttribute('data-size', 'sm');
  });
});
