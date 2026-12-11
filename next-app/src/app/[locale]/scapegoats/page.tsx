import type { Metadata } from 'next';

import { fetchGraphQL } from '@/lib/graphql/client';
import { ScapegoatLeaderboardDocument } from '@/gql/graphql';
import { listTag, taxonomyListTag } from '@/lib/graphql/tags';
import { archiveMetadata } from '@/lib/seo/yoastToMetadata';
import { alternatesForPath } from '@/lib/seo/alternates';

export const revalidate = 600;
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const meta = archiveMetadata({
    heading: 'The blame leaderboard',
    description: 'Who or what has been held responsible, ranked by incident count.',
    path: `/${locale}/scapegoats`,
  });

  return {
    ...meta,
    alternates: { ...meta.alternates, ...alternatesForPath((target) => `/${target}/scapegoats`) },
  };
}

export default async function ScapegoatsPage() {
  // The ten seeded terms from appendix 03 §2, ordered by wp_term_taxonomy.count.
  const { scapegoats } = await fetchGraphQL(
    ScapegoatLeaderboardDocument,
    { first: 10 },
    // TWO tags, both real dependencies. The set of terms changes when an editor
    // adds or renames one; `count` changes on every incident publish. Lesson
    // 10.3's policy table promised exactly these two strings.
    { revalidate: 600, tags: [taxonomyListTag('scapegoat'), listTag('incident')] }
  );

  return (
    <>
      <h1>The Blame Leaderboard</h1>
      <ol>
        {(scapegoats?.nodes ?? []).map((scapegoat) => (
          <li key={scapegoat.id}>
            <strong>{scapegoat.name ?? 'Unnamed'}</strong> — blamed {scapegoat.count ?? 0} times
            {scapegoat.scapegoatProfile?.tagline ? (
              <em> “{scapegoat.scapegoatProfile.tagline}”</em>
            ) : null}
            {typeof scapegoat.scapegoatProfile?.defensiveness === 'number' ? (
              <span> (defensiveness {scapegoat.scapegoatProfile.defensiveness}/10)</span>
            ) : null}
          </li>
        ))}
      </ol>
      <p>
        There is no per-scapegoat page yet — <code>scapegoats/[slug]</code> arrives with the
        rendering-strategy pass in Module 18, together with the pagination this list does not need.
      </p>
    </>
  );
}
