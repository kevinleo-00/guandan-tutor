import { Suspense, createElement, lazy, type ReactElement } from 'react';
import { useLocale } from '../i18n';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import type { Route } from './router';
import { LOADING } from './strings';

const LessonPage = lazy(() =>
  import('../pages/LessonPage').then((mod) => ({ default: mod.LessonPage })),
);
const PracticePage = lazy(() =>
  import('../pages/PracticePage').then((mod) => ({ default: mod.PracticePage })),
);
const GlossaryPage = lazy(() =>
  import('../pages/GlossaryPage').then((mod) => ({ default: mod.GlossaryPage })),
);

/** Shown while a lazy page loads. No heading, so route focus waits for the real page. */
function PageFallback() {
  const { t } = useLocale();
  return createElement(
    'main',
    { 'aria-busy': 'true', className: 'mx-auto w-full max-w-content p-4' },
    createElement('p', null, t(LOADING)),
  );
}

function lazyPage(key: string, page: ReactElement): ReactElement {
  // A new key drops the previous page before the next one paints, so route focus never
  // lands on the heading that is about to unmount.
  return createElement(Suspense, { key, fallback: createElement(PageFallback) }, page);
}

/** The page element for a route. Lesson, practice and glossary load with their route. */
export function renderPage(route: Route): ReactElement {
  switch (route.name) {
    case 'home':
      return createElement(HomePage);
    case 'lesson':
      return lazyPage(route.id, createElement(LessonPage, { id: route.id }));
    case 'practice':
      return lazyPage('practice', createElement(PracticePage));
    case 'glossary':
      return lazyPage('glossary', createElement(GlossaryPage));
    case 'notFound':
      return createElement(NotFoundPage);
  }
}
