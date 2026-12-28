# guandan-tutor-v1

- phase: tickets (design and ticket breakdown approved; ready for implementation, starting with ticket 01)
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
| - | pending | 690e5dae71c4e03e4e38cfa2def7a12d14b3c55cfa0bf73509a213214f8227d2 | hash of the version submitted for review (round 1: annotated) |
| - | pending | 03ddfbae46912ab4b362db6aa9281797ab823fdcc922665908a69bc91094ea1d | round 2: added cute visual style and mascot, phone loading budget (annotated) |
| 2026-12-27 | owner (Plannotator gate) | 41d874a47ef85f0bc1533c0d0bf690a1dacd5a3b5ae9392324bccc2dfce6a065 | round 3 APPROVED: design, spec, rules and all 11 tickets reviewed together |
| 2026-12-27 | manager (ticket 01 review) | 7363305b000fbb8ef867587ec8d0604ca41b7831272a21c442cf939608de4e41 | amendment after ticket 01: small joker code `LJ` (not `SJ`), `ComboType` defined in `src/cards` and re-exported by `src/rules`, `document.title` owner named, error boundary above `LocaleProvider` |
| 2026-12-27 | manager (ticket 06 review) | 8ce0c9d31a03c1ec8849be92ea400cd70c766eda25c17a64d8e2346e6bd83266 | amendment after ticket 06: `DrillQuestion.wildAs` names what each wild card in the play stands for |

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
- 2026-12-27: Owner review round 1 (Plannotator) asked for a cute UI and whether phones load it easily. Added Visual style (pastel, rounded, egg mascot 蛋蛋 / Dandan, gentle motion) and a Phone loading budget (150 KB gzipped JS, no web fonts, size check in CI, Lighthouse >= 90) to DESIGN.md and SPEC.md; updated tickets 01, 03, 04, 05, 06, 11. Mascot component owned by ticket 01 so parallel tickets can use it.
- 2026-12-27: Owner review round 2 asked to use open-source UI instead of reinventing. Switched to Tailwind CSS 4 + daisyUI 5 (custom theme based on cupcake), react-kawaii Cat as mascot 咪咪 / Mimi (replacing the custom egg), canvas-confetti; ADR 0003. Cards stay in-house (no open-source deck fits the style, budget and wild-card marker). CSS budget raised to 30 KB gzipped. Updated tickets 01, 03, 04, 05, 06, 07.
- 2026-12-27: Owner approved round 3 in Plannotator (DESIGN.md sha256 41d874a4...). The DESIGN.md header still says "waiting for owner approval"; left untouched so the approved hash stays valid. ADRs 0001-0003 marked accepted.
- 2026-12-27: Ticket 01 review, interface amendments accepted by the manager (DESIGN.md amended, new sha256 in the approval table above):
  - The small joker's card code is `LJ` ("little joker"); the big joker stays `BJ`. The design's `SJ` collided with the jack of spades (`S` + `J`), so the jack of spades could not be written. L and B are not suit letters. Tickets 03, 06 and 08-10 note this.
  - `ComboType` is defined in `src/cards` because content types need it before the rules engine exists. `src/rules` must `export type { ComboType } from '../cards'` and never redeclare it (ticket 02 notes this).
  - `document.title`: ticket 04 owns a `useDocumentTitle(title: Localized)` hook and the suffix; tickets 05, 06 and 07 call it on their pages.
  - The error boundary wraps `LocaleProvider` in `main.tsx`; `App.tsx` renders only `<Layout><Page/></Layout>`.
  - SPEC wording: `zh` if the first `navigator.languages` entry starts with `zh`.
- 2026-12-27: Touch targets: buttons and `.btn` are 44px everywhere; links get 44px only inside `<nav>` or with the `tap-target` class, so links in running text stay inline.
- 2026-12-27: Content checking scope (ticket 02 review): `src/content/examples.test.ts` machine-checks only the `combo` labels on `cards` blocks (and that quiz card codes are valid). Claims inside quizzes about which play beats which are not machine-checked and still need human review.

## Theme contrast (WCAG AA, ticket 01)

Computed from the `guandan` theme in `src/styles/global.css` (OKLCH converted to sRGB, WCAG 2 relative luminance). AA needs 4.5:1 for normal text.

| Text | Background | Ratio |
| --- | --- | --- |
| base-content | base-100 | 13.27:1 |
| base-content | base-200 | 12.14:1 |
| base-content | base-300 | 10.58:1 |
| primary-content | primary (mint) | 8.99:1 |
| secondary-content | secondary (peach) | 8.66:1 |
| accent-content | accent (lavender) | 9.35:1 |
| neutral-content | neutral | 11.00:1 |
| info-content | info (sky blue) | 8.99:1 |
| success-content | success | 9.00:1 |
| warning-content | warning | 9.60:1 |
| error-content | error | 7.33:1 |
| info-content (focus ring) | base-100 | 13.01:1 |

For tickets 03-07: `primary`, `secondary` and `accent` are pastel background-only colors (1.41-1.45:1 on base-100). Never use them as text or icon colors on the page background; text uses the matching `*-content` color or `base-content`.
