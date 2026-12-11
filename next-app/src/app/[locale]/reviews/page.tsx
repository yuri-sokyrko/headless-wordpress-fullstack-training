import type { Metadata } from 'next';

import Link from 'next/link';
import { ReviewsListDocument } from '@/gql/graphql';
import { fetchGraphQL } from '@/lib/graphql/client';
import { listTag } from '@/lib/graphql/tags';
import { archiveMetadata } from '@/lib/seo/yoastToMetadata';
import { alternatesForPath } from '@/lib/seo/alternates';
import { isLocale, localeToLanguageCode } from '@/lib/i18n/locale';
import { notFound } from 'next/navigation';

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const meta = archiveMetadata({
    heading: 'The reviews',
    description: 'Ratings for the tools and vendors that caused the incidents.',
    path: `/${locale}/reviews`,
  });

  return {
    ...meta,
    alternates: { ...meta.alternates, ...alternatesForPath((target) => `/${target}/reviews`) },
  };
}

export default async function ReviewsPage({
  params,
}: {
  readonly params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) notFound();

  const { techReviews } = await fetchGraphQL(
    ReviewsListDocument,
    { first: 8, language: localeToLanguageCode(locale) },
    { revalidate: 3600, tags: [listTag('review', locale)] }
  );

  return (
    <>
      <h1>Tech Reviews</h1>
      <ul>
        {(techReviews?.nodes ?? []).map((review) => {
          if (review.slug === null) return null;
          const f = review.techReviewFields;
          return (
            <li key={review.id}>
              <Link href={`/${locale}/reviews/${review.slug}`}>{review.title ?? review.slug}</Link>
              <p>
                {f?.companyName ?? 'Unknown company'} — verdict{' '}
                <strong>{f?.verdict ?? 'unrated'}</strong>, overall {f?.ratingOverall ?? '-'}/10
                (DX{' '}
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
