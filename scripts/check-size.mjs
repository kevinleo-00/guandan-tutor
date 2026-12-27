// Phone loading budget (DESIGN.md): gzipped JS and CSS totals in dist/ must stay under budget.
// Usage: node scripts/check-size.mjs [distDir]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET_KB = { js: 150, css: 30 };
const dir = process.argv[2] ?? 'dist';

function* walk(path) {
  for (const name of readdirSync(path)) {
    const full = join(path, name);
    if (statSync(full).isDirectory()) yield* walk(full);
    else yield full;
  }
}

let files;
try {
  files = [...walk(dir)];
} catch {
  console.error(`size: ${dir}/ not found. Run "npm run build" first.`);
  process.exit(1);
}

const totals = { js: 0, css: 0 };
for (const file of files) {
  const kind = { '.js': 'js', '.mjs': 'js', '.css': 'css' }[extname(file)];
  if (!kind) continue;
  const bytes = gzipSync(readFileSync(file), { level: 9 }).length;
  totals[kind] += bytes;
  console.log(`  ${(bytes / 1024).toFixed(1).padStart(7)} KB gz  ${relative(dir, file)}`);
}

let failed = false;
for (const kind of ['js', 'css']) {
  const kb = totals[kind] / 1024;
  const ok = kb < BUDGET_KB[kind];
  failed ||= !ok;
  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ${kind.toUpperCase().padEnd(3)} ${kb.toFixed(1)} KB gzipped (budget: under ${BUDGET_KB[kind]} KB)`,
  );
}
process.exit(failed ? 1 : 0);
