import { describe, expect, it } from 'vitest';
import type { CardCode, ComboType } from '../../cards';
import type { Block, Lesson } from '../types';
import { lesson as bombs } from './bombs';
import { lesson as combinations } from './combinations';

// Acceptance checks for lessons 4 and 5 (ticket 09). Whether each `combo` label is correct
// is checked against the rules engine by `src/content/examples.test.ts` (added by ticket 02).

type CardsBlock = Extract<Block, { kind: 'cards' }>;

function cardsBlocks(lesson: Lesson, combo?: ComboType | 'invalid'): CardsBlock[] {
  return lesson.blocks.filter(
    (b): b is CardsBlock => b.kind === 'cards' && (combo === undefined || b.combo === combo),
  );
}

/** Ranks in play order; jokers stay as their codes. */
function ranks(cards: readonly CardCode[]): string[] {
  return cards.map((c) => (c === 'LJ' || c === 'BJ' ? c : c.slice(1)));
}

/** Every English string in the lesson's blocks, in order. */
function englishTexts(lesson: Lesson): string[] {
  const texts: string[] = [];
  const walk = (value: unknown) => {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value !== null && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      if (typeof record.en === 'string') texts.push(record.en);
      Object.values(record).forEach(walk);
    }
  };
  walk(lesson.blocks);
  return texts;
}

function wordCount(lesson: Lesson): number {
  return englishTexts(lesson).join(' ').split(/\s+/).filter(Boolean).length;
}

describe.each([
  ['combinations', combinations],
  ['bombs', bombs],
])('lesson %s', (id, lesson) => {
  it('uses its registry id', () => {
    expect(lesson.id).toBe(id);
  });

  it('has 400-800 English words (about 3-4 minutes of reading)', () => {
    const words = wordCount(lesson);
    expect(words).toBeGreaterThanOrEqual(400);
    expect(words).toBeLessThanOrEqual(800);
  });

  it('calls hearts 红桃, never 红心', () => {
    expect(JSON.stringify(lesson)).not.toContain('红心');
  });

  it('has at least one tip', () => {
    expect(lesson.blocks.filter((b) => b.kind === 'tip').length).toBeGreaterThanOrEqual(1);
  });

  it('has exactly 3 quizzes, at least one showing cards', () => {
    const quizzes = lesson.blocks.filter((b) => b.kind === 'quiz');
    expect(quizzes).toHaveLength(3);
    expect(quizzes.some((q) => q.cards && q.cards.length > 0)).toBe(true);
  });
});

describe('combinations lesson', () => {
  const text = englishTexts(combinations).join(' ');

  it.each<ComboType>(['single', 'pair', 'triple', 'fullHouse', 'straight', 'tube', 'plate'])(
    'shows a labelled %s example',
    (combo) => {
      expect(cardsBlocks(combinations, combo).length).toBeGreaterThanOrEqual(1);
    },
  );

  it.each<[ComboType, string[], string[]]>([
    ['straight', ['A', '2', '3', '4', '5'], ['10', 'J', 'Q', 'K', 'A']],
    ['tube', ['A', 'A', '2', '2', '3', '3'], ['Q', 'Q', 'K', 'K', 'A', 'A']],
    ['plate', ['A', 'A', 'A', '2', '2', '2'], ['K', 'K', 'K', 'A', 'A', 'A']],
  ])('shows a %s with A low and with A high', (combo, aLow, aHigh) => {
    const shown = cardsBlocks(combinations, combo).map((b) => ranks(b.cards));
    expect(shown).toContainEqual(aLow);
    expect(shown).toContainEqual(aHigh);
  });

  it('shows Q-K-A-2-3 as an invalid wrap', () => {
    const invalid = cardsBlocks(combinations, 'invalid').map((b) => ranks(b.cards));
    expect(invalid).toContainEqual(['Q', 'K', 'A', '2', '3']);
  });

  it('shows a small and a big joker as an invalid pair', () => {
    const invalid = cardsBlocks(combinations, 'invalid').map((b) => [...b.cards].sort());
    expect(invalid).toContainEqual(['BJ', 'LJ']);
  });

  it('gives the Chinese name on the first mention of bombs', () => {
    expect(text.match(/bombs?\b.{0,5}/i)?.[0]).toMatch(/\(炸弹\)/);
  });

  it('gives the 三同张 and 三同连张 aliases in English', () => {
    expect(text).toContain('三同张');
    expect(text).toContain('三同连张');
  });

  it('states the following rule, with a straight showing the fixed card count', () => {
    expect(text).toMatch(/same type/i);
    expect(text).toMatch(/any bomb/i);
    expect(text).toMatch(
      /Same number of cards: every type here has a fixed size\. A straight is always exactly 5 cards/,
    );
  });
});

describe('bombs lesson', () => {
  const text = englishTexts(bombs).join(' ');

  it('shows a 4-card bomb and a bigger bomb', () => {
    const sizes = cardsBlocks(bombs, 'bomb').map((b) => b.cards.length);
    expect(sizes).toContain(4);
    expect(Math.max(...sizes)).toBeGreaterThan(4);
  });

  it.each<ComboType>(['straightFlush', 'jokerBomb'])('shows a labelled %s', (combo) => {
    expect(cardsBlocks(bombs, combo).length).toBeGreaterThanOrEqual(1);
  });

  it.each<ComboType>(['bomb', 'straightFlush'])(
    'shows a %s that uses a wild card, with its level set',
    (combo) => {
      const withWild = cardsBlocks(bombs, combo).filter(
        (b) => b.level !== undefined && b.cards.includes(`H${b.level}`),
      );
      expect(withWild.length).toBeGreaterThanOrEqual(1);
    },
  );

  it('says wild cards join bombs of other ranks and can fill a gap in a straight flush', () => {
    expect(text).toMatch(/wild cards \([^)]*\) can join a bomb of any other rank/);
    expect(text).toMatch(/wild card can also fill a gap in a straight flush/);
  });

  it('limits "more cards win" to bombs of one rank', () => {
    expect(text).toMatch(/Among these bombs, more cards always win/);
  });

  it('lists the full bomb order from low to high', () => {
    const lists = bombs.blocks.flatMap((b) =>
      b.kind === 'list' ? [b.items.map((i) => i.en).join(' | ')] : [],
    );
    expect(lists).toContainEqual(
      expect.stringMatching(
        /4-card.*5-card.*straight flush.*6-card.*7-card.*8-card.*9-card.*10-card.*joker bomb/i,
      ),
    );
  });
});
