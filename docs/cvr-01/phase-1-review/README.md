# CVR-01 Phase 1 — Code-level review pack

**Purpose:** Materials for reviewing the reported Phase 1 implementation (not Phase 2 authorization).  
**Implementation commit:** `85eb1cf` (`85eb1cfa34ec774e759d2534c40bda7c8122d4a0`)  
**Docs pin:** `d9d1631`  
**Status claimed by implementer:** `PHASE_1_IMPLEMENTATION_COMPLETE_READY_FOR_REVIEW`  
**Independent verification:** not claimed  

Phase 2 remains **gated** until this review completes.

---

## Artifacts in this pack

| Artifact | Path |
|---|---|
| Domain model | [`../domain-model.md`](../domain-model.md) |
| State machine | [`../case-state-machine.md`](../case-state-machine.md) |
| Implementation report | [`../phase-1-implementation-report.md`](../phase-1-implementation-report.md) |
| Full implementation diff (vs Phase 0 tip `2f846e9`) | [`implementation.diff`](./implementation.diff) |
| Captured Phase 1 test + tsc output | [`test-output.txt`](./test-output.txt) |
| Honest invariants / gap notes for the five review areas | [`invariants-and-gaps.md`](./invariants-and-gaps.md) |

## Source tree (commit `85eb1cf`)

```
cvr/
  types.ts          — domain entities
  ids.ts            — stable IDs + canonical digests
  errors.ts         — CvrDomainError codes
  state-machine.ts  — allowed transitions
  history.ts        — append-only hash chain
  store.ts          — filesystem persistence
  service.ts        — CaseService API
  index.ts          — barrel
tests/unit/cvr/phase1-domain-lifecycle.test.ts
```

## Reproduce locally

```bash
git checkout 85eb1cf   # or tip containing Phase 1
npm run test:cvr:phase1
npx tsc --noEmit -p tsconfig.json
git diff 2f846e9..85eb1cf -- cvr/ tests/unit/cvr/
```

## Review focus (requested)

1. Hash-chain integrity and trust-anchor limits  
2. Filesystem persistence / P0.1 boundaries  
3. Exhaustive state-machine enforcement  
4. Identity and relationship integrity  
5. Separation from PASS-ADV-15 / INV-CUST / migration-assurance / E2E TB-REV  

See [`invariants-and-gaps.md`](./invariants-and-gaps.md) for an implementer self-assessment of what the code currently does and does **not** guarantee. This is not an independent verdict.
