import { notFound, redirect } from 'next/navigation';

import type { Metadata } from 'next';

import { HobtCtaBand } from '@/components/hobt/HobtCtaBand';
import { HobtHero } from '@/components/hobt/HobtHero';
import { HobtModules } from '@/components/hobt/HobtModules';
import { HobtTestimonials } from '@/components/hobt/HobtTestimonials';
import { HobtPromoDocument } from '@/gql/graphql';
import { fetchGraphQL } from '@/lib/graphql/client';
import { listTag, pageTag } from '@/lib/graphql/tags';
import { BlockRenderer } from '@/components/blocks/BlockRenderer';
import { LeadForm } from '@/components/hobt/LeadForm';
import {
  breadcrumbJsonLd,
  faqEntriesFromBlocks,
  faqJsonLd,
  jsonLdScriptProps,
} from '@/lib/seo/jsonLd';
import { notFoundMetadata, yoastToMetadata } from '@/lib/seo/yoastToMetadata';
import { alternatesForPath } from '@/lib/seo/alternates';
import { DEFAULT_LOCALE, isLocale, siblingIn, type Locale } from '@/lib/i18n/locale';

// STATIC, and the reason is commercial rather than technical (Key Concept 8).
// Conversion is measured on this page, so it must change when an editor changes
// it and at no other time. `false` means "cached until a tag drops it", and the
// tag is dropped by the webhook in Lesson 18.3.
//
// This makes the webhook LOAD-BEARING: there is no timer behind it any more.
// Lesson 18.4's runbook entry is the response to that, and it is not optional.
export const revalidate = false;

// From Step 1, read out of WordPress rather than assumed.
const HOBT_URI = '/hobt/';

const cacheOptions = (locale: string) => ({
  revalidate: false as const,
  tags: [pageTag('hobt', locale), listTag('page', locale)],
});

type HobtPage = NonNullable<Awaited<ReturnType<typeof fetchHobtSource>>['page']>;

const fetchHobtSource = (locale: Locale) =>
  fetchGraphQL(HobtPromoDocument, { uri: HOBT_URI }, cacheOptions(locale));

/**
 * The landing page for `locale`: `null` when there is no page at all, `'untranslated'`
 * when the English page exists but has no sibling in this locale.
 *
 * `/hobt/` is the ENGLISH uri and it never changes, which is what makes it a usable
 * key. Lesson 11.5 read this value out of WordPress rather than guessing it. The
 * translated page is reached through the translation map, never by guessing `hobt-de`.
 * Both generateMetadata and the page call this, and the fetches share cache keys.
 */
async function resolveHobtPage(locale: Locale): Promise<HobtPage | 'untranslated' | null> {
  const source = await fetchHobtSource(locale);

  if (source.page == null) return null;
  if (locale === DEFAULT_LOCALE) return source.page;

  const sibling = siblingIn(source.page, locale);

  if (sibling === null) return 'untranslated';

  const translated = await fetchGraphQL(
    HobtPromoDocument,
    { uri: sibling.uri ?? '' },
    cacheOptions(locale)
  );

  return translated.page ?? null;
}

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  try {
    if (!isLocale(locale)) return notFoundMetadata();

    const page = await resolveHobtPage(locale);

    // Untranslated: the page itself redirects to the default locale. Metadata for
    // a URL that never renders is not worth a second fetch.
    if (page === null || page === 'untranslated') return notFoundMetadata();

    const meta = yoastToMetadata({
      seo: page.seo,
      title: page.title,
      summary: page.hobtPromo?.subheadline ?? null,
      path: `/${locale}/hobt`,
      ogType: 'website',
    });

    return {
      ...meta,
      alternates: { ...meta.alternates, ...alternatesForPath((target) => `/${target}/hobt`) },
    };
  } catch {
    return notFoundMetadata();
  }
}

// From Step 1, read out of WordPress rather than assumed.
export default async function HobtPage({
  params,
}: {
  readonly params: Promise<{ locale: string }>;
}) {
  // Next 16: params is a Promise.
  const { locale } = await params;

  if (!isLocale(locale)) notFound();

  const resolved = await resolveHobtPage(locale);

  if (resolved === null) notFound();

  // No translated landing page: the default locale, flagged. The same policy as
  // every node route, reached through a different door. `?from=` is concatenated,
  // never URLSearchParams (Key Concept 8).
  if (resolved === 'untranslated') redirect(`/${DEFAULT_LOCALE}/hobt?from=${locale}`);

  const page = resolved;
  const promo = page.hobtPromo;

  // A page whose field group was never saved cannot render, and a 404 is honest.
  // Lesson 10.4's not-found.tsx renders it.
  if (promo == null) notFound();

  const jsonLd = jsonLdScriptProps([
    faqJsonLd(faqEntriesFromBlocks(page.editorBlocks)),
    breadcrumbJsonLd([
      { name: 'Home', path: `/${locale}` },
      { name: page.title ?? 'HOBT', path: `/${locale}/hobt` },
    ]),
  ]);

  return (
    <>
      {jsonLd !== null && <script {...jsonLd} />}
      <HobtHero
        locale={locale}
        headline={promo.headline}
        subheadline={promo.subheadline}
        priceUsd={promo.priceUsd}
        seatsLeft={promo.seatsLeft}
        heroImage={promo.heroImage?.node ?? null}
      >
        {/* HobtCtaBand, instance one — inside the hero, via `children`. */}
        <HobtCtaBand
          heading="Stop blaming DNS. Start shipping."
          blurb={null}
          startNowUrl={promo.startNowUrl}
          demoBookingUrl={promo.demoBookingUrl}
          locale={locale}
        />
      </HobtHero>

      <BlockRenderer blocks={page.editorBlocks} locale={locale} />

      <HobtModules heading="What you will learn" modules={promo.modules} />

      <HobtTestimonials heading="What graduates say" testimonials={promo.testimonials} />

      <section aria-labelledby="hobt-closing-heading" className="border-border border-t py-12">
        <h2 id="hobt-closing-heading" className="sr-only">
          Get started
        </h2>
        {/* HobtCtaBand, instance two — same component, different props, no
            positional flag anywhere. That is Key Concept 2, proved. */}
        <HobtCtaBand
          heading="Ready to omit blaming tech?"
          blurb="Nine modules. One incident-free quarter. Probably."
          startNowUrl={promo.startNowUrl}
          demoBookingUrl={promo.demoBookingUrl}
          locale={locale}
          leadSource="hobt-footer"
        />
      </section>

      <section id="lead" className="mx-auto w-full max-w-md py-16">
        <h2 className="text-2xl font-semibold tracking-tight">Book a demo</h2>
        <LeadForm source="hobt-footer" locale={locale} demoBookingUrl={promo.demoBookingUrl} />
      </section>
    </>
  );
}
