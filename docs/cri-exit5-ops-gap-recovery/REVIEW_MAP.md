# Review map — CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01

| Field | Value |
|---|---|
| Baseline SHA | `787afb0da05835f803d7753a6cf94a3a20d7c50d` (post-#202 TRANSFORM-04 `main`) |
| Branch | `cursor/exit5-ops-gap-recovery-floor-91aa` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` (do not pin a lagged parent hash in-tree) |
| Status | **Awaiting Coordinator IR** (never self-merge) |
| Exit 5 | **Not Met** |
| Exit 6 | **Not Met** |
| Orch gap | Remains **open** (`closesProductionOrchestrationGap === false`) |

## How to review (order)

1. **Honesty first** — Confirm Not Met banner; Met seals hard-false; SoftHSM ≠ hardware; gap remains open.
2. **Ops-gap tip floor** — `assertExit5OpsGapAnalysisHonestyFloor` + `docs/production-orchestration-gap-analysis.md` invent-clean.
3. **Lab recovery tip floor** — `assertExit5LabRecoveryHonestyFloor` (integrityOk drill + adversarial tamper / cutover invent).
4. **Prior floors retained** — lab orch · leaf cutover · Met seals · boundary/policy · authz · SoftHSM.
5. **Non-theater** — Diff path ∩ {SSO, K8s, dashboard, CBOM, SoftHSM=hardware, Met flip} = ∅.
6. **Merge** — Origin token not merge-scoped; human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge; no self-merge.

## File groups

| Group | Paths |
|---|---|
| Verifier | `core/security-assessment/maturity-exit-claims.ts`, `tests/unit/maturity-exit-claims.test.ts` |
| Recovery unit | `tests/unit/cri-transform/pqm-leaf-recovery-extract.test.ts` |
| Gap doc | `docs/production-orchestration-gap-analysis.md` |
| Mission / pack | `docs/engineering/missions/CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01.md`, `docs/cri-exit5-ops-gap-recovery/**` |

## Maturity posture (honest)

| Exit | Claim in this PR |
|---|---|
| 1–4 | Unchanged |
| 5 | **Not Met** — ops-gap + lab recovery honesty densify only |
| 6 | **Not Met** — SoftHSM≠hardware retained |

## Externally blocked / out of scope

Closing `closesProductionOrchestrationGap` · Exit 5/6 Met · SoftHSM=hardware · JWKS P3 · invent reopen · CBOM-EX-046 · remotes/live · SSO/K8s/dashboard · self-merge / operational auto-merge
