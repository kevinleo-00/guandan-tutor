import type { Lesson } from '../types';

// Stub from ticket 01. Ticket 09 writes the full lesson.
export const lesson: Lesson = {
  id: 'bombs',
  title: { en: 'Bombs', zh: '炸弹' },
  summary: {
    en: 'Bombs beat everything else. Learn which bomb beats which.',
    zh: '炸弹能压过所有普通牌型。学会炸弹之间谁更大。',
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
