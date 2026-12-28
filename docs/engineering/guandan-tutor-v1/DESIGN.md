# Guandan Tutor v1 design

Spec: ./SPEC.md - Rules: ./RULES.md - Glossary: /GLOSSARY.md - ADRs: /docs/adr/0001, /docs/adr/0002

Status: waiting for owner approval. No production code until this exact file is approved.

Amended 2026-12-27 after ticket 01 review (accepted by the manager; the amended file's sha256 is recorded in STATUS.md): the small joker's card code is `LJ` ("little joker"), not `SJ`, because `SJ` is the jack of spades; `ComboType` is defined in `src/cards` and the rules engine re-exports it; `document.title` ownership is named; the error boundary sits above `LocaleProvider` in `main.tsx`.

Amended 2026-12-27 after ticket 06 review (accepted by the manager; the new sha256 is recorded in STATUS.md): `DrillQuestion` gains `wildAs`, the card each wild card in the play stands for, so drill feedback can name it.

Amended 2026-12-27 during ticket 11: the architecture diagram and the directory listing now show the error boundary above `LocaleProvider`, matching `main.tsx`. The new sha256 is recorded in STATUS.md.

## Requirements and constraints

- Teach a complete beginner the full rules of Guandan through about 9 short lessons, a "can it beat?" practice drill and a glossary.
- Full Simplified Chinese and English support: a language switch on every page, every UI string and every piece of content translated, the choice remembered, `<html lang>` kept in sync.
- Keep it simple: static site, no backend, a few well-known dependencies instead of home-made UI, one obvious way to do each thing.
- Correctness: lessons and drill must agree with RULES.md. This is enforced by tests, not by review alone.
- Cute, friendly look (owner request): see "Visual style" below.
- Phone first: loads fast on a mid-range phone over 4G and is comfortable to use one-handed. See "Phone loading budget" below.
- Non-functional: works on a 360px phone and on desktop; keyboard accessible; latest two versions of evergreen browsers (iOS Safari and Android Chrome included).

### Visual style (cute), built from open-source parts

The app should feel warm, playful and unintimidating, like a friendly tutor rather than a rules manual. We don't build our own UI kit: the look comes from three small, permissively licensed open-source libraries, and we only customize their settings.

| Need | Library (license) | Why it fits | Cost on the phone |
| --- | --- | --- | --- |
| Components and theme: buttons, nav bar, language toggle, alerts for tips, radio quizzes, badges, progress bar, chat bubbles, toasts | **daisyUI 5** on **Tailwind CSS 4** (both MIT) | Ships ready-made pastel, rounded themes ("cupcake" is the base); components are plain CSS classes, so any React markup can use them | Zero JS at runtime; Tailwind keeps only the classes we use (a few KB of CSS) |
| Mascot | **react-kawaii** (MIT), the `Cat` character | Cute SVG characters with built-in moods (`happy`, `blissful`, `excited`, `lovestruck`, `sad`, `shocked`, `ko`), color and size props | Pure SVG React components; only the one character we import is bundled |
| Celebration effect | **canvas-confetti** (ISC) | One-line confetti burst; has a built-in reduced-motion switch | About 4 KB gzipped, loaded only when a celebration fires |

How we use them:

- **Theme:** one custom daisyUI theme named `guandan`, based on `cupcake`: cream background, peach and mint team colors, sky-blue and lavender accents, large corner radii, pill-shaped buttons. It is defined once in `src/styles/global.css` with daisyUI's theme variables. All text and background pairs meet WCAG AA.
- **Mascot: 咪咪 / Mimi**, the react-kawaii `Cat` in a pastel color. We wrap it in one `<Mascot>` component that maps our 4 moods to kawaii moods: `happy` → `happy`, `calm` → `blissful` (tips), `cheer` → `excited` (correct answer, lesson complete), `oops` → `sad` (wrong answer, not-found page). Mimi appears on the home page, next to tips (inside a daisyUI chat bubble), in quiz and drill feedback, and on the not-found page. Swapping the character later touches only that wrapper.
- **Motion:** daisyUI's built-in transitions, a slight card lift on hover or press, Mimi bouncing on a correct answer, and a confetti burst when every quiz in a lesson is right. All motion is off under `prefers-reduced-motion` (Tailwind `motion-safe:` variants, confetti `disableForReducedMotion`).
- **Copy tone:** encouraging and short in both languages ("Nice! 🎉" / "答对啦！🎉", "Almost - here's why" / "差一点～看看为什么"). Emoji are decoration only, never the only carrier of meaning.
- **Fonts:** system fonts only (see the budget below). Latin text uses the system rounded face where available (`ui-rounded`, SF Pro Rounded), with normal sans-serif as the fallback.
- **Playing cards stay our own small component**, styled with daisyUI and Tailwind classes. We checked open-source card decks: the permissive ones (for example `@letele/playing-cards`, CC0) are realistic print-style artwork of about 560 KB that doesn't match the cute look. They also have no way to mark Guandan's level cards and wild cards. A card here is only a rank, a suit symbol and a badge, about 50 lines on top of daisyUI.

### Phone loading budget

Yes, it loads easily on a phone. The app is a few small static files with no server round trips after the first load, and the following budget is enforced:

- JavaScript under **150 KB gzipped** in total (React and react-dom are about 60 KB of that; all lesson text is small). CSS under 30 KB gzipped (daisyUI themes and components included). Initial page weight under 250 KB in total.
- **No web fonts.** Chinese web fonts are several MB, so system fonts are mandatory (PingFang SC on iPhone, Noto Sans CJK or the vendor font on Android).
- **No image files:** cards are HTML and CSS, the mascot (react-kawaii) and diagrams are inline SVG.
- The `<meta name="viewport">` is set, touch targets are at least 44x44 px, and layouts are designed for 360px width first.
- Target Lighthouse mobile scores of at least 90 for Performance and Accessibility on the production build.
- After the first load everything runs locally, so moving between lessons is instant even on a weak connection.
- `npm run size` checks the JS and CSS budgets on `dist/` and fails the build when they are exceeded.

## Proposed architecture

A Vite + React 19 + TypeScript (strict) single-page app. Pages are chosen by a tiny hash router. All content is bundled TypeScript data.

```mermaid
flowchart TD
  main[main.tsx] --> EB[ErrorBoundary]
  EB --> LP[LocaleProvider<br/>i18n core]
  LP --> App[App: hash router + route table]
  App --> Layout[Layout: header, nav, language switch]
  Layout --> Pages
  subgraph Pages
    Home[HomePage]
    Lesson[LessonPage]
    Practice[PracticePage]
    Gloss[GlossaryPage]
    NF[NotFoundPage]
  end
  Lesson --> LV[lesson block renderer + Quiz]
  LV --> CardsUI[Card / CardRow components]
  Practice --> Drill[drill generator]
  Drill --> Rules[rules engine<br/>pure functions]
  Practice --> CardsUI
  Lesson --> Content[(content: lesson registry + lessons)]
  Home --> Content
  Gloss --> GlossData[(content: glossary)]
  CardsUI --> CardModel[card model: codes, parse, names]
  Rules --> CardModel
  ContentTests[content tests] -.verify.-> Content
  ContentTests -.uses.-> Rules
```

### Directory layout and ownership

```
index.html, package.json, vite.config.ts, tsconfig*.json, eslint.config.js,
.prettierrc.json, playwright.config.ts, .github/workflows/ci.yml   tooling
src/main.tsx                     mounts <ErrorBoundary><LocaleProvider><App/></LocaleProvider></ErrorBoundary>
src/styles/global.css            Tailwind + daisyUI import, the custom `guandan` daisyUI theme, font stacks
src/components/mascot/           <Mascot mood>: wrapper around the react-kawaii Cat (Mimi)
src/components/celebrate.ts      celebrate(): lazy-loads canvas-confetti, respects reduced motion
src/app/App.tsx, router.ts, routes.ts   hash router + route table
src/app/Layout.tsx (+ .module.css, strings.ts)   header, nav, language switch
src/i18n/                        Locale, Localized, LocaleProvider, useLocale, detection
src/cards/                       CardCode, parse, localized card names (model, no UI)
src/rules/                       rules engine (pure, no React)
src/components/cards/            <Card>, <CardRow>
src/components/lesson/           <LessonBody> block renderer, <Quiz>, <SeatingDiagram>
src/content/types.ts             Lesson, Block, GlossaryEntry
src/content/lessons/index.ts     lesson registry (order)
src/content/lessons/<id>.ts      one file per lesson
src/content/glossary.ts          glossary entries
src/features/practice/           drill generator + grading
src/pages/*.tsx                  one file per page
e2e/*.spec.ts                    Playwright
```

Styling is Tailwind utility classes plus daisyUI component classes written directly in JSX. There are no CSS modules and no hand-written component CSS except the card face.

Feature-local UI strings live in a `strings.ts` next to the component that uses them, typed as `Localized`. There is no global string catalog, which keeps parallel tickets from editing one hotspot file.

### Routes (hash based, works on any static host)

| Hash | Page |
| --- | --- |
| `#/` | HomePage: one-line pitch, "Start learning", lesson list with summaries |
| `#/lesson/<lessonId>` | LessonPage: title, blocks, quizzes, previous/next |
| `#/practice` | PracticePage: "can it beat?" drill |
| `#/glossary` | GlossaryPage |
| anything else | NotFoundPage with a link home |

The language is not part of the URL: switching re-renders the same route.

### Curriculum (fixed in the registry by ticket 01)

| # | id | Covers (RULES.md section) |
| --- | --- | --- |
| 1 | `table-and-teams` | Table, partners, goal of the game |
| 2 | `cards-and-strength` | 108 cards, card strength order |
| 3 | `level-and-wild-cards` | Levels, level card, wild card |
| 4 | `combinations` | Single through plate, sequences, following rule |
| 5 | `bombs` | Bombs, straight flush, joker bomb, bomb order |
| 6 | `playing-a-trick` | Lead, follow, pass, partner takes the lead |
| 7 | `finishing-and-levels` | Finishing order, level-ups |
| 8 | `tribute` | Tribute, double tribute, return, resisting, who leads |
| 9 | `winning-the-match` | Winning at A, short beginner tips, where to go next |

## Alternatives considered

1. **Content site (Astro) with Markdown per language plus interactive islands.** Good for prose and SEO. It lost because nearly every page needs the same interactive pieces (cards, quizzes, switch). Also, per-language Markdown duplicates the card examples and quiz answers across two files, so they can drift apart, and a missing translation isn't a type error. See ADR 0002.
2. **react-i18next with per-locale JSON catalogs.** This is the industry default. It lost because key-based catalogs fail silently at runtime (falling back to the key or the other language) and would need extra tooling just to match what the `Localized` type gives for free. It would also be our largest dependency.
3. **A playable game against bots instead of a drill.** It would be the most engaging, but it needs a turn engine, bot logic, tribute flow and a much larger UI, roughly 3 to 5 times the work. It is out of scope for v1. The rules engine is designed so a game could later reuse `classify` and `beats`.
4. **Other UI kits for the cute style.** Mantine and Chakra UI are full React component libraries, but their default look is neutral rather than cute, theming them to be cute is real work, and they add tens of KB of JS. NES.css and similar kits are cute but retro pixel-art, which doesn't suit a card tutor. Hand-written CSS was rejected by the owner ("we don't want to reinvent our own"). daisyUI gives a pastel theme out of the box at zero JS cost.
5. **No rules engine, hand-authored quizzes only.** Simpler, but nothing would check that lesson examples are right, and there would be no endless practice. The engine is small (pure functions), and it is the safety net that keeps the content correct.

## Interfaces and data models

### i18n (`src/i18n/`)

```ts
export type Locale = 'en' | 'zh';
export const LOCALES: readonly Locale[] = ['en', 'zh'];
export type Localized<T = string> = Readonly<Record<Locale, T>>;
// Interpolation uses functions: Localized<(n: number) => string>

export const STORAGE_KEY = 'guandan-tutor.locale';
export function detectLocale(stored: string | null, languages: readonly string[]): Locale;

export function LocaleProvider(props: { children: ReactNode; initial?: Locale }): JSX.Element;
export function useLocale(): {
  locale: Locale;
  setLocale(l: Locale): void;        // updates state, localStorage, <html lang>
  t<T>(value: Localized<T>): T;      // picks the current locale's value
};
```

`<html lang>` is `en` or `zh-CN`. `document.title` is set per page through `t`: ticket 04 provides the `useDocumentTitle(title: Localized)` hook (which adds the "Guandan Tutor" / "掼蛋入门" suffix) and uses it on the home and not-found pages; tickets 05, 06 and 07 call it on their own pages.

### Card model (`src/cards/`)

```ts
export type Suit = 'S' | 'H' | 'C' | 'D';              // spades, hearts, clubs, diamonds
export type Rank = '2'|'3'|'4'|'5'|'6'|'7'|'8'|'9'|'10'|'J'|'Q'|'K'|'A';
export type CardCode = `${Suit}${Rank}` | 'LJ' | 'BJ';  // LJ small ("little") joker, BJ big joker; L and B are not suit letters, so SJ stays the jack of spades
export type Card =
  | { kind: 'suited'; suit: Suit; rank: Rank; code: CardCode }
  | { kind: 'joker'; size: 'small' | 'big'; code: CardCode };
export function parseCard(code: string): Card;          // throws on invalid code
export function isCardCode(code: string): code is CardCode;
export function cardName(card: Card): Localized;        // "5 of hearts" / "红桃5", "Big joker" / "大王"
export const RANKS: readonly Rank[];                    // natural order 2..A

// Defined here, not in src/rules, because content types label card examples with it before the engine exists.
export type ComboType =
  | 'single' | 'pair' | 'triple' | 'fullHouse'
  | 'straight' | 'tube' | 'plate'
  | 'bomb' | 'straightFlush' | 'jokerBomb';
```

Content authors write cards as `CardCode` literals, for example `['H5', 'S5']`, so typos are type errors.

### Rules engine (`src/rules/`) - pure, no React, no DOM

```ts
export type { ComboType } from '../cards';   // re-exported; never redeclared in src/rules

export interface Combo {
  type: ComboType;
  cards: readonly CardCode[];   // as played
  length: number;               // card count
  strength: number;             // comparable within the same type and length
}

export function isWild(card: CardCode, level: Rank): boolean;
export function cardStrength(card: CardCode, level: Rank): number; // RULES.md strength order
/** Every valid reading of these cards at this level; [] if none. Deduplicated by (type, strength). */
export function classify(cards: readonly CardCode[], level: Rank): Combo[];
export function isBomb(type: ComboType): boolean;
/** True if `play` may be played on top of `onTable`. */
export function beats(play: Combo, onTable: Combo): boolean;
/** Why `play` does or doesn't beat `onTable`, for explanations. */
export type BeatReason =
  | 'higher' | 'notHigher' | 'differentType' | 'differentLength'
  | 'bombBeatsNonBomb' | 'nonBombCannotBeatBomb' | 'biggerBomb' | 'smallerBomb';
export function compare(play: Combo, onTable: Combo): { beats: boolean; reason: BeatReason };
export const comboName: Record<ComboType, Localized>;  // localized combo names
```

`classify` with wild cards tries every non-joker substitution for each wild card (52 suited cards each, at most 2 wild cards, so at most 2,704 candidate hands) and keeps the distinct valid readings. This is fast enough with no cleverness.

### Content (`src/content/types.ts`)

```ts
export type LessonId =
  | 'table-and-teams' | 'cards-and-strength' | 'level-and-wild-cards' | 'combinations'
  | 'bombs' | 'playing-a-trick' | 'finishing-and-levels' | 'tribute' | 'winning-the-match';

export type Block =
  | { kind: 'heading'; text: Localized }
  | { kind: 'text'; text: Localized }
  | { kind: 'list'; items: readonly Localized[] }
  | { kind: 'tip'; text: Localized }
  | { kind: 'seating'; caption?: Localized }   // static 4-seat diagram, partners opposite
  | { kind: 'cards'; cards: readonly CardCode[]; level?: Rank;
      combo?: ComboType | 'invalid';            // checked against the engine by tests
      caption?: Localized }
  | { kind: 'quiz'; question: Localized; cards?: readonly CardCode[]; level?: Rank;
      options: readonly Localized[]; answer: number; explanation: Localized };

export interface Lesson { id: LessonId; title: Localized; summary: Localized; blocks: readonly Block[] }
export type GlossaryGroup = 'game' | 'cardsAndLevels' | 'combinations' | 'finishingAndTribute';
export interface GlossaryEntry { id: string; group: GlossaryGroup; en: string; zh: string; definition: Localized }

// src/content/lessons/index.ts
export const LESSONS: readonly Lesson[];               // course order
export function getLesson(id: string): Lesson | undefined;
export function neighbors(id: LessonId): { prev?: Lesson; next?: Lesson };
```

Text is plain strings. There is no Markdown or HTML in content, so there is no injection risk and no parser. Inline glossary terms are written as plain text, for example "wild card (逢人配)".

### Mascot (`src/components/mascot/`)

```ts
export type MascotMood = 'happy' | 'calm' | 'cheer' | 'oops';   // mapped to react-kawaii moods
export function Mascot(props: { mood: MascotMood; size?: number; label?: Localized }): JSX.Element;
// decorative (aria-hidden) unless `label` is given

// src/components/celebrate.ts
export function celebrate(): void;   // dynamic import('canvas-confetti'); no-op under prefers-reduced-motion
```

### Router (`src/app/router.ts`)

```ts
export type Route =
  | { name: 'home' } | { name: 'lesson'; id: string }
  | { name: 'practice' } | { name: 'glossary' } | { name: 'notFound' };
export function parseHash(hash: string): Route;
export function href(route: Route): string;            // '#/lesson/bombs'
export function useRoute(): Route;                     // subscribes to hashchange
```

### Practice drill (`src/features/practice/`)

```ts
export interface DrillQuestion {
  level: Rank; onTable: Combo; play: Combo; answer: boolean; reason: BeatReason;
  wildAs: readonly CardCode[];   // what each wild card in play.cards stands for, in order; [] if none
}
export function generateQuestion(rng: () => number): DrillQuestion;  // seeded rng for tests
```

The generator picks a level, then a table combo and a candidate play from a weighted mix: same type higher or lower, different type, different length, bombs, and wild-card cases. The answer always comes from `compare`, never from the generator's intent.

## State ownership and invariants

| State | Owner | Notes |
| --- | --- | --- |
| Current locale | `LocaleProvider` | Mirrored to `localStorage` and `<html lang>` only by `setLocale` and on mount. |
| Current route | `window.location.hash` | `useRoute` derives from it; nothing else stores the route. |
| Quiz answer state | each `<Quiz>` instance | Local, reset on lesson change. Not persisted. |
| Drill session (current question, score) | `PracticePage` | Local, not persisted. |
| Lessons, glossary | static modules | Immutable. |

Invariants:
- Every `Localized` value has a non-empty `en` and `zh` (types plus content test).
- Every rendered user-visible string comes from a `Localized` value through `t`. Components contain no string literals visible to the user (enforced by review and the e2e language checks).
- Every `cards` block `combo` label equals one of `classify(cards, level ?? '2')` readings, or `classify` returns `[]` when the label is `'invalid'`.
- Every quiz has `0 <= answer < options.length` and at least 2 options.
- Lesson ids in the registry are unique and every `LessonId` appears exactly once.

## Failure handling and recovery

- **Unknown route or lesson id:** NotFoundPage with a link home; no crash.
- **`localStorage` unavailable (private mode, blocked):** detection and saving are wrapped in try/catch. The app falls back to the browser-language default for the session.
- **Invalid saved locale value:** ignored, then detection runs.
- **Render error:** a top-level React error boundary shows a bilingual "Something went wrong - reload" message (both languages shown, because the locale may be the broken part).
- **Content errors** (bad card code, wrong combo label, missing translation) fail typecheck or tests at build time and never reach users.

## Concurrency and consistency

Not applicable: a single-user, client-only app with no shared or async state. The one cross-tab case is two tabs choosing different languages; each tab keeps its own in-memory locale, and the last choice saved wins on the next load. We accept that.

## Testing strategy

| Seam | Level | Tool |
| --- | --- | --- |
| `detectLocale`, `parseHash`, `parseCard`, `cardName` | unit | Vitest |
| Rules engine `classify` / `compare` / `beats` | table-driven unit, one table per RULES.md section | Vitest |
| Content registry and glossary (invariants above) | data tests | Vitest |
| Language switch, quiz feedback, drill grading, not-found | page-level component tests | Vitest + React Testing Library + jsdom |
| Real flows in both languages, phone and desktop widths | end to end on `vite preview` | Playwright (Chromium) |

Commands (created by ticket 01):
- `npm run typecheck` - `tsc -b --noEmit`
- `npm run lint` - ESLint (typescript-eslint, react-hooks) plus `prettier --check`
- `npm test` - Vitest run
- `npm run build` - production build to `dist/`
- `npm run size` - fails if `dist/` exceeds the JS or CSS budget in "Phone loading budget"
- `npm run e2e` - Playwright against the built app
- `npm run check` - all of the above in order (CI runs this)

## Rollout and compatibility

A first release, so there is nothing to migrate. `npm run build` produces a static `dist/` with relative asset paths (`base: './'`), so it can be served from any static host or subfolder. CI (GitHub Actions) runs `npm run check` on pull requests. Choosing a host and deploying are out of scope until the owner picks one.

## Owner decisions (defaults chosen, change any before approving)

1. **Scope:** lessons + "can it beat?" drill + glossary. No playable game against bots in v1.
2. **Ruleset:** standard rules as written in RULES.md. A native player should skim it before content tickets start.
3. **Default language:** follow the browser (Chinese browsers get Chinese, everyone else English), remember the user's choice.
4. **No saved progress or accounts** in v1.
5. **Stack:** static Vite + React + TypeScript SPA, no i18n library.
6. **Look (from owner review):** cute pastel style from open-source parts: daisyUI 5 (custom theme based on `cupcake`), the react-kawaii `Cat` as mascot 咪咪 / Mimi, and canvas-confetti (ADR 0003). Playing cards remain a small in-house component because no open-source deck fits the cute style, the phone budget and Guandan's wild-card marker.
