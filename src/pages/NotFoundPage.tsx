import { useLocale, type Localized } from '../i18n';

// Stub from ticket 01. Ticket 04 replaces it.
const HEADING: Localized = { en: 'Page not found', zh: '页面不存在' };

export function NotFoundPage() {
  const { t } = useLocale();
  return (
    <main className="mx-auto max-w-content p-4">
      <h1 className="text-2xl font-bold">{t(HEADING)}</h1>
    </main>
  );
}
