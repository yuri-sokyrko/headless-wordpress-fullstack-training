// The `server-only` package, neutered — for tests only.
//
// The real package throws on import unless the resolver is running under React's
// `react-server` condition. That is exactly what protects src/lib/graphql/client.ts,
// which holds an endpoint and an app token, from ever entering a client bundle. It is
// also what makes that file impossible to import in a Vitest worker.
//
// vitest.config.ts aliases the specifier here. Consequences, both directions:
//
//   IN THE BUILD    unchanged. next.config.ts and tsconfig.json know nothing about
//                   this file, so an accidental client import still fails the build.
//   IN TESTS        the guard is gone for EVERY test, not just the ones that need it.
//                   A test could now import a module that reads WP_APP_TOKEN and no
//                   error would say so.
//
// The counterweight is a grep, not a hope: Verification check 11 asserts that the only
// test importing a server-only module is the one that is deliberately testing it, and
// that no test file names an environment variable that holds a credential.
export {};
