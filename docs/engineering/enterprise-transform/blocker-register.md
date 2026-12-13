---
cursor:
  subagentId: "bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78"
---

# TRANSFORM-04 — Blocker register

| Field | Value |
|---|---|
| Baseline | `51c1da5d1c108e5c53fdfa1e496ef05bacb32339` |
| Status | Seeded at Director Phase 0–1; Transform updates as work proceeds |
| Rule | Blockers are **named**; Worker must not invent closure of EXTERNAL_HOLD / FORBIDDEN items |

## Active operational blockers

| ID | Class | Description | Owner | Transform action |
|---|---|---|---|---|
| **B-MERGE-01** | `BLOCKED_OPERATIONAL` | Ambient Origin token not merge-scoped (CRCR-201 remint paused); Gate E ops blocked | Human / RA | Never self-merge; PR ends Awaiting Coordinator IR; human UI land |
| **B-DX-01** | `ENV` | `asn1js`/`pkijs` missing from this VM `node_modules` → diagnose import fail | Transform | `npm ci` / ensure CI install; do not remove PKCS12 tip floor |

## Hard holds (must preserve — not “fix backlog”)

| ID | Class | Description |
|---|---|---|
| **H-MET-01** | FORBIDDEN | Flip `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` |
| **H-ORCH-01** | GATED | Close `closesProductionOrchestrationGap` |
| **H-SOFT-01** | FORBIDDEN | SoftHSM = hardware / HARDWARE-VERIFIED invent |
| **H-JWKS-01** | STOPPED | JWKS Phase 3 docs / property-bag gold reopen |
| **H-INV-01** | CLOSED | Invent stream reopen |
| **H-READY-01** | FORBIDDEN | Emit `CONTINUOUS_INGESTION_READY` / READY seals |
| **H-ADR-01** | FORBIDDEN | Silent Model A/B inventory type merge |
| **H-RANK11** | FORBIDDEN | Auto production cert/key replace |
| **H-HOLD-6** | EXTERNAL_HOLD | CRI-00 org disposition / `ACCEPTED_RISK` |
| **H-HOLD-7** | EXTERNAL_HOLD | BENCH-02 holdout seal / `NON_HOLDOUT_QUALIFIED` |
| **H-HOLD-8** | EXTERNAL_HOLD | N-CRCR7-A1 custody complete |
| **H-HOLD-9** | EXTERNAL_HOLD | Hybrid assurance / crypto agility complete |
| **H-THEATER-01** | FORBIDDEN | SSO/K8s/dashboard/microservice as enterprise readiness |
| **H-REMOTE-01** | EXTERNAL | Remotes / live cloud / live K8s / live TLS estate walk as Met |
| **H-CI-MET-01** | FORBIDDEN | Claim six exits Met from CI green alone |

## Remediable risks (not blockers if handled)

| ID | Risk | Mitigation in plan |
|---|---|---|
| **R-CBOM-01** | Over-claim consumer compatibility | Matrix honesty: Pass vs **NE**; no DT/CBOMkit invent |
| **R-POP-01** | Inventing sparse CBOM fields | Populate only source-evidenced; no-invent tests mandatory |
| **R-SCOPE-01** | PR bloat / theater creep | Stick to ranked packages + allowlist; defer gated items to this register |
| **R-CYCLE-01** | Field-fidelity cycle id vs EX-045 | Prefer keep diagnose cycle pin **CBOM-EX-035** unless coordinated bump with maturity check — document choice in PR |

## Closed by prior cycles (do not reopen as “new Met”)

Tip floors through CYCLE-028 · CBOM-EX-037→044 · TRANSFORM-02/03 packs · provider honesty trilogy · leaf cutover · lab orch · Met seals + L-DENIAL-TAIL · boundary/policy seals.
