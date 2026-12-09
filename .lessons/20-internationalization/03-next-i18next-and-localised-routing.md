---
title: 'next-i18next & Localised Routing'
module: 20
lesson: 3
teaches: [next-i18next, message-catalogues, i18next-plurals, intl-formatting, locale-switcher, proxy-composition]
produces: ['next-app/src/lib/i18n/routing.ts', 'next-app/src/lib/i18n/config.ts', 'next-app/src/lib/i18n/server.ts', 'next-app/src/lib/i18n/navigation.tsx', 'next-app/src/lib/i18n/i18next.d.ts', 'next-app/src/messages/en.json', 'next-app/src/messages/uk.json', 'next-app/src/messages/de.json', 'next-app/src/components/layout/LocaleSwitcher.tsx', 'next-app/src/proxy.ts']
requires: [20.2, 09.4, 11.5]
---

# Lesson 20.3 — next-i18next & Localised Routing

## Quick Overview

WordPress content is translated; the UI chrome is not. "Submit an incident", "Sort by
severity", "3 incidents found" and every button label in the design system are strings that
live in your codebase, and they need a translation layer of their own. **next-i18next** is the
one this course picks. Since version 16 it is an App Router library: `getT()` translates in
Server Components without shipping the catalogue to the browser, `useT()` does the same job in
Client Components, and `createProxy()` handles locale prefixing and the language cookie so you
are not writing all of that yourself. It is a thin layer over `i18next` and `react-i18next`,
which is where the message syntax, plural rules and formatting come from.

> **Ignore most tutorials you will find for it.** Up to version 15, next-i18next was a Pages
> Router library — `appWithTranslation`, `serverSideTranslations` in `getStaticProps`, and an
> `i18n` key in `next.config.js` that the App Router ignores. None of that exists in this
> project. Everything below uses the App Router API (`next-i18next/proxy`, `/server`, `/client`)
> and needs **version 16.3 or later** and **Next 16.3 or later**.

Two things in this lesson are more subtle than the setup. First, **`getT` and `useT` are the same
API split along the server/client boundary** — the async function in Server Components and the
hook in Client Components — and picking the wrong one produces an error that does not obviously
say "you are in the wrong environment". Second, **the locale switcher is a genuine design
problem**, not a `<select>`. A user reading `/de/incidents/dns-ausfall` who clicks "English"
must land on `/en/incidents/dns`, with any `?scapegoat=` filter intact. That means the switcher
needs the current document's translation map from Lesson 20.2, which means it needs data — so
it is a server-rendered component with a small client island inside it, not a pure client
component.

By the end of this lesson you will have:

- `src/lib/i18n/routing.ts`, `config.ts` and `server.ts` — the locale list, the i18next
  configuration that loads one catalogue per locale, the server module every Server Component
  imports `getT` from, and a written decision *declining* next-i18next's localised `pathnames`
  with the condition that reverses it
- `src/lib/i18n/navigation.tsx` — locale-aware `Link`, `usePathname` and `useRouter` wrappers, so
  no component ever hand-builds a `/de/...` href
- next-i18next's proxy **composed** with the Module 15 auth gate in a single `proxy.ts`, in a
  documented order, with detection switched off by owning the un-prefixed paths yourself
- `src/messages/{en,uk,de}.json` — every UI string, namespaced by feature, with plural forms for counts
- `LocaleSwitcher.tsx` — resolving the translated slug and preserving the query string
- Dates, numbers and currencies formatted through `Intl` with the request's locale, never through
  a hand-rolled helper

## Classic WP Analogy

| Classic WordPress | next-i18next |
|---|---|
| `__( 'Submit', 'blame-the-tech' )` | `t('submit')` |
| `_n( '%d incident', '%d incidents', $n, 'btt' )` | Plural keys: `resultCount_one`, `resultCount_other`, called as `t('resultCount', { count })` |
| Text domain + `.pot` / `.po` / `.mo` files | Namespace + JSON catalogues per locale |
| `load_plugin_textdomain()` | `resourceLoader` in `src/lib/i18n/config.ts` |
| WP-CLI `i18n make-pot` scanning source | An ESLint rule that fails on a literal in JSX |
| `date_i18n()` / `number_format_i18n()` | `Intl.DateTimeFormat` / `Intl.NumberFormat`, or `{{count, number}}` inside a message |
| Polylang's language switcher widget | `LocaleSwitcher` — which you write, because it needs data |

The gettext instinct transfers well, and one difference is a genuine improvement: i18next picks
plural *categories* from the runtime's `Intl.PluralRules`, not just singular and plural.
Ukrainian has `one`, `few` and `many`, and `_n()` cannot express that without a custom plural
forms header you would have to get right. i18next has it built in, and this is exactly why `uk`
is one of the three course locales rather than a second Latin-script language.

Where the analogy breaks is **who resolves the string, and when**. `__()` runs on the server at
render time, always, with the full `.mo` file loaded in PHP memory — cheap and invisible. In
next-i18next, a string used in a Server Component is resolved on the server and only the *result*
crosses to the browser; a string used in a Client Component means that namespace must be
serialised into the page. Hand `I18nProvider` every catalogue and you have just shipped every
translation of every string to every visitor — typically tens of kilobytes of JSON, in the
critical path, for strings the user will never see. Module 21 will measure that. The discipline
is: keep translation on the server by default, and pass only the namespaces a client island
genuinely needs. There is no Classic equivalent of that mistake, because in Classic WordPress no
translation ever reached the browser at all.

---

## Key Concepts

### 1. Why next-i18next, and what it does not do for you

The course's dependency policy allows next-i18next, so the question is not which library but
**what you still have to write yourself**. Judge it on the one question that matters for an App
Router application: **can a string be translated on the server without shipping the catalogue
to the browser?**

| | next-i18next 16 | Needed from you |
|---|---|---|
| Server-only translation | ✅ `getT()` — language read from the `[locale]` root param, so the route stays static | nothing |
| Client translation | ✅ `useT()` inside `I18nProvider` | pick the namespaces, Key Concept 7 |
| Locale prefix and redirect | ✅ `createProxy()` | **turn off negotiation** — it has no switch, Key Concept 8 |
| Language cookie | ✅ written by the proxy, name configurable | name it `NEXT_LOCALE` |
| Locale-aware `Link` / `useRouter` | ❌ not provided | ~40 lines, Key Concept 4 |
| Message format | i18next: `{{interpolation}}` and `key_one` / `key_other` plural keys | the catalogue shape, Key Concept 6 |
| Typed keys | ✅ through i18next's `CustomTypeOptions` | one `.d.ts` file |
| Module format | ESM and CJS | nothing — Lesson 12.2's Vitest choice is unaffected |
| Localised route segments | ✅ `pathnames` | **declined**, Key Concept 10 |

Two honest costs. The first is that the proxy's detection cannot be disabled by configuration,
so this lesson owns the un-prefixed paths itself and delegates only the prefixed ones (Key
Concept 9). The second is that the message syntax is i18next's, not ICU. There is an ICU plugin
(`next-i18next/icu`, backed by `i18next-icu`), and this course **declines it**: it adds a
dependency to get a second syntax for something the default already does, because the plural
*rules* are the same CLDR data in both. What you give up is the single-string form
`{count, plural, one {…} other {…}}` in exchange for one key per category.

### 2. `routing.ts` is the single source of the locale list

Everything that needs to know which locales exist — the proxy, the i18next config, the
navigation wrappers, the layout's `generateStaticParams`, the switcher — reads one object.

```ts
// (illustration — the real file is in the Task)
export const routing = {
  locales: ['en', 'uk', 'de'],
  defaultLocale: 'en',
  localeParamName: 'locale',
  cookieName: 'NEXT_LOCALE',
} as const;
```

`as const` is not a formality: it captures `locales` as a **readonly tuple of literals**, so
`Locale` is `'en' | 'uk' | 'de'` rather than `string`, and every consumer inherits that. Add a
fourth locale in this file and the failures appear in the places that genuinely have to change —
`localeToLanguageCode`'s `Record` (Lesson 20.2), the text-direction map, and any catalogue that
is now missing.

There is no `localePrefix` setting to choose, because next-i18next's default — and the one this
project wants — is the locale **in the path, always**. `/en` stays in the URL for the default
locale. The alternative, `hideDefaultLocale`, serves English at `/`, which breaks Lesson 12.3's
assertion that `/` is a 307 to `/en`, invalidates every `/en/…` path in `smoke.spec.ts` and
`funnel.spec.ts`, and makes `toLocalePath()` conditional on which locale it was given. The prefix
is worth one redirect.

**`localeParamName: 'locale'` is load-bearing.** The package's default segment name is `lng`; this
project's folder is `app/[locale]/`. If the two disagree, nothing errors — `getT()` quietly stops
finding the route param and falls back to reading a request header, and every page below the
layout becomes dynamic. Key Concept 3 explains the mechanism.

**`defaultLocale` is a literal, and `NEXT_PUBLIC_DEFAULT_LOCALE` still exists**
([appendix 04 §3.2](../appendix/04-env-reference.md#32-public-next_public_--all-five-of-them)).
A literal is required, because `defaultLocale` has to be a member of the `locales` tuple at the
*type* level and an environment variable is `string | undefined`. So the env var stops being
read and starts being **checked**: if the two disagree, every fallback in the application points
at a locale the router does not serve, which produces redirect loops rather than error messages.
The check is three lines in `routing.ts` and it fails the build, because `NEXT_PUBLIC_` values
are inlined at build time.

### 3. `config.ts`, `server.ts`, and how a page learns its locale without becoming dynamic

next-i18next's server side is two small pieces. **`config.ts`** says which locales and
namespaces exist and how to load a catalogue. **`server.ts`** binds that config once, in a module
of its own, and exports `getT`, `getResources` and `generateI18nStaticParams` — so every layout,
page and `generateMetadata` imports from the same place and there is no initialisation order to
get right.

```
   src/lib/i18n/routing.ts ──▶ src/lib/i18n/config.ts ──▶ src/lib/i18n/server.ts
   locales, default,            + namespaces,               createServerI18next(config)
   param name, cookie           + resourceLoader            exports getT · getResources
                                                            · generateI18nStaticParams
```

`getT()` decides the language by trying four sources **in order**, and the order is the whole
lesson:

| # | Source | Rendering consequence |
|---|---|---|
| 1 | the `[locale]` **root param**, via `next/root-params` (Next 16.3+) | **none — the route stays static** |
| 2 | the `x-i18next-current-language` request header, set by the proxy | reads `headers()` → **dynamic** |
| 3 | the language cookie | reads `cookies()` → **dynamic** |
| 4 | `fallbackLng` | — |

A root param is a value from a route segment *above the root layout* — here `[locale]`, the folder
that holds `<html>` — and reading one does not opt a route out of static rendering, because the
value is known at build time from `generateStaticParams`. That is why this project has no
equivalent of the "call `setRequestLocale` on every page" ritual that other i18n libraries need.

The price is that **a silent fall-through to row 2 is the failure mode**: with a wrong
`localeParamName`, or a `getT()` called somewhere that has no root params, the page still
renders in the right language — the proxy's header says so — and has become dynamic.

| | Row 1 (root param) | Row 2 (header) |
|---|---|---|
| How the locale is found | the `[locale]` segment | request headers |
| Rendering | static, as before | **dynamic**, every route |
| Effect on Module 18 | none | silently undoes the whole module |

Lesson 18.1 spent a whole lesson getting `cookies()` out of the root layout so pages could be
pre-rendered, and one mismatched string here would put every route back to dynamic — no error,
and a `npm run build` output that looks fine until you read the route markers. Step 3's Verify
makes you break it on purpose to see the symptom.

Where root params are **not** available — Route Handlers and Server Actions — pass the language
explicitly: `await getT('incidents', { lng })`, taking `lng` from the request — a route
parameter or a form field — and validating it with `isLocale()` first.

### 4. `navigation.tsx`: nobody hand-builds a `/de/…` href

next-i18next does not ship routing helpers, so the project owns a tiny module. It exports three
locale-aware replacements for the Next APIs:

| Export | Replaces | What it does for you |
|---|---|---|
| `Link` | `next/link` | prefixes the current locale; `href="/incidents"` renders `/de/incidents`. A `locale` prop switches it |
| `usePathname` | `next/navigation`'s | returns the path **without** the locale prefix |
| `useRouter` | `next/navigation`'s | `push('/incidents')` stays in the current locale |

The second inverts expectations: `usePathname()` here returns the path with the locale
**stripped**, because a locale-aware component wants the *rest* of it. `NavLink` (Lesson 11.3)
compares `pathname` against an href that already contains the locale, so it stays on Next's
`usePathname` and this lesson does not touch it — mixing the two silently breaks active-link
highlighting, and the imports differ by one word.

The current locale comes from `useParams()` — the same `[locale]` segment the server reads — and
the actual prefixing is Lesson 11.3's `toLocalePath()`, imported rather than reimplemented. There
is deliberately no `redirect` wrapper: a Server Component that redirects already has the locale
in its `params`, so it passes `toLocalePath(uri, locale)` to Next's own `redirect`.

### 5. `getT` and `useT` are the same API, split by environment

```
   SERVER COMPONENT / ROUTE / METADATA      CLIENT COMPONENT
   ────────────────────────────────────     ────────────────────────────────
   const { t } = await getT('nav')          const { t } = useT('nav')
     from '@/lib/i18n/server'                 from 'next-i18next/client'
     async, no hook rules                     hook rules apply
     resolves on the server                   needs I18nProvider above it
     nothing crosses but the result           the namespace crosses the boundary
```

Same `t('openMenu')` call, same catalogue, same plural keys. Note that `getT` returns an object —
`{ t, i18n, lng }` — and `useT` returns one too, so both destructure `t`. The failure mode is what
makes this a Key Concept: pick the wrong one and the error does not say "you are in the wrong
environment". `useT` in a Server Component fails on React's generic hooks error; `getT` in a
Client Component fails to bundle, because `server.ts` imports `server-only`, or — worse —
renders a promise as a child. Neither message names the actual mistake, which is that the file is
on the other side of the boundary from the API it imported.

The heuristic that avoids it entirely: **is there a `'use client'` at the top of this file?**
That is the whole decision procedure.

### 6. Plural keys, and why Ukrainian is in this course

`_n()` handles two forms. Ukrainian has three, and Polish, Russian, Arabic and Welsh have more
or different ones.

```
   gettext                                i18next
   ─────────────────────────────────      ────────────────────────────────────────
   _n( '%d incident',                     "resultCount_zero":  "No incidents match",
       '%d incidents', $n, 'btt' )        "resultCount_one":   "{{count}} incident found",
                                          "resultCount_other": "{{count, number}} incidents found"
   two forms, and the plural rule
   lives in a Plural-Forms header         t('resultCount', { count })
   you have to write correctly:           → the key is chosen from Intl.PluralRules
   nplurals=3; plural=(n%10==1 &&           for the active language; the rule ships with
   n%100!=11 ? 0 : …)                       the runtime
```

Ukrainian's categories, which are the reason `uk` and not a second Latin-script locale:

| `count` | Key suffix | Ukrainian |
|---|---|---|
| 1, 21, 31 | `_one` | 1 інцидент |
| 2, 3, 4, 22 | `_few` | 2 інциденти |
| 5–20, 25 | `_many` | 5 інцидентів |
| 0 | `_zero`, an explicit key, which takes precedence in **every** language | Немає інцидентів |

Every plural family needs `_other`; i18next falls back to it when the exact category's key is
missing. Unlike ICU, **the catalogues of different languages have different key sets** — Ukrainian
has five `resultCount_*` keys where English has three — which matters for the parity check in
Step 4.

`{{count, number}}` formats the number *for the locale*, so a German count over a thousand prints
`1.024` and an English one prints `1,024` from the same message. The same argument covers every
other locale-specific rendering: dates, numbers, currencies and relative times go through `Intl`
with the **request's** locale passed explicitly — `lng` from `getT()`, `i18n.language` from
`useT()`. **Never a hand-rolled helper** and never a bare `new Date(x).toLocaleDateString()`,
which picks up the *runtime's* locale — on a server, whatever the container's environment says —
and that is how a German page gets American dates in production and correct ones on your laptop.

### 7. Where a string is resolved, and what the provider costs

This is the lesson's performance decision and it is worth more than every other line in it.

```
   SERVER-RESOLVED                          CLIENT-RESOLVED
   ────────────────────────────────         ─────────────────────────────────────
   <h1>{t('title')}</h1>  (server)          <button>{t('openMenu')}</button>
        │                                        │
        ▼                                        ▼
   HTML: <h1>Vorfälle</h1>                  the page carries the WHOLE `nav`
   the CATALOGUE never leaves the server    namespace as JSON, so the client
                                            can re-render it
```

A string used in a Server Component costs its own bytes. A namespace reachable from a Client
Component costs **every string in it**, in JSON, in the critical path, for every visitor —
including the strings that render on other pages. The mistake has a specific shape: call
`getResources(i18n)` with no arguments, which is what the package's own example does, because it
always works — and every page carries **every namespace in every supported language**: eleven
namespaces where a page needs six, times three locales, times however long your catalogues grow.

`getResources(i18n, namespaces, languages)` takes both filters, and both are used here:

| Approach | Ships to the browser | When it is right |
|---|---|---|
| no provider at all | nothing | an application with no interactive text — not this one |
| `getResources(i18n)` — **all** of both | every namespace in every language, every page | prototypes, and demos |
| **picked namespaces, current language only** | only what a client island needs | ✅ this project |

The discipline: **server by default**, and the provider receives an explicit list of the
namespaces client islands genuinely use. In this application that is `nav`, `incidents`,
`incidentForm`, `hobt`, `auth` and `common` — and it excludes `home`, `blog`, `reviews` and
`scapegoats`, which only ever render on the server, **and `locale`**, which is the sharpest case:
`Header` resolves its three strings with `getT()` and passes finished props, so `LocaleSwitcher`
calls no `t()` at all. Verify §6 below proves that with a grep, and it is why `locale` never
enters the provider even though the switcher is the most obviously locale-shaped component in
the app.

Two costs, stated plainly:

- **A missing namespace is not a loud error.** The provider's browser-side fallback tries to
  fetch `/locales/<lng>/<ns>.json`, which does not exist in this project, gets a 404, and renders
  the **key** — the visitor sees `startNow` where a button label belongs. Add a `t()` call to a
  client component that needs a new namespace and you must edit the layout; forgetting shows up
  as a 404 in the network tab and a raw key on the page, not as a compile error.
- **The current language only means no client-side fallback to English.** If a German catalogue
  lacks a key, the server falls back to `en` and the client shows the raw key. That is why Step 4
  ships a parity check, and why it runs in CI rather than in review.

That papercut buys a payload that does not grow every time somebody adds a string to an unrelated
feature, and **Lesson 21.3 measures the difference** with the bundle analyzer.

### 8. The URL is the only source of truth

next-i18next's proxy will, by default, resolve a bare URL from the language cookie and then the
`Accept-Language` header. It has **no option to turn that off**. This project does not want it,
and the argument is the same one Module 18 spent four lessons on.

| | Negotiation **on** (the package default) | Negotiation **off** (**chosen**) |
|---|---|---|
| `/` for a German visitor | `/de` | `/en`, always |
| `/`'s response | **varies by request header** → needs `Vary: Accept-Language`, so it cannot be shared by a CDN | one cacheable redirect |
| Canonical URL of `/` | depends on who asked | one value |
| Lesson 12.3's `/` → `/en` assertion | passes today, because Playwright's `request` fixture sends no `Accept-Language` — so the test asserts a fact about the **runner** | asserts a fact about the app |
| Consistency with WordPress | contradicts it: Lesson 20.1 set Polylang's `browser` option to `0` | matches it |
| **Verdict** | ❌ a cacheability hole and a header-dependent canonical | ✅ |

Since it cannot be configured away, it is **bypassed**: `proxy.ts` handles every path that has no
locale prefix itself — one `307` to the default locale — and hands the prefixed paths to
`createProxy()`, whose job there is only to set the request header from Key Concept 3 and keep the
cookie current. The detection code never runs, because nothing reaches it that lacks a prefix.

**The cost, stated plainly:** a German visitor who types the bare domain gets English on the
first hit and uses the switcher once. One click, in exchange for a `/` that has a single answer a
CDN can hold and a search engine can index.

The subtler consequence is the cookie. The project renames it `NEXT_LOCALE` (`cookieName`) so
that [appendix 04 §4](../appendix/04-env-reference.md#session-cookies) keeps describing the one
cookie here that is **not** `httpOnly`. With negotiation bypassed, **nothing in the routing path
reads it** — it is written when a visitor moves between locale-prefixed pages, and its only
remaining job is to *record* the choice for whatever later wants to know. It is a preference, not
a credential: JavaScript may read it, nothing is protected by it, and tampering with it changes
nothing, because the URL decides.

One default that needs no work, for contrast: some i18n libraries add an HTTP `Link` header
advertising every locale as an alternate for every path, which claims a German version of
`/en/incidents/incident-40` — a URL that does not exist. next-i18next's proxy sends no such
header, so there is nothing to switch off. Lesson 20.4 builds the `hreflang` cluster from real
translation data, and it is the only system making that claim.

### 9. Proxy composition: three responsibilities, one file, one order

`proxy.ts` already does two jobs (Lesson 15.5 Step 2). It now does three, and the order is
not negotiable.

```
   request
     │
     ├─ 1. LOCALE
     │       ├─ first segment is not a locale? ── 307 to /en/<path> NOW   (negotiation bypassed)
     │       ├─ createProxy() returned a redirect (Location set)? ── return it NOW
     │       └─ otherwise: keep ITS response object and carry on
     │
     ├─ 2. NEAR-EXPIRY HAND-OFF   secondsUntilExpiry(token) <= 60 ──▶ 307 /api/auth/refresh
     │
     ├─ 3. THE GATE               /account, /incidents/submit, no token ──▶ 307 /<locale>/login
     │
     └─ 4. Cache-Control: private, no-store   on a guarded response
```

Two composition rules that are easy to get wrong and hard to notice:

**Return the library's response object, not a fresh `NextResponse.next()`.** It is built with the
modified request headers — `x-i18next-current-language` among them — and carries the cookie;
replacing it throws that away, and the symptom is not an error but a locale that resolves
correctly on the first request and inconsistently afterwards (Key Concept 3, row 2, or falling
all the way to the fallback language).

**Honour a redirect immediately.** If locale handling redirects `/incidents` to `/en/incidents`,
the gate must not run against the un-prefixed path — `isGuarded('/incidents', '')` slices the
wrong number of characters and reaches the wrong answer. Return, and let the gate run on the next
hop.

And `config.matcher` **does not change**, for exactly the reasons Lesson 15.5 §4 gave: adding
`/api/auth/:path*` makes step 2 redirect to an endpoint that then runs proxy again, and
dropping the `api` exclusion sends `/api/health` to `/en/api/health`. `grep -c 'fetch(' src/proxy.ts`
stays `0` — locale resolution is string work, not a lookup.

### 10. `pathnames`: what it does, and why this course declines it

next-i18next can localise the route segments themselves. You give it a map — internal route to a
public path per language — and the proxy rewrites between them:

```ts
// (illustration — this project does NOT use this)
pathnames: {
  '/incidents': { de: '/vorfaelle', uk: '/vidmovy' },
  '/incidents/[slug]': { de: '/vorfaelle/[slug]' },
}
```

It is a genuinely good feature, `/de/vorfaelle/zertifikat-abgelaufen` is a better URL than
`/de/incidents/incident-02-de`, and **this course does not use it.** The reason is not taste:
**free Polylang does not translate a custom post type's rewrite slug** (Lesson 20.1 §3). So
WordPress's own idea of that content's URI stays `/incidents/…` in every language, and a
localised Next segment would disagree with:

| Source | Would say | Next would say |
|---|---|---|
| `uri` on every content node | `/incidents/incident-02-de` | `/vorfaelle/incident-02-de` |
| every `menuItems.uri` | `/incidents/` | `/vorfaelle` |
| Yoast's `canonical` (Lesson 19.2) | `…/incidents/…` | `…/vorfaelle/…` |
| the preview link (Lesson 17.2) | `/incidents/…` | 404 |

**Two systems disagreeing about the canonical URL is worse than an untranslated segment.** One
has to win, the loser needs a translation map maintained by hand, and the failure mode is a
canonical tag pointing at a URL that 404s — invisible in development, catastrophic in Search
Console.

The reversal condition, so this is a decision rather than an omission: **Polylang Pro translates
CPT rewrite slugs.** Buy it, teach WordPress that the German archive is `/vorfaelle/`, then
adopt `pathnames` — accepting that the map in `config.ts` and the rewrite rules in
`register_post_type()` must be kept in sync by hand, forever, and that every link must then be
built with the package's `getLocalizedPath` instead of `toLocalePath`.

What declining it buys is why it is the cheap choice: `toLocalePath()` and `toNavTree()` need
**no change** and `nav.test.ts` stays green with no edit; Lesson 12.3's nine `/en/…` routes and
Lesson 16.4's `funnel.spec.ts` keep resolving; Module 21's Starting State — `/en`, `/uk`, `/de`
plus `/incidents`, all `200` — holds; and Lesson 20.2's `requireLocalisedNode()` compares one
enum against one segment with no path translation in between. **The translated part is the post
slug, and it comes from WordPress.** That is where the interesting bugs live, and it is enough.

---

## Task

### Step 1: Install next-i18next, and check its licence before you commit

```bash
cd next-app

npm install next-i18next i18next react-i18next
npm ls next-i18next i18next react-i18next
npm view next-i18next license
```

**Verify §1:**

- [ ] `npm view next-i18next license` prints `MIT`, and so do `npm view i18next license` and
      `npm view react-i18next license`. Lesson 07.1 §9 set the rule — `next-app` takes
      **no GPL or AGPL dependency** — and a licence check belongs in the lesson that installs the
      package, not in an audit six months later.
- [ ] `npm ls next-i18next` prints **16.3 or later**. A 15.x means you are looking at the Pages
      Router library: `next-i18next/proxy` and `next-i18next/server` will not resolve.
- [ ] Pin all three. `npm install` writes caret ranges, and a minor version of the package that
      owns your proxy is not CI's choice. Write the versions `npm ls` printed back without a caret:

```bash
npm pkg set dependencies.next-i18next=16.5.2 dependencies.i18next=27.2.11 dependencies.react-i18next=18.0.3
# substitute the versions npm ls printed. These three are what `npm install` resolved to in
# 2026-12; next-i18next's peer ranges are i18next >= 23.7.13 and react-i18next >= 14.
npm install
npm pkg get dependencies.next-i18next dependencies.i18next dependencies.react-i18next
```

- [ ] That last command prints three exact versions with no `^`, and `git diff package.json`
      shows three dependencies added and nothing else.

### Step 2: Write `routing.ts`, and make it the only locale list

The file lives at `next-app/src/lib/i18n/routing.ts`.

```ts
// next-app/src/lib/i18n/routing.ts
// THE locale list. Everything else — proxy, i18next config, navigation
// wrappers, generateStaticParams, the switcher — reads this object.
//
// No `server-only` and no catalogue import: proxy.ts imports this file, and the
// proxy bundle must not drag the JSON catalogues in with it.
import type { I18nConfig } from 'next-i18next/proxy';

export const routing = {
  // A readonly TUPLE of literals, so `Locale` below is a union and not `string`.
  locales: ['en', 'uk', 'de'],

  // The locale in the path ALWAYS: `/en` stays in the URL. `hideDefaultLocale`
  // would serve English at `/`, which contradicts Lesson 12.3's assertion that
  // `/` is a 307 to `/en` and would make toLocalePath() conditional on which
  // locale it was handed.
  defaultLocale: 'en',

  // Must match the folder name: src/app/[locale]/. The package default is `lng`.
  // A mismatch breaks NOTHING visibly — getT() just stops finding the root param
  // and reads a request header instead, which makes every route dynamic.
  // Key Concept 3.
  localeParamName: 'locale',

  // The cookie that RECORDS a visitor's choice. Nothing routes on it (Key
  // Concept 8). Named NEXT_LOCALE so appendix 04's cookie table stays true; the
  // package default is `i18next`.
  cookieName: 'NEXT_LOCALE',
} as const;

export type Locale = (typeof routing.locales)[number];

/**
 * The part of the next-i18next config that is safe in the proxy: no resource
 * loader, so no catalogue is bundled into it. config.ts extends this.
 */
export const baseI18nConfig: I18nConfig = {
  supportedLngs: [...routing.locales],
  fallbackLng: routing.defaultLocale,
  localeParamName: routing.localeParamName,
  cookieName: routing.cookieName,
  // Default is `true` (locale in the path). Written out because it is the
  // decision this file exists to make, and `'internal'` or `false` would each
  // change every URL in the application.
  localeInPath: true,
};

/**
 * `NEXT_PUBLIC_DEFAULT_LOCALE` (appendix 04 section 3.2) is no longer READ — a
 * literal is required above, because `defaultLocale` must be a member of
 * `locales` at the type level and an env var is `string | undefined`. So it is
 * CHECKED instead. If the two disagree, every fallback in the application points
 * at a locale the router does not serve, and the symptom is a redirect loop
 * rather than an error message.
 *
 * `NEXT_PUBLIC_` values are inlined at build time, so a mismatch fails the build
 * on every target, which is where a configuration error belongs.
 */
const declaredDefault = process.env.NEXT_PUBLIC_DEFAULT_LOCALE;

if (declaredDefault !== undefined && declaredDefault !== routing.defaultLocale) {
  throw new Error(
    `NEXT_PUBLIC_DEFAULT_LOCALE is "${declaredDefault}" but routing.defaultLocale is ` +
      `"${routing.defaultLocale}". One of them is wrong; they are not independent settings.`
  );
}
```

Now `locale.ts` (Lesson 20.2) stops carrying its own copy of the list, and gains the text
direction map that Lesson 20.4 will lean on:

```ts
// next-app/src/lib/i18n/locale.ts — edit: the list now comes from routing.ts
import { routing, type Locale } from '@/lib/i18n/routing';

// DELETE the three declarations Lesson 20.2 put here:
//   export const LOCALES = ['en', 'uk', 'de'] as const;
//   export type Locale = …;
//   export const DEFAULT_LOCALE: Locale = 'en';
// and re-export from the one source, so every existing import keeps working:
export const LOCALES = routing.locales;
export const DEFAULT_LOCALE = routing.defaultLocale;
export type { Locale };

export function isLocale(value: string): value is Locale {
  return (routing.locales as readonly string[]).includes(value);
}

/**
 * Text direction per locale. All three current locales are `ltr`, so this looks
 * like ceremony — and it is the difference between "add Arabic" being a
 * configuration change and being a rewrite. Lesson 20.4 §7 argues it.
 */
export function dirOf(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'en' || locale === 'uk' || locale === 'de' ? 'ltr' : 'rtl';
}
```

**Verify §2:**

- [ ] `npm run type-check` is silent. Every Lesson 20.2 import of `LOCALES`, `Locale`,
      `DEFAULT_LOCALE` and `isLocale` still resolves, because the names did not change.
- [ ] Hover `routing.locales`: `readonly ["en", "uk", "de"]`, not `string[]`. `string[]` means
      the `as const` was lost.
- [ ] Set `NEXT_PUBLIC_DEFAULT_LOCALE=uk` in `.env.local`, run `npm run build`, watch it fail
      with the message from `routing.ts`, and set it back to `en`.

### Step 3: Write `config.ts` and `server.ts`

```ts
// next-app/src/lib/i18n/config.ts
// The full i18next configuration: routing.ts plus namespaces and a loader.
// Imported by server.ts only — never by proxy.ts, never by a Client Component.
import type { I18nConfig } from 'next-i18next/proxy';

import { baseI18nConfig } from '@/lib/i18n/routing';

/**
 * EVERY namespace, in the catalogues. This is not the list the browser gets —
 * that is chosen in the layout (Key Concept 7). A namespace missing from here
 * cannot be loaded by getT() at all.
 */
export const NAMESPACES = [
  'common',
  'nav',
  'locale',
  'home',
  'incidents',
  'incidentForm',
  'blog',
  'reviews',
  'scapegoats',
  'hobt',
  'auth',
] as const;

export const i18nConfig: I18nConfig = {
  ...baseI18nConfig,
  defaultNS: 'common',
  ns: [...NAMESPACES],

  // One FILE per locale, with the namespaces as its top-level keys — the shape a
  // translator sees as one document. The package's examples use one file per
  // namespace per locale; this keeps `src/messages/{locale}.json`, the path the
  // rest of the course already names.
  //
  // A dynamic import with a template literal, so the bundler can trace it and
  // the catalogues end up in the serverless bundle on every host. `../../messages`
  // resolves to src/messages/.
  resourceLoader: async (language, namespace) => {
    const catalogue = (await import(`../../messages/${language}.json`)).default;

    return catalogue[namespace] ?? {};
  },

  // Dev only: re-read the files before each render so editing a catalogue shows
  // up without restarting `next dev`. No effect in a production build.
  reloadOnPrerender: process.env.NODE_ENV === 'development',
};
```

```ts
// next-app/src/lib/i18n/server.ts
// Bound ONCE, at module scope: each createServerI18next() call owns its own
// i18next instance, so a second call would load every catalogue twice.
// Every layout, page and generateMetadata imports from HERE, which is why there
// is no initialisation order to get right.
import 'server-only';

import { createServerI18next } from 'next-i18next/server';

import { i18nConfig } from '@/lib/i18n/config';

export const { getT, getResources, generateI18nStaticParams } = createServerI18next(i18nConfig);
```

`next.config.ts` is **not touched**. Other i18n libraries register a build-time plugin; this one
resolves everything through the imports above, so there is no wrapper to forget and no
wrapper-ordering rule for the lessons that later wrap the config (21.3, 24.2, 24.3).

> **Do not `import 'next-i18next/server'` from a Client Component, and do not call `getT` in one.**
> `server.ts` starts with `import 'server-only'`, so the mistake fails the build with a message that
> names the file rather than failing at runtime with a promise rendered as a child.

**Verify §3:**

- [ ] `npm run type-check` is silent and `npm run dev` starts.
- [ ] `git diff --stat next.config.ts` prints nothing. If it printed something, you followed a
      tutorial for a different library.
- [ ] **Break it on purpose.** Change `localeParamName` to `'lng'` in `routing.ts`, run
      `npm run build`, and compare the route table with the unbroken one — the `[locale]` routes
      that were static (`●`) are now dynamic (`ƒ`), with no error anywhere. Change it back. This is
      Key Concept 3's failure mode, seen once so you recognise it.

### Step 4: Write `navigation.tsx` and the three catalogues

```tsx
// next-app/src/lib/i18n/navigation.tsx
'use client';

// Locale-aware replacements for three Next APIs. Import from here in a component
// that should stay in the current locale — which is all of them except NavLink.
import NextLink from 'next/link';
import {
  useParams,
  usePathname as useNextPathname,
  useRouter as useNextRouter,
} from 'next/navigation';
import type { ComponentProps } from 'react';

import { toLocalePath } from '@/components/layout/nav';
import { isLocale } from '@/lib/i18n/locale';
import { routing, type Locale } from '@/lib/i18n/routing';

/** The locale of the page being rendered — the same [locale] segment getT() reads. */
export function useLocale(): Locale {
  const { locale } = useParams<{ locale?: string }>();

  return locale !== undefined && isLocale(locale) ? locale : routing.defaultLocale;
}

/**
 * Prefix a path with a locale, keeping a query string and fragment.
 * toLocalePath() (Lesson 11.3) trims slashes and knows nothing about `?`, so the
 * path is split off first and the tail is put back unchanged.
 */
function localise(href: string, locale: Locale): string {
  if (!href.startsWith('/')) return href;

  const tail = href.search(/[?#]/);
  const path = tail === -1 ? href : href.slice(0, tail);

  return `${toLocalePath(path, locale)}${tail === -1 ? '' : href.slice(tail)}`;
}

export function Link({
  href,
  locale,
  ...props
}: Omit<ComponentProps<typeof NextLink>, 'href'> & {
  readonly href: string;
  /** Link to another locale's version of `href`. Defaults to the current one. */
  readonly locale?: Locale;
}) {
  const current = useLocale();

  return <NextLink href={localise(href, locale ?? current)} {...props} />;
}

/**
 * The path WITHOUT the locale prefix: `/de/incidents` → `/incidents`, `/de` → `/`.
 *
 * NOTE: the opposite of what NavLink (Lesson 11.3) needs — it compares against an
 * href that already carries the locale. NavLink keeps importing from
 * 'next/navigation', deliberately. Mixing the two breaks active-link
 * highlighting with no error, and the two import paths differ by one word.
 */
export function usePathname(): string {
  return useNextPathname().replace(/^\/[^/]+/, '') || '/';
}

export function useRouter() {
  const router = useNextRouter();
  const locale = useLocale();

  return {
    ...router,
    push: (href: string) => router.push(localise(href, locale)),
    replace: (href: string) => router.replace(localise(href, locale)),
  };
}
```

Three catalogues, in `next-app/src/messages/en.json`, `uk.json` and `de.json`, namespaced by
**feature** — because a namespace is the unit that crosses to the client (Key Concept 7), so the
namespace boundaries decide your payload rather than just your tidiness.

```json
{
  "common": {
    "siteName": "Blame The Tech",
    "skipToContent": "Skip to main content",
    "dismiss": "Dismiss"
  },
  "nav": {
    "primary": "Primary",
    "openMenu": "Open main menu",
    "closeMenu": "Close menu"
  },
  "locale": {
    "label": "Language",
    "en": "English",
    "uk": "Українська",
    "de": "Deutsch",
    "unavailable": "{{language}} — not available for this page"
  },
  "home": { "title": "Blame The Tech" },
  "incidents": {
    "title": "Incidents",
    "notFound": "No such incident.",
    "empty": "No incidents match these filters. Somebody, somewhere, is relieved.",
    "resultCount_zero": "No incidents match these filters",
    "resultCount_one": "{{count, number}} incident found",
    "resultCount_other": "{{count, number}} incidents found",
    "search": "Search incidents",
    "severity": "Severity",
    "scapegoat": "Scapegoat",
    "clear": "Clear filters"
  },
  "blog": { "title": "Blog" },
  "reviews": { "title": "Tech Reviews", "empty": "No reviews in this language yet." },
  "scapegoats": { "title": "The Blame Leaderboard" },
  "hobt": {
    "startNow": "Start Now",
    "getDemo": "Get Demo",
    "seatsLeft_one": "{{count}} seat left",
    "seatsLeft_other": "{{count}} seats left"
  }
}
```

Two namespaces are missing from that listing on purpose: `incidentForm` and `auth`. Their keys
are the field labels you move out of the two form components in Step 7, and the values have to
be **copied from the components** rather than retyped, so they are listed there rather than
here.

`next-app/src/messages/uk.json` is the same tree with Ukrainian values, and where the plural
categories earn their place — five keys where English has three:

```json
{
  "incidents": {
    "title": "Інциденти",
    "resultCount_zero": "Немає інцидентів",
    "resultCount_one": "{{count, number}} інцидент",
    "resultCount_few": "{{count, number}} інциденти",
    "resultCount_many": "{{count, number}} інцидентів",
    "resultCount_other": "{{count, number}} інцидента"
  },
  "scapegoats": { "title": "Таблиця винуватців" }
}
```

`next-app/src/messages/de.json` likewise — and German is where the layout breaks, which is the
point of having it:

```json
{
  "incidents": { "title": "Vorfälle", "clear": "Filter zurücksetzen" },
  "scapegoats": { "title": "Die Blame-Bestenliste" },
  "nav": { "openMenu": "Hauptmenü öffnen" }
}
```

Finally, type the keys. i18next lets you describe the catalogue shape by merging into its
`CustomTypeOptions` — the one place in this course where declaration merging (Lesson 07.3) is
used on a library's types — so `t('incidents.titel')` is a compile error and not a raw key on
screen:

```ts
// next-app/src/lib/i18n/i18next.d.ts
import 'i18next';

// English is the source language: its shape is the contract the other two must meet.
import type en from '../../messages/en.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: typeof en;
  }
}
```

> **The English values are a test contract, not copy.** Two suites locate elements by accessible
> name, so these strings must be byte-identical to what the components render today:

| Key | Value that is pinned | Pinned by |
|---|---|---|
| `common.skipToContent`, `nav.openMenu` | `Skip to main content`, `Open main menu` | `smoke.spec.ts` (Lesson 12.3) |
| `home.title`, `incidents.title`, `blog.title`, `reviews.title`, `scapegoats.title` | `Blame The Tech`, `Incidents`, `Blog`, `Tech Reviews`, `The Blame Leaderboard` | `smoke.spec.ts` route table |
| `incidents.notFound`, `hobt.startNow`, `hobt.getDemo` | `No such incident.`, `Start Now`, `Get Demo` | `smoke.spec.ts` |
| `hobt.seatsLeft_*` with `count: 12` | `12 seats left` | `smoke.spec.ts` (Lesson 12.4 Step 7) |
| every label in `incidentForm` and `auth` | `What happened`, `Submit for review`, `Register`, … | `funnel.spec.ts` (Lesson 16.4) |

Change one of those English values and a spec fails on a string comparison, which is the correct
and cheapest way to find out.

**Verify §4:**

- [ ] The catalogues have the **same keys** once plural suffixes are folded away. A plain key
      count is wrong here — Ukrainian legitimately has more keys — so strip the suffixes first:

```bash
node -e "
const plural = /_(zero|one|two|few|many|other)\$/;
const shape = (l) => {
  const m = require('./src/messages/' + l + '.json');
  return Object.entries(m).flatMap(([ns, keys]) =>
    [...new Set(Object.keys(keys).map((k) => ns + '.' + k.replace(plural, '')))]);
};
const en = new Set(shape('en'));
for (const l of ['uk', 'de']) {
  const have = new Set(shape(l));
  const missing = [...en].filter((k) => !have.has(k));
  console.log(l, missing.length === 0 ? 'ok' : 'MISSING ' + missing.join(', '));
}"
# Expected: uk ok / de ok. A missing key is a raw key on screen in one locale, on one page —
#           and with the client receiving the current language only, there is no fallback.
```

- [ ] Every plural family has an `_other` key. i18next falls back to it when the exact category
      is missing, and **has nothing to fall back to** if it is missing too.
- [ ] `npm run type-check` is silent, and changing `t('title')` to `t('titel')` in a scratch file
      is a compile error.
- [ ] `npm run lint` is clean — the catalogues are JSON, so Prettier formats them and ESLint
      ignores them.

### Step 5: Compose the proxy

An anchored replacement of the whole `proxy()` body. `config` is shown **unchanged**, for
the reasons Lesson 15.5 §4 gave.

```ts
// next-app/src/proxy.ts — the full new proxy() body
import { createProxy } from 'next-i18next/proxy';
import { NextResponse, type NextRequest } from 'next/server';

import { AT_COOKIE, secondsUntilExpiry } from '@/lib/auth/jwt';
import { isLocale } from '@/lib/i18n/locale';
import { baseI18nConfig, routing } from '@/lib/i18n/routing';

// Created ONCE at module scope. Building it per request would re-normalise the
// config on every navigation. It gets baseI18nConfig, NOT the full config: no
// resourceLoader, so no catalogue is bundled into the proxy.
const handleLocale = createProxy(baseI18nConfig);

/** Prefixes BELOW the locale segment that require a session. A UX gate only. */
const GUARDED: readonly string[] = ['/account', '/incidents/submit'];

/** Hand off to /api/auth/refresh with fewer than this many seconds left. */
const REFRESH_WINDOW_SECONDS = 60;

function isGuarded(pathname: string, locale: string): boolean {
  const rest = pathname.slice(locale.length + 1);

  return GUARDED.some((prefix) => rest === prefix || rest.startsWith(`${prefix}/`));
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const locale = pathname.split('/')[1] ?? '';

  // ── 1. LOCALE ─────────────────────────────────────────────────────────
  // No locale prefix: redirect to the DEFAULT locale, always. createProxy() would
  // negotiate here from the cookie and Accept-Language, and it has no option to
  // stop — so it is never asked. The URL is the only source of truth (Key
  // Concept 8): `/` has one answer, a CDN can hold it, and Lesson 12.3's
  // `/` → `/en` assertion is a fact about the app and not about the test runner.
  // nextUrl.clone() keeps the query string; the default status is 307.
  if (!isLocale(locale)) {
    const target = request.nextUrl.clone();
    target.pathname = `/${routing.defaultLocale}${pathname === '/' ? '' : pathname}`;

    return NextResponse.redirect(target);
  }

  // Prefixed: createProxy() sets the language header for getT() and keeps the
  // NEXT_LOCALE cookie current.
  const response = handleLocale(request);

  // A redirect carries a Location header. Honour it and return IMMEDIATELY: the
  // gate must not run against an un-prefixed path, because isGuarded() slices
  // `locale.length + 1` characters and would slice the wrong ones. The gate runs
  // on the next hop, against the resolved path. (createProxy() redirects a
  // region variant such as `/en-GB/…` to `/en/…`.)
  if (response.headers.has('location')) {
    return response;
  }

  const token = request.cookies.get(AT_COOKIE)?.value ?? '';

  // ── 2. NEAR-EXPIRY HAND-OFF — unchanged from Lesson 15.5 ──────────────
  // exp arithmetic only: no signature check, no WordPress round trip.
  if (token !== '' && secondsUntilExpiry(token) <= REFRESH_WINDOW_SECONDS) {
    const handoff = request.nextUrl.clone();
    handoff.pathname = '/api/auth/refresh';
    // Assign `search`; searchParams.set() form-urlencodes `/` into %2F.
    handoff.search = `?next=${pathname}`;

    return NextResponse.redirect(handoff);
  }

  // ── 3. THE GATE — unchanged in behaviour ──────────────────────────────
  if (!isGuarded(pathname, locale)) {
    // createProxy()'s OWN response, not NextResponse.next(): it carries the
    // request headers getT() reads and the NEXT_LOCALE cookie, and throwing it
    // away produces a locale that resolves inconsistently with no error.
    return response;
  }

  if (token === '') {
    const login = request.nextUrl.clone();
    login.pathname = `/${locale}/login`;
    // FROZEN SHAPE — Module 16's Starting State asserts the unescaped form.
    login.search = `?next=${pathname}`;

    return NextResponse.redirect(login);
  }

  // ── 4. NO SHARED CACHE FOR AN AUTHENTICATED RESPONSE ──────────────────
  response.headers.set('Cache-Control', 'private, no-store');

  return response;
}

// UNCHANGED from Lesson 09.5 and Lesson 15.5, and that is the finding rather
// than an oversight. Adding '/api/auth/:path*' would run proxy on the
// endpoint step 2 redirects TO, and the redirect would loop. Removing the `api`
// exclusion would send /api/health to /en/api/health.
export const config = {
  matcher: ['/((?!api|_next|favicon\\.ico|.*\\..*).*)'],
};
```

**Verify §5:**

- [ ] `git diff src/proxy.ts` shows **no change** to `config`.
- [ ] The `LOCALES` import Lesson 20.2 added is gone, replaced by `isLocale` and `routing`. One
      locale list.
- [ ] `grep -c 'NextResponse.next()' src/proxy.ts` and `grep -c 'fetch(' src/proxy.ts`
      both return `0` — every non-redirect path returns the library's response, and nothing in
      proxy talks to WordPress.
- [ ] `grep -n "i18n/config'" src/proxy.ts` prints nothing. The proxy takes `baseI18nConfig`, so
      no catalogue is bundled into it.

### Step 6: Teach the root layout about the locale

Four additions to `src/app/[locale]/layout.tsx`, shown as an anchored fragment because Lessons
18.1 and 19.x also edit this file and none of their lines change here.

```tsx
// next-app/src/app/[locale]/layout.tsx — edit: imports, static params, and <html>
import { notFound } from 'next/navigation';
import { I18nProvider } from 'next-i18next/client';

import { dirOf, isLocale } from '@/lib/i18n/locale';
import { routing } from '@/lib/i18n/routing';
import { generateI18nStaticParams, getResources, getT } from '@/lib/i18n/server';

/**
 * Every locale, pre-rendered. Without this the `[locale]` segment has no known
 * values and nothing below it can be statically generated — which would undo
 * Lesson 18.1 quietly. The package helper returns `[{ locale: 'en' }, …]`,
 * keyed by `localeParamName`.
 */
export function generateStaticParams(): Array<{ locale: string }> {
  return generateI18nStaticParams<'locale'>();
}

/**
 * The namespaces client islands genuinely use. NOT every namespace: `home`,
 * `blog`, `reviews`, `scapegoats` and `locale` only ever render on the server.
 * Key Concept 7; Lesson 21.3 measures it.
 */
const CLIENT_NAMESPACES = ['common', 'nav', 'incidents', 'incidentForm', 'hobt', 'auth'];

// …inside the layout component, after `const { locale } = await params;`:
//
//   // A route param is a string. Proxy would have redirected an unknown
//   // locale; this line is why deleting proxy.ts still makes nothing
//   // reachable (Lesson 15.5's thesis).
//   if (!isLocale(locale)) notFound();
//
//   // No setRequestLocale() here, and no call on any page: getT() reads the
//   // [locale] root param itself, which keeps the route static. Key Concept 3.
//   const { i18n } = await getT();
//
//   // Three arguments, and all three matter. WITHOUT the second and third,
//   // getResources(i18n) serialises every namespace in every language into
//   // every page: eleven namespaces times three locales, for strings that only
//   // ever render on the server.
//   const resources = getResources(i18n, CLIENT_NAMESPACES, [locale]);
```

```tsx
// next-app/src/app/[locale]/layout.tsx — edit: the <html> element and the provider
    <html lang={locale} dir={dirOf(locale)}>
      <body className="min-h-dvh bg-background text-foreground">
        <I18nProvider language={locale} resources={resources}>
          {/* SkipLink, Header, main, Footer — unchanged from Lesson 11.4 */}
        </I18nProvider>
      </body>
    </html>
```

> **`lang` is not new; `dir` is.** `<html lang={locale}>` has been here since Lesson 09.1, whose
> own Verification asserts `<html lang="en"`. This is the lesson where that value stops always
> being `en` — the cheapest demonstration of why the `[locale]` segment existed from the first
> Next.js lesson. `dir` is the new attribute, and Lesson 20.4 §7 says what it buys.

Pages, `generateMetadata` and components that call `getT()` need nothing else: no parameter, no
extra call. The one rule is mechanical and applies only **outside** the render tree: in a Route
Handler or Server Action there are no root params, so the call is `getT('ns', { lng: locale })`.
`src/app/global-error.tsx` gets **nothing**: it renders its own `<html>` outside the `[locale]`
segment, so there is no locale to read and its strings stay hard-coded English — a real gap, the
correct trade for an error boundary that must not depend on anything, and one Lesson 20.4 records
in `docs/accessibility.md`.

**Verify §6:**

- [ ] `curl -s http://localhost:3000/de/incidents | grep -o '<html[^>]*>'` prints
      `<html lang="de" dir="ltr">`.
- [ ] `curl -s http://localhost:3000/uk | grep -o 'lang="[a-z]*"'` prints `lang="uk"`.
- [ ] `npm run build` still lists the `[locale]` routes as pre-rendered rather than dynamic — the
      same markers as Lesson 18.1's transcript. If everything went dynamic, re-read Step 3's
      Verify: `localeParamName` and the folder name disagree.

### Step 7: Move every UI string into the catalogues, then lint for the next one

Sweep four directories, copying each value rather than retyping it. **Two exceptions, the only
two:** `search` is `Search incidents` (08.4's `Search titles` predates the filter searching more
than titles) and `scapegoat` is `Scapegoat` (08.3's `Blamed on` is a sentence fragment). Module
23's tests query by accessible name, so the catalogue is now the contract. Otherwise the rule is
mechanical — a literal a user can read becomes `t(key)`,
and the English value in the catalogue is **copied, not retyped**.

| File | Strings | API |
|---|---|---|
| `layout/SkipLink.tsx` | `Skip to main content` | `getT` — it becomes `async` |
| `layout/MobileNav.tsx` | `Open main menu`, `Close menu` | `useT` — it is a client island |
| `layout/Header.tsx`, `Footer.tsx` | the `Primary` aria-label, any static footer label | `getT` |
| `incidents/IncidentList.tsx` | the empty state | `useT` |
| `incidents/IncidentBrowser.tsx` | the result count — the plural keys | `useT` |
| `incidents/IncidentFilters.tsx`, `IncidentSearch.tsx`, `IncidentSubmitForm.tsx` | control and field labels | `useT` |
| `hobt/*.tsx` | `Start Now`, `Get Demo`, `12 seats left` | mixed — check each file's directive |
| `auth/AuthForm.tsx`, `RegisterForm.tsx` | every field label and button | `useT` |
| `app/[locale]/**/page.tsx` | the six `<h1>` strings | `getT` |

Plural keys in their natural habitat:

```tsx
// next-app/src/components/incidents/IncidentBrowser.tsx — edit: the count
'use client';

import { useT } from 'next-i18next/client';

// …inside the component, beside the existing useIncidentFilters() call:
//   const { t } = useT('incidents');
//
//   // ONE call, three plural keys in English and five in Ukrainian, chosen from
//   // Intl.PluralRules for the active language, with `{{count, number}}`
//   // formatted for the locale. The alternative — `${n} ` plus a conditional —
//   // is the code plural keys exist to delete.
//   <p aria-live="polite">{t('resultCount', { count: visible.length })}</p>
```

Then make the next hard-coded string a lint failure. `eslint.config.mjs` is also Lesson 23.7's,
so scope this block narrowly and leave the rest of the config alone:

```js
// next-app/eslint.config.mjs — edit: a new block, immediately above `prettier`
  // ── No user-visible literals in component JSX (Lesson 20.3) ───────────
  // Scoped to the four directories swept in this lesson. Lesson 20.4 widens it
  // to all of src/components/** once src/components/blocks/ is swept too.
  {
    files: [
      'src/components/layout/**/*.tsx',
      'src/components/incidents/**/*.tsx',
      'src/components/hobt/**/*.tsx',
      'src/components/auth/**/*.tsx',
    ],
    rules: {
      'react/jsx-no-literals': [
        'error',
        {
          // Also catch `{'…'}`, which is the obvious way to get around the
          // default rule while changing nothing about the problem.
          noStrings: true,
          // className, href and every other prop stay legal. Without this,
          // every Tailwind class attribute in the project is an error.
          ignoreProps: true,
          // Punctuation and separators that are not language.
          allowedStrings: [' ', '·', '—', '/', ':'],
        },
      ],
    },
  },
```

**The hole in that rule, named rather than hidden:** `ignoreProps: true` makes an **accessible
name** passed as a prop — `aria-label`, `alt`, `title` — invisible to it. Those are strings a
screen-reader user hears, so they must come from `t()` as well and nothing but review enforces
it. Module 22.1 audits exactly that surface, which is the right place for it: a lint rule that
also flagged `className` would be off within a week.

```bash
npm run lint
npm run type-check
```

**Verify §7:**

- [ ] `npm run lint` is clean. Literals reported in `src/components/blocks/` mean your `files`
      glob is too wide — that sweep is Lesson 20.4's.
- [ ] `grep -rn "'use client'" src/components/layout/SkipLink.tsx` returns nothing: it became
      `async` and stayed on the server. A translated string does not require a client component.
- [ ] `grep -rn "useT(" src/ | grep -v "'\(common\|nav\|incidents\|incidentForm\|hobt\|auth\)'"`
      prints nothing: no Client Component asks for a namespace the layout does not ship.
- [ ] `E2E_MODE=1 npx playwright test --project=smoke` passes — every accessible name the spec
      locates by now comes out of `en.json`, byte-identical.

### Step 8: Build the switcher, mount it, and write the decision down

The switcher needs three things a naive `<select>` does not: the query string preserved, the
locale-appropriate target path, and a **disabled** option for a locale this document has no
version of. The first two are path work; the third needs data, and the layout that renders
`Header` cannot see the current page's data, so it has to arrive another way:

| Option | Cost | Verdict |
|---|---|---|
| read `headers()` in the layout to learn the path, then fetch | every route becomes dynamic — undoes Module 18 | ❌ |
| render a second switcher inside each node page | two switchers on one page | ❌ |
| the page publishes the locales it exists in as document metadata; the island reads it | one `<meta>`, and the disabled state is correct only after hydration | ✅ **chosen** |

```tsx
// next-app/src/components/layout/LocaleSwitcher.tsx
'use client';

import { Globe } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Link, useLocale, usePathname } from '@/lib/i18n/navigation';
import { routing, type Locale } from '@/lib/i18n/routing';
import { cn } from '@/lib/utils';

/**
 * The locale switcher.
 *
 * ONE 'use client' in this file, and the strings arrive as PROPS rather than
 * through useT — so the `locale` namespace never has to be added to the
 * provider. Header resolves them on the server with getT() and hands over
 * finished strings. Key Concept 7: the server shell is Header, the client
 * island is this.
 */
export function LocaleSwitcher({
  labels,
  groupLabel,
  unavailableLabel,
}: {
  readonly labels: Readonly<Record<Locale, string>>;
  readonly groupLabel: string;
  /** Already interpolated per locale by Header — `(language) => string` cannot cross. */
  readonly unavailableLabel: Readonly<Record<Locale, string>>;
}) {
  // The locale of the page being shown — read from the [locale] segment, so the
  // component needs no `current` prop and cannot disagree with the URL.
  const current = useLocale();

  // WITHOUT the locale prefix — our usePathname. `<Link locale={…}>` puts the
  // right prefix back on, which is why this component contains no string
  // concatenation of a locale at all. It also excludes the query string, so that
  // arrives separately below.
  const pathname = usePathname();

  // Server-render every locale as available and with a bare path, then correct
  // both after hydration from the document itself.
  const [available, setAvailable] = useState<readonly Locale[]>(routing.locales);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // `window.location.search`, not useSearchParams(): that hook forces a
    // Suspense boundary on a statically rendered route, which would leave the
    // switcher out of the server-rendered HTML entirely. The cost of this
    // version is smaller and stated plainly — with JavaScript disabled the
    // switcher links to the unfiltered list.
    setSearch(window.location.search);

    // Which locales does this document actually exist in? The page published the
    // answer as document metadata. Lesson 20.4 replaces this selector with
    // `link[rel="alternate"][hreflang]` once the hreflang cluster exists, so
    // there is one source of truth for that claim rather than two.
    const content = document
      .querySelector('meta[name="btt:alternates"]')
      ?.getAttribute('content');

    if (content === null || content === undefined || content === '') return;

    const listed = content.split(' ');
    setAvailable(routing.locales.filter((locale) => listed.includes(locale)));
  }, [pathname]);

  return (
    <nav aria-label={groupLabel} className="flex items-center gap-1">
      <Globe aria-hidden="true" className="size-4 text-muted-foreground" />

      {routing.locales.map((locale) => {
        if (locale === current) {
          return (
            <span
              key={locale}
              // aria-current, not a colour change: a screen reader announces the
              // former and cannot see the latter. Lesson 11.4's rule.
              aria-current="true"
              className="rounded-md px-2 py-1 text-sm font-medium text-foreground"
            >
              {labels[locale]}
            </span>
          );
        }

        // DISABLED, never hidden. A missing option is indistinguishable from a
        // bug; a disabled one with an accessible name that says why is an answer.
        if (!available.includes(locale)) {
          return (
            <button
              key={locale}
              type="button"
              disabled
              aria-label={unavailableLabel[locale]}
              className="cursor-not-allowed rounded-md px-2 py-1 text-sm text-muted-foreground/50"
            >
              {labels[locale]}
            </button>
          );
        }

        return (
          <Link
            key={locale}
            // Our Link: `locale` swaps the prefix and keeps everything after it.
            // The query string is appended explicitly, because usePathname()
            // does not carry it; Link splits it off before prefixing.
            href={`${pathname}${search}`}
            locale={locale}
            className={cn(
              'rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors',
              'hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              'motion-reduce:transition-none'
            )}
          >
            {labels[locale]}
          </Link>
        );
      })}
    </nav>
  );
}
```

`Header` resolves the strings and mounts it:

```tsx
// next-app/src/components/layout/Header.tsx — edit: resolve labels, mount the switcher
import { getT } from '@/lib/i18n/server';
import { routing, type Locale } from '@/lib/i18n/routing';

import { LocaleSwitcher } from './LocaleSwitcher';

// …inside the async component, beside the existing PrimaryMenu fetch:
//   const { t } = await getT('locale');
//
//   // Finished strings per locale, resolved on the server. The catalogue stays
//   // here; only the results cross the boundary.
//   const labels = Object.fromEntries(
//     routing.locales.map((l) => [l, t(l)])
//   ) as Record<Locale, string>;
//   const unavailableLabel = Object.fromEntries(
//     routing.locales.map((l) => [l, t('unavailable', { language: t(l) })])
//   ) as Record<Locale, string>;
//
//   // …and in the JSX, after the <nav aria-label={…}> block:
//   <LocaleSwitcher
//     labels={labels}
//     groupLabel={t('label')}
//     unavailableLabel={unavailableLabel}
//   />
```

The metadata half — one line per node route, so the island has something to read:

```ts
// next-app/src/app/[locale]/incidents/[slug]/page.tsx — edit: inside generateMetadata
// The locales this document genuinely exists in, for the switcher. Lesson 20.4
// replaces this with `alternates.languages`, which carries the same claim in the
// standard form, and deletes this key — two mechanisms making one claim is how
// they drift.
//   other: { 'btt:alternates': availableLocales(incident).join(' ') },
```

Finally, append to `docs/architecture.md` under the heading Lesson 20.2 created:

```markdown
next-i18next 16 (App Router API): the locale is **always** in the path, and the URL is the only
source of truth for it. The package's proxy negotiates a language from the cookie and
`Accept-Language` and cannot be told not to, so `proxy.ts` redirects every un-prefixed path to
`/en` itself and hands only prefixed paths to `createProxy()`. `NEXT_LOCALE` records a choice and
nothing routes on it. `getT()` reads the `[locale]` root param, so pages stay static —
`localeParamName` must match the folder name. `pathnames` (localised route segments) is
**declined** — free Polylang cannot translate a CPT rewrite slug, so a localised Next segment
would disagree with every `uri` WordPress returns. Reversal condition: Polylang Pro.
`I18nProvider` receives six named namespaces for the current language only, never
`getResources(i18n)` wholesale. The ICU plugin is declined: plural rules are the same CLDR data
without a second dependency.
```

**Verify §8:**

- [ ] Three items render on every page, the current locale as a non-interactive
      `aria-current="true"` element and `grep -c "'use client'"` on the file returning `1`.
- [ ] On `/en/incidents/incident-40`, `Deutsch` and `Українська` are **disabled** buttons after
      hydration, with an accessible name that says why.
- [ ] Clicking `Deutsch` on `/en/incidents?severity=s1-catastrophic` lands on
      `/de/incidents?severity=s1-catastrophic` — the assertion Lesson 23.8's finding F3 closes.

---

## Verification

```bash
cd next-app

# 1. All three locales render their own chrome, and none of them redirects.
#    This is Module 21's Starting State, asserted here where it is created.
for l in en uk de; do
  curl -s -o /dev/null -w "$l %{http_code}\n" "http://localhost:3000/$l/incidents"
done
# Expected: en 200, uk 200, de 200

# 2. NEGATIVE — /de/incidents is a 200 and NOT a redirect. A localised segment
#    (`/de/vorfaelle`) would have made this a 404 or a 307; declining `pathnames`
#    is what keeps it a 200.
curl -s -o /dev/null -w '%{http_code} [%{redirect_url}]\n' http://localhost:3000/de/incidents
# Expected: 200 []

# 3. `/` still 307s to `/en` — the assertion Lesson 12.3 made about redirect codes
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://localhost:3000/
# Expected: 307 http://localhost:3000/en

# 4. NEGATIVE — Accept-Language does NOT change that answer. One line, and it is
#    the whole "URL is the only source of truth" decision made testable
#    (Key Concept 8) — and the line that proves the package's negotiation is bypassed.
curl -s -o /dev/null -H 'Accept-Language: de-DE,de;q=0.9' \
  -w '%{http_code} %{redirect_url}\n' http://localhost:3000/
# Expected: 307 http://localhost:3000/en
#           A `/de` here means createProxy() is seeing un-prefixed requests: `/`'s
#           response now varies by request header and cannot be shared by a CDN.
#           Re-read the first branch of proxy().

# 5. NEGATIVE — nor does the NEXT_LOCALE cookie. It records a choice; nothing
#    routes on it.
curl -s -o /dev/null -b 'NEXT_LOCALE=de' -w '%{redirect_url}\n' http://localhost:3000/
# Expected: http://localhost:3000/en

# 5b. The query string survives the redirect.
curl -s -o /dev/null -w '%{redirect_url}\n' 'http://localhost:3000/incidents?severity=s1-catastrophic'
# Expected: http://localhost:3000/en/incidents?severity=s1-catastrophic

# 6. The locale reaches the <html> element, in all three locales
for l in en uk de; do
  curl -s "http://localhost:3000/$l/incidents" | grep -o '<html[^>]*>' | head -1
done
# Expected: <html lang="en" dir="ltr">, then lang="uk", then lang="de"

# 7. The chrome is translated, and the plural categories work — proved with
#    two locales at once. Ukrainian has 5 incidents (Lesson 20.1's matrix) and 5
#    is the `many` category; English has 12, which is `other`.
curl -s http://localhost:3000/de/incidents | grep -o 'Vorfälle' | head -1
# Expected: Vorfälle
curl -s http://localhost:3000/uk/incidents | grep -c '5 інцидентів'
# Expected: 1  — the `_many` key. `_n()` could not have produced this.
curl -s http://localhost:3000/en/incidents | grep -c '12 incidents found'
# Expected: 1  — the `_other` key

# 9. NEGATIVE — the German page does not carry the Ukrainian catalogue.
#    This is the payload argument from Key Concept 7, as a test. It is what
#    `getResources(i18n, namespaces, [locale])` buys over `getResources(i18n)`.
curl -s http://localhost:3000/de/incidents | grep -c 'Інциденти'
# Expected: 0

# 10. NEGATIVE — and it does not carry namespaces no client island on it needs.
#     `scapegoats.title` in German is "Die Blame-Bestenliste"; it renders on
#     /de/scapegoats and nowhere else. An unfiltered getResources(i18n) would put
#     it in every page's payload.
curl -s http://localhost:3000/de/incidents | grep -c 'Bestenliste'
# Expected: 0

# 11. …and no catalogue string is in the JavaScript chunks at all. The chunks are
#     locale-agnostic; resources travel in the per-page payload.
npm run build >/dev/null
grep -rl 'Bestenliste\|інцидентів' .next/static/ | wc -l
# Expected: 0

# 12. NEGATIVE — the proxy matcher did not move
git diff src/proxy.ts | grep -E '^[-+].*matcher'
# Expected: no output. If the matcher appears in the diff, re-read Key Concept 9.

# 12b. NEGATIVE — next.config.ts was not touched, and the proxy does not bundle
#      the catalogues.
git diff --stat next.config.ts
# Expected: no output.
grep -n "i18n/config'" src/proxy.ts
# Expected: no output. The proxy imports routing.ts only.

# 13. NEGATIVE — the switcher is ONE client island, and the labels reach it as
#     props rather than as a catalogue namespace.
grep -c "'use client'" src/components/layout/LocaleSwitcher.tsx
# Expected: 1
grep -c 'useT\b' src/components/layout/LocaleSwitcher.tsx
# Expected: 0 — Header resolved the strings on the server, so the `locale`
#           namespace never crosses the boundary at all.

# 14. The switcher preserves the query string, which is the bug Lesson 23.8's
#     charter is written to hunt. Check the rendered href.
curl -s 'http://localhost:3000/en/incidents?severity=s1-catastrophic' \
  | grep -o 'href="/de/incidents[^"]*"' | head -1
# Expected: href="/de/incidents" in the server-rendered HTML — the query is
#           appended after hydration (Step 8 states that trade-off). In the
#           browser, click Deutsch on that URL and confirm the address bar reads
#           /de/incidents?severity=s1-catastrophic.

# 15. NEGATIVE — a locale with no version of this document is offered as a
#     DISABLED control, not as a broken link. incident-40 is English-only.
curl -s http://localhost:3000/en/incidents/incident-40 | grep -o 'name="btt:alternates" content="[^"]*"'
# Expected: content="en" — one locale, so the switcher disables the other two on
#           hydration. Open the page and confirm Deutsch is a disabled button
#           with an accessible name, not a link to a 307.

# 16. NEGATIVE — a hard-coded JSX string now fails lint. Probed in a throwaway
#     file, so no tracked component is ever left broken.
cat > src/components/layout/_probe.tsx <<'PROBE'
export function Probe() {
  return <p>Submit an incident</p>;
}
PROBE
npm run lint
# Expected: error react/jsx-no-literals in src/components/layout/_probe.tsx
rm src/components/layout/_probe.tsx
npm run lint
# Expected: clean

# 17. NEGATIVE — nav.ts was not rewritten, and its tests were not edited
git diff --stat src/components/layout/nav.ts src/components/layout/nav.test.ts
# Expected: no output. Declining localised route segments is what buys this.

npm test -- --run
# Expected: all green, including nav.test.ts and tags.test.ts

# 18. Types, lint and the browser suite
npm run type-check
# Expected: silent
E2E_MODE=1 npx playwright test --project=smoke
# Expected: all pass. Every accessible name the spec locates by now comes out of
#           en.json, byte-identical to the literal it replaced.
```

## Control Questions

1. `getT()` finds its language from four sources in order, and Key Concept 3 calls the first one
   the reason pages stay static. Name the first two sources, say which one makes a route dynamic,
   and describe the one-word configuration mistake that silently moves you from the first to the
   second — and which earlier lesson's work that undoes.
2. `I18nProvider` receives six named namespaces for the current language rather than
   `getResources(i18n)`. Name two namespaces that are deliberately excluded, say what makes them
   excludable, and describe what a developer sees when they add a `useT('blog')` call to a Client
   Component without editing the layout.
3. next-i18next's proxy negotiates a language from `Accept-Language` and cannot be configured not
   to. Explain how this project gets "the URL is the only source of truth" anyway, give the two
   things that decision buys, and name the existing Playwright assertion that would have become
   a fact about the test runner rather than about the application if negotiation had been left on.
4. Free Polylang cannot translate a custom post type's rewrite slug. Trace that single fact
   through to three concrete things that would break if this course adopted next-i18next's
   `pathnames`, and state the condition under which the decision reverses.
5. The proxy returns the library's response object on the non-redirect paths instead of
   `NextResponse.next()`. Say what would be lost, why the symptom is not an error, and why the
   redirect case has to `return` before the auth gate runs.

## Learn More

- [next-i18next — App Router setup](https://www.i18next.com/next/app-router/setup) — the canonical
  setup; read it beside Steps 2 to 6 and note where this project deviates (one file per locale
  instead of one per namespace, a bypassed proxy for un-prefixed paths, an explicit `getResources`)
- [next-i18next — internal locale mode](https://www.i18next.com/next/app-router/internal-locale-mode)
  — the *other* way to get static rendering without a visible prefix, and why this project's
  always-prefixed URLs do not use it
- [next-i18next — translated paths](https://www.i18next.com/next/app-router/translated-paths) —
  the `pathnames` feature Key Concept 10 declines, and the `getLocalizedPath` helper you would adopt
  with it
- [next-i18next — ICU and MF2](https://www.i18next.com/next/app-router/icu-and-mf2) — the plugin
  this lesson declines, for when a translation vendor hands you ICU strings
- [i18next — plurals and context](https://www.i18next.com/translation-function/plurals-and-context)
  — the suffix rules, the `_zero` key, and how the category is chosen
- [i18next — formatting](https://www.i18next.com/translation-function/formatting) — the
  `{{value, number}}` and `{{value, datetime}}` built-ins, which wrap `Intl`
- [Next.js — `next/root-params`](https://nextjs.org/docs/app/api-reference/functions/next-root-params)
  — the mechanism behind Key Concept 3, and the Route Handler and Server Action limitation
- [Unicode CLDR — plural rules by language](https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html)
  — the table that says Ukrainian has `one`/`few`/`many`/`other`; look up your own target
  languages before you promise a client two forms
- [MDN — `Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat)
  — what `{{count, number}}` wraps, and the options worth knowing before you hand-roll a currency
  helper
- [`react/jsx-no-literals`](https://github.com/jsx-eslint/eslint-plugin-react/blob/master/docs/rules/jsx-no-literals.md)
  — every option, including the two that would have made Step 7's rule unusable
