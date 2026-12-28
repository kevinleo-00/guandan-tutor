import type { Localized } from '../../i18n';
import type { LessonId } from '../types';

/** What the home page needs for one lesson. The blocks load with the lesson route. */
export interface LessonMeta {
  id: LessonId;
  title: Localized;
  summary: Localized;
}

/** Course order. Import this, not the lesson bodies, from the home page. */
export const LESSON_CATALOG: readonly LessonMeta[] = [
  {
    id: 'table-and-teams',
    title: { en: 'The table and teams', zh: '牌桌与队伍' },
    summary: {
      en: 'Four players, two teams, partners sitting opposite: meet the game and its goal.',
      zh: '四个人分成两队，搭档面对面坐：先认识这个游戏和它的目标。',
    },
  },
  {
    id: 'cards-and-strength',
    title: { en: 'Cards and their strength', zh: '牌与大小' },
    summary: {
      en: 'Guandan uses 108 cards. Learn which cards beat which, and that suits never matter.',
      zh: '掼蛋用108张牌。学会比牌的大小，并记住：花色不分大小。',
    },
  },
  {
    id: 'level-and-wild-cards',
    title: { en: 'Level cards and wild cards', zh: '级牌与逢人配' },
    summary: {
      en: 'The level card can change from deal to deal, and the hearts level cards are wild.',
      zh: '级牌会随着每一局打的级变化，红桃级牌就是逢人配。',
    },
  },
  {
    id: 'combinations',
    title: { en: 'Combinations', zh: '牌型' },
    summary: {
      en: 'Singles, pairs, triples, full houses, straights, tubes and plates, and how to beat them.',
      zh: '单张、对子、三张、三带二、顺子、三连对和钢板，以及怎样管上别人的牌。',
    },
  },
  {
    id: 'bombs',
    title: { en: 'Bombs', zh: '炸弹' },
    summary: {
      en: 'Bombs beat everything else. Learn which bomb beats which.',
      zh: '炸弹能压过所有普通牌型。学会炸弹之间谁更大。',
    },
  },
  {
    id: 'playing-a-trick',
    title: { en: 'Playing a trick', zh: '出牌一轮' },
    summary: {
      en: 'Lead, follow or pass, and what happens when your partner takes the lead.',
      zh: '首出、跟牌、不要，以及什么是接风。',
    },
  },
  {
    id: 'finishing-and-levels',
    title: { en: 'Finishing and levels', zh: '名次与升级' },
    summary: {
      en: 'How the finishing order of a deal moves your team up the levels.',
      zh: '一局里谁先出完，决定你们队能升几级。',
    },
  },
  {
    id: 'tribute',
    title: { en: 'Tribute', zh: '进贡' },
    summary: {
      en: 'From the second deal on, the last player gives a tribute card and gets a card back.',
      zh: '从第二局开始，末游要进贡，收到贡牌的人要还贡。',
    },
  },
  {
    id: 'winning-the-match',
    title: { en: 'Winning the match', zh: '赢得整场' },
    summary: {
      en: 'How a team wins the match at level A, plus beginner tips.',
      zh: '怎样过A赢下整场，外加新手小贴士。',
    },
  },
];

export function lessonMeta(id: string): LessonMeta | undefined {
  return LESSON_CATALOG.find((lesson) => lesson.id === id);
}

/** The catalog entry a lesson module spreads into its full lesson. */
export function requireLessonMeta(id: LessonId): LessonMeta {
  const meta = lessonMeta(id);
  if (!meta) throw new Error(`Missing catalog entry for ${id}`);
  return meta;
}

export function catalogNeighbors(id: string): { prev?: LessonMeta; next?: LessonMeta } {
  const i = LESSON_CATALOG.findIndex((lesson) => lesson.id === id);
  const prev = i > 0 ? LESSON_CATALOG[i - 1] : undefined;
  const next = i >= 0 ? LESSON_CATALOG[i + 1] : undefined;
  return { ...(prev && { prev }), ...(next && { next }) };
}
