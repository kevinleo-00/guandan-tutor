import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LESSONS } from '../content/lessons';
import { LanguageSwitch } from '../app/LanguageSwitch';
import { LocaleProvider, type Locale } from '../i18n';
import { HomePage } from './HomePage';

function renderHome(locale: Locale = 'en') {
  return render(
    <LocaleProvider initial={locale}>
      <LanguageSwitch />
      <HomePage />
    </LocaleProvider>,
  );
}

describe('HomePage', () => {
  it('greets the learner with Mimi, the pitch and a start button', () => {
    const { container } = renderHome();
    expect(screen.getByRole('heading', { level: 1, name: 'Guandan Tutor' })).toBeInTheDocument();
    expect(screen.getByText(/team card game/)).toBeInTheDocument();
    expect(container.querySelector('svg')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Start learning' })).toHaveAttribute(
      'href',
      '#/lesson/table-and-teams',
    );
  });

  it('lists every lesson in course order with its summary', () => {
    renderHome();
    const list = screen.getByRole('list', { name: 'Lessons' });
    const links = within(list).getAllByRole('link');
    expect(links).toHaveLength(LESSONS.length);
    LESSONS.forEach((lesson, i) => {
      expect(links[i]).toHaveAttribute('href', `#/lesson/${lesson.id}`);
      expect(links[i]).toHaveTextContent(lesson.title.en);
      expect(links[i]).toHaveTextContent(lesson.summary.en);
      expect(links[i]).toHaveTextContent(String(i + 1));
    });
  });

  it('renders in Chinese', () => {
    renderHome('zh');
    expect(screen.getByRole('heading', { level: 1, name: '掼蛋入门' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '开始学习' })).toBeInTheDocument();
    const list = screen.getByRole('list', { name: '课程目录' });
    expect(within(list).getAllByRole('link')[0]).toHaveTextContent(LESSONS[0]!.title.zh);
  });

  it('sets the document title in the current locale', async () => {
    renderHome();
    expect(document.title).toBe('Learn Guandan from zero - Guandan Tutor');
    await userEvent.click(screen.getByRole('button', { name: '中文' }));
    expect(document.title).toBe('从零学掼蛋 - 掼蛋入门');
  });

  it('restores the bare app name when the page unmounts', () => {
    const { unmount } = renderHome('zh');
    expect(document.title).toBe('从零学掼蛋 - 掼蛋入门');
    unmount();
    expect(document.title).toBe('掼蛋入门');
  });
});
