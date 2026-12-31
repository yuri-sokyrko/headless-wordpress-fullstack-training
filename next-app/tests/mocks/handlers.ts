// The default fake network for the whole Vitest suite.
//
// GraphQL handlers match by OPERATION NAME, not by URL, so nothing here knows or
// cares what WP_GRAPHQL_ENDPOINT is set to. That is what lets one handler serve a
// jsdom test and a plain-Node test identically.
//
// Every root field below is `null`, which is a legitimate WPGraphQL response and is
// all the base handlers owe. Tests that need populated data add it with
// `server.use()`, because the interesting cases are per-test.
import { graphql, http, HttpResponse } from 'msw';

import type {
  IncidentsListQuery,
  IncidentsListQueryVariables,
  SiteChromeQuery,
  SiteChromeQueryVariables,
} from '@/gql/graphql';

/**
 * What GET /api/auth/session returns (Lesson 18.1). Two members and NO token —
 * the JWT lives in an httpOnly cookie the browser cannot read, so there is nothing
 * token-shaped for this payload to carry. Lesson 23.3 asserts that separately.
 */
export type SessionPayload =
  { readonly isLoggedIn: true; readonly displayName: string } | { readonly isLoggedIn: false };

export const ANONYMOUS_SESSION: SessionPayload = { isLoggedIn: false };

export const SIGNED_IN_SESSION: SessionPayload = { isLoggedIn: true, displayName: 'Dev Reporter' };

export const handlers = [
  // ── REST ──────────────────────────────────────────────────────────────
  // A leading `*` so the same handler matches the relative URL a jsdom fetch
  // resolves against http://localhost AND an absolute one.
  http.get('*/api/auth/session', () => HttpResponse.json(ANONYMOUS_SESSION)),

  // ── GraphQL ───────────────────────────────────────────────────────────
  // Typed against the codegen'd result types, which is what turns these fakes
  // into contract checks: add a field to src/graphql/siteSettings.graphql, run
  // `npm run codegen`, and `npm run type-check` fails HERE. Key Concept 7.
  graphql.query<SiteChromeQuery, SiteChromeQueryVariables>('SiteChrome', () =>
    HttpResponse.json({
      data: {
        siteSettings: null,
        generalSettings: null,
      },
    })
  ),

  graphql.query<IncidentsListQuery, IncidentsListQueryVariables>('IncidentsList', () =>
    HttpResponse.json({ data: { incidents: null } })
  ),
];

/** A 200 with an `errors` array, which is how WPGraphQL reports every failure. */
export function graphqlErrorFor(operation: string, message: string, category: string) {
  return graphql.operation(({ operationName }) =>
    operationName === operation
      ? HttpResponse.json({ errors: [{ message, extensions: { category } }] })
      : undefined
  );
}

/**
 * Copies the request headers of the next matching operation into `seen`.
 *
 * It RETURNS the handler rather than registering it, so this module never imports
 * ./server — which would be a cycle, because ./server imports this file. A helper
 * that returns a value instead of performing a side effect is also a helper the
 * caller can read: `server.use(captureHeadersFor('SiteChrome', seen))` says what it
 * does at the call site.
 */
export function captureHeadersFor(operation: string, seen: Headers) {
  return graphql.operation(({ operationName, request }) => {
    if (operationName !== operation) return undefined;

    request.headers.forEach((value, key) => seen.set(key, value));

    return HttpResponse.json({ data: { siteSettings: null } });
  });
}
