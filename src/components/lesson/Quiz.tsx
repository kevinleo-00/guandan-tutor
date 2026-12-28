import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import type { Block } from '../../content/types';
import { useLocale } from '../../i18n';
import { CardRow } from '../cards';
import { Mascot } from '../mascot/Mascot';
import { CHECK, CORRECT, INCORRECT, QUIZ_LABEL, TRY_AGAIN } from './strings';

/** The quiz card's padding leaves room for only 4 side-by-side cards on a 360px phone. */
const OVERLAP_FROM = 5;

type QuizBlock = Extract<Block, { kind: 'quiz' }>;
type Result = 'right' | 'wrong';
type FocusTarget = 'feedback' | 'retry' | 'options';

/**
 * A multiple-choice question. "Check" grades the chosen option and announces the result with
 * the explanation; a wrong answer can be retried. The state is local, so a new lesson (which
 * mounts new quizzes) starts fresh.
 */
export function Quiz({ quiz, onCorrect }: { quiz: QuizBlock; onCorrect?: () => void }) {
  const { t } = useLocale();
  const id = useId();
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const focusNext = useRef<FocusTarget | null>(null);
  const firstOption = useRef<HTMLInputElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const retry = useRef<HTMLButtonElement>(null);

  // The control that had focus (Check or Try again) disappears, so move focus deliberately.
  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === 'feedback') feedback.current?.focus();
    if (target === 'retry') retry.current?.focus();
    if (target === 'options') firstOption.current?.focus();
  }, [result]);

  function check(event: FormEvent) {
    event.preventDefault();
    if (selected === null || result) return;
    const right = selected === quiz.answer;
    focusNext.current = right ? 'feedback' : 'retry';
    setResult(right ? 'right' : 'wrong');
    if (right) onCorrect?.();
  }

  function tryAgain() {
    focusNext.current = 'options';
    setSelected(null);
    setResult(null);
  }

  return (
    // Not a daisyUI `card`: its figure styles would center the CardRow.
    <form onSubmit={check} className="rounded-box bg-base-200 shadow-sm">
      <div className="flex flex-col gap-4 p-4 sm:p-6">
        <span className="badge badge-accent font-semibold">{t(QUIZ_LABEL)}</span>
        <fieldset role="radiogroup" aria-labelledby={`${id}-q`} className="flex flex-col gap-3">
          <legend id={`${id}-q`} className="mb-3 text-lg font-bold">
            {t(quiz.question)}
          </legend>
          {quiz.cards && (
            <CardRow
              cards={quiz.cards}
              level={quiz.level}
              overlap={quiz.cards.length >= OVERLAP_FROM}
            />
          )}
          <div className="flex flex-col gap-1">
            {quiz.options.map((option, i) => {
              const chosen = result !== null && selected === i;
              const tone = chosen
                ? result === 'right'
                  ? 'bg-success text-success-content'
                  : 'bg-error text-error-content'
                : 'hover:bg-base-300';
              return (
                <label
                  key={i}
                  className={`flex min-h-11 items-center gap-3 rounded-field px-3 py-2 ${result ? '' : 'cursor-pointer'} ${tone}`}
                >
                  <input
                    ref={i === 0 ? firstOption : undefined}
                    type="radio"
                    name={id}
                    value={i}
                    checked={selected === i}
                    disabled={result !== null}
                    onChange={() => setSelected(i)}
                    className="radio shrink-0 disabled:opacity-100"
                  />
                  <span>{t(option)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {result === null && (
          <button type="submit" className="btn btn-primary self-start" disabled={selected === null}>
            {t(CHECK)}
          </button>
        )}

        <div role="status" aria-live="polite">
          {result && (
            <div
              ref={feedback}
              tabIndex={-1}
              className={`alert items-start outline-none ${result === 'right' ? 'alert-success' : 'alert-error'}`}
            >
              <Mascot mood={result === 'right' ? 'cheer' : 'oops'} size={48} />
              <div className="flex flex-col gap-1">
                <p className="font-bold">{t(result === 'right' ? CORRECT : INCORRECT)}</p>
                <p>{t(quiz.explanation)}</p>
              </div>
            </div>
          )}
        </div>

        {result === 'wrong' && (
          <button
            ref={retry}
            type="button"
            onClick={tryAgain}
            className="btn btn-secondary self-start"
          >
            {t(TRY_AGAIN)}
          </button>
        )}
      </div>
    </form>
  );
}
