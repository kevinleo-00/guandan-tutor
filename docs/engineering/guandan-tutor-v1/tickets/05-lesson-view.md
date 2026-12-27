# 05: Lesson view - render lesson blocks, quizzes and previous/next

**What to build:** The lesson page a beginner reads. It renders every content block kind (heading, text, list, tip, seating diagram, card examples, quiz) in the current language. Quizzes give immediate right or wrong feedback with an explanation and can be retried. Previous and next buttons move through the course, and an unknown lesson id shows the not-found page.

**Blocked by:** 01, 03, 04 (the e2e test uses the header language switch)

**Design sections:** Interfaces and data models (content, router); State ownership and invariants (quiz state); Failure handling and recovery (unknown lesson); Testing strategy (UI, e2e).

**Write scope:** `src/components/lesson/**`, `src/pages/LessonPage.tsx` (+ `LessonPage.test.tsx`), `e2e/lesson.spec.ts`

**Verify:**
- `npm run typecheck && npm test -- src/components/lesson src/pages/LessonPage && npm run build && npx playwright test e2e/lesson.spec.ts`

**Status:** ready-for-agent

- [ ] `<LessonBody blocks>` renders each `Block` kind. `tip` is a visually distinct callout. `cards` uses `<CardRow>` with the block's `level` and caption, and an `'invalid'` label shows a clear "Not allowed" / "不合法" marker. `seating` draws a 4-seat table (You, partner opposite, two opponents) with localized labels and team colors.
- [ ] `<Quiz>`: question, optional cards, options as a radio group, "Check" / "提交", then correct or incorrect state with the explanation and a "Try again" / "再试一次" control. Keyboard accessible, and feedback is announced with `aria-live`. State resets when the lesson changes.
- [ ] Lesson page: lesson number and title, blocks, previous/next links with lesson titles (none before the first or after the last; the last lesson links to Practice instead). It scrolls to the top on lesson change. An unknown id renders `NotFoundPage`.
- [ ] Cute touches per DESIGN.md "Visual style": built from daisyUI components (`chat` bubble from Mimi `calm` for tips, `radio` and `btn` for quizzes, `alert` for feedback, `progress` for position in the course). Quiz feedback shows Mimi `cheer` or `oops` with encouraging copy. When every quiz in a lesson is answered correctly, `celebrate()` fires and a daisyUI `toast` says "Lesson complete!" / "本课完成！". No animation under reduced motion.
- [ ] All new UI strings live in `src/components/lesson/strings.ts` as `Localized` values.
- [ ] Component tests use a fixture lesson containing every block kind, in both locales: quiz right and wrong paths, retry, invalid-card marker, prev/next at both ends.
- [ ] `e2e/lesson.spec.ts`: open lesson 1 from the home page, go next to lesson 2, switch language mid-lesson and confirm the same lesson re-renders in the other language.
- [ ] `document.title`: `LessonPage` (the lesson title) calls `useDocumentTitle(...)` from ticket 04 with a localized page title (ticket 04 owns the hook and the suffix).
- [ ] Theme colors: `primary`, `secondary` and `accent` are background-only colors. Text uses the matching `*-content` color or `base-content` (contrast table in STATUS.md).
