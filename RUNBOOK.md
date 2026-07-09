# RUNBOOK.md — Wain / وين MVP

## Prerequisites

- Node.js ≥ 20 (built and verified on Node 22) and npm ≥ 10.
- No database, API keys, or environment variables are required — the MVP runs
  entirely on a typed in-memory mock data layer seeded with demo data.

## Install

```bash
git clone <repo> && cd hala-map
npm install
```

## Run the mobile app (Expo)

```bash
npm run start --workspace=@wain/mobile     # Expo dev server (QR for Expo Go)
npm run web --workspace=@wain/mobile       # run in the browser
npm run build:mobile                       # static web export (verification gate)
```

Notes:
- The app is Arabic-first with an in-app language toggle (Profile → اللغة).
- Everything runs against demo data; the demo session user is "زائر وين".
- The map is a stylized live map (no map SDK/API key needed). See
  ASSUMPTIONS.md #12 for the real-map swap plan.

## Run the admin dashboard (Next.js)

```bash
npm run dev --workspace=@wain/admin        # http://localhost:3000
npm run build:admin && npm run start --workspace=@wain/admin
```

Admin state is in-browser (mock DB); refreshing resets to seed. This is
expected for the demo.

## Tests & verification

```bash
npm run test           # shared unit tests (scoring, decay, passport, privacy, seed)
npm run typecheck      # all workspaces
npm run lint           # admin ESLint
npm run build:admin    # admin production build
npm run build:mobile   # expo web export
npm run check:secrets  # hardcoded-secret scan
npm run verify         # typecheck + lint + test + build:admin + check:secrets
```

## Configure Supabase (optional, post-MVP)

See `supabase/README.md`. Summary:

1. `cp .env.example .env` and fill the Supabase URL/keys.
2. Apply `supabase/migrations/0001_init.sql`.
3. Review PRIVACY_NOTES.md, then apply `supabase/policies/rls_drafts.sql`.
4. Seed with `supabase/seed/seed.sql`.
5. Implement the `WainMockDb` method surface against `@supabase/supabase-js`
   and inject it where `getDb()` is used.

Required variables (never commit real values):
`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`,
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY` (server-side only).

## Demo data

- 25 demo Riyadh venues (`packages/shared/src/seed/venues.ts`) — generic
  archetypes in real districts, all `is_demo: true`, labeled
  "بيانات تجريبية / Demo data" in both UIs.
- 7 demo passport campaigns incl. **جواز الرياض الليلي / Riyadh Night Passport**
  (8 stops, 6 required) and one intentionally-ended campaign to demo expiry.
- Demo live activity (reports/check-ins) is generated relative to app start so
  the map always looks like a live Thursday evening.
- Demo users: `usr_demo` (session user) + 3 scouts with different scout scores.

## Demo script (60 seconds)

1. Open mobile app → onboarding (ar) → Tonight tab: see what's alive now.
2. Open a hot venue (كافيه حطين) → worth-now score, crowd/queue/parking.
3. Submit a live report (one-tap levels) → score updates.
4. Check in (private by default) → collect a passport stamp → stamp celebration.
5. Passport tab → Riyadh Night Passport progress.
6. Plans tab → create a 3-venue plan → share link + voting.
7. Share card preview → story-format card.
8. Admin → dashboard KPIs, moderation queue (approve the note you submitted),
   venue live status, analytics event feed.
