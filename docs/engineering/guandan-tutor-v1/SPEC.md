# Guandan Tutor v1 spec

Status: draft, waiting for owner approval together with DESIGN.md.

## Problem Statement

Guandan (掼蛋) is very popular in China, but a complete beginner has trouble learning it. The rules are spread across forum posts and videos, mostly in Chinese only. Terms such as 级牌, 逢人配, 进贡 and 接风 are not explained in a single place. Rules also vary by region. English speakers, and Chinese speakers who have never played, lack a short, trustworthy place to learn the game from zero in their own language.

## Solution

A small, free, static web app in Simplified Chinese and English. The user can switch language at any time, and every screen and every lesson is fully translated. It contains:

1. **Lessons**: about 9 short ordered lessons that take a beginner from "what is the table" to "how do tribute and winning the match work". Card examples are drawn visually, with tips and a few multiple-choice quiz questions per lesson.
2. **Practice drill**: endless generated "can this play beat the one on the table?" questions. A rules engine checks each answer and explains it.
3. **Glossary**: every Guandan term with its English name, Chinese name and a one-line definition.

The app teaches one canonical ruleset ([RULES.md](./RULES.md)). It does not include a playable game against bots in v1.

## User Stories

Language
1. As a first-time visitor whose browser is set to Chinese, I want the app to open in Simplified Chinese, so that I can start reading without looking for a switch.
2. As a first-time visitor with any other browser language, I want the app to open in English, so that I get a language I am likely to read.
3. As any user, I want a clearly visible language switch (中文 / English) on every page, so that I can change language at any moment.
4. As a user who switched language, I want the page I am on to re-render in the new language without losing my place, so that switching is painless.
5. As a returning user, I want my language choice remembered, so that I don't have to switch again on each visit.
6. As a bilingual learner, I want the Chinese term shown next to the English term in English mode (for example "Wild card (逢人配)"), so that I can talk with Chinese players.
7. As a screen reader user, I want the page language attribute and card labels to match the selected language, so that content is read with the right voice.

Lessons
8. As a beginner, I want a home page that says in one sentence what Guandan is and has a single "Start learning" button, so that I know where to begin.
9. As a beginner, I want an ordered list of lessons with short summaries, so that I can see the whole path and jump to any lesson.
10. As a beginner, I want each lesson to be short (readable in about 3 minutes), so that I can learn in small steps.
11. As a beginner, I want to learn the seating and teams with a simple table diagram, so that I understand partners sit opposite each other.
12. As a beginner, I want to see the card strength order drawn as real-looking cards, so that I can recognize it at the table.
13. As a beginner, I want the level card and the wild card explained with examples at different levels, so that I understand why "the strongest card changes every deal".
14. As a beginner, I want every combination (single, pair, triple, full house, straight, tube, plate) shown with valid and invalid examples, so that I can tell what is legal.
15. As a beginner, I want bombs and their order explained visually, so that I know what beats what.
16. As a beginner, I want a walkthrough of one trick (lead, follow, pass, partner takes the lead), so that I understand the flow of play.
17. As a beginner, I want to learn how finishing order turns into level-ups, so that I understand the goal of a deal.
18. As a beginner, I want tribute, return tribute and resisting tribute explained, so that the start of the second deal doesn't confuse me.
19. As a beginner, I want to know how the match is won at level A, so that I know when the game ends.
20. As a beginner, I want "Previous" and "Next" buttons at the end of each lesson, so that I can move through the course in order.
21. As a beginner, I want short tip boxes for common beginner mistakes, so that I avoid them.
22. As a beginner, I want a few multiple-choice questions in a lesson that show right or wrong and an explanation when I answer, so that I can check my understanding.
23. As a beginner, I want to retry a quiz question, so that I can learn from mistakes.

Practice
24. As a learner who finished the combination lessons, I want a practice page that shows "on the table" and "your play" and asks "Can it beat it?", so that I can drill the comparison rules.
25. As a learner, I want the current level shown in each practice question, so that I can judge level cards and wild cards correctly.
26. As a learner, I want an explanation after each answer naming both combinations and the reason (for example "different type", "bombs beat everything"), so that I learn the rule and not just the answer.
27. As a learner, I want a running count of correct answers in the current session, so that I can see progress.
28. As a learner, I want questions to include wild cards and bombs sometimes, so that I practice the tricky cases.

Glossary
29. As a learner, I want a glossary page listing every term in both languages with a short definition, so that I can look up a word I heard at the table.

General
30. As a beginner, I want the app to look cute and friendly, with a little mascot cheering me on, so that learning feels fun instead of intimidating.
31. As a phone user on a mobile connection, I want the app to load in a couple of seconds and then work instantly, so that I can learn anywhere.
32. As a phone user, I want the app to be fully usable on a 360px wide screen, so that I can learn on my phone.
33. As a desktop user, I want comfortable reading width and readable card sizes, so that it doesn't look stretched.
34. As a keyboard user, I want every control to be reachable and visibly focused, so that I can use the app without a mouse.
35. As a user, I want a sensible page for unknown links, so that a bad URL doesn't leave me on a blank screen.
36. As the owner, I want the app to be a static site that any static host can serve, so that hosting is free and simple.
37. As the owner, I want a build that fails if any text is missing a translation, so that full bilingual support can't regress.
38. As the owner, I want every card example labelled with a combination to be checked automatically against the rules, so that lessons never teach a wrong example.

## Implementation Decisions

- Static single-page app: Vite, React, TypeScript (strict), hash routing, no backend (ADR 0001).
- Two locales, `en` and `zh` (Simplified Chinese, `<html lang="zh-CN">`). Every user-visible string is a typed `Localized` value with both languages, kept next to its structure (ADR 0002). There is no i18n library. A missing translation fails typecheck. A test fails when a `zh` string has no CJK character or any string is empty.
- Initial locale: saved choice in `localStorage`, otherwise the first `navigator.languages` entry starting with `zh` gives `zh`, otherwise `en`.
- Modules: an i18n core (locale state, detection, persistence, resolving `Localized`); a card model (card codes, parsing, localized card names); a pure **rules engine** (classify a set of cards into all valid combinations at a level, decide whether one combination beats another); card UI components; a lesson renderer for a small set of content block kinds; a practice drill; and pages plus app shell.
- Lesson content is typed data: a lesson is an id, title, summary and an ordered list of blocks (`text`, `heading`, `list`, `tip`, `cards`, `seating`, `quiz`). The lesson list and order are fixed in one registry.
- The rules engine implements [RULES.md](./RULES.md) exactly, and the lesson card examples are tested against it.
- Cute pastel visual style from open-source libraries rather than a home-made UI kit: daisyUI 5 on Tailwind CSS 4 for components and theme, react-kawaii for the mascot (the `Cat`, named 咪咪 / Mimi), canvas-confetti for celebrations. All are MIT or ISC licensed.
- Cards are a small in-house component (rank, suit symbol, red or black, wild-card badge) styled with daisyUI, because no open-source deck fits the cute style, the phone budget and Guandan's wild-card marker.
- Phone-first loading budget: under 150 KB gzipped JS, no web fonts, no image files, checked automatically on every build.
- No progress tracking, accounts, analytics or sound in v1.

## Testing Decisions

- Good tests check external behavior through public interfaces: engine function results, rendered text and roles in the DOM, and real browser flows. They don't check internal state or component structure.
- **Rules engine:** table-driven unit tests (Vitest) through `classify` and `beats` only, covering every row of RULES.md, including wild cards and edge sequences (A-low, A-high, no wrap).
- **Content:** data tests over the lesson registry and glossary: every `Localized` string is non-empty in both languages; every `zh` string contains CJK; every card code parses; every `cards` block with a `combo` label classifies as that combo; every quiz `answer` index is in range.
- **UI:** React Testing Library tests at page level: the language switch re-renders and persists, quizzes give feedback, and the practice drill grades answers.
- **End to end:** Playwright against the production build. Smoke test plus full flows in both languages, at a 360px phone and a 1280px desktop viewport.
- This is a new repo with no earlier tests to follow. Ticket 01 sets the conventions.

## Out of Scope

- Playing a full game against computer players or other people.
- Accounts, cloud sync, saved lesson progress, leaderboards, analytics.
- Traditional Chinese or any third language (the design allows adding one later).
- Regional rule variants, scoring variants, and the "three failed attempts at A" rule.
- Strategy coaching beyond short beginner tips.
- Hosting, domain and deployment setup (the build output is a static folder; the owner chooses the host).

## Further Notes

- Rule correctness matters most: the rules reference was written from widely used standard rules. The owner, or a native Guandan player, should skim RULES.md before content is written, because it is cheap to change now and expensive after 9 lessons are written.
- Chinese copy should be written natively, not machine-translated word for word. Content tickets ask the writer to author both languages and use the glossary terms.
