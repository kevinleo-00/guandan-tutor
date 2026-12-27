# Translations live next to each other in typed `Localized` values

Status: accepted (2026-12-27, design approval)

Every user-visible string, both UI text and lesson content, is written as a `Localized` value `{ en: string; zh: string }` in TypeScript, kept beside the structure it belongs to. There are no per-language JSON catalogs and no i18n library. We chose this because the owner requires full Chinese and English coverage. With this shape, a missing translation is a type error, and a lesson's structure (card examples, quiz answers) is written once, so the two languages can't drift apart. We rejected `react-i18next` with per-locale JSON files: key-based catalogs let one language silently miss keys and force card examples and quiz answers to be duplicated or kept apart from their text.

Consequences: adding a third language means adding a key to the `Locale` union and fixing every type error, which is intended. Non-developer translators edit TypeScript files, which is acceptable for a two-language, developer-maintained app.
