import { cardName, parseCard, type CardCode, type Rank, type Suit } from '../../cards';
import { useLocale } from '../../i18n';
import { JOKER_LABEL, LEVEL_SUFFIX, WILD_BADGE, WILD_SUFFIX } from './strings';

export type CardSize = 'sm' | 'md';

const SUIT_SYMBOL: Record<Suit, string> = { S: '♠', H: '♥', C: '♣', D: '♦' };

/** Red for hearts, diamonds and the big joker; everything else uses the theme text color. */
const RED = 'text-red-700';

const JOKER_STAR = { big: '★', small: '☆' } as const;

/**
 * Corner: rank over suit (or the joker star over its label). Pip: the large symbol in the bottom right.
 * The corner and the wild badge stay inside the strip an overlapping CardRow leaves visible
 * (26px small, 28px medium) and the pip outside it, so no half pip or badge ever shows.
 */
const SIZE: Record<CardSize, { box: string; corner: string; joker: string; pip: string }> = {
  sm: {
    box: 'h-16 w-11 rounded-lg p-1',
    corner: 'text-xs',
    joker: 'text-[0.625rem]',
    pip: 'right-0.5 bottom-0.5 text-sm',
  },
  md: {
    box: 'h-20 w-14 rounded-xl p-1.5',
    corner: 'text-sm',
    joker: 'text-[0.6875rem]',
    pip: 'right-1 bottom-1 text-[1.375rem]',
  },
};

/**
 * One playing card drawn in HTML. With a `level`, level cards get a subtle ring and the wild
 * card (hearts of the level rank) a "wild" / "配" badge. Screen readers hear the localized name.
 */
export function Card({
  code,
  level,
  size = 'md',
}: {
  code: CardCode;
  level?: Rank;
  size?: CardSize;
}) {
  const { locale, t } = useLocale();
  const card = parseCard(code);
  const isLevelCard = card.kind === 'suited' && card.rank === level;
  const isWild = isLevelCard && card.suit === 'H';
  const red = card.kind === 'suited' ? card.suit === 'H' || card.suit === 'D' : card.size === 'big';
  const s = SIZE[size];

  return (
    <span
      role="img"
      aria-label={
        t(cardName(card)) + (isLevelCard ? t(LEVEL_SUFFIX) : '') + (isWild ? t(WILD_SUFFIX) : '')
      }
      data-size={size}
      data-joker={card.kind === 'joker' ? card.size : undefined}
      data-level-card={isLevelCard || undefined}
      data-wild={isWild || undefined}
      className={[
        'relative inline-flex shrink-0 select-none border border-base-300 bg-base-100 font-bold leading-none shadow-md',
        'transition-transform duration-150 motion-safe:hover:-translate-y-1 motion-safe:active:-translate-y-1',
        s.box,
        red ? RED : 'text-base-content',
        // Inset, so the ring never spills onto neighbours in an overlapping row; accent-content
        // on base-100 is about 10:1.
        isLevelCard ? 'ring-2 ring-inset ring-accent-content' : '',
      ].join(' ')}
    >
      <span className={`flex flex-col items-center gap-0.5 ${s.corner}`}>
        {card.kind === 'suited' ? (
          <>
            <span>{card.rank}</span>
            <span>{SUIT_SYMBOL[card.suit]}</span>
          </>
        ) : (
          <>
            <span>{JOKER_STAR[card.size]}</span>
            {/* Vertical: Latin letters run sideways, Chinese characters stay upright. */}
            <span className={`[writing-mode:vertical-rl] ${s.joker}`}>
              {t(JOKER_LABEL[card.size])}
            </span>
          </>
        )}
      </span>
      <span className={`absolute ${s.pip}`}>
        {card.kind === 'suited' ? SUIT_SYMBOL[card.suit] : JOKER_STAR[card.size]}
      </span>
      {isWild && (
        <span
          className={`badge badge-xs badge-accent absolute bottom-[3px] left-[3px] border-0 font-bold ${locale === 'zh' ? 'px-0.5 text-[0.75rem]' : 'px-px text-[0.625rem] tracking-tight'}`}
        >
          {t(WILD_BADGE)}
        </span>
      )}
    </span>
  );
}
