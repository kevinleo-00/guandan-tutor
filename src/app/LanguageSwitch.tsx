import { useLocale, type Locale } from '../i18n';
import { HTML_LANG } from '../i18n/locale';
import { LANGUAGE_LABEL } from './strings';

/** Each option is written in its own language, so it reads the same whatever is active. */
const OWN_NAME: Record<Locale, string> = { zh: '中文', en: 'English' };
const ORDER: readonly Locale[] = ['zh', 'en'];

/** The 中文 / English toggle. Switching re-renders in place: the route and scroll are untouched. */
export function LanguageSwitch() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div role="group" aria-label={t(LANGUAGE_LABEL)} className="join">
      {ORDER.map((l) => (
        <button
          key={l}
          type="button"
          lang={HTML_LANG[l]}
          aria-pressed={l === locale}
          onClick={() => setLocale(l)}
          className={`btn join-item btn-sm h-11 px-3 ${l === locale ? 'btn-secondary' : 'btn-ghost bg-base-100'}`}
        >
          {OWN_NAME[l]}
        </button>
      ))}
    </div>
  );
}
