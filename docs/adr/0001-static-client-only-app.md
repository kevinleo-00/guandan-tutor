# Static, client-only app with no backend

Status: accepted (2026-12-27, design approval)

Guandan Tutor ships as a static single-page app (Vite + React + TypeScript) with hash routing and no server, accounts or database. All teaching content is bundled at build time and the only state kept is the chosen language in `localStorage`. We chose this because the product is read-mostly teaching content plus small client-side quizzes, so a backend would add hosting, security and operations cost with no user benefit. It deploys to any static host. A content framework (Astro) was the main alternative; it lost because nearly every page needs the same interactive React pieces (card rendering, quizzes, language switch), and a single SPA keeps one way of doing things.

Consequences: progress tracking across devices, sharing, and multiplayer would all need a backend and a new ADR.
