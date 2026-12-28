import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageSwitch } from '../app/LanguageSwitch';
import { celebrate } from '../components/celebrate';
import { LESSONS } from '../content/lessons';
import type { Lesson } from '../content/types';
import { LocaleProvider, type Locale } from '../i18n';
import { LessonPage } from './LessonPage';

vi.mock('../components/celebrate', () => ({ celebrate: vi.fn() }));

const FIRST = LESSONS[0]!;
const SECOND = LESSONS[1]!;
const LAST = LESSONS[LESSONS.length - 1]!;

function renderLesson(id: string, locale: Locale = 'en') {
  const view = render(
    <LocaleProvider initial={locale}>
      <LanguageSwitch />
      <LessonPage id={id} />
    </LocaleProvider>,
  );
  const rerender = (next: string) =>
    view.rerender(
      <LocaleProvider initial={locale}>
        <LanguageSwitch />
        <LessonPage id={next} />
      </LocaleProvider>,
    );
  return { ...view, rerender, user: userEvent.setup() };
}

function lessonNav(name = 'Lesson navigation') {
  return screen.getByRole('navigation', { name });
}

/** Answers every quiz in the lesson correctly, in order. */
async function answerAll(lesson: Lesson, user: ReturnType<typeof userEvent.setup>) {
  for (const block of lesson.blocks) {
    if (block.kind !== 'quiz') continue;
    const group = screen.getByRole('radiogroup', { name: block.question.en });
    await user.click(within(group).getByRole('radio', { name: block.options[block.answer]!.en }));
    await user.click(within(group.closest('form')!).getByRole('button', { name: 'Check' }));
  }
}

describe('LessonPage', () => {
  beforeEach(() => {
    vi.mocked(celebrate).mockClear();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the lesson number, title, course position and blocks', () => {
    renderLesson(SECOND.id);
    expect(screen.getByRole('heading', { level: 1, name: SECOND.title.en })).toBeInTheDocument();
    expect(screen.getByText(`Lesson 2 of ${LESSONS.length}`)).toBeInTheDocument();
    const progress = screen.getByRole('progressbar');
    expect(progress).toHaveAttribute('value', '2');
    expect(progress).toHaveAttribute('max', String(LESSONS.length));
    expect(screen.getAllByRole('radiogroup')).toHaveLength(
      SECOND.blocks.filter((b) => b.kind === 'quiz').length,
    );
  });

  it('links only forward from the first lesson', () => {
    renderLesson(FIRST.id);
    const links = within(lessonNav()).getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName(`Next: ${SECOND.title.en}`);
    expect(links[0]).toHaveAttribute('href', `#/lesson/${SECOND.id}`);
  });

  it('links back and forward from a middle lesson', () => {
    renderLesson(SECOND.id);
    const links = within(lessonNav()).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      `#/lesson/${FIRST.id}`,
      `#/lesson/${LESSONS[2]!.id}`,
    ]);
    expect(links[0]).toHaveAccessibleName(`Previous: ${FIRST.title.en}`);
  });

  it('sends the last lesson on to Practice', () => {
    renderLesson(LAST.id);
    const links = within(lessonNav()).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      `#/lesson/${LESSONS[LESSONS.length - 2]!.id}`,
      '#/practice',
    ]);
    expect(links[1]).toHaveAccessibleName('Next: Practice');
  });

  it('renders the not-found page for an unknown lesson id', () => {
    renderLesson('no-such-lesson');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  });

  it('re-renders the same lesson in Chinese, title included', async () => {
    const { user } = renderLesson(SECOND.id);
    expect(document.title).toBe(`${SECOND.title.en} - Guandan Tutor`);
    await user.click(screen.getByRole('button', { name: '中文' }));
    expect(screen.getByRole('heading', { level: 1, name: SECOND.title.zh })).toBeInTheDocument();
    expect(screen.getByText(`第2课，共${LESSONS.length}课`)).toBeInTheDocument();
    expect(within(lessonNav('课程导航')).getAllByRole('link')[1]).toHaveAccessibleName(
      `下一课：${LESSONS[2]!.title.zh}`,
    );
    expect(document.title).toBe(`${SECOND.title.zh} - 掼蛋入门`);
  });

  it('celebrates once every quiz in the lesson is right', async () => {
    const { user } = renderLesson(FIRST.id);
    expect(screen.queryByText('Lesson complete!')).not.toBeInTheDocument();

    const quizzes = FIRST.blocks.filter((b) => b.kind === 'quiz');
    expect(quizzes.length).toBeGreaterThan(1);
    await answerAll({ ...FIRST, blocks: quizzes.slice(0, -1) }, user);
    expect(celebrate).not.toHaveBeenCalled();

    await answerAll({ ...FIRST, blocks: quizzes.slice(-1) }, user);
    expect(celebrate).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Lesson complete!')).toBeInTheDocument();
  });

  it('says the lesson is complete in Chinese', async () => {
    renderLesson(FIRST.id, 'zh');
    const user = userEvent.setup();
    for (const block of FIRST.blocks) {
      if (block.kind !== 'quiz') continue;
      const group = screen.getByRole('radiogroup', { name: block.question.zh });
      await user.click(within(group).getByRole('radio', { name: block.options[block.answer]!.zh }));
      await user.click(within(group.closest('form')!).getByRole('button', { name: '提交' }));
    }
    expect(celebrate).toHaveBeenCalledTimes(1);
    expect(screen.getByText('本课完成！')).toBeInTheDocument();
  });

  it('hides the lesson-complete toast after a few seconds', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderLesson(FIRST.id);
    await answerAll(FIRST, userEvent.setup({ advanceTimers: vi.advanceTimersByTime }));
    expect(screen.getByText('Lesson complete!')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.queryByText('Lesson complete!')).not.toBeInTheDocument();
  });

  it('starts fresh when the lesson changes', async () => {
    const { user, rerender } = renderLesson(FIRST.id);
    await answerAll(FIRST, user);
    expect(screen.getByText('Lesson complete!')).toBeInTheDocument();

    rerender(SECOND.id);
    expect(screen.getByRole('heading', { level: 1, name: SECOND.title.en })).toBeInTheDocument();
    expect(screen.queryByText('Lesson complete!')).not.toBeInTheDocument();
    for (const status of screen.getAllByRole('status')) expect(status).toBeEmptyDOMElement();

    rerender(FIRST.id);
    for (const radio of screen.getAllByRole('radio')) expect(radio).not.toBeChecked();
  });
});
