# Runbook

## Rotating GRAPHQL_JWT_AUTH_SECRET_KEY (Lesson 15.2)

**When:** suspected token theft, a leaked backup of wordpress-headless/.env, an
offboarded engineer who had production access, or on a schedule.

**Effect, stated before you do it:** every issued authToken and refreshToken stops verifying
immediately. Every logged-in public developer is signed out mid-action. Editors in wp-admin are
**not** affected, because their cookies are signed with AUTH_KEY, which is a different value —
that separation is the whole reason appendix 04 §5 insists on it.

**Steps**

1. Generate one new 64-character value:
   `openssl rand -base64 48 | tr -d '\n=+/' | cut -c1-64`
2. Replace GRAPHQL_JWT_AUTH_SECRET_KEY in wordpress-headless/.env. Change nothing else — the
   eight WordPress salts are a separate rotation with a much larger blast radius.
3. Recreate the container so it re-reads the file:
   `docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --force-recreate wordpress`
4. Assert, without printing: `wp eval 'echo GRAPHQL_JWT_AUTH_SECRET_KEY !== AUTH_KEY ? "ok" : "FAIL";'`
5. Log in again and confirm a fresh `login` returns a token and `viewer` resolves.
6. In production: `fly secrets set GRAPHQL_JWT_AUTH_SECRET_KEY=…`, which triggers a rolling
   restart. Nothing to change on the Vercel side — Next never held this value.

**What this does NOT fix:** a leaked BTT_APP_TOKEN. That is a separate value with a separate
rotation, and it must be changed in BOTH wordpress-headless/.env and next-app's WP_APP_TOKEN
in the same maintenance window, or every server-to-server mutation fails closed.

## The incident moderation queue

**Where.** `http://localhost:8080/wp-admin/edit.php?post_type=incident`. It defaults to
`post_status=pending` for anyone holding `publish_incidents`; the "All" link at the top of the
screen is the escape hatch.

**Who.** `editor` and `administrator`. `incident_reporter` has no `publish_incidents` capability
at all and is redirected away from wp-admin on `admin_init`, so there is nothing to configure and
nothing to audit.

**Approve** publishes the incident and sets `is_verified`. **Reject** returns it to `draft` — not
trash, so nothing is destroyed by a mis-click and an editor can still fix and publish it. Both send
the reporter a mail linking to `/{locale}/account`, never to wp-admin.

**Pausing submissions.** Site Settings → `incident_submission_open` → off. The submit page then
renders an explanatory panel and the Server Action refuses before it validates anything. It is a
content setting, not an authorisation control: a reporter with a valid JWT can still call
`createIncident` directly, and that is by design.

**After approving, the archive is stale.** The detail page appears immediately because it has never
been cached; `/en/incidents` and the scapegoat pages wait for the revalidate window. That gap closes
in Lesson 18.3, which signs a webhook from the same `transition_post_status` hook this queue uses.

**Rotating `BTT_LEAD_IP_HMAC_KEY`** (Lesson 16.3) makes every stored `ip_hash` unlinkable from every
new one. That is a deletion mechanism and it destroys abuse-detection history. Record the date here
when you do it.

**Fixture note.** Module 15's `map_meta_cap` filter withholds `create_incidents` from a reporter
whose `btt_verified` meta is not `1`. A seeded or pre-existing reporter has no such meta, so run
`wp user meta update reporter btt_verified 1` once after a fresh seed, or the submit form refuses a
correctly authenticated reporter with a permission error.

## Rotating the preview shared secret (Lesson 17.2)

**When:** a leaked copy of either env file, an offboarded engineer, or on a schedule.

**Effect, stated before you do it:** every preview link already sitting in a browser tab or a
Slack message stops working. No editor is signed out of anything — this secret signs preview
tokens and nothing else. Worst case, an editor clicks Preview again.

**Steps**

1. `openssl rand -base64 48 | tr -d '\n=+/' | cut -c1-48`
2. Write it to `BTT_PREVIEW_SHARED_SECRET` in `wordpress-headless/.env` **and**
   `PREVIEW_SHARED_SECRET` in `next-app/.env.local`, in the same maintenance window. A mismatch
   fails every preview with a 401 that looks exactly like an expired token.
3. `docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --force-recreate wordpress`
4. Assert without printing:
   `diff <(grep -E '^BTT_PREVIEW_SHARED_SECRET=' wordpress-headless/.env | cut -d= -f2-) <(grep -E '^PREVIEW_SHARED_SECRET=' next-app/.env.local | cut -d= -f2-)`
5. In production: `fly secrets set BTT_PREVIEW_SHARED_SECRET=…` and the Vercel environment
   variable, then redeploy Next so the new value is in the running runtime.
6. Success signal, from the outside, in under a minute: click Preview in wp-admin and land on the
   draft with the banner showing.

**What this does NOT fix:** a leaked `BTT_APP_TOKEN`. That is a separate rotation (Lesson 15.2),
and `/preview/verify` fails closed until both sides match.

## A page is stale (Lesson 18.4)

**Symptom:** WordPress shows the new content, the public page does not.

**Find the layer before you change anything.** There are five and only one of them is usually the
culprit. Each command answers exactly one question.

1. **Is it just your browser?** Hard-reload, or open a private window.
   → Fixed: Router Cache or browser HTTP cache. Nothing to do.
2. **Is it the CDN?** `curl -sI <public URL> | grep -i 'x-vercel-cache\|age'`, then the same
   request against the origin. Fresh at the origin and stale publicly means the CDN.
   → Purge that URL at the CDN. `revalidateTag` will never do it (Lesson 18.4 §1).
3. **Did the webhook fire?**
   `docker compose exec wordpress tail -n 20 /var/www/html/wp-content/debug.log | grep revalidate`
   → No line: `transition_post_status` did not match. Check the post type and the status change.
4. **Did it arrive?** Check the Next logs for `POST /api/revalidate`. A `401` means the two
   secrets differ; a `400` means clock skew over 300 s or a payload the schema rejected. With
   `blocking => false` WordPress cannot tell you any of this (Lesson 18.3 §4).
5. **Is `BTT_FRONTEND_URL` reachable from the container?**
   `docker compose exec wordpress getent hosts host.docker.internal` — empty means the webhook has
   been going nowhere. Appendix 06 §4 calls this the single most common cause.
6. **Do the identifiers match?** The payload's `postType` and `slug` must be the ones the route
   tagged with. `npm run lint:tags` proves nothing hand-typed a tag; the 400 on an unknown
   `postType` proves the vocabulary agrees.

**The special case: `/[locale]/hobt` has no timer.** Lesson 18.1 set it to `revalidate: false`, so
there is no window that will eventually fix it. If it is stale, the webhook is the only thing that
can make it fresh — start at step 3, and if the webhook is broken, force it with a no-op save whose
only purpose is to fire `transition_post_status`:

    HOBT=$(docker compose run --rm -T wpcli wp post list --post_type=page --name=hobt --field=ID)
    docker compose run --rm -T wpcli wp post update "$HOBT" --post_status=publish

A `publish` to `publish` transition still fires the hook, which is exactly why Lesson 18.3's guard
set tests for `publish` on either side rather than rejecting `$new === $old` outright.

**WordPress is down and the site should not be:** the incident and blog list pages render a
degraded notice rather than a 500, and every route with a warm ISR entry keeps serving it.
`/account` deliberately does **not** degrade — it fails, because the only thing it could serve is
somebody else's page.

**Rotating `BTT_REVALIDATE_SECRET`:** change it in `wordpress-headless/.env` **and**
`next-app/.env.local` in the same window, then recreate the WordPress container. Between the two
edits every webhook is a silent 401 and every page is on its `revalidate` window — which for
`/hobt` means indefinitely. Do it in that order and verify with one no-op save.
