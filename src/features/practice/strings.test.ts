import { describe, expect, it } from 'vitest';
import { LOCALES } from '../../i18n';
import type { BeatReason } from '../../rules';
import { REASON, WILD_AS, WILD_MIXED, WILD_RANK, WILD_SELF } from './strings';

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

describe('wild card lines', () => {
  it('names the exact card one or two wild cards stand for', () => {
    expect(WILD_AS.en('7 of hearts', ['10 of spades'])).toBe(
      'The wild card (7 of hearts) counts as the 10 of spades.',
    );
    expect(WILD_AS.zh('红桃7', ['黑桃10'])).toBe('逢人配（红桃7）当作黑桃10。');
    expect(WILD_AS.en('7 of hearts', ['Queen of spades', 'King of spades'])).toBe(
      'Both wild cards (7 of hearts) count as the Queen of spades and the King of spades.',
    );
    expect(WILD_AS.zh('红桃7', ['黑桃Q', '黑桃K'])).toBe('两张逢人配（红桃7）当作黑桃Q和黑桃K。');
  });

  it('names only the rank wild cards add to a bomb, by its name', () => {
    expect(WILD_RANK.en('7 of hearts', 1, 'K')).toBe(
      'The wild card (7 of hearts) counts as a king.',
    );
    expect(WILD_RANK.en('7 of hearts', 2, 'K')).toBe(
      'Both wild cards (7 of hearts) count as kings.',
    );
    expect(WILD_RANK.en('7 of hearts', 2, 'Q')).toBe(
      'Both wild cards (7 of hearts) count as queens.',
    );
    expect(WILD_RANK.en('7 of hearts', 2, 'J')).toBe(
      'Both wild cards (7 of hearts) count as jacks.',
    );
    expect(WILD_RANK.en('7 of hearts', 2, 'A')).toBe(
      'Both wild cards (7 of hearts) count as aces.',
    );
    expect(WILD_RANK.en('7 of hearts', 2, '10')).toBe(
      'Both wild cards (7 of hearts) count as 10s.',
    );
    expect(WILD_RANK.zh('红桃7', 1, 'K')).toBe('逢人配（红桃7）当作K。');
    expect(WILD_RANK.zh('红桃7', 2, 'K')).toBe('两张逢人配（红桃7）都当作K。');
  });

  it('says "an" before ace and 8', () => {
    expect(WILD_RANK.en('7 of hearts', 1, 'A')).toBe(
      'The wild card (7 of hearts) counts as an ace.',
    );
    expect(WILD_RANK.en('7 of hearts', 1, '8')).toBe('The wild card (7 of hearts) counts as an 8.');
    expect(WILD_RANK.en('7 of hearts', 1, '9')).toBe('The wild card (7 of hearts) counts as a 9.');
  });

  it('words one wild card as itself and the other as another card', () => {
    expect(WILD_MIXED.en('7 of hearts', '10 of spades')).toBe(
      'One wild card (7 of hearts) plays as itself and the other counts as the 10 of spades.',
    );
    expect(WILD_MIXED.zh('红桃7', '黑桃10')).toBe(
      '一张逢人配（红桃7）当它本身，另一张当作黑桃10。',
    );
  });

  it('says when wild cards play as themselves', () => {
    expect(WILD_SELF.en('7 of hearts', 1)).toBe(
      'The wild card (7 of hearts) plays as itself here.',
    );
    expect(WILD_SELF.zh('红桃7', 1)).toBe('逢人配（红桃7）在这里就当它本身。');
    expect(WILD_SELF.en('7 of hearts', 2)).toBe(
      'Both wild cards (7 of hearts) play as themselves here.',
    );
    expect(WILD_SELF.zh('红桃7', 2)).toBe('两张逢人配（红桃7）在这里都当它们本身。');
  });
});
