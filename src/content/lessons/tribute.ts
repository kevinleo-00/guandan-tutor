import type { Lesson } from '../types';

export const lesson: Lesson = {
  id: 'tribute',
  title: { en: 'Tribute', zh: '进贡' },
  summary: {
    en: 'From the second deal on, the last-place player pays tribute and gets a card back.',
    zh: '从第二局开始，上一局的末游要进贡，收贡的人再还一张牌。',
  },
  blocks: [
    {
      kind: 'text',
      text: {
        en: 'There is no tribute in the first deal: a randomly chosen player leads. From the second deal on, after the cards are dealt and before anyone plays, the player who was last (末游) in the last deal pays tribute (进贡). In a double tribute, their partner pays too.',
        zh: '第一局不进贡，随机选一个人首出。从第二局开始，发完牌、还没出牌之前，上一局的末游要先进贡；如果是双下，末游的搭档也要一起进贡。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'Single tribute', zh: '单贡' },
    },
    {
      kind: 'text',
      text: {
        en: 'The last-place player gives their single strongest card to the player who was first out (头游). Wild cards (逢人配) are never given as tribute, so if your strongest card is a hearts level card, you give your next strongest instead.',
        zh: '上一局的末游把手里最大的一张牌交给上一局的头游。逢人配（红桃级牌）不能拿来进贡：如果你最大的牌是红桃级牌，就交下一张最大的。',
      },
    },
    {
      kind: 'cards',
      cards: ['H7', 'S7', 'SA'],
      level: '7',
      caption: {
        en: 'At level 7 with no jokers: the hearts 7 is wild, so the tribute is the spades 7.',
        zh: '打7、手里没有王：红桃7是逢人配，所以要贡黑桃7。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'Double tribute', zh: '双下' },
    },
    {
      kind: 'text',
      text: {
        en: 'If both players of one team finished third and last, it is a double tribute (双下): both of them pay. The stronger of the two cards goes to the first-out player, the other to the second-out player.',
        zh: '如果同一队的两个人分别是三游和末游，这叫双下，两个人都要进贡。两张贡牌里大的那张给头游，小的给二游。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'Return tribute', zh: '还贡' },
    },
    {
      kind: 'text',
      text: {
        en: 'Every player who receives a tribute gives one card back to the player who paid them. This return tribute (还贡) must be a card of rank 10 or lower.',
        zh: '收到贡牌的人要还给进贡的人一张牌，这叫还贡。还的牌点数必须是10或者更小。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'Resisting tribute', zh: '抗贡' },
    },
    {
      kind: 'text',
      text: {
        en: 'If the side that has to pay holds both big jokers (大王), no tribute is paid at all. This is resisting tribute (抗贡). In a single tribute the one payer needs both big jokers; in a double tribute the two payers can hold one each.',
        zh: '如果要进贡的一方手里有两张大王，就不用进贡了，这叫抗贡。单贡时进贡的那个人要自己拿着两张大王；双下时两个人加起来有两张大王就行，一人一张也算。',
      },
    },
    {
      kind: 'cards',
      cards: ['BJ', 'BJ'],
      combo: 'pair',
      caption: { en: 'Both big jokers: tribute resisted.', zh: '两张大王都在：抗贡。' },
    },
    {
      kind: 'heading',
      text: { en: 'Who leads', zh: '谁先出' },
    },
    {
      kind: 'list',
      items: [
        {
          en: 'After a single tribute, the player who gave it leads the first trick.',
          zh: '单贡之后，由进贡的人首出。',
        },
        {
          en: 'After a double tribute, whoever gave the stronger card leads.',
          zh: '双下之后，由贡牌大的那个人首出。',
        },
        {
          en: 'If tribute was resisted, the first-out player of the last deal leads.',
          zh: '如果抗贡了，由上一局的头游首出。',
        },
      ],
    },
    {
      kind: 'tip',
      text: {
        en: 'Paying tribute hurts, but you get to lead the first trick. Use it to play a combination that is hard for you to get rid of later.',
        zh: '进贡虽然亏，但能换来首出。可以趁机先出那些以后不好出的牌。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'The deal is at level 7. You must pay tribute and have no jokers. These are your three strongest cards. Which one do you give?',
        zh: '这一局打7，你要进贡，手里没有王。这是你最大的三张牌，该贡哪一张？',
      },
      cards: ['H7', 'S7', 'SA'],
      level: '7',
      options: [
        { en: 'The hearts 7', zh: '红桃7' },
        { en: 'The spades 7', zh: '黑桃7' },
        { en: 'The ace of spades', zh: '黑桃A' },
      ],
      answer: 1,
      explanation: {
        en: 'The hearts 7 is a wild card and is never given as tribute. The spades 7 is a level card, which beats an ace, so it is your strongest card that can be given.',
        zh: '红桃7是逢人配，不能拿来进贡。黑桃7是级牌，比A大，所以它是你能贡的最大的牌。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'You received a tribute. Which card may you give back?',
        zh: '你收到了贡牌。下面哪张可以拿来还贡？',
      },
      options: [
        { en: 'A queen', zh: '一张Q' },
        { en: 'A 10', zh: '一张10' },
        { en: 'A small joker', zh: '一张小王' },
      ],
      answer: 1,
      explanation: {
        en: 'A return tribute must be a card of rank 10 or lower. A queen and a joker are both too high.',
        zh: '还贡的牌点数必须在10或10以下。Q和小王都太大了。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'It is a double tribute, but the two payers hold one big joker each. What happens?',
        zh: '这一局是双下，但进贡的两个人各有一张大王。会怎样？',
      },
      options: [
        {
          en: 'No tribute; the last deal’s first-out player leads',
          zh: '不用进贡，由上一局的头游首出',
        },
        { en: 'They each still pay tribute', zh: '两个人照样都要进贡' },
        { en: 'Only one of them pays tribute', zh: '只有一个人进贡' },
      ],
      answer: 0,
      explanation: {
        en: 'Together they hold both big jokers, so they resist tribute (抗贡). With no tribute paid, the first-out player of the last deal leads.',
        zh: '两个人加起来有两张大王，可以抗贡。不进贡的话，就由上一局的头游首出。',
      },
    },
  ],
};
