import { createProxy } from 'next-i18next/proxy';
import { NextResponse, type NextRequest } from 'next/server';

// From jwt.ts, NOT from session.ts: this file cannot import a module carrying
// `import 'server-only'`, because proxy is not a react-server context.
// Lesson 15.4 §6 and Lesson 15.5 §3.
import { AT_COOKIE, secondsUntilExpiry } from '@/lib/auth/jwt';
import { isLocale } from '@/lib/i18n/locale';
import { baseI18nConfig, routing } from '@/lib/i18n/routing';

// Created ONCE at module scope. Building it per request would re-normalise the
// config on every navigation. It gets baseI18nConfig, NOT the full config: no
// resourceLoader, so no catalogue is bundled into the proxy.
const handleLocale = createProxy(baseI18nConfig);

/** Prefixes BELOW the locale segment that require a session. A UX gate only. */
const GUARDED: readonly string[] = ['/account', '/incidents/submit'];

/** Hand off to /api/auth/refresh with fewer than this many seconds left. */
const REFRESH_WINDOW_SECONDS = 60;

function isGuarded(pathname: string, locale: string): boolean {
  const rest = pathname.slice(locale.length + 1);

  return GUARDED.some((prefix) => rest === prefix || rest.startsWith(`${prefix}/`));
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const locale = pathname.split('/')[1] ?? '';

  // ── 1. LOCALE ─────────────────────────────────────────────────────────
  // No locale prefix: redirect to the DEFAULT locale, always. createProxy() would
  // negotiate here from the cookie and Accept-Language, and it has no option to
  // stop — so it is never asked. The URL is the only source of truth (Key
  // Concept 8): `/` has one answer, a CDN can hold it, and Lesson 12.3's
  // `/` → `/en` assertion is a fact about the app and not about the test runner.
  // nextUrl.clone() keeps the query string; the default status is 307.
  if (!isLocale(locale)) {
    const target = request.nextUrl.clone();
    target.pathname = `/${routing.defaultLocale}${pathname === '/' ? '' : pathname}`;

    return NextResponse.redirect(target);
  }

  // Prefixed: createProxy() sets the language header for getT() and keeps the
  // NEXT_LOCALE cookie current.
  const response = handleLocale(request);

  // A redirect carries a Location header. Honour it and return IMMEDIATELY: the
  // gate must not run against an un-prefixed path, because isGuarded() slices
  // `locale.length + 1` characters and would slice the wrong ones. The gate runs
  // on the next hop, against the resolved path. (createProxy() redirects a
  // region variant such as `/en-GB/…` to `/en/…`.)
  if (response.headers.has('location')) {
    return response;
  }

  const token = request.cookies.get(AT_COOKIE)?.value ?? '';

  // ── 2. NEAR-EXPIRY HAND-OFF ───────────────────────────────────────
  // On EVERY matched path, not only guarded ones, so a session renews while the
  // user reads public pages. exp ARITHMETIC ONLY — no signature check, because
  // Next holds no signing key. And no WordPress round trip: this is string
  // maths, which is what the module README means by "without a round trip per
  // request".
  if (token !== '' && secondsUntilExpiry(token) <= REFRESH_WINDOW_SECONDS) {
    const handoff = request.nextUrl.clone();
    handoff.pathname = '/api/auth/refresh';
    // Assign `search` rather than using searchParams.set(): URLSearchParams
    // form-urlencodes, which turns `/` into `%2F`.
    handoff.search = `?next=${pathname}`;

    return NextResponse.redirect(handoff);
  }

  // ── 3. THE GATE ───────────────────────────────────────────────────
  if (!isGuarded(pathname, locale)) {
    // createProxy()'s OWN response, not NextResponse.next(): it carries the
    // request headers getT() reads and the NEXT_LOCALE cookie, and throwing it
    // away produces a locale that resolves inconsistently with no error.
    return response;
  }

  if (token === '') {
    const login = request.nextUrl.clone();
    login.pathname = `/${locale}/login`;
    // FROZEN SHAPE — Module 16's Starting State asserts the unescaped form.
    login.search = `?next=${pathname}`;

    return NextResponse.redirect(login);
  }

  // ── 4. NO SHARED CACHE FOR AN AUTHENTICATED RESPONSE ──────────────
  response.headers.set('Cache-Control', 'private, no-store');

  return response;
}

// UNCHANGED from Lesson 09.5, and that is the finding rather than an oversight.
// `/en/account` already reaches proxy: it is a page path with no dot and
// no `api` or `_next` prefix. Adding '/api/auth/:path*' would run proxy on
// the endpoint step 2 redirects TO, and the redirect would loop. Removing the
// `api` exclusion would send /api/health to /en/api/health. Lesson 15.5 §4.
export const config = {
  matcher: ['/((?!api|_next|favicon\\.ico|.*\\..*).*)'],
};
