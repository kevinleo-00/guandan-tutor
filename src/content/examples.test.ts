import { describe, expect, it } from 'vitest';
import { isCardCode, type CardCode, type ComboType } from '../cards';
import { cardStrength, classify, isWild } from '../rules';
import { LESSONS } from './lessons';
import { DEFAULT_LEVEL, type Lesson } from './types';
import type { Rank } from '../cards';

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

/**
 * How the engine answers a quiz that shows cards at a level:
 * - `strongest`: option i names cards[i]; when the strongest cards tie, the answer is the
 *   option after the last card ("They are equal").
 * - `tribute`: option i names cards[i]; the answer is the strongest card that is not wild (a
 *   wild card is never given as tribute).
 * - `reads`: whether the cards read as `type`; the answer is `yes` or `no`.
 */
type QuizCheck =
  | { kind: 'strongest' }
  | { kind: 'tribute' }
  | { kind: 'reads'; type: ComboType; yes: number; no: number };

/** Keyed by `<lesson id>: <English question>`. Every quiz with cards and a level needs one. */
const QUIZ_CHECKS: Record<string, QuizCheck> = {
  'cards-and-strength: At level 2, which card is stronger?': { kind: 'strongest' },
  'cards-and-strength: Which king is stronger?': { kind: 'strongest' },
  'cards-and-strength: Which of these is the strongest card?': { kind: 'strongest' },
  'level-and-wild-cards: At level 7, which card is stronger?': { kind: 'strongest' },
  'level-and-wild-cards: At level 7, do these two cards make a pair of big jokers?': {
    kind: 'reads',
    type: 'pair',
    yes: 0,
    no: 1,
  },
  'tribute: The deal is at level 7. You must pay tribute and have no jokers. These are your three strongest cards. Which one do you give?':
    { kind: 'tribute' },
};

function engineAnswer(check: QuizCheck, cards: readonly CardCode[], level: Rank): number {
  if (check.kind === 'reads') {
    return classify(cards, level).some((c) => c.type === check.type) ? check.yes : check.no;
  }
  const strengths = cards.map((c) =>
    check.kind === 'tribute' && isWild(c, level) ? -Infinity : cardStrength(c, level),
  );
  const top = Math.max(...strengths);
  const strongest = strengths.flatMap((s, i) => (s === top ? [i] : []));
  return strongest.length === 1 ? strongest[0]! : cards.length;
}

describe('quiz answers agree with the rules engine', () => {
  const quizzes = LESSONS.flatMap((lesson) =>
    lesson.blocks.flatMap((block) =>
      block.kind === 'quiz' && block.cards && block.level
        ? [
            {
              key: `${lesson.id}: ${block.question.en}`,
              quiz: block,
              cards: block.cards,
              level: block.level,
            },
          ]
        : [],
    ),
  );

  it('has a check for every quiz with cards and a level, and no stale checks', () => {
    expect(quizzes.map((q) => q.key).sort()).toEqual(Object.keys(QUIZ_CHECKS).sort());
  });

  it.each(quizzes.map((q) => [q.key, q] as const))('%s', (key, { quiz, cards, level }) => {
    const check = QUIZ_CHECKS[key];
    if (!check) return; // reported by the test above
    const answer = engineAnswer(check, cards, level);
    expect(answer).toBeLessThan(quiz.options.length);
    expect(quiz.answer).toBe(answer);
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
