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
| IR-INT-01 | F-TB-IR-04 | `elevateSourceTrust(…, INTEGRITY_VERIFIED)` requires **live broker-verified custody receipt** (N-CRCR7-A1) or `CRI_IR_INT_01_LAB_OVERRIDE=1`; structured markers alone are insufficient (`NODE_ENV=test` is **not** an automatic override) | **`PARTIALLY_TECHNICALLY_ENFORCED`** (not production-verified; **A1 not complete**) |
| IR-INT-02 | F-TB-IR-01 | Sync `ingestResearchArtifact` fails closed when `CVR_BROKER_REQUIRE=1` (SOCK no longer required for the sync gate; SOCK+token still required for broker API). Broker custody path uses **module-private** staging (not exported on `IngestResearchOptions`). | **`PARTIALLY_TECHNICALLY_ENFORCED`** |
| IR-INT-03 | F-TB-IR-05 | WebAuthn test helpers refuse when `NODE_ENV=production` even if `CVR_IDENTITY_TEST_MODE=1` | **`PARTIALLY_TECHNICALLY_ENFORCED`** |

Historical independent-review findings and probe records at `ff9682c` are **preserved** as historical evidence of the pre-remediation posture. Do not rewrite that verdict.

Decision-facing pack / escalation docs must use **current-tense** tip reality for technical assessments; original IR wording stays only under explicit **historical @ `ff9682c`** labels (F-CRCR3-01 remediation).

## L-CRCR3-02…04 honesty hardenings (prior slice)

Minimum engineering hardenings under coordinator grant — **not** A1 cryptographic custody, Phase 3, BENCH, or org disposition:

| ID | Pre-harden residual | Hardening shipped | Remaining honest residual |
|---|---|---|---|
| L-CRCR3-02 | Soft `/broker/i` + loose custody-phrase notes | Requires `retrievalMethod === "evidence-broker-custody"` **and** structured `brokerEvidenceId=<id>` note | Narrowed further by **N-CRCR7-02** (below); still **not** cryptographic custody proof |
| L-CRCR3-03 | Public `IngestResearchOptions.allowDespiteBrokerRequire` | Bypass removed from exported options; public `ingestResearchArtifact` **strips/ignores** smuggled `allowDespiteBrokerRequire` at runtime (N-CRCR7-01); only module-private `ingestResearchArtifactInternal` staging used by broker custody API | In-module private path still exists (by design for staging) |
| L-CRCR3-04 | Suite-wide `CRI_IR_INT_01_LAB_OVERRIDE=1` in `package.json` + `NODE_ENV=test` auto-allow | Suite-wide env removed; `NODE_ENV=test` no longer overrides; opt-in per test via `withLabIrInt01Override` | Explicit env override still exists for lab elevation without markers |

## N-CRCR7-02 / N-CRCR7-03 residual hardenings (this slice)

Soft notes after N-CRCR7-01 — broker custody residual + related pack re-run. **Not** A1 complete, Phase 3, BENCH, ingest/scale product, or org disposition:

| ID | Soft-note residual | Hardening shipped | Remaining honest residual |
|---|---|---|---|
| N-CRCR7-02 | L-CRCR3-02 PARTIAL vs A1 — arbitrary structured markers / exported attach helper | Marker note must be broker-shaped `brokerEvidenceId=evd-[0-9a-f]{32}`; `attachBrokerCustodyProvenanceMarkers` requires `LAB_ONLY_NOT_CRYPTOGRAPHIC_CUSTODY` acknowledgment | Narrowed further by **N-CRCR7-A1** (below); lab markers alone no longer unlock elevation |
| N-CRCR7-03 | Related CVR TBEAR + medium-hardening packs unre-run after prior honesty slices | Re-ran `phase2-trust-boundary-elimination` + `phase2-medium-residual-hardening` → historically **39 passed / 3 skipped**; OS-isolation `skipIf` later removed via sudo-backed fixture so tip TBEAR+medium is **42 passed / 0 skipped** (`test:cvr:tbear` + medium file); locked in honesty docs/tests | Fixture ≠ production `/var/lib/cvr-evidence` host ACL verification; not a rewrite of prior IR verdicts; CRI-00 EXTERNAL_HOLD unchanged |

## N-CRCR7-A1 live broker verification (this advance)

Explicit grant `N-CRCR7-A1-CUSTODY` — live broker verification design. Status **`N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE`**. Design pack: [`a1-custody-live-broker.md`](./a1-custody-live-broker.md). Evidence: [`docs/evidence/cri/n-crcr7-a1-custody.json`](../../evidence/cri/n-crcr7-a1-custody.json).

| ID | Prior residual | Hardening shipped | Remaining honest residual |
|---|---|---|---|
| N-CRCR7-A1 | In-process well-formed markers unlocked `INTEGRITY_VERIFIED` without live broker verify | Live `verifyLiveBrokerCustody` + HMAC custody receipt notes; elevation requires token-verifiable receipt or lab override; preferred `elevateSourceTrustWithLiveBrokerVerify` | Token possession can forge receipts offline; same-UID broker TCB; production OS ACL / broker UID not verified here; **cryptographic custody A1 still not complete**; org A1–A5 owners still unknown |

**Store IR disposition (A1 advance):** **`PASS_WITH_LIMITATIONS`** ([`a1-custody-independent-review.md`](./a1-custody-independent-review.md)).  
**Tip honesty land self-check:** **NOT APPROVED** — docs sync only. Do **not** treat this tip as A1 complete.

## Still incomplete (organizational)

- Named A1–A5 appointments with mandate evidence
- Attributable owner decisions in [`decision-intake-register.md`](./decision-intake-register.md)
- Any `ACCEPTED_RISK`
- Production config verification / WebAuthn e2e
- A4 independent verification of this honesty slice
- `CRI_00_RESIDUAL_DISPOSITION_COMPLETE`

## Explicit non-claims

See `nonClaims` in the evidence JSON: not organizational disposition complete; not accepted risk; not owners verified; not Phase 3 / CRI-01…05 / BENCH-03/04; not production-verified; not a rewrite of `ff9682c`; not self-approved.
