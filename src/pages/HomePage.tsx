import { APP_NAME } from '../app/strings';
import { href } from '../app/router';
import { useDocumentTitle } from '../app/useDocumentTitle';
import { Mascot } from '../components/mascot/Mascot';
import { LESSONS } from '../content/lessons';
import { useLocale, type Localized } from '../i18n';

const TITLE: Localized = { en: 'Learn Guandan from zero', zh: '从零学掼蛋' };
const PITCH: Localized = {
  en: 'Guandan is the team card game all of China loves, and these short, friendly lessons teach it to you from zero.',
  zh: '掼蛋是风靡全国的组队扑克游戏，跟着这几节轻松的小课，从零开始就能学会！',
};
const START: Localized = { en: 'Start learning', zh: '开始学习' };
const LESSONS_HEADING: Localized = { en: 'Lessons', zh: '课程目录' };

export function HomePage() {
  const { t } = useLocale();
  useDocumentTitle(TITLE);
  const first = LESSONS[0];
  return (
    <main className="mx-auto w-full max-w-content p-4">
      <section className="hero rounded-box bg-base-200 py-6">
        <div className="hero-content flex-col gap-4 text-center sm:flex-row sm:text-left">
          <Mascot mood="happy" size={112} />
          <div className="flex flex-col items-center gap-3 sm:items-start">
            <h1 className="text-3xl font-bold">{t(APP_NAME)}</h1>
            <p className="text-lg">{t(PITCH)}</p>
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
        {LESSONS.map((lesson, i) => (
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
