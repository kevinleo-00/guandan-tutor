# 12: Official rules - align lessons and glossary with the amended RULES.md

**What to build:** A beginner reading lessons 7-9 or the glossary learns exactly what China's official competition rules say (《竞技掼蛋竞赛规则（试行）》, see the RULES.md header): what 双下 means when one team finishes first and second, double tribute with equal cards, the return-tribute fallback, that a last player still pays tribute to a first-out partner, and how the match is won when both teams are at A. Content only: the rules engine and the practice drill already match the official rules.

**Blocked by:** None (can start immediately). Ticket 12 touches no file that open PRs #9 (lesson view) and #10 (practice drill) change, so it doesn't have to wait for them. If it is picked up after #9 merges, the worker can also check the new quizzes in the running lesson view, which is recommended.

**Design sections:** RULES.md sections End of a deal, Winning the match, Tribute, Straight flush (amended 2026-12-27); DESIGN.md Interfaces and data models (content); State ownership and invariants (content invariants).

**Write scope:**
- `src/content/lessons/finishing-and-levels.ts`
- `src/content/lessons/tribute.ts`
- `src/content/lessons/winning-the-match.ts`
- `src/content/lessons/play-and-scoring.test.ts` (only if its expectations name the changed text or quiz count)
- `GLOSSARY.md` and `src/content/glossary.ts` (they must change together: `src/content/glossary.test.ts` checks that every term in GLOSSARY.md matches the app glossary), and that test only if needed

**Verify:**
- `npm run typecheck && npm test -- src/content && npm run lint`
- `npm run check`

**Status:** ready-for-agent

## Audit: where each amended rule is taught or used

| Place | Result |
| --- | --- |
| Lesson 1 `table-and-teams` | No change. Seating, counterclockwise play and the goal match the official rules. |
| Lesson 2 `cards-and-strength` | No change. The strength order matches Art. 4.1.1. |
| Lesson 3 `level-and-wild-cards` | No change. Level card and wild card match Art. 2.14 (the wild card rule) and Art. 5.1, with the wild card's placement in Art. 5.2. |
| Lesson 4 `combinations` | No change. The combinations match Art. 3. The everyday names 三带二 and 钢板 stay; the official names go in the glossary. |
| Lesson 5 `bombs` | No change. The straight flush definition and the bomb order match Art. 3.9 and Art. 4.2. |
| Lesson 6 `playing-a-trick` | No change. Partner takes the lead matches Art. 9. |
| Lesson 7 `finishing-and-levels` | **Change:** the deal-end paragraph must say the two players left are 双下, not ranked third and last. |
| Lesson 8 `tribute` | **Changes:** the partner case, the 双下 wording, double tribute with equal cards, the return fallback and edge cases, and who leads. Two `zh` strings contradict R5 (双下 players are unranked) and must be fixed: line 15 "双下时，末游的搭档也要进贡" (there is no 末游 under 双下), and line 90 "双下之后，由贡牌大的那个人首出。" (wrong term and incomplete leader rule). |
| Lesson 9 `winning-the-match` | **Changes:** add the both-teams-at-A case; state that the official rules have no limit on tries at A. |
| `src/content/glossary.ts` | **Changes:** the double tribute entry, a new 双下 (both down) entry, official names on the finishing entries, the return tribute fallback. The `last` entry definition contradicts R5 in both languages ("The player still holding cards when the deal ends." / "一局结束时手里还剩牌的人。"): under 双下 two players still hold cards and neither is last. |
| `GLOSSARY.md` | **Changes:** the same entries as glossary.ts. The proposed text is in PR #11's description (the GLOSSARY.md diff in the collapsed section). |
| Rules engine `src/rules` | No change. It never models tribute, finishing or levels. It already reads a natural same-suit run only as a straight flush, and a wild-filled run as either a straight or a straight flush, which matches the amended RULES.md "Straight flush" section and its tests. |
| Practice drill `src/features/practice` (PR #10) | No change. It only asks "can it beat?" through `compare`. Its generator deliberately avoids accidental natural straight flushes, which matches the straight flush rule. |

## Acceptance criteria

Lesson 7 `finishing-and-levels`
- [ ] The deal-end paragraph (currently "the other two do not play on") adds, in both languages, that the two players still holding cards are together 双下 (both down): they are not ranked third and last, and both pay tribute next deal.

Lesson 8 `tribute`
- [ ] The intro text says that from the second deal the last player pays tribute even when they are the first-out player's partner (they pay their own partner). The "In a double tribute, their partner pays too" sentence now says: when one team went first and second, both 双下 players pay. The `zh` string at line 15, "双下时，末游的搭档也要进贡", is rewritten the same way (for example "如果对方拿了头游和二游，我方两人都是双下，两个人都要进贡"), because there is no 末游 under 双下.
- [ ] The double tribute section: the `zh` heading becomes 双贡 (the `en` heading stays "Double tribute"). The text replaces "finished third and last" with "the other team went out first and second (双下)". It adds: with equal tribute cards, each payer gives to the winner just before them in turn order (clockwise, their 上家).
- [ ] The return tribute text adds: if every card in your hand is above 10, return your smallest card. It may add the app's reading of the edge cases from RULES.md: any card whose face rank is 10 or lower may be returned, including a level card and the wild card, and in a double tribute each return follows the same rule.
- [ ] The who-leads double tribute item (line 89-90) is rewritten in both languages to the official rule (Art. 10.3), worded as 双贡: the player who paid the first-out player leads. With unequal cards that is whoever gave the stronger card; with equal cards it is the player sitting just after the first-out player. The current `zh` "双下之后，由贡牌大的那个人首出。" becomes, for example, "双贡之后，由给头游进贡的人首出：贡牌不一样大时就是贡牌大的那个人；一样大时是头游的下家。"
- [ ] The resisting-tribute text and its quiz stay as they are. They already match Art. 10.4: one payer alone in single tribute, the two payers together in double tribute.
- [ ] New quiz: "You went out first and your partner was last. Does your partner pay tribute?" Answer: yes, to you, and you return a card.
- [ ] New quiz: double tribute with two equal cards: who leads? Answer: the player who paid the first-out player (the player just after the first-out player).

Lesson 9 `winning-the-match`
- [ ] Add a short paragraph: when both teams are at A, every deal is played at A, and whichever team gets past A first (first out, partner not last) wins the match.
- [ ] New quiz: both teams at A, the other team set this deal's level, you go out first and your partner third: you win the match.
- [ ] The variants tip states that the official rules have no limit on tries at A; some groups add a "three tries" rule, so agree on house rules first.

Glossary `src/content/glossary.ts`
- [ ] The `double-tribute` entry is renamed to 双贡 / Double tribute, with this definition (one team went first and second; both 双下 players pay; stronger card to first out; equal cards go clockwise).
- [ ] A new `both-down` entry (双下 / Both down) in the finishing and tribute group: the two players of a team still holding cards when the other team went first and second; not ranked against each other; both pay tribute. It goes right after `last` and before `tribute`, in both `glossary.ts` and `GLOSSARY.md`, because `glossary.test.ts` compares the order.
- [ ] The `last` entry definition is reworded in both languages, not just the name. For example: en "The fourth player to finish. When one team goes first and second there is no last: see 双下 (both down)." / zh "第四个出完牌的人。如果同一队拿了头游和二游，就没有末游，另外两人是双下。"
- [ ] The first-out and last entries mention the official names 上游 and 下游.
- [ ] The full-house entry mentions the official name 三带对.
- [ ] The return-tribute entry adds the smallest-card fallback.
- [ ] `GLOSSARY.md` gets the same changes: 三带对 on full house, 上游/下游 on the finishing entry, the reworded meaning of last, a new **Both down / 双下** entry right after the finishing entry and before **Tribute**, double tribute renamed to **Double tribute / 双贡** with the equal-cards rule, and the return tribute fallback.
- [ ] Glossary text matches GLOSSARY.md and RULES.md in both languages, and `src/content/glossary.test.ts` passes.

All
- [ ] Every new or changed string is written natively in both languages, and every claim matches the amended RULES.md.
- [ ] `content.test.ts`, `examples.test.ts` and the lesson tests pass. Each changed lesson keeps 2-3 or more quizzes with explanations.

## Note (not required)

The official rules use other names for some terms the app teaches: 一圈牌 for a trick (一轮), 领出牌 for lead (首出), and 借风出牌 for partner takes the lead (接风). A writer may mention them once in passing, but must not rename terms the app uses.
