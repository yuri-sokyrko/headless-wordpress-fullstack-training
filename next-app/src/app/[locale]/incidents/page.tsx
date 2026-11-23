import { IncidentBrowser } from '@/components/incidents/IncidentBrowser';
import { IncidentFilterProvider } from '@/components/incidents/IncidentFilterProvider';
import { fetchGraphQL } from '@/lib/graphql/client';
import { listTag } from '@/lib/graphql/tags';
import { IncidentsListDocument } from '@/gql/graphql';
import type { IncidentsListQuery } from '@/gql/graphql';

// A FLOOR for the route, matching the per-fetch value from Lesson 10.3 so the
// two agree on purpose. NOT `dynamic = 'force-dynamic'`: that would flip the
// default cache of every fetch in this segment to no-store, and the cached
// fetch is the entire point of this route (Key Concept 1).
export const revalidate = 300;

export default async function IncidentsPage({
  params,
  searchParams,
}: {
  readonly params: Promise<{ locale: string }>;
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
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
      { first: 12, search },
      { revalidate: 300, tags: [listTag('incident')] }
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
