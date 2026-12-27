import type { Lesson } from '../types';

// Stub from ticket 01. Ticket 09 writes the full lesson.
export const lesson: Lesson = {
  id: 'combinations',
  title: { en: 'Combinations', zh: '牌型' },
  summary: {
    en: 'Singles, pairs, triples, full houses, straights, tubes and plates.',
    zh: '单张、对子、三张、三带二、顺子、三连对和钢板。',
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
