import type { Lesson } from '../types';

export const lesson: Lesson = {
  id: 'level-and-wild-cards',
  title: { en: 'Level cards and wild cards', zh: '级牌与逢人配' },
  summary: {
    en: 'The level card can change from deal to deal, and the hearts level cards are wild.',
    zh: '级牌会随着每一局打的级变化，红桃级牌就是逢人配。',
  },
  blocks: [
    { kind: 'heading', text: { en: 'Which level is this deal?', zh: '这一局打几？' } },
    {
      kind: 'text',
      text: {
        en: 'Each team has its own level (级), starting at 2. Every deal (一局) is played at one level: the level of the team that won the previous deal. The first deal is played at 2.',
        zh: '每队都有自己的级，从2开始。每一局只打一个级：上一局哪队赢了，这一局就打那队的级。第一局打2。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'The 8 cards of that rank are the level cards (级牌). They leave their normal place and move up to sit just above the A, below the jokers. Say your team has climbed to 7 and won the last deal. This deal is played at 7, so the 7s are the level cards:',
        zh: '和这个级点数相同的8张牌就是级牌。级牌离开原来的位置，升到A的上面、大小王的下面。比如你们队已经升到7，上一局又是你们赢的，那这一局就打7，7就是级牌：',
      },
    },
    {
      kind: 'cards',
      cards: ['S2', 'H3', 'C4', 'D5', 'S6', 'H8', 'C9', 'D10'],
      level: '7',
      caption: {
        en: 'From 2 up to 10, with the 7 gone from its normal place.',
        zh: '从2到10，7不在原来的位置了。',
      },
    },
    {
      kind: 'cards',
      cards: ['HJ', 'CQ', 'DK', 'SA', 'C7', 'LJ', 'BJ'],
      level: '7',
      caption: {
        en: 'Then J, Q, K, A, the level card 7, the small joker (小王) and the big joker (大王).',
        zh: '接着是J、Q、K、A、级牌7、小王和大王。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'Notice that at level 7 the 2 is back in its normal place as the weakest card. (In straights the level card keeps its normal place. Lesson 4 shows how.)',
        zh: '注意，打7的时候，2回到了原来的位置，又成了最小的牌。（在顺子这类连牌里，级牌还在原来的位置，第4课会讲。）',
      },
    },
    { kind: 'heading', text: { en: 'The wild card', zh: '逢人配' } },
    {
      kind: 'text',
      text: {
        en: 'Of the 8 level cards, two are hearts. These two hearts level cards are wild cards (逢人配). A wild card can stand in for any card you need, except a joker. You can also play it as an ordinary level card.',
        zh: '8张级牌里有两张是红桃，这两张红桃级牌就是逢人配。逢人配可以当作你需要的任何一张牌，唯独不能当大小王。它也可以当普通的级牌直接出。',
      },
    },
    {
      kind: 'cards',
      cards: ['H7', 'H7'],
      level: '7',
      caption: {
        en: 'At level 7, the two 7s of hearts are the wild cards.',
        zh: '打7的时候，这两张红桃7就是逢人配。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'For example, at level 7 a 7 of hearts and a king make a pair (对子) of kings: the wild card stands in for the second king.',
        zh: '比如打7的时候，一张红桃7加一张K就能凑成一对K：逢人配顶替了第二张K。',
      },
    },
    {
      kind: 'cards',
      cards: ['H7', 'SK'],
      level: '7',
      combo: 'pair',
      caption: { en: 'Wild card + king = a pair of kings.', zh: '逢人配 + K = 一对K。' },
    },
    {
      kind: 'text',
      text: {
        en: 'But a wild card cannot stand in for a joker. A 7 of hearts and a small joker do not make a pair of jokers, so you cannot play them together.',
        zh: '但逢人配不能当王用。红桃7加一张小王凑不成一对王，这两张不能一起出。',
      },
    },
    {
      kind: 'cards',
      cards: ['H7', 'LJ'],
      level: '7',
      combo: 'invalid',
      caption: {
        en: 'Not a pair: a wild card can never become a joker.',
        zh: '不是对子：逢人配永远变不成王。',
      },
    },
    {
      kind: 'tip',
      text: {
        en: 'Wild cards are the most flexible cards in the game. Try not to play one on its own; it is worth much more when it completes a pair or a bigger set of cards.',
        zh: '逢人配是全场最灵活的牌。别随手把它单张打掉，留着帮你凑对子或者更大的牌型，用处大得多。',
      },
    },
    {
      kind: 'quiz',
      question: { en: 'At level 7, which card is stronger?', zh: '打7的时候，哪张牌更大？' },
      cards: ['SA', 'D7'],
      level: '7',
      options: [
        { en: 'The A', zh: '这张A' },
        { en: 'The 7', zh: '这张7' },
        { en: 'They are equal', zh: '一样大' },
      ],
      answer: 1,
      explanation: {
        en: 'At level 7 the 7s are level cards, and level cards rank above the A.',
        zh: '打7的时候，7是级牌，级牌比A大。',
      },
    },
    {
      kind: 'quiz',
      question: { en: 'At level 10, which cards are wild?', zh: '打10的时候，哪几张是逢人配？' },
      options: [
        { en: 'The two 10s of hearts', zh: '两张红桃10' },
        { en: 'All eight 10s', zh: '全部八张10' },
        { en: 'The two big jokers', zh: '两张大王' },
      ],
      answer: 0,
      explanation: {
        en: 'Only the two 10s of hearts are wild. The other six 10s are ordinary level cards, and jokers are never wild.',
        zh: '只有两张红桃10是逢人配。另外六张10只是普通级牌，王永远不是逢人配。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'At level 7, do these two cards make a pair of big jokers?',
        zh: '打7的时候，这两张能算一对大王吗？',
      },
      cards: ['H7', 'BJ'],
      level: '7',
      options: [
        { en: 'Yes, the wild card becomes a big joker', zh: '能，逢人配当大王用' },
        { en: 'No, a wild card cannot stand in for a joker', zh: '不能，逢人配不能当王' },
      ],
      answer: 1,
      explanation: {
        en: 'A wild card can stand in for any card except a joker, so these two cards are not a pair.',
        zh: '逢人配可以当除大小王以外的任何牌，所以这两张凑不成一对。',
      },
    },
  ],
};
