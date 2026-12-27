# 04: App shell - header, language switch, home page, not-found page

**What to build:** The frame every page sits in, and the first screen a beginner sees. It has a header with the app name and navigation (Lessons, Practice, Glossary), a visible 中文 / English switch that re-renders the current page in place and is remembered across visits, a home page with a one-sentence pitch, a "Start learning" button and the ordered lesson list with summaries, and a friendly not-found page.

**Blocked by:** 01

**Design sections:** Proposed architecture (routes); Interfaces and data models (i18n, router, content registry); Failure handling and recovery (unknown route); Testing strategy (UI, e2e).

**Write scope:** `src/app/Layout.tsx`, `src/app/useDocumentTitle.ts`, `src/app/LanguageSwitch.tsx`, `src/app/strings.ts`, `src/pages/HomePage.tsx`, `src/pages/NotFoundPage.tsx`, `src/app/Layout.test.tsx`, `src/app/LanguageSwitch.test.tsx`, `src/pages/HomePage.test.tsx`, `src/pages/NotFoundPage.test.tsx`, `e2e/shell.spec.ts`

**Verify:**
- `npm run typecheck && npm test -- src/app src/pages/HomePage src/pages/NotFoundPage && npm run build && npx playwright test e2e/shell.spec.ts`

**Status:** ready-for-agent

- [ ] Header: app name (Guandan Tutor / 掼蛋入门) links home. Nav links use `href(...)`, and the current section is marked with `aria-current`. On a 360px screen everything fits without horizontal scroll.
- [ ] Language switch: a two-option control labelled in its own language (中文 / English) that shows which is active, works with the keyboard, and calls `setLocale`. Switching keeps the current route and scroll position.
- [ ] Each page sets `document.title` in the current locale (the shell provides the suffix "Guandan Tutor" / "掼蛋入门").
- [ ] Home page: Mimi (`<Mascot mood="happy">`) greets the learner next to the pitch sentence, "Start learning" / "开始学习" linking to the first lesson, and a numbered list of all `LESSONS` with title and summary linking to each lesson.
- [ ] Not-found page: Mimi (`oops`), a short friendly message and a link home, in both languages.
- [ ] Cute style per DESIGN.md "Visual style": daisyUI `navbar` header, `join` of `btn`s for the language switch, `hero` for the home intro, `list` or `steps` for the lesson list, encouraging copy. No custom component CSS. Works one-handed on a 360px screen with 44px touch targets.
- [ ] Component tests: switching locale re-renders the home page text, persists to `localStorage`, and updates `<html lang>`. The nav marks the active section.
- [ ] `e2e/shell.spec.ts`: on a 360px and a 1280px viewport, switch to the other language, reload, and confirm the choice persisted. A browser with `zh-CN` locale and no stored choice opens in Chinese; `en-US` opens in English.
- [ ] `document.title`: this ticket owns `src/app/useDocumentTitle.ts`, a `useDocumentTitle(title: Localized)` hook that sets `<page title> - Guandan Tutor` / `<page title> - 掼蛋入门` and re-runs on locale change. Home and not-found pages call it; tickets 05, 06 and 07 call it on their pages.
- [ ] Theme colors: `primary`, `secondary` and `accent` are background-only colors. Text uses the matching `*-content` color or `base-content` (contrast table in STATUS.md).
- [ ] Touch targets: links in a `<nav>` get 44px height from `global.css`; any other standalone link or list-row link adds the `tap-target` class.
