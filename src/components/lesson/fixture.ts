import type { Block } from '../../content/types';

/** A test lesson body with every block kind, in both languages. */
export const FIXTURE_BLOCKS: readonly Block[] = [
  { kind: 'heading', text: { en: 'Fixture heading', zh: '测试标题' } },
  { kind: 'text', text: { en: 'Fixture paragraph.', zh: '测试段落。' } },
  {
    kind: 'list',
    items: [
      { en: 'First point', zh: '第一点' },
      { en: 'Second point', zh: '第二点' },
    ],
  },
  { kind: 'tip', text: { en: 'Fixture tip.', zh: '测试提示。' } },
  { kind: 'seating', caption: { en: 'Partners sit opposite.', zh: '搭档面对面坐。' } },
  {
    kind: 'cards',
    cards: ['H5', 'S5'],
    level: '5',
    combo: 'pair',
    caption: { en: 'A pair of fives', zh: '一对5' },
  },
  {
    kind: 'cards',
    cards: ['S2', 'H2'],
    combo: 'pair',
    caption: { en: 'A two with no level set', zh: '没写级数的2' },
  },
  {
    kind: 'cards',
    cards: ['LJ', 'BJ'],
    combo: 'invalid',
    caption: { en: 'Two different jokers', zh: '大小王不成对' },
  },
  {
    kind: 'quiz',
    question: { en: 'Where does your partner sit?', zh: '你的搭档坐在哪里？' },
    options: [
      { en: 'On your left', zh: '在你左边' },
      { en: 'Opposite you', zh: '在你对面' },
    ],
    answer: 1,
    explanation: { en: 'Partners sit opposite.', zh: '搭档面对面坐。' },
  },
  {
    kind: 'quiz',
    question: { en: 'Is this a pair?', zh: '这是对子吗？' },
    cards: ['LJ', 'BJ'],
    options: [
      { en: 'Yes', zh: '是' },
      { en: 'No', zh: '不是' },
    ],
    answer: 1,
    explanation: {
      en: 'A small and a big joker are not a pair.',
      zh: '一张小王和一张大王不算对子。',
    },
  },
];
