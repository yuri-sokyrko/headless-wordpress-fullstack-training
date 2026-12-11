// The full i18next configuration: routing.ts plus namespaces and a loader.
// Imported by server.ts only — never by proxy.ts, never by a Client Component.
import type { I18nConfig } from 'next-i18next/proxy';

import { baseI18nConfig } from '@/lib/i18n/routing';

/**
 * EVERY namespace, in the catalogues. This is not the list the browser gets —
 * that is chosen in the layout (Key Concept 7). A namespace missing from here
 * cannot be loaded by getT() at all.
 */
export const NAMESPACES = [
  'common',
  'nav',
  'locale',
  'home',
  'incidents',
  'incidentFrom',
  'blog',
  'reviews',
  'scapegoats',
  'hobt',
  'auth',
] as const;

export const i18nConfig: I18nConfig = {
  ...baseI18nConfig,
  defaultNS: 'common',
  ns: [...NAMESPACES],

  // One FILE per locale, with the namespaces as its top-level keys — the shape a
  // translator sees as one document. The package's examples use one file per
  // namespace per locale; this keeps `src/messages/{locale}.json`, the path the
  // rest of the course already names.
  //
  // A dynamic import with a template literal, so the bundler can trace it and
  // the catalogues end up in the serverless bundle on every host. `../../messages`
  // resolves to src/messages/.

  resourceLoader: async (language, namespace) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const catalogue = (await import(`../../messages/${language}.json`)).default;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access
    return catalogue[namespace] ?? {};
  },

  // Dev only: re-read the files before each render so editing a catalogue shows
  // up without restarting `next dev`. No effect in a production build.
  reloadOnPrerender: process.env.NODE_ENV === 'development',
};
