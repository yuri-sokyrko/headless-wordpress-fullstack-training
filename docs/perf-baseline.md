# Blame The Tech — performance baseline

Every number here is reproducible or it is worthless. Replace every `______` with something you
measured, and never edit a recorded number — add a new dated row underneath it.

## Baseline (Lesson 21.1)

Recorded: **2026-12-14** · Next: **^16.3.6** (range in `package.json`; installed version not recorded) · Chrome: **159.0.0.0** · Lighthouse: **13.6.0**
Build: `npm run build && npm start` · Device: **Mobile** preset · Throttling: CPU **4×**,
network **Fast 4G** · Runs per route: **1** (single run each, so no median — repeat to reach 3)
Tool of record: **Chrome DevTools Lighthouse panel.** `lhci` is pinned separately in Lesson 21.4
and will not agree; where both were run, both are recorded.

| Route                       | Strategy   | LCP (ms) | CLS     | TBT (ms) | Perf score | First Load JS (kB)           | LCP element       |
| --------------------------- | ---------- | -------- | ------- | -------- | ---------- | ---------------------------- | ----------------- |
| `/en`                       | ISR 300    | 759      | 0.00007 | 1.5      | 1.00       | n/a (not in Lighthouse JSON) | h3 (card title)   |
| `/en/incidents`             | dynamic    | 2564     | 0.00007 | 0        | 0.97       | n/a (not in Lighthouse JSON) | h3 (card title)   |
| `/en/incidents/incident-01` | ISR + tags | 757      | 0.00007 | 0        | 1.00       | n/a (not in Lighthouse JSON) | `pre`             |
| `/en/reviews/review-01`     | ISR + tags | 757      | 0.00007 | 2        | 1.00       | n/a (not in Lighthouse JSON) | `p`               |
| `/en/blog/blog-01`          | ISR + tags | 758      | 0.00007 | 1.5      | 1.00       | n/a (not in Lighthouse JSON) | `p`               |
| `/en/hobt`                  | static     | 3011     | 0.00007 | 0.5      | 0.95       | n/a (not in Lighthouse JSON) | `img` (2560×1707) |

**Targets, for reference only — nothing is enforced until Lesson 21.4.** LCP ≤ 2500 ms,
CLS ≤ 0.10, TBT ≤ 200 ms, Performance ≥ 0.90, First Load JS ≤ 180 kB gzip per route and
≤ +10 kB against `main`.

Source: `~/Downloads/pre-optimization-point/*.json`. First Load JS comes from `next build` output, not
Lighthouse, so it is still unmeasured. CLS is 7.3e-5 on every route.

### Field data: none yet, and why

PageSpeed Insights and CrUX need a **public URL** and 28 days of real traffic. This site is on
`http://localhost:3000`. No tunnel was set up, deliberately: a tunnel adds its own latency and
TLS handshake, so it measures the tunnel. The first real field reading is taken against the
Vercel preview URL in Module 24.

`GET`-free, PII-free RUM is collected locally by `src/app/api/vitals/route.ts`: metric name,
value, rating, `navigationType` and the route **pattern**. No IP, no user agent, no query string,
no session identifier — enforced by a Zod enum, not by discipline.

### The instrument's own cost

`WebVitals.tsx` is a Client Component in the root layout, so it is on every route.

|                        | Before    | After     | Delta    |
| ---------------------- | --------- | --------- | -------- |
| First Load JS, `/en`   | **\_\_**  | **\_\_**  | **\_\_** |
| Static/dynamic markers | unchanged | unchanged | —        |

### Collected from `docs/architecture.md`

| Parked by | Measurement                                              | Value               |
| --------- | -------------------------------------------------------- | ------------------- |
| 14.5      | `/en/hobt` LCP element / time                            | **\_\_**            |
| 18.1      | per-page prerender cost                                  | **\_\_** ms         |
| 18.4      | `x-nextjs-cache` MISS→HIT on `/en/incidents/incident-01` | **\_\_**            |
| 17.3      | First Load JS, App Router vs Faust template              | **\_\_** / **\_\_** |

### Known gaps

- No field data. Module 24.
- No soft-navigation metrics: `WebVitals.tsx` flushes once per document, and a client-side route
  change reuses the same mount. Named and declined in Lesson 21.1 Task §3.
- Beacons are lost when a browser is killed without firing `pagehide` — which biases the sample
  away from the slowest sessions.
- `/en/incidents` is `dynamic`, so its TTFB is not comparable with the five cached routes.

## JavaScript weight and INP (Lesson 21.3)

Measured: **2026-12-23** · Next **16.5.3** (installed) · `next analyze` (Turbopack) ·
Lighthouse **13.9.1** / Chrome **159.0.0.0** · `npm run build && next start`, Mobile preset, default
Lighthouse throttling · **3 runs per route, median** (the `/en/hobt` static-import variant: 5 runs).
Before = HEAD of this lesson; after = this lesson's changes.

**How First Load JS is computed here.** Next 16 no longer prints the column. Figure = gzip
(level 9) of every JS chunk listed in `.next/diagnostics/route-bundle-stats.json`
(`firstLoadChunkPaths`) for the route, summed. Lesson 21.4 replaces this ad-hoc computation with
`scripts/check-bundle-budget.mjs`.

| Route                        | First Load JS before | after    | TBT before | TBT after |
| ---------------------------- | -------------------- | -------- | ---------- | --------- |
| `/[locale]`                  | 195.7 kB             | 195.7 kB | 1.5 ms     | 0 ms      |
| `/[locale]/incidents`        | 199.1 kB             | 199.1 kB | 1 ms       | 5 ms      |
| `/[locale]/incidents/[slug]` | 201.6 kB             | 201.4 kB | 0.5 ms     | 0.5 ms    |
| `/[locale]/reviews/[slug]`   | 201.6 kB             | 201.4 kB | 2 ms       | 2.5 ms    |
| `/[locale]/blog/[slug]`      | 201.6 kB             | 201.4 kB | 3 ms       | 2.5 ms    |
| `/[locale]/hobt`             | 206.8 kB             | 205.2 kB | 1.5 ms     | 1.5 ms    |

Every TBT value is under 10 ms in every run, so none of the differences is a real change; the
Lighthouse resolution at this scale is a few ms. `/en/incidents` read 1 → 5 ms in runs where LCP
was also slower (3.4 s against 0.76 s), which points at machine load rather than at the code.
LCP and CLS were not the subject of this lesson, but all three "after" runs of `/en/incidents`
and two of `/en` showed LCP ≈ 3.4 s (and CLS 0.23 on `/en`), while the third `/en` run showed
0.76 s and 0 — bimodal, and the same shape as `/en/blog/blog-01` in the "before" set (3.4 s).
Treat it as unresolved run-to-run variance in Lesson 21.2's numbers, not an effect of this lesson.

**The after column is Lesson 21.4's budget — and every route is already over it.** Absolute
ceiling 180 kB gzip per route, delta ≤ +10 kB against `main`. The lowest route is 195.7 kB, the
highest 205.2 kB. Lesson 21.4 therefore opens with a decision (raise the ceiling with a stated
reason, or cut weight), not with a config file.

### What the treemap says (`next analyze`)

Each route's first load is 13–15 chunks, and **about 190 kB of it is identical on every route**.
Route-specific chunks are small: `/hobt` 32 kB raw (the lead form and Turnstile loader),
`/incidents` 10 kB raw.

| Route                                 | Largest box not chosen                                                  | Uncompressed | Gzip    |
| ------------------------------------- | ----------------------------------------------------------------------- | ------------ | ------- |
| every route                           | `react-dom` chunk (expected, not a finding)                             | 233.6 kB     | 73.2 kB |
| every route                           | Next's client runtime / router chunk                                    | 139.2 kB     | 37.7 kB |
| 16 of 17 routes                       | **`i18next` + `react-i18next`, from `I18nProvider` in the root layout** | 69.8 kB      | 23.1 kB |
| 16 of 17 routes                       | Radix + `web-vitals` chunk (`ui/` primitives and `WebVitals.tsx`)       | 35.1 kB      | 12.3 kB |
| `/incidents/submit`, `/register` only | `zod` + Turnstile chunk; correctly absent from the six budgeted routes  | 99.5 kB      | 27.7 kB |

- `lucide-react` is a small box (it shares the 33.7 kB Radix chunk), as Key Concept 4 predicts.
- The box worth a conversation is **i18next at 23 kB gzip on every route**. It exists because
  `MobileNav` (`useT('nav')`) and the incident islands are client components. Dropping it means
  giving those components their strings as props, which is a Lesson 20.3 redesign, so it is
  recorded here and not done.
- **Reconciliation with the analyzer.** `next analyze` reports the whole client graph of a route,
  including lazily loaded code: `/[locale]` is 1,024 kB raw / 510 kB compressed there, against
  631.6 kB raw / 195.7 kB gzip as First Load JS. Use the analyzer for _what is in the bundle_
  and the manifest figure for the budget.

### Client-component inventory

**23** `'use client'` files at the end of Module 20 (the lesson text said 21; `ui/label.tsx`
and `lib/i18n/navigation.ts` are two more); **22** after this lesson.

| File                                   | Interaction that justifies it                                  | Dragged into the client graph                   | Decision                    |
| -------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------- | --------------------------- |
| `app/[locale]/error.tsx`               | error boundary; `reset` on `onClick`, `useEffect`              | nothing                                         | keep (client-only by React) |
| `app/global-error.tsx`                 | root error boundary, client-only by React                      | nothing                                         | keep                        |
| `auth/AuthForm.tsx`                    | `useActionState` for the login Server Action                   | `Button`, `actions/auth`                        | keep                        |
| `auth/RegisterForm.tsx`                | `useActionState` + `react-hook-form` field state               | `zod` schemas, `form`, `input`                  | keep                        |
| `blocks/HobtCta.tsx`                   | **none** — no hooks, no handlers; `Button asChild` over `Link` | `Button`                                        | **delete** (done)           |
| `hobt/GetDemoDialog.tsx`               | Radix `Dialog` open state, `useT`                              | `dialog`, `LeadForm`                            | keep                        |
| `hobt/LeadForm.tsx`                    | `useActionState`, `useRef`, Turnstile `next/script` callback   | Turnstile loader, `input`, `label`              | keep                        |
| `incidents/IncidentBrowser.tsx`        | `useIncidentFilters`, filter wiring                            | `IncidentList`, `IncidentCard`, `Card`, `Badge` | keep (push-down declined)   |
| `incidents/IncidentFilterProvider.tsx` | `useState` + context for the three filter values               | nothing                                         | keep                        |
| `incidents/IncidentFilters.tsx`        | `onChange`/`onClick`, `useT('incidents')`                      | `select`                                        | keep                        |
| `incidents/IncidentSearch.tsx`         | controlled input, `useRef` focus move, clear `onClick`         | nothing                                         | keep                        |
| `incidents/IncidentSubmitForm.tsx`     | `useActionState`, `react-hook-form`, `onValueChange`, `useT`   | `form`, `select`, `zod` schemas                 | keep (one route only)       |
| `layout/LocaleSwitcher.tsx`            | `useState`, `onClick`, `useEffect` outside-click, `useLocale`  | `lucide`, `i18n/navigation`                     | keep                        |
| `layout/MobileNav.tsx`                 | `useState` open state, `onOpenChange`, `useT('nav')`           | `sheet`, `lucide`                               | keep                        |
| `layout/NavLink.tsx`                   | `usePathname` for the active link                              | nothing                                         | keep                        |
| `layout/SessionMenu.tsx`               | `useEffect` + `fetch('/api/auth/session')`, logout action      | `Button`, `actions/auth`                        | keep                        |
| `layout/WebVitals.tsx`                 | `useReportWebVitals`, `usePathname`, `useRef`                  | `web-vitals` reporter                           | keep                        |
| `ui/dialog.tsx`                        | Radix dialog primitive                                         | `@radix-ui/react-dialog`, `lucide`              | keep                        |
| `ui/form.tsx`                          | `useFormContext`, `useContext`, `useId`                        | `react-hook-form`, `label`                      | keep                        |
| `ui/label.tsx`                         | Radix label is a Client Component                              | `@radix-ui/react-label`                         | keep                        |
| `ui/select.tsx`                        | Radix select                                                   | `@radix-ui/react-select`, `lucide`              | keep                        |
| `ui/sheet.tsx`                         | Radix dialog primitive                                         | `@radix-ui/react-dialog`, `lucide`              | keep                        |
| `lib/i18n/navigation.ts`               | `useLocale`/`useRouter`/`usePathName` wrappers                 | `next/navigation`                               | keep                        |

### Changed

| Change                                                        | Effect                                                                                                     | Measured                                                                                                         |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `@next/bundle-analyzer` → `next analyze`                      | Turbopack-compatible; no env flag, no `next.config.ts` wrapper; needs Next ≥ 16.5                          | n/a                                                                                                              |
| `CLIENT_NAMESPACES` trimmed to `common, nav, incidents, hobt` | `auth` and `incidentForm` removed: no client `useT` calls them and neither exists in `src/messages/*.json` | −12 bytes of HTML per route (`/en`: 61,873 → 61,861)                                                             |
| `'use client'` deleted from `blocks/HobtCta.tsx`              | `src/components/blocks/` is entirely server-rendered                                                       | −0.2 kB gzip on `/blog/[slug]`, `/incidents/[slug]`, `/reviews/[slug]`, `/hobt`; nothing on `/` and `/incidents` |
| `next/dynamic` on `LeadForm` in `GetDemoDialog`: **reverted** | the lesson's own revert rule fired (below)                                                                 | −1.4 kB gzip on `/hobt`; TBT 1.5 ms either way                                                                   |

`next/dynamic` A/B on `/en/hobt` (otherwise identical build): dynamic 206.6 kB, TBT 1.0 ms
(3 runs: 1.5, 1, 0.5); static import 205.2 kB, TBT 1.5 ms (5 runs: 1.5, 1, 1.5, 2, 0.5). Neither
TBT is distinguishable from noise, and the dynamic version is larger because of the extra chunk
loader. The step says to revert when TBT does not improve, so it is reverted: `LeadForm` is
imported statically and the codebase has no `next/dynamic` import. Reversal condition: a form
heavy enough to cost visible TBT at 4× CPU, such as a rich-text editor.

**i18n payload.** The `I18nProvider` resources on `/en/hobt` were 980 bytes of JSON before the
change — `common` 144 B, `nav` 121 B, `incidents` 557 B, `hobt` 158 B and `auth` 2 B (an empty
`{}`) — and four namespaces after. The lesson's check (six names, `locale` absent) is not
directly usable: a `grep` for `\"locale\"` also matches the route segment and every `locale`
prop in the flight data, and `incidentForm` never appears because `src/lib/i18n/config.ts`
declares it as `incidentFrom` (typo), so it was never loaded. Left alone: `incidentForm` has no
catalogue entry or consumer, so nothing is lost.

### Filter profiling (Step 8)

`/en/incidents` in Chromium, **4× CPU throttle**, typing `dns cac` (7 keystrokes, 120 ms apart),
3 runs, long-task and Event Timing observers:

| List size                              | Long tasks (> 50 ms) | Slowest keystroke event |
| -------------------------------------- | -------------------- | ----------------------- |
| 12 cards (`first: 12`)                 | 0                    | 40–48 ms                |
| 40 cards (`first: 55`, all that exist) | 0                    | 40 ms                   |

The seeded corpus yields **40** cards, not the 55 the lesson cites. The slowest event is the same
at both sizes, so the cost is the input event itself, not the filter. `first: 12` was restored
and rebuilt. `src/components/incidents/` contains no `useMemo`, `useCallback` or `React.memo`.

### Measured and declined

| Candidate                                                   | Why not                                                                                                | What would change it                                                                                                                                                                                 |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useMemo` on the incident filter chain                      | 12 and 40 items behind a 250 ms debounce; 0 long tasks at 4× CPU, slowest event 40 ms at both sizes    | per-item `Intl` construction, or a list ~100× longer                                                                                                                                                 |
| `useMemo` on the provider `value`                           | it changes exactly when its own state changes                                                          | a provider holding state its consumers do not all depend on                                                                                                                                          |
| `React.memo` on `IncidentCard`                              | props change on every keystroke that matters                                                           | a card whose props are stable across filter changes                                                                                                                                                  |
| Pushing `IncidentCard` to the server via pre-rendered nodes | the island still needs the records to filter on, so markup would be added, not substituted             | **1.7 kB gzip** of card code (`IncidentCard` 0.7 + `Card` 0.4 + `Badge` 0.6, minified) against **~1.2 kB gzip / 15.5 kB raw** of markup for 12 cards, growing linearly — a wash at 12, a loss at 500 |
| `next/dynamic` on `LeadForm`                                | A/B: no TBT win, +1.4 kB gzip (reverted)                                                               | a much heavier form                                                                                                                                                                                  |
| An analytics script                                         | there is none; adding one to demonstrate `lazyOnload` is the regression this module prevents           | a real requirement, at `lazyOnload`, with a TBT delta in its PR                                                                                                                                      |
| Dropping `i18next` from the root layout                     | 23 kB gzip on every route, but `MobileNav` and the incident islands would need props instead of `useT` | Lesson 21.4 forcing the ceiling decision                                                                                                                                                             |
| The `web-vitals` attribution build (Lesson 21.1 Task §3)    | not measured: nothing yet consumes element-level attribution                                           | an LCP regression whose element you cannot identify                                                                                                                                                  |

### Third-party scripts

| Script                                          | Loaded by         | Strategy           | Justification                                       |
| ----------------------------------------------- | ----------------- | ------------------ | --------------------------------------------------- |
| `challenges.cloudflare.com/turnstile/v0/api.js` | `LeadForm` (16.3) | `afterInteractive` | gates the submit button; not needed for first paint |

### Verification run

`npm run type-check` and `npm run lint` pass; Playwright `smoke.spec.ts` passes 16/16. Not run:
the rest of Playwright, because `E2E_MODE=1` reloads the WordPress fixture database. Vitest has
one failing file, `IncidentList.test.ts` (`next-i18next` imports `next/navigation` without an
extension), which fails identically without this lesson's changes.

## Budgets and the ratchet (Lesson 21.4)

Enforced by `next-app/lighthouserc.json` and `next-app/scripts/check-bundle-budget.mjs`.
Tool of record: **`lhci`**, because it is the one CI runs. DevTools medians are recorded in the
Lesson 21.1 section and will not match.

| Threshold                     | Value         | Enforced by                              | Blocks merge | Last raised | Reason                                  |
| ----------------------------- | ------------- | ---------------------------------------- | ------------ | ----------- | --------------------------------------- |
| First Load JS per route       | ≤ 180 kB gzip | `check-bundle-budget.mjs`                | yes          | **\_\_**    | initial                                 |
| First Load JS delta vs `main` | ≤ +10 kB gzip | `check-bundle-budget.mjs`                | yes          | **\_\_**    | initial                                 |
| LCP                           | ≤ 2500 ms     | `lighthouserc.json`                      | yes          | **\_\_**    | Google "good"                           |
| CLS                           | ≤ 0.10        | `lighthouserc.json`                      | yes          | **\_\_**    | Google "good"                           |
| TBT                           | ≤ 200 ms      | `lighthouserc.json`                      | yes          | **\_\_**    | lab proxy for INP                       |
| Lighthouse performance        | ≥ 0.90        | `lighthouserc.json`                      | yes          | **\_\_**    | module README; Lesson 24.5 restates it  |
| INP                           | ≤ 200 ms      | **nothing.** Monitored via `/api/vitals` | no           | —           | field-only; not assertable in a lab run |

Accessibility ≥ 0.95 and SEO ≥ 0.95 are collected by this config and asserted by Lessons 22.4
and 24.5.

### The ratchet procedure

1. **Who** — anyone. A threshold is not owned by a person.
2. **In what kind of pull request** — a dedicated one, whose only content is the new number, the
   table row above, and the reason. Not bundled with a feature.
3. **What evidence it must contain** — the measurement that motivated it (three runs, median,
   device preset and tool version), the number before and after, and one sentence on why the
   site is allowed to be that much heavier or slower.
4. **Direction** — down is a celebration and needs the same PR shape, because a threshold set
   below what the site does is a gate that is red on arrival. Key Concept 3.
5. **Cadence** — when a measurement justifies it, not on a schedule. A calendar-driven ratchet
   produces numbers nobody measured.

### Shipping past a budget, on purpose

Raise the threshold **in the same pull request**, in the table above, with the reason. That is
the only route.

Explicitly not on the list: `continue-on-error: true`, commenting the step out, deleting a URL
from `lighthouserc.json`, or editing `CEILING_KB` without touching this table. Each of those
produces a check that is green when it fails, and nobody reads the log of a green step.

### Proven to fail

| Regression                              | Caught by                                                  | Caught by type-check / lint / unit tests |
| --------------------------------------- | ---------------------------------------------------------- | ---------------------------------------- |
| `'use client'` on `blocks/RichText.tsx` | `check-bundle-budget.mjs`, +**\_\_** kB on **\_\_** routes | no                                       |
| `sizes` removed from `CoreImage`        | `lighthouserc.json`, `categories:performance` **\_\_**     | no                                       |

### Known gaps

- The baseline JSON is as fresh as the last time somebody ran `--write-baseline` on `main`. A
  stale baseline can hide a regression. Mitigation is a `main` job that regenerates and fails on
  drift — Lesson 24.4.
- The parser reads terminal output that Next has never promised to keep stable. It fails loudly
  rather than silently, which converts a breakage into a red check instead of a false green.
- No third-party byte budget. There is one third-party script (Lesson 21.3 §7), so
  `collect.settings.budgets` is named and not built.
- `lhci` runs against `localhost`, so TTFB is unrealistically good. The public-origin reading is
  Module 24.
