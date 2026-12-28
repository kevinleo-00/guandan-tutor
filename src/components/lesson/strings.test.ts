import { describe, expect, it } from 'vitest';
import * as strings from './strings';

const CJK = /[㐀-鿿]/;

/** Function values (interpolated strings) are checked with sample arguments. */
function text(value: unknown): string {
  return typeof value === 'function' ? String(value(3, 9)) : String(value);
}

describe('lesson strings', () => {
  it.each(Object.entries(strings))(
    '%s is non-empty in both languages, with CJK in zh',
    (_, value) => {
      expect(text(value.en).trim()).not.toBe('');
      expect(text(value.zh).trim()).not.toBe('');
      expect(text(value.zh)).toMatch(CJK);
    },
  );
});
