# EXECUTION_PLAN.md — Wain / وين MVP

> Working name in this repo: **Wain (وين)** — repo is `hala-map`; product name is a placeholder.

## 1. Repo findings

- Repo was empty except `README.md` ("Hala Map — event heat map app with passport-style check-ins, built with React Native + Expo").
- No existing stack, no constraints to adapt to → we build the recommended stack from scratch.
- Environment: Node 22, npm 10 (npm workspaces used for the monorepo), outbound network via proxy, no live Supabase credentials provided.

## 2. Target architecture

```
/apps/mobile        Expo + React Native + TypeScript (Arabic-first, RTL)
/apps/admin         Next.js + TypeScript (admin + venue dashboard placeholder)
/packages/shared    Types, scoring, passport, privacy, analytics, i18n, seed data, mock data layer
/packages/config    Shared tsconfig base
/supabase           SQL migrations (PostGIS-compatible), RLS policy drafts, seed SQL
/docs               Product/UX, launch, investor, privacy docs
/scripts            Verification helpers
```

Key technical decisions (full rationale in `ASSUMPTIONS.md`):

- **Monorepo:** npm workspaces (no extra tooling dependency).
- **Data layer:** no live Supabase credentials exist, so both apps run on a **typed in-memory mock data layer** in `packages/shared`, seeded with clearly-labeled demo data. The Supabase schema + RLS drafts are shipped in `/supabase` so the mock layer can be swapped for the real client later. `.env.example` documents the required variables.
- **Map:** MVP uses a **stylized live map** (lat/lng projected onto a Riyadh canvas with district clustering) instead of `react-native-maps`, so the app runs in Expo Go with zero native config and zero API keys. Swapping to a real map SDK is a documented post-MVP task.
- **Navigation:** lightweight in-app tab/stack state (no react-navigation dependency) — 5 tabs + modal screens, deliberate MVP simplicity.
- **Tests:** Vitest in `packages/shared` covering scoring, decay, passport, privacy thresholds.
- **Analytics:** provider-agnostic abstraction (`AnalyticsClient` interface + console/in-memory implementations) with the 14 required event names as typed constants.

## 3. Workstreams (dynamic workflow)

| ID | Agent | Scope | Depends on |
|----|-------|-------|-----------|
| A | Product & UX | Journeys, screen list, MVP boundary, UX acceptance criteria (docs) | — |
| B | Architecture & data | Schema, models, scoring spec, privacy aggregation rules, service boundaries | A (light) |
| C | Mobile frontend | Onboarding, Tonight, Map, Venue, Report, Check-in, Passport, Plans, Share cards, Profile | B (shared pkg) |
| D | Backend/services | Shared package: scoring, decay, passport, check-in, privacy, analytics, mock DB, Supabase SQL | B |
| E | Admin dashboard | Admin views, venue mgmt, moderation, campaigns, analytics, venue dashboard placeholder | B (shared pkg) |
| F | Privacy/security | Audit location/check-in handling, thresholds, RLS drafts, PRIVACY_NOTES.md | D |
| G | QA/verification | Tests green, typecheck, lint, builds; feed failures back | C, D, E |
| H | Growth/VC-readiness | LAUNCH_PLAN.md, INVESTOR_READINESS.md, metrics map | A |

Execution order (see `TASK_GRAPH.md`):

1. **Phase 0 (sequential, this session):** planning docs, monorepo scaffold, `packages/shared` core logic + tests, Supabase SQL. (Workstreams A+B+D core — these are load-bearing and everything depends on them, so they are built in one coherent context.)
2. **Phase 1 (parallel sub-agents):** C (mobile app), E (admin app), H (growth docs) run concurrently on disjoint paths (`apps/mobile`, `apps/admin`, `docs/`).
3. **Phase 2 (sequential):** F privacy audit, G verification gates (install → typecheck → lint → test → build), fix loop, final docs (SUMMARY, RUNBOOK, ACCEPTANCE update), commit & push.

## 4. Verification gates

| Gate | Command | Applies to |
|------|---------|-----------|
| Install | `npm install` | root |
| Typecheck | `npm run typecheck` | all workspaces |
| Lint | `npm run lint` | admin (+ shared via tsc strict) |
| Unit tests | `npm run test` | shared (scoring, decay, passport, privacy) |
| Admin build | `npm run build:admin` | apps/admin |
| Mobile export | `npm run build:mobile` (expo export) | apps/mobile |
| Seed loads | test asserting seed data parses + all demo-flagged | shared |
| No secrets | grep gate in `scripts/check-secrets.sh` | repo |

Loop per task: **Plan → Implement → Verify → Fix → Re-verify → Document.** Failures are documented in `SUMMARY.md`, never hidden.

## 5. Out of scope (non-goals)

Ticketing, payments, real loyalty redemption, chat, exact friend tracking, fraud detection, creator marketplace, nationwide coverage, government integrations, scraping, AI-generated crowd claims, real map SDK, push notifications, real auth providers (placeholder only).
