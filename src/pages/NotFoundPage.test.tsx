import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LocaleProvider, type Locale } from '../i18n';
import { NotFoundPage } from './NotFoundPage';

function renderNotFound(locale: Locale) {
  return render(
    <LocaleProvider initial={locale}>
      <NotFoundPage />
    </LocaleProvider>,
  );
}

describe('NotFoundPage', () => {
  it.each<[Locale, string, RegExp, string, string]>([
    [
      'en',
      'Page not found',
      /Mimi looked everywhere/,
      'Back to home',
      'Page not found - Guandan Tutor',
    ],
    ['zh', '页面不存在', /咪咪找遍了/, '回到首页', '页面不存在 - 掼蛋入门'],
  ])(
    'in %s shows Mimi, a friendly message and a link home',
    (locale, heading, message, home, title) => {
      const { container } = renderNotFound(locale);
      expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
      expect(screen.getByText(message)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: home })).toHaveAttribute('href', '#/');
      expect(container.querySelector('svg')).not.toBeNull();
      expect(document.title).toBe(title);
    },
  );
});
