import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LocaleProvider } from './LocaleProvider';
import { LocalizedText } from './LocalizedText';
import type { Locale, Localized } from './locale';

function html(text: Localized, locale: Locale) {
  const { container } = render(
    <LocaleProvider initial={locale}>
      <LocalizedText text={text} />
    </LocaleProvider>,
  );
  return container.innerHTML;
}

const KEEP = (run: string) => `<span lang="zh-CN" class="whitespace-nowrap">${run}</span>`;

describe('LocalizedText', () => {
  it('keeps each Chinese run in English text on one line, tagged as Chinese', () => {
    expect(html({ en: 'A wild card (逢人配) helps.', zh: '逢人配' }, 'en')).toBe(
      `A wild card (${KEEP('逢人配')}) helps.`,
    );
    expect(html({ en: 'Tribute (双 / 贡) and 上家.', zh: '贡' }, 'en')).toBe(
      `Tribute (${KEEP('双 / 贡')}) and ${KEEP('上家')}.`,
    );
  });

  it('keeps letters and digits written against Chinese characters in the run', () => {
    expect(html({ en: 'get past A (过A) now', zh: '过A' }, 'en')).toBe(
      `get past A (${KEEP('过A')}) now`,
    );
  });

  it('leaves English without Chinese, and Chinese text, as plain text', () => {
    expect(html({ en: 'Plain English.', zh: '中文' }, 'en')).toBe('Plain English.');
    expect(html({ en: 'x', zh: '打7的时候，逢人配（红桃7）当作A。' }, 'zh')).toBe(
      '打7的时候，逢人配（红桃7）当作A。',
    );
  });
});
