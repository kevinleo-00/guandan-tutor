import { useLocale, type Localized } from '../i18n';

// Stub from ticket 01. Ticket 04 replaces it.
const HEADING: Localized = { en: 'Guandan Tutor', zh: '掼蛋入门' };

export function HomePage() {
  const { t } = useLocale();
  return (
    <main className="mx-auto max-w-content p-4">
      <h1 className="text-2xl font-bold">{t(HEADING)}</h1>
    </main>
  );
}
