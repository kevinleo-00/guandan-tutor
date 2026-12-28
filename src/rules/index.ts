/**
 * The rules engine: pure functions implementing docs/engineering/guandan-tutor-v1/RULES.md.
 * No React, no browser APIs.
 */
import { parseCard, RANKS, type CardCode, type ComboType, type Rank, type Suit } from '../cards';
import type { Localized } from '../i18n';
import { TYPE_ORDER } from './typeOrder';

export type { ComboType } from '../cards';

export interface Combo {
  type: ComboType;
  /** As played. */
  cards: readonly CardCode[];
  /** Card count. */
  length: number;
  /** Comparable within the same type and length. */
  strength: number;
}

export type BeatReason =
  | 'higher'
  | 'notHigher'
  | 'differentType'
  | 'differentLength'
  | 'bombBeatsNonBomb'
  | 'nonBombCannotBeatBomb'
  | 'biggerBomb'
  | 'smallerBomb';

export const comboName: Record<ComboType, Localized> = {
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
};

const SUITS: readonly Suit[] = ['S', 'H', 'C', 'D'];
const MAX_COMBO_CARDS = 10;
/** Two decks, so at most two copies of any card. */
const MAX_COPIES = 2;

/** A wild card is a hearts level card. */
export function isWild(card: CardCode, level: Rank): boolean {
  return card === `H${level}`;
}

const LEVEL_STRENGTH = RANKS.length; // just above A
const SMALL_JOKER_STRENGTH = LEVEL_STRENGTH + 1;
const BIG_JOKER_STRENGTH = LEVEL_STRENGTH + 2;

function rankStrength(rank: Rank, level: Rank): number {
  return rank === level ? LEVEL_STRENGTH : RANKS.indexOf(rank);
}

/** RULES.md card strength: 2 < 3 < ... < A < level card < small joker < big joker. Suits never count. */
export function cardStrength(card: CardCode, level: Rank): number {
  const c = parseCard(card);
  if (c.kind === 'joker') return c.size === 'big' ? BIG_JOKER_STRENGTH : SMALL_JOKER_STRENGTH;
  return rankStrength(c.rank, level);
}

export function isBomb(type: ComboType): boolean {
  return type === 'bomb' || type === 'straightFlush' || type === 'jokerBomb';
}

/** A card with any wild card already replaced by what it stands in for. */
type Concrete = { joker: false; rank: Rank; suit: Suit } | { joker: 'small' | 'big' };

const SUBSTITUTES: readonly Concrete[] = SUITS.flatMap((suit) =>
  RANKS.map((rank): Concrete => ({ joker: false, rank, suit })),
);

/** Position in natural sequence order with A high: 2 = 2, ..., K = 13, A = 14. */
function naturalValue(rank: Rank): number {
  return RANKS.indexOf(rank) + 2;
}

/**
 * If the distinct ranks form one consecutive run (A may be low or high, no wrapping),
 * the natural value of its top card; otherwise undefined.
 */
function sequenceTop(ranks: readonly Rank[]): number | undefined {
  const high = ranks.map(naturalValue).sort((a, b) => a - b);
  const low = high.map((v) => (v === 14 ? 1 : v)).sort((a, b) => a - b);
  for (const values of [high, low]) {
    if (values.every((v, i) => i === 0 || v === values[i - 1]! + 1)) return values.at(-1);
  }
  return undefined;
}

type Shape = { type: ComboType; strength: number };

/** The one combination a concrete set of cards forms, if any. */
function shapeOf(cards: readonly Concrete[], level: Rank): Shape | undefined {
  const n = cards.length;
  const jokers = cards.filter((c) => c.joker !== false);
  const smallJokers = jokers.filter((c) => c.joker === 'small').length;
  const bigJokers = jokers.length - smallJokers;
  const suited = cards.filter((c): c is Concrete & { joker: false } => c.joker === false);
  const counts = new Map<Rank, number>();
  for (const c of suited) counts.set(c.rank, (counts.get(c.rank) ?? 0) + 1);
  const ranks = [...counts.keys()];
  const countsList = [...counts.values()];

  if (n === 4 && smallJokers === 2 && bigJokers === 2) return { type: 'jokerBomb', strength: 0 };

  if (jokers.length === 0 && ranks.length === 1) {
    const strength = rankStrength(ranks[0]!, level);
    if (n === 1) return { type: 'single', strength };
    if (n === 2) return { type: 'pair', strength };
    if (n === 3) return { type: 'triple', strength };
    return { type: 'bomb', strength };
  }

  if (n === 1)
    return { type: 'single', strength: smallJokers ? SMALL_JOKER_STRENGTH : BIG_JOKER_STRENGTH };
  if (n === 2 && (smallJokers === 2 || bigJokers === 2)) {
    return { type: 'pair', strength: smallJokers ? SMALL_JOKER_STRENGTH : BIG_JOKER_STRENGTH };
  }

  if (n === 5) {
    // Full house: a suited triple plus a pair of another rank or a joker pair of one size.
    const triple = ranks.find((r) => counts.get(r) === 3);
    if (triple) {
      const naturalPair = jokers.length === 0 && ranks.length === 2;
      const jokerPair = ranks.length === 1 && (smallJokers === 2 || bigJokers === 2);
      if (naturalPair || jokerPair) {
        return { type: 'fullHouse', strength: rankStrength(triple, level) };
      }
    }
    if (jokers.length === 0 && ranks.length === 5) {
      const top = sequenceTop(ranks);
      if (top !== undefined) {
        const flush = suited.every((c) => c.suit === suited[0]!.suit);
        return { type: flush ? 'straightFlush' : 'straight', strength: top };
      }
    }
    return undefined;
  }

  if (n === 6 && jokers.length === 0) {
    const tube = ranks.length === 3 && countsList.every((k) => k === 2);
    const plate = ranks.length === 2 && countsList.every((k) => k === 3);
    const top = tube || plate ? sequenceTop(ranks) : undefined;
    if (top !== undefined) return { type: tube ? 'tube' : 'plate', strength: top };
  }

  return undefined;
}

/**
 * Every valid reading of these cards at this level; [] if none. Throws on an invalid card code.
 *
 * - Each wild card is tried as every suited card, itself included. Readings are deduplicated
 *   by (type, strength).
 * - Readings are ordered by type, not by strength: types in ComboType order (non-bombs, then
 *   bomb, straightFlush, jokerBomb), strongest first within a type. So `[0]` is not the
 *   strongest reading, and bombs come after non-bombs. To pick a reading, filter by type, or
 *   compare readings to find the strongest.
 * - A natural five-card same-suit run reads only as a straight flush.
 * - A straight-flush shape that contains a wild card also reads as a plain straight, because
 *   the wild card can stand for a card of another suit.
 * - A lone wild card reads as 13 singles, and two wild cards read as 13 pairs (one per rank).
 */
export function classify(cards: readonly CardCode[], level: Rank): Combo[] {
  const parsed = cards.map(parseCard);
  if (cards.length === 0 || cards.length > MAX_COMBO_CARDS) return [];
  const copies = new Map<CardCode, number>();
  for (const code of cards) copies.set(code, (copies.get(code) ?? 0) + 1);
  if ([...copies.values()].some((k) => k > MAX_COPIES)) return [];

  const fixed: Concrete[] = [];
  let wilds = 0;
  for (const [i, card] of parsed.entries()) {
    if (isWild(cards[i]!, level)) wilds++;
    else if (card.kind === 'joker') fixed.push({ joker: card.size });
    else fixed.push({ joker: false, rank: card.rank, suit: card.suit });
  }

  const readings = new Map<string, Combo>();
  const visit = (hand: Concrete[], wildsLeft: number) => {
    if (wildsLeft === 0) {
      const shape = shapeOf(hand, level);
      const key = shape && `${shape.type}:${shape.strength}`;
      if (shape && key && !readings.has(key)) {
        readings.set(key, { ...shape, cards: [...cards], length: cards.length });
      }
      return;
    }
    for (const sub of SUBSTITUTES) visit([...hand, sub], wildsLeft - 1);
  };
  visit(fixed, wilds);

  return [...readings.values()].sort(
    (a, b) => TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) || b.strength - a.strength,
  );
}

/**
 * Bomb tiers for RULES.md "Bomb order, low to high":
 *
 * | tier | RULES.md bomb      |
 * | ---- | ------------------ |
 * | 4    | 4-card bomb        |
 * | 5    | 5-card bomb        |
 * | 6    | straight flush     |
 * | 7-11 | 6- to 10-card bomb |
 * | 12   | joker bomb         |
 *
 * Within a tier, bombs compare by `strength` (rank for N-card bombs, top card for straight
 * flushes).
 */
function bombTier(combo: Combo): number {
  if (combo.type === 'jokerBomb') return 12;
  if (combo.type === 'straightFlush') return 6;
  return combo.length <= 5 ? combo.length : combo.length + 1;
}

/**
 * Why `play` does or doesn't beat `onTable`, for explanations. A tie (same type and strength,
 * or bombs of the same tier and strength) never beats and gives 'notHigher'.
 */
export function compare(play: Combo, onTable: Combo): { beats: boolean; reason: BeatReason } {
  const playBomb = isBomb(play.type);
  const tableBomb = isBomb(onTable.type);
  if (playBomb && !tableBomb) return { beats: true, reason: 'bombBeatsNonBomb' };
  if (!playBomb && tableBomb) return { beats: false, reason: 'nonBombCannotBeatBomb' };
  if (playBomb) {
    const bigger = bombTier(play) - bombTier(onTable) || play.strength - onTable.strength;
    if (bigger > 0) return { beats: true, reason: 'biggerBomb' };
    return { beats: false, reason: bigger < 0 ? 'smallerBomb' : 'notHigher' };
  }
  if (play.type !== onTable.type) return { beats: false, reason: 'differentType' };
  if (play.length !== onTable.length) return { beats: false, reason: 'differentLength' };
  return play.strength > onTable.strength
    ? { beats: true, reason: 'higher' }
    : { beats: false, reason: 'notHigher' };
}

/** True if `play` may be played on top of `onTable`. */
export function beats(play: Combo, onTable: Combo): boolean {
  return compare(play, onTable).beats;
}
