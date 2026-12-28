import { cardName, parseCard, RANKS, type CardCode, type Rank, type Suit } from '../../cards';
import type { Localized } from '../../i18n';
import { cardStrength, isWild, type Combo } from '../../rules';
import type { DrillQuestion } from './generate';
import { WILD_AS, WILD_RANK, WILD_SELF } from './strings';

const SUIT_SYMBOL: Record<Suit, string> = { S: '♠', H: '♥', C: '♣', D: '♦' };

/** A short card label: "7♥" / "♥7". Jokers use their full name. */
export function shortName(code: CardCode): Localized {
  const card = parseCard(code);
  if (card.kind === 'joker') return cardName(card);
  const symbol = SUIT_SYMBOL[card.suit];
  return { en: `${card.rank}${symbol}`, zh: `${symbol}${card.rank}` };
}

const both = (f: (locale: 'en' | 'zh') => string): Localized => ({ en: f('en'), zh: f('zh') });

/**
 * The feedback line about the play's wild cards, or undefined without any:
 * - in a bomb of one rank, only the rank they add (a third copy of a card can't exist);
 * - a lone wild card standing for itself (the hearts level card in a hearts straight flush);
 * - otherwise the exact card each one stands for, as the suit can matter (straight flushes).
 */
export function describeWilds(q: DrillQuestion): Localized | undefined {
  if (q.wildAs.length === 0) return undefined;
  const wild: CardCode = `H${q.level}`;
  const first = parseCard(q.wildAs[0]!);
  if (q.play.type === 'bomb' && first.kind === 'suited') {
    return both((l) =>
      WILD_RANK[l](
        q.wildAs.map(() => shortName(wild)[l]),
        first.rank,
      ),
    );
  }
  if (q.wildAs.length === 1 && q.wildAs[0] === wild) {
    return both((l) => WILD_SELF[l](shortName(wild)[l]));
  }
  const name = (code: CardCode, l: 'en' | 'zh') => cardName(parseCard(code))[l];
  return both((l) =>
    WILD_AS[l](
      name(wild, l),
      q.wildAs.map((c) => name(c, l)),
    ),
  );
}

const SUIT_ORDER: readonly Suit[] = ['S', 'H', 'C', 'D'];
const SEQUENCES = new Set<Combo['type']>(['straight', 'tube', 'plate', 'straightFlush']);

/**
 * A combo's cards in the order to show them: by rank, then by suit (spades, hearts, clubs,
 * diamonds), wild cards last. Ranks follow card strength (level card above A, then jokers),
 * except in sequences, which keep natural order with the level card in its natural slot and A
 * low when the run starts at A.
 */
export function displayOrder(combo: Combo, level: Rank): CardCode[] {
  const sequence = SEQUENCES.has(combo.type);
  // A sequence's strength is its top card in natural order (2..14): A is low unless it is the top.
  const aceLow = sequence && combo.strength !== 14;
  const rankKey = (code: CardCode): number => {
    const card = parseCard(code);
    if (!sequence || card.kind === 'joker') return cardStrength(code, level);
    return card.rank === 'A' && aceLow ? -1 : RANKS.indexOf(card.rank);
  };
  const suitKey = (code: CardCode): number => {
    const card = parseCard(code);
    return card.kind === 'suited' ? SUIT_ORDER.indexOf(card.suit) : 0;
  };
  const natural = combo.cards.filter((c) => !isWild(c, level));
  const wilds = combo.cards.filter((c) => isWild(c, level));
  return [...natural.sort((a, b) => rankKey(a) - rankKey(b) || suitKey(a) - suitKey(b)), ...wilds];
}
