# ENG-17 IR Limitations — Engineering Honesty

| Field | Value |
|---|---|
| Assignment | L-IR17-01…03 honesty closure (explicit coordinator grant) |
| Engineering honesty | **`CRI_ENG17_IR_LIMITATIONS_HONESTY_COMPLETE`** |
| Limitations retention | **`CRI_ENG17_IR_LIMITATIONS_RETAINED`** |
| ENG-17 assessment (preserved) | **`CRI_CONTROLLED_PILOT_OPERATIONAL_ACCEPTANCE_ASSESSMENT_COMPLETE`** / **`CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS`** |
| Capability tip (unchanged) | `944612e` / `cri-srm-1.6.0` |
| Owners invented by engineering | **0** |
| Product remediations in this slice | **0** |
| Machine evidence | [`docs/evidence/cri/eng17-ir-limitations.json`](../../evidence/cri/eng17-ir-limitations.json) |
| Module | `cri/eng17-ir-limitations.ts` |
| Store IR disposition | **`PASS_WITH_LIMITATIONS`** — tip record [`independent-review.md`](./independent-review.md) |
| Tip honesty land self-check | **NOT APPROVED** — docs sync only; not self-approval of IR |

## Purpose

Close the **engineering honesty** gap for Coordinator-accepted ENG-17 IR limitations **L-IR17-01…03** without:

- inventing reconcile/research owner names
- treating blank sponsor checkboxes as satisfied
- claiming string/digest tests are ops re-probes
- product-remediating ENG-16 Low residuals (L-OPS-01…03, L-MUT-01/02)
- authorizing Phase 3, BENCH workloads, continuous ingest, or scale
- rewriting the frozen ENG-17 assessment evidence digest
- self-approving this pack or the ENG-17 assessment as independent review

Historical ENG-17 assessment evidence remains at [`docs/evidence/cri/controlled-pilot-acceptance.json`](../../evidence/cri/controlled-pilot-acceptance.json) (digest unchanged by this slice).

---

## L-IR17-01 — Sponsor ownership checkboxes

| Item | Honest posture |
|---|---|
| Evidence | [`ownership-and-cadence.md`](./ownership-and-cadence.md) §5 sign-off checklist |
| Marker | All seven checklist rows remain **`☐`** (unchecked) |
| Why retained | Engineering may document ownership *structure*; only the pilot sponsor may name humans |
| Engineering action | Lock blank checkboxes; **do not invent owners** |
| Still required for active pilot | Sponsor names reconcile owner + research owner before first partner-store reconcile |

CRI-00 decision owners remain **`OWNER_UNKNOWN` / external hold** and are **not** satisfied here.

---

## L-IR17-02 — String / digest honesty locks (not ops re-probe)

| Item | Honest posture |
|---|---|
| Evidence | `tests/unit/cri/eng17-controlled-pilot-acceptance.test.ts` (M1–M10) + this slice’s L-IR17 tests |
| Lock class | **`STRING_DIGEST_PACK_LOCK_NOT_OPS_REPROBE`** |
| Why retained | Machine gates lock assessment honesty (status/verdict/tip/digest/pack strings), not freshness/auth/concurrency behavior |
| Engineering action | Keep string/digest/pack locks explicit; pin capability tip `944612e` |
| Residual trust | Ops behavior continues to rest on ENG-16 evidence; any tip later than `944612e` that changes ops needs independent re-verification before updating the pin |

---

## L-IR17-03 — ENG-16 Low residuals under pilot constraints

| ID | Disposition | Binding constraint |
|---|---|---|
| L-OPS-01 (no daemon) | **Accept for pilot** | Operator-invoked cadence |
| L-OPS-02 (cooperative lock) | **Accept for pilot** | Single-writer host |
| L-OPS-03 (multi-writer not OS-probed) | **Defer** | Single-writer host; separate grant for multi-writer/scale |
| L-MUT-01 (presentation) | **Accept for pilot** | Consumers ignore presentation as authority |
| L-MUT-02 (stale until reconcile) | **Accept for pilot** | Post-edit reconcile + cadence |

No Low residual requires product remediation to remain in a **controlled** pilot under these constraints. Daemon / continuous ingest / multi-writer hardening / scale remain **separately gated**.

See also assessment §5: [`operational-acceptance-assessment.md`](./operational-acceptance-assessment.md).

---

## Explicit non-claims

See `nonClaims` in the evidence JSON: not sponsor owners named by engineering; not ops re-probed; not ENG-16 Low residuals product-remediated; not Phase 3 / BENCH workloads / continuous ingest or scale; not a rewrite of the ENG-17 assessment digest; not independent-review self-approval; **not self-approved**.

---

## Verify

```bash
npm run test:cri -- tests/unit/cri/eng17-ir-limitations.test.ts
# or full CRI suite:
npm run test:cri
```
