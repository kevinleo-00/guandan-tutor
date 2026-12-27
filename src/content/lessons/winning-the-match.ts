import type { Lesson } from '../types';

// Stub from ticket 01. Ticket 10 writes the full lesson.
export const lesson: Lesson = {
  id: 'winning-the-match',
  title: { en: 'Winning the match', zh: '赢得整场' },
  summary: {
    en: 'How a team wins the match at level A, plus beginner tips.',
    zh: '一支队伍如何在打A时赢下整场，外加新手小贴士。',
  },
  blocks: [
    {
      kind: 'text',
      text: {
        en: 'This lesson is coming soon.',
        zh: '这一课马上就来。',
      },
    },
  ],
};
