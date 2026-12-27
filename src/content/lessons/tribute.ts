import type { Lesson } from '../types';

// Stub from ticket 01. Ticket 10 writes the full lesson.
export const lesson: Lesson = {
  id: 'tribute',
  title: { en: 'Tribute', zh: '进贡' },
  summary: {
    en: 'From the second deal on, the losers give tribute and get a card back.',
    zh: '从第二局开始，输的一方要进贡，赢的一方要还贡。',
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
