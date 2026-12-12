# Review map — CRI-ENTERPRISE-TRANSFORM-01

| Field | Value |
|---|---|
| Baseline SHA | `9990ab02635ca3cb14668506d535c505946788a2` |
| Branch | `feat/cri-enterprise-transformation` |
| Tip SHA | **Authoritative:** Origin PR [#162](https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/162) head / `git rev-parse HEAD` (do not pin a lagged parent hash in-tree) |
| IR-tested tip | `b4361537c957abcf06f18107b5398523f3d63630` |
| Hygiene tip | post-IR L-TSC + L-TIP-MAP-LAG close (see PR tip; product waves unchanged) |
| IR | **VERIFIED_WITH_LIMITATIONS** (blocking: none) @ IR-tested tip above |
| Verdict | store `docs/cri-enterprise-transform/ENTERPRISE-TRANSFORM-01-ir-verdict.md` |
| Status | **IR VERIFIED_WITH_LIMITATIONS — ready for human merge** (never self-merge) |

## How to review (order)

1. **Honesty first** — [REVIEW_MAP.md](./REVIEW_MAP.md) limitations + ADR 0002 ranking amendment; confirm Exits 5–6 are **not** claimed Met.
2. **W1 ranking feed** — `capabilities/discovery/discovery-ri-bridge.ts` (`buildRankingDeltas`, `applyRiRiskFeedToAssessment`) + unit/integration tests.
3. **W2 multi-posture** — `tests/integration/platform-multi-posture-golden.test.ts`.
4. **W3 policy×posture×RI** — `tests/unit/enterprise-transform-policy-ri-feed.test.ts`.
5. **W5 claim verifier** — `core/security-assessment/maturity-exit-claims.ts` + `tests/unit/maturity-exit-claims.test.ts`.
6. **Conflict check** — no edits to `core/interop/cbom/convert.ts` or CBOM-EX-030 curve-loss test (#161).

## File groups

| Group | Paths |
|---|---|
| Ranking feed SoT | `capabilities/discovery/discovery-ri-bridge.ts`, façade re-exports |
| ADR | `docs/adr/0002-dual-inventory-sot.md` |
| Tests | `tests/unit/discovery-engine/discovery-ri-ranking-feed.test.ts`, `tests/integration/discovery-ri-binding.test.ts`, `tests/integration/platform-multi-posture-golden.test.ts`, `tests/unit/enterprise-transform-policy-ri-feed.test.ts`, `tests/unit/maturity-exit-claims.test.ts` |
| Verifier | `core/security-assessment/maturity-exit-claims.ts`, `core/security-assessment/index.ts` |
| Docs | `docs/cri-enterprise-transform/**`, `docs/cri-discovery-ri-binding-01/README.md` |
| Scripts/CI | `package.json` (`test:enterprise-transform` + golden/RI script expands) |

## Maturity posture (honest)

| Exit | Claim in this PR |
|---|---|
| 1 Integrated local discovery | Lab Met (pre-existing); not weakened |
| 2 Evidence-backed RI | Near-Met strengthened via ranking honesty |
| 3 Asset-correlated risk | **Primary close** via opt-in ranking deltas + goldens |
| 4 Reproducible planning | Multi-posture + canonical fingerprint improved (no durable B store) |
| 5 Lab validation/recovery | **Not Met** — orch gap remains false; grant-dependent pack |
| 6 Enterprise ops | **Not Met** — externally gated |

## Externally blocked / out of scope

R3 durable Model B · R4 org criticality · R5 formal Exit-5 pack · CRI-00 · remotes/live APIs · JWKS Phase 3 docs · invent reopen · SoftHSM=hardware · READY seals · A/B merge · auto prod replace · SSO/K8s/dashboard theater · CBOM convert curve (#161)

## Post-IR hygiene (non-blocking)

| ID | Disposition |
|---|---|
| **L-TIP-MAP-LAG** | **Closed** — Tip SHA field no longer pins a lagged parent hash; PR head is authoritative |
| **L-TSC** | **Closed** — W1/W3 fixtures satisfy `AssessmentReport` / `ApplicabilityDetermination`; `tsc --noEmit` clean |
| SoftHSM ≠ hardware · JWKS STOPPED · Exits 5–6 Not Met · never self-merge | **KEEP** |
