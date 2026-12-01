# CRI-ENGINEERING-16 — Independent Adversarial Review of Operational Reconciliation

| Field | Value |
|---|---|
| Assignment | `CRI-ENG-16` / `CRI-ENGINEERING-16` |
| Mode | **Independent review only** — no capability / product-code changes |
| Implementation target | **`944612e66ba69ae9fc86ec8150266f7699b35a7b`** |
| Documentation lineage | `f841e44d39a23a435a00c522612a1ee4a96a32c8` |
| Schema | **`cri-srm-1.6.0`** |
| Subject | ENG-15 operational reconciliation & stale-impact visibility |
| Status | **`CRI_OPERATIONAL_RECONCILIATION_INDEPENDENT_REVIEW_COMPLETE`** |

## Overall verdict: **`VERIFIED_WITH_LIMITATIONS`**

ENG-15’s freshness overlay, reconciliation runs/watermarks, operator role gates, and CLI/API/export surfaces **correctly establish scoped freshness**, **invalidate stale ACTIVE impacts before they can be represented as current**, **refuse incomplete/failed watermark advances**, and **protect reconciliation history** under independent adversarial probes. Prior ENG-11/12/13 and F-H1/F-H2/L-FA1/L-CX1 invariants remain intact.

**Not issued:** unrestricted PASS · enterprise certification · continuous-ingestion readiness · Phase 3 / CRI-00 progress · self-closure beyond this independent verdict.

---

## 0. Scope lock

| Check | Result |
|---|---|
| HEAD capability reviewed | `944612e66ba69ae9fc86ec8150266f7699b35a7b` |
| Docs lineage | `f841e44` (hash note only; no logic delta) |
| Schema | `cri-srm-1.6.0` / slice `CRI-ENGINEERING-15` |
| Worktree | `/tmp/cri-eng16-target-944612e` |
| Probe harness | `/tmp/cri-eng16-independent-probes.ts` (outside product tree) |
| Probe evidence | `/cursor/stores/bc-0cb86bf3-7e2a-4671-bb84-a1b911b4461d/internal/cri-engineering-16-probe-results.json` |
| Product code edited this assignment | **No** |
| Historical assurance reports modified | **No** |

Implementer suites were re-executed separately and are **not** substituted for independent probes.

| Suite @ `944612e` | Result |
|---|---|
| Independent probes | **48 PASS · 0 FAIL · 1 LIMITATION** (49) |
| `npm run test:cri` | **97/97 PASS** |
| `npm run test:cvr:all` | **144/144 PASS** |

---

## 1. Freshness watermark integrity

| ID | Scenario | Result |
|---|---|---|
| IR-WM-01 | Failed run (`injectFailure: after_lock`) | **PASS** — status `FAILED`; watermarks unchanged |
| IR-WM-02 | Partial/incomplete scope | **PASS** — `INCOMPLETE`; watermark not advanced |
| IR-WM-03 | Interrupted (lock held) | **PASS** — `authoritativeCurrent=false` |
| IR-WM-04 | Successful complete run | **PASS** — watermark advanced for scope |
| IR-WM-05 | Stale-run replay | **PASS** — `refuseReplayReconciliationRun` blocks restore |
| IR-WM-06 | Out-of-order / newer sequence | **PASS** — newer sequence owns watermark |
| IR-WM-07 | Watermark bound to observed claim digest | **PASS** |

**Matrix:** failed/incomplete/interrupted → no authoritative watermark advance. Replay cannot restore superseded confirmations.

---

## 2. Scope and dependency completeness

| ID | Scenario | Result |
|---|---|---|
| IR-SC-01 | Reconcile one asset in multi-asset claim | **PASS** — scoped asset `RECONCILED` |
| IR-SC-02 | Sibling asset same claim | **PASS** — remains `RECONCILIATION_REQUIRED` |
| IR-SC-03 | Unrelated claim/asset | **PASS** — not represented as reconciled |
| IR-SC-04 | Shared-claim OOB drift | **PASS** — `KNOWN_STALE` |
| IR-SC-05 | Shared claim heal | **PASS** — both dependent assets INVALIDATED |
| IR-SC-06 | Unrelated impact preserved | **PASS** — stays ACTIVE |
| IR-SC-07 | Missing claim | **PASS** — `UNKNOWN` (not CURRENT) |
| IR-SC-08 | Change while lock held | **PASS** — `RECONCILIATION_IN_PROGRESS` / not `RECONCILED` |

Absence of mutation events never labeled current (IR-BASE-02).

---

## 3. Authorization and trust boundaries

| ID | Scenario | Result |
|---|---|---|
| IR-AUTH-01 | Unauthenticated `correctClaimContent` | **PASS** — `AUTHORIZATION_DENIED` |
| IR-AUTH-02 | `reconcile_operator` claim mutation | **PASS** — denied (no escalation) |
| IR-AUTH-03 | Unauthenticated reconcile | **PASS** — denied |
| IR-AUTH-04 | Actor recorded on run | **PASS** |
| IR-AUTH-05 | History rewrite (reviewer) | **PASS** — append-only refused |
| IR-AUTH-06 | Identity substitution w/o authorize token | **PASS** — denied |
| IR-AUTH-07 | CLI correct-claim as operator | **PASS** — denied |
| IR-AUTH-08 | CLI reconcile as operator | **PASS** |
| IR-AUTH-09 | Export `historyProtected` | **PASS** |

Operator privileges do **not** grant authority to modify research claims or historical assurance verdicts.

---

## 4. Concurrency and recovery

| ID | Scenario | Result |
|---|---|---|
| IR-CC-01 | Overlapping concurrent (lock held) | **PASS** — `LIFECYCLE_VIOLATION` |
| IR-CC-02 | Disjoint scopes | **PASS** — separate watermarks |
| IR-CC-03 | Failure at lock persistence boundary | **PASS** — no watermark; lock cleared |
| IR-CC-04 | Retry after failure | **PASS** — freshness established |
| IR-CC-05 | Duplicate run idempotent | **PASS** |
| IR-CC-06 | Stale completion/replay | **PASS** — blocked |
| IR-CC-07 | Process restart (reload store) | **PASS** — history + watermark preserved |

**Limitation (L-OPS-03):** true OS-level parallel multi-writer processes were not probed; in-process exclusive lock + sequential disjoint scopes were.

---

## 5. Operator-facing correctness

| ID | Scenario | Result |
|---|---|---|
| IR-OPS-01 | API / `cri status` / `reconcile-status` agree pre-reconcile | **PASS** — not current |
| IR-OPS-02 | ACTIVE row `current=false` until RECONCILED | **PASS** |
| IR-OPS-03 | Stale list API/CLI | **PASS** |
| IR-OPS-04 | CLI show / report / API export status agree | **PASS** |
| IR-OPS-05 | Human/machine agreement flag | **PASS** |
| IR-OPS-06 | Invalidated visible awaiting reassessment | **PASS** |
| IR-OPS-07 | Incomplete ≠ successful complete | **PASS** — watermark absent; summary not COMPLETED |
| IR-OPS-08 | PENDING/IN_PROGRESS lock | **PASS** — not current |

Semantics exercised: `RECONCILED`, `KNOWN_STALE`, `RECONCILIATION_REQUIRED`, `UNKNOWN`, `INCOMPLETE`/`FAILED`, in-progress/pending via lock, `AWAITING_REASSESSMENT`.

---

## 6. Regression preservation

| ID | Invariant | Result |
|---|---|---|
| IR-RG-01 | ENG-11 CONFIRMED path | **PASS** |
| IR-RG-02 | F-H2 quarantine ≠ CONFIRMED | **PASS** (`QUARANTINED_EVIDENCE`) |
| IR-RG-03 | ENG-12/13 M-IMPACT-01 mutation invalidation | **PASS** |
| IR-RG-04 | Reassessment; historical INVALIDATED retained | **PASS** |
| IR-RG-05 | F-H1 integrity failure detect | **PASS** (`tamperStoredArtifact`) |
| IR-RG-06 | L-FA1 foundation consistency surface | **PASS** |
| IR-RG-07 | L-CX1 complexity/comparability surface | **PASS** |
| IR-RG-08 | L-MUT-01 presentation non-invalidation | **LIMITATION** (by design) |

CVR full suite green (144/144) — trust-boundary lineage preserved at regression level.

---

## 7. Findings by severity

### Closed / verified

ENG-15 operational reconciliation MVP gates (watermark integrity, scoped freshness, auth boundaries, concurrency lock, operator truthfulness) **hold** under independent probes at `944612e`.

### Low / limitations

**L-OPS-01 — No scheduled daemon**  
Reconcile remains operator-invoked. By design, no mutation event ≠ current.

**L-OPS-02 — Cooperative single-process lock**  
`reconciliationLock` is in-store cooperative; multi-writer hosts need external locking (ENG-15 documented).

**L-OPS-03 — Parallel multi-writer not OS-probed**  
Independent review covered in-process lock refusal + sequential disjoint scopes; not multi-process races.

**L-MUT-01 — Title/summary presentation**  
Cosmetic fields can narrate science without invalidation; consumers must not treat them as authority (IR-RG-08).

**L-MUT-02 residual**  
Out-of-band edits remain stale until reconcile observes them — MVP makes this **visible and healable**, not impossible. Consistent with ENG-14 next-gap framing.

### Medium / High

**None opened** by this review.

---

## 8. Explicit operational limitations

- Not a continuous ingestion system.
- Not an enterprise capacity/SLA certification.
- `authoritativeCurrent` is scope-sensitive; partial reconciles must not be over-read.
- Inventory binding is an optional digest string, not a full inventory snapshot store (ENG-15 L-OPS-03).

---

## 9. Historical assurance preservation

| Item | Status |
|---|---|
| ENG-11 / ENG-13 independent reviews | Untouched |
| ENG-14 assessment | Untouched |
| CRI-00 external hold | Untouched |
| Phase 3 / CRI-03/04/05 | Unauthorized / untouched |
| Assurance verdict documents | Not modified |
| Product capability code this assignment | **Unchanged** |

---

## 10. Verdict rationale

| Option | Application |
|---|---|
| **`VERIFIED_WITH_LIMITATIONS`** | **Selected.** Zero failing independent probes; residuals are operational/design limitations, non-overturning. |
| `REMEDIATION_REQUIRED` | Not selected — no failing probe against `944612e`. |
| `INSUFFICIENT_EVIDENCE` | Not selected — worktree pin + 49 probes + CRI/CVR suites provide adequate evidence. |

---

## Completion

**`CRI_OPERATIONAL_RECONCILIATION_INDEPENDENT_REVIEW_COMPLETE`**

Stop. No further capability expansion in this assignment.
