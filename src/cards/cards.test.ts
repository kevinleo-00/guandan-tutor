import { describe, expect, it } from 'vitest';
import { cardName, isCardCode, parseCard, RANKS } from '.';

describe('RANKS', () => {
  it('lists ranks in natural order 2..A', () => {
    expect(RANKS).toEqual(['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']);
  });
});

describe('parseCard', () => {
  it.each([
    ['H5', { kind: 'suited', suit: 'H', rank: '5', code: 'H5' }],
    ['S10', { kind: 'suited', suit: 'S', rank: '10', code: 'S10' }],
    ['CA', { kind: 'suited', suit: 'C', rank: 'A', code: 'CA' }],
    ['DQ', { kind: 'suited', suit: 'D', rank: 'Q', code: 'DQ' }],
    ['LJ', { kind: 'joker', size: 'small', code: 'LJ' }],
    ['BJ', { kind: 'joker', size: 'big', code: 'BJ' }],
  ])('parses %s', (code, want) => {
    expect(parseCard(code)).toEqual(want);
  });

  it('reads SJ as the jack of spades (the small joker is LJ, "little joker")', () => {
    expect(parseCard('SJ')).toEqual({ kind: 'suited', suit: 'S', rank: 'J', code: 'SJ' });
  });

  it.each(['', 'H', 'H1', 'H11', 'h5', 'X5', 'HJJ', 'H5 ', '5H', 'BJ2', 'J', 'S0', 'H01'])(
    'throws on invalid code %j',
    (code) => {
      expect(() => parseCard(code)).toThrow(/card code/i);
    },
  );
});

describe('isCardCode', () => {
  it('accepts every suited card and both jokers', () => {
    const codes = ['S', 'H', 'C', 'D'].flatMap((s) => RANKS.map((r) => `${s}${r}`));
    expect(codes).toHaveLength(52);
    expect(new Set(codes).size).toBe(52);
    for (const code of [...codes, 'LJ', 'BJ']) expect(isCardCode(code)).toBe(true);
  });

  it.each(['', 'H1', 'h5', 'XJ', 'BJ ', 'H10 ', 'lj', 'JK'])('rejects %j', (code) => {
    expect(isCardCode(code)).toBe(false);
  });
});

describe('cardName', () => {
  it.each([
    ['H5', '5 of hearts', '红桃5'],
    ['S10', '10 of spades', '黑桃10'],
    ['CJ', 'Jack of clubs', '梅花J'],
    ['DQ', 'Queen of diamonds', '方块Q'],
    ['HK', 'King of hearts', '红桃K'],
    ['SA', 'Ace of spades', '黑桃A'],
    ['SJ', 'Jack of spades', '黑桃J'],
    ['LJ', 'Small joker', '小王'],
    ['BJ', 'Big joker', '大王'],
  ])('names %s in both languages', (code, en, zh) => {
    expect(cardName(parseCard(code))).toEqual({ en, zh });
  });
});
