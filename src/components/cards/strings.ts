import type { Localized } from '../../i18n';

/** Short label printed on each joker; the screen reader name comes from `cardName`. */
export const JOKER_LABEL: Record<'big' | 'small', Localized> = {
  big: { en: 'JOKER', zh: '大王' },
  small: { en: 'JOKER', zh: '小王' },
};

/** Badge on the wild card (hearts of the level rank). */
export const WILD_BADGE: Localized = { en: 'wild', zh: '配' };

/** Appended to the wild card's accessible name. */
export const WILD_SUFFIX: Localized = { en: ', wild card', zh: '，逢人配' };

/** Appended to every level card's accessible name (before the wild suffix). */
export const LEVEL_SUFFIX: Localized = { en: ', level card', zh: '，级牌' };
