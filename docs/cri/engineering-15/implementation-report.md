# CRI-ENG-15 Implementation Report

| Field | Value |
|---|---|
| Assignment | `CRI-ENG-15` |
| Mode | Implementation within existing CRI-01/02 authorization |
| Schema | **`cri-srm-1.6.0`** (from `cri-srm-1.5.0`) |
| Engineering slice | `CRI-ENGINEERING-15` |
| Primary limitation addressed | **L-MUT-02** (ops layer) — out-of-band edits require reconciliation |
| Completion status | **`CRI_OPERATIONAL_RECONCILIATION_MVP_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW`** |

## 1. Design summary

Freshness is an **operational overlay**. Impact `RecordLifecycle` (`ACTIVE` / `INVALIDATED` / …) is unchanged as the scientific conclusion state machine.

| Freshness state | Meaning |
|---|---|
| `RECONCILED` | Scope successfully checked; watermark covers observed claim digests |
| `KNOWN_STALE` | Detectable claim-content drift vs bound impact digest |
| `RECONCILIATION_REQUIRED` | Freshness not established (no watermark) — **not** current |
| `RECONCILIATION_IN_PROGRESS` | Lock held |
| `RECONCILIATION_FAILED` / `INCOMPLETE` | Run did not advance watermark |
| `AWAITING_REASSESSMENT` | Impact INVALIDATED; confirmation requires `reassess` |
| `UNKNOWN` | Cannot establish freshness (e.g. missing claim) |

**Rule:** Absence of mutation events is never treated as proof of currency.

## 2. Reconciliation lifecycle

Each `ReconciliationRun` records: id, start/completion, actor, scope, observed claim digests/versions, inventory digest boundary, changes detected, invalidated impacts, reassessment requirements, errors/skips, incomplete flag, sequence, outcome digest.

Watermark advances **only** on `COMPLETED` && `!incomplete`. Failed/incomplete/interrupted runs preserve history and leave prior watermark untouched.

Concurrency: exclusive `reconciliationLock`; newer sequence wins; stale replay refused.

## 3. API / CLI

| Surface | Purpose |
|---|---|
| `runOperationalReconciliation` | Bounded reconcile + heal + watermark |
| `inspectReconciliationStatus` | Store freshness / `authoritativeCurrent` |
| `listStaleOrUnknownImpacts` / `listAwaitingReassessment` | Operator lists |
| `getReconciliationRun` / `exportReconciliationReport` | Inspect + export |
| `refuseReplayReconciliationRun` | Block restoring superseded conclusions |
| `attemptRewriteReconciliationHistory` | Always denied (append-only) |
| `cri reconcile-impact --role reconcile_operator` | Run reconcile |
| `cri reconcile-status` / `reconcile-stale` / `reconcile-show` / `reconcile-awaiting` / `reconcile-report` | Inspect |
| `cri status` | Includes freshness block; `current` only if `RECONCILED` |
| `cri correct-claim` | Requires `--role research_reviewer --authorize YES_RESEARCH_MUTATION` |

Reconcile operators **cannot** mutate claims or rewrite history. Research reviewers can mutate claims with explicit authorize; history rewrite still refused.

## 4. Security

- Role gate: `reconcile_operator` vs `research_reviewer`.
- Actor recorded on runs and claim-correction history when provided.
- Reconciliation history `historyProtected`; silent rewrite denied for all roles.
- Scope claim ids validated; heal still fail-closed via ENG-12 `reconcileStaleImpactAgainstClaims`.
- F-H1 / F-H2 / L-FA1 / L-CX1 / M-IMPACT-01 protections preserved (regressions green).

## 5. Tests

| Suite | Result |
|---|---|
| `npm run test:cri` | **97/97 PASS** (includes ENG-15 adversarial 14+ scenarios) |
| `npm run test:cvr:all` | **144/144 PASS** |

Adversarial coverage: OOB edit discovery; dependent invalidate; unrelated preserved; failed run no watermark; partial incomplete; idempotent repeat; concurrent lock; reassessment gate; replay refused; missing→UNKNOWN; human/machine agreement; unauthorized denied; scoped freshness; historical inspectability; FP (presentation) / FN (drift) / recovery.

## 6. Limitations (not self-closed)

| ID | Limitation |
|---|---|
| L-OPS-01 | No scheduled daemon — operators must invoke reconcile |
| L-OPS-02 | File-store lock is cooperative (single-process); multi-writer hosts need external locking |
| L-OPS-03 | Inventory version binding is optional digest string — not a full inventory snapshot store |
| L-MUT-01 | Title/summary still presentation-only (by design) |
| L-MUT-02 | Residual: OOB edits remain stale until reconcile runs — MVP makes this visible, not impossible |

## 7. Explicit non-claims

- Not unqualified enterprise ready
- No continuous ingestion
- No Phase 3 / CRI-00 progress
- No automatic cryptographic migration
- Does **not** self-certify MVP — independent review required

## 8. Commit

Recorded at publish time in git history on `main` (this ENG-15 implementation commit).
