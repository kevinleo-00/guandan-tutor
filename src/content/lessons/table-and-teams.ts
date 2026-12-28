import type { Lesson } from '../types';

export const lesson: Lesson = {
  id: 'table-and-teams',
  title: { en: 'The table and teams', zh: '牌桌与队伍' },
  summary: {
    en: 'Four players, two teams, partners sitting opposite: meet the game and its goal.',
    zh: '四个人分成两队，搭档面对面坐：先认识这个游戏和它的目标。',
  },
  blocks: [
    { kind: 'heading', text: { en: 'Four players, two teams', zh: '四个人，两支队伍' } },
    {
      kind: 'text',
      text: {
        en: 'Guandan (掼蛋) is a card game for four players in two teams (队伍) of two. The other player on your team is your partner (对家). You win or lose together.',
        zh: '掼蛋是一种四人玩的扑克游戏，两人一队，一共两队。和你一队的人就是你的搭档，也叫“对家”，输赢都算在一起。',
      },
    },
    {
      kind: 'seating',
      caption: {
        en: 'Partners sit opposite each other, so the seats alternate between the two teams.',
        zh: '搭档面对面坐，所以两队的人一个隔一个坐。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'Around the table the seats go: you, an opponent, your partner, the other opponent. Play goes counterclockwise, so the next player is the one on your right. Because the seats alternate, the turns alternate between the teams too: after you an opponent plays, then your partner, then the other opponent. Your partner can back you up, and the other team always gets a chance to stop you.',
        zh: '绕桌子一圈，座位依次是：你、对手、搭档、另一个对手。出牌按逆时针方向轮转，所以你的下家是右手边的人。因为座位是两队相间，出牌也是两队轮流：你出完轮到对手，然后是搭档，再然后是另一个对手。搭档可以帮你，对方也总有机会拦你。',
      },
    },
    { kind: 'heading', text: { en: 'One deal', zh: '一局牌' } },
    {
      kind: 'text',
      text: {
        en: 'Everything from dealing the cards until the finishing order is settled is called a deal (一局). Each player is dealt 27 cards. Players take turns putting cards on the table, and everyone tries to get rid of their cards. The first player to empty their hand is first out (头游).',
        zh: '从发牌开始，到出完牌的名次排定，叫作一局。每人发27张牌，大家轮流出牌，都想尽快把手里的牌出完。最先出完的人叫“头游”。',
      },
    },
    { kind: 'heading', text: { en: 'The goal', zh: '目标' } },
    {
      kind: 'text',
      text: {
        en: 'In every deal, your goal is to empty your hand early, and to help your partner do the same. The team of the first-out player wins the deal.',
        zh: '每一局的目标就是尽早把手里的牌出完，同时帮搭档也早点出完。谁拿到头游，谁那一队就赢下这一局。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'Each team has a level (级), a bit like a ladder your team climbs. Both teams start at 2. When your team wins a deal, your level goes up by 1, 2 or 3, depending on how early your partner also finishes. Levels run 2, 3, 4 ... 10, J, Q, K, A. The first team to climb from 2 all the way up to A, and then win a deal played at A without your partner finishing last, wins the match (整场). Lesson 9 explains the details.',
        zh: '每队都有一个级，有点像一级级往上爬的台阶。两队都从2开始打。你们队赢下一局，级数就往上升1级、2级或3级，看搭档走得有多早。级数的顺序是2、3、4……10、J、Q、K、A。哪队先从2一路打到A，再在打A的一局里赢下来（而且搭档不是末游），就赢得整场比赛。具体规则第9课再讲。',
      },
    },
    {
      kind: 'tip',
      text: {
        en: 'Guandan is a team game, so watch your partner, not only your own cards. When your partner is close to finishing, help them get there instead of racing them.',
        zh: '掼蛋是团队游戏，眼睛别只盯着自己的牌。搭档快出完的时候，多帮搭档一把，别只顾着自己抢着走。',
      },
    },
    {
      kind: 'quiz',
      question: { en: 'Where does your partner sit?', zh: '你的搭档坐在哪里？' },
      options: [
        { en: 'Next to you, on your left', zh: '在你左手边' },
        { en: 'Opposite you', zh: '在你对面' },
        { en: 'Next to you, on your right', zh: '在你右手边' },
      ],
      answer: 1,
      explanation: {
        en: 'Partners always sit opposite each other, so both players next to you are opponents.',
        zh: '搭档总是面对面坐，所以坐在你左右两边的都是对手。',
      },
    },
    {
      kind: 'quiz',
      question: { en: 'At which level does every team start?', zh: '每队从几开始打？' },
      options: [
        { en: 'Level 2', zh: '从2开始' },
        { en: 'Level 10', zh: '从10开始' },
        { en: 'Level A', zh: '从A开始' },
      ],
      answer: 0,
      explanation: {
        en: 'Both teams start at level 2 and try to climb up to A.',
        zh: '两队都从2开始，目标是一路打到A。',
      },
    },
    {
      kind: 'quiz',
      question: { en: 'What is your goal in each deal?', zh: '每一局你的目标是什么？' },
      options: [
        { en: 'Keep as many cards as you can', zh: '手里留的牌越多越好' },
        { en: 'Empty your hand early, together with your partner', zh: '和搭档一起尽早出完牌' },
        { en: 'Save your best cards until the very end', zh: '把最好的牌留到最后' },
      ],
      answer: 1,
      explanation: {
        en: 'Cards left in your hand are a burden. The team whose player goes out first wins the deal and moves its level up.',
        zh: '手里剩的牌越多越吃亏。谁那一队先有人出完，谁就赢下这一局，级数往上升。',
      },
    },
  ],
};
