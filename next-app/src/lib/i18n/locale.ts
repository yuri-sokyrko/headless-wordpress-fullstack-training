// The locale vocabulary, and the untranslated-content policy, in one module.
//
// NO `import 'server-only'`: `proxy.ts` imports LOCALES from here, and
// proxy is not a react-server context (Lesson 15.5 §3). The redirect helper
// below is only ever called from a Server Component, and `redirect()` throws a
// control-flow exception rather than performing I/O, so nothing here holds a
// secret or touches the network.
import { notFound, redirect } from 'next/navigation';

import { toLocalePath } from '@/components/layout/nav';
import { routing, type Locale } from '@/lib/i18n/routing';

export const LOCALES = routing.locales;
export const DEFAULT_LOCALE = routing.defaultLocale;
export type { Locale };

/** A route param is a string until something checks it. */
export function isLocale(value: string): value is Locale {
  return (routing.locales as readonly string[]).includes(value);
}

/**
 * Text direction per locale. All three current locales are `ltr`, so this looks
 * like ceremony — and it is the difference between "add Arabic" being a
 * configuration change and being a rewrite. Lesson 20.4 §7 argues it.
 */
export function dirOf(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'en' || locale === 'uk' || locale === 'de' ? 'ltr' : 'rtl';
}

/**
 * Next hands a dynamic segment over percent-encoded (`%D0%B2…`); WordPress stores
 * and looks up the decoded slug (`відмова-05`). Every route that passes a segment
 * to GraphQL or builds a cache tag decodes it here first. Malformed input is
 * returned as-is, so it simply fails to match and 404s instead of throwing a 500.
 */
export function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/**
 * The ONLY place a locale becomes a GraphQL enum value.
 *
 * A Record rather than `.toUpperCase()`: this is exhaustive over `Locale`, so
 * adding a locale to LOCALES fails type-check HERE, in the one file that has to
 * change. It also survives a region subtag — `pt-BR` maps to `PT_BR`, which no
 * string operation you would reach for produces (Key Concept 5).
 */
const LANGUAGE_CODE = {
  en: 'EN',
  uk: 'UK',
  de: 'DE',
} as const satisfies Record<Locale, string>;

type LanguageCodeEnum = (typeof LANGUAGE_CODE)[Locale];

export function localeToLanguageCode(locale: Locale): LanguageCodeEnum {
  return LANGUAGE_CODE[locale];
}

/** The shape `TranslationFields` produces, structurally typed. */
export type TranslationLink = {
  readonly language?: { readonly code?: LanguageCodeEnum | null } | null;
  readonly slug?: string | null;
  readonly uri?: string | null;
};

export type LocalisedNode = TranslationLink & {
  readonly translations?: readonly (TranslationLink | null)[] | null;
};

/** The sibling in `locale`, or null. Never the node itself — `translations` cannot contain it. */
export function siblingIn(node: LocalisedNode, locale: Locale): TranslationLink | null {
  const wanted = localeToLanguageCode(locale);

  return (
    (node.translations ?? []).find(
      (sibling): sibling is TranslationLink => sibling?.language?.code === wanted
    ) ?? null
  );
}

/** Every locale this document genuinely exists in, including its own. Lesson 20.4 builds hreflang from this. */
export function availableLocales(node: LocalisedNode): readonly Locale[] {
  const codes = new Set<LanguageCodeEnum>();

  if (node.language?.code != null) {
    codes.add(node.language.code);
  }

  for (const sibling of node.translations ?? []) {
    if (sibling?.language?.code != null) {
      codes.add(sibling?.language?.code);
    }
  }

  return LOCALES.filter((locale) => codes.has(localeToLanguageCode(locale)));
}

/**
 * THE UNTRANSLATED-CONTENT POLICY, in one place. Key Concept 8's four cases.
 *
 * `href` builds the Next path for one node in one locale, because only the route
 * knows whether its URLs are slug-shaped (`/de/incidents/<slug>`) or uri-shaped
 * (`/de/<uri>`). Everything else is identical for every route, which is the whole
 * reason this is a function and not six copies of a branch.
 *
 * Returns the node, or throws Next's redirect/notFound control-flow exception —
 * so a route may treat the result as non-null.
 */
export function requireLocalisedNode<T extends LocalisedNode>(
  node: T | null | undefined,
  options: {
    readonly locale: Locale;
    readonly href: (locale: Locale, node: TranslationLink) => string;
  }
): T {
  const { locale, href } = options;

  // 1. Nothing at this slug in any language. A real 404 — Lesson 10.4's
  //    not-found.tsx renders it, and Lesson 19.4's sitemap never listed it.
  if (node == null) notFound();

  // 2. The URL's locale and the document's language agree. The common case.
  if (node.language?.code === localeToLanguageCode(locale)) return node;

  // 3. A sibling exists in the requested locale, so this URL is the WRONG URL for
  //    a document that does exist here. Normalise rather than bounce to English:
  //    an old English link shared with a German reader lands on the German page.
  const sibling = siblingIn(node, locale);
  if (sibling !== null) redirect(href(locale, sibling));

  // 4. No version in this locale. Go to the default locale and say why. `?from=`
  //    is built by string concatenation, never URLSearchParams — which
  //    form-urlencodes `/` into %2F (Lesson 15.5 §2, same rule).
  const fallback = siblingIn(node, DEFAULT_LOCALE) ?? node;
  redirect(`${href(DEFAULT_LOCALE, fallback)}?from=${locale}`);
}

/**
 * Polylang prefixes the `uri` of every non-default-language page with its language
 * (`/de/ueber-uns/`, `/uk/pro-nas/`), and the English one has none (`/about/`).
 * Next puts the locale in its own segment, so the prefix must come off before a uri
 * is turned into a Next path — otherwise `/de/de/ueber-uns` (Key Concept 9's
 * sibling: one URL, one place the locale appears).
 */
export function stripLocalePrefix(uri: string): string {
  const [first, ...rest] = uri.split('/').filter((segment) => segment !== '');

  if (first !== undefined && first !== DEFAULT_LOCALE && isLocale(first)) {
    return `/${rest.join('/')}`;
  }

  return uri;
}

/** `/de/ueber-uns/` → `/de/ueber-uns`. The Lesson 11.3 menu mapper, fed an unprefixed uri. */
export function localePathFromUri(locale: Locale, node: TranslationLink): string {
  return toLocalePath(node.uri == null ? null : stripLocalePrefix(node.uri), locale);
}

/**
 * True when the node, or any translation of it, lives under a first segment that a
 * dedicated route owns. `hobt-de` is not reserved by name; its English sibling is.
 */
export function isReservedGroup(
  node: {
    readonly uri?: string | null;
    readonly translations?: readonly (TranslationLink | null)[] | null;
  },
  reserved: ReadonlySet<string>
): boolean {
  return [node.uri, ...(node.translations ?? []).map((t) => t?.uri)].some((uri) =>
    reserved.has(
      stripLocalePrefix(uri ?? '')
        .split('/')
        .filter(Boolean)[0] ?? ''
    )
  );
}
