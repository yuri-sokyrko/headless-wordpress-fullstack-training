// Vitest, environment: 'node' (vitest.config.ts, Lesson 12.1). No DOM, no React, no
// network — the whole point of having pushed environment reads into one function.
import { describe, expect, it } from 'vitest';

import {
  archiveMetadata,
  isNofollow,
  isNoindex,
  resolveCanonical,
  stripTags,
  trimToWords,
  yoastToMetadata,
  type Origins,
  type SeoPayload,
} from './yoastToMetadata';

const ORIGINS: Origins = {
  siteUrl: 'https://blamethe.tech',
  wordPressOrigin: 'http://localhost:8080',
};

/** Every field blank, so each test names only what it cares about. */
function seo(overrides: Partial<SeoPayload> = {}): SeoPayload {
  return {
    title: null,
    metaDesc: null,
    canonical: null,
    metaRobotsNoindex: null,
    metaRobotsNofollow: null,
    opengraphTitle: null,
    opengraphDescription: null,
    opengraphImage: null,
    ...overrides,
  };
}

describe('the robots strings', () => {
  it('treats the STRING "index" as indexable', () => {
    // Boolean('index') is true. This assertion is the reason the file exists.
    expect(isNoindex('index')).toBe(false);
    expect(isNoindex('noindex')).toBe(true);
    expect(isNoindex(null)).toBe(false);
    expect(isNofollow('follow')).toBe(false);
    expect(isNofollow('nofollow')).toBe(true);
  });

  it('maps an explicitly ALLOWED page to index: true', () => {
    const md = yoastToMetadata(
      {
        seo: seo({ metaRobotsNoindex: 'index', metaRobotsNofollow: 'follow' }),
        title: 'x',
        summary: null,
        path: '/en/x',
      },
      ORIGINS
    );

    expect(md.robots).toEqual({ index: true, follow: true });
  });

  it('maps a nonindexed page to index: false,', () => {
    const md = yoastToMetadata(
      {
        seo: seo({ metaRobotsNoindex: 'noindex' }),
        title: 'x',
        summary: null,
        path: '/en/x',
      },
      ORIGINS
    );

    expect(md.robots).toEqual({ index: false, follow: true });
  });

  it('defaults to index, follow when Yoast is silent', () => {
    const md = yoastToMetadata({ seo: null, title: 'x', summary: null, path: '/en/x' }, ORIGINS);

    expect(md.robots).toEqual({ index: true, follow: true });
  });
});

describe('title', () => {
  it('uses Yoast verbatim, because Yoast already resolved its template', () => {
    {
      const md = yoastToMetadata(
        {
          seo: seo({ title: 'The intern did it — again' }),
          title: 'DNS outage',
          summary: null,
          path: '/en/x',
        },
        ORIGINS
      );

      expect(md.title).toBe('The intern did it — again');
    }
  });

  it('appends the site name ONCE when Yoast is blank', () => {
    const md = yoastToMetadata(
      { seo: seo(), title: 'DNS outage', summary: null, path: '/en/x' },
      ORIGINS
    );

    expect(md.title).toBe('DNS outage — Blame The Tech');
  });
});

describe('description', () => {
  it('strips tags and trims on a word boundary', () => {
    const long = `<p>${'blame '.repeat(60)}</p>`;
    const md = yoastToMetadata(
      { seo: seo({ metaDesc: long }), title: 'x', summary: null, path: '/en/x' },
      ORIGINS
    );
    const description = md.description as string;

    expect(description.length).toBeLessThanOrEqual(155);
    expect(description).not.toContain('<');
    // Cut at a space, not mid-word.
    expect(description.endsWith('blame…')).toBe(true);
  });

  it('falls back to the route summary', () => {
    const md = yoastToMetadata(
      {
        seo: seo(),
        title: 'x',
        summary: '90 minutes of downtime',
        path: '/en/x',
      },
      ORIGINS
    );

    expect(md.description).toBe('90 minutes of downtime');
  });

  it('OMITS the key when both are blank', () => {
    const md = yoastToMetadata({ seo: seo(), title: 'x', summary: '   ', path: '/en/x' }, ORIGINS);

    expect('description' in md).toBe(false);
  });
});

describe('canonical', () => {
  it('uses the route path when Yoast is blank', () => {
    expect(resolveCanonical(null, '/en/incidents/incident-01', ORIGINS)).toBe(
      '/en/incidents/incident-01'
    );
  });

  it('IGNORES a canonical generated from the WordPress origin', () => {
    // The host is wrong AND the path is wrong — there is no /en in WordPress. KC5.
    expect(
      resolveCanonical(
        'http://localhost:8080/incidents/incident-01/',
        '/en/incidents/incident-01',
        ORIGINS
      )
    ).toBe('/en/incidents/incident-01');
  });

  it('honours a deliberate cross-domain canonical verbatim', () => {
    expect(resolveCanonical('https://example.test/original/', '/en/blog/blog-01', ORIGINS)).toBe(
      'https://example.test/original/'
    );
  });

  it('reduces our own absolute origin to a path', () => {
    expect(resolveCanonical('https://blamethe.tech/en/hobt', '/en/hobt', ORIGINS)).toBe('/en/hobt');
  });

  it('never throws on an unparseable value', () => {
    expect(resolveCanonical('not a url at all', '/en/x', ORIGINS)).toBe('/en/x');
  });
});

describe('openGraph', () => {
  it('OMITS images when the editor uploaded nothing', () => {
    const md = yoastToMetadata({ seo: seo(), title: 'x', summary: null, path: '/en/x' }, ORIGINS);
    expect(md.openGraph && 'images' in md.openGraph).toBe(false);
  });

  it('uses the editor image with real dimensions when present', () => {
    const md = yoastToMetadata(
      {
        seo: seo({
          opengraphImage: {
            id: 'm1',
            altText: 'A server on fire',
            sourceUrl: 'http://localhost:8080/wp-content/uploads/fire.jpg',
            mediaDetails: { width: 1200, height: 630 },
          },
        }),
        title: 'x',
        summary: null,
        path: '/en/x',
      },
      ORIGINS
    );
    expect(md.openGraph?.images).toEqual([
      {
        url: 'http://localhost:8080/wp-content/uploads/fire.jpg',
        width: 1200,
        height: 630,
        alt: 'A server on fire',
      },
    ]);
  });

  it('falls back to the resolved title and description', () => {
    const md = yoastToMetadata(
      {
        seo: seo({ metaDesc: 'Ninety minutes.' }),
        title: 'DNS outage',
        summary: null,
        path: '/en/x',
      },
      ORIGINS
    );
    expect(md.openGraph?.title).toBe('DNS outage — Blame The Tech');
    expect(md.openGraph?.description).toBe('Ninety minutes.');
  });
});

describe('archiveMeatadata', () => {
  it('self-canonicalises page 2 and labels it', () => {
    const md = archiveMetadata({
      heading: 'All Incidents',
      description: 'd',
      path: '/en/incidents',
      page: 2,
    });

    expect(md.title).toBe('All Incidents (page 2) - Blame The Tech');
    expect(md.alternates?.canonical).toBe('/en/incidents?page=2');
  });

  it('adds no suffix for page 1', () => {
    const md = archiveMetadata({
      heading: 'All incidents',
      description: 'd',
      path: '/en/incidents',
      page: 1,
    });

    expect(md.title).toBe('All incidents - Blame The Tech');
    expect(md.alternates?.canonical).toBe('/en/incidents');
  });

  it('refuses to index a filtered view but still follows out of it', () => {
    const md = archiveMetadata({
      heading: 'All incidents',
      description: 'd',
      path: '/en/incidents',
      filtered: true,
    });
    expect(md.robots).toEqual({ index: false, follow: true });
  });
});

describe('helpers', () => {
  it('collapses whitespaces and decodes the entities WordPress emits', () => {
    expect(stripTags('<p>a &amp; b&hellip;</p>')).toBe('a & b…');
  });

  it('leaves a short string alone', () => {
    expect(trimToWords('short', 155)).toBe('short');
  });
});
