import { describe, expect, it } from 'vitest';
import type { CardCode, Rank } from '../cards';
import {
  beats,
  cardStrength,
  classify,
  comboName,
  compare,
  isBomb,
  isWild,
  type BeatReason,
  type Combo,
  type ComboType,
} from '.';
import { TYPE_ORDER } from './typeOrder';

const ALL_TYPES: Record<ComboType, true> = {
  single: true,
  pair: true,
  triple: true,
  fullHouse: true,
  straight: true,
  tube: true,
  plate: true,
  bomb: true,
  straightFlush: true,
  jokerBomb: true,
};

function types(cards: readonly CardCode[], level: Rank): ComboType[] {
  return classify(cards, level).map((c) => c.type);
}

/** The one reading of `cards`; fails if there are zero or several. */
function only(cards: readonly CardCode[], level: Rank): Combo {
  const readings = classify(cards, level);
  expect(readings, `${cards.join(' ')} at level ${level}`).toHaveLength(1);
  return readings[0]!;
}

/** The strongest reading of the given type. */
function reading(cards: readonly CardCode[], level: Rank, type: ComboType): Combo {
  const found = classify(cards, level)
    .filter((c) => c.type === type)
    .sort((a, b) => b.strength - a.strength)[0];
  expect(found, `${cards.join(' ')} at level ${level} as ${type}`).toBeDefined();
  return found!;
}

describe('wild cards (RULES.md: Levels and the level card)', () => {
  it.each<[CardCode, Rank, boolean]>([
    ['H5', '5', true],
    ['HA', 'A', true],
    ['H2', '2', true],
    ['S5', '5', false],
    ['D5', '5', false],
    ['C5', '5', false],
    ['H6', '5', false],
    ['LJ', '5', false],
    ['BJ', '5', false],
  ])('isWild(%s, level %s) is %s', (card, level, want) => {
    expect(isWild(card, level)).toBe(want);
  });
});

describe('card strength (RULES.md: Card strength)', () => {
  it.each<[Rank, CardCode[]]>([
    [
      '5',
      ['S2', 'S3', 'S4', 'S6', 'S7', 'S8', 'S9', 'S10', 'SJ', 'SQ', 'SK', 'SA', 'S5', 'LJ', 'BJ'],
    ],
    [
      '2',
      ['S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'SJ', 'SQ', 'SK', 'SA', 'S2', 'LJ', 'BJ'],
    ],
    [
      'A',
      ['S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'SJ', 'SQ', 'SK', 'SA', 'LJ', 'BJ'],
    ],
    [
      'J',
      ['D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'DQ', 'DK', 'DA', 'DJ', 'LJ', 'BJ'],
    ],
  ])('at level %s, ranks run low to high with the level rank above A', (level, order) => {
    const strengths = order.map((c) => cardStrength(c, level));
    for (let i = 1; i < strengths.length; i++) {
      expect(strengths[i]!, `${order[i]} > ${order[i - 1]}`).toBeGreaterThan(strengths[i - 1]!);
    }
  });

  it('ignores suits, and a wild card counts as a level card', () => {
    expect(cardStrength('S7', '5')).toBe(cardStrength('H7', '5'));
    expect(cardStrength('C7', '5')).toBe(cardStrength('D7', '5'));
    expect(cardStrength('H5', '5')).toBe(cardStrength('S5', '5'));
  });
});

describe('combination shapes (RULES.md: Combinations)', () => {
  it.each<[string, CardCode[], Rank, ComboType[]]>([
    ['single', ['S3'], '2', ['single']],
    ['single joker', ['LJ'], '2', ['single']],
    ['single big joker', ['BJ'], '2', ['single']],
    ['pair', ['S3', 'D3'], '2', ['pair']],
    ['small joker pair', ['LJ', 'LJ'], '2', ['pair']],
    ['big joker pair', ['BJ', 'BJ'], '2', ['pair']],
    ['mixed jokers are not a pair', ['LJ', 'BJ'], '2', []],
    ['two ranks are not a pair', ['S3', 'D4'], '2', []],
    ['triple', ['S3', 'D3', 'C3'], '2', ['triple']],
    ['no joker triple', ['LJ', 'LJ', 'BJ'], '2', []],
    ['no mixed triple', ['S3', 'D3', 'C4'], '2', []],
    ['full house', ['S3', 'D3', 'C3', 'S9', 'D9'], '2', ['fullHouse']],
    ['full house, pair first', ['S9', 'D9', 'S3', 'D3', 'C3'], '2', ['fullHouse']],
    ['full house with small joker pair', ['S3', 'D3', 'C3', 'LJ', 'LJ'], '2', ['fullHouse']],
    ['full house with big joker pair', ['S3', 'D3', 'C3', 'BJ', 'BJ'], '2', ['fullHouse']],
    ['full house with mixed jokers', ['S3', 'D3', 'C3', 'LJ', 'BJ'], '2', []],
    ['triple plus two singles', ['S3', 'D3', 'C3', 'S9', 'D10'], '2', []],
    ['straight', ['S3', 'D4', 'C5', 'S6', 'D7'], '2', ['straight']],
    ['straight, any order', ['D7', 'S3', 'S6', 'C5', 'D4'], '2', ['straight']],
    ['A-low straight', ['SA', 'D2', 'C3', 'S4', 'D5'], 'K', ['straight']],
    ['A-high straight', ['S10', 'DJ', 'CQ', 'SK', 'DA'], '2', ['straight']],
    ['no wrapping straight', ['SQ', 'DK', 'CA', 'S2', 'D3'], 'K', []],
    ['no wrapping straight (K-A-2-3-4)', ['SK', 'DA', 'C2', 'S3', 'D4'], 'Q', []],
    ['4-card straight', ['S3', 'D4', 'C5', 'S6'], '2', []],
    ['6-card straight', ['S3', 'D4', 'C5', 'S6', 'D7', 'C8'], '2', []],
    ['straight with a gap', ['S3', 'D4', 'C5', 'S6', 'D8'], '2', []],
    ['no jokers in straights', ['S3', 'D4', 'C5', 'S6', 'LJ'], '2', []],
    ['tube', ['S3', 'D3', 'S4', 'D4', 'S5', 'D5'], '2', ['tube']],
    ['A-low tube', ['SA', 'DA', 'S2', 'D2', 'S3', 'D3'], 'K', ['tube']],
    ['A-high tube', ['SQ', 'DQ', 'SK', 'DK', 'SA', 'DA'], '2', ['tube']],
    ['no wrapping tube', ['SK', 'DK', 'SA', 'DA', 'S2', 'D2'], 'Q', []],
    ['two pairs', ['S3', 'D3', 'S4', 'D4'], '2', []],
    ['four pairs', ['S3', 'D3', 'S4', 'D4', 'S5', 'D5', 'S6', 'D6'], '2', []],
    ['tube with a gap', ['S3', 'D3', 'S4', 'D4', 'S6', 'D6'], '2', []],
    ['plate', ['S3', 'D3', 'C3', 'S4', 'D4', 'C4'], '2', ['plate']],
    ['A-low plate', ['SA', 'DA', 'CA', 'S2', 'D2', 'C2'], 'K', ['plate']],
    ['A-high plate', ['SK', 'DK', 'CK', 'SA', 'DA', 'CA'], '2', ['plate']],
    [
      'A-low plate at level A (level card in its natural slot)',
      ['SA', 'DA', 'CA', 'S2', 'D2', 'C2'],
      'A',
      ['plate'],
    ],
    ['plate with a gap', ['S3', 'D3', 'C3', 'S5', 'D5', 'C5'], '2', []],
    ['three triples', ['S3', 'D3', 'C3', 'S4', 'D4', 'C4', 'S5', 'D5', 'C5'], '2', []],
    ['no cards', [], '2', []],
    ['eleven cards', ['S3', 'S3', 'D3', 'D3', 'C3', 'C3', 'H3', 'H3', 'H2', 'H2', 'S4'], '2', []],
    ['three copies of one card (only 2 decks)', ['S3', 'S3', 'S3'], '2', []],
  ])('%s: %j at level %s', (_name, cards, level, want) => {
    expect(types(cards, level)).toEqual(want);
  });

  it('keeps the level card in its natural slot inside sequences', () => {
    // At level 5, 3-4-5-6-7 is a straight, and it is lower than 4-5-6-7-8.
    const low = only(['S3', 'D4', 'C5', 'S6', 'D7'], '5');
    const high = only(['S4', 'D5', 'C6', 'S7', 'D8'], '5');
    expect(low.type).toBe('straight');
    expect(beats(high, low)).toBe(true);
    expect(beats(low, high)).toBe(false);
    // Tubes and plates too: 5-5-6-6-7-7 at level 5 is a tube below 6-6-7-7-8-8.
    const tube = only(['S5', 'D5', 'S6', 'D6', 'S7', 'D7'], '5');
    expect(tube.type).toBe('tube');
    expect(beats(only(['S6', 'D6', 'S7', 'D7', 'S8', 'D8'], '5'), tube)).toBe(true);
  });

  it('compares sequences by their highest card in natural order', () => {
    const aLow = only(['SA', 'D2', 'C3', 'S4', 'D5'], 'K');
    const twoToSix = only(['S2', 'D3', 'C4', 'S5', 'D6'], 'K');
    const aHigh = only(['S10', 'DJ', 'CQ', 'SK', 'DA'], 'K');
    expect(beats(twoToSix, aLow)).toBe(true);
    expect(beats(aHigh, twoToSix)).toBe(true);
    expect(beats(aLow, aHigh)).toBe(false);
  });

  it('describes the cards as played', () => {
    const combo = only(['D7', 'S3', 'S6', 'C5', 'D4'], '2');
    expect(combo).toMatchObject({ type: 'straight', length: 5 });
    expect(combo.cards).toEqual(['D7', 'S3', 'S6', 'C5', 'D4']);
  });

  it('throws on an invalid card code', () => {
    expect(() => classify(['XX' as CardCode], '2')).toThrow(/card code/i);
  });
});

function combo(type: ComboType, length: number, strength: number, cards: CardCode[] = []): Combo {
  return { type, length, strength, cards };
}

describe('following a play (RULES.md: Following a play)', () => {
  it.each<[string, CardCode[], CardCode[], Rank, boolean, BeatReason]>([
    ['higher single', ['S9'], ['S8'], '2', true, 'higher'],
    ['lower single', ['S8'], ['S9'], '2', false, 'notHigher'],
    ['equal single', ['D8'], ['S8'], '2', false, 'notHigher'],
    ['level card beats A', ['S5'], ['SA'], '5', true, 'higher'],
    ['small joker beats level card', ['LJ'], ['S5'], '5', true, 'higher'],
    ['big joker beats small joker', ['BJ'], ['LJ'], '5', true, 'higher'],
    ['higher pair', ['SK', 'DK'], ['SQ', 'DQ'], '2', true, 'higher'],
    ['joker pair beats level pair', ['LJ', 'LJ'], ['S2', 'D2'], '2', true, 'higher'],
    ['pair cannot beat single', ['SK', 'DK'], ['S3'], '2', false, 'differentType'],
    ['single cannot beat pair', ['BJ'], ['S3', 'D3'], '2', false, 'differentType'],
    ['higher triple', ['S4', 'D4', 'C4'], ['S3', 'D3', 'C3'], '2', true, 'higher'],
    [
      'full house by triple only',
      ['S4', 'D4', 'C4', 'S3', 'D3'],
      ['S3', 'D3', 'C3', 'BJ', 'BJ'],
      '2',
      true,
      'higher',
    ],
    [
      'full house with a lower triple loses',
      ['S3', 'D3', 'C3', 'BJ', 'BJ'],
      ['S4', 'D4', 'C4', 'S3', 'D3'],
      '2',
      false,
      'notHigher',
    ],
    [
      'higher straight',
      ['S4', 'D5', 'C6', 'S7', 'D8'],
      ['S3', 'D4', 'C5', 'S6', 'D7'],
      '2',
      true,
      'higher',
    ],
    [
      'straight cannot beat full house',
      ['S10', 'DJ', 'CQ', 'SK', 'DA'],
      ['S3', 'D3', 'C3', 'S4', 'D4'],
      '2',
      false,
      'differentType',
    ],
    [
      'higher tube',
      ['S4', 'D4', 'S5', 'D5', 'S6', 'D6'],
      ['S3', 'D3', 'S4', 'D4', 'S5', 'D5'],
      '2',
      true,
      'higher',
    ],
    [
      'plate cannot beat tube',
      ['SK', 'DK', 'CK', 'SA', 'DA', 'CA'],
      ['S3', 'D3', 'S4', 'D4', 'S5', 'D5'],
      '2',
      false,
      'differentType',
    ],
    [
      'higher plate',
      ['S4', 'D4', 'C4', 'S5', 'D5', 'C5'],
      ['S3', 'D3', 'C3', 'S4', 'D4', 'C4'],
      '2',
      true,
      'higher',
    ],
    ['bomb beats a single', ['S3', 'D3', 'C3', 'H3'], ['BJ'], '2', true, 'bombBeatsNonBomb'],
    [
      'straight flush beats a straight',
      ['S3', 'S4', 'S5', 'S6', 'S7'],
      ['S10', 'DJ', 'CQ', 'SK', 'DA'],
      '2',
      true,
      'bombBeatsNonBomb',
    ],
    [
      'joker bomb beats a plate',
      ['LJ', 'LJ', 'BJ', 'BJ'],
      ['SK', 'DK', 'CK', 'SA', 'DA', 'CA'],
      '2',
      true,
      'bombBeatsNonBomb',
    ],
    [
      'single cannot beat a bomb',
      ['BJ'],
      ['S3', 'D3', 'C3', 'H3'],
      '2',
      false,
      'nonBombCannotBeatBomb',
    ],
  ])('%s', (_name, play, onTable, level, want, reason) => {
    const p = only(play, level);
    const t = only(onTable, level);
    expect(compare(p, t)).toEqual({ beats: want, reason });
    expect(beats(p, t)).toBe(want);
  });

  it('needs the same number of cards for the same type', () => {
    // Every v1 non-bomb type has a fixed length, so this only arises for hand-built combos.
    expect(compare(combo('straight', 6, 99), combo('straight', 5, 1))).toEqual({
      beats: false,
      reason: 'differentLength',
    });
  });
});

describe('bombs (RULES.md: Bombs)', () => {
  const level: Rank = '7';
  // Low to high. Wild cards at level 7 are H7.
  const ladder: [string, CardCode[], ComboType][] = [
    ['4-card bomb of 3s', ['S3', 'D3', 'C3', 'H3'], 'bomb'],
    ['4-card bomb of As', ['SA', 'DA', 'CA', 'HA'], 'bomb'],
    ['4-card bomb of level cards', ['S7', 'D7', 'C7', 'C7'], 'bomb'],
    ['5-card bomb of 3s', ['S3', 'D3', 'C3', 'H3', 'S3'], 'bomb'],
    ['5-card bomb of level cards', ['S7', 'D7', 'C7', 'C7', 'S7'], 'bomb'],
    ['A-low straight flush', ['SA', 'S2', 'S3', 'S4', 'S5'], 'straightFlush'],
    ['9-high straight flush', ['D5', 'D6', 'D7', 'D8', 'D9'], 'straightFlush'],
    ['A-high straight flush', ['C10', 'CJ', 'CQ', 'CK', 'CA'], 'straightFlush'],
    ['6-card bomb of 3s', ['S3', 'S3', 'D3', 'D3', 'C3', 'C3'], 'bomb'],
    ['6-card bomb of 4s', ['S4', 'S4', 'D4', 'D4', 'C4', 'C4'], 'bomb'],
    ['7-card bomb', ['S3', 'S3', 'D3', 'D3', 'C3', 'C3', 'H3'], 'bomb'],
    ['8-card bomb', ['S3', 'S3', 'D3', 'D3', 'C3', 'C3', 'H3', 'H3'], 'bomb'],
    ['9-card bomb (one wild card)', ['S3', 'S3', 'D3', 'D3', 'C3', 'C3', 'H3', 'H3', 'H7'], 'bomb'],
    [
      '10-card bomb (two wild cards)',
      ['S3', 'S3', 'D3', 'D3', 'C3', 'C3', 'H3', 'H3', 'H7', 'H7'],
      'bomb',
    ],
    ['joker bomb', ['LJ', 'LJ', 'BJ', 'BJ'], 'jokerBomb'],
  ];

  it.each(ladder)('%s is a %s', (_name, cards, type) => {
    expect(reading(cards, level, type).length).toBe(cards.length);
  });

  it('orders bombs: 4 < 5 < straight flush < 6 < ... < 10 < joker bomb, same size by rank', () => {
    const combos = ladder.map(([name, cards, type]) => ({ name, c: reading(cards, level, type) }));
    for (let i = 0; i < combos.length; i++) {
      for (let j = 0; j < combos.length; j++) {
        const a = combos[i]!;
        const b = combos[j]!;
        const want: { beats: boolean; reason: BeatReason } =
          i > j
            ? { beats: true, reason: 'biggerBomb' }
            : i < j
              ? { beats: false, reason: 'smallerBomb' }
              : { beats: false, reason: 'notHigher' };
        expect(compare(a.c, b.c), `${a.name} vs ${b.name}`).toEqual(want);
      }
    }
  });

  it.each<[string, CardCode[], CardCode[]]>([
    ['4-card bombs of 3s', ['S3', 'D3', 'C3', 'H3'], ['S3', 'D3', 'C3', 'C3']],
    ['8-high straight flushes', ['S4', 'S5', 'S6', 'S7', 'S8'], ['D4', 'D5', 'D6', 'D7', 'D8']],
    ['joker bombs', ['LJ', 'LJ', 'BJ', 'BJ'], ['BJ', 'LJ', 'BJ', 'LJ']],
  ])('equal bombs do not beat each other, reason notHigher (%s)', (_name, play, onTable) => {
    expect(compare(only(play, '2'), only(onTable, '2'))).toEqual({
      beats: false,
      reason: 'notHigher',
    });
  });

  it.each<[ComboType, boolean]>([
    ['bomb', true],
    ['straightFlush', true],
    ['jokerBomb', true],
    ['single', false],
    ['pair', false],
    ['triple', false],
    ['fullHouse', false],
    ['straight', false],
    ['tube', false],
    ['plate', false],
  ])('isBomb(%s) is %s', (type, want) => {
    expect(isBomb(type)).toBe(want);
  });

  it.each<[string, CardCode[], ComboType[]]>([
    [
      'a natural straight flush reads only as a straight flush',
      ['S3', 'S4', 'S5', 'S6', 'S7'],
      ['straightFlush'],
    ],
    ['three jokers are nothing', ['LJ', 'LJ', 'BJ'], []],
    ['two small and one big joker plus a card are nothing', ['LJ', 'LJ', 'BJ', 'S3'], []],
    ['five of a rank is a bomb, not a full house', ['S3', 'D3', 'C3', 'S3', 'D3'], ['bomb']],
  ])('%s', (_name, cards, want) => {
    expect(types(cards, '2')).toEqual(want);
  });
});

describe('wild cards in combinations (RULES.md: Wild cards in combinations)', () => {
  const level: Rank = '7'; // H7 is wild

  it.each<[string, CardCode[], ComboType]>([
    ['pair', ['S8', 'H7'], 'pair'],
    ['triple', ['S3', 'D3', 'H7'], 'triple'],
    ['full house triple', ['S3', 'D3', 'H7', 'S9', 'D9'], 'fullHouse'],
    ['full house pair', ['S3', 'D3', 'C3', 'S9', 'H7'], 'fullHouse'],
    ['straight gap', ['S3', 'D4', 'H7', 'S6', 'D7'], 'straight'],
    ['tube', ['S3', 'D3', 'S4', 'H7', 'S5', 'D5'], 'tube'],
    ['plate', ['S3', 'D3', 'C3', 'S4', 'H7', 'H7'], 'plate'],
    ['bomb', ['S3', 'D3', 'C3', 'H7'], 'bomb'],
    ['straight flush gap', ['S3', 'S4', 'H7', 'S6', 'S7'], 'straightFlush'],
    ['straight flush with two wild cards', ['S3', 'S4', 'S5', 'H7', 'H7'], 'straightFlush'],
    ['A-high straight flush', ['D10', 'DJ', 'DQ', 'H7', 'DA'], 'straightFlush'],
  ])('a wild card fills a %s slot', (_name, cards, type) => {
    expect(types(cards, level)).toContain(type);
  });

  it('reads the wild card as the level card it is, too', () => {
    // H7 S7 is a pair of level cards; H7 alone is a level-card single.
    expect(reading(['H7', 'S7'], level, 'pair').strength).toBe(only(['S7', 'D7'], level).strength);
    expect(reading(['H7'], level, 'single').strength).toBe(only(['S7'], level).strength);
  });

  it.each<[string, CardCode[]]>([
    ['joker pair', ['LJ', 'H7']],
    ['big joker pair', ['BJ', 'H7']],
    ['joker bomb', ['LJ', 'LJ', 'BJ', 'H7']],
    ['joker pair in a full house', ['S3', 'D3', 'C3', 'LJ', 'H7']],
  ])('a wild card never stands in for a joker (%s)', (_name, cards) => {
    expect(types(cards, level)).toEqual([]);
  });

  const readingKeys = (cards: readonly CardCode[], lvl: Rank) =>
    classify(cards, lvl).map((c) => `${c.type}:${c.strength}`);

  it('reads a lone wild card as 13 singles, the level card first', () => {
    const singles = classify(['H7'], level);
    expect(singles).toHaveLength(13);
    expect(singles.every((c) => c.type === 'single')).toBe(true);
    expect(new Set(singles.map((c) => c.strength)).size).toBe(13);
    expect(singles[0]!.strength).toBe(cardStrength('S7', level));
  });

  it('makes a tube or a plate from two wild cards', () => {
    expect(readingKeys(['S3', 'D3', 'S4', 'D4', 'H7', 'H7'], level)).toEqual([
      'tube:5',
      'tube:4',
      'plate:4',
    ]);
  });

  it('plays a wild card as itself in a hearts straight flush', () => {
    expect(readingKeys(['H5', 'H6', 'H7', 'H8', 'H9'], level)).toEqual([
      'straight:9',
      'straightFlush:9',
    ]);
  });

  it('orders readings by type, not strength: bombs come after non-bombs', () => {
    const fives = cardStrength('S5', level);
    expect(readingKeys(['S5', 'D5', 'C5', 'H7', 'H7'], level)).toEqual([
      `fullHouse:${fives}`,
      `bomb:${fives}`,
    ]);
    const run = classify(['S3', 'S4', 'S5', 'S6', 'H7'], level);
    expect(run.map((c) => `${c.type}:${c.strength}`)).toEqual([
      'straight:7',
      'straight:6',
      'straightFlush:7',
      'straightFlush:6',
    ]);
    // So [0] is not the strongest reading.
    expect(beats(run[2]!, run[0]!)).toBe(true);
  });

  it('makes wild-card bombs up to 10 cards, never 11', () => {
    const ten: CardCode[] = ['S3', 'S3', 'D3', 'D3', 'C3', 'C3', 'H3', 'H3', 'H7', 'H7'];
    expect(only(ten, level)).toMatchObject({ type: 'bomb', length: 10 });
    expect(types([...ten, 'S4'], level)).toEqual([]);
  });

  it('only hearts level cards are wild', () => {
    expect(types(['S3', 'D3', 'S7'], level)).toEqual([]);
    expect(types(['S3', 'D3', 'H8'], level)).toEqual([]);
  });

  it.each<[string, CardCode[], [ComboType, CardCode[], Rank][]]>([
    [
      'straight topped by 6 or 7',
      ['S3', 'D4', 'C5', 'D6', 'H7'],
      [
        ['straight', ['S3', 'D4', 'C5', 'S6', 'D7'], '2'],
        ['straight', ['S2', 'D3', 'C4', 'S5', 'D6'], '2'],
      ],
    ],
    [
      'full house of 5s or 9s',
      ['S5', 'D5', 'S9', 'D9', 'H7'],
      [
        ['fullHouse', ['S5', 'D5', 'C5', 'S9', 'D9'], '7'],
        ['fullHouse', ['S9', 'D9', 'C9', 'S5', 'D5'], '7'],
      ],
    ],
    [
      'bomb of five 5s or full house of 5s',
      ['S5', 'D5', 'C5', 'H7', 'H7'],
      [
        ['bomb', ['S5', 'D5', 'C5', 'S5', 'D5'], '7'],
        ['fullHouse', ['S5', 'D5', 'C5', 'S9', 'D9'], '7'],
      ],
    ],
    [
      'straight flush or straight, each topped by 6 or 7',
      ['S3', 'S4', 'S5', 'S6', 'H7'],
      [
        ['straightFlush', ['S3', 'S4', 'S5', 'S6', 'S7'], '7'],
        ['straightFlush', ['S2', 'S3', 'S4', 'S5', 'S6'], '7'],
        ['straight', ['S3', 'D4', 'C5', 'S6', 'D7'], '7'],
        ['straight', ['S2', 'D3', 'C4', 'S5', 'D6'], '7'],
      ],
    ],
  ])('returns every distinct reading: %s', (_name, cards, want) => {
    const got = classify(cards, level);
    const key = (c: Combo) => `${c.type}:${c.strength}`;
    const wantKeys = want.map(([type, natural, lvl]) => {
      const c = only(natural, lvl);
      expect(c.type).toBe(type);
      return key(c);
    });
    expect(got.map(key).sort()).toEqual([...wantKeys].sort());
    for (const c of got) {
      expect(c.cards).toEqual(cards);
      expect(c.length).toBe(cards.length);
    }
  });

  it('deduplicates readings by type and strength', () => {
    // Two wild cards can be a pair of any rank: 13 distinct pairs, not 2,704 substitutions.
    const pairs = classify(['H7', 'H7'], level);
    expect(pairs.every((c) => c.type === 'pair')).toBe(true);
    expect(new Set(pairs.map((c) => c.strength)).size).toBe(13);
    expect(pairs).toHaveLength(13);
  });

  it('classifies 10 cards with 2 wild cards in under 50 ms', () => {
    const hands: CardCode[][] = [
      ['S3', 'S3', 'D3', 'D3', 'C3', 'C3', 'H3', 'H3', 'H7', 'H7'],
      ['S3', 'D4', 'C5', 'S6', 'D8', 'C9', 'S10', 'DJ', 'H7', 'H7'],
    ];
    for (const hand of hands) {
      classify(hand, level); // warm up
      const start = performance.now();
      classify(hand, level);
      expect(performance.now() - start).toBeLessThan(50);
    }
  });
});

describe('sequences at level A', () => {
  it.each<[CardCode[], number]>([
    [['S10', 'DJ', 'CQ', 'SK', 'DA'], 14],
    [['SA', 'D2', 'C3', 'S4', 'D5'], 5],
  ])('%j is a straight with strength %i', (cards, strength) => {
    expect(only(cards, 'A')).toMatchObject({ type: 'straight', strength });
  });
});

describe('reading order', () => {
  it('lists every ComboType exactly once, non-bombs before bombs', () => {
    expect([...TYPE_ORDER].sort()).toEqual(Object.keys(ALL_TYPES).sort());
    expect(new Set(TYPE_ORDER).size).toBe(TYPE_ORDER.length);
    const firstBomb = TYPE_ORDER.findIndex(isBomb);
    expect(TYPE_ORDER.slice(firstBomb).every(isBomb)).toBe(true);
  });
});

describe('comboName', () => {
  it('names every type in both languages with the GLOSSARY.md terms', () => {
    expect(Object.keys(comboName).sort()).toEqual(Object.keys(ALL_TYPES).sort());
    expect(comboName).toEqual({
      single: { en: 'Single', zh: '单张' },
      pair: { en: 'Pair', zh: '对子' },
      triple: { en: 'Triple', zh: '三张' },
      fullHouse: { en: 'Full house', zh: '三带二' },
      straight: { en: 'Straight', zh: '顺子' },
      tube: { en: 'Tube', zh: '三连对' },
      plate: { en: 'Plate', zh: '钢板' },
      bomb: { en: 'Bomb', zh: '炸弹' },
      straightFlush: { en: 'Straight flush', zh: '同花顺' },
      jokerBomb: { en: 'Joker bomb', zh: '四大天王' },
    });
  });
});

describe('module boundaries', () => {
  const sources = import.meta.glob<string>(['./*.ts', '!./*.test.ts'], {
    query: '?raw',
    import: 'default',
    eager: true,
  });

  it('has source files to check', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(0);
  });

  it('imports no React or DOM code', () => {
    for (const [file, src] of Object.entries(sources)) {
      expect(src, file).not.toMatch(/from ['"](react|react-dom)(\/[^'"]*)?['"]/);
      expect(src, file).not.toMatch(/\b(document|window|localStorage)\b/);
    }
  });

  it('re-exports ComboType from src/cards and never redeclares it', () => {
    const all = Object.values(sources).join('\n');
    expect(all).toMatch(/export type \{ ComboType \} from '\.\.\/cards'/);
    expect(all).not.toMatch(/type ComboType\s*=/);
  });
});
