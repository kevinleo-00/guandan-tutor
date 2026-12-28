import { Suspense, use, useEffect, useId, useState } from 'react';
import { href } from '../app/router';
import { NAV_PRACTICE } from '../app/strings';
import { useDocumentTitle } from '../app/useDocumentTitle';
import { celebrate } from '../components/celebrate';
import { LessonBody } from '../components/lesson';
import {
  LESSON_COMPLETE,
  LESSON_NAV_LABEL,
  LESSON_POSITION,
  NEXT,
  NEXT_LINK,
  NEXT_STEP,
  PRACTICE_LINK,
  PREVIOUS,
  PREVIOUS_LINK,
} from '../components/lesson/strings';
import { Mascot } from '../components/mascot/Mascot';
import { LESSON_CATALOG, catalogNeighbors, lessonMeta } from '../content/lessons/catalog';
import { loadLesson } from '../content/lessons/load';
import type { Lesson } from '../content/types';
import { useLocale } from '../i18n';
import { NotFoundPage } from './NotFoundPage';

/** How long the "Lesson complete!" toast stays up. */
const TOAST_MS = 5000;

/** One lesson, loaded with this route, or the not-found page for an unknown id. */
export function LessonPage({ id }: { id: string }) {
  if (!lessonMeta(id)) return <NotFoundPage />;
  return (
    <Suspense fallback={<main aria-busy="true" className="mx-auto w-full max-w-content p-4" />}>
      <LessonLoader id={id} />
    </Suspense>
  );
}

function LessonLoader({ id }: { id: string }) {
  const lesson = use(loadLesson(id));
  if (!lesson) return <NotFoundPage />;
  // Keyed so a different lesson starts with fresh quiz and completion state.
  return <LessonView key={lesson.id} lesson={lesson} />;
}

function LessonView({ lesson }: { lesson: Lesson }) {
  const { t } = useLocale();
  useDocumentTitle(lesson.title);
  const positionId = useId();
  const number = LESSON_CATALOG.findIndex((item) => item.id === lesson.id) + 1;
  const { prev, next } = catalogNeighbors(lesson.id);

  const quizCount = lesson.blocks.filter((block) => block.kind === 'quiz').length;
  const [correct, setCorrect] = useState<ReadonlySet<number>>(() => new Set());
  const [toastDone, setToastDone] = useState(false);
  // A correct answer can't be undone, so this only ever turns true once per lesson.
  const complete = quizCount > 0 && correct.size === quizCount;

  useEffect(() => {
    if (!complete) return;
    celebrate();
    const timer = setTimeout(() => setToastDone(true), TOAST_MS);
    return () => clearTimeout(timer);
  }, [complete]);

  return (
    <main className="mx-auto w-full max-w-content p-4 pb-10">
      <div className="mb-6 flex flex-col gap-2">
        <p id={positionId} className="text-sm font-semibold">
          {t(LESSON_POSITION)(number, LESSON_CATALOG.length)}
        </p>
        <progress
          className="progress progress-primary w-full"
          value={number}
          max={LESSON_CATALOG.length}
          aria-labelledby={positionId}
        />
        <h1 className="mt-2 text-3xl font-bold">{t(lesson.title)}</h1>
      </div>

      <LessonBody
        blocks={lesson.blocks}
        onQuizCorrect={(i) => setCorrect((done) => (done.has(i) ? done : new Set(done).add(i)))}
      />

      <nav aria-label={t(LESSON_NAV_LABEL)} className="mt-10 border-t-2 border-base-300 pt-6">
        <ul className="flex flex-col gap-3 sm:flex-row">
          {prev && (
            <li className="sm:max-w-1/2">
              <a
                href={href({ name: 'lesson', id: prev.id })}
                aria-label={t(PREVIOUS_LINK)(t(prev.title))}
                className="btn h-auto w-full flex-col items-start gap-0.5 py-2 text-left"
              >
                <span className="text-sm font-normal">← {t(PREVIOUS)}</span>
                <span>{t(prev.title)}</span>
              </a>
            </li>
          )}
          <li className="sm:ml-auto sm:max-w-1/2">
            <a
              href={next ? href({ name: 'lesson', id: next.id }) : href({ name: 'practice' })}
              aria-label={next ? t(NEXT_LINK)(t(next.title)) : t(PRACTICE_LINK)}
              className="btn btn-primary h-auto w-full flex-col items-end gap-0.5 py-2 text-right"
            >
              <span className="text-sm font-normal">{t(next ? NEXT : NEXT_STEP)} →</span>
              <span>{t(next ? next.title : NAV_PRACTICE)}</span>
            </a>
          </li>
        </ul>
      </nav>

      <div
        role="status"
        aria-live="polite"
        className="toast toast-top toast-center pointer-events-none top-[calc(var(--header-height)+0.5rem)] z-20"
      >
        {complete && !toastDone && (
          // Lavender, so it stands out from the green feedback of the quiz it may cover.
          <div className="alert border-0 bg-accent font-bold text-accent-content shadow-lg">
            <Mascot mood="cheer" size={40} />
            <span>{t(LESSON_COMPLETE)}</span>
          </div>
        )}
      </div>
    </main>
  );
}
