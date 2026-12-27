import type { Lesson } from '../types';

export const lesson: Lesson = {
  id: 'playing-a-trick',
  title: { en: 'Playing a trick', zh: '出牌一轮' },
  summary: {
    en: 'Lead, follow or pass, and what happens when your partner takes the lead.',
    zh: '首出、跟牌、不要，以及什么是接风。',
  },
  blocks: [
    {
      kind: 'text',
      text: {
        en: 'A deal is played as a series of tricks (一轮). In each trick one player leads (首出) any combination, and the others take turns to beat it or pass (不要). Turns go counterclockwise: after you comes the opponent on your right, then your partner, then the opponent on your left.',
        zh: '一局牌由很多轮组成。每一轮先由一个人首出，牌型随便选；其他人按逆时针方向轮流出牌，要么管上，要么说“不要”。逆时针就是：你出完轮到你右手边的对手，然后是对面的搭档，再然后是你左手边的对手。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'The two rules of following', zh: '跟牌的两条规矩' },
    },
    {
      kind: 'list',
      items: [
        {
          en: 'Play the same type with the same number of cards, but stronger. A pair can only be beaten by a bigger pair, a straight only by a bigger straight.',
          zh: '出同样的牌型、同样的张数，而且要更大。对子只能用更大的对子管，顺子只能用更大的顺子管。',
        },
        {
          en: 'Or play any bomb (炸弹). A bomb beats every combination that is not a bomb.',
          zh: '或者直接出炸弹。炸弹能管住任何不是炸弹的牌。',
        },
      ],
    },
    {
      kind: 'heading',
      text: { en: 'One trick, step by step (level 2)', zh: '一轮牌，一步一步看（打2）' },
    },
    {
      kind: 'list',
      items: [
        { en: '1. You lead a pair of 5s.', zh: '1. 你首出一对5。' },
        {
          en: '2. The opponent on your right beats it with a pair of 9s.',
          zh: '2. 右手边的对手用一对9管上。',
        },
        { en: '3. Your partner passes.', zh: '3. 搭档说“不要”。' },
        {
          en: '4. The opponent on your left plays a pair of kings.',
          zh: '4. 左手边的对手出一对K。',
        },
        {
          en: '5. You pass, and the opponent on your right passes too.',
          zh: '5. 你不要，右手边的对手也不要。',
        },
        {
          en: '6. Your partner passed before, but this is a new turn, so they can still play: a pair of aces.',
          zh: '6. 搭档刚才虽然说了“不要”，但现在又轮到自己，照样可以出：一对A。',
        },
        {
          en: '7. Left opponent, you and right opponent all pass in a row. Your partner played last, so they win the trick and lead the next one.',
          zh: '7. 左手对手、你、右手对手连着都不要。最后出牌的是搭档，这一轮归搭档，下一轮由搭档首出。',
        },
      ],
    },
    {
      kind: 'cards',
      cards: ['H5', 'S5'],
      combo: 'pair',
      caption: { en: 'Step 1: your lead.', zh: '第1步：你首出。' },
    },
    {
      kind: 'cards',
      cards: ['C9', 'D9'],
      combo: 'pair',
      caption: { en: 'Step 2: a bigger pair.', zh: '第2步：更大的对子。' },
    },
    {
      kind: 'cards',
      cards: ['SK', 'HK'],
      combo: 'pair',
      caption: { en: 'Step 4: bigger again.', zh: '第4步：再大一些。' },
    },
    {
      kind: 'cards',
      cards: ['CA', 'DA'],
      combo: 'pair',
      caption: {
        en: 'Step 6: your partner plays after passing earlier.',
        zh: '第6步：搭档先前不要，这次出了牌。',
      },
    },
    {
      kind: 'heading',
      text: { en: 'Partner takes the lead', zh: '接风' },
    },
    {
      kind: 'text',
      text: {
        en: 'Now suppose that pair of aces was the last two cards in your partner’s hand. Your partner is out, but the trick goes on: the left opponent, you and the right opponent may each still beat the aces. Only if all three of you pass does your partner win the trick. Your partner cannot lead, so the lead passes to you: this is called partner takes the lead (接风). Whenever the winner of a trick has no cards left, their partner leads the next trick.',
        zh: '假如那对A正好是搭档手里最后两张牌，搭档就出完了，但这一轮还没结束：左手对手、你和右手对手还可以接着管。只有你们三个人都不要，这一轮才归搭档。搭档已经没牌，没法首出，就由你来出下一轮，这就叫“接风”。规则就是：谁赢了这一轮却已经没牌，就由谁的搭档接着首出。',
      },
    },
    {
      kind: 'tip',
      text: {
        en: 'Passing only skips one turn. If the trick comes back around to you, you may still play.',
        zh: '“不要”只管这一次。如果这一轮又转回到你，你照样可以出牌。',
      },
    },
    {
      kind: 'tip',
      text: {
        en: 'When your partner is winning a trick, you usually do not need to beat them. Save your strong cards for the opponents.',
        zh: '搭档的牌已经最大的时候，一般不用去压。好牌留着对付对手。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'A pair of 9s is on the table. Which play is allowed?',
        zh: '桌上是一对9。下面哪一手可以出？',
      },
      cards: ['C9', 'D9'],
      options: [
        { en: 'A pair of 7s', zh: '一对7' },
        { en: 'Three jacks', zh: '三张J' },
        { en: 'A pair of queens', zh: '一对Q' },
      ],
      answer: 2,
      explanation: {
        en: 'You must follow with the same type and number of cards, but stronger. A pair of queens beats a pair of 9s. Sevens are too low, and three jacks are a different type.',
        zh: '跟牌要同牌型、同张数，还得更大。一对Q比一对9大，可以出。一对7太小，三张J牌型不一样。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'You passed earlier in this trick. Now it is your turn again. What can you do?',
        zh: '这一轮你刚才说了“不要”，现在又轮到你了。你能怎么做？',
      },
      options: [
        {
          en: 'Nothing, a pass is final for this trick',
          zh: '什么也不能做，说过“不要”这一轮就不能再出',
        },
        { en: 'Play a stronger combination or pass again', zh: '出更大的牌，或者再说一次“不要”' },
      ],
      answer: 1,
      explanation: {
        en: 'A pass only covers that one turn. Each time your turn comes, you choose again.',
        zh: '“不要”只算那一次。每次轮到你，都可以重新选择。',
      },
    },
    {
      kind: 'quiz',
      question: {
        en: 'Your partner wins a trick with their last cards. Who leads the next trick?',
        zh: '搭档用手里最后几张牌赢下了这一轮。下一轮谁首出？',
      },
      options: [
        { en: 'You', zh: '你' },
        { en: 'The opponent on your partner’s right', zh: '搭档右手边的对手' },
        { en: 'Whoever passed first', zh: '最先说“不要”的人' },
      ],
      answer: 0,
      explanation: {
        en: 'That is partner takes the lead (接风): when the trick winner is out of cards, their partner leads next.',
        zh: '这就是接风：赢下这一轮的人已经没牌了，就由搭档接着首出。',
      },
    },
  ],
};
