import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageSwitch } from '../app/LanguageSwitch';
import type { CardCode, Rank } from '../cards';
import { celebrate } from '../components/celebrate';
import { bestReading, wildSubstitution, type DrillQuestion } from '../features/practice';
import { LocaleProvider, type Locale } from '../i18n';
import { classify, compare } from '../rules';
import { PracticePage } from './PracticePage';

vi.mock('../components/celebrate', () => ({ celebrate: vi.fn() }));

/** A question built the same way as the generator: one table reading, the play's best reading. */
function question(level: Rank, table: CardCode[], play: CardCode[]): DrillQuestion {
  const readings = classify(table, level);
  expect(readings).toHaveLength(1);
  const onTable = readings[0]!;
  const best = bestReading(classify(play, level), onTable);
  const { beats, reason } = compare(best, onTable);
  return {
    level,
    onTable,
    play: best,
    answer: beats,
    reason,
    wildAs: wildSubstitution(best, level),
  };
}

/** Pair of 9s beats a pair of 5s at level 7. */
const PAIR_BEATS = question('7', ['S5', 'D5'], ['S9', 'C9']);
/** A pair of 5s can't beat a triple of 3s. */
const PAIR_ON_TRIPLE = question('7', ['S3', 'D3', 'C3'], ['S5', 'D5']);

function renderPage(questions: DrillQuestion[], locale: Locale = 'en') {
  let i = 0;
  const generate = vi.fn(() => questions[i++ % questions.length]!);
  render(
    <LocaleProvider initial={locale}>
      <LanguageSwitch />
      <PracticePage generate={generate} />
    </LocaleProvider>,
  );
  return { generate, user: userEvent.setup() };
}

const score = () => screen.getByTestId('score');
const liveRegion = () => screen.getByRole('status');

beforeEach(() => {
  vi.mocked(celebrate).mockClear();
});

describe('PracticePage', () => {
  it('shows the level, both labelled card rows, the question and an empty score', () => {
    renderPage([PAIR_BEATS]);
    expect(screen.getByRole('heading', { level: 1, name: 'Practice' })).toBeInTheDocument();
    expect(screen.getByText('Level: 7')).toHaveClass('badge');
    const table = screen.getByRole('region', { name: 'On the table' });
    expect(
      within(table)
        .getAllByRole('img')
        .map((c) => c.getAttribute('aria-label')),
    ).toEqual(['5 of spades', '5 of diamonds']);
    const play = screen.getByRole('region', { name: 'Your play' });
    expect(within(play).getAllByRole('img')).toHaveLength(2);
    expect(screen.getByRole('group', { name: 'Can it beat it?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Yes' })).toHaveClass('btn');
    expect(screen.getByRole('button', { name: 'No' })).toHaveClass('btn');
    expect(score()).toHaveTextContent('0 / 0');
    expect(liveRegion()).toBeEmptyDOMElement();
    expect(document.title).toBe('Practice - Guandan Tutor');
  });

  it('marks the level card and wild card with the question level', () => {
    renderPage([question('7', ['S5'], ['H7'])]);
    const play = screen.getByRole('region', { name: 'Your play' });
    expect(within(play).getByRole('img')).toHaveAccessibleName(
      '7 of hearts, level card, wild card',
    );
  });

  it('links to the combinations and bombs lessons', () => {
    renderPage([PAIR_BEATS]);
    expect(screen.getByRole('link', { name: 'Combinations' })).toHaveAttribute(
      'href',
      '#/lesson/combinations',
    );
    expect(screen.getByRole('link', { name: 'Bombs' })).toHaveAttribute('href', '#/lesson/bombs');
  });

  it('grades a right answer with both combo names and the reason', async () => {
    const { user } = renderPage([PAIR_BEATS]);
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    const feedback = within(liveRegion());
    expect(feedback.getByText('Nice! 🎉')).toBeInTheDocument();
    expect(feedback.getByText('Answer: yes, it beats it.')).toBeInTheDocument();
    expect(feedback.getByText('On the table: Pair')).toBeInTheDocument();
    expect(feedback.getByText('Your play: Pair')).toBeInTheDocument();
    expect(
      feedback.getByText("Beats it: same type and number of cards, and it's higher."),
    ).toBeInTheDocument();
    expect(liveRegion().closest('.alert')).toHaveClass('alert-success');
    expect(score()).toHaveTextContent('1 / 1');
    expect(screen.getByRole('button', { name: 'Next question' })).toHaveFocus();
  });

  it('grades a wrong answer with encouragement and the reason', async () => {
    const { user } = renderPage([PAIR_ON_TRIPLE]);
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    const feedback = within(liveRegion());
    expect(feedback.getByText("Almost - here's why")).toBeInTheDocument();
    expect(feedback.getByText("Answer: no, it can't beat it.")).toBeInTheDocument();
    expect(feedback.getByText('On the table: Triple')).toBeInTheDocument();
    expect(feedback.getByText('Your play: Pair')).toBeInTheDocument();
    expect(feedback.getByText(/^Can't beat it: you must follow with the same type/)).toBeVisible();
    expect(liveRegion().closest('.alert')).toHaveClass('alert-warning');
    expect(score()).toHaveTextContent('0 / 1');
  });

  it('grades right and wrong answers in Chinese', async () => {
    const { user } = renderPage([PAIR_BEATS, PAIR_ON_TRIPLE], 'zh');
    expect(screen.getByRole('heading', { level: 1, name: '练习' })).toBeInTheDocument();
    expect(screen.getByText('本局级牌：7')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '桌上的牌' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '你的出牌' })).toBeInTheDocument();
    expect(document.title).toBe('练习 - 掼蛋入门');

    await user.click(screen.getByRole('button', { name: '能' }));
    let feedback = within(liveRegion());
    expect(feedback.getByText('答对啦！🎉')).toBeInTheDocument();
    expect(feedback.getByText('桌上：对子')).toBeInTheDocument();
    expect(feedback.getByText('你的出牌：对子')).toBeInTheDocument();
    expect(feedback.getByText('能压过：牌型和张数都相同，而且更大。')).toBeInTheDocument();
    expect(score()).toHaveTextContent('1 / 1');

    await user.click(screen.getByRole('button', { name: '下一题' }));
    await user.click(screen.getByRole('button', { name: '能' }));
    feedback = within(liveRegion());
    expect(feedback.getByText('差一点～看看为什么')).toBeInTheDocument();
    expect(feedback.getByText('桌上：三张')).toBeInTheDocument();
    expect(feedback.getByText('答案：压不过。')).toBeInTheDocument();
    expect(score()).toHaveTextContent('1 / 2');
  });

  it('words a tie as not stronger', async () => {
    const { user } = renderPage([question('7', ['S9', 'D9'], ['C9', 'H9'])]);
    await user.click(screen.getByRole('button', { name: 'No' }));
    expect(
      within(liveRegion()).getByText(/^Not stronger: same type, and it isn't higher/),
    ).toBeInTheDocument();
    expect(score()).toHaveTextContent('1 / 1');
  });

  it('names the card count of a bomb and explains a wild card', async () => {
    const { user } = renderPage([
      question('7', ['S5', 'D5', 'C5', 'H5'], ['S9', 'D9', 'C9', 'H7', 'D9']),
    ]);
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    const feedback = within(liveRegion());
    expect(feedback.getByText('On the table: Bomb (4 cards)')).toBeInTheDocument();
    expect(feedback.getByText('Your play: Bomb (5 cards)')).toBeInTheDocument();
    expect(feedback.getByText("Beats it: it's a bigger bomb.")).toBeInTheDocument();
    // In a bomb of one rank only the rank matters: a third copy of a card can't exist.
    expect(feedback.getByText('The wild card (7 of hearts) counts as a 9.')).toBeInTheDocument();
  });

  const NINES_BOMB = question('7', ['S5', 'D5', 'C5', 'H5'], ['S9', 'D9', 'C9', 'H7', 'D9']);
  const KINGS_BOMB = question('7', ['S5', 'D5', 'C5', 'H5'], ['SK', 'DK', 'CK', 'H7', 'HK', 'H7']);
  const LEVEL_BOMB = question('7', ['S5', 'D5', 'C5', 'H5'], ['S7', 'C7', 'D7', 'S7', 'H7']);
  /** Hearts 5 to 9 at level 7: the wild card completes the straight flush as itself. */
  const SELF = question('7', ['S3', 'D3'], ['H5', 'H6', 'H7', 'H8', 'H9']);
  const LEVEL_PAIR = question('3', ['S9', 'D9'], ['H3', 'H3']);
  const TWO_IN_STRAIGHT = question(
    '7',
    ['S4', 'D5', 'C6', 'S7', 'D8'],
    ['D9', 'C10', 'SJ', 'H7', 'H7'],
  );

  it.each<[Locale, string, DrillQuestion]>([
    ['en', 'The wild card (7 of hearts) counts as a 9.', NINES_BOMB],
    ['zh', '逢人配（红桃7）当作9。', NINES_BOMB],
    ['en', 'Both wild cards (7 of hearts) count as kings.', KINGS_BOMB],
    ['zh', '两张逢人配（红桃7）都当作K。', KINGS_BOMB],
    ['en', 'The wild card (7 of hearts) plays as itself here.', LEVEL_BOMB],
    ['zh', '逢人配（红桃7）在这里就当它本身。', LEVEL_BOMB],
    ['en', 'The wild card (7 of hearts) plays as itself here.', SELF],
    ['zh', '逢人配（红桃7）在这里就当它本身。', SELF],
    ['en', 'Both wild cards (3 of hearts) play as themselves here.', LEVEL_PAIR],
    ['zh', '两张逢人配（红桃3）在这里都当它们本身。', LEVEL_PAIR],
    [
      'en',
      'Both wild cards (7 of hearts) count as the Queen of spades and the King of spades.',
      TWO_IN_STRAIGHT,
    ],
    ['zh', '两张逢人配（红桃7）当作黑桃Q和黑桃K。', TWO_IN_STRAIGHT],
  ])('in %s says "%s"', async (locale, line, q) => {
    expect(SELF.play.type).toBe('straightFlush');
    const { user } = renderPage([q], locale);
    await user.click(screen.getByRole('button', { name: locale === 'en' ? 'Yes' : '能' }));
    expect(within(liveRegion()).getByText(line)).toBeInTheDocument();
  });

  it('names the exact card a wild card stands for in a straight flush', async () => {
    const { user } = renderPage([question('7', ['S3', 'D3'], ['S3', 'S4', 'S5', 'S6', 'H7'])]);
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    expect(
      within(liveRegion()).getByText('The wild card (7 of hearts) counts as the 7 of spades.'),
    ).toBeInTheDocument();
  });

  it('shows cards by rank, then suit, with wild cards last', () => {
    renderPage([question('7', ['DK', 'SK', 'C4', 'HK', 'S4'], ['H7', 'D9', 'S9', 'C9'])]);
    const names = (region: string) =>
      within(screen.getByRole('region', { name: region }))
        .getAllByRole('img')
        .map((c) => c.getAttribute('aria-label'));
    expect(names('On the table')).toEqual([
      '4 of spades',
      '4 of clubs',
      'King of spades',
      'King of hearts',
      'King of diamonds',
    ]);
    expect(names('Your play')).toEqual([
      '9 of spades',
      '9 of clubs',
      '9 of diamonds',
      '7 of hearts, level card, wild card',
    ]);
  });

  /** Pretends the screen is at least the sm breakpoint (640px) wide, or not. */
  function screenIsWide(wide: boolean) {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === '(min-width: 640px)' && wide,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
  }

  const rowOverlaps = (region: string) =>
    within(screen.getByRole('region', { name: region }))
      .getByRole('list')
      .getAttribute('data-overlap');

  it('overlaps rows of 5 or more cards on a phone so they fit one line', () => {
    screenIsWide(false);
    renderPage([question('9', ['S3', 'D4', 'C5', 'H6', 'S7'], ['S9', 'C9'])]);
    expect(rowOverlaps('On the table')).toBe('true');
    expect(rowOverlaps('Your play')).toBe('false');
    vi.unstubAllGlobals();
  });

  it('spreads 5-card rows out on wider screens, and still overlaps longer ones', () => {
    screenIsWide(true);
    renderPage([
      question('9', ['S3', 'D4', 'C5', 'H6', 'S7'], ['SK', 'DK', 'CK', 'HK', 'SK', 'DK']),
    ]);
    expect(rowOverlaps('On the table')).toBe('false');
    expect(rowOverlaps('Your play')).toBe('true');
    vi.unstubAllGlobals();
  });

  it('keeps the feedback text in a status region, with the next button outside it', async () => {
    const { user } = renderPage([PAIR_BEATS]);
    expect(liveRegion()).toBeEmptyDOMElement();
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    expect(liveRegion()).toHaveTextContent('Nice! 🎉');
    expect(within(liveRegion()).queryByRole('button')).toBeNull();
    expect(screen.getByRole('button', { name: 'Next question' })).toBeInTheDocument();
  });

  it('keeps the unpicked answer readable and the picked one in color', async () => {
    const { user } = renderPage([PAIR_BEATS]);
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    const yes = screen.getByRole('button', { name: 'Yes' });
    const no = screen.getByRole('button', { name: 'No' });
    expect(yes).toBeDisabled();
    expect(yes).toHaveAttribute('aria-pressed', 'true');
    expect(yes.className).toMatch(/\bdisabled:text-primary-content\b/);
    expect(no).toHaveAttribute('aria-pressed', 'false');
    expect(no.className).toMatch(/\bdisabled:text-base-content\/60\b/);
  });

  it('moves on to a new question and keeps the score', async () => {
    const { user, generate } = renderPage([PAIR_BEATS, PAIR_ON_TRIPLE]);
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    await user.click(screen.getByRole('button', { name: 'Next question' }));
    expect(generate).toHaveBeenCalledTimes(2);
    expect(liveRegion()).toBeEmptyDOMElement();
    expect(
      within(screen.getByRole('region', { name: 'On the table' })).getAllByRole('img'),
    ).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Yes' })).toHaveFocus();
    expect(score()).toHaveTextContent('1 / 1');
  });

  it('can be answered with the keyboard alone', async () => {
    const { user } = renderPage([PAIR_ON_TRIPLE, PAIR_BEATS]);
    screen.getByRole('button', { name: 'Yes' }).focus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'No' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(score()).toHaveTextContent('1 / 1');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Yes' })).toHaveFocus();
    await user.keyboard(' ');
    expect(score()).toHaveTextContent('2 / 2');
  });

  it('keeps the question and the score when the language changes', async () => {
    const { user, generate } = renderPage([PAIR_BEATS, PAIR_ON_TRIPLE]);
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    await user.click(screen.getByRole('button', { name: '中文' }));
    expect(generate).toHaveBeenCalledTimes(1);
    expect(score()).toHaveTextContent('1 / 1');
    expect(within(liveRegion()).getByText('答对啦！🎉')).toBeInTheDocument();
    expect(within(liveRegion()).getByText('桌上：对子')).toBeInTheDocument();
  });

  it('celebrates every 5 right answers in a row, and a wrong answer resets the streak', async () => {
    const { user } = renderPage([PAIR_BEATS]);
    const answer = async (name: string) => {
      await user.click(screen.getByRole('button', { name }));
      await user.click(screen.getByRole('button', { name: 'Next question' }));
    };
    for (let i = 0; i < 4; i++) await answer('Yes');
    expect(celebrate).not.toHaveBeenCalled();
    await answer('No');
    for (let i = 0; i < 4; i++) await answer('Yes');
    expect(celebrate).not.toHaveBeenCalled();
    expect(screen.getByText('In a row: 4')).toBeInTheDocument();
    await answer('Yes');
    expect(celebrate).toHaveBeenCalledTimes(1);
    expect(score()).toHaveTextContent('9 / 10');
  });
});
