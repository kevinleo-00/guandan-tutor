import type { Lesson } from '../types';

// Stub from ticket 01. Ticket 08 writes the full lesson.
export const lesson: Lesson = {
  id: 'cards-and-strength',
  title: { en: 'Cards and their strength', zh: '牌与大小' },
  summary: {
    en: 'Guandan uses 108 cards. Learn which cards beat which.',
    zh: '掼蛋用108张牌。学会哪张牌更大。',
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
