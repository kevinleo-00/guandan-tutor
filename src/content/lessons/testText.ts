// Text helpers shared by the lesson content tests. Not imported by the app.
import type { Locale, Localized } from '../../i18n';
import type { Block, Lesson } from '../types';

/** Every string a reader sees in one block, in reading order. */
export function blockTexts(block: Block): Localized[] {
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

/** The lesson body (blocks only, not the title or summary) in one language, one string per line. */
export function bodyText(lesson: Lesson, locale: Locale): string {
  return lesson.blocks
    .flatMap(blockTexts)
    .map((text) => text[locale])
    .join('\n');
}

/** English words in the lesson body: whitespace-separated tokens with a letter or digit. */
export function wordCount(lesson: Lesson): number {
  return bodyText(lesson, 'en')
    .split(/\s+/)
    .filter((word) => /[A-Za-z0-9]/.test(word)).length;
}
