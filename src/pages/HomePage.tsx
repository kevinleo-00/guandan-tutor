import { APP_NAME } from '../app/strings';
import { href } from '../app/router';
import { useDocumentTitle } from '../app/useDocumentTitle';
import { Mascot } from '../components/mascot/Mascot';
import { LESSON_CATALOG } from '../content/lessons/catalog';
import { useLocale } from '../i18n';
import { HOME_PITCH, HOME_TITLE, LESSONS_HEADING, START } from './strings';

export function HomePage() {
  const { t } = useLocale();
  useDocumentTitle(HOME_TITLE);
  const first = LESSON_CATALOG[0];
  return (
    <main className="mx-auto w-full max-w-content p-4">
      <section className="hero rounded-box bg-base-200 py-6">
        <div className="hero-content flex-col gap-4 text-center sm:flex-row sm:text-left">
          <Mascot mood="happy" size={112} />
          <div className="flex flex-col items-center gap-3 sm:items-start">
            <h1 className="text-3xl font-bold">{t(APP_NAME)}</h1>
            <p className="text-lg">{t(HOME_PITCH)}</p>
            {first && (
              <a href={href({ name: 'lesson', id: first.id })} className="btn btn-primary btn-lg">
                {t(START)}
              </a>
            )}
          </div>
        </div>
      </section>

      <h2 id="lessons-heading" className="mt-8 mb-3 text-xl font-bold">
        {t(LESSONS_HEADING)}
      </h2>
      <ol aria-labelledby="lessons-heading" className="list rounded-box bg-base-200">
        {LESSON_CATALOG.map((lesson, i) => (
          <li key={lesson.id}>
            <a
              href={href({ name: 'lesson', id: lesson.id })}
              className="list-row tap-target rounded-box hover:bg-base-300"
            >
              <span
                aria-hidden
                className="badge badge-secondary badge-lg size-9 rounded-full font-bold"
              >
                {i + 1}
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-base font-bold">{t(lesson.title)}</span>
                <span className="opacity-80">{t(lesson.summary)}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </main>
  );
}
