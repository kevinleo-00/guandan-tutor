import type { ComboType } from '../cards';

/**
 * Output order of `classify`: every ComboType once, non-bombs first, then the bomb kinds. This
 * is not bomb strength: a straight flush sits between 5-card and 6-card bombs, which `compare`
 * handles. Internal; not part of the public rules API.
 */
export const TYPE_ORDER: readonly ComboType[] = [
  'single',
  'pair',
  'triple',
  'fullHouse',
  'straight',
  'tube',
  'plate',
  'bomb',
  'straightFlush',
  'jokerBomb',
];
