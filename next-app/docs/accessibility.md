## WCAG 2.2 AA audit of the six key routes (Lesson 22.1)

Audited: `/[locale]`, `/[locale]/incidents`, `/[locale]/incidents/[slug]`,
`/[locale]/incidents/submit`, `/[locale]/hobt`, `/[locale]/reviews/[slug]` — in `en`, `uk`
and `de`. Read out of the browser accessibility tree, not out of the JSX.

| Finding                                                                                                           | SC                                                                                     | Verdict                                                                                                                                                                                                                                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Severity badge text on its own 15 % tint: ≈2.0–3.1 : 1 for s2, s3, s4                                             | 1.4.3                                                                                  | **fixed** — paired `--color-severity-sN-ink`; the four base tokens are unchanged and `theme.json` is untouched                                                                                                                                                                                                                                      |
| `--ring` measured ≈2.59 : 1 on `--background`                                                                     | 1.4.11                                                                                 | **fixed** — `oklch(0.6 0 0)`, ≈3.95 : 1                                                                                                                                                                                                                                                                                                             |
| Two `<textarea>` rings at `ring-ring/50`, ≈1.54 : 1                                                               | 1.4.11                                                                                 | **fixed** — full-opacity `ring-ring`, matching every other control                                                                                                                                                                                                                                                                                  |
| Focused elements scroll under the sticky header                                                                   | 2.4.11                                                                                 | **fixed** — `scroll-padding-top: 5rem` on `html`, `scroll-mt-20` on `<main>`                                                                                                                                                                                                                                                                        |
| Footer social links 20 px tall, passing only on the Spacing exception                                             | 2.5.8                                                                                  | **fixed** — `-my-1 py-1`, 28 px, no visual change                                                                                                                                                                                                                                                                                                   |
| `target="_blank"` on footer social links with no warning                                                          | 2.4.4                                                                                  | **fixed** — a `VisuallyHidden` suffix, translated                                                                                                                                                                                                                                                                                                   |
| `aria-label="Social"` hard-coded English in three locales                                                         | 1.3.1 / i18n                                                                           | **fixed** — `nav.social` in all three catalogues                                                                                                                                                                                                                                                                                                    |
| No error summary on either form                                                                                   | 3.3.1                                                                                  | **fixed** — `FormErrorSummary`, focused on submit-with-errors; supersedes 16.1 §8's field focus on these two forms                                                                                                                                                                                                                                  |
| `Badge` at ≈22 px                                                                                                 | 2.5.8                                                                                  | **not engaged** — never a pointer target; `grep` for `asChild` is empty and Verification asserts it                                                                                                                                                                                                                                                 |
| Ratings `<dl>` on `/reviews/[slug]` has no group name; `8.5/10` reads as "slash"                                  | 1.3.1                                                                                  | **minor, accepted** — the four pairs already announce as text. There is no star row                                                                                                                                                                                                                                                                 |
| Heading order inside `RichText` is not controllable                                                               | 1.3.1                                                                                  | **accepted, owned by the editor** — `CoreHeading` clamps H1 to `h2` (14.3); an editor can still go `h2` → `h4`. Remove H1 and H4+ from the level control in `theme.json` if this ever earns the constraint                                                                                                                                          |
| `sticky top-0` on both `PreviewBanner` and `Header` — they overlap, and `scroll-padding-top` is then ~37 px short | 2.4.11                                                                                 | **accepted in draft mode only** — affects editors previewing, not visitors. A fixed scroll offset cannot answer a variable header                                                                                                                                                                                                                   |
| `global-error.tsx` is English-only                                                                                | 3.1.1                                                                                  | **accepted** — recorded by 20.4; it renders outside `[locale]` and has no request locale                                                                                                                                                                                                                                                            |
| `alt` text is English in every locale                                                                             | 1.1.1                                                                                  | **accepted** — recorded by 20.4; media is deliberately untranslated (20.1)                                                                                                                                                                                                                                                                          |
| Forced-`rtl` layout check                                                                                         | 1.3.2                                                                                  | **manual, documented** — 20.4's DevTools instruction stands. The house rule forbids snapshot tests of rendered markup, so this stays a human check                                                                                                                                                                                                  |
| `role="status"` on an `sr-only` region                                                                            | `incidents/IncidentFilters.tsx`                                                        | announces the result count after a filter change, without moving focus. `role="status"` rather than `aria-live="polite" aria-atomic="true"`: identical meaning, and a role is addressable by `getByRole` while an attribute is not. Empty in the server HTML and until the first change after mount — Lesson 16.1 §7's argument, applied to a count | no — nothing native announces a change |
| `tabIndex={-1}` on a success message                                                                              | `hobt/LeadForm.tsx`, `incidents/IncidentSubmitForm.tsx`                                | the form that had focus unmounts on success; without this, focus falls to `<body>` and inside a Radix dialog the trap is around nothing                                                                                                                                                                                                             | no                                     |
| The row reading `                                                                                                 | aria-live                                                                              | nothing announces yet. Module 22 Lesson 22.2 adds one for filter                                                                                                                                                                                                                                                                                    |
| results                                                                                                           | `has been wrong since Lesson 20.3, which added`aria-live="polite"` to the result count |
| in `IncidentBrowser.tsx` without moving the row out of "Deliberately NOT used". Delete it: the                    |
| concern now has a real row above, spelled `role="status"`.                                                        |

`aria-*` attributes added by this lesson: **none.** The fixes are a token, two class strings, a
scroll property and one new component built from `<div role="alert">`, `<p>` and `<ul>`. Key
Concept 8's bias in action — an audit that ends with more ARIA than it started with has usually
papered over a markup problem.

## Screen-reader smoke script (Lesson 22.2)

Run before any release that changed the app shell, a form, or the dialog. Twenty minutes.
This is a **manual** check on purpose: axe cannot judge whether an announcement was useful,
and the house rule forbids snapshot tests of rendered markup.

### VoiceOver (macOS) — `Cmd+F5` to toggle

| Step                                     | Keys                                  | Pass condition                                                                                        |
| ---------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 1. Landmarks on `/en`                    | `VO-U`, then arrows to "Landmarks"    | banner, navigation ×3 with distinct names, main, contentinfo. Nothing called "navigation, navigation" |
| 2. Headings on `/en/incidents`           | `VO-U` → "Headings"                   | h1 Incidents, h2 Filters, h2 Results, then h3 per card. No skipped level                              |
| 3. The skip link                         | `Tab` once from a fresh load, `Enter` | announced as "Skip to main content, link"; after `Enter`, reading resumes inside main                 |
| 4. Filter announcement                   | change the Severity select            | "N incidents found" is spoken once, without focus moving. NOT twice                                   |
| 5. The dialog on `/en/hobt`              | `Enter` on Get Demo                   | "Book a demo, dialog"; the rotor lists only the dialog's contents                                     |
| 6. Form errors on `/en/incidents/submit` | submit empty                          | the summary is spoken, then "list, N items", then each message                                        |
| 7. Success                               | complete the demo form                | "Thanks. We will be in touch." and `VO-F5` reports focus **on that message**                          |
| 8. Route change                          | `Enter` on a nav link                 | the new page title is announced **once**, and reading starts in main                                  |

### NVDA (Windows) — `Ctrl+Alt+N` to start

| Step              | Keys                           | Pass condition                                                                                            |
| ----------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------- |
| 1. Elements list  | `Ins+F7`                       | the Landmarks and Headings tabs match VoiceOver's rotor                                                   |
| 2. Region cycling | `D`                            | steps through the same landmarks in DOM order                                                             |
| 3. Heading jump   | `H`, then `1`–`6`              | `2` reaches Filters and Results; `3` reaches the card titles                                              |
| 4. Forms mode     | `Tab` into a select            | NVDA switches to forms mode and reads the label, then the value                                           |
| 5. Live region    | change a filter                | the count is spoken. If it is silent, the region was created by the update rather than existing before it |
| 6. `aria-modal`   | open the dialog, then `Ins+F7` | the elements list contains the dialog's controls and not the page's                                       |

### Findings from the first run

| Finding                                                                                                                                                                                                  | Verdict                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `8.5/10` on `/reviews/[slug]` is spoken as "8.5 slash 10"                                                                                                                                                | minor, accepted (22.1)                                                                                 |
| The German skip-link string is long enough to overlap the site title at 320 px                                                                                                                           | fixed by the `focus:fixed` panel, which is out of flow                                                 |
| Two textboxes named "Your name" exist on `/hobt`                                                                                                                                                         | not a defect: the dialog is `aria-modal`, so only one is ever reachable                                |
| Route-change focus moves to `<main>`; nothing standardises that target, and it is not the right one on a route whose first meaningful content sits above `<main>`                                        | accepted — Lesson 22.2 §5 states the three conditions and the caveat                                   |
| Two search affordances on `/incidents`: `IncidentSearch` filters the fetched page, `?q=` filters what WordPress is asked for. One announcement covers both; the duplication itself is a product decision | accepted — named by Lesson 18.1                                                                        |
| A `motion-reduce:` variant on a new `<DialogContent>` is not enforced by anything                                                                                                                        | open. Verification check 13's grep is the only guard; a `no-restricted-syntax` selector would close it |

## Automated coverage (Lesson 22.3)

`e2e/a11y.spec.ts`, `@axe-core/playwright`, 23 scans. Run it with
`npx playwright test e2e/a11y.spec.ts`, or as `--project=a11y` from Lesson 22.4.

**Tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`.** Deliberately not
`best-practice`: those rules are not WCAG, and a gate built on them gets argued with and then
switched off. `heading-order`, `region`, `landmark-one-main` and `page-has-heading-one` are
best-practice rules and are therefore reported by the DevTools extension and by no gate.

| Lighthouse accessibility score         | Before 22.1  | After 22.3   |
| -------------------------------------- | ------------ | ------------ |
| the six budgeted routes, mobile preset | record yours | record yours |

Threshold assertion is Lesson 24.5's (≥ 0.95). `lighthouserc.json` belongs to Lesson 21.4 and
this lesson changed nothing in it. Performance numbers live in `docs/perf-baseline.md`.

| The suite covers                                   | It cannot cover                                           | Covered instead by                                                |
| -------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------- |
| every `<img>` has an `alt`                         | whether the `alt` is correct, or English in a German page | 22.1 Step 1 by hand; the English-`alt` gap is accepted (20.4)     |
| text contrast arithmetic on rendered pixels        | whether the palette is legible at 12 px on a phone        | 22.1 Step 2, DevTools readout                                     |
| every field has an accessible name                 | whether the name matches what the field wants             | 22.1 Step 1                                                       |
| no `aria-hidden` on a focusable element            | whether the focus **order** is sensible                   | 22.2 Step 1, keyboard walkthrough                                 |
| a live region exists and is well-formed            | whether it announced something useful, once               | 22.2 Step 7, VoiceOver and NVDA                                   |
| `<html lang>` is present and valid                 | whether the content is in that language                   | accepted: `global-error.tsx` is English-only (20.4)               |
| duplicate ids, orphaned `aria-describedby`         | whether two identically-named controls confuse a user     | 22.2 §4 — `aria-modal` resolves the `/hobt` case                  |
| the dialog's markup, **because the spec opens it** | whether `Escape` restores focus to the right trigger      | 22.2 Step 1 and Step 4                                            |
| nothing about the origin-down state                | Lesson 18.4's degraded-list notice                        | Lesson 23.6, warm cache only. Nothing scans the cold-cache render |

**Authentication debt.** Buckets E and F drive the login form in-spec and read
`BTT_REPORTER_PASSWORD` from the invoking shell, exactly as `e2e/funnel.spec.ts` does. Lesson
23.6 replaces both with `storageState` and a `setup` project. Until then the suite skips those
six scans when the password is absent.

## Accessibility (Lesson 22.4)

|                            |                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| Command                    | `npx playwright test --project=a11y`                                                              |
| Blocks a merge             | **zero `critical`, zero `serious`** axe violations across 23 scans                                |
| Reported only              | `moderate` and `minor`, as a count in the job summary                                             |
| Rule set                   | `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`. **Not** `best-practice`                   |
| Artifact                   | `test-results/a11y/*.json`, one file per scan, uploaded by Lesson 24.4's job                      |
| Summary line               | the `jq -s` aggregation in Lesson 22.4 Step 3                                                     |
| Secret required            | `BTT_REPORTER_PASSWORD`; six authenticated scans **skip** without it                              |
| Escape hatch               | a `SUPPRESSIONS` entry with a reason, an owner and a `reviewBy` date. **Not** `continue-on-error` |
| Owner of the CI job        | Lesson 24.4                                                                                       |
| Owner of branch protection | Lesson 24.5                                                                                       |

**Why `moderate` does not block.** The bucket is a long tail that is individually worth fixing
and collectively not worth blocking a release for, and part of it is unfixable from React:
Lesson 14.3 established that heading levels inside editor-composed content are not controllable
here. A gate that blocks a hotfix because an editor used an `h4` is a gate that gets switched
off. This is Lesson 21.4's ratchet applied to a different number, and 21.4 owns the argument.

**Known gap 1.** Automated rules cover roughly a third of real accessibility issues (Lesson 22.3
§1). The manual checks in `docs/accessibility.md` — the keyboard walkthrough and the
VoiceOver/NVDA smoke script — are the majority of the audit and nothing enforces that they were
run. That is a process gap, honestly, and no gate closes it.

**Known gap 2.** Of the 70 rules these five tags select, 64 are `critical` or `serious` and six
are not. The `moderate`/`minor` reporting path above is therefore correct and rarely exercised:
`heading-order`, `region` and `landmark-one-main` are best-practice rules and this suite does not
run them. They are covered by the manual extension run in Lesson 22.3 Step 2, and
the number in the job summary is usually zero. Do not read a zero there as "there is nothing in
the long tail".

## The merge gate (Lesson 22.4)

`playwright.config.ts` project order is frozen: `setup` (23.6), `smoke` (12.3), `mutations`
(23.6), `a11y` (22.4). `a11y` has no `dependencies` yet; 23.6 adds `dependencies: ['setup']`
when the `setup` project exists.

| Regression                                                    | Pinned by                                                                                 |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Two live regions on `/incidents`, or one populated on arrival | `e2e/a11y.spec.ts`, the `regressions` block                                               |
| A suppression outliving its review date                       | the same block                                                                            |
| Focus falls to `<body>` when a form unmounts on success       | **not pinned here** — it needs a successful submit, so Lesson 23.6 pins it in `mutations` |
| `ui/dialog.tsx` animating under `prefers-reduced-motion`      | a `grep` in Lesson 22.2's Verification, and a DevTools check. axe has no motion rule      |

**The payoff loop.** RTL's primary queries and Playwright's recommended locators are both the
accessibility tree, so a control with no accessible name fails a unit test before any axe scan
runs. Lesson 23.2 cashes this in for `IncidentFilters`, and Lesson 23.7 makes the selector
contract an ESLint rule scoped to `e2e/**`. When a locator is awkward, the component is usually
wrong.
