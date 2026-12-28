import { describe, expect, it } from 'vitest';
import { LOCALES } from '../../i18n';
import type { BeatReason } from '../../rules';
import { REASON, WILD_AS, WILD_RANK, WILD_SELF } from './strings';

const ALL_REASONS: readonly BeatReason[] = [
  'higher',
  'notHigher',
  'differentType',
  'differentLength',
  'bombBeatsNonBomb',
  'nonBombCannotBeatBomb',
  'biggerBomb',
  'smallerBomb',
];

describe('REASON', () => {
  it.each(ALL_REASONS)('has a non-empty sentence for %s in every locale', (reason) => {
    for (const locale of LOCALES) expect(REASON[reason][locale].trim()).not.toBe('');
  });

  it('words notHigher so it is also true for a tie', () => {
    expect(REASON.notHigher.en).toMatch(/^Not stronger: same type, and it isn't higher/);
    expect(REASON.notHigher.zh).toMatch(/^没有更大：牌型相同，但没有压过/);
    expect(REASON.notHigher.en).not.toMatch(/lower|smaller/);
    expect(REASON.notHigher.zh).not.toMatch(/小/);
  });

  const BEATS: readonly BeatReason[] = ['higher', 'bombBeatsNonBomb', 'biggerBomb'];

  it.each(ALL_REASONS)('says whether the play beats the table for %s', (reason) => {
    const beats = BEATS.includes(reason);
    expect(REASON[reason].en.startsWith('Beats it')).toBe(beats);
    expect(REASON[reason].zh.startsWith('能压过')).toBe(beats);
  });

  it('uses plain hyphens, never em dashes', () => {
    for (const reason of ALL_REASONS) {
      for (const locale of LOCALES) expect(REASON[reason][locale]).not.toMatch(/—/);
    }
  });
});

describe('WILD_AS', () => {
  it('names one wild card and what it stands for', () => {
    expect(WILD_AS.en('3 of hearts', ['10 of hearts'])).toBe(
      'The wild card (3 of hearts) counts as the 10 of hearts.',
    );
    expect(WILD_AS.zh('红桃3', ['红桃10'])).toBe('逢人配（红桃3）当作红桃10。');
  });

  it('uses the plural for two wild cards', () => {
    expect(WILD_AS.en('3 of hearts', ['10 of hearts', 'Jack of hearts'])).toBe(
      'The two wild cards (3 of hearts) count as the 10 of hearts and the Jack of hearts.',
    );
    expect(WILD_AS.zh('红桃3', ['红桃10', '红桃J'])).toBe('两张逢人配（红桃3）当作红桃10和红桃J。');
  });
});

describe('WILD_RANK', () => {
  it('names only the rank one or two wild cards add to a bomb', () => {
    expect(WILD_RANK.en(['7♥'], 'K')).toBe('The wild card 7♥ counts as a K.');
    expect(WILD_RANK.en(['7♥', '7♥'], 'K')).toBe('The wild cards 7♥ 7♥ count as Ks.');
    expect(WILD_RANK.zh(['♥7'], 'K')).toBe('逢人配♥7当作K。');
    expect(WILD_RANK.zh(['♥7', '♥7'], 'K')).toBe('两张逢人配都当作K。');
  });

  it('says "an" before A and 8', () => {
    expect(WILD_RANK.en(['7♥'], 'A')).toBe('The wild card 7♥ counts as an A.');
    expect(WILD_RANK.en(['7♥'], '8')).toBe('The wild card 7♥ counts as an 8.');
  });
});

describe('WILD_SELF', () => {
  it('says the wild card plays as itself', () => {
    expect(WILD_SELF.en('7♥')).toBe('The wild card 7♥ plays as itself here.');
    expect(WILD_SELF.zh('♥7')).toBe('逢人配♥7在这里就当它本身。');
  });
});
