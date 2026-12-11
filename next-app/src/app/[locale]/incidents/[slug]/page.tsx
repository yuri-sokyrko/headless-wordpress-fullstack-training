import { notFound } from 'next/navigation';
import { draftMode } from 'next/headers';

import type { Metadata } from 'next';

import {
  IncidentBySlugDocument,
  IncidentSlugsDocument,
  type IncidentSlugsQuery,
} from '@/gql/graphql';

import { fetchGraphQL, fetchGraphQLAuthed } from '@/lib/graphql/client';
import { incidentTag, listTag } from '@/lib/graphql/tags';
import { notFoundMetadata, yoastToMetadata } from '@/lib/seo/yoastToMetadata';
import { alternatesForNode } from '@/lib/seo/alternates';
import { readPreviewToken } from '@/lib/auth/cookies';
import { breadcrumbJsonLd, jsonLdScriptProps } from '@/lib/seo/jsonLd';
import {
  LOCALES,
  decodeSegment,
  isLocale,
  localeToLanguageCode,
  requireLocalisedNode,
} from '@/lib/i18n/locale';
import type { Locale, TranslationLink } from '@/lib/i18n/locale';

import { BlockRenderer } from '@/components/blocks/BlockRenderer';

// Matches the per-fetch value from Lesson 10.3. `dynamicParams` is written
// once, explicitly, because the whole defence of a bounded generateStaticParams
// rests on it and a reader should not have to know the default.
export const revalidate = 3600;
export const dynamicParams = true;

const PAGE_SIZE = 50;

/**
 * 40 seeded incidents (appendix 03 §9), plus room for the ones Module 16 lets
 * visitors submit — Lesson 09.4's number and Lesson 09.4's reason, now actually
 * reachable because the loop below pages past the 50-node cap.
 *
 * `null` means "every slug WordPress will give you". Step 6 sets it to `null`
 * ON PURPOSE, to produce a number; Step 7 puts the bound back.
 */
const PRERENDER_LIMIT: number | null = 100;

const hrefForIncident = (locale: Locale, node: TranslationLink): string =>
  `/${locale}/incidents/${node.slug}`;

export async function generateStaticParams(): Promise<Array<{ locale: string; slug: string }>> {
  const params: Array<{ locale: string; slug: string }> = [];
  let queries = 0;

  for (const locale of LOCALES) {
    const slugs: string[] = [];
    let after: string | null = null;

    for (;;) {
      const data: IncidentSlugsQuery = await fetchGraphQL(
        IncidentSlugsDocument,
        { first: PAGE_SIZE, language: localeToLanguageCode(locale), after },
        { revalidate: 3600, tags: [listTag('incident', locale)] }
      );

      queries += 1;

      for (const node of data.incidents?.nodes ?? []) {
        if (typeof node?.slug === 'string') {
          slugs.push(node.slug);
        }
      }

      const info = data.incidents?.pageInfo;

      if (
        info?.hasNextPage !== true ||
        typeof info.endCursor !== 'string' ||
        (PRERENDER_LIMIT !== null && slugs.length >= PRERENDER_LIMIT)
      ) {
        break;
      }

      after = info.endCursor;
    }

    const bounded = PRERENDER_LIMIT === null ? slugs : slugs.slice(0, PRERENDER_LIMIT);

    params.push(...bounded.map((slug) => ({ locale, slug })));
  }

  // The build-time receipt, and the number Verification reads. `queries` is the
  // interesting one: it is what grows linearly with the archive.
  console.log(
    `[btt] prerender incidents: ${params.length} pages across ${LOCALES.length} locales, ` +
      `${queries} GraphQL queries, bound ${PRERENDER_LIMIT ?? 'NONE'} per locale`
  );

  return params;
}

// THE cache options, written ONCE. generateMetadata and the component both pass this,
// so the two fetches share a cache key and React memoizes them into ONE POST /graphql.
// Let them drift and every incident page costs two WordPress queries — Key Concept 6.
// The values are Lesson 10.3's policy table, unchanged by this lesson.
const cacheOptions = (slug: string, locale: Locale) => ({
  revalidate: 3600,
  tags: [incidentTag(slug, locale), listTag('incident', locale)],
});

/**
 * A summary built from data YOAST HAS NEVER SEEN. `incident` is registered without
 * excerpt support (appendix 03 §1), so there is no excerpt to fall back on — and the
 * downtime, environment and resolution are a better description than an excerpt
 * would have been. Lesson 19.1 Key Concept 9's promise, made concrete.
 */
function describeIncident(incident: {
  readonly severities?: {
    readonly nodes: ReadonlyArray<{ readonly name?: string | null } | null>;
  } | null;
  readonly incidentDetails?: {
    readonly downtimeMinutes?: number | null;
    readonly environment?: string | null;
    readonly resolutionStatus?: string | null;
  } | null;
}): string | null {
  const details = incident.incidentDetails;
  const parts = [
    incident.severities?.nodes[0]?.name ?? null,
    details?.environment != null ? `${details.environment} enironment` : null,
    typeof details?.downtimeMinutes === 'number'
      ? `${Math.round(details.downtimeMinutes)} minutes of downtime`
      : null,
    details?.resolutionStatus != null ? `resolution: ${details.resolutionStatus}` : null,
  ].filter((part): part is string => part !== null);

  return parts.length > 0 ? `${parts.join(' · ')}.` : null;
}

export async function generateMetadata({
  params,
}: {
  // Next 16: params is a Promise here too, including inside generateMetadata.
  readonly params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug: rawSlug } = await params;
  const slug = decodeSegment(rawSlug);

  try {
    if (!isLocale(locale)) return notFoundMetadata();

    // The SAME options the component passes, bound to a local name so Verification
    // check 13 can replace exactly one line and measure what divergence costs.
    const options = cacheOptions(slug, locale);
    const data = await fetchGraphQL(IncidentBySlugDocument, { slug }, options);
    const incident = data.incident;

    // RETURN, never notFound() and never a throw. The page runs next, gets the same
    // memoized null, and calls notFound() — so the reader gets a 404, not a 500.
    if (incident === null) return notFoundMetadata();

    const meta = yoastToMetadata({
      seo: incident.seo,
      title: incident.title,
      summary: describeIncident(incident),
      path: `/${locale}/incidents/${slug}`,
      ogType: 'article',
    });

    return {
      ...meta,
      // meta.alternates FIRST, so the canonical Lesson 19.2 computed survives.
      alternates: { ...meta.alternates, ...alternatesForNode(incident, hrefForIncident) },
    };
  } catch {
    // Transport failure. fetchGraphQL's 'partial' policy (Lesson 10.4) means a
    // GraphQL error arrives as null data rather than a throw, so this branch is for
    // the network being gone — and a metadata function that throws is a 500 page.
    return notFoundMetadata();
  }
}

export default async function IncidentPage({
  params,
}: {
  readonly params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug: rawSlug, locale } = await params;
  const slug = decodeSegment(rawSlug);

  if (!isLocale(locale)) notFound();

  const { isEnabled } = await draftMode();
  const previewJwt = isEnabled ? await readPreviewToken() : null;

  // fetchGraphQLAuthed, and BOTH of its hard-coded policies are right here
  // rather than incidentally:
  //   cache: 'no-store' — a draft must never enter the shared Data Cache. One
  //     editor's unpublished text served to the public is the highest-severity
  //     bug this architecture can produce, and the client makes it
  //     unrepresentable: there is no options parameter to pass a cache into.
  //   'strict' — any `errors` entry throws. A refused preview is
  //     `{ incident: null }` WITH an errors array, and silently rendering a 404
  //     would hide a capability problem the editor needs to see.
  //
  // No `revalidate` and no `tags` on the preview path, and none can be passed:
  // Next 16's fetch is uncached by default, so omitting the options IS the opt-out.
  const data =
    previewJwt === null
      ? await fetchGraphQL(IncidentBySlugDocument, { slug }, cacheOptions(slug, locale))
      : await fetchGraphQLAuthed(
          IncidentBySlugDocument,
          { slug, asPreview: true },
          { kind: 'user', jwt: previewJwt }
        );

  const incident = requireLocalisedNode(data.incident, {
    locale,
    href: (target, node) => `/${target}/incidents/${node.slug ?? ''}`,
  });

  const details = incident.incidentDetails;
  const severity = incident.severities?.nodes[0];
  const scapegoat = incident.scapegoats?.nodes[0];
  const downtime = details?.downtimeMinutes;
  const confidence = details?.blameConfidence;
  const estimtedCostUsd = details?.estimatedCostUsd;

  const jsonLd = jsonLdScriptProps([
    breadcrumbJsonLd([
      { name: 'Home', path: `/${locale}` },
      { name: 'Incidents', path: `/${locale}/incidents` },
      { name: incident.title ?? 'Incident', path: `/${locale}/incidents/${slug}` },
    ]),
  ]);

  return (
    <>
      {jsonLd !== null && <script {...jsonLd} />}
      <h1>{incident.title}</h1>

      <dl>
        <dt>Severity</dt>
        <dd>{severity?.name ?? 'unclassified'}</dd>

        <dt>Blamed on</dt>
        <dd>{scapegoat?.name ?? 'nobody, yet'}</dd>

        <dt>Environment</dt>
        <dd>{details?.environment ?? 'Unknown'}</dd>

        <dt>Downtime</dt>
        <dd>{downtime == null ? 'Not recorded' : `${downtime} minutes`}</dd>

        <dt>Estimated cost USD</dt>
        <dd>{estimtedCostUsd == null ? 'Not recorded' : `${estimtedCostUsd}$`}</dd>

        <dt>Blame confidence</dt>
        <dd>{confidence == null ? 'Not recorded' : `${confidence}%`}</dd>
      </dl>

      {details?.stackTrace ? <pre>{details.stackTrace}</pre> : null}

      <BlockRenderer blocks={incident.editorBlocks} locale={locale} />
    </>
  );
}
