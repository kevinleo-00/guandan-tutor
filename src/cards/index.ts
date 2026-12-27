import type { Localized } from '../i18n';

export type Suit = 'S' | 'H' | 'C' | 'D'; // spades, hearts, clubs, diamonds
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';
/**
 * LJ is the small ("little") joker and BJ the big joker. DESIGN.md first used 'SJ' for the
 * small joker, but that collides with the jack of spades (S + J), so jokers use L and B,
 * which are not suit letters.
 */
export type CardCode = `${Suit}${Rank}` | 'LJ' | 'BJ';
export type Card =
  | { kind: 'suited'; suit: Suit; rank: Rank; code: CardCode }
  | { kind: 'joker'; size: 'small' | 'big'; code: CardCode };

/**
 * Combination kinds from RULES.md. Lives in the card model (not the rules engine) because
 * lesson content labels card examples with it; `src/rules` re-exports it.
 */
export type ComboType =
  | 'single'
  | 'pair'
  | 'triple'
  | 'fullHouse'
  | 'straight'
  | 'tube'
  | 'plate'
  | 'bomb'
  | 'straightFlush'
  | 'jokerBomb';

/** Natural order 2..A. */
export const RANKS: readonly Rank[] = [
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
  'A',
];
const SUITS: readonly Suit[] = ['S', 'H', 'C', 'D'];

const CARDS: ReadonlyMap<string, Card> = new Map<string, Card>([
  ...SUITS.flatMap((suit) =>
    RANKS.map((rank): [string, Card] => {
      const code: CardCode = `${suit}${rank}`;
      return [code, { kind: 'suited', suit, rank, code }];
    }),
  ),
  ['LJ', { kind: 'joker', size: 'small', code: 'LJ' }],
  ['BJ', { kind: 'joker', size: 'big', code: 'BJ' }],
]);

export function isCardCode(code: string): code is CardCode {
  return CARDS.has(code);
}

/** Throws on an invalid code. */
export function parseCard(code: string): Card {
  const card = CARDS.get(code);
  if (!card) throw new Error(`Invalid card code: ${JSON.stringify(code)}`);
  return { ...card };
}

const SUIT_NAMES: Record<Suit, Localized> = {
  S: { en: 'spades', zh: '黑桃' },
  H: { en: 'hearts', zh: '红桃' },
  C: { en: 'clubs', zh: '梅花' },
  D: { en: 'diamonds', zh: '方块' },
};

const EN_RANK_NAMES: Partial<Record<Rank, string>> = {
  J: 'Jack',
  Q: 'Queen',
  K: 'King',
  A: 'Ace',
};

/** "5 of hearts" / "红桃5", "Big joker" / "大王". */
export function cardName(card: Card): Localized {
  if (card.kind === 'joker') {
    return card.size === 'big'
      ? { en: 'Big joker', zh: '大王' }
      : { en: 'Small joker', zh: '小王' };
  }
  const suit = SUIT_NAMES[card.suit];
  return {
    en: `${EN_RANK_NAMES[card.rank] ?? card.rank} of ${suit.en}`,
    zh: `${suit.zh}${card.rank}`,
  };
}
