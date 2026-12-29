import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

/**
 * WCAG tags ONLY. The default rule set includes `best-practice` rules that are
 * not WCAG, and a gate built on them gets argued with and then disabled —
 * Lesson 22.3 §4. `heading-order` and `region` are best-practice and are
 * therefore reported by the extension and not by this suite.
 */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const LOCALES = ['en', 'uk', 'de'] as const;

/** Node slugs differ per language — Lesson 20.1's translation table. */
const INCIDENT_SLUG: Readonly<Record<(typeof LOCALES)[number], string>> = {
  en: 'incident-01',
  de: 'incident-01-de',
  uk: 'відмова-01',
};

type Scan = { readonly id: string; readonly path: string };

/** Buckets A, B, C and D from §6. 14 scans, no session required. */
const ANONYMOUS: readonly Scan[] = [
  ...LOCALES.flatMap((locale) => [
    { id: `A ${locale} home`, path: `/${locale}` },
    { id: `A ${locale} incidents`, path: `/${locale}/incidents` },
    { id: `A ${locale} hobt`, path: `/${locale}/hobt` },
    { id: `A ${locale} incident detail`, path: `/${locale}/incidents/${INCIDENT_SLUG[locale]}` },
  ]),

  // C — reviews exist in `en` only (Lesson 20.1). There is no /de/reviews/… node.
  { id: 'C en review detail', path: '/en/reviews/review-01' },

  // D — the FALLBACK state, and the only route in the app that renders Lesson
  // 20.4's UntranslatedNotice. Lesson 20.2 §8 case 2: the node exists in another
  // locale, so this 307s to /en/reviews/review-01?from=de and Playwright follows
  // it. One scan, one component that has no other home.
  { id: 'D de→en review fallback', path: '/de/reviews/review-01' },
];

type Partitioned = {
  readonly blocking: readonly string[];
  readonly reported: readonly string[];
};

/**
 * Scan whatever the page is currently showing.
 *
 * The `blocking` / `reported` split is the threshold Lesson 22.4 turns into a
 * merge gate: critical and serious block, moderate and minor are reported.
 * Partitioning HERE rather than in the assertion means the failure message
 * names the rule and the node, which is the difference between a gate people
 * fix and a gate people disable.
 */
async function scan(page: Page, id: string): Promise<Partitioned> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

  const describe = (impacts: readonly string[]): readonly string[] =>
    results.violations
      .filter((violation) => impacts.includes(violation.impact ?? 'minor'))
      .map(
        (violation) =>
          `[${violation.impact}] ${violation.id} × ${violation.nodes.length} — ` +
          `${violation.help} (${violation.helpUrl})`
      );

  // The machine-readable copy, attached to the Playwright report. Lesson 22.4
  // turns this into a CI artifact with a count in the job summary.
  await test.info().attach(`axe-${id}.json`, {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  return {
    blocking: describe(['critical', 'serious']),
    reported: describe(['moderate', 'minor']),
  };
}

/**
 * Go to a path and wait until the DOM is worth scanning.
 *
 * BE HONEST ABOUT THIS ONE. There is no public, stable "React has hydrated"
 * signal in Next 16, so `waitUntil: 'load'` plus a visible <main> is the best
 * this helper can do, and it does NOT prove that Lesson 20.3's locale switcher
 * has corrected its server-rendered state yet. This is the weakest assertion in
 * the file. Lesson 23.6 owns the switcher's hydration race and its `setup`
 * project is where a shared, correct helper belongs; the scans that actually
 * depend on a post-hydration DOM add their own explicit wait below.
 */
async function settle(page: Page, path: string): Promise<void> {
  await page.goto(path, { waitUntil: 'load' });
  await expect(page.getByRole('main')).toBeVisible();
}

test.describe('axe - anonymous', () => {
  for (const route of ANONYMOUS) {
    test(`${route.id} has no critical or serious violations`, async ({ page }) => {
      await settle(page, route.path);

      // The one place a post-hydration DOM is load-bearing. Reviews exist in
      // `en` only (Lesson 20.1), so on these two scans the switcher HAS
      // something to correct: two locales become disabled buttons carrying the
      // reason in their accessible name (Lesson 20.3). Waiting for one of them
      // is a real hydration barrier, and it is also the only way axe ever sees
      // a disabled control on this site.
      if (route.id.startsWith('C ') || route.id.startsWith('D ')) {
        await expect(page.getByRole('button', { name: /not available/i }).first()).toBeVisible();
      }

      const { blocking, reported } = await scan(page, route.id);

      // Reported, not asserted. Lesson 22.4 §3 argues the split.
      if (reported.length > 0) {
        console.log(
          `[a11y] ${route.id} — ${reported.length} moderate/minor:\n  ${reported.join('\n  ')}`
        );
      }

      expect(blocking, `${route.path}\n${blocking.join('\n')}`).toEqual([]);
    });
  }
});

// Playwright does NOT read .env.local (appendix 04 §3.1). The password comes from
// the invoking shell, exactly as Lesson 16.4's funnel.spec.ts does it:
//   BTT_REPORTER_PASSWORD=… npx playwright test e2e/a11y.spec.ts
const REPORTER_PASSWORD = process.env.BTT_REPORTER_PASSWORD ?? '';

/**
 * Drive the real login form. Lesson 16.4 already made this choice and already
 * promised Lesson 23.6 would replace it with `storageState`; this spec inherits
 * both. Six logins is slower than one cookie injection, and today the `setup`
 * project that would mint that cookie does not exist.
 */
async function signIn(page: Page, locale: string): Promise<void> {
  await page.goto(`/${locale}/login`);
  await page.getByRole('textbox', { name: /username|email/i }).fill('reporter');
  // The one documented exception to role-based locators: <input type="password">
  // exposes no ARIA role, so getByRole('textbox') cannot match it in any browser.
  await page.getByLabel(/password|пароль|passwort/i).fill(REPORTER_PASSWORD);
  await page.getByRole('button', { name: /sign in|log in|увійти|anmelden/i }).click();
}

test.describe('axe - authenticated', () => {
  // SKIP, not fail. A contributor without the seeder's password should get a
  // shorter run, not a red one. Lesson 24.4 supplies it as a repository secret.
  test.skip(
    REPORTER_PASSWORD === '',
    'BTT_REPORTER_PASSWORD must be in the invoking shell — appendix 04 §2'
  );

  for (const locale of LOCALES) {
    // Bucket E. Anonymous, this route 307s to /login (Lesson 15.5's auth gate),
    // so there is no anonymous scan of it at all — the anonymous scan would be a
    // second scan of the login page.
    test(`E ${locale} submit form has no critical or serious violations`, async ({ page }) => {
      await signIn(page, locale);
      await settle(page, `/${locale}/incidents/submit`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

      const { blocking } = await scan(page, `E-${locale}-submit`);

      expect(blocking, `/${locale}/incidents/submit\n${blocking.join('\n')}`).toEqual([]);
    });

    // Bucket F. The same path as bucket A, in a different state: SessionMenu
    // renders an account control instead of a sign-in link (Lesson 18.1).
    test(`F ${locale} home renders its signed-in chrome accessibly`, async ({ page }) => {
      await signIn(page, locale);
      await settle(page, `/${locale}`);

      const { blocking } = await scan(page, `F-${locale}-home`);

      expect(blocking, `/${locale} signed in\n${blocking.join('\n')}`).toEqual([]);
    });
  }
});

test.describe('axe — dialog open', () => {
  for (const locale of LOCALES) {
    // Bucket G. A closed Radix dialog has NO CONTENT IN THE DOM — the primitive
    // unmounts DialogContent's children — so bucket A's scan of /hobt says
    // nothing whatsoever about the five-field lead form inside it. This is the
    // scan that covers it, and it is also the only scan that exercises
    // aria-modal, the focus trap's markup, and the labelled dialog title.
    test(`G ${locale} get-demo dialog has no critical or serious violations`, async ({ page }) => {
      await settle(page, `/${locale}/hobt`);

      // /hobt renders the CTA band TWICE on purpose (Lesson 11.5), so there are
      // two triggers with this name and Lesson 12.3 asserts the count. .first()
      // is correct here and is not a locator smell: either one opens the same
      // dialog, and which one is a Lesson 22.2 focus-restoration question, not
      // an axe question.
      await page
        .getByRole('button', { name: /demo|демо/i })
        .first()
        .click();

      // Wait for the dialog to BE the dialog, not for a timeout. If this locator
      // fails, the scan below would have silently scanned the closed page.
      await expect(page.getByRole('dialog')).toBeVisible();
      await expect(page.getByRole('textbox').first()).toBeFocused();

      const { blocking } = await scan(page, `G-${locale}-dialog`);

      expect(blocking, `/${locale}/hobt with the dialog open\n${blocking.join('\n')}`).toEqual([]);
    });
  }
});
