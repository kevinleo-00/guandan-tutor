import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { lazy, Suspense } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocaleProvider, type Locale } from '../i18n';
import { LanguageSwitch } from './LanguageSwitch';
import { Layout } from './Layout';
import { useRoute } from './router';

/** Like App: the page comes from the route, so a route change brings new children. */
function TestApp() {
  const route = useRoute();
  return (
    <Layout>
      <main>
        <h1>{route.name}</h1>
        page body
      </main>
    </Layout>
  );
}

function renderLayout(hash: string, locale: Locale = 'en') {
  window.location.hash = hash;
  return render(
    <LocaleProvider initial={locale}>
      <LanguageSwitch />
      <TestApp />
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

  it('on a route change scrolls to the top and focuses the page heading', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    renderLayout('#/');
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.body).toHaveFocus();

    act(() => {
      window.location.hash = '#/glossary';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });

  it('keeps scroll and focus when only the language changes', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    renderLayout('#/');
    await userEvent.click(screen.getAllByRole('button', { name: '中文' })[0]!);
    expect(screen.getByRole('link', { name: '掼蛋入门' })).toBeInTheDocument();
    expect(scrollTo).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveFocus();
  });

  it('has a localized skip link that focuses the page content', async () => {
    renderLayout('#/practice');
    const skip = screen.getByRole('link', { name: 'Skip to content' });
    await userEvent.click(skip);
    expect(window.location.hash).toBe('#/practice');
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });

  it('labels the skip link in Chinese', () => {
    renderLayout('#/', 'zh');
    expect(screen.getByRole('link', { name: '跳到正文' })).toBeInTheDocument();
  });

  it('focuses a lazy page heading once Suspense shows it', async () => {
    let release!: (value: { default: () => React.JSX.Element }) => void;
    const pending = new Promise<{ default: () => React.JSX.Element }>((resolve) => {
      release = resolve;
    });
    const LazyPage = lazy(() => pending);

    function LazyApp() {
      const route = useRoute();
      return (
        <Layout>
          {route.name === 'glossary' ? (
            <Suspense fallback={<p>Loading</p>}>
              <LazyPage />
            </Suspense>
          ) : (
            <main>
              <h1>{route.name}</h1>
              page body
            </main>
          )}
        </Layout>
      );
    }

    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    window.location.hash = '#/';
    render(
      <LocaleProvider initial="en">
        <LazyApp />
      </LocaleProvider>,
    );

    act(() => {
      window.location.hash = '#/glossary';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByText('Loading')).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
    expect(screen.queryByRole('heading', { level: 1, name: 'Glossary' })).not.toBeInTheDocument();

    await act(async () => {
      release({
        default: () => (
          <main>
            <h1>Glossary</h1>
          </main>
        ),
      });
    });
    expect(await screen.findByRole('heading', { level: 1, name: 'Glossary' })).toHaveFocus();
  });

  it('has a language switch', () => {
    renderLayout('#/');
    expect(
      within(screen.getByRole('banner')).getByRole('group', { name: 'Language' }),
    ).toBeInTheDocument();
  });
});
