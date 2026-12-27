import { useEffect } from 'react';
import { useLocale, type Localized } from '../i18n';
import { APP_NAME } from './strings';

/** Sets `document.title` to `<title> - Guandan Tutor` (or `<title> - 掼蛋入门`), following the locale. */
export function useDocumentTitle(title: Localized): void {
  const { t } = useLocale();
  const full = `${t(title)} - ${t(APP_NAME)}`;
  useEffect(() => {
    document.title = full;
  }, [full]);
}
