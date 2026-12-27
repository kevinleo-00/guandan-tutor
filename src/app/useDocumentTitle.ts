import { useEffect } from 'react';
import { useLocale, type Localized } from '../i18n';
import { APP_NAME } from './strings';

/** Sets `document.title` to `<title> - Guandan Tutor` (or `<title> - 掼蛋入门`), following the locale.
 * On unmount it falls back to the bare app name. */
export function useDocumentTitle(title: Localized): void {
  const { t } = useLocale();
  const appName = t(APP_NAME);
  const full = `${t(title)} - ${appName}`;
  useEffect(() => {
    document.title = full;
    return () => {
      document.title = appName;
    };
  }, [full, appName]);
}
