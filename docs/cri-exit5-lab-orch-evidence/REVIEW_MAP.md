# Review map — CRI-EXIT5-LAB-ORCH-EVIDENCE-01

| Field | Value |
|---|---|
| Baseline SHA | `85a29de4e924532c56da231f01933f45b2936893` (post-#162 `main`) |
| Branch | `cursor/exit5-lab-orch-evidence-a8f6` |
| Tip SHA | **Authoritative:** Origin PR [#163](https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/163) head / `git rev-parse HEAD` (do not pin a lagged parent hash in-tree) |
| PR | [#163](https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/163) |
| Status | **Awaiting Coordinator IR** (never self-merge) |
| Exit 5 | **Not Met** |
| Exit 6 | **Not Met** |

## How to review (order)

1. **Honesty first** — Confirm README Not Met banner; verifier literals `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` remain `false`.
2. **Integrated scenario** — `tests/integration/exit5-lab-orch-evidence.test.ts` (dry-run → complete → rollback; auth refuse; interrupt recovery; gap/cutover flags false).
3. **Verifier extensions** — `core/security-assessment/maturity-exit-claims.ts` (`exit5-auto-replace-forbidden`, `exit5-orch-cutover-flags-false`, `exit5-fleet-cutover-invent-reject`, `exit5-lab-orch-scenario-present`, `exit6-softhsm-ne-hardware`, `exit6-lab-cadence-ne-ops-soak`, `exit6-ops-soak-docs-clean`, `authz-cli-mutate-helper-present`, `rsa-urgency-banner-honesty`).
4. **Non-theater** — Diff path ∩ {SSO, K8s deploy, dashboard rewrite, microservices} = ∅.
5. **Holds** — SoftHSM≠hardware · JWKS STOPPED · invent CLOSED · no remotes/live · Rank 11 auto-replace FORBIDDEN · lab cadence ≠ org ops soak (Exit 6 Not Met).

## File groups

| Group | Paths |
|---|---|
| Scenario | `tests/integration/exit5-lab-orch-evidence.test.ts` |
| Verifier | `core/security-assessment/maturity-exit-claims.ts`, `tests/unit/maturity-exit-claims.test.ts` |
| Docs | `docs/cri-exit5-lab-orch-evidence/**` |
| Scripts/CI | `package.json` (`test:exit5-lab-orch`), `.github/workflows/ci.yml` job `exit5-lab-orch` |

## Maturity posture (honest)

| Exit | Claim in this PR |
|---|---|
| 1–4 | Unchanged from #162 posture |
| 5 Lab validation/recovery | **Not Met** — integrated lab evidence density ↑; R5 Met grant absent |
| 6 Enterprise ops | **Not Met** — SoftHSM + lab-cadence≠ops-soak honesty cites; externally gated |

## Externally blocked / out of scope

R3 durable Model B · R4 org criticality · R5 formal Exit-5 Met pack · CRI-00 · remotes/live APIs · JWKS Phase 3 · invent reopen · SoftHSM=hardware · READY seals · A/B merge · auto prod replace · SSO/K8s/dashboard theater · closing `closesProductionOrchestrationGap`
