// /sitemap.xml, generated from WPGraphQL. It sits OUTSIDE the [locale] segment
// because /sitemap.xml is one URL for the whole site — and that placement is safe
// because the path has a file extension, so Lesson 09.5's proxy matcher
// excludes it (Key Concept 10).
import type { MetadataRoute } from 'next';

import {
  IncidentSlugsDocument,
  PageUrisDocument,
  PostsSlugDocument,
  ReviewSlugsDocument,
  ScapegoatLeaderboardDocument,
} from '@/gql/graphql';
import { fetchGraphQL } from '@/lib/graphql/client';
import { listTag } from '@/lib/graphql/tags';
import { isoInstant } from '@/lib/seo/jsonLd';
import { originsFromEnv } from '@/lib/seo/yoastToMetadata';
import {
  LOCALES,
  isReservedGroup,
  localeToLanguageCode,
  stripLocalePrefix,
} from '@/lib/i18n/locale';
import { routing } from '@/lib/i18n/routing';

// First segments a dedicated route file owns, so a WordPress page at one of these
// URIs is unreachable through [...slug]. The same set as Lesson 14.4's RESERVED.
const RESERVED = new Set(['hobt', 'blog', 'incidents', 'reviews', 'scapegoats']);

// `first:` is the REAL ceiling, not the 50,000-URL spec limit (Key Concept 3).
// These numbers are the seed counts with headroom. Past a few thousand entries you
// need cursor pagination here, or generateSitemaps.
const PAGE_SIZE = 1000;

/**
 * A Next-owned path, in every locale, each entry declaring the whole cluster.
 *
 * `alternates.languages` here is the SITEMAP's channel for the same claim the
 * <head> makes — it renders as xhtml:link inside each <url>. Two channels, one
 * function producing both, which is the only way they stay in agreement.
 */
function staticEntries(siteUrl: string, path: string): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [locale, new URL(`/${locale}${path}`, siteUrl).toString()])
  );

  return routing.locales.map((locale) => ({
    url: new URL(`/${locale}${path}`, siteUrl).toString(),
    alternates: { languages },
  }));
}

const settled = <T>(result: PromiseSettledResult<T>): T | null =>
  result.status === 'fulfilled' ? result.value : null;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { siteUrl } = originsFromEnv();
  const url = (path: string): string => new URL(path, siteUrl).toString();

  // NO `priority` and NO `changeFrequency` anywhere below. Google has said for years
  // that it ignores both, so they are noise in a file whose only job is to be read
  // by a machine. `lastModified` IS used, which is why it is worth getting right.
  const staticPaths = ['', '/incidents', '/blog', '/reviews', '/scapegoats', '/hobt'];
  const entries: MetadataRoute.Sitemap = staticPaths.flatMap((path) =>
    staticEntries(siteUrl, path)
  );

  // allSettled, not all: one WordPress hiccup should cost you a section of the
  // sitemap, not the whole file. An incomplete sitemap is a soft failure; a 500 on
  // /sitemap.xml is an error every crawler retries and logs.
  const localized = LOCALES.map(async (locale) => {
    const [incidents, posts, reviews, pages] = await Promise.allSettled([
      fetchGraphQL(
        IncidentSlugsDocument,
        { first: PAGE_SIZE, language: localeToLanguageCode(locale) },
        { revalidate: 3600, tags: [listTag('incident')] }
      ),
      fetchGraphQL(
        PostsSlugDocument,
        { first: PAGE_SIZE, language: localeToLanguageCode(locale) },
        { revalidate: 3600, tags: [listTag('post')] }
      ),
      fetchGraphQL(
        ReviewSlugsDocument,
        { first: PAGE_SIZE, language: localeToLanguageCode(locale) },
        { revalidate: 3600, tags: [listTag('review')] }
      ),
      fetchGraphQL(
        PageUrisDocument,
        { first: PAGE_SIZE, language: localeToLanguageCode(locale) },
        { revalidate: 3600, tags: [listTag('page')] }
      ),
    ]);
    return { locale, incidents, posts, reviews, pages };
  });
  // NO TAG. tags.ts has termTag(taxonomy, slug) but no LIST tag for a taxonomy
  // (Lesson 10.3's vocabulary), so a brand-new scapegoat does not reach this file
  // until the 3600 s window elapses. Naming the gap beats hand-typing a tag
  // string, which Lesson 10.3 forbids outright.
  const terms = fetchGraphQL(
    ScapegoatLeaderboardDocument,
    { first: PAGE_SIZE },
    { revalidate: 3600 }
  ).catch(() => null);

  const push = (path: string, modified: string | null | undefined): void => {
    const iso = isoInstant(modified);
    // OMIT lastModified rather than invent one. An invented date is a lie a crawler
    // will act on: it re-fetches a page that has not changed and skips one that has.
    entries.push(iso === null ? { url: url(path) } : { url: url(path), lastModified: iso });
  };

  const [localizedResults, termResults] = await Promise.all([Promise.all(localized), terms]);
  for (const { locale, incidents, posts, reviews, pages } of localizedResults) {
    for (const node of settled(incidents)?.incidents?.nodes ?? []) {
      if (node?.slug != null) push(`/${locale}/incidents/${node.slug}`, node.modifiedGmt);
    }
    for (const node of settled(posts)?.posts?.nodes ?? []) {
      if (node?.slug != null) push(`/${locale}/blog/${node.slug}`, node.modifiedGmt);
    }
    for (const node of settled(reviews)?.techReviews?.nodes ?? []) {
      if (node?.slug != null) push(`/${locale}/reviews/${node.slug}`, node.modifiedGmt);
    }
    for (const node of termResults?.scapegoats?.nodes ?? []) {
      // A TERM has no modification date — wp_term_taxonomy does not store one — so
      // this entry has no lastModified. Key Concept 3.
      if (node?.slug != null) push(`/${locale}/scapegoats/${node.slug}`, null);
    }
    for (const node of settled(pages)?.pages?.nodes ?? []) {
      const segments = stripLocalePrefix(node?.uri ?? '')
        .split('/')
        .filter((segment) => segment !== '');
      const first = segments[0];
      // length 0 is the front page, which [locale]/page.tsx owns and staticEntries
      // already lists. A RESERVED first segment is owned by a dedicated route file,
      // so [...slug] never renders it — listing it would advertise a URL that
      // resolves to a different page than the sitemap claims.
      if (segments.length === 0 || first === undefined || RESERVED.has(first)) continue;
      // A translation of a Next-owned page (hobt-de) is not reserved by name, but
      // [...slug] 404s it, so the sitemap must not list it.
      if (node != null && isReservedGroup(node, RESERVED)) continue;
      push(`/${locale}/${segments.join('/')}`, node?.modifiedGmt);
    }
  }

  return entries;
}
