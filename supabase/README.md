# Supabase setup (optional — the MVP runs on a mock data layer)

The MVP apps run entirely on a typed in-memory data layer seeded with demo
data (`packages/shared/src/db/mockDb.ts`). Use this directory when you're
ready to move to a live Postgres/Supabase project.

## Files

- `migrations/0001_init.sql` — full schema. PostGIS-compatible: lat/lng
  columns are plain doubles; a `geography(Point,4326)` column + GiST index are
  included commented-out for when the `postgis` extension is enabled.
- `policies/rls_drafts.sql` — Row Level Security **drafts**. Review against
  `PRIVACY_NOTES.md` before applying; raw check-ins must never get a public
  read policy.
- `seed/seed.sql` — small SQL mirror of the TypeScript demo seed.

## Local setup

```bash
npx supabase init          # if starting a fresh local project
npx supabase start         # local stack (Docker required)
psql "$DATABASE_URL" -f supabase/migrations/0001_init.sql
psql "$DATABASE_URL" -f supabase/policies/rls_drafts.sql   # after review
psql "$DATABASE_URL" -f supabase/seed/seed.sql
```

## Environment variables

Copy `.env.example` → `.env` and fill:

- `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` (mobile)
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (admin)
- `SUPABASE_SERVICE_ROLE_KEY` (admin server-side only — never in client code)

Apps do not crash when these are missing; they stay in mock mode.

## Swapping the data layer

`WainMockDb` methods are async and mirror the future service boundary.
Implement the same interface against `@supabase/supabase-js` and inject it
where `getDb()` is called today.
