# 10: Content - lessons 6-9 (playing a trick, finishing and levels, tribute, winning the match)

**What to build:** The last four lessons, written in both languages: how a trick flows (lead, follow, pass, playing again after a pass, partner takes the lead); how finishing order becomes a level-up; tribute, double tribute, return tribute, resisting tribute and who leads; and how a match is won at A, with a few beginner tips and a pointer to the practice drill. Content only.

**Blocked by:** 01

**Design sections:** Proposed architecture (curriculum rows 6-9); Interfaces and data models (content); State ownership and invariants. Rules source: RULES.md sections A trick, End of a deal, Winning the match, Tribute.

**Write scope:** `src/content/lessons/playing-a-trick.ts`, `src/content/lessons/finishing-and-levels.ts`, `src/content/lessons/tribute.ts`, `src/content/lessons/winning-the-match.ts`

**Verify:**
- `npm run typecheck && npm test -- src/content`

**Status:** ready-for-agent

- [ ] Lesson 6 walks through one example trick step by step (a `list` of plays with `cards` blocks), including a pass followed by a later play and a partner-takes-the-lead case.
- [ ] Lesson 7 covers the +3 / +2 / +1 table, that the next deal is played at the winner's level, and that levels stop at A.
- [ ] Lesson 8 covers single and double tribute, the "no wild card as tribute" rule, return tribute (10 or lower), resisting tribute (both big jokers), and who leads after tribute.
- [ ] Lesson 9 covers the winning condition at A (partner not last), says variants exist without teaching them, gives 3-5 beginner tips, and ends by suggesting the practice drill.
- [ ] Each lesson is about 3 minutes long with at least one `tip` and 2-3 `quiz` blocks with explanations.
- [ ] Every claim matches RULES.md; terms match GLOSSARY.md; Chinese written natively; the Chinese term in parentheses on first use in English.
- [ ] `content.test.ts` passes, and `examples.test.ts` passes if ticket 02 has merged.
- [ ] Card codes: the small joker is `LJ` ("little joker") and the big joker `BJ`; `SJ` is the jack of spades (DESIGN.md amendment, 2026-12-27).
