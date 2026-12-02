# CVR-01 Phase 3 — Boundary Proposal (kickoff readiness only)

| Field | Value |
|---|---|
| Document type | Documentation-only boundary proposal for the kickoff gate |
| Status | **`PHASE_3_BOUNDARY_PROPOSAL_READY_FOR_AUTHORIZATION`** (proposal-only; **≠ authorization**) |
| Phase 3 implementation | **`NOT_AUTHORIZED`** |
| Package | `0.1.0` (preserve) |
| Sources (in-repo) | [`../phase-2/phase-2-proposal.md`](../phase-2/phase-2-proposal.md) §1 out-of-scope · master + CRI roadmaps · CRI-00 readiness packs |

**Skimmable clarity (N-CRCR6-03):** `PHASE_3_BOUNDARY_PROPOSAL_READY_FOR_AUTHORIZATION` means the **proposal text is ready for a human authorization decision**. It is **not** an authorization emission and must always be read with Phase 3 implementation **`NOT_AUTHORIZED`**.

This proposal freezes **what Phase 3 may eventually implement** once separately authorized.  
It does **not** authorize coding, exposure engines, risk scoring, or CLI work.

---

## 1. Exact Phase 3 boundaries (proposed)

### In scope (when separately authorized)

From Phase 2’s explicit deferrals:

1. **Organizational asset matching / applicability** — bind technical scope to org inventory/CBOM assets without equating technical validity with organizational vulnerability  
2. **Exposure determination / CONFIRMED vulnerability alerts** — produce exposure records that may advance case state toward `EXPOSURE_ASSESSED` only under explicit policy + evidence rules  
3. **Risk scoring / prioritization** — operator-visible prioritization; never silent auto-migrate  

Architectural separations (non-negotiable, carried forward):

> Source authenticity ≠ scientific validity ≠ extraction confidence ≠ technical applicability ≠ organizational exposure ≠ operational risk.

### Out of scope for Phase 3 (remain later / separate tracks)

| Excluded | Owner / track |
|---|---|
| Migration recommendations / hybrid selection as production planner | Phase 3–4 / intelligence (separate auth) |
| Migration execution / orchestration | migration-assurance (later) |
| CRI-03 CRYPTO-DIVERSITY product | Separate A5 |
| CRI-04 HYBRID-ASSURANCE product | Separate A5 |
| CRI-05 CRYPTO-AGILITY product | Separate A5 |
| BENCH-03 / BENCH-04 workloads | `docs/bench-auth/` — tracks `NOT_AUTHORIZED` |
| Continuous research ingestion / scale programs | Separate grants |
| Invented `ACCEPTED_RISK` owners | Forbidden — CRI-00 only |

---

## 2. Dependencies that block authorization today

| Dependency | Current state | Effect |
|---|---|---|
| CRI-00 residual disposition | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** | Blocks integrity-trusted organizational evidence paths |
| Decision owners A1–A5 | **`OWNER_UNKNOWN`** | No attributable org risk acceptance |
| `ACCEPTED_RISK` | **0** | Do not invent |
| IR-INT-01…03 | Lab partial technical / docs honesty | Must remain visible; prod unverified |
| Human Phase 3 APPROVED | Unchecked | `STOP_NO_IMPLEMENTATION` |

See [`cri-01-readiness-matrix.md`](./cri-01-readiness-matrix.md).

---

## 3. Coding gate

| Step | Required |
|---|---|
| Boundary proposal (this document) | Done (docs) |
| Kickoff readiness / authorization gate | Done — still `NOT_AUTHORIZED` |
| Explicit human APPROVED + A5-style Phase 3 grant | **Pending** |
| Explicit “begin Phase 3 implementation” start record | **Pending** |
| Coding / runtime exposure / risk product | **Forbidden until those authorizations** |

**Do not emit `PHASE_3_AUTHORIZED` from this document.**
