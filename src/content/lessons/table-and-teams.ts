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
        en: 'Guandan (掼蛋) is a card game for four players who play in two teams (队伍) of two. The other player on your team is your partner. You win or lose together.',
        zh: '掼蛋是四个人玩的牌，两人一队，一共两队。和你一队的人就是你的搭档，俗称“对家”，输赢都算在一起。',
      },
    },
    {
      kind: 'seating',
      caption: {
        en: 'Partners sit opposite each other, so the seats alternate between the two teams.',
        zh: '搭档面对面坐，两队的人一个隔一个。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'Going around the table you meet you, an opponent, your partner, then the other opponent. Play moves counterclockwise, to the player on your right. So after every play of yours an opponent gets a turn: your partner can back you up, and the other team can try to stop you.',
        zh: '绕桌子一圈，座位依次是：你、对手、搭档、另一个对手。出牌按逆时针方向轮转，也就是轮到你右手边的人。所以你每出一手牌，接下来都是对手出：搭档可以帮你，对方也会想办法拦你。',
      },
    },
    { kind: 'heading', text: { en: 'One deal', zh: '一局牌' } },
    {
      kind: 'text',
      text: {
        en: 'One round of play, from dealing the cards until everyone knows their finishing place, is called a deal (一局). Each player is dealt 27 cards. Players take turns putting cards on the table, and everyone tries to get rid of their cards. The first player to empty their hand is first out (头游).',
        zh: '从发牌开始，到每个人的名次都定下来，叫作一局。每人发27张牌，大家轮流出牌，都想尽快把手里的牌出完。最先出完的人叫“头游”。',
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
        en: 'Each team has a level (级), a bit like a score that climbs. Both teams start at 2. When your team wins a deal, your level goes up by 1, 2 or 3, depending on how early your partner also finishes. Levels run 2, 3, 4 ... 10, J, Q, K, A. The first team to climb from 2 all the way up to A, and then win a deal played at A, wins the match (整场).',
        zh: '每队都有一个级，有点像一个往上爬的分数。两队都从2开始打。你们队赢下一局，级数就往上升1级、2级或3级，看搭档走得有多早。级数的顺序是2、3、4……10、J、Q、K、A。哪队先从2一路打到A，再在A上赢下一局，就赢得整场比赛。',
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
