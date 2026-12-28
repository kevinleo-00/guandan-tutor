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

/** Every string of one language anywhere in the lesson (title, summary, blocks), card codes excluded. */
function allText(lesson: Lesson, locale: 'en' | 'zh'): string {
  const out: string[] = [];
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value !== null && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      if (typeof record[locale] === 'string') out.push(record[locale]);
      Object.values(record).forEach(walk);
    }
  };
  walk(lesson);
  return out.join('\n');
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

  it('never uses SJ in its text, cards or quizzes (SJ is the jack of spades; the small joker is LJ)', () => {
    expect(allText(lesson, 'en')).not.toMatch(/\bSJ\b/);
    expect(allText(lesson, 'zh')).not.toMatch(/\bSJ\b/);
    const shown = lesson.blocks.flatMap((b) =>
      b.kind === 'cards' || b.kind === 'quiz' ? (b.cards ?? []) : [],
    );
    expect(shown).not.toContain('SJ');
  });

  it('calls hearts 红桃, never 红心', () => {
    expect(allText(lesson, 'zh')).not.toMatch(/红心/);
  });

  it('never calls a deal a round or a level a score', () => {
    expect(allText(lesson, 'en')).not.toMatch(/\bround\b|\bscore\b/i);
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

  it('says winning at A needs the partner not to finish last, and points to lesson 9', () => {
    const en = allText(tableAndTeams, 'en');
    expect(en).toMatch(/without the partner finishing last/);
    expect(en).toMatch(/lesson 9/i);
    const zh = allText(tableAndTeams, 'zh');
    expect(zh).toMatch(/末游/);
    expect(zh).toMatch(/第9课/);
  });

  it('names 对家 in the English text too', () => {
    expect(allText(tableAndTeams, 'en')).toMatch(/对家/);
  });

  it('says turns alternate between the teams', () => {
    expect(bodyText(tableAndTeams).join('\n')).toMatch(/turns alternate between the teams/i);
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

  it('says jokers have no rank in the 2-A order', () => {
    expect(bodyText(cardsAndStrength).join('\n')).toMatch(
      /every card except the jokers has a rank/i,
    );
    expect(allText(cardsAndStrength, 'zh')).toMatch(/除了大小王，每张牌都有点数/);
  });

  it('does not promise to explain why in its summary', () => {
    expect(cardsAndStrength.summary.en).not.toMatch(/\bwhy\b/i);
    expect(cardsAndStrength.summary.zh).not.toMatch(/为什么/);
  });

  it('uses 三档 for the three steps above the A', () => {
    const zh = allText(cardsAndStrength, 'zh');
    expect(zh).toMatch(/三档/);
    expect(zh).not.toMatch(/三级台阶/);
  });

  it('says suits do not matter and counts 108 cards', () => {
    const text = bodyText(cardsAndStrength).join('\n');
    expect(text).toMatch(/suits? (never|don't|do not) matter/i);
    expect(text).toMatch(/\b108\b/);
  });
});

describe('lesson 3: level and wild cards', () => {
  it('is titled "Level cards and wild cards"', () => {
    expect(levelAndWildCards.title.en).toBe('Level cards and wild cards');
  });

  it('says the level card can change from deal to deal, not on every deal', () => {
    const { en, zh } = levelAndWildCards.summary;
    expect(en).toMatch(/from deal to deal/);
    expect(en).not.toMatch(/every deal/);
    expect(zh).toMatch(/红桃/);
    expect(zh).not.toMatch(/每一局都会变/);
  });

  it('names the hearts level cards by suit, not as "2 hearts level cards"', () => {
    expect(allText(levelAndWildCards, 'en')).not.toMatch(/\b2 hearts level cards\b/);
  });

  it('points ahead: level cards keep their normal place in straights', () => {
    expect(bodyText(levelAndWildCards).join('\n')).toMatch(/straight/i);
    expect(allText(levelAndWildCards, 'zh')).toMatch(/顺子/);
  });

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
