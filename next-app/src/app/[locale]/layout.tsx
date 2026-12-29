import type { Metadata } from 'next';
import { type ReactNode } from 'react';
import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import { I18nProvider } from 'next-i18next/client';
import { Inter } from 'next/font/google';

import { dirOf, isLocale } from '@/lib/i18n/locale';
// import { routing } from '@/lib/i18n/routing';
import { generateI18nStaticParams, getResources, getT } from '@/lib/i18n/server';
import { fetchGraphQL } from '@/lib/graphql/client';
import { siteTag } from '@/lib/graphql/tags';
import { jsonLdScriptProps, organizationJsonLd } from '@/lib/seo/jsonLd';
import { SiteChromeDocument } from '@/gql/graphql';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SkipLink } from '@/components/layout/SkipLink';
import { RouteFocus } from '@/components/layout/RouteFocus';
import { PreviewBanner } from '@/components/preview/PreviewBanner';
import { WebVitals } from '@/components/layout/WebVitals';

import './globals.css';

const bttSans = Inter({
  // latin covers en AND de: ä ö ü ß all live below U+0100, so `latin-ext` is
  // not needed. cyrillic covers uk: U+0400-045F plus U+0490-0491, which is
  // where і ї є ґ are. `cyrillic-ext` carries historic Slavonic glyphs and ₴,
  // and this app prices in USD — add it the day a price is shown in hryvnia.
  //
  // Omitting `cyrillic` fails SILENTLY: /uk renders Cyrillic from the fallback
  // font, so /uk gets two typefaces and two sets of metrics on one page, and
  // nothing — not the build, not tsc, not ESLint, not Lighthouse — says so.
  // Key Concept 7, and Verification greps for this literal string.
  subsets: ['latin', 'cyrillic'],

  // Render immediately in the fallback, repaint when the file lands. `block`
  // would show invisible text for up to 3s, which is a worse trade on a site
  // whose LCP element is sometimes a headline.
  display: 'swap',

  // adjustFontFallback is TRUE by default and is left at its default on
  // purpose: Next reads Inter's real metrics at build time and generates an
  // Arial-based fallback with size-adjust/ascent-override applied, so the swap
  // costs almost no CLS. Setting it to false means hand-computing four
  // descriptors from the font binary. Key Concept 6.
  //
  // `fallback` is what applies if the self-hosted file 404s entirely.
  fallback: ['system-ui', 'arial'],

  // Both handles are taken: `.className` sets font-family directly and is what
  // Step 3 puts on <html>; `.variable` exposes --font-btt-sans so a future
  // Tailwind theme key or a component can reach it without importing this file.
  variable: '--font-btt-sans',
});

export const metadata: Metadata = {
  title: 'Blame The Tech',
  description: 'Incident reports, blame assignment, and reviews nobody asked for.',
  // Makes relative URLs in Open Graph tags absolute. Module 19 KEEPS this export —
  // it is the parent every route's generateMetadata merges into — and adds
  // generateMetadata to the ROUTE files, reading Yoast's output per node.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
};

/**
 * Every locale, pre-rendered. Without this the `[locale]` segment has no known
 * values and nothing below it can be statically generated — which would undo
 * Lesson 18.1 quietly. The package helper returns `[{ locale: 'en' }, …]`,
 * keyed by `localeParamName`.
 */
export function generateStaticParams(): Array<{ locale: string }> {
  return generateI18nStaticParams<'locale'>();
}

/**
 * The namespaces client islands genuinely use. NOT every namespace: `home`,
 * `blog`, `reviews`, `scapegoats` and `locale` only ever render on the server.
 * `auth` and `incidentForm` are absent too: no client component calls `useT` with either,
 * and neither has a catalogue entry in `src/messages/*.json`.
 * Key Concept 7; Lesson 21.3 measures it.
 */
const CLIENT_NAMESPACES = ['common', 'nav', 'incidents', 'hobt'];

export default async function LocaleLayout({
  children,
  params,
}: {
  readonly children: ReactNode;
  readonly params: Promise<{ locale: string }>; // Next 16: params is a Promise. See Key Concept 4.
}) {
  const { locale } = await params;

  // A route param is a string. Proxy would have redirected an unknown
  // locale; this line is why deleting proxy.ts still makes nothing
  // reachable (Lesson 15.5's thesis).
  if (!isLocale(locale)) notFound();

  // No setRequestLocale() here, and no call on any page: getT() reads the
  // [locale] root param itself, which keeps the route static. Key Concept 3.
  const { i18n } = await getT();

  // Three arguments, and all three matter. WITHOUT the second and third,
  // getResources(i18n) serialises every namespace in every language into
  // every page: eleven namespaces times three locales, for strings that only
  // ever render on the server.
  const resources = getResources(i18n, CLIENT_NAMESPACES, [locale]);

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
    <html lang={locale} dir={dirOf(locale)} className={`${bttSans.className} ${bttSans.variable}`}>
      {/* No className, no font import, no globals.css. Module 11 owns all three. */}
      <body className="bg-background text-foreground min-h-dvh">
        <I18nProvider language={locale} resources={resources}>
          {/* FIRST child of <body>, before the header — so it is the first thing
            Tab reaches. Anything above it makes it useless. */}
          <SkipLink />
          <RouteFocus />

          {isPreview ? <PreviewBanner locale={locale} /> : null}

          <Header locale={locale} siteTitle={chrome.generalSettings?.title ?? 'Blame The Tech'} />

          {/* tabIndex={-1} is the detail everyone misses. Without it, following
            href="#main" scrolls the page but does NOT move keyboard focus in
            several browsers, so the next Tab continues from the skip link —
            straight back into the nav the user was skipping. Key Concept 6. */}
          <main id="main" tabIndex={-1} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8">
            {children}
          </main>

          <Footer />

          {organization !== null && <script {...organization} />}
        </I18nProvider>

        <WebVitals />
      </body>
    </html>
  );
}
