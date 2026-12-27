import type { Lesson } from '../types';

// Every example is at the default level 2, so 2s are level cards. The hearts 2 is avoided
// on purpose: at level 2 it would be a wild card and change how the example reads.
export const lesson: Lesson = {
  id: 'combinations',
  title: { en: 'Combinations', zh: '牌型' },
  summary: {
    en: 'Singles, pairs, triples, full houses, straights, tubes and plates, and how to beat them.',
    zh: '单张、对子、三张、三带二、顺子、三连对和钢板，以及怎样管上别人的牌。',
  },
  blocks: [
    {
      kind: 'text',
      text: {
        en: 'In Guandan you can’t just throw down any cards you like. Every play must be a combination (牌型): a legal shape such as a pair or a straight. There are seven everyday combinations, plus bombs (炸弹), which get their own lesson next. All examples here are at level 2, so the 2s are level cards (级牌).',
        zh: '掼蛋出牌不能随便凑，每一手都必须是合法的牌型，比如对子、顺子。常用的牌型一共七种，另外还有炸弹，下一课专门讲。这一课的例子都按打2来看，所以2是级牌。',
      },
    },
    { kind: 'heading', text: { en: 'Singles, pairs and triples', zh: '单张、对子和三张' } },
    {
      kind: 'text',
      text: {
        en: 'A single (单张) is any one card. A pair (对子) is two cards of the same rank, and a triple (三张, also called 三同张) is three. Suits don’t matter, and because the game uses two decks, two identical cards are fine.',
        zh: '单张就是任意一张牌。对子是两张点数相同的牌，三张（也叫三同张）是三张点数相同的牌。花色不用管，而且因为用的是两副牌，两张一模一样的牌也能凑成对。',
      },
    },
    {
      kind: 'cards',
      cards: ['BJ'],
      combo: 'single',
      caption: {
        en: 'A single: the big joker, the strongest single card.',
        zh: '单张：大王，最大的单张。',
      },
    },
    {
      kind: 'cards',
      cards: ['SK', 'DK'],
      combo: 'pair',
      caption: { en: 'A pair of Kings.', zh: '一对K。' },
    },
    {
      kind: 'cards',
      cards: ['LJ', 'LJ'],
      combo: 'pair',
      caption: {
        en: 'Two small jokers are a pair. So are two big jokers.',
        zh: '两张小王是一对，两张大王也是一对。',
      },
    },
    {
      kind: 'cards',
      cards: ['LJ', 'BJ'],
      combo: 'invalid',
      caption: {
        en: 'Not a pair: one small joker and one big joker don’t match.',
        zh: '不是对子：一张小王配一张大王，不能成对。',
      },
    },
    {
      kind: 'cards',
      cards: ['S7', 'H7', 'C7'],
      combo: 'triple',
      caption: {
        en: 'A triple of 7s. Jokers can never make a triple.',
        zh: '三个7。王不能组成三张。',
      },
    },
    { kind: 'heading', text: { en: 'Full house', zh: '三带二' } },
    {
      kind: 'text',
      text: {
        en: 'A full house (三带二) is a triple plus a pair. When two full houses meet, only the triple counts, so the pair can be any pair, even a pair of jokers.',
        zh: '三带二就是三张带一对。两个三带二比大小时只看三张，带的那一对是哪一对都无所谓，带一对王也可以。',
      },
    },
    {
      kind: 'cards',
      cards: ['S9', 'H9', 'D9', 'C4', 'D4'],
      combo: 'fullHouse',
      caption: { en: 'Three 9s with a pair of 4s.', zh: '三个9带一对4。' },
    },
    {
      kind: 'cards',
      cards: ['S8', 'H8', 'C8', 'BJ', 'BJ'],
      combo: 'fullHouse',
      caption: {
        en: 'Three 8s with two big jokers still lose to three 9s with 4s: only the triple counts.',
        zh: '三个8带一对大王，照样比三个9带一对4小：只看三张。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'Straights, tubes and plates', zh: '顺子、三连对和钢板' },
    },
    {
      kind: 'text',
      text: {
        en: 'These three are sequences: ranks in a row. A straight (顺子) is exactly 5 consecutive ranks. A tube (三连对, also called 木板) is exactly 3 consecutive pairs. A plate (钢板, also called 三同连张) is exactly 2 consecutive triples. Jokers can never be part of a sequence.',
        zh: '这三种都是连着的牌。顺子是正好五张点数相连的牌；三连对（也叫木板）是正好三个相连的对子；钢板（也叫三同连张）是正好两个相连的三张。王永远不能放进连牌里。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'In a sequence, A can be low (A-2-3-4-5) or high (10-J-Q-K-A), but a sequence can’t wrap around from K through A to 2. The level card stays in its normal place inside a sequence. Sequences are compared by their highest card, so A-2-3-4-5 is the lowest straight and 10-J-Q-K-A the highest.',
        zh: '连牌里的A既能当最小（A-2-3-4-5），也能当最大（10-J-Q-K-A），但不能从K经过A再接2，绕成一圈。级牌在连牌里回到它本来的位置。连牌比的是最大的那一张，所以A-2-3-4-5是最小的顺子，10-J-Q-K-A是最大的顺子。',
      },
    },
    {
      kind: 'cards',
      cards: ['S6', 'H7', 'C8', 'D9', 'S10'],
      combo: 'straight',
      caption: { en: 'A straight from 6 to 10.', zh: '6到10的顺子。' },
    },
    {
      kind: 'cards',
      cards: ['SA', 'D2', 'C3', 'D4', 'S5'],
      combo: 'straight',
      caption: {
        en: 'A is low: A-2-3-4-5, the lowest straight.',
        zh: 'A当最小：A-2-3-4-5，最小的顺子。',
      },
    },
    {
      kind: 'cards',
      cards: ['S10', 'HJ', 'CQ', 'DK', 'SA'],
      combo: 'straight',
      caption: {
        en: 'A is high: 10-J-Q-K-A, the highest straight.',
        zh: 'A当最大：10-J-Q-K-A，最大的顺子。',
      },
    },
    {
      kind: 'cards',
      cards: ['SQ', 'HK', 'CA', 'D2', 'S3'],
      combo: 'invalid',
      caption: {
        en: 'Not a straight: Q-K-A-2-3 wraps around.',
        zh: '不是顺子：Q-K-A-2-3绕了一圈。',
      },
    },
    {
      kind: 'cards',
      cards: ['S3', 'H3', 'C4', 'D4', 'S5', 'H5'],
      combo: 'tube',
      caption: { en: 'A tube: 3-3-4-4-5-5.', zh: '三连对：334455。' },
    },
    {
      kind: 'cards',
      cards: ['SA', 'HA', 'S2', 'C2', 'S3', 'H3'],
      combo: 'tube',
      caption: { en: 'A low tube: A-A-2-2-3-3.', zh: 'A当最小的三连对：AA2233。' },
    },
    {
      kind: 'cards',
      cards: ['SQ', 'HQ', 'CK', 'DK', 'SA', 'HA'],
      combo: 'tube',
      caption: { en: 'A high tube: Q-Q-K-K-A-A.', zh: 'A当最大的三连对：QQKKAA。' },
    },
    {
      kind: 'cards',
      cards: ['S3', 'H3', 'C3', 'S4', 'H4', 'D4'],
      combo: 'plate',
      caption: { en: 'A plate: 3-3-3-4-4-4.', zh: '钢板：333444。' },
    },
    {
      kind: 'cards',
      cards: ['SA', 'HA', 'CA', 'S2', 'C2', 'D2'],
      combo: 'plate',
      caption: { en: 'A low plate: A-A-A-2-2-2.', zh: 'A当最小的钢板：AAA222。' },
    },
    {
      kind: 'cards',
      cards: ['SK', 'HK', 'CK', 'SA', 'HA', 'CA'],
      combo: 'plate',
      caption: { en: 'A high plate: K-K-K-A-A-A.', zh: 'A当最大的钢板：KKKAAA。' },
    },
    { kind: 'heading', text: { en: 'Beating a play', zh: '怎样管上' } },
    {
      kind: 'text',
      text: {
        en: 'To beat a play, you must use the same type and the same number of cards, and your play must be stronger. The one exception is a bomb: any bomb beats any combination from this lesson.',
        zh: '想管上别人的牌，必须出同一种牌型、同样张数，而且要比它大。唯一的例外是炸弹：任何炸弹都能管住这一课里的所有牌型。',
      },
    },
    {
      kind: 'list',
      items: [
        {
          en: 'Same type: a pair can only be beaten by a pair. Even three Aces can’t beat a pair of 3s.',
          zh: '同一种牌型：对子只能用对子管。就算是三个A，也管不了一对3。',
        },
        {
          en: 'Same number of cards: every type here has a fixed size. A straight is always exactly 5 cards, so a 6-card run like 5-6-7-8-9-10 is not a straight at all and can’t beat one.',
          zh: '同样张数：这里每种牌型的张数都是固定的。顺子永远正好五张，所以5-6-7-8-9-10这样的六张连牌根本不算顺子，也管不了顺子。',
        },
        {
          en: 'Stronger: a pair of Jacks beats a pair of 8s, and three 9s with any pair beat three 8s with any pair.',
          zh: '要更大：一对J能管一对8；三个9带任何一对，都能管三个8带任何一对。',
        },
        {
          en: 'Any bomb: four 3s beat even the highest straight, 10-J-Q-K-A.',
          zh: '任何炸弹：四个3就能管住最大的顺子10-J-Q-K-A。',
        },
      ],
    },
    {
      kind: 'cards',
      cards: ['S2', 'D2'],
      combo: 'pair',
      caption: {
        en: 'At level 2 these 2s are level cards, which rank above A, so this pair beats a pair of Aces.',
        zh: '打2时这两张2是级牌，比A大，所以这一对能管一对A。',
      },
    },
    {
      kind: 'tip',
      text: {
        en: 'Before you follow, name the type on the table and count its cards. If you can’t match both with something stronger, your choices are to pass (不要) or to bomb.',
        zh: '跟牌前，先看清桌上是什么牌型、几张牌。如果拿不出同牌型、同张数又更大的牌，就只能“不要”，或者用炸弹。',
      },
    },
    {
      kind: 'quiz',
      question: { en: 'Is this a straight?', zh: '这是顺子吗？' },
      cards: ['SQ', 'HK', 'CA', 'D2', 'S3'],
      options: [
        { en: 'Yes', zh: '是' },
        { en: 'No', zh: '不是' },
      ],
      answer: 1,
      explanation: {
        en: 'No. A can be low or high, but a sequence can’t wrap from K through A to 2, so Q-K-A-2-3 is not a legal combination.',
        zh: '不是。A可以当最小或最大，但连牌不能从K经过A接到2，所以Q-K-A-2-3不是合法牌型。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'What can you do with one small joker and one big joker?',
        zh: '一张小王和一张大王放在一起，能怎么出？',
      },
      cards: ['LJ', 'BJ'],
      options: [
        { en: 'Play them together as a pair', zh: '当一对出' },
        { en: 'Play them only as two separate singles', zh: '只能分开，当两个单张出' },
        { en: 'Play them together as a bomb', zh: '当炸弹出' },
      ],
      answer: 1,
      explanation: {
        en: 'A joker pair needs two small jokers or two big jokers. One of each is not a pair, and a joker bomb needs all four jokers, so they can only go out as singles.',
        zh: '王要成对，必须是两张小王或两张大王，一大一小不算对子；四大天王又要四张王都在，所以它们只能当单张出。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'This pair of 9s is on the table. Which play can beat it?',
        zh: '桌上是这一对9。下面哪一手能管上？',
      },
      cards: ['S9', 'D9'],
      options: [
        { en: 'Three 4s', zh: '三个4' },
        { en: 'A pair of 10s', zh: '一对10' },
        { en: 'A pair of 5s', zh: '一对5' },
        { en: 'The big joker on its own', zh: '单出一张大王' },
      ],
      answer: 1,
      explanation: {
        en: 'You need the same type (a pair), the same number of cards (2), and a stronger rank. Only the pair of 10s does all three. A bomb would also work.',
        zh: '要同一种牌型（对子）、同样张数（两张），还要更大。只有一对10三样都满足。用炸弹也可以管。',
      },
    },
  ],
};
