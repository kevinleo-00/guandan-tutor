import { RANKS, type CardCode, type ComboType, type Rank, type Suit } from '../../cards';
import { classify, compare, type BeatReason, type Combo } from '../../rules';

export interface DrillQuestion {
  level: Rank;
  onTable: Combo;
  play: Combo;
  answer: boolean;
  reason: BeatReason;
}

type Rng = () => number;

const SUITS: readonly Suit[] = ['S', 'H', 'C', 'D'];
const NON_BOMBS = [
  'single',
  'pair',
  'triple',
  'fullHouse',
  'straight',
  'tube',
  'plate',
] as const satisfies readonly ComboType[];
type NonBomb = (typeof NON_BOMBS)[number];
type BombType = 'bomb' | 'straightFlush' | 'jokerBomb';
/** Non-bomb types with the same card count, for "same size, different type" questions. */
const SAME_COUNT: readonly (readonly [NonBomb, NonBomb])[] = [
  ['fullHouse', 'straight'],
  ['tube', 'plate'],
];
/** Two decks: at most two copies of any card in one question. */
const MAX_COPIES = 2;

const pick = <T>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)]!;
const between = (rng: Rng, low: number, high: number) => low + Math.floor(rng() * (high - low + 1));
const chance = (rng: Rng, p: number) => rng() < p;

/** Weighted choice: `[weight, value]` pairs. */
function weighted<T>(rng: Rng, options: readonly (readonly [number, T])[]): T {
  let roll = rng() * options.reduce((sum, [w]) => sum + w, 0);
  for (const [w, value] of options) {
    roll -= w;
    if (roll < 0) return value;
  }
  return options.at(-1)![1];
}

/** Rank at a natural sequence value: 1 and 14 are A, 2..13 are 2..K. */
function rankAt(value: number): Rank {
  return value === 1 || value === 14 ? 'A' : RANKS[value - 2]!;
}

/**
 * Builds combinations from natural cards only. The wild card (hearts of the level rank) is never
 * used here, so every combination built has exactly one reading.
 */
class Builder {
  private readonly rng: Rng;
  private readonly level: Rank;

  constructor(rng: Rng, level: Rank) {
    this.rng = rng;
    this.level = level;
  }

  private suitsFor(rank: Rank): readonly Suit[] {
    return rank === this.level ? SUITS.filter((s) => s !== 'H') : SUITS;
  }

  /** `n` natural cards of one rank, at most two copies of each. */
  private ofRank(rank: Rank, n: number): CardCode[] {
    const pool: CardCode[] = this.suitsFor(rank).flatMap((s): CardCode[] => [
      `${s}${rank}`,
      `${s}${rank}`,
    ]);
    const cards: CardCode[] = [];
    for (let i = 0; i < n; i++) cards.push(...pool.splice(Math.floor(this.rng() * pool.length), 1));
    return cards;
  }

  private run(top: number, length: number, perRank: number): CardCode[] {
    return Array.from({ length }, (_, i) => rankAt(top - length + 1 + i)).flatMap((rank) =>
      this.ofRank(rank, perRank),
    );
  }

  private jokers(n: 1 | 2): CardCode[] {
    return Array<CardCode>(n).fill(chance(this.rng, 0.5) ? 'LJ' : 'BJ');
  }

  private rank(): Rank {
    return pick(this.rng, RANKS);
  }

  cards(type: ComboType): CardCode[] {
    const rng = this.rng;
    switch (type) {
      case 'single':
        return chance(rng, 0.12) ? this.jokers(1) : this.ofRank(this.rank(), 1);
      case 'pair':
        return chance(rng, 0.1) ? this.jokers(2) : this.ofRank(this.rank(), 2);
      case 'triple':
        return this.ofRank(this.rank(), 3);
      case 'fullHouse': {
        const triple = this.rank();
        const pair = chance(rng, 0.1)
          ? this.jokers(2)
          : this.ofRank(
              pick(
                rng,
                RANKS.filter((r) => r !== triple),
              ),
              2,
            );
        return [...this.ofRank(triple, 3), ...pair];
      }
      case 'straight': {
        const cards = this.run(between(rng, 5, 14), 5, 1);
        // Five of one suit would be a straight flush: move one card to another suit.
        if (new Set(cards.map((c) => c[0])).size === 1) {
          const [first, ...rest] = cards;
          const rank = first!.slice(1) as Rank;
          const suit = this.suitsFor(rank).find((s) => s !== first![0])!;
          return [`${suit}${rank}`, ...rest];
        }
        return cards;
      }
      case 'tube':
        return this.run(between(rng, 3, 14), 3, 2);
      case 'plate':
        return this.run(between(rng, 2, 14), 2, 3);
      case 'bomb': {
        const rank = this.rank();
        const most = this.suitsFor(rank).length * MAX_COPIES;
        const n = weighted(rng, [
          [4, 4],
          [3, 5],
          [2, 6],
          [1, between(rng, 7, most)],
        ]);
        return this.ofRank(rank, n);
      }
      case 'straightFlush': {
        const top = between(rng, 5, 14);
        const ranks = Array.from({ length: 5 }, (_, i) => rankAt(top - 4 + i));
        const suit = ranks.includes(this.level)
          ? pick(rng, ['S', 'C', 'D'] as const)
          : pick(rng, SUITS);
        return ranks.map((rank): CardCode => `${suit}${rank}`);
      }
      case 'jokerBomb':
        return ['LJ', 'LJ', 'BJ', 'BJ'];
    }
  }

  /** The one reading of natural cards. */
  combo(type: ComboType): Combo {
    const readings = classify(this.cards(type), this.level);
    if (readings.length !== 1 || readings[0]!.type !== type) {
      throw new Error(`Drill generator built an unexpected ${type}: ${JSON.stringify(readings)}`);
    }
    return readings[0]!;
  }

  bombType(): BombType {
    return weighted<BombType>(this.rng, [
      [6, 'bomb'],
      [2, 'straightFlush'],
      [1, 'jokerBomb'],
    ]);
  }

  /** The same cards with one suited card swapped for a wild card. */
  withWild(cards: readonly CardCode[]): CardCode[] {
    const suited = cards.flatMap((c, i) => (c === 'LJ' || c === 'BJ' ? [] : [i]));
    const at = pick(this.rng, suited);
    return cards.map((c, i): CardCode => (i === at ? `H${this.level}` : c));
  }
}

/**
 * The reading a player would choose for `onTable`: one that beats it if any does, otherwise one
 * of the same type (so the explanation compares like with like), and the strongest among those.
 * Never `classify(...)[0]`, which is ordered by type, not strength.
 */
export function bestReading(readings: readonly Combo[], onTable: Combo): Combo {
  const beating = readings.filter((r) => compare(r, onTable).beats);
  const sameType = readings.filter((r) => r.type === onTable.type);
  const pool = beating.length ? beating : sameType.length ? sameType : readings;
  if (pool.length === 0) throw new Error('bestReading needs at least one reading');
  return pool.reduce((best, r) => (compare(r, best).beats ? r : best));
}

type Draft = { onTable: Combo; playCards: CardCode[] };

function draft(rng: Rng, b: Builder, level: Rank): Draft {
  const nonBomb = () => pick(rng, NON_BOMBS);
  const kind = weighted(rng, [
    [30, 'sameType'],
    [15, 'differentType'],
    [12, 'bombOnNonBomb'],
    [8, 'nonBombOnBomb'],
    [13, 'bombOnBomb'],
    [22, 'wild'],
  ] as const);

  switch (kind) {
    case 'sameType': {
      const type = nonBomb();
      return { onTable: b.combo(type), playCards: b.cards(type) };
    }
    case 'differentType': {
      let [tableType, playType]: readonly [NonBomb, NonBomb] = [nonBomb(), nonBomb()];
      if (chance(rng, 0.4)) [tableType, playType] = pick(rng, SAME_COUNT);
      else while (playType === tableType) playType = nonBomb();
      if (chance(rng, 0.5)) [tableType, playType] = [playType, tableType];
      return { onTable: b.combo(tableType), playCards: b.cards(playType) };
    }
    case 'bombOnNonBomb':
      return { onTable: b.combo(nonBomb()), playCards: b.cards(b.bombType()) };
    case 'nonBombOnBomb':
      return { onTable: b.combo(b.bombType()), playCards: b.cards(nonBomb()) };
    case 'bombOnBomb': {
      const onTable = b.combo(b.bombType());
      // Sometimes the very same bomb, so ties come up.
      const playCards = chance(rng, 0.15) ? [...onTable.cards] : b.cards(b.bombType());
      return { onTable, playCards };
    }
    case 'wild': {
      const wild: CardCode = `H${level}`;
      const shape = weighted(rng, [
        [3, 'allWild'],
        [12, 'nonBomb'],
        [4, 'bomb'],
      ] as const);
      if (shape === 'allWild') {
        const type = pick(rng, ['single', 'pair'] as const);
        return { onTable: b.combo(type), playCards: type === 'single' ? [wild] : [wild, wild] };
      }
      const type = shape === 'bomb' ? b.bombType() : nonBomb();
      const onTable = shape === 'bomb' ? b.combo(b.bombType()) : b.combo(type);
      let playCards = b.cards(type);
      // A lone joker or a joker bomb has no card a wild card can replace.
      if (playCards.every((c) => c === 'LJ' || c === 'BJ')) playCards = b.cards('pair');
      if (playCards.some((c) => c !== 'LJ' && c !== 'BJ')) playCards = b.withWild(playCards);
      return { onTable, playCards };
    }
  }
}

function withinTwoDecks(cards: readonly CardCode[]): boolean {
  const counts = new Map<CardCode, number>();
  for (const c of cards) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts.values()].every((n) => n <= MAX_COPIES);
}

/**
 * One "can this beat that?" question. The table never holds a wild card, so it has exactly one
 * reading; the play may, and then uses `bestReading`. The answer and reason always come from
 * `compare`, never from what the generator meant to build.
 */
export function generateQuestion(rng: Rng): DrillQuestion {
  for (;;) {
    const level = pick(rng, RANKS);
    const b = new Builder(rng, level);
    const { onTable, playCards } = draft(rng, b, level);
    if (!withinTwoDecks([...onTable.cards, ...playCards])) continue;
    const play = bestReading(classify(playCards, level), onTable);
    const { beats, reason } = compare(play, onTable);
    return { level, onTable, play, answer: beats, reason };
  }
}
