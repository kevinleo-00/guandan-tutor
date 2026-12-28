import { LocalizedText, useLocale, type Localized } from '../../i18n';
import {
  SEAT_OPPONENT,
  SEAT_PARTNER,
  SEAT_YOU,
  SEATING_LABEL,
  TEAM_THEIRS,
  TEAM_YOURS,
} from './strings';

/** Team colors are background-only; text on them uses the matching content color. */
const TEAM_COLOR = {
  yours: 'bg-primary text-primary-content',
  theirs: 'bg-secondary text-secondary-content',
} as const;

type Team = keyof typeof TEAM_COLOR;

/** Seats around the table as seen from your chair, in reading order. */
const SEATS: readonly { label: Localized; team: Team; place: string }[] = [
  { label: SEAT_PARTNER, team: 'yours', place: 'col-start-2 row-start-1' },
  { label: SEAT_OPPONENT, team: 'theirs', place: 'col-start-1 row-start-2' },
  { label: SEAT_OPPONENT, team: 'theirs', place: 'col-start-3 row-start-2' },
  { label: SEAT_YOU, team: 'yours', place: 'col-start-2 row-start-3' },
];

const LEGEND: readonly { label: Localized; team: Team }[] = [
  { label: TEAM_YOURS, team: 'yours' },
  { label: TEAM_THEIRS, team: 'theirs' },
];

/** A 4-seat table: you at the bottom, your partner opposite, an opponent on each side. */
export function SeatingDiagram({ caption }: { caption?: Localized }) {
  const { t } = useLocale();
  return (
    <figure aria-label={t(SEATING_LABEL)} className="flex flex-col items-center gap-3">
      <div className="relative w-full max-w-xs">
        <div
          aria-hidden
          className="absolute inset-x-[22%] inset-y-[24%] rounded-box border-2 border-base-300 bg-base-200"
        />
        <ul className="relative grid grid-cols-3 grid-rows-3 place-items-center gap-y-6">
          {SEATS.map(({ label, team, place }, i) => (
            <li
              key={i}
              className={`${place} ${TEAM_COLOR[team]} min-w-20 rounded-field px-3 py-2 text-center font-bold shadow-sm`}
            >
              {t(label)}
            </li>
          ))}
        </ul>
      </div>
      <ul aria-hidden className="flex gap-4 text-sm">
        {LEGEND.map(({ label, team }) => (
          <li key={team} className="flex items-center gap-1.5">
            <span className={`size-3.5 rounded-full ${TEAM_COLOR[team]}`} />
            {t(label)}
          </li>
        ))}
      </ul>
      {caption && (
        <figcaption className="text-center text-sm">
          <LocalizedText text={caption} />
        </figcaption>
      )}
    </figure>
  );
}
