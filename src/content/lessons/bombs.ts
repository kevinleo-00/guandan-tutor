import type { Lesson } from '../types';

// Examples without a `level` are at level 2. Examples that use a level card or a wild card
// set `level: '7'`, where the hearts 7s are the wild cards.
export const lesson: Lesson = {
  id: 'bombs',
  title: { en: 'Bombs', zh: '炸弹' },
  summary: {
    en: 'Bombs beat everything else. Learn which bomb beats which.',
    zh: '炸弹能压过所有普通牌型。学会炸弹之间谁更大。',
  },
  blocks: [
    {
      kind: 'text',
      text: {
        en: 'A bomb (炸弹) is the most powerful kind of play. Any bomb beats any ordinary combination, so whenever an ordinary combination is on the table you can bomb it on your turn. A bomb only loses to a bigger bomb. There are three kinds: four or more cards of one rank, the straight flush and the joker bomb.',
        zh: '炸弹是最厉害的牌。任何炸弹都能管住任何普通牌型，所以只要桌上是普通牌型，轮到你时就能炸。炸弹只怕更大的炸弹。炸弹分三种：四张及以上同点数的牌、同花顺和四大天王。',
      },
    },
    { kind: 'heading', text: { en: 'Four or more of a kind', zh: '四张及以上的炸弹' } },
    {
      kind: 'text',
      text: {
        en: 'Four to ten cards of the same rank make a bomb, named by its size: a 4-card bomb, a 5-card bomb and so on. Among these bombs, more cards always win, so any 5-card bomb beats any 4-card bomb. Bombs of the same size compare by rank with the usual card strength, so a bomb of level cards (级牌) beats a bomb of Aces.',
        zh: '四到十张点数相同的牌就是炸弹，按张数叫四张炸弹、五张炸弹等等。这类炸弹张数多的一定更大，任何五张炸弹都比四张炸弹大。张数相同就比点数，按平常的牌力来算，所以级牌炸弹比A炸弹大。',
      },
    },
    {
      kind: 'cards',
      cards: ['S6', 'H6', 'C6', 'D6'],
      combo: 'bomb',
      caption: { en: 'A 4-card bomb: four 6s.', zh: '四张炸弹：四个6。' },
    },
    {
      kind: 'cards',
      cards: ['SK', 'HK', 'CK', 'DK'],
      combo: 'bomb',
      caption: {
        en: 'Four Kings beat four 6s: same size, higher rank.',
        zh: '四个K比四个6大：张数一样，比点数。',
      },
    },
    {
      kind: 'cards',
      cards: ['S3', 'H3', 'C3', 'D3', 'D3'],
      combo: 'bomb',
      caption: {
        en: 'Five 3s beat four Kings: more cards win.',
        zh: '五个3比四个K大：张数多就大。',
      },
    },
    {
      kind: 'cards',
      cards: ['S7', 'C7', 'D7', 'D7'],
      level: '7',
      combo: 'bomb',
      caption: {
        en: 'At level 7 these 7s are level cards, so four 7s beat four Aces.',
        zh: '打7时7是级牌，所以四个7比四个A大。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'Why up to ten? Two decks hold only eight cards of each rank, but the two wild cards (逢人配, the hearts level cards) can join a bomb of any other rank. A wild card can also fill a gap in a straight flush.',
        zh: '为什么最多十张？两副牌里每个点数只有八张，但两张逢人配（红心级牌）可以加进其他点数的炸弹。逢人配也能补同花顺里缺的那一张。',
      },
    },
    {
      kind: 'cards',
      cards: ['S10', 'H10', 'C10', 'D10', 'H7'],
      level: '7',
      combo: 'bomb',
      caption: {
        en: 'At level 7 the hearts 7 is a wild card, so this is a 5-card bomb of 10s.',
        zh: '打7时红桃7是逢人配，所以这是五张10的炸弹。',
      },
    },
    { kind: 'heading', text: { en: 'Straight flush', zh: '同花顺' } },
    {
      kind: 'text',
      text: {
        en: 'A straight flush (同花顺) is 5 consecutive ranks all in one suit. It follows the straight rules: A can be low or high, and there is no wrapping. It sits in the middle of the bombs: it beats every 5-card bomb but loses to every 6-card bomb. Two straight flushes compare by their highest card.',
        zh: '同花顺是同一花色、点数相连的五张牌，规则和顺子一样：A可大可小，不能绕圈。它的大小夹在炸弹中间：比所有五张炸弹大，但比所有六张炸弹小。两个同花顺比最大的那一张。',
      },
    },
    {
      kind: 'cards',
      cards: ['H5', 'H6', 'H7', 'H8', 'H9'],
      combo: 'straightFlush',
      caption: {
        en: 'A straight flush in hearts, 5 to 9. It beats five 3s.',
        zh: '红桃5到9的同花顺，比五个3大。',
      },
    },
    {
      kind: 'cards',
      cards: ['S9', 'S9', 'H9', 'C9', 'D9', 'D9'],
      combo: 'bomb',
      caption: { en: 'Six 9s beat any straight flush.', zh: '六个9比任何同花顺都大。' },
    },
    {
      kind: 'cards',
      cards: ['S8', 'S9', 'H7', 'SJ', 'SQ'],
      level: '7',
      combo: 'straightFlush',
      caption: {
        en: 'At level 7 the hearts 7 is wild and stands in for the 10 of spades: a straight flush in spades, 8 to Q.',
        zh: '打7时红桃7是逢人配，当黑桃10用：黑桃8到Q的同花顺。',
      },
    },
    { kind: 'heading', text: { en: 'Joker bomb', zh: '四大天王' } },
    {
      kind: 'text',
      text: {
        en: 'Both small jokers and both big jokers together make the joker bomb (四大天王, also called 天王炸). It is the strongest play in the game and beats everything, even a 10-card bomb. A wild card can’t stand in for a joker, so you need all four real jokers.',
        zh: '两张小王加两张大王，四张王凑齐就是四大天王，也叫天王炸。这是全场最大的牌，十张炸弹也管不住它。逢人配不能代替王，所以四张王必须都是真的。',
      },
    },
    {
      kind: 'cards',
      cards: ['LJ', 'LJ', 'BJ', 'BJ'],
      combo: 'jokerBomb',
      caption: { en: 'The joker bomb: nothing beats it.', zh: '四大天王：没有牌能管它。' },
    },
    { kind: 'heading', text: { en: 'The bomb order', zh: '炸弹大小顺序' } },
    {
      kind: 'text',
      text: {
        en: 'Here is every bomb from lowest to highest. Each one beats everything above it in the list.',
        zh: '下面是所有炸弹从小到大的顺序，每一种都能管住排在它前面的炸弹。',
      },
    },
    {
      kind: 'list',
      items: [
        { en: '4-card bomb', zh: '四张炸弹' },
        { en: '5-card bomb', zh: '五张炸弹' },
        { en: 'Straight flush', zh: '同花顺' },
        { en: '6-card bomb', zh: '六张炸弹' },
        { en: '7-card bomb', zh: '七张炸弹' },
        { en: '8-card bomb', zh: '八张炸弹' },
        { en: '9-card bomb', zh: '九张炸弹' },
        {
          en: '10-card bomb (all eight cards of a rank plus both wild cards)',
          zh: '十张炸弹（某个点数的八张牌加两张逢人配）',
        },
        { en: 'Joker bomb', zh: '四大天王' },
      ],
    },
    {
      kind: 'cards',
      cards: ['SK', 'SK', 'HK', 'HK', 'CK', 'CK', 'DK', 'DK', 'H7', 'H7'],
      level: '7',
      combo: 'bomb',
      caption: {
        en: 'At level 7: all eight Kings plus both hearts 7s make a 10-card bomb. It uses both wild cards, so no other 10-card bomb can exist in this deal: only the joker bomb beats it.',
        zh: '打7时：八张K加两张红桃7，组成十张炸弹。两张逢人配都用在这里了，这一局不可能再有别的十张炸弹，所以只有四大天王能管它。',
      },
    },
    {
      kind: 'tip',
      text: {
        en: 'Bombs are precious. Beginners often bomb too early. Save yours for the moment it wins the lead for you or your partner, especially near the end of a deal.',
        zh: '炸弹很宝贵，新手常常炸得太早。把它留到能帮你或搭档抢回出牌权的时候再用，尤其是一局快结束的时候。',
      },
    },
    {
      kind: 'quiz',
      question: { en: 'What is this?', zh: '这是什么牌型？' },
      cards: ['S9', 'S10', 'SJ', 'SQ', 'SK'],
      options: [
        { en: 'A straight flush, which is a bomb', zh: '同花顺，属于炸弹' },
        { en: 'A 5-card bomb', zh: '五张炸弹' },
        { en: 'Not a legal combination', zh: '不是合法牌型' },
      ],
      answer: 0,
      explanation: {
        en: '9, 10, J, Q and K are five consecutive ranks, all spades, so this is a straight flush. A 5-card bomb would need five cards of one rank.',
        zh: '9、10、J、Q、K是五张相连的牌，而且都是黑桃，所以是同花顺。五张炸弹要五张同点数的牌才行。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'Someone plays a straight flush. Which of these beats it?',
        zh: '有人出了同花顺。下面哪一手能管上？',
      },
      options: [
        { en: 'Five Aces', zh: '五个A' },
        { en: 'Six 3s', zh: '六个3' },
        { en: 'A pair of big jokers', zh: '一对大王' },
      ],
      answer: 1,
      explanation: {
        en: 'A straight flush beats every 5-card bomb but loses to every 6-card bomb, so six 3s win. A pair of big jokers is just a pair, not a bomb.',
        zh: '同花顺比所有五张炸弹大，比所有六张炸弹小，所以六个3能管。一对大王只是对子，不是炸弹。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'The level is 7. Which bomb is bigger: four 7s or four Aces?',
        zh: '这一局打7。四个7和四个A，哪个炸弹更大？',
      },
      options: [
        { en: 'Four 7s', zh: '四个7' },
        { en: 'Four Aces', zh: '四个A' },
        { en: 'They are equal', zh: '一样大' },
      ],
      answer: 0,
      explanation: {
        en: 'Both are 4-card bombs, so compare the ranks. At level 7 the 7s are level cards, which rank above A, so four 7s win.',
        zh: '两个都是四张炸弹，所以比点数。打7时7是级牌，比A大，所以四个7更大。',
      },
    },
  ],
};
