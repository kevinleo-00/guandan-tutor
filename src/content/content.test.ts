import { describe, expect, it } from 'vitest';
import { isCardCode } from '../cards';
import { GLOSSARY } from './glossary';
import { LESSONS } from './lessons';
import type { Block, LessonId } from './types';

// A Record keyed by LessonId fails typecheck if an id is added or removed without updating it.
const ALL_LESSON_IDS: Record<LessonId, true> = {
  'table-and-teams': true,
  'cards-and-strength': true,
  'level-and-wild-cards': true,
  combinations: true,
  bombs: true,
  'playing-a-trick': true,
  'finishing-and-levels': true,
  tribute: true,
  'winning-the-match': true,
};

const CJK = /[㐀-䶿一-鿿豈-﫿]/;

interface LocalizedString {
  path: string;
  en: string;
  zh: string;
}

/** Every `{ en, zh }` string pair anywhere in the data, with its path for error messages. */
function collectLocalized(value: unknown, path: string, out: LocalizedString[] = []) {
  if (Array.isArray(value)) {
    value.forEach((item, i) => collectLocalized(item, `${path}[${i}]`, out));
  } else if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if ('en' in record || 'zh' in record) {
      out.push({ path, en: String(record.en ?? ''), zh: String(record.zh ?? '') });
    }
    for (const [key, child] of Object.entries(record)) {
      if (key !== 'en' && key !== 'zh') collectLocalized(child, `${path}.${key}`, out);
    }
  }
  return out;
}

const allBlocks: { path: string; block: Block }[] = LESSONS.flatMap((lesson) =>
  lesson.blocks.map((block, i) => ({ path: `${lesson.id}.blocks[${i}]`, block })),
);

describe('content invariants', () => {
  const strings = [
    ...collectLocalized(LESSONS, 'LESSONS'),
    ...collectLocalized(GLOSSARY, 'GLOSSARY'),
  ];

  it('finds localized strings to check', () => {
    expect(strings.length).toBeGreaterThan(LESSONS.length * 3);
  });

  it('has non-empty en and zh for every localized string', () => {
    const empty = strings.filter((s) => s.en.trim() === '' || s.zh.trim() === '');
    expect(empty.map((s) => s.path)).toEqual([]);
  });

  it('has at least one CJK character in every zh string', () => {
    const notChinese = strings.filter((s) => !CJK.test(s.zh));
    expect(notChinese.map((s) => `${s.path}: ${s.zh}`)).toEqual([]);
  });

  it('has unique lesson ids covering every LessonId exactly once', () => {
    const ids = LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(Object.keys(ALL_LESSON_IDS).sort());
  });

  it('gives every lesson at least one block', () => {
    expect(LESSONS.filter((l) => l.blocks.length === 0).map((l) => l.id)).toEqual([]);
  });

  it('uses only valid card codes', () => {
    const bad = allBlocks.flatMap(({ path, block }) =>
      'cards' in block && block.cards
        ? block.cards.filter((c) => !isCardCode(c)).map((c) => `${path}: ${c}`)
        : [],
    );
    expect(bad).toEqual([]);
  });

  it('gives every quiz at least 2 options and an answer in range', () => {
    const bad = allBlocks.filter(
      ({ block }) =>
        block.kind === 'quiz' &&
        (block.options.length < 2 ||
          !Number.isInteger(block.answer) ||
          block.answer < 0 ||
          block.answer >= block.options.length),
    );
    expect(bad.map((b) => b.path)).toEqual([]);
  });

  it('has unique glossary ids', () => {
    const ids = GLOSSARY.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('collectLocalized (the test helper itself)', () => {
  it('finds nested pairs, including half-filled ones', () => {
    const found = collectLocalized(
      { a: { en: 'x', zh: '' }, b: [{ c: { en: '', zh: '中' } }], id: 'n', en: 'term', zh: '词' },
      'root',
    );
    expect(found).toEqual([
      { path: 'root', en: 'term', zh: '词' },
      { path: 'root.a', en: 'x', zh: '' },
      { path: 'root.b[0].c', en: '', zh: '中' },
    ]);
  });
});
