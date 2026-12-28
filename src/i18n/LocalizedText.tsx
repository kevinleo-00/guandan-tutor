import type { Localized } from './locale';
import { useLocale } from './useLocale';

const CJK = '[\\u3000-\\u303f\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff\\uff00-\\uffef]';
/** A Chinese word, with any letters or digits written against it ("过A", "第9课"). */
const WORD = `[A-Za-z0-9]*${CJK}+[A-Za-z0-9]*`;
/** Chinese words, also when joined by a slash or a middle dot ("双 / 贡"). Captured for split. */
const CJK_RUN = new RegExp(`(${WORD}(?:\\s*[/·]\\s*${WORD})*)`);

/**
 * A localized string in the current language. In English, each Chinese run (a term gloss such
 * as "wild card (逢人配)") is tagged `lang="zh-CN"`, so screen readers switch voice, and kept
 * on one line, so a term never breaks in the middle.
 */
export function LocalizedText({ text }: { text: Localized }) {
  const { locale, t } = useLocale();
  const value = t(text);
  if (locale !== 'en') return value;
  return value.split(CJK_RUN).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} lang="zh-CN" className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
