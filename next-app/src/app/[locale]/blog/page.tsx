import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import Link from 'next/link';
import { fetchGraphQL } from '@/lib/graphql/client';
import { PostsListDocument } from '@/gql/graphql';
import { listTag } from '@/lib/graphql/tags';
import { archiveMetadata } from '@/lib/seo/yoastToMetadata';
import { alternatesForPath } from '@/lib/seo/alternates';
import { isLocale, localeToLanguageCode } from '@/lib/i18n/locale';

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const meta = archiveMetadata({
    heading: 'The blog',
    description: 'Long-form incident post-mortems, and opinions nobody solicited.',
    path: `/${locale}/blog`,
  });

  return {
    ...meta,
    alternates: { ...meta.alternates, ...alternatesForPath((target) => `${target}/blog`) },
  };
}

export default async function BlogPage({
  params,
}: {
  readonly params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) notFound();

  const { posts } = await fetchGraphQL(
    PostsListDocument,
    { first: 10, language: localeToLanguageCode(locale) },
    { revalidate: 3600, tags: [listTag('post', locale)] }
  );

  return (
    <>
      <h1>Blog</h1>
      <ul>
        {(posts?.nodes ?? []).map((post) =>
          post.slug === null ? null : (
            <li key={post.id}>
              {/* Compose the href from the locale you already awaited. Never a bare '/blog'. */}
              <Link href={`/${locale}/blog/${post.slug}`}>{post.title ?? post.slug}</Link>
              {post.date ? <time dateTime={post.date}>{post.date.slice(0, 10)}</time> : null}
            </li>
          )
        )}
      </ul>
    </>
  );
}
