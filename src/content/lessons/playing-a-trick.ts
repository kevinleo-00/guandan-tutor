import type { Lesson } from '../types';

// Stub from ticket 01. Ticket 10 writes the full lesson.
export const lesson: Lesson = {
  id: 'playing-a-trick',
  title: { en: 'Playing a trick', zh: '出牌一轮' },
  summary: {
    en: 'Lead, follow or pass, and what happens when your partner takes the lead.',
    zh: '首出、跟牌、不要，以及什么是接风。',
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
