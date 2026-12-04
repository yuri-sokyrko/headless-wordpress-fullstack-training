// /robots.txt. Also outside [locale], also safe because the path has an extension.
//
// robots.txt controls FETCHING, not indexing (Key Concept 10). Every entry below is
// a path a crawler should not spend budget on, and NOT a path we are trying to keep
// out of the index — the noindex directives in Lesson 19.2 do that job, and a URL
// must never be given both.
import type { MetadataRoute } from 'next';

import { originsFromEnv } from '@/lib/seo/yoastToMetadata';

export default function robots(): MetadataRoute.Robots {
  const { siteUrl } = originsFromEnv();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          // Route handlers. Nothing here is a page, and /api/revalidate and
          // /api/preview are signature-guarded endpoints (Modules 17 and 18).
          '/api/',
          // Localeagnostic wildcards, so Module 20 need no edit here.
          '/*/account',
          '/*/incidents/submit',
        ],
      },
    ],
    // Absolute, from the ONE place the public origin is decided (Key Concept 6).
    sitemap: new URL('/sitemap.xml', siteUrl).toString(),
    // NOTE what is absent: no Sitemap: line for the WordPress origin, no reference
    // to :8080 in any form. A robots.txt is a public document and it is a poor place
    // to tell the world where your CMS lives.
  };
}
