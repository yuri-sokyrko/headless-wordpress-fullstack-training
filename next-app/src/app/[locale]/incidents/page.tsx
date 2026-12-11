import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { IncidentBrowser } from '@/components/incidents/IncidentBrowser';
import { IncidentFilterProvider } from '@/components/incidents/IncidentFilterProvider';
import { fetchGraphQL } from '@/lib/graphql/client';
import { listTag } from '@/lib/graphql/tags';
import { archiveMetadata } from '@/lib/seo/yoastToMetadata';
import { alternatesForPath } from '@/lib/seo/alternates';
import { isLocale, localeToLanguageCode } from '@/lib/i18n/locale';
import { IncidentsListDocument } from '@/gql/graphql';
import type { IncidentsListQuery } from '@/gql/graphql';

// A FLOOR for the route, matching the per-fetch value from Lesson 10.3 so the
// two agree on purpose. NOT `dynamic = 'force-dynamic'`: that would flip the
// default cache of every fetch in this segment to no-store, and the cached
// fetch is the entire point of this route (Key Concept 1).
export const revalidate = 300;

/** searchParams values are `string | string[] | undefined`. Take the first. */
function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  readonly params: Promise<{ locale: string }>;
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { locale } = await params;
  const query = await searchParams;

  const page = Number.parseInt(first(query.page) ?? '1', 10);

  const meta = archiveMetadata({
    heading: 'All incidents',
    description:
      'Every outage, misconfiguration and 3am pager alert, with the blame fromally assigned.',
    path: `/${locale}/incidents`,
    // If your facet route paginates by CURSOR rather than by page number, drop this
    // argument: a cursor URL is not a stable address and `filtered` already covers it.
    page: Number.isFinite(page) ? page : 1,
    // A faceted URL is one of unboundedly many views of the same 40 incidents.
    // Do not let a crawler enumerate them — Key Concept 8.
    filtered:
      first(query.q) !== undefined ||
      first(query.severity) !== undefined ||
      first(query.scapegoat) !== undefined,
  });

  return {
    ...meta,
    alternates: { ...meta.alternates, ...alternatesForPath((target) => `/${target}/incidents`) },
  };
}

export default async function IncidentsPage({
  params,
  searchParams,
}: {
  readonly params: Promise<{ locale: string }>;
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;

  // A route param is a string. Proxy would have redirected an unknown
  // locale, and Lesson 15.5's thesis applies here too: a route does not rely on
  // proxy for correctness, because deleting proxy must not change what
  // is reachable.
  if (!isLocale(locale)) notFound();

  const { q } = await searchParams;

  // One facet, in the URL, deep-linkable and shareable. `?q=friday` and
  // `?q=cache` are two Data Cache entries; two visitors asking for the same
  // one share it. `undefined` rather than '' so the no-search case stays a
  // single entry instead of splitting on an empty string.
  const search = typeof q === 'string' && q.trim() !== '' ? q.trim() : undefined;

  let data: IncidentsListQuery | null = null;

  try {
    data = await fetchGraphQL(
      IncidentsListDocument,
      { first: 12, language: localeToLanguageCode(locale), search },
      { revalidate: 300, tags: [listTag('incident', locale)] }
    );
  } catch (error) {
    // A TRANSPORT failure: WordPress mid-deploy, a container restart, or
    // client.ts's 8-second AbortSignal firing. NOT a GraphQL error — those
    // arrive as HTTP 200 with an `errors` array and the 'partial' policy
    // renders what came back (Lesson 10.4 §3), so they never reach here.
    //
    // console.error is deliberate and SERVER-side. Lesson 12.3's
    // zero-console-error assertion is about the browser console; this line
    // never reaches it, and Module 24 ships it to Sentry. Log the MESSAGE, not
    // the error object: a fetch error can carry the request options.
    console.error(
      '[btt] IncidentsList failed; rendering the degraded list -',
      error instanceof Error ? error.message : 'unknown'
    );
  }

  const incidents = data?.incidents?.nodes ?? [];
  const degraded = data === null;

  console.log(`[btt] /${locale}/incidents rendered on the server`);

  return (
    <>
      <h1>Incidents</h1>
      <p>{incidents.length} incidents.</p>

      {degraded ? (
        // role="status" so a screen reader hears it without the focus moving.
        // Module 22 audits this; docs/accessibility.md gets a row in Step 7.
        <p role="status" className="border-border mb-4 rounded border p-4 text-sm">
          We could not reach the newsroom just now, so this list may be out of date. Nothing has
          been lost — try again in a moment.
        </p>
      ) : null}

      {/* The provider wraps the island and NOTHING ELSE. Not the layout, not this <main>,
          not the heading. See Key Concept 8 — Step 6 measures the difference. */}
      <IncidentFilterProvider>
        <IncidentBrowser incidents={incidents} />
      </IncidentFilterProvider>
    </>
  );
}
