import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { DEFAULT_LEVEL, type Block } from '../../content/types';
import { LocalizedText, useLocale } from '../../i18n';
import { CardRow } from '../cards';
import { useRowOverlaps } from '../cards/overlap';
import { Mascot } from '../mascot/Mascot';
import { CHECK, CORRECT, INCORRECT, QUIZ_LABEL, TRY_AGAIN } from './strings';

/** The quiz card's padding leaves room for only 4 side-by-side cards on a 360px phone. */
const OVERLAP_FROM = 5;

type QuizBlock = Extract<Block, { kind: 'quiz' }>;
type Result = 'right' | 'wrong';
type FocusTarget = 'question' | 'retry' | 'options';

/**
 * A multiple-choice question. "Check" grades the chosen option and announces the result with
 * the explanation; a wrong answer can be retried. The state is local, so a new lesson (which
 * mounts new quizzes) starts fresh.
 */
export function Quiz({ quiz, onCorrect }: { quiz: QuizBlock; onCorrect?: () => void }) {
  const { t } = useLocale();
  const id = useId();
  const overlap = useRowOverlaps(quiz.cards?.length ?? 0, OVERLAP_FROM);
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const focusNext = useRef<FocusTarget | null>(null);
  const firstOption = useRef<HTMLInputElement>(null);
  const question = useRef<HTMLLegendElement>(null);
  const retry = useRef<HTMLButtonElement>(null);

  // The control that had focus (Check or Try again) disappears, so move focus deliberately.
  // Never into the live region: screen readers would read the feedback twice.
  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === 'question') question.current?.focus();
    if (target === 'retry') retry.current?.focus();
    if (target === 'options') firstOption.current?.focus();
  }, [result]);

  function check(event: FormEvent) {
    event.preventDefault();
    if (selected === null || result) return;
    const right = selected === quiz.answer;
    focusNext.current = right ? 'question' : 'retry';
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
    // The live region and Try again sit outside the gapped column, so the empty live region
    // adds no space under an unanswered quiz.
    <form onSubmit={check} className="flex flex-col rounded-box bg-base-200 p-4 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4">
        <span className="badge badge-accent font-semibold">{t(QUIZ_LABEL)}</span>
        <fieldset role="radiogroup" aria-labelledby={`${id}-q`} className="flex flex-col gap-3">
          <legend
            ref={question}
            id={`${id}-q`}
            tabIndex={-1}
            className="mb-3 rounded-sm text-lg font-bold"
          >
            <LocalizedText text={quiz.question} />
          </legend>
          {quiz.cards && (
            <CardRow cards={quiz.cards} level={quiz.level ?? DEFAULT_LEVEL} overlap={overlap} />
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
                  <span>
                    <LocalizedText text={option} />
                  </span>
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
      </div>

      <div role="status" aria-live="polite" className="not-empty:mt-4">
        {result && (
          <div
            className={`alert items-start ${result === 'right' ? 'alert-success' : 'alert-error'}`}
          >
            <Mascot mood={result === 'right' ? 'cheer' : 'oops'} size={48} />
            <div className="flex flex-col gap-1">
              <p className="font-bold">{t(result === 'right' ? CORRECT : INCORRECT)}</p>
              <p>
                <LocalizedText text={quiz.explanation} />
              </p>
            </div>
          </div>
        )}
      </div>

      {result === 'wrong' && (
        <button
          ref={retry}
          type="button"
          onClick={tryAgain}
          className="btn btn-secondary mt-4 self-start"
        >
          {t(TRY_AGAIN)}
        </button>
      )}
    </form>
  );
}
