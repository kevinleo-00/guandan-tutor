import { useEffect, useRef, type ReactNode } from 'react';
import { useLocale, type Localized } from '../i18n';
import { LanguageSwitch } from './LanguageSwitch';
import { href, parseHash, useRoute, type Route } from './router';
import {
  APP_NAME,
  NAV_GLOSSARY,
  NAV_LABEL,
  NAV_LESSONS,
  NAV_PRACTICE,
  SKIP_TO_CONTENT,
} from './strings';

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

const CONTENT_ID = 'page-content';

/** Focuses the page's <h1> (made focusable with tabIndex -1), or the content wrapper if it has none. */
function focusPage(content: HTMLElement | null) {
  if (!content) return;
  const heading = content.querySelector('h1');
  const target = heading ?? content;
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

/**
 * The skip link and header (app name, nav, language switch) above the current page, which sits
 * in a focusable content wrapper. Pages render their own <main>. A route change scrolls to the
 * top and moves focus to the new page; a language change does neither.
 */
export function Layout({ children }: { children: ReactNode }) {
  const { t } = useLocale();
  const route = useRoute();
  const content = useRef<HTMLDivElement>(null);
  const lastRouteKey = useRef(href(route));

  // Keyed on `children`, not on this component's own `route`: Layout can see a new hash and
  // re-render before App passes in the new page, and focus must land on the page that is
  // mounted. New children with an unchanged route (a language change never brings new
  // children) and the first mount keep the browser's own scroll and focus.
  useEffect(() => {
    const routeKey = href(parseHash(window.location.hash));
    if (routeKey === lastRouteKey.current) return;
    lastRouteKey.current = routeKey;
    window.scrollTo(0, 0);
    focusPage(content.current);
  }, [children]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href={`#${CONTENT_ID}`}
        onClick={(event) => {
          // Hash routing: following the link would change the route, so focus the content instead.
          event.preventDefault();
          focusPage(content.current);
        }}
        className="btn btn-neutral sr-only z-20 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4"
      >
        {t(SKIP_TO_CONTENT)}
      </a>
      <header className="sticky top-0 z-10 h-(--header-height) bg-base-200 shadow-sm">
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
      <div
        id={CONTENT_ID}
        ref={content}
        tabIndex={-1}
        className="flex flex-1 flex-col outline-none"
      >
        {children}
      </div>
    </div>
  );
}
