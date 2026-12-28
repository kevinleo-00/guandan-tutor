import { useDocumentTitle } from '../app/useDocumentTitle';
import { GLOSSARY, GLOSSARY_GROUPS } from '../content/glossary';
import type { GlossaryEntry } from '../content/types';
import { useLocale, type Locale, type Localized } from '../i18n';

const HEADING: Localized = { en: 'Glossary', zh: '术语表' };
const INTRO: Localized = {
  en: 'Every Guandan word you will hear at the table, with its Chinese name and a short meaning.',
  zh: '牌桌上常听到的掼蛋术语都在这里，每个词都附上英文名和简短解释。',
};

/** `lang` values for names shown in the other language, so screen readers switch voice. */
const HTML_LANG: Record<Locale, string> = { en: 'en', zh: 'zh-CN' };

// Runs of Chinese characters and full-width punctuation.
const CJK_RUN = /([\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]+)/;

/** An English definition with each Chinese run tagged `lang="zh-CN"`; other locales pass through. */
function Definition({ text, locale }: { text: string; locale: Locale }) {
  if (locale !== 'en') return <p className="mt-1 text-base">{text}</p>;
  return (
    <p className="mt-1 text-base">
      {text.split(CJK_RUN).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} lang={HTML_LANG.zh}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </p>
  );
}

function TermName({ entry, locale }: { entry: GlossaryEntry; locale: Locale }) {
  const other: Locale = locale === 'en' ? 'zh' : 'en';
  return (
    <h3 className="text-base font-bold">
      {`${entry[locale]} · `}
      <span lang={HTML_LANG[other]}>{entry[other]}</span>
    </h3>
  );
}

export function GlossaryPage() {
  const { locale, t } = useLocale();
  useDocumentTitle(HEADING);
  return (
    <main className="mx-auto w-full max-w-content p-4">
      <h1 className="text-2xl font-bold">{t(HEADING)}</h1>
      <p className="mt-2">{t(INTRO)}</p>
      {GLOSSARY_GROUPS.map(({ group, title }) => {
        const headingId = `glossary-${group}`;
        return (
          <section key={group} aria-labelledby={headingId}>
            <h2 id={headingId} className="mt-8 mb-3 text-xl font-bold">
              {t(title)}
            </h2>
            <ul aria-labelledby={headingId} className="list rounded-box bg-base-200">
              {GLOSSARY.filter((entry) => entry.group === group).map((entry) => (
                <li key={entry.id} className="list-row block">
                  <TermName entry={entry} locale={locale} />
                  <Definition text={t(entry.definition)} locale={locale} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
