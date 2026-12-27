import { useId } from 'react';
import type { CardCode, Rank } from '../../cards';
import { useLocale, type Localized } from '../../i18n';
import { Card, type CardSize } from './Card';

/**
 * How far each card slides under the next one when overlapping, leaving 26px (small) or
 * 28px (medium) of each card visible (see Card). The list gets the same left padding, so every wrapped line starts flush,
 * and 10 cards fit on one line of a 360px screen.
 */
const OVERLAP: Record<CardSize, { list: string; item: string }> = {
  sm: { list: 'pl-4.5', item: '-ml-4.5' },
  md: { list: 'pl-7', item: '-ml-7' },
};

/** A row of cards that wraps (or overlaps) instead of scrolling sideways, with an optional caption. */
export function CardRow({
  cards,
  level,
  caption,
  overlap = false,
  size = 'md',
}: {
  cards: readonly CardCode[];
  level?: Rank;
  caption?: Localized;
  overlap?: boolean;
  size?: CardSize;
}) {
  const { t } = useLocale();
  const captionId = useId();
  return (
    <figure className="flex flex-col gap-2" aria-labelledby={caption ? captionId : undefined}>
      <ul
        data-overlap={overlap}
        className={`flex flex-wrap py-1 ${overlap ? OVERLAP[size].list : 'gap-1.5'}`}
      >
        {cards.map((code, i) => (
          // Two decks: the same code can appear twice, so the position is the key.
          <li
            key={i}
            className={`flex hover:z-10 focus-within:z-10 active:z-10 ${overlap ? OVERLAP[size].item : ''}`}
          >
            <Card code={code} level={level} size={size} />
          </li>
        ))}
      </ul>
      {caption && (
        <figcaption id={captionId} className="text-sm text-base-content/80">
          {t(caption)}
        </figcaption>
      )}
    </figure>
  );
}
