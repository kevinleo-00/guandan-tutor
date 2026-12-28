import type { Lesson, LessonId } from '../types';

/** One chunk per lesson body, loaded with the lesson route. */
const LOADERS: Record<LessonId, () => Promise<{ lesson: Lesson }>> = {
  'table-and-teams': () => import('./table-and-teams'),
  'cards-and-strength': () => import('./cards-and-strength'),
  'level-and-wild-cards': () => import('./level-and-wild-cards'),
  combinations: () => import('./combinations'),
  bombs: () => import('./bombs'),
  'playing-a-trick': () => import('./playing-a-trick'),
  'finishing-and-levels': () => import('./finishing-and-levels'),
  tribute: () => import('./tribute'),
  'winning-the-match': () => import('./winning-the-match'),
};

const cache = new Map<string, Promise<Lesson | undefined>>();

/** The lesson body for `id`, or undefined when `id` is not a lesson. Cached for the page lifetime. */
export function loadLesson(id: string): Promise<Lesson | undefined> {
  const load = LOADERS[id as LessonId];
  if (!load) return Promise.resolve(undefined);
  let pending = cache.get(id);
  if (!pending) {
    pending = load().then((mod) => mod.lesson);
    cache.set(id, pending);
  }
  return pending;
}
