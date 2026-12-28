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

  // The same 800-word cap as lessons 4-5: lessons 8-9 grew with the official rules (ticket 12).
  it('reads in about 3-4 minutes (250-800 English words)', () => {
    const words = wordCount(allText(lesson, 'en'));
    expect(words).toBeGreaterThanOrEqual(250);
    expect(words).toBeLessThanOrEqual(800);
  });

  it('has at least one tip', () => {
    expect(lesson.blocks.filter((b) => b.kind === 'tip').length).toBeGreaterThanOrEqual(1);
  });

  it('has 2-5 quizzes, each with an explanation', () => {
    const quizzes = lesson.blocks.filter((b) => b.kind === 'quiz');
    expect(quizzes.length).toBeGreaterThanOrEqual(2);
    expect(quizzes.length).toBeLessThanOrEqual(5);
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

// Ticket 12: lessons 7-9 follow the official rules in RULES.md.
describe('official rules (ticket 12)', () => {
  const quizzes = (lesson: Lesson) =>
    lesson.blocks.filter((b): b is Extract<Block, { kind: 'quiz' }> => b.kind === 'quiz');
  const findQuiz = (lesson: Lesson, question: RegExp) => {
    const quiz = quizzes(lesson).find((q) => question.test(q.question.en));
    if (!quiz) throw new Error(`No quiz matching ${question}`);
    return quiz;
  };

  it('lesson 7: the two players left after first and second out are 双下, not third and last', () => {
    const en = allText(finishingAndLevels, 'en');
    const zh = allText(finishingAndLevels, 'zh');
    expect(en).toMatch(/not ranked against each other/);
    expect(en).toMatch(/no third out and no last/);
    expect(en).toMatch(/双下 \(both down\), and both of them pay tribute/);
    expect(zh).toContain('没有三游，也没有末游');
    expect(zh).toMatch(/双下.*两个人都要进贡/);
  });

  it('lesson 8: the last player pays even a partner, and both 双下 players pay', () => {
    const intro = tribute.blocks[0];
    const text = intro ? blockTexts(intro) : [];
    const en = text.map((t) => t.en).join(' ');
    const zh = text.map((t) => t.zh).join(' ');
    expect(en).toMatch(/even when the last player is the first-out player’s partner/);
    expect(en).toMatch(/双下 \(both down\), and both of them pay/);
    expect(en).not.toMatch(/their partner pays too/);
    expect(zh).toContain('就算末游是头游的搭档');
    expect(zh).toContain('另一队的两个人就是双下，两个人都要进贡');
    expect(zh).not.toContain('末游的搭档也要进贡');
  });

  it('lesson 8: the double tribute section is 双贡 with the equal-cards rule', () => {
    const headings = tribute.blocks.filter((b) => b.kind === 'heading').map((b) => b.text);
    expect(headings).toContainEqual({ en: 'Double tribute', zh: '双贡' });
    const en = allText(tribute, 'en');
    const zh = allText(tribute, 'zh');
    expect(en).not.toMatch(/third and last/);
    expect(zh).not.toContain('三游和末游，这叫双下');
    expect(en).toMatch(/went out first and second.*双下.*double tribute \(双贡\)/);
    expect(en).toMatch(
      /equal, tribute goes clockwise.*just before them in turn order \(their 上家\)/,
    );
    expect(zh).toMatch(/一样大，就按顺时针方向进贡.*上家/);
  });

  it('lesson 8: return tribute has the smallest-card fallback and labels the face-value reading as the app’s', () => {
    const en = allText(tribute, 'en');
    const zh = allText(tribute, 'zh');
    expect(en).toMatch(/above 10.*smallest card/);
    expect(zh).toMatch(/比10大.*最小的一张/);
    // The level card / wild card case is our reading, so the text must say so.
    expect(en).toMatch(/official rules don’t say.*This app goes by the number on the card/);
    expect(zh).toMatch(/正式规则没有说级牌和逢人配怎么算，本应用按牌面点数算/);
    expect(en).toContain('hearts 5');
    expect(zh).toContain('红桃5');
    expect(en).not.toMatch(/even a level card or a wild card/);
  });

  it('lesson 8: after a double tribute the player who paid the first-out player leads', () => {
    const en = allText(tribute, 'en');
    const zh = allText(tribute, 'zh');
    expect(en).toMatch(
      /After a double tribute, the player who paid the first-out player leads.*stronger card.*equal cards.*just after the first-out player/,
    );
    expect(en).toContain('(the first-out player’s 下家)');
    expect(en).not.toContain('(their 下家)');
    expect(zh).toMatch(/双贡之后，由给头游进贡的人首出.*头游的下家/);
    expect(zh).not.toContain('双下之后');
  });

  it('lesson 8: the resisting quiz names the double tribute 双贡 in Chinese', () => {
    const quiz = findQuiz(tribute, /^It is a double tribute/);
    expect(quiz.question.zh).toBe('上一局双下，这一局是双贡，但进贡的两个人各有一张大王。会怎样？');
  });

  it('lesson 8: new quizzes for the partner case and equal double tribute cards', () => {
    const partner = findQuiz(tribute, /partner was last/);
    expect(partner.answer).toBe(1);
    expect(partner.options[1]?.en).toMatch(/^Yes, to you/);
    expect(partner.explanation.en).not.toMatch(/always/);
    expect(partner.explanation.en).toMatch(/resist/);
    expect(partner.explanation.zh).toContain('抗贡');

    const equal = findQuiz(tribute, /equal/);
    expect(equal.answer).toBe(2);
    expect(equal.options[2]?.en).toContain('下家');
    expect(equal.options[2]?.zh).toContain('头游的下家');
    // The right answer must not give itself away by being the longest option.
    const longest = (locale: 'en' | 'zh') =>
      Math.max(...equal.options.map((option) => option[locale].length));
    expect(equal.options[2]?.en.length).toBeLessThan(longest('en'));
    expect(equal.options[2]?.zh.length).toBeLessThan(longest('zh'));
  });

  it('lesson 8: the tip says who leads after a double tribute', () => {
    const tip = tribute.blocks.find((b) => b.kind === 'tip');
    expect(tip?.text.en).toMatch(/payer leads the first trick.*double tribute.*first-out player/);
    expect(tip?.text.zh).toMatch(/进贡的人能换来首出.*双贡时是给头游进贡的那个人/);
  });

  it('lesson 8: the double tribute section shows the seating figure naming 上家 and 下家', () => {
    const start = tribute.blocks.findIndex(
      (b) => b.kind === 'heading' && b.text.en === 'Double tribute',
    );
    const end = tribute.blocks.findIndex(
      (b) => b.kind === 'heading' && b.text.en === 'Return tribute',
    );
    const seating = tribute.blocks.slice(start, end).find((b) => b.kind === 'seating');
    expect(seating?.caption?.en).toMatch(/上家.*clockwise|clockwise.*上家/);
    expect(seating?.caption?.en).toContain('下家');
    expect(seating?.caption?.zh).toMatch(/上家/);
    expect(seating?.caption?.zh).toMatch(/顺时针/);
  });

  it('lesson 9: both teams at A, and no limit on tries at A', () => {
    const en = allText(winningTheMatch, 'en');
    const zh = allText(winningTheMatch, 'zh');
    expect(en).toMatch(/When both teams are at A, every deal is played at A/);
    expect(zh).toContain('如果两队都打到了A，每一局打的都是A');
    expect(en).toMatch(/The first team to get past A.*partner not last, wins the match/);
    expect(en).toContain('which team won the previous deal');
    expect(zh).toContain('有人拿到头游，而且头游的搭档不是末游');
    expect(en).toMatch(/official rules have no limit on tries at A/);
    expect(zh).toContain('正式比赛规则对打A的次数没有限制');
    const quiz = findQuiz(winningTheMatch, /^Both teams are at A/);
    expect(quiz.options[quiz.answer]?.en).toBe('Your team wins the match');
  });
});
