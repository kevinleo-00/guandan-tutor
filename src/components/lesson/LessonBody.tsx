import { DEFAULT_LEVEL, type Block } from '../../content/types';
import { LocalizedText, useLocale, type Localized } from '../../i18n';
import { comboName } from '../../rules';
import { CardRow } from '../cards';
import { useRowOverlaps } from '../cards/overlap';
import { Mascot } from '../mascot/Mascot';
import { Quiz } from './Quiz';
import { SeatingDiagram } from './SeatingDiagram';
import { LEVEL_CARD, NOT_ALLOWED, TIP_LABEL } from './strings';

/** Rows this long overlap on a phone. Five medium cards still fit in the lesson column at 360px. */
const OVERLAP_FROM = 6;

type CardsBlock = Extract<Block, { kind: 'cards' }>;

function CardExample({ block }: { block: CardsBlock }) {
  const { t } = useLocale();
  const { combo, level } = block;
  const overlap = useRowOverlaps(block.cards.length, OVERLAP_FROM);
  return (
    <div className="flex flex-col gap-2">
      {(combo || level) && (
        <div className="flex flex-wrap gap-2">
          {combo === 'invalid' && (
            <span className="badge badge-error gap-1 font-bold">
              <span aria-hidden>✕</span>
              <span>{t(NOT_ALLOWED)}</span>
            </span>
          )}
          {combo && combo !== 'invalid' && (
            <span className="badge badge-primary font-semibold">{t(comboName[combo])}</span>
          )}
          {level && <span className="badge badge-ghost">{t(LEVEL_CARD)(level)}</span>}
        </div>
      )}
      <CardRow
        cards={block.cards}
        level={level ?? DEFAULT_LEVEL}
        caption={block.caption}
        overlap={overlap}
      />
    </div>
  );
}

function Tip({ text }: { text: Localized }) {
  const { t } = useLocale();
  return (
    <div role="note" className="chat chat-start">
      <div className="chat-image self-end">
        <Mascot mood="calm" size={64} />
      </div>
      <div className="chat-header text-sm font-bold">{t(TIP_LABEL)}</div>
      <div className="chat-bubble chat-bubble-info">
        <LocalizedText text={text} />
      </div>
    </div>
  );
}

/**
 * Renders a lesson's blocks in the current language. `onQuizCorrect` gets the block index of
 * each quiz the learner answers correctly.
 */
export function LessonBody({
  blocks,
  onQuizCorrect,
}: {
  blocks: readonly Block[];
  onQuizCorrect?: (blockIndex: number) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case 'heading':
            return (
              <h2 key={i} className="mt-4 text-xl font-bold">
                <LocalizedText text={block.text} />
              </h2>
            );
          case 'text':
            return (
              <p key={i} className="leading-relaxed">
                <LocalizedText text={block.text} />
              </p>
            );
          case 'list':
            return (
              <ul key={i} className="flex list-disc flex-col gap-1.5 pl-6 leading-relaxed">
                {block.items.map((item, j) => (
                  <li key={j}>
                    <LocalizedText text={item} />
                  </li>
                ))}
              </ul>
            );
          case 'tip':
            return <Tip key={i} text={block.text} />;
          case 'seating':
            return <SeatingDiagram key={i} caption={block.caption} />;
          case 'cards':
            return <CardExample key={i} block={block} />;
          case 'quiz':
            return <Quiz key={i} quiz={block} onCorrect={() => onQuizCorrect?.(i)} />;
        }
      })}
    </div>
  );
}
