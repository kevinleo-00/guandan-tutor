import { describe, expect, it } from 'vitest';
import type { CardCode, Rank } from '../../cards';
import { classify } from '../../rules';
import { bestReading } from './generate';
import { describeWilds, displayOrder } from './display';
import { generateQuestion, type DrillQuestion } from './generate';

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

describe('describeWilds', () => {
  it('describes every generated play with wild cards, and names only the rank in bombs', () => {
    let seed = 0;
    const rng = () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647;
    for (let i = 0; i < 1000; i++) {
      const q = generateQuestion(rng);
      const line = describeWilds(q);
      expect(line === undefined).toBe(q.wildAs.length === 0);
      const bombRank = q.play.type === 'bomb' ? q.wildAs[0]?.slice(1) : undefined;
      if (line && bombRank === q.level) expect(line.en).toMatch(/as (itself|themselves) here/);
      if (line && q.play.type === 'bomb') {
        expect(line.en).toMatch(
          /^(The wild card|Both wild cards) \(.+\) (counts? as (an? )?([0-9]+s?|(jack|queen|king|ace)s?)|plays? as (itself|themselves) here)\.$/,
        );
        // Past the wild card's own name, a bomb line never names a suit.
        expect(line.en.replace(/\(.+?\)/, '')).not.toMatch(/ of (spades|hearts|clubs|diamonds)/);
      }
    }
  });

  /** A question whose play is the strongest reading of `cards`. */
  const question = (cards: CardCode[], level: Rank, wildAs: CardCode[]): DrillQuestion => {
    const readings = classify(cards, level);
    const play = bestReading(readings, readings[0]!);
    return {
      level,
      onTable: play,
      play,
      answer: false,
      reason: 'notHigher',
      wildAs,
    };
  };

  it('words a wild card playing as itself next to one standing in for another card', () => {
    const q = question(['S8', 'S9', 'H7', 'H7', 'SQ'], '7', ['H7', 'S10']);
    expect(describeWilds(q)).toEqual({
      en: 'One wild card (7 of hearts) plays as itself and the other counts as the 10 of spades.',
      zh: '一张逢人配（红桃7）当它本身，另一张当作黑桃10。',
    });
    const reversed = question(['S8', 'S9', 'H7', 'H7', 'SQ'], '7', ['S10', 'H7']);
    expect(describeWilds(reversed)?.en).toBe(
      'One wild card (7 of hearts) plays as itself and the other counts as the 10 of spades.',
    );
  });

  it('names a bomb rank by name and says level-rank bombs play the wild card as itself', () => {
    const kings = question(['SK', 'HK', 'CK', 'H7', 'H7'], '7', ['SK', 'SK']);
    expect(describeWilds(kings)?.en).toBe('Both wild cards (7 of hearts) count as kings.');
    const sevens = question(['S7', 'C7', 'D7', 'H7'], '7', ['H7']);
    expect(describeWilds(sevens)?.en).toBe('The wild card (7 of hearts) plays as itself here.');
  });
});
