import type { ReactNode } from 'react';
import { useLocale, type Localized } from '../i18n';
import { LanguageSwitch } from './LanguageSwitch';
import { href, useRoute, type Route } from './router';
import { APP_NAME, NAV_GLOSSARY, NAV_LABEL, NAV_LESSONS, NAV_PRACTICE } from './strings';

type Section = 'lessons' | 'practice' | 'glossary';

const NAV: readonly { section: Section; route: Route; label: Localized }[] = [
  { section: 'lessons', route: { name: 'home' }, label: NAV_LESSONS },
  { section: 'practice', route: { name: 'practice' }, label: NAV_PRACTICE },
  { section: 'glossary', route: { name: 'glossary' }, label: NAV_GLOSSARY },
];

/** `page` when the link is the current page, `true` when it is the current section. */
function currentFor(section: Section, route: Route): 'page' | 'true' | undefined {
  switch (route.name) {
    case 'home':
      return section === 'lessons' ? 'page' : undefined;
    case 'lesson':
      return section === 'lessons' ? 'true' : undefined;
    case 'practice':
    case 'glossary':
      return section === route.name ? 'page' : undefined;
    case 'notFound':
      return undefined;
  }
}

/** The header (app name, nav, language switch) above the current page. Pages render their own <main>. */
export function Layout({ children }: { children: ReactNode }) {
  const { t } = useLocale();
  const route = useRoute();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 bg-base-200 shadow-sm">
        <div className="navbar mx-auto max-w-content flex-wrap gap-x-2 gap-y-0 px-2 py-1">
          <a href={href({ name: 'home' })} className="btn btn-ghost px-3 text-lg font-bold">
            {t(APP_NAME)}
          </a>
          <nav
            aria-label={t(NAV_LABEL)}
            className="order-last w-full sm:order-none sm:ml-2 sm:w-auto sm:flex-1"
          >
            <ul className="flex gap-1">
              {NAV.map(({ section, route: to, label }) => {
                const current = currentFor(section, route);
                return (
                  <li key={section}>
                    <a
                      href={href(to)}
                      aria-current={current}
                      className={`rounded-field px-3 font-semibold ${current ? 'bg-primary text-primary-content' : 'hover:bg-base-300'}`}
                    >
                      {t(label)}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="ml-auto">
            <LanguageSwitch />
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
