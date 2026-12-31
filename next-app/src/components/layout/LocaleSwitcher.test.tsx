// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import type { ComponentProps, ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';

afterEach(cleanup);

// The navigation helpers wrap Next's router and route params, and there is no router in
// jsdom — `usePathname()` has nothing to read and `<Link>` has no App Router context.
// Replacing the module is honest: the thing under test is the accessible
// tree, and real navigation is Lesson 23.6's job in a real browser.
vi.mock('@/lib/i18n/navigation', () => ({
  usePathName: () => '/incidents',
  useLocale: () => 'en',
  Link: ({ children, href }: { readonly children: ReactNode; readonly href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

// The switcher learns which locales exist from the document's own hreflang
// links (Lesson 20.3), and corrects itself in an effect after mount. The page
// publishes them through generateMetadata; here the test plays the page.
function publishAlternates(...codes: string[]): void {
  for (const code of codes) {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = code;
    link.href = `http://localhost/${code}/incidents`;
    document.head.append(link);
  }
}

afterEach(() => {
  document.head.querySelectorAll('link[rel="alternate"]').forEach((link) => link.remove());
});

// `satisfies` rather than a type annotation, so a wrong prop NAME is a compile
// error here instead of a silent `undefined` at render time. If this does not
// compile, read your Lesson 20.3 file and use its names.
const props = {
  groupLabel: 'Language',
  labels: { en: 'English', uk: 'Українська', de: 'Deutsch' },
  unavailableLabel: {
    en: 'English — not available for this page',
    uk: 'Українська — not available for this page',
    de: 'Deutsch — not available for this page',
  },
} satisfies ComponentProps<typeof LocaleSwitcher>;

describe('LocaleSwitcher', () => {
  it('is a named navigation landmark, and the current locale is not a link', () => {
    publishAlternates('en', 'uk', 'x-default');
    render(<LocaleSwitcher {...props} />);

    expect(screen.getByRole('navigation', { name: 'Language' })).toBeInTheDocument();

    // The current locale renders a <span aria-current="true"> — which has NO role,
    // so getByRole can never find it. That is not a bug in the component: a link
    // to the page you are on is a link that does nothing. Query it by text.
    expect(screen.getByText('English')).toHaveAttribute('aria-current', 'true');
    expect(screen.queryByRole('link', { name: 'English' })).toBeNull();
  });

  it('NEGATIVE: an unavailable locale is disabled and explains itself, not hidden', () => {
    publishAlternates('en', 'uk', 'x-default');
    render(<LocaleSwitcher {...props} />);

    const german = screen.getByRole('button', { name: 'Deutsch — not available for this page' });

    // Disabled, never removed. A missing option is indistinguishable from a bug;
    // a disabled one whose accessible name says why is an answer. Lesson 20.3's
    // decision, pinned here so a later "tidy-up" cannot delete it silently.
    expect(german).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Українська' })).toBeInTheDocument();
  });
});
