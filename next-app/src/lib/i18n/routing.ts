// THE locale list. Everything else — proxy, i18next config, navigation
// wrappers, generateStaticParams, the switcher — reads this object.
//
// No `server-only` and no catalogue import: proxy.ts imports this file, and the
// proxy bundle must not drag the JSON catalogues in with it.
import type { I18nConfig } from 'next-i18next/proxy';

export const routing = {
  // A readonly TUPLE of literals, so `Locale` below is a union and not `string`.
  locales: ['en', 'uk', 'de'],

  // The locale in the path ALWAYS: `/en` stays in the URL. `hideDefaultLocale`
  // would serve English at `/`, which contradicts Lesson 12.3's assertion that
  // `/` is a 307 to `/en` and would make toLocalePath() conditional on which
  // locale it was handed.
  defaultLocale: 'en',

  // Must match the folder name: src/app/[locale]/. The package default is `lng`.
  // A mismatch breaks NOTHING visibly — getT() just stops finding the root param
  // and reads a request header instead, which makes every route dynamic.
  // Key Concept 3.
  localeParamName: 'locale',

  // The cookie that RECORDS a visitor's choice. Nothing routes on it (Key
  // Concept 8). Named NEXT_LOCALE so appendix 04's cookie table stays true; the
  // package default is `i18next`.
  cookieName: 'NEXT_LOCALE',
} as const;

export type Locale = (typeof routing.locales)[number];

/**
 * The part of the next-i18next config that is safe in the proxy: no resource
 * loader, so no catalogue is bundled into it. config.ts extends this.
 */
export const baseI18nConfig: I18nConfig = {
  supportedLngs: [...routing.locales],
  fallbackLng: routing.defaultLocale,
  localeParamName: routing.localeParamName,
  cookieName: routing.cookieName,
  // Default is `true` (locale in the path). Written out because it is the
  // decision this file exists to make, and `'internal'` or `false` would each
  // change every URL in the application.
  localeInPath: true,
};

/**
 * `NEXT_PUBLIC_DEFAULT_LOCALE` (appendix 04 section 3.2) is no longer READ — a
 * literal is required above, because `defaultLocale` must be a member of
 * `locales` at the type level and an env var is `string | undefined`. So it is
 * CHECKED instead. If the two disagree, every fallback in the application points
 * at a locale the router does not serve, and the symptom is a redirect loop
 * rather than an error message.
 *
 * `NEXT_PUBLIC_` values are inlined at build time, so a mismatch fails the build
 * on every target, which is where a configuration error belongs.
 */
const declaredDefault = process.env.NEXT_PUBLIC_DEFAULT_LOCALE;

if (declaredDefault !== undefined && declaredDefault !== routing.defaultLocale) {
  throw new Error(
    `NEXT_PUBLIC_DEFAULT_LOCALE is "${declaredDefault}" but routing.defaultLocale is ` +
      `"${routing.defaultLocale}". One of the is wrong; they are not independent settings.`
  );
}
