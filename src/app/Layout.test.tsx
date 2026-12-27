import { act, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LocaleProvider, type Locale } from '../i18n';
import { Layout } from './Layout';

function renderLayout(hash: string, locale: Locale = 'en') {
  window.location.hash = hash;
  return render(
    <LocaleProvider initial={locale}>
      <Layout>
        <main>page body</main>
      </Layout>
    </LocaleProvider>,
  );
}

function navLink(name: string) {
  return within(screen.getByRole('navigation')).getByRole('link', { name });
}

describe('Layout', () => {
  afterEach(() => {
    window.location.hash = '';
  });

  it('renders the page inside a header with the app name linking home', () => {
    renderLayout('#/practice');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Guandan Tutor' })).toHaveAttribute('href', '#/');
    expect(screen.getByRole('main')).toHaveTextContent('page body');
  });

  it('links to every section', () => {
    renderLayout('#/');
    expect(navLink('Lessons')).toHaveAttribute('href', '#/');
    expect(navLink('Practice')).toHaveAttribute('href', '#/practice');
    expect(navLink('Glossary')).toHaveAttribute('href', '#/glossary');
  });

  it.each([
    ['#/', 'Lessons', 'page'],
    ['#/lesson/bombs', 'Lessons', 'true'],
    ['#/practice', 'Practice', 'page'],
    ['#/glossary', 'Glossary', 'page'],
  ])('on %s marks %s as the current section', (hash, current, value) => {
    renderLayout(hash);
    for (const name of ['Lessons', 'Practice', 'Glossary']) {
      if (name === current) expect(navLink(name)).toHaveAttribute('aria-current', value);
      else expect(navLink(name)).not.toHaveAttribute('aria-current');
    }
  });

  it('marks no section on the not-found page', () => {
    renderLayout('#/nowhere');
    for (const name of ['Lessons', 'Practice', 'Glossary']) {
      expect(navLink(name)).not.toHaveAttribute('aria-current');
    }
  });

  it('follows hash changes', () => {
    renderLayout('#/');
    act(() => {
      window.location.hash = '#/glossary';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(navLink('Glossary')).toHaveAttribute('aria-current', 'page');
    expect(navLink('Lessons')).not.toHaveAttribute('aria-current');
  });

  it('renders the header in Chinese', () => {
    renderLayout('#/practice', 'zh');
    expect(screen.getByRole('link', { name: '掼蛋入门' })).toHaveAttribute('href', '#/');
    expect(navLink('课程')).toHaveAttribute('href', '#/');
    expect(navLink('练习')).toHaveAttribute('aria-current', 'page');
    expect(navLink('术语表')).toHaveAttribute('href', '#/glossary');
  });

  it('has a language switch', () => {
    renderLayout('#/');
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
  });
});
