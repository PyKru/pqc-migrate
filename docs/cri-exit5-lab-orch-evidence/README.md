# CRI-EXIT5-LAB-ORCH-EVIDENCE-01

| Field | Value |
|---|---|
| Mission | Integrated lab orchestrator / recovery honesty evidence |
| Posture | **Exit 5 Not Met** · **Exit 6 Not Met** · all-six Met **false** |
| Base | post-#162 `main` |
| Delivery | One narrow PR — never self-merge |
| Claim seals | `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` remain hard-false |

## Not Met banner

This pack **does not** claim Exit 5 Met, Exit 6 Met, or production orchestration closed.  
It raises **reviewable lab evidence density** for Exit 5 criteria E5-1…E5-6 under existing authorization. Formal R5 mig-validation / Met seal remains **grant-dependent**.

**Exit-6 honesty (CRI-EXIT6-LAB-CADENCE-HONESTY-01):** lab reassess cadence ≠ org operational soak — CI-green lab reassess / Exit-5 lab orch loops are **not** org ops soak evidence and do **not** imply Exit 6 Met.

**CLI exact-token densification (CRI-AUTHZ-MUTATE-EDGE-DENSITY-01):** `--authorize YES` maps to exact `authorizeToken: "YES"` on mutate CLI bridges — still **Exit 6 Not Met** (authz parity ≠ ops soak).

**Tip honesty regression floor (CRI-HONESTY-REGRESSION-FLOOR-01):** maturity verifier pins CLI mutate helper presence, Exit-5 lab pack soak-invent cleanliness, and RSA-urgency banner honesty — still **Exit 5/6 Not Met**.

## What this is vs is not

| Surface | Role |
|---|---|
| This pack (lab orch scenario + verifier locks) | Integrated dry-run orch + auth refuse + rollback/recovery + gap/cutover honesty |
| `migration/assurance` / `test:assurance*` | Local-first **single-op** durable evidence — not Exit 5 Met; not fleet |
| `demo:migration-readiness` | Partner demo path — not Exit 5 Met |
| SoftHSM / LocalStack green | **≠** hardware custody · **≠** Exit 6 |

## Evidence map (E5-1…E6)

| ID | Criterion | Evidence in this pack |
|---|---|---|
| E5-1 | Lab orchestrator stages on synthetic fixtures | `tests/integration/exit5-lab-orch-evidence.test.ts` dry-run advance → completed |
| E5-2 | Authorize-gated mutate refuse | Same file — unauthorized non-dry-run throws |
| E5-3 | Rollback / recovery checkpoint | `rollbackOrchestrator` + `recoverInterruptedOrchestrator` |
| E5-4 | Validation / KAT floor | Retained via `npm run test:gate:pqc` (CI `gate-pqc-correctness`) — not weakened |
| E5-5 | `closesProductionOrchestrationGap === false` | Scenario + `exit5-orch-gap-open` / `exit5-orch-cutover-flags-false` verifier checks |
| E5-6 | Reject auto-replace + fleet-cutover invent | `exit5-auto-replace-forbidden` · `exit5-fleet-cutover-invent-reject` |
| Exit 6 non-claim | SoftHSM≠hardware | `exit6-softhsm-ne-hardware` (rank-4 cheap honesty) |
| Exit 6 non-claim | Lab cadence ≠ org ops soak | `exit6-lab-cadence-ne-ops-soak` (G6-07 densification; Not Met) |

## Test commands

```bash
npm run test:exit5-lab-orch
npm run test:enterprise-transform
npm run test:gate:pqc
```

## Holds preserved

SoftHSM ≠ hardware · JWKS Phase 3 STOPPED · invent stream CLOSED · ADR 0002 A/B non-merge · no READY seal · no remotes/live cloud/K8s · never export secrets · auto prod replace FORBIDDEN · never self-merge · no SSO/K8s/dashboard theater as Exit 5/6 evidence.

## Review

See [REVIEW_MAP.md](./REVIEW_MAP.md).
