import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { detectLocale, LOCALES, LocaleProvider, STORAGE_KEY, useLocale, type Localized } from '.';

describe('detectLocale', () => {
  it.each([
    ['en', ['zh-CN'], 'en'],
    ['zh', ['en-US'], 'zh'],
  ] as const)(
    'prefers a valid stored value %s over the browser languages',
    (stored, langs, want) => {
      expect(detectLocale(stored, langs)).toBe(want);
    },
  );

  it.each([
    [['zh-CN', 'en-US'], 'zh'],
    [['zh'], 'zh'],
    [['zh-TW'], 'zh'],
    [['ZH-cn'], 'zh'],
    [['en-US', 'zh-CN'], 'en'],
    [['fr-FR'], 'en'],
    [[], 'en'],
  ] as const)('with nothing stored, uses the first browser language %j', (langs, want) => {
    expect(detectLocale(null, langs)).toBe(want);
  });

  it.each(['', 'fr', 'ZH', 'zh-CN', ' en', 'null'])(
    'ignores the invalid stored value %j and falls back to detection',
    (stored) => {
      expect(detectLocale(stored, ['zh-CN'])).toBe('zh');
      expect(detectLocale(stored, ['en-GB'])).toBe('en');
    },
  );

  it('lists both locales', () => {
    expect(LOCALES).toEqual(['en', 'zh']);
  });
});

const GREETING: Localized = { en: 'Hello', zh: '你好' };
const COUNT: Localized<(n: number) => string> = {
  en: (n) => `${n} cards`,
  zh: (n) => `${n} 张牌`,
};

function Probe() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div>
      <p data-testid="locale">{locale}</p>
      <p>{t(GREETING)}</p>
      <p>{t(COUNT)(27)}</p>
      <button onClick={() => setLocale('zh')}>to zh</button>
      <button onClick={() => setLocale('en')}>to en</button>
    </div>
  );
}

function mockLanguages(languages: string[]) {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);
}

describe('LocaleProvider and useLocale', () => {
  it('detects the browser language on mount and sets <html lang>', () => {
    mockLanguages(['zh-CN']);
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>,
    );
    expect(screen.getByText('你好')).toBeInTheDocument();
    expect(screen.getByText('27 张牌')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('zh-CN');
  });

  it('uses the stored choice over the browser language', () => {
    mockLanguages(['zh-CN']);
    localStorage.setItem(STORAGE_KEY, 'en');
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>,
    );
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
  });

  it('ignores an invalid stored value', () => {
    mockLanguages(['en-US']);
    localStorage.setItem(STORAGE_KEY, 'klingon');
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>,
    );
    expect(screen.getByTestId('locale')).toHaveTextContent('en');
  });

  it('uses the initial prop over detection', () => {
    mockLanguages(['en-US']);
    render(
      <LocaleProvider initial="zh">
        <Probe />
      </LocaleProvider>,
    );
    expect(screen.getByText('你好')).toBeInTheDocument();
  });

  it('does not persist a detected locale until the user chooses one', () => {
    mockLanguages(['zh-CN']);
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>,
    );
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('setLocale re-renders, persists and updates <html lang>', async () => {
    mockLanguages(['en-US']);
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'to zh' }));
    expect(screen.getByText('你好')).toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('zh');
    expect(document.documentElement.lang).toBe('zh-CN');

    await userEvent.click(screen.getByRole('button', { name: 'to en' }));
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('keeps working when localStorage throws', async () => {
    mockLanguages(['zh-CN']);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>,
    );
    expect(screen.getByText('你好')).toBeInTheDocument();
    await act(() => userEvent.click(screen.getByRole('button', { name: 'to en' })));
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
  });

  it('throws a clear error when used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow(/LocaleProvider/);
  });
});
