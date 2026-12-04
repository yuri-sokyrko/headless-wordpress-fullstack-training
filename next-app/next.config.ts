import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Double-invokes render and effects in development to surface impure components.
  // Set explicitly because the default has moved between major versions, and because
  // Lesson 08.4's "why did my effect run twice?" answer lives here.
  reactStrictMode: true,

  // Playwright's baseURL is 127.0.0.1 (not localhost — see playwright.config.ts), and
  // Next 16 blocks dev-resource requests from origins it was not told about. Dev-only:
  // this option has no effect in production builds.
  allowedDevOrigins: ['127.0.0.1'],

  images: {
    // next/image refuses remote hosts it was not told about, on purpose: without an
    // allowlist your optimiser is an open image proxy anyone can bill you for.
    // Module 24 replaces this entry with the S3/R2 host.
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8080',
        pathname: '/wp-content/uploads/**',
      },
    ],
    // AVIF is ~50% smaller than JPEG and much slower to encode; WebP behind it means
    // every browser gets something better than the original. Key Concept 7.
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 90], // 75 is next/image's default; 90 is for anything where artefacts show.
    minimumCacheTTL: 2678400, // 31 days.
    dangerouslyAllowLocalIP: true,
  },

  // Already Next's default. Stated explicitly because a default you rely on and
  // never wrote down is a decision nobody made — and because every canonical from
  // Lesson 19.2, every <loc> in sitemap.ts and every nav href assumes it. Next
  // emits the enforcing 308 itself; there is nothing to add to redirects() for it.
  trailingSlash: false,

  headers() {
    return [
      {
        // Next's own build output. Content-hashed filenames, so the bytes at a
        // URL never change — a change is a NEW URL. This is the one place in
        // the application where a year and `immutable` are correct.
        source: '/_next/static/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        // next/image output. NOT immutable: the URL carries ?url=&w=&q=, and
        // the upstream bytes at that WordPress URL can be replaced. 31 days at
        // the edge matches `minimumCacheTTL: 2678400` from Lesson 14.5 — one
        // number, expressed to two different caches. `max-age=0` makes the
        // browser recheck while the shared cache still absorbs the traffic.
        source: '/_next/image',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, s-maxage=2678400, stale-while-revalidate=86400',
          },
        ],
      },
      {
        // THE PERSONALISED ROUTES. `proxy.ts` already sets this on a
        // guarded response (Lesson 15.5), and its matcher deliberately
        // excludes `/api` — so these four entries cover exactly what
        // proxy cannot reach, plus a second statement of intent for what
        // it can. Both words on purpose: `private` says not in a SHARED cache,
        // `no-store` says not in ANY cache (Key Concept 3).
        source: '/api/auth/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }],
      },
      {
        // Lesson 17.2's preview exchange sets cookies, and a response carrying
        // Set-Cookie must never be shared (Key Concept 7).
        source: '/api/preview/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }],
      },
      {
        source: '/api/health',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
      {
        source: '/:locale/account/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }],
      },
      {
        source: '/:locale/incidents/submit',
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }],
      },
      // AND NOTHING FOR HTML. No `s-maxage` on any page route, deliberately:
      // Next already emits a Cache-Control derived from each route's
      // `revalidate`, and that is the number `revalidateTag` can actually
      // override. An s-maxage here would create a second cache that nothing in
      // Lesson 18.3's webhook can purge. Key Concept 2 has the reversal
      // condition.
    ];
  },

  async redirects() {
    // A RAW fetch and a hand-written query string, on purpose. next.config.ts is a
    // plain Node module evaluated by the Next CLI: no `@/` alias, no 'server-only',
    // no fetchGraphQL. This is the second and last place in the course where that is
    // correct — /api/health in Lesson 09.5 was the first, for the same reason.
    //
    // Evaluated ONCE, at build time. An editor's 4pm redirect goes live at the next
    // build. Key Concept 9 states the alternative and where the line is.
    const endpoint = process.env.WP_GRAPHQL_ENDPOINT;

    if (endpoint === undefined || endpoint === '') {
      console.warn('[redirects] WP_GRAPHQL_ENDPOINT is unset — serving no redirects.');
      return [];
    }

    type Row = { from?: unknown; to?: unknown; permanent?: unknown };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: '{ siteSettings { siteChrome { bttRedirects { from to permanent } } } }',
        }),
        // A hanging WordPress must not hang CI. The redirect list is a network
        // dependency of the build now, and this is half of what that costs.
        signal: AbortSignal.timeout(5_000),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      // WPGraphQL answers 200 with an `errors` array, so read the body, never the
      // status — the same rule as everywhere else in the course.
      const payload = (await response.json()) as {
        data?: { siteSettings?: { siteChrome?: { bttRedirects?: Row[] | null } | null } | null };
        errors?: unknown[];
      };

      if (payload.errors !== undefined && payload.errors.length > 0) {
        throw new Error(`GraphQL errors: ${JSON.stringify(payload.errors)}`);
      }

      const rows = payload.data?.siteSettings?.siteChrome?.bttRedirects ?? [];

      const redirects = rows.flatMap((row) => {
        const source = typeof row.from === 'string' ? row.from.trim() : '';
        const destination = typeof row.to === 'string' ? row.to.trim() : '';

        // Validate at the boundary, because an editor typed this.
        //  · a source must be a path, or Next refuses the whole config
        //  · a destination is a path or an absolute http(s) URL
        //  · source === destination is an INFINITE LOOP, not a typo to tolerate
        if (!source.startsWith('/')) return [];
        if (!destination.startsWith('/') && !/^https?:\/\//.test(destination)) return [];
        if (source === destination) return [];

        // `permanent: true` emits 308, `false` emits 307 — NOT 301. Both preserve
        // the method, and Google treats 301 and 308 identically. Key Concept 9.
        return [{ source, destination, permanent: row.permanent === true }];
      });

      console.log(`[redirects] ${redirects.length} rule(s) from WordPress.`);
      return redirects;
    } catch (error) {
      // FAIL SOFT. Zero redirects and a successful build beats a build that cannot
      // ship. The warning is loud so the gap is visible in CI logs.
      console.warn(
        `[redirects] WordPress unreachable (${String(error)}) — serving no redirects rather than failing the build.`
      );
      return [];
    }
  },

  experimental: {
    serverActions: {
      // Next rejects a Server Action POST whose Origin does not match the Host.
      // Behind a proxy, or on a preview deployment, the Host Next sees is not
      // the origin the browser used — so the allowlist has to say so.
      //
      // 127.0.0.1 is here because EVERY Playwright address in this course is
      // 127.0.0.1, never localhost. Omit it and every Server Action in the E2E
      // suite fails with "Invalid Server Actions request", which reads like a
      // test bug and is a configuration bug.
      //
      // Module 24 adds the production and preview origins from the environment.
      allowedOrigins: ['localhost:3000', '127.0.0.1:3000'],
    },
  },
};

export default nextConfig;
