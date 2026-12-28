import type { CardCode, ComboType, Rank } from '../cards';
import type { Localized } from '../i18n';

export type LessonId =
  | 'table-and-teams'
  | 'cards-and-strength'
  | 'level-and-wild-cards'
  | 'combinations'
  | 'bombs'
  | 'playing-a-trick'
  | 'finishing-and-levels'
  | 'tribute'
  | 'winning-the-match';

/** The level a `cards` or `quiz` block is drawn and checked at when it sets none. */
export const DEFAULT_LEVEL: Rank = '2';

export type Block =
  | { kind: 'heading'; text: Localized }
  | { kind: 'text'; text: Localized }
  | { kind: 'list'; items: readonly Localized[] }
  | { kind: 'tip'; text: Localized }
  /** Static 4-seat diagram, partners opposite. */
  | { kind: 'seating'; caption?: Localized }
  | {
      kind: 'cards';
      cards: readonly CardCode[];
      level?: Rank;
      /** Checked against the rules engine by tests. */
      combo?: ComboType | 'invalid';
      caption?: Localized;
    }
  | {
      kind: 'quiz';
      question: Localized;
      cards?: readonly CardCode[];
      level?: Rank;
      options: readonly Localized[];
      answer: number;
      explanation: Localized;
    };

export interface Lesson {
  id: LessonId;
  title: Localized;
  summary: Localized;
  blocks: readonly Block[];
}

export type GlossaryGroup = 'game' | 'cardsAndLevels' | 'combinations' | 'finishingAndTribute';

export interface GlossaryEntry {
  id: string;
  group: GlossaryGroup;
  en: string;
  zh: string;
  definition: Localized;
}
