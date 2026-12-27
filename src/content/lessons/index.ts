import type { Lesson, LessonId } from '../types';
import { lesson as bombs } from './bombs';
import { lesson as cardsAndStrength } from './cards-and-strength';
import { lesson as combinations } from './combinations';
import { lesson as finishingAndLevels } from './finishing-and-levels';
import { lesson as levelAndWildCards } from './level-and-wild-cards';
import { lesson as playingATrick } from './playing-a-trick';
import { lesson as tableAndTeams } from './table-and-teams';
import { lesson as tribute } from './tribute';
import { lesson as winningTheMatch } from './winning-the-match';

/** Every lesson, in course order. */
export const LESSONS: readonly Lesson[] = [
  tableAndTeams,
  cardsAndStrength,
  levelAndWildCards,
  combinations,
  bombs,
  playingATrick,
  finishingAndLevels,
  tribute,
  winningTheMatch,
];

export function getLesson(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}

export function neighbors(id: LessonId): { prev?: Lesson; next?: Lesson } {
  const i = LESSONS.findIndex((lesson) => lesson.id === id);
  const prev = i > 0 ? LESSONS[i - 1] : undefined;
  const next = i >= 0 ? LESSONS[i + 1] : undefined;
  return { ...(prev && { prev }), ...(next && { next }) };
}
