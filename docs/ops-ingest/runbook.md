# Continuous Ingest — Operator Runbook

**Self-check:** **NOT APPROVED** — tip honesty land (docs sync); store IR disposition **PASS** ([`independent-review.md`](./independent-review.md)). Do not emit `CONTINUOUS_INGESTION_READY`.

## Preconditions

1. Request B **APPROVED** in `docs/ops-auth/authorization-request.md`
2. Store is local-first, single-writer preferred (ENG-17 cadence constraints retained)
3. Operator holds `reconcile_operator` or `research_reviewer` role
4. Feed artifacts are regular files under the repo root (no symlinks)

## Cycle (library)

```ts
import {
  AUTHORIZE_CONTINUOUS_INGEST,
  runContinuousIngestCycle,
} from "../cri"; // package path

const result = runContinuousIngestCycle(store, repoRoot, {
  auth: { role: "reconcile_operator", actorId: "ops-1" },
  authorizeContinuousIngest: AUTHORIZE_CONTINUOUS_INGEST,
  adapter: "manual-feed",
  feedItems: [{ artifactPath: "path/to/source.json", title: "example" }],
});
```

## Fail-closed behaviors

| Condition | Result |
|---|---|
| Missing / wrong authorize token | `AUTHORIZATION_DENIED` |
| Unauthenticated role | `AUTHORIZATION_DENIED` |
| Empty feed | `INVALID_ARGUMENT` |
| Reconcile throws / incomplete | Cycle refused (`LIFECYCLE_VIOLATION`) |
| Symlink / path escape artifact | `INGEST_REJECTED` (underlying ingest) |

## After a cycle

- Inspect `result.readinessClaim` — always `null`
- Do **not** advertise `CONTINUOUS_INGESTION_READY`
- Trust elevation remains an explicit separate reviewer action
- Independent Reviewer must re-check before any readiness claim

## Out of scope

- Production daemon deployment claims
- Multi-writer OS probing
- Auto-promotion of quarantined sources
- Phase 3 / BENCH workloads
