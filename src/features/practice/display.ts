import { cardName, parseCard, RANKS, type CardCode, type Rank, type Suit } from '../../cards';
import type { Locale, Localized } from '../../i18n';
import { cardStrength, isWild, type Combo } from '../../rules';
import type { DrillQuestion } from './generate';
import { WILD_AS, WILD_MIXED, WILD_RANK, WILD_SELF } from './strings';

const both = (f: (locale: Locale) => string): Localized => ({ en: f('en'), zh: f('zh') });

/**
 * The feedback line about the play's wild cards, or undefined without any. Cards are named with
 * `cardName`, the wild card once:
 * - wild cards playing as plain level cards (a level-rank bomb, a level card single, the hearts
 *   level card in a hearts straight flush) say so;
 * - in another bomb of one rank, only the rank they add (a third copy of a card can't exist);
 * - otherwise the exact card each one stands for, as the suit can matter (straight flushes),
 *   and when only one of two plays as itself, that one says so.
 */
export function describeWilds(q: DrillQuestion): Localized | undefined {
  const count = q.wildAs.length;
  if (count === 0) return undefined;
  const wild: CardCode = `H${q.level}`;
  const name = (code: CardCode, l: Locale) => cardName(parseCard(code))[l];
  // A bomb of the level rank uses its wild cards as themselves, so it never gets here.
  const others = q.wildAs.filter((c) => c !== wild);
  if (others.length === 0) return both((l) => WILD_SELF[l](name(wild, l), count));
  const first = parseCard(others[0]!);
  if (q.play.type === 'bomb' && first.kind === 'suited') {
    return both((l) => WILD_RANK[l](name(wild, l), count, first.rank));
  }
  if (others.length < count) {
    return both((l) => WILD_MIXED[l](name(wild, l), name(others[0]!, l)));
  }
  return both((l) =>
    WILD_AS[l](
      name(wild, l),
      others.map((c) => name(c, l)),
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
