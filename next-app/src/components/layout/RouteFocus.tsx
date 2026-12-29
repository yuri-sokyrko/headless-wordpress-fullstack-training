'use client';

// `next/navigation`, NOT `@/lib/i18n/navigation`. Its usePathname strips
// the locale prefix, so `/en/incidents` and `/de/incidents` both read as
// `/incidents` — and a locale switch IS a navigation that should move focus.
// Lesson 20.3 warns against mixing the two imports; this is the one component
// that needs the raw path, and the reason is written here so the next reader
// does not "fix" it.
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/**
 * Moves focus into <main> after a client-side navigation. Discharges the debt
 * Lesson 11.4 Key Concept 7 named with this lesson's number.
 *
 * Three conditions, all of which must hold (Lesson 22.2 §5):
 *   1. the pathname actually changed  — a ?q= push is not a navigation
 *   2. this is not the first render   — never steal focus on load
 *   3. it was not a popstate         — back and forward are the user's own
 *
 * It ANNOUNCES NOTHING. Next's App Router already injects a route announcer
 * that reads the new <title>; a second announcement here would say it twice
 * (Lesson 22.2 §7).
 */
export function RouteFocus() {
  const pathname = usePathname();
  const previous = useRef<string | null>(null);
  const fromHistory = useRef(false);

  useEffect(() => {
    function onPopState() {
      fromHistory.current = true;
    }

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const from = previous.current;
    previous.current = pathname;

    // Condition 2: the first effect run records the entry path and returns.
    if (from === null) return;

    // Condition 1 again, at the ref level: Strict Mode re-runs this effect on
    // mount with the same pathname, and without this it focuses <main> on load.
    if (from === pathname) return;

    // Condition 3, and reset the flag either way — a popstate followed by a
    // link click must not inherit the exemption.
    if (fromHistory.current) {
      fromHistory.current = false;
      return;
    }

    // The one element guaranteed on every route, and it already carries
    // tabIndex={-1} for the skip link. focus() triggers a scroll-into-view that
    // honours the scroll-padding-top Lesson 22.1 set, so <main> does not land
    // under the header.
    document.getElementById('main')?.focus();
  }, [pathname]);

  return null;
}
