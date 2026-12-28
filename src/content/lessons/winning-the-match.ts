import type { Lesson } from '../types';

export const lesson: Lesson = {
  id: 'winning-the-match',
  title: { en: 'Winning the match', zh: '赢得整场' },
  summary: {
    en: 'How a team wins the match at level A, plus beginner tips.',
    zh: '怎样过A赢下整场，外加新手小贴士。',
  },
  blocks: [
    {
      kind: 'text',
      text: {
        en: 'A match (整场) is a series of deals. Both teams start at level 2 and climb toward A. The first team to get past A (过A), by winning a deal played at A without the first-out player’s partner finishing last, wins the whole match.',
        zh: '一整场由很多局组成。两队都从2开始往上打，目标是A。谁先过A（在打A的一局里赢，而且头游的搭档不是末游），谁就赢下整场。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'How to win at A', zh: '怎样才算打过A' },
    },
    {
      kind: 'list',
      items: [
        {
          en: 'Your team must already be at level A.',
          zh: '你们队已经打到了A。',
        },
        {
          en: 'The deal must be played at A. Usually that is because your team won the deal before it.',
          zh: '这一局要打的是A，一般也就是上一局你们队赢了。',
        },
        {
          en: 'You must win that deal with the partner of the first-out player not last: first and second out, or first and third out.',
          zh: '这一局要赢，而且头游的搭档不能是末游：要么头游加二游，要么头游加三游。',
        },
      ],
    },
    {
      kind: 'text',
      text: {
        en: 'If your team wins a deal at A but your partner is last, you have not won the match yet. Your level cannot go above A, so you stay at A and the next deal is played at A again for another try. If the other team wins instead, the next deal is played at their level, so you usually have to win a deal before you get to play at A again.',
        zh: '如果在打A的这一局赢了，但搭档是末游，那还不算赢下整场。级数不能超过A，所以你们队还是A，下一局接着打A，再来一次。要是这一局被对方赢了，下一局就打对方的级，你们一般得先赢回一局，才能重新打A。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'When both teams are at A, every deal is played at A. The first team to get past A, with one player out first and the partner not last, wins the match. It does not matter which team won the previous deal.',
        zh: '如果两队都打到了A，每一局打的都是A。哪一队先过A（有人拿到头游，而且头游的搭档不是末游），哪一队就赢下整场，不管上一局是谁赢的。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'The official rules have no limit on tries at A: you keep trying until a team gets past A. Many groups play variants, such as a “three tries” rule that sends a team back to 2 after failing at A three times. This app teaches the standard rules only, so agree on any house rules before you start.',
        zh: '正式比赛规则对打A的次数没有限制，一直打到有一队过A为止。各地还有不少变化玩法，比如“打A三次不过就退回2”。本应用只教标准规则，开打前最好先和牌友对好规矩。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'Tips for your first games', zh: '新手小贴士' },
    },
    {
      kind: 'list',
      items: [
        {
          en: 'Sort your hand into combinations before the first trick. Fewer, bigger combinations empty your hand faster.',
          zh: '开打前先把手里的牌理成牌型。手数越少，出完得越快。',
        },
        {
          en: 'Do not beat your partner’s winning play without a good reason.',
          zh: '搭档的牌正大着，没有特别的理由就别去管。',
        },
        {
          en: 'Save your bombs for moments that matter, like stopping an opponent who is about to go out.',
          zh: '炸弹留到关键时刻再用，比如对手快要出完的时候。',
        },
        {
          en: 'Keep track of the jokers and wild cards that have already been played.',
          zh: '记一记大小王和逢人配已经出了几张。',
        },
      ],
    },
    {
      kind: 'tip',
      text: {
        en: 'Winning is a team effort: getting both of you out early is worth more than one fast finish.',
        zh: '掼蛋拼的是配合：两个人都早点出完，比一个人飞快出完更重要。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'Your team is at A and this deal is played at A. You go out first and your partner goes out third. What happens?',
        zh: '你们队打A，这一局打的也是A。你头游，搭档三游。结果如何？',
      },
      options: [
        { en: 'Your team wins the match', zh: '你们队赢下整场' },
        { en: 'You play another deal at A', zh: '再打一局A' },
      ],
      answer: 0,
      explanation: {
        en: 'First and third out at A is a win: the partner of the first-out player is not last.',
        zh: '打A时头游加三游，就算过A了：头游的搭档不是末游。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'Your team is at A and this deal is played at A. You go out first, but your partner is last. What happens?',
        zh: '你们队打A，这一局打的也是A。你头游，但搭档是末游。结果如何？',
      },
      options: [
        { en: 'Your team wins the match', zh: '你们队赢下整场' },
        { en: 'You stay at A and the next deal is played at A', zh: '还是A，下一局接着打A' },
        { en: 'Your team drops back to K', zh: '你们队退回到K' },
      ],
      answer: 1,
      explanation: {
        en: 'You won the deal, but with your partner last it does not win the match. Levels stop at A, so you try again at A.',
        zh: '这一局是赢了，但搭档末游，不算打过A。级数到A封顶，所以下一局再打A。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'Your team is at A, but this deal is played at the other team’s level, 9. You go out first and your partner second. Do you win the match?',
        zh: '你们队已经到A了，但这一局打的是对方的级9。你头游，搭档二游。赢下整场了吗？',
      },
      options: [
        { en: 'Yes', zh: '赢了' },
        { en: 'No, but the next deal is played at A', zh: '还没有，不过下一局打A' },
      ],
      answer: 1,
      explanation: {
        en: 'The match is only won in a deal played at A. You won this deal, so the next one is played at your level, A, and that is your chance.',
        zh: '只有在打A的那一局赢了才算数。这一局你们赢了，下一局就打你们的级A，那一局才是你们的机会。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'Both teams are at A. The other team won the last deal, so this deal is played at their level, A. You go out first and your partner third. What happens?',
        zh: '两队都打到了A。上一局是对方赢的，所以这一局打的是对方的级A。你头游，搭档三游。结果如何？',
      },
      options: [
        {
          en: 'Nothing yet: this deal is at the other team’s level',
          zh: '还不算，这一局打的是对方的级',
        },
        { en: 'Your team wins the match', zh: '你们队赢下整场' },
        { en: 'You play another deal at A', zh: '再打一局A' },
      ],
      answer: 1,
      explanation: {
        en: 'Your team is at A too, so this deal is played at your level as well. First and third out gets you past A, so your team wins the match.',
        zh: '你们队也在A，这一局打的A也是你们的级。头游加三游就是过A，你们队赢下整场。',
      },
    },
    {
      kind: 'text',
      text: {
        en: 'You now know all the rules. Ready to test yourself? Open Practice and try the “can it beat?” drill.',
        zh: '规则你已经全部学完啦！想试试身手？去“练习”里做做“能不能管上”的小题吧。',
      },
    },
  ],
};
