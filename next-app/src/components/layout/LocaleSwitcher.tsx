'use client';

import { Globe } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Link, useLocale, usePathName } from '@/lib/i18n/navigation';
import { routing, type Locale } from '@/lib/i18n/routing';
import { cn } from '@/lib/utils';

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
    // answer as document metadata. Lesson 20.4 replaces this selector with
    // `link[rel="alternate"][hreflang]` once the hreflang cluster exists, so
    // there is one source of truth for that claim rather than two.
    const content = document.querySelector('meta[name="btt:alternates"]')?.getAttribute('content');

    if (content === null || content === undefined || content === '') return;

    const listed = content.split(' ');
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
