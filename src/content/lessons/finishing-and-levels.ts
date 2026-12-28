import type { Lesson } from '../types';

export const lesson: Lesson = {
  id: 'finishing-and-levels',
  title: { en: 'Finishing and levels', zh: '名次与升级' },
  summary: {
    en: 'How the finishing order of a deal moves your team up the levels.',
    zh: '一局里谁先出完，决定你们队能升几级。',
  },
  blocks: [
    {
      kind: 'text',
      text: {
        en: 'Everyone races to empty their hand. The order in which players go out has a name: first out (头游), second out (二游), third out (三游) and last (末游).',
        zh: '每个人都想尽快把手里的牌出完。出完的先后顺序各有叫法：第一个出完叫头游，第二个叫二游，第三个叫三游，最后剩牌的叫末游。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'A deal (一局) ends as soon as only one player still holds cards, or as soon as both players of one team are out. If you go first and your partner goes second, the deal stops right there and the other two do not play on.',
        zh: '只剩一个人手里还有牌，或者同一队的两个人都出完了，这一局就结束了。比如你头游、搭档二游，这局当场结束，另外两个人不用再打。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'This is the one case without a last player. The two players left are not ranked against each other, so that deal has no third out and no last. Together they are 双下 (both down), and both of them pay tribute in the next deal (lesson 8).',
        zh: '只有这种情况没有末游。剩下的两个人不排名次，这一局没有三游，也没有末游。他们两个合起来叫双下，下一局两个人都要进贡（第8课会讲）。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'Who wins and by how much', zh: '谁赢、升几级' },
    },
    {
      kind: 'text',
      text: {
        en: 'The team of the first-out player wins the deal and raises its level (级). How far depends on where the partner finished:',
        zh: '头游所在的队赢下这一局，可以升级。升几级要看头游的搭档排第几：',
      },
    },
    {
      kind: 'list',
      items: [
        { en: 'Partner second out: +3 levels', zh: '搭档二游：升3级' },
        { en: 'Partner third out: +2 levels', zh: '搭档三游：升2级' },
        { en: 'Partner last: +1 level', zh: '搭档末游：升1级' },
      ],
    },
    {
      kind: 'text',
      text: {
        en: 'For example, your team is at 5. You go out first and your partner goes out second: +3, so your team moves up to 8. The other team’s level stays where it was.',
        zh: '举个例子：你们队现在打5。你头游，搭档二游，升3级，你们队就到了8。对方队的级数不变。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'The next deal', zh: '下一局打几' },
    },
    {
      kind: 'text',
      text: {
        en: 'The next deal is played at the level of the team that just won. In the example, the next deal is played at 8, so the 8s become the level cards (级牌) and the two hearts 8s are the wild cards (逢人配).',
        zh: '下一局打的是刚赢的那一队的级。上面的例子里，下一局就打8：8是级牌，两张红桃8是逢人配。',
      },
    },
    {
      kind: 'cards',
      cards: ['H8', 'H8'],
      level: '8',
      combo: 'pair',
      caption: {
        en: 'At level 8, the two hearts 8s are wild cards.',
        zh: '打8的时候，两张红桃8是逢人配。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'Levels run 2, 3 and so on up to 10, then J, Q, K and A. A level never goes above A: a team at Q that wins +3 stops at A.',
        zh: '级数从2开始，一路升到10，然后是J、Q、K、A。级数最高到A为止：打Q的队就算升3级，也只到A。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'Reaching A does not win the match by itself. Lesson 9 explains how to finish at A.',
        zh: '升到A还不算赢，怎样打过A，第9课再讲。',
      },
    },
    {
      kind: 'tip',
      text: {
        en: 'Going out first is not enough on its own. Help your partner get out early too: that is the difference between +1 and +3.',
        zh: '光自己头游还不够，也要帮搭档早点出完：升1级和升3级就差在这里。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'You go out first and your partner goes out third. How many levels does your team go up?',
        zh: '你头游，搭档三游。你们队升几级？',
      },
      options: [
        { en: '1 level', zh: '1级' },
        { en: '2 levels', zh: '2级' },
        { en: '3 levels', zh: '3级' },
      ],
      answer: 1,
      explanation: {
        en: 'Partner third out means +2. Partner second out would be +3, and partner last +1.',
        zh: '搭档三游升2级。搭档二游是升3级，搭档末游是升1级。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'Your team is at K and wins a deal with +3. What is your new level?',
        zh: '你们队打K，这一局赢了升3级。现在打几？',
      },
      options: [
        { en: 'A', zh: '打A' },
        { en: '3', zh: '打3' },
        { en: 'Still K', zh: '还是打K' },
      ],
      answer: 0,
      explanation: {
        en: 'Levels stop at A. Anything above A is lost, so K + 3 is A.',
        zh: '级数到A封顶，多出来的不算，所以K升3级就是A。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'Your team is at 7 and the other team is at 4. The other team wins this deal with +1. What level is the next deal played at?',
        zh: '你们队打7，对方队打4。这一局对方赢了，升1级。下一局打几？',
      },
      options: [
        { en: '7, your level', zh: '7，你们的级' },
        { en: '5, the winners’ new level', zh: '5，赢家升级后的级' },
        { en: '4, the winners’ old level', zh: '4，赢家原来的级' },
      ],
      answer: 1,
      explanation: {
        en: 'The next deal is always played at the level of the team that won the last one. They moved from 4 to 5, so the next deal is played at 5.',
        zh: '下一局总是打上一局赢家的级。对方从4升到了5，所以下一局打5。',
      },
    },
  ],
};
