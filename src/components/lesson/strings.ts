import type { Rank } from '../../cards';
import type { Localized } from '../../i18n';

// Lesson page

/** The small line above the lesson title. */
export const LESSON_POSITION: Localized<(n: number, total: number) => string> = {
  en: (n, total) => `Lesson ${n} of ${total}`,
  zh: (n, total) => `第${n}课，共${total}课`,
};
export const LESSON_NAV_LABEL: Localized = { en: 'Lesson navigation', zh: '课程导航' };
export const PREVIOUS: Localized = { en: 'Previous', zh: '上一课' };
export const NEXT: Localized = { en: 'Next', zh: '下一课' };
/** Accessible names of the previous and next links, built from the target's title. */
export const PREVIOUS_LINK: Localized<(title: string) => string> = {
  en: (title) => `Previous: ${title}`,
  zh: (title) => `上一课：${title}`,
};
export const NEXT_LINK: Localized<(title: string) => string> = {
  en: (title) => `Next: ${title}`,
  zh: (title) => `下一课：${title}`,
};
/** After the last lesson, the next step is the practice drill. */
export const NEXT_STEP: Localized = { en: 'Next', zh: '下一步' };
export const PRACTICE: Localized = { en: 'Practice', zh: '练习' };
export const PRACTICE_LINK: Localized = { en: 'Next: Practice', zh: '下一步：练习' };
export const LESSON_COMPLETE: Localized = { en: 'Lesson complete!', zh: '本课完成！' };

// Blocks

export const TIP_LABEL: Localized = { en: 'Tip', zh: '小贴士' };
export const NOT_ALLOWED: Localized = { en: 'Not allowed', zh: '不合法' };
export const LEVEL_CARD: Localized<(rank: Rank) => string> = {
  en: (rank) => `Level card: ${rank}`,
  zh: (rank) => `级牌：${rank}`,
};

// Seating diagram

export const SEATING_LABEL: Localized = { en: 'Seating at the table', zh: '座位图' };
export const SEAT_YOU: Localized = { en: 'You', zh: '你' };
export const SEAT_PARTNER: Localized = { en: 'Partner', zh: '搭档' };
export const SEAT_OPPONENT: Localized = { en: 'Opponent', zh: '对手' };
export const TEAM_YOURS: Localized = { en: 'Your team', zh: '我方' };
export const TEAM_THEIRS: Localized = { en: 'Other team', zh: '对方' };

// Quiz

export const QUIZ_LABEL: Localized = { en: 'Quiz', zh: '小测验' };
export const CHECK: Localized = { en: 'Check', zh: '提交' };
export const TRY_AGAIN: Localized = { en: 'Try again', zh: '再试一次' };
export const CORRECT: Localized = { en: 'Nice! 🎉', zh: '答对啦！🎉' };
export const INCORRECT: Localized = { en: "Almost - here's why", zh: '差一点～看看为什么' };
