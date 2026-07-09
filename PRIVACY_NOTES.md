# PRIVACY_NOTES.md — Wain / وين

Privacy is a core product requirement. This document describes the implemented
model, the thresholds, and what must happen before real-user launch.

## 1. Location privacy model

- **The app never stores or displays an exact user location.** There is no
  user-coordinates field anywhere in the data model (`packages/shared/src/types.ts`) —
  presence is always expressed as a reference to a *venue*, never a raw point.
- Location permission is **optional** and requested with an explanation during
  onboarding (`t('privacy_explanation')`). Declining keeps every feature working
  except "near me" sorting.
- "Near me" (when permitted) computes distance client-side; the user's
  coordinates are not persisted and never leave the device in the MVP.
- Seed data contains **no residential locations** — venues only, verified
  against a Riyadh bounding box in tests (`tests/privacy.test.ts`).

## 2. Check-in privacy model

- `DEFAULT_CHECKIN_VISIBILITY = 'private'` (`packages/shared/src/privacy.ts`).
  Every check-in path defaults to private; public is an explicit opt-in per
  check-in.
- Public check-ins are **anonymized before any public surface** via
  `anonymizeCheckin()`: identity stripped, timestamp coarsened to an hour
  bucket, no coordinates. There is intentionally no API that returns another
  user's check-in row.
- No public "single person is here" indicator exists. The venue page shows
  only an aggregate count via `getPublicCheckinCount()`.
- No gender-based or otherwise sensitive segmentation of crowd data exists in
  the model, and none may be added without legal review.

## 3. Aggregation thresholds

Implemented in `packages/shared/src/privacy.ts` and enforced inside the
scoring engine itself (`scoring.ts` sets `suppressed`/`public_status`):

| Rule | Value | Effect |
|------|-------|--------|
| `MIN_PUBLIC_SIGNAL_COUNT` | 3 | Below 3 distinct signals in the decay window, public status = "unknown" and crowd data is hidden. |
| `HEAT_FRESHNESS_MINUTES` | 360 | Stale signals cannot produce a public heat display. |
| Check-in count coarsening | buckets of 5 past 10 | Exact counts never exposed for large venues; counts < 3 hidden entirely. |
| Report decay half-life | 90 min | Old presence data fades automatically — "the map forgets". |

Admins see the internal (unsuppressed) status for operations; this is an
access-controlled surface (service-role only under the RLS drafts).

## 4. Moderation workflow

1. Structured report levels (crowd/queue/parking/vibe/worth) apply immediately —
   they contain no free text and no identity.
2. Free-text notes and (future) photos enter the queue as `pending` and are
   only shown publicly after admin approval (`moderation_status = 'approved'`).
3. Any user can flag content (`flagContent`) — reasons land in the admin
   moderation queue (`/moderation`), where flags are resolved and reports can
   be `removed` (removed reports are also excluded from scoring).
4. Abuse of the report system degrades a user's `scout_score` (manual for MVP).

## 5. Data deletion placeholder

- `requestUserDeletion(userId)` records a deletion request. In the MVP (mock
  data) nothing real is stored; before live launch this must become a real
  purge job covering: profile, reports (or anonymization), check-ins, stamps,
  plans, votes, analytics events keyed to the user.
- Deletion must cascade within 30 days (PDPL-aligned target — confirm with counsel).

## 6. Database posture (when Supabase goes live)

- RLS drafts in `supabase/policies/rls_drafts.sql`:
  - raw `checkins` have **no public read policy** — owner-only; public surfaces
    go through an aggregate RPC that enforces the 3-signal threshold;
  - public report reads go through a view that strips `user_id` and filters to
    approved+public rows;
  - analytics and moderation tables are service-role only.
- `SUPABASE_SERVICE_ROLE_KEY` is server-side only and never shipped in client
  bundles (`.env.example` documents this).

## 7. Future legal review checklist (before real-user launch)

- [ ] Saudi PDPL compliance review (consent language, data residency, DPO need).
- [ ] Review the 3-signal threshold with a privacy engineer (k-anonymity style
      analysis for low-traffic venues; consider raising to 5 for small venues).
- [ ] Photo upload pipeline: EXIF/GPS stripping, face-blur policy, CSAM scanning.
- [ ] Retention schedule: raw reports/check-ins TTL (proposal: 30 days raw,
      aggregates indefinitely).
- [ ] Terms of service + privacy policy (ar/en) drafted and reviewed.
- [ ] Minor-safety review (age gating for social features).
- [ ] Real deletion pipeline + export ("takeout") flow.
- [ ] Abuse/rate-limiting for report spam (per-user, per-venue caps).
- [ ] Incident response plan for location-data leaks.
