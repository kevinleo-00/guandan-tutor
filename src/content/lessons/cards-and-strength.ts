import type { Lesson } from '../types';

export const lesson: Lesson = {
  id: 'cards-and-strength',
  title: { en: 'Cards and their strength', zh: '牌与大小' },
  summary: {
    en: 'Guandan uses 108 cards. Learn which cards beat which, and that suits never matter.',
    zh: '掼蛋用108张牌。学会比牌的大小，并记住：花色不分大小。',
  },
  blocks: [
    { kind: 'heading', text: { en: '108 cards', zh: '108张牌' } },
    {
      kind: 'text',
      text: {
        en: 'Guandan uses two standard decks plus all four jokers: 2 x 52 + 4 = 108 cards. So every card appears twice, for example two 9s of spades. There are two small jokers (小王) and two big jokers (大王). Each player gets 27 cards.',
        zh: '掼蛋用两副标准扑克牌，四张王全都留着：2×52+4=108张。所以每张牌都有两张，比如黑桃9就有两张。王有两种：小王两张，大王两张。每人发27张牌。',
      },
    },
    { kind: 'heading', text: { en: 'From weakest to strongest', zh: '从小到大' } },
    {
      kind: 'text',
      text: {
        en: 'Every card except the jokers has a rank (点数): its face value, from 2 to A. When you compare cards, the rank counts, never the suit. Here is the order from weakest to strongest when the deal is played at level 2, which is where every match starts:',
        zh: '除了大小王，每张牌都有点数，也就是牌面上的2到A。比大小看点数，不看花色。下面是打2的时候（每场比赛都从打2开始）从小到大的顺序：',
      },
    },
    {
      kind: 'cards',
      cards: ['S3', 'H4', 'C5', 'D6', 'S7', 'H8', 'C9', 'D10'],
      level: '2',
      caption: { en: 'Weakest first: 3 up to 10.', zh: '最小的在前：从3到10。' },
    },
    {
      kind: 'cards',
      cards: ['HJ', 'CQ', 'DK', 'SA', 'C2', 'LJ', 'BJ'],
      level: '2',
      caption: {
        en: 'Then J, Q, K, A, the 2, the small joker and, strongest of all, the big joker.',
        zh: '接着是J、Q、K、A、2、小王，最后是全场最大的大王。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'Look at where the 2 is. In its normal place it would be the weakest card. But this deal is played at level 2, so the 2s are level cards (级牌): they leave their normal place and sit just above the A, below the jokers. In the next lesson you will see that the level changes from deal to deal, and the level card moves with it.',
        zh: '注意2的位置。按平常的顺序，2是最小的牌。可这一局打的是2，所以2就是级牌：它离开原来的位置，升到A的上面、大小王的下面。下一课会讲到，每一局打的级数会变，级牌也跟着变。',
      },
    },
    { kind: 'heading', text: { en: "Suits don't matter", zh: '花色不分大小' } },
    {
      kind: 'text',
      text: {
        en: 'Spades, hearts, clubs and diamonds are all equal. A 9 of spades is exactly as strong as a 9 of hearts, and a 10 of any suit beats a 9 of any suit. Later you will meet the hearts level cards, which have a special power, but even they are no stronger than other level cards.',
        zh: '黑桃、红桃、梅花、方块完全平等。黑桃9和红桃9一样大，任何花色的10都比任何花色的9大。后面你会认识红桃级牌，它有特殊的本领，但它也不比别的级牌大。',
      },
    },
    {
      kind: 'cards',
      cards: ['S9', 'H9'],
      level: '2',
      caption: {
        en: 'Same rank, same strength: these two 9s are equal.',
        zh: '点数一样，大小就一样：这两张9一样大。',
      },
    },
    {
      kind: 'tip',
      text: {
        en: 'Remember the three steps above the A: level card, small joker, big joker.',
        zh: '记住A上面还有三档：级牌、小王、大王。',
      },
    },
    {
      kind: 'quiz',
      question: { en: 'At level 2, which card is stronger?', zh: '打2的时候，哪张牌更大？' },
      cards: ['SA', 'D2'],
      level: '2',
      options: [
        { en: 'The A', zh: '这张A' },
        { en: 'The 2', zh: '这张2' },
        { en: 'They are equal', zh: '一样大' },
      ],
      answer: 1,
      explanation: {
        en: 'At level 2 the 2s are level cards, and level cards rank above the A.',
        zh: '打2的时候，2是级牌，级牌比A大。',
      },
    },
    {
      kind: 'quiz',
      question: { en: 'Which king is stronger?', zh: '哪张K更大？' },
      cards: ['SK', 'HK'],
      level: '2',
      options: [
        { en: 'The king of spades', zh: '黑桃K' },
        { en: 'The king of hearts', zh: '红桃K' },
        { en: 'They are equally strong', zh: '一样大' },
      ],
      answer: 2,
      explanation: {
        en: 'Suits never matter for strength, so two cards of the same rank are equal.',
        zh: '花色不分大小，点数相同的两张牌就一样大。',
      },
    },
    {
      kind: 'quiz',
      question: { en: 'Which of these is the strongest card?', zh: '这几张里哪张最大？' },
      cards: ['C2', 'LJ', 'BJ'],
      level: '2',
      options: [
        { en: 'The 2 (the level card)', zh: '2（级牌）' },
        { en: 'The small joker', zh: '小王' },
        { en: 'The big joker', zh: '大王' },
      ],
      answer: 2,
      explanation: {
        en: 'The big joker is the strongest single card in the game. The small joker comes next, then the level card.',
        zh: '大王是全场最大的单张，其次是小王，再往下是级牌。',
      },
    },
  ],
};
