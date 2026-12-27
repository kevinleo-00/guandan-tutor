import { describe, expect, it } from 'vitest';
import type { CardCode, Rank } from '../../cards';
import type { Block, Lesson } from '../types';
import { lesson as tableAndTeams } from './table-and-teams';
import { lesson as cardsAndStrength } from './cards-and-strength';
import { lesson as levelAndWildCards } from './level-and-wild-cards';

// Acceptance checks for ticket 08 (lessons 1-3). The shared invariants live in content.test.ts.

const BASICS: readonly Lesson[] = [tableAndTeams, cardsAndStrength, levelAndWildCards];

/** Every English string a reader sees in the lesson body, in reading order. */
function englishTexts(block: Block): string[] {
  switch (block.kind) {
    case 'heading':
    case 'text':
    case 'tip':
      return [block.text.en];
    case 'list':
      return block.items.map((item) => item.en);
    case 'seating':
    case 'cards':
      return block.caption ? [block.caption.en] : [];
    case 'quiz':
      return [block.question.en, ...block.options.map((o) => o.en), block.explanation.en];
  }
}

const bodyText = (lesson: Lesson) => lesson.blocks.flatMap(englishTexts);

function wordCount(lesson: Lesson): number {
  return bodyText(lesson)
    .join(' ')
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

/** Rank of a suited card, or the joker code itself. */
const rankOf = (code: CardCode) => (code === 'LJ' || code === 'BJ' ? code : code.slice(1));

/** Ranks of all unlabelled card rows at this level, joined in lesson order. */
function strengthRows(lesson: Lesson, level: Rank): string[] {
  return lesson.blocks.flatMap((b) =>
    b.kind === 'cards' && b.level === level && b.combo === undefined ? b.cards.map(rankOf) : [],
  );
}

function containsRun(haystack: readonly string[], run: readonly string[]): boolean {
  return haystack.some((_, i) => run.every((item, j) => haystack[i + j] === item));
}

describe.each(BASICS.map((l) => [l.id, l] as const))('lesson %s', (_, lesson) => {
  it('reads in about 3 minutes (250-450 English words)', () => {
    const words = wordCount(lesson);
    expect(words).toBeGreaterThanOrEqual(250);
    expect(words).toBeLessThanOrEqual(450);
  });

  it('has a cards or seating block and a tip', () => {
    expect(lesson.blocks.some((b) => b.kind === 'cards' || b.kind === 'seating')).toBe(true);
    expect(lesson.blocks.some((b) => b.kind === 'tip')).toBe(true);
  });

  it('has 2-3 quizzes', () => {
    const quizzes = lesson.blocks.filter((b) => b.kind === 'quiz');
    expect(quizzes.length).toBeGreaterThanOrEqual(2);
    expect(quizzes.length).toBeLessThanOrEqual(3);
  });

  it('uses plain hyphens, never em or en dashes', () => {
    const json = JSON.stringify(lesson);
    expect(json).not.toMatch(/[\u2013\u2014]/);
  });

  it('never uses SJ for the small joker', () => {
    expect(bodyText(lesson).join(' ')).not.toMatch(/\bSJ\b/);
  });
});

// Key glossary terms each lesson uses. In English text, the first use carries the Chinese name.
interface KeyTerm {
  term: RegExp;
  zh: string;
}

const KEY_TERMS: readonly (readonly [Lesson, readonly KeyTerm[]])[] = [
  [
    tableAndTeams,
    [
      { term: /\bGuandan\b/, zh: '掼蛋' },
      { term: /\bteams?\b/i, zh: '队伍' },
      { term: /\bdeals?\b/i, zh: '一局' },
      { term: /\blevels?\b(?! cards?)/i, zh: '级' },
      { term: /\bfirst out\b/i, zh: '头游' },
    ],
  ],
  [
    cardsAndStrength,
    [
      { term: /\branks?\b/i, zh: '点数' },
      { term: /\bsmall jokers?\b/i, zh: '小王' },
      { term: /\bbig jokers?\b/i, zh: '大王' },
      { term: /\blevel cards?\b/i, zh: '级牌' },
    ],
  ],
  [
    levelAndWildCards,
    [
      { term: /\blevels?\b(?! cards?)/i, zh: '级' },
      { term: /\blevel cards?\b/i, zh: '级牌' },
      { term: /\bwild cards?\b/i, zh: '逢人配' },
      { term: /\bdeals?\b/i, zh: '一局' },
      { term: /\bsmall jokers?\b/i, zh: '小王' },
      { term: /\bbig jokers?\b/i, zh: '大王' },
    ],
  ],
];

/** Body text without headings: a heading stays short, so the first use in running text counts. */
const runningText = (lesson: Lesson) =>
  lesson.blocks.flatMap((b) => (b.kind === 'heading' ? [] : englishTexts(b))).join('\n');

describe.each(KEY_TERMS.map(([l, terms]) => [l.id, l, terms] as const))(
  'lesson %s key terms',
  (_, lesson, terms) => {
    it.each(terms.map((k) => [k.zh, k] as const))(
      'gives the Chinese name %s on first English use',
      (_, { term, zh }) => {
        const text = runningText(lesson);
        const match = term.exec(text);
        expect(match, `term ${term} is used`).not.toBeNull();
        const after = text.slice(match!.index + match![0].length);
        expect(after.startsWith(` (${zh}`), `"${match![0]}" is followed by (${zh})`).toBe(true);
      },
    );
  },
);

describe('lesson 1: table and teams', () => {
  it('shows the seating diagram', () => {
    expect(tableAndTeams.blocks.some((b) => b.kind === 'seating')).toBe(true);
  });

  it('states the goal: empty your hand early and raise the level from 2 to A', () => {
    const text = bodyText(tableAndTeams).join('\n');
    expect(text).toMatch(/empty your hand/i);
    expect(text).toMatch(/from 2 (all the way )?(up )?to A\b/);
  });

  it('says partners sit opposite each other', () => {
    expect(bodyText(tableAndTeams).join('\n')).toMatch(/opposite/i);
  });
});

describe('lesson 2: cards and strength', () => {
  it('shows the full strength order at level 2 as card rows', () => {
    expect(
      containsRun(strengthRows(cardsAndStrength, '2'), [
        ...['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'],
        ...['2', 'LJ', 'BJ'],
      ]),
    ).toBe(true);
  });

  it('does not use a hearts level card before wild cards are taught', () => {
    const cards = cardsAndStrength.blocks.flatMap((b) =>
      b.kind === 'cards' || b.kind === 'quiz' ? (b.cards ?? []) : [],
    );
    expect(cards).not.toContain('H2');
  });

  it('says suits do not matter and counts 108 cards', () => {
    const text = bodyText(cardsAndStrength).join('\n');
    expect(text).toMatch(/suits? (never|don't|do not) matter/i);
    expect(text).toMatch(/\b108\b/);
  });
});

describe('lesson 3: level and wild cards', () => {
  it('shows the strength order at level 7, with 7s above A', () => {
    expect(
      containsRun(strengthRows(levelAndWildCards, '7'), [
        ...['2', '3', '4', '5', '6', '8', '9', '10', 'J', 'Q', 'K', 'A'],
        ...['7', 'LJ', 'BJ'],
      ]),
    ).toBe(true);
  });

  it('shows both hearts level cards as wild cards with level set', () => {
    const shown = levelAndWildCards.blocks.some(
      (b) =>
        b.kind === 'cards' &&
        b.level !== undefined &&
        b.cards.filter((c) => c === `H${b.level}`).length === 2,
    );
    expect(shown).toBe(true);
  });

  it('states that a wild card cannot stand in for a joker, with an invalid example', () => {
    expect(bodyText(levelAndWildCards).join('\n')).toMatch(/cannot stand in for a joker/i);
    const invalid = levelAndWildCards.blocks.some(
      (b) =>
        b.kind === 'cards' &&
        b.combo === 'invalid' &&
        b.level !== undefined &&
        b.cards.includes(`H${b.level}`) &&
        b.cards.some((c) => c === 'LJ' || c === 'BJ'),
    );
    expect(invalid).toBe(true);
  });
});
