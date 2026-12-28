import { useEffect, useId, useRef, useState, type Ref } from 'react';
import { href } from '../app/router';
import { useDocumentTitle } from '../app/useDocumentTitle';
import type { Rank } from '../cards';
import { CardRow } from '../components/cards';
import { celebrate } from '../components/celebrate';
import { Mascot } from '../components/mascot/Mascot';
import { lessonMeta } from '../content/lessons/catalog';
import type { LessonId } from '../content/types';
import {
  describeWilds,
  displayOrder,
  generateQuestion,
  useMediaQuery,
  type DrillQuestion,
} from '../features/practice';
import { useRowOverlaps } from '../components/cards/overlap';
import {
  ANSWER,
  BOMB_NAME,
  CORRECT,
  INTRO,
  LEVEL,
  NEXT,
  NO,
  ON_TABLE,
  PLAY_COMBO,
  QUESTION,
  REASON,
  REVIEW,
  SCORE,
  STREAK,
  TABLE_COMBO,
  TITLE,
  WRONG,
  YES,
  YOUR_PLAY,
} from '../features/practice/strings';
import { useLocale } from '../i18n';
import { comboName, type Combo } from '../rules';

/** A celebration every this many right answers in a row. */
const CELEBRATE_EVERY = 5;

/**
 * Phones still overlap from 5 cards. Five medium cards need 304px, and the practice box's
 * padding on a 360px screen leaves less than that, so a 5-card row would wrap without the
 * overlap. From the sm breakpoint a 5-card row fits, so only rows of 6 or more overlap, and
 * from 720px every row fits spread out (10 medium cards need about 614px).
 */
const OVERLAP_FROM = 6;
const PHONE_OVERLAP_FROM = 5;
/** Tailwind's sm breakpoint. */
const SM_UP = '(min-width: 640px)';

const defaultGenerate = () => generateQuestion(Math.random);

function LessonLink({ id }: { id: LessonId }) {
  const { t } = useLocale();
  const lesson = lessonMeta(id);
  return lesson ? (
    <a href={href({ name: 'lesson', id })} className="link font-semibold whitespace-nowrap">
      {t(lesson.title)}
    </a>
  ) : null;
}

function Hand({ label, combo, level }: { label: string; combo: Combo; level: Rank }) {
  const cards = displayOrder(combo, level);
  const headingId = useId();
  const phone = !useMediaQuery(SM_UP);
  const overlap = useRowOverlaps(cards.length, phone ? PHONE_OVERLAP_FROM : OVERLAP_FROM);
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-1">
      <h2 id={headingId} className="text-sm font-bold">
        {label}
      </h2>
      <CardRow cards={cards} level={level} overlap={overlap} />
    </section>
  );
}

/** Full class names, so Tailwind finds them. */
const ANSWER_STYLE = {
  primary: { base: 'btn-primary', picked: 'disabled:bg-primary disabled:text-primary-content' },
  secondary: {
    base: 'btn-secondary',
    picked: 'disabled:bg-secondary disabled:text-secondary-content',
  },
} as const;

/** Yes or No. Once answered both are disabled, and the picked one keeps its color. */
function AnswerButton({
  ref,
  label,
  color,
  answered,
  picked,
  onClick,
}: {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  color: 'primary' | 'secondary';
  answered: boolean;
  picked: boolean;
  onClick: () => void;
}) {
  const style = ANSWER_STYLE[color];
  return (
    <button
      ref={ref}
      type="button"
      disabled={answered}
      aria-pressed={answered ? picked : undefined}
      onClick={onClick}
      className={`btn min-w-24 flex-1 sm:flex-none ${style.base} ${picked ? style.picked : 'disabled:text-base-content/60'}`}
    >
      {label}
    </button>
  );
}

type Session = {
  question: DrillQuestion;
  /** The learner's answer to the current question, once given. */
  picked?: boolean;
  right: number;
  total: number;
  streak: number;
};

/** The "can this beat that?" drill. Session state lives here and is never persisted. */
export function PracticePage({
  generate = defaultGenerate,
}: {
  /** Injected by tests to pin the questions. */
  generate?: () => DrillQuestion;
}) {
  const { t } = useLocale();
  useDocumentTitle(TITLE);
  const questionId = useId();
  const [session, setSession] = useState<Session>(() => ({
    question: generate(),
    right: 0,
    total: 0,
    streak: 0,
  }));
  const yesButton = useRef<HTMLButtonElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  /** Where focus goes after the next render: never on first mount, which the layout owns. */
  const focusNext = useRef<'next' | 'yes' | null>(null);

  useEffect(() => {
    if (focusNext.current === 'next') nextButton.current?.focus();
    if (focusNext.current === 'yes') yesButton.current?.focus();
    focusNext.current = null;
  });

  const { question, picked, right, total, streak } = session;
  const answered = picked !== undefined;
  const correct = picked === question.answer;

  const answer = (beats: boolean) => {
    if (answered) return;
    const isRight = beats === question.answer;
    const nextStreak = isRight ? streak + 1 : 0;
    if (nextStreak > 0 && nextStreak % CELEBRATE_EVERY === 0) celebrate();
    focusNext.current = 'next';
    setSession({
      question,
      picked: beats,
      right: right + (isRight ? 1 : 0),
      total: total + 1,
      streak: nextStreak,
    });
  };

  const next = () => {
    focusNext.current = 'yes';
    setSession({ question: generate(), right, total, streak });
  };

  const name = (combo: Combo) =>
    combo.type === 'bomb'
      ? t(BOMB_NAME)(t(comboName.bomb), combo.length)
      : t(comboName[combo.type]);
  const wilds = describeWilds(question);
  const wildLine = wilds && t(wilds);
  const review = t(REVIEW);

  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-4 p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-2xl font-bold">{t(TITLE)}</h1>
          <p>{t(INTRO)}</p>
          <p>
            {review.before}
            <LessonLink id="combinations" />
            {review.between}
            <LessonLink id="bombs" />
            {review.after}
          </p>
        </div>
        <div className="stats shrink-0 bg-base-200 shadow-sm">
          <div className="stat px-4 py-2 sm:px-5 sm:py-3">
            <div className="stat-title text-base-content/80">{t(SCORE)}</div>
            <div className="stat-value text-2xl sm:text-3xl" data-testid="score">
              {right} / {total}
            </div>
            <div className="stat-desc text-base-content/80">{t(STREAK)(streak)}</div>
          </div>
        </div>
      </div>

      <section className="flex flex-col gap-4 rounded-box bg-base-200 px-2 py-3 shadow-sm sm:p-6">
        <span className="badge badge-accent badge-lg font-bold">{t(LEVEL)(question.level)}</span>
        <Hand label={t(ON_TABLE)} combo={question.onTable} level={question.level} />
        <Hand label={t(YOUR_PLAY)} combo={question.play} level={question.level} />
        <div role="group" aria-labelledby={questionId} className="flex flex-col gap-3">
          <p id={questionId} className="text-lg font-bold">
            {t(QUESTION)}
          </p>
          <div className="flex gap-3">
            <AnswerButton
              ref={yesButton}
              label={t(YES)}
              color="primary"
              answered={answered}
              picked={picked === true}
              onClick={() => answer(true)}
            />
            <AnswerButton
              label={t(NO)}
              color="secondary"
              answered={answered}
              picked={picked === false}
              onClick={() => answer(false)}
            />
          </div>
        </div>
      </section>

      {/* The wrappers stay mounted so the status region exists before it is filled. */}
      <div
        className={
          answered
            ? `alert flex items-start gap-3 ${correct ? 'alert-success' : 'alert-warning'}`
            : ''
        }
      >
        {answered && <Mascot mood={correct ? 'cheer' : 'oops'} size={56} />}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {/* Text only, so screen readers announce just the feedback. */}
          <div role="status" className="flex flex-col gap-1">
            {answered && (
              <>
                <p className="text-lg font-bold">{t(correct ? CORRECT : WRONG)}</p>
                <p className="font-semibold">{t(ANSWER)(question.answer)}</p>
                <p>{t(TABLE_COMBO)(name(question.onTable))}</p>
                <p>{t(PLAY_COMBO)(name(question.play))}</p>
                <p>{t(REASON[question.reason])}</p>
                {wildLine && <p>{wildLine}</p>}
              </>
            )}
          </div>
          {answered && (
            <button
              ref={nextButton}
              type="button"
              onClick={next}
              className="btn btn-neutral mt-2 self-start"
            >
              {t(NEXT)}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
