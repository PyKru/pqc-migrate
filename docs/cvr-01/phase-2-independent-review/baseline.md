# Baseline Integrity

| Item | Value |
|---|---|
| Reviewed commit (requested) | `dd24a62` |
| Reviewed commit (full) | `dd24a622756b2bbdb2fb732a41215f7818e05b39` |
| `git rev-parse HEAD` at review start | `dd24a622756b2bbdb2fb732a41215f7818e05b39` |
| Match | **Exact match** — no silent substitution |
| Branch | `main` |
| Worktree tracked changes | None (clean for production paths) |
| Untracked noise | Pre-existing `docs/evidence/external/reports/*.md` (not reviewed as Phase 2 code) |
| Package version | `0.1.0` |
| Node | `v22.23.4` |
| npm | `10.9.9` |
| OS | Linux 6.12.113+ x86_64 (glibc 2.39) |
| Filesystem | ext-like local workspace FS |
| Implementation status under review | `PHASE_2_IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION` |
| Phase 1 verdict (unchanged) | `PHASE_1_VERIFIED_WITH_LIMITATIONS` @ `50cbab6` |

## Commands recorded (non-exhaustive index)

See [test-results.md](./test-results.md) and [probes/probe-results.json](./probes/probe-results.json).

Primary:

```bash
git rev-parse HEAD
npm run test:cvr:phase2
npm run test:cvr:phase1
npm run test:cvr:all
npm run demo:cvr:phase2
npx tsx scripts/cvr-phase2-independent-review-probes.ts
npm run test:e2e-exp-01
npm run test:assurance:p0
npm run test:assurance:p0-1
npm run test:intelligence
npm run test:e2e-exposure-trust-boundary
npx vitest run tests/unit/discovery-engine/passive-network
npx vitest run tests/unit/intelligence/inv-cust-inventory-custody.test.ts
npm run test:cvr
```

Full monorepo `npm test` was **not** completed in this review window — recorded as not verified.
