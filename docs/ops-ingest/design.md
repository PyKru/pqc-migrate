# Continuous Ingest — Design

**Self-check:** **NOT APPROVED** — tip honesty land (docs sync); store IR disposition **PASS** ([`independent-review.md`](./independent-review.md)). Do not emit `CONTINUOUS_INGESTION_READY`.

## Adapters

| Kind | Intent |
|---|---|
| `scheduled-poll` | Operator/cron invokes a cycle against a feed directory |
| `webhook-batch` | External webhook delivers a batch of local artifact paths |
| `manual-feed` | Explicit operator feed list (tests / dry-run) |

All adapters share one API: `runContinuousIngestCycle(store, repoRoot, input)`.

## Mandatory reconcile coupling

1. Require `reconcile_operator` or `research_reviewer` via `CriAuthContext`
2. Require exact `authorizeContinuousIngest=YES_CONTINUOUS_INGEST`
3. Ingest each feed item through `ingestResearchSource` (quarantined)
4. Run `runOperationalReconciliation` before treating the cycle as successful
5. Fail closed if reconcile throws or does not `COMPLETED`

Setting `requireReconcile=false` is allowed only for non-authoritative diagnostics; the result marks `reconcileOutcome=skipped_unauthorized` and never claims readiness.

## Provenance & digests

- Content digests come from existing ingest integrity path
- Cycle returns per-item digests + optional reconcile run id
- Product evidence digest is locked in `docs/evidence/cri/continuous-ingest-product.json`

## Explicit non-claims

See `CONTINUOUS_INGEST_NON_CLAIMS` in `cri/continuous-ingest.ts`. Notably:

- **not** `CONTINUOUS_INGESTION_READY`
- **not** auto trust elevation from ingest alone
- **not** Phase 3 / BENCH / CRI-03…05 product authorization
