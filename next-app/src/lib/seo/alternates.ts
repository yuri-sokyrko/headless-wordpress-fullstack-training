// The hreflang cluster, in one place. Reciprocal because every page in the group
// runs the same function over the same group; self-inclusive because the current
// node is added back to a `translations` list that never contains it (Lesson
// 20.2 section 4).
import type { Metadata } from 'next';

import {
  availableLocales,
  localeToLanguageCode,
  type LocalisedNode,
  type TranslationLink,
} from '@/lib/i18n/locale';
import { routing, type Locale } from '@/lib/i18n/routing';

/**
 * Absolute URLs, because `alternates.languages` is a cross-origin claim: a
 * relative value would resolve against whichever host served the page, which is
 * the same reason Lesson 19.2 rewrites Yoast's canonical host.
 *
 * `metadataBase` (set once in the root layout) resolves relative canonicals, but
 * hreflang entries are the one place this project spells the origin out — a
 * cluster is only meaningful between origins that agree.
 */
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

function absolute(path: string): string {
  return `${SITE_URL}${path}`;
}

type Languages = Record<string, string>;

function withXDefault(languages: Languages, defaultUrl: string): Metadata['alternates'] {
  return {
    languages: {
      ...languages,
      // NOT a language: "use this when nothing matched". Points at the default
      // locale, and the literal key is what Next renders as hreflang="x-default".
      'x-default': defaultUrl,
    },
  };
}

/**
 * For a Next-owned path — an archive, the home page, `/hobt`. These exist in
 * every locale by construction, so the cluster needs no data: three locales plus
 * x-default is FOUR entries, which is the number Module 21's Starting State
 * asserts against `/de/incidents`.
 */
export function alternatesForPath(path: (locale: Locale) => string): Metadata['alternates'] {
  const languages: Languages = {};

  for (const locale of routing.locales) {
    languages[locale] = absolute(path(locale));
  }

  return withXDefault(languages, absolute(path(routing.defaultLocale)));
}

/**
 * For a document. A locale with no version of this document contributes NO
 * entry — so the false claim "the English page is the German version" is
 * unrepresentable rather than merely discouraged.
 *
 * `href` is the same callback shape `requireLocalisedNode()` takes in Lesson
 * 20.2, because only the route knows whether its URLs are slug-shaped or
 * uri-shaped.
 */
export function alternatesForNode(
  node: LocalisedNode,
  href: (locale: Locale, target: TranslationLink) => string
): Metadata['alternates'] {
  const byLocale = new Map<Locale, TranslationLink>();

  // The node itself FIRST — `translations` never contains it, and forgetting
  // this line is the "no return tags" error in Search Console.
  if (node.language?.code != null) {
    for (const locale of routing.locales) {
      // localeToLanguageCode, never locale.toUpperCase() — Lesson 20.2 section 5.
      if (node.language.code === localeToLanguageCode(locale)) byLocale.set(locale, node);
    }
  }

  for (const sibling of node.translations ?? []) {
    if (sibling == null) continue;

    for (const locale of routing.locales) {
      if (sibling.language?.code === localeToLanguageCode(locale)) byLocale.set(locale, sibling);
    }
  }

  const languages: Languages = {};

  for (const locale of availableLocales(node)) {
    const target = byLocale.get(locale);
    if (target !== undefined) languages[locale] = absolute(href(locale, target));
  }

  // The default locale's URL if it exists, otherwise this document's own — a
  // German-only document still needs an x-default, and pointing it at a URL that
  // does not exist is worse than pointing it at the only one that does.
  const fallback = byLocale.get(routing.defaultLocale) ?? node;

  return withXDefault(languages, absolute(href(routing.defaultLocale, fallback)));
}
