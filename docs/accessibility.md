# Accessibility notes

Established in Lesson 11.4. Extended in Module 22. The rule this file exists to enforce:
**every `aria-*` attribute must answer "could a native element have done this?"** If it can,
the attribute is deleted and the element is changed.

## Landmarks

| Landmark      | Element                          | Where                     | Named?                 |
| ------------- | -------------------------------- | ------------------------- | ---------------------- |
| `banner`      | `<header>`                       | `layout/Header.tsx`       | no — one per page      |
| `navigation`  | `<nav aria-label="Primary">`     | `layout/Header.tsx`       | yes — three navs exist |
| `navigation`  | `<nav aria-label="Mobile">`      | `layout/MobileNav.tsx`    | yes                    |
| `navigation`  | `<nav aria-label="Social">`      | `layout/Footer.tsx`       | yes                    |
| `main`        | `<main id="main" tabIndex={-1}>` | `app/[locale]/layout.tsx` | no — exactly one       |
| `contentinfo` | `<footer>`                       | `layout/Footer.tsx`       | no — one per page      |

## Every `aria-*` in `src/`, and why

| Attribute                                  | Where                                                        | Justification                                                                                                                                                                                    | Could a native element do it?                                      |
| ------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `aria-current="page"`                      | `layout/NavLink.tsx`                                         | marks the active nav item; a colour change announces nothing                                                                                                                                     | no — there is no native "current" state for a link                 |
| `aria-label` on `<nav>`                    | Header, MobileNav, Footer                                    | three navigation landmarks must be distinguishable                                                                                                                                               | no — `<nav>` has no native naming mechanism without visible text   |
| `aria-hidden="true"`                       | every decorative `lucide-react` icon                         | the icon duplicates adjacent text, or is decoration next to a `VisuallyHidden` name                                                                                                              | no — this is the sanctioned way to remove decoration from the tree |
| `aria-hidden="true"`                       | `ui/skeleton.tsx`, `FeedSkeleton` in `app/[locale]/page.tsx` | placeholder boxes and glyphs carry no content                                                                                                                                                    | no — same sanctioned removal of decoration from the tree           |
| `<html lang>` / `<html dir>`               | root layout                                                  | `lang` from the `[locale]` segment since Lesson 09.1, `dir` from `dirOf(locale)` since Lesson 20.3. A screen reader switches voice on `lang`; without it, German is read with English phonetics. |
| `role="status"` on the untranslated notice | `UntranslatedNotice`                                         | Advisory, not `alert`: it must not interrupt.                                                                                                                                                    |
| Locale switcher                            | `LocaleSwitcher`                                             | `nav` with an accessible name, current locale marked `aria-current="true"`, unavailable locales rendered as **disabled** buttons with a reason in the accessible name rather than hidden.        |
| Known gap: `global-error.tsx`              | outside `[locale]`                                           | Its strings are hard-coded English, because there is no request locale outside the segment.                                                                                                      |
| Known gap: `alt` text                      | media                                                        | Media is shared across languages (Lesson 20.1), so `alt` text is English in every locale.                                                                                                        |

Three attributes (one reused for skeletons), three justifications. Every lesson that adds a fourth adds a row.

**Generated by Radix, not present in our source.** `dialog.tsx`, `sheet.tsx` and `select.tsx`
emit `role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby`, `aria-expanded`,
`aria-controls` and matching `id`s at render time. They will not appear in a `grep` of `src/`.
They are audited by reading the rendered DOM, and by Module 22's axe run.

### Editor-composed content (Lesson 14.3)

No `aria-*` attribute is added by any block component, and none is accepted from editor
content: `RichText` sets `ALLOW_ARIA_ATTR: false`, so an `aria-label` pasted into a paragraph is
dropped. An accessibility claim that nobody reviewed is worse than none.

| Decision                                                                                 | Consequence                                                                                                                                                                                            |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CoreHeading` clamps `level` to 2–6                                                      | The route keeps the page's only `<h1>`. An editor choosing H1 gets an `<h2>`, and nothing in wp-admin tells them so. Remove H1 from the level control in `theme.json` if that matters                  |
| `CoreCode` renders `<pre><code>`                                                         | Whitespace is meaningful and the content announces as code                                                                                                                                             |
| `CoreQuote` renders `<figure>`/`<blockquote>`/`<figcaption>`/`<cite>`                    | The quote and its attribution are semantically paired without ARIA                                                                                                                                     |
| `CoreList` renders a real `<ul>`/`<ol>`                                                  | "list, 2 items" is announced. This is why the legacy `values` fallback exists — an empty `<ul>` announces "list, 0 items"                                                                              |
| `jsx-a11y/heading-has-content` cannot see `CoreHeading`                                  | The element is computed, not literal, so the rule never fires. This table is the review surface instead                                                                                                |
| `IncidentCallout` renders a `<div>`, not the `<aside>` that Lesson 13.5's `save()` emits | `<aside>` inside `<main>` is a `complementary` landmark; an unnamed one is an axe finding and two callouts would need two distinct names no attribute supplies. The `<h3>` carries the meaning instead |
| `BlameQuote` and `CoreQuote` render `<figure>`/`<blockquote>`/`<figcaption>`/`<cite>`    | The quote and its attribution are paired semantically, with no ARIA, and no `<footer>` appears inside a `<blockquote>`                                                                                 |
| `IncidentTicker` renders `<section>` + `<h3>` + `<ul>`                                   | "list, 5 items" is announced, and the `<h3>` sits under the body's `<h2>` headings rather than competing with them                                                                                     |
| `HobtCta` renders one `Button asChild` wrapping one link                                 | One anchor, not an anchor inside a button. Its accessible name is the block's `label`, so two CTA blocks are distinguishable by name rather than by position                                           |

## Deliberately NOT used

| Not used            | Why                                                                      |
| ------------------- | ------------------------------------------------------------------------ |
| `role="button"`     | there is no non-`<button>` control in this app                           |
| `role="navigation"` | `<nav>` already has it                                                   |
| `tabIndex` > 0      | a positive tabindex overrides DOM order and is always a bug              |
| `aria-live`         | nothing announces yet. Module 22 Lesson 22.2 adds one for filter results |
| `autoFocus`         | banned by lint rule — it moves focus before the user asked               |

## Known gaps, owned by a later module

| Gap                                                                                                                                                                        | Owner                                                                  |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Focus is not moved after a client-side navigation                                                                                                                          | Module 22 (Lesson 11.4 Key Concept 7 describes the fix and its limits) |
| Heading levels in editor-composed bodies are not controlled: `CoreHeading` clamps `level` to `h2`–`h6`, but nothing stops an editor putting an `h4` directly under an `h2` | Module 22 (`heading-order` in the axe run)                             |
| No screen-reader pass with VoiceOver or NVDA                                                                                                                               | Module 22                                                              |

## Editor-side accessibility (Lesson 13.5)

The block editor is an application editors use every day, and it is inside wp-admin, which means
none of Module 22's Playwright `a11y` project ever visits it. So the decisions get written down
instead of asserted.

| Decision                                                | Where                                                       | Why, and what the alternative would have cost                                                                                                                                                                                                          |
| ------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Every control has a `label`, never a bare `placeholder` | all five blocks' `edit.js`                                  | `@wordpress/components` renders `label` as a real `<label>`; a placeholder is announced once and disappears on focus                                                                                                                                   |
| `help` text on every non-obvious control                | `severity`, `incidentSlug`, `variant`, `leadSource`, `tone` | `SelectControl` wires `help` up with `aria-describedby`. A tooltip would not be reachable by keyboard                                                                                                                                                  |
| `RichText` for content, `TextControl` for configuration | 13.2, 13.3, 13.4                                            | `RichText` is a `contenteditable` with the editor's own toolbar and announcements; a `TextControl` pretending to be content loses all of it                                                                                                            |
| `<aside>` as `btt/incident-callout`'s root, from v2     | 13.5's deprecation                                          | A real landmark in the WordPress-rendered document and in Module 17's preview. `<div>` announced nothing. **Module 14's `IncidentCallout` must emit `<aside>` too** — the semantics are the block's, not the renderer's                                |
| Colour is never the only signal                         | `severity` and `tone`                                       | `theme.json`'s palette names carry the meaning (`S1 — Catastrophic`), and the block always shows the severity as text as well as a border colour                                                                                                       |
| **Zero `aria-*` attributes added**                      | —                                                           | Every control came from `@wordpress/components`, which owns its own ARIA. A hand-written `aria-label` on a component that already has a `label` produces a double announcement, which is the most common way to make a form worse while trying to help |

Module 22 extends this file for the public site. Nothing here is covered by an automated check,
which is why it is a table.

| Attribute / role   | Where                                 | Justification                                                                                                                       | Could a native element do it?                                  |
| ------------------ | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| role="alert"       | components/auth/AuthForm.tsx          | announces the validation summary the moment it appears; implies aria-live="assertive", so no separate attribute is needed           | no — there is no native element that announces its own arrival |
| role="status"      | components/auth/AuthForm.tsx          | the settled confirmation ("check your inbox"), announced politely rather than interrupting                                          | no                                                             |
| `role="alert"`     | `ui/form.tsx` `FormMessage`           | announces a validation message when it appears, without stealing focus                                                              | no — there is no element whose insertion is announced          |
| `aria-invalid`     | `ui/form.tsx` `FormControl`           | the field is announced as invalid independently of its message                                                                      | no                                                             |
| `aria-describedby` | `ui/form.tsx` `FormControl`           | ties the hint **and** the error to the input                                                                                        | partly — `<label>` names it, nothing describes it              |
| `role="status"`    | `auth/RegisterForm.tsx`               | announces the success message politely                                                                                              | no                                                             |
| `role="status"`    | `incidents/page.tsx`, `blog/page.tsx` | the degraded-list notice when the origin is unreachable. A polite live region, so it is announced without moving focus. Lesson 18.4 |

## Form errors — the pattern, once

Every form in this app uses `ui/form.tsx`, so every form gets the same four mechanisms without
remembering them. Three rules that are not in the code and have to be written down:

1. The message element is **always rendered**, empty when there is no error. Unmounting it makes
   the announcement unreliable.
2. Ids come from `useId()`. Two instances of one form on one page must not collide.
3. Focus moves to the **first invalid field**, from an effect keyed on the action's returned
   state — so the client resolver, the server parse and the no-JavaScript round trip all land in
   the same code path.
