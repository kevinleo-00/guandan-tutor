import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { detectLocale, HTML_LANG, readStoredLocale, storeLocale, type Locale } from './locale';
import { LocaleContext, type LocaleContextValue } from './useLocale';

export function LocaleProvider({ children, initial }: { children: ReactNode; initial?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(
    () => initial ?? detectLocale(readStoredLocale(), navigator.languages ?? []),
  );

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale];
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    storeLocale(next);
    setLocaleState(next);
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, t: (v) => v[locale] }),
    [locale, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
