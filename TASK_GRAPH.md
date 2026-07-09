# TASK_GRAPH.md — Workstream dependencies

```
A. Product/UX docs ─────────────┐
                                ├──► C. Mobile app (apps/mobile) ──┐
B. Architecture & data ──┐      │                                  │
                         ├──► D. Shared core (packages/shared,     ├──► G. QA / verification gates ──► Final docs, commit, push
                         │      supabase SQL, tests)               │
                         │                                         │
                         └──────┼──► E. Admin app (apps/admin) ────┤
                                │                                  │
                                └──► F. Privacy audit ─────────────┘
A ────► H. Growth/VC docs (docs/) ─────────────────────────────────┘  (no code dependency)
```

## Phases

### Phase 0 — Foundation (sequential; blocking everything)
1. Planning docs: EXECUTION_PLAN, TASK_GRAPH, ASSUMPTIONS, ACCEPTANCE_CRITERIA. *(A, B)*
2. Monorepo scaffold: root package.json (workspaces), tsconfig base, .gitignore, .env.example. *(B)*
3. `packages/shared`: types → i18n → analytics → scoring + decay → passport → privacy → seed data → mock data layer → unit tests. *(D)*
4. `supabase/`: migration SQL (PostGIS-compatible columns), RLS policy drafts, seed SQL. *(B, D, F)*
5. Gate: `npm run test` + `npm run typecheck` green for shared **before** Phase 1 starts.

### Phase 1 — Parallel build (3 concurrent sub-agents, disjoint paths)
- **C. Mobile agent** → `apps/mobile` only. Consumes `@wain/shared`. Builds all screens/tabs.
- **E. Admin agent** → `apps/admin` only. Consumes `@wain/shared`. Builds admin + venue dashboard.
- **H. Growth agent** → `docs/` + LAUNCH_PLAN.md + INVESTOR_READINESS.md only. No code.

No file overlap between agents ⇒ no merge conflicts.

### Phase 2 — Hardening (sequential)
1. **F. Privacy audit**: verify defaults (private check-ins, aggregation threshold, no exact coords in public payloads), write PRIVACY_NOTES.md.
2. **G. Verification**: install → typecheck → lint → test → build:admin → build:mobile → secret scan → seed-load test. Fix loop until green or documented blocker.
3. Final docs: SUMMARY.md, RUNBOOK.md, ACCEPTANCE_CRITERIA marks with evidence.
4. Commit + push to `claude/wain-saudi-discovery-mvp-bufvzq`.

## Critical path
Phase 0 shared package → mobile app → verification. Admin and docs hang off the same shared package in parallel.
