// Every WordPress page, rendered through the same BlockRenderer. This is the PURE
// case: a title and a block tree, no field group. Read it next to hobt/page.tsx —
// Key Concept 8 is the contrast between the two.
import { notFound } from 'next/navigation';

import type { Metadata } from 'next';

import { BlockRenderer } from '@/components/blocks/BlockRenderer';
import { PageByUriDocument, PageUrisDocument } from '@/gql/graphql';
import { fetchGraphQL } from '@/lib/graphql/client';
import { listTag, pageTag } from '@/lib/graphql/tags';
import { notFoundMetadata, yoastToMetadata } from '@/lib/seo/yoastToMetadata';
import { breadcrumbJsonLd, jsonLdScriptProps } from '@/lib/seo/jsonLd';
import {
  decodeSegment,
  isLocale,
  isReservedGroup,
  LOCALES,
  localeToLanguageCode,
  localePathFromUri,
  stripLocalePrefix,
  requireLocalisedNode,
} from '@/lib/i18n/locale';
import { alternatesForPath } from '@/lib/seo/alternates';

// Lesson 10.3's policy table. Pages change by editorial action, so 3600 until
// Module 18's webhook makes it immediate.
export const revalidate = 3600;

/**
 * First segments that a dedicated route file already owns. Next resolves the
 * specific segment first, so a WordPress page at one of these URIs is
 * unreachable through this route — excluding them here stops
 * generateStaticParams claiming to pre-render something it cannot. Key Concept 7.
 */
const RESERVED = new Set(['hobt', 'blog', 'incidents', 'reviews', 'scapegoats']); // not-a-cache-tag:  route segments

export async function generateStaticParams(): Promise<Array<{ locale: string; slug: string[] }>> {
  const params: Array<{ locale: string; uri: string }> = [];

  for (const locale of LOCALES) {
    const uris: string[] = [];

    const data = await fetchGraphQL(
      PageUrisDocument,
      { first: 50, language: localeToLanguageCode(locale) },
      { revalidate: 3600, tags: [listTag('page', locale)] }
    );

    for (const node of data.pages?.nodes ?? []) {
      if (typeof node?.uri === 'string' && !isReservedGroup(node, RESERVED)) {
        uris.push(node.uri);
      }
    }

    params.push(...uris.map((uri) => ({ locale, uri })));
  }

  return (
    params
      .map(({ locale, uri }) => ({
        locale,
        slug: stripLocalePrefix(uri)
          .split('/')
          .filter((segment) => segment !== ''),
      }))
      // length 0 is the front page, whose uri is "/". [locale]/page.tsx owns that,
      // and a catch-all cannot match zero segments anyway — [[...slug]] would.
      .filter(({ slug }) => slug.length > 0 && !RESERVED.has(slug[0] ?? ''))
  );
}

const cacheOptions = (name: string, locale: string) => ({
  revalidate: 3600,
  tags: [pageTag(name, locale), listTag('page', locale)],
});

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ locale: string; slug: readonly string[] }>;
}): Promise<Metadata> {
  const { locale, slug: rawSlug } = await params;
  const slug = rawSlug.map(decodeSegment);

  const uri = `/${slug.join('/')}/`;
  const name = slug[slug.length - 1] ?? 'index';

  try {
    if (!isLocale(locale)) notFound();

    const options = cacheOptions(name, locale);
    const data = await fetchGraphQL(PageByUriDocument, { uri }, options);
    const page = data.page;

    if (page === null) return notFoundMetadata();

    const meta = yoastToMetadata({
      seo: page.seo,
      title: page.title,
      summary: null,
      path: `/${locale}/${uri}`,
      ogType: 'website',
    });

    return {
      ...meta,
      alternates: { ...meta.alternates, ...alternatesForPath((target) => `/${target}${uri}`) },
    };
  } catch {
    return notFoundMetadata();
  }
}

export default async function WordPressPage({
  params,
}: {
  readonly params: Promise<{ locale: string; slug: readonly string[] }>;
}) {
  // Next 16: params is a Promise, and every access is awaited.
  const { locale, slug: rawSlug } = await params;
  const slug = rawSlug.map(decodeSegment);

  if (!isLocale(locale)) notFound();

  // Leading AND trailing slash, which is what WordPress stores in `uri`.
  const uri = `/${slug.join('/')}/`;

  // The LAST segment is the WordPress post_name, which is what Module 18's
  // webhook will build its tag from — pageTag('hobt') in Lesson 11.5, same shape.
  // noUncheckedIndexedAccess (Lesson 07.3) is why this needs the `??`.
  const name = slug[slug.length - 1] ?? 'index';

  const data = await fetchGraphQL(PageByUriDocument, { uri }, cacheOptions(name, locale));

  const page = requireLocalisedNode(data.page, {
    locale,
    href: localePathFromUri,
  });

  // A page reachable through a DEDICATED route is not reachable through the
  // catch-all — in ANY language. `hobt` is reserved, but its German translation's
  // slug is `hobt-de`, which is not, so /de/hobt-de would render the same content
  // as /de/hobt with a different heading and no SCF group: two URLs, one document,
  // and Lesson 19.4's sitemap would list both.
  //
  // Ask the translation group rather than extending RESERVED with fixture slugs.
  if (isReservedGroup(page, RESERVED)) notFound();

  const jsonLd = jsonLdScriptProps([
    breadcrumbJsonLd([
      { name: 'Home', path: `/${locale}` },
      { name: page.title ?? 'Page', path: `/${locale}/${name}` },
    ]),
  ]);

  return (
    <>
      {jsonLd !== null && <script {...jsonLd} />}
      <h1 className="text-3xl font-semibold tracking-tight">{page.title}</h1>
      <BlockRenderer blocks={page.editorBlocks} locale={locale} />
    </>
  );
}
