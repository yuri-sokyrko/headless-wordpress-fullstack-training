// Typed JSON-LD builders. Five schema.org types, each with a "return null if
// incomplete" guard, plus the ONE place in this codebase that escapes a payload for a
// <script> element. Lesson 19.3.
//
// No 'server-only': pure functions over plain data, unit-tested in plain Node
// (Lesson 12.1), same reasoning as tags.ts and yoastToMetadata.ts.
import { originsFromEnv, stripTags } from './yoastToMetadata';

/** A schema.org node. `@type` is the only property every node must have. */
export type JsonLdNode = { readonly '@type': string } & Readonly<Record<string, unknown>>;

/** Passed in so the builders are pure; defaults to Lesson 19.2's one env reader. */
export type JsonLdContext = { readonly siteUrl: string };

function resolveContext(context?: JsonLdContext): JsonLdContext {
  return context ?? { siteUrl: originsFromEnv().siteUrl };
}

function absolute(path: string, siteUrl: string): string {
  return new URL(path, siteUrl).toString();
}

/**
 * The site's identity node id. Defined ONCE, in the root layout (Step 5); every
 * other node points at this string instead of restating the organisation.
 * That is what `@id` is for — Key Concept 5.
 */
export function organizationId(siteUrl: string): string {
  return `${absolute('/', siteUrl)}#organization`;
}

/**
 * WPGraphQL's `*Gmt` fields are GMT with NO offset marker — `2024-09-02T08:00:00`.
 * schema.org wants an ISO 8601 value, so append the `Z` that WordPress omits.
 * An SCF Date Picker value is a plain date and is already valid. Anything
 * unparseable returns null, which trips the caller's guard.
 */
export function isoInstant(value: string | null | undefined): string | null {
  const raw = (value ?? '').trim();

  if (raw === '') return null;

  // SCF Date Picker: a Date, not a DateTime. schema.org accepts both.
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;

  const withZone = /(?:Z|[+-]\d{2}:?\d{2})$/.test(raw) ? raw : `${raw}Z`;

  return Number.isNaN(Date.parse(withZone)) ? null : withZone;
}

/**
 * THE escape, and the only security-relevant line in the file.
 *
 * Editorial text reaches `reviewBody` and FAQ answers. A review that quotes
 * `</script><script>alert(1)</script>` would, unescaped, terminate the ld+json
 * element and open a live script — the HTML parser does not know it is inside JSON.
 *
 * `<` parses back to `<`, so this is LOSSLESS: ter reads the consumhe original
 * characters and the HTML parser never sees a tag. U+2028/U+2029 are escaped for the
 * consumers that hand the payload to a JavaScript parser.
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export type JsonLdScriptProps = {
  readonly type: 'application/ld+json';
  readonly dangerouslySetInnerHTML: { readonly __html: string };
};

/**
 * Turn nodes into props for ONE <script>. Nulls are filtered out here, which is what
 * makes every builder's incompleteness guard usable: a missing node is a missing
 * node, never a `null` inside a @graph.
 *
 * Returns null when nothing survives, so a route renders no script at all rather
 * than an empty graph.
 *
 * Props rather than JSX, because this is a `.ts` file and a second `.tsx` component
 * would be a second place to audit — Key Concept 6.
 */
export function jsonLdScriptProps(
  nodes: ReadonlyArray<JsonLdNode | null>
): JsonLdScriptProps | null {
  const graph = nodes.filter((node): node is JsonLdNode => node !== null);

  const [only] = graph;

  if (only === undefined) return null;

  const payload =
    graph.length === 1
      ? { '@context': 'https://schema.org', ...only }
      : { '@context': 'https://schema.org', '@graph': graph };

  return {
    type: 'application/ld+json',
    dangerouslySetInnerHTML: { __html: serializeJsonLd(payload) },
  };
}

export type OrganizationInput = {
  readonly name: string | null | undefined;
  readonly description: string | null | undefined;
  /** siteSettings.socialLinks — `network` and `url`, appendix 03 §4.5. */
  readonly socialLinks:
    | ReadonlyArray<{
        readonly network?: (string | null)[] | null;
        readonly url?: string | null;
      } | null>
    | null
    | undefined;
};

export function organizationJsonLd(
  input: OrganizationInput,
  context?: JsonLdContext
): JsonLdNode | null {
  const { siteUrl } = resolveContext(context);
  const name = (input.name ?? '').trim();

  // An Organization with no name is not an organisation. Guard, not a placeholder.
  if (name === '') return null;

  // Only absolute http(s) URLs. An editor who typed "twitter.com/x" without a scheme
  // would otherwise put a relative URL in sameAs, which is a broken claim.
  const sameAs = (input.socialLinks ?? [])
    .map((link) => (link?.url ?? '').trim())
    .filter((url) => /^https?:\/\//.test(url));

  const node: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': organizationId(siteUrl),
    name,
    url: absolute('/', siteUrl),
  };

  const description = stripTags(input.description ?? '');

  if (description !== '') node.description = description;

  // OMIT rather than emit an empty array: "this organisation has no social presence"
  // is a claim, and an absent key is not.
  if (sameAs.length > 0) node.sameAs = sameAs;

  return node as JsonLdNode;
}

export type BreadcrumbItem = { readonly name: string; readonly path: string };

export function breadcrumbJsonLd(
  trail: ReadonlyArray<BreadcrumbItem>,
  context?: JsonLdContext
): JsonLdNode | null {
  const { siteUrl } = resolveContext(context);

  const items = trail.filter((item) => item.name.trim() !== '' && item.path.trim() !== '');

  // A one-item breadcrumb is the page itself, which the crawler already has.
  // Two is the minimum that carries information — Key Concept 3.
  if (items.length < 2) return null;

  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      // 1-based and CONTIGUOUS. A gap invalidates the whole list.
      position: index + 1,
      name: item.name.trim(),
      item: absolute(item.path, siteUrl),
    })),
  };
}

/** Google's documented ceiling for `headline`. Longer is truncated or ignored. */
const HEADLINE_MAX = 110;

export type ArticleInput = {
  readonly headline: string | null | undefined;
  readonly description: string | null | undefined;
  readonly path: string;
  readonly datePublishedGmt: string | null | undefined;
  readonly dateModifiedGmt: string | null | undefined;
  readonly authorName: string | null | undefined;
  readonly imageUrl: string | null | undefined;
};

export function articleJsonLd(input: ArticleInput, context?: JsonLdContext): JsonLdNode | null {
  const { siteUrl } = resolveContext(context);

  const headline = stripTags(input.headline ?? '').slice(0, HEADLINE_MAX);
  const author = (input.authorName ?? '').trim();
  const datePublished = isoInstant(input.datePublishedGmt);

  // THE guard. An Article with a placeholder author, or with no publication date, is
  // worse than no markup — Key Concept 3. This is also why incidents get no Article:
  // their author is a denormalised free-text field that may say "Anonymous".
  if (headline === '' || author === '' || datePublished === null) return null;

  const node: Record<string, unknown> = {
    '@type': 'Article',
    '@id': `${absolute(input.path, siteUrl)}#article`,
    headline,
    datePublished,
    dateModified: isoInstant(input.dateModifiedGmt) ?? datePublished,
    author: { '@type': 'Person', name: author },
    // A REFERENCE, not a copy. The Organization is defined once, in the layout.
    publisher: { '@id': organizationId(siteUrl) },
    mainEntityOfPage: { '@id': absolute(input.path, siteUrl) },
  };

  const description = stripTags(input.description ?? '');

  if (description !== '') node.description = description;
  if ((input.imageUrl ?? '').trim() !== '') node.image = [input.imageUrl];

  return node as JsonLdNode;
}

export type ReviewInput = {
  /** techReviewFields.companyName. The thing being reviewed. */
  readonly itemName: string | null | undefined;
  readonly ratingValue: number | null | undefined;
  readonly reviewBody: string | null | undefined;
  readonly path: string;
  readonly datePublished: string | null | undefined;
};

const RATING_WORST = 1;
const RATING_BEST = 10;

export function reviewJsonLd(input: ReviewInput, context?: JsonLdContext): JsonLdNode | null {
  const { siteUrl } = resolveContext(context);

  const itemName = (input.itemName ?? '').trim();
  const rating = input.ratingValue;

  // A Review without a reviewRating is meaningless, and a rating outside the scale
  // is a bug in the content, not something to clamp silently.
  if (
    itemName === '' ||
    typeof rating !== 'number' ||
    !Number.isFinite(rating) ||
    rating < RATING_WORST ||
    rating > RATING_BEST
  ) {
    return null;
  }

  const node: Record<string, unknown> = {
    '@type': 'Review',
    '@id': `${absolute(input.path, siteUrl)}#review`,
    // Organization, ALWAYS — Key Concept 4. `companyName` is the only identifying
    // field the content model has, and SoftwareApplication would need an
    // applicationCategory we would have to invent.
    itemReviewed: { '@type': 'Organization', name: itemName },
    reviewRating: {
      '@type': 'Rating',
      ratingValue: rating,
      bestRating: RATING_BEST,
      worstRating: RATING_WORST,
    },
    // The SITE publishes the review, so the author is the organisation, by reference.
    author: { '@id': organizationId(siteUrl) },
  };

  const body = stripTags(input.reviewBody ?? '');

  if (body !== '') node.reviewBody = body;

  const datePublished = isoInstant(input.datePublished);

  if (datePublished !== null) node.datePublished = datePublished;

  // NEVER an aggregateRating on a single review — Key Concept 4. One review is a
  // Review with a reviewRating; an average of one is a claim about a sample size.
  return node as JsonLdNode;
}

export type FaqEntry = { readonly question: string; readonly answer: string };

/**
 * `unknown` rather than the generated block union, deliberately. The union's members
 * DISAGREE about the shape of `attributes` — CoreImage's is nothing like
 * CoreHeading's — so a structural parameter type would reject half of them at the
 * call site. Narrowing at run time is the honest cost of walking a heterogeneous
 * list, and it is contained in this one function.
 */
function readBlock(value: unknown): { typename: string; content: string } | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }

  const block = value as { __typename?: unknown; attributes?: unknown };
  const attributes =
    typeof block.attributes === 'object' && block.attributes !== null
      ? (block.attributes as { content?: unknown })
      : {};

  return {
    typename: typeof block.__typename === 'string' ? block.__typename : '',
    content: typeof attributes.content === 'string' ? attributes.content : '',
  };
}

/**
 * A `core/heading` whose text ends in `?`, followed by the `core/paragraph` blocks
 * under it. `flat: true` (Lesson 14.1) means "under it" is a SEQUENCE rule, not a
 * nesting one — which is exactly the fragility Key Concept 8 names. Any other block
 * type ends the answer, so a CTA band between a question and a paragraph correctly
 * stops that paragraph from being treated as the answer.
 */
export function faqEntriesFromBlocks(
  blocks: ReadonlyArray<unknown> | null | undefined
): ReadonlyArray<FaqEntry> {
  const entries: FaqEntry[] = [];
  let question: string | null = null;
  let answer: string[] = [];

  const flush = (): void => {
    const pending = question;

    if (pending !== null && answer.length > 0) {
      entries.push({ question: pending, answer: answer.join(' ') });
    }

    question = null;
    answer = [];
  };

  for (const raw of blocks ?? []) {
    const block = readBlock(raw);

    if (block === null) continue;

    if (block.typename === 'CoreHeading') {
      flush();
      const text = stripTags(block.content);
      question = text.endsWith('?') ? text : null;
      continue;
    }

    if (question !== null && block.typename === 'CoreParagraph') {
      const text = stripTags(block.content);
      if (text !== '') answer.push(text);
      continue;
    }

    if (question !== null) flush();
  }

  flush();

  return entries;
}

export function faqJsonLd(entries: ReadonlyArray<FaqEntry>): JsonLdNode | null {
  const complete = entries.filter(
    (entry) => entry.question.trim() !== '' && entry.answer.trim() !== ''
  );

  // One question is a heading, which the crawler already has. Two is the minimum.
  if (complete.length < 2) return null;

  return {
    '@type': 'FAQPage',
    mainEntity: complete.map((entry) => ({
      '@type': 'Question',
      name: entry.question.trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: entry.answer.trim(),
      },
    })),
  };
}
