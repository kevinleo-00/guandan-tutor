import { describe, expect, it } from 'vitest';
import { isCardCode, type CardCode } from '../cards';
import { classify } from '../rules';
import { LESSONS } from './lessons';
import { DEFAULT_LEVEL, type Lesson } from './types';

/**
 * Every card example in the lessons that the rules engine disagrees with, as readable messages.
 * A `cards` block's `combo` label must be one of the engine's readings at the block's level
 * (default 2), or the engine must find no reading when the label is 'invalid'.
 */
function exampleProblems(lessons: readonly Lesson[]): string[] {
  const problems: string[] = [];
  for (const lesson of lessons) {
    lesson.blocks.forEach((block, i) => {
      if (block.kind !== 'cards' && block.kind !== 'quiz') return;
      const path = `${lesson.id}.blocks[${i}]`;
      const cards: readonly string[] = block.cards ?? [];
      const bad = cards.filter((c) => !isCardCode(c));
      if (bad.length > 0) {
        problems.push(`${path}: invalid card codes ${bad.join(', ')}`);
        return;
      }
      if (block.kind !== 'cards' || block.combo === undefined) return;
      const level = block.level ?? DEFAULT_LEVEL;
      const readings = classify(cards as readonly CardCode[], level).map((c) => c.type);
      const ok = block.combo === 'invalid' ? readings.length === 0 : readings.includes(block.combo);
      if (!ok) {
        problems.push(
          `${path}: ${cards.join(' ')} at level ${level} is labelled ${block.combo}, ` +
            `but the engine reads [${readings.join(', ')}]`,
        );
      }
    });
  }
  return problems;
}

describe('lesson card examples agree with the rules engine', () => {
  it('has no wrong combo labels or card codes in any lesson', () => {
    expect(exampleProblems(LESSONS)).toEqual([]);
  });
});

describe('exampleProblems (the test helper itself)', () => {
  const lesson = (blocks: Lesson['blocks']): Lesson => ({
    id: 'combinations',
    title: { en: 't', zh: '题' },
    summary: { en: 's', zh: '概' },
    blocks,
  });

  it('accepts correct labels, wild-card readings, invalid examples and unlabelled cards', () => {
    expect(
      exampleProblems([
        lesson([
          { kind: 'cards', cards: ['S3', 'D3'], combo: 'pair' },
          { kind: 'cards', cards: ['S5', 'D5', 'C5', 'H7', 'H7'], level: '7', combo: 'fullHouse' },
          { kind: 'cards', cards: ['S5', 'D5', 'C5', 'H7', 'H7'], level: '7', combo: 'bomb' },
          { kind: 'cards', cards: ['LJ', 'BJ'], combo: 'invalid' },
          { kind: 'cards', cards: ['S3', 'D9'] },
          {
            kind: 'quiz',
            question: { en: 'q', zh: '问' },
            cards: ['BJ'],
            options: [
              { en: 'a', zh: '甲' },
              { en: 'b', zh: '乙' },
            ],
            answer: 0,
            explanation: { en: 'e', zh: '解' },
          },
        ]),
      ]),
    ).toEqual([]);
  });

  it('reports wrong labels, wrongly invalid examples and bad card codes', () => {
    expect(
      exampleProblems([
        lesson([
          { kind: 'heading', text: { en: 'h', zh: '标' } },
          { kind: 'cards', cards: ['S3', 'D4'], combo: 'pair' },
          // The default level is 2, so H5 is not wild here.
          { kind: 'cards', cards: ['S3', 'H5'], combo: 'pair' },
          { kind: 'cards', cards: ['S3', 'S4', 'S5', 'S6', 'S7'], combo: 'straight' },
          { kind: 'cards', cards: ['S3', 'D3'], combo: 'invalid' },
          { kind: 'cards', cards: ['SJ', 'XX' as CardCode], combo: 'pair' },
          {
            kind: 'quiz',
            question: { en: 'q', zh: '问' },
            cards: ['SJ2' as CardCode],
            options: [
              { en: 'a', zh: '甲' },
              { en: 'b', zh: '乙' },
            ],
            answer: 1,
            explanation: { en: 'e', zh: '解' },
          },
        ]),
      ]),
    ).toEqual([
      'combinations.blocks[1]: S3 D4 at level 2 is labelled pair, but the engine reads []',
      'combinations.blocks[2]: S3 H5 at level 2 is labelled pair, but the engine reads []',
      'combinations.blocks[3]: S3 S4 S5 S6 S7 at level 2 is labelled straight, but the engine reads [straightFlush]',
      'combinations.blocks[4]: S3 D3 at level 2 is labelled invalid, but the engine reads [pair]',
      'combinations.blocks[5]: invalid card codes XX',
      'combinations.blocks[6]: invalid card codes SJ2',
    ]);
  });
});
