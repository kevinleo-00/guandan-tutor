import { describe, expect, it } from 'vitest';
import glossaryMarkdown from '../../GLOSSARY.md?raw';
import { GLOSSARY, GLOSSARY_GROUPS } from './glossary';
import type { GlossaryGroup } from './types';

// Section headings of the root GLOSSARY.md. The "App" section names app concepts, not game
// terms, so the in-app glossary leaves it out.
const SECTION_GROUPS: Record<string, GlossaryGroup | null> = {
  'The game': 'game',
  'Cards and levels': 'cardsAndLevels',
  Combinations: 'combinations',
  'Finishing and tribute': 'finishingAndTribute',
  App: null,
};

interface MarkdownTerm {
  group: GlossaryGroup;
  en: string;
  zh: string;
}

/** Every bold `**English / 中文 (alternate)**` term in GLOSSARY.md, with its section's group. */
function termsFromMarkdown(markdown: string): MarkdownTerm[] {
  const terms: MarkdownTerm[] = [];
  let group: GlossaryGroup | null = null;
  for (const line of markdown.split('\n')) {
    const heading = /^## (.+)$/.exec(line);
    if (heading) {
      const name = heading[1]!.trim();
      if (!(name in SECTION_GROUPS)) throw new Error(`Unknown GLOSSARY.md section: ${name}`);
      group = SECTION_GROUPS[name]!;
      continue;
    }
    if (!group) continue;
    for (const match of line.matchAll(/\*\*([^*/]+?) \/ ([^*]+?)\*\*/g)) {
      const zh = match[2]!.replace(/\s*\(.*\)$/, '').trim();
      terms.push({ group, en: match[1]!.trim(), zh });
    }
  }
  return terms;
}

describe('glossary data', () => {
  const markdownTerms = termsFromMarkdown(glossaryMarkdown);

  it('reads the game terms from GLOSSARY.md', () => {
    expect(markdownTerms.length).toBeGreaterThan(30);
    expect(markdownTerms).toContainEqual({
      group: 'cardsAndLevels',
      en: 'Wild card',
      zh: '逢人配',
    });
    expect(markdownTerms.map((term) => term.en)).not.toContain('Lesson');
  });

  it('has exactly one entry per game term in GLOSSARY.md, in the same group', () => {
    const entries = GLOSSARY.map(({ group, en, zh }) => ({ group, en, zh }));
    expect(entries).toEqual(markdownTerms);
  });

  it('lists every group once, each with at least one entry', () => {
    expect([...GLOSSARY_GROUPS.map((g) => g.group)].sort()).toEqual(
      ['cardsAndLevels', 'combinations', 'finishingAndTribute', 'game'].sort(),
    );
    for (const { group } of GLOSSARY_GROUPS) {
      expect(
        GLOSSARY.some((entry) => entry.group === group),
        group,
      ).toBe(true);
    }
  });

  it('calls the hearts level card 红桃级牌, never 红心', () => {
    expect(JSON.stringify(GLOSSARY)).not.toContain('红心');
    const wild = GLOSSARY.find((entry) => entry.id === 'wild-card');
    expect(wild?.definition.zh).toContain('红桃级牌');
    expect(wild?.definition.en).toContain('红桃级牌');
  });

  it('states the rules RULES.md fixes for match, tribute and resisting tribute', () => {
    const byId = (id: string) => GLOSSARY.find((entry) => entry.id === id);
    expect(byId('match')?.definition.en).toMatch(/partner is not last/);
    expect(byId('match')?.definition.zh).toContain('头游的搭档不是末游');
    expect(byId('tribute')?.definition.en).toMatch(/second deal.*never a wild card/);
    expect(byId('tribute')?.definition.zh).toContain('逢人配除外');
    expect(byId('resisting-tribute')?.definition.en).toMatch(/previous first-out player leads/);
    expect(byId('lead')?.zh).toBe('首出');
  });

  it('says who can get past A and that a follower may pass', () => {
    const byId = (id: string) => GLOSSARY.find((entry) => entry.id === id);
    expect(byId('get-past-a')?.definition.en).toMatch(/^For a team at level A/);
    expect(byId('get-past-a')?.definition.zh).toMatch(/^已经打到A的队/);
    expect(byId('follow')?.definition.en).toMatch(/You may pass instead\.$/);
    expect(byId('follow')?.definition.zh).toMatch(/也可以不要。$/);
    expect(byId('beat')?.definition.zh).toContain('前面最后一手牌');
  });

  it('names the partner 搭档 and gives 对家 as the other name', () => {
    const partner = GLOSSARY.find((entry) => entry.id === 'partner');
    expect(partner?.zh).toBe('搭档');
    expect(partner?.definition.zh).toContain('对家');
    expect(partner?.definition.en).toContain('对家');
  });

  it('follows the official rules for finishing and tribute (ticket 12)', () => {
    const byId = (id: string) => GLOSSARY.find((entry) => entry.id === id);
    const ids = GLOSSARY.map((entry) => entry.id);
    expect(ids.indexOf('both-down')).toBe(ids.indexOf('last') + 1);
    expect(ids.indexOf('tribute')).toBe(ids.indexOf('both-down') + 1);

    // The official name 下游 comes before the 双下 sentence, so it cannot be read as naming 双下.
    const last = byId('last')?.definition;
    expect(last?.en).toMatch(/^The player left holding cards after the other three are out\./);
    expect(last?.en).toMatch(/下游.*no last: see 双下 \(both down\)/);
    expect(last?.zh).toMatch(/^其他三人都出完后，手里还剩牌的人/);
    expect(last?.zh).toMatch(/下游.*就没有末游，另外两人是双下/);
    expect(byId('first-out')?.definition.en).toContain('上游');
    expect(byId('first-out')?.definition.zh).toContain('上游');
    expect(byId('full-house')?.definition.en).toContain('三带对');
    expect(byId('full-house')?.definition.zh).toContain('三带对');

    const bothDown = byId('both-down');
    expect(bothDown).toMatchObject({ group: 'finishingAndTribute', en: 'Both down', zh: '双下' });
    expect(bothDown?.definition.en).toMatch(/^The two players of a team still holding cards/);
    expect(bothDown?.definition.en).toMatch(/not ranked against each other.*both pay tribute/);
    expect(bothDown?.definition.zh).toMatch(/不分名次.*两个人都要进贡/);

    const double = byId('double-tribute');
    expect(double).toMatchObject({ en: 'Double tribute', zh: '双贡' });
    expect(double?.definition.en).toMatch(/first and second.*both 双下 players pay/);
    expect(double?.definition.en).toMatch(/equal.*clockwise/);
    expect(double?.definition.zh).toMatch(/一样大.*顺时针/);
    expect(double?.definition.en).not.toMatch(/third and last/);

    expect(byId('return-tribute')?.definition.en).toMatch(/above 10.*smallest card/);
    expect(byId('return-tribute')?.definition.zh).toContain('就还最小的一张');
    expect(byId('tribute')?.definition.zh).toContain('如果上一局是双下，双下的两个人都要进贡');
  });

  it('defines 下家 and 上家 in the game group, right after partner', () => {
    const ids = GLOSSARY.map((entry) => entry.id);
    const at = ids.indexOf('partner');
    expect(ids.slice(at + 1, at + 3)).toEqual(['next-player', 'previous-player']);
    const byId = (id: string) => GLOSSARY.find((entry) => entry.id === id);
    expect(byId('next-player')).toMatchObject({ group: 'game', en: 'Next player', zh: '下家' });
    expect(byId('previous-player')).toMatchObject({
      group: 'game',
      en: 'Previous player',
      zh: '上家',
    });
    expect(byId('next-player')?.definition.en).toMatch(/right after you.*your right/);
    expect(byId('next-player')?.definition.zh).toContain('右手边');
    expect(byId('previous-player')?.definition.en).toMatch(/right before you.*on your left/);
    expect(byId('previous-player')?.definition.zh).toContain('左手边');
  });

  it('says 上家 is the player right before you because play goes counterclockwise', () => {
    const entry = GLOSSARY.find((e) => e.id === 'previous-player');
    expect(entry?.definition.en).toMatch(/since play goes counterclockwise/);
    expect(entry?.definition.zh).toBe('出牌时紧挨在你前面的人，也就是你左手边的人。');
  });
});
