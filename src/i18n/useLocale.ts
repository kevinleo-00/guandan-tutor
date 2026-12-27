import { createContext, useContext } from 'react';
import type { Locale, Localized } from './locale';

export interface LocaleContextValue {
  locale: Locale;
  /** Updates state, localStorage and `<html lang>`. */
  setLocale(locale: Locale): void;
  /** Picks the current locale's value. */
  t<T>(value: Localized<T>): T;
}

export const LocaleContext = createContext<LocaleContextValue | null>(null);

export function useLocale(): LocaleContextValue {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('useLocale must be used inside <LocaleProvider>');
  return value;
}
