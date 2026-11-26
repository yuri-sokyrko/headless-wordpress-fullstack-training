// Yoast's payload -> a Next `Metadata` object, with a DEFINED answer for every blank
// field. The fallback table lives in the Module 19 README and in Lesson 19.2 Key
// Concept 4; this file is that table, executable.
//
// No 'server-only': this is a pure function over plain data, unit-tested in plain Node
// (Lesson 12.1). The same reasoning as tags.ts and errors.ts in Lesson 10.1.
import type { Metadata } from 'next';

import type { SeoFieldsFragment } from '@/gql/graphql';

/** Yoast's payload, non-null. `seo` is nullable on every node in the schema. */
export type SeoPayload = NonNullable<SeoFieldsFragment['seo']>;

/**
 * The two hosts this module has to tell apart: yours, and WordPress's. Passed in so
 * the mapper is pure; `originsFromEnv()` is the ONE place environment is read.
 */
export type Origins = {
  readonly siteUrl: string;
  readonly wordPressOrigin: string;
};

export type YoastToMetadataInput = {
  readonly seo: SeoPayload | null | undefined;
  /** The node's own WordPress title, for the title fallback. */
  readonly title: string | null | undefined;
  /**
   * The route's best one-line summary, possibly containing HTML. The ROUTE chooses
   * this, because `incident` and `tech_review` have no excerpt support (appendix 03
   * §1) and the good fallback differs per type — Key Concept 4.
   */
  readonly summary: string | null | undefined;
  /** THIS route's own path, e.g. `/en/incidents/incident-01`. The canonical authority. */
  readonly path: string;
  readonly ogType?: 'article' | 'website';
};

const SITE_NAME = 'Blame The Tech';
const DESCRIPTION_MAX = 155;

/** The one place this module reads the environment. */
export function originsFromEnv(): Origins {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  // WordPress's public origin, derived from the endpoint that already exists
  // (appendix 04) rather than from a new variable nobody would remember to set.
  let wordPressOrigin = 'http://localhost:8080';

  try {
    wordPressOrigin = new URL(process.env.WP_GRAPHQL_ENDPOINT ?? '').origin;
  } catch {
    // Unset or malformed. The default above is the local stack, and Verification
    // check 9 asserts no WordPress host reaches the rendered HTML either way.
  }

  return { siteUrl, wordPressOrigin };
}

/**
 * WordPress excerpts arrive as HTML with entities. This is deliberately small: it
 * handles the five entities WordPress actually emits in an excerpt and leaves the
 * rest, because a meta description is plain text and a stray `&hellip;` is a cosmetic
 * bug rather than a security one. No sanitiser needed — nothing here reaches the DOM.
 */
export function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&hellip;/g, '…')
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Trim to at most `max` characters, on a WORD boundary, with an ellipsis if cut. */
export function trimToWords(text: string, max: number = DESCRIPTION_MAX): string {
  if (text.length <= max) return text;

  // Reserve one character for the ellipsis, then cut back to the last space.
  const hard = text.slice(0, max - 1);
  const lastSpace = hard.lastIndexOf(' ');
  const cut = lastSpace > max / 2 ? hard.slice(0, lastSpace) : hard;

  return `${cut.replace(/[.,;:\s]+$/, '')}…`;
}

// THE TRAP. Yoast sends the STRINGS 'noindex'/'index' and 'nofollow'/'follow'.
// Boolean('index') is true, so a truthiness test noindexes the entire site.
// Lesson 19.1 Key Concept 6, and the first two cases in Step 3's test file.
export function isNoindex(value: string | null | undefined): boolean {
  return value === 'noindex';
}

export function isNofollow(value: string | null | undefined): boolean {
  return value === 'nofollow';
}

/**
 * Yoast's canonical is a SIGNAL, not a value — Key Concept 5. Its host AND its path
 * are WordPress's, and the `[locale]` prefix means the two URL spaces genuinely
 * differ, so host-swapping produces a canonical that points at a 307.
 *
 * The route's own path is the authority. The only thing worth reading out of Yoast's
 * value is whether a human overrode it with a cross-domain canonical.
 */
export function resolveCanonical(
  yoastCanonical: string | null | undefined,
  path: string,
  origins: Origins
): string {
  const raw = (yoastCanonical ?? '').trim();

  if (raw === '') return path;

  let parsed: URL;

  try {
    parsed = new URL(raw);
  } catch {
    // A typo in Yoast's Advanced panel. Never throw from a metadata path — KC7.
    return path;
  }

  // Auto-generated from home_url(). Ignore the value entirely.
  if (parsed.origin === origins.wordPressOrigin) return path;

  // Our own origin, spelled absolutely. Keep the path so metadataBase resolves it
  // exactly once and a host change needs no content edit.
  if (parsed.origin === origins.siteUrl.replace(/\/$/, '')) return parsed.pathname;

  // A DELIBERATE cross-domain canonical: "this is a syndicated copy". Honour it.
  return parsed.toString();
}

/**
 * The metadata for a node that does not exist. Returned — never thrown — so the PAGE
 * gets to call notFound() and the reader gets a 404 instead of a 500. Key Concept 7.
 * `index: false` matters: a soft 404 that says `index, follow` is a page you have
 * asked Google to keep.
 */
export function notFoundMetadata(): Metadata {
  return {
    title: `Not found - ${SITE_NAME}`,
    robots: { index: false, follow: false },
  };
}

export function yoastToMetadata(
  input: YoastToMetadataInput,
  origins: Origins = originsFromEnv()
): Metadata {
  const { seo, path, ogType = 'website' } = input;

  // ── title ──────────────────────────────────────────────────────────────────
  // Yoast's value is ALREADY RESOLVED from its template, so it is used verbatim and
  // the site name is appended only by the fallback. One formatter per source — KC3.
  const yoastTitle = (seo?.title ?? '').trim();
  const nodeTitle = (input.title ?? '').trim();
  const title =
    yoastTitle !== '' ? yoastTitle : nodeTitle !== '' ? `${nodeTitle} — ${SITE_NAME}` : SITE_NAME;

  // ── description ────────────────────────────────────────────────────────────
  // Yoast first, then the route's summary, then NOTHING — an absent key lets the
  // root layout's description win by merge. Never an empty content="". KC4.
  const yoastDesc = stripTags(seo?.metaDesc ?? '');
  const summary = stripTags(input.summary ?? '');
  const description =
    yoastDesc !== '' ? trimToWords(yoastDesc) : summary !== '' ? trimToWords(summary) : undefined;

  // ── canonical ──────────────────────────────────────────────────────────────
  const canonical = resolveCanonical(seo?.canonical, path, origins);

  // ── openGraph ──────────────────────────────────────────────────────────────
  const openGraph: NonNullable<Metadata['openGraph']> = {
    type: ogType,
    siteName: SITE_NAME,
    url: canonical,
    title: (seo?.opengraphTitle ?? '').trim() || title,
  };

  const ogDescription = stripTags(seo?.opengraphDescription ?? '');

  if (ogDescription !== '') {
    openGraph.description = trimToWords(ogDescription);
  } else if (description !== undefined) {
    openGraph.description = description;
  }

  // The editor's upload wins — and it wins by SETTING the key. When there is no
  // upload the key is ABSENT, so app/[locale]/opengraph-image.tsx supplies og:image
  // itself. Never hard-code the convention's URL here. KC10.
  const image = seo?.opengraphImage;

  if (image?.sourceUrl != null && image.sourceUrl !== '') {
    openGraph.images = [
      {
        url: image.sourceUrl,
        // MediaFields carries mediaDetails so og:image:width/height are real numbers
        // rather than a scraper's guess — Lesson 14.5's reason, reused.
        width: image.mediaDetails?.width ?? undefined,
        height: image.mediaDetails?.height ?? undefined,
        alt: (image.altText ?? '').trim() || title,
      },
    ];
  }

  const metadata: Metadata = {
    title,
    alternates: { canonical },
    // STRING comparisons, both of them. Module 20.4 adds `alternates.languages`.
    robots: {
      index: !isNoindex(seo?.metaRobotsNoindex),
      follow: !isNofollow(seo?.metaRobotsNofollow),
    },
    openGraph,
  };

  if (description !== undefined) metadata.description = description;

  return metadata;
}

export type AcrchiveMetadataInput = {
  /** `All incidents`. A constant per archive — Yoast has no node for an archive. KC8. */
  readonly heading: string;
  readonly description: string;
  readonly path: string;
  /** 1-based. Anything above 1 appends `(page N)` and self-canonicalises. */
  readonly page?: number;
  /** A facet is active, so this URL is one of unboundedly many near-duplicates. */
  readonly filtered?: boolean;
};

/**
 * Archive, term and pagination metadata — the four titles Yoast cannot give you,
 * because they are properties of the ROUTE and not of any content node. KC8.
 */
export function archiveMetadata(input: AcrchiveMetadataInput): Metadata {
  const { heading, description, path, filtered } = input;
  const page = input.page != null && input.page > 1 ? Math.trunc(input.page) : undefined;

  const title =
    page === undefined ? `${heading} - ${SITE_NAME}` : `${heading} (page ${page}) - ${SITE_NAME}`;

  // SELF-canonical on page 2, not a pointer at page 1. Google retired rel=prev/next
  // and the page-1 canonical along with it; page 2 is a different set of content.
  const canonical = page === undefined ? path : `${path}?page=${page}`;

  return {
    title,
    description: trimToWords(stripTags(description)),
    alternates: { canonical },
    // A filtered view is one of unboundedly many URLs showing subsets of the same
    // content. Do not index it; DO follow out of it. KC8.
    robots: { index: !filtered, follow: true },
    openGraph: { type: 'website', siteName: SITE_NAME, url: canonical, title },
  };
}
