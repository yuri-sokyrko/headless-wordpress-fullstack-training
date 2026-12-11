'use client';

import { Globe } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Link, useLocale, usePathName } from '@/lib/i18n/navigation';
import { routing, type Locale } from '@/lib/i18n/routing';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';

/**
 * The locale switcher.
 *
 * ONE 'use client' in this file, and the strings arrive as PROPS rather than
 * through useT — so the `locale` namespace never has to be added to the
 * provider. Header resolves them on the server with getT() and hands over
 * finished strings. Key Concept 7: the server shell is Header, the client
 * island is this.
 */
export function LocaleSwitcher({
  labels,
  groupLabel,
  unavailableLabel,
}: {
  readonly labels: Readonly<Record<Locale, string>>;
  readonly groupLabel: string;
  /** Already interpolated per locale by Header — `(language) => string` cannot cross. */
  readonly unavailableLabel: Readonly<Record<Locale, string>>;
}) {
  // The locale of the page being shown — read from the [locale] segment, so the
  // component needs no `current` prop and cannot disagree with the URL.
  const current = useLocale();

  // WITHOUT the locale prefix — our usePathname. `<Link locale={…}>` puts the
  // right prefix back on, which is why this component contains no string
  // concatenation of a locale at all. It also excludes the query string, so that
  // arrives separately below.
  const pathname = usePathName();

  // Server-render every locale as available and with a bare path, then correct
  // both after hydration from the document itself.
  const [available, setAvailable] = useState<readonly Locale[]>(routing.locales);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // `window.location.search`, not useSearchParams(): that hook forces a
    // Suspense boundary on a statically rendered route, which would leave the
    // switcher out of the server-rendered HTML entirely. The cost of this
    // version is smaller and stated plainly — with JavaScript disabled the
    // switcher links to the unfiltered list.
    setSearch(window.location.search);

    // Which locales does this document actually exist in? The page published the
    // answer as document metadata.
    const listed = Array.from(
      document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')
    )
      .map((link) => link.hreflang)
      // x-default is not a locale, and routing.locales filters it out anyway.
      .filter((code) => code !== 'x-default');

    if (listed.length === 0) return;
    setAvailable(routing.locales.filter((locale) => listed.includes(locale)));
  }, [pathname]);

  return (
    <nav aria-label={groupLabel} className="flex items-center gap-1">
      <Globe aria-hidden="true" className="text-muted-foreground size-4" />

      {routing.locales.map((locale) => {
        if (locale === current)
          return (
            <span
              key={locale}
              aria-current="true"
              className="text-foreground rounded-md px-2 py-1 text-sm font-medium"
            >
              {labels[locale]}
            </span>
          );

        // DISABLED, never hidden. A missing option is indistinguishable from a
        // bug; a disabled one with an accessible name that says why is an answer.
        if (!available.includes(locale)) {
          return (
            <button
              key={locale}
              type="button"
              disabled
              aria-label={unavailableLabel[locale]}
              className="text-muted-foreground cursor-not-allowed rounded-md px-2 py-1 text-sm"
            >
              {labels[locale]}
            </button>
          );
        }

        return (
          <Link
            key={locale}
            href={`${pathname}${search}`}
            locale={locale}
            className={cn(
              'text-muted-foreground rounded-md px-2 py-1 text-sm transition-colors',
              'hover:text-foreground focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
              'motion-reduce:transition-none'
            )}
          >
            {labels[locale]}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * The visible half of the untranslated-content policy (Lesson 20.2 section 8).
 *
 * Reads `?from=` with useSearchParams, so the surrounding page needs no
 * `searchParams` prop and stays statically renderable — a Client Component
 * reading the query does not make its parent dynamic. It DOES need a Suspense
 * boundary during static rendering, which the layout provides.
 */
export function UntranslatedNotice({
  labels,
}: {
  /** Locale code → "Not available in Deutsch — showing English", resolved on the server. */
  readonly labels: Readonly<Record<string, string>>;
}) {
  const searchParams = useSearchParams();
  const [dismissed, setDismissed] = useState(false);

  const from = searchParams.get('from');
  const message = from === null ? undefined : labels[from];

  if (message === undefined || dismissed) return null;

  return (
    <div
      // `status`, not `alert`: this is advisory, and `alert` interrupts a screen
      // reader mid-sentence. Lesson 11.4's rule, and Lesson 20.4 adds the row to
      // docs/accessibility.md for it.
      role="status"
      className="border-border bg-muted mx-auto mb-4 flex max-w-6xl items-center justify-between gap-4 rounded-md border px-4 py-2 text-sm"
    >
      <p>{message}</p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="focus-visible:ring-ring rounded-md px-2 py-1 underline focus-visible:ring-2 focus-visible:outline-none"
      >
        {labels['dismiss'] ?? 'Dismiss'}
      </button>
    </div>
  );
}
