# ACCEPTANCE_CRITERIA.md — Wain / وين MVP

Status values: **Passed** / **Partially passed** / **Failed** / **Not implemented** / *Pending* (not yet executed).
Evidence column filled during Phase 2 verification. (Final marks at bottom after QA gate.)

## User flows

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| U1 | A user can onboard (welcome → auth placeholder → city → interests → privacy explanation → optional location) | Pending | |
| U2 | A user can browse Riyadh venues on a map and list | Pending | |
| U3 | A user can view live venue status (vibe/crowd/queue/parking/worth-it + confidence) | Pending | |
| U4 | A user can submit a live report (crowd, queue, parking, vibe, worth-it, note, photo placeholder) | Pending | |
| U5 | A user can check in privately (private is the default) | Pending | |
| U6 | A user can join "Riyadh Night Passport" (جواز الرياض الليلي) | Pending | |
| U7 | A user can collect a stamp (after check-in, verification method recorded) | Pending | |
| U8 | A user can view passport progress (stamps / total, completion state) | Pending | |
| U9 | A user can create a friend voting plan (2–5 venues, share link, votes, "I'm in") | Pending | |
| U10 | A user can generate a share-card preview (venue status, stamp, passport progress, plan vote) | Pending | |

## Admin flows

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| A1 | Admin can manage venues (list, add, edit, mark status) | Pending | |
| A2 | Admin can review live reports (moderation queue: approve/remove) | Pending | |
| A3 | Admin can manage passport campaigns (list, stops, status) | Pending | |
| A4 | Admin can see aggregate analytics (events, check-ins aggregate) | Pending | |
| A5 | Venue dashboard placeholder (claim, aggregates, post status, offer placeholder) | Pending | |

## Logic & tests

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| L1 | Scoring: no reports → unknown | Pending | |
| L2 | Scoring: recent positive reports → high worth score | Pending | |
| L3 | Scoring: old reports decay | Pending | |
| L4 | Scoring: packed crowd + long queue reduces score | Pending | |
| L5 | Scoring: high vibe offsets moderate crowd | Pending | |
| L6 | Scoring: low signal count suppresses public heat | Pending | |
| L7 | Scoring: trusted scout report outweighs untrusted | Pending | |
| L8 | Passport: join campaign | Pending | |
| L9 | Passport: duplicate stamp for same stop rejected | Pending | |
| L10 | Passport: stamp collected after valid check-in | Pending | |
| L11 | Passport: campaign completes after all required stops | Pending | |
| L12 | Passport: expired campaign blocks stamps unless admin override | Pending | |
| L13 | Passport: demo campaigns clearly marked | Pending | |
| L14 | Privacy: threshold suppression, anonymization, public status mapping tested | Pending | |

## Privacy & data

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| P1 | App never exposes exact public user location (audited) | Pending | |
| P2 | No public single-person presence indicators; aggregates only, below-threshold suppressed | Pending | |
| P3 | Check-in visibility defaults to private | Pending | |
| P4 | Demo data clearly distinguished from real data (flag + UI label) | Pending | |
| P5 | No secrets hardcoded; `.env.example` only | Pending | |

## Project health

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| H1 | `npm install` from clean clone succeeds | Pending | |
| H2 | `npm run typecheck` passes (all workspaces) | Pending | |
| H3 | `npm run lint` passes | Pending | |
| H4 | `npm run test` passes (scoring, decay, passport, privacy) | Pending | |
| H5 | `npm run build:admin` succeeds | Pending | |
| H6 | Mobile bundles (`expo export`) without missing-import crashes | Pending | |
| H7 | Seed data loads and is all demo-flagged (tested) | Pending | |
| H8 | Documented run commands work (RUNBOOK.md) | Pending | |

## UX quality bar

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| X1 | Arabic-first UI with RTL layout; English fallback wired through i18n | Pending | |
| X2 | Status states use color + icon + label (not color alone) | Pending | |
| X3 | The 60-second demo loop works: open → see what's alive → venue → report/check-in → stamp → share → admin sees aggregates | Pending | |
| X4 | Not a generic directory: "worth going now" signal, live decay, passport loop are the core of every screen | Pending | |
