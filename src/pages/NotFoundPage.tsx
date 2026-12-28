import { href } from '../app/router';
import { useDocumentTitle } from '../app/useDocumentTitle';
import { Mascot } from '../components/mascot/Mascot';
import { useLocale } from '../i18n';
import { BACK_HOME, NOT_FOUND_HEADING, NOT_FOUND_MESSAGE } from './strings';

export function NotFoundPage() {
  const { t } = useLocale();
  useDocumentTitle(NOT_FOUND_HEADING);
  return (
    <main className="mx-auto flex w-full max-w-content flex-col items-center gap-4 p-6 text-center">
      <Mascot mood="oops" size={128} />
      <h1 className="text-2xl font-bold">{t(NOT_FOUND_HEADING)}</h1>
      <p className="text-lg">{t(NOT_FOUND_MESSAGE)}</p>
      <a href={href({ name: 'home' })} className="btn btn-primary">
        {t(BACK_HOME)}
      </a>
    </main>
  );
}
