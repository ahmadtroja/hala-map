# ASSUMPTIONS.md — Wain / وين MVP

All assumptions made while building the MVP. Anything here can be revisited with real product/legal/partner input.

## Product

1. **Name:** "Wain / وين" is a temporary working name; repo stays `hala-map`. No trademark check performed.
2. **Market:** Riyadh-only. All seed content is Riyadh. City selector shows other Saudi cities as "coming soon" (قريباً).
3. **Peak use case:** evening discovery (after ~7 PM). The "Tonight / الليلة" tab is the default landing tab.
4. **Language:** Arabic (Saudi tone) is the default; English is a full fallback. `ar` is the default locale.
5. **Seed data is 100% demo.** The 25 seeded venues use real Riyadh *districts* and plausible-but-generic venue archetypes (e.g. "سبيشلتي كوفي — حي العليا"). No real business names are claimed, no real crowd levels are asserted, and every record carries `is_demo: true` and is labeled "بيانات تجريبية / Demo data" in both UIs. No residential locations.
6. **"Nightlife-style legal entertainment"** is interpreted as licensed entertainment (Riyadh Season-style events, entertainment districts, late-night cafés/lounges). No content that violates Saudi regulations.
7. **Rewards** are placeholders (description + status only). No real redemption, coupons, or partner commitments.
8. **Friend planning** uses share links + votes only (viral loop), no chat, per the brief.
9. **Share cards** are rendered as in-app preview components (story-ratio 9:16 layout) with a payload generator in shared code. Actual PNG export/native share sheet is post-MVP.

## Technical

10. **Monorepo:** npm workspaces (Node 22 / npm 10 available in env). No turborepo/nx — unnecessary dependency for this size.
11. **No live database.** No Supabase credentials were provided, so:
    - Both apps run on a **typed in-memory mock data layer** (`packages/shared/src/db`) seeded with demo data. It mimics the future service boundary (async methods) so it can be swapped for a Supabase client.
    - Real schema ships as SQL in `/supabase/migrations` with **PostGIS-compatible** location columns (`latitude`/`longitude` numeric now, `geography(Point,4326)` column included but nullable, plus an index draft) and **RLS policy drafts** in `/supabase/policies`.
    - `.env.example` lists `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Apps must not crash when these are absent (mock mode is the default).
12. **Map:** MVP renders a **stylized Riyadh live map** (venues projected from lat/lng onto a canvas with district labels) rather than `react-native-maps` / Google Maps. Reasons: zero native config, zero API keys, runs in Expo Go and `expo export` cleanly. Swapping in a real map SDK is a documented next task; venue records already carry real-format coordinates.
13. **Navigation:** custom lightweight tab/stack state in the mobile app instead of react-navigation (fewer deps, trivially typecheckable, adequate for 5 tabs + modals). Admin uses Next.js App Router.
14. **Auth is a placeholder:** phone/email/social buttons exist in onboarding but resolve to a local demo session (`demo user`). No OTP is sent. Documented in RUNBOOK.
15. **Verification methods** for stamps (GPS proximity, QR, venue code, admin manual) are implemented as an enum + eligibility function with placeholder validators; QR/GPS hardware flows are stubbed.
16. **Analytics** go to an in-memory/console sink behind an `AnalyticsClient` interface; event names are the contract. No third-party SDK.
17. **Photos:** placeholder image slots only; no upload pipeline (moderation queue works on notes/flags).
18. **Time:** scoring uses injected `now: Date` for testability. Report half-life default **90 minutes** (evening signals go stale fast); reports older than 6h contribute ~0.
19. **Privacy thresholds:** minimum **3 distinct signals within the decay window** before any public crowd/heat display (below that → "Unknown / غير معروف"). Check-ins default to `private`. Public check-ins expose only aggregate counts, never identity or exact coordinates. Chosen as a sane MVP default, needs legal review (see PRIVACY_NOTES.md).
20. **Trusted scouts:** `scout_score` 0–100; reports weighted 1.0 + scout_score/100 (max 2×). Venue-confirmed status updates get weight 2.5×.
21. **Expo SDK:** whatever `create-expo-app` blank-typescript template resolves at build time (pinned in lockfile). `expo export --platform web` is the CI-checkable "build" gate; native builds (EAS) are out of scope.
22. **Testing framework:** Vitest (fast, zero-config TS). Tests live in `packages/shared` where all pure logic lives, per the brief's test list.
23. **Lint:** ESLint via Next.js defaults for admin; shared + mobile rely on `tsc --strict` + Expo defaults. A root `npm run lint` runs what exists.
24. **IDs:** string UUIDs generated with a tiny local helper (no uuid dependency).
25. **Currency of copy:** Saudi Arabic copy provided in the brief is used verbatim where applicable.
