# CVR-01 — End-to-End Cryptographic Vulnerability Response

**Milestone:** CVR-01  
**Package:** `0.1.0` (preserve)  
**Branch:** `main`  
**Phase 1:** `PHASE_1_VERIFIED_WITH_LIMITATIONS` (`50cbab6`) — [scope decision](./phase-1-scope-decision.md)  
**Phase 2:** `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` — [phase-2/](./phase-2/) · [TBEAR IR](./phase-2-trust-boundary-independent-review/)  
**Phase 3:** Product **`PHASE_3_AUTHORIZED`** (lab trust class) — [phase-3/](./phase-3/) · kickoff gate historical — [phase-3-kickoff/](./phase-3-kickoff/)

---

## Phase status

| Phase | Status |
|---|---|
| 0 Baseline & reuse discovery | **Complete** |
| 1 Domain model & case lifecycle | **`PHASE_1_VERIFIED_WITH_LIMITATIONS`** |
| 2 Research ingestion → technical scope | **`PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS`** — [phase-2/](./phase-2/) |
| 3 Organizational exposure / risk | **`PHASE_3_AUTHORIZED`** (lab/synthetic; CRI-00 EXTERNAL_HOLD retained) — [phase-3/](./phase-3/); kickoff readiness **`PHASE_3_KICKOFF_READINESS_COMPLETE`**; residual honesty **`PHASE_3_RESIDUAL_DISPOSITION_HONESTY_COMPLETE`** (N-CRCR6 retained) — [phase-3-kickoff/](./phase-3-kickoff/) |
| 4–7 | Not started |

---

## Phase 2 approved boundaries (when coding starts)

1. Research source ingestion and provenance  
2. Structured cryptographic claim extraction  
3. Parameter-set-accurate claim normalization  
4. Research assessment and technical scope  
5. Corrections, retractions, and version history  
6. Adversarial testing and independent-review handoff  

**Out (Phase 2):** organizational exposure matching, risk scoring, migration recommendations, execution.

**Principle:** a verified source ≠ scientifically valid claim; a valid finding ≠ organizational vulnerability.

---

## Non-negotiable boundaries

| Boundary | Rule |
|---|---|
| INV-CUST / PASS-ADV-15 / SEM / E2E / P0.1 | Independent tracks — not absorbed |
| Hash chain | Store trust boundary only |
| R2-09c | Retained non-blocking observation |
| CRI-00 | EXTERNAL_HOLD while owners `OWNER_UNKNOWN`; `ACCEPTED_RISK=0` |
| Phase 3 org-authoritative CONFIRMED | Blocked under CRI-00 hold — lab labels only |
| Kickoff-gate digest | Frozen historical SoT (`fb6148a25b…`) — do not rewrite |

---

## Documents

| Document | Role |
|---|---|
| [phase-3/](./phase-3/) | Phase 3 product authorization + implementation (lab trust class) |
| [phase-3-kickoff/](./phase-3-kickoff/) | Phase 3 kickoff readiness / residual honesty / historical gate |
| [phase-2/phase-2-scope-approval.md](./phase-2/phase-2-scope-approval.md) | Historical Phase 2 scope approval |
| [phase-2/](./phase-2/) | Phase 2 proposal / implementation reports |
| [phase-1-scope-decision.md](./phase-1-scope-decision.md) | Phase 1 accepted verdict |
| [phase-1-independent-review-r2/](./phase-1-independent-review-r2/) | Phase 1 Round-2 verdict |
