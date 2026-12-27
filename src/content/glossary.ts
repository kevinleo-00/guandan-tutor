import type { GlossaryEntry } from './types';

// Stub from ticket 01. Ticket 07 writes every term from /GLOSSARY.md.
export const GLOSSARY: readonly GlossaryEntry[] = [
  {
    id: 'guandan',
    group: 'game',
    en: 'Guandan',
    zh: '掼蛋',
    definition: {
      en: 'A 4-player, 2-team climbing card game played with two decks and four jokers.',
      zh: '四人分两队的爬升类纸牌游戏，用两副牌（含四张王）。',
    },
  },
  {
    id: 'wild-card',
    group: 'cardsAndLevels',
    en: 'Wild card',
    zh: '逢人配',
    definition: {
      en: 'A hearts level card, which can stand in for any card except a joker.',
      zh: '红心级牌，可以当作除大小王以外的任何一张牌。',
    },
  },
  {
    id: 'bomb',
    group: 'combinations',
    en: 'Bomb',
    zh: '炸弹',
    definition: {
      en: 'Four to ten cards of the same rank; beats every non-bomb combination.',
      zh: '四到十张点数相同的牌，能压过所有非炸弹的牌型。',
    },
  },
];
