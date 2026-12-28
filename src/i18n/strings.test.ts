import { describe, expect, it } from 'vitest';
import { LOCALES } from './locale';

// Every UI string lives in a `strings.ts` next to the component that uses it (DESIGN.md), so
// these checks can reach all of them. Lesson and glossary content is checked in src/content.

const STRING_MODULES = import.meta.glob<Record<string, unknown>>('../**/strings.ts', {
  eager: true,
});
const COMPONENT_SOURCES = import.meta.glob<string>(['../**/*.tsx', '!../**/*.test.tsx'], {
  eager: true,
  query: '?raw',
  import: 'default',
});

const CJK = /[㐀-鿿]/;

interface Leaf {
  path: string;
  text: string;
}

/** The strings (or, for interpolating functions, their source) under one locale's value. */
function leaves(value: unknown, path: string): Leaf[] {
  if (typeof value === 'string') return [{ path, text: value }];
  if (typeof value === 'function') return [{ path, text: String(value) }];
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => leaves(child, `${path}.${key}`));
  }
  return [{ path, text: '' }];
}

/** Every `{ en, zh }` value in the exports, found at any depth (for example `REASON.higher`). */
function localized(value: unknown, path: string): { path: string; en: Leaf[]; zh: Leaf[] }[] {
  if (value === null || typeof value !== 'object') return [];
  const record = value as Record<string, unknown>;
  if ('en' in record || 'zh' in record) {
    return [{ path, en: leaves(record.en, `${path}.en`), zh: leaves(record.zh, `${path}.zh`) }];
  }
  return Object.entries(record).flatMap(([key, child]) => localized(child, `${path}.${key}`));
}

const ALL = Object.entries(STRING_MODULES).flatMap(([file, exports]) =>
  Object.entries(exports).flatMap(([name, value]) => localized(value, `${file}: ${name}`)),
);

describe('UI strings', () => {
  it('finds the strings modules of the app shell, pages, lesson, cards and practice', () => {
    expect(Object.keys(STRING_MODULES).sort()).toEqual([
      '../app/strings.ts',
      '../components/cards/strings.ts',
      '../components/lesson/strings.ts',
      '../features/practice/strings.ts',
      '../pages/strings.ts',
    ]);
  });

  it('declares no localized strings inside components, so the checks below see them all', () => {
    const inline = Object.entries(COMPONENT_SOURCES).flatMap(([file, source]) =>
      [...source.matchAll(/^(?:export )?const (\w+): Localized\b/gm)].map(
        (m) => `${file}: ${m[1]}`,
      ),
    );
    expect(inline).toEqual([]);
  });

  it('has an entry for every locale in every string', () => {
    const missing = ALL.flatMap(({ path, en, zh }) =>
      LOCALES.filter((locale) => ({ en, zh })[locale].length === 0).map((l) => `${path}.${l}`),
    );
    expect(missing).toEqual([]);
  });

  it('has no empty string in either language', () => {
    const empty = ALL.flatMap(({ en, zh }) => [...en, ...zh])
      .filter((leaf) => leaf.text.trim() === '')
      .map((leaf) => leaf.path);
    expect(empty).toEqual([]);
  });

  it('has Chinese characters in every zh string', () => {
    const notChinese = ALL.flatMap(({ zh }) => zh)
      .filter((leaf) => !CJK.test(leaf.text))
      .map((leaf) => `${leaf.path}: ${leaf.text}`);
    expect(notChinese).toEqual([]);
  });

  it('has no Chinese characters in en strings, except in parenthesized glosses', () => {
    const leaked = ALL.flatMap(({ en }) => en)
      .filter((leaf) => CJK.test(leaf.text.replace(/\([^)]*\)/g, '')))
      .map((leaf) => `${leaf.path}: ${leaf.text}`);
    expect(leaked).toEqual([]);
  });
});
