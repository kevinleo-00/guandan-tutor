import { describe, expect, it } from 'vitest';
import { getLesson, LESSONS, neighbors } from '.';
import { LESSON_CATALOG } from './catalog';

const CURRICULUM = [
  'table-and-teams',
  'cards-and-strength',
  'level-and-wild-cards',
  'combinations',
  'bombs',
  'playing-a-trick',
  'finishing-and-levels',
  'tribute',
  'winning-the-match',
];

describe('lesson registry', () => {
  it('lists the 9 lessons in curriculum order', () => {
    expect(LESSONS.map((l) => l.id)).toEqual(CURRICULUM);
  });

  it('ships the same id, title and summary the home page loads on its own', () => {
    expect(LESSONS.map(({ id, title, summary }) => ({ id, title, summary }))).toEqual([
      ...LESSON_CATALOG,
    ]);
  });

  it('finds a lesson by id', () => {
    expect(getLesson('bombs')?.id).toBe('bombs');
  });

  it.each(['', 'nope', 'Bombs', 'constructor', 'toString'])('returns undefined for %j', (id) => {
    expect(getLesson(id)).toBeUndefined();
  });

  it('has no previous lesson before the first and no next after the last', () => {
    expect(neighbors('table-and-teams')).toEqual({ next: LESSONS[1] });
    expect(neighbors('winning-the-match')).toEqual({ prev: LESSONS[7] });
  });

  it('links a middle lesson to both neighbors', () => {
    const { prev, next } = neighbors('bombs');
    expect(prev?.id).toBe('combinations');
    expect(next?.id).toBe('playing-a-trick');
  });
});
