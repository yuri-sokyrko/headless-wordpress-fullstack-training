// Enforces two First Load JS budgets, computed from the build diagnostics:
//   1. an absolute ceiling per route
//   2. a delta against the committed baseline, which represents `main`
//
// Next 16 removed the `Size` and `First Load JS` columns from `next build`
// output, so there is no table left to parse. The numbers still exist — they
// are the per-route chunk lists in `.next/diagnostics/route-bundle-stats.json`
// (Turbopack, the Next 16 default, does not write `app-build-manifest.json` at
// all) — and this script gzips them itself.
// Key Concept 6 is the argument for doing it this way and the honest cost.
//
// Usage:
//   node scripts/check-bundle-budget.mjs                  # reads ./.next
//   node scripts/check-bundle-budget.mjs --dist .next     # explicit dist dir
//   node scripts/check-bundle-budget.mjs --write-baseline # regenerate, on `main` ONLY
import { gzipSync } from 'node:zlib';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const BASELINE = join(HERE, 'bundle-baseline.json');

// THE TWO THRESHOLDS. Raising either is a dedicated pull request whose only
// content is the new number plus the docs/perf-baseline.md row saying why.
// Key Concept 8. Do NOT edit these to make a red check green.
const CEILING_KB = 180;
const DELTA_KB = 10;

/** Exit non-zero with something a human can act on. Never exit 0 on confusion. */
function die(message) {
  console.error(`\ncheck-bundle-budget: ${message}\n`);
  process.exit(1);
}

function distDir() {
  const at = process.argv.indexOf('--dist');

  if (at === -1) return join(HERE, '..', '.next');
  if (process.argv[at + 1] === undefined) die('--dist needs a directory path');

  return process.argv[at + 1];
}

function readManifest(dist, name) {
  const path = join(dist, name);

  if (!existsSync(path)) {
    die(
      `no ${name} at ${path}.\n` +
        '  Run `npm run build` first. In CI, build in the step before this one.\n' +
        '  Failing loudly rather than reporting a green check on no data.'
    );
  }

  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return die(`${name} is not readable JSON. Delete .next and rebuild.`);
  }
}

/** Gzip a chunk once, cached, because routes share most of their chunks. */
const gzipCache = new Map();

function gzippedBytes(dist, file) {
  if (gzipCache.has(file)) return gzipCache.get(file);

  const path = join(dist, file);

  if (!existsSync(path)) {
    die(
      `the manifest lists ${file} but it is not on disk at ${path}.\n` +
        '  A partial build, or a manifest format this script does not understand.'
    );
  }

  // gzip, not raw bytes: gzip is what crosses the network, and the 180 kB
  // budget is a gzip number. Level 9 rather than the default, so the figure
  // does not drift when Node changes its default.
  const bytes = gzipSync(readFileSync(path), { level: 9 }).length;

  gzipCache.set(file, bytes);

  return bytes;
}

/**
 * Build the per-route table.
 *
 * `route-bundle-stats.json` is an array of `{ route, firstLoadChunkPaths }`. The
 * route is already URL-shaped (`/[locale]/incidents/[slug]`) and the chunk list
 * already includes the shared root chunks, so nothing is stitched together here.
 * Chunk paths are relative to the project root (`.next/static/chunks/x.js`), not
 * to the dist directory.
 */
function computeRoutes(dist) {
  const stats = readManifest(dist, 'diagnostics/route-bundle-stats.json');
  const root = dirname(dist);

  if (!Array.isArray(stats)) {
    die('route-bundle-stats.json is not an array. The diagnostics format changed.');
  }

  const routes = new Map();

  for (const entry of stats) {
    if (typeof entry?.route !== 'string' || !Array.isArray(entry.firstLoadChunkPaths)) {
      die('route-bundle-stats.json has an entry without `route` or `firstLoadChunkPaths`.');
    }

    // A Set, because a chunk must be paid for once. Double-counting here is
    // exactly the "quietly wrong number" Key Concept 6 warns about.
    const files = new Set(entry.firstLoadChunkPaths.filter((f) => f.endsWith('.js')));

    let bytes = 0;

    for (const file of files) bytes += gzippedBytes(root, file);

    routes.set(entry.route, bytes / 1024);
  }

  if (routes.size === 0) {
    die(
      'route-bundle-stats.json parsed but produced ZERO routes.\n' +
        '  Either the build produced no app routes, or the format changed.'
    );
  }

  return routes;
}

const routes = computeRoutes(distDir());

if (process.argv.includes('--write-baseline')) {
  const payload = {
    recordedAt: new Date().toISOString().slice(0, 10),
    note: 'Regenerate on `main` only, in a PR of its own. See docs/perf-baseline.md.',
    ceilingKb: CEILING_KB,
    deltaKb: DELTA_KB,
    routes: Object.fromEntries(
      [...routes]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([r, kb]) => [r, Number(kb.toFixed(1))])
    ),
  };

  writeFileSync(BASELINE, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(`wrote ${BASELINE} — ${routes.size} routes`);
  process.exit(0);
}

let baseline;

try {
  baseline = JSON.parse(readFileSync(BASELINE, 'utf8'));
} catch {
  die(
    `no readable baseline at ${BASELINE}.\n  On \`main\`, run with --write-baseline and commit it.`
  );
}

if (typeof baseline.routes !== 'object' || baseline.routes === null) {
  die('the baseline has no `routes` object. Regenerate it with --write-baseline on `main`.');
}

const failures = [];
const rows = [];

for (const [route, kb] of [...routes].sort(([a], [b]) => a.localeCompare(b))) {
  const before = baseline.routes[route];
  const delta = typeof before === 'number' ? kb - before : null;

  rows.push([
    route,
    `${kb.toFixed(1)} kB`,
    typeof before === 'number' ? `${before.toFixed(1)} kB` : 'NEW',
    // Round FIRST, then sign. The baseline stores one decimal, so an unchanged
    // route can compute a delta of -0.004 and print `-0.0 kB` — five minutes of
    // wondering what shrank, over four bytes of rounding.
    delta === null
      ? '—'
      : `${Math.abs(delta) < 0.05 ? '+' : delta > 0 ? '+' : '-'}${Math.abs(delta).toFixed(1)} kB`,
  ]);

  if (kb > CEILING_KB) {
    failures.push(`${route}: ${kb.toFixed(1)} kB exceeds the ${CEILING_KB} kB ceiling`);
  }

  if (delta !== null && delta > DELTA_KB) {
    failures.push(
      `${route}: +${delta.toFixed(1)} kB against the baseline, over the ${DELTA_KB} kB delta limit`
    );
  }
}

// A route the baseline knows about and the build does not. Legitimate when a
// route was deleted — and then the baseline is regenerated in the SAME pull
// request, which is the point. Silence here would hide a renamed route.
for (const route of Object.keys(baseline.routes)) {
  if (!routes.has(route)) {
    failures.push(
      `${route}: in the baseline, absent from this build. Deleted? Regenerate the baseline.`
    );
  }
}

const widths = [0, 1, 2, 3].map((i) => Math.max(...rows.map((r) => r[i].length)));

console.log('');
for (const row of rows) {
  console.log(row.map((cell, i) => cell.padEnd(widths[i])).join('  '));
}
console.log(`\nceiling ${CEILING_KB} kB · delta ${DELTA_KB} kB · baseline ${baseline.recordedAt}`);

if (failures.length > 0) {
  console.error(`\n${failures.length} budget failure(s):`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error(
    '\nTo ship past this deliberately: raise the threshold IN THIS PULL REQUEST,\n' +
      'in docs/perf-baseline.md, with the reason. Never by disabling the step.\n'
  );
  process.exit(1);
}

console.log('\nall routes within budget');
