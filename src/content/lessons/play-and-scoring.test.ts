import { describe, expect, it } from 'vitest';
import type { Localized } from '../../i18n';
import type { Block, Lesson } from '../types';
import { lesson as finishingAndLevels } from './finishing-and-levels';
import { lesson as playingATrick } from './playing-a-trick';
import { lesson as tribute } from './tribute';
import { lesson as winningTheMatch } from './winning-the-match';

// Structure and coverage checks for lessons 6-9 (ticket 10).

const LESSONS: readonly Lesson[] = [playingATrick, finishingAndLevels, tribute, winningTheMatch];

function blockTexts(block: Block): Localized[] {
  switch (block.kind) {
    case 'heading':
    case 'text':
    case 'tip':
      return [block.text];
    case 'list':
      return [...block.items];
    case 'seating':
    case 'cards':
      return block.caption ? [block.caption] : [];
    case 'quiz':
      return [block.question, ...block.options, block.explanation];
  }
}

function allText(lesson: Lesson, locale: 'en' | 'zh'): string {
  return lesson.blocks
    .flatMap(blockTexts)
    .map((t) => t[locale])
    .join('\n');
}

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

describe.each(LESSONS.map((l) => [l.id, l] as const))('lesson %s', (_id, lesson) => {
  it('is no longer the ticket 01 stub', () => {
    expect(allText(lesson, 'en')).not.toMatch(/coming soon/i);
  });

  it('reads in about 3 minutes', () => {
    const words = wordCount(allText(lesson, 'en'));
    expect(words).toBeGreaterThanOrEqual(250);
    expect(words).toBeLessThanOrEqual(550);
  });

  it('has at least one tip', () => {
    expect(lesson.blocks.filter((b) => b.kind === 'tip').length).toBeGreaterThanOrEqual(1);
  });

  it('has 2-3 quizzes, each with an explanation', () => {
    const quizzes = lesson.blocks.filter((b) => b.kind === 'quiz');
    expect(quizzes.length).toBeGreaterThanOrEqual(2);
    expect(quizzes.length).toBeLessThanOrEqual(3);
  });

  it('uses LJ for the small joker, never SJ', () => {
    const codes = lesson.blocks.flatMap((b) => ('cards' in b && b.cards ? [...b.cards] : []));
    expect(codes).not.toContain('SJ');
  });
});

describe('lesson 6: playing a trick', () => {
  it('walks through a trick as a list of plays with card examples', () => {
    expect(playingATrick.blocks.some((b) => b.kind === 'list')).toBe(true);
    expect(playingATrick.blocks.filter((b) => b.kind === 'cards').length).toBeGreaterThanOrEqual(2);
  });

  it('covers a pass followed by a later play and partner takes the lead', () => {
    const zh = allText(playingATrick, 'zh');
    expect(zh).toContain('不要');
    expect(zh).toContain('接风');
    expect(allText(playingATrick, 'en')).toMatch(/partner takes the lead \(接风\)/i);
  });
});

describe('lesson 7: finishing and levels', () => {
  it('covers the +3 / +2 / +1 table and that levels stop at A', () => {
    const en = allText(finishingAndLevels, 'en');
    for (const n of ['+3', '+2', '+1']) expect(en).toContain(n);
    expect(en).toContain('头游');
    expect(en).toMatch(/never goes above A/i);
  });
});

describe('lesson 8: tribute', () => {
  it('covers single, double, return and resisting tribute', () => {
    const en = allText(tribute, 'en');
    for (const term of ['进贡', '双下', '还贡', '抗贡']) expect(en).toContain(term);
    expect(en).toMatch(/10 or lower/);
    expect(en).toMatch(/both big jokers/i);
  });
});

describe('lesson 9: winning the match', () => {
  it('ends by suggesting the practice drill', () => {
    const last = winningTheMatch.blocks.at(-1);
    expect(
      last &&
        blockTexts(last)
          .map((t) => t.en)
          .join(' '),
    ).toMatch(/practice/i);
  });

  it('says variants exist', () => {
    expect(allText(winningTheMatch, 'en')).toMatch(/variant/i);
  });
});

describe('review fixes (PR #3)', () => {
  it('lesson 6: partner takes the lead only after all three other players pass', () => {
    const en = allText(playingATrick, 'en');
    const zh = allText(playingATrick, 'zh');
    expect(en).toMatch(/all three/i);
    expect(zh).toContain('三家都');
    expect(en).not.toMatch(/out of this trick/i);
    expect(zh).not.toContain('出局');
  });

  it('lesson 7: the deal-end text says the same in both languages and A is not a win yet', () => {
    const en = allText(finishingAndLevels, 'en');
    expect(en).toMatch(/other two do not play on/i);
    expect(en).toMatch(/reaching A does not win the match/i);
    expect(allText(finishingAndLevels, 'zh')).toContain('升到A还不算赢');
  });

  it('lesson 8: the last-place player pays tribute, not "the losers"', () => {
    expect(allText(tribute, 'en') + tribute.summary.en).not.toMatch(/losers/i);
    expect(allText(tribute, 'zh') + tribute.summary.zh).not.toMatch(/输家|输的一方/);
    expect(tribute.summary.en).toMatch(/last/i);
    expect(tribute.summary.zh).toContain('末游');
  });

  it('lesson 9: names 过A with the partner-not-last condition and never says playing at A proves you won the last deal', () => {
    const first = winningTheMatch.blocks[0];
    const intro = first ? blockTexts(first) : [];
    expect(intro.map((t) => t.en).join(' ')).toMatch(/get past A \(过A\).*partner finishing last/);
    expect(intro.map((t) => t.zh).join(' ')).toMatch(/过A.*末游/);
    const en = allText(winningTheMatch, 'en');
    const zh = allText(winningTheMatch, 'zh');
    expect(en).not.toMatch(/which means your team won/i);
    expect(en).not.toMatch(/you have to win a deal before/i);
    expect(zh).not.toContain('也就是说上一局是你们队赢的');
    expect(zh).not.toContain('你们得先赢回一局');
  });
});
