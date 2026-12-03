import { notFound } from 'next/navigation';
import { draftMode } from 'next/headers';

import type { Metadata } from 'next';

import { fetchGraphQL, fetchGraphQLAuthed } from '@/lib/graphql/client';
import { PostBySlugDocument, PostsSlugDocument } from '@/gql/graphql';
import { postTag, listTag } from '@/lib/graphql/tags';
import { readPreviewToken } from '@/lib/auth/cookies';
import { articleJsonLd, breadcrumbJsonLd, jsonLdScriptProps } from '@/lib/seo/jsonLd';
import { notFoundMetadata, yoastToMetadata, stripTags } from '@/lib/seo/yoastToMetadata';

import { BlockRenderer } from '@/components/blocks/BlockRenderer';

export const revalidate = 3600;
export const dynamicParams = true;

// Runs at build time. Both params, because [locale] is dynamic too.
export async function generateStaticParams(): Promise<Array<{ locale: string; slug: string }>> {
  const data = await fetchGraphQL(PostsSlugDocument, { first: 50 });

  return (data.posts?.nodes ?? []).flatMap((post) =>
    post.slug === null ? [] : [{ locale: 'en', slug: post.slug }]
  );
}

const cacheOptions = (slug: string) => ({
  revalidate: 3600,
  tags: [postTag(slug), listTag('post')],
});

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;

  try {
    const options = cacheOptions(slug);
    const data = await fetchGraphQL(PostBySlugDocument, { slug }, options);
    const post = data.post;

    if (post === null) return notFoundMetadata();

    return yoastToMetadata({
      seo: post.seo,
      title: post.title,
      summary: post.excerpt,
      path: `/${locale}/blog/${slug}`,
      ogType: 'article',
    });
  } catch {
    return notFoundMetadata();
  }
}

export default async function PostPage({
  params,
}: {
  readonly params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const { isEnabled } = await draftMode();
  const previewJwt = isEnabled ? await readPreviewToken() : null;

  const data =
    previewJwt === null
      ? await fetchGraphQL(PostBySlugDocument, { slug }, cacheOptions(slug))
      : await fetchGraphQLAuthed(
          PostBySlugDocument,
          { slug, asPreview: true },
          { kind: 'user', jwt: previewJwt }
        );

  const { post } = data;

  if (post == null) notFound();

  const jsonLd = jsonLdScriptProps([
    articleJsonLd({
      headline: post.title,
      description: stripTags(post.excerpt ?? ''),
      path: `/${locale}/blog/${slug}`,
      datePublishedGmt: post.dateGmt,
      dateModifiedGmt: post.modifiedGmt,
      // If this is empty the Article node disappears, on purpose. A post with no
      // WordPress author is a content bug and structured data should not paper
      // over it — Key Concept 3.
      authorName: post.author?.node?.name,
      imageUrl: post.featuredImage?.node?.sourceUrl,
    }),
    breadcrumbJsonLd([
      { name: 'Home', path: `/${locale}` },
      { name: 'The blog', path: `/${locale}/blog` },
      { name: post.title ?? 'Post', path: `/${locale}/blog/${slug}` },
    ]),
  ]);

  return (
    <>
      {jsonLd !== null && <script {...jsonLd} />}

      <h1>{post.title ?? 'Untitled post'}</h1>
      {post.date ? <time dateTime={post.date}>{post.date.slice(0, 10)}</time> : null}

      <BlockRenderer blocks={post.editorBlocks} locale={locale} />
    </>
  );
}
