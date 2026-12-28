import { useMediaQuery } from '../../features/practice/useMediaQuery';

/**
 * At 720px the page column fits 10 medium cards with gaps (about 614px of cards inside the
 * padding), so a row can spread out. Narrower screens overlap long rows instead.
 */
export const SPREAD_QUERY = '(min-width: 720px)';

/** True when this row should overlap: only on a narrow screen, and only from `narrowFrom` cards. */
export function useRowOverlaps(count: number, narrowFrom: number): boolean {
  const spread = useMediaQuery(SPREAD_QUERY);
  return !spread && count >= narrowFrom;
}
