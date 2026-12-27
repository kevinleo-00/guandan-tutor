import { useLocale, type Localized } from '../i18n';

// Stub from ticket 01. Ticket 05 replaces it.
const HEADING: Localized = { en: 'Lesson', zh: '课程' };

export function LessonPage({ id }: { id: string }) {
  const { t } = useLocale();
  return (
    <main className="mx-auto max-w-content p-4" data-lesson-id={id}>
      <h1 className="text-2xl font-bold">{t(HEADING)}</h1>
    </main>
  );
}
