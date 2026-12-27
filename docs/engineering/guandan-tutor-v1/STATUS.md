# guandan-tutor-v1

- phase: approval (design and draft tickets written; waiting for owner approval of DESIGN.md and the ticket breakdown)
- track: large (new product, several subsystems: rules engine, i18n, content, UI). Arena skipped: the shape is not contested.
- base branch: main @ 01400c2
- design branch: guandan-tutor-design (worktree /Users/junlinliu/orca/workspaces/guandan-tutor/perch)
- integration branch: engineer/guandan-tutor-v1 (not created yet; created at implementation start)
- integration worktree: (not created yet)

## Artifacts

- SPEC.md - requirements and user stories
- RULES.md - canonical ruleset the engine and lessons must follow
- DESIGN.md - architecture, interfaces, testing, owner decisions
- tickets/01..11 - implementation tickets (draft until approval)
- /GLOSSARY.md, /docs/adr/0001, /docs/adr/0002

## Design approval

| date | approver | DESIGN.md sha256 | note |
| --- | --- | --- | --- |
| - | pending | 690e5dae71c4e03e4e38cfa2def7a12d14b3c55cfa0bf73509a213214f8227d2 | hash of the version submitted for review |

## Parallel plan

- Wave 1: 01
- Wave 2 (after 01): 02, 03, 04, 08, 09, 10
- Wave 3: 05 (after 03, 04), 06 (after 02, 03, 04), 07 (after 04)
- Wave 4: 11 (after all)

Write scopes within each wave are disjoint (checked).

## Tickets

| id | title | status | worker branch | merge commit |
| --- | --- | --- | --- | --- |
| 01 | Foundation - scaffold, tooling, shared contracts, i18n core | ready | - | - |
| 02 | Rules engine | blocked | - | - |
| 03 | Card components | blocked | - | - |
| 04 | App shell - header, language switch, home, not-found | blocked | - | - |
| 05 | Lesson view | blocked | - | - |
| 06 | Practice drill | blocked | - | - |
| 07 | Glossary | blocked | - | - |
| 08 | Content - lessons 1-3 | blocked | - | - |
| 09 | Content - lessons 4-5 | blocked | - | - |
| 10 | Content - lessons 6-9 | blocked | - | - |
| 11 | Acceptance and polish | blocked | - | - |

status: blocked | ready | in-progress | merged | failed

## Blockers and decisions

- 2026-12-26: Requirements interview not run live (dispatched worker, owner not reachable in-session). Defaults chosen and listed under "Owner decisions" in DESIGN.md; the owner confirms or changes them at design approval.
- 2026-12-26: Ruleset pinned in RULES.md; a native player should skim it before content tickets 08-10 start.
