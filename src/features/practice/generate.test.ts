import { describe, expect, it } from 'vitest';
import { RANKS, type CardCode } from '../../cards';
import {
  cardStrength,
  classify,
  compare,
  isBomb,
  isWild,
  type BeatReason,
  type Combo,
} from '../../rules';
import {
  bestReading,
  CASES,
  generateQuestion,
  wildSubstitution,
  type DrillQuestion,
} from './generate';

/** mulberry32: a tiny seeded PRNG, so every run sees the same questions. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RUNS = 1500;
const questions: DrillQuestion[] = Array.from({ length: RUNS }, (_, i) =>
  generateQuestion(seeded(i + 1)),
);
const share = (pred: (q: DrillQuestion) => boolean) => questions.filter(pred).length / RUNS;
const hasWild = (c: Combo, q: DrillQuestion) => c.cards.some((card) => isWild(card, q.level));

describe('generateQuestion', () => {
  it('is deterministic for a given seed', () => {
    expect(generateQuestion(seeded(42))).toEqual(generateQuestion(seeded(42)));
  });

  it('makes both answers common (each at least 30%)', () => {
    expect(share((q) => q.answer)).toBeGreaterThanOrEqual(0.3);
    expect(share((q) => !q.answer)).toBeGreaterThanOrEqual(0.3);
  });

  it('covers bombs, wild cards, different types and different numbers of cards', () => {
    expect(share((q) => isBomb(q.play.type))).toBeGreaterThan(0.05);
    expect(share((q) => isBomb(q.onTable.type))).toBeGreaterThan(0.05);
    expect(share((q) => isBomb(q.play.type) && isBomb(q.onTable.type))).toBeGreaterThan(0.03);
    expect(share((q) => hasWild(q.play, q))).toBeGreaterThan(0.1);
    expect(share((q) => q.play.cards.every((c) => isWild(c, q.level)))).toBeGreaterThan(0.01);
    expect(share((q) => q.reason === 'differentType')).toBeGreaterThan(0.05);
    expect(
      share((q) => q.reason === 'differentType' && q.play.length === q.onTable.length),
    ).toBeGreaterThan(0.01);
    expect(
      share((q) => q.reason === 'differentType' && q.play.length !== q.onTable.length),
    ).toBeGreaterThan(0.01);
    expect(
      share((q) => q.play.cards.includes('LJ') || q.play.cards.includes('BJ')),
    ).toBeGreaterThan(0.01);
  });

  it('produces every reason a valid v1 question can have, ties included', () => {
    const reasons = new Set(questions.map((q) => q.reason));
    const expected: BeatReason[] = [
      'higher',
      'notHigher',
      'differentType',
      'bombBeatsNonBomb',
      'nonBombCannotBeatBomb',
      'biggerBomb',
      'smallerBomb',
    ];
    for (const reason of expected) expect(reasons).toContain(reason);
    const tie = (q: DrillQuestion) => q.play.strength === q.onTable.strength;
    expect(questions.some((q) => q.reason === 'notHigher' && tie(q) && !isBomb(q.play.type))).toBe(
      true,
    );
    expect(questions.some((q) => q.reason === 'notHigher' && tie(q) && isBomb(q.play.type))).toBe(
      true,
    );
  });

  it('never needs differentLength: every non-bomb type has a fixed card count', () => {
    expect(questions.some((q) => q.reason === 'differentLength')).toBe(false);
  });

  it('only ever uses valid classify readings of the cards shown', () => {
    for (const q of questions) {
      expect(classify(q.onTable.cards, q.level)).toContainEqual(q.onTable);
      expect(classify(q.play.cards, q.level)).toContainEqual(q.play);
    }
  });

  it('keeps wild cards off the table, so the table has exactly one reading', () => {
    for (const q of questions) {
      expect(classify(q.onTable.cards, q.level)).toHaveLength(1);
    }
  });

  it('takes the answer and reason from compare', () => {
    for (const q of questions) {
      expect(compare(q.play, q.onTable)).toEqual({ beats: q.answer, reason: q.reason });
    }
  });

  it('answers yes whenever any reading of the play beats the table', () => {
    for (const q of questions) {
      const anyBeats = classify(q.play.cards, q.level).some((r) => compare(r, q.onTable).beats);
      expect(q.answer).toBe(anyBeats);
    }
  });

  it('uses at most two copies of any card across the table and the play (two decks)', () => {
    for (const q of questions) {
      const counts = new Map<string, number>();
      for (const card of [...q.onTable.cards, ...q.play.cards]) {
        counts.set(card, (counts.get(card) ?? 0) + 1);
      }
      expect(Math.max(...counts.values())).toBeLessThanOrEqual(2);
    }
  });
});

describe('wild cards in generated questions', () => {
  const wildCount = (q: DrillQuestion) => q.play.cards.filter((c) => isWild(c, q.level)).length;

  it('names what every wild card in the play stands for', () => {
    for (const q of questions) {
      expect(q.wildAs).toHaveLength(wildCount(q));
      if (q.wildAs.length === 0) continue;
      let i = 0;
      const concrete = q.play.cards.map((c): CardCode => (isWild(c, q.level) ? q.wildAs[i++]! : c));
      for (const sub of q.wildAs) {
        expect(['LJ', 'BJ']).not.toContain(sub);
      }
      if (q.play.type === 'bomb') {
        // 9- and 10-card bombs need third copies, which classify rejects: check the rank.
        expect(new Set(concrete.map((c) => c.slice(1))).size).toBe(1);
        expect(cardStrength(concrete[0]!, q.level)).toBe(q.play.strength);
        continue;
      }
      // A wild card standing for itself stays wild in `concrete`, so look for the reading.
      expect(classify(concrete, q.level)).toContainEqual(
        expect.objectContaining({ type: q.play.type, strength: q.play.strength }),
      );
    }
  });

  it('names two different cards for two wild cards, unless both play as themselves', () => {
    const pairs = questions.filter((q) => q.wildAs.length === 2);
    expect(pairs.length).toBeGreaterThan(10);
    for (const q of pairs) {
      // Both playing as themselves is fine: two decks hold two hearts level cards.
      if (q.wildAs[0] !== q.wildAs[1] || isWild(q.wildAs[0]!, q.level)) continue;
      // The same card twice only where any other card would be a third copy (two decks).
      const sub = q.wildAs[0]!;
      const rank = sub.slice(1);
      const others = (['S', 'H', 'C', 'D'] as const)
        .map((suit): CardCode => `${suit}${rank}` as CardCode)
        .filter((c) => c !== sub && !isWild(c, q.level));
      for (const other of others) {
        expect(
          q.play.cards.filter((c) => c === other),
          `${other} in ${q.play.cards}`,
        ).toHaveLength(2);
      }
    }
  });

  it('never uses more than two wild cards in one question', () => {
    for (const q of questions) expect(wildCount(q)).toBeLessThanOrEqual(2);
  });

  it('lets wild cards make bombs bigger, up to 10 cards', () => {
    const wildBomb = (q: DrillQuestion) => q.play.type === 'bomb' && wildCount(q) > 0;
    expect(questions.some((q) => wildBomb(q) && q.play.length === 5 && wildCount(q) === 1)).toBe(
      true,
    );
    expect(questions.some((q) => wildBomb(q) && wildCount(q) === 2)).toBe(true);
    expect(questions.some((q) => q.play.type === 'bomb' && q.play.length === 9)).toBe(true);
    expect(questions.some((q) => q.play.type === 'bomb' && q.play.length === 10)).toBe(true);
    expect(questions.some((q) => q.play.type === 'straightFlush' && wildCount(q) === 2)).toBe(true);
  });

  it.each(['wild', 'extend'] as const)(
    'the %s case always puts a wild card in the play',
    (kind) => {
      for (let seed = 1; seed <= 2000; seed++) {
        for (const level of RANKS) {
          if (seed % 13 !== RANKS.indexOf(level)) continue;
          const { onTable, playCards } = CASES[kind](seeded(seed), level);
          const wilds = playCards.filter((c) => isWild(c, level)).length;
          expect(wilds, `seed ${seed}`).toBeGreaterThan(0);
          expect(wilds).toBeLessThanOrEqual(2);
          expect(onTable.cards.some((c) => isWild(c, level))).toBe(false);
        }
      }
    },
  );

  it('the extend case makes a bomb or straight flush from natural cards plus wild cards', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const level = RANKS[seed % 13]!;
      const { onTable, playCards } = CASES.extend(seeded(seed), level);
      const best = bestReading(classify(playCards, level), onTable);
      expect(['bomb', 'straightFlush']).toContain(best.type);
    }
  });

  it('builds level-rank bombs only as big as the two decks allow', () => {
    // The level rank has 6 natural cards (its 2 hearts are wild): every case must cope.
    for (let seed = 1; seed <= 3000; seed++) {
      for (const kind of Object.keys(CASES) as (keyof typeof CASES)[]) {
        expect(() => CASES[kind](seeded(seed), RANKS[seed % 13]!)).not.toThrow();
      }
    }
  });
});

describe('wildSubstitution', () => {
  /** The reading of `cards` at level 7 with this type and strength. */
  const reading = (cards: CardCode[], type: Combo['type'], strength: number) => {
    const found = classify(cards, '7').find((r) => r.type === type && r.strength === strength);
    expect(found, `${type} ${strength}`).toBeDefined();
    return found!;
  };

  it.each<[string, CardCode[], Combo['type'], number, CardCode[]]>([
    ['a lone wild card as a level card', ['H7'], 'single', 13, ['H7']],
    ['a lone wild card as an A', ['H7'], 'single', 12, ['SA']],
    ['two wild cards as a level pair', ['H7', 'H7'], 'pair', 13, ['H7', 'H7']],
    ['two wild cards as a pair of Ks', ['H7', 'H7'], 'pair', 11, ['SK', 'HK']],
    ['a wild card as the 7 in a straight', ['D3', 'C4', 'S5', 'S6', 'H7'], 'straight', 7, ['H7']],
    [
      'a hearts straight flush at the level rank',
      ['H5', 'H6', 'H7', 'H8', 'H9'],
      'straightFlush',
      9,
      ['H7'],
    ],
    ['a spades straight flush', ['S3', 'S4', 'S5', 'S6', 'H7'], 'straightFlush', 7, ['S7']],
    ['a level-rank bomb', ['S7', 'C7', 'D7', 'S7', 'H7'], 'bomb', 13, ['H7']],
    ['a bomb of 9s', ['S9', 'C9', 'D9', 'S9', 'H7'], 'bomb', 7, ['H9']],
  ])('%s', (_, cards, type, strength, expected) => {
    expect(wildSubstitution(reading(cards, type, strength), '7')).toEqual(expected);
  });
});

describe('bestReading', () => {
  it('picks the strongest reading of a lone wild card, not classify()[0]', () => {
    const readings = classify(['H7'], '7');
    const table = classify(['SA'], '7')[0]!;
    const best = bestReading(readings, table);
    expect(best).toEqual({ type: 'single', cards: ['H7'], length: 1, strength: 13 });
  });

  it('still picks the strongest reading when nothing beats the table', () => {
    const table = classify(['BJ'], '7')[0]!;
    expect(bestReading(classify(['H7'], '7'), table).strength).toBe(13);
  });

  it('prefers a reading that beats the table, even a bomb reading listed last', () => {
    // A wild card completes both a straight and a straight flush; against a higher straight,
    // only the straight flush reading beats it.
    const table = classify(['SQ', 'DK', 'CA', 'D10', 'SJ'], '7')[0]!;
    const readings = classify(['S3', 'S4', 'S5', 'S6', 'H7'], '7');
    expect(readings[0]!.type).toBe('straight');
    const best = bestReading(readings, table);
    expect(best.type).toBe('straightFlush');
    expect(compare(best, table).beats).toBe(true);
  });

  it('prefers a same-type reading over another type when nothing beats the table', () => {
    // 4-4-5-5 plus two wild cards: tubes (to 5 or 6) and a plate; table: a tube to A.
    const table = classify(['SQ', 'DQ', 'SK', 'DK', 'CA', 'DA'], '7')[0]!;
    const readings = classify(['S4', 'D4', 'S5', 'D5', 'H7', 'H7'], '7');
    expect(readings.map((r) => r.type)).toEqual(expect.arrayContaining(['tube', 'plate']));
    expect(compare(bestReading(readings, table), table).reason).toBe('notHigher');
  });

  it('falls back to the strongest non-bomb by strength, whatever the reading order', () => {
    // Tubes (to 5 or 6) and a plate (to 5) against a single: nothing beats, no same type.
    const table = classify(['S9'], '7')[0]!;
    const readings = classify(['S4', 'D4', 'S5', 'D5', 'H7', 'H7'], '7');
    const best = { type: 'tube', strength: 6 };
    expect(bestReading(readings, table)).toMatchObject(best);
    expect(bestReading([...readings].reverse(), table)).toMatchObject(best);
  });

  it('falls back to bombs first, then strength, whatever the reading order', () => {
    // Straights and straight flushes against a joker bomb: nothing beats, no same type.
    const table = classify(['LJ', 'LJ', 'BJ', 'BJ'], '7')[0]!;
    const readings = classify(['S3', 'S4', 'S5', 'S6', 'H7'], '7');
    const best = { type: 'straightFlush', strength: 7 };
    expect(bestReading(readings, table)).toMatchObject(best);
    expect(bestReading([...readings].reverse(), table)).toMatchObject(best);
  });
});
