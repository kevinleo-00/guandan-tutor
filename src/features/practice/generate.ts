import { RANKS, type CardCode, type ComboType, type Rank, type Suit } from '../../cards';
import {
  cardStrength,
  classify,
  compare,
  isBomb,
  isWild,
  type BeatReason,
  type Combo,
} from '../../rules';

export interface DrillQuestion {
  level: Rank;
  onTable: Combo;
  play: Combo;
  answer: boolean;
  reason: BeatReason;
  /** What each wild card in `play.cards` stands for in `play`, in order; [] without wild cards. */
  wildAs: readonly CardCode[];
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
/** Both hearts level cards, at most, in one question. */
const MAX_WILDS = 2;
const MAX_COMBO_CARDS = 10;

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

  /** How many natural cards of a rank two decks hold: 8, or 6 for the level rank. */
  naturalCount(rank: Rank): number {
    return this.suitsFor(rank).length * MAX_COPIES;
  }

  /** `n` natural cards of one rank, at most two copies of each. */
  ofRank(rank: Rank, n: number): CardCode[] {
    const pool: CardCode[] = this.suitsFor(rank).flatMap((s): CardCode[] => [
      `${s}${rank}`,
      `${s}${rank}`,
    ]);
    if (n > pool.length) throw new Error(`Only ${pool.length} natural ${rank}s exist, not ${n}`);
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

  rank(): Rank {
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
        const most = this.naturalCount(rank);
        // 7 or more only where the decks hold that many (the level rank has just 6).
        const n = weighted(rng, [
          [4, 4],
          [3, 5],
          [2, 6],
          ...(most >= 7 ? [[1, between(rng, 7, most)] as const] : []),
        ]);
        return this.ofRank(rank, n);
      }
      case 'straightFlush':
        return this.straightFlush();
      case 'jokerBomb':
        return ['LJ', 'LJ', 'BJ', 'BJ'];
    }
  }

  /** Five same-suit cards in a run; never the hearts level card, so never a wild card. */
  straightFlush(): CardCode[] {
    const rng = this.rng;
    const top = between(rng, 5, 14);
    const ranks = Array.from({ length: 5 }, (_, i) => rankAt(top - 4 + i));
    const suit = ranks.includes(this.level)
      ? pick(rng, ['S', 'C', 'D'] as const)
      : pick(rng, SUITS);
    return ranks.map((rank): CardCode => `${suit}${rank}`);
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

  /** The same cards with one suited card swapped for a wild card. Needs a suited card. */
  withWild(cards: readonly CardCode[]): CardCode[] {
    const suited = cards.flatMap((c, i) => (isJoker(c) ? [] : [i]));
    if (suited.length === 0) throw new Error('No card for a wild card to replace');
    const at = pick(this.rng, suited);
    return cards.map((c, i): CardCode => (i === at ? this.wild : c));
  }

  get wild(): CardCode {
    return `H${this.level}`;
  }
}

const isJoker = (c: CardCode) => c === 'LJ' || c === 'BJ';

/**
 * The strongest reading: if any is a bomb, the strongest bomb (`compare` orders all bombs);
 * otherwise the highest strength. Ties keep the first, so readings of the same type give the
 * same answer in any order.
 */
function strongest(pool: readonly Combo[]): Combo {
  const bombs = pool.filter((r) => isBomb(r.type));
  if (bombs.length) return bombs.reduce((best, r) => (compare(r, best).beats ? r : best));
  return pool.reduce((best, r) => (r.strength > best.strength ? r : best));
}

/**
 * The reading a player would choose for `onTable`, deterministic whatever the reading order:
 * 1. among readings that beat it, the strongest;
 * 2. else among readings of the same type (so the explanation compares like with like), the
 *    strongest;
 * 3. else the strongest of all: bombs first, then by strength.
 * Never `classify(...)[0]`, which is ordered by type, not strength.
 */
export function bestReading(readings: readonly Combo[], onTable: Combo): Combo {
  if (readings.length === 0) throw new Error('bestReading needs at least one reading');
  const beating = readings.filter((r) => compare(r, onTable).beats);
  const sameType = readings.filter((r) => r.type === onTable.type);
  return strongest(beating.length ? beating : sameType.length ? sameType : readings);
}

type Draft = { onTable: Combo; playCards: CardCode[] };
type Case = (rng: Rng, level: Rank) => Draft;

const nonBomb = (rng: Rng) => pick(rng, NON_BOMBS);

/**
 * Each kind of question, as a draft of the table and the play's cards. Exported for tests;
 * `generateQuestion` is the API.
 */
export const CASES = {
  sameType: (rng, level) => {
    const b = new Builder(rng, level);
    const type = nonBomb(rng);
    return { onTable: b.combo(type), playCards: b.cards(type) };
  },
  differentType: (rng, level) => {
    const b = new Builder(rng, level);
    let [tableType, playType]: readonly [NonBomb, NonBomb] = [nonBomb(rng), nonBomb(rng)];
    if (chance(rng, 0.4)) [tableType, playType] = pick(rng, SAME_COUNT);
    else while (playType === tableType) playType = nonBomb(rng);
    if (chance(rng, 0.5)) [tableType, playType] = [playType, tableType];
    return { onTable: b.combo(tableType), playCards: b.cards(playType) };
  },
  bombOnNonBomb: (rng, level) => {
    const b = new Builder(rng, level);
    return { onTable: b.combo(nonBomb(rng)), playCards: b.cards(b.bombType()) };
  },
  nonBombOnBomb: (rng, level) => {
    const b = new Builder(rng, level);
    return { onTable: b.combo(b.bombType()), playCards: b.cards(nonBomb(rng)) };
  },
  bombOnBomb: (rng, level) => {
    const b = new Builder(rng, level);
    const onTable = b.combo(b.bombType());
    // Sometimes the very same bomb, so ties come up.
    const playCards = chance(rng, 0.15) ? [...onTable.cards] : b.cards(b.bombType());
    return { onTable, playCards };
  },
  /** One wild card in place of a card, or a play made only of wild cards. */
  wild: (rng, level) => {
    const b = new Builder(rng, level);
    const shape = weighted(rng, [
      [3, 'allWild'],
      [12, 'nonBomb'],
      [4, 'bomb'],
    ] as const);
    if (shape === 'allWild') {
      const type = pick(rng, ['single', 'pair'] as const);
      return {
        onTable: b.combo(type),
        playCards: Array<CardCode>(type === 'single' ? 1 : 2).fill(b.wild),
      };
    }
    // A joker bomb has no card a wild card can replace: use a plain bomb instead.
    const pickType = (): ComboType => (shape === 'bomb' ? b.bombType() : nonBomb(rng));
    let type = pickType();
    if (type === 'jokerBomb') type = 'bomb';
    const onTable = shape === 'bomb' ? b.combo(b.bombType()) : b.combo(type);
    let playCards = b.cards(type);
    // A lone joker or a joker pair has no card to replace either: draw again until one has.
    while (playCards.every(isJoker)) playCards = b.cards(type);
    return { onTable, playCards: b.withWild(playCards) };
  },
  /** Natural cards plus 1 or 2 wild cards make a bigger bomb, up to 10 cards, or a straight flush. */
  extend: (rng, level) => {
    const b = new Builder(rng, level);
    const onTable = b.combo(chance(rng, 0.75) ? b.bombType() : nonBomb(rng));
    const wilds = between(rng, 1, MAX_WILDS);
    const extra = Array<CardCode>(wilds).fill(b.wild);
    if (chance(rng, 0.25)) {
      // A straight-flush run with wild cards in place of some of its cards.
      const run = b.straightFlush();
      for (let i = 0; i < wilds; i++) run.splice(Math.floor(rng() * run.length), 1);
      return { onTable, playCards: [...run, ...extra] };
    }
    const rank = b.rank();
    const most = Math.min(b.naturalCount(rank), MAX_COMBO_CARDS - wilds);
    const naturals = between(rng, Math.max(4 - wilds, 3), most);
    return { onTable, playCards: [...b.ofRank(rank, naturals), ...extra] };
  },
} satisfies Record<string, Case>;

function draft(rng: Rng, level: Rank): Draft {
  const kind = weighted<keyof typeof CASES>(rng, [
    [30, 'sameType'],
    [15, 'differentType'],
    [12, 'bombOnNonBomb'],
    [8, 'nonBombOnBomb'],
    [12, 'bombOnBomb'],
    [16, 'wild'],
    [8, 'extend'],
  ]);
  return CASES[kind](rng, level);
}

/** Every suited card in a fixed order, the wild card itself first. */
function substitutes(level: Rank): CardCode[] {
  const natural = RANKS.flatMap((rank) => SUITS.map((suit): CardCode => `${suit}${rank}`)).filter(
    (c) => !isWild(c, level),
  );
  return [`H${level}`, ...natural];
}

const SEQUENCES: ReadonlySet<ComboType> = new Set(['straight', 'tube', 'plate', 'straightFlush']);

/**
 * What each wild card stands for in `reading`, in card order: the first substitution whose cards
 * read as exactly that type and strength. The wild card itself (playing as a plain level card)
 * is tried first, then every other suited card; never a joker. Two wild cards prefer two
 * different cards (unless both play as themselves), then a hand within two decks.
 */
export function wildSubstitution(reading: Combo, level: Rank): CardCode[] {
  const slots = reading.cards.flatMap((c, i) => (isWild(c, level) ? [i] : []));
  if (slots.length === 0) return [];
  const subs = substitutes(level);
  const matches = (hand: CardCode[]) => {
    // A 9- or 10-card bomb's wild cards stand for third copies of a card, which `classify`
    // rejects (two decks), so bombs are checked directly: one rank at the bomb's strength.
    if (reading.type === 'bomb') {
      const rank = hand[0]!.slice(1);
      return (
        hand.every((c) => !isJoker(c) && c.slice(1) === rank) &&
        cardStrength(hand[0]!, level) === reading.strength
      );
    }
    const readsAs = (cards: CardCode[], at: Rank) =>
      classify(cards, at).some((r) => r.type === reading.type && r.strength === reading.strength);
    const wild: CardCode = `H${level}`;
    if (!hand.includes(wild)) return readsAs(hand, level);
    // The wild card as itself must count as a plain hearts level card, but `classify` would read
    // it as wild again. Sequences are compared by natural rank whatever the level, so read them
    // at another level where no card is wild; elsewhere suits don't matter, so read the level
    // card in another suit.
    if (SEQUENCES.has(reading.type)) {
      const other = RANKS.find((r) => r !== level && !hand.includes(`H${r}`))!;
      return readsAs(hand, other);
    }
    return (['S', 'C', 'D'] as const).some((suit) =>
      readsAs(
        hand.map((c): CardCode => (c === wild ? `${suit}${level}` : c)),
        level,
      ),
    );
  };
  // Preferences, dropped one at a time: two wild cards name two different cards, and the hand
  // stays within two decks.
  const passes = [
    { distinct: true, twoDecks: true },
    { distinct: false, twoDecks: true },
    { distinct: true, twoDecks: false },
    { distinct: false, twoDecks: false },
  ];
  for (const { distinct, twoDecks } of passes) {
    const search = (hand: CardCode[], k: number, chosen: CardCode[]): CardCode[] | undefined => {
      if (k === slots.length) {
        return (!twoDecks || withinTwoDecks(hand)) && matches(hand) ? chosen : undefined;
      }
      for (const sub of subs) {
        if (distinct && sub !== subs[0] && chosen.includes(sub)) continue;
        const next = [...hand];
        next[slots[k]!] = sub;
        const found = search(next, k + 1, [...chosen, sub]);
        if (found) return found;
      }
      return undefined;
    };
    const found = search([...reading.cards], 0, []);
    if (found) return found;
  }
  throw new Error(`No substitution gives ${reading.type} ${reading.strength}`);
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
    const { onTable, playCards } = draft(rng, level);
    if (!withinTwoDecks([...onTable.cards, ...playCards])) continue;
    const play = bestReading(classify(playCards, level), onTable);
    const { beats, reason } = compare(play, onTable);
    return { level, onTable, play, answer: beats, reason, wildAs: wildSubstitution(play, level) };
  }
}
