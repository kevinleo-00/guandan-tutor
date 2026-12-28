import { describe, expect, it } from 'vitest';
import { LOCALES } from '../../i18n';
import type { BeatReason } from '../../rules';
import { REASON } from './strings';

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

  it('uses plain hyphens, never em dashes', () => {
    for (const reason of ALL_REASONS) {
      for (const locale of LOCALES) expect(REASON[reason][locale]).not.toMatch(/—/);
    }
  });
});
