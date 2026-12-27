import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { LocaleProvider, STORAGE_KEY, type Locale } from '../i18n';
import { HomePage } from '../pages/HomePage';
import { LanguageSwitch } from './LanguageSwitch';

function renderSwitch(locale: Locale) {
  return render(
    <LocaleProvider initial={locale}>
      <LanguageSwitch />
      <HomePage />
    </LocaleProvider>,
  );
}

describe('LanguageSwitch', () => {
  afterEach(() => {
    window.location.hash = '';
  });

  it('labels each option in its own language and shows which is active', () => {
    renderSwitch('en');
    const group = screen.getByRole('group', { name: 'Language' });
    const zh = screen.getByRole('button', { name: '中文' });
    const en = screen.getByRole('button', { name: 'English' });
    expect(group).toContainElement(zh);
    expect(group).toContainElement(en);
    expect(zh).toHaveAttribute('lang', 'zh-CN');
    expect(en).toHaveAttribute('lang', 'en');
    expect(en).toHaveAttribute('aria-pressed', 'true');
    expect(zh).toHaveAttribute('aria-pressed', 'false');
  });

  it('re-renders the page, persists the choice and updates <html lang>', async () => {
    renderSwitch('en');
    expect(screen.getByRole('heading', { level: 1, name: 'Guandan Tutor' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '中文' }));

    expect(screen.getByRole('heading', { level: 1, name: '掼蛋入门' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '开始学习' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: '语言' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '中文' })).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('zh');
    expect(document.documentElement.lang).toBe('zh-CN');

    await userEvent.click(screen.getByRole('button', { name: 'English' }));

    expect(screen.getByRole('link', { name: 'Start learning' })).toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('works with the keyboard', async () => {
    renderSwitch('zh');
    const user = userEvent.setup();
    const english = screen.getByRole('button', { name: 'English' });
    for (let i = 0; i < 10 && document.activeElement !== english; i++) await user.tab();
    expect(english).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');

    await user.tab({ shift: true });
    await user.keyboard(' ');
    expect(screen.getByRole('button', { name: '中文' })).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('zh');
  });

  it('does not touch the route', async () => {
    window.location.hash = '#/glossary';
    renderSwitch('en');
    await userEvent.click(screen.getByRole('button', { name: '中文' }));
    expect(window.location.hash).toBe('#/glossary');
  });
});
