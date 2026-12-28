import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Block } from '../../content/types';
import { LocaleProvider, type Locale } from '../../i18n';
import { FIXTURE_BLOCKS } from './fixture';
import { Quiz } from './Quiz';

type QuizBlock = Extract<Block, { kind: 'quiz' }>;
const quizzes = FIXTURE_BLOCKS.filter((b): b is QuizBlock => b.kind === 'quiz');
const PLAIN = quizzes[0]!;
const WITH_CARDS = quizzes[1]!;

function renderQuiz(quiz: QuizBlock = PLAIN, locale: Locale = 'en', onCorrect = vi.fn()) {
  render(
    <LocaleProvider initial={locale}>
      <Quiz quiz={quiz} onCorrect={onCorrect} />
    </LocaleProvider>,
  );
  return { onCorrect, user: userEvent.setup() };
}

describe('Quiz', () => {
  it('asks the question as a radio group with a Check button that waits for an answer', () => {
    renderQuiz();
    const group = screen.getByRole('radiogroup', { name: 'Where does your partner sit?' });
    expect(group).toBeInTheDocument();
    expect(screen.getAllByRole('radio').map((r) => r.getAttribute('value'))).toHaveLength(2);
    expect(screen.getByRole('radio', { name: 'Opposite you' })).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'Check' })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('draws the question cards', () => {
    renderQuiz(WITH_CARDS);
    expect(screen.getByRole('img', { name: 'Small joker' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Big joker' })).toBeInTheDocument();
  });

  it('overlaps a 5-card question on a phone and spreads it when the row fits', () => {
    const quiz: QuizBlock = {
      ...WITH_CARDS,
      cards: ['S3', 'H4', 'C5', 'D6', 'S7'],
    };
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    const { unmount } = render(
      <LocaleProvider>
        <Quiz quiz={quiz} />
      </LocaleProvider>,
    );
    expect(screen.getByRole('list')).toHaveAttribute('data-overlap', 'true');
    unmount();

    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === '(min-width: 720px)',
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    render(
      <LocaleProvider>
        <Quiz quiz={quiz} />
      </LocaleProvider>,
    );
    expect(screen.getByRole('list')).toHaveAttribute('data-overlap', 'false');
    vi.unstubAllGlobals();
  });

  it('marks a right answer correct, explains it and reports it', async () => {
    const { user, onCorrect } = renderQuiz();
    await user.click(screen.getByRole('radio', { name: 'Opposite you' }));
    await user.click(screen.getByRole('button', { name: 'Check' }));

    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Nice!');
    expect(status).toHaveTextContent('Partners sit opposite.');
    expect(onCorrect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();
    // The Check button is gone, so focus moves to the question, outside the live region, so
    // screen readers read the feedback once (from the live region) instead of twice.
    expect(screen.getByText('Where does your partner sit?')).toHaveFocus();
    expect(status).not.toContainElement(document.activeElement as HTMLElement);
  });

  it('marks a wrong answer incorrect with the explanation and lets the learner retry', async () => {
    const { user, onCorrect } = renderQuiz();
    await user.click(screen.getByRole('radio', { name: 'On your left' }));
    await user.click(screen.getByRole('button', { name: 'Check' }));

    const status = screen.getByRole('status');
    expect(status).toHaveTextContent("Almost - here's why");
    expect(status).toHaveTextContent('Partners sit opposite.');
    expect(onCorrect).not.toHaveBeenCalled();
    const retry = screen.getByRole('button', { name: 'Try again' });
    expect(retry).toHaveFocus();

    await user.click(retry);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    const first = screen.getByRole('radio', { name: 'On your left' });
    expect(first).not.toBeChecked();
    expect(first).toBeEnabled();
    expect(first).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Check' })).toBeDisabled();

    await user.click(screen.getByRole('radio', { name: 'Opposite you' }));
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByRole('status')).toHaveTextContent('Nice!');
    expect(onCorrect).toHaveBeenCalledTimes(1);
  });

  it('draws question cards at level 2 when the quiz sets no level', () => {
    renderQuiz({ ...PLAIN, cards: ['H2', 'S3'] });
    expect(
      screen.getByRole('img', { name: '2 of hearts, level card, wild card' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '3 of spades' })).toBeInTheDocument();
  });

  it('works with the keyboard alone', async () => {
    const { user, onCorrect } = renderQuiz();
    await user.tab();
    expect(screen.getByRole('radio', { name: 'On your left' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Opposite you' })).toBeChecked();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Check' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent('Nice!');
    expect(onCorrect).toHaveBeenCalledTimes(1);
  });

  it('speaks Chinese', async () => {
    const { user } = renderQuiz(PLAIN, 'zh');
    expect(screen.getByRole('radiogroup', { name: '你的搭档坐在哪里？' })).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: '在你左边' }));
    await user.click(screen.getByRole('button', { name: '提交' }));
    expect(screen.getByRole('status')).toHaveTextContent('差一点～看看为什么');
    expect(screen.getByRole('status')).toHaveTextContent('搭档面对面坐。');
    await user.click(screen.getByRole('button', { name: '再试一次' }));
    await user.click(screen.getByRole('radio', { name: '在你对面' }));
    await user.click(screen.getByRole('button', { name: '提交' }));
    expect(screen.getByRole('status')).toHaveTextContent('答对啦！');
  });
});
