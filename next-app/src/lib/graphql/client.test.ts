import { randomUUID } from 'node:crypto';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { SiteChromeDocument } from '@/gql/graphql';

import { captureHeadersFor, graphqlErrorFor } from '../../../tests/mocks/handlers';
import { server } from '../../../tests/mocks/server';

/**
 * `client.ts` may read WP_GRAPHQL_ENDPOINT at IMPORT time or per call, and which
 * one it does changes how it can be tested. Resetting the module registry and
 * importing dynamically is correct either way — and noticing that you have to is
 * how you discover which kind of module you are holding.
 */
async function loadClient(env: Readonly<Record<string, string>>) {
  vi.resetModules();

  for (const [key, value] of Object.entries(env)) {
    vi.stubEnv(key, value);
  }

  return import('@/lib/graphql/client');
}

/** Generated per test. Nothing token-shaped is ever written into a tracked file. */
const appToken = randomUUID();

const ENV = {
  WP_GRAPHQL_ENDPOINT: 'http://localhost:8080/graphql',
  WP_APP_TOKEN: appToken,
} as const;

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('fetchGraphQL', () => {
  it('runs the real request and unwraps `data`', async () => {
    const { fetchGraphQL } = await loadClient(ENV);

    // Nothing is mocked between the call and the socket: the document is
    // serialised, the headers are built, the endpoint is read from the env var,
    // and MSW matches the operation NAME `SiteChrome` off the request body.
    await expect(fetchGraphQL(SiteChromeDocument)).resolves.toEqual({
      siteSettings: null,
      generalSettings: null,
    });
  });

  it('turns a GraphQL `errors` array into a thrown GraphQLRequestError', async () => {
    const { fetchGraphQL } = await loadClient(ENV);

    // The failure that no smoke test can produce on demand: HTTP 200 with an
    // `errors` array. House fact — WPGraphQL never uses a 4xx for this.
    server.use(graphqlErrorFor('SiteChrome', 'Internal server error', 'internal'));

    const failure = await fetchGraphQL(SiteChromeDocument).catch((error: unknown) => error);

    // Imported AFTER loadClient's resetModules(). A static import at the top of
    // the file would hold the OLD errors module, and the class client.ts throws
    // comes from the NEW one — so `instanceof` would be false for the right error.
    const { isGraphQLRequestError } = await import('@/lib/graphql/errors');

    expect(isGraphQLRequestError(failure)).toBe(true);
  });
});

describe('fetchGraphQLAuthed — NEGATIVE: the two credentials never mix', () => {
  it('sends the app token and no Authorization header', async () => {
    const { fetchGraphQLAuthed } = await loadClient(ENV);
    const seen = new Headers();

    server.use(captureHeadersFor('SiteChrome', seen));

    await fetchGraphQLAuthed(SiteChromeDocument, {}, { kind: 'app' });

    expect(seen.get('x-btt-app-token')).toBe(appToken);
    // A user JWT on an app-token operation would authenticate the wrong principal.
    expect(seen.get('authorization')).toBeNull();
  });

  it('sends a bearer JWT and no app token', async () => {
    const { fetchGraphQLAuthed } = await loadClient(ENV);
    const seen = new Headers();
    const jwt = `header.${randomUUID()}.signature`;

    server.use(captureHeadersFor('SiteChrome', seen));

    await fetchGraphQLAuthed(SiteChromeDocument, {}, { kind: 'user', jwt });

    expect(seen.get('authorization')).toBe(`Bearer ${jwt}`);
    // The app token is the application's identity, not the user's. Appendix 04 §4.
    expect(seen.get('x-btt-app-token')).toBeNull();
  });
});

describe('NEGATIVE: an unmocked operation fails rather than hangs', () => {
  it('rejects when no handler matches', async () => {
    const { fetchGraphQL } = await loadClient(ENV);

    // resetHandlers(...next) REPLACES the initial handlers. A bare resetHandlers()
    // restores them, and the default SiteChrome handler would then match.
    server.resetHandlers(graphqlErrorFor('SomethingElse', 'never reached', 'internal'));

    // `onUnhandledRequest: 'error'` is what makes this a failure. With the default
    // 'warn' this test would hang until Vitest's timeout and the output would say
    // "test timed out", which names the wrong problem.
    await expect(fetchGraphQL(SiteChromeDocument)).rejects.toThrow();
  });
});
