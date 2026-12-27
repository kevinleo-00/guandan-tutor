export type Locale = 'en' | 'zh';
export const LOCALES: readonly Locale[] = ['en', 'zh'];

/** A user-visible value in every locale. Interpolation uses functions: `Localized<(n: number) => string>`. */
export type Localized<T = string> = Readonly<Record<Locale, T>>;

export const STORAGE_KEY = 'guandan-tutor.locale';

/** The value for `<html lang>`. */
export const HTML_LANG: Localized = { en: 'en', zh: 'zh-CN' };

export function isLocale(value: unknown): value is Locale {
  return (LOCALES as readonly unknown[]).includes(value);
}

/**
 * A valid stored choice wins. Otherwise Chinese when the browser's first (preferred)
 * language is any Chinese variant, else English.
 */
export function detectLocale(stored: string | null, languages: readonly string[]): Locale {
  if (isLocale(stored)) return stored;
  return languages[0]?.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

export function readStoredLocale(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function storeLocale(locale: Locale): void {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Storage blocked (private mode, policy): the choice lasts for this session only.
  }
}
