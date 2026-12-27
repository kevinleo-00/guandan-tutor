import { describe, expect, it } from 'vitest';
import * as strings from './strings';

const CJK = /[㐀-鿿]/;

describe('shell strings', () => {
  it.each(Object.entries(strings))(
    '%s is non-empty in both languages, with CJK in zh',
    (_, value) => {
      expect(value.en.trim()).not.toBe('');
      expect(value.zh.trim()).not.toBe('');
      expect(value.zh).toMatch(CJK);
    },
  );
});
