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
