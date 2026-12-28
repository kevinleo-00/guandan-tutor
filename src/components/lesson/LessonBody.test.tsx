import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LocaleProvider, type Locale } from '../../i18n';
import { FIXTURE_BLOCKS } from './fixture';
import { LessonBody } from './LessonBody';

function renderBody(locale: Locale = 'en', onQuizCorrect = vi.fn()) {
  render(
    <LocaleProvider initial={locale}>
      <LessonBody blocks={FIXTURE_BLOCKS} onQuizCorrect={onQuizCorrect} />
    </LocaleProvider>,
  );
  return { onQuizCorrect };
}

describe('LessonBody', () => {
  it('renders headings, text and lists', () => {
    renderBody();
    expect(screen.getByRole('heading', { level: 2, name: 'Fixture heading' })).toBeInTheDocument();
    expect(screen.getByText('Fixture paragraph.')).toBeInTheDocument();
    const list = screen.getByText('First point').closest('ul');
    expect(
      within(list!)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['First point', 'Second point']);
  });

  it('shows a tip as a labelled callout from Mimi', () => {
    renderBody();
    const tip = screen.getByRole('note');
    expect(tip).toHaveTextContent('Tip');
    expect(tip).toHaveTextContent('Fixture tip.');
    expect(tip.querySelector('svg')).not.toBeNull();
  });

  it.each<[Locale, string, string, string, string]>([
    ['en', 'Seating at the table', 'You', 'Partner', 'Opponent'],
    ['zh', '座位图', '你', '搭档', '对手'],
  ])('draws the seating diagram in %s', (locale, label, you, partner, opponent) => {
    renderBody(locale);
    const table = screen.getByRole('figure', { name: label });
    const seats = within(table).getAllByRole('listitem');
    expect(seats.map((s) => s.textContent)).toEqual(
      expect.arrayContaining([
        expect.stringContaining(you),
        expect.stringContaining(partner),
        expect.stringContaining(opponent),
      ]),
    );
    expect(seats).toHaveLength(4);
    expect(seats.filter((s) => s.textContent?.includes(opponent))).toHaveLength(2);
    expect(table).toHaveTextContent(locale === 'en' ? 'Partners sit opposite.' : '搭档面对面坐。');
  });

  it('draws card examples with the level, caption and combination name', () => {
    renderBody();
    const pair = screen.getByRole('figure', { name: 'A pair of fives' });
    expect(
      within(pair).getByRole('img', { name: '5 of hearts, level card, wild card' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Pair')).toHaveLength(2);
    expect(screen.getByText('Level card: 5')).toBeInTheDocument();
  });

  it('draws a 2 as a level card when the block sets no level (level 2 is the default)', () => {
    renderBody();
    const row = screen.getByRole('figure', { name: 'A two with no level set' });
    const two = within(row).getByRole('img', { name: '2 of spades, level card' });
    expect(two).toHaveAttribute('data-level-card', 'true');
    expect(
      within(row).getByRole('img', { name: '2 of hearts, level card, wild card' }),
    ).toBeInTheDocument();
    // The level badge only appears when the lesson sets the level itself.
    expect(screen.queryByText('Level card: 2')).not.toBeInTheDocument();
    expect(screen.getAllByText(/^Level card:/)).toHaveLength(1);
  });

  it.each<[Locale, string]>([
    ['en', 'Not allowed'],
    ['zh', '不合法'],
  ])('marks an invalid example as not allowed in %s', (locale, marker) => {
    renderBody(locale);
    expect(screen.getAllByText(marker)).toHaveLength(1);
  });

  it('renders every quiz and reports which one was answered correctly', async () => {
    const { onQuizCorrect } = renderBody();
    expect(screen.getAllByRole('radiogroup')).toHaveLength(2);
    const user = userEvent.setup();
    const second = screen.getByRole('radiogroup', { name: 'Is this a pair?' });
    await user.click(within(second).getByRole('radio', { name: 'No' }));
    await user.click(within(second.closest('form')!).getByRole('button', { name: 'Check' }));
    expect(onQuizCorrect).toHaveBeenCalledWith(FIXTURE_BLOCKS.length - 1);
  });

  it('renders every block in Chinese', () => {
    renderBody('zh');
    expect(screen.getByRole('heading', { level: 2, name: '测试标题' })).toBeInTheDocument();
    expect(screen.getByText('测试段落。')).toBeInTheDocument();
    expect(screen.getByText('第二点')).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent('小贴士');
    expect(screen.getAllByText('对子')).toHaveLength(2);
    expect(screen.getByText('级牌：5')).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: '这是对子吗？' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: '提交' })).toHaveLength(2);
  });
});
