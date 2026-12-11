'use client';

// Locale-aware replacements for three Next APIs. Import from here in a component
// that should stay in the current locale — which is all of them except NavLink.
import NextLink from 'next/link';
import {
  useParams,
  usePathname as useNextPathname,
  useRouter as useNextRouter,
} from 'next/navigation';
import { createElement, type ComponentProps } from 'react';

import { toLocalePath } from '@/components/layout/nav';
import { isLocale } from '@/lib/i18n/locale';
import { routing, type Locale } from '@/lib/i18n/routing';

/** The locale of the page being rendered — the same [locale] segment getT() reads. */
export function useLocale(): Locale {
  const { locale } = useParams<{ locale?: string }>();

  return locale !== undefined && isLocale(locale) ? locale : routing.defaultLocale;
}

/**
 * Prefix a path with a locale, keeping a query string and fragment.
 * toLocalePath() (Lesson 11.3) trims slashes and knows nothing about `?`, so the
 * path is split off first and the tail is put back unchanged.
 */
function localise(href: string, locale: Locale): string {
  if (!href.startsWith('/')) return href;

  const tail = href.search(/[?#]/);
  const path = tail === -1 ? href : href.slice(0, tail);

  return `${toLocalePath(path, locale)}${tail === -1 ? '' : href.slice(tail)}`;
}

export function Link({
  href,
  locale,
  ...props
}: Omit<ComponentProps<typeof NextLink>, 'href'> & {
  readonly href: string;
  /** Link to another locale's version of `href`. Defaults to the current one. */
  readonly locale?: Locale;
}) {
  const current = useLocale();

  return createElement(NextLink, { href: localise(href, locale ?? current), ...props });
}

/**
 * The path WITHOUT the locale prefix: `/de/incidents` → `/incidents`, `/de` → `/`.
 *
 * NOTE: the opposite of what NavLink (Lesson 11.3) needs — it compares against an
 * href that already carries the locale. NavLink keeps importing from
 * 'next/navigation', deliberately. Mixing the two breaks active-link
 * highlighting with no error, and the two import paths differ by one word.
 */
export function usePathName(): string {
  return useNextPathname().replace(/^\/[^/]+/, '') || '/';
}

export function useRouter() {
  const router = useNextRouter();
  const locale = useLocale();

  return {
    ...router,
    push: (href: string) => router.push(localise(href, locale)),
    replace: (href: string) => router.replace(localise(href, locale)),
  };
}
