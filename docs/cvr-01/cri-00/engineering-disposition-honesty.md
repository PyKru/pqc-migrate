# CRI-00 Engineering Disposition Honesty

| Field | Value |
|---|---|
| Assignment | `CRI-00-RESIDUAL-DISPOSITION` (explicit per-slice grant) |
| Engineering status | **`CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE`** |
| Organizational residual disposition | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** (unchanged) |
| Tracking | **`CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION`** |
| Independent review preserved | `ff9682c` — `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` |
| Risk acceptances (`ACCEPTED_RISK`) | **0** |
| Owners verified | **0** — all `OWNER_UNKNOWN` |
| Machine evidence | [`docs/evidence/cri/cri-00-residual-disposition.json`](../../evidence/cri/cri-00-residual-disposition.json) |
| Module | `cri/cri-00-residual-disposition.ts` |
| Self-check | **NOT APPROVED** — awaiting independent review |

## Purpose

Advance CRI-00 residual disposition **honesty** as far as engineering may go without inventing organizational owners or risk acceptances:

1. Keep residual disposition **incomplete** until attributable A1–A5 decisions exist.
2. Strengthen interim restrictions IR-INT-01…03 where previously documentation-only / policy-only gaps undermined the restriction claim.
3. Lock the posture in machine-readable evidence + tests.

This slice **does not** authorize Phase 3, CRI-01…05 product capability expansion, BENCH-03/04, continuous ingest/scale, or ENG-17 remediations beyond honesty controls above.

## Engineering remediations shipped (lab-verified only)

| ID | Finding | Change | Runtime class after change |
|---|---|---|---|
| IR-INT-01 | F-TB-IR-04 | `elevateSourceTrust(…, INTEGRITY_VERIFIED)` refuses without broker custody markers unless `CRI_IR_INT_01_LAB_OVERRIDE=1` or `NODE_ENV=test` | **`PARTIALLY_TECHNICALLY_ENFORCED`** (not production-verified) |
| IR-INT-02 | F-TB-IR-01 | Sync `ingestResearchArtifact` fails closed when `CVR_BROKER_REQUIRE=1` (SOCK no longer required for the sync gate; SOCK+token still required for broker API). Broker custody path uses `allowDespiteBrokerRequire` staging. | **`PARTIALLY_TECHNICALLY_ENFORCED`** |
| IR-INT-03 | F-TB-IR-05 | WebAuthn test helpers refuse when `NODE_ENV=production` even if `CVR_IDENTITY_TEST_MODE=1` | **`PARTIALLY_TECHNICALLY_ENFORCED`** |

Historical independent-review findings and probe records at `ff9682c` are **preserved** as historical evidence of the pre-remediation posture. Do not rewrite that verdict.

Decision-facing pack / escalation docs must use **current-tense** tip reality for technical assessments; original IR wording stays only under explicit **historical @ `ff9682c`** labels (F-CRCR3-01 remediation).

## Known PARTIAL residuals (non-blocking L-CRCR3-02…04)

| ID | Limitation | Honest reading |
|---|---|---|
| L-CRCR3-02 | `sourceHasBrokerCustody` accepts soft provenance regex (`/broker/i`, note `brokerEvidenceId=` / custody phrases) | PARTIAL honesty gate — **not** cryptographic custody proof; in-process note spoof can satisfy the marker check |
| L-CRCR3-03 | Public `IngestResearchOptions.allowDespiteBrokerRequire` bypasses REQUIRE fail-closed without calling broker API | Env fail-closed holds for normal callers; in-process opt-out exists (used by broker custody staging) |
| L-CRCR3-04 | `package.json` sets `CRI_IR_INT_01_LAB_OVERRIDE=1` for `test` / `test:cri` / `test:coverage` | Suite compatibility; dedicated honesty test clears override to exercise refuse path |

## Still incomplete (organizational)

- Named A1–A5 appointments with mandate evidence
- Attributable owner decisions in [`decision-intake-register.md`](./decision-intake-register.md)
- Any `ACCEPTED_RISK`
- Production config verification / WebAuthn e2e
- A4 independent verification of this honesty slice
- `CRI_00_RESIDUAL_DISPOSITION_COMPLETE`

## Explicit non-claims

See `nonClaims` in the evidence JSON: not organizational disposition complete; not accepted risk; not owners verified; not Phase 3 / CRI-01…05 / BENCH-03/04; not production-verified; not a rewrite of `ff9682c`; not self-approved.
