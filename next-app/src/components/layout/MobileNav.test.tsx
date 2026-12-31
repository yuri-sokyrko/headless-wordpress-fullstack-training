// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { createInstance } from 'i18next';
import type { ReactNode } from 'react';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { afterEach, describe, expect, it } from 'vitest';

import { MobileNav } from '@/components/layout/MobileNav';

afterEach(cleanup);

const nav = { primary: 'Primary', openMenu: 'Open main menu', closeMenu: 'Close menu' };

function withIntl(children: ReactNode) {
  const i18n = createInstance();
  void i18n.use(initReactI18next).init({
    lng: 'en',
    resources: { en: { nav } },
    interpolation: { escapeValue: false },
  });

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}

// The four fields MobileNav reads off each entry (Lesson 11.3). If `type-check`
// names a fifth, add it — the assertions below do not depend on it.
const items = [
  { id: 'nav-1', href: '/en/incidents', label: 'Incidents', external: false, children: [] },
  {
    id: 'nav-2',
    href: '/en/reviews',
    label: 'Reviews',
    external: false,
    children: [
      {
        id: 'nav-2-1',
        href: '/en/reviews/review-01',
        label: 'Latest',
        external: false,
        children: [],
      },
    ],
  },
];

describe('MobileNav', () => {
  it('gives the icon-only trigger an accessible name', () => {
    render(withIntl(<MobileNav items={items} />));

    // The Menu icon is aria-hidden, so the ONLY thing naming this button is the
    // sr-only span. Delete that span and this test is the thing that notices —
    // before axe, before a screen reader, before a user.
    expect(screen.getByRole('button', { name: 'Open main menu' })).toBeInTheDocument();
  });

  it('NEGATIVE: renders no navigation landmark while it is closed', () => {
    render(withIntl(<MobileNav items={items} />));

    // Radix mounts SheetContent only when open, so the second <nav> landmark does
    // not exist yet. Two navigation landmarks in a closed mobile menu would be an
    // axe finding and a screen-reader annoyance, and this is the cheapest place to
    // catch it. The OPENED state is Lesson 23.6's — see Key Concept 9.
    expect(screen.queryByRole('navigation', { name: 'Mobile' })).toBeNull();
  });
});
