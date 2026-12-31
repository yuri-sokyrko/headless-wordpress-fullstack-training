// Vitest `setupFiles` entry. Runs once per test FILE, in whatever environment that
// file asked for.
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll } from 'vitest';

import '@testing-library/jest-dom/vitest';

import { handlers } from './handlers';

/** Exported so a test can call `server.use(...)` for a per-test override. */
export const server = setupServer(...handlers);

beforeAll(() => {
  // 'error', not the default 'warn'. Measured, because the obvious phrasing is
  // wrong: 'error' does not fail the test, it REJECTS the request — so it never
  // leaves this process. Under the default 'warn' MSW passes the request through,
  // and with WordPress actually up on :8080 a "unit" test reads real data and
  // stays green. Containment is what this buys.
  //
  // The corollary, worth knowing before you trust a green run: a subject that
  // CATCHES its own fetch error — which every component does, per Lesson 10.4 —
  // still passes under 'error', with one [MSW] line on stderr. Check 6 in the
  // Verification greps for that line rather than for a non-zero exit code.
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  // Undoes every `server.use()`. Without this, an override leaks into the next
  // test in the file and the next test lies — the same hazard Brain Monkey's
  // tearDown addresses in PHP (Lesson 23.4).
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

// ── jsdom shims for Radix, guarded so `node` files skip them entirely ─────
// Radix primitives touch four browser APIs jsdom does not implement. Without
// these, RENDERING a component that merely CONTAINS a Sheet or a Select throws,
// which looks like a bug in your component. Stubbing them makes a render possible;
// it does not make an OPENED overlay meaningfully testable — that stays in
// Playwright (Key Concept 9).
if (typeof window !== 'undefined') {
  if (window.matchMedia === undefined) {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }),
    });
  }

  if (globalThis.ResizeObserver === undefined) {
    globalThis.ResizeObserver = class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    };
  }

  // defineProperty, not `??=`: `??=` READS the method off the prototype, which
  // @typescript-eslint/unbound-method rejects. `in` guards each one.
  const stubs: Record<string, () => unknown> = {
    hasPointerCapture: () => false,
    releasePointerCapture: () => undefined,
    scrollIntoView: () => undefined,
  };

  for (const [name, value] of Object.entries(stubs)) {
    if (!(name in Element.prototype)) {
      Object.defineProperty(Element.prototype, name, { writable: true, configurable: true, value });
    }
  }
}
