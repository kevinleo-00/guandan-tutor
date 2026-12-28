import type { Lesson } from '../types';

export const lesson: Lesson = {
  id: 'tribute',
  title: { en: 'Tribute', zh: '进贡' },
  summary: {
    en: 'From the second deal on, the last player gives a tribute card and gets a card back.',
    zh: '从第二局开始，末游要进贡，收到贡牌的人要还贡。',
  },
  blocks: [
    {
      kind: 'text',
      text: {
        en: 'There is no tribute in the first deal: a randomly chosen player leads. From the second deal on, after the cards are dealt and before anyone plays, the player who was last in the previous deal pays tribute (进贡). This holds even when the last player is the first-out player’s partner: they pay their own partner. If one team went out first and second, the other two players are 双下 (both down), and both of them pay.',
        zh: '第一局不进贡，随机选一个人首出。从第二局开始，发完牌、还没出牌之前，上一局的末游要先进贡。就算末游是头游的搭档也一样，给自己的搭档进贡。如果一队拿了头游和二游，另一队的两个人就是双下，两个人都要进贡。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'Single tribute', zh: '单贡' },
    },
    {
      kind: 'text',
      text: {
        en: 'The last-place player (末游) gives their single strongest card to the player who was first out (头游). Wild cards (逢人配) are never given as tribute, so if your strongest card is a hearts level card, you give your next strongest instead.',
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
      text: { en: 'Double tribute', zh: '双贡' },
    },
    {
      kind: 'text',
      text: {
        en: 'If the other team went out first and second, your team is 双下 and it is a double tribute (双贡): both of you pay. The stronger of the two cards goes to the first-out player, the other to the second-out player. If the two cards are equal, tribute goes clockwise: each payer gives to the winner sitting just before them in turn order (their 上家).',
        zh: '如果对方拿了头游和二游，你们两人就是双下，这时要双贡：两个人都要进贡。两张贡牌里大的那张给头游，小的给二游。如果两张贡牌一样大，就按顺时针方向进贡：每人把贡牌交给自己的上家，也就是出牌时排在自己前面的那个人。',
      },
    },
    {
      kind: 'seating',
      caption: {
        en: 'Play goes counterclockwise, so the opponent on your right is your 下家 (plays after you) and the one on your left is your 上家 (plays before you). Equal double tribute cards go clockwise: each payer gives to their 上家, so you pay the opponent on your left and your partner pays the one on your right.',
        zh: '出牌按逆时针方向：你右手边的对手是你的下家，左手边的对手是你的上家。两张贡牌一样大时按顺时针方向进贡，每人交给自己的上家：你交给左手边的对手，搭档交给你右手边的对手。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'Return tribute', zh: '还贡' },
    },
    {
      kind: 'text',
      text: {
        en: 'Every player who receives a tribute gives one card back to the player who paid them. This return tribute (还贡) must be a card of rank 10 or lower. If every card in your hand is above 10, return your smallest card. The official rules don’t say how level cards and wild cards count here. This app goes by the number on the card, so at level 5 any 5 can be returned, even the hearts 5. Both returns in a double tribute follow the same rule.',
        zh: '收到贡牌的人要还给进贡的人一张牌，这叫还贡。还的牌点数必须是10或者更小。如果手里的牌全都比10大，就还最小的一张。正式规则没有说级牌和逢人配怎么算，本应用按牌面点数算：比如打5时，任何一张5都可以拿来还贡，红桃5也行。双贡时，两张还贡的牌都按这个规矩。',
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
          en: 'After a double tribute, the player who paid the first-out player leads. With unequal cards that is whoever gave the stronger card; with equal cards it is the player sitting just after the first-out player (the first-out player’s 下家).',
          zh: '双贡之后，由给头游进贡的人首出：贡牌不一样大时就是贡牌大的那个人；一样大时是头游的下家。',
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
        en: 'Paying tribute hurts, but the payer leads the first trick (in a double tribute, the one who paid the first-out player). Use it to play a combination that is hard to get rid of later.',
        zh: '进贡虽然亏，但进贡的人能换来首出（双贡时是给头游进贡的那个人）。可以趁机先出那些以后不好出的牌。',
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
        zh: '上一局双下，这一局是双贡，但进贡的两个人各有一张大王。会怎样？',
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
    {
      kind: 'quiz',
      question: {
        en: 'Last deal you went out first and your partner was last. Does your partner pay tribute this deal?',
        zh: '上一局你头游，搭档末游。这一局搭档要进贡吗？',
      },
      options: [
        { en: 'No, partners never pay each other', zh: '不用，搭档之间不进贡' },
        { en: 'Yes, to you, and you return a card', zh: '要，贡给你，你再还一张' },
        { en: 'Yes, to the second-out player', zh: '要，贡给二游' },
      ],
      answer: 1,
      explanation: {
        en: 'The last player pays the first-out player even when they are partners, unless they resist with both big jokers. You return a card of rank 10 or lower, as usual.',
        zh: '就算两人是搭档，末游也要给头游进贡（除非抗贡）。你照常还一张10或10以下的牌。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'Last deal the other team went out first and second, so you and your partner are 双下. Your two tribute cards are equal. Who leads the first trick?',
        zh: '上一局对方拿了头游和二游，你和搭档是双下。你们两人的贡牌一样大。这一局谁首出？',
      },
      options: [
        { en: 'The first-out player of the last deal', zh: '上一局的头游' },
        { en: 'The second-out player of the last deal', zh: '上一局的二游' },
        { en: 'The first-out player’s 下家', zh: '头游的下家' },
      ],
      answer: 2,
      explanation: {
        en: 'With equal cards, tribute goes clockwise, so the first-out player’s 下家 pays the first-out player. After a double tribute, the player who paid the first-out player leads: the 下家.',
        zh: '贡牌一样大就按顺时针方向进贡，头游的下家把牌贡给头游。双贡之后由给头游进贡的人首出，所以是头游的下家。',
      },
    },
  ],
};
