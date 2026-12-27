import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it } from 'vitest';
import { LocaleProvider, type Locale } from '../../i18n';
import { Card } from './Card';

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

  it('switches its label when the locale changes', () => {
    const { rerender } = renderCard({ code: 'SJ' }, 'en');
    expect(screen.getByRole('img', { name: 'Jack of spades' })).toBeInTheDocument();
    rerender(
      <LocaleProvider initial="zh" key="zh">
        <Card code="SJ" />
      </LocaleProvider>,
    );
    expect(screen.getByRole('img', { name: '黑桃J' })).toBeInTheDocument();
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
    ['en', '9 of hearts, wild card', 'wild'],
    ['zh', '红桃9，逢人配', '配'],
  ])('marks the hearts level card as wild in %s', (locale, name, badge) => {
    renderCard({ code: 'H9', level: '9' }, locale);
    const card = screen.getByRole('img', { name });
    expect(card).toHaveAttribute('data-wild', 'true');
    expect(card).toHaveAttribute('data-level-card', 'true');
    expect(card.querySelector('.badge')).toHaveTextContent(badge);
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
    expect(card.getAttribute('aria-label')).not.toMatch(/wild/);
  });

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
