'use client';
// Renders null. It observes, batches, and sends ONE beacon per page view.
//
// It must never read a request-scoped API: no cookie read, no header read. It
// cannot — it is a Client Component — but the rule is written here because the
// tempting "just tag each beacon with the user" fix means moving that read into
// the root layout, and Lesson 18.1 moved the session read OUT of that file
// precisely because a cookie read there makes every route below it dynamic.
// Verification greps this file for both call names and expects neither.
import { usePathname } from 'next/navigation';
import { useReportWebVitals } from 'next/web-vitals';
import { useEffect, useRef } from 'react';

/**
 * The five Core Web Vitals plus the two supporting load metrics. Next reports
 * three of its own through the same hook — `Next.js-hydration`,
 * `Next.js-route-change-to-render` and `Next.js-render` — which are useful and
 * are not budgeted anywhere in this module. Letting them through roughly
 * doubles the beacon volume for numbers nothing asserts. Reversal condition:
 * a hydration regression you cannot see in TBT.
 */
const REPORTED = new Set(['LCP', 'INP', 'CLS', 'FCP', 'TTFB']);

/** Beacons per session. 1 locally, so you can see your own data. */
const SAMPLE_RATE = 1;

/** Bounded by the server's Zod schema at `.max(5)`. Keep the two in step. */
const MAX_METRICS = 5;

type Beaconable = { readonly name: string; readonly value: number; readonly rating: string };

/**
 * A route PATTERN, never a resolved URL, and never a slug. Key Concept 8: a
 * slug on this site can carry a person's name. The server re-checks the result
 * against a Zod enum, so this function is a convenience and not the control —
 * a crafted body carrying a real URL gets a 400, not a scrub.
 *
 * Deliberately dumb: anything it does not recognise becomes `(other)` rather
 * than being guessed into the nearest budgeted pattern. `/en/incidents/submit`
 * is the case that proves it — it is one segment deep under `incidents` and it
 * is NOT the incident detail route.
 *
 * Exported so Module 23 can unit-test it without rendering anything.
 */
export function routePattern(pathname: string): string {
  const OTHER = '/[locale]/(other)';
  const segments = pathname.split('/').filter((segment) => segment !== '');

  // `/` never reaches a page — proxy redirects it, localePrefix is
  // 'always' (Lesson 20.3) — but a beacon can still be queued mid-redirect.
  if (segments.length === 0) return OTHER;

  const rest = segments.slice(1);
  if (rest.length === 0) return '/[locale]';

  const [collection, ...tail] = rest;

  if (tail.length === 0) {
    if (collection === 'incidents') return '/[locale]/incidents';
    if (collection === 'hobt') return '/[locale]/hobt';

    return OTHER;
  }

  if (tail.length === 1 && tail[0] !== 'submit') {
    if (collection === 'incidents') return '/[locale]/incidents/[slug]';
    if (collection === 'reviews') return '/[locale]/reviews/[slug]';
    if (collection === 'blog') return '/[locale]/blog/[slug]';
  }

  return OTHER;
}

export function WebVitals() {
  const pathname = usePathname();
  const buffer = useRef<Beaconable[]>([]);
  const sampled = useRef<boolean | null>(null);
  const sent = useRef(false);

  // Decided ONCE per mount, not per metric: sampling half the metrics of every
  // session gives you five broken half-sessions instead of one whole one.
  if (sampled.current === null) sampled.current = Math.random() < SAMPLE_RATE;

  useReportWebVitals((metric: Beaconable) => {
    if (sampled.current !== true) return;
    if (!REPORTED.has(metric.name)) return;
    if (buffer.current.length >= MAX_METRICS) return;

    buffer.current.push({
      name: metric.name,
      // CLS is unitless and small; everything else is milliseconds. Three
      // decimals keeps a CLS of 0.083 from rounding to 0.
      value: Math.round(metric.value * 1000) / 1000,
      rating: metric.rating,
    });
  });

  useEffect(() => {
    // `route` and `navigationType` are read at FLUSH time, not at metric time,
    // because CLS and INP are finalised during unload.
    function flush() {
      if (sent.current || buffer.current.length === 0) return;
      sent.current = true;

      const entry = performance.getEntriesByType('navigation')[0];
      const body = JSON.stringify({
        route: routePattern(pathname),
        navigationType: entry instanceof PerformanceNavigationTiming ? entry.type : 'navigate',
        metrics: buffer.current,
      });

      // sendBeacon: the browser owns the request, so it survives the document
      // being discarded. `fetch` on this path is cancelled. Key Concept 9.
      // The fallback is `keepalive`, which is the same promise with a weaker
      // guarantee and a 64 KB cap we are nowhere near.
      if (typeof navigator.sendBeacon === 'function') {
        navigator.sendBeacon('/api/vitals', new Blob([body], { type: 'application/json' }));
      } else {
        void fetch('/api/vitals', {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body,
        }).catch(() => {
          // Deliberately silent. Lesson 12.3's smoke suite fails a spec on any
          // browser log output, on every route, and a dropped beacon is not a
          // user-visible fault. Verification greps this file to prove it.
        });
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'hidden') flush();
    }

    document.addEventListener('visibilitychange', onVisibilityChange);
    // Safari has been inconsistent about visibilitychange on unload for years.
    // Two listeners, one `sent` guard, at most one beacon.
    window.addEventListener('pagehide', flush);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', flush);
    };
  }, [pathname]);

  return null;
}
