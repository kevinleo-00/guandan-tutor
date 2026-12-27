import { describe, expect, it } from 'vitest';
import type { CardCode, ComboType } from '../../cards';
import type { Block, Lesson } from '../types';
import { lesson as bombs } from './bombs';
import { lesson as combinations } from './combinations';

// Ticket 09 acceptance checks that the shared content tests can't express. Whether each
// `combo` label is right is proven against the rules engine by `examples.test.ts`.

type CardsBlock = Extract<Block, { kind: 'cards' }>;

function cardsBlocks(lesson: Lesson, combo?: ComboType | 'invalid'): CardsBlock[] {
  return lesson.blocks.filter(
    (b): b is CardsBlock => b.kind === 'cards' && (combo === undefined || b.combo === combo),
  );
}

function ranks(cards: readonly CardCode[]): string[] {
  return cards.map((c) => (c === 'LJ' || c === 'BJ' ? c : c.slice(1)));
}

function englishWords(lesson: Lesson): number {
  const text: string[] = [];
  const walk = (value: unknown) => {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value !== null && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      if (typeof record.en === 'string') text.push(record.en);
      Object.values(record).forEach(walk);
    }
  };
  walk(lesson.blocks);
  return text.join(' ').split(/\s+/).filter(Boolean).length;
}

describe.each([
  ['combinations', combinations],
  ['bombs', bombs],
])('lesson %s', (id, lesson) => {
  it('has the registry id', () => {
    expect(lesson.id).toBe(id);
  });

  it('reads in about 3-4 minutes', () => {
    const words = englishWords(lesson);
    expect(words).toBeGreaterThanOrEqual(400);
    expect(words).toBeLessThanOrEqual(800);
  });

  it('has at least one tip', () => {
    expect(lesson.blocks.filter((b) => b.kind === 'tip').length).toBeGreaterThanOrEqual(1);
  });

  it('has 3 quizzes with explanations, at least one showing cards', () => {
    const quizzes = lesson.blocks.filter((b) => b.kind === 'quiz');
    expect(quizzes).toHaveLength(3);
    expect(quizzes.some((q) => q.cards && q.cards.length > 0)).toBe(true);
  });
});

describe('combinations lesson', () => {
  it.each<ComboType>(['single', 'pair', 'triple', 'fullHouse', 'straight', 'tube', 'plate'])(
    'shows a labelled %s example',
    (combo) => {
      expect(cardsBlocks(combinations, combo).length).toBeGreaterThanOrEqual(1);
    },
  );

  it('shows A-low and A-high straights', () => {
    const straights = cardsBlocks(combinations, 'straight').map((b) => ranks(b.cards));
    expect(straights).toContainEqual(['A', '2', '3', '4', '5']);
    expect(straights).toContainEqual(['10', 'J', 'Q', 'K', 'A']);
  });

  it('shows Q-K-A-2-3 as an invalid wrap', () => {
    const invalid = cardsBlocks(combinations, 'invalid').map((b) => ranks(b.cards));
    expect(invalid).toContainEqual(['Q', 'K', 'A', '2', '3']);
  });

  it('shows a small and a big joker as an invalid pair', () => {
    const invalid = cardsBlocks(combinations, 'invalid').map((b) => [...b.cards].sort());
    expect(invalid).toContainEqual(['BJ', 'LJ']);
  });

  it('states the following rule', () => {
    const text = combinations.blocks
      .flatMap((b) => (b.kind === 'list' ? b.items : 'text' in b ? [b.text] : []))
      .map((t) => t.en)
      .join(' ');
    expect(text).toMatch(/same type/i);
    expect(text).toMatch(/same number of cards/i);
    expect(text).toMatch(/any bomb/i);
  });
});

describe('bombs lesson', () => {
  it('shows a 4-card bomb and a bigger bomb', () => {
    const sizes = cardsBlocks(bombs, 'bomb').map((b) => b.cards.length);
    expect(sizes).toContain(4);
    expect(Math.max(...sizes)).toBeGreaterThan(4);
  });

  it.each<ComboType>(['straightFlush', 'jokerBomb'])('shows a labelled %s', (combo) => {
    expect(cardsBlocks(bombs, combo).length).toBeGreaterThanOrEqual(1);
  });

  it('shows a wild-card bomb with its level set', () => {
    const wildBombs = cardsBlocks(bombs, 'bomb').filter(
      (b) => b.level !== undefined && b.cards.includes(`H${b.level}`),
    );
    expect(wildBombs.length).toBeGreaterThanOrEqual(1);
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
