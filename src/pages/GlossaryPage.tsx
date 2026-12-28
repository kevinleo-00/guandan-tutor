import { useDocumentTitle } from '../app/useDocumentTitle';
import { GLOSSARY, GLOSSARY_GROUPS } from '../content/glossary';
import type { GlossaryEntry } from '../content/types';
import { LocalizedText, useLocale, type Locale, type Localized } from '../i18n';
import { GLOSSARY_CONTENTS, GLOSSARY_HEADING, GLOSSARY_INTRO } from './strings';

/** `lang` values for names shown in the other language, so screen readers switch voice. */
const HTML_LANG: Record<Locale, string> = { en: 'en', zh: 'zh-CN' };

/** A definition. Chinese runs inside English are tagged and kept on one line. */
function Definition({ text }: { text: Localized }) {
  return (
    <p className="mt-1 text-base">
      <LocalizedText text={text} />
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
  useDocumentTitle(GLOSSARY_HEADING);
  return (
    <main className="mx-auto w-full max-w-content p-4">
      <h1 className="text-2xl font-bold">{t(GLOSSARY_HEADING)}</h1>
      <p className="mt-2">{t(GLOSSARY_INTRO)}</p>
      <nav aria-label={t(GLOSSARY_CONTENTS)}>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
          {GLOSSARY_GROUPS.map(({ group, title }) => (
            <li key={group}>
              <a
                href={`#glossary-${group}`}
                className="link font-semibold"
                onClick={(event) => {
                  // The hash is the route, so scroll to the heading instead of navigating.
                  event.preventDefault();
                  document.getElementById(`glossary-${group}`)?.scrollIntoView();
                }}
              >
                {t(title)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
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
                  <Definition text={entry.definition} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
