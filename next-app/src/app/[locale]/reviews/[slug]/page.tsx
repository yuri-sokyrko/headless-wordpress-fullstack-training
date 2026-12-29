import { notFound } from 'next/navigation';
import { draftMode } from 'next/headers';

import type { Metadata } from 'next';

import { ReviewBySlugDocument, ReviewSlugsDocument } from '@/gql/graphql';
import { fetchGraphQL, fetchGraphQLAuthed } from '@/lib/graphql/client';
import { reviewTag, listTag } from '@/lib/graphql/tags';
import { readPreviewToken } from '@/lib/auth/cookies';
import { reviewJsonLd, breadcrumbJsonLd, jsonLdScriptProps } from '@/lib/seo/jsonLd';
import { alternatesForNode } from '@/lib/seo/alternates';
import { notFoundMetadata, yoastToMetadata } from '@/lib/seo/yoastToMetadata';
import {
  decodeSegment,
  isLocale,
  LOCALES,
  localeToLanguageCode,
  requireLocalisedNode,
  type TranslationLink,
} from '@/lib/i18n/locale';

import { BlockRenderer } from '@/components/blocks/BlockRenderer';

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams(): Promise<Array<{ locale: string; slug: string }>> {
  const params: Array<{ locale: string; slug: string }> = [];

  for (const locale of LOCALES) {
    const slugs: string[] = [];

    const data = await fetchGraphQL(ReviewSlugsDocument, {
      first: 20,
      language: localeToLanguageCode(locale),
    });

    for (const node of data.techReviews?.nodes ?? []) {
      if (typeof node?.slug === 'string') {
        slugs.push(node.slug);
      }
    }

    params.push(...slugs.map((slug) => ({ locale, slug })));
  }

  return params;
}

const hrefForReview = (locale: string, node: TranslationLink): string =>
  `/${locale}/reviews/${node.slug ?? ''}`;

const cacheOptions = (slug: string, locale: string) => ({
  revalidate: 3600,
  tags: [reviewTag(slug, locale), listTag('review', locale)],
});

function describeReview(
  techReview: {
    techReviewFields?: {
      readonly companyName?: string | null;
      readonly ratingOverall: number | null;
      readonly verdict: string | null;
    } | null;
  } | null
): string | null {
  const fields = techReview?.techReviewFields;
  const parts = [
    fields?.companyName != null ? `${fields?.companyName} scores` : null,
    fields?.ratingOverall != null ? `${fields?.ratingOverall}/10` : null,
    fields?.verdict != null ? `- ${fields?.verdict}` : null,
  ].filter((part): part is string => part !== null);

  return parts.length > 0 ? `${parts.join(' ')}.` : null;
}

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug: rawSlug } = await params;
  const slug = decodeSegment(rawSlug);

  try {
    if (!isLocale(locale)) notFound();

    const options = cacheOptions(slug, locale);
    const data = await fetchGraphQL(ReviewBySlugDocument, { slug }, options);
    const techReview = data.techReview;

    if (techReview === null) return notFoundMetadata();

    const meta = yoastToMetadata({
      seo: techReview.seo,
      title: techReview.title,
      summary: describeReview(techReview),
      path: `/${locale}/reviews/${slug}`,
      ogType: 'article',
    });

    return {
      ...meta,
      alternates: { ...meta.alternates, ...alternatesForNode(techReview, hrefForReview) },
    };
  } catch {
    return notFoundMetadata();
  }
}

export default async function ReviewsPage({
  params,
}: {
  readonly params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug: rawSlug, locale } = await params;
  const slug = decodeSegment(rawSlug);

  if (!isLocale(locale)) notFound();

  const { isEnabled } = await draftMode();
  const previewJwt = isEnabled ? await readPreviewToken() : null;

  const data =
    previewJwt === null
      ? await fetchGraphQL(ReviewBySlugDocument, { slug }, cacheOptions(slug, locale))
      : await fetchGraphQLAuthed(
          ReviewBySlugDocument,
          { slug, asPreview: true },
          { kind: 'user', jwt: previewJwt }
        );

  const techReview = requireLocalisedNode(data.techReview, {
    locale,
    href: (target, node) => `/${target}/reviews/${node.slug ?? ''}`,
  });

  const f = techReview.techReviewFields;

  const jsonLd = jsonLdScriptProps([
    reviewJsonLd({
      itemName: f?.companyName,
      ratingValue: f?.ratingOverall,
      datePublished: f?.reviewedAt,
      path: `/${locale}/reviews/${slug}`,
      reviewBody: f?.verdict,
    }),
    breadcrumbJsonLd([
      { name: 'Home', path: `/${locale}` },
      { name: 'The reviews', path: `/${locale}/reviews` },
      { name: techReview.title ?? 'Review', path: `/${locale}/reviews/${slug}` },
    ]),
  ]);

  return (
    <>
      {jsonLd !== null && <script {...jsonLd} />}
      <h1>{techReview.title ?? 'Untitled review'}</h1>
      <p>
        {f?.companyName ?? 'Unknown company'} · reviewed {f?.reviewedAt ?? 'date unknown'} · verdict{' '}
        <strong>{f?.verdict ?? 'unrated'}</strong>
      </p>
      {/* STRUCTURED: four numbers this page can sort, badge, chart or hide. */}
      <dl>
        <dt>Overall</dt>
        <dd>{f?.ratingOverall ?? '-'}/10</dd>
        <dt>Developer experience</dt>
        <dd>{f?.ratingDx ?? '-'}/10</dd>
        <dt>Documentation</dt>
        <dd>{f?.ratingDocs ?? '-'}/10</dd>
        <dt>Incident response</dt>
        <dd>{f?.ratingIncidentResponse ?? '-'}/10</dd>
      </dl>

      {/* STRUCTURED: the repeaters. Every level nullable — Key Concept 7. */}
      <h2>Pros</h2>
      <ul>{f?.pros?.map((row) => (row?.item ? <li key={row.item}>{row.item}</li> : null))}</ul>

      <h2>Cons</h2>
      <ul>{f?.cons?.map((row) => (row?.item ? <li key={row.item}>{row.item}</li> : null))}</ul>

      <BlockRenderer blocks={techReview.editorBlocks} locale={locale} />
    </>
  );
}
