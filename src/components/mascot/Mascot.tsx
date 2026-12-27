import { Cat, type KawaiiProps } from 'react-kawaii';
import { useLocale, type Localized } from '../../i18n';

export type MascotMood = 'happy' | 'calm' | 'cheer' | 'oops';

const KAWAII_MOOD: Record<MascotMood, NonNullable<KawaiiProps['mood']>> = {
  happy: 'happy',
  calm: 'blissful',
  cheer: 'excited',
  oops: 'sad',
};

/** Mimi's pastel peach fur, matching the theme's secondary color. */
const MIMI_COLOR = '#FFD3B6';

/** Mimi (咪咪), the react-kawaii cat. Decorative (aria-hidden) unless `label` is given. */
export function Mascot({
  mood,
  size = 96,
  label,
}: {
  mood: MascotMood;
  size?: number;
  label?: Localized;
}) {
  const { t } = useLocale();
  const a11y = label ? { role: 'img', 'aria-label': t(label) } : { 'aria-hidden': true };
  return (
    <span
      className={`inline-block shrink-0 ${mood === 'cheer' ? 'motion-safe:animate-bounce' : ''}`}
      {...a11y}
    >
      <Cat mood={KAWAII_MOOD[mood]} size={size} color={MIMI_COLOR} aria-hidden focusable={false} />
    </span>
  );
}
