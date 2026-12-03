import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { draftMode } from 'next/headers';
import { fetchGraphQL } from '@/lib/graphql/client';
import { siteTag } from '@/lib/graphql/tags';
import { jsonLdScriptProps, organizationJsonLd } from '@/lib/seo/jsonLd';
import { SiteChromeDocument } from '@/gql/graphql';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SkipLink } from '@/components/layout/SkipLink';
import { PreviewBanner } from '@/components/preview/PreviewBanner';

import './globals.css';

export const metadata: Metadata = {
  title: 'Blame The Tech',
  description: 'Incident reports, blame assignment, and reviews nobody asked for.',
  // Makes relative URLs in Open Graph tags absolute. Module 19 KEEPS this export —
  // it is the parent every route's generateMetadata merges into — and adds
  // generateMetadata to the ROUTE files, reading Yoast's output per node.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
};

export function generateStaticParams(): Array<{ locale: string }> {
  return [{ locale: 'en' }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  readonly children: ReactNode;
  readonly params: Promise<{ locale: string }>; // Next 16: params is a Promise. See Key Concept 4.
}) {
  const { locale } = await params;
  const chrome = await fetchGraphQL(SiteChromeDocument, undefined, {
    revalidate: 3600,
    tags: [siteTag()],
  });
  const organization = jsonLdScriptProps([
    organizationJsonLd({
      name: chrome.generalSettings?.title,
      description: chrome.generalSettings?.description,
      socialLinks: chrome.siteSettings?.siteChrome?.socialLinks,
    }),
  ]);
  const { isEnabled: isPreview } = await draftMode();

  return (
    <html lang={locale}>
      {/* No className, no font import, no globals.css. Module 11 owns all three. */}
      <body className="bg-background text-foreground min-h-dvh">
        {/* FIRST child of <body>, before the header — so it is the first thing
            Tab reaches. Anything above it makes it useless. */}
        <SkipLink />

        {isPreview ? <PreviewBanner locale={locale} /> : null}

        <Header locale={locale} siteTitle={chrome.generalSettings?.title ?? 'Blame The Tech'} />

        {/* tabIndex={-1} is the detail everyone misses. Without it, following
            href="#main" scrolls the page but does NOT move keyboard focus in
            several browsers, so the next Tab continues from the skip link —
            straight back into the nav the user was skipping. Key Concept 6. */}
        <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8">
          {children}
        </main>

        <Footer />

        {organization !== null && <script {...organization} />}
      </body>
    </html>
  );
}
