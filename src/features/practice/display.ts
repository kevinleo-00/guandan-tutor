import { parseCard, RANKS, type CardCode, type Rank, type Suit } from '../../cards';
import { cardStrength, isWild, type Combo } from '../../rules';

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
