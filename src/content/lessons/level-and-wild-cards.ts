import type { Lesson } from '../types';

// Stub from ticket 01. Ticket 08 writes the full lesson.
export const lesson: Lesson = {
  id: 'level-and-wild-cards',
  title: { en: 'Levels and wild cards', zh: '级牌与逢人配' },
  summary: {
    en: 'The level card changes every deal, and the hearts level card is wild.',
    zh: '级牌每一局都会变，红心级牌就是逢人配。',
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
