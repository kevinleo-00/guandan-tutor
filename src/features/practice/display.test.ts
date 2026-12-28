import { describe, expect, it } from 'vitest';
import type { CardCode, Rank } from '../../cards';
import { classify } from '../../rules';
import { bestReading } from './generate';
import { displayOrder } from './display';

/** The cards of the strongest reading, in display order. */
function shown(cards: CardCode[], level: Rank): CardCode[] {
  const readings = classify(cards, level);
  return displayOrder(bestReading(readings, readings[0]!), level);
}

describe('displayOrder', () => {
  it('sorts by rank, then by suit (spades, hearts, clubs, diamonds)', () => {
    expect(shown(['D9', 'S9', 'C9', 'H9'], '2')).toEqual(['S9', 'H9', 'C9', 'D9']);
    expect(shown(['DK', 'SK', 'HK', 'C4', 'S4'], '2')).toEqual(['S4', 'C4', 'SK', 'HK', 'DK']);
  });

  it('puts level cards above A and jokers last, outside sequences', () => {
    expect(shown(['BJ', 'BJ'], '7')).toEqual(['BJ', 'BJ']);
    expect(shown(['SA', 'DA', 'SA', 'S7', 'D7'], '7')).toEqual(['SA', 'SA', 'DA', 'S7', 'D7']);
    expect(shown(['S7', 'C7', 'D7', 'SK', 'DK'], '7')).toEqual(['SK', 'DK', 'S7', 'C7', 'D7']);
  });

  it('keeps a sequence in natural order, A low when the run starts at A', () => {
    expect(shown(['D5', 'SA', 'C3', 'H4', 'S2'], '9')).toEqual(['SA', 'S2', 'C3', 'H4', 'D5']);
    expect(shown(['SA', 'DK', 'CQ', 'HJ', 'S10'], '9')).toEqual(['S10', 'HJ', 'CQ', 'DK', 'SA']);
    // The level card sits in its natural slot inside a sequence.
    expect(shown(['S8', 'D6', 'C7', 'H5', 'S9'], '7')).toEqual(['H5', 'D6', 'C7', 'S8', 'S9']);
  });

  it('keeps wild cards last', () => {
    expect(shown(['H7', 'S9', 'D9', 'C9'], '7')).toEqual(['S9', 'C9', 'D9', 'H7']);
    expect(shown(['H7', 'S4', 'H7', 'S3', 'S5'], '7')).toEqual(['S3', 'S4', 'S5', 'H7', 'H7']);
  });
});
