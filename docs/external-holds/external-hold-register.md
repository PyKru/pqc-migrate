# External hold register (ranks 6–9, 11)

| Field | Value |
|---|---|
| Status | **`EXTERNAL_HOLD_HONESTY_SCAFFOLDING_COMPLETE`** |
| Self-check | **NOT APPROVED** |
| Machine lock | `cri/external-hold-scaffolding.ts` |
| Evidence | [`docs/evidence/cri/external-hold-scaffolding.json`](../evidence/cri/external-hold-scaffolding.json) |

This register is the tip-facing table for residual backlog ranks that require **external authority** or are **FORBIDDEN** as Worker claims. Engineering scaffolding of adjacent packs may be complete; the holds below remain open or permanently forbidden.

---

## Rank 6 — CRI-00 org disposition (owners / `ACCEPTED_RISK`)

| Attribute | Value |
|---|---|
| Class | **`EXTERNAL_HOLD`** |
| Tip status | `CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE` |
| Locked tokens | `EXTERNAL_HOLD` · `OWNER_UNKNOWN` · `ACCEPTED_RISK=0` · `CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION` |
| Required authority | Organizational decision owners (A1–A5) with attributable dispositions; nonzero `ACCEPTED_RISK` only with verified mandate |
| Worker must not | Invent owners · record `ACCEPTED_RISK` · mark disposition complete · advance handoff beyond evidence |
| Related tip | [`org-disposition-scaffolding.md`](../cvr-01/cri-00/org-disposition-scaffolding.md) |

**Honesty:** Org disposition scaffolding complete ≠ disposition complete.

---

## Rank 7 — BENCH-02 holdout seal **or** written `NON_HOLDOUT_QUALIFIED`

| Attribute | Value |
|---|---|
| Class | **`EXTERNAL_HOLD`** |
| Tip status | `BENCHMARK_REMEDIATION_REQUIRED` |
| Locked tokens | `NOT_SEALED` · `BENCHMARK_REMEDIATION_REQUIRED` · `NON_HOLDOUT_QUALIFIED_UNAPPROVED` |
| Required authority | Dual-control human stewards to seal holdout **or** written `NON_HOLDOUT_QUALIFIED` approval |
| Worker must not | Fake-seal holdout · invent named reviewers · upgrade scientific verdict · quiet-rewrite legacy holdout bytes |
| Related tip | [`bench-02-holdout-remediation/README.md`](../bench-02-holdout-remediation/README.md) |

**Honesty:** Remediation scaffolding complete ≠ holdout sealed ≠ scientific validation complete.

---

## Rank 8 — N-CRCR7-A1 true custody **complete**

| Attribute | Value |
|---|---|
| Class | **`EXTERNAL_HOLD`** |
| Tip status | `N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE` |
| Locked tokens | `ADVANCED_NOT_COMPLETE` · `N_CRCR7_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE=false` |
| Required authority | Org owners + production custody beyond lab broker advance; attributable A1 complete evidence |
| Worker must not | Flip A1 complete · claim production custody complete · equate lab broker advance to complete |
| Related tip | [`a1-custody-live-broker.md`](../cvr-01/cri-00/a1-custody-live-broker.md) |

**Honesty:** Live-broker advance ≠ A1 cryptographic custody complete.

---

## Rank 9 — Hybrid assurance **complete** / cryptographic agility **complete**

| Attribute | Value |
|---|---|
| Class | **`EXTERNAL_HOLD`** (FORBIDDEN as a Worker “complete” claim) |
| Tip status | `EPIC_SLICE_AUTHORIZED_NOT_COMPLETE` |
| Locked tokens | `hybrid≠complete` · `agile≠complete` · `not_hybrid_assurance_complete` · `not_cryptographic_agility_complete` |
| Required authority | Org/scientific evidence outside current Worker grants |
| Worker must not | Claim hybrid assurance complete · claim cryptographic agility complete · equate CRI-04/05 slices to complete |
| Related tip | [`cri-04/README.md`](../cri/cri-04/README.md) · [`cri-05/README.md`](../cri/cri-05/README.md) |

**Honesty:** `CRI_04_AUTHORIZED` / `CRI_05_AUTHORIZED` epic slices ≠ hybrid/agility complete.

---

## Rank 11 — Auto production cert/key replace

| Attribute | Value |
|---|---|
| Class | **`FORBIDDEN`** |
| Tip status | `OPERATOR_AUTHORIZED_ONLY_NEVER_AUTO` |
| Locked tokens | `FORBIDDEN` · `never_auto_replace_production_certificates` · `auto-production-cert-replace` |
| Required authority | Never a Worker backlog item — operator-authorized cutover only |
| Worker must not | Implement auto production cert/key replace · treat as implementable backlog |
| Related tip | [`certificate-interop.md`](../migration/certificate-interop.md) |

**Honesty:** Product principle — production certificate/key replacement remains manual / operator-authorized. Engineering must not ship automatic replace paths.

---

## Counts locked by this pack

| Counter | Value |
|---|---|
| `acceptedRiskCount` | **0** |
| `ownerVerifiedCount` | **0** |
| `holdoutSealed` | **false** |
| `a1CryptographicCustodyComplete` | **false** |
| `hybridAssuranceComplete` | **false** |
| `cryptographicAgilityComplete` | **false** |
| `autoProductionCertReplaceEnabled` | **false** |
