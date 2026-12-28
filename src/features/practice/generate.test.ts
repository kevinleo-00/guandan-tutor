import { describe, expect, it } from 'vitest';
import { classify, compare, isBomb, isWild, type BeatReason, type Combo } from '../../rules';
import { bestReading, generateQuestion, type DrillQuestion } from './generate';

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
});
