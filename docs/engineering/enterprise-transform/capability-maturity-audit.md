---
cursor:
  subagentId: "bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78"
---

# TRANSFORM-04 — Capability maturity audit

| Field | Value |
|---|---|
| Baseline | `51c1da5d1c108e5c53fdfa1e496ef05bacb32339` |
| Criteria heritage | TRANSFORM-03 maturity assessment + tip-floor densification through CYCLE-028 |
| Rule | Unit-test counts / CI green ≠ estate quantum-safe ≠ all exits complete |

## Exit scoreboard (evidence-backed @ tip)

| Exit | Tip posture | Evidence | TRANSFORM-04 target (honest) |
|---|---|---|---|
| **1** Integrated local discovery | **Met (lab/offline)** | Discovery collectors + PKCS12 hygiene tip floor + golden path / multi-posture | Retain; deepen honesty/populate **without invent**; DX install for diagnose |
| **2** Evidence-backed RI | **Near-Met (lab)** | RI binding + ranking tip floors; no remotes | Retain; optional RI token / applicability honesty densify |
| **3** Asset-correlated risk | **Near-Met (lab)** | Identity goldens + ADR 0002 non-merge + ranking deltas | Expand identity/provenance goldens on lab estate |
| **4** Reproducible planning | **Partial (lab)** | Multi-posture tip floor; planning≠execution seals | Retain; boundary/policy tip floor (#201) retained |
| **5** Validated lab execution/recovery | **Open / Not Met** | Lab orch tip floor; leaf cutover floors; stage≠cutover; Met seals tip floor | Honesty/authz densify only — **keep Met=false** |
| **6** Operational enterprise | **Open / external** | SoftHSM/provider honesty floors; reassess envelope; EXTERNAL_HOLD scaffolding | Ops/authz honesty + CBOM quality — **keep Met=false** |
| **7** Org disposition / soak (if scored) | **BLOCKED** | EXTERNAL_HOLD ranks 6–9; Rank 11 FORBIDDEN | Document only — **no Worker completion claim** |

## Capability lanes (enterprise = crypto semantics · identity · evidence · authz · ops)

| Lane | Tip strength | Remediable now? | Notes |
|---|---|---|---|
| **CBOM interchange quality** | Strong subset (EX-007→044); consumer matrix NE on DT/CBOMkit live; externalRef hashes/properties **NE** | **Yes** | Pack EX-045 hashes/properties XML (+ optional Wire→DTO); matrix honesty update; **no** consumer certification invent |
| **Discovery collectors** | Broad lab set; sparse populate on many CBOM fields | **Yes (bounded)** | Honesty suites retain; populate only when source-evidenced; no invent |
| **Identity / provenance** | ADR 0002 non-merge; Model B ids; reconcile without merge | **Yes** | Expand refuse-merge / provenance goldens; no A/B merge |
| **Risk / applicability** | RI bridge + ranking floors | **Yes (thin)** | Token/risk-feed honesty retention; no remotes |
| **Migration honesty** | Boundary/policy tip floor; rsa-urgency floors; pure-PQ destination floor | **Yes (docs+verify)** | Mission label TRANSFORM-04; LIMITATIONS/CONTRACTS honesty |
| **Security / authz** | Mutate YES; authz≠cutover; CLI authorize-mutate helper | **Yes** | Tip-floor densify `authz-decision-ne-cutover`; expand soft-token refuse coverage |
| **Reliability / CI** | Many `test:*` scripts; diagnose broken without `npm ci` here | **Yes** | `test:enterprise-transform-04` aggregate; ensure deps present in CI |
| **DX / docs** | TRANSFORM-03 docs historical; tip floors in maturity | **Yes** | In-repo `docs/cri-enterprise-transform-04/` + REVIEW_MAP; assessment doc |
| **Tests / adversarial** | Rich unit/integration; PKCS12/asn1js dep coupling | **Yes** | Suites for EX-045 + authz floor + mission bump |

## Explicitly gated (audit → blockers)

| Item | Class |
|---|---|
| Flip Exit 5/6/AllSix Met | **FORBIDDEN** |
| Close `closesProductionOrchestrationGap` | Product/org fleet — **gated** |
| SoftHSM = hardware / A1 custody complete | **FORBIDDEN / EXTERNAL_HOLD** |
| JWKS Phase 3 / invent reopen | **STOPPED / CLOSED** |
| READY / `CONTINUOUS_INGESTION_READY` seals | **FORBIDDEN** |
| ADR 0002 Model A/B type merge | **FORBIDDEN** |
| Auto production cert/key replace | Rank 11 **FORBIDDEN** |
| Remotes / live cloud / live K8s / live TLS estate | **EXTERNAL** |
| SSO / K8s / dashboard / microservice theater as enterprise | **FORBIDDEN theater** |
| Org CONFIRMED / `ACCEPTED_RISK` / BENCH tip APPROVED | **EXTERNAL_HOLD / NOT APPROVED** |
| Claim six exits Met from CI green | **FORBIDDEN** |

## Diagnose posture @ Director VM

| Command | Result |
|---|---|
| `npx tsx scripts/maturity-exit-claims-diagnose.ts` | **Blocked locally** — missing `asn1js`/`pkijs` in `node_modules` (declared deps; install residual) |
| Tip-floor code review | Met seals / boundary / golden docs / PKCS12 / ranking / multi-posture / lab orch floors present in `maturity-exit-claims.ts` |
| Mission label in verifier | Still **`CRI-ENTERPRISE-TRANSFORM-03`** — authorized bump target for TRANSFORM-04 |

## Score summary

Authorized remediable surface is **dense but bounded**: CBOM quality next NE cells, mission/verifier bump, authz tip-floor densify, identity/provenance goldens, CI/DX install reliability, docs/assessment pack — **without** Met invent or hold reopen.
