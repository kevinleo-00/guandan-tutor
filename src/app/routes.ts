import { createElement, type ReactElement } from 'react';
import { GlossaryPage } from '../pages/GlossaryPage';
import { HomePage } from '../pages/HomePage';
import { LessonPage } from '../pages/LessonPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PracticePage } from '../pages/PracticePage';
import type { Route } from './router';

/** The page element for a route. */
export function renderPage(route: Route): ReactElement {
  switch (route.name) {
    case 'home':
      return createElement(HomePage);
    case 'lesson':
      // Keyed by id so moving to another lesson starts with fresh page state (quiz answers).
      return createElement(LessonPage, { key: route.id, id: route.id });
    case 'practice':
      return createElement(PracticePage);
    case 'glossary':
      return createElement(GlossaryPage);
    case 'notFound':
      return createElement(NotFoundPage);
  }
}
