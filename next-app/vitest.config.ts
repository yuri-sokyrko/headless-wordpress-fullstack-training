import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),

      // NEW. `server-only` throws when resolved outside React's `react-server`
      // condition, and a Vitest worker is not one — so importing
      // src/lib/graphql/client.ts would fail at import time, before any test ran.
      // Aliased to an empty module so the guard is inert HERE and intact in the
      // build. Lesson 23.1 §4 states the cost; check 11 below is the counterweight.
      'server-only': fileURLToPath(new URL('./tests/mocks/server-only.ts', import.meta.url)),
    },
  },

  test: {
    // UNCHANGED, and deliberately so. jsdom stays OPT-IN, per file, with a
    // `// @vitest-environment jsdom` docblock. Lesson 12.2 §6's argument survives.
    environment: 'node',

    // CHANGED: was `src/**/*.test.ts` — no `x`. A .tsx test file would not have
    // been collected, the suite would have stayed green, and nothing would have
    // said so. Key Concept 5.
    include: ['src/**/*.test.{ts,tsx}'],

    // NEW: starts the MSW server once per test file and resets handlers between
    // tests. Runs for `node` files too, which costs a few milliseconds and buys
    // one setup path instead of two.
    setupFiles: ['./tests/mocks/server.ts'],

    // next-i18next ships ESM that imports `next/navigation` with no extension.
    // Node's ESM loader cannot resolve that (`next` has no `exports` map), so
    // Vitest must process the package itself and let Vite resolve the import.
    server: { deps: { inline: ['next-i18next'] } },

    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],

      // WIDENED. Lesson 12.2's comment said "Lesson 23.2 widens this when
      // component tests exist". They exist.
      include: [
        'src/lib/**/*.ts',
        'src/types/**/*.ts',
        'src/actions/**/*.ts',
        'src/components/**/*.{ts,tsx}',
      ],

      // CHANGED: `.tsx` tests and the mock directory are not subjects.
      exclude: ['**/*.test.ts', '**/*.test.tsx', 'tests/**', 'src/components/ui/**'],
    },
  },
});
