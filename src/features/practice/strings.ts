import type { Localized } from '../../i18n';
import type { BeatReason } from '../../rules';

/**
 * One sentence per `compare` reason. `notHigher` also covers ties (equal bombs or equal
 * non-bombs), so it never says "lower". `differentLength` cannot come up with valid v1
 * combinations (every non-bomb type has a fixed card count) but is worded for completeness.
 */
export const REASON: Record<BeatReason, Localized> = {
  higher: {
    en: "Beats it: same type and number of cards, and it's higher.",
    zh: '能压过：牌型和张数都相同，而且更大。',
  },
  notHigher: {
    en: "Not stronger: same type, and it isn't higher. A tie never beats.",
    zh: '没有更大：牌型相同，但没有压过。一样大也压不过。',
  },
  differentType: {
    en: "Can't beat it: you must follow with the same type and number of cards, or a bomb.",
    zh: '压不过：跟牌要牌型相同、张数相同，或者出炸弹。',
  },
  differentLength: {
    en: "Can't beat it: same type, but a different number of cards.",
    zh: '压不过：牌型相同，但张数不同。',
  },
  bombBeatsNonBomb: {
    en: 'Beats it: any bomb beats any non-bomb play.',
    zh: '能压过：炸弹能压过任何不是炸弹的牌。',
  },
  nonBombCannotBeatBomb: {
    en: "Can't beat it: only a bigger bomb beats a bomb.",
    zh: '压不过：只有更大的炸弹才能压过炸弹。',
  },
  biggerBomb: {
    en: "Beats it: it's a bigger bomb.",
    zh: '能压过：这是更大的炸弹。',
  },
  smallerBomb: {
    en: "Can't beat it: it's a smaller bomb.",
    zh: '压不过：这是更小的炸弹。',
  },
};

export const TITLE: Localized = { en: 'Practice', zh: '练习' };
export const INTRO: Localized = {
  en: 'Can your play beat the one on the table? Answer as many as you like.',
  zh: '你出的牌能压过桌上的牌吗？想练多少题都可以。',
};
/** "Need a refresher? See the <Combinations> and <Bombs> lessons." around two links. */
export const REVIEW: Localized<{ before: string; between: string; after: string }> = {
  en: { before: 'Need a refresher? See the ', between: ' and ', after: ' lessons.' },
  zh: { before: '忘了规则？随时回看「', between: '」和「', after: '」两课。' },
};

export const SCORE: Localized = { en: 'Score', zh: '得分' };
export const STREAK: Localized<(n: number) => string> = {
  en: (n) => `In a row: ${n}`,
  zh: (n) => `连对：${n}`,
};

export const LEVEL: Localized<(rank: string) => string> = {
  en: (rank) => `Level: ${rank}`,
  zh: (rank) => `本局级牌：${rank}`,
};
export const ON_TABLE: Localized = { en: 'On the table', zh: '桌上的牌' };
export const YOUR_PLAY: Localized = { en: 'Your play', zh: '你的出牌' };
export const QUESTION: Localized = { en: 'Can it beat it?', zh: '能压过吗？' };
export const YES: Localized = { en: 'Yes', zh: '能' };
export const NO: Localized = { en: 'No', zh: '不能' };

export const CORRECT: Localized = { en: 'Nice! 🎉', zh: '答对啦！🎉' };
export const WRONG: Localized = { en: "Almost - here's why", zh: '差一点～看看为什么' };
export const ANSWER: Localized<(beats: boolean) => string> = {
  en: (beats) => (beats ? 'Answer: yes, it beats it.' : "Answer: no, it can't beat it."),
  zh: (beats) => (beats ? '答案：能压过。' : '答案：压不过。'),
};
export const TABLE_COMBO: Localized<(name: string) => string> = {
  en: (name) => `On the table: ${name}`,
  zh: (name) => `桌上：${name}`,
};
export const PLAY_COMBO: Localized<(name: string) => string> = {
  en: (name) => `Your play: ${name}`,
  zh: (name) => `你的出牌：${name}`,
};
/** Bomb order depends on the card count, so bombs name it. */
export const BOMB_NAME: Localized<(name: string, cards: number) => string> = {
  en: (name, cards) => `${name} (${cards} cards)`,
  zh: (name, cards) => `${name}（${cards}张）`,
};
/** The exact card each of one or two wild cards stands for, named with `cardName`. */
export const WILD_AS: Localized<(wild: string, as: readonly string[]) => string> = {
  en: (wild, as) =>
    as.length === 1
      ? `The wild card (${wild}) counts as the ${as[0]}.`
      : `Both wild cards (${wild}) count as the ${as.join(' and the ')}.`,
  zh: (wild, as) =>
    as.length === 1
      ? `逢人配（${wild}）当作${as[0]}。`
      : `两张逢人配（${wild}）当作${as.join('和')}。`,
};
/** English rank words for "counts as a king" and "count as kings"; number ranks stay digits. */
const EN_RANK_WORD: Partial<Record<string, string>> = {
  J: 'jack',
  Q: 'queen',
  K: 'king',
  A: 'ace',
};
const enRank = (rank: string, count: number) => {
  const word = EN_RANK_WORD[rank];
  if (count > 1) return `${word ?? rank}s`;
  if (word) return `${word === 'ace' ? 'an' : 'a'} ${word}`;
  return `${rank === '8' ? 'an' : 'a'} ${rank}`;
};

/** A bomb of one rank: only the rank matters, as a third copy of a card can't exist. */
export const WILD_RANK: Localized<(wild: string, count: number, rank: string) => string> = {
  en: (wild, count, rank) =>
    count === 1
      ? `The wild card (${wild}) counts as ${enRank(rank, 1)}.`
      : `Both wild cards (${wild}) count as ${enRank(rank, count)}.`,
  zh: (wild, count, rank) =>
    count === 1 ? `逢人配（${wild}）当作${rank}。` : `两张逢人配（${wild}）都当作${rank}。`,
};
/** Wild cards playing as plain level cards, for example in a level-rank bomb. */
export const WILD_SELF: Localized<(wild: string, count: number) => string> = {
  en: (wild, count) =>
    count === 1
      ? `The wild card (${wild}) plays as itself here.`
      : `Both wild cards (${wild}) play as themselves here.`,
  zh: (wild, count) =>
    count === 1
      ? `逢人配（${wild}）在这里就当它本身。`
      : `两张逢人配（${wild}）在这里都当它们本身。`,
};
/** Two wild cards: one plays as itself, the other stands for `as`. */
export const WILD_MIXED: Localized<(wild: string, as: string) => string> = {
  en: (wild, as) => `One wild card (${wild}) plays as itself and the other counts as the ${as}.`,
  zh: (wild, as) => `一张逢人配（${wild}）当它本身，另一张当作${as}。`,
};
export const NEXT: Localized = { en: 'Next question', zh: '下一题' };
