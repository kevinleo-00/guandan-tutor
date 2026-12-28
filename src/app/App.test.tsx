import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LocaleProvider, type Locale } from '../i18n';
import { App } from './App';

function renderApp(hash: string, locale: Locale = 'en') {
  window.location.hash = hash;
  return render(
    <LocaleProvider initial={locale}>
      <App />
    </LocaleProvider>,
  );
}

describe('App', () => {
  afterEach(() => {
    window.location.hash = '';
  });

  it.each([
    ['#/', 'Guandan Tutor'],
    ['#/lesson/table-and-teams', 'The table and teams'],
    ['#/practice', 'Practice'],
    ['#/glossary', 'Glossary'],
    ['#/nowhere', 'Page not found'],
  ])('renders the page for %s', (hash, heading) => {
    renderApp(hash);
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });

  it('renders page headings in Chinese', () => {
    renderApp('#/practice', 'zh');
    expect(screen.getByRole('heading', { level: 1, name: '练习' })).toBeInTheDocument();
  });

  it('switches page on hash change', () => {
    renderApp('#/');
    act(() => {
      window.location.hash = '#/glossary';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('heading', { level: 1, name: 'Glossary' })).toBeInTheDocument();
  });
});
