// A PUBLIC, UNAUTHENTICATED write endpoint. There is no subject to authorise —
// a beacon from a real visitor has no credential — so the controls are the
// method, the limiter, the schema and the size bound. Key Concept 8, and the
// same shape as `submitLead` in the Lesson 15.5 entry-point matrix.
import { z } from 'zod';

import { limit } from '@/lib/rate-limit';

// Never cached, never prerendered. A cached write endpoint is not an endpoint.
export const dynamic = 'force-dynamic';

/**
 * The route patterns this endpoint will accept, as an ENUM. This is the privacy
 * control, not the client's `routePattern()` helper: a crafted body carrying
 * `/en/incidents/dave-deleted-the-database` fails validation with a 400 rather
 * than being sanitised. A slug cannot get in here.
 *
 * These six are the budgeted routes from the module README. Everything else is
 * `(other)` on purpose — an unbudgeted route's metrics are noise in a table
 * whose only job is to feed Lesson 21.4's thresholds.
 */
const ROUTES = [
  '/[locale]',
  '/[locale]/incidents',
  '/[locale]/incidents/[slug]',
  '/[locale]/reviews/[slug]',
  '/[locale]/blog/[slug]',
  '/[locale]/hobt',
  '/[locale]/(other)',
] as const;

const MetricSchema = z.object({
  // LCP, INP and CLS are the budgeted three. FCP and TTFB are here because they
  // decompose LCP (Lesson 21.2 Key Concept 2) and cost nothing extra to carry.
  // An unlisted name — including Next's own `Next.js-hydration` — is a 400.
  name: z.enum(['LCP', 'INP', 'CLS', 'FCP', 'TTFB']),
  // `nonnegative`, and a ceiling: a 30-minute LCP is a broken clock or a liar,
  // and either way it poisons a percentile.
  value: z.number().nonnegative().finite().max(600_000),
  rating: z.enum(['good', 'needs-improvement', 'poor']),
});

const PayloadSchema = z
  .object({
    route: z.enum(ROUTES),
    navigationType: z.enum(['navigate', 'reload', 'back_forward', 'prerender']),
    // Bounded. Five metrics is the whole vocabulary; an array of 40 000 is an
    // attempt to fill a log, not a page view.
    metrics: z.array(MetricSchema).min(1).max(5),
  })
  .strict();

export async function POST(request: Request): Promise<Response> {
  // ── 1. RATE LIMIT ────────────────────────────────────────────────────
  // Its own key namespace, so one page's beacons cannot spend the incident
  // form's budget. Fails CLOSED: when Upstash is unreachable the beacon is
  // refused, which loses telemetry and never opens the endpoint. That is the
  // right way round — Lesson 16.2 §5.
  //
  // The IP is a load-shedding key. It is read here and written NOWHERE.
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() ?? request.headers.get('x-real-ip') ?? '0.0.0.0';

  const verdict = await limit(`vitals:${ip}`);

  if (!verdict.ok) {
    // 429 with no Retry-After body: there is nothing useful to tell a beacon,
    // and `sendBeacon` cannot read a response anyway.
    return new Response(null, { status: 429 });
  }

  // ── 2. BODY ──────────────────────────────────────────────────────────
  // sendBeacon sends a Blob, so the Content-Type is whatever we set on it and
  // is not worth asserting. The bytes are what matter.
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'body is not JSON' }, { status: 400 });
  }

  const parsed = PayloadSchema.safeParse(body);

  if (!parsed.success) {
    // Deliberately terse. The sender is a browser that will not read this, and
    // a field-by-field error report on a public endpoint is a schema oracle.
    return Response.json({ error: 'payload failed validation' }, { status: 400 });
  }

  // ── 3. RECORD ────────────────────────────────────────────────────────
  // One structured line per page view, to stdout. There is no database in this
  // module and adding one to hold five numbers would be the wrong trade; Lesson
  // 24.3 gives this line a real sink alongside the rest of the app's logging.
  //
  // Every field below is in the schema above, so this line CANNOT contain an
  // IP, a user agent, a query string, a slug or a session identifier. That is
  // a property of the enum, not of this comment.
  for (const metric of parsed.data.metrics) {
    console.log(
      JSON.stringify({
        kind: 'web-vital',
        route: parsed.data.route,
        navigationType: parsed.data.navigationType,
        name: metric.name,
        value: metric.value,
        rating: metric.rating,
      })
    );
  }

  // Nothing to say, and bytes on an unload path are bytes wasted.
  return new Response(null, { status: 204 });
}
