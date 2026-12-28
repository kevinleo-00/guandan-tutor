import { describe, expect, it } from 'vitest';

// Vite turns `global.css?raw` into an empty string. The app tsconfig has no Node types, so this
// one read is suppressed rather than pulling Node into the DOM program.
// @ts-expect-error node:fs is available to Vitest, not to the app typecheck types list.
const { readFileSync } = await import('node:fs');

describe('global css', () => {
  it('keeps anchored and focused content clear of the sticky header', () => {
    const cwd = (globalThis as unknown as { process: { cwd(): string } }).process.cwd();
    const css = readFileSync(`${cwd}/src/styles/global.css`, 'utf8');
    expect(css).toMatch(/scroll-padding-top:\s*var\(--header-height\)/);
    // Header controls sit inside the padded band. A negative margin keeps focusing them
    // (the language switch, the nav) from scrolling the page back to the top.
    expect(css).toMatch(
      /header a,\s*header button \{\s*scroll-margin-top:\s*calc\(-1 \* var\(--header-height\)\);\s*\}/,
    );
  });
});
