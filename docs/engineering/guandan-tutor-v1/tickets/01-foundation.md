# 01: Foundation - scaffold, tooling, shared contracts, i18n core

**What to build:** A running, empty-but-bilingual app skeleton that every later ticket builds on. `npm run dev` shows a page with placeholder content for each route, and the language can be set programmatically. All shared types and contracts from DESIGN.md exist, so tickets 02-10 can be built in parallel against them. The full `npm run check` pipeline is green locally and in CI.

**Blocked by:** None (can start immediately).

**Design sections:** Requirements and constraints (Visual style, Phone loading budget); Interfaces and data models (mascot); Proposed architecture (directory layout, routes, curriculum); Interfaces and data models (i18n, card model, content, router); State ownership and invariants; Failure handling and recovery (localStorage, unknown route, error boundary); Testing strategy (commands); Rollout and compatibility.

**Write scope:**
- Root tooling: `package.json`, lockfile, `index.html`, `vite.config.ts`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `.gitignore`, `playwright.config.ts`, `vitest` setup file, `.github/workflows/ci.yml`
- `src/main.tsx`, `src/styles/**`, `src/i18n/**`, `src/cards/**`, `src/components/mascot/**`, `scripts/check-size.mjs`
- `src/app/App.tsx`, `src/app/router.ts`, `src/app/routes.ts`, `src/app/ErrorBoundary.tsx`
- `src/content/types.ts`, `src/content/lessons/**` (registry + 9 stub lesson files), `src/content/glossary.ts` (stub), `src/content/content.test.ts`
- Stub files later owned by other tickets: `src/app/Layout.tsx` (04), `src/pages/HomePage.tsx` (04), `src/pages/NotFoundPage.tsx` (04), `src/pages/LessonPage.tsx` (05), `src/pages/PracticePage.tsx` (06), `src/pages/GlossaryPage.tsx` (07)
- `e2e/smoke.spec.ts`

**Verify:**
- `npm run check` (typecheck, lint, test, build, size, e2e) exits 0

**Status:** ready-for-agent

- [ ] Vite + React 19 + TypeScript strict; `base: './'`; scripts `dev`, `typecheck`, `lint`, `test`, `build`, `size`, `e2e`, `check` as listed in DESIGN.md Testing strategy.
- [ ] Vitest + React Testing Library + jsdom configured; Playwright (Chromium) runs against `vite preview`; CI workflow runs `npm ci && npx playwright install --with-deps chromium && npm run check`.
- [ ] `src/styles/tokens.css` defines the cute pastel palette, team colors, spacing, radii, soft shadows, motion durations and font tokens per DESIGN.md "Visual style". System fonts only: Latin `ui-rounded` first, then system sans-serif, with CJK fallbacks (PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC). `global.css` has a minimal reset, visible pastel focus rings, 44px minimum touch targets for buttons and links, a `prefers-reduced-motion` override that disables animation, and a max content width of about 720px. All text and background token pairs meet WCAG AA (a unit test checks the contrast ratios of the declared pairs).
- [ ] `<Mascot expression size? label?>` per DESIGN.md: an original inline SVG egg character with 4 distinct expressions (happy, thinking, cheer, oops). It is `aria-hidden` unless `label` is given. `cheer` has a small CSS bounce, disabled under reduced motion. A component test covers all 4 expressions and the aria behavior.
- [ ] `index.html` has the viewport meta tag, a theme color and an inline SVG favicon (Dandan). No web fonts or image files are loaded.
- [ ] `scripts/check-size.mjs` (run by `npm run size`) gzips every JS and CSS file in `dist/` and fails when the JS total is 150 KB or more or the CSS total is 20 KB or more, printing the actual sizes.
- [ ] i18n core exactly per DESIGN.md: `Locale`, `LOCALES`, `Localized<T>`, `detectLocale`, `LocaleProvider`, `useLocale` (`t`, `setLocale`). It persists to `localStorage` key `guandan-tutor.locale`, sets `<html lang>` to `en` or `zh-CN`, and tolerates a throwing `localStorage`. Unit tests cover detection order and invalid stored values.
- [ ] Card model per DESIGN.md: `Suit`, `Rank`, `RANKS`, `CardCode`, `Card`, `parseCard`, `isCardCode`, `cardName` (localized, for example "5 of hearts" / "红桃5", "Big joker" / "大王"). Unit-tested.
- [ ] Router per DESIGN.md: `Route`, `parseHash`, `href`, `useRoute`; unit tests for every route and unknown hashes. `routes.ts` maps each route to its page component. `App.tsx` renders `<ErrorBoundary><Layout><Page/></Layout></ErrorBoundary>`.
- [ ] Error boundary shows a message in both languages at once and a reload button.
- [ ] Content types per DESIGN.md. The registry `LESSONS` lists the 9 lessons in curriculum order with real bilingual titles and one-sentence summaries; each stub lesson has one bilingual `text` block. `getLesson` and `neighbors` are implemented.
- [ ] `content.test.ts` enforces the content invariants that don't need the rules engine: non-empty `en`/`zh` for every `Localized` string (walk the data generically), every `zh` string contains at least one CJK character, unique lesson ids covering every `LessonId`, every card code valid, quiz answer in range with at least 2 options, glossary ids unique.
- [ ] Stub pages render a bilingual placeholder heading through `t` so the e2e smoke can switch language. Stub `Layout` renders its children only.
- [ ] `e2e/smoke.spec.ts`: the app loads at `#/`, `#/lesson/table-and-teams`, `#/practice`, `#/glossary` and an unknown hash with no console errors.
- [ ] A short `README.md` section: how to run, test and build, plus the rule that every user-visible string is a `Localized` value.
