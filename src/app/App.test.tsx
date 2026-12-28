import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LocaleProvider, type Locale } from '../i18n';
import { App } from './App';

async function renderApp(hash: string, locale: Locale = 'en') {
  window.location.hash = hash;
  // Lesson, practice and glossary suspend on their first load.
  let view!: ReturnType<typeof render>;
  await act(async () => {
    view = render(
      <LocaleProvider initial={locale}>
        <App />
      </LocaleProvider>,
    );
  });
  return view;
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
  ])('renders the page for %s', async (hash, heading) => {
    await renderApp(hash);
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });

  it('renders page headings in Chinese', async () => {
    await renderApp('#/practice', 'zh');
    expect(await screen.findByRole('heading', { level: 1, name: '练习' })).toBeInTheDocument();
  });

  it('switches page on hash change', async () => {
    await renderApp('#/');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Guandan Tutor' }),
    ).toBeInTheDocument();
    await act(async () => {
      window.location.hash = '#/glossary';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(await screen.findByRole('heading', { level: 1, name: 'Glossary' })).toBeInTheDocument();
  });
});
