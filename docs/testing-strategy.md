# Testing strategy — Blame The Tech

Written in Lesson 12.1. Extended in Lesson 23.1, which adds component and PHP suites, the
RSC testing rule and a coverage threshold. Everything here is a decision, not a description:
if you change one, change it here first.

Two applications, two languages, one GraphQL contract and a cache in between. No single
suite covers that, so this document says which suite owns what — and, more usefully, what
nothing owns.

## 1. Scope: which suite owns what

| Suite                             | Runs in                                              | Answers                                                                   | Does not answer                                        |
| --------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------ |
| Vitest — `src/**/*.test.ts`       | milliseconds, no server, no DB                       | is this function correct for these inputs                                 | whether anything calls it, or whether the page renders |
| Playwright — `e2e/`               | tens seconds, real browser,real Next, real WordPress | can a user reach a page and see things right                              | why it broke and anything not on a route listed        |
| `## Verification` blocks          | on demand, once                                      | did this code land                                                        | anything after it was implemented                      |
| Pest / wp-phpunit (Module 23)     | seconds, WordPress bootstrapped                      | does the plugin enforce capabilities and sanitise inut                    | anything in a browser and anything in TypeScript       |
| Manual review on the running site | minutes, by a person                                 | does it feel tight and what does real editorial content do to the leayout | anything you did not think to look at                  |

Rule: a test that could live in two rows belongs in the cheaper one. "Cheaper" means fewer
people have to be involved when it fails.

## 2. The five most expensive failures

| #   | Failure                                                                 | How it presents                                                                       | Cheapest suite that would catch it                                                                 | Exists today?                   |
| --- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------- |
| 1   | A cache tag built in PHP does not match the one built in TypeScript     | HTTP 200, no log line, pages stale for ever                                           | Vitest on `tags.ts` (12.2) pins one side; a contract test (23.5) pins both                         | 12.2 pins one side              |
| 2   | A route 500s because an SCF field group returned `null`                 | One page throws; the rest of the site is fine, so nobody notices until an editor does | Vitest on the mapper with a null group (12.2); Playwright on the seeded null-group incident (12.4) | Not yet — needs the 12.4 seeder |
| 3   | The webhook signature is computed over a differently-serialised payload | Every revalidation rejected as a forgery; looks exactly like a caching bug            | Contract test (23.5), with signature tests in 23.3 and 23.4                                        | Nothing catches this yet        |
| 4   | A query selects a field the schema no longer has                        | Codegen passes against a stale `schema.graphql`; the page fails at runtime            | `npm run codegen:check` for staleness; a real schema contract test (23.5)                          | Partly — `codegen:check` only   |
| 5   | `wp core update-db` runs against a database nobody backed up            | `wp_postmeta` rewritten in place, no down migration, no way back                      | None — only a restorable backup and a change that was correct before it ran (Module 24)            | Nothing catches this yet        |

## 3. Deliberately not tested

- `src/components/ui/` that we have not edited — Radix ships its own suite; asserting a Dialog opens tests somebody else's library
- Tailwind class strings — `flex gap-4` is not behaviour, and the test fails on every design change
- `src/gql/` — generated; a failure there is not fixable here, and `npm run codegen:check` already proves it is not stale
- The exact rendered markup of any page — a snapshot diff is Tailwind noise everyone approves; Playwright asserts roles and accessible names, which is what a user gets
- Third-party plugin behaviour (SCF, WPGraphQL) — they have their own suites and we cannot fix their bugs here; pinned versions and the committed schema snapshot tell us when their output changes
- WordPress core — `wp_insert_post()` works, and the core team and twenty years of use cover it

**No snapshot tests of markup, anywhere in this codebase.** A 400-line diff of Tailwind
utilities is a changelog nobody reads, and everybody approves it. Snapshots of small, stable,
human-readable strings are fine.

## 4. Toolchain decisions

### Vitest, not Jest

This project is native ESM — `package.json` declares `"type": "module"` (07.1) and
`tsconfig.json` resolves like a bundler (08.1). `next-intl` (20.3) and MSW v2 (23.2) publish
ESM only. Jest would need a Babel or SWC transform pipeline to import them, configured and
maintained by us for ever. Vitest shares Vite's transform pipeline and imports ESM natively.

Conceded: Jest is the larger ecosystem and `next/jest` exists. The cost we accept is writing
~20 lines of `vitest.config.ts` ourselves — That is a fair trade: twenty lines is a one-off cost we
understand fully, whereas `next/jest` would hide the module-resolution question, and that
question is exactly what goes wrong when an ESM-only dependency arrives.

### Playwright, not Cypress

Three reasons:

1. **`getByRole` is in the core API**, so the accessible locator is the easy one to write and
   specs assert what a user gets rather than CSS selectors.
2. **`webServer` starts and waits for Next** from the config with a readiness URL, instead of a
   plugin or a separate process we manage.
3. **Traces open after the fact.** A CI failure produces a trace zip we can open with
   `npx playwright show-trace`; `workers` and `--shard` also parallelise in the open-source runner.

Conceded: Cypress's interactive time-travel runner is a better _live_ debugging experience, and
its plugin ecosystem is larger and older. The cost we accept is a smaller ecosystem and a weaker
live-replay story, mitigated by `--ui` locally.

## 5. What this module's suites will not catch

- Anything about the PHP half. There is no PHP test suite until Lesson 23.4
- Contract drift between the two halves — see §2 row 1; Lesson 23.5 owns it
- Whether the page feels right — no assertion notices a hero with too much whitespace or a CTA below the fold; that stays a manual review
- What real editorial content does to the layout — fixtures are polite; an editor will paste a 140-character title and a testimonial with no author

## 6. Flake policy

A flaky test is a broken test. It gets fixed or deleted in the pull request that noticed it —
never re-run until green, and never left with a comment saying it is known to be flaky. A
suite that fails one run in forty teaches people to ignore red, which is worse than having no
suite at all.

## 7. The five suites (Lesson 23.1)

Extends §1, which named two suites, the verification blocks and the human. This is the same
question answered with all five suites in existence. §1 still stands; nothing here replaces it.

| #   | Suite                                | Command                                                            | Its job                                                                                                                                                                   | It explicitly does NOT cover                                                           |
| --- | ------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1   | Vitest unit (`node`, jsdom per file) | `npm run test:run`                                                 | pure `lib/` functions; sync client components by role and accessible name                                                                                                 | async Server Components; real layout, focus, scrolling                                 |
| 2   | Vitest + MSW v2                      | `npm run test:run`                                                 | Server Actions and client code that fetches, with the network faked at the HTTP boundary so WordPress failures (5xx, timeout, GraphQL `errors`) can be produced on demand | the real GraphQL schema, real cookies, real WordPress behaviour                        |
| 3   | Pest + Brain Monkey                  | `docker compose run --rm phptest vendor/bin/pest --testsuite=unit` | plugin PHP that only computes or branches, with WordPress functions stubbed                                                                                               | anything whose answer comes from WordPress itself: queries, hooks firing, the database |
| 4   | `wp-phpunit`                         | see §11 — it is not a Composer invocation locally                  | plugin PHP that asks WordPress a question, and GraphQL resolvers, against a real WordPress and the `wp_test` database                                                     | the Next app, rendering, and branching logic Brain Monkey already covers               |
| 5   | Playwright                           | `npm run test:e2e`                                                 | the assembled app in a real browser: async Server Components, `src/proxy.ts`, routing, focus, keyboard, axe scans                                                         | exhaustive input cases and failure paths (suite 1 and 2 are cheaper); visual taste     |

Rule inherited from §1: a test that could live in two rows belongs in the cheaper one, where
cheaper means fewer people are involved when it fails. New rule: **the expensive suite only
earns the test if you can write down what it adds.**

## 8. The RSC testing rule (Lesson 23.1)

**If a component is `async`, or reads `cookies()`, `headers()` or `draftMode()`, do not
unit-test the component.** Unit-test the `lib/` function it awaits; cover the rendered output
in Playwright.

Why, and this is not a tooling gap:

- React Testing Library renders through `react-dom`, the CLIENT renderer.
- `react-dom` cannot await a component function. `render(<Page />)` hands React a Promise, and
  you get `Objects are not valid as a React child (found: [object Promise])`.
- `cookies()` and `headers()` read an async-local store that only exists inside a Next request.

There is no flag, environment or adapter that changes any of the three.

**Read the rule as a design instruction.** An async component should contain awaiting and
arranging and nothing else. Everything that decides, computes, filters, clamps or validates
moves into `lib/`, where it is data in, data out. The first function this repository lifted out
was `alternatesForNode()` in `src/lib/seo/alternates.ts`: the route's `generateMetadata` now only
awaits the node and calls it, while the hreflang cluster logic is tested as plain data. The page
got easier to read, and the logic got testable without a request.

### The second boundary: `server-only`

`src/lib/graphql/client.ts`, `src/lib/auth/cookies.ts`, `src/lib/auth/session.ts` and
`src/lib/auth/guards.ts` throw on import outside a `react-server` environment, which a Vitest
worker is not. Three ways past it, all recorded here because the second one is a hole:

- `vi.mock('<module>', () => ({ … }))` with a factory — Vitest never loads the original.
  Used by suite 2 for Server Actions, where the mocks are the assertions.
- aliasing `server-only` to an empty module in `vitest.config.ts` — not configured today;
  `tags.ts` and `errors.ts` deliberately avoid the import so they need no alias. It would be
  needed only by a test that imports a guarded module for real. It is a hole: any test could
  then import `client.ts` or `cookies.ts`, which hold a token. The compensating check would be
  review: an aliased test must not import `client.ts`, `cookies.ts` or `session.ts` without a
  `vi.mock` of it.
- `ssr: { resolve: { conditions: ['react-server'] } }` — satisfies the guard rather than
  removing it. Yes, we would migrate: it keeps the guard active in tests, so a test that
  imports a token-holding module fails loudly instead of silently, and it lets us delete the
  empty-module alias and the compensating-review rule above.

### Decision table

| Kind of code                       | Suite | Why not the next one up                                                                                  |
| ---------------------------------- | ----- | -------------------------------------------------------------------------------------------------------- |
| Pure TS function                   | 1     | a browser adds nothing                                                                                   |
| Sync client component              | 1     | Playwright can, in ninety times the time                                                                 |
| Client component that fetches      | 2     | the interesting cases are failures you cannot make WordPress produce                                     |
| Server Action / route handler      | 2     | the cases that matter are validation, rate-limit and upstream failures, which a browser run cannot force |
| `async` Server Component           | 5     | none above it; suite 1 cannot await a component (§8), so the rendered output is checked in a browser     |
| `src/proxy.ts`                     | 5     | it runs only inside a Next request; redirects and locale routing are observable only over HTTP           |
| PHP arithmetic and branching       | 3     | (it is already the cheapest PHP suite — no WordPress; row 4 would only add a database)                   |
| PHP that asks WordPress a question | 4     | a stubbed answer proves only that the code agrees with the stub, not with WordPress                      |
| A GraphQL resolver                 | 4     | it needs the real schema and WPGraphQL executing; the browser adds nothing a query test lacks            |
| `src/gql/**`                       | none  | generated; `npm run codegen:check` asserts "not stale", which is the only claim available                |
| Tailwind class strings             | none  | `flex gap-4` is not behaviour                                                                            |

## 9. Coverage policy (Lesson 23.1)

**Patch coverage, never total: at least 80% of the lines a pull request changed.** A total
percentage moves by 0.1% and tells nobody anything; "these nine lines are untested" is a review
comment. Lesson 24.5 turns this into a gate and applies the ratchet from Lesson 21.4 — start at
"no worse than today", raise it in a pull request whose only content is the new number.

`vitest.config.ts` still declares no `thresholds`. That is deliberate: the number lives in the
CI gate, where a reviewer can see it against a diff, not in a config file where a local run
fails for a reason unrelated to the change in front of you.

Excluded from measurement, with a reason on every line:

| Excluded                                  | Reason                                                                                                                                                   |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/gql/**`                              | generated; 12k lines at 0% drowns the signal                                                                                                             |
| `**/*.test.ts`, `**/*.test.tsx`           | the tests are not the subject                                                                                                                            |
| `tests/mocks/**`                          | fixtures and handlers; 100% here only proves a test ran                                                                                                  |
| `src/components/ui/**` we have not edited | vendored shadcn/Radix code; its tests live upstream                                                                                                      |
| `e2e/**`                                  | test code driven by Playwright, not by Vitest's coverage                                                                                                 |
| `src/app/**/page.tsx`, `layout.tsx`       | async Server Components (§8), covered in Playwright; we would stop excluding them if Playwright coverage were collected and merged into the patch figure |

If patch coverage fails on a pull request that is a pure deletion, there are no changed lines to
measure, so the failure is a tooling artefact: confirm the diff really only removes code, and
waive the check in that pull request rather than adding tests for code that no longer exists.

## 10. Quarantine (Lesson 23.1)

Extends §6, which stands: a flaky test is a broken test, fixed or deleted in the pull request
that noticed it. This section adds the one permitted escape hatch and its cost.

**Quarantine is a directory move, so it shows up in a diff.**

|                                  | Vitest                                                                             | Playwright                                           |
| -------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Where a quarantined test lives   | `tests/quarantine/`                                                                | `e2e/quarantine/`                                    |
| Why it is out of the default run | `include` is `src/**/*.test.{ts,tsx}` — anything outside `src/` is never collected | `testIgnore` in `playwright.config.ts` (Lesson 23.6) |

Three conditions, all mandatory:

1. The **required CI set contains none.** Lesson 24.5's gate table says "zero quarantined
   tests in the required set" and that is a contract.
2. An **owner and a date** in the file's first comment. A quarantine with no expiry is a
   deletion with extra steps.
3. When the date passes and nobody has looked at it, the test is **deleted** — the next pull
   request that touches the file removes it and records the gap in §5. An expired quarantine is
   never extended silently; extending it needs a new owner and a new date in a diff.

**Deleting a flaky test is usually the right answer.** A test that fails one run in forty has
already stopped being consulted; deleting it costs a signal you were not receiving and gains
you a suite people believe. If you delete one, record the gap in §5 — a written gap is worth
more than a disabled test, because somebody reads this document.

## 11. Commands (Lesson 23.1)

| Command                                                                                                                           | Runs                                     | Needs                                       |
| --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------- |
| `npm test`                                                                                                                        | Vitest, WATCH mode                       | nothing                                     |
| `npm run test:run`                                                                                                                | suites 1 and 2, single pass              | nothing                                     |
| `npm run test:coverage`                                                                                                           | the same, with the v8 report             | nothing                                     |
| `npm run test:e2e`                                                                                                                | suite 5, every Playwright project        | Docker up; `npm run e2e:reset` first        |
| `docker compose run --rm phptest vendor/bin/pest --testsuite=unit`                                                                | suite 3                                  | nothing — no WordPress at all               |
| `docker compose run --rm -w /var/www/html/wp-content/plugins/blame-the-tech-core phptest vendor/bin/pest --testsuite=integration` | suite 4                                  | a real WordPress and the `wp_test` database |
| `npm run verify`                                                                                                                  | `type-check`, `lint`, `format:check`     | nothing                                     |
| `npm run codegen:check`                                                                                                           | regenerate types, `git diff --exit-code` | nothing — the schema is a committed file    |

`composer test:unit` and `composer test:integration` are both declared as Composer scripts, and
locally **neither runs from the `composer` service**: that image installs on a PHP newer than the
Pest major WordPress core forces on us, so both suites execute in the `phptest` container instead
(Lesson 23.4 §1.1). A Composer script documents a command; it does not guarantee every host can
run it. On a CI runner, which has PHP 8.3 and Composer natively, both forms work verbatim.

### There is no one command, and that is the honest answer

A wrapper spanning two runtimes, two containers and a browser has to decide what to do when
Docker is down, whether a container's exit code is the suite's exit code, and what "green"
means when three of five suites were skipped. A wrapper that answers those badly reports
success while testing nothing, and a wrapper is exactly where you stop reading output.

- **In CI**, the one command is a workflow. Lesson 24.4 builds it; Lesson 24.5 aggregates it
  into a single required check, `ci-required`.
- **Locally**, it is this sequence, pasted, with four visible exit codes:

  cd next-app && npm run verify && npm run test:run
  cd ../wordpress-headless && docker compose run --rm phptest vendor/bin/pest --testsuite=unit
  docker compose run --rm -w /var/www/html/wp-content/plugins/blame-the-tech-core phptest vendor/bin/pest --testsuite=integration
  cd ../next-app && npm run e2e:reset && npm run test:e2e

If you write the wrapper anyway, the test of whether it is honest is that
`docker compose stop` followed by the wrapper exits non-zero. Ours does not exist: we run the
sequence above by hand, so each step's exit code is visible and a stopped Docker fails the
suites 3 to 5 steps instead of being skipped.
