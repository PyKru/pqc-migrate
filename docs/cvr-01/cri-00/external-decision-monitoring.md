# CRI-00 External Decision Monitoring

| Field | Value |
|---|---|
| Assignment | `CRI-00-EXTERNAL-MONITOR-01` |
| Tracking state | **`CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION`** |
| Formal disposition (unchanged) | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Handoff / intake baseline | **`202c2e6`** |
| RPQM-77 | `PACKAGE_AUTHORED` / `SUBMISSION_UNVERIFIED` |
| Phase 2 verdict (preserved) | `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` @ `ff9682c` |
| CRI-01 / Phase 3 | **Unauthorized** (CRI-01 architecture **proposal** may exist; implementation still unauthorized) |

Tracking state is **not** a disposition outcome and does **not** replace `CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`.

Frozen package (do not recreate): [`external-handoff-record.md`](./external-handoff-record.md) · [`decision-intake-register.md`](./decision-intake-register.md) · [`organizational-decision-readiness.md`](./organizational-decision-readiness.md) · [`canonical-evidence-index.md`](./canonical-evidence-index.md) · [`executive-decision-sheet.md`](./executive-decision-sheet.md).

---

## Hold: why we wait

Engineering evidence for F-TB-IR-01…08 is frozen. Authorized A1–A5 humans/committees have **not** acknowledged the package, accepted ownership, or recorded decisions. Further engineering reinterpretation without new evidence adds no assurance value.

## Outstanding decisions and roles

| Finding | Decision still required | Role types (owners `OWNER_UNKNOWN`) |
|---|---|---|
| F-TB-IR-01 | IR-INT-02 posture (RESTRICT / REMEDIATE / discouraged ACCEPT) | A2 production + product security (± A3) |
| F-TB-IR-02 | Token custody / peer-cred residual | A2/A3 architecture + production + product security |
| F-TB-IR-03 | Visible-TCB accept or defer | A3 product security + architecture |
| F-TB-IR-04 | IR-INT-01; reject integrity-trusted non-broker | A2/A5 custody + CRI program |
| F-TB-IR-05 | IR-INT-03 production test-mode ban | A2 IAM + production |
| F-TB-IR-06 | Software-key accept or HSM | A3 (± A1 HSM) |
| F-TB-IR-07 | Linux-only platform claims | A2/A3 product owner + product security |
| F-TB-IR-08 | Coverage gap visibility or probe expansion | A3 (± A1/A4) |

Details: [`executive-decision-sheet.md`](./executive-decision-sheet.md). Intake: [`decision-intake-register.md`](./decision-intake-register.md) (all OPEN).

## Evidence needed to resume

Advance only with criteria in [`external-handoff-record.md`](./external-handoff-record.md):

1. `SUBMITTED` / `DELIVERED` (durable channel proof)  
2. `HUMAN_ACKNOWLEDGED` (verified human; ack ≠ decision)  
3. `OWNER_ASSIGNED` (explicit A1–A5 mandate acceptance)  
4. `DECISION_RECEIVED` (full intake schema per finding)  
5. Optional: new lab/prod/threat evidence (see triggers)

## Interim restrictions (still applicable)

| ID | Status | Permitted claim |
|---|---|---|
| IR-INT-01 | Lab partial (`PARTIALLY_TECHNICALLY_ENFORCED` — elevation gated; not prod-verified) | Lab gate demonstrated; production unverified. Historical @ `ff9682c`: documentation-only |
| IR-INT-02 | Lab partial (`PARTIALLY_TECHNICALLY_ENFORCED` — REQUIRE fail-closed) | Lab gate demonstrated; production unverified |
| IR-INT-03 | Lab partial (`PARTIALLY_TECHNICALLY_ENFORCED` — NODE_ENV=production refuse) | Lab gate demonstrated; production unverified |

Do **not** weaken or remove without authorized A2/A3 decision.

---

## Change-triggered reassessment

Reopen **only** the affected finding(s) when:

| Trigger | Action |
|---|---|
| Verified RPQM-77 `SUBMITTED` | Update handoff log; do not invent decisions |
| Delivery confirmation `DELIVERED` | Update handoff log |
| `HUMAN_ACKNOWLEDGED` | Log ack in intake (separate from approval) |
| Verified `OWNER_ASSIGNED` | Record mandate; map to finding IDs |
| Authorized `DECISION_RECEIVED` | Intake row → disposition update if criteria met |
| New reproduction / remediation evidence | Append; reassess linked finding only |
| New production enforcement evidence | May upgrade IR-INT class; never from lab alone |
| Material threat-model change | Reassess impacted findings only |

Do **not** reopen unrelated closed Phase 2 assurance claims without new evidence. Do **not** rewrite `ff9682c` verdicts—**append** events with provenance.

## Evidence preservation (append-only)

Preserve as-is: Phase 2 IR pack @ `ff9682c`; eight residuals; engineering recommendations; authority mapping; IR-INT assessments; org readiness freeze; external handoff + intake. New events go into handoff transmission log, intake register, and/or this monitoring log—not over historical files’ meaning.

### Monitoring event log

| When | Event | Provenance |
|---|---|---|
| `202c2e6` | Handoff/intake ready; state `SUBMISSION_UNVERIFIED` | External handoff record |
| *(this file)* | Enter tracking state `CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION` | This document |
| — | External org response | **None yet** |

## Intake reminder (when response arrives)

Verify respondent + authority → distinguish ack vs approval → map to finding IDs → record scope/conditions → note A4 verification needs → update disposition **only** when its completion criteria are actually met.

## Status

| Item | Value |
|---|---|
| Monitoring record complete | **Yes** |
| Fabricated responses | **None** |
| Disposition complete | **No** — `CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE` |
