# CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01

| Field | Value |
|---|---|
| Mission | Tip-floor ops gap analysis + lab recovery honesty |
| Cycle | CYCLE-029 / CRCR-231 |
| Posture | **Exit 5 Not Met** · **Exit 6 Not Met** · all-six Met **false** |
| Base | post-#202 `main` @ `787afb0da05835f803d7753a6cf94a3a20d7c50d` |
| Delivery | One narrow PR — never self-merge |
| Claim seals | `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` remain hard-false |

## Not Met banner

This pack **does not** claim Exit 5 Met, Exit 6 Met, or that the production orchestration gap is closed.  
It densifies **reviewable honesty evidence**: invent-clean gap analysis (gap remains open) + lab recovery backup/restore `integrityOk` with `recoveryImpliesCutover === false`. SoftHSM ≠ hardware.

## What this is vs is not

| Surface | Role |
|---|---|
| Ops-gap tip floor | `docs/production-orchestration-gap-analysis.md` invent-clean + `closesProductionOrchestrationGap === false` |
| Lab recovery tip floor | Tempdir `backupRecoveryState` → `restoreRecoveryState` integrityOk; ≠ production recovery / fleet cutover |
| Lab orch evidence pack | Prior densification — retained; not weakened |
| SoftHSM green | **≠** hardware custody · **≠** Exit 6 Met |

## Evidence map

| ID | Criterion | Evidence |
|---|---|---|
| A1 | Ops-gap maturity check requires tip floor | `exit5-ops-gap-analysis-honesty` → `assertExit5OpsGapAnalysisHonestyFloor` |
| A2 | Recovery maturity check requires integrityOk + non-cutover | `exit5-lab-recovery-backup-integrity` → `assertExit5LabRecoveryHonestyFloor` |
| A3 | Adversarial fail-closed | Met/gap-closed invent · `recoveryImpliesCutover:true` · tampered digest |
| SoftHSM | SoftHSM ≠ hardware | Gap doc + SoftHSM tip floor retained |

## Test commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/cri-transform/pqm-leaf-recovery-extract.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-04
npm run diagnose:maturity-exit-claims
```

## Holds preserved

SoftHSM ≠ hardware · JWKS Phase 3 STOPPED · invent stream CLOSED · EXTERNAL_HOLDs preserved · no READY seal · no remotes/live · auto prod replace FORBIDDEN · never self-merge · CBOM paths untouched · orch gap SoT remains false.

## Review

See [REVIEW_MAP.md](./REVIEW_MAP.md).
