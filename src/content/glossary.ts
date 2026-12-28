import type { Localized } from '../i18n';
import type { GlossaryEntry, GlossaryGroup } from './types';

/** Glossary sections in page order, with their localized headings. */
export const GLOSSARY_GROUPS: readonly { group: GlossaryGroup; title: Localized }[] = [
  { group: 'game', title: { en: 'The game', zh: '牌局基础' } },
  { group: 'cardsAndLevels', title: { en: 'Cards and levels', zh: '牌与级' } },
  { group: 'combinations', title: { en: 'Combinations', zh: '牌型' } },
  { group: 'finishingAndTribute', title: { en: 'Finishing and tribute', zh: '名次与进贡' } },
];

/** Every game term from /GLOSSARY.md (its "App" section excepted), in the same order. */
export const GLOSSARY: readonly GlossaryEntry[] = [
  // The game
  {
    id: 'guandan',
    group: 'game',
    en: 'Guandan',
    zh: '掼蛋',
    definition: {
      en: 'A climbing card game for 4 players in 2 teams, played with two decks and all four jokers (108 cards).',
      zh: '四个人分成两队玩的扑克游戏，用两副牌加四张王，一共108张，大家轮流出更大的牌。',
    },
  },
  {
    id: 'team',
    group: 'game',
    en: 'Team',
    zh: '队伍',
    definition: {
      en: 'Two partners sitting opposite each other. They win or lose together.',
      zh: '面对面坐的两个人是一队，输赢都算在一起。',
    },
  },
  {
    id: 'partner',
    group: 'game',
    en: 'Partner',
    zh: '搭档',
    definition: {
      en: 'The other player on your team, sitting opposite you. Also called 对家 in Chinese.',
      zh: '和你同一队的人，坐在你的正对面，也叫“对家”。',
    },
  },
  {
    id: 'deal',
    group: 'game',
    en: 'Deal',
    zh: '一局',
    definition: {
      en: 'One round of play: everyone is dealt 27 cards, and it ends when the finishing order is settled.',
      zh: '从每人发27张牌开始，打到名次排定为止，就是一局，也叫“一副牌”。',
    },
  },
  {
    id: 'match',
    group: 'game',
    en: 'Match',
    zh: '整场',
    definition: {
      en: 'A series of deals that ends when one team wins a deal at level A.',
      zh: '连续打很多局，直到有一队在打A时赢下一局，整场才结束。',
    },
  },
  {
    id: 'trick',
    group: 'game',
    en: 'Trick',
    zh: '一轮',
    definition: {
      en: 'A run of plays that starts with a lead and ends when everyone else passes in a row.',
      zh: '从有人首出开始，大家依次压牌，直到其他人都连着不要，这一轮就结束了。',
    },
  },
  {
    id: 'lead',
    group: 'game',
    en: 'Lead',
    zh: '出牌',
    definition: {
      en: 'The first play of a trick. The leader may play any combination.',
      zh: '一轮里第一个出牌，也叫“首出”，可以出任何牌型。',
    },
  },
  {
    id: 'pass',
    group: 'game',
    en: 'Pass',
    zh: '不要',
    definition: {
      en: 'Choosing not to play on your turn. You may still play later in the same trick.',
      zh: '轮到你时选择不出牌，也说“过”。同一轮里再轮到你时，还可以接着出。',
    },
  },
  {
    id: 'partner-takes-the-lead',
    group: 'game',
    en: 'Partner takes the lead',
    zh: '接风',
    definition: {
      en: 'If the trick winner has no cards left, their partner leads the next trick.',
      zh: '赢下这一轮的人手里已经没牌了，就由他的搭档接着首出。',
    },
  },

  // Cards and levels
  {
    id: 'level',
    group: 'cardsAndLevels',
    en: 'Level',
    zh: '级',
    definition: {
      en: "A team's progress, from 2 up to A. Each deal is played at the level of the team that won the last deal.",
      zh: '每队打到哪一级，从2一直升到A。每一局打的是上一局赢家那一队的级。',
    },
  },
  {
    id: 'level-card',
    group: 'cardsAndLevels',
    en: 'Level card',
    zh: '级牌',
    definition: {
      en: "Any card whose rank matches this deal's level. Level cards rank above A and just below the jokers.",
      zh: '点数和这一局所打的级相同的牌。级牌比A大，只比大小王小。',
    },
  },
  {
    id: 'wild-card',
    group: 'cardsAndLevels',
    en: 'Wild card',
    zh: '逢人配',
    definition: {
      en: 'A hearts level card (红桃级牌). It can stand in for any card except a joker.',
      zh: '红桃级牌就是逢人配，可以当作除大小王以外的任何一张牌。',
    },
  },
  {
    id: 'rank',
    group: 'cardsAndLevels',
    en: 'Rank',
    zh: '点数',
    definition: {
      en: "A card's face value, from 2 to A. Suits never change how strong a card is.",
      zh: '牌面上的数字或字母，从2到A。花色不影响牌的大小。',
    },
  },
  {
    id: 'small-joker',
    group: 'cardsAndLevels',
    en: 'Small joker',
    zh: '小王',
    definition: {
      en: 'The weaker of the two kinds of joker. There are two, and as a single each beats every card except a big joker.',
      zh: '两张小王，单张时只比大王小，比其他牌都大。',
    },
  },
  {
    id: 'big-joker',
    group: 'cardsAndLevels',
    en: 'Big joker',
    zh: '大王',
    definition: {
      en: 'The stronger kind of joker and the strongest single card. There are two.',
      zh: '两张大王，是单张里最大的牌。',
    },
  },

  // Combinations
  {
    id: 'combination',
    group: 'combinations',
    en: 'Combination',
    zh: '牌型',
    definition: {
      en: 'A legal set of cards played together, such as a pair or a straight.',
      zh: '一次打出的一组合规的牌，比如对子、顺子。',
    },
  },
  {
    id: 'single',
    group: 'combinations',
    en: 'Single',
    zh: '单张',
    definition: {
      en: 'One card on its own.',
      zh: '只出一张牌。',
    },
  },
  {
    id: 'pair',
    group: 'combinations',
    en: 'Pair',
    zh: '对子',
    definition: {
      en: 'Two cards of the same rank. Two small jokers or two big jokers also make a pair.',
      zh: '两张点数相同的牌。两张小王或两张大王也算对子。',
    },
  },
  {
    id: 'triple',
    group: 'combinations',
    en: 'Triple',
    zh: '三张',
    definition: {
      en: 'Three cards of the same rank.',
      zh: '三张点数相同的牌，也叫“三同张”。',
    },
  },
  {
    id: 'full-house',
    group: 'combinations',
    en: 'Full house',
    zh: '三带二',
    definition: {
      en: 'A triple plus a pair, compared by the triple only.',
      zh: '三张加一对，只比那三张的大小。',
    },
  },
  {
    id: 'straight',
    group: 'combinations',
    en: 'Straight',
    zh: '顺子',
    definition: {
      en: 'Exactly five cards of consecutive ranks, such as 3-4-5-6-7.',
      zh: '正好五张点数相连的牌，比如3-4-5-6-7。',
    },
  },
  {
    id: 'tube',
    group: 'combinations',
    en: 'Tube',
    zh: '三连对',
    definition: {
      en: 'Exactly three pairs of consecutive ranks, such as 3-3-4-4-5-5.',
      zh: '正好三个点数相连的对子，比如33-44-55，也叫“木板”。',
    },
  },
  {
    id: 'plate',
    group: 'combinations',
    en: 'Plate',
    zh: '钢板',
    definition: {
      en: 'Exactly two triples of consecutive ranks, such as 3-3-3-4-4-4.',
      zh: '正好两个点数相连的三张，比如333-444，也叫“三同连张”。',
    },
  },
  {
    id: 'bomb',
    group: 'combinations',
    en: 'Bomb',
    zh: '炸弹',
    definition: {
      en: 'Four to ten cards of the same rank. Any bomb beats every combination that is not a bomb.',
      zh: '四到十张点数相同的牌。任何炸弹都能压过所有不是炸弹的牌型。',
    },
  },
  {
    id: 'straight-flush',
    group: 'combinations',
    en: 'Straight flush',
    zh: '同花顺',
    definition: {
      en: 'Five consecutive ranks in one suit. It is a bomb, stronger than a 5-card bomb and weaker than a 6-card bomb.',
      zh: '同一花色的五张相连的牌。它算炸弹，比五张的炸弹大，比六张的炸弹小。',
    },
  },
  {
    id: 'joker-bomb',
    group: 'combinations',
    en: 'Joker bomb',
    zh: '四大天王',
    definition: {
      en: 'All four jokers together, the strongest play in the game.',
      zh: '两张大王加两张小王，全场最大的牌，也叫“天王炸”。',
    },
  },

  // Finishing and tribute
  {
    id: 'first-out',
    group: 'finishingAndTribute',
    en: 'First out',
    zh: '头游',
    definition: {
      en: 'The first player to play all their cards in a deal. Their team wins the deal.',
      zh: '一局里第一个出完牌的人，他所在的队赢下这一局。',
    },
  },
  {
    id: 'second-out',
    group: 'finishingAndTribute',
    en: 'Second out',
    zh: '二游',
    definition: {
      en: 'The second player to play all their cards in a deal.',
      zh: '一局里第二个出完牌的人。',
    },
  },
  {
    id: 'third-out',
    group: 'finishingAndTribute',
    en: 'Third out',
    zh: '三游',
    definition: {
      en: 'The third player to play all their cards in a deal.',
      zh: '一局里第三个出完牌的人。',
    },
  },
  {
    id: 'last',
    group: 'finishingAndTribute',
    en: 'Last',
    zh: '末游',
    definition: {
      en: 'The player still holding cards when the deal ends.',
      zh: '一局结束时手里还剩牌的人。',
    },
  },
  {
    id: 'tribute',
    group: 'finishingAndTribute',
    en: 'Tribute',
    zh: '进贡',
    definition: {
      en: "At the start of a deal, the last player of the previous deal gives their strongest card to that deal's first-out player.",
      zh: '新一局开始时，上一局的末游把手里最大的一张牌交给上一局的头游。',
    },
  },
  {
    id: 'double-tribute',
    group: 'finishingAndTribute',
    en: 'Double tribute',
    zh: '双下',
    definition: {
      en: 'Both players of one team finished third and last, so both of them pay tribute.',
      zh: '同一队的两个人分别是三游和末游，两个人都要进贡。',
    },
  },
  {
    id: 'return-tribute',
    group: 'finishingAndTribute',
    en: 'Return tribute',
    zh: '还贡',
    definition: {
      en: 'The card of rank 10 or lower that a tribute receiver gives back to the player who paid.',
      zh: '收到进贡的人还给进贡者的一张牌，点数不能大于10。',
    },
  },
  {
    id: 'resisting-tribute',
    group: 'finishingAndTribute',
    en: 'Resisting tribute',
    zh: '抗贡',
    definition: {
      en: 'No tribute is paid because the paying side holds both big jokers between them.',
      zh: '要进贡的一方手里一共有两张大王，就可以不进贡。',
    },
  },
];
